<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('clienti', function (Blueprint $table) {
            $table->id();
            $table->string('nome');
            // Sigla usata nei codici contenitore (es. MODELPLANET).
            $table->string('codice', 50)->unique();
            $table->string('email')->nullable();
            $table->string('telefono', 50)->nullable();
            $table->string('partita_iva', 20)->nullable();
            $table->text('note')->nullable();
            $table->timestamps();
        });

        Schema::create('contenitori', function (Blueprint $table) {
            $table->id();
            $table->foreignId('cliente_id')->constrained('clienti')->restrictOnDelete();
            $table->foreignId('parent_id')->nullable()->constrained('contenitori')->nullOnDelete();
            $table->string('codice', 80)->unique();
            $table->string('tipo', 3);
            $table->string('descrizione')->nullable();
            $table->string('stato', 20)->default('aperto');
            $table->decimal('ore_vendute', 8, 2)->nullable();
            $table->date('data_inizio')->nullable();
            $table->date('data_fine')->nullable();
            $table->timestamps();

            $table->index(['tipo', 'stato']);
        });

        Schema::create('registrazioni_ore', function (Blueprint $table) {
            $table->id();
            $table->foreignId('contenitore_id')->constrained('contenitori')->restrictOnDelete();
            $table->date('data');
            $table->decimal('ore', 6, 2);
            $table->string('descrizione')->nullable();
            $table->timestamps();

            $table->index('data');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('registrazioni_ore');
        Schema::dropIfExists('contenitori');
        Schema::dropIfExists('clienti');
    }
};
