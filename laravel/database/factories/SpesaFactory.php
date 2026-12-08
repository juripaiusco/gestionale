<?php

namespace Database\Factories;

use App\Models\Spesa;
use Illuminate\Database\Eloquent\Factories\Factory;

/** @extends Factory<Spesa> */
class SpesaFactory extends Factory
{
    protected $model = Spesa::class;

    public function definition(): array
    {
        return [
            'fornitore' => fake()->company(),
            'descrizione' => fake()->sentence(3),
            'categoria' => 'fornitori',
            'importo' => fake()->randomFloat(2, 20, 2000),
            'scadenza' => now()->addDays(fake()->numberBetween(1, 60))->toDateString(),
            'pagata_il' => null,
        ];
    }
}
