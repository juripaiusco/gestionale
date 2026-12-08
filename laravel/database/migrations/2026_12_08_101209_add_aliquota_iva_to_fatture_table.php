<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/**
 * L'importo della fattura è l'imponibile: l'IVA è un'aliquota a parte e il totale si calcola.
 */
return new class extends Migration
{
    public function up(): void
    {
        Schema::table('fatture', function (Blueprint $table) {
            $table->decimal('aliquota_iva', 5, 2)->default(22)->after('importo');
        });
    }

    public function down(): void
    {
        Schema::table('fatture', function (Blueprint $table) {
            $table->dropColumn('aliquota_iva');
        });
    }
};
