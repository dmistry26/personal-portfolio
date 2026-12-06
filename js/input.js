/* Mouse, touch, keyboard and button handling. */
'use strict';

/* ---------------- input ---------------- */
let hovered = null, lastHover = null;
const look = { x: -999, y: -999 };
addEventListener('pointermove', e => { look.x = e.clientX; look.y = e.clientY; });
document.addEventListener('mouseout', e => { if (!e.relatedTarget) look.x = look.y = -999; });
const mouse = { x: -999, y: -999, lx: 0, ly: 0, mouse: false, still: 0, cur: 0, px: 0, py: 0 };
function hitFish(x, y, pad) {
  let best = null, bd = 1e9;
  for (const f of fish) for (let i = 0; i < f.N; i++) { const p = f.P[i], d = Math.hypot(x - p.x, y - p.y); if (d < Math.max(f.HW[i] + pad, 12) && d < bd) { bd = d; best = f; } }
  return best;
}
function onMove(e) {
  mouse.x = e.clientX; mouse.y = e.clientY; mouse.mouse = e.pointerType === 'mouse';
  if (Math.hypot(mouse.x - mouse.px, mouse.y - mouse.py) > 6) { mouse.still = 0; mouse.px = mouse.x; mouse.py = mouse.y; }
  if (Math.hypot(mouse.x - mouse.lx, mouse.y - mouse.ly) > 18) { drop(mouse.x, mouse.y, 2.2, .12); mouse.lx = mouse.x; mouse.ly = mouse.y; }
}
gc.addEventListener('pointermove', onMove);
gc.addEventListener('pointerleave', () => { mouse.x = mouse.y = -999; hovered = null; });
gc.addEventListener('pointerdown', e => {
  if (pageOpen) return;
  const f = hitFish(e.clientX, e.clientY, e.pointerType === 'mouse' ? 8 : 18);
  if (f && C.mission !== 'fetch') { castTo(f); return; }
  drop(e.clientX, e.clientY, 1.8, .2); sfx.plink(.04, 900);
  requestFeed(e.clientX, e.clientY);
});
addEventListener('keydown', e => {
  if (e.key === 'Escape' && pageOpen) { closePage(); return; }
  if (!pageOpen && C.mission !== 'fetch' && e.key >= '1' && e.key <= String(SECTIONS.length) && !e.metaKey && !e.ctrlKey && !e.altKey) castTo(fish[+e.key - 1]);
});
const nav = $('#nav');
SECTIONS.slice(0, 5).forEach(s => { const b = document.createElement('button'); b.textContent = s.label; b.addEventListener('click', () => switchTo(s)); nav.append(b); });
$('#cta').addEventListener('click', () => switchTo(SECTIONS[5]));
$('#brand').addEventListener('click', () => closePage());
$('#back').addEventListener('click', () => closePage());
$('#next').addEventListener('click', e => switchTo(SECTIONS.find(s => s.id === e.currentTarget.dataset.id)));
let lastRandom = -1;
$('#castBtn').addEventListener('click', () => { let i; do { i = Math.random() * fish.length | 0; } while (i === lastRandom && fish.length > 1); lastRandom = i; castTo(fish[i]); });
$('#brandName').textContent = SITE.name;
const tag = $('#tag'), tagT = $('#tagT'), tagS = $('#tagS'); let tagX = 0, tagY = 0;
