<?php

namespace Database\Factories;

use App\Models\Servizio;
use Illuminate\Database\Eloquent\Factories\Factory;

/** @extends Factory<Servizio> */
class ServizioFactory extends Factory
{
    protected $model = Servizio::class;

    public function definition(): array
    {
        return [
            'nome' => 'Hosting '.fake()->unique()->word(),
            'nome_cliente' => null,
            'tipo' => 'hosting',
            'fornitore' => fake()->company(),
            'costo' => 50,
            'prezzo' => 120,
            'costo_condiviso' => false,
            'costo_mensile' => false,
        ];
    }
}
