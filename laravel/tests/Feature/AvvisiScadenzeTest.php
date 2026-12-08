<?php

namespace Tests\Feature;

use App\Mail\AvvisoScadenza;
use App\Models\Cliente;
use App\Models\Pagamento;
use App\Models\Scadenza;
use App\Models\ScadenzaRiga;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Mail;
use RuntimeException;
use Tests\TestCase;

class AvvisiScadenzeTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();

        Mail::fake();
        $this->travelTo('2026-12-08 08:00');
    }

    private function scadenzaTra(int $giorni, array $attributi = []): Scadenza
    {
        $cliente = Cliente::factory()->create(['email' => 'cliente@example.com']);
        $scadenza = Scadenza::factory()->create([
            'cliente_id' => $cliente->id,
            'scadenza' => today()->addDays($giorni)->toDateString(),
            ...$attributi,
        ]);
        ScadenzaRiga::factory()->create(['scadenza_id' => $scadenza->id, 'prezzo' => 100]);

        return $scadenza;
    }

    public function test_sends_one_reminder_per_threshold_with_payment_link(): void
    {
        $scadenza = $this->scadenzaTra(30);

        $this->artisan('scadenze:avvisi')->assertSuccessful();
        $this->artisan('scadenze:avvisi')->assertSuccessful();

        Mail::assertSent(AvvisoScadenza::class, 1);
        Mail::assertSent(AvvisoScadenza::class, fn (AvvisoScadenza $mail) => $mail->hasTo('cliente@example.com')
            && $mail->giorni === 30
            && $mail->pagamento->scadenza_id === $scadenza->id);
        $this->assertDatabaseHas('scadenza_avvisi', ['scadenza_id' => $scadenza->id, 'soglia' => 30]);
    }

    public function test_after_missed_days_only_the_latest_threshold_is_sent(): void
    {
        $scadenza = $this->scadenzaTra(5);

        $this->artisan('scadenze:avvisi');

        Mail::assertSent(AvvisoScadenza::class, 1);
        $this->assertSame([7], $scadenza->avvisi()->pluck('soglia')->all());
    }

    public function test_each_threshold_is_sent_as_the_due_date_approaches(): void
    {
        $scadenza = $this->scadenzaTra(60);

        foreach ([0, 30, 53, 59, 60] as $giorno) {
            $this->travelTo(today()->setDate(2026, 12, 8)->addDays($giorno)->setTime(8, 0));
            $this->artisan('scadenze:avvisi');
        }

        $this->assertSame([60, 30, 7, 0], $scadenza->avvisi()->orderByDesc('soglia')->pluck('soglia')->all());
        Mail::assertSent(AvvisoScadenza::class, 4);
    }

    public function test_skips_far_inactive_opted_out_paid_and_without_email(): void
    {
        $this->scadenzaTra(61);
        $this->scadenzaTra(10, ['attivo' => false]);
        $this->scadenzaTra(10, ['avvisi_email' => false]);
        $this->scadenzaTra(-1);
        $senzaEmail = $this->scadenzaTra(10);
        $senzaEmail->cliente->update(['email' => null]);
        $pagata = $this->scadenzaTra(10);
        Pagamento::perPeriodoCorrente($pagata)->update(['metodo' => 'bonifico', 'scelto_il' => now()]);

        $this->artisan('scadenze:avvisi')->assertSuccessful();

        Mail::assertNothingSent();
    }

    public function test_after_renewal_reminders_start_again_for_the_new_period(): void
    {
        $scadenza = $this->scadenzaTra(0, ['rinnovo' => 'mensile']);
        $this->artisan('scadenze:avvisi');

        $scadenza->rinnova();
        $this->artisan('scadenze:avvisi');

        Mail::assertSent(AvvisoScadenza::class, 2);
    }

    public function test_simulation_sends_nothing(): void
    {
        $this->scadenzaTra(7);

        $this->artisan('scadenze:avvisi --simula')
            ->expectsOutputToContain('Da inviare: 1')
            ->assertSuccessful();

        Mail::assertNothingSent();
        $this->assertDatabaseCount('scadenza_avvisi', 0);
    }

    public function test_failed_send_is_not_recorded_and_is_retried(): void
    {
        $scadenza = $this->scadenzaTra(7);
        Mail::shouldReceive('to')->once()->andThrow(new RuntimeException('SMTP giù'));

        $this->artisan('scadenze:avvisi')->assertSuccessful();

        $this->assertSame(0, $scadenza->avvisi()->count());
    }

    public function test_reminder_mail_renders_rows_total_and_link(): void
    {
        $scadenza = $this->scadenzaTra(7, ['nome' => 'Sito rossi']);
        $pagamento = Pagamento::perPeriodoCorrente($scadenza);

        $mail = new AvvisoScadenza($scadenza, $pagamento, 7);

        $mail->assertHasSubject('Sito rossi scade tra 7 giorni');
        $mail->assertSeeInHtml('122,00 €');
        $mail->assertSeeInHtml($pagamento->link(), false);
    }
}
