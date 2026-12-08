<?php

namespace App\Http\Controllers;

use App\Models\Contenitore;
use App\Models\Fattura;
use App\Models\Scadenza;
use App\Models\Spesa;
use Illuminate\Support\Carbon;
use Illuminate\Support\Collection;
use Inertia\Inertia;
use Inertia\Response;

class DashboardController extends Controller
{
    /** Quanti elementi per blocco: il dettaglio è a un click. */
    private const LIMITE = 6;

    /** Orizzonte delle scadenze e delle spese in arrivo, in giorni. */
    private const ORIZZONTE = 30;

    /**
     * Cruscotto: progetti aperti, scadenze, fatture da incassare e spese in arrivo,
     * con le cose urgenti in cima. Solo l'essenziale, niente grafici.
     */
    public function index(): Response
    {
        return Inertia::render('Dashboard', [
            'progetti' => $this->progettiAperti(),
            'scadenze' => $this->scadenze(),
            'fatture' => $this->fattureNonPagate(),
            'spese' => $this->speseInArrivo(),
        ]);
    }

    /**
     * Contenitori aperti ordinati per urgenza (scaduto, in scadenza, da rinnovare…),
     * poi per priorità (1 = più urgente, vuota in fondo) e deadline.
     *
     * @return array{righe: list<array<string, mixed>>, totale: int}
     */
    private function progettiAperti(): array
    {
        $righe = Contenitore::query()
            ->where('stato', 'aperto')
            ->with('cliente:id,nome')
            ->withSum('ore', 'ore')
            ->get()
            ->map(fn (Contenitore $c) => [
                'id' => $c->id,
                'codice' => $c->codice,
                'cliente' => $c->cliente?->nome,
                'descrizione' => $c->descrizione,
                'oreVendute' => $c->ore_vendute !== null ? (float) $c->ore_vendute : null,
                'oreUsate' => $c->oreUsate(),
                'deadline' => $c->data_fine?->format('d/m/Y'),
                'deadlineIso' => $c->data_fine?->toDateString(),
                'priorita' => $c->priorita,
                'stato' => $c->avanzamento(),
            ])
            ->sortBy([
                fn ($a, $b) => Contenitore::LIVELLI[$a['stato']['livello']] <=> Contenitore::LIVELLI[$b['stato']['livello']],
                fn ($a, $b) => ($a['priorita'] ?? 10) <=> ($b['priorita'] ?? 10),
                fn ($a, $b) => ($a['deadlineIso'] ?? '9999') <=> ($b['deadlineIso'] ?? '9999'),
            ])
            ->values();

        return ['righe' => $righe->take(self::LIMITE)->all(), 'totale' => $righe->count()];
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
            ->where('scadenza', '<=', today()->addDays(self::ORIZZONTE)->toDateString())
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
            ->where(fn ($q) => $q->where('scadenza', '<=', $limite)
                ->orWhere(fn ($q) => $q->whereNull('scadenza')->where('data', '<=', $limite)))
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

        return $this->blocco($righe);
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
            ->where('scadenza', '<=', today()->addDays(self::ORIZZONTE)->toDateString())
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
