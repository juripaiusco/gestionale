<?php

namespace App\Models;

use Database\Factories\ServizioFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

/**
 * Catalogo dei servizi rivenduti (hosting, domini, manutenzioni, licenze):
 * costo del fornitore e prezzo di listino. Un costo condiviso si paga una volta
 * e si ripartisce tra i clienti; un costo mensile si paga ogni mese.
 */
#[Fillable(['nome', 'nome_cliente', 'tipo', 'fornitore', 'costo', 'prezzo', 'costo_condiviso', 'costo_mensile'])]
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

    protected function casts(): array
    {
        return [
            'costo' => 'decimal:2',
            'prezzo' => 'decimal:2',
            'costo_condiviso' => 'boolean',
            'costo_mensile' => 'boolean',
        ];
    }

    /** Righe delle scadenze clienti che usano questo servizio. */
    public function righe(): HasMany
    {
        return $this->hasMany(ScadenzaRiga::class);
    }
}
