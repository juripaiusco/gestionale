<?php

namespace App\Http\Middleware;

use App\Models\Contenitore;
use App\Models\Fattura;
use App\Models\Preventivo;
use App\Models\RegistrazioneOre;
use App\Models\Scadenza;
use Illuminate\Http\Request;
use Inertia\Middleware;

class HandleInertiaRequests extends Middleware
{
    /**
     * The root template that's loaded on the first page visit.
     *
     * @see https://inertiajs.com/server-side-setup#root-template
     *
     * @var string
     */
    protected $rootView = 'app';

    /**
     * Determines the current asset version.
     *
     * @see https://inertiajs.com/asset-versioning
     */
    public function version(Request $request): ?string
    {
        return parent::version($request);
    }

    /**
     * Define the props that are shared by default.
     *
     * @see https://inertiajs.com/shared-data
     *
     * @return array<string, mixed>
     */
    public function share(Request $request): array
    {
        return [
            ...parent::share($request),
            'auth' => [
                'user' => $request->user()?->only('id', 'name', 'email'),
            ],
            'app' => [
                'name' => config('app.name'),
                'version' => config('app.version'),
            ],
            'flash' => [
                'toast' => fn () => $request->session()->get('toast'),
            ],
            'shell' => fn () => $request->user() ? $this->shellData() : null,
        ];
    }

    /**
     * Dati leggeri sempre disponibili nella shell (sidebar, topbar, telemetria e notifiche).
     *
     * @return array<string, mixed>
     */
    private function shellData(): array
    {
        $oggi = today();
        $inizio14 = $oggi->copy()->subDays(13);

        // Serie giornaliera ore ultimi 14 giorni per la sparkline nella topbar
        $orePerGiorno = [];
        for ($i = 13; $i >= 0; $i--) {
            $orePerGiorno[$oggi->copy()->subDays($i)->toDateString()] = 0.0;
        }

        // Somma per giorno nel database: arrivano al più 14 righe, non tutte le registrazioni
        RegistrazioneOre::query()
            ->whereDate('data', '>=', $inizio14->toDateString())
            ->whereDate('data', '<=', $oggi->toDateString())
            ->selectRaw('DATE(data) as giorno, SUM(ore) as totale')
            ->groupByRaw('DATE(data)')
            ->toBase()
            ->get()
            ->each(function (object $riga) use (&$orePerGiorno): void {
                if (array_key_exists($riga->giorno, $orePerGiorno)) {
                    $orePerGiorno[$riga->giorno] = round((float) $riga->totale, 2);
                }
            });

        $serie14gg = array_values($orePerGiorno);
        $oreSettimana = round(array_sum(array_slice($serie14gg, -7)), 1);

        // Preventivi pendenti
        $preventiviBozza = Preventivo::query()
            ->select(['id', 'cliente_id', 'numero', 'data'])
            ->where('stato', 'bozza')
            ->with('cliente:id,nome')
            ->orderBy('data')
            ->get();

        $preventiviInviati = Preventivo::query()
            ->where('stato', 'inviato')
            ->count();

        // Fatture scadute non pagate (escluse bozze autorinnovo)
        $fattureScadute = Fattura::query()
            ->select(['id', 'cliente_id', 'numero', 'data', 'scadenza', 'importo', 'aliquota_iva', 'bozza', 'pagata_il'])
            ->scadute()
            ->with('cliente:id,nome')
            ->orderBy('scadenza')
            ->get();

        $fatturatoBloccato = round((float) $fattureScadute->sum(fn (Fattura $f) => $f->totale()), 2);

        // Progetti aperti (totale + urgenti + a rischio secondo la stessa formula della Dashboard)
        // avanzamento() calcolato una volta sola per contenitore
        $progettiAperti = Contenitore::query()
            ->select(['id', 'cliente_id', 'codice', 'tipo', 'priorita', 'ore_vendute', 'data_fine'])
            ->where('stato', 'aperto')
            ->with('cliente:id,nome')
            ->withSum('ore', 'ore')
            ->get()
            ->map(fn (Contenitore $c) => ['contenitore' => $c, 'avanzamento' => $c->avanzamento()])
            ->sortBy([
                fn ($a, $b) => Contenitore::LIVELLI[$a['avanzamento']['livello']] <=> Contenitore::LIVELLI[$b['avanzamento']['livello']],
                fn ($a, $b) => ($a['contenitore']->priorita ?? 10) <=> ($b['contenitore']->priorita ?? 10),
                fn ($a, $b) => ($a['contenitore']->data_fine?->toDateString() ?? '9999') <=> ($b['contenitore']->data_fine?->toDateString() ?? '9999'),
            ])
            ->values();

        $cumulate = 0.0;
        $progettiARischio = 0;

        foreach ($progettiAperti as ['contenitore' => $c, 'avanzamento' => $av]) {
            $oreVendute = $c->ore_vendute !== null ? (float) $c->ore_vendute : null;
            $oreResidue = $oreVendute !== null ? round($oreVendute - $c->oreUsate(), 2) : null;
            $residuePos = max($oreResidue ?? 0.0, 0.0);
            $cumulate = round($cumulate + $residuePos, 2);
            $disponibili = Contenitore::oreDisponibili($c->data_fine);
            $giorni = $av['giorni'];

            $isLate = $giorni !== null && $giorni < 0;
            $isRisk = $giorni !== null && $giorni > 7 && $disponibili !== null && $residuePos > 0 && $cumulate > $disponibili;

            if ($isLate || $isRisk) {
                $progettiARischio++;
            }
        }

        $progettiUrgenti = $progettiAperti
            ->filter(fn (array $p) => $p['avanzamento']['livello'] === 'urgente')
            ->values();

        $etichette = $progettiAperti->map(fn (array $p) => $p['avanzamento']['etichetta']);

        // Scadenze attive scadute o entro 7 giorni
        $scadenzeVicine = Scadenza::query()
            ->select(['id', 'cliente_id', 'nome', 'scadenza'])
            ->where('attivo', true)
            ->whereDate('scadenza', '<=', $oggi->copy()->addDays(7)->toDateString())
            ->with('cliente:id,nome')
            ->orderBy('scadenza')
            ->get();

        // Prossima scadenza attiva in assoluto (riusa $scadenzeVicine se presente, altrimenti 1 query costante)
        $prossimaScadenza = $scadenzeVicine->first() ?? Scadenza::query()
            ->select(['id', 'cliente_id', 'nome', 'scadenza'])
            ->where('attivo', true)
            ->with('cliente:id,nome')
            ->orderBy('scadenza')
            ->first();

        $notifiche = collect();

        foreach ($progettiUrgenti as ['contenitore' => $c, 'avanzamento' => $av]) {
            $notifiche->push([
                'id' => "prj-{$c->id}",
                'livello' => 'urgente',
                'categoria' => 'Progetto',
                'titolo' => $c->cliente?->nome ?? $c->codice,
                'dettaglio' => "{$av['etichetta']} · {$c->codice}",
                'href' => route('contenitori.edit', $c),
            ]);
        }

        foreach ($fattureScadute as $f) {
            $ritardo = max(1, $f->giorniRitardo());
            $notifiche->push([
                'id' => "fat-{$f->id}",
                'livello' => 'urgente',
                'categoria' => 'Fattura',
                'titolo' => $f->cliente?->nome ?? $f->numero,
                'dettaglio' => "{$f->numero} · {$ritardo} gg di ritardo",
                'href' => route('fatture.edit', $f),
            ]);
        }

        foreach ($scadenzeVicine as $s) {
            $giorni = (int) $oggi->diffInDays($s->scadenza, false);
            $notifiche->push([
                'id' => "scd-{$s->id}",
                'livello' => $giorni < 0 ? 'urgente' : 'attenzione',
                'categoria' => 'Scadenza',
                'titolo' => $s->nome,
                'dettaglio' => ($s->cliente?->nome ? "{$s->cliente->nome} · " : '').($giorni < 0 ? 'scaduta da '.(-$giorni).' gg' : ($giorni === 0 ? 'oggi' : "tra {$giorni} gg")),
                'href' => route('scadenze.edit', $s),
            ]);
        }

        foreach ($preventiviBozza as $p) {
            $notifiche->push([
                'id' => "prv-{$p->id}",
                'livello' => 'attenzione',
                'categoria' => 'Preventivo',
                'titolo' => $p->cliente?->nome ?? $p->numero,
                'dettaglio' => "Da fare · {$p->numero}",
                'href' => route('preventivi.edit', $p),
            ]);
        }

        $notificheOrdinate = $notifiche
            ->sortBy(fn (array $n) => $n['livello'] === 'urgente' ? 0 : 1)
            ->values();

        $urgenti = $notificheOrdinate->where('livello', 'urgente')->count();

        return [
            'telemetry' => [
                'fatturatoBloccato' => $fatturatoBloccato,
                'fattureScaduteCount' => $fattureScadute->count(),
                'progettiARischio' => $progettiARischio,
                'prossimaScadenza' => $prossimaScadenza ? [
                    'id' => $prossimaScadenza->id,
                    'nome' => $prossimaScadenza->nome,
                    'cliente' => $prossimaScadenza->cliente?->nome,
                    'data' => $prossimaScadenza->scadenza->format('d/m'),
                    'dataIso' => $prossimaScadenza->scadenza->toDateString(),
                    'giorni' => (int) $oggi->diffInDays($prossimaScadenza->scadenza, false),
                    'href' => route('scadenze.edit', $prossimaScadenza),
                ] : null,
                'ore14gg' => $serie14gg,
                'oreSettimana' => $oreSettimana,
                'critici' => $urgenti,
            ],
            'sidebarStats' => [
                'preventiviDaFare' => $preventiviBozza->count(),
                'preventiviDaConfermare' => $preventiviInviati,
                'progettiAperti' => $progettiAperti->count(),
                'progettiCritici' => $progettiUrgenti->count(),
                'progettiScaduti' => $etichette->filter(fn (string $e) => $e === 'Scaduto')->count(),
                'pacchettiDaRinnovare' => $etichette->filter(fn (string $e) => in_array($e, ['Esaurito', 'Da rinnovare'], true))->count(),
                'fattureInRitardo' => $fattureScadute->count(),
                'oreSettimana' => $oreSettimana,
            ],
            'notifiche' => [
                'righe' => $notificheOrdinate->take(10)->all(),
                'totale' => $notificheOrdinate->count(),
                'urgenti' => $urgenti,
            ],
        ];
    }
}
