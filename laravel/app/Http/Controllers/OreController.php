<?php

namespace App\Http\Controllers;

use App\Models\Cliente;
use App\Models\Contenitore;
use App\Models\RegistrazioneOre;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class OreController extends Controller
{
    private const SORTABLE = ['data' => 'data', 'ore' => 'ore'];

    public function index(Request $request): Response
    {
        $search = trim((string) $request->query('search', ''));
        [$sort, $dir] = $this->sorting($request, self::SORTABLE, 'data', 'desc');

        $ore = RegistrazioneOre::query()
            ->with('contenitore:id,codice')
            ->when($search !== '', fn ($q) => $q->where(fn ($q) => $q
                ->where('descrizione', 'like', "%{$search}%")
                ->orWhereHas('contenitore', fn ($q) => $q->where('codice', 'like', "%{$search}%"))))
            ->orderBy(self::SORTABLE[$sort], $dir)
            ->orderByDesc('id')
            ->paginate(25)
            ->withQueryString()
            ->through(fn (RegistrazioneOre $r) => [
                'id' => $r->id,
                'data' => $r->data?->format('d/m/Y'),
                'contenitore' => $r->contenitore?->codice,
                'ore' => (float) $r->ore,
                'descrizione' => $r->descrizione,
            ]);

        return Inertia::render('Ore/Index', [
            'ore' => $ore,
            'filters' => ['search' => $search, 'sort' => $sort, 'dir' => $dir],
        ]);
    }

    public function create(): Response
    {
        return Inertia::render('Ore/Form', $this->formProps(null));
    }

    public function store(Request $request): RedirectResponse
    {
        RegistrazioneOre::create($this->validated($request));

        return redirect()->route('ore')->with('toast', 'Ore registrate');
    }

    public function edit(RegistrazioneOre $registrazione): Response
    {
        return Inertia::render('Ore/Form', $this->formProps($registrazione));
    }

    public function update(Request $request, RegistrazioneOre $registrazione): RedirectResponse
    {
        $registrazione->update($this->validated($request));

        return redirect()->route('ore')->with('toast', 'Registrazione aggiornata');
    }

    public function destroy(RegistrazioneOre $registrazione): RedirectResponse
    {
        $registrazione->delete();

        return redirect()->route('ore')->with('toast', 'Registrazione eliminata');
    }

    private function formProps(?RegistrazioneOre $r): array
    {
        return [
            'registrazione' => $r ? [
                'id' => $r->id,
                'contenitore_id' => $r->contenitore_id,
                'cliente_id' => $r->cliente_id,
                'data' => $r->data?->toDateString(),
                'ore' => (float) $r->ore,
                'descrizione' => $r->descrizione,
            ] : null,
            'contenitori' => Contenitore::where('stato', 'aperto')
                ->when($r, fn ($q) => $q->orWhere('id', $r->contenitore_id))
                ->orderBy('codice')->get(['id', 'codice']),
            'clienti' => Cliente::orderBy('nome')->get(['id', 'nome']),
        ];
    }

    private function validated(Request $request): array
    {
        $data = $request->validate([
            'contenitore_id' => ['required', 'exists:contenitori,id'],
            'cliente_id' => ['nullable', 'exists:clienti,id'],
            'data' => ['required', 'date'],
            'ore' => ['required', 'numeric', 'min:0.25', 'max:24'],
            'descrizione' => ['nullable', 'string', 'max:255'],
        ]);

        // Si salva solo un cliente diverso: se il contenitore cambia cliente, le sue ore lo seguono.
        if (Contenitore::whereKey($data['contenitore_id'])->where('cliente_id', $data['cliente_id'] ?? null)->exists()) {
            $data['cliente_id'] = null;
        }

        return $data;
    }
}
