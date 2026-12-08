<?php

namespace App\Models;

use Database\Factories\ScadenzaRigaFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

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
}
