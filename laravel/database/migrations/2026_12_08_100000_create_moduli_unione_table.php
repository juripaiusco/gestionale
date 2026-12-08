<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/**
 * Moduli nati dall'unione di FattureInCloud, dashboard progetti aperti e ServiceM:
 * preventivi, fatture, spese e servizi (scadenze), tutti legati a clienti e contenitori.
 */
return new class extends Migration
{
    public function up(): void
    {
        // Dalla dashboard progetti aperti: priorità e importo del contenitore.
        Schema::table('contenitori', function (Blueprint $table) {
            $table->unsignedTinyInteger('priorita')->nullable()->after('stato');
            $table->decimal('importo', 10, 2)->nullable()->after('ore_vendute');
        });

        Schema::create('preventivi', function (Blueprint $table) {
            $table->id();
            $table->foreignId('cliente_id')->constrained('clienti')->restrictOnDelete();
            $table->foreignId('contenitore_id')->nullable()->constrained('contenitori')->restrictOnDelete();
            $table->string('numero', 30)->unique();
            $table->date('data');
            $table->string('oggetto');
            $table->decimal('importo', 10, 2);
            $table->string('stato', 20)->default('bozza');
            $table->timestamps();

            $table->index('stato');
        });

        Schema::create('fatture', function (Blueprint $table) {
            $table->id();
            $table->foreignId('cliente_id')->constrained('clienti')->restrictOnDelete();
            $table->foreignId('contenitore_id')->nullable()->constrained('contenitori')->restrictOnDelete();
            $table->string('numero', 30)->unique();
            $table->date('data');
            $table->date('scadenza')->nullable();
            $table->decimal('importo', 10, 2);
            $table->date('pagata_il')->nullable();
            $table->timestamps();

            $table->index(['pagata_il', 'scadenza']);
        });

        Schema::create('spese', function (Blueprint $table) {
            $table->id();
            $table->string('fornitore');
            $table->string('descrizione')->nullable();
            $table->string('categoria', 30);
            $table->decimal('importo', 10, 2);
            $table->date('scadenza');
            $table->date('pagata_il')->nullable();
            $table->timestamps();

            $table->index(['pagata_il', 'scadenza']);
        });

        // Da ServiceM: servizi rinnovabili con scadenza, costo e prezzo (utile).
        Schema::create('servizi', function (Blueprint $table) {
            $table->id();
            $table->foreignId('cliente_id')->nullable()->constrained('clienti')->restrictOnDelete();
            $table->foreignId('contenitore_id')->nullable()->constrained('contenitori')->restrictOnDelete();
            $table->string('nome');
            $table->string('tipo', 20);
            $table->string('fornitore')->nullable();
            $table->string('rinnovo', 20)->default('annuale');
            $table->date('scadenza');
            $table->decimal('costo', 10, 2)->default(0);
            $table->decimal('prezzo', 10, 2)->default(0);
            $table->boolean('attivo')->default(true);
            $table->timestamps();

            $table->index(['attivo', 'scadenza']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('servizi');
        Schema::dropIfExists('spese');
        Schema::dropIfExists('fatture');
        Schema::dropIfExists('preventivi');
        Schema::table('contenitori', function (Blueprint $table) {
            $table->dropColumn(['priorita', 'importo']);
        });
    }
};
