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
     * In produzione non fa nulla: l'utente di prova ha una password nota.
     */
    public function run(): void
    {
        if (app()->isProduction()) {
            $this->command?->warn('DatabaseSeeder: dati di prova non caricati in produzione.');

            return;
        }

        User::factory()->create([
            'name' => 'Juri',
            'email' => 'admin@example.com',
            'password' => '12345',
        ]);

        Cliente::factory(3)->create()->each(function (Cliente $cliente) {
            Contenitore::factory(2)->create([
                'cliente_id' => $cliente->id,
            ])->each(fn (Contenitore $c) => RegistrazioneOre::factory(3)->create(['contenitore_id' => $c->id]));
        });
    }
}
