// Recorte manual del escudo: arrastrar para mover, deslizar (o rueda) para hacer zoom. Sin ajuste automático.
// Solo PNG/WebP con fondo transparente. Devuelve un PNG 400x400 transparente, o null si se cancela.
const OUT = 400, S = 320;
const okType = f => /^image\/(png|webp)$/.test(f.type) || (!f.type && /\.(png|webp)$/i.test(f.name));
const load = src => new Promise((ok, no) => { const im = new Image(); im.onload = () => ok(im); im.onerror = () => no(new Error('Imagen no válida')); im.src = src; });

// Esquinas transparentes (¿tiene fondo?) y centro de los píxeles visibles (para el botón "Centrar")
function scan(im) {
  const k = Math.min(1, 256 / Math.max(im.naturalWidth, im.naturalHeight)), w = Math.max(1, Math.round(im.naturalWidth * k)), h = Math.max(1, Math.round(im.naturalHeight * k));
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(im, 0, 0, w, h);
  const d = x.getImageData(0, 0, w, h).data, a = (i, y) => d[(y * w + i) * 4 + 3];
  let x0 = w, y0 = h, x1 = -1, y1 = -1;
  for (let y = 0; y < h; y++) for (let i = 0; i < w; i++) if (a(i, y) > 16) { if (i < x0) x0 = i; if (i > x1) x1 = i; if (y < y0) y0 = y; if (y > y1) y1 = y; }
  return { corners: [a(0, 0), a(w - 1, 0), a(0, h - 1), a(w - 1, h - 1)].filter(v => v < 32).length, box: x1 < 0 ? null : { x: (x0 + x1 + 1) / 2 / w, y: (y0 + y1 + 1) / 2 / h } };
}

export async function cropShield(file) {
  if (!okType(file)) throw new Error('Solo se aceptan escudos PNG o WebP sin fondo.');
  const url = URL.createObjectURL(file);
  let im; try { im = await load(url); } catch (e) { URL.revokeObjectURL(url); throw e; }
  const info = scan(im);
  if (!info.box || info.corners < 2) { URL.revokeObjectURL(url); throw new Error('El escudo debe ser PNG/WebP con fondo transparente (sin fondo). Esta imagen tiene fondo.'); }

  return new Promise(res => {
    const iw = im.naturalWidth, ih = im.naturalHeight, k0 = Math.min(S / iw, S / ih) * .9;   // punto de partida: imagen completa; después todo es manual
    let z = 1, ox = 0, oy = 0, drag = null;                                                   // z = zoom, (ox,oy) = desplazamiento del centro de la imagen
    const el = document.createElement('div'); el.className = 'ov crop';
    el.innerHTML = `<div class="bg"></div><div class="mod"><h3>Ajustar escudo</h3><p class="mut">Arrastra para mover y usa el zoom: el escudo debe verse completo y centrado.</p><canvas width="${S}" height="${S}"></canvas><div class="row"><span>➖</span><input type="range" min="25" max="400" value="100" aria-label="Zoom"><span>➕</span></div><p class="err" hidden></p><div class="row"><button class="g" data-c="ctr">Centrar</button><button class="g" data-c="rst">Restablecer</button><span style="flex:1"></span><button class="g" data-c="no">Cancelar</button><button data-c="ok">Guardar</button></div></div>`;
    const cv = el.querySelector('canvas'), g = cv.getContext('2d'), rg = el.querySelector('input'), er = el.querySelector('.err');
    const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
    const draw = (ctx, r, guides) => {
      ctx.clearRect(0, 0, S * r, S * r);
      const w = iw * k0 * z * r, h = ih * k0 * z * r;
      ctx.drawImage(im, (S / 2 + ox) * r - w / 2, (S / 2 + oy) * r - h / 2, w, h);
      if (guides) { ctx.save(); ctx.setLineDash([4, 4]); ctx.strokeStyle = '#ffffff66'; ctx.beginPath(); ctx.moveTo(S / 2, 0); ctx.lineTo(S / 2, S); ctx.moveTo(0, S / 2); ctx.lineTo(S, S / 2); ctx.stroke(); ctx.setLineDash([]); ctx.strokeStyle = '#ffc61a'; ctx.lineWidth = 2; ctx.strokeRect(1, 1, S - 2, S - 2); ctx.restore(); }
    };
    const paint = () => { er.hidden = true; draw(g, 1, true); };
    const close = v => { document.removeEventListener('keydown', key); el.remove(); URL.revokeObjectURL(url); res(v); };
    const key = e => { if (e.key == 'Escape') close(null); };
    cv.onpointerdown = e => { cv.setPointerCapture(e.pointerId); drag = { x: e.clientX, y: e.clientY, ox, oy }; cv.style.cursor = 'grabbing'; };
    cv.onpointermove = e => { if (!drag) return; const r = S / cv.getBoundingClientRect().width; ox = clamp(drag.ox + (e.clientX - drag.x) * r, -S / 2, S / 2); oy = clamp(drag.oy + (e.clientY - drag.y) * r, -S / 2, S / 2); paint(); };
    cv.onpointerup = cv.onpointercancel = () => { drag = null; cv.style.cursor = ''; };
    cv.addEventListener('wheel', e => { e.preventDefault(); z = clamp(z * (e.deltaY < 0 ? 1.08 : 1 / 1.08), .25, 4); rg.value = Math.round(z * 100); paint(); }, { passive: false });
    rg.oninput = () => { z = rg.value / 100; paint(); };
    el.onclick = e => {
      const c = e.target.dataset && e.target.dataset.c;
      if (e.target.classList.contains('bg') || c == 'no') return close(null);
      if (c == 'rst') { z = 1; ox = oy = 0; rg.value = 100; paint(); }
      if (c == 'ctr') { ox = -(info.box.x - .5) * iw * k0 * z; oy = -(info.box.y - .5) * ih * k0 * z; paint(); }   // centra los píxeles visibles del escudo
      if (c == 'ok') {
        const o = document.createElement('canvas'); o.width = o.height = OUT; const x = o.getContext('2d', { willReadFrequently: true }); draw(x, OUT / S, false);
        const d = x.getImageData(0, 0, OUT, OUT).data, al = (i, y) => d[(y * OUT + i) * 4 + 3]; let vis = false, cut = false;
        for (let i = 0; i < OUT; i++) { if (al(i, 0) > 16 || al(i, OUT - 1) > 16 || al(0, i) > 16 || al(OUT - 1, i) > 16) cut = true; }
        for (let i = 3; i < d.length && !vis; i += 4) if (d[i] > 16) vis = true;
        if (!vis || cut) { er.textContent = 'El escudo se sale del cuadro. Reduce el zoom o muévelo para que quede completo.'; er.hidden = false; return; }
        o.toBlob(b => b ? close(b) : (er.textContent = 'No se pudo procesar la imagen', er.hidden = false), 'image/png');
      }
    };
    document.addEventListener('keydown', key);
    document.body.appendChild(el); paint();
  });
}
