<?php

namespace Database\Factories;

use App\Models\Pagamento;
use App\Models\Scadenza;
use Illuminate\Database\Eloquent\Factories\Factory;
use Illuminate\Support\Str;

/** @extends Factory<Pagamento> */
class PagamentoFactory extends Factory
{
    protected $model = Pagamento::class;

    public function definition(): array
    {
        $token = Str::random(40);

        return [
            'scadenza_id' => Scadenza::factory(),
            'scadenza_al' => now()->addDays(10)->toDateString(),
            'token' => $token,
            'token_hash' => Pagamento::hashToken($token),
            'righe' => [['servizio' => 'Hosting', 'riferimento' => 'esempio.it', 'prezzo' => 100]],
            'importo' => 100,
            'aliquota_iva' => 22,
            'metodo' => null,
            'scelto_il' => null,
            'scade_il' => now()->addDays(40)->toDateString(),
        ];
    }
}
