<?php

namespace Tests\Feature;

use App\Models\Fattura;
use App\Models\Scadenza;
use App\Models\ScadenzaRiga;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Cache;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class AutorinnovoTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();

        $this->travelTo('2026-12-08 07:00');
    }

    private function scadenzaAuto(string $data, array $attributi = []): Scadenza
    {
        $scadenza = Scadenza::factory()->create(['autorinnovo' => true, 'scadenza' => $data, ...$attributi]);
        ScadenzaRiga::factory()->create(['scadenza_id' => $scadenza->id, 'prezzo' => 100]);
        ScadenzaRiga::factory()->create(['scadenza_id' => $scadenza->id, 'prezzo' => 20.5]);

        return $scadenza;
    }

    public function test_due_autorenewal_creates_a_draft_invoice_and_renews(): void
    {
        $scadenza = $this->scadenzaAuto('2026-12-08');

        $this->artisan('scadenze:autorinnova')->assertSuccessful();

        $fattura = Fattura::sole();
        $this->assertTrue($fattura->bozza);
        $this->assertSame('AR-2026-001', $fattura->numero);
        $this->assertSame($scadenza->cliente_id, $fattura->cliente_id);
        $this->assertSame('120.50', $fattura->importo);
        $this->assertSame('2027-01-07', $fattura->scadenza->toDateString());
        $this->assertSame('bozza', $fattura->stato());
        $this->assertSame('2027-12-08', $scadenza->fresh()->scadenza->toDateString());
    }

    public function test_numbers_continue_within_the_year(): void
    {
        Fattura::factory()->create(['numero' => 'AR-2026-009']);
        Fattura::factory()->create(['numero' => 'AR-2025-050']);
        $this->scadenzaAuto('2026-12-01');
        $this->scadenzaAuto('2026-12-05');

        $this->artisan('scadenze:autorinnova');

        $this->assertSame(['AR-2026-010', 'AR-2026-011'], Fattura::where('bozza', true)->orderBy('numero')->pluck('numero')->all());
    }

    public function test_skips_future_inactive_and_manual_renewals(): void
    {
        $this->scadenzaAuto('2026-12-09');
        $this->scadenzaAuto('2026-12-01', ['attivo' => false]);
        $this->scadenzaAuto('2026-12-01', ['autorinnovo' => false]);

        $this->artisan('scadenze:autorinnova')->assertSuccessful();

        $this->assertDatabaseCount('fatture', 0);
    }

    public function test_a_period_is_never_invoiced_twice(): void
    {
        $scadenza = $this->scadenzaAuto('2026-12-08');
        $esistente = Fattura::factory()->create(['cliente_id' => $scadenza->cliente_id]);
        $esistente->forceFill(['scadenza_id' => $scadenza->id, 'periodo_al' => '2026-12-08'])->save();

        $this->artisan('scadenze:autorinnova');

        $this->assertDatabaseCount('fatture', 1);
        $this->assertSame('2027-12-08', $scadenza->fresh()->scadenza->toDateString());
    }

    public function test_a_renewal_behind_several_periods_catches_up_one_per_run(): void
    {
        $scadenza = $this->scadenzaAuto('2026-10-08', ['rinnovo' => 'mensile']);

        $this->artisan('scadenze:autorinnova');
        $this->assertSame('2026-11-08', $scadenza->fresh()->scadenza->toDateString());

        $this->artisan('scadenze:autorinnova');
        $this->artisan('scadenze:autorinnova');

        $this->assertSame('2027-01-08', $scadenza->fresh()->scadenza->toDateString());
        $this->assertSame(['2026-10-08', '2026-11-08', '2026-12-08'], Fattura::orderBy('periodo_al')->get()->map(fn ($f) => $f->periodo_al->toDateString())->all());
    }

    public function test_simulation_and_running_lock_change_nothing(): void
    {
        $scadenza = $this->scadenzaAuto('2026-12-08');

        $this->artisan('scadenze:autorinnova --simula')->expectsOutputToContain('Da rinnovare: 1');

        $lock = Cache::lock('scadenze:autorinnova', 600);
        $lock->get();
        $this->artisan('scadenze:autorinnova')->expectsOutputToContain('già in corso');
        $lock->release();

        $this->assertDatabaseCount('fatture', 0);
        $this->assertSame('2026-12-08', $scadenza->fresh()->scadenza->toDateString());
    }

    public function test_drafts_have_their_own_filter_and_are_not_solicited(): void
    {
        $this->scadenzaAuto('2026-12-08');
        $this->artisan('scadenze:autorinnova');
        Fattura::factory()->create(['numero' => 'F-SCADUTA', 'scadenza' => '2026-11-01']);
        Fattura::where('bozza', true)->sole()->update(['scadenza' => '2026-11-01']);

        $user = User::factory()->create();

        $this->actingAs($user)
            ->get(route('fatture', ['stato' => 'bozza']))
            ->assertInertia(fn (Assert $page) => $page
                ->has('fatture.data', 1)
                ->where('fatture.data.0.stato', 'bozza'));

        $this->actingAs($user)
            ->get(route('fatture', ['stato' => 'scaduta']))
            ->assertInertia(fn (Assert $page) => $page
                ->has('fatture.data', 1)
                ->where('fatture.data.0.numero', 'F-SCADUTA'));

        $this->actingAs($user)
            ->get(route('dashboard'))
            ->assertInertia(fn (Assert $page) => $page
                ->where('fatture.totale', 2)
                ->where('fatture.righe.0.bozza', true)
                ->where('fatture.righe.0.ritardo', 0)
                ->where('fatture.righe.0.livello', 'attenzione'));
    }
}
