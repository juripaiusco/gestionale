<?php

namespace App\Models;

use Database\Factories\SpesaFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

/**
 * Spesa da sostenere (fornitori, tasse, abbonamenti): serve a sapere cosa arriva.
 */
#[Fillable(['fornitore', 'descrizione', 'categoria', 'importo', 'scadenza', 'pagata_il'])]
class Spesa extends Model
{
    /** @use HasFactory<SpesaFactory> */
    use HasFactory;

    protected $table = 'spese';

    public const CATEGORIE = [
        'fornitori' => 'Fornitori',
        'servizi' => 'Servizi e licenze',
        'tasse' => 'Tasse e contributi',
        'altro' => 'Altro',
    ];

    protected function casts(): array
    {
        return [
            'scadenza' => 'date',
            'pagata_il' => 'date',
            'importo' => 'decimal:2',
        ];
    }

    /** @param  Builder<Spesa>  $query */
    public function scopeDaPagare(Builder $query): void
    {
        $query->whereNull('pagata_il');
    }
}
