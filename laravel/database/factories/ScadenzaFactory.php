<?php

namespace Database\Factories;

use App\Models\Cliente;
use App\Models\Scadenza;
use Illuminate\Database\Eloquent\Factories\Factory;

/** @extends Factory<Scadenza> */
class ScadenzaFactory extends Factory
{
    protected $model = Scadenza::class;

    public function definition(): array
    {
        return [
            'cliente_id' => Cliente::factory(),
            'contenitore_id' => null,
            'nome' => 'Sito '.fake()->domainName(),
            'scadenza' => now()->addDays(fake()->numberBetween(1, 365))->toDateString(),
            'rinnovo' => 'annuale',
            'autorinnovo' => false,
            'avvisi_email' => true,
            'attivo' => true,
            'note' => null,
        ];
    }
}
