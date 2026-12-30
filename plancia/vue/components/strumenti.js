/*
 * Disegno degli strumenti: scala del quadrante, ago e fili delle valvole.
 * Gemello del blocco «strumenti» in js/plancia.js: se cambi uno, cambia l'altro.
 */
export const NUM = new Intl.NumberFormat('it-IT', { maximumFractionDigits: 2 });

/* passo «tondo» che divide la scala in 4-6 parti, con cinque tacche fini per parte.
   I numeri stanno fuori dall'arco, come sui voltmetri da pannello: l'ago non li copre mai.
   Più sono lunghi, più la scala rientra (r) per lasciargli posto. */
export function quadrante(max, redzone) {
    const grezzo = max / 5, base = 10 ** Math.floor(Math.log10(grezzo));
    const passo = [1, 2, 2.5, 5, 10].map((k) => k * base).find((k) => k >= grezzo * 0.99);
    const numeri = Array.from({ length: Math.floor(max / passo + 1e-6) + 1 }, (_, i) => NUM.format(i * passo));
    const r = 88 - 8 * Math.max(...numeri.map((t) => t.length));
    const pt = (v, d) => { const a = ((v / max) * 240 - 120) * Math.PI / 180; return [100 + d * Math.sin(a), 100 - d * Math.cos(a)].map((n) => n.toFixed(2)); };
    const arco = (a, b, d) => `M${pt(a, d)}A${d},${d} 0 ${((b - a) / max) * 240 > 180 ? 1 : 0} 1 ${pt(b, d)}`;
    const tacche = (quali, da, a) => Array.from({ length: Math.floor((max / passo) * 5 + 1e-6) + 1 }, (_, i) => i).filter((i) => (i % 5 === 0) === quali)
        .map((i) => `M${pt((i * passo) / 5, da)}L${pt((i * passo) / 5, a)}`).join('');
    return {
        scala: arco(0, max, r) + arco(0, max, r - 7),
        rossa: redzone < 1 ? arco(max * redzone, max, r - 3.5) : '',
        fini: tacche(false, r, r - 7),
        lunghe: tacche(true, r, r - 10),
        numeri: numeri.map((t, i) => { const [x, y] = pt(i * passo, (r + 96) / 2); return `<text x="${x}" y="${y}">${t}</text>`; }).join(''),
        /* ago a lancia con contrappeso: la punta arriva dentro la scala */
        ago: `M100,${105 - r}L102.8,90L102.4,121Q100,127 97.6,121L97.2,90Z`,
    };
}

/** Cifre delle valvole: un filo per numero, da 0 a 9. */
export const FILI = [
    'M20,6C9,6 7,18 7,32S9,58 20,58S33,46 33,32S31,6 20,6Z', 'M11,15L21,6V58', 'M8,18C8,2 32,2 32,18C32,32 8,42 8,58H33',
    'M8,8H32L18,27C38,26 38,58 19,58C12,58 8,54 7,48', 'M27,58V6L6,42H35', 'M31,6H11L9,29C18,21 34,27 34,42C34,62 10,62 7,48',
    'M29,6C16,14 7,28 7,42C7,63 34,63 34,42C34,25 12,25 8,38', 'M7,6H33L16,58', 'M20,6C6,6 6,29 20,29S34,6 20,6ZM20,29C3,29 3,58 20,58S37,29 20,29Z',
    'M11,58C24,50 33,36 33,22C33,1 6,1 6,22C6,39 28,39 32,26',
];
