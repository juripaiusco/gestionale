<?php

namespace App\Http\Controllers;

use App\Mail\PagamentoRicevuto;
use App\Mail\PagamentoScelto;
use App\Models\Pagamento;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Mail;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Symfony\Component\HttpFoundation\Response as SymfonyResponse;

/**
 * Pagina pubblica (senza login) del link di pagamento di un rinnovo.
 * Si apre solo con un token valido e non scaduto; mostra il minimo indispensabile.
 */
class PagamentoController extends Controller
{
    public function show(Request $request, string $token): SymfonyResponse
    {
        $pagamento = Pagamento::daToken($token) ?? abort(404);
        $pagamento->load('scadenza.cliente:id,nome');
        $metodi = config('gestionale.pagamento.metodi');

        $pagina = Inertia::render('Pagamento/Show', [
            'token' => $token,
            'pagamento' => [
                'cliente' => $pagamento->scadenza->cliente->nome,
                'nome' => $pagamento->scadenza->nome,
                'scadenza' => $pagamento->scadenza_al->format('d/m/Y'),
                'righe' => $pagamento->righe,
                'importo' => (float) $pagamento->importo,
                'aliquotaIva' => (float) $pagamento->aliquota_iva,
                'totale' => $pagamento->totale(),
                'metodo' => $pagamento->metodo ? ($metodi[$pagamento->metodo] ?? $pagamento->metodo) : null,
            ],
            'metodi' => $metodi,
            'bonifico' => $pagamento->metodo === 'bonifico' ? $this->istruzioniBonifico($pagamento) : null,
        ]);

        // Il token è nell'URL: niente indicizzazione e niente Referer verso siti esterni.
        return $pagina->toResponse($request)
            ->header('X-Robots-Tag', 'noindex, nofollow')
            ->header('Referrer-Policy', 'no-referrer')
            ->header('Cache-Control', 'no-store, private');
    }

    public function scegli(Request $request, string $token): RedirectResponse
    {
        $data = $request->validate([
            'metodo' => ['required', Rule::in(array_keys(config('gestionale.pagamento.metodi')))],
        ]);

        $pagamento = Pagamento::daToken($token) ?? abort(404);

        // Una sola scelta per periodo, anche con due richieste in parallelo.
        $aggiornati = DB::table('pagamenti')
            ->where('id', $pagamento->id)
            ->whereNull('metodo')
            ->update(['metodo' => $data['metodo'], 'scelto_il' => now(), 'updated_at' => now()]);

        if ($aggiornati === 0) {
            return back()->withErrors(['metodo' => 'Il metodo di pagamento è già stato scelto.']);
        }

        $pagamento->refresh()->load('scadenza.cliente');
        $email = $pagamento->scadenza->cliente->email;

        if ($email) {
            Mail::to($email)->send(new PagamentoScelto($pagamento, $this->istruzioniBonifico($pagamento)));
        }

        if (config('gestionale.email_notifiche')) {
            Mail::to(config('gestionale.email_notifiche'))->send(new PagamentoRicevuto($pagamento));
        }

        return back();
    }

    /**
     * Dati per il bonifico, dalla configurazione.
     *
     * @return array{intestatario: string|null, iban: string|null, causale: string}
     */
    private function istruzioniBonifico(Pagamento $pagamento): array
    {
        return [
            'intestatario' => config('gestionale.pagamento.bonifico.intestatario'),
            'iban' => config('gestionale.pagamento.bonifico.iban'),
            'causale' => 'Rinnovo '.$pagamento->scadenza->nome.' scadenza '.$pagamento->scadenza_al->format('d/m/Y'),
        ];
    }
}
