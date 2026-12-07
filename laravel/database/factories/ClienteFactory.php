<?php

namespace Database\Factories;

use App\Models\Cliente;
use Illuminate\Database\Eloquent\Factories\Factory;
use Illuminate\Support\Str;

/** @extends Factory<Cliente> */
class ClienteFactory extends Factory
{
    protected $model = Cliente::class;

    public function definition(): array
    {
        $nome = fake()->unique()->company();

        return [
            'nome' => $nome,
            'codice' => Str::upper(Str::limit(Str::slug($nome, ''), 12, '')).fake()->unique()->numberBetween(1, 9999),
            'email' => fake()->companyEmail(),
            'telefono' => null,
            'partita_iva' => null,
            'note' => null,
        ];
    }
}
