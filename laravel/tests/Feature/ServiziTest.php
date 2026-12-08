<?php

namespace Tests\Feature;

use App\Models\Cliente;
use App\Models\Contenitore;
use App\Models\Servizio;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class ServiziTest extends TestCase
{
    use RefreshDatabase;

    public function test_index_shows_services_expiring_within_30_days_with_profit(): void
    {
        Servizio::factory()->create(['nome' => 'vicino.it', 'scadenza' => today()->addDays(5)->toDateString(), 'costo' => 10, 'prezzo' => 25]);
        Servizio::factory()->create(['nome' => 'lontano.it', 'scadenza' => today()->addDays(90)->toDateString()]);
        Servizio::factory()->create(['nome' => 'spento.it', 'scadenza' => today()->addDays(5)->toDateString(), 'attivo' => false]);
        Servizio::factory()->create(['nome' => 'scaduto.it', 'scadenza' => today()->subDay()->toDateString()]);

        $this->actingAs(User::factory()->create())
            ->get(route('servizi', ['stato' => 'in_scadenza']))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Servizi/Index')
                ->has('servizi.data', 1)
                ->where('servizi.data.0.nome', 'vicino.it')
                ->where('servizi.data.0.giorni', 5)
                ->where('servizi.data.0.utile', 15));
    }

    public function test_store_allows_internal_service_without_cliente(): void
    {
        $this->actingAs(User::factory()->create())
            ->post(route('servizi.store'), [
                'nome' => 'Licenza interna',
                'tipo' => 'licenza',
                'rinnovo' => 'mensile',
                'scadenza' => '2027-01-01',
                'costo' => 12,
                'prezzo' => 0,
                'attivo' => true,
            ])
            ->assertRedirect(route('servizi'));

        $this->assertDatabaseHas('servizi', ['nome' => 'Licenza interna', 'cliente_id' => null]);
    }

    public function test_store_validates_type_and_renewal(): void
    {
        $this->actingAs(User::factory()->create())
            ->post(route('servizi.store'), ['nome' => 'X', 'tipo' => 'boh', 'rinnovo' => 'boh', 'scadenza' => '2027-01-01', 'costo' => 0, 'prezzo' => 0])
            ->assertSessionHasErrors(['tipo', 'rinnovo']);
    }

    public function test_store_rejects_contenitore_of_another_cliente(): void
    {
        $cliente = Cliente::factory()->create();
        $altro = Contenitore::factory()->create();

        $this->actingAs(User::factory()->create())
            ->post(route('servizi.store'), [
                'cliente_id' => $cliente->id,
                'contenitore_id' => $altro->id,
                'nome' => 'Hosting',
                'tipo' => 'hosting',
                'rinnovo' => 'annuale',
                'scadenza' => '2027-01-01',
                'costo' => 10,
                'prezzo' => 20,
            ])
            ->assertSessionHasErrors('contenitore_id');

        $this->assertDatabaseCount('servizi', 0);
    }

    public function test_store_rejects_contenitore_on_internal_service(): void
    {
        $this->actingAs(User::factory()->create())
            ->post(route('servizi.store'), [
                'contenitore_id' => Contenitore::factory()->create()->id,
                'nome' => 'Licenza interna',
                'tipo' => 'licenza',
                'rinnovo' => 'annuale',
                'scadenza' => '2027-01-01',
                'costo' => 10,
                'prezzo' => 0,
            ])
            ->assertSessionHasErrors('contenitore_id');
    }
}
