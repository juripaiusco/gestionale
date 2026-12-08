<?php

namespace Database\Factories;

use App\Models\Scadenza;
use App\Models\ScadenzaRiga;
use App\Models\Servizio;
use Illuminate\Database\Eloquent\Factories\Factory;

/** @extends Factory<ScadenzaRiga> */
class ScadenzaRigaFactory extends Factory
{
    protected $model = ScadenzaRiga::class;

    public function definition(): array
    {
        return [
            'scadenza_id' => Scadenza::factory(),
            'servizio_id' => Servizio::factory(),
            'riferimento' => fake()->domainName(),
            'prezzo' => 120,
        ];
    }
}
