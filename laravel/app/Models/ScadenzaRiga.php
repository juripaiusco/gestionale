<?php

namespace App\Models;

use Database\Factories\ScadenzaRigaFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Support\Collection;

/**
 * Riga di una scadenza: un servizio del catalogo, il riferimento (es. il dominio)
 * e il prezzo applicato a quel cliente.
 */
#[Fillable(['servizio_id', 'riferimento', 'prezzo'])]
class ScadenzaRiga extends Model
{
    /** @use HasFactory<ScadenzaRigaFactory> */
    use HasFactory;

    protected $table = 'scadenza_righe';

    protected function casts(): array
    {
        return [
            'prezzo' => 'decimal:2',
        ];
    }

    public function scadenza(): BelongsTo
    {
        return $this->belongsTo(Scadenza::class);
    }

    public function servizio(): BelongsTo
    {
        return $this->belongsTo(Servizio::class);
    }

    /**
     * Ricavi, costi e utile annui di un insieme di righe, in euro.
     * Ricavo: prezzo della riga (×12 se la scadenza si rinnova ogni mese).
     * Costo: costo annuo del servizio; se condiviso, diviso tra le righe delle scadenze attive.
     * Calcolo in centesimi; servono le relazioni `scadenza` e `servizio` caricate.
     *
     * @param  Collection<int, ScadenzaRiga>  $righe
     * @return array{ricavo: float, costo: float, utile: float}
     */
    public static function bilancioAnnuo(Collection $righe): array
    {
        $utilizzi = self::utilizziCondivisi();

        $ricavo = 0;
        $costo = 0;

        foreach ($righe as $riga) {
            $ricavo += (int) round((float) $riga->prezzo * 100) * ($riga->scadenza->rinnovo === 'mensile' ? 12 : 1);
            $quote = $riga->servizio->costo_condiviso ? max(1, (int) ($utilizzi[$riga->servizio_id] ?? 1)) : 1;
            $costo += (int) round((float) $riga->servizio->costo * 100 / $quote);
        }

        return ['ricavo' => $ricavo / 100, 'costo' => $costo / 100, 'utile' => ($ricavo - $costo) / 100];
    }

    /**
     * Righe di scadenze attive per ogni servizio a costo condiviso (servizio_id => righe).
     * Calcolato una volta per richiesta: serve a tutte le righe di una lista.
     *
     * @return Collection<int, int>
     */
    private static function utilizziCondivisi(): Collection
    {
        return once(fn () => self::query()
            ->whereHas('servizio', fn ($q) => $q->where('costo_condiviso', true))
            ->whereHas('scadenza', fn ($q) => $q->where('attivo', true))
            ->selectRaw('servizio_id, count(*) as n')
            ->groupBy('servizio_id')
            ->pluck('n', 'servizio_id'));
    }
}
