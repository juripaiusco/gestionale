<?php

namespace App\Models;

use Database\Factories\ClienteFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

/**
 * Anagrafica cliente: il primo dei dati del nucleo (clienti, contenitori, ore).
 */
#[Fillable(['nome', 'codice', 'email', 'telefono', 'partita_iva', 'note'])]
class Cliente extends Model
{
    /** @use HasFactory<ClienteFactory> */
    use HasFactory;

    protected $table = 'clienti';

    public function contenitori(): HasMany
    {
        return $this->hasMany(Contenitore::class);
    }
}
