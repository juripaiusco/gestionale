<?php

namespace App\Http\Controllers;

use App\Models\Cliente;
use App\Models\ScadenzaRiga;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class ClienteController extends Controller
{
    private const SORTABLE = ['nome' => 'nome', 'codice' => 'codice', 'created' => 'created_at'];

    public function index(Request $request): Response
    {
        $search = trim((string) $request->query('search', ''));
        [$sort, $dir] = $this->sorting($request, self::SORTABLE, 'nome', 'asc');

        $clienti = Cliente::query()
            ->withCount('contenitori')
            ->when($search !== '', fn ($q) => $q->where(fn ($q) => $q
                ->where('nome', 'like', "%{$search}%")
                ->orWhere('codice', 'like', "%{$search}%")
                ->orWhere('email', 'like', "%{$search}%")))
            ->orderBy(self::SORTABLE[$sort], $dir)
            ->paginate(20)
            ->withQueryString();

        $righe = ScadenzaRiga::query()
            ->whereHas('scadenza', fn ($q) => $q->where('attivo', true)->whereIn('cliente_id', $clienti->pluck('id')))
            ->with(['servizio', 'scadenza:id,rinnovo,cliente_id'])
            ->get()
            ->groupBy('scadenza.cliente_id');

        $clienti->through(fn (Cliente $c) => [
            'id' => $c->id,
            'nome' => $c->nome,
            'codice' => $c->codice,
            'email' => $c->email,
            'contenitori' => $c->contenitori_count,
            'utile' => ScadenzaRiga::bilancioAnnuo($righe->get($c->id, collect()))['utile'],
            'createdAt' => $c->created_at?->format('d/m/Y'),
        ]);

        return Inertia::render('Clienti/Index', [
            'clienti' => $clienti,
            'filters' => ['search' => $search, 'sort' => $sort, 'dir' => $dir],
        ]);
    }

    public function create(): Response
    {
        return Inertia::render('Clienti/Form', ['cliente' => null]);
    }

    public function store(Request $request): RedirectResponse
    {
        Cliente::create($this->validated($request));

        return redirect()->route('clienti')->with('toast', 'Cliente creato');
    }

    public function edit(Cliente $cliente): Response
    {
        return Inertia::render('Clienti/Form', ['cliente' => $cliente->only(
            'id', 'nome', 'codice', 'email', 'telefono', 'partita_iva', 'note'
        )]);
    }

    public function update(Request $request, Cliente $cliente): RedirectResponse
    {
        $cliente->update($this->validated($request, $cliente));

        return redirect()->route('clienti')->with('toast', 'Cliente aggiornato');
    }

    public function destroy(Cliente $cliente): RedirectResponse
    {
        if ($cliente->contenitori()->exists()) {
            return back()->withErrors(['delete' => 'Il cliente ha dei contenitori: eliminali prima.']);
        }

        if ($cliente->preventivi()->exists() || $cliente->fatture()->exists() || $cliente->scadenze()->exists()) {
            return back()->withErrors(['delete' => 'Il cliente ha preventivi, fatture o scadenze: eliminali prima.']);
        }

        $cliente->delete();

        return redirect()->route('clienti')->with('toast', 'Cliente eliminato');
    }

    private function validated(Request $request, ?Cliente $cliente = null): array
    {
        // Maiuscolo prima della validazione: l'unicità non deve dipendere dalla collation del DB.
        if (is_string($request->input('codice'))) {
            $request->merge(['codice' => strtoupper($request->input('codice'))]);
        }

        $data = $request->validate([
            'nome' => ['required', 'string', 'max:255'],
            'codice' => ['required', 'string', 'max:50', 'regex:/^[A-Za-z0-9]+$/',
                Rule::unique('clienti', 'codice')->ignore($cliente?->id)],
            'email' => ['nullable', 'email', 'max:255'],
            'telefono' => ['nullable', 'string', 'max:50'],
            'partita_iva' => ['nullable', 'string', 'max:20'],
            'note' => ['nullable', 'string', 'max:5000'],
        ]);

        return $data;
    }
}
