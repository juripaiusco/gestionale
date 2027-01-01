// Regole di lettura dei contenitori aperti: margine, rischio, usura. I dati arrivano da DashboardController.
import { euro, ore } from '@/lib/formato';

/** Quota di ore usate oltre la quale il lavoro smette di guadagnare. */
export const PAREGGIO = 0.75;

export const nome = (p) => p.cliente ?? p.codice;
export const lavoro = (p) => p.descrizione || p.codice;
export const quota = (p) => (p.oreVendute ? p.oreUsate / p.oreVendute : 0);
export const aRischio = (p) => ['late', 'risk'].includes(p.stato.chiave);
/** Pacchetti ore senza data: si consumano e si rinnovano, non si consegnano. */
export const aConsumo = (p) => ['pkg', 'renew', 'renew-x'].includes(p.stato.chiave);

/** Euro guadagnati (o persi) rispetto al pareggio; null senza ore vendute o senza importo. */
export const margine = (p) => (p.oreVendute && p.importo !== null ? ((PAREGGIO * p.oreVendute - p.oreUsate) * p.importo) / p.oreVendute : null);
export const inPerdita = (p) => (margine(p) ?? 0) < 0;

export function testoOre(p) {
    if (p.oreResidue === null) {
        return `${ore(p.oreUsate)} registrate`;
    }
    return p.oreResidue < 0 ? `Superate di ${ore(-p.oreResidue)}` : `Restano ${ore(p.oreResidue)}`;
}

export function testoMargine(p) {
    const m = margine(p);
    if (m === null) {
        return testoOre(p);
    }
    return m < 0 ? `In perdita di ${euro(-m)}` : `Margine ${euro(m)}`;
}

/** Un pacchetto a consumo oltre il pareggio va rinnovato, prima si dice quante ore mancano. */
export function testoRinnovo(p) {
    if (!p.oreVendute) {
        return 'Ore vendute da inserire';
    }
    return quota(p) >= PAREGGIO ? p.stato.etichetta : `Rinnovo tra ${ore(PAREGGIO * p.oreVendute - p.oreUsate)}`;
}

export const tintaOre = (p) => (quota(p) > PAREGGIO ? 'var(--ui-danger)' : quota(p) > 0.5 ? 'var(--ui-fg)' : 'var(--ui-roccia-scura)');

/**
 * Ruggine della prossima consegna, da 0 a 4: nessuna finché il progetto è in linea.
 * Cresce con la data o con le ore usate e vale il peggiore dei due.
 */
export function usura(p) {
    const { giorni, chiave } = p.stato;
    const perData = giorni < -7 ? 4 : giorni < 0 ? 3 : giorni <= 3 ? 2 : giorni <= 7 ? 1 : 0;
    const q = quota(p);
    const perOre = q > 1 ? 3 : q > 0.9 ? 2 : q > PAREGGIO ? 1 : 0;
    return Math.max(perData, perOre, chiave === 'risk' ? 1 : 0);
}
