<?php

namespace Database\Factories;

use App\Models\Cliente;
use App\Models\Servizio;
use Illuminate\Database\Eloquent\Factories\Factory;

/** @extends Factory<Servizio> */
class ServizioFactory extends Factory
{
    protected $model = Servizio::class;

    public function definition(): array
    {
        return [
            'cliente_id' => Cliente::factory(),
            'contenitore_id' => null,
            'nome' => fake()->domainName(),
            'tipo' => 'hosting',
            'fornitore' => fake()->company(),
            'rinnovo' => 'annuale',
            'scadenza' => now()->addDays(fake()->numberBetween(1, 365))->toDateString(),
            'costo' => 50,
            'prezzo' => 120,
            'attivo' => true,
        ];
    }
}
