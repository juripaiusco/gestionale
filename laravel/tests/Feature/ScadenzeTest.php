<?php

namespace Tests\Feature;

use App\Models\Cliente;
use App\Models\Contenitore;
use App\Models\Scadenza;
use App\Models\ScadenzaRiga;
use App\Models\Servizio;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use PHPUnit\Framework\Attributes\DataProvider;
use Tests\TestCase;

class ScadenzeTest extends TestCase
{
    use RefreshDatabase;

    public function test_index_filters_expiring_within_30_days_with_total(): void
    {
        $vicina = Scadenza::factory()->create(['nome' => 'rossi.it', 'scadenza' => today()->addDays(5)->toDateString()]);
        ScadenzaRiga::factory()->create(['scadenza_id' => $vicina->id, 'prezzo' => 100]);
        ScadenzaRiga::factory()->create(['scadenza_id' => $vicina->id, 'prezzo' => 25.5]);
        Scadenza::factory()->create(['scadenza' => today()->subDay()->toDateString()]);
        Scadenza::factory()->create(['scadenza' => today()->addDays(90)->toDateString()]);
        Scadenza::factory()->create(['scadenza' => today()->addDays(5)->toDateString(), 'attivo' => false]);

        $this->actingAs(User::factory()->create())
            ->get(route('scadenze', ['stato' => 'in_scadenza']))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Scadenze/Index')
                ->has('scadenze.data', 1)
                ->where('scadenze.data.0.nome', 'rossi.it')
                ->where('scadenze.data.0.giorni', 5)
                ->where('scadenze.data.0.importo', 125.5));
    }

    public function test_index_searches_by_row_reference(): void
    {
        $scadenza = Scadenza::factory()->create(['nome' => 'Pacchetto web']);
        ScadenzaRiga::factory()->create(['scadenza_id' => $scadenza->id, 'riferimento' => 'bianchi.it']);
        Scadenza::factory()->create(['nome' => 'Altro']);

        $this->actingAs(User::factory()->create())
            ->get(route('scadenze', ['search' => 'bianchi']))
            ->assertInertia(fn (Assert $page) => $page
                ->has('scadenze.data', 1)
                ->where('scadenze.data.0.nome', 'Pacchetto web'));
    }

    public function test_store_creates_scadenza_with_rows(): void
    {
        $cliente = Cliente::factory()->create();
        $servizio = Servizio::factory()->create();

        $this->actingAs(User::factory()->create())
            ->post(route('scadenze.store'), [
                'cliente_id' => $cliente->id,
                'nome' => 'Sito rossi.it',
                'scadenza' => '2027-03-01',
                'rinnovo' => 'annuale',
                'righe' => [
                    ['servizio_id' => $servizio->id, 'riferimento' => 'rossi.it', 'prezzo' => 120],
                    ['servizio_id' => $servizio->id, 'riferimento' => 'rossi.com', 'prezzo' => 80],
                ],
            ])
            ->assertRedirect(route('scadenze'));

        $scadenza = Scadenza::sole();
        $this->assertSame($cliente->id, $scadenza->cliente_id);
        $this->assertSame(['rossi.it', 'rossi.com'], $scadenza->righe()->orderBy('id')->pluck('riferimento')->all());
    }

    public function test_store_validates_rows_and_contenitore_of_cliente(): void
    {
        $this->actingAs(User::factory()->create())
            ->post(route('scadenze.store'), [
                'cliente_id' => Cliente::factory()->create()->id,
                'contenitore_id' => Contenitore::factory()->create()->id,
                'nome' => 'X',
                'scadenza' => '2027-03-01',
                'rinnovo' => 'settimanale',
                'righe' => [['servizio_id' => 999, 'prezzo' => 1.555]],
            ])
            ->assertSessionHasErrors(['contenitore_id', 'rinnovo', 'righe.0.servizio_id', 'righe.0.prezzo']);

        $this->actingAs(User::factory()->create())
            ->post(route('scadenze.store'), [
                'cliente_id' => Cliente::factory()->create()->id,
                'nome' => 'X',
                'scadenza' => '2027-03-01',
                'rinnovo' => 'annuale',
                'righe' => [],
            ])
            ->assertSessionHasErrors('righe');
    }

    public function test_update_syncs_rows(): void
    {
        $scadenza = Scadenza::factory()->create();
        $tenuta = ScadenzaRiga::factory()->create(['scadenza_id' => $scadenza->id, 'riferimento' => 'vecchio.it']);
        $tolta = ScadenzaRiga::factory()->create(['scadenza_id' => $scadenza->id]);

        $this->actingAs(User::factory()->create())
            ->put(route('scadenze.update', $scadenza), [
                'cliente_id' => $scadenza->cliente_id,
                'nome' => $scadenza->nome,
                'scadenza' => '2027-03-01',
                'rinnovo' => 'mensile',
                'righe' => [
                    ['id' => $tenuta->id, 'servizio_id' => $tenuta->servizio_id, 'riferimento' => 'nuovo.it', 'prezzo' => 99],
                    ['servizio_id' => $tenuta->servizio_id, 'riferimento' => 'aggiunto.it', 'prezzo' => 10],
                ],
            ])
            ->assertRedirect(route('scadenze'));

        $this->assertModelMissing($tolta);
        $this->assertSame('nuovo.it', $tenuta->fresh()->riferimento);
        $this->assertSame(['nuovo.it', 'aggiunto.it'], $scadenza->righe()->orderBy('id')->pluck('riferimento')->all());
    }

    public function test_update_rejects_rows_of_another_scadenza(): void
    {
        $scadenza = Scadenza::factory()->create();
        $altrui = ScadenzaRiga::factory()->create();

        $this->actingAs(User::factory()->create())
            ->put(route('scadenze.update', $scadenza), [
                'cliente_id' => $scadenza->cliente_id,
                'nome' => $scadenza->nome,
                'scadenza' => '2027-03-01',
                'rinnovo' => 'annuale',
                'righe' => [['id' => $altrui->id, 'servizio_id' => $altrui->servizio_id, 'prezzo' => 1]],
            ])
            ->assertSessionHasErrors('righe.0.id');

        $this->assertSame($altrui->scadenza_id, $altrui->fresh()->scadenza_id);
    }

    public function test_destroy_deletes_scadenza_with_rows(): void
    {
        $riga = ScadenzaRiga::factory()->create();

        $this->actingAs(User::factory()->create())
            ->delete(route('scadenze.destroy', $riga->scadenza_id))
            ->assertRedirect(route('scadenze'));

        $this->assertModelMissing($riga);
    }

    public function test_cliente_with_scadenze_cannot_be_deleted(): void
    {
        $scadenza = Scadenza::factory()->create();

        $this->actingAs(User::factory()->create())
            ->delete(route('clienti.destroy', $scadenza->cliente_id))
            ->assertSessionHasErrors('delete');
    }

    /** @return array<string, array{string, string, string}> */
    public static function rinnovi(): array
    {
        return [
            'annuale' => ['annuale', '2026-03-15', '2027-03-15'],
            'mensile' => ['mensile', '2026-03-15', '2026-04-15'],
            'mensile a fine mese' => ['mensile', '2026-01-31', '2026-02-28'],
            'annuale da bisestile' => ['annuale', '2028-02-29', '2029-02-28'],
        ];
    }

    #[DataProvider('rinnovi')]
    public function test_rinnova_moves_the_date_to_the_next_period(string $rinnovo, string $da, string $a): void
    {
        $scadenza = Scadenza::factory()->create(['rinnovo' => $rinnovo, 'scadenza' => $da]);

        $this->actingAs(User::factory()->create())
            ->post(route('scadenze.rinnova', $scadenza))
            ->assertSessionHasNoErrors();

        $this->assertSame($a, $scadenza->fresh()->scadenza->toDateString());
    }

    public function test_inactive_scadenza_cannot_be_renewed(): void
    {
        $scadenza = Scadenza::factory()->create(['attivo' => false, 'scadenza' => '2026-03-15']);

        $this->actingAs(User::factory()->create())
            ->post(route('scadenze.rinnova', $scadenza))
            ->assertSessionHasErrors('rinnovo');

        $this->assertSame('2026-03-15', $scadenza->fresh()->scadenza->toDateString());
    }

    public function test_rinnova_is_not_reachable_with_get(): void
    {
        $scadenza = Scadenza::factory()->create();

        $this->actingAs(User::factory()->create())
            ->get('/scadenze/'.$scadenza->id.'/rinnova')
            ->assertMethodNotAllowed();
    }

    public function test_index_shows_annual_profit_of_each_scadenza(): void
    {
        $server = Servizio::factory()->create(['costo' => 300, 'costo_condiviso' => true]);
        $dominio = Servizio::factory()->create(['costo' => 8]);
        $scadenza = Scadenza::factory()->create(['nome' => 'Sito zzunico-test']);
        ScadenzaRiga::factory()->create(['scadenza_id' => $scadenza->id, 'servizio_id' => $server->id, 'prezzo' => 150]);
        ScadenzaRiga::factory()->create(['scadenza_id' => $scadenza->id, 'servizio_id' => $dominio->id, 'prezzo' => 25]);
        ScadenzaRiga::factory()->count(2)->create(['servizio_id' => $server->id]);

        $this->actingAs(User::factory()->create())
            ->get(route('scadenze', ['search' => 'zzunico-test']))
            ->assertInertia(fn (Assert $page) => $page
                ->where('scadenze.data.0.importo', 175)
                ->where('scadenze.data.0.utile', 67));
    }
}
