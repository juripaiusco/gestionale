<?php

namespace App\Http\Controllers;

use App\Models\Cliente;
use App\Models\Contenitore;
use App\Models\Preventivo;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class PreventivoController extends Controller
{
    private const SORTABLE = ['numero' => 'numero', 'data' => 'data', 'importo' => 'importo', 'stato' => 'stato'];

    public function index(Request $request): Response
    {
        $search = trim((string) $request->query('search', ''));
        $stato = $request->query('stato');
        $stato = array_key_exists((string) $stato, Preventivo::STATI) ? $stato : null;
        [$sort, $dir] = $this->sorting($request, self::SORTABLE, 'data', 'desc');

        $preventivi = Preventivo::query()
            ->with(['cliente:id,nome', 'contenitore:id,codice'])
            ->when($stato, fn ($q) => $q->where('stato', $stato))
            ->when($search !== '', fn ($q) => $q->where(fn ($q) => $q
                ->where('numero', 'like', "%{$search}%")
                ->orWhere('oggetto', 'like', "%{$search}%")
                ->orWhereHas('cliente', fn ($q) => $q->where('nome', 'like', "%{$search}%"))))
            ->orderBy(self::SORTABLE[$sort], $dir)
            ->paginate(20)
            ->withQueryString()
            ->through(fn (Preventivo $p) => [
                'id' => $p->id,
                'numero' => $p->numero,
                'data' => $p->data->format('d/m/Y'),
                'cliente' => $p->cliente?->nome,
                'oggetto' => $p->oggetto,
                'contenitore' => $p->contenitore?->codice,
                'importo' => (float) $p->importo,
                'stato' => $p->stato,
            ]);

        return Inertia::render('Preventivi/Index', [
            'preventivi' => $preventivi,
            'filters' => ['search' => $search, 'stato' => $stato, 'sort' => $sort, 'dir' => $dir],
            'stati' => Preventivo::STATI,
        ]);
    }

    public function create(): Response
    {
        return Inertia::render('Preventivi/Form', $this->formProps(null));
    }

    public function store(Request $request): RedirectResponse
    {
        Preventivo::create($this->validated($request));

        return redirect()->route('preventivi')->with('toast', 'Preventivo creato');
    }

    public function edit(Preventivo $preventivo): Response
    {
        return Inertia::render('Preventivi/Form', $this->formProps($preventivo));
    }

    public function update(Request $request, Preventivo $preventivo): RedirectResponse
    {
        $preventivo->update($this->validated($request, $preventivo));

        return redirect()->route('preventivi')->with('toast', 'Preventivo aggiornato');
    }

    public function destroy(Preventivo $preventivo): RedirectResponse
    {
        $preventivo->delete();

        return redirect()->route('preventivi')->with('toast', 'Preventivo eliminato');
    }

    private function formProps(?Preventivo $preventivo): array
    {
        return [
            'preventivo' => $preventivo ? [
                ...$preventivo->only('id', 'cliente_id', 'contenitore_id', 'numero', 'oggetto', 'stato'),
                'data' => $preventivo->data->toDateString(),
                'importo' => (float) $preventivo->importo,
            ] : null,
            'clienti' => Cliente::orderBy('nome')->get(['id', 'nome']),
            'contenitori' => Contenitore::orderBy('codice')->get(['id', 'codice', 'cliente_id']),
            'stati' => Preventivo::STATI,
        ];
    }

    private function validated(Request $request, ?Preventivo $preventivo = null): array
    {
        // Maiuscolo prima della validazione: l'unicità non deve dipendere dalla collation del DB.
        if (is_string($request->input('numero'))) {
            $request->merge(['numero' => mb_strtoupper($request->input('numero'))]);
        }

        return $request->validate([
            'cliente_id' => ['required', 'exists:clienti,id'],
            'contenitore_id' => ['nullable', Rule::exists('contenitori', 'id')->where('cliente_id', $request->input('cliente_id'))],
            'numero' => ['required', 'string', 'max:30', Rule::unique('preventivi', 'numero')->ignore($preventivo?->id)],
            'data' => ['required', 'date'],
            'oggetto' => ['required', 'string', 'max:255'],
            'importo' => ['required', 'decimal:0,2', 'min:0', 'max:99999999'],
            'stato' => ['required', Rule::in(array_keys(Preventivo::STATI))],
        ]);
    }
}
