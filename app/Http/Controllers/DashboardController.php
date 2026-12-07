<?php

namespace App\Http\Controllers;

use App\Models\Cliente;
use App\Models\Contenitore;
use App\Models\RegistrazioneOre;
use Inertia\Inertia;
use Inertia\Response;

class DashboardController extends Controller
{
    /**
     * Cruscotto iniziale: numeri di base del nucleo dati e ultimi contenitori
     * aperti con le ore usate. Le metriche vere arriveranno con i moduli.
     */
    public function index(): Response
    {
        $inizioMese = now()->startOfMonth()->toDateString();

        $contenitori = Contenitore::query()
            ->where('stato', 'aperto')
            ->with('cliente:id,nome')
            ->withSum('ore', 'ore')
            ->latest('id')
            ->limit(8)
            ->get()
            ->map(fn (Contenitore $c) => [
                'id' => $c->id,
                'codice' => $c->codice,
                'cliente' => $c->cliente?->nome,
                'tipo' => Contenitore::TIPI[$c->tipo] ?? $c->tipo,
                'oreVendute' => $c->ore_vendute !== null ? (float) $c->ore_vendute : null,
                'oreUsate' => $c->oreUsate(),
            ]);

        return Inertia::render('Dashboard', [
            'stats' => [
                'clienti' => Cliente::count(),
                'contenitoriAperti' => Contenitore::where('stato', 'aperto')->count(),
                'oreMese' => (float) RegistrazioneOre::where('data', '>=', $inizioMese)->sum('ore'),
            ],
            'contenitori' => $contenitori,
        ]);
    }
}
