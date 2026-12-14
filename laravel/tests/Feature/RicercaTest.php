<?php

namespace Tests\Feature;

use App\Models\Cliente;
use App\Models\Contenitore;
use App\Models\Fattura;
use App\Models\Preventivo;
use App\Models\RegistrazioneOre;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class RicercaTest extends TestCase
{
    use RefreshDatabase;

    public function test_guest_cannot_access_global_search(): void
    {
        $this->getJson(route('ricerca', ['q' => 'osteria']))
            ->assertUnauthorized();
    }

    public function test_short_query_returns_empty_groups(): void
    {
        $this->actingAs(User::factory()->create())
            ->getJson(route('ricerca', ['q' => 'a']))
            ->assertOk()
            ->assertExactJson([
                'gruppi' => [],
                'totale' => 0,
            ]);
    }

    public function test_malformed_array_query_returns_empty_groups(): void
    {
        $this->actingAs(User::factory()->create())
            ->getJson(route('ricerca').'?q[]=osteria')
            ->assertOk()
            ->assertExactJson([
                'gruppi' => [],
                'totale' => 0,
            ]);
    }

    public function test_global_search_returns_grouped_matches_across_modules(): void
    {
        $cliente = Cliente::factory()->create(['nome' => 'Osteria del Ponte', 'codice' => 'OST']);
        Contenitore::factory()->create([
            'cliente_id' => $cliente->id,
            'codice' => 'PRJ-2026-OST-01',
            'descrizione' => 'Restyling Osteria',
        ]);
        Preventivo::factory()->create([
            'cliente_id' => $cliente->id,
            'numero' => 'P-2026-099',
            'oggetto' => 'Menu Osteria',
            'stato' => 'bozza',
        ]);
        Fattura::factory()->create([
            'cliente_id' => $cliente->id,
            'numero' => 'F-2026-099',
            'importo' => 1000,
            'aliquota_iva' => 22,
        ]);

        $this->actingAs(User::factory()->create())
            ->getJson(route('ricerca', ['q' => 'Osteria']))
            ->assertOk()
            ->assertJsonPath('totale', 4)
            ->assertJsonCount(4, 'gruppi')
            ->assertJsonPath('gruppi.0.chiave', 'clienti')
            ->assertJsonPath('gruppi.1.chiave', 'contenitori')
            ->assertJsonPath('gruppi.2.chiave', 'preventivi')
            ->assertJsonPath('gruppi.3.chiave', 'fatture');
    }

    public function test_authenticated_inertia_pages_receive_shell_telemetry_and_notifications(): void
    {
        $cliente = Cliente::factory()->create(['nome' => 'Bottega Ceramica']);
        $contenitore = Contenitore::factory()->create([
            'cliente_id' => $cliente->id,
            'tipo' => 'PRJ',
            'stato' => 'aperto',
            'data_fine' => today()->subDays(2)->toDateString(),
        ]);
        RegistrazioneOre::factory()->create([
            'contenitore_id' => $contenitore->id,
            'data' => today()->toDateString(),
            'ore' => 4.5,
        ]);
        Preventivo::factory()->create([
            'cliente_id' => $cliente->id,
            'stato' => 'bozza',
        ]);
        Fattura::factory()->create([
            'cliente_id' => $cliente->id,
            'scadenza' => today()->subDays(5)->toDateString(),
            'bozza' => false,
            'pagata_il' => null,
        ]);

        $this->actingAs(User::factory()->create())
            ->get(route('dashboard'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->has('shell.telemetry.ore14gg', 14)
                ->where('shell.telemetry.oreSettimana', 4.5)
                ->where('shell.sidebarStats.preventiviDaFare', 1)
                ->where('shell.sidebarStats.progettiAperti', 1)
                ->where('shell.sidebarStats.fattureInRitardo', 1)
                ->where('shell.sidebarStats.progettiCritici', 1)
                ->where('shell.notifiche.totale', 3)
                ->where('shell.notifiche.urgenti', 2));
    }
}
