<?php

namespace App\Http\Controllers;

use App\Models\Contenitore;
use App\Models\Fattura;
use App\Models\Preventivo;
use App\Models\Scadenza;
use App\Models\Spesa;
use Illuminate\Support\Carbon;
use Illuminate\Support\Collection;
use Inertia\Inertia;
use Inertia\Response;

class DashboardController extends Controller
{
    /** Quanti elementi per i blocchi secondari (scadenze, fatture, spese). */
    private const LIMITE = 6;

    /** Orizzonte delle scadenze e delle spese in arrivo, in giorni. */
    private const ORIZZONTE = 30;

    /** Ore produttive giornaliere usate per stimare le ore disponibili fino alla deadline. */
    private const ORE_GIORNO = 6.0;

    /**
     * Cruscotto Plancia: vista completa Progetti aperti (KPI, Timeline ECharts,
     * riepilogo, elenco filtrabile/ordinabile) + blocchi operativi (scadenze,
     * fatture da incassare e spese in arrivo).
     */
    public function index(): Response
    {
        return Inertia::render('Dashboard', [
            'oggi' => today()->toDateString(),
            'aggiornato' => now()->toIso8601String(),
            'preventiviDaFare' => $this->preventiviDaFare(),
            'preventiviDaConfermare' => $this->preventiviDaConfermare(),
            'progetti' => $this->progettiAperti(),
            'scadenze' => $this->scadenze(),
            'fatture' => $this->fattureNonPagate(),
            'spese' => $this->speseInArrivo(),
        ]);
    }

    /**
     * Preventivi in bozza (da fare), dal più vecchio al più recente.
     *
     * @return array{righe: list<array<string, mixed>>, totale: int, totaleImporto: float}
     */
    private function preventiviDaFare(): array
    {
        $oggi = today();

        $righe = Preventivo::query()
            ->where('stato', 'bozza')
            ->with('cliente:id,nome')
            ->orderBy('data')
            ->orderBy('id')
            ->get()
            ->map(function (Preventivo $p) use ($oggi): array {
                $giorni = max(0, (int) $p->data->diffInDays($oggi, false));

                return [
                    'id' => $p->id,
                    'numero' => $p->numero,
                    'cliente' => $p->cliente?->nome,
                    'oggetto' => $p->oggetto,
                    'importo' => $p->importo !== null ? (float) $p->importo : null,
                    'data' => $p->data->format('d/m/Y'),
                    'giorni' => $giorni,
                    'livello' => $giorni > 7 ? 'urgente' : 'attenzione',
                    'href' => route('preventivi.edit', $p),
                ];
            });

        return [
            'righe' => $righe->all(),
            'totale' => $righe->count(),
            'totaleImporto' => round((float) $righe->sum(fn (array $r) => $r['importo'] ?? 0), 2),
        ];
    }

    /**
     * Preventivi inviati in attesa di conferma dal cliente, dal più vecchio.
     *
     * @return array{righe: list<array<string, mixed>>, totale: int, totaleImporto: float}
     */
    private function preventiviDaConfermare(): array
    {
        $oggi = today();

        $righe = Preventivo::query()
            ->where('stato', 'inviato')
            ->with('cliente:id,nome')
            ->orderBy('data')
            ->orderBy('id')
            ->get()
            ->map(function (Preventivo $p) use ($oggi): array {
                $giorniAttesa = max(0, (int) $p->data->diffInDays($oggi, false));

                return [
                    'id' => $p->id,
                    'numero' => $p->numero,
                    'cliente' => $p->cliente?->nome,
                    'oggetto' => $p->oggetto,
                    'importo' => $p->importo !== null ? (float) $p->importo : null,
                    'data' => $p->data->format('d/m/Y'),
                    'giorniAttesa' => $giorniAttesa,
                    'livello' => $giorniAttesa > 14 ? 'attenzione' : 'ok',
                    'href' => route('preventivi.edit', $p),
                ];
            });

        return [
            'righe' => $righe->all(),
            'totale' => $righe->count(),
            'totaleImporto' => round((float) $righe->sum(fn (array $r) => $r['importo'] ?? 0), 2),
        ];
    }

    /**
     * Tutti i contenitori aperti ordinati per urgenza (scaduto, in scadenza, da rinnovare…),
     * poi per priorità (1 = più urgente, vuota in fondo) e deadline, arricchiti con
     * ore residue, ore disponibili fino alla deadline, ore cumulate e chiave stato.
     *
     * @return array{righe: list<array<string, mixed>>, totale: int}
     */
    private function progettiAperti(): array
    {
        $righe = Contenitore::query()
            ->where('stato', 'aperto')
            ->with(['cliente:id,nome', 'parent:id,codice'])
            ->withSum('ore', 'ore')
            ->get()
            ->map(function (Contenitore $c): array {
                $oreVendute = $c->ore_vendute !== null ? (float) $c->ore_vendute : null;
                $oreUsate = $c->oreUsate();
                $oreResidue = $oreVendute !== null ? round($oreVendute - $oreUsate, 2) : null;

                return [
                    'id' => $c->id,
                    'codice' => $c->codice,
                    'tipo' => Contenitore::TIPI[$c->tipo] ?? $c->tipo,
                    'tipoCodice' => $c->tipo,
                    'cliente' => $c->cliente?->nome,
                    'padre' => $c->parent?->codice,
                    'descrizione' => $c->descrizione,
                    'oreVendute' => $oreVendute,
                    'oreUsate' => $oreUsate,
                    'oreResidue' => $oreResidue,
                    'importo' => $c->importo !== null ? (float) $c->importo : null,
                    'dataInizio' => $c->data_inizio?->toDateString(),
                    'deadline' => $c->data_fine?->format('d/m/Y'),
                    'deadlineIso' => $c->data_fine?->toDateString(),
                    'priorita' => $c->priorita,
                    'href' => route('contenitori.edit', $c),
                    'stato' => $c->avanzamento(),
                ];
            })
            ->sortBy([
                fn ($a, $b) => Contenitore::LIVELLI[$a['stato']['livello']] <=> Contenitore::LIVELLI[$b['stato']['livello']],
                fn ($a, $b) => ($a['priorita'] ?? 10) <=> ($b['priorita'] ?? 10),
                fn ($a, $b) => ($a['deadlineIso'] ?? '9999') <=> ($b['deadlineIso'] ?? '9999'),
            ])
            ->values();

        $cumulate = 0.0;

        $arricchite = $righe->map(function (array $r) use (&$cumulate): array {
            $residuePos = max($r['oreResidue'] ?? 0.0, 0.0);
            $cumulate = round($cumulate + $residuePos, 2);
            $disponibili = $this->oreDisponibili($r['deadlineIso']);
            $stato = $r['stato'];
            $giorni = $stato['giorni'];

            $chiave = match (true) {
                $giorni === null && $r['tipoCodice'] === 'PKG' => match ($stato['etichetta']) {
                    'Esaurito' => 'renew-x',
                    'Da rinnovare' => 'renew',
                    default => 'pkg',
                },
                $giorni === null => 'none',
                $giorni < 0 => 'late',
                $giorni <= 7 => 'soon',
                $disponibili !== null && $residuePos > 0 && $cumulate > $disponibili => 'risk',
                default => 'ok',
            };

            if ($chiave === 'risk') {
                $stato['etichetta'] = 'A rischio';
                $stato['livello'] = 'urgente';
            }

            $stato['chiave'] = $chiave;

            return [
                ...$r,
                'oreCumulate' => $cumulate,
                'oreDisponibili' => $disponibili,
                'stato' => $stato,
            ];
        });

        return ['righe' => $arricchite->all(), 'totale' => $arricchite->count()];
    }

    /**
     * Ore lavorative disponibili da oggi alla deadline (lun–ven inclusi × ORE_GIORNO).
     * Restituisce 0 se già scaduta, null se non c'è deadline.
     */
    private function oreDisponibili(?string $deadlineIso): ?float
    {
        if ($deadlineIso === null) {
            return null;
        }

        $oggi = today();
        $fine = Carbon::parse($deadlineIso)->startOfDay();

        if ($fine->lt($oggi)) {
            return 0.0;
        }

        $giorniLavorativi = 0;
        $cursore = $oggi->copy();

        while ($cursore->lte($fine)) {
            if (! $cursore->isWeekend()) {
                $giorniLavorativi++;
            }
            $cursore->addDay();
        }

        return round($giorniLavorativi * self::ORE_GIORNO, 1);
    }

    /**
     * Scadenze attive dei clienti entro l'orizzonte, comprese quelle già passate.
     *
     * @return array{righe: list<array<string, mixed>>, totale: int}
     */
    private function scadenze(): array
    {
        $righe = Scadenza::query()
            ->where('attivo', true)
            ->whereDate('scadenza', '<=', today()->addDays(self::ORIZZONTE)->toDateString())
            ->with('cliente:id,nome')
            ->get()
            ->map(function (Scadenza $s): array {
                $giorni = (int) today()->diffInDays($s->scadenza, false);

                return [
                    'id' => $s->id,
                    'descrizione' => $s->nome,
                    'cliente' => $s->cliente->nome,
                    'giorni' => $giorni,
                    'href' => route('scadenze.edit', $s),
                    ...$this->quando($giorni),
                ];
            });

        return $this->blocco($righe);
    }

    /**
     * Fatture emesse e non incassate, prima le più in ritardo.
     * Senza scadenza la fattura è dovuta dalla data di emissione. Le bozze dell'autorinnovo
     * compaiono come "da emettere": non si sollecitano.
     *
     * @return array{righe: list<array<string, mixed>>, totale: int}
     */
    private function fattureNonPagate(): array
    {
        $limite = today()->addDays(self::ORIZZONTE)->toDateString();

        $righe = Fattura::query()
            ->nonPagate()
            ->with('cliente:id,nome,email')
            ->where(fn ($q) => $q->whereDate('scadenza', '<=', $limite)
                ->orWhere(fn ($q) => $q->whereNull('scadenza')->whereDate('data', '<=', $limite)))
            ->get()
            ->map(function (Fattura $f): array {
                $giorni = (int) today()->diffInDays($f->scadenza ?? $f->data, false);

                return [
                    'id' => $f->id,
                    'numero' => $f->numero,
                    'cliente' => $f->cliente->nome,
                    'email' => $f->cliente->email,
                    'importo' => $f->totale(),
                    'giorni' => $giorni,
                    'ritardo' => $f->bozza ? 0 : max(0, -$giorni),
                    'bozza' => $f->bozza,
                    'href' => route('fatture.edit', $f),
                    ...$this->quando($giorni),
                    ...($f->bozza ? ['livello' => 'attenzione'] : []),
                ];
            });

        $filtrate = $righe->filter(fn (array $r) => $r['giorni'] <= self::ORIZZONTE)->sortBy('giorni')->values();

        return [
            'righe' => $filtrate->take(self::LIMITE)->all(),
            'totale' => $filtrate->count(),
            'totaleImporto' => round((float) $filtrate->sum('importo'), 2),
            'scadute' => $filtrate->filter(fn (array $r) => $r['ritardo'] > 0)->count(),
        ];
    }

    /**
     * Spese da pagare entro l'orizzonte, comprese quelle già scadute.
     *
     * @return array{righe: list<array<string, mixed>>, totale: int}
     */
    private function speseInArrivo(): array
    {
        $righe = Spesa::query()
            ->daPagare()
            ->whereDate('scadenza', '<=', today()->addDays(self::ORIZZONTE)->toDateString())
            ->get()
            ->map(function (Spesa $s): array {
                $giorni = (int) today()->diffInDays($s->scadenza, false);

                return [
                    'id' => $s->id,
                    'descrizione' => $s->descrizione ?: (Spesa::CATEGORIE[$s->categoria] ?? $s->categoria),
                    'fornitore' => $s->fornitore,
                    'importo' => (float) $s->importo,
                    'giorni' => $giorni,
                    'href' => route('spese.edit', $s),
                    ...$this->quando($giorni),
                ];
            });

        return $this->blocco($righe);
    }

    /**
     * Righe in ordine di urgenza (giorni crescenti) entro l'orizzonte.
     *
     * @return array{righe: list<array<string, mixed>>, totale: int}
     */
    private function blocco(Collection $righe): array
    {
        $righe = $righe->filter(fn (array $r) => $r['giorni'] <= self::ORIZZONTE)->sortBy('giorni')->values();

        return ['righe' => $righe->take(self::LIMITE)->all(), 'totale' => $righe->count()];
    }

    /**
     * Data e livello di urgenza a partire dai giorni mancanti (negativi = scaduto).
     *
     * @return array{data: string, livello: string}
     */
    private function quando(int $giorni): array
    {
        return [
            'data' => Carbon::today()->addDays($giorni)->format('d/m/Y'),
            'livello' => match (true) {
                $giorni < 0 => 'urgente',
                $giorni <= 7 => 'attenzione',
                default => 'ok',
            },
        ];
    }
}
