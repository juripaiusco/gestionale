<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/**
 * Link di pagamento per il rinnovo di una scadenza (un periodo = una data di scadenza).
 * Il token si cerca per hash; in chiaro esiste solo cifrato, per poter rimandare lo stesso link.
 */
return new class extends Migration
{
    public function up(): void
    {
        Schema::create('pagamenti', function (Blueprint $table) {
            $table->id();
            $table->foreignId('scadenza_id')->constrained('scadenze')->cascadeOnDelete();
            $table->date('scadenza_al');
            $table->char('token_hash', 64)->unique();
            $table->text('token');
            $table->json('righe');
            $table->decimal('importo', 10, 2);
            $table->decimal('aliquota_iva', 5, 2);
            $table->string('metodo', 20)->nullable();
            $table->timestamp('scelto_il')->nullable();
            $table->date('scade_il');
            $table->timestamps();

            $table->unique(['scadenza_id', 'scadenza_al']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('pagamenti');
    }
};
