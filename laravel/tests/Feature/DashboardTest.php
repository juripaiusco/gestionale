<?php

namespace Tests\Feature;

use App\Http\Middleware\HandleInertiaRequests;
use App\Models\Cliente;
use App\Models\Contenitore;
use App\Models\Fattura;
use App\Models\Preventivo;
use App\Models\RegistrazioneOre;
use App\Models\Scadenza;
use App\Models\Spesa;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\Request;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\DB;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class DashboardTest extends TestCase
{
    use RefreshDatabase;

    public function test_open_projects_without_priority_are_sorted_by_deadline(): void
    {
        Contenitore::factory()->create(['codice' => 'PRJ-OK', 'tipo' => 'PRJ', 'ore_vendute' => null, 'data_fine' => today()->addDays(30)->toDateString()]);
        Contenitore::factory()->create(['codice' => 'PRJ-SCADUTO', 'tipo' => 'PRJ', 'data_fine' => today()->subDay()->toDateString()]);
        Contenitore::factory()->create(['codice' => 'PRJ-VICINO', 'tipo' => 'PRJ', 'ore_vendute' => null, 'data_fine' => today()->addDays(3)->toDateString()]);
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
                ->has('uscite'));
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

    public function test_package_with_deadline_takes_the_worse_of_date_and_hours(): void
    {
        $avanzamento = function (string $tipo, int $giorni, float $ore): array {
            $contenitore = Contenitore::factory()->create(['tipo' => $tipo, 'ore_vendute' => 10, 'data_fine' => today()->addDays($giorni)->toDateString()]);
            RegistrazioneOre::factory()->create(['contenitore_id' => $contenitore->id, 'ore' => $ore]);

            return $contenitore->avanzamento();
        };

        $this->assertSame(['etichetta' => 'In linea', 'livello' => 'ok', 'giorni' => 30], $avanzamento('PKG', 30, 7));
        $this->assertSame(['etichetta' => 'Da rinnovare', 'livello' => 'attenzione', 'giorni' => 30], $avanzamento('PKG', 30, 7.5));
        $this->assertSame(['etichetta' => 'Esaurito', 'livello' => 'urgente', 'giorni' => 30], $avanzamento('PKG', 30, 10));
        $this->assertSame(['etichetta' => 'In scadenza', 'livello' => 'attenzione', 'giorni' => 3], $avanzamento('PKG', 3, 8));
        $this->assertSame(['etichetta' => 'Esaurito', 'livello' => 'urgente', 'giorni' => 3], $avanzamento('PKG', 3, 10));
        $this->assertSame(['etichetta' => 'Scaduto', 'livello' => 'urgente', 'giorni' => -1], $avanzamento('PKG', -1, 10));
        $this->assertSame(['etichetta' => 'In linea', 'livello' => 'ok', 'giorni' => 30], $avanzamento('PRJ', 30, 12));
    }

    public function test_exhausted_package_with_deadline_is_reported_and_keeps_its_date(): void
    {
        $pacchetto = Contenitore::factory()->create(['codice' => 'PKG-DATA', 'tipo' => 'PKG', 'ore_vendute' => 10, 'data_fine' => today()->addDays(30)->toDateString()]);
        RegistrazioneOre::factory()->create(['contenitore_id' => $pacchetto->id, 'ore' => 10]);

        $this->actingAs(User::factory()->create())
            ->get(route('dashboard'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->where('shell.sidebarStats.pacchettiDaRinnovare', 1)
                ->where('shell.notifiche.righe.0.dettaglio', 'Esaurito · PKG-DATA')
                ->where('progetti.righe.0.stato.etichetta', 'Esaurito')
                ->where('progetti.righe.0.stato.giorni', 30)
                ->where('progetti.righe.0.stato.chiave', 'ok'));
    }

    public function test_shell_counts_overdue_projects_and_packages_to_renew(): void
    {
        Contenitore::factory()->create(['tipo' => 'PRJ', 'data_fine' => today()->subDay()->toDateString()]);
        Contenitore::factory()->create(['tipo' => 'PRJ', 'data_fine' => today()->addDays(30)->toDateString()]);
        $esaurito = Contenitore::factory()->create(['tipo' => 'PKG', 'ore_vendute' => 10, 'data_fine' => null]);
        RegistrazioneOre::factory()->create(['contenitore_id' => $esaurito->id, 'ore' => 10]);
        $daRinnovare = Contenitore::factory()->create(['tipo' => 'PKG', 'ore_vendute' => 10, 'data_fine' => null]);
        RegistrazioneOre::factory()->create(['contenitore_id' => $daRinnovare->id, 'ore' => 8]);
        Contenitore::factory()->create(['tipo' => 'PKG', 'ore_vendute' => 10, 'data_fine' => null]);
        Contenitore::factory()->create(['tipo' => 'PRJ', 'stato' => 'chiuso', 'data_fine' => today()->subDays(5)->toDateString()]);

        $this->actingAs(User::factory()->create())
            ->get(route('clienti'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->where('shell.sidebarStats.progettiAperti', 5)
                ->where('shell.sidebarStats.progettiScaduti', 1)
                ->where('shell.sidebarStats.pacchettiDaRinnovare', 2));
    }

    public function test_shell_queries_do_not_grow_with_data(): void
    {
        $contaQuery = function (): int {
            $request = Request::create('/clienti');
            $request->setUserResolver(fn () => User::first());
            $request->setLaravelSession(app('session.store'));
            $shell = (new HandleInertiaRequests)->share($request)['shell'];

            DB::flushQueryLog();
            DB::enableQueryLog();
            $shell();
            DB::disableQueryLog();

            return count(DB::getQueryLog());
        };
        $popola = function (): void {
            $contenitore = Contenitore::factory()->create(['tipo' => 'PRJ', 'data_fine' => today()->subDay()->toDateString()]);
            RegistrazioneOre::factory()->create(['contenitore_id' => $contenitore->id, 'data' => today()->toDateString()]);
            Preventivo::factory()->create(['stato' => 'bozza']);
            Fattura::factory()->create(['bozza' => false, 'scadenza' => today()->subDays(3)->toDateString()]);
            Scadenza::factory()->create(['scadenza' => today()->addDays(2)->toDateString()]);
        };

        User::factory()->create();
        $popola();
        $conPochi = $contaQuery();
        foreach (range(1, 4) as $i) {
            $popola();
        }

        $this->assertSame($conPochi, $contaQuery());
    }

    public function test_unpaid_invoices_are_listed_most_late_first(): void
    {
        $cliente = Cliente::factory()->create(['nome' => 'Rossi', 'email' => 'rossi@example.com']);
        Fattura::factory()->create(['cliente_id' => $cliente->id, 'numero' => 'F-POCO', 'data' => today()->subDays(40)->toDateString(), 'scadenza' => today()->subDays(3)->toDateString()]);
        Fattura::factory()->create(['cliente_id' => $cliente->id, 'importo' => 1000, 'aliquota_iva' => 22, 'numero' => 'F-MOLTO', 'data' => today()->subDays(60)->toDateString(), 'scadenza' => today()->subDays(20)->toDateString()]);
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
                ->where('fatture.righe.0.importo', 1220)
                ->where('fatture.righe.0.livello', 'urgente')
                ->where('fatture.righe.1.numero', 'F-SENZA-SCADENZA')
                ->where('fatture.righe.1.ritardo', 5)
                ->where('fatture.righe.2.numero', 'F-POCO'));
    }

    public function test_outgoings_include_overdue_and_fall_back_to_category_without_description(): void
    {
        Spesa::factory()->create(['fornitore' => 'Enel', 'descrizione' => null, 'categoria' => 'altro', 'scadenza' => today()->addDays(10)->toDateString()]);
        Spesa::factory()->create(['fornitore' => 'Erario', 'descrizione' => 'F24', 'categoria' => 'tasse', 'importo' => 890, 'scadenza' => today()->subDays(2)->toDateString()]);
        Spesa::factory()->create(['scadenza' => today()->toDateString(), 'pagata_il' => today()->toDateString()]);

        $this->actingAs(User::factory()->create())
            ->get(route('dashboard'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->has('uscite', 2)
                ->where('uscite.0.descrizione', 'F24')
                ->where('uscite.0.importo', 890)
                ->where('uscite.0.giorni', -2)
                ->where('uscite.0.tassa', true)
                ->where('uscite.1.descrizione', 'Altro')
                ->where('uscite.1.fornitore', 'Enel')
                ->where('uscite.1.data', today()->addDays(10)->toDateString())
                ->where('uscite.1.tassa', false));
    }

    public function test_outgoings_cover_sixty_days_without_farther_deliveries(): void
    {
        Spesa::factory()->create(['descrizione' => 'Limite', 'scadenza' => today()->addDays(60)->toDateString()]);
        Spesa::factory()->create(['descrizione' => 'Oltre', 'scadenza' => today()->addDays(61)->toDateString()]);

        $this->actingAs(User::factory()->create())
            ->get(route('dashboard'))
            ->assertInertia(fn (Assert $page) => $page
                ->has('uscite', 1)
                ->where('uscite.0.descrizione', 'Limite'));
    }

    public function test_outgoings_reach_the_last_open_delivery(): void
    {
        Contenitore::factory()->create(['tipo' => 'PRJ', 'data_fine' => today()->addDays(90)->toDateString()]);
        Contenitore::factory()->create(['tipo' => 'PRJ', 'stato' => 'chiuso', 'data_fine' => today()->addDays(200)->toDateString()]);
        Spesa::factory()->create(['descrizione' => 'Entro la consegna', 'scadenza' => today()->addDays(90)->toDateString()]);
        Spesa::factory()->create(['descrizione' => 'Dopo la consegna', 'scadenza' => today()->addDays(91)->toDateString()]);

        $this->actingAs(User::factory()->create())
            ->get(route('dashboard'))
            ->assertInertia(fn (Assert $page) => $page
                ->has('uscite', 1)
                ->where('uscite.0.descrizione', 'Entro la consegna'));
    }

    public function test_dashboard_opens_without_any_data(): void
    {
        $this->actingAs(User::factory()->create())
            ->get(route('dashboard'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->has('uscite', 0)
                ->where('progetti.totale', 0)
                ->where('fatture.totale', 0));
    }

    public function test_renewals_show_expired_first_and_skip_inactive(): void
    {
        $cliente = Cliente::factory()->create(['nome' => 'Rossi']);
        Scadenza::factory()->create(['cliente_id' => $cliente->id, 'nome' => 'rossi.it', 'scadenza' => today()->addDays(12)->toDateString()]);
        Scadenza::factory()->create(['nome' => 'Hosting scaduto', 'scadenza' => today()->subDays(4)->toDateString()]);
        Scadenza::factory()->create(['nome' => 'Spenta', 'attivo' => false, 'scadenza' => today()->addDays(2)->toDateString()]);
        Scadenza::factory()->create(['nome' => 'Lontana', 'scadenza' => today()->addDays(90)->toDateString()]);

        $this->actingAs(User::factory()->create())
            ->get(route('dashboard'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->where('scadenze.totale', 2)
                ->where('scadenze.righe.0.descrizione', 'Hosting scaduto')
                ->where('scadenze.righe.0.livello', 'urgente')
                ->where('scadenze.righe.1.descrizione', 'rossi.it')
                ->where('scadenze.righe.1.cliente', 'Rossi'));
    }

    public function test_priority_comes_before_deadline_and_urgency(): void
    {
        Contenitore::factory()->create(['codice' => 'PRJ-SENZA', 'tipo' => 'PRJ', 'priorita' => null, 'data_fine' => today()->addDays(20)->toDateString()]);
        Contenitore::factory()->create(['codice' => 'PRJ-P3', 'tipo' => 'PRJ', 'priorita' => 3, 'data_fine' => today()->addDays(15)->toDateString()]);
        Contenitore::factory()->create(['codice' => 'PRJ-P1', 'tipo' => 'PRJ', 'priorita' => 1, 'data_fine' => today()->addDays(40)->toDateString()]);
        Contenitore::factory()->create(['codice' => 'PRJ-SCADUTO', 'tipo' => 'PRJ', 'priorita' => 9, 'data_fine' => today()->subDay()->toDateString()]);

        $this->actingAs(User::factory()->create())
            ->get(route('dashboard'))
            ->assertInertia(fn (Assert $page) => $page
                ->where('progetti.righe.0.codice', 'PRJ-P1')
                ->where('progetti.righe.1.codice', 'PRJ-P3')
                ->where('progetti.righe.2.codice', 'PRJ-SCADUTO')
                ->where('progetti.righe.3.codice', 'PRJ-SENZA'));
    }

    public function test_dashboard_exposes_all_open_projects_with_timeline_and_margin_fields(): void
    {
        $cliente = Cliente::factory()->create(['nome' => 'Osteria del Ponte']);
        $padre = Contenitore::factory()->create([
            'cliente_id' => $cliente->id,
            'codice' => 'PKG-PADRE-01',
            'tipo' => 'PKG',
            'ore_vendute' => 20,
            'importo' => 1000,
            'data_fine' => null,
        ]);
        $figlio = Contenitore::factory()->create([
            'cliente_id' => $cliente->id,
            'parent_id' => $padre->id,
            'codice' => 'PRJ-FIGLIO-01',
            'tipo' => 'PRJ',
            'priorita' => 1,
            'ore_vendute' => 200,
            'importo' => 3200,
            'data_inizio' => today()->subDays(5)->toDateString(),
            'data_fine' => today()->addDays(12)->toDateString(),
        ]);
        RegistrazioneOre::factory()->create(['contenitore_id' => $figlio->id, 'ore' => 10]);

        // Crea altri 6 contenitori aperti per verificare che la dashboard non tronchi a 6
        Contenitore::factory(6)->create(['cliente_id' => $cliente->id, 'tipo' => 'PRJ', 'data_fine' => today()->addDays(60)->toDateString()]);

        $this->actingAs(User::factory()->create())
            ->get(route('dashboard'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Dashboard')
                ->where('oggi', today()->toDateString())
                ->where('progetti.totale', 7)
                ->has('progetti.righe', 7)
                ->where('progetti.righe.0.codice', 'PRJ-FIGLIO-01')
                ->where('progetti.righe.0.tipo', 'Progetto')
                ->where('progetti.righe.0.tipoCodice', 'PRJ')
                ->where('progetti.righe.0.padre', 'PKG-PADRE-01')
                ->where('progetti.righe.0.importo', 3200)
                ->where('progetti.righe.0.oreResidue', 190)
                ->where('progetti.righe.0.stato.chiave', 'risk')
                ->where('progetti.righe.0.stato.etichetta', 'A rischio'));
    }

    public function test_only_projects_packages_interventions_and_monthly_subscriptions_are_listed(): void
    {
        foreach (['PRJ', 'PKG', 'INV', 'INT', 'MKT'] as $tipo) {
            Contenitore::factory()->create(['codice' => "{$tipo}-01", 'tipo' => $tipo]);
        }
        $abbonamento = fn (string $codice, ?string $inizio, ?string $fine) => Contenitore::factory()
            ->create(['codice' => $codice, 'tipo' => 'ABB', 'data_inizio' => $inizio, 'data_fine' => $fine]);
        $abbonamento('ABB-31-GIORNI', '2027-01-01', '2027-02-01');
        $abbonamento('ABB-32-GIORNI', '2027-01-01', '2027-02-02');
        $abbonamento('ABB-SENZA-INIZIO', null, '2027-01-31');
        $abbonamento('ABB-SENZA-FINE', '2027-01-01', null);

        $this->assertEqualsCanonicalizing(
            ['PRJ-01', 'PKG-01', 'INV-01', 'ABB-31-GIORNI'],
            Contenitore::progettiAperti()->pluck('contenitore.codice')->all(),
        );
    }

    public function test_parent_is_replaced_by_its_open_children_and_counts_their_hours(): void
    {
        $padre = Contenitore::factory()->create(['codice' => 'PKG-PADRE', 'ore_vendute' => 10]);
        $figlio = Contenitore::factory()->create(['codice' => 'INV-FIGLIO', 'tipo' => 'INV', 'parent_id' => $padre->id, 'ore_vendute' => 3]);
        RegistrazioneOre::factory()->create(['contenitore_id' => $padre->id, 'ore' => 2]);
        RegistrazioneOre::factory()->create(['contenitore_id' => $figlio->id, 'ore' => 6]);

        $this->assertSame(['INV-FIGLIO'], Contenitore::progettiAperti()->pluck('contenitore.codice')->all());

        $figlio->update(['stato' => 'chiuso']);
        $progetti = Contenitore::progettiAperti();

        $this->assertSame(['PKG-PADRE'], $progetti->pluck('contenitore.codice')->all());
        $this->assertSame(8.0, $progetti[0]['contenitore']->oreUsate());
        $this->assertSame(8.0, $padre->fresh()->oreUsate());
        $this->assertSame('renew', $progetti[0]['stato']['chiave']);
    }

    public function test_available_hours_are_mornings_plus_tuesday_and_thursday_afternoons(): void
    {
        $this->travelTo('2027-01-02 09:00:00');

        $this->assertSame(21.0, Contenitore::oreDisponibili(Carbon::parse('2027-01-10')));
        $this->assertSame(84.0, Contenitore::oreDisponibili(Carbon::parse('2027-01-31')));
        $this->assertSame(0.0, Contenitore::oreDisponibili(Carbon::parse('2027-01-01')));
        $this->assertNull(Contenitore::oreDisponibili(null));

        $this->travelTo('2027-01-05 18:00:00');
        $this->assertSame(6.0, Contenitore::oreDisponibili(Carbon::parse('2027-01-05')));
    }

    public function test_risk_prevails_over_near_deadline_using_cumulative_hours(): void
    {
        $this->travelTo('2027-01-04 09:00:00');
        // Da lunedì a mercoledì: 3 + 6 + 3 = 12 ore disponibili.
        $primo = Contenitore::factory()->create(['tipo' => 'PRJ', 'priorita' => 1, 'ore_vendute' => 12, 'data_fine' => '2027-01-06']);
        Contenitore::factory()->create(['tipo' => 'PRJ', 'priorita' => 2, 'ore_vendute' => 1, 'data_fine' => '2027-01-06']);

        $progetti = Contenitore::progettiAperti();
        $this->assertSame(['soon', 'risk'], $progetti->pluck('stato.chiave')->all());
        $this->assertSame([12.0, 13.0], $progetti->pluck('oreCumulate')->all());

        // Le ore sforate non liberano tempo per i lavori successivi.
        RegistrazioneOre::factory()->create(['contenitore_id' => $primo->id, 'ore' => 20]);
        $this->assertSame([0.0, 1.0], Contenitore::progettiAperti()->pluck('oreCumulate')->all());
    }

    public function test_projects_at_risk_are_counted_but_not_notified(): void
    {
        Contenitore::factory()->create(['tipo' => 'PRJ', 'ore_vendute' => 500, 'data_fine' => today()->addDays(12)->toDateString()]);

        $this->actingAs(User::factory()->create())
            ->get(route('clienti'))
            ->assertInertia(fn (Assert $page) => $page
                ->where('shell.telemetry.progettiARischio', 1)
                ->where('shell.notifiche.totale', 0));
    }

    public function test_dashboard_exposes_quotes_to_do_and_to_confirm_and_hides_resolved_ones(): void
    {
        $cliente = Cliente::factory()->create(['nome' => 'Studio Ferri']);
        $bozza = Preventivo::factory()->create([
            'cliente_id' => $cliente->id,
            'numero' => 'P-2026-001',
            'data' => today()->subDays(9)->toDateString(),
            'oggetto' => 'Sito istituzionale',
            'importo' => 2500,
            'stato' => 'bozza',
        ]);
        Preventivo::factory()->create([
            'cliente_id' => $cliente->id,
            'numero' => 'P-2026-002',
            'data' => today()->subDays(18)->toDateString(),
            'oggetto' => 'E-commerce',
            'importo' => 4200,
            'stato' => 'inviato',
        ]);
        Preventivo::factory()->create([
            'cliente_id' => $cliente->id,
            'numero' => 'P-2026-003',
            'stato' => 'accettato',
        ]);

        $user = User::factory()->create();

        $this->actingAs($user)
            ->get(route('dashboard'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->where('preventiviDaFare.totale', 1)
                ->where('preventiviDaFare.totaleImporto', 2500)
                ->where('preventiviDaFare.righe.0.numero', 'P-2026-001')
                ->where('preventiviDaFare.righe.0.livello', 'urgente')
                ->where('preventiviDaConfermare.totale', 1)
                ->where('preventiviDaConfermare.totaleImporto', 4200)
                ->where('preventiviDaConfermare.righe.0.numero', 'P-2026-002')
                ->where('preventiviDaConfermare.righe.0.livello', 'attenzione'));

        // Risolvendo il preventivo da fare (passandolo a inviato), il blocco "da fare" diventa vuoto
        $bozza->update(['stato' => 'inviato']);

        $this->actingAs($user)
            ->get(route('dashboard'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->where('preventiviDaFare.totale', 0)
                ->where('preventiviDaFare.righe', [])
                ->where('preventiviDaConfermare.totale', 2));
    }

    public function test_shell_telemetry_exposes_blocked_revenue_at_risk_projects_and_next_deadline(): void
    {
        $cliente = Cliente::factory()->create(['nome' => 'Cantina Valbruna']);

        // Fatture scadute non pagate e non bozza: 1000 + 22% (1220) e 500 + 0% (500) = 1720
        Fattura::factory()->create([
            'cliente_id' => $cliente->id,
            'importo' => 1000,
            'aliquota_iva' => 22,
            'bozza' => false,
            'pagata_il' => null,
            'scadenza' => today()->subDays(5)->toDateString(),
        ]);
        Fattura::factory()->create([
            'cliente_id' => $cliente->id,
            'importo' => 500,
            'aliquota_iva' => 0,
            'bozza' => false,
            'pagata_il' => null,
            'scadenza' => today()->subDays(2)->toDateString(),
        ]);
        // Escluse: bozza, pagata, non ancora scaduta
        Fattura::factory()->create([
            'cliente_id' => $cliente->id,
            'importo' => 999,
            'aliquota_iva' => 22,
            'bozza' => true,
            'pagata_il' => null,
            'scadenza' => today()->subDays(10)->toDateString(),
        ]);
        Fattura::factory()->pagata()->create([
            'cliente_id' => $cliente->id,
            'importo' => 888,
            'aliquota_iva' => 22,
            'scadenza' => today()->subDays(10)->toDateString(),
        ]);
        Fattura::factory()->create([
            'cliente_id' => $cliente->id,
            'importo' => 777,
            'aliquota_iva' => 22,
            'bozza' => false,
            'pagata_il' => null,
            'scadenza' => today()->addDays(15)->toDateString(),
        ]);

        // Progetti: 1 scaduto (late), 1 a rischio sforamento ore (risk), 1 in linea, 1 chiuso
        Contenitore::factory()->create([
            'cliente_id' => $cliente->id,
            'tipo' => 'PRJ',
            'stato' => 'aperto',
            'ore_vendute' => 10,
            'data_fine' => today()->subDays(2)->toDateString(),
        ]);
        Contenitore::factory()->create([
            'cliente_id' => $cliente->id,
            'tipo' => 'PRJ',
            'stato' => 'aperto',
            'priorita' => 1,
            'ore_vendute' => 200,
            'data_fine' => today()->addDays(12)->toDateString(),
        ]);
        Contenitore::factory()->create([
            'cliente_id' => $cliente->id,
            'tipo' => 'PRJ',
            'stato' => 'aperto',
            'ore_vendute' => 4,
            'data_fine' => today()->addDays(90)->toDateString(),
        ]);
        Contenitore::factory()->create([
            'cliente_id' => $cliente->id,
            'tipo' => 'PRJ',
            'stato' => 'chiuso',
            'data_fine' => today()->subDays(5)->toDateString(),
        ]);

        // Scadenze: una inattiva più vicina (va ignorata), una attiva tra 14gg, una attiva tra 40gg
        Scadenza::factory()->create([
            'cliente_id' => $cliente->id,
            'nome' => 'Dominio disattivo',
            'attivo' => false,
            'scadenza' => today()->addDays(1)->toDateString(),
        ]);
        $prossima = Scadenza::factory()->create([
            'cliente_id' => $cliente->id,
            'nome' => 'Hosting Valbruna',
            'attivo' => true,
            'scadenza' => today()->addDays(14)->toDateString(),
        ]);
        Scadenza::factory()->create([
            'cliente_id' => $cliente->id,
            'nome' => 'Certificato lontano',
            'attivo' => true,
            'scadenza' => today()->addDays(40)->toDateString(),
        ]);

        $this->actingAs(User::factory()->create())
            ->get(route('clienti'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->where('shell.telemetry.fatturatoBloccato', 1720)
                ->where('shell.telemetry.fattureScaduteCount', 2)
                ->where('shell.telemetry.progettiARischio', 2)
                ->where('shell.telemetry.prossimaScadenza.id', $prossima->id)
                ->where('shell.telemetry.prossimaScadenza.nome', 'Hosting Valbruna')
                ->where('shell.telemetry.prossimaScadenza.cliente', 'Cantina Valbruna')
                ->where('shell.telemetry.prossimaScadenza.giorni', 14));
    }

    public function test_shell_telemetry_handles_empty_state_and_overdue_deadline(): void
    {
        $user = User::factory()->create();

        // Stato completamente vuoto
        $this->actingAs($user)
            ->get(route('clienti'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->where('shell.telemetry.fatturatoBloccato', 0)
                ->where('shell.telemetry.fattureScaduteCount', 0)
                ->where('shell.telemetry.progettiARischio', 0)
                ->where('shell.telemetry.prossimaScadenza', null));

        // Scadenza già passata (riusa $scadenzeVicine->first()) e fattura scaduta senza data di scadenza
        $cliente = Cliente::factory()->create(['nome' => 'Studio Ferri']);
        Fattura::factory()->create([
            'cliente_id' => $cliente->id,
            'importo' => 250,
            'aliquota_iva' => 22,
            'bozza' => false,
            'pagata_il' => null,
            'data' => today()->subDays(4)->toDateString(),
            'scadenza' => null,
        ]);
        $scaduta = Scadenza::factory()->create([
            'cliente_id' => $cliente->id,
            'nome' => 'Rinnovo PEC',
            'attivo' => true,
            'scadenza' => today()->subDays(3)->toDateString(),
        ]);

        $this->actingAs($user)
            ->get(route('clienti'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->where('shell.telemetry.fatturatoBloccato', 305)
                ->where('shell.telemetry.fattureScaduteCount', 1)
                ->where('shell.telemetry.prossimaScadenza.id', $scaduta->id)
                ->where('shell.telemetry.prossimaScadenza.giorni', -3));
    }
}
