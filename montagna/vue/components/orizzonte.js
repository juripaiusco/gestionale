/*
 * Geometria dell'orizzonte: cime e valli hanno la stessa pendenza e la stessa scala in euro,
 * così le altezze si confrontano a occhio. Solo funzioni pure: il disegno è in UiOrizzonte.vue.
 */
export const GIORNO = 864e5;

/** Data locale da 'YYYY-MM-DD' (mai new Date(stringa): passerebbe da UTC). */
export function daIso(testo) {
    if (!testo) {
        return null;
    }
    const [y, m, d] = String(testo).slice(0, 10).split('-').map(Number);
    return new Date(y, m - 1, d);
}

/** Tre sagome che si alternano: [posizione da -1 a 1, quota da 0 a 1]. */
const sagoma = (k) => {
    const q = [0.1, -0.07, 0.05][k % 3];
    return [[-1, 0], [-0.62, 0.34 + q], [-0.4, 0.52 + q], [0, 1], [0.34, 0.6 - q], [0.58, 0.46 - q], [1, 0]];
};
const mezza = (h) => Math.max(h * 1.15, 5);

/** Tracciato di una cima (verso -1) o di una valle (verso 1) alta `h`, appoggiata su `base`. */
export function profilo(x, base, h, k = 0, verso = -1) {
    return `M${sagoma(k).map(([t, y]) => `${x + mezza(h) * t},${base + verso * h * y}`).join('L')}Z`;
}

/** Altezza della cima `m` ({ X, a, i }) nel punto `x`. */
function altezza(m, x) {
    const t = (x - m.X) / mezza(m.a);
    const p = sagoma(m.i);
    const i = p.findIndex(([a]) => a >= t);
    if (t <= -1 || i < 1) {
        return 0;
    }
    const [a, ya] = p[i - 1];
    const [c, yc] = p[i];
    return m.a * (ya + ((yc - ya) * (t - a)) / (c - a));
}

/**
 * Posto delle cifre sopra le cime: ognuna parte sopra la sua, prova a scostarsi di lato e tiene
 * il posto più vicino libero da altre cime, da altre cifre e dalla linea di oggi.
 */
export function cartelli(cime, xOggi, larghezza) {
    const posti = [];
    [...cime].sort((p, q) => q.a - p.a).forEach((m) => {
        const w = m.testo.length * 7.9;
        const prove = [0, -0.2, 0.2, -0.4, 0.4].map((k) => {
            const x0 = m.X + (k - 0.5) * w;
            const x1 = x0 + w;
            let su = m.a;
            for (let x = x0 - 3; x <= x1 + 3; x += 3) {
                cime.forEach((q) => {
                    su = Math.max(su, altezza(q, x));
                });
            }
            while (posti.some((p) => x0 < p.x1 + 5 && x1 > p.x0 - 5 && Math.abs(su - p.su) < 17)) {
                su += 3;
            }
            const filo = cime.some((q) => q !== m && q.a < su && q.X > x0 - 4 && q.X < x1 + 4)
                || posti.some((p) => m.X > p.x0 - 4 && m.X < p.x1 + 4 && su > p.su);
            const costo = su - m.a + Math.abs(k) * 8
                + (filo ? 30 : 0)
                + (x0 - 3 < xOggi && x1 + 3 > xOggi ? 40 : 0)
                + (x0 < 0 || x1 > larghezza ? 999 : 0);
            return { ...m, x0, x1, su, costo };
        });
        posti.push(prove.sort((p, q) => p.costo - q.costo)[0]);
    });
    return posti;
}

/** Limite della neve di una cima: una linea spezzata, uguale per tutte le altezze. */
export function neve(x, y) {
    let d = `M${x - 260},-5L${x - 260},${y}`;
    for (let k = 0; k <= 26; k++) {
        d += `L${x - 260 + k * 20},${y + (k % 2 ? 11 : -4) + (k % 3) * 3}`;
    }
    return `${d}L${x + 260},-5Z`;
}

/** Date sull'asse: ogni metà mese se c'è posto, altrimenti ogni 1, 2, 3, 6 o 12 mesi. */
export function dateAsse(da, a, pixelPerGiorno) {
    const date = [];
    if (pixelPerGiorno * 14 >= 58) {
        for (let y = da.getFullYear(), m = da.getMonth(); new Date(y, m, 1) < a; m++) {
            date.push(new Date(y, m, 1), new Date(y, m, 15));
        }
    } else {
        const passo = [1, 2, 3, 6].find((n) => pixelPerGiorno * 28 * n >= 58) ?? 12;
        for (let m = da.getMonth() - (da.getMonth() % passo); new Date(da.getFullYear(), m, 1) < a; m += passo) {
            date.push(new Date(da.getFullYear(), m, 1));
        }
    }
    return date.filter((d) => d > da && d < a);
}

/** Le cifre delle valli stanno su due righe: prima le uscite più alte. Restituisce uscita → riga. */
export function righeValli(valli, larghezza) {
    const righe = [[], []];
    const posto = new Map();
    [...valli].sort((a, b) => b.importo - a.importo).forEach((v) => {
        const w = (v.testo.length * 7.4) / 2 + 3;
        const n = righe.findIndex((r) => v.X + w <= larghezza + 4 && r.every(([a, b]) => v.X + w < a || v.X - w > b));
        if (n >= 0) {
            righe[n].push([v.X - w, v.X + w]);
            posto.set(v, n);
        }
    });
    return posto;
}
