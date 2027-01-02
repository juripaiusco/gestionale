<?php

namespace App\Console\Commands;

use App\Models\Cliente;
use App\Models\Contenitore;
use App\Models\RegistrazioneOre;
use Illuminate\Console\Attributes\Description;
use Illuminate\Console\Attributes\Signature;
use Illuminate\Console\Command;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use InvalidArgumentException;

/**
 * Importa il registro di lavoro dai CSV delle schede Clienti, Contenitori e Ore.
 * Si può rilanciare: il registro aggiorna ciò che esiste già e non cancella nulla.
 */
#[Signature('registro:importa
    {cartella? : Cartella con Clienti.csv, Contenitori.csv e Ore.csv (predefinita: storage/app/private/registro)}
    {--simula : Mostra il risultato senza salvare}')]
#[Description('Importa clienti, contenitori e ore dai CSV del registro di lavoro')]
class ImportaRegistro extends Command
{
    private const COLONNE = [
        'Clienti' => ['Cliente (nome breve)', 'Ragione sociale', 'Referente', 'Email', 'Telefono', 'Note'],
        'Contenitori' => ['Codice', 'Cliente', 'Tipo', 'Descrizione', 'Ore vendute o previste', 'Importo (€)', 'Stato',
            'Data inizio', 'Deadline', 'N. preventivo', 'N. fattura', 'Note', 'Ore usate', 'Ore residue', 'Priorità', 'Contenitore padre'],
        'Ore' => ['Data', 'Ore', 'Cliente', 'Codice contenitore', 'Attività', 'ID evento calendario'],
    ];

    private const STATI = ['Attivo' => 'aperto', 'Concluso' => 'chiuso'];

    /** @var list<array{string, int, string}> */
    private array $scartate = [];

    /** @var array<string, array{creati: int, aggiornati: int, invariati: int}> */
    private array $conteggi = [];

    /** @var array<string, int> Codice cliente => id. */
    private array $clienti = [];

    /** @var array<string, Contenitore> Codice contenitore => contenitore. */
    private array $contenitori = [];

    /** @var array<string, int> Chiave della registrazione => riga in cui è già comparsa. */
    private array $oreViste = [];

    public function handle(): int
    {
        // L'istanza del comando può essere riusata nello stesso processo.
        $this->scartate = $this->conteggi = $this->clienti = $this->contenitori = $this->oreViste = [];

        $cartella = $this->argument('cartella') ?? storage_path('app/private/registro');

        try {
            $schede = collect(self::COLONNE)->map(fn (array $colonne, string $scheda) => $this->leggi("{$cartella}/{$scheda}.csv", $colonne));
        } catch (InvalidArgumentException $e) {
            $this->error($e->getMessage());

            return self::FAILURE;
        }

        DB::beginTransaction();

        try {
            $this->importa('Clienti', $schede['Clienti'], $this->importaCliente(...));
            $this->importa('Contenitori', $schede['Contenitori'], $this->importaContenitore(...));
            $this->collegaPadri($schede['Contenitori']);
            $this->importa('Ore', $schede['Ore'], $this->importaOre(...));
        } catch (\Throwable $e) {
            DB::rollBack();

            throw $e;
        }

        $this->option('simula') ? DB::rollBack() : DB::commit();

        $this->table(['Scheda', 'Creati', 'Aggiornati', 'Invariati'], collect($this->conteggi)->map(fn (array $c, string $scheda) => [$scheda, ...array_values($c)])->values());

        if ($this->scartate !== []) {
            $this->warn(count($this->scartate).' righe con problemi: correggi il registro e rilancia.');
            $this->table(['Scheda', 'Riga', 'Motivo'], $this->scartate);
        }

        if ($this->option('simula')) {
            $this->info('Simulazione: nessun dato salvato.');
        }

        return self::SUCCESS;
    }

    /**
     * Righe non vuote del CSV, indicizzate con il numero di riga del foglio.
     *
     * @param  list<string>  $colonne
     * @return array<int, array<string, string>>
     */
    private function leggi(string $file, array $colonne): array
    {
        if (! is_file($file) || ($handle = fopen($file, 'r')) === false) {
            throw new InvalidArgumentException("File mancante o non leggibile: {$file}");
        }

        $intestazione = array_map(fn (?string $c) => trim((string) $c, " \u{FEFF}\n\r\t"), fgetcsv($handle, escape: '') ?: []);

        if ($mancanti = array_diff($colonne, $intestazione)) {
            fclose($handle);

            throw new InvalidArgumentException("Colonne mancanti in {$file}: ".implode(', ', $mancanti));
        }

        $righe = [];

        for ($numero = 2; ($valori = fgetcsv($handle, escape: '')) !== false; $numero++) {
            $valori = array_map(fn (?string $v) => trim((string) $v), $valori);

            if (implode('', $valori) !== '') {
                $righe[$numero] = array_combine($intestazione, array_slice(array_pad($valori, count($intestazione), ''), 0, count($intestazione)));
            }
        }

        fclose($handle);

        return $righe;
    }

    /**
     * @param  array<int, array<string, string>>  $righe
     * @param  \Closure(array<string, string>, int): Model  $importaRiga
     */
    private function importa(string $scheda, array $righe, \Closure $importaRiga): void
    {
        $this->conteggi[$scheda] = ['creati' => 0, 'aggiornati' => 0, 'invariati' => 0];

        foreach ($righe as $numero => $riga) {
            try {
                $record = $importaRiga($riga, $numero);
                $esito = $record->wasRecentlyCreated ? 'creati' : ($record->wasChanged() ? 'aggiornati' : 'invariati');
                $this->conteggi[$scheda][$esito]++;
            } catch (InvalidArgumentException $e) {
                $this->scartate[] = [$scheda, $numero, $e->getMessage()];
            }
        }
    }

    /** @param array<string, string> $riga */
    private function importaCliente(array $riga): Cliente
    {
        $codice = $this->codiceCliente($riga['Cliente (nome breve)']);

        if ($codice === '') {
            throw new InvalidArgumentException('Nome breve mancante');
        }
        if ($riga['Email'] !== '' && ! filter_var($riga['Email'], FILTER_VALIDATE_EMAIL)) {
            throw new InvalidArgumentException("Email non valida: {$riga['Email']}");
        }

        // Una cella vuota non cancella un dato di anagrafica completato nel gestionale.
        $cliente = Cliente::updateOrCreate(['codice' => $codice], array_filter([
            'nome' => $this->testo($riga['Cliente (nome breve)']),
            'ragione_sociale' => $this->testo($riga['Ragione sociale']),
            'referente' => $this->testo($riga['Referente']),
            'email' => $this->testo($riga['Email']),
            'telefono' => $this->testo($riga['Telefono'], 50),
            'note' => $this->testo($riga['Note'], 5000),
        ], fn (?string $v) => $v !== null));

        $this->clienti[$codice] = $cliente->id;

        return $cliente;
    }

    /** @param array<string, string> $riga */
    private function importaContenitore(array $riga): Contenitore
    {
        $codice = strtoupper($riga['Codice']);

        if (! preg_match('/^[A-Z0-9-]{1,80}$/', $codice)) {
            throw new InvalidArgumentException("Codice mancante o non valido: {$codice}");
        }
        if (isset($this->contenitori[$codice])) {
            throw new InvalidArgumentException("Codice ripetuto: {$codice}");
        }

        $clienteId = $this->cliente($riga['Cliente']);
        $esistente = Contenitore::firstWhere('codice', $codice);

        if ($esistente && $esistente->cliente_id !== $clienteId && $esistente->haDocumenti()) {
            throw new InvalidArgumentException("{$codice} ha documenti collegati: non può cambiare cliente");
        }

        $priorita = $this->numero($riga['Priorità']);

        if ($priorita !== null && ! in_array($priorita, range(1.0, 9.0), false)) {
            throw new InvalidArgumentException("Priorità non valida: {$riga['Priorità']}");
        }

        $note = array_filter([
            $riga['Note'],
            $riga['N. preventivo'] !== '' ? "N. preventivo: {$riga['N. preventivo']}" : '',
            $riga['N. fattura'] !== '' ? "N. fattura: {$riga['N. fattura']}" : '',
        ], fn (string $v) => $v !== '');

        return $this->contenitori[$codice] = Contenitore::updateOrCreate(['codice' => $codice], [
            'cliente_id' => $clienteId,
            'tipo' => $this->voce($riga['Tipo'], array_flip(Contenitore::TIPI), 'Tipo'),
            'descrizione' => $this->testo($riga['Descrizione']),
            'stato' => $this->voce($riga['Stato'], self::STATI, 'Stato'),
            'priorita' => $priorita === null ? null : (int) $priorita,
            'ore_vendute' => $this->oreVendute($riga),
            'importo' => $this->numero($riga['Importo (€)']),
            'data_inizio' => $this->data($riga['Data inizio']),
            'data_fine' => $this->data($riga['Deadline']),
            'note' => $this->testo(implode("\n", $note), 5000),
        ]);
    }

    /**
     * Secondo passaggio: il padre può stare in una riga successiva a quella del figlio.
     *
     * @param  array<int, array<string, string>>  $righe
     */
    private function collegaPadri(array $righe): void
    {
        $padri = collect($righe)->mapWithKeys(fn (array $r) => [strtoupper($r['Codice']) => strtoupper($r['Contenitore padre'])]);

        foreach ($righe as $numero => $riga) {
            $codice = strtoupper($riga['Codice']);
            $contenitore = $this->contenitori[$codice] ?? null;

            if ($contenitore === null) {
                continue;
            }

            $codicePadre = strtoupper($riga['Contenitore padre']);
            $padre = $this->contenitori[$codicePadre] ?? null;
            $problema = match (true) {
                $codicePadre === '' => null,
                $padre === null => "Contenitore padre non trovato: {$codicePadre}",
                $codicePadre === $codice || $padri[$codicePadre] !== '' => "Il padre {$codicePadre} non può dipendere da un altro contenitore",
                default => null,
            };

            if ($problema !== null) {
                $this->scartate[] = ['Contenitori', $numero, "{$problema} (importato senza padre)"];
                $padre = null;
            }

            $contenitore->update(['parent_id' => $padre?->id]);
        }
    }

    /** @param array<string, string> $riga */
    private function importaOre(array $riga, int $numero): RegistrazioneOre
    {
        $codice = strtoupper($riga['Codice contenitore']);
        $data = $this->data($riga['Data']);
        $ore = $this->numero($riga['Ore']);

        if ($codice === '') {
            throw new InvalidArgumentException("Codice contenitore mancante ({$riga['Cliente']}, {$riga['Data']})");
        }

        $contenitore = $this->contenitori[$codice] ?? throw new InvalidArgumentException("Contenitore non trovato: {$codice}");

        if ($data === null || $ore === null || $ore <= 0 || $ore > 24) {
            throw new InvalidArgumentException('Data o ore mancanti o non valide');
        }

        $clienteId = $riga['Cliente'] === '' ? $contenitore->cliente_id : $this->cliente($riga['Cliente']);
        $descrizione = $this->testo($riga['Attività']);
        $evento = $this->testo($riga['ID evento calendario']);

        // Due righe con la stessa chiave si sovrascriverebbero: la seconda si segnala invece di perdere ore.
        $chiave = $evento ?? "{$data}|{$codice}|{$descrizione}";

        if (isset($this->oreViste[$chiave])) {
            throw new InvalidArgumentException("Registrazione uguale alla riga {$this->oreViste[$chiave]}");
        }

        $this->oreViste[$chiave] = $numero;

        $registrazione = ($evento !== null ? RegistrazioneOre::firstWhere('evento_id', $evento) : null)
            ?? RegistrazioneOre::query()
                ->whereNull('evento_id')
                ->where('contenitore_id', $contenitore->id)
                ->whereDate('data', $data)
                ->where('descrizione', $descrizione)
                ->first()
            ?? new RegistrazioneOre;

        $registrazione->fill([
            'contenitore_id' => $contenitore->id,
            'cliente_id' => $clienteId === $contenitore->cliente_id ? null : $clienteId,
            'data' => $data,
            'ore' => $ore,
            'descrizione' => $descrizione,
            'evento_id' => $evento,
        ])->save();

        return $registrazione;
    }

    /** La sigla del cliente nei codici contenitore è il nome breve senza spazi: Emporio SD => EMPORIOSD. */
    private function codiceCliente(string $nome): string
    {
        return Str::upper((string) preg_replace('/[^A-Za-z0-9]/', '', Str::ascii($nome)));
    }

    private function cliente(string $nome): int
    {
        return $this->clienti[$this->codiceCliente($nome)] ?? throw new InvalidArgumentException("Cliente non trovato: {$nome}");
    }

    /**
     * Il CSV riporta le ore vendute con un decimale (8,3 per 8,33). Usate + residue le ridà
     * con due decimali: si usano solo se coincidono con il valore arrotondato.
     *
     * @param  array<string, string>  $riga
     */
    private function oreVendute(array $riga): ?float
    {
        $vendute = $this->numero($riga['Ore vendute o previste']);

        if ($vendute === null || str_contains($riga['Ore usate'].$riga['Ore residue'], '#')) {
            return $vendute;
        }

        $precise = round(($this->numero($riga['Ore usate']) ?? 0) + ($this->numero($riga['Ore residue']) ?? 0), 2);

        return abs($precise - $vendute) < 0.06 ? $precise : $vendute;
    }

    /** Numero scritto all'italiana, anche con il simbolo dell'euro: «€ 1.350,00». */
    private function numero(string $valore): ?float
    {
        $pulito = str_replace(['€', ' ', "\u{A0}", '.', ','], ['', '', '', '', '.'], $valore);

        if ($pulito === '') {
            return null;
        }

        return is_numeric($pulito) ? (float) $pulito : throw new InvalidArgumentException("Numero non valido: {$valore}");
    }

    private function data(string $valore): ?string
    {
        if ($valore === '') {
            return null;
        }

        return Carbon::hasFormat($valore, 'd/m/Y')
            ? Carbon::createFromFormat('!d/m/Y', $valore)->toDateString()
            : throw new InvalidArgumentException("Data non valida: {$valore}");
    }

    private function testo(string $valore, int $massimo = 255): ?string
    {
        if (mb_strlen($valore) > $massimo) {
            throw new InvalidArgumentException("Testo oltre {$massimo} caratteri: ".Str::limit($valore, 40));
        }

        return $valore === '' ? null : $valore;
    }

    /** @param array<string, string> $voci */
    private function voce(string $valore, array $voci, string $campo): string
    {
        return $voci[$valore] ?? throw new InvalidArgumentException("{$campo} non riconosciuto: {$valore}");
    }
}
