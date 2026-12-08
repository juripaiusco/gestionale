<?php

namespace App\Mail;

use App\Models\Pagamento;
use Illuminate\Bus\Queueable;
use Illuminate\Mail\Mailable;
use Illuminate\Mail\Mailables\Content;
use Illuminate\Mail\Mailables\Envelope;
use Illuminate\Queue\SerializesModels;

/**
 * Conferma al cliente del metodo di pagamento scelto, con le istruzioni.
 */
class PagamentoScelto extends Mailable
{
    use Queueable, SerializesModels;

    /** @param  array{intestatario: string|null, iban: string|null, causale: string}  $bonifico */
    public function __construct(public Pagamento $pagamento, public array $bonifico) {}

    public function envelope(): Envelope
    {
        return new Envelope(
            subject: 'Rinnovo '.$this->pagamento->scadenza->nome.': istruzioni di pagamento',
        );
    }

    public function content(): Content
    {
        return new Content(
            markdown: 'mail.pagamento-scelto',
            with: [
                'metodo' => config('gestionale.pagamento.metodi')[$this->pagamento->metodo] ?? $this->pagamento->metodo,
            ],
        );
    }
}
