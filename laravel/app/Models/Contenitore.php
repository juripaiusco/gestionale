<?php

namespace App\Models;

use Database\Factories\ContenitoreFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Attributes\Scope;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\HasManyThrough;
use Illuminate\Support\Carbon;
use Illuminate\Support\Collection;

/**
 * Unità di lavoro a cui si registrano le ore: pacchetto, progetto,
 * abbonamento, intervento, interno o marketing (codice tipo PKG-2026-CLIENTE-01).
 */
#[Fillable(['cliente_id', 'parent_id', 'codice', 'tipo', 'descrizione', 'stato', 'priorita', 'ore_vendute', 'importo', 'data_inizio', 'data_fine', 'note'])]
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

    /** Preventivi, fatture o scadenze agganciati: legano il contenitore al suo cliente. */
    public function haDocumenti(): bool
    {
        return $this->preventivi()->exists() || $this->fatture()->exists() || $this->scadenze()->exists();
    }

    public function ore(): HasMany
    {
        return $this->hasMany(RegistrazioneOre::class);
    }

    /** Contenitori che dipendono da questo, per esempio gli interventi di un abbonamento. */
    public function figli(): HasMany
    {
        return $this->hasMany(Contenitore::class, 'parent_id');
    }

    /** Ore registrate sui figli: contano anche su questo contenitore. */
    public function oreFigli(): HasManyThrough
    {
        return $this->hasManyThrough(RegistrazioneOre::class, Contenitore::class, 'parent_id', 'contenitore_id');
    }

    /** Tipi che compaiono tra i progetti aperti; gli abbonamenti solo se mensili. */
    private const TIPI_PROGETTI_APERTI = ['PRJ', 'PKG', 'INV', 'ABB'];

    /** Durata massima in giorni di un abbonamento mensile. */
    private const GIORNI_MENSILE = 31;

    /** Ore di lavoro al mattino, da lunedì a venerdì. */
    private const ORE_MATTINA = 3.0;

    /** Ore di lavoro in più il pomeriggio di martedì e giovedì. */
    private const ORE_POMERIGGIO = 3.0;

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
     * Ore registrate qui e sui figli, calcolate: mai un campo scritto a mano.
     * Usa le somme di `conOreUsate()` se caricate (null = nessuna ora), altrimenti interroga il DB.
     */
    public function oreUsate(): float
    {
        $attributi = $this->getAttributes();

        if (array_key_exists('ore_sum_ore', $attributi) && array_key_exists('ore_figli_sum_ore', $attributi)) {
            return round((float) $this->ore_sum_ore + (float) $this->ore_figli_sum_ore, 2);
        }

        return round((float) $this->ore()->sum('ore') + (float) $this->oreFigli()->sum('ore'), 2);
    }

    #[Scope]
    protected function conOreUsate(Builder $query): void
    {
        $query->withSum('ore', 'ore')->withSum('oreFigli', 'ore');
    }

    /** Ore vendute meno ore usate; null se le ore vendute non sono indicate. */
    public function oreResidue(): ?float
    {
        return $this->ore_vendute !== null ? round((float) $this->ore_vendute - $this->oreUsate(), 2) : null;
    }

    /**
     * Progetti aperti con le regole del registro di lavoro: progetti, pacchetti, interventi e
     * abbonamenti mensili aperti, senza i padri che hanno figli aperti (compaiono i figli).
     * Ordine: priorità (1 = più urgente, vuota in fondo), poi deadline (vuota in fondo).
     * Le ore cumulate sommano le residue di questo lavoro e di quelli sopra: se superano
     * le ore disponibili fino alla deadline il lavoro è a rischio.
     *
     * @return Collection<int, array{contenitore: Contenitore, stato: array{etichetta: string, livello: string, giorni: int|null, chiave: string}, oreCumulate: float, oreDisponibili: float|null}>
     */
    public static function progettiAperti(): Collection
    {
        $cumulate = 0.0;

        return self::query()
            ->where('stato', 'aperto')
            ->whereIn('tipo', self::TIPI_PROGETTI_APERTI)
            ->whereDoesntHave('figli', fn (Builder $q) => $q->where('stato', 'aperto'))
            ->with(['cliente:id,nome', 'parent:id,codice'])
            ->conOreUsate()
            ->orderBy('id')
            ->get()
            ->reject(fn (Contenitore $c) => $c->tipo === 'ABB' && ! $c->mensile())
            ->sortBy([
                fn (Contenitore $a, Contenitore $b) => ($a->priorita ?? 10) <=> ($b->priorita ?? 10),
                fn (Contenitore $a, Contenitore $b) => ($a->data_fine?->toDateString() ?? '9999') <=> ($b->data_fine?->toDateString() ?? '9999'),
            ])
            ->values()
            ->map(function (Contenitore $c) use (&$cumulate): array {
                $residue = max($c->oreResidue() ?? 0.0, 0.0);
                $cumulate = round($cumulate + $residue, 2);
                $disponibili = self::oreDisponibili($c->data_fine);
                $aRischio = $disponibili !== null && $residue > 0 && $cumulate > $disponibili;

                return [
                    'contenitore' => $c,
                    'stato' => $c->statoProgetto($aRischio),
                    'oreCumulate' => $cumulate,
                    'oreDisponibili' => $disponibili,
                ];
            });
    }

    private function mensile(): bool
    {
        return $this->data_inizio !== null && $this->data_fine !== null
            && $this->data_inizio->diffInDays($this->data_fine, false) <= self::GIORNI_MENSILE;
    }

    /**
     * Avanzamento con la chiave usata dalla dashboard. «A rischio» prevale su «In scadenza», non su «Scaduto».
     *
     * @return array{etichetta: string, livello: string, giorni: int|null, chiave: string}
     */
    private function statoProgetto(bool $aRischio): array
    {
        $stato = $this->avanzamento();
        $giorni = $stato['giorni'];

        $chiave = match (true) {
            $giorni === null && $this->tipo === 'PKG' => match ($stato['etichetta']) {
                'Esaurito' => 'renew-x',
                'Da rinnovare' => 'renew',
                default => 'pkg',
            },
            $giorni === null => 'none',
            $giorni < 0 => 'late',
            $aRischio => 'risk',
            $giorni <= 7 => 'soon',
            default => 'ok',
        };

        if ($chiave === 'risk') {
            $stato = [...$stato, 'etichetta' => 'A rischio', 'livello' => 'urgente'];
        }

        return [...$stato, 'chiave' => $chiave];
    }

    /**
     * Ore di lavoro da oggi alla deadline compresa: ogni mattina da lunedì a venerdì,
     * più il pomeriggio di martedì e giovedì. 0 se è già scaduta, null se non c'è deadline.
     */
    public static function oreDisponibili(?Carbon $deadline): ?float
    {
        if ($deadline === null) {
            return null;
        }

        $ore = 0.0;

        for ($giorno = today(); $giorno->lte($deadline); $giorno = $giorno->copy()->addDay()) {
            if ($giorno->isWeekday()) {
                $ore += self::ORE_MATTINA;
            }
            if ($giorno->isTuesday() || $giorno->isThursday()) {
                $ore += self::ORE_POMERIGGIO;
            }
        }

        return $ore;
    }
}
