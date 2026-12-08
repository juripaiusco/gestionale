<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/**
 * Registro degli avvisi di scadenza inviati: uno per soglia (60, 30, 7, 0 giorni) e periodo,
 * così il comando giornaliero non manda due volte lo stesso promemoria.
 */
return new class extends Migration
{
    public function up(): void
    {
        Schema::create('scadenza_avvisi', function (Blueprint $table) {
            $table->id();
            $table->foreignId('scadenza_id')->constrained('scadenze')->cascadeOnDelete();
            $table->date('scadenza_al');
            $table->unsignedSmallInteger('soglia');
            $table->string('email');
            $table->timestamp('inviato_il');

            $table->unique(['scadenza_id', 'scadenza_al', 'soglia']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('scadenza_avvisi');
    }
};
