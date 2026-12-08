<?php

/*
 * Impostazioni di dominio del gestionale.
 */
return [

    /* Aliquota IVA proposta per le nuove fatture, in percentuale. */
    'iva' => (float) env('GESTIONALE_IVA', 22),

    /* Dove arrivano le notifiche interne (pagamenti scelti dai clienti, ...). */
    'email_notifiche' => env('GESTIONALE_EMAIL_NOTIFICHE', env('MAIL_FROM_ADDRESS')),

    'avvisi' => [
        /* Giorni prima della scadenza in cui il cliente riceve un promemoria (uno per soglia). */
        'soglie' => [60, 30, 7, 0],
    ],

    'pagamento' => [
        /* Giorni dopo la scadenza in cui il link di pagamento resta valido. */
        'validita_giorni' => 30,

        /* Metodi che il cliente può scegliere dal link (chiave => etichetta). */
        'metodi' => [
            'bonifico' => 'Bonifico bancario',
        ],

        'bonifico' => [
            'intestatario' => env('GESTIONALE_BONIFICO_INTESTATARIO'),
            'iban' => env('GESTIONALE_BONIFICO_IBAN'),
        ],
    ],

];
