<x-mail::message>
# Buongiorno, {{ $scadenza->cliente->nome }}

@if ($giorni === 0)
I servizi di **{{ $scadenza->nome }}** scadono **oggi** ({{ $scadenza->scadenza->format('d/m/Y') }}).
@else
I servizi di **{{ $scadenza->nome }}** scadono il **{{ $scadenza->scadenza->format('d/m/Y') }}**, tra {{ $giorni }} giorni.
@endif

<x-mail::table>
| Servizio | Riferimento | Importo |
|:--|:--|--:|
@foreach ($pagamento->righe as $riga)
| {{ $riga['servizio'] }} | {{ $riga['riferimento'] ?? '' }} | {{ number_format($riga['prezzo'], 2, ',', '.') }} € |
@endforeach
| **Totale IVA {{ rtrim(rtrim(number_format((float) $pagamento->aliquota_iva, 2, ',', ''), '0'), ',') }}% inclusa** | | **{{ number_format($pagamento->totale(), 2, ',', '.') }} €** |
</x-mail::table>

Per rinnovare scegli come pagare:

<x-mail::button :url="$pagamento->link()">
Rinnova
</x-mail::button>

Se hai già provveduto, ignora questo messaggio.

Grazie,<br>
{{ config('app.name') }}
</x-mail::message>
