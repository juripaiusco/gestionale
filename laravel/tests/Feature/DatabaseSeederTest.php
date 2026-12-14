<?php

namespace Tests\Feature;

use App\Models\Cliente;
use App\Models\Contenitore;
use App\Models\Fattura;
use App\Models\Preventivo;
use App\Models\RegistrazioneOre;
use App\Models\Scadenza;
use App\Models\ScadenzaRiga;
use App\Models\Servizio;
use App\Models\Spesa;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Hash;
use Tests\TestCase;

class DatabaseSeederTest extends TestCase
{
    use RefreshDatabase;

    public function test_seeder_creates_test_user_and_sample_data(): void
    {
        $this->seed();

        $user = User::where('email', 'admin@example.com')->first();

        $this->assertNotNull($user);
        $this->assertTrue(Hash::check('12345', $user->password));
        $this->assertSame(9, Cliente::count());
        $this->assertSame(13, Contenitore::count());
        $this->assertSame(12, Contenitore::where('stato', 'aperto')->count());
        $this->assertSame(8, Contenitore::where('stato', 'aperto')->whereNotNull('data_fine')->count());
        $this->assertSame(23, RegistrazioneOre::count());
        $this->assertSame(6, Preventivo::count());
        $this->assertSame(2, Preventivo::where('stato', 'bozza')->count());
        $this->assertSame(3, Preventivo::where('stato', 'inviato')->count());
        $this->assertSame(7, Fattura::count());
        $this->assertSame(5, Fattura::nonPagate()->count());
        $this->assertSame(2, Servizio::count());
        $this->assertSame(5, Scadenza::count());
        $this->assertSame(10, ScadenzaRiga::count());
        $this->assertSame(5, Spesa::count());

        // Verifica la relazione padre-figlio INT-*-AGRI-03 -> PKG-*-AGRI-01
        $anno = today()->year;
        $figlio = Contenitore::where('codice', "INT-{$anno}-AGRI-03")->with('parent')->first();
        $this->assertNotNull($figlio);
        $this->assertSame("PKG-{$anno}-AGRI-01", $figlio->parent?->codice);

        // Verifica che la dashboard con i dati demo copra tutti gli stati progetto previsti
        $response = $this->actingAs($user)->get(route('dashboard'))->assertOk();
        $chiavi = collect($response->viewData('page')['props']['progetti']['righe'])
            ->pluck('stato.chiave')
            ->unique()
            ->values()
            ->all();

        foreach (['late', 'risk', 'soon', 'ok', 'renew-x', 'renew', 'pkg', 'none'] as $statoAtteso) {
            $this->assertContains($statoAtteso, $chiavi, "Stato dashboard mancante nei dati demo: {$statoAtteso}");
        }
    }

    public function test_seeder_does_nothing_in_production(): void
    {
        $this->app['env'] = 'production';

        $this->seed();

        $this->assertSame(0, User::count());
        $this->assertSame(0, Cliente::count());
    }
}
