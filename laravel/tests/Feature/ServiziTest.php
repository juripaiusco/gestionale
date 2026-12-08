<?php

namespace Tests\Feature;

use App\Models\ScadenzaRiga;
use App\Models\Servizio;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class ServiziTest extends TestCase
{
    use RefreshDatabase;

    public function test_index_lists_catalog_with_usage_count_and_filters_by_type(): void
    {
        $hosting = Servizio::factory()->create(['nome' => 'Hosting base', 'tipo' => 'hosting']);
        ScadenzaRiga::factory()->count(2)->create(['servizio_id' => $hosting->id]);
        Servizio::factory()->create(['nome' => 'Dominio .it', 'tipo' => 'dominio']);

        $this->actingAs(User::factory()->create())
            ->get(route('servizi', ['tipo' => 'hosting']))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Servizi/Index')
                ->has('servizi.data', 1)
                ->where('servizi.data.0.nome', 'Hosting base')
                ->where('servizi.data.0.utilizzi', 2));
    }

    public function test_store_creates_and_validates_servizio(): void
    {
        $user = User::factory()->create();

        $this->actingAs($user)
            ->post(route('servizi.store'), [
                'nome' => 'Hosting condiviso',
                'tipo' => 'hosting',
                'costo' => 300,
                'prezzo' => 150,
                'costo_condiviso' => true,
            ])
            ->assertRedirect(route('servizi'));

        $this->assertDatabaseHas('servizi', ['nome' => 'Hosting condiviso', 'costo_condiviso' => true]);

        $this->actingAs($user)
            ->post(route('servizi.store'), ['nome' => '', 'tipo' => 'boh', 'costo' => -1, 'prezzo' => 1.555])
            ->assertSessionHasErrors(['nome', 'tipo', 'costo', 'prezzo']);
    }

    public function test_servizio_used_in_a_scadenza_cannot_be_deleted(): void
    {
        $riga = ScadenzaRiga::factory()->create();

        $this->actingAs(User::factory()->create())
            ->delete(route('servizi.destroy', $riga->servizio_id))
            ->assertSessionHasErrors('delete');

        $this->assertDatabaseHas('servizi', ['id' => $riga->servizio_id]);
    }

    public function test_unused_servizio_can_be_deleted(): void
    {
        $servizio = Servizio::factory()->create();

        $this->actingAs(User::factory()->create())
            ->delete(route('servizi.destroy', $servizio))
            ->assertRedirect(route('servizi'));

        $this->assertModelMissing($servizio);
    }
}
