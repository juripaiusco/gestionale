<?php

namespace App\Http\Controllers;

use App\Models\Cliente;
use App\Models\Contenitore;
use App\Models\Fattura;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class FatturaController extends Controller
{
    private const SORTABLE = ['numero' => 'numero', 'data' => 'data', 'scadenza' => 'scadenza', 'importo' => 'importo'];

    public function index(Request $request): Response
    {
        $search = trim((string) $request->query('search', ''));
        $stato = $request->query('stato');
        $stato = array_key_exists((string) $stato, Fattura::STATI) ? $stato : null;
        [$sort, $dir] = $this->sorting($request, self::SORTABLE, 'data', 'desc');
        $oggi = today()->toDateString();

        $fatture = Fattura::query()
            ->with(['cliente:id,nome', 'contenitore:id,codice'])
            ->when($stato === 'pagata', fn ($q) => $q->whereNotNull('pagata_il'))
            ->when($stato === 'bozza', fn ($q) => $q->whereNull('pagata_il')->where('bozza', true))
            ->when($stato === 'scaduta', fn ($q) => $q->whereNull('pagata_il')->where('bozza', false)->where('scadenza', '<', $oggi))
            ->when($stato === 'da_incassare', fn ($q) => $q->whereNull('pagata_il')->where('bozza', false)
                ->where(fn ($q) => $q->whereNull('scadenza')->orWhere('scadenza', '>=', $oggi)))
            ->when($search !== '', fn ($q) => $q->where(fn ($q) => $q
                ->where('numero', 'like', "%{$search}%")
                ->orWhereHas('cliente', fn ($q) => $q->where('nome', 'like', "%{$search}%"))))
            ->orderBy(self::SORTABLE[$sort], $dir)
            ->paginate(20)
            ->withQueryString()
            ->through(fn (Fattura $f) => [
                'id' => $f->id,
                'numero' => $f->numero,
                'data' => $f->data->format('d/m/Y'),
                'cliente' => $f->cliente?->nome,
                'contenitore' => $f->contenitore?->codice,
                'importo' => (float) $f->importo,
                'totale' => $f->totale(),
                'scadenza' => $f->scadenza?->format('d/m/Y'),
                'stato' => $f->stato(),
                'giorniRitardo' => $f->giorniRitardo(),
            ]);

        return Inertia::render('Fatture/Index', [
            'fatture' => $fatture,
            'filters' => ['search' => $search, 'stato' => $stato, 'sort' => $sort, 'dir' => $dir],
            'stati' => Fattura::STATI,
        ]);
    }

    public function create(): Response
    {
        return Inertia::render('Fatture/Form', $this->formProps(null));
    }

    public function store(Request $request): RedirectResponse
    {
        Fattura::create($this->validated($request));

        return redirect()->route('fatture')->with('toast', 'Fattura creata');
    }

    public function edit(Fattura $fattura): Response
    {
        return Inertia::render('Fatture/Form', $this->formProps($fattura));
    }

    public function update(Request $request, Fattura $fattura): RedirectResponse
    {
        $fattura->update($this->validated($request, $fattura));

        return redirect()->route('fatture')->with('toast', 'Fattura aggiornata');
    }

    public function destroy(Fattura $fattura): RedirectResponse
    {
        $fattura->delete();

        return redirect()->route('fatture')->with('toast', 'Fattura eliminata');
    }

    private function formProps(?Fattura $fattura): array
    {
        return [
            'fattura' => $fattura ? [
                ...$fattura->only('id', 'cliente_id', 'contenitore_id', 'numero', 'bozza'),
                'data' => $fattura->data->toDateString(),
                'scadenza' => $fattura->scadenza?->toDateString(),
                'pagata_il' => $fattura->pagata_il?->toDateString(),
                'importo' => (float) $fattura->importo,
                'aliquota_iva' => (float) $fattura->aliquota_iva,
            ] : null,
            'iva' => (float) config('gestionale.iva'),
            'clienti' => Cliente::orderBy('nome')->get(['id', 'nome']),
            'contenitori' => Contenitore::orderBy('codice')->get(['id', 'codice', 'cliente_id']),
        ];
    }

    private function validated(Request $request, ?Fattura $fattura = null): array
    {
        // Maiuscolo prima della validazione: l'unicità non deve dipendere dalla collation del DB.
        if (is_string($request->input('numero'))) {
            $request->merge(['numero' => mb_strtoupper($request->input('numero'))]);
        }

        return $request->validate([
            'cliente_id' => ['required', 'exists:clienti,id'],
            'contenitore_id' => ['nullable', Rule::exists('contenitori', 'id')->where('cliente_id', $request->input('cliente_id'))],
            'numero' => ['required', 'string', 'max:30', Rule::unique('fatture', 'numero')->ignore($fattura?->id)],
            'data' => ['required', 'date'],
            'scadenza' => ['nullable', 'date', 'after_or_equal:data'],
            'importo' => ['required', 'decimal:0,2', 'min:0', 'max:99999999'],
            'aliquota_iva' => ['required', 'decimal:0,2', 'min:0', 'max:100'],
            'bozza' => ['boolean'],
            'pagata_il' => ['nullable', 'date', 'after_or_equal:data'],
        ]);
    }
}
