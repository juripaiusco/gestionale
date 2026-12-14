<?php

namespace App\Http\Controllers;

use App\Models\Cliente;
use App\Models\Contenitore;
use App\Models\Fattura;
use App\Models\Preventivo;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class RicercaController extends Controller
{
    /** Numero massimo di risultati per ciascuna sezione. */
    private const LIMITE_GRUPPO = 5;

    /**
     * Ricerca globale trasversale dalla topbar su clienti, contenitori, preventivi e fatture.
     */
    public function __invoke(Request $request): JsonResponse
    {
        $raw = $request->query('q', '');
        $q = is_string($raw) ? trim($raw) : '';

        if (mb_strlen($q) < 2) {
            return response()->json([
                'gruppi' => [],
                'totale' => 0,
            ]);
        }

        $like = '%'.addcslashes($q, '%_\\').'%';

        $clienti = Cliente::query()
            ->where(fn ($query) => $query
                ->where('nome', 'like', $like)
                ->orWhere('codice', 'like', $like)
                ->orWhere('email', 'like', $like))
            ->orderBy('nome')
            ->limit(self::LIMITE_GRUPPO)
            ->get()
            ->map(fn (Cliente $c): array => [
                'id' => "cli-{$c->id}",
                'titolo' => $c->nome,
                'sottotitolo' => $c->email ?: 'Cliente',
                'badge' => $c->codice,
                'badgeCode' => true,
                'href' => route('clienti.edit', $c),
            ])
            ->all();

        $contenitori = Contenitore::query()
            ->with('cliente:id,nome')
            ->where(fn ($query) => $query
                ->where('codice', 'like', $like)
                ->orWhere('descrizione', 'like', $like)
                ->orWhereHas('cliente', fn ($c) => $c->where('nome', 'like', $like)))
            ->orderByRaw("CASE WHEN stato = 'aperto' THEN 0 ELSE 1 END")
            ->orderBy('codice')
            ->limit(self::LIMITE_GRUPPO)
            ->get()
            ->map(fn (Contenitore $c): array => [
                'id' => "cnt-{$c->id}",
                'titolo' => $c->descrizione ?: $c->codice,
                'sottotitolo' => trim(($c->cliente?->nome ?? '').' · '.(Contenitore::TIPI[$c->tipo] ?? $c->tipo), ' ·'),
                'badge' => $c->codice,
                'badgeCode' => true,
                'href' => route('contenitori.edit', $c),
            ])
            ->all();

        $preventivi = Preventivo::query()
            ->with('cliente:id,nome')
            ->where(fn ($query) => $query
                ->where('numero', 'like', $like)
                ->orWhere('oggetto', 'like', $like)
                ->orWhereHas('cliente', fn ($c) => $c->where('nome', 'like', $like)))
            ->orderByDesc('data')
            ->limit(self::LIMITE_GRUPPO)
            ->get()
            ->map(fn (Preventivo $p): array => [
                'id' => "prv-{$p->id}",
                'titolo' => $p->oggetto ?: $p->numero,
                'sottotitolo' => trim("{$p->numero} · ".($p->cliente?->nome ?? ''), ' ·'),
                'badge' => Preventivo::STATI[$p->stato] ?? $p->stato,
                'badgeCode' => false,
                'href' => route('preventivi.edit', $p),
            ])
            ->all();

        $fatture = Fattura::query()
            ->with('cliente:id,nome')
            ->where(fn ($query) => $query
                ->where('numero', 'like', $like)
                ->orWhereHas('cliente', fn ($c) => $c->where('nome', 'like', $like)))
            ->orderByDesc('data')
            ->limit(self::LIMITE_GRUPPO)
            ->get()
            ->map(function (Fattura $f): array {
                $stato = $f->stato();

                return [
                    'id' => "fat-{$f->id}",
                    'titolo' => $f->numero,
                    'sottotitolo' => trim(($f->cliente?->nome ?? '').' · '.number_format($f->totale(), 0, ',', '.').' €', ' ·'),
                    'badge' => Fattura::STATI[$stato] ?? $stato,
                    'badgeCode' => false,
                    'href' => route('fatture.edit', $f),
                ];
            })
            ->all();

        $gruppi = array_values(array_filter([
            ['chiave' => 'clienti', 'etichetta' => 'Clienti', 'righe' => $clienti],
            ['chiave' => 'contenitori', 'etichetta' => 'Contenitori', 'righe' => $contenitori],
            ['chiave' => 'preventivi', 'etichetta' => 'Preventivi', 'righe' => $preventivi],
            ['chiave' => 'fatture', 'etichetta' => 'Fatture', 'righe' => $fatture],
        ], fn (array $g) => count($g['righe']) > 0));

        $totale = array_sum(array_map(fn (array $g) => count($g['righe']), $gruppi));

        return response()->json([
            'gruppi' => $gruppi,
            'totale' => $totale,
        ]);
    }
}
