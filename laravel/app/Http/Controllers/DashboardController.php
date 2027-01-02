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
    /** Quanti elementi per i blocchi secondari (scadenze, fatture). */
    private const LIMITE = 6;

    /** Orizzonte delle scadenze e delle fatture, in giorni. */
    private const ORIZZONTE = 30;

    /** Le uscite si vedono almeno per questi giorni, anche senza consegne così lontane. */
    private const ORIZZONTE_USCITE = 60;

    /**
     * Dashboard «Progetti aperti»: consegne e uscite sullo stesso asse del tempo,
     * riepilogo ed elenco dei contenitori, poi fatture da incassare, scadenze,
     * preventivi e uscite in arrivo.
     */
    public function index(): Response
    {
        $progetti = $this->progettiAperti();

        return Inertia::render('Dashboard', [
            'oggi' => today()->toDateString(),
            'preventiviDaFare' => $this->preventiviDaFare(),
            'preventiviDaConfermare' => $this->preventiviDaConfermare(),
            'progetti' => $progetti,
            'scadenze' => $this->scadenze(),
            'fatture' => $this->fattureNonPagate(),
            'uscite' => $this->uscite(collect($progetti['righe'])->max('deadlineIso')),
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
     * Righe della dashboard dai progetti aperti (regole in `Contenitore::progettiAperti()`).
     *
     * @return array{righe: list<array<string, mixed>>, totale: int}
     */
    private function progettiAperti(): array
    {
        $righe = Contenitore::progettiAperti()->map(function (array $p): array {
            $c = $p['contenitore'];

            return [
                'id' => $c->id,
                'codice' => $c->codice,
                'tipo' => Contenitore::TIPI[$c->tipo],
                'tipoCodice' => $c->tipo,
                'cliente' => $c->cliente?->nome,
                'padre' => $c->parent?->codice,
                'descrizione' => $c->descrizione,
                'oreVendute' => $c->ore_vendute !== null ? (float) $c->ore_vendute : null,
                'oreUsate' => $c->oreUsate(),
                'oreResidue' => $c->oreResidue(),
                'importo' => $c->importo !== null ? (float) $c->importo : null,
                'dataInizio' => $c->data_inizio?->toDateString(),
                'deadline' => $c->data_fine?->format('d/m/Y'),
                'deadlineIso' => $c->data_fine?->toDateString(),
                'priorita' => $c->priorita,
                'href' => route('contenitori.edit', $c),
                'stato' => $p['stato'],
                'oreCumulate' => $p['oreCumulate'],
                'oreDisponibili' => $p['oreDisponibili'],
            ];
        });

        return ['righe' => $righe->all(), 'totale' => $righe->count()];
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
                    'dataIso' => $s->scadenza->toDateString(),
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
     * Tutte le spese non pagate, comprese quelle già scadute, fino all'ultima consegna
     * e comunque per almeno ORIZZONTE_USCITE giorni. `tassa` separa i versamenti dal resto.
     *
     * @return list<array{id: int, descrizione: string, fornitore: string|null, importo: float, data: string, giorni: int, tassa: bool, href: string}>
     */
    private function uscite(?string $ultimaConsegna): array
    {
        $limite = max($ultimaConsegna, today()->addDays(self::ORIZZONTE_USCITE)->toDateString());

        return Spesa::query()
            ->daPagare()
            ->whereDate('scadenza', '<=', $limite)
            ->orderBy('scadenza')
            ->orderBy('id')
            ->get()
            ->map(fn (Spesa $s): array => [
                'id' => $s->id,
                'descrizione' => $s->descrizione ?: (Spesa::CATEGORIE[$s->categoria] ?? $s->categoria),
                'fornitore' => $s->fornitore,
                'importo' => (float) $s->importo,
                'data' => $s->scadenza->toDateString(),
                'giorni' => (int) today()->diffInDays($s->scadenza, false),
                'tassa' => $s->categoria === 'tasse',
                'href' => route('spese.edit', $s),
            ])
            ->all();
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
