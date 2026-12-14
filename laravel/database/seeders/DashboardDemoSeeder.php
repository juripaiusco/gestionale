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
use Illuminate\Database\Seeder;

class DashboardDemoSeeder extends Seeder
{
    /**
     * Popola il DB di sviluppo con dati realistici (solo nomi fittizi italiani)
     * per visualizzare tutti gli stati operativi della dashboard EVA:
     * preventivi da fare/confermare, progetti con deadline (scaduti, a rischio,
     * in scadenza, in linea, pacchetti a consumo), fatture da incassare,
     * scadenze, spese e ore distribuite sugli ultimi 14 giorni per la sparkline.
     */
    public function run(): void
    {
        $oggi = today();
        $anno = $oggi->year;

        $hosting = Servizio::factory()->create([
            'nome' => 'Hosting condiviso',
            'tipo' => 'hosting',
            'costo' => 300,
            'prezzo' => 150,
            'costo_condiviso' => true,
        ]);
        $dominio = Servizio::factory()->create([
            'nome' => 'Dominio .it',
            'tipo' => 'dominio',
            'costo' => 8,
            'prezzo' => 25,
        ]);

        $osteria = Cliente::factory()->create([
            'nome' => 'Osteria del Ponte',
            'codice' => 'OST',
            'email' => 'amministrazione@osteriadelponte.example',
        ]);
        $ferri = Cliente::factory()->create([
            'nome' => 'Studio Architettura Ferri',
            'codice' => 'FER',
            'email' => 'studio@architetturaferri.example',
        ]);
        $bottega = Cliente::factory()->create([
            'nome' => 'Bottega Ceramica',
            'codice' => 'BOT',
            'email' => 'info@bottegaceramica.example',
        ]);
        $officina = Cliente::factory()->create([
            'nome' => 'Officina Meccanica Nord',
            'codice' => 'OFF',
            'email' => 'ufficio@officinanord.example',
        ]);
        $libreria = Cliente::factory()->create([
            'nome' => 'Libreria Foglio',
            'codice' => 'LIB',
            'email' => 'ordini@libreriafoglio.example',
        ]);

        // --- Progetti e pacchetti (10 aperti + 1 chiuso) ---

        // 1. PRJ scaduto (-3 gg), P1, oltre soglia pareggio (34/40 h -> in perdita)
        $prjScaduto = Contenitore::factory()->create([
            'cliente_id' => $osteria->id,
            'codice' => "PRJ-{$anno}-OST-01",
            'tipo' => 'PRJ',
            'descrizione' => 'Restyling sito e prenotazioni tavoli',
            'stato' => 'aperto',
            'priorita' => 1,
            'ore_vendute' => 40,
            'importo' => 3200,
            'data_inizio' => $oggi->copy()->subDays(28)->toDateString(),
            'data_fine' => $oggi->copy()->subDays(3)->toDateString(),
        ]);

        // 2. PRJ a rischio (+9 gg), P1, 18/42 h -> 24 h residue, cumulate > ore disponibili
        $prjRischio = Contenitore::factory()->create([
            'cliente_id' => $officina->id,
            'codice' => "PRJ-{$anno}-OFF-01",
            'tipo' => 'PRJ',
            'descrizione' => 'Portale catalogo ricambi B2B',
            'stato' => 'aperto',
            'priorita' => 1,
            'ore_vendute' => 42,
            'importo' => 4800,
            'data_inizio' => $oggi->copy()->subDays(16)->toDateString(),
            'data_fine' => $oggi->copy()->addDays(9)->toDateString(),
        ]);

        // 3. PRJ in scadenza (+3 gg), P2, 19/30 h (63%)
        $prjScadenza1 = Contenitore::factory()->create([
            'cliente_id' => $ferri->id,
            'codice' => "PRJ-{$anno}-FER-01",
            'tipo' => 'PRJ',
            'descrizione' => 'Portfolio progetti residenziali',
            'stato' => 'aperto',
            'priorita' => 2,
            'ore_vendute' => 30,
            'importo' => 2400,
            'data_inizio' => $oggi->copy()->subDays(20)->toDateString(),
            'data_fine' => $oggi->copy()->addDays(3)->toDateString(),
        ]);

        // 4. PRJ in scadenza (+6 gg), P2, 16/24 h (67%)
        $prjScadenza2 = Contenitore::factory()->create([
            'cliente_id' => $bottega->id,
            'codice' => "PRJ-{$anno}-BOT-01",
            'tipo' => 'PRJ',
            'descrizione' => 'Landing collezione autunno e newsletter',
            'stato' => 'aperto',
            'priorita' => 2,
            'ore_vendute' => 24,
            'importo' => 1800,
            'data_inizio' => $oggi->copy()->subDays(14)->toDateString(),
            'data_fine' => $oggi->copy()->addDays(6)->toDateString(),
        ]);

        // 5. PRJ in linea (+28 gg), P3, 12/32 h (38%)
        $prjLinea1 = Contenitore::factory()->create([
            'cliente_id' => $libreria->id,
            'codice' => "PRJ-{$anno}-LIB-01",
            'tipo' => 'PRJ',
            'descrizione' => 'E-commerce libri indipendenti e ritiro in sede',
            'stato' => 'aperto',
            'priorita' => 3,
            'ore_vendute' => 32,
            'importo' => 3500,
            'data_inizio' => $oggi->copy()->subDays(10)->toDateString(),
            'data_fine' => $oggi->copy()->addDays(28)->toDateString(),
        ]);

        // 6. PRJ in linea (+40 gg), P3, 11/36 h (31%)
        $prjLinea2 = Contenitore::factory()->create([
            'cliente_id' => $ferri->id,
            'codice' => "PRJ-{$anno}-FER-02",
            'tipo' => 'PRJ',
            'descrizione' => 'Area riservata documenti cantiere',
            'stato' => 'aperto',
            'priorita' => 3,
            'ore_vendute' => 36,
            'importo' => 2900,
            'data_inizio' => $oggi->copy()->subDays(7)->toDateString(),
            'data_fine' => $oggi->copy()->addDays(40)->toDateString(),
        ]);

        // 7. PKG esaurito (10/10 h)
        $pkgEsaurito = Contenitore::factory()->create([
            'cliente_id' => $osteria->id,
            'codice' => "PKG-{$anno}-OST-01",
            'tipo' => 'PKG',
            'descrizione' => 'Pacchetto assistenza e aggiornamenti menu',
            'stato' => 'aperto',
            'priorita' => 2,
            'ore_vendute' => 10,
            'importo' => 750,
            'data_inizio' => $oggi->copy()->subDays(45)->toDateString(),
            'data_fine' => null,
        ]);

        // 8. PKG da rinnovare (16/20 h -> 80%)
        $pkgRinnovo = Contenitore::factory()->create([
            'cliente_id' => $officina->id,
            'codice' => "PKG-{$anno}-OFF-01",
            'tipo' => 'PKG',
            'descrizione' => 'Pacchetto manutenzione tecnica 20h',
            'stato' => 'aperto',
            'priorita' => 3,
            'ore_vendute' => 20,
            'importo' => 1400,
            'data_inizio' => $oggi->copy()->subDays(35)->toDateString(),
            'data_fine' => null,
        ]);

        // 9. PKG aperto (4/15 h)
        $pkgAperto = Contenitore::factory()->create([
            'cliente_id' => $bottega->id,
            'codice' => "PKG-{$anno}-BOT-01",
            'tipo' => 'PKG',
            'descrizione' => 'Pacchetto supporto shop online',
            'stato' => 'aperto',
            'priorita' => null,
            'ore_vendute' => 15,
            'importo' => 1050,
            'data_inizio' => $oggi->copy()->subDays(12)->toDateString(),
            'data_fine' => null,
        ]);

        // 10. PRJ aperto senza deadline
        $prjSenzaDeadline = Contenitore::factory()->create([
            'cliente_id' => $libreria->id,
            'codice' => "PRJ-{$anno}-LIB-02",
            'tipo' => 'PRJ',
            'descrizione' => 'Integrazione tessera fedeltà lettori',
            'stato' => 'aperto',
            'priorita' => null,
            'ore_vendute' => 16,
            'importo' => 1400,
            'data_inizio' => $oggi->copy()->subDays(5)->toDateString(),
            'data_fine' => null,
        ]);

        // 11. PRJ chiuso (non deve comparire tra i progetti aperti in dashboard)
        Contenitore::factory()->create([
            'cliente_id' => $bottega->id,
            'codice' => "PRJ-{$anno}-BOT-00",
            'tipo' => 'PRJ',
            'descrizione' => 'Migrazione server e certificato SSL',
            'stato' => 'chiuso',
            'priorita' => null,
            'ore_vendute' => 12,
            'importo' => 960,
            'data_inizio' => $oggi->copy()->subDays(60)->toDateString(),
            'data_fine' => $oggi->copy()->subDays(35)->toDateString(),
        ]);

        // --- Registrazioni ore (somma esatta sui contenitori + distribuzione 14gg per sparkline) ---
        $registrazioni = [
            // Storico > 14gg per arrivare ai totali realistici dei progetti
            [$prjScaduto, 20, 22.0, 'Impianto layout, menu stagionale e form prenotazioni'],
            [$prjRischio, 16, 10.0, 'Analisi tracciato listini e modello dati ricambi'],
            [$prjScadenza1, 18, 12.0, 'Griglia portfolio e schede intervento'],
            [$prjScadenza2, 15, 10.0, 'Template email e struttura landing'],
            [$pkgEsaurito, 25, 8.0, 'Aggiornamento menu estivo e schede vini'],
            [$pkgRinnovo, 22, 12.0, 'Aggiornamenti sicurezza e ottimizzazione query'],

            // Ultimi 14 giorni (profilo dinamico per la sparkline in topbar)
            [$prjScaduto, 13, 3.5, 'Revisione mobile prenotazioni'],
            [$prjScadenza1, 12, 4.0, 'Galleria fotografica HD'],
            [$prjLinea1, 11, 5.0, 'Catalogo libri e filtri per editore'],
            [$pkgRinnovo, 10, 4.0, 'Fix importazione ordini CSV'],
            [$prjLinea2, 9, 4.5, 'Permessi accesso clienti cantiere'],
            [$prjScaduto, 8, 4.5, 'Integrazione conferme email automatiche'],
            [$prjScadenza2, 7, 3.0, 'Ottimizzazione immagini e form iscrizione'],
            [$prjLinea1, 6, 4.0, 'Carrello e ritiro in libreria'],
            [$prjRischio, 5, 5.0, 'Ricerca full-text codici ricambio'],
            [$prjLinea2, 4, 3.5, 'Upload elaborati PDF e notifiche'],
            [$prjScadenza1, 3, 3.0, 'Rifinitura tipografia e performance'],
            [$prjScaduto, 2, 4.0, 'Correzioni finali pre-pubblicazione'],
            [$pkgEsaurito, 2, 2.0, 'Aggiornamento orari festività'],
            [$prjScadenza2, 1, 3.0, 'Test invio newsletter e tracking'],
            [$prjRischio, 1, 3.0, 'Scheda dettaglio compatibilità'],
            [$prjLinea1, 0, 3.0, 'Checkout e riepilogo ordine'],
            [$prjLinea2, 0, 3.0, 'Test permessi area riservata'],
            [$pkgAperto, 0, 4.0, 'Aggiornamento plugin spedizioni'],
            [$prjSenzaDeadline, 0, 2.0, 'Analisi preliminare tessera lettori'],
        ];

        foreach ($registrazioni as [$contenitore, $giorniFa, $ore, $descrizione]) {
            RegistrazioneOre::factory()->create([
                'contenitore_id' => $contenitore->id,
                'data' => $oggi->copy()->subDays($giorniFa)->toDateString(),
                'ore' => $ore,
                'descrizione' => $descrizione,
            ]);
        }

        // --- Preventivi (2 da fare/bozza, 3 da confermare/inviati, 1 accettato) ---
        Preventivo::factory()->create([
            'cliente_id' => $osteria->id,
            'numero' => "P-{$anno}-014",
            'data' => $oggi->copy()->subDays(4)->toDateString(),
            'oggetto' => 'Campagna fotografica e menu degustazione autunno',
            'importo' => 1450,
            'stato' => 'bozza',
        ]);
        Preventivo::factory()->create([
            'cliente_id' => $officina->id,
            'numero' => "P-{$anno}-015",
            'data' => $oggi->copy()->subDay()->toDateString(),
            'oggetto' => 'Modulo gestione garanzie e resi B2B',
            'importo' => 2800,
            'stato' => 'bozza',
        ]);

        Preventivo::factory()->create([
            'cliente_id' => $ferri->id,
            'numero' => "P-{$anno}-011",
            'data' => $oggi->copy()->subDays(16)->toDateString(),
            'oggetto' => 'Rinnovo identità visiva e brochure cartacea',
            'importo' => 3100,
            'stato' => 'inviato',
        ]);
        Preventivo::factory()->create([
            'cliente_id' => $bottega->id,
            'numero' => "P-{$anno}-012",
            'data' => $oggi->copy()->subDays(5)->toDateString(),
            'oggetto' => 'Configuratore bomboniere personalizzate',
            'importo' => 2200,
            'stato' => 'inviato',
        ]);
        Preventivo::factory()->create([
            'cliente_id' => $libreria->id,
            'numero' => "P-{$anno}-013",
            'data' => $oggi->copy()->subDays(2)->toDateString(),
            'oggetto' => 'Pacchetto manutenzione annuale 15h',
            'importo' => 1100,
            'stato' => 'inviato',
        ]);

        Preventivo::factory()->create([
            'cliente_id' => $libreria->id,
            'contenitore_id' => $prjLinea1->id,
            'numero' => "P-{$anno}-009",
            'data' => $oggi->copy()->subDays(25)->toDateString(),
            'oggetto' => 'E-commerce libri indipendenti',
            'importo' => 3500,
            'stato' => 'accettato',
        ]);

        // --- Fatture (2 scadute, 2 in scadenza, 1 bozza, 2 pagate) ---
        Fattura::factory()->create([
            'cliente_id' => $osteria->id,
            'contenitore_id' => $prjScaduto->id,
            'numero' => "F-{$anno}-021",
            'data' => $oggi->copy()->subDays(48)->toDateString(),
            'scadenza' => $oggi->copy()->subDays(18)->toDateString(),
            'importo' => 1600,
            'aliquota_iva' => 22,
            'bozza' => false,
            'pagata_il' => null,
        ]);
        Fattura::factory()->create([
            'cliente_id' => $officina->id,
            'contenitore_id' => $prjRischio->id,
            'numero' => "F-{$anno}-024",
            'data' => $oggi->copy()->subDays(35)->toDateString(),
            'scadenza' => $oggi->copy()->subDays(5)->toDateString(),
            'importo' => 2400,
            'aliquota_iva' => 22,
            'bozza' => false,
            'pagata_il' => null,
        ]);
        Fattura::factory()->create([
            'cliente_id' => $ferri->id,
            'contenitore_id' => $prjScadenza1->id,
            'numero' => "F-{$anno}-027",
            'data' => $oggi->copy()->subDays(22)->toDateString(),
            'scadenza' => $oggi->copy()->addDays(8)->toDateString(),
            'importo' => 1200,
            'aliquota_iva' => 22,
            'bozza' => false,
            'pagata_il' => null,
        ]);
        Fattura::factory()->create([
            'cliente_id' => $bottega->id,
            'contenitore_id' => $prjScadenza2->id,
            'numero' => "F-{$anno}-028",
            'data' => $oggi->copy()->subDays(8)->toDateString(),
            'scadenza' => $oggi->copy()->addDays(22)->toDateString(),
            'importo' => 900,
            'aliquota_iva' => 22,
            'bozza' => false,
            'pagata_il' => null,
        ]);
        Fattura::factory()->create([
            'cliente_id' => $libreria->id,
            'numero' => "AR-{$anno}-001",
            'data' => $oggi->toDateString(),
            'scadenza' => $oggi->copy()->addDays(5)->toDateString(),
            'importo' => 175,
            'aliquota_iva' => 22,
            'bozza' => true,
            'pagata_il' => null,
        ]);
        Fattura::factory()->pagata()->create([
            'cliente_id' => $bottega->id,
            'numero' => "F-{$anno}-018",
            'data' => $oggi->copy()->subDays(55)->toDateString(),
            'scadenza' => $oggi->copy()->subDays(25)->toDateString(),
            'importo' => 960,
            'aliquota_iva' => 22,
        ]);
        Fattura::factory()->pagata()->create([
            'cliente_id' => $libreria->id,
            'numero' => "F-{$anno}-019",
            'data' => $oggi->copy()->subDays(40)->toDateString(),
            'scadenza' => $oggi->copy()->subDays(10)->toDateString(),
            'importo' => 1750,
            'aliquota_iva' => 22,
        ]);

        // --- Scadenze (3 entro 30gg + 1 lontana) ---
        $scadenze = [
            [$osteria, 'osteriadelponte.it', $oggi->copy()->subDays(3)],
            [$ferri, 'architetturaferri.it', $oggi->copy()->addDays(5)],
            [$bottega, 'bottegaceramica.it', $oggi->copy()->addDays(19)],
            [$officina, 'officinanord.it', $oggi->copy()->addDays(120)],
        ];

        foreach ($scadenze as [$cliente, $nome, $data]) {
            $scadenza = Scadenza::factory()->create([
                'cliente_id' => $cliente->id,
                'nome' => $nome,
                'scadenza' => $data->toDateString(),
                'attivo' => true,
            ]);
            ScadenzaRiga::factory()->create([
                'scadenza_id' => $scadenza->id,
                'servizio_id' => $hosting->id,
                'prezzo' => $hosting->prezzo,
            ]);
            ScadenzaRiga::factory()->create([
                'scadenza_id' => $scadenza->id,
                'servizio_id' => $dominio->id,
                'prezzo' => $dominio->prezzo,
            ]);
        }

        // --- Spese (3 entro 30gg + 1 pagata + 1 lontana) ---
        Spesa::factory()->create([
            'fornitore' => 'Cloud Server EU',
            'descrizione' => 'Rinnovo nodo produzione',
            'categoria' => 'servizi',
            'importo' => 148,
            'scadenza' => $oggi->copy()->subDays(2)->toDateString(),
            'pagata_il' => null,
        ]);
        Spesa::factory()->create([
            'fornitore' => 'Erario',
            'descrizione' => 'F24 contributi trimestrali',
            'categoria' => 'tasse',
            'importo' => 890,
            'scadenza' => $oggi->copy()->addDays(4)->toDateString(),
            'pagata_il' => null,
        ]);
        Spesa::factory()->create([
            'fornitore' => 'Registro Dominii',
            'descrizione' => 'Ricarica credito rinnovi domini',
            'categoria' => 'fornitori',
            'importo' => 240,
            'scadenza' => $oggi->copy()->addDays(18)->toDateString(),
            'pagata_il' => null,
        ]);
        Spesa::factory()->create([
            'fornitore' => 'Energia Studio',
            'descrizione' => 'Bolletta bimestrale',
            'categoria' => 'altro',
            'importo' => 165,
            'scadenza' => $oggi->copy()->subDays(10)->toDateString(),
            'pagata_il' => $oggi->copy()->subDays(9)->toDateString(),
        ]);
        Spesa::factory()->create([
            'fornitore' => 'Licenza Software',
            'descrizione' => 'Abbonamento annuale',
            'categoria' => 'servizi',
            'importo' => 320,
            'scadenza' => $oggi->copy()->addDays(60)->toDateString(),
            'pagata_il' => null,
        ]);
    }
}
