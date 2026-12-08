<?php

use Illuminate\Foundation\Inspiring;
use Illuminate\Support\Facades\Artisan;
use Illuminate\Support\Facades\Schedule;

Artisan::command('inspire', function () {
    $this->comment(Inspiring::quote());
})->purpose('Display an inspiring quote');

// Rinnovi automatici con fattura in bozza, prima dei promemoria (comandi, mai rotte HTTP pubbliche).
Schedule::command('scadenze:autorinnova')->dailyAt('07:00')->withoutOverlapping()->onOneServer();
Schedule::command('scadenze:avvisi')->dailyAt('08:00')->withoutOverlapping()->onOneServer();
