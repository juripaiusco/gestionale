<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/**
 * Scadenze riprogettate da ServiceM: un catalogo di servizi (costo e prezzo di listino)
 * e le scadenze dei clienti, ognuna con le sue righe (servizio, riferimento, prezzo).
 * Sostituisce la tabella piatta `servizi` della prima versione, mai andata in produzione.
 */
return new class extends Migration
{
    public function up(): void
    {
        Schema::dropIfExists('servizi');

        Schema::create('servizi', function (Blueprint $table) {
            $table->id();
            $table->string('nome');
            $table->string('nome_cliente')->nullable();
            $table->string('tipo', 20);
            $table->string('fornitore')->nullable();
            $table->decimal('costo', 10, 2)->default(0);
            $table->decimal('prezzo', 10, 2)->default(0);
            $table->boolean('costo_condiviso')->default(false);
            $table->boolean('costo_mensile')->default(false);
            $table->timestamps();
        });

        Schema::create('scadenze', function (Blueprint $table) {
            $table->id();
            $table->foreignId('cliente_id')->constrained('clienti')->restrictOnDelete();
            $table->foreignId('contenitore_id')->nullable()->constrained('contenitori')->restrictOnDelete();
            $table->string('nome');
            $table->date('scadenza');
            $table->string('rinnovo', 20)->default('annuale');
            $table->boolean('autorinnovo')->default(false);
            $table->boolean('avvisi_email')->default(true);
            $table->boolean('attivo')->default(true);
            $table->text('note')->nullable();
            $table->timestamps();

            $table->index(['attivo', 'scadenza']);
        });

        Schema::create('scadenza_righe', function (Blueprint $table) {
            $table->id();
            $table->foreignId('scadenza_id')->constrained('scadenze')->cascadeOnDelete();
            $table->foreignId('servizio_id')->constrained('servizi')->restrictOnDelete();
            $table->string('riferimento')->nullable();
            $table->decimal('prezzo', 10, 2)->default(0);
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('scadenza_righe');
        Schema::dropIfExists('scadenze');
        Schema::dropIfExists('servizi');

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
};
