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
     * Popola il DB di sviluppo con i 10 progetti/contenitori di `7_progetti_aperti.html`
     * (solo nomi fittizi italiani) integrati con preventivi, fatture, scadenze, spese
     * e registrazioni ore per visualizzare tutti gli stati operativi della dashboard.
     */
    public function run(): void
    {
        $oggi = today();
        $anno = $oggi->year;

        // --- Catalogo servizi ---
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

        // --- Clienti (9 clienti fittizi da 7_progetti_aperti.html) ---
        $osteria = Cliente::factory()->create([
            'nome' => 'Osteria del Ponte',
            'codice' => 'OSTERIA',
            'email' => 'amministrazione@osteriadelponte.example',
        ]);
        $farmacia = Cliente::factory()->create([
            'nome' => 'Farmacia Centrale',
            'codice' => 'FARMACIA',
            'email' => 'info@farmaciacentrale.example',
        ]);
        $cantina = Cliente::factory()->create([
            'nome' => 'Cantina Valbruna',
            'codice' => 'CANTINA',
            'email' => 'cantina@valbruna.example',
        ]);
        $studiolex = Cliente::factory()->create([
            'nome' => 'Studio Legale Ferri',
            'codice' => 'STUDIOLEX',
            'email' => 'segreteria@studiolegaleferri.example',
        ]);
        $palestra = Cliente::factory()->create([
            'nome' => 'Palestra Kinetic',
            'codice' => 'PALESTRA',
            'email' => 'direzione@palestrakinetic.example',
        ]);
        $agri = Cliente::factory()->create([
            'nome' => 'Agriturismo Le Querce',
            'codice' => 'AGRI',
            'email' => 'booking@agriturismolequerce.example',
        ]);
        $ferramenta = Cliente::factory()->create([
            'nome' => 'Ferramenta Bassi',
            'codice' => 'FERRAMENTA',
            'email' => 'ordini@ferramentabassi.example',
        ]);
        $coop = Cliente::factory()->create([
            'nome' => 'Cooperativa Il Faro',
            'codice' => 'COOP',
            'email' => 'amministrazione@cooperativailfaro.example',
        ]);
        $emporio = Cliente::factory()->create([
            'nome' => 'Emporio Sette',
            'codice' => 'EMPORIO',
            'email' => 'ufficio@emporiosette.example',
        ]);

        // --- Contenitori aperti (10 da 7_progetti_aperti.html + 2 PKG padre/rinnovo + 1 PRJ chiuso) ---

        // Pacchetto padre di INT-*-AGRI-03: non compare in dashboard finché il figlio è aperto
        $pkgAgriPadre = Contenitore::factory()->create([
            'cliente_id' => $agri->id,
            'codice' => "PKG-{$anno}-AGRI-01",
            'tipo' => 'PKG',
            'descrizione' => 'Pacchetto 20 ore sviluppo e manutenzione sito',
            'stato' => 'aperto',
            'priorita' => 2,
            'ore_vendute' => 20,
            'importo' => 1200,
            'data_inizio' => $oggi->copy()->subDays(50)->toDateString(),
            'data_fine' => null,
        ]);

        // 1. PRJ scaduto (-3 gg), P1, 21.5/24 h -> late
        $prjOsteria = Contenitore::factory()->create([
            'cliente_id' => $osteria->id,
            'codice' => "PRJ-{$anno}-OSTERIA-01",
            'tipo' => 'PRJ',
            'descrizione' => 'Nuovo sito con prenotazioni tavoli',
            'stato' => 'aperto',
            'priorita' => 1,
            'ore_vendute' => 24,
            'importo' => 3200,
            'data_inizio' => $oggi->copy()->subDays(42)->toDateString(),
            'data_fine' => $oggi->copy()->subDays(3)->toDateString(),
        ]);

        // 2. INT in scadenza (+1 g), P1, 1/4 h -> soon
        $intFarmacia = Contenitore::factory()->create([
            'cliente_id' => $farmacia->id,
            'codice' => "INT-{$anno}-FARMACIA-02",
            'tipo' => 'INV',
            'descrizione' => 'Correzione modulo contatti e cookie banner',
            'stato' => 'aperto',
            'priorita' => 1,
            'ore_vendute' => 4,
            'importo' => 280,
            'data_inizio' => $oggi->copy()->subDays(4)->toDateString(),
            'data_fine' => $oggi->copy()->addDay()->toDateString(),
        ]);

        // 3. PKG in scadenza (+4 gg), P2, 14.5/20 h -> soon
        $pkgCantina = Contenitore::factory()->create([
            'cliente_id' => $cantina->id,
            'codice' => "PKG-{$anno}-CANTINA-01",
            'tipo' => 'PKG',
            'descrizione' => 'Pacchetto 20 ore: shop, schede vini, newsletter',
            'stato' => 'aperto',
            'priorita' => 2,
            'ore_vendute' => 20,
            'importo' => 1000,
            'data_inizio' => $oggi->copy()->subDays(60)->toDateString(),
            'data_fine' => $oggi->copy()->addDays(4)->toDateString(),
        ]);

        // 4. PRJ in linea (+18 gg), P2, 9/32 h -> ok
        $prjStudiolex = Contenitore::factory()->create([
            'cliente_id' => $studiolex->id,
            'codice' => "PRJ-{$anno}-STUDIOLEX-01",
            'tipo' => 'PRJ',
            'descrizione' => 'Restyling sito e area documenti riservata',
            'stato' => 'aperto',
            'priorita' => 2,
            'ore_vendute' => 32,
            'importo' => 4800,
            'data_inizio' => $oggi->copy()->subDays(21)->toDateString(),
            'data_fine' => $oggi->copy()->addDays(18)->toDateString(),
        ]);

        // 5. ABB in linea (+30 gg), P3, 1.5/6 h -> ok
        $abbPalestra = Contenitore::factory()->create([
            'cliente_id' => $palestra->id,
            'codice' => "ABB-{$anno}-PALESTRA-12",
            'tipo' => 'ABB',
            'descrizione' => 'Canone mensile: aggiornamenti e social',
            'stato' => 'aperto',
            'priorita' => 3,
            'ore_vendute' => 6,
            'importo' => 300,
            'data_inizio' => $oggi->toDateString(),
            'data_fine' => $oggi->copy()->addDays(30)->toDateString(),
        ]);

        // 6. PRJ (+11 gg), P3, 11/18 h
        $prjAgri = Contenitore::factory()->create([
            'cliente_id' => $agri->id,
            'codice' => "PRJ-{$anno}-AGRI-02",
            'tipo' => 'PRJ',
            'descrizione' => 'Booking camere e traduzione inglese',
            'stato' => 'aperto',
            'priorita' => 3,
            'ore_vendute' => 18,
            'importo' => 2600,
            'data_inizio' => $oggi->copy()->subDays(28)->toDateString(),
            'data_fine' => $oggi->copy()->addDays(11)->toDateString(),
        ]);

        // 7. INT (+11 gg), P3, 2/6 h, figlio di PKG-2026-AGRI-01 -> risk (ore cumulate > disponibili)
        $intAgri = Contenitore::factory()->create([
            'cliente_id' => $agri->id,
            'parent_id' => $pkgAgriPadre->id,
            'codice' => "INT-{$anno}-AGRI-03",
            'tipo' => 'INV',
            'descrizione' => 'Foto gallery e mappa percorsi',
            'stato' => 'aperto',
            'priorita' => 3,
            'ore_vendute' => 6,
            'importo' => 420,
            'data_inizio' => $oggi->copy()->subDays(11)->toDateString(),
            'data_fine' => $oggi->copy()->addDays(11)->toDateString(),
        ]);

        // 8. PKG in linea (+45 gg), senza priorità, 3/10 h -> ok
        $pkgFerramenta = Contenitore::factory()->create([
            'cliente_id' => $ferramenta->id,
            'codice' => "PKG-{$anno}-FERRAMENTA-01",
            'tipo' => 'PKG',
            'descrizione' => 'Pacchetto 10 ore sviluppo web: blog, SEO locale',
            'stato' => 'aperto',
            'priorita' => null,
            'ore_vendute' => 10,
            'importo' => 500,
            'data_inizio' => $oggi->copy()->subDays(12)->toDateString(),
            'data_fine' => $oggi->copy()->addDays(45)->toDateString(),
        ]);

        // 9. PRJ senza deadline, 0/13 h -> none
        $prjCoop = Contenitore::factory()->create([
            'cliente_id' => $coop->id,
            'codice' => "PRJ-{$anno}-COOP-01",
            'tipo' => 'PRJ',
            'descrizione' => 'Unione siti web e passaggio a GeneratePress',
            'stato' => 'aperto',
            'priorita' => null,
            'ore_vendute' => 13,
            'importo' => 1950,
            'data_inizio' => $oggi->copy()->subDays(8)->toDateString(),
            'data_fine' => null,
        ]);

        // 10. PKG a consumo senza deadline, 0.5/8 h -> pkg
        $pkgEmporio = Contenitore::factory()->create([
            'cliente_id' => $emporio->id,
            'codice' => "PKG-{$anno}-EMPORIO-01",
            'tipo' => 'PKG',
            'descrizione' => 'Interventi al gestionale ordini',
            'stato' => 'aperto',
            'priorita' => null,
            'ore_vendute' => 8,
            'importo' => 400,
            'data_inizio' => null,
            'data_fine' => null,
        ]);

        // 11. PKG da rinnovare (16/20 h -> 80% -> renew)
        $pkgStudiolexRinnovo = Contenitore::factory()->create([
            'cliente_id' => $studiolex->id,
            'codice' => "PKG-{$anno}-STUDIOLEX-02",
            'tipo' => 'PKG',
            'descrizione' => 'Pacchetto manutenzione e aggiornamenti 20h',
            'stato' => 'aperto',
            'priorita' => 3,
            'ore_vendute' => 20,
            'importo' => 1400,
            'data_inizio' => $oggi->copy()->subDays(38)->toDateString(),
            'data_fine' => null,
        ]);

        // 12. PKG esaurito senza figli (10/10 h -> renew-x)
        $pkgOsteria = Contenitore::factory()->create([
            'cliente_id' => $osteria->id,
            'codice' => "PKG-{$anno}-OSTERIA-02",
            'tipo' => 'PKG',
            'descrizione' => 'Pacchetto 10 ore aggiornamento menu',
            'stato' => 'aperto',
            'priorita' => 2,
            'ore_vendute' => 10,
            'importo' => 600,
            'data_inizio' => $oggi->copy()->subDays(45)->toDateString(),
            'data_fine' => null,
        ]);

        // 13. PRJ chiuso di controllo (non compare tra i progetti aperti in dashboard)
        Contenitore::factory()->create([
            'cliente_id' => $palestra->id,
            'codice' => "PRJ-{$anno}-PALESTRA-00",
            'tipo' => 'PRJ',
            'descrizione' => 'Migrazione server e certificato SSL',
            'stato' => 'chiuso',
            'priorita' => null,
            'ore_vendute' => 12,
            'importo' => 960,
            'data_inizio' => $oggi->copy()->subDays(65)->toDateString(),
            'data_fine' => $oggi->copy()->subDays(35)->toDateString(),
        ]);

        // --- Registrazioni ore (somme esatte per contenitore + distribuzione 14gg per sparkline) ---
        $registrazioni = [
            // Storico > 14gg per raggiungere i totali esatti dei contenitori
            [$pkgAgriPadre, 32, 16.0, 'Sviluppo struttura sito e pagine stagionali'],
            [$pkgStudiolexRinnovo, 26, 12.0, 'Aggiornamenti sicurezza, backup e fix CMS'],
            [$pkgCantina, 24, 8.0, 'Impianto catalogo vini e schede degustazione'],
            [$pkgOsteria, 21, 10.0, 'Aggiornamento menu stagionale e carta dei vini'],
            [$prjOsteria, 20, 15.0, 'Layout completo, menu e motore prenotazioni tavoli'],
            [$prjAgri, 18, 5.0, 'Configurazione motore booking camere'],

            // Ultimi 14 giorni (profilo continuo per la sparkline nella topbar)
            [$prjStudiolex, 13, 4.0, 'Architettura informativa e template home'],
            [$pkgStudiolexRinnovo, 13, 2.0, 'Verifica certificati e monitoraggio uptime'],
            [$pkgAgriPadre, 12, 2.0, 'Ottimizzazione immagini e cache'],
            [$pkgCantina, 11, 3.5, 'Schede cantina e integrazione newsletter'],
            [$prjOsteria, 10, 3.5, 'Revisione mobile prenotazioni e notifiche email'],
            [$prjAgri, 9, 3.0, 'Traduzione inglese pagine camere e tariffe'],
            [$pkgFerramenta, 8, 3.0, 'Struttura blog e impostazione SEO locale'],
            [$intAgri, 7, 2.0, 'Selezione foto gallery e tracciato percorsi'],
            [$prjStudiolex, 6, 2.5, 'Area documenti riservata e gestione ruoli'],
            [$prjAgri, 5, 3.0, 'Sincronizzazione calendario disponibilità'],
            [$pkgCantina, 4, 3.0, 'Checkout shop e test spedizioni'],
            [$abbPalestra, 3, 1.5, 'Aggiornamento calendario corsi e grafiche social'],
            [$prjOsteria, 2, 3.0, 'Correzioni finali pre-pubblicazione'],
            [$pkgAgriPadre, 2, 2.0, 'Chiusura interventi pacchetto e report ore'],
            [$intFarmacia, 1, 1.0, 'Analisi modulo contatti e configurazione cookie banner'],
            [$pkgStudiolexRinnovo, 1, 2.0, 'Aggiornamento plugin e controllo log'],
            [$prjStudiolex, 0, 2.5, 'Rifinitura schede professionisti e upload PDF'],
            [$pkgEmporio, 0, 0.5, 'Controllo esportazione ordini giornalieri'],
        ];

        foreach ($registrazioni as [$contenitore, $giorniFa, $ore, $descrizione]) {
            RegistrazioneOre::factory()->create([
                'contenitore_id' => $contenitore->id,
                'data' => $oggi->copy()->subDays($giorniFa)->toDateString(),
                'ore' => $ore,
                'descrizione' => $descrizione,
            ]);
        }

        // --- Preventivi (2 bozza da fare, 3 inviati da confermare, 1 accettato) ---
        Preventivo::factory()->create([
            'cliente_id' => $osteria->id,
            'numero' => "P-{$anno}-014",
            'data' => $oggi->copy()->subDays(4)->toDateString(),
            'oggetto' => 'Campagna fotografica e menu degustazione stagionale',
            'importo' => 1450,
            'stato' => 'bozza',
        ]);
        Preventivo::factory()->create([
            'cliente_id' => $agri->id,
            'numero' => "P-{$anno}-015",
            'data' => $oggi->copy()->subDay()->toDateString(),
            'oggetto' => 'Rinnovo pacchetto ore annuale 20h e traduzione tedesca',
            'importo' => 2800,
            'stato' => 'bozza',
        ]);

        Preventivo::factory()->create([
            'cliente_id' => $studiolex->id,
            'numero' => "P-{$anno}-011",
            'data' => $oggi->copy()->subDays(16)->toDateString(),
            'oggetto' => 'Portale firma digitale mandati e archivio pratiche',
            'importo' => 3100,
            'stato' => 'inviato',
        ]);
        Preventivo::factory()->create([
            'cliente_id' => $cantina->id,
            'numero' => "P-{$anno}-012",
            'data' => $oggi->copy()->subDays(5)->toDateString(),
            'oggetto' => 'Modulo prenotazione degustazioni in cantina',
            'importo' => 2200,
            'stato' => 'inviato',
        ]);
        Preventivo::factory()->create([
            'cliente_id' => $ferramenta->id,
            'numero' => "P-{$anno}-013",
            'data' => $oggi->copy()->subDays(2)->toDateString(),
            'oggetto' => 'Catalogo digitale prodotti professionali B2B',
            'importo' => 1100,
            'stato' => 'inviato',
        ]);

        Preventivo::factory()->create([
            'cliente_id' => $coop->id,
            'contenitore_id' => $prjCoop->id,
            'numero' => "P-{$anno}-009",
            'data' => $oggi->copy()->subDays(25)->toDateString(),
            'oggetto' => 'Unione siti web e passaggio a GeneratePress',
            'importo' => 1950,
            'stato' => 'accettato',
        ]);

        // --- Fatture (2 scadute in ritardo, 2 in scadenza entro 30gg, 1 bozza autorinnovo, 2 pagate) ---
        Fattura::factory()->create([
            'cliente_id' => $osteria->id,
            'contenitore_id' => $prjOsteria->id,
            'numero' => "F-{$anno}-021",
            'data' => $oggi->copy()->subDays(48)->toDateString(),
            'scadenza' => $oggi->copy()->subDays(18)->toDateString(),
            'importo' => 1600,
            'aliquota_iva' => 22,
            'bozza' => false,
            'pagata_il' => null,
        ]);
        Fattura::factory()->create([
            'cliente_id' => $cantina->id,
            'contenitore_id' => $pkgCantina->id,
            'numero' => "F-{$anno}-024",
            'data' => $oggi->copy()->subDays(35)->toDateString(),
            'scadenza' => $oggi->copy()->subDays(5)->toDateString(),
            'importo' => 1000,
            'aliquota_iva' => 22,
            'bozza' => false,
            'pagata_il' => null,
        ]);
        Fattura::factory()->create([
            'cliente_id' => $studiolex->id,
            'contenitore_id' => $prjStudiolex->id,
            'numero' => "F-{$anno}-027",
            'data' => $oggi->copy()->subDays(22)->toDateString(),
            'scadenza' => $oggi->copy()->addDays(8)->toDateString(),
            'importo' => 2400,
            'aliquota_iva' => 22,
            'bozza' => false,
            'pagata_il' => null,
        ]);
        Fattura::factory()->create([
            'cliente_id' => $agri->id,
            'contenitore_id' => $prjAgri->id,
            'numero' => "F-{$anno}-028",
            'data' => $oggi->copy()->subDays(8)->toDateString(),
            'scadenza' => $oggi->copy()->addDays(22)->toDateString(),
            'importo' => 1300,
            'aliquota_iva' => 22,
            'bozza' => false,
            'pagata_il' => null,
        ]);
        Fattura::factory()->create([
            'cliente_id' => $palestra->id,
            'numero' => "AR-{$anno}-001",
            'data' => $oggi->toDateString(),
            'scadenza' => $oggi->copy()->addDays(5)->toDateString(),
            'importo' => 175,
            'aliquota_iva' => 22,
            'bozza' => true,
            'pagata_il' => null,
        ]);
        Fattura::factory()->pagata()->create([
            'cliente_id' => $farmacia->id,
            'numero' => "F-{$anno}-018",
            'data' => $oggi->copy()->subDays(55)->toDateString(),
            'scadenza' => $oggi->copy()->subDays(25)->toDateString(),
            'importo' => 960,
            'aliquota_iva' => 22,
        ]);
        Fattura::factory()->pagata()->create([
            'cliente_id' => $emporio->id,
            'numero' => "F-{$anno}-019",
            'data' => $oggi->copy()->subDays(40)->toDateString(),
            'scadenza' => $oggi->copy()->subDays(10)->toDateString(),
            'importo' => 1750,
            'aliquota_iva' => 22,
        ]);

        // --- Scadenze servizi (1 scaduta, 1 entro 7gg, 2 entro 30gg, 1 lontana) ---
        $scadenze = [
            [$osteria, 'osteriadelponte.it', $oggi->copy()->subDays(3)],
            [$farmacia, 'farmaciacentrale.it', $oggi->copy()->addDays(5)],
            [$cantina, 'cantinavalbruna.it', $oggi->copy()->addDays(14)],
            [$agri, 'agriturismolequerce.it', $oggi->copy()->addDays(23)],
            [$studiolex, 'studiolegaleferri.it', $oggi->copy()->addDays(120)],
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

        // --- Spese (1 scaduta, 2 entro 30gg, 1 pagata, 1 lontana) ---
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
