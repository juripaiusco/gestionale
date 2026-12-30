/* Generatore dell'usura «vernice scheggiata» (gira nel browser, restituisce un canvas).
   Produce un'immagine a 9 sezioni per border-image: angoli da 60px, lati periodici da 240px,
   così il disegno prosegue senza giunte dagli angoli ai lati e si ripete a ogni misura.
   Livelli, dal fuori al dentro: spigolo lucidato, metallo graffiato, ruggine nei punti
   profondi, labbro della vernice con ombra in alto a sinistra e luce in basso a destra. */
window.generaUsura = function ({ seme = 7, forma = 'raggio', misura = 20, forza = 1, scala = 2 } = {}) {
  const ANG = 60, LATO = 240, TOT = ANG * 2 + LATO, N = TOT * scala;
  const hash = (x, y, s) => {
    let h = Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ Math.imul(s + seme * 101, 1274126177);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  };
  const mod = (a, n) => ((a % n) + n) % n;
  const liscio = (t) => t * t * t * (t * (t * 6 - 15) + 10);
  /* rumore di valore periodico su LATO: cicli = celle per periodo */
  const rumore = (x, y, cicli, s) => {
    const u = (x / LATO) * cicli, v = (y / LATO) * cicli;
    const i = Math.floor(u), j = Math.floor(v), a = liscio(u - i), b = liscio(v - j);
    const p = (m, n) => hash(mod(m, cicli), mod(n, cicli), s);
    return (p(i, j) * (1 - a) + p(i + 1, j) * a) * (1 - b) + (p(i, j + 1) * (1 - a) + p(i + 1, j + 1) * a) * b;
  };
  const fbm = (x, y, cicli, s, ott = 4) => {
    let t = 0, amp = .5, tot = 0;
    for (let o = 0; o < ott; o++) { t += rumore(x, y, cicli << o, s + o * 17) * amp; tot += amp; amp *= .55; }
    return t / tot;
  };
  const gradino = (a, b, t) => { const k = Math.min(1, Math.max(0, (t - a) / (b - a))); return k * k * (3 - 2 * k); };
  /* distanza dal bordo verso l'interno: rettangolo con angoli tondi o smussati a 45° */
  const distanza = (x, y) => {
    const dx = Math.min(x, TOT - x), dy = Math.min(y, TOT - y), base = Math.min(dx, dy);
    if (forma === 'smusso') return Math.min(base, (dx + dy - misura) / Math.SQRT2);
    if (dx < misura && dy < misura) return misura - Math.hypot(misura - dx, misura - dy);
    return base;
  };
  /* profondità della scheggia: > 0 vernice saltata */
  const scheggia = (x, y) => {
    const d = distanza(x, y);
    if (d < 0 || d > 34) return -9;
    const dx = Math.min(x, TOT - x), dy = Math.min(y, TOT - y);
    const angolo = 1 - gradino(18, 58, Math.hypot(dx, dy));
    const zona = gradino(.50, .68, fbm(x, y, 5, 3, 2));
    const grana = fbm(x, y, 22, 40, 5);
    const larg = (.8 + zona * 4.2 + angolo * 4.6 * (.35 + fbm(x, y, 9, 71, 2))) * forza;
    const bordo = larg * (grana * 2.5 - .45) - d;
    /* sbeccature isolate, sempre vicine allo spigolo */
    const punto = (fbm(x, y, 34, 90, 3) - (.70 - .03 * forza)) * 30 - (1 - (1 - gradino(3, 11 + 5 * forza, d)) * gradino(.3, .6, zona + angolo + .12)) * 12;
    return Math.max(bordo, punto);
  };
  const cv = document.createElement('canvas');
  cv.width = cv.height = N;
  const cx = cv.getContext('2d'), img = cx.createImageData(N, N), px = img.data;
  const mesc = (a, b, t) => a.map((c, i) => c + (b[i] - c) * t);
  const METALLO = [150, 146, 137], LUCIDO = [206, 202, 192], SCURO = [74, 69, 62];
  const RUGG = [142, 76, 38], RUGG_S = [78, 40, 22];
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
    const x = (i + .5) / scala, y = (j + .5) / scala;
    if (distanza(x, y) < 0 || distanza(x, y) > 34) continue;
    const v = scheggia(x, y), k = (j * N + i) * 4;
    const e = .9, gx = scheggia(x + e, y) - scheggia(x - e, y), gy = scheggia(x, y + e) - scheggia(x, y - e);
    const luce = Math.max(-1, Math.min(1, (gx + gy) / 5));      /* > 0: labbro in alto a sinistra */
    if (v <= 0) {
      /* labbro di vernice sollevata attorno alla scheggia */
      const a = gradino(-1.3, 0, v);
      if (a <= 0) continue;
      const c = luce > 0 ? [255, 252, 244] : [38, 30, 22];
      px[k] = c[0]; px[k + 1] = c[1]; px[k + 2] = c[2]; px[k + 3] = a * (.16 + .34 * Math.abs(luce)) * 255;
      continue;
    }
    const spazz = rumore(x * 1 + y * 6, y * 6 - x, 60, 130);
    let c = mesc(METALLO, spazz > .5 ? LUCIDO : SCURO, Math.abs(spazz - .5) * 1.1);
    const d = distanza(x, y);
    c = mesc(c, LUCIDO, (1 - gradino(.4, 1.8, d)) * .65);        /* spigolo lucidato */
    const rug = gradino(.50, .62, fbm(x, y, 13, 200, 4)) * gradino(.8, 2.6, v);
    c = mesc(c, mesc(RUGG, RUGG_S, gradino(.35, .7, fbm(x, y, 40, 230, 3))), rug * .94);
    if (v < 1.5) c = luce > 0 ? mesc(c, [34, 27, 20], (1 - v / 1.5) * .72 * luce) : mesc(c, [236, 231, 220], (1 - v / 1.5) * .5 * -luce);
    px[k] = c[0]; px[k + 1] = c[1]; px[k + 2] = c[2]; px[k + 3] = gradino(0, .5, v) * 255;
  }
  cx.putImageData(img, 0, 0);
  return cv;
};
