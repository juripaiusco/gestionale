<?php

namespace Tests\Feature;

use App\Models\Cliente;
use App\Models\Contenitore;
use App\Models\RegistrazioneOre;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\File;
use Tests\TestCase;

class ImportaRegistroTest extends TestCase
{
    use RefreshDatabase;

    private const CLIENTI = ['Cliente (nome breve)', 'Ragione sociale', 'Referente', 'Email', 'Telefono', 'Note'];

    private const CONTENITORI = ['Codice', 'Cliente', 'Tipo', 'Descrizione', 'Ore vendute o previste', 'Importo (€)', 'Stato', 'Data inizio', 'Deadline',
        'N. preventivo', 'N. fattura', 'Note', 'Tariffa oraria (€)', 'Ore usate', 'Ore residue', '% ore usate', 'Priorità', 'Contenitore padre'];

    private const ORE = ['Data', 'Inizio', 'Fine', 'Ore', 'Cliente', 'Codice contenitore', 'Attività', 'ID evento calendario', 'Contenitore padre'];

    private string $cartella;

    protected function setUp(): void
    {
        parent::setUp();

        $this->cartella = sys_get_temp_dir().'/registro-'.uniqid();
        File::makeDirectory($this->cartella);
        $this->scrivi('Clienti', self::CLIENTI, [
            ['Emporio Blu', 'Emporio Blu srl', 'Anna', 'anna@example.com', '', "Prima riga\nseconda riga"],
            ['Interno', '', '', '', '', ''],
        ]);
        $this->scrivi('Contenitori', self::CONTENITORI, [
            ['INV-2026-EMPORIOBLU-01', 'Emporio Blu', 'Intervento', 'Modifiche', '1,0', '€ 0,00', 'Concluso', '', '', '', '', '', '', '1,00', '0,00', '', '', 'PKG-2026-EMPORIOBLU-01'],
            ['PKG-2026-EMPORIOBLU-01', 'Emporio Blu', 'Pacchetto ore', 'Pacchetto', '8,3', '€ 1.500,00', 'Attivo', '06/08/2026', '31/01/2027', '20260801', '12/2026', 'Nota', '#REF!', '3,00', '5,33', '', '2', ''],
            ['INT-2026-INTERNO-01', 'Interno', 'Interno', 'Offerte', '', '', 'Attivo', '', '', '', '', '', '', '', '', '', '', ''],
        ]);
        $this->scriviOre();
    }

    protected function tearDown(): void
    {
        File::deleteDirectory($this->cartella);

        parent::tearDown();
    }

    public function test_it_imports_clients_containers_and_hours(): void
    {
        $this->artisan('registro:importa', ['cartella' => $this->cartella])->assertSuccessful();

        $cliente = Cliente::firstWhere('codice', 'EMPORIOBLU');
        $this->assertSame(['Emporio Blu', 'Emporio Blu srl', 'Anna'], [$cliente->nome, $cliente->ragione_sociale, $cliente->referente]);

        $pacchetto = Contenitore::firstWhere('codice', 'PKG-2026-EMPORIOBLU-01');
        $this->assertSame('PKG', $pacchetto->tipo);
        $this->assertSame('aperto', $pacchetto->stato);
        $this->assertSame('8.33', $pacchetto->ore_vendute);
        $this->assertSame('1500.00', $pacchetto->importo);
        $this->assertSame('2027-01-31', $pacchetto->data_fine->toDateString());
        $this->assertSame(2, $pacchetto->priorita);
        $this->assertSame("Nota\nN. preventivo: 20260801\nN. fattura: 12/2026", $pacchetto->note);
        $this->assertSame(3.0, $pacchetto->oreUsate());

        $intervento = Contenitore::firstWhere('codice', 'INV-2026-EMPORIOBLU-01');
        $this->assertSame('chiuso', $intervento->stato);
        $this->assertSame($pacchetto->id, $intervento->parent_id);
        $this->assertNull(Contenitore::firstWhere('codice', 'INT-2026-INTERNO-01')->ore_vendute);

        $this->assertSame($cliente->id, RegistrazioneOre::firstWhere('evento_id', 'evento-interno')->cliente_id);
        $this->assertNull(RegistrazioneOre::firstWhere('evento_id', 'evento-1')->cliente_id);
    }

    public function test_running_it_again_updates_without_duplicates_or_data_loss(): void
    {
        $this->artisan('registro:importa', ['cartella' => $this->cartella])->assertSuccessful();
        Cliente::firstWhere('codice', 'INTERNO')->update(['email' => 'aggiunta@example.com']);
        $manuale = RegistrazioneOre::factory()->create();
        $prima = [Cliente::count(), Contenitore::count(), RegistrazioneOre::count()];

        // L'evento 1 cambia durata, il riporto senza ID ora ha un ID.
        $this->scriviOre(oreEvento: '2,50', idRiporto: 'evento-riporto');
        $this->artisan('registro:importa', ['cartella' => $this->cartella])->assertSuccessful();

        $this->assertSame($prima, [Cliente::count(), Contenitore::count(), RegistrazioneOre::count()]);
        $this->assertSame('2.50', RegistrazioneOre::firstWhere('evento_id', 'evento-1')->ore);
        $this->assertSame('aggiunta@example.com', Cliente::firstWhere('codice', 'INTERNO')->email);
        $this->assertModelExists($manuale);
    }

    public function test_simulation_saves_nothing(): void
    {
        $this->artisan('registro:importa', ['cartella' => $this->cartella, '--simula' => true])
            ->expectsOutputToContain('nessun dato salvato')
            ->assertSuccessful();

        $this->assertSame(0, Cliente::count() + Contenitore::count() + RegistrazioneOre::count());
    }

    public function test_invalid_rows_are_reported_and_the_others_imported(): void
    {
        $this->scrivi('Ore', self::ORE, [
            ['10/12/2026', '', '', '0,50', 'Emporio Blu', '', 'Senza codice', 'a', ''],
            ['10/12/2026', '', '', '0,50', 'Emporio Blu', 'PKG-INESISTENTE', 'Codice errato', 'b', ''],
            ['32/12/2026', '', '', '0,50', 'Emporio Blu', 'PKG-2026-EMPORIOBLU-01', 'Data errata', 'c', ''],
            ['10/12/2026', '', '', '#REF!', 'Emporio Blu', 'PKG-2026-EMPORIOBLU-01', 'Ore errate', 'd', ''],
            ['10/12/2026', '', '', '1,00', 'Emporio Blu', 'PKG-2026-EMPORIOBLU-01', 'Valida', 'e', ''],
            ['11/12/2026', '', '', '2,00', 'Emporio Blu', 'PKG-2026-EMPORIOBLU-01', 'Evento ripetuto', 'e', ''],
        ]);

        $this->artisan('registro:importa', ['cartella' => $this->cartella])
            ->expectsOutputToContain('5 righe con problemi')
            ->expectsOutputToContain('Codice contenitore mancante (Emporio Blu, 10/12/2026)')
            ->expectsOutputToContain('Registrazione uguale alla riga 6')
            ->assertSuccessful();

        $this->assertSame(['Valida'], RegistrazioneOre::pluck('descrizione')->all());
    }

    public function test_missing_file_or_column_stops_the_import(): void
    {
        $this->scrivi('Ore', ['Data', 'Ore'], []);
        $this->artisan('registro:importa', ['cartella' => $this->cartella])->assertFailed();

        File::delete("{$this->cartella}/Ore.csv");
        $this->artisan('registro:importa', ['cartella' => $this->cartella])->assertFailed();

        $this->assertSame(0, Cliente::count());
    }

    private function scriviOre(string $oreEvento = '1,00', string $idRiporto = ''): void
    {
        $this->scrivi('Ore', self::ORE, [
            ['10/12/2026', '09:00', '10:00', $oreEvento, 'Emporio Blu', 'INV-2026-EMPORIOBLU-01', 'Modifiche', 'evento-1', 'PKG-2026-EMPORIOBLU-01'],
            ['11/12/2026', '', '', '2,00', 'Emporio Blu', 'PKG-2026-EMPORIOBLU-01', 'Riporto', $idRiporto, ''],
            ['12/12/2026', '', '', '0,50', 'Emporio Blu', 'INT-2026-INTERNO-01', 'Offerta', 'evento-interno', ''],
        ]);
    }

    /**
     * @param  list<string>  $intestazione
     * @param  list<list<string>>  $righe
     */
    private function scrivi(string $scheda, array $intestazione, array $righe): void
    {
        $handle = fopen("{$this->cartella}/{$scheda}.csv", 'w');
        foreach ([$intestazione, ...$righe] as $riga) {
            fputcsv($handle, $riga, escape: '');
        }
        fclose($handle);
    }
}
