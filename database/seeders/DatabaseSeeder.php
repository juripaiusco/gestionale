<?php

namespace Database\Seeders;

use App\Models\Cliente;
use App\Models\Contenitore;
use App\Models\RegistrazioneOre;
use App\Models\User;
use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    /**
     * Dati di prova per lo sviluppo locale (nessun dato reale di clienti).
     */
    public function run(): void
    {
        User::factory()->create([
            'name' => 'Juri',
            'email' => 'admin@example.com',
        ]);

        Cliente::factory(3)->create()->each(function (Cliente $cliente) {
            Contenitore::factory(2)->create([
                'cliente_id' => $cliente->id,
            ])->each(fn (Contenitore $c) => RegistrazioneOre::factory(3)->create(['contenitore_id' => $c->id]));
        });
    }
}
