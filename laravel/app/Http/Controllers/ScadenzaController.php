<?php

namespace App\Http\Controllers;

use App\Models\Cliente;
use App\Models\Contenitore;
use App\Models\Pagamento;
use App\Models\Scadenza;
use App\Models\ScadenzaRiga;
use App\Models\Servizio;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

/**
 * Scadenze dei clienti (ex ServiceM): data di rinnovo e righe dei servizi che si rinnovano insieme.
 */
class ScadenzaController extends Controller
{
    private const SORTABLE = ['nome' => 'nome', 'scadenza' => 'scadenza'];

    private const FILTRI = [
        'attive' => 'Attive',
        'in_scadenza' => 'In scadenza (30 gg)',
        'scadute' => 'Scadute',
        'disattive' => 'Disattive',
    ];

    public function index(Request $request): Response
    {
        $search = trim((string) $request->query('search', ''));
        $stato = $request->query('stato');
        $stato = array_key_exists((string) $stato, self::FILTRI) ? $stato : null;
        [$sort, $dir] = $this->sorting($request, self::SORTABLE, 'scadenza', 'asc');
        $oggi = today()->toDateString();

        $scadenze = Scadenza::query()
            ->with(['cliente:id,nome', 'righe.servizio', 'righe.scadenza:id,rinnovo'])
            ->withSum('righe', 'prezzo')
            ->when($stato === 'attive', fn ($q) => $q->where('attivo', true))
            ->when($stato === 'disattive', fn ($q) => $q->where('attivo', false))
            ->when($stato === 'in_scadenza', fn ($q) => $q->where('attivo', true)
                ->whereBetween('scadenza', [$oggi, today()->addDays(30)->toDateString()]))
            ->when($stato === 'scadute', fn ($q) => $q->where('attivo', true)->where('scadenza', '<', $oggi))
            ->when($search !== '', fn ($q) => $q->where(fn ($q) => $q
                ->where('nome', 'like', "%{$search}%")
                ->orWhereHas('cliente', fn ($q) => $q->where('nome', 'like', "%{$search}%"))
                ->orWhereHas('righe', fn ($q) => $q->where('riferimento', 'like', "%{$search}%"))))
            ->orderBy(self::SORTABLE[$sort], $dir)
            ->paginate(20)
            ->withQueryString()
            ->through(fn (Scadenza $s) => [
                'id' => $s->id,
                'nome' => $s->nome,
                'cliente' => $s->cliente->nome,
                'rinnovo' => Scadenza::RINNOVI[$s->rinnovo] ?? $s->rinnovo,
                'scadenza' => $s->scadenza->format('d/m/Y'),
                'giorni' => (int) today()->diffInDays($s->scadenza, false),
                'importo' => (float) $s->righe_sum_prezzo,
                'utile' => ScadenzaRiga::bilancioAnnuo($s->righe)['utile'],
                'autorinnovo' => $s->autorinnovo,
                'attivo' => $s->attivo,
            ]);

        return Inertia::render('Scadenze/Index', [
            'scadenze' => $scadenze,
            'filters' => ['search' => $search, 'stato' => $stato, 'sort' => $sort, 'dir' => $dir],
            'stati' => self::FILTRI,
        ]);
    }

    public function create(): Response
    {
        return Inertia::render('Scadenze/Form', $this->formProps(null));
    }

    public function store(Request $request): RedirectResponse
    {
        $data = $this->validated($request);

        DB::transaction(function () use ($data) {
            $scadenza = Scadenza::create($data);
            $this->salvaRighe($scadenza, $data['righe']);
        });

        return redirect()->route('scadenze')->with('toast', 'Scadenza creata');
    }

    public function edit(Scadenza $scadenza): Response
    {
        return Inertia::render('Scadenze/Form', $this->formProps($scadenza));
    }

    public function update(Request $request, Scadenza $scadenza): RedirectResponse
    {
        $data = $this->validated($request, $scadenza);

        DB::transaction(function () use ($scadenza, $data) {
            $scadenza->update($data);
            $this->salvaRighe($scadenza, $data['righe']);
        });

        return redirect()->route('scadenze')->with('toast', 'Scadenza aggiornata');
    }

    /** Rinnovo manuale: la scadenza passa al periodo successivo. */
    public function rinnova(Scadenza $scadenza): RedirectResponse
    {
        if (! $scadenza->attivo) {
            return back()->withErrors(['rinnovo' => 'La scadenza è disattiva: riattivala prima di rinnovarla.']);
        }

        $scadenza->rinnova();

        return back()->with('toast', 'Rinnovata al '.$scadenza->scadenza->format('d/m/Y'));
    }

    /** Prepara (o ritrova) il link di pagamento del periodo in corso, da mandare al cliente. */
    public function linkPagamento(Scadenza $scadenza): RedirectResponse
    {
        if (! $scadenza->attivo) {
            return back()->withErrors(['rinnovo' => 'La scadenza è disattiva.']);
        }

        Pagamento::perPeriodoCorrente($scadenza);

        return back()->with('toast', 'Link di pagamento pronto');
    }

    public function destroy(Scadenza $scadenza): RedirectResponse
    {
        $scadenza->delete();

        return redirect()->route('scadenze')->with('toast', 'Scadenza eliminata');
    }

    /**
     * Allinea le righe a quelle inviate: aggiorna quelle con id, crea le nuove, elimina le altre.
     *
     * @param  list<array{id?: int|null, servizio_id: int, riferimento?: string|null, prezzo: numeric-string|float|int}>  $righe
     */
    private function salvaRighe(Scadenza $scadenza, array $righe): void
    {
        $tenute = collect($righe)->pluck('id')->filter()->all();
        $scadenza->righe()->whereNotIn('id', $tenute)->delete();

        foreach ($righe as $riga) {
            $valori = [
                'servizio_id' => $riga['servizio_id'],
                'riferimento' => $riga['riferimento'] ?? null,
                'prezzo' => $riga['prezzo'],
            ];

            if (! empty($riga['id'])) {
                $scadenza->righe()->whereKey($riga['id'])->update($valori);
            } else {
                $scadenza->righe()->create($valori);
            }
        }
    }

    /**
     * Stato del link di pagamento del periodo in corso, se esiste.
     *
     * @return array{link: string|null, metodo: string|null, sceltoIl: string|null, scaduto: bool}|null
     */
    private function pagamentoCorrente(Scadenza $scadenza): ?array
    {
        $pagamento = $scadenza->pagamenti()->whereDate('scadenza_al', $scadenza->scadenza)->first();

        if (! $pagamento) {
            return null;
        }

        $scaduto = $pagamento->scade_il->lt(today());

        return [
            'link' => $scaduto ? null : $pagamento->link(),
            'metodo' => $pagamento->metodo ? (config('gestionale.pagamento.metodi')[$pagamento->metodo] ?? $pagamento->metodo) : null,
            'sceltoIl' => $pagamento->scelto_il?->format('d/m/Y H:i'),
            'scaduto' => $scaduto,
        ];
    }

    private function formProps(?Scadenza $scadenza): array
    {
        return [
            'scadenza' => $scadenza ? [
                ...$scadenza->only('id', 'cliente_id', 'contenitore_id', 'nome', 'rinnovo', 'autorinnovo', 'avvisi_email', 'attivo', 'note'),
                'scadenza' => $scadenza->scadenza->toDateString(),
                'prossimaScadenza' => $scadenza->prossimaScadenza()->format('d/m/Y'),
                'pagamento' => $this->pagamentoCorrente($scadenza),
                'righe' => $scadenza->righe()->orderBy('id')->get()->map(fn (ScadenzaRiga $r) => [
                    'id' => $r->id,
                    'servizio_id' => $r->servizio_id,
                    'riferimento' => $r->riferimento,
                    'prezzo' => (float) $r->prezzo,
                ]),
            ] : null,
            'clienti' => Cliente::orderBy('nome')->get(['id', 'nome']),
            'contenitori' => Contenitore::orderBy('codice')->get(['id', 'codice', 'cliente_id']),
            'servizi' => Servizio::orderBy('nome')->get(['id', 'nome', 'prezzo'])
                ->map(fn (Servizio $s) => ['id' => $s->id, 'nome' => $s->nome, 'prezzo' => (float) $s->prezzo]),
            'rinnovi' => Scadenza::RINNOVI,
        ];
    }

    private function validated(Request $request, ?Scadenza $scadenza = null): array
    {
        return $request->validate([
            'cliente_id' => ['required', 'exists:clienti,id'],
            'contenitore_id' => ['nullable', Rule::exists('contenitori', 'id')->where('cliente_id', $request->input('cliente_id'))],
            'nome' => ['required', 'string', 'max:255'],
            'scadenza' => ['required', 'date'],
            'rinnovo' => ['required', Rule::in(array_keys(Scadenza::RINNOVI))],
            'autorinnovo' => ['boolean'],
            'avvisi_email' => ['boolean'],
            'attivo' => ['boolean'],
            'note' => ['nullable', 'string', 'max:2000'],
            'righe' => ['required', 'array', 'min:1', 'max:50'],
            'righe.*.id' => ['nullable', 'integer', Rule::exists('scadenza_righe', 'id')->where('scadenza_id', $scadenza?->id)],
            'righe.*.servizio_id' => ['required', 'exists:servizi,id'],
            'righe.*.riferimento' => ['nullable', 'string', 'max:255'],
            'righe.*.prezzo' => ['required', 'decimal:0,2', 'min:0', 'max:99999999'],
        ]);
    }
}
