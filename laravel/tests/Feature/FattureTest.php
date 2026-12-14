<?php

namespace Tests\Feature;

use App\Models\Cliente;
use App\Models\Fattura;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class FattureTest extends TestCase
{
    use RefreshDatabase;

    public function test_index_filters_overdue_invoices_with_days_late(): void
    {
        Fattura::factory()->create(['numero' => 'F-SCADUTA', 'scadenza' => today()->subDays(10)->toDateString()]);
        Fattura::factory()->create(['numero' => 'F-FUTURA', 'scadenza' => today()->addDays(10)->toDateString()]);
        Fattura::factory()->pagata()->create(['numero' => 'F-PAGATA', 'scadenza' => today()->subDays(5)->toDateString()]);

        $this->actingAs(User::factory()->create())
            ->get(route('fatture', ['stato' => 'scaduta']))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Fatture/Index')
                ->has('fatture.data', 1)
                ->where('fatture.data.0.numero', 'F-SCADUTA')
                ->where('fatture.data.0.stato', 'scaduta')
                ->where('fatture.data.0.giorniRitardo', 10));
    }

    public function test_invoice_without_due_date_is_overdue_from_issue_date_in_list_and_shell(): void
    {
        Fattura::factory()->create(['numero' => 'F-SENZA', 'data' => today()->subDays(6)->toDateString(), 'scadenza' => null]);
        Fattura::factory()->create(['numero' => 'F-OGGI', 'data' => today()->toDateString(), 'scadenza' => null]);

        $this->actingAs(User::factory()->create())
            ->get(route('fatture', ['stato' => 'scaduta']))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->has('fatture.data', 1)
                ->where('fatture.data.0.numero', 'F-SENZA')
                ->where('fatture.data.0.stato', 'scaduta')
                ->where('fatture.data.0.giorniRitardo', 6)
                ->where('shell.sidebarStats.fattureInRitardo', 1));
    }

    public function test_store_creates_fattura(): void
    {
        $cliente = Cliente::factory()->create();

        $this->actingAs(User::factory()->create())
            ->post(route('fatture.store'), [
                'cliente_id' => $cliente->id,
                'numero' => 'F-2026-01',
                'data' => '2026-12-01',
                'scadenza' => '2026-12-31',
                'importo' => 800,
                'aliquota_iva' => 22,
            ])
            ->assertRedirect(route('fatture'));

        $this->assertDatabaseHas('fatture', ['numero' => 'F-2026-01', 'pagata_il' => null]);

        $this->actingAs(User::factory()->create())
            ->get(route('fatture'))
            ->assertInertia(fn (Assert $page) => $page
                ->where('fatture.data.0.importo', 800)
                ->where('fatture.data.0.totale', 976));
    }

    public function test_store_validates_due_date_and_unique_number(): void
    {
        $esistente = Fattura::factory()->create();

        $this->actingAs(User::factory()->create())
            ->post(route('fatture.store'), [
                'cliente_id' => $esistente->cliente_id,
                'numero' => $esistente->numero,
                'data' => '2026-12-10',
                'scadenza' => '2026-12-01',
                'importo' => 100,
            ])
            ->assertSessionHasErrors(['numero', 'scadenza']);
    }

    public function test_store_normalizes_number_and_rejects_case_only_duplicates(): void
    {
        $esistente = Fattura::factory()->create(['numero' => 'FPR-1']);

        $this->actingAs(User::factory()->create())
            ->post(route('fatture.store'), [
                'cliente_id' => $esistente->cliente_id,
                'numero' => 'fpr-1',
                'data' => '2026-12-01',
                'importo' => 100,
            ])
            ->assertSessionHasErrors('numero');
    }

    public function test_store_validates_amount_decimals_and_payment_date(): void
    {
        $this->actingAs(User::factory()->create())
            ->post(route('fatture.store'), [
                'cliente_id' => Cliente::factory()->create()->id,
                'numero' => 'F-2026-02',
                'data' => '2026-12-10',
                'importo' => 100.125,
                'aliquota_iva' => 101,
                'pagata_il' => '2026-12-01',
            ])
            ->assertSessionHasErrors(['importo', 'aliquota_iva', 'pagata_il']);

        $this->assertDatabaseCount('fatture', 0);
    }

    public function test_update_keeps_own_number_and_records_payment(): void
    {
        $fattura = Fattura::factory()->create(['numero' => 'F-2026-05', 'data' => '2026-11-01']);

        $this->actingAs(User::factory()->create())
            ->put(route('fatture.update', $fattura), [
                'cliente_id' => $fattura->cliente_id,
                'numero' => 'F-2026-05',
                'data' => '2026-11-01',
                'importo' => 500,
                'aliquota_iva' => 22,
                'pagata_il' => '2026-11-20',
            ])
            ->assertRedirect(route('fatture'));

        $this->assertSame('2026-11-20', $fattura->fresh()->pagata_il->toDateString());
    }

    public function test_destroy_deletes_fattura(): void
    {
        $fattura = Fattura::factory()->create();

        $this->actingAs(User::factory()->create())
            ->delete(route('fatture.destroy', $fattura))
            ->assertRedirect(route('fatture'));

        $this->assertModelMissing($fattura);
    }
}
