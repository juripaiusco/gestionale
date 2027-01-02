<?php

namespace App\Http\Controllers;

use App\Models\Cliente;
use App\Models\Contenitore;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class ContenitoreController extends Controller
{
    private const SORTABLE = ['codice' => 'codice', 'tipo' => 'tipo', 'stato' => 'stato', 'inizio' => 'data_inizio'];

    public function index(Request $request): Response
    {
        $search = trim((string) $request->query('search', ''));
        $stato = $request->query('stato');
        $stato = array_key_exists((string) $stato, Contenitore::STATI) ? $stato : null;
        [$sort, $dir] = $this->sorting($request, self::SORTABLE, 'codice', 'asc');

        $contenitori = Contenitore::query()
            ->with('cliente:id,nome')
            ->conOreUsate()
            ->when($stato, fn ($q) => $q->where('stato', $stato))
            ->when($search !== '', fn ($q) => $q->where(fn ($q) => $q
                ->where('codice', 'like', "%{$search}%")
                ->orWhere('descrizione', 'like', "%{$search}%")
                ->orWhereHas('cliente', fn ($q) => $q->where('nome', 'like', "%{$search}%"))))
            ->orderBy(self::SORTABLE[$sort], $dir)
            ->paginate(20)
            ->withQueryString()
            ->through(fn (Contenitore $c) => [
                'id' => $c->id,
                'codice' => $c->codice,
                'cliente' => $c->cliente?->nome,
                'tipo' => Contenitore::TIPI[$c->tipo] ?? $c->tipo,
                'stato' => $c->stato,
                'oreVendute' => $c->ore_vendute !== null ? (float) $c->ore_vendute : null,
                'oreUsate' => $c->oreUsate(),
                'inizio' => $c->data_inizio?->format('d/m/Y'),
            ]);

        return Inertia::render('Contenitori/Index', [
            'contenitori' => $contenitori,
            'filters' => ['search' => $search, 'stato' => $stato, 'sort' => $sort, 'dir' => $dir],
            'stati' => Contenitore::STATI,
        ]);
    }

    public function create(): Response
    {
        return Inertia::render('Contenitori/Form', $this->formProps(null));
    }

    public function store(Request $request): RedirectResponse
    {
        Contenitore::create($this->validated($request));

        return redirect()->route('contenitori')->with('toast', 'Contenitore creato');
    }

    public function edit(Contenitore $contenitore): Response
    {
        return Inertia::render('Contenitori/Form', $this->formProps($contenitore));
    }

    public function update(Request $request, Contenitore $contenitore): RedirectResponse
    {
        $contenitore->update($this->validated($request, $contenitore));

        return redirect()->route('contenitori')->with('toast', 'Contenitore aggiornato');
    }

    public function destroy(Contenitore $contenitore): RedirectResponse
    {
        if ($contenitore->ore()->exists()) {
            return back()->withErrors(['delete' => 'Il contenitore ha ore registrate: eliminale prima.']);
        }

        if ($this->haDocumenti($contenitore)) {
            return back()->withErrors(['delete' => 'Il contenitore ha preventivi, fatture o scadenze collegati: scollegali prima.']);
        }

        $contenitore->delete();

        return redirect()->route('contenitori')->with('toast', 'Contenitore eliminato');
    }

    private function formProps(?Contenitore $contenitore): array
    {
        return [
            'contenitore' => $contenitore ? [
                ...$contenitore->only('id', 'cliente_id', 'parent_id', 'codice', 'tipo', 'descrizione', 'stato', 'note'),
                'ore_vendute' => $contenitore->ore_vendute !== null ? (float) $contenitore->ore_vendute : null,
                'importo' => $contenitore->importo !== null ? (float) $contenitore->importo : null,
                'priorita' => $contenitore->priorita,
                'data_inizio' => $contenitore->data_inizio?->toDateString(),
                'data_fine' => $contenitore->data_fine?->toDateString(),
            ] : null,
            'clienti' => Cliente::orderBy('nome')->get(['id', 'nome', 'codice']),
            'padri' => Contenitore::whereNull('parent_id')->when($contenitore, fn ($q) => $q->whereKeyNot($contenitore->id))
                ->orderBy('codice')->get(['id', 'codice']),
            'tipi' => Contenitore::TIPI,
            'stati' => Contenitore::STATI,
        ];
    }

    private function validated(Request $request, ?Contenitore $contenitore = null): array
    {
        $data = $request->validate([
            'cliente_id' => ['required', 'exists:clienti,id',
                function (string $attribute, mixed $value, \Closure $fail) use ($contenitore): void {
                    if ($contenitore && (int) $value !== $contenitore->cliente_id && $this->haDocumenti($contenitore)) {
                        $fail('Il contenitore ha preventivi, fatture o scadenze collegati: non puoi cambiare cliente.');
                    }
                }],
            'parent_id' => ['nullable', 'exists:contenitori,id',
                Rule::notIn(array_filter([$contenitore?->id])),
                // Un solo livello: le ore dei figli contano sul padre, non oltre.
                function (string $attribute, mixed $value, \Closure $fail) use ($contenitore): void {
                    if (Contenitore::whereKey($value)->whereNotNull('parent_id')->exists()) {
                        $fail('Il contenitore padre dipende già da un altro contenitore.');
                    } elseif ($contenitore?->figli()->exists()) {
                        $fail('Questo contenitore ha già dei figli: non può avere un padre.');
                    }
                }],
            'codice' => ['required', 'string', 'max:80', 'regex:/^[A-Za-z0-9-]+$/',
                Rule::unique('contenitori', 'codice')->ignore($contenitore?->id)],
            'tipo' => ['required', Rule::in(array_keys(Contenitore::TIPI))],
            'descrizione' => ['nullable', 'string', 'max:255'],
            'stato' => ['required', Rule::in(array_keys(Contenitore::STATI))],
            'ore_vendute' => ['nullable', 'decimal:0,2', 'min:0', 'max:99999'],
            'importo' => ['nullable', 'decimal:0,2', 'min:0', 'max:99999999'],
            'priorita' => ['nullable', 'integer', 'min:1', 'max:9'],
            'data_inizio' => ['nullable', 'date'],
            'data_fine' => ['nullable', 'date', 'after_or_equal:data_inizio'],
            'note' => ['nullable', 'string', 'max:5000'],
        ]);

        $data['codice'] = strtoupper($data['codice']);

        return $data;
    }

    /** Preventivi, fatture o scadenze agganciati: legano il contenitore al suo cliente. */
    private function haDocumenti(Contenitore $contenitore): bool
    {
        return $contenitore->preventivi()->exists() || $contenitore->fatture()->exists() || $contenitore->scadenze()->exists();
    }
}
