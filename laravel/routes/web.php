<?php

use App\Http\Controllers\ClienteController;
use App\Http\Controllers\ContenitoreController;
use App\Http\Controllers\DashboardController;
use App\Http\Controllers\FatturaController;
use App\Http\Controllers\OreController;
use App\Http\Controllers\PagamentoController;
use App\Http\Controllers\PreventivoController;
use App\Http\Controllers\RicercaController;
use App\Http\Controllers\ScadenzaController;
use App\Http\Controllers\ServizioController;
use App\Http\Controllers\SpesaController;
use Illuminate\Support\Facades\Route;

Route::middleware('auth')->group(function () {
    Route::get('/', [DashboardController::class, 'index'])->name('home');
    Route::get('/dashboard', [DashboardController::class, 'index'])->name('dashboard');
    Route::get('/ricerca', RicercaController::class)->name('ricerca');

    Route::get('/clienti', [ClienteController::class, 'index'])->name('clienti');
    Route::get('/clienti/crea', [ClienteController::class, 'create'])->name('clienti.create');
    Route::post('/clienti', [ClienteController::class, 'store'])->name('clienti.store');
    Route::get('/clienti/{cliente}/modifica', [ClienteController::class, 'edit'])->name('clienti.edit');
    Route::put('/clienti/{cliente}', [ClienteController::class, 'update'])->name('clienti.update');
    Route::delete('/clienti/{cliente}', [ClienteController::class, 'destroy'])->name('clienti.destroy');

    Route::get('/contenitori', [ContenitoreController::class, 'index'])->name('contenitori');
    Route::get('/contenitori/crea', [ContenitoreController::class, 'create'])->name('contenitori.create');
    Route::post('/contenitori', [ContenitoreController::class, 'store'])->name('contenitori.store');
    Route::get('/contenitori/{contenitore}/modifica', [ContenitoreController::class, 'edit'])->name('contenitori.edit');
    Route::put('/contenitori/{contenitore}', [ContenitoreController::class, 'update'])->name('contenitori.update');
    Route::delete('/contenitori/{contenitore}', [ContenitoreController::class, 'destroy'])->name('contenitori.destroy');

    Route::get('/ore', [OreController::class, 'index'])->name('ore');
    Route::get('/ore/crea', [OreController::class, 'create'])->name('ore.create');
    Route::post('/ore', [OreController::class, 'store'])->name('ore.store');
    Route::get('/ore/{registrazione}/modifica', [OreController::class, 'edit'])->name('ore.edit');
    Route::put('/ore/{registrazione}', [OreController::class, 'update'])->name('ore.update');
    Route::delete('/ore/{registrazione}', [OreController::class, 'destroy'])->name('ore.destroy');

    Route::get('/preventivi', [PreventivoController::class, 'index'])->name('preventivi');
    Route::get('/preventivi/crea', [PreventivoController::class, 'create'])->name('preventivi.create');
    Route::post('/preventivi', [PreventivoController::class, 'store'])->name('preventivi.store');
    Route::get('/preventivi/{preventivo}/modifica', [PreventivoController::class, 'edit'])->name('preventivi.edit');
    Route::put('/preventivi/{preventivo}', [PreventivoController::class, 'update'])->name('preventivi.update');
    Route::delete('/preventivi/{preventivo}', [PreventivoController::class, 'destroy'])->name('preventivi.destroy');

    Route::get('/fatture', [FatturaController::class, 'index'])->name('fatture');
    Route::get('/fatture/crea', [FatturaController::class, 'create'])->name('fatture.create');
    Route::post('/fatture', [FatturaController::class, 'store'])->name('fatture.store');
    Route::get('/fatture/{fattura}/modifica', [FatturaController::class, 'edit'])->name('fatture.edit');
    Route::put('/fatture/{fattura}', [FatturaController::class, 'update'])->name('fatture.update');
    Route::delete('/fatture/{fattura}', [FatturaController::class, 'destroy'])->name('fatture.destroy');

    Route::get('/spese', [SpesaController::class, 'index'])->name('spese');
    Route::get('/spese/crea', [SpesaController::class, 'create'])->name('spese.create');
    Route::post('/spese', [SpesaController::class, 'store'])->name('spese.store');
    Route::get('/spese/{spesa}/modifica', [SpesaController::class, 'edit'])->name('spese.edit');
    Route::put('/spese/{spesa}', [SpesaController::class, 'update'])->name('spese.update');
    Route::delete('/spese/{spesa}', [SpesaController::class, 'destroy'])->name('spese.destroy');

    Route::get('/servizi', [ServizioController::class, 'index'])->name('servizi');
    Route::get('/servizi/crea', [ServizioController::class, 'create'])->name('servizi.create');
    Route::post('/servizi', [ServizioController::class, 'store'])->name('servizi.store');
    Route::get('/servizi/{servizio}/modifica', [ServizioController::class, 'edit'])->name('servizi.edit');
    Route::put('/servizi/{servizio}', [ServizioController::class, 'update'])->name('servizi.update');
    Route::delete('/servizi/{servizio}', [ServizioController::class, 'destroy'])->name('servizi.destroy');

    Route::get('/scadenze', [ScadenzaController::class, 'index'])->name('scadenze');
    Route::get('/scadenze/crea', [ScadenzaController::class, 'create'])->name('scadenze.create');
    Route::post('/scadenze', [ScadenzaController::class, 'store'])->name('scadenze.store');
    Route::get('/scadenze/{scadenza}/modifica', [ScadenzaController::class, 'edit'])->name('scadenze.edit');
    Route::put('/scadenze/{scadenza}', [ScadenzaController::class, 'update'])->name('scadenze.update');
    Route::delete('/scadenze/{scadenza}', [ScadenzaController::class, 'destroy'])->name('scadenze.destroy');
    Route::post('/scadenze/{scadenza}/rinnova', [ScadenzaController::class, 'rinnova'])->name('scadenze.rinnova');
    Route::post('/scadenze/{scadenza}/link-pagamento', [ScadenzaController::class, 'linkPagamento'])->name('scadenze.link-pagamento');
});

// Link di pagamento dei rinnovi: pubblico, si apre solo con un token valido.
Route::middleware('throttle:20,1')->whereAlphaNumeric('token')->group(function () {
    Route::get('/pagamento/{token}', [PagamentoController::class, 'show'])->name('pagamento.show');
    Route::post('/pagamento/{token}', [PagamentoController::class, 'scegli'])->name('pagamento.scegli');
});
