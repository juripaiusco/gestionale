<?php

namespace Tests\Feature;

use App\Models\Cliente;
use App\Models\Contenitore;
use App\Models\RegistrazioneOre;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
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
}
