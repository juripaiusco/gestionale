<x-mail::message>
# Grazie, {{ $pagamento->scadenza->cliente->nome }}

Hai scelto di pagare il rinnovo di **{{ $pagamento->scadenza->nome }}** (scadenza {{ $pagamento->scadenza_al->format('d/m/Y') }}) con **{{ $metodo }}**.

<x-mail::table>
| Servizio | Riferimento | Importo |
|:--|:--|--:|
@foreach ($pagamento->righe as $riga)
| {{ $riga['servizio'] }} | {{ $riga['riferimento'] ?? '' }} | {{ number_format($riga['prezzo'], 2, ',', '.') }} € |
@endforeach
| **Totale IVA {{ rtrim(rtrim(number_format((float) $pagamento->aliquota_iva, 2, ',', ''), '0'), ',') }}% inclusa** | | **{{ number_format($pagamento->totale(), 2, ',', '.') }} €** |
</x-mail::table>

@if ($pagamento->metodo === 'bonifico')
**Dati per il bonifico**

- Intestatario: {{ $bonifico['intestatario'] ?? '—' }}
- IBAN: {{ $bonifico['iban'] ?? '—' }}
- Causale: {{ $bonifico['causale'] }}
@endif

Grazie,<br>
{{ config('app.name') }}
</x-mail::message>
