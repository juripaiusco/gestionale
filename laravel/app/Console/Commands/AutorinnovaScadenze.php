<?php

namespace App\Console\Commands;

use App\Models\Fattura;
use App\Models\Scadenza;
use App\Models\ScadenzaRiga;
use Illuminate\Console\Attributes\Description;
use Illuminate\Console\Attributes\Signature;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;

#[Signature('scadenze:autorinnova {--simula : Elenca i rinnovi senza fatturare né rinnovare}')]
#[Description('Rinnova le scadenze con autorinnovo arrivate a scadenza e ne crea la fattura in bozza')]
class AutorinnovaScadenze extends Command
{
    public function handle(): int
    {
        // Un solo processo alla volta: la numerazione delle bozze non deve sovrapporsi.
        $lock = Cache::lock('scadenze:autorinnova', 600);

        if (! $lock->get()) {
            $this->warn('Autorinnovo già in corso.');

            return self::SUCCESS;
        }

        try {
            $rinnovate = 0;

            $scadenze = Scadenza::query()
                ->where('attivo', true)
                ->where('autorinnovo', true)
                ->whereDate('scadenza', '<=', today())
                ->with(['cliente:id,nome', 'righe'])
                ->get();

            foreach ($scadenze as $scadenza) {
                if ($this->option('simula')) {
                    $this->line("{$scadenza->cliente->nome} · {$scadenza->nome} · scadenza {$scadenza->scadenza->format('d/m/Y')}");
                    $rinnovate++;

                    continue;
                }

                $this->rinnova($scadenza);
                $rinnovate++;
            }

            $this->info(($this->option('simula') ? 'Da rinnovare' : 'Scadenze rinnovate').": {$rinnovate}");
        } finally {
            $lock->release();
        }

        return self::SUCCESS;
    }

    /**
     * Fattura in bozza del periodo che scade (una sola per periodo) e rinnovo di un periodo.
     * Una scadenza indietro di più periodi ne recupera uno per esecuzione.
     */
    private function rinnova(Scadenza $scadenza): void
    {
        DB::transaction(function () use ($scadenza) {
            $giaFatturata = Fattura::query()
                ->where('scadenza_id', $scadenza->id)
                ->whereDate('periodo_al', $scadenza->scadenza)
                ->exists();

            if (! $giaFatturata) {
                $fattura = new Fattura([
                    'cliente_id' => $scadenza->cliente_id,
                    'contenitore_id' => $scadenza->contenitore_id,
                    'numero' => Fattura::prossimoNumeroBozza(today()->year),
                    'bozza' => true,
                    'data' => today(),
                    'scadenza' => today()->addDays(30),
                    'importo' => $scadenza->righe->sum(fn (ScadenzaRiga $r) => (int) round((float) $r->prezzo * 100)) / 100,
                    'aliquota_iva' => config('gestionale.iva'),
                ]);
                $fattura->scadenza_id = $scadenza->id;
                $fattura->periodo_al = $scadenza->scadenza;
                $fattura->save();

                Log::info("Autorinnovo: bozza {$fattura->numero} per {$scadenza->nome}");
            }

            $scadenza->rinnova();
        });
    }
}
