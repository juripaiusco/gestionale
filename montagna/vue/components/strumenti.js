/*
 * Disegno degli strumenti: stampa e ago del quadrante, rulli del contatore.
 * Le foto (ghiera, vetro, valvole, LED, tubo) stanno in img/strumenti/ e le mette il CSS.
 * Gemello del blocco «strumenti» in js/montagna.js: se cambi uno, cambia l'altro.
 */
export const NUM = new Intl.NumberFormat('it-IT', { maximumFractionDigits: 2 });

/* Contenuto dell'svg. Passo «tondo» che divide la scala in 4-6 parti, con cinque tacche fini per parte;
   numeri fuori dall'arco, come sui voltmetri da pannello: l'ago non li copre mai. */
export function quadrante(max, redzone) {
    const grezzo = max / 5, base = 10 ** Math.floor(Math.log10(grezzo));
    const passo = [1, 2, 2.5, 5, 10].map((k) => k * base).find((k) => k >= grezzo * 0.99);
    const numeri = Array.from({ length: Math.floor(max / passo + 1e-6) + 1 }, (_, i) => NUM.format(i * passo));
    const ang = (v) => ((v / max) * 240 - 120) * Math.PI / 180;
    const pt = (v, d) => [100 + d * Math.sin(ang(v)), 100 - d * Math.cos(ang(v))].map((n) => n.toFixed(2));
    /* ingombro del numero verso il centro: ognuno tocca lo stesso cerchio esterno (84), la scala parte sotto il più largo */
    const mezzo = (t, i) => Math.abs(Math.sin(ang(i * passo))) * t.length * 4.1 + Math.abs(Math.cos(ang(i * passo))) * 5.3;
    const r = Math.min(...numeri.map((t, i) => 84 - 2 * mezzo(t, i))) - 2.5, punta = 104 - r;
    const arco = (a, b, d) => `M${pt(a, d)}A${d},${d} 0 ${((b - a) / max) * 240 > 180 ? 1 : 0} 1 ${pt(b, d)}`;
    const tacche = (quali, da, a) => Array.from({ length: Math.floor((max / passo) * 5 + 1e-6) + 1 }, (_, i) => i).filter((i) => (i % 5 === 0) === quali)
        .map((i) => `M${pt((i * passo) / 5, da)}L${pt((i * passo) / 5, a)}`).join('');
    return '<g class="ui-gauge-print">'
        + (redzone < 1 ? `<path class="ui-gauge-red" d="${arco(max * redzone, max, r - 4.4)}"/>` : '')
        + `<path class="ui-gauge-scale" d="${arco(0, max, r)}"/><path class="ui-gauge-ticks" d="${tacche(false, r, r - 6.5)}"/><path class="ui-gauge-ticks is-major" d="${tacche(true, r + 0.5, r - 10)}"/>`
        + numeri.map((t, i) => { const [x, y] = pt(i * passo, 84 - mezzo(t, i)); return `<text x="${x}" y="${y}">${t}</text>`; }).join('') + '</g>'
        /* ombra ferma dalla parte della luce, poi l'ago a due facce con il contrappeso */
        + `<g class="ui-gauge-cast"><path class="ui-gauge-needle" d="M100,${punta}L102.5,92L102,115A4.4,4.4 0 1 1 98,115L97.5,92Z"/></g>`
        + `<g class="ui-gauge-needle"><path class="is-left" d="M100,${punta}L97.4,92L98,115A4.4,4.4 0 0 0 100,123.3Z"/><path class="is-right" d="M100,${punta}L102.6,92L102,115A4.4,4.4 0 0 1 100,123.3Z"/></g>`;
}

/** Rulli del contatore, in numero fisso con gli zeri davanti: bastano fino al doppio del massimo.
    I decimali stanno su rullo chiaro; se il valore ne ha di più si aggiunge un rullo, non si arrotonda. */
export function contatore(value, max, decimali) {
    const testo = new Intl.NumberFormat('it-IT', { minimumIntegerDigits: String(Math.trunc(max * 2)).length, minimumFractionDigits: decimali, maximumFractionDigits: Math.max(decimali, 2), useGrouping: false }).format(value);
    const virgola = testo.indexOf(',');
    return [...testo].map((c, i) => ({ c, tipo: c === ',' ? 'is-comma' : virgola >= 0 && i > virgola ? 'is-dec' : '' }));
}
