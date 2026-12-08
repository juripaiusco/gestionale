<?php

namespace Database\Seeders;

use App\Models\Cliente;
use App\Models\Contenitore;
use App\Models\Fattura;
use App\Models\Preventivo;
use App\Models\RegistrazioneOre;
use App\Models\Scadenza;
use App\Models\ScadenzaRiga;
use App\Models\Servizio;
use App\Models\Spesa;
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

        $hosting = Servizio::factory()->create(['nome' => 'Hosting condiviso', 'tipo' => 'hosting', 'costo' => 300, 'prezzo' => 150, 'costo_condiviso' => true]);
        $dominio = Servizio::factory()->create(['nome' => 'Dominio .it', 'tipo' => 'dominio', 'costo' => 8, 'prezzo' => 25]);

        Cliente::factory(3)->create()->each(function (Cliente $cliente) use ($hosting, $dominio) {
            Contenitore::factory(2)->create([
                'cliente_id' => $cliente->id,
            ])->each(fn (Contenitore $c) => RegistrazioneOre::factory(3)->create(['contenitore_id' => $c->id]));

            Preventivo::factory()->create(['cliente_id' => $cliente->id]);
            Fattura::factory(2)->create(['cliente_id' => $cliente->id]);
            $scadenza = Scadenza::factory()->create(['cliente_id' => $cliente->id]);
            ScadenzaRiga::factory()->create(['scadenza_id' => $scadenza->id, 'servizio_id' => $hosting->id, 'prezzo' => $hosting->prezzo]);
            ScadenzaRiga::factory()->create(['scadenza_id' => $scadenza->id, 'servizio_id' => $dominio->id, 'prezzo' => $dominio->prezzo]);
        });

        Spesa::factory(4)->create();
    }
}
