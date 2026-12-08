<?php

namespace App\Models;

use Database\Factories\ScadenzaFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

/**
 * Scadenza di un cliente (es. "Sito rossi.it"): una data di rinnovo, mensile o annuale,
 * e le righe dei servizi che si rinnovano insieme. Riprende ServiceM.
 */
#[Fillable(['cliente_id', 'contenitore_id', 'nome', 'scadenza', 'rinnovo', 'autorinnovo', 'avvisi_email', 'attivo', 'note'])]
class Scadenza extends Model
{
    /** @use HasFactory<ScadenzaFactory> */
    use HasFactory;

    protected $table = 'scadenze';

    public const RINNOVI = [
        'mensile' => 'Mensile',
        'annuale' => 'Annuale',
    ];

    protected function casts(): array
    {
        return [
            'scadenza' => 'date',
            'autorinnovo' => 'boolean',
            'avvisi_email' => 'boolean',
            'attivo' => 'boolean',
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

    public function righe(): HasMany
    {
        return $this->hasMany(ScadenzaRiga::class);
    }
}
