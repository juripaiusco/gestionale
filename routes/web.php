<?php

use App\Http\Controllers\ClienteController;
use App\Http\Controllers\ContenitoreController;
use App\Http\Controllers\DashboardController;
use App\Http\Controllers\OreController;
use Illuminate\Support\Facades\Route;

Route::middleware('auth')->group(function () {
    Route::get('/', [DashboardController::class, 'index'])->name('home');
    Route::get('/dashboard', [DashboardController::class, 'index'])->name('dashboard');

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
});
