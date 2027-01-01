<?php

namespace App\Models;

use Database\Factories\ContenitoreFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Support\Carbon;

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

    public function scadenze(): HasMany
    {
        return $this->hasMany(Scadenza::class);
    }

    public function ore(): HasMany
    {
        return $this->hasMany(RegistrazioneOre::class);
    }

    /** Quota di ore usate oltre la quale un pacchetto va rinnovato. */
    public const SOGLIA_RINNOVO = 0.75;

    /** Ordine di urgenza dei livelli di avanzamento (prima le cose urgenti). */
    public const LIVELLI = ['urgente' => 0, 'attenzione' => 1, 'neutro' => 2, 'ok' => 3];

    /**
     * Stato di avanzamento come nella dashboard progetti aperti:
     * scaduto, in scadenza (7 giorni), pacchetto esaurito o da rinnovare, in linea.
     * Per un pacchetto con deadline vale il peggiore tra data e ore; a parità vince la data.
     *
     * @return array{etichetta: string, livello: string, giorni: int|null}
     */
    public function avanzamento(): array
    {
        $giorni = $this->data_fine ? (int) today()->diffInDays($this->data_fine, false) : null;

        $perData = match (true) {
            $giorni === null => ['etichetta' => 'Deadline da inserire', 'livello' => 'neutro'],
            $giorni < 0 => ['etichetta' => 'Scaduto', 'livello' => 'urgente'],
            $giorni <= 7 => ['etichetta' => 'In scadenza', 'livello' => 'attenzione'],
            default => ['etichetta' => 'In linea', 'livello' => 'ok'],
        };

        if ($this->tipo !== 'PKG') {
            return [...$perData, 'giorni' => $giorni];
        }

        $perOre = $this->avanzamentoOre();
        $contanoLeOre = $giorni === null || self::LIVELLI[$perOre['livello']] < self::LIVELLI[$perData['livello']];

        return [...($contanoLeOre ? $perOre : $perData), 'giorni' => $giorni];
    }

    /**
     * Stato di un pacchetto secondo le sole ore usate.
     *
     * @return array{etichetta: string, livello: string}
     */
    private function avanzamentoOre(): array
    {
        $quota = $this->ore_vendute > 0 ? $this->oreUsate() / (float) $this->ore_vendute : 0;

        return match (true) {
            $quota >= 1 => ['etichetta' => 'Esaurito', 'livello' => 'urgente'],
            $quota >= self::SOGLIA_RINNOVO => ['etichetta' => 'Da rinnovare', 'livello' => 'attenzione'],
            default => ['etichetta' => 'Pacchetto aperto', 'livello' => 'ok'],
        };
    }

    /**
     * Ore registrate (somma), calcolate: mai un campo scritto a mano.
     * Usa `withSum('ore', 'ore')` se caricato (null = nessuna ora), altrimenti interroga il DB.
     */
    public function oreUsate(): float
    {
        if (array_key_exists('ore_sum_ore', $this->getAttributes())) {
            return (float) $this->ore_sum_ore;
        }

        return (float) $this->ore()->sum('ore');
    }

    /**
     * Ore lavorative disponibili da oggi alla deadline (lun–ven inclusi × $oreGiorno).
     * Restituisce 0 se già scaduta, null se non c'è deadline.
     */
    public static function oreDisponibili(Carbon|string|null $deadline, float $oreGiorno = 6.0): ?float
    {
        if ($deadline === null) {
            return null;
        }

        $oggi = today();
        $fine = ($deadline instanceof Carbon ? $deadline->copy() : Carbon::parse($deadline))->startOfDay();

        if ($fine->lt($oggi)) {
            return 0.0;
        }

        $giorniLavorativi = 0;
        $cursore = $oggi->copy();

        while ($cursore->lte($fine)) {
            if (! $cursore->isWeekend()) {
                $giorniLavorativi++;
            }
            $cursore->addDay();
        }

        return round($giorniLavorativi * $oreGiorno, 1);
    }
}
