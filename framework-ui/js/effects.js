/* ==========================================================================
   framework-ui · effects.js — superfici d'acqua in WebGL2 (opzionale)
   Uso:
     <canvas class="ui-water" data-ui-water="ripple" data-cx=".68" data-cy=".58"></canvas>
     <canvas data-ui-water="liquid" data-cx=".86" data-cy=".4"></canvas>
   oppure FrameworkUI.water(canvas, { mode:'ripple', cx:.6, cy:.5, scale:1 }).
   Il canvas disegna il colore di --ui-bg ai bordi, quindi si fonde con la
   pagina. Si mette in pausa fuori dallo schermo e rispetta
   prefers-reduced-motion (anche se cambia a pagina aperta). Senza WebGL2,
   o se il contesto si perde, non disegna nulla e la pagina resta intatta.
   water() restituisce { drop, set, destroy }: chiama destroy() quando il
   canvas viene rimosso (in Vue lo fa UiWater).
   "ripple": increspatura in prospettiva ricostruita dai fotogrammi del
   riferimento (anelli che si allargano, una goccia ogni 3 secondi).
   "liquid": superficie vista dall'alto con anelli deformati (pannello CTA).
   ========================================================================== */
(function (global) {
  'use strict';
  if (typeof document === 'undefined' || global.FrameworkUI?.water) return; // SSR o già caricato
  const K = [-1.57,5.36,9.31,-0.23,0.01,3.8,-2.3,-1.54,0.93,-0.46,-2.71,-1.36,0.08,1.49,2.46,-2.94,0.34,8.66,-20.68,-21.08,-20.32,-20.85,-20.01,-17.64,4.7,3.99,4,7.23,6.5,5.8,0.59,4.03,3.15,11.07,9.48,11.38,6.74,5.96,4.95,5.42,4.53,6.35,-5.83,-3.8,-4.17,-13.17,-10.24,-5.72,-1.98,-1.42,-4.01,-1.69,-1.78,-2.51,3.4,5.22,3.25,-1.99,-3.68,-5.16,-9.51,-1.88,-2.18,-7,-7.34,-4.72,-2.87,-4.19,-3.7,-10.73,-10.61,-8.8,-6.49,-4.78,-7.72,-7.34,-8.95,-9.33,-27.08,-26.67,-25.29,-22.55,-21.87,-18.7,-2.58,-1.98,-3.52,2.53,0.77,0.2,-0.41,1.82,3.48,-3.76,-4.3,-1.35,-3.64,-4.26,-4.21,1.76,0.67,2.13,-3.03,-1.6,-2.53,-10.2,-9.53,-2.88,11.55,13.63,13.17,9.81,9.48,8.32,0.57,2.13,2.8,1.43,-0.58,0.01,1.38,2.86,3.31,-13.65,-10.53,-7.11,-15.16,-14.15,-12.88,-1.38,-0.15,1.25,-0.77,-0.8,-0.52,-4.79,-4.24,-3.69,-1.8,-2.53,-4.76,-0.63,-1.69,-3.27,1.3,1.1,-0.59,0.26,-0.75,-1.65,-4.12,-2.47,-4.63,0.83,0.5,-0.61,1.82,1.81,1.39,-3.84,-3.86,-3.68,-2.1,-0.64,-0.59,-0.35,-1.14,-1.84,-16.48,-17.54,-17.27,-13.55,-14.25,-13.39,-1.46,-1.7,-1.94,-0.23,-0.05,-1.22,0.06,0.85,0.39,-4.68,-4.22,-3.55,-4.3,-3.78,-3.33,-0.55,-0.16,0.3,-0.97,-0.3,-0.08,-5.72,-6.15,-3.27,6.19,4.85,6.01,5.13,4.22,4.26,1.64,1.26,1.47,-3.56,-4.04,-3.59,-3.02,-2.39,-2.18,-14.11,-13.36,-13.57,-13.82,-12.76,-13.66,-1.35,-1.21,-1.56,-1.11,-1.57,-1.79,2.33,1.65,2.51,-0.65,-2.26,-2.52,-0.22,-1.41,-1.91,-0.61,-1.36,-1.14,2.22,2.25,2.02,-4.16,-3.72,-4.35,2.64,2.37,1.61,1.18,1.64,1.1,0.44,0.48,0.49,-2.24,-1.95,-1.52,0.08,0.05,-1.23,-8.27,-7.82,-7.87,-6.97,-7.21,-6.28,0.41,0.93,0.55,0.17,0.22,-0.17,1.97,2.05,1.79,-2.24,-2.59,-1.95,-2.27,-1.7,-1.71,-1.42,-1.56,-1.76,2.02,2.66,2.59,-5.59,-5.23,-4.77,3.68,3.87,4.21,3.9,3.38,3.58,1.82,3.04,2.6,-5.11,-3.84,-3.96,-1.32,-1.53,-0.76,-10.71,-11.46,-11.49,-8.91,-9.14,-9.97,-0.19,-0.82,-0.66,-1.08,-1.25,-1.34,4.17,3.62,3.82,-1.71,-1.5,-2.15,-0.49,-0.61,-0.62,-2.05,-2.34,-2.07,3.64,3.09,3.34,-3.77,-4.12,-4.06,1.94,1.36,0.53,-0.42,-0.82,-1.38,3.71,2.88,2.87,-3.27,-3.48,-3.06,-0.46,-0.37,-1.09,-2.95,-2.85,-2.49,-2.1,-1.87,-1.31,2.09,2.46,2.09,0.18,0.21,-0.15,2.83,2.98,3.02,-1.69,-1.37,-1.44,-2.09,-1.76,-2.1,-1.6,-1.33,-1.74,3.15,3.48,3.65,-4.68,-4.89,-4.83,2.7,3.24,3.77,4.06,4.69,4.97,1.64,1.95,1.98,-4.61,-4.53,-4.57,1.51,1.49,1.89,-3.92,-3.65,-3.85,-2.19,-2.09,-2.35,0.68,0.54,0.85,1.11,0.97,1.09,3.64,2.67,2.61,-1.98,-2.25,-2.56,-1.87,-1.79,-1.73,1.75,1.14,1.17,2.88,2.25,2.36,-1.98,-2.59,-2.69,2.58,2.3,1.92,1.19,1.17,0.91,-1.93,-2.35,-2.55,-2.21,-2.36,-2.29,-2.17,-2.22,-2.28,2.91,2.52,2.79,3.58,3.31,3.49,1.76,1.73,1.73,-2.04,-2.08,-2.09];
  const VS = `#version 300 es
in vec2 p; void main(){ gl_Position = vec4(p, 0., 1.); }`;
  const FS_RIPPLE = `#version 300 es
precision highp float;
uniform sampler2D uK; uniform vec2 uBuf, uCss, uCen; uniform vec3 uBg; uniform float uScale, uPh, uGain;
out vec4 o;
void main(){
  vec2 css = vec2(gl_FragCoord.x, uBuf.y - gl_FragCoord.y) * uCss / uBuf;
  vec2 d = (css - uCen) / uScale * .475;
  float s = sin(.5366), c = cos(.5366), F = 1284.4;
  float sx = d.x, sy = -d.y;
  float den = max(s - sy*c/F, 1e-3);
  float Z = -sy/den, X = sx*(1. - Z*c/F);
  float r = length(vec2(X, Z)) + 1e-4;
  if (r > 345.) { o = vec4(uBg/255., 1.); return; }
  float al = atan(Z, X);
  float ph = 6.2831853/61.29*r - uPh;
  float g = clamp(.5 - .5*cos(ph), 1e-6, 1.);
  float T = pow(g, 1.5), C = 1. - T, Sn = sin(ph);
  float A[5] = float[5](1., cos(al), sin(al), cos(2.*al), sin(2.*al));
  vec3 acc = vec3(0.);
  for (int j = 0; j < 10; j++) {
    float z = (r - float(j)*30.)/22.5; float B = exp(-.5*z*z);
    if (B < 2e-4) continue;
    for (int b = 0; b < 3; b++) {
      float base = (b == 0 ? C : (b == 1 ? T : Sn)) * B;
      for (int k = 0; k < 5; k++) acc += texelFetch(uK, ivec2(j*15 + b*5 + k, 0), 0).rgb * (base*A[k]);
    }
  }
  acc *= uGain; acc.r = min(acc.r, acc.g);
  o = vec4((uBg + acc)/255., 1.);
}`;
  const FS_LIQUID = `#version 300 es
precision highp float;
uniform vec2 uBuf, uCss, uCen; uniform vec3 uBg; uniform float uScale, uPh, uT, uGain;
out vec4 o;
float h21(vec2 p){ p = fract(p*vec2(123.34, 456.21)); p += dot(p, p+45.32); return fract(p.x*p.y); }
float vn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f);
  return mix(mix(h21(i), h21(i+vec2(1,0)), f.x), mix(h21(i+vec2(0,1)), h21(i+vec2(1,1)), f.x), f.y); }
float fbm(vec2 p){ return .6*vn(p) + .3*vn(p*2.07+3.1) + .1*vn(p*4.13-1.7); }
float height(vec2 p){
  vec2 q = (p - uCen) / uScale; q.y *= 1.12;
  vec2 w = vec2(fbm(q*.0042 + vec2(uT*.04, 1.3)), fbm(q*.0042 + vec2(4.7, -uT*.035))) - .5;
  q += w * 135.;
  float r = length(q);
  float A = 14. * exp(-r/215.) * (.55 + .45*smoothstep(10., 70., r));
  return A * cos(6.2831853*r/100. - uPh);
}
void main(){
  vec2 p = vec2(gl_FragCoord.x, uBuf.y - gl_FragCoord.y) * uCss / uBuf;
  float e = 1.5*uScale;
  float h = height(p);
  float hx = height(p + vec2(e, 0.)) - height(p - vec2(e, 0.));
  float hy = height(p + vec2(0., e)) - height(p - vec2(0., e));
  vec3 n = normalize(vec3(-hx/(2.*e)*uScale, hy/(2.*e)*uScale, 1.));
  vec3 L = normalize(vec3(.62, .32, .72));
  float c = (dot(n, L) - L.z) * 105. + h * .55;
  c = (c > 0. ? c * .9 : c) * uGain;
  o = vec4((uBg + vec3(c))/255., 1.);
}`;

  // colore di --ui-bg già risolto dal browser (light-dark() compreso) per l'elemento
  function bgColor(el) {
    const prev = el.style.color;
    el.style.color = 'var(--ui-bg, #e7e6eb)';
    const computed = getComputedStyle(el).color;
    el.style.color = prev;
    const m = computed.match(/[\d.]+/g) || [231, 230, 235];
    const srgb = /color\(srgb/.test(computed);
    return m.slice(0, 3).map((v) => (srgb ? +v * 255 : +v));
  }

  function water(canvas, opts = {}) {
    const mode = opts.mode || canvas.dataset.uiWater || 'ripple';
    const gl = canvas.getContext('webgl2', { antialias: false, premultipliedAlpha: false });
    if (!gl) { canvas.classList.add('is-unsupported'); return null; }
    const sh = (t, s) => { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(x)); return x; };
    const pr = gl.createProgram();
    let vsh, fsh, buf, tex;
    try {
      vsh = sh(gl.VERTEX_SHADER, VS);
      fsh = sh(gl.FRAGMENT_SHADER, mode === 'liquid' ? FS_LIQUID : FS_RIPPLE);
      gl.attachShader(pr, vsh); gl.attachShader(pr, fsh);
      gl.linkProgram(pr);
      if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(pr));
    } catch (err) {
      console.warn('[framework-ui] acqua non disponibile:', err);
      canvas.classList.add('is-unsupported'); return null;
    }
    gl.useProgram(pr);
    buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(pr, 'p'); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    const uloc = {};
    const U = (n) => (n in uloc ? uloc[n] : (uloc[n] = gl.getUniformLocation(pr, n)));
    if (mode !== 'liquid') {
      const n = K.length / 3, data = new Float32Array(n * 4);
      for (let i = 0; i < n; i++) { data[i * 4] = K[i * 3]; data[i * 4 + 1] = K[i * 3 + 1]; data[i * 4 + 2] = K[i * 3 + 2]; }
      tex = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA32F, n, 1, 0, gl.RGBA, gl.FLOAT, data);
      gl.uniform1i(U('uK'), 0);
    }
    const o = {
      cx: +(opts.cx ?? canvas.dataset.cx ?? 0.5), cy: +(opts.cy ?? canvas.dataset.cy ?? 0.5),
      scale: +(opts.scale ?? canvas.dataset.scale ?? 1), period: +(opts.period ?? canvas.dataset.period ?? (mode === 'liquid' ? 3.2 : 3)),
      res: +(opts.resolution ?? 0.5),
    };
    let gain = 1, boostT = -9;
    const layout = () => {
      const r = canvas.getBoundingClientRect();
      const w = Math.max(2, Math.round(r.width * o.res)), h = Math.max(2, Math.round(r.height * o.res));
      if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
      gl.viewport(0, 0, w, h);
      gl.uniform2f(U('uBuf'), w, h); gl.uniform2f(U('uCss'), r.width, r.height);
      gl.uniform2f(U('uCen'), r.width * o.cx, r.height * o.cy);
      gl.uniform1f(U('uScale'), o.scale);
      const bg = bgColor(canvas); gl.uniform3f(U('uBg'), bg[0], bg[1], bg[2]);
    };
    const t0 = performance.now() / 1000;
    const draw = (now) => {
      const t = now / 1000 - t0;
      const b = Math.max(0, 1 - (now / 1000 - boostT) / 1.6);
      gl.uniform1f(U('uPh'), 2 * Math.PI * (t + 1.72) / o.period);
      gl.uniform1f(U('uT'), t);
      gl.uniform1f(U('uGain'), gain * (1 + 0.35 * b * b));
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };
    let vis = false, raf = 0, lost = false;
    const active = () => vis && !lost && !document.hidden && !motion.matches;
    const redraw = () => { if (!lost && !document.hidden) { layout(); draw(performance.now()); } };
    const tick = (now) => { if (!active()) return; draw(now); raf = requestAnimationFrame(tick); };
    const restart = () => { cancelAnimationFrame(raf); if (active()) raf = requestAnimationFrame(tick); else redraw(); };
    const motion = matchMedia('(prefers-reduced-motion: reduce)');
    const scheme = matchMedia('(prefers-color-scheme: dark)');
    redraw();
    const ro = new ResizeObserver(redraw); ro.observe(canvas);
    const mo = new MutationObserver(redraw); mo.observe(document.documentElement, { attributes: true, attributeFilter: ['data-ui-theme'] });
    const io = new IntersectionObserver(([e]) => { vis = e.isIntersecting; restart(); }, { rootMargin: '100px' }); io.observe(canvas);
    scheme.addEventListener('change', redraw);
    motion.addEventListener('change', restart);
    document.addEventListener('visibilitychange', restart);
    // contesto perso (GPU occupata, scheda in background a lungo): il canvas si nasconde senza errori
    const onLost = (e) => { e.preventDefault(); lost = true; cancelAnimationFrame(raf); canvas.classList.remove('is-on'); };
    canvas.addEventListener('webglcontextlost', onLost);
    canvas.classList.add('is-on');
    const destroy = () => {
      cancelAnimationFrame(raf); lost = true;
      ro.disconnect(); mo.disconnect(); io.disconnect();
      scheme.removeEventListener('change', redraw); motion.removeEventListener('change', restart);
      document.removeEventListener('visibilitychange', restart);
      canvas.removeEventListener('webglcontextlost', onLost);
      if (tex) gl.deleteTexture(tex);
      if (buf) gl.deleteBuffer(buf);
      if (vsh) gl.deleteShader(vsh);
      if (fsh) gl.deleteShader(fsh);
      if (pr) gl.deleteProgram(pr);
      gl.getExtension('WEBGL_lose_context')?.loseContext();
      delete canvas._uiWater;
    };
    return { canvas, drop() { boostT = performance.now() / 1000; }, set(v) { Object.assign(o, v); redraw(); }, destroy };
  }

  function initWater(root = document) {
    root.querySelectorAll('canvas[data-ui-water]').forEach((c) => { if (!c._uiWater) c._uiWater = water(c) || true; });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', () => initWater()); else initWater();
  global.FrameworkUI = Object.assign(global.FrameworkUI || {}, { water, initWater });
})(typeof window !== 'undefined' ? window : globalThis);
