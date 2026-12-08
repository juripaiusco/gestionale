<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Attributes\WithoutTimestamps;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

/**
 * Promemoria di scadenza inviato a un cliente: soglia in giorni e periodo (`scadenza_al`).
 */
#[Fillable(['scadenza_al', 'soglia', 'email', 'inviato_il'])]
#[WithoutTimestamps]
class ScadenzaAvviso extends Model
{
    protected $table = 'scadenza_avvisi';

    protected function casts(): array
    {
        return [
            'scadenza_al' => 'date',
            'soglia' => 'integer',
            'inviato_il' => 'datetime',
        ];
    }

    public function scadenza(): BelongsTo
    {
        return $this->belongsTo(Scadenza::class);
    }
}
