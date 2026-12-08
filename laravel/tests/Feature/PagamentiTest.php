<?php

namespace Tests\Feature;

use App\Mail\PagamentoRicevuto;
use App\Mail\PagamentoScelto;
use App\Models\Cliente;
use App\Models\Pagamento;
use App\Models\Scadenza;
use App\Models\ScadenzaRiga;
use App\Models\Servizio;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Mail;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class PagamentiTest extends TestCase
{
    use RefreshDatabase;

    private function scadenzaConRighe(): Scadenza
    {
        $cliente = Cliente::factory()->create(['nome' => 'Rossi srl', 'email' => 'rossi@example.com', 'partita_iva' => '01234567890']);
        $scadenza = Scadenza::factory()->create(['cliente_id' => $cliente->id, 'nome' => 'Sito rossi', 'scadenza' => today()->addDays(10)->toDateString()]);
        $hosting = Servizio::factory()->create(['nome' => 'Hosting interno', 'nome_cliente' => 'Hosting web']);
        ScadenzaRiga::factory()->create(['scadenza_id' => $scadenza->id, 'servizio_id' => $hosting->id, 'riferimento' => 'rossi.it', 'prezzo' => 100]);
        ScadenzaRiga::factory()->create(['scadenza_id' => $scadenza->id, 'prezzo' => 25.5]);

        return $scadenza;
    }

    public function test_public_page_shows_only_what_the_client_needs(): void
    {
        $pagamento = Pagamento::perPeriodoCorrente($this->scadenzaConRighe());

        $this->get($pagamento->link())
            ->assertOk()
            ->assertHeader('X-Robots-Tag', 'noindex, nofollow')
            ->assertHeader('Referrer-Policy', 'no-referrer')
            ->assertInertia(fn (Assert $page) => $page
                ->component('Pagamento/Show')
                ->where('pagamento.cliente', 'Rossi srl')
                ->where('pagamento.righe.0.servizio', 'Hosting web')
                ->where('pagamento.importo', 125.5)
                ->where('pagamento.totale', 153.11)
                ->where('pagamento.metodo', null)
                ->missing('pagamento.email')
                ->missing('pagamento.partita_iva')
                ->where('auth.user', null));
    }

    public function test_unknown_expired_or_malformed_tokens_are_not_found(): void
    {
        $scaduto = Pagamento::factory()->create(['scade_il' => today()->subDay()->toDateString()]);

        $this->get(route('pagamento.show', str_repeat('a', 40)))->assertNotFound();
        $this->get(route('pagamento.show', $scaduto->token))->assertNotFound();
        $this->get('/pagamento/..%2F..%2Fetc')->assertNotFound();
        $this->post(route('pagamento.scegli', $scaduto->token), ['metodo' => 'bonifico'])->assertNotFound();
    }

    public function test_client_chooses_payment_method_once_and_emails_are_sent(): void
    {
        Mail::fake();
        config(['gestionale.email_notifiche' => 'io@example.com']);
        $pagamento = Pagamento::perPeriodoCorrente($this->scadenzaConRighe());

        $this->post(route('pagamento.scegli', $pagamento->token), ['metodo' => 'bonifico'])
            ->assertSessionHasNoErrors();

        $this->assertSame('bonifico', $pagamento->fresh()->metodo);
        Mail::assertSent(PagamentoScelto::class, fn (PagamentoScelto $mail) => $mail->hasTo('rossi@example.com'));
        Mail::assertSent(PagamentoRicevuto::class, fn (PagamentoRicevuto $mail) => $mail->hasTo('io@example.com'));

        $this->post(route('pagamento.scegli', $pagamento->token), ['metodo' => 'bonifico'])
            ->assertSessionHasErrors('metodo');
        Mail::assertSentCount(2);
    }

    public function test_only_configured_methods_are_accepted(): void
    {
        $pagamento = Pagamento::factory()->create();

        $this->post(route('pagamento.scegli', $pagamento->token), ['metodo' => '../../etc/passwd'])
            ->assertSessionHasErrors('metodo');

        $this->assertNull($pagamento->fresh()->metodo);
    }

    public function test_link_is_reused_refreshed_until_chosen_and_renewed_when_expired(): void
    {
        $scadenza = $this->scadenzaConRighe();
        $primo = Pagamento::perPeriodoCorrente($scadenza);

        ScadenzaRiga::factory()->create(['scadenza_id' => $scadenza->id, 'prezzo' => 10]);
        $secondo = Pagamento::perPeriodoCorrente($scadenza);

        $this->assertSame($primo->id, $secondo->id);
        $this->assertSame($primo->token, $secondo->token);
        $this->assertSame('135.50', $secondo->importo);

        $this->travel(50)->days();
        $rinnovato = Pagamento::perPeriodoCorrente($scadenza);

        $this->assertSame($primo->id, $rinnovato->id);
        $this->assertNotSame($primo->token, $rinnovato->token);
        $this->assertTrue($rinnovato->scade_il->gt(today()));
    }

    public function test_choice_marks_the_current_period_as_paid(): void
    {
        $scadenza = $this->scadenzaConRighe();
        $pagamento = Pagamento::perPeriodoCorrente($scadenza);

        $this->assertFalse($scadenza->pagataPerPeriodoCorrente());

        $pagamento->update(['metodo' => 'bonifico', 'scelto_il' => now()]);

        $this->assertTrue($scadenza->pagataPerPeriodoCorrente());
        $scadenza->rinnova();
        $this->assertFalse($scadenza->fresh()->pagataPerPeriodoCorrente());
    }

    public function test_admin_prepares_the_link_and_guests_cannot(): void
    {
        $scadenza = $this->scadenzaConRighe();

        $this->post(route('scadenze.link-pagamento', $scadenza))->assertRedirect(route('login'));
        $this->assertSame(0, Pagamento::count());

        $this->actingAs(User::factory()->create())
            ->post(route('scadenze.link-pagamento', $scadenza))
            ->assertSessionHasNoErrors();

        $this->actingAs(User::factory()->create())
            ->get(route('scadenze.edit', $scadenza))
            ->assertInertia(fn (Assert $page) => $page
                ->where('scadenza.pagamento.link', Pagamento::sole()->link())
                ->where('scadenza.pagamento.metodo', null));
    }

    public function test_public_routes_are_rate_limited(): void
    {
        foreach (range(1, 20) as $i) {
            $this->get(route('pagamento.show', str_repeat('b', 40)))->assertNotFound();
        }

        $this->get(route('pagamento.show', str_repeat('b', 40)))->assertTooManyRequests();
    }
}
