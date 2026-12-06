/* Rocks, pond floor, dock and props, lily pads, flowers and floating leaves. */
'use strict';

/* ---------------- rocks ---------------- */
let rocks = [];
function buildRocks() {
  const R = mulberry(31), m = Math.min(W, H);
  rocks = (L.port ? ROCKS_P : ROCKS_L).map(([fx0, fy0, fr]) => {
    const x = fx0 * W, y = fy0 * H, r = fr * m, n = 10 + (R() * 4 | 0), pts = [];
    const sxx = .85 + R() * .35, syy = .85 + R() * .3, rot = R() * TAU, c = Math.cos(rot), s = Math.sin(rot);
    for (let i = 0; i < n; i++) {
      const a = i / n * TAU + (R() - .5) * .35, rr = r * (.8 + R() * .28);
      const px = Math.cos(a) * rr * sxx, py = Math.sin(a) * rr * syy;
      pts.push([x + px * c - py * s, y + px * s + py * c]);
    }
    const path = new Path2D(), mid = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
    const m0 = mid(pts[n - 1], pts[0]); path.moveTo(m0[0], m0[1]);
    for (let i = 0; i < n; i++) { const p = pts[i], q = mid(p, pts[(i + 1) % n]); path.quadraticCurveTo(p[0], p[1], q[0], q[1]); }
    path.closePath();
    return { x, y, r, path, seed: R() * 1e9 | 0 };
  });
}
function drawRock(c, rk) {
  const R = mulberry(rk.seed), k = L.k, { x, y, r, path } = rk, lx = -.6, ly = -.8;
  const tone = R(), warm = (R() - .5) * 14;
  const col = (l, a = 1) => `hsla(${48 + warm} ${6 + tone * 6}% ${l}% / ${a})`;
  c.save(); c.lineWidth = 7 * k; c.strokeStyle = 'rgba(232,249,245,.24)'; c.stroke(path); c.restore();
  c.save(); c.shadowColor = 'rgba(8,38,42,.5)'; c.shadowBlur = 20 * k * SD; c.shadowOffsetX = 7 * k * SD; c.shadowOffsetY = 10 * k * SD;
  const g = c.createLinearGradient(x + lx * r, y + ly * r, x - lx * r, y - ly * r);
  g.addColorStop(0, col(74 + tone * 6)); g.addColorStop(.5, col(56 + tone * 6)); g.addColorStop(1, col(34 + tone * 4));
  c.fillStyle = g; c.fill(path); c.restore();
  c.save(); c.clip(path);
  // rounded top catching the light
  const dg = c.createRadialGradient(x + lx * r * .32, y + ly * r * .32, r * .05, x + lx * r * .2, y + ly * r * .2, r * .95);
  dg.addColorStop(0, 'rgba(255,252,238,.34)'); dg.addColorStop(.55, 'rgba(255,252,238,.08)'); dg.addColorStop(1, 'rgba(255,252,238,0)');
  c.fillStyle = dg; c.fillRect(x - r * 1.5, y - r * 1.5, r * 3, r * 3);
  // broken faces: half-planes shaded by which way they face
  const nf = 3 + (R() * 3 | 0);
  for (let i = 0; i < nf; i++) {
    const a = R() * TAU, nx = Math.cos(a), ny = Math.sin(a), d = (R() - .3) * r * .6, tx = -ny, ty = nx, big = r * 3;
    const bx = x + nx * d, by = y + ny * d, lit = -(nx * lx + ny * ly);
    c.beginPath(); c.moveTo(bx + tx * big, by + ty * big); c.lineTo(bx - tx * big, by - ty * big); c.lineTo(bx - tx * big + nx * big, by - ty * big + ny * big); c.lineTo(bx + tx * big + nx * big, by + ty * big + ny * big); c.closePath();
    c.fillStyle = lit < 0 ? `rgba(255,250,236,${.05 + R() * .06})` : `rgba(22,26,24,${.07 + R() * .08})`; c.fill();
    c.beginPath(); c.moveTo(bx + tx * big, by + ty * big); c.lineTo(bx - tx * big, by - ty * big);
    c.lineWidth = 1; c.strokeStyle = lit < 0 ? 'rgba(255,250,236,.16)' : 'rgba(22,26,24,.18)'; c.stroke();
  }
  // cracks
  const ncr = 2 + (R() * 3 | 0);
  for (let i = 0; i < ncr; i++) {
    let a = R() * TAU, px = x + Math.cos(a) * r * R() * .6, py = y + Math.sin(a) * r * R() * .6, h = R() * TAU;
    const pts = [[px, py]], segs = 5 + (R() * 6 | 0), sl = r * (.06 + R() * .05);
    for (let j = 0; j < segs; j++) { h += (R() - .5) * 1.1; px += Math.cos(h) * sl; py += Math.sin(h) * sl; pts.push([px, py]); }
    c.lineJoin = 'round'; c.lineCap = 'round';
    c.beginPath(); pts.forEach(([u, v], j) => j ? c.lineTo(u, v) : c.moveTo(u, v)); c.lineWidth = 1.3 * k; c.strokeStyle = 'rgba(28,30,26,.5)'; c.stroke();
    c.beginPath(); pts.forEach(([u, v], j) => j ? c.lineTo(u - lx * 1.1, v - ly * 1.1) : c.moveTo(u - lx * 1.1, v - ly * 1.1)); c.lineWidth = .8; c.strokeStyle = 'rgba(255,252,240,.26)'; c.stroke();
  }
  // fine grit
  const ng = Math.min(1100, r * r * .07 | 0);
  for (let i = 0; i < ng; i++) { const a = R() * TAU, d = Math.sqrt(R()) * r, s = .6 + R() * .9; c.fillStyle = R() < .55 ? 'rgba(24,26,24,.2)' : 'rgba(250,248,238,.22)'; c.fillRect(x + Math.cos(a) * d, y + Math.sin(a) * d, s, s); }
  // pits
  for (let i = 0; i < r * .12; i++) { const a = R() * TAU, d = Math.sqrt(R()) * r * .85, px = x + Math.cos(a) * d, py = y + Math.sin(a) * d, pr = (1 + R() * 1.6) * k; c.fillStyle = 'rgba(255,252,240,.22)'; c.beginPath(); c.arc(px - lx * pr * .5, py - ly * pr * .5, pr, 0, TAU); c.fill(); c.fillStyle = 'rgba(26,28,24,.42)'; c.beginPath(); c.arc(px, py, pr, 0, TAU); c.fill(); }
  // lichen and moss clumps
  const MOSS = ['rgba(118,140,60,.82)', 'rgba(148,166,78,.78)', 'rgba(92,116,50,.78)', 'rgba(178,182,96,.7)', 'rgba(70,92,42,.7)'];
  const mp = R() < .25 ? 0 : 1 + (R() * 3 | 0);
  for (let j = 0; j < mp; j++) {
    const a = R() * TAU, d = (.3 + R() * .55) * r, mx = x + Math.cos(a) * d, my = y + Math.sin(a) * d, mr = r * (.12 + R() * .22);
    for (let i = 0; i < mr * 4; i++) { const aa = R() * TAU, dd = Math.pow(R(), 1.4) * mr * (.7 + .3 * Math.sin(aa * 3 + j)); c.fillStyle = MOSS[R() * 5 | 0]; c.beginPath(); c.arc(mx + Math.cos(aa) * dd, my + Math.sin(aa) * dd, (.5 + R() * 1.7) * k, 0, TAU); c.fill(); }
  }
  if (R() < .6) { const a = R() * TAU, d = R() * r * .5; c.fillStyle = 'rgba(214,206,160,.35)'; c.beginPath(); c.ellipse(x + Math.cos(a) * d, y + Math.sin(a) * d, r * (.06 + R() * .07), r * (.04 + R() * .05), R() * 3, 0, TAU); c.fill(); }
  // wet, darker base on the shadow side and a dark rim
  const wg = c.createRadialGradient(x - lx * r * .95, y - ly * r * .95, r * .1, x - lx * r * .7, y - ly * r * .7, r * 1.05);
  wg.addColorStop(0, 'rgba(14,30,30,.4)'); wg.addColorStop(1, 'rgba(14,30,30,0)');
  c.fillStyle = wg; c.fillRect(x - r * 1.5, y - r * 1.5, r * 3, r * 3);
  c.lineWidth = r * .16; c.strokeStyle = 'rgba(22,28,26,.2)'; c.stroke(path);
  c.lineWidth = 2 * k; c.strokeStyle = 'rgba(20,40,40,.35)'; c.stroke(path);
  c.restore();
}

/* ---------------- pond floor ---------------- */
const PAL = [[214, 200, 172], [190, 176, 150], [166, 186, 190], [140, 166, 174], [188, 196, 192], [118, 142, 152], [200, 198, 184], [150, 172, 166], [104, 128, 140], [206, 192, 166], [176, 164, 146], [132, 150, 160], [186, 204, 206], [158, 178, 186], [120, 160, 166], [214, 210, 198]];
function buildFloor() {
  const FS2 = S * .62; floorC.width = Math.round(W * FS2); floorC.height = Math.round(H * FS2);
  const c = floorC.getContext('2d'); c.setTransform(FS2, 0, 0, FS2, 0, 0);
  const R = mulberry(7), ps = clamp(L.k, .75, 1.1), A = W * H;
  const col = (p, j) => `rgb(${p[0] + j | 0},${p[1] + j | 0},${p[2] + j | 0})`;
  c.fillStyle = '#4a6c70'; c.fillRect(0, 0, W, H);
  for (let i = 0, n = A / 90 | 0; i < n; i++) {
    const p = PAL[R() * PAL.length | 0], r = (1.5 + R() * 3.5) * ps;
    c.fillStyle = col(p, (R() - .5) * 40 - 25); c.beginPath(); c.ellipse(R() * W, R() * H, r, r * (.6 + R() * .4), R() * 3, 0, TAU); c.fill();
  }
  const peb = (rmin, rmax, count) => {
    for (let i = 0; i < count; i++) {
      const x = R() * W, y = R() * H, rx = (rmin + R() * (rmax - rmin)) * ps, ry = rx * (.62 + R() * .36), a = R() * Math.PI;
      const p = PAL[R() * PAL.length | 0], j = (R() - .5) * 26;
      c.fillStyle = 'rgba(28,58,64,.45)'; c.beginPath(); c.ellipse(x + rx * .12 + 1, y + ry * .2 + 1.5, rx * 1.04, ry * 1.04, a, 0, TAU); c.fill();
      const g = c.createRadialGradient(x - rx * .3, y - ry * .38, rx * .08, x, y, rx * 1.05);
      g.addColorStop(0, col(p, j + 30)); g.addColorStop(.55, col(p, j)); g.addColorStop(1, col(p, j - 38));
      c.fillStyle = g; c.beginPath(); c.ellipse(x, y, rx, ry, a, 0, TAU); c.fill();
    }
  };
  peb(14, 26, A / 1500 | 0); peb(8, 15, A / 700 | 0); peb(16, 28, A / 6000 | 0);
  c.globalCompositeOperation = 'overlay'; c.fillStyle = 'rgba(70,185,195,.22)'; c.fillRect(0, 0, W, H);
  c.globalCompositeOperation = 'source-over';
  for (let i = 0; i < 14; i++) {
    const x = R() * W, y = R() * H, r = (.15 + R() * .3) * Math.max(W, H), g = c.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, R() < .5 ? 'rgba(30,90,100,.2)' : 'rgba(220,250,245,.13)'); g.addColorStop(1, 'rgba(0,0,0,0)');
    c.fillStyle = g; c.fillRect(0, 0, W, H);
  }
  const cg = c.createRadialGradient(W * .45, H * .5, 0, W * .45, H * .5, Math.max(W, H) * .6);
  cg.addColorStop(0, 'rgba(20,95,110,.16)'); cg.addColorStop(1, 'rgba(20,95,110,0)'); c.fillStyle = cg; c.fillRect(0, 0, W, H);
  c.fillStyle = 'rgba(190,235,232,.06)'; c.fillRect(0, 0, W, H);
  // soft baked shadows of rocks and dock
  const t = document.createElement('canvas'); t.width = Math.ceil(W / 8); t.height = Math.ceil(H / 8);
  const tc = t.getContext('2d'); tc.scale(1 / 8, 1 / 8); tc.fillStyle = '#000';
  tc.save(); tc.translate(12 * L.k, 16 * L.k); for (const rk of rocks) tc.fill(rk.path); tc.restore();
  tc.save(); tc.translate(L.ox + 18 * L.k, L.oy + 24 * L.k); tc.rotate(L.face); tc.fillRect(-L.D - 80, -L.hw, L.D + 80, L.hw * 2); tc.restore();
  c.globalAlpha = .42; c.drawImage(t, 0, 0, W, H); c.globalAlpha = 1;
}

/* ---------------- dock & props (static) ---------------- */
function post(c, px, py, pr) {
  const k = L.k;
  c.save(); c.shadowColor = 'rgba(0,0,0,.35)'; c.shadowBlur = 8 * k * SD; c.shadowOffsetX = 3 * k * SD; c.shadowOffsetY = 4 * k * SD;
  const g = c.createRadialGradient(px + L.lx * pr * .35, py + L.ly * pr * .35, pr * .1, px, py, pr);
  g.addColorStop(0, '#cbb894'); g.addColorStop(.6, '#917c5d'); g.addColorStop(1, '#5e4e3a');
  c.fillStyle = g; c.beginPath(); c.arc(px, py, pr, 0, TAU); c.fill(); c.restore();
  c.strokeStyle = 'rgba(70,55,38,.35)'; c.lineWidth = .8;
  for (let rr = pr * .3; rr < pr; rr += pr * .22) { c.beginPath(); c.arc(px, py, rr, 0, TAU); c.stroke(); }
}
function drawDock(c) {
  const k = L.k, D = L.D + 80, hw = L.hw, R = mulberry(5);
  c.save(); c.translate(L.ox, L.oy); c.rotate(L.face);
  c.save(); c.shadowColor = 'rgba(8,36,40,.55)'; c.shadowBlur = 34 * k * SD; c.shadowOffsetX = 14 * k * SD; c.shadowOffsetY = 20 * k * SD;
  c.fillStyle = '#463b30'; c.fillRect(-D, -hw, D + 2 * k, hw * 2); c.restore();
  const pw = 26 * k, gap = 3.2 * k;
  for (let px = -pw; px > -D - pw; px -= pw + gap) {
    const over = 4 * k + R() * 3 * k, y0 = -hw - over, hh = hw * 2 + over * 2;
    c.fillStyle = `hsl(${34 + R() * 8} ${14 + R() * 10}% ${63 + R() * 11}%)`; c.fillRect(px, y0, pw, hh);
    c.strokeStyle = 'rgba(90,70,48,.2)'; c.lineWidth = 1; c.beginPath();
    for (let g = 0; g < 4; g++) { const gx = px + pw * (.15 + R() * .7); let yy = y0; c.moveTo(gx, yy); while (yy < y0 + hh) { yy += 12 * k; c.lineTo(gx + Math.sin(yy * .05 + g * 2) * 1.2 * k, yy); } }
    c.stroke();
    if (R() < .35) { const ky = y0 + R() * hh; c.strokeStyle = 'rgba(90,64,40,.35)'; c.beginPath(); c.ellipse(px + pw * .5, ky, 3 * k, 6 * k, 0, 0, TAU); c.stroke(); }
    const le = L.lx > 0 ? px + pw - 1.6 * k : px, de = L.lx > 0 ? px : px + pw - 1.6 * k;
    c.fillStyle = 'rgba(255,250,235,.24)'; c.fillRect(le, y0, 1.6 * k, hh);
    c.fillStyle = 'rgba(50,36,24,.25)'; c.fillRect(de, y0, 1.6 * k, hh);
    c.fillStyle = 'rgba(50,40,32,.6)';
    for (const ny of [-hw + 9 * k, 0, hw - 9 * k]) for (const nx of [.3, .7]) { c.beginPath(); c.arc(px + pw * nx, ny, 1.3 * k, 0, TAU); c.fill(); }
  }
  post(c, -7 * k, -hw - 2 * k, 11 * k); post(c, -7 * k, hw + 2 * k, 11 * k);
  { const px = L.padL.x, py = L.padL.y, pr = 22 * k;
    c.save(); c.shadowColor = 'rgba(0,0,0,.3)'; c.shadowBlur = 5 * k * SD; c.shadowOffsetX = 2 * k * SD; c.shadowOffsetY = 3 * k * SD;
    c.fillStyle = '#3a4046'; c.beginPath(); c.arc(px, py, pr, 0, TAU); c.fill(); c.restore();
    c.strokeStyle = '#4fd8c8'; c.lineWidth = 1.6 * k; c.beginPath(); c.arc(px, py, pr - 3 * k, 0, TAU); c.stroke();
    c.strokeStyle = 'rgba(255,255,255,.75)'; c.lineWidth = 2 * k; c.beginPath(); c.moveTo(px - 4 * k, py - 5 * k); c.lineTo(px - 4 * k, py + 5 * k); c.moveTo(px + 4 * k, py - 5 * k); c.lineTo(px + 4 * k, py + 5 * k); c.moveTo(px - 4 * k, py); c.lineTo(px + 4 * k, py); c.stroke();
    c.fillStyle = '#ffab4a'; for (let i = 0; i < 4; i++) { const a = i / 4 * TAU + .785; c.beginPath(); c.arc(px + Math.cos(a) * (pr - 1.4 * k), py + Math.sin(a) * (pr - 1.4 * k), 1 * k, 0, TAU); c.fill(); } }
  post(c, -L.D * .62, -hw - 2 * k, 10 * k); post(c, -L.D * .62, hw + 2 * k, 10 * k);
  // rope coil
  const rx = -Math.max(95 * k, L.D * .55), ry = -hw * .52;
  c.save(); c.shadowColor = 'rgba(0,0,0,.3)'; c.shadowBlur = 6 * k * SD; c.shadowOffsetX = 2 * k * SD; c.shadowOffsetY = 3 * k * SD;
  c.beginPath(); for (let a = 0; a < TAU * 3.2; a += .14) { const rr = 4 * k + a / (TAU * 3.2) * 16 * k, x = rx + Math.cos(a) * rr, y = ry + Math.sin(a) * rr; a ? c.lineTo(x, y) : c.moveTo(x, y); }
  c.lineTo(rx + 26 * k, ry + 14 * k);
  c.strokeStyle = '#7d6545'; c.lineWidth = 5.4 * k; c.lineCap = 'round'; c.stroke(); c.restore();
  c.strokeStyle = '#dcc493'; c.lineWidth = 3.6 * k; c.stroke();
  c.setLineDash([2 * k, 2.6 * k]); c.strokeStyle = 'rgba(130,98,56,.55)'; c.stroke(); c.setLineDash([]);
  // tackle box
  const tx = -Math.max(84 * k, L.D * .45), ty = hw * .48;
  c.save(); c.translate(tx, ty); c.rotate(.12);
  c.save(); c.shadowColor = 'rgba(0,0,0,.35)'; c.shadowBlur = 8 * k * SD; c.shadowOffsetX = 3 * k * SD; c.shadowOffsetY = 5 * k * SD;
  c.fillStyle = '#9a6a43'; c.beginPath(); c.roundRect(-18 * k, -12 * k, 36 * k, 24 * k, 3 * k); c.fill(); c.restore();
  c.fillStyle = 'rgba(255,235,200,.16)'; c.fillRect(-18 * k, -12 * k, 36 * k, 4 * k);
  c.strokeStyle = 'rgba(60,38,20,.5)'; c.lineWidth = 1; c.beginPath(); c.moveTo(-18 * k, 2 * k); c.lineTo(18 * k, 2 * k); c.stroke();
  c.fillStyle = '#c9a54d'; c.fillRect(-3 * k, 0, 6 * k, 4 * k); c.restore();
  // enamel mug
  const mx = -42 * k, my = hw * .66 > 44 * k ? hw * .66 : 44 * k;
  c.save(); c.shadowColor = 'rgba(0,0,0,.35)'; c.shadowBlur = 5 * k * SD; c.shadowOffsetX = 2 * k * SD; c.shadowOffsetY = 3 * k * SD;
  c.fillStyle = '#ebe7df'; c.beginPath(); c.arc(mx, my, 8 * k, 0, TAU); c.fill(); c.restore();
  c.strokeStyle = '#2f4d5d'; c.lineWidth = 1.6 * k; c.beginPath(); c.arc(mx, my, 7.6 * k, 0, TAU); c.stroke();
  c.fillStyle = '#3b2a1e'; c.beginPath(); c.arc(mx, my, 5.8 * k, 0, TAU); c.fill();
  c.strokeStyle = '#ebe7df'; c.lineWidth = 2.4 * k; c.beginPath(); c.arc(mx, my + 10 * k, 3.6 * k, -2.4, -.7); c.stroke();
  // sandals
  const sxp = -Math.max(140 * k, L.D * .74);
  for (const o of [-8, 8]) {
    c.save(); c.translate(sxp + o * .4 * k, o * k); c.rotate(o * .02);
    c.fillStyle = '#6b4a35'; c.beginPath(); c.roundRect(-13 * k, -4.5 * k, 26 * k, 9 * k, 4.5 * k); c.fill();
    c.strokeStyle = '#c9a26b'; c.lineWidth = 1.8 * k; c.beginPath(); c.moveTo(4 * k, -4.5 * k); c.lineTo(8 * k, 0); c.lineTo(4 * k, 4.5 * k); c.stroke();
    c.restore();
  }
  c.restore();
}
function buildStatic() {
  staticC.width = sc.width; staticC.height = sc.height;
  const c = staticC.getContext('2d'); c.setTransform(SD, 0, 0, SD, 0, 0);
  for (const rk of rocks) drawRock(c, rk);
  drawDock(c);
}

/* ---------------- lily pads, flowers, leaves ---------------- */
let pads = [], leaves = [], motes = [];
function padSprite(r, R) {
  const pad = 3, sz = Math.ceil((r + pad) * 2 * SD), cv = document.createElement('canvas'); cv.width = cv.height = sz;
  const c = cv.getContext('2d'); c.scale(SD, SD); c.translate(r + pad, r + pad);
  const notch = .14 + R() * .1;
  const path = rr => { c.beginPath(); c.moveTo(0, 0); c.arc(0, 0, rr, notch, TAU - notch); c.closePath(); };
  const rim = R() < .65;
  if (rim) { path(r); const g = c.createRadialGradient(0, 0, r * .8, 0, 0, r); g.addColorStop(0, '#a54a32'); g.addColorStop(1, '#c76a45'); c.fillStyle = g; c.fill(); }
  const h = 78 + R() * 18, s = 38 + R() * 14, l = 52 + R() * 8, rr = rim ? r * .92 : r;
  path(rr);
  const g = c.createRadialGradient(-r * .15, -r * .15, r * .05, 0, 0, rr);
  g.addColorStop(0, `hsl(${h} ${s}% ${l + 13}%)`); g.addColorStop(.72, `hsl(${h} ${s}% ${l}%)`); g.addColorStop(1, `hsl(${h - 4} ${s + 6}% ${l - 12}%)`);
  c.fillStyle = g; c.fill();
  c.save(); c.clip();
  c.strokeStyle = 'rgba(236,246,196,.3)'; c.lineWidth = 1; c.beginPath();
  for (let i = 0; i < 15; i++) { const a = notch + (TAU - 2 * notch) * (i + .5) / 15; c.moveTo(0, 0); c.quadraticCurveTo(Math.cos(a + .08) * rr * .5, Math.sin(a + .08) * rr * .5, Math.cos(a) * rr, Math.sin(a) * rr); }
  c.stroke();
  for (let i = 0; i < 4; i++) { c.fillStyle = 'rgba(140,110,50,.16)'; c.beginPath(); c.arc((R() - .5) * rr, (R() - .5) * rr, (1 + R() * 3) * L.k, 0, TAU); c.fill(); }
  c.restore();
  c.strokeStyle = 'rgba(255,255,240,.22)'; c.lineWidth = 1.2; c.beginPath(); c.arc(0, 0, rr - 1, Math.PI * 1.05, Math.PI * 1.55); c.stroke();
  return cv;
}
function flowerSprite(r) {
  const pad = 4, sz = Math.ceil((r + pad) * 2 * SD), cv = document.createElement('canvas'); cv.width = cv.height = sz;
  const c = cv.getContext('2d'); c.scale(SD, SD); c.translate(r + pad, r + pad);
  const layers = [[10, r, r * .3, 0], [9, r * .78, r * .29, .33], [7, r * .55, r * .27, .12]];
  for (const [n, len, w, rot] of layers) {
    for (let i = 0; i < n; i++) {
      c.save(); c.rotate(rot + i / n * TAU);
      c.shadowColor = 'rgba(40,60,40,.22)'; c.shadowBlur = 4 * SD;
      const g = c.createLinearGradient(0, 0, 0, len); g.addColorStop(0, '#fffdf8'); g.addColorStop(.7, '#fbf1ef'); g.addColorStop(1, '#efc6d2');
      c.fillStyle = g; c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(w, len * .5, 0, len); c.quadraticCurveTo(-w, len * .5, 0, 0); c.fill();
      c.shadowBlur = 0; c.strokeStyle = 'rgba(210,180,180,.35)'; c.lineWidth = .6; c.stroke();
      c.restore();
    }
  }
  c.fillStyle = '#f0c445'; c.beginPath(); c.arc(0, 0, r * .2, 0, TAU); c.fill();
  c.fillStyle = '#d9962a'; for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; c.beginPath(); c.arc(Math.cos(a) * r * .14, Math.sin(a) * r * .14, r * .035, 0, TAU); c.fill(); }
  return cv;
}
function buildPads() {
  const R = mulberry(99), k = L.k; pads = [];
  const ib = idleBob(0);
  const ok = (px, py, pr) => {
    if (px < -pr * .5 || px > W + pr * .5 || py < -pr * .5 || py > H + pr * .5) return false;
    const d = L.dock; if (px > d.x0 - pr && px < d.x1 + pr && py > d.y0 - pr && py < d.y1 + pr) return false;
    const e = ((px - W / 2) / (W * .5)) ** 2 + ((py - H / 2) / (H * .5)) ** 2; if (e < .5) return false;
    const h = L.hero; if (px > h.x0 - pr && px < h.x1 + pr && py > h.y0 - pr && py < h.y1 + pr) return false;
    if (Math.hypot(px - ib.x, py - ib.y) < pr + 60 * k) return false;
    for (const rk of rocks) if (Math.hypot(px - rk.x, py - rk.y) < rk.r * .85 + pr * .45) return false;
    for (const p of pads) if (Math.hypot(px - p.hx, py - p.hy) < p.r + pr + 3) return false;
    return true;
  };
  for (const rk of rocks) {
    if (rk.r < 30) continue;
    let dx = W / 2 - rk.x, dy = H / 2 - rk.y; const d = Math.hypot(dx, dy) || 1; dx /= d; dy /= d;
    const cx = rk.x + dx * (rk.r + 46 * k), cy = rk.y + dy * (rk.r + 46 * k), n = 1 + (R() * 3 | 0);
    let placed = 0;
    for (let j = 0; j < 30 && placed < n; j++) {
      const pr = (22 + R() * 22) * k, px = cx + (R() - .5) * 150 * k, py = cy + (R() - .5) * 150 * k;
      if (!ok(px, py, pr)) continue;
      placed++;
      const fl = pads.length % 5 === 2;
      pads.push({ hx: px, hy: py, x: px, y: py, ox: 0, oy: 0, vx: 0, vy: 0, r: pr, rot0: R() * TAU, rot: 0, ph: R() * TAU, spr: padSprite(pr, R), fl: fl ? flowerSprite(pr * (.5 + R() * .12)) : null, fr: pr * (.5 + R() * .12), fo: [(R() - .5) * pr * .3, (R() - .5) * pr * .3] });
    }
  }
  if (!leaves.length) { const RL = mulberry(4); for (let i = 0; i < 10; i++) leaves.push(makeLeaf(RL)); }
  if (!motes.length) for (let i = 0; i < 70; i++) motes.push({ x: Math.random() * W, y: Math.random() * H, s: .5 + Math.random() * 1.1, a: .25 + Math.random() * .45, vx: 0, vy: 0, p: Math.random() * TAU });
}
function makeLeaf(R) {
  return { x: R() * W, y: R() * H, r: (6 + R() * 6) * L.k, a: R() * TAU, va: (R() - .5) * .3, vx: (R() - .5) * 6, vy: (R() - .5) * 6, col: ['#e8bf55', '#dca843', '#f0d27a', '#c98f36'][R() * 4 | 0], fall: 0 };
}
function leafPath(c, r) { c.beginPath(); c.moveTo(-r, 0); c.quadraticCurveTo(0, -r * .55, r, 0); c.quadraticCurveTo(0, r * .55, -r, 0); }
