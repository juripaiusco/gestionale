<?php

namespace App\Http\Controllers;

use App\Models\Spesa;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class SpesaController extends Controller
{
    private const SORTABLE = ['fornitore' => 'fornitore', 'scadenza' => 'scadenza', 'importo' => 'importo'];

    private const FILTRI = ['da_pagare' => 'Da pagare', 'pagate' => 'Pagate'];

    public function index(Request $request): Response
    {
        $search = trim((string) $request->query('search', ''));
        $stato = $request->query('stato');
        $stato = array_key_exists((string) $stato, self::FILTRI) ? $stato : null;
        [$sort, $dir] = $this->sorting($request, self::SORTABLE, 'scadenza', 'asc');

        $spese = Spesa::query()
            ->when($stato === 'da_pagare', fn ($q) => $q->whereNull('pagata_il'))
            ->when($stato === 'pagate', fn ($q) => $q->whereNotNull('pagata_il'))
            ->when($search !== '', fn ($q) => $q->where(fn ($q) => $q
                ->where('fornitore', 'like', "%{$search}%")
                ->orWhere('descrizione', 'like', "%{$search}%")))
            ->orderBy(self::SORTABLE[$sort], $dir)
            ->paginate(20)
            ->withQueryString()
            ->through(fn (Spesa $s) => [
                'id' => $s->id,
                'fornitore' => $s->fornitore,
                'descrizione' => $s->descrizione,
                'categoria' => Spesa::CATEGORIE[$s->categoria] ?? $s->categoria,
                'importo' => (float) $s->importo,
                'scadenza' => $s->scadenza->format('d/m/Y'),
                'pagata' => $s->pagata_il !== null,
            ]);

        return Inertia::render('Spese/Index', [
            'spese' => $spese,
            'filters' => ['search' => $search, 'stato' => $stato, 'sort' => $sort, 'dir' => $dir],
            'stati' => self::FILTRI,
        ]);
    }

    public function create(): Response
    {
        return Inertia::render('Spese/Form', $this->formProps(null));
    }

    public function store(Request $request): RedirectResponse
    {
        Spesa::create($this->validated($request));

        return redirect()->route('spese')->with('toast', 'Spesa creata');
    }

    public function edit(Spesa $spesa): Response
    {
        return Inertia::render('Spese/Form', $this->formProps($spesa));
    }

    public function update(Request $request, Spesa $spesa): RedirectResponse
    {
        $spesa->update($this->validated($request));

        return redirect()->route('spese')->with('toast', 'Spesa aggiornata');
    }

    public function destroy(Spesa $spesa): RedirectResponse
    {
        $spesa->delete();

        return redirect()->route('spese')->with('toast', 'Spesa eliminata');
    }

    private function formProps(?Spesa $spesa): array
    {
        return [
            'spesa' => $spesa ? [
                ...$spesa->only('id', 'fornitore', 'descrizione', 'categoria'),
                'importo' => (float) $spesa->importo,
                'scadenza' => $spesa->scadenza->toDateString(),
                'pagata_il' => $spesa->pagata_il?->toDateString(),
            ] : null,
            'categorie' => Spesa::CATEGORIE,
        ];
    }

    private function validated(Request $request): array
    {
        return $request->validate([
            'fornitore' => ['required', 'string', 'max:255'],
            'descrizione' => ['nullable', 'string', 'max:255'],
            'categoria' => ['required', Rule::in(array_keys(Spesa::CATEGORIE))],
            'importo' => ['required', 'decimal:0,2', 'min:0', 'max:99999999'],
            'scadenza' => ['required', 'date'],
            'pagata_il' => ['nullable', 'date'],
        ]);
    }
}
