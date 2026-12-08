<?php

namespace Database\Factories;

use App\Models\Cliente;
use App\Models\Preventivo;
use Illuminate\Database\Eloquent\Factories\Factory;

/** @extends Factory<Preventivo> */
class PreventivoFactory extends Factory
{
    protected $model = Preventivo::class;

    public function definition(): array
    {
        return [
            'cliente_id' => Cliente::factory(),
            'contenitore_id' => null,
            'numero' => 'P-2026-'.fake()->unique()->numberBetween(1, 99999),
            'data' => now()->subDays(fake()->numberBetween(0, 60))->toDateString(),
            'oggetto' => fake()->sentence(4),
            'importo' => fake()->randomFloat(2, 200, 5000),
            'stato' => 'inviato',
        ];
    }
}
