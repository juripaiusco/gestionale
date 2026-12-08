<?php

namespace App\Models;

use Database\Factories\PagamentoFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Attributes\Hidden;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Support\Str;

/**
 * Link di pagamento del rinnovo di una scadenza per un periodo (`scadenza_al`).
 * Il cliente lo apre senza login e sceglie come pagare; righe e importo sono
 * fotografati finché non sceglie. Il token si cerca per hash e resta cifrato.
 */
#[Fillable(['scadenza_al', 'token_hash', 'token', 'righe', 'importo', 'aliquota_iva', 'metodo', 'scelto_il', 'scade_il'])]
#[Hidden(['token', 'token_hash'])]
class Pagamento extends Model
{
    /** @use HasFactory<PagamentoFactory> */
    use HasFactory;

    protected $table = 'pagamenti';

    protected function casts(): array
    {
        return [
            'scadenza_al' => 'date',
            'token' => 'encrypted',
            'righe' => 'array',
            'importo' => 'decimal:2',
            'aliquota_iva' => 'decimal:2',
            'scelto_il' => 'datetime',
            'scade_il' => 'date',
        ];
    }

    public function scadenza(): BelongsTo
    {
        return $this->belongsTo(Scadenza::class);
    }

    /**
     * Link del periodo corrente della scadenza: lo crea se manca (o se è scaduto), aggiorna
     * righe e importo finché il cliente non ha scelto come pagare.
     */
    public static function perPeriodoCorrente(Scadenza $scadenza): self
    {
        $pagamento = $scadenza->pagamenti()->whereDate('scadenza_al', $scadenza->scadenza)->first()
            ?? $scadenza->pagamenti()->make(['scadenza_al' => $scadenza->scadenza]);

        // Token nuovo alla creazione, o se il link è scaduto prima che il cliente scegliesse.
        if (! $pagamento->exists || ($pagamento->metodo === null && $pagamento->scade_il->lt(today()))) {
            $token = Str::random(40);
            $pagamento->fill([
                'token' => $token,
                'token_hash' => self::hashToken($token),
                'scade_il' => $scadenza->scadenza->max(today())->addDays((int) config('gestionale.pagamento.validita_giorni')),
            ]);
        }

        if ($pagamento->metodo === null) {
            $righe = $scadenza->righe()->with('servizio')->orderBy('id')->get();
            $pagamento->fill([
                'righe' => $righe->map(fn (ScadenzaRiga $r) => [
                    'servizio' => $r->servizio->nome_cliente ?: $r->servizio->nome,
                    'riferimento' => $r->riferimento,
                    'prezzo' => (float) $r->prezzo,
                ])->all(),
                'importo' => $righe->sum(fn (ScadenzaRiga $r) => (int) round((float) $r->prezzo * 100)) / 100,
                'aliquota_iva' => config('gestionale.iva'),
            ]);
        }

        $pagamento->save();

        return $pagamento;
    }

    /** Pagamento ancora apribile dal cliente con questo token, se esiste. */
    public static function daToken(string $token): ?self
    {
        return self::query()
            ->where('token_hash', self::hashToken($token))
            ->whereDate('scade_il', '>=', today())
            ->first();
    }

    public static function hashToken(string $token): string
    {
        return hash('sha256', $token);
    }

    public function link(): string
    {
        return route('pagamento.show', $this->token);
    }

    /** Totale IVA inclusa, calcolato in centesimi. */
    public function totale(): float
    {
        $centesimi = (int) round((float) $this->importo * 100);

        return round($centesimi * (100 + (float) $this->aliquota_iva) / 100) / 100;
    }
}
