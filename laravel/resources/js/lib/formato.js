// Numeri e date come si leggono nel gestionale: euro interi, ore con al più due decimali, date brevi.
const GIORNO = 864e5;

/** 'YYYY-MM-DD' → data locale. */
export function daIso(testo) {
    if (!testo) {
        return null;
    }
    const [y, m, d] = testo.slice(0, 10).split('-').map(Number);
    return new Date(y, m - 1, d);
}

export const giornoBreve = (data) => data.toLocaleDateString('it-IT', { day: 'numeric', month: 'short' });

/** Giorni da oggi a una data, negativi se è passata. */
export const giorniTra = (oggi, data) => Math.round((data - oggi) / GIORNO);

/** Intero con il punto delle migliaia, anche sotto le cinque cifre. */
export const intero = (n) => `${n < 0 ? '−' : ''}${Math.round(Math.abs(n)).toLocaleString('it-IT', { useGrouping: 'always' })}`;
export const euro = (n) => `${intero(n)} €`;

export const numeroOre = (n) => (Math.round(n * 100) / 100).toLocaleString('it-IT').replace('-', '−');
export const ore = (n) => `${numeroOre(n)} h`;

export const plurale = (n, uno, molti) => `${n} ${n === 1 ? uno : molti}`;

/** Quanto manca, in parole. */
export function quando(giorni) {
    if (giorni < -1) {
        return `in ritardo di ${-giorni} giorni`;
    }
    return { '-1': 'in ritardo da ieri', 0: 'oggi', 1: 'domani' }[giorni] ?? `tra ${giorni} giorni`;
}
