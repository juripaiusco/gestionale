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
#[Fillable(['nome', 'ragione_sociale', 'codice', 'referente', 'email', 'telefono', 'partita_iva', 'note'])]
class Cliente extends Model
{
    /** @use HasFactory<ClienteFactory> */
    use HasFactory;

    protected $table = 'clienti';

    public function contenitori(): HasMany
    {
        return $this->hasMany(Contenitore::class);
    }

    /** Ore di contenitori altrui spese per questo cliente (es. tempo interno). */
    public function oreDirette(): HasMany
    {
        return $this->hasMany(RegistrazioneOre::class);
    }

    public function preventivi(): HasMany
    {
        return $this->hasMany(Preventivo::class);
    }

    public function fatture(): HasMany
    {
        return $this->hasMany(Fattura::class);
    }

    public function scadenze(): HasMany
    {
        return $this->hasMany(Scadenza::class);
    }
}
