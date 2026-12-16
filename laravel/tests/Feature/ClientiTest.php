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
use Tests\TestCase;

class ClientiTest extends TestCase
{
    use RefreshDatabase;

    public function test_guest_is_redirected_to_login(): void
    {
        $this->get(route('clienti'))->assertRedirect(route('login'));
    }

    public function test_index_lists_and_searches_clienti(): void
    {
        Cliente::factory()->create(['nome' => 'Bianchi Srl', 'codice' => 'BIANCHI', 'email' => 'info@bianchi.test']);
        Cliente::factory()->create(['nome' => 'Cantina Rossi', 'codice' => 'ROSSI', 'email' => 'info@rossi.test']);

        $this->actingAs(User::factory()->create())
            ->get(route('clienti', ['search' => 'bianchi']))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Clienti/Index')
                ->has('clienti.data', 1)
                ->where('clienti.data.0.codice', 'BIANCHI'));
    }

    public function test_index_ignores_unknown_sort_columns(): void
    {
        $this->actingAs(User::factory()->create())
            ->get(route('clienti', ['sort' => 'password', 'dir' => 'desc']))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page->where('filters.sort', 'nome'));
    }

    public function test_store_creates_cliente_with_uppercase_code(): void
    {
        $this->actingAs(User::factory()->create())
            ->post(route('clienti.store'), ['nome' => 'Forno Verdi', 'codice' => 'verdi'])
            ->assertRedirect(route('clienti'));

        $this->assertDatabaseHas('clienti', ['nome' => 'Forno Verdi', 'codice' => 'VERDI']);
    }

    public function test_store_rejects_duplicate_code(): void
    {
        Cliente::factory()->create(['codice' => 'ROSSI']);

        $this->actingAs(User::factory()->create())
            ->post(route('clienti.store'), ['nome' => 'Altro', 'codice' => 'rossi'])
            ->assertSessionHasErrors('codice');
    }

    public function test_update_keeps_own_code(): void
    {
        $cliente = Cliente::factory()->create(['codice' => 'ROSSI']);

        $this->actingAs(User::factory()->create())
            ->put(route('clienti.update', $cliente), ['nome' => 'Cantina Rossi srl', 'codice' => 'ROSSI'])
            ->assertSessionHasNoErrors();

        $this->assertSame('Cantina Rossi srl', $cliente->fresh()->nome);
    }

    public function test_cliente_with_contenitori_cannot_be_deleted(): void
    {
        $contenitore = Contenitore::factory()->create();

        $this->actingAs(User::factory()->create())
            ->delete(route('clienti.destroy', $contenitore->cliente_id))
            ->assertSessionHasErrors('delete');

        $this->assertDatabaseHas('clienti', ['id' => $contenitore->cliente_id]);
    }

    public function test_empty_cliente_can_be_deleted(): void
    {
        $cliente = Cliente::factory()->create();

        $this->actingAs(User::factory()->create())
            ->delete(route('clienti.destroy', $cliente))
            ->assertRedirect(route('clienti'));

        $this->assertDatabaseMissing('clienti', ['id' => $cliente->id]);
    }

    public function test_index_shows_recurring_annual_profit_from_active_scadenze(): void
    {
        $cliente = Cliente::factory()->create(['nome' => 'Zzunico Cliente']);
        $dominio = Servizio::factory()->create(['costo' => 8]);
        $attiva = Scadenza::factory()->create(['cliente_id' => $cliente->id, 'rinnovo' => 'mensile']);
        ScadenzaRiga::factory()->create(['scadenza_id' => $attiva->id, 'servizio_id' => $dominio->id, 'prezzo' => 10]);
        $spenta = Scadenza::factory()->create(['cliente_id' => $cliente->id, 'attivo' => false]);
        ScadenzaRiga::factory()->create(['scadenza_id' => $spenta->id, 'servizio_id' => $dominio->id, 'prezzo' => 500]);

        $this->actingAs(User::factory()->create())
            ->get(route('clienti', ['search' => 'Zzunico Cliente']))
            ->assertInertia(fn (Assert $page) => $page
                ->where('clienti.data.0.nome', 'Zzunico Cliente')
                ->where('clienti.data.0.utile', 112));
    }
}
