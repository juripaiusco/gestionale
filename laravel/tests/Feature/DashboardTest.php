<?php

namespace Tests\Feature;

use App\Models\Cliente;
use App\Models\Contenitore;
use App\Models\RegistrazioneOre;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class DashboardTest extends TestCase
{
    use RefreshDatabase;

    public function test_dashboard_shows_core_counters(): void
    {
        $contenitore = Contenitore::factory()->create();
        Contenitore::factory()->create(['stato' => 'chiuso', 'cliente_id' => $contenitore->cliente_id]);
        Cliente::factory()->create();
        RegistrazioneOre::factory()->create(['contenitore_id' => $contenitore->id, 'ore' => 2, 'data' => now()->toDateString()]);
        RegistrazioneOre::factory()->create(['contenitore_id' => $contenitore->id, 'ore' => 5, 'data' => now()->subMonths(2)->toDateString()]);

        $this->actingAs(User::factory()->create())
            ->get(route('dashboard'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Dashboard')
                ->where('stats.clienti', 2)
                ->where('stats.contenitoriAperti', 1)
                ->where('stats.oreMese', 2)
                ->has('contenitori', 1));
    }
}
