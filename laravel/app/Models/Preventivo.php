<?php

namespace App\Models;

use Database\Factories\PreventivoFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

/**
 * Preventivo a un cliente: se accettato diventa (o si collega a) un contenitore.
 */
#[Fillable(['cliente_id', 'contenitore_id', 'numero', 'data', 'oggetto', 'importo', 'stato'])]
class Preventivo extends Model
{
    /** @use HasFactory<PreventivoFactory> */
    use HasFactory;

    protected $table = 'preventivi';

    public const STATI = [
        'bozza' => 'Bozza',
        'inviato' => 'Inviato',
        'accettato' => 'Accettato',
        'rifiutato' => 'Rifiutato',
    ];

    protected function casts(): array
    {
        return [
            'data' => 'date',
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
}
