<?php

namespace Tests\Feature;

use App\Models\Cliente;
use App\Models\Contenitore;
use App\Models\Preventivo;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class PreventiviTest extends TestCase
{
    use RefreshDatabase;

    public function test_index_filters_by_state(): void
    {
        Preventivo::factory()->create(['numero' => 'P-1', 'stato' => 'accettato']);
        Preventivo::factory()->create(['numero' => 'P-2', 'stato' => 'bozza']);

        $this->actingAs(User::factory()->create())
            ->get(route('preventivi', ['stato' => 'accettato']))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Preventivi/Index')
                ->has('preventivi.data', 1)
                ->where('preventivi.data.0.numero', 'P-1'));
    }

    public function test_store_links_contenitore_of_same_cliente(): void
    {
        $contenitore = Contenitore::factory()->create();

        $this->actingAs(User::factory()->create())
            ->post(route('preventivi.store'), [
                'cliente_id' => $contenitore->cliente_id,
                'contenitore_id' => $contenitore->id,
                'numero' => 'P-2026-01',
                'data' => '2026-12-01',
                'oggetto' => 'Sito web',
                'importo' => 1500,
                'stato' => 'accettato',
            ])
            ->assertRedirect(route('preventivi'));

        $this->assertDatabaseHas('preventivi', ['numero' => 'P-2026-01', 'contenitore_id' => $contenitore->id]);
    }

    public function test_store_rejects_contenitore_of_another_cliente(): void
    {
        $contenitore = Contenitore::factory()->create();

        $this->actingAs(User::factory()->create())
            ->post(route('preventivi.store'), [
                'cliente_id' => Cliente::factory()->create()->id,
                'contenitore_id' => $contenitore->id,
                'numero' => 'P-2026-02',
                'data' => '2026-12-01',
                'oggetto' => 'Sito web',
                'importo' => 1500,
                'stato' => 'nonvalido',
            ])
            ->assertSessionHasErrors(['contenitore_id', 'stato']);
    }

    public function test_cliente_with_preventivi_cannot_be_deleted(): void
    {
        $preventivo = Preventivo::factory()->create();

        $this->actingAs(User::factory()->create())
            ->delete(route('clienti.destroy', $preventivo->cliente_id))
            ->assertSessionHasErrors('delete');

        $this->assertDatabaseHas('clienti', ['id' => $preventivo->cliente_id]);
    }

    public function test_store_rejects_case_only_duplicate_number(): void
    {
        $esistente = Preventivo::factory()->create(['numero' => 'P-2026-01']);

        $this->actingAs(User::factory()->create())
            ->post(route('preventivi.store'), [
                'cliente_id' => $esistente->cliente_id,
                'numero' => 'p-2026-01',
                'data' => '2026-12-01',
                'oggetto' => 'Sito web',
                'importo' => 1500,
                'stato' => 'bozza',
            ])
            ->assertSessionHasErrors('numero');
    }

    public function test_update_keeps_own_number_and_changes_state(): void
    {
        $preventivo = Preventivo::factory()->create(['numero' => 'P-2026-05', 'stato' => 'inviato']);

        $this->actingAs(User::factory()->create())
            ->put(route('preventivi.update', $preventivo), [
                'cliente_id' => $preventivo->cliente_id,
                'numero' => 'P-2026-05',
                'data' => '2026-12-01',
                'oggetto' => 'Sito web',
                'importo' => 1500,
                'stato' => 'accettato',
            ])
            ->assertRedirect(route('preventivi'));

        $this->assertSame('accettato', $preventivo->fresh()->stato);
    }

    public function test_destroy_deletes_preventivo(): void
    {
        $preventivo = Preventivo::factory()->create();

        $this->actingAs(User::factory()->create())
            ->delete(route('preventivi.destroy', $preventivo))
            ->assertRedirect(route('preventivi'));

        $this->assertModelMissing($preventivo);
    }
}
