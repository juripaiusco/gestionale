<?php

namespace Database\Factories;

use App\Models\Cliente;
use App\Models\Contenitore;
use Illuminate\Database\Eloquent\Factories\Factory;

/** @extends Factory<Contenitore> */
class ContenitoreFactory extends Factory
{
    protected $model = Contenitore::class;

    public function definition(): array
    {
        return [
            'cliente_id' => Cliente::factory(),
            'codice' => 'PKG-2026-TEST-'.fake()->unique()->numberBetween(1, 99999),
            'tipo' => 'PKG',
            'descrizione' => fake()->sentence(3),
            'stato' => 'aperto',
            'ore_vendute' => 10,
            'data_inizio' => now()->toDateString(),
            'data_fine' => null,
        ];
    }
}
