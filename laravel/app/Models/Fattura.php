<?php

namespace App\Models;

use Database\Factories\FatturaFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Support\Carbon;

/**
 * Fattura emessa a un cliente. `importo` è l'imponibile, il totale si calcola con
 * `aliquota_iva`. Lo stato di incasso è calcolato da `pagata_il` e `scadenza`
 * (senza scadenza vale la data di emissione): mai un campo scritto a mano.
 */
#[Fillable(['cliente_id', 'contenitore_id', 'numero', 'bozza', 'data', 'scadenza', 'importo', 'aliquota_iva', 'pagata_il'])]
class Fattura extends Model
{
    /** @use HasFactory<FatturaFactory> */
    use HasFactory;

    protected $table = 'fatture';

    /** Prefisso dei numeri provvisori delle bozze create dall'autorinnovo. */
    public const PREFISSO_BOZZA = 'AR';

    public const STATI = [
        'bozza' => 'Da emettere',
        'da_incassare' => 'Da incassare',
        'scaduta' => 'Scaduta',
        'pagata' => 'Pagata',
    ];

    protected function casts(): array
    {
        return [
            'data' => 'date',
            'scadenza' => 'date',
            'pagata_il' => 'date',
            'periodo_al' => 'date',
            'bozza' => 'boolean',
            'importo' => 'decimal:2',
            'aliquota_iva' => 'decimal:2',
        ];
    }

    public function cliente(): BelongsTo
    {
        return $this->belongsTo(Cliente::class);
    }

    public function contenitore(): BelongsTo
    {
        return $this->belongsTo(Contenitore::class);
    }

    /** @param  Builder<Fattura>  $query */
    public function scopeNonPagate(Builder $query): void
    {
        $query->whereNull('pagata_il');
    }

    /**
     * Fatture emesse, non pagate e oltre la scadenza (o la data, se manca la scadenza).
     *
     * @param  Builder<Fattura>  $query
     */
    public function scopeScadute(Builder $query): void
    {
        $oggi = today()->toDateString();

        $query->whereNull('pagata_il')
            ->where('bozza', false)
            ->where(fn (Builder $q) => $q->whereDate('scadenza', '<', $oggi)
                ->orWhere(fn (Builder $q) => $q->whereNull('scadenza')->whereDate('data', '<', $oggi)));
    }

    /**
     * Fatture emesse e non pagate, non ancora oltre la scadenza.
     *
     * @param  Builder<Fattura>  $query
     */
    public function scopeDaIncassare(Builder $query): void
    {
        $oggi = today()->toDateString();

        $query->whereNull('pagata_il')
            ->where('bozza', false)
            ->where(fn (Builder $q) => $q->whereDate('scadenza', '>=', $oggi)
                ->orWhere(fn (Builder $q) => $q->whereNull('scadenza')->whereDate('data', '>=', $oggi)));
    }

    /** Data da cui la fattura è dovuta: la scadenza o, se manca, la data di emissione. */
    public function dovutaDal(): Carbon
    {
        return $this->scadenza ?? $this->data;
    }

    /** Totale da incassare: imponibile più IVA, arrotondato al centesimo. */
    public function totale(): float
    {
        $centesimi = (int) round((float) $this->importo * 100);

        return round($centesimi * (100 + (float) $this->aliquota_iva) / 100) / 100;
    }

    public function scadenzaOrigine(): BelongsTo
    {
        return $this->belongsTo(Scadenza::class, 'scadenza_id');
    }

    public function stato(): string
    {
        if ($this->pagata_il) {
            return 'pagata';
        }

        if ($this->bozza) {
            return 'bozza';
        }

        return $this->dovutaDal()->lt(today()) ? 'scaduta' : 'da_incassare';
    }

    /** Giorni di ritardo sul pagamento (0 se non scaduta o già pagata). */
    public function giorniRitardo(): int
    {
        return $this->stato() === 'scaduta' ? (int) $this->dovutaDal()->diffInDays(today()) : 0;
    }

    /** Prossimo numero provvisorio dell'anno: AR-2026-001, AR-2026-002, … */
    public static function prossimoNumeroBozza(int $anno): string
    {
        $prefisso = self::PREFISSO_BOZZA."-{$anno}-";
        $ultimo = self::query()
            ->where('numero', 'like', $prefisso.'%')
            ->pluck('numero')
            ->map(fn (string $numero) => (int) substr($numero, strlen($prefisso)))
            ->max() ?? 0;

        return $prefisso.str_pad((string) ($ultimo + 1), 3, '0', STR_PAD_LEFT);
    }
}
