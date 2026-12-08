<?php

namespace App\Mail;

use App\Models\Pagamento;
use Illuminate\Bus\Queueable;
use Illuminate\Mail\Mailable;
use Illuminate\Mail\Mailables\Content;
use Illuminate\Mail\Mailables\Envelope;
use Illuminate\Queue\SerializesModels;

/**
 * Notifica interna: un cliente ha scelto come pagare un rinnovo.
 */
class PagamentoRicevuto extends Mailable
{
    use Queueable, SerializesModels;

    public function __construct(public Pagamento $pagamento) {}

    public function envelope(): Envelope
    {
        return new Envelope(
            subject: $this->pagamento->scadenza->cliente->nome.' ha scelto come pagare '.$this->pagamento->scadenza->nome,
        );
    }

    public function content(): Content
    {
        return new Content(
            markdown: 'mail.pagamento-ricevuto',
            with: [
                'metodo' => config('gestionale.pagamento.metodi')[$this->pagamento->metodo] ?? $this->pagamento->metodo,
                'link' => route('scadenze.edit', $this->pagamento->scadenza_id),
            ],
        );
    }
}
