<?php

namespace App\Http\Controllers;

use App\Models\Cliente;
use App\Models\Contenitore;
use App\Models\Servizio;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class ServizioController extends Controller
{
    private const SORTABLE = ['nome' => 'nome', 'tipo' => 'tipo', 'scadenza' => 'scadenza'];

    private const FILTRI = ['attivi' => 'Attivi', 'in_scadenza' => 'In scadenza (30 gg)', 'disattivi' => 'Disattivi'];

    public function index(Request $request): Response
    {
        $search = trim((string) $request->query('search', ''));
        $stato = $request->query('stato');
        $stato = array_key_exists((string) $stato, self::FILTRI) ? $stato : null;
        [$sort, $dir] = $this->sorting($request, self::SORTABLE, 'scadenza', 'asc');

        $servizi = Servizio::query()
            ->with('cliente:id,nome')
            ->when($stato === 'attivi', fn ($q) => $q->where('attivo', true))
            ->when($stato === 'disattivi', fn ($q) => $q->where('attivo', false))
            ->when($stato === 'in_scadenza', fn ($q) => $q->where('attivo', true)
                ->whereBetween('scadenza', [today()->toDateString(), today()->addDays(30)->toDateString()]))
            ->when($search !== '', fn ($q) => $q->where(fn ($q) => $q
                ->where('nome', 'like', "%{$search}%")
                ->orWhere('fornitore', 'like', "%{$search}%")
                ->orWhereHas('cliente', fn ($q) => $q->where('nome', 'like', "%{$search}%"))))
            ->orderBy(self::SORTABLE[$sort], $dir)
            ->paginate(20)
            ->withQueryString()
            ->through(fn (Servizio $s) => [
                'id' => $s->id,
                'nome' => $s->nome,
                'cliente' => $s->cliente?->nome,
                'tipo' => Servizio::TIPI[$s->tipo] ?? $s->tipo,
                'rinnovo' => Servizio::RINNOVI[$s->rinnovo] ?? $s->rinnovo,
                'scadenza' => $s->scadenza->format('d/m/Y'),
                'giorni' => (int) today()->diffInDays($s->scadenza, false),
                'utile' => $s->utile(),
                'attivo' => $s->attivo,
            ]);

        return Inertia::render('Servizi/Index', [
            'servizi' => $servizi,
            'filters' => ['search' => $search, 'stato' => $stato, 'sort' => $sort, 'dir' => $dir],
            'stati' => self::FILTRI,
        ]);
    }

    public function create(): Response
    {
        return Inertia::render('Servizi/Form', $this->formProps(null));
    }

    public function store(Request $request): RedirectResponse
    {
        Servizio::create($this->validated($request));

        return redirect()->route('servizi')->with('toast', 'Servizio creato');
    }

    public function edit(Servizio $servizio): Response
    {
        return Inertia::render('Servizi/Form', $this->formProps($servizio));
    }

    public function update(Request $request, Servizio $servizio): RedirectResponse
    {
        $servizio->update($this->validated($request));

        return redirect()->route('servizi')->with('toast', 'Servizio aggiornato');
    }

    public function destroy(Servizio $servizio): RedirectResponse
    {
        $servizio->delete();

        return redirect()->route('servizi')->with('toast', 'Servizio eliminato');
    }

    private function formProps(?Servizio $servizio): array
    {
        return [
            'servizio' => $servizio ? [
                ...$servizio->only('id', 'cliente_id', 'contenitore_id', 'nome', 'tipo', 'fornitore', 'rinnovo', 'attivo'),
                'scadenza' => $servizio->scadenza->toDateString(),
                'costo' => (float) $servizio->costo,
                'prezzo' => (float) $servizio->prezzo,
            ] : null,
            'clienti' => Cliente::orderBy('nome')->get(['id', 'nome']),
            'contenitori' => Contenitore::orderBy('codice')->get(['id', 'codice', 'cliente_id']),
            'tipi' => Servizio::TIPI,
            'rinnovi' => Servizio::RINNOVI,
        ];
    }

    private function validated(Request $request): array
    {
        return $request->validate([
            'cliente_id' => ['nullable', 'exists:clienti,id'],
            'contenitore_id' => [
                'nullable',
                Rule::prohibitedIf(blank($request->input('cliente_id'))),
                Rule::exists('contenitori', 'id')->where('cliente_id', $request->input('cliente_id')),
            ],
            'nome' => ['required', 'string', 'max:255'],
            'tipo' => ['required', Rule::in(array_keys(Servizio::TIPI))],
            'fornitore' => ['nullable', 'string', 'max:255'],
            'rinnovo' => ['required', Rule::in(array_keys(Servizio::RINNOVI))],
            'scadenza' => ['required', 'date'],
            'costo' => ['required', 'decimal:0,2', 'min:0', 'max:99999999'],
            'prezzo' => ['required', 'decimal:0,2', 'min:0', 'max:99999999'],
            'attivo' => ['boolean'],
        ]);
    }
}
