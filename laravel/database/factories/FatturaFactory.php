<?php

namespace Database\Factories;

use App\Models\Cliente;
use App\Models\Fattura;
use Illuminate\Database\Eloquent\Factories\Factory;

/** @extends Factory<Fattura> */
class FatturaFactory extends Factory
{
    protected $model = Fattura::class;

    public function definition(): array
    {
        $data = now()->subDays(fake()->numberBetween(0, 90));

        return [
            'cliente_id' => Cliente::factory(),
            'contenitore_id' => null,
            'numero' => 'F-2026-'.fake()->unique()->numberBetween(1, 99999),
            'data' => $data->toDateString(),
            'scadenza' => $data->copy()->addDays(30)->toDateString(),
            'importo' => fake()->randomFloat(2, 100, 5000),
            'aliquota_iva' => 22,
            'pagata_il' => null,
        ];
    }

    public function pagata(): static
    {
        return $this->state(fn (array $attributes) => ['pagata_il' => now()->toDateString()]);
    }
}
