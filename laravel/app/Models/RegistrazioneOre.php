<?php

namespace App\Models;

use Database\Factories\RegistrazioneOreFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

#[Fillable(['contenitore_id', 'cliente_id', 'data', 'ore', 'descrizione', 'evento_id'])]
class RegistrazioneOre extends Model
{
    /** @use HasFactory<RegistrazioneOreFactory> */
    use HasFactory;

    protected $table = 'registrazioni_ore';

    protected function casts(): array
    {
        return [
            'data' => 'date',
            'ore' => 'decimal:2',
        ];
    }

    public function contenitore(): BelongsTo
    {
        return $this->belongsTo(Contenitore::class);
    }

    /** Cliente per cui sono state spese le ore; null = quello del contenitore. */
    public function cliente(): BelongsTo
    {
        return $this->belongsTo(Cliente::class);
    }
}
