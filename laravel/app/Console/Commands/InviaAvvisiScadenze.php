<?php

namespace App\Console\Commands;

use App\Mail\AvvisoScadenza;
use App\Models\Pagamento;
use App\Models\Scadenza;
use Illuminate\Console\Attributes\Description;
use Illuminate\Console\Attributes\Signature;
use Illuminate\Console\Command;
use Illuminate\Database\UniqueConstraintViolationException;
use Illuminate\Support\Facades\Mail;
use Throwable;

#[Signature('scadenze:avvisi {--simula : Elenca gli avvisi da mandare senza inviarli}')]
#[Description('Manda ai clienti i promemoria delle scadenze in arrivo (una volta per soglia)')]
class InviaAvvisiScadenze extends Command
{
    public function handle(): int
    {
        $soglie = collect(config('gestionale.avvisi.soglie'))->map(fn ($g) => (int) $g)->sort()->values();
        $oggi = today();
        $inviati = 0;

        $scadenze = Scadenza::query()
            ->where('attivo', true)
            ->where('avvisi_email', true)
            ->whereDate('scadenza', '>=', $oggi)
            ->whereDate('scadenza', '<=', $oggi->copy()->addDays($soglie->max()))
            ->whereHas('cliente', fn ($q) => $q->whereNotNull('email')->where('email', '!=', ''))
            ->with('cliente')
            ->get();

        foreach ($scadenze as $scadenza) {
            $giorni = (int) $oggi->diffInDays($scadenza->scadenza, false);
            // La soglia più vicina già raggiunta: se il comando ha saltato dei giorni, parte solo l'avviso più recente.
            $soglia = $soglie->first(fn (int $s) => $giorni <= $s);

            if ($soglia === null || $scadenza->pagataPerPeriodoCorrente()) {
                continue;
            }

            if ($scadenza->avvisi()->whereDate('scadenza_al', $scadenza->scadenza)->where('soglia', $soglia)->exists()) {
                continue;
            }

            if ($this->option('simula')) {
                $this->line("{$scadenza->cliente->nome} · {$scadenza->nome} · tra {$giorni} gg (soglia {$soglia})");
                $inviati++;

                continue;
            }

            if ($this->invia($scadenza, $soglia, $giorni)) {
                $inviati++;
            }
        }

        $this->info(($this->option('simula') ? 'Da inviare' : 'Avvisi inviati').": {$inviati}");

        return self::SUCCESS;
    }

    /** Registra l'avviso e lo manda; se l'invio fallisce, lo toglie dal registro per riprovare domani. */
    private function invia(Scadenza $scadenza, int $soglia, int $giorni): bool
    {
        try {
            $avviso = $scadenza->avvisi()->create([
                'scadenza_al' => $scadenza->scadenza,
                'soglia' => $soglia,
                'email' => $scadenza->cliente->email,
                'inviato_il' => now(),
            ]);
        } catch (UniqueConstraintViolationException) {
            return false;
        }

        try {
            Mail::to($scadenza->cliente->email)->send(new AvvisoScadenza($scadenza, Pagamento::perPeriodoCorrente($scadenza), $giorni));
        } catch (Throwable $e) {
            $avviso->delete();
            report($e);
            $this->error("Invio fallito per {$scadenza->nome}: {$e->getMessage()}");

            return false;
        }

        return true;
    }
}
