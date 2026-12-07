<?php

namespace Database\Factories;

use App\Models\Contenitore;
use App\Models\RegistrazioneOre;
use Illuminate\Database\Eloquent\Factories\Factory;

/** @extends Factory<RegistrazioneOre> */
class RegistrazioneOreFactory extends Factory
{
    protected $model = RegistrazioneOre::class;

    public function definition(): array
    {
        return [
            'contenitore_id' => Contenitore::factory(),
            'data' => now()->toDateString(),
            'ore' => 1.5,
            'descrizione' => fake()->sentence(4),
        ];
    }
}
