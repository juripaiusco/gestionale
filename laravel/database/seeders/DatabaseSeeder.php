<?php

namespace Database\Seeders;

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

        $this->call(DashboardDemoSeeder::class);
    }
}
