<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/** Campi del registro di lavoro che mancavano al nucleo (clienti, contenitori, ore). */
return new class extends Migration
{
    public function up(): void
    {
        Schema::table('clienti', function (Blueprint $table) {
            $table->string('ragione_sociale')->nullable()->after('nome');
            $table->string('referente')->nullable()->after('codice');
        });

        Schema::table('contenitori', function (Blueprint $table) {
            $table->text('note')->nullable()->after('data_fine');
        });

        Schema::table('registrazioni_ore', function (Blueprint $table) {
            // Cliente per cui sono state spese le ore, solo se diverso da quello del contenitore (es. tempo interno).
            $table->foreignId('cliente_id')->nullable()->after('contenitore_id')->constrained('clienti')->restrictOnDelete();
            // ID dell'evento di calendario da cui nasce la registrazione.
            $table->string('evento_id')->nullable()->unique()->after('descrizione');
        });
    }

    public function down(): void
    {
        Schema::table('registrazioni_ore', function (Blueprint $table) {
            $table->dropForeign(['cliente_id']);
            $table->dropUnique(['evento_id']);
            $table->dropColumn(['cliente_id', 'evento_id']);
        });
        Schema::table('contenitori', fn (Blueprint $table) => $table->dropColumn('note'));
        Schema::table('clienti', fn (Blueprint $table) => $table->dropColumn(['ragione_sociale', 'referente']));
    }
};
