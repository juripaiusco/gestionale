<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/**
 * Fatture create dall'autorinnovo delle scadenze: restano in bozza (numero provvisorio)
 * finché non vengono emesse su FattureInCloud. Scadenza e periodo d'origine impediscono
 * di fatturare due volte lo stesso rinnovo.
 */
return new class extends Migration
{
    public function up(): void
    {
        Schema::table('fatture', function (Blueprint $table) {
            $table->boolean('bozza')->default(false)->after('numero');
            $table->foreignId('scadenza_id')->nullable()->after('contenitore_id')->constrained('scadenze')->nullOnDelete();
            $table->date('periodo_al')->nullable()->after('scadenza_id');

            $table->unique(['scadenza_id', 'periodo_al']);
        });
    }

    public function down(): void
    {
        Schema::table('fatture', function (Blueprint $table) {
            // Prima la foreign key: su MariaDB l'indice unico la regge e non si può togliere prima.
            $table->dropForeign(['scadenza_id']);
            $table->dropUnique(['scadenza_id', 'periodo_al']);
            $table->dropColumn(['scadenza_id', 'periodo_al', 'bozza']);
        });
    }
};
