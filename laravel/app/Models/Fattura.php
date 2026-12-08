<?php

namespace App\Models;

use Database\Factories\FatturaFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

/**
 * Fattura emessa a un cliente. Lo stato di incasso è calcolato da
 * `pagata_il` e `scadenza`: mai un campo scritto a mano.
 */
#[Fillable(['cliente_id', 'contenitore_id', 'numero', 'data', 'scadenza', 'importo', 'pagata_il'])]
class Fattura extends Model
{
    /** @use HasFactory<FatturaFactory> */
    use HasFactory;

    protected $table = 'fatture';

    public const STATI = [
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
            'importo' => 'decimal:2',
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

    public function stato(): string
    {
        if ($this->pagata_il) {
            return 'pagata';
        }

        return $this->scadenza && $this->scadenza->lt(today()) ? 'scaduta' : 'da_incassare';
    }

    /** Giorni di ritardo sul pagamento (0 se non scaduta o già pagata). */
    public function giorniRitardo(): int
    {
        return $this->stato() === 'scaduta' ? (int) $this->scadenza->diffInDays(today()) : 0;
    }
}
