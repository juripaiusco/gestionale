<x-mail::message>
# Pagamento scelto

**{{ $pagamento->scadenza->cliente->nome }}** ha scelto **{{ $metodo }}** per il rinnovo di **{{ $pagamento->scadenza->nome }}** (scadenza {{ $pagamento->scadenza_al->format('d/m/Y') }}).

Totale: **{{ number_format($pagamento->totale(), 2, ',', '.') }} €** (imponibile {{ number_format((float) $pagamento->importo, 2, ',', '.') }} €).

<x-mail::button :url="$link">
Apri la scadenza
</x-mail::button>
</x-mail::message>
