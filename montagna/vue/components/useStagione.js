/*
 * Stagione della palette (css/stagioni.css). Senza data-ui-stagione su <html> vale quella di oggi.
 * Gemello di Montagna.setStagione() in js/montagna.js.
 */
const STAGIONI = ['inverno', 'primavera', 'estate', 'autunno'];

/** Stagione di una data: dal primo giorno di dicembre, marzo, giugno e settembre. */
export function stagioneDi(data = new Date()) {
    return STAGIONI[Math.floor(((new Date(data).getMonth() + 1) % 12) / 3)];
}

/** Accetta un nome, una data (es. il periodo che si sta filtrando) o null = oggi. */
export function setStagione(stagione = null) {
    document.documentElement.dataset.uiStagione = STAGIONI.includes(stagione) ? stagione : stagioneDi(stagione ?? undefined);
}

if (typeof document !== 'undefined' && !document.documentElement.dataset.uiStagione) {
    setStagione();
}
