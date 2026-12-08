<?php

namespace App\Mail;

use App\Models\Pagamento;
use App\Models\Scadenza;
use Illuminate\Bus\Queueable;
use Illuminate\Mail\Mailable;
use Illuminate\Mail\Mailables\Content;
use Illuminate\Mail\Mailables\Envelope;
use Illuminate\Queue\SerializesModels;

/**
 * Promemoria al cliente: i suoi servizi stanno per scadere, con il link per scegliere come pagare.
 */
class AvvisoScadenza extends Mailable
{
    use Queueable, SerializesModels;

    public function __construct(public Scadenza $scadenza, public Pagamento $pagamento, public int $giorni) {}

    public function envelope(): Envelope
    {
        return new Envelope(
            subject: $this->giorni === 0
                ? "{$this->scadenza->nome} scade oggi"
                : "{$this->scadenza->nome} scade tra {$this->giorni} giorni",
        );
    }

    public function content(): Content
    {
        return new Content(markdown: 'mail.avviso-scadenza');
    }
}
