<?php

namespace App\Models;

use Database\Factories\ServizioFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

/**
 * Servizio rinnovabile (hosting, dominio, manutenzione…) con scadenza,
 * costo e prezzo al cliente: riprende ServiceM, collegato a clienti e contenitori.
 */
#[Fillable(['cliente_id', 'contenitore_id', 'nome', 'tipo', 'fornitore', 'rinnovo', 'scadenza', 'costo', 'prezzo', 'attivo'])]
class Servizio extends Model
{
    /** @use HasFactory<ServizioFactory> */
    use HasFactory;

    protected $table = 'servizi';

    public const TIPI = [
        'hosting' => 'Hosting',
        'dominio' => 'Dominio',
        'manutenzione' => 'Manutenzione',
        'licenza' => 'Licenza',
        'altro' => 'Altro',
    ];

    public const RINNOVI = [
        'mensile' => 'Mensile',
        'annuale' => 'Annuale',
    ];

    protected function casts(): array
    {
        return [
            'scadenza' => 'date',
            'costo' => 'decimal:2',
            'prezzo' => 'decimal:2',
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

    /** Utile del rinnovo: prezzo al cliente meno costo del fornitore. */
    public function utile(): float
    {
        return (float) $this->prezzo - (float) $this->costo;
    }
}
