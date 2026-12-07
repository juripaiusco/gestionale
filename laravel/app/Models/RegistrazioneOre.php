<?php

namespace App\Models;

use Database\Factories\RegistrazioneOreFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

#[Fillable(['contenitore_id', 'data', 'ore', 'descrizione'])]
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
}
