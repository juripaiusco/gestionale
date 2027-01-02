<?php

namespace Tests\Feature;

use App\Models\Cliente;
use App\Models\Contenitore;
use App\Models\Fattura;
use App\Models\Preventivo;
use App\Models\RegistrazioneOre;
use App\Models\Scadenza;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\DB;
use Inertia\Testing\AssertableInertia as Assert;
use PHPUnit\Framework\Attributes\DataProvider;
use Tests\TestCase;

class ContenitoriTest extends TestCase
{
    use RefreshDatabase;

    public function test_index_shows_used_hours_and_filters_by_state(): void
    {
        $aperto = Contenitore::factory()->create(['codice' => 'PKG-2026-A-01', 'ore_vendute' => 10]);
        RegistrazioneOre::factory()->create(['contenitore_id' => $aperto->id, 'ore' => 2.5]);
        RegistrazioneOre::factory()->create(['contenitore_id' => $aperto->id, 'ore' => 1]);
        Contenitore::factory()->create(['codice' => 'PKG-2026-B-01', 'stato' => 'chiuso']);

        $this->actingAs(User::factory()->create())
            ->get(route('contenitori', ['stato' => 'aperto']))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Contenitori/Index')
                ->has('contenitori.data', 1)
                ->where('contenitori.data.0.codice', 'PKG-2026-A-01')
                ->where('contenitori.data.0.oreUsate', 3.5));
    }

    public function test_store_creates_contenitore(): void
    {
        $cliente = Cliente::factory()->create();

        $this->actingAs(User::factory()->create())
            ->post(route('contenitori.store'), [
                'cliente_id' => $cliente->id,
                'codice' => 'prj-2026-test-01',
                'tipo' => 'PRJ',
                'stato' => 'aperto',
                'ore_vendute' => 20,
            ])
            ->assertRedirect(route('contenitori'));

        $this->assertDatabaseHas('contenitori', ['codice' => 'PRJ-2026-TEST-01', 'tipo' => 'PRJ']);
    }

    public function test_store_validates_type_and_dates(): void
    {
        $cliente = Cliente::factory()->create();

        $this->actingAs(User::factory()->create())
            ->post(route('contenitori.store'), [
                'cliente_id' => $cliente->id,
                'codice' => 'XXX-1',
                'tipo' => 'XXX',
                'stato' => 'aperto',
                'data_inizio' => '2026-12-10',
                'data_fine' => '2026-12-01',
            ])
            ->assertSessionHasErrors(['tipo', 'data_fine']);
    }

    public function test_contenitore_cannot_be_its_own_parent(): void
    {
        $contenitore = Contenitore::factory()->create();

        $this->actingAs(User::factory()->create())
            ->put(route('contenitori.update', $contenitore), [
                'cliente_id' => $contenitore->cliente_id,
                'parent_id' => $contenitore->id,
                'codice' => $contenitore->codice,
                'tipo' => 'PKG',
                'stato' => 'aperto',
            ])
            ->assertSessionHasErrors('parent_id');
    }

    public function test_contenitore_with_hours_cannot_be_deleted(): void
    {
        $registrazione = RegistrazioneOre::factory()->create();

        $this->actingAs(User::factory()->create())
            ->delete(route('contenitori.destroy', $registrazione->contenitore_id))
            ->assertSessionHasErrors('delete');

        $this->assertDatabaseHas('contenitori', ['id' => $registrazione->contenitore_id]);
    }

    /** @return array<string, array{class-string}> */
    public static function documentiCollegati(): array
    {
        return ['fattura' => [Fattura::class], 'preventivo' => [Preventivo::class], 'scadenza' => [Scadenza::class]];
    }

    /** @param  class-string<Fattura|Preventivo|Scadenza>  $modello */
    #[DataProvider('documentiCollegati')]
    public function test_contenitore_with_linked_documents_cannot_be_deleted(string $modello): void
    {
        $contenitore = Contenitore::factory()->create();
        $modello::factory()->create(['cliente_id' => $contenitore->cliente_id, 'contenitore_id' => $contenitore->id]);

        $this->actingAs(User::factory()->create())
            ->delete(route('contenitori.destroy', $contenitore))
            ->assertSessionHasErrors('delete');

        $this->assertDatabaseHas('contenitori', ['id' => $contenitore->id]);
    }

    #[DataProvider('documentiCollegati')]
    public function test_cliente_cannot_change_when_documents_are_linked(string $modello): void
    {
        $contenitore = Contenitore::factory()->create();
        $modello::factory()->create(['cliente_id' => $contenitore->cliente_id, 'contenitore_id' => $contenitore->id]);

        $this->actingAs(User::factory()->create())
            ->put(route('contenitori.update', $contenitore), [
                'cliente_id' => Cliente::factory()->create()->id,
                'codice' => $contenitore->codice,
                'tipo' => $contenitore->tipo,
                'stato' => $contenitore->stato,
            ])
            ->assertSessionHasErrors('cliente_id');

        $this->assertDatabaseHas('contenitori', ['id' => $contenitore->id, 'cliente_id' => $contenitore->cliente_id]);
    }

    public function test_cliente_can_change_without_linked_documents(): void
    {
        $contenitore = Contenitore::factory()->create();
        $nuovo = Cliente::factory()->create();

        $this->actingAs(User::factory()->create())
            ->put(route('contenitori.update', $contenitore), [
                'cliente_id' => $nuovo->id,
                'codice' => $contenitore->codice,
                'tipo' => $contenitore->tipo,
                'stato' => $contenitore->stato,
            ])
            ->assertSessionHasNoErrors();

        $this->assertDatabaseHas('contenitori', ['id' => $contenitore->id, 'cliente_id' => $nuovo->id]);
    }

    public function test_used_hours_from_preloaded_sum_run_no_query_even_without_hours(): void
    {
        Contenitore::factory()->create();
        $contenitore = Contenitore::conOreUsate()->sole();

        DB::enableQueryLog();
        $ore = $contenitore->oreUsate();

        $this->assertSame(0.0, $ore);
        $this->assertCount(0, DB::getQueryLog());
    }

    public function test_parents_have_a_single_level(): void
    {
        $padre = Contenitore::factory()->create();
        $figlio = Contenitore::factory()->create(['parent_id' => $padre->id]);
        $altro = Contenitore::factory()->create();
        $dati = fn (Contenitore $c, Contenitore $nuovoPadre) => [
            ...$c->only('cliente_id', 'codice', 'tipo', 'stato'), 'parent_id' => $nuovoPadre->id,
        ];

        $this->actingAs(User::factory()->create());

        $this->put(route('contenitori.update', $altro), $dati($altro, $figlio))->assertSessionHasErrors('parent_id');
        $this->put(route('contenitori.update', $padre), $dati($padre, $altro))->assertSessionHasErrors('parent_id');
        $this->put(route('contenitori.update', $altro), $dati($altro, $padre))->assertSessionHasNoErrors();

        $this->assertSame($padre->id, $altro->fresh()->parent_id);
        $this->assertNull($padre->fresh()->parent_id);
    }
}
