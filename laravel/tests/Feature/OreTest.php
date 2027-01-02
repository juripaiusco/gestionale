<?php

namespace Tests\Feature;

use App\Models\Contenitore;
use App\Models\RegistrazioneOre;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class OreTest extends TestCase
{
    use RefreshDatabase;

    public function test_index_lists_registrazioni(): void
    {
        RegistrazioneOre::factory(3)->create();

        $this->actingAs(User::factory()->create())
            ->get(route('ore'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page->component('Ore/Index')->has('ore.data', 3));
    }

    public function test_create_form_offers_only_open_contenitori(): void
    {
        Contenitore::factory()->create(['stato' => 'aperto']);
        Contenitore::factory()->create(['stato' => 'chiuso']);

        $this->actingAs(User::factory()->create())
            ->get(route('ore.create'))
            ->assertInertia(fn (Assert $page) => $page->component('Ore/Form')->has('contenitori', 1));
    }

    public function test_store_and_update_registrazione(): void
    {
        $contenitore = Contenitore::factory()->create();
        $user = User::factory()->create();

        $this->actingAs($user)
            ->post(route('ore.store'), ['contenitore_id' => $contenitore->id, 'data' => '2026-12-07', 'ore' => 1.5])
            ->assertRedirect(route('ore'));

        $registrazione = RegistrazioneOre::firstOrFail();
        $this->assertEquals(1.5, $registrazione->ore);

        $this->actingAs($user)
            ->put(route('ore.update', $registrazione), ['contenitore_id' => $contenitore->id, 'data' => '2026-12-07', 'ore' => 2])
            ->assertRedirect(route('ore'));

        $this->assertEquals(2, $registrazione->fresh()->ore);
    }

    public function test_store_rejects_invalid_hours(): void
    {
        $contenitore = Contenitore::factory()->create();

        $this->actingAs(User::factory()->create())
            ->post(route('ore.store'), ['contenitore_id' => $contenitore->id, 'data' => '2026-12-07', 'ore' => 30])
            ->assertSessionHasErrors('ore');
    }

    public function test_registrazione_can_be_deleted(): void
    {
        $registrazione = RegistrazioneOre::factory()->create();

        $this->actingAs(User::factory()->create())
            ->delete(route('ore.destroy', $registrazione))
            ->assertRedirect(route('ore'));

        $this->assertDatabaseMissing('registrazioni_ore', ['id' => $registrazione->id]);
    }

    public function test_client_is_stored_only_when_different_from_the_container_one(): void
    {
        $contenitore = Contenitore::factory()->create();
        $altro = Contenitore::factory()->create();
        $dati = ['contenitore_id' => $contenitore->id, 'data' => '2027-01-04', 'ore' => 1];

        $this->actingAs(User::factory()->create());
        $this->post(route('ore.store'), [...$dati, 'descrizione' => 'altro', 'cliente_id' => $altro->cliente_id])->assertSessionHasNoErrors();
        $this->post(route('ore.store'), [...$dati, 'descrizione' => 'stesso', 'cliente_id' => $contenitore->cliente_id])->assertSessionHasNoErrors();

        $this->assertDatabaseHas('registrazioni_ore', ['descrizione' => 'altro', 'cliente_id' => $altro->cliente_id]);
        $this->assertDatabaseHas('registrazioni_ore', ['descrizione' => 'stesso', 'cliente_id' => null]);
    }
}
