<?php

namespace App\Http\Controllers;

use App\Models\ScadenzaRiga;
use App\Models\Servizio;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Collection;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

/**
 * Catalogo dei servizi rivenduti: costo del fornitore e prezzo di listino.
 */
class ServizioController extends Controller
{
    private const SORTABLE = ['nome' => 'nome', 'tipo' => 'tipo', 'costo' => 'costo', 'prezzo' => 'prezzo'];

    public function index(Request $request): Response
    {
        $search = trim((string) $request->query('search', ''));
        $tipo = $request->query('tipo');
        $tipo = array_key_exists((string) $tipo, Servizio::TIPI) ? $tipo : null;
        [$sort, $dir] = $this->sorting($request, self::SORTABLE, 'nome', 'asc');

        $servizi = Servizio::query()
            ->withCount('righe')
            ->when($tipo, fn ($q) => $q->where('tipo', $tipo))
            ->when($search !== '', fn ($q) => $q->where(fn ($q) => $q
                ->where('nome', 'like', "%{$search}%")
                ->orWhere('fornitore', 'like', "%{$search}%")))
            ->orderBy(self::SORTABLE[$sort], $dir)
            ->paginate(20)
            ->withQueryString();

        $righe = $this->righeAttive($servizi->pluck('id')->all())->groupBy('servizio_id');

        $servizi->through(function (Servizio $s) use ($righe): array {
            $bilancio = ScadenzaRiga::bilancioAnnuo($righe->get($s->id, collect()));

            return [
                'id' => $s->id,
                'nome' => $s->nome,
                'tipo' => Servizio::TIPI[$s->tipo] ?? $s->tipo,
                'fornitore' => $s->fornitore,
                'costo' => (float) $s->costo,
                'prezzo' => (float) $s->prezzo,
                'costoCondiviso' => $s->costo_condiviso,
                'costoMensile' => $s->costo_mensile,
                'utilizzi' => $s->righe_count,
                'ricavoAnnuo' => $bilancio['ricavo'],
                'costoAnnuo' => $bilancio['costo'],
                'utileAnnuo' => $bilancio['utile'],
            ];
        });

        return Inertia::render('Servizi/Index', [
            'servizi' => $servizi,
            'filters' => ['search' => $search, 'tipo' => $tipo, 'sort' => $sort, 'dir' => $dir],
            'tipi' => Servizio::TIPI,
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
        if ($servizio->righe()->exists()) {
            return back()->withErrors(['delete' => 'Il servizio è usato in alcune scadenze: toglilo prima da quelle.']);
        }

        $servizio->delete();

        return redirect()->route('servizi')->with('toast', 'Servizio eliminato');
    }

    /**
     * Righe delle scadenze attive che usano questi servizi, con quanto serve al bilancio.
     *
     * @param  list<int>  $servizi
     * @return Collection<int, ScadenzaRiga>
     */
    private function righeAttive(array $servizi): Collection
    {
        return ScadenzaRiga::query()
            ->whereIn('servizio_id', $servizi)
            ->whereHas('scadenza', fn ($q) => $q->where('attivo', true))
            ->with(['servizio', 'scadenza:id,rinnovo'])
            ->get();
    }

    private function formProps(?Servizio $servizio): array
    {
        return [
            'servizio' => $servizio ? [
                ...$servizio->only('id', 'nome', 'nome_cliente', 'tipo', 'fornitore', 'costo_condiviso', 'costo_mensile'),
                'costo' => (float) $servizio->costo,
                'prezzo' => (float) $servizio->prezzo,
            ] : null,
            'tipi' => Servizio::TIPI,
        ];
    }

    private function validated(Request $request): array
    {
        return $request->validate([
            'nome' => ['required', 'string', 'max:255'],
            'nome_cliente' => ['nullable', 'string', 'max:255'],
            'tipo' => ['required', Rule::in(array_keys(Servizio::TIPI))],
            'fornitore' => ['nullable', 'string', 'max:255'],
            'costo' => ['required', 'decimal:0,2', 'min:0', 'max:99999999'],
            'prezzo' => ['required', 'decimal:0,2', 'min:0', 'max:99999999'],
            'costo_condiviso' => ['boolean'],
            'costo_mensile' => ['boolean'],
        ]);
    }
}
