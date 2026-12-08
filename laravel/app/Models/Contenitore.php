<?php

namespace App\Models;

use Database\Factories\ContenitoreFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

/**
 * Unità di lavoro a cui si registrano le ore: pacchetto, progetto,
 * abbonamento, intervento, interno o marketing (codice tipo PKG-2026-CLIENTE-01).
 */
#[Fillable(['cliente_id', 'parent_id', 'codice', 'tipo', 'descrizione', 'stato', 'priorita', 'ore_vendute', 'importo', 'data_inizio', 'data_fine'])]
class Contenitore extends Model
{
    /** @use HasFactory<ContenitoreFactory> */
    use HasFactory;

    protected $table = 'contenitori';

    /** Tipi ammessi: prefisso del codice => etichetta. */
    public const TIPI = [
        'PKG' => 'Pacchetto ore',
        'PRJ' => 'Progetto',
        'ABB' => 'Abbonamento',
        'INV' => 'Intervento',
        'INT' => 'Interno',
        'MKT' => 'Marketing interno',
    ];

    public const STATI = [
        'aperto' => 'Aperto',
        'chiuso' => 'Chiuso',
    ];

    protected function casts(): array
    {
        return [
            'ore_vendute' => 'decimal:2',
            'importo' => 'decimal:2',
            'priorita' => 'integer',
            'data_inizio' => 'date',
            'data_fine' => 'date',
        ];
    }

    public function cliente(): BelongsTo
    {
        return $this->belongsTo(Cliente::class);
    }

    public function parent(): BelongsTo
    {
        return $this->belongsTo(Contenitore::class, 'parent_id');
    }

    public function preventivi(): HasMany
    {
        return $this->hasMany(Preventivo::class);
    }

    public function fatture(): HasMany
    {
        return $this->hasMany(Fattura::class);
    }

    public function servizi(): HasMany
    {
        return $this->hasMany(Servizio::class);
    }

    public function ore(): HasMany
    {
        return $this->hasMany(RegistrazioneOre::class);
    }

    /** Ore registrate (somma), calcolate: mai un campo scritto a mano. */
    public function oreUsate(): float
    {
        return (float) ($this->ore_sum_ore ?? $this->ore()->sum('ore'));
    }
}
