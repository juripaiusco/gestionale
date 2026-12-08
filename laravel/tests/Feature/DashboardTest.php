<?php

namespace Tests\Feature;

use App\Models\Cliente;
use App\Models\Contenitore;
use App\Models\Fattura;
use App\Models\RegistrazioneOre;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class DashboardTest extends TestCase
{
    use RefreshDatabase;

    public function test_open_projects_are_sorted_by_urgency_then_deadline(): void
    {
        Contenitore::factory()->create(['codice' => 'PRJ-OK', 'tipo' => 'PRJ', 'data_fine' => today()->addDays(30)->toDateString()]);
        Contenitore::factory()->create(['codice' => 'PRJ-SCADUTO', 'tipo' => 'PRJ', 'data_fine' => today()->subDay()->toDateString()]);
        Contenitore::factory()->create(['codice' => 'PRJ-VICINO', 'tipo' => 'PRJ', 'data_fine' => today()->addDays(3)->toDateString()]);
        Contenitore::factory()->create(['codice' => 'PRJ-CHIUSO', 'stato' => 'chiuso']);

        $this->actingAs(User::factory()->create())
            ->get(route('dashboard'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Dashboard')
                ->where('progetti.totale', 3)
                ->where('progetti.righe.0.codice', 'PRJ-SCADUTO')
                ->where('progetti.righe.0.stato.etichetta', 'Scaduto')
                ->where('progetti.righe.1.codice', 'PRJ-VICINO')
                ->where('progetti.righe.1.stato.etichetta', 'In scadenza')
                ->where('progetti.righe.2.stato.etichetta', 'In linea')
                ->has('scadenze.righe')
                ->has('spese.righe'));
    }

    public function test_package_without_deadline_is_flagged_by_used_hours(): void
    {
        $esaurito = Contenitore::factory()->create(['tipo' => 'PKG', 'ore_vendute' => 10, 'data_fine' => null]);
        RegistrazioneOre::factory()->create(['contenitore_id' => $esaurito->id, 'ore' => 10]);
        $daRinnovare = Contenitore::factory()->create(['tipo' => 'PKG', 'ore_vendute' => 10, 'data_fine' => null]);
        RegistrazioneOre::factory()->create(['contenitore_id' => $daRinnovare->id, 'ore' => 8]);
        $aperto = Contenitore::factory()->create(['tipo' => 'PKG', 'ore_vendute' => 10, 'data_fine' => null]);

        $this->assertSame('Esaurito', $esaurito->avanzamento()['etichetta']);
        $this->assertSame('Da rinnovare', $daRinnovare->avanzamento()['etichetta']);
        $this->assertSame('Pacchetto aperto', $aperto->avanzamento()['etichetta']);
    }

    public function test_unpaid_invoices_are_listed_most_late_first(): void
    {
        $cliente = Cliente::factory()->create(['nome' => 'Rossi', 'email' => 'rossi@example.com']);
        Fattura::factory()->create(['cliente_id' => $cliente->id, 'numero' => 'F-POCO', 'data' => today()->subDays(40)->toDateString(), 'scadenza' => today()->subDays(3)->toDateString()]);
        Fattura::factory()->create(['cliente_id' => $cliente->id, 'numero' => 'F-MOLTO', 'data' => today()->subDays(60)->toDateString(), 'scadenza' => today()->subDays(20)->toDateString()]);
        Fattura::factory()->create(['numero' => 'F-SENZA-SCADENZA', 'data' => today()->subDays(5)->toDateString(), 'scadenza' => null]);
        Fattura::factory()->create(['numero' => 'F-LONTANA', 'scadenza' => today()->addDays(60)->toDateString()]);
        Fattura::factory()->pagata()->create(['numero' => 'F-PAGATA', 'scadenza' => today()->subDays(30)->toDateString()]);

        $this->actingAs(User::factory()->create())
            ->get(route('dashboard'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->where('fatture.totale', 3)
                ->where('fatture.righe.0.numero', 'F-MOLTO')
                ->where('fatture.righe.0.ritardo', 20)
                ->where('fatture.righe.0.cliente', 'Rossi')
                ->where('fatture.righe.0.email', 'rossi@example.com')
                ->where('fatture.righe.0.livello', 'urgente')
                ->where('fatture.righe.1.numero', 'F-SENZA-SCADENZA')
                ->where('fatture.righe.1.ritardo', 5)
                ->where('fatture.righe.2.numero', 'F-POCO'));
    }
}
