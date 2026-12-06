/* Koi drawing, patterns and swimming behaviour. */
'use strict';

/* ---------------- koi ---------------- */
const PROFILE = [.34, .7, .9, 1, .97, .84, .64, .42, .26, .17];
const prof = t => { const f = clamp(t, 0, 1) * 9, i = Math.min(8, f | 0), u = f - i; return PROFILE[i] * (1 - u) + PROFILE[i + 1] * u; };
function spot(R, t, s, r, st, c, n) { const subs = []; for (let i = 0; i < n; i++) subs.push({ dt: i ? (R() - .5) * r * .35 : 0, ds: i ? (R() - .5) * .7 : 0, dr: i ? .55 + R() * .5 : 1 }); return { t, s, r, st, c, subs }; }
function pattern(kind, R) {
  const red = '#d9432b', sp = [];
  switch (kind) {
    case 'kohaku':
      sp.push(spot(R, .08, 0, .42, 1.3, red, 3), spot(R, .32, R() * .4 - .2, .5, 1.9, red, 4), spot(R, .56, R() * .5 - .25, .46, 1.7, red, 4), spot(R, .76, .2, .3, 1.4, red, 2));
      return { base: '#f7f2ea', fin: 'rgba(250,246,238,.55)', edge: 'rgba(255,255,255,.35)', spots: sp, scale: null, sheen: 0 };
    case 'showa':
      sp.push(spot(R, .3, .4, .45, 1.6, '#f4efe7', 3), spot(R, .62, -.3, .42, 1.6, '#f4efe7', 3), spot(R, .1, 0, .45, 1.4, '#cf3a24', 3), spot(R, .44, -.2, .48, 1.8, '#cf3a24', 4), spot(R, .7, .35, .3, 1.5, '#cf3a24', 2), spot(R, .52, .5, .2, 1.2, '#1e1d21', 2));
      return { base: '#1e1d21', fin: 'rgba(36,34,40,.62)', edge: 'rgba(255,255,255,.5)', spots: sp, scale: null, sheen: .1 };
    case 'tancho':
      sp.push({ t: .075, s: 0, r: .34, st: 1, c: '#d23a2a', subs: [{ dt: 0, ds: 0, dr: 1 }] });
      return { base: '#f8f4ee', fin: 'rgba(252,249,244,.55)', edge: 'rgba(255,255,255,.4)', spots: sp, scale: null, sheen: 0 };
    case 'asagi':
      for (let t = .16; t < .82; t += .08) { sp.push(spot(R, t, .98, .25, 1.7, '#d8613a', 1), spot(R, t, -.98, .25, 1.7, '#d8613a', 1)); }
      sp.push(spot(R, .05, 0, .42, 1.2, '#d6dee0', 2));
      return { base: '#90abbe', fin: 'rgba(228,140,92,.5)', edge: 'rgba(255,220,200,.35)', spots: sp, scale: 'rgba(36,66,92,.38)', sheen: .1 };
    case 'chagoi':
      return { base: '#a27b52', fin: 'rgba(170,128,86,.5)', edge: 'rgba(255,230,200,.3)', spots: [spot(R, .05, 0, .38, 1.2, '#b58e63', 2)], scale: 'rgba(62,40,20,.34)', sheen: .25 };
    default:
      return { base: '#f2c44a', fin: 'rgba(246,212,110,.55)', edge: 'rgba(255,245,200,.45)', spots: [spot(R, .05, 0, .4, 1.2, '#f6d26e', 2)], scale: 'rgba(170,110,20,.26)', sheen: .5 };
  }
}
function makeKoi(sec, idx, len, x, y, h, R, pat) {
  const N = 16, f = { sec, idx, len, w: len * .24, N, seg: len / (N - 1), h, spd: 0, wander: 0, pts: [], P: [], T: [], Nm: [], HW: new Float32Array(N), ph: R() * TAU, depth: .4, glow: 0, dzs: .05 + R() * .07, dzp: R() * TAU, wake: 0, mode: 'rest', modeT: 0, wp: null, nz: R() * 50, thrust: R() * TAU, lead: null, food: null, kissNext: 0, flee: 0, fleeFrom: null, target: null, lure: false };
  f.base = (20 + R() * 14) * (len / 120); f.spd = f.base;
  f.pat = pat || pattern(sec.koi, R);
  for (let i = 0; i < N; i++) { f.pts.push({ x: x - Math.cos(h) * f.seg * i, y: y - Math.sin(h) * f.seg * i }); f.P.push({ x: 0, y: 0 }); f.T.push({ x: 1, y: 0 }); f.Nm.push({ x: 0, y: 1 }); }
  return f;
}
const tmp = { x: 0, y: 0, a: 0, hw: 0 };
function pointAt(f, t, s) {
  t = clamp(t, 0, 1); const fi = t * (f.N - 1), i = Math.min(f.N - 2, fi | 0), u = fi - i, P = f.P, Nm = f.Nm;
  const px = P[i].x + (P[i + 1].x - P[i].x) * u, py = P[i].y + (P[i + 1].y - P[i].y) * u;
  const nx = Nm[i].x + (Nm[i + 1].x - Nm[i].x) * u, ny = Nm[i].y + (Nm[i + 1].y - Nm[i].y) * u;
  const hw = f.HW[i] + (f.HW[i + 1] - f.HW[i]) * u;
  tmp.x = px + nx * s * hw; tmp.y = py + ny * s * hw; tmp.a = Math.atan2(f.T[i].y, f.T[i].x); tmp.hw = hw; return tmp;
}
function geom(f) {
  const N = f.N, P = f.P, amp = f.w * .2 * (.55 + Math.min(1, f.spd / (f.base * 2)) * .6);
  for (let i = 0; i < N; i++) {
    const a = f.pts[Math.max(0, i - 1)], b = f.pts[Math.min(N - 1, i + 1)];
    let tx = a.x - b.x, ty = a.y - b.y; const d = Math.hypot(tx, ty) || 1; tx /= d; ty /= d;
    const wv = Math.sin(f.ph - i * .48) * amp * Math.pow(i / (N - 1), 1.25);
    P[i].x = f.pts[i].x - ty * wv; P[i].y = f.pts[i].y + tx * wv;
  }
  for (let i = 0; i < N; i++) {
    const a = P[Math.max(0, i - 1)], b = P[Math.min(N - 1, i + 1)];
    let tx = a.x - b.x, ty = a.y - b.y; const d = Math.hypot(tx, ty) || 1; tx /= d; ty /= d;
    f.T[i].x = tx; f.T[i].y = ty; f.Nm[i].x = -ty; f.Nm[i].y = tx; f.HW[i] = f.w * .5 * prof(i / (N - 1));
  }
}
function bodyPath(c, f) {
  const N = f.N, P = f.P, Nm = f.Nm, HW = f.HW;
  const lx = i => P[i].x + Nm[i].x * HW[i], ly = i => P[i].y + Nm[i].y * HW[i], rx = i => P[i].x - Nm[i].x * HW[i], ry = i => P[i].y - Nm[i].y * HW[i];
  const k0 = HW[0] * 1.35, tx = f.T[0].x, ty = f.T[0].y;
  c.beginPath(); c.moveTo(rx(0), ry(0));
  c.bezierCurveTo(rx(0) + tx * k0, ry(0) + ty * k0, lx(0) + tx * k0, ly(0) + ty * k0, lx(0), ly(0));
  for (let i = 1; i < N - 1; i++) c.quadraticCurveTo(lx(i), ly(i), (lx(i) + lx(i + 1)) / 2, (ly(i) + ly(i + 1)) / 2);
  c.lineTo(lx(N - 1), ly(N - 1)); c.lineTo(rx(N - 1), ry(N - 1));
  for (let i = N - 2; i > 0; i--) c.quadraticCurveTo(rx(i), ry(i), (rx(i) + rx(i - 1)) / 2, (ry(i) + ry(i - 1)) / 2);
  c.lineTo(rx(0), ry(0)); c.closePath();
}
function tailPath(c, f) {
  const N = f.N, e = f.P[N - 1], p = f.P[N - 2];
  let bx = e.x - p.x, by = e.y - p.y; const d = Math.hypot(bx, by) || 1; bx /= d; by /= d;
  const sw = Math.sin(f.ph - N * .48 - .5) * .5, rot = (a) => [bx * Math.cos(a) - by * Math.sin(a), bx * Math.sin(a) + by * Math.cos(a)];
  const tl = f.len * .3, hw = f.HW[N - 1] * 1.2, nx = -by, ny = bx;
  const [ux, uy] = rot(sw + .5), [qx, qy] = rot(sw - .5), [mx, my] = rot(sw * 1.3);
  const tux = e.x + ux * tl, tuy = e.y + uy * tl, tlx = e.x + qx * tl, tly = e.y + qy * tl, nmx = e.x + mx * tl * .6, nmy = e.y + my * tl * .6;
  c.beginPath(); c.moveTo(e.x + nx * hw, e.y + ny * hw);
  c.quadraticCurveTo(e.x + ux * tl * .45 + nx * hw * 1.6, e.y + uy * tl * .45 + ny * hw * 1.6, tux, tuy);
  c.quadraticCurveTo((tux + nmx) / 2 + mx * tl * .08, (tuy + nmy) / 2 + my * tl * .08, nmx, nmy);
  c.quadraticCurveTo((tlx + nmx) / 2 + mx * tl * .08, (tly + nmy) / 2 + my * tl * .08, tlx, tly);
  c.quadraticCurveTo(e.x + qx * tl * .45 - nx * hw * 1.6, e.y + qy * tl * .45 - ny * hw * 1.6, e.x - nx * hw, e.y - ny * hw);
  c.closePath();
  return [e.x, e.y, tux, tuy, nmx, nmy, tlx, tly];
}
function finPath(c, f, t, side, len, wid, ang) {
  const q = pointAt(f, t, side * .85), qx = q.x, qy = q.y, i = Math.round(t * (f.N - 1));
  const bx = -f.T[i].x, by = -f.T[i].y, nx = f.Nm[i].x * side, ny = f.Nm[i].y * side, ca = Math.cos(ang), sa = Math.sin(ang);
  const dx = bx * ca + nx * sa, dy = by * ca + ny * sa, px = -dy * side, py = dx * side;
  c.beginPath(); c.moveTo(qx, qy);
  c.quadraticCurveTo(qx + dx * len * .5 + px * wid, qy + dy * len * .5 + py * wid, qx + dx * len, qy + dy * len);
  c.quadraticCurveTo(qx + dx * len * .55 - px * wid * .5, qy + dy * len * .55 - py * wid * .5, qx, qy);
  c.closePath();
}
function drawKoi(c, f) {
  geom(f);
  const pat = f.pat, P = f.P;
  c.save(); c.lineJoin = 'round'; c.lineCap = 'round';
  c.fillStyle = pat.fin; c.strokeStyle = pat.edge; c.lineWidth = .8;
  const fl = Math.sin(f.ph * .55) * .28;
  for (const sd of [1, -1]) {
    finPath(c, f, .22, sd, f.len * .17, f.len * .06, .95 + fl * sd); c.fill(); c.stroke();
    finPath(c, f, .52, sd, f.len * .1, f.len * .035, .7 - fl * sd * .5); c.fill();
  }
  const tp = tailPath(c, f); c.fill(); c.stroke();
  c.strokeStyle = pat.edge; c.globalAlpha = .55; c.lineWidth = .6; c.beginPath();
  for (let i = 1; i < 8; i++) { const u = i / 8, a = u < .5 ? u * 2 : (u - .5) * 2; const ex = u < .5 ? lerp(tp[2], tp[4], a) : lerp(tp[4], tp[6], a), ey = u < .5 ? lerp(tp[3], tp[5], a) : lerp(tp[5], tp[7], a); c.moveTo(tp[0], tp[1]); c.lineTo(ex, ey); }
  c.stroke(); c.globalAlpha = 1;
  if (f.glow > .01) { c.shadowColor = `rgba(255,252,232,${.9 * f.glow})`; c.shadowBlur = 26 * f.glow * (c === fx ? S : 1); }
  bodyPath(c, f); c.fillStyle = pat.base; c.fill();
  c.shadowBlur = 0; c.shadowColor = 'transparent';
  c.save(); c.clip();
  for (const sp of pat.spots) {
    c.fillStyle = sp.c; c.beginPath();
    for (const sb of sp.subs) { const q = pointAt(f, sp.t + sb.dt, sp.s + sb.ds), r = sp.r * sb.dr * f.w; c.moveTo(q.x + Math.cos(q.a) * r * sp.st, q.y + Math.sin(q.a) * r * sp.st); c.ellipse(q.x, q.y, r * sp.st, r, q.a, 0, TAU); }
    c.fill();
  }
  if (pat.scale) {
    c.strokeStyle = pat.scale; c.lineWidth = Math.max(.6, f.w * .025); c.beginPath(); let row = 0;
    for (let t = .16; t < .84; t += .055, row++) for (let s = -.75 + (row % 2) * .19; s < .8; s += .38) {
      const q = pointAt(f, t, s), r = f.w * .085 * (1 - t * .4), a = q.a + Math.PI;
      c.moveTo(q.x + Math.cos(a - 1.1) * r, q.y + Math.sin(a - 1.1) * r); c.arc(q.x, q.y, r, a - 1.1, a + 1.1);
    }
    c.stroke();
  }
  const hl = (wd, al, i1) => { c.beginPath(); c.moveTo(P[1].x, P[1].y); for (let i = 2; i <= i1; i++) c.lineTo(P[i].x, P[i].y); c.lineWidth = wd; c.strokeStyle = `rgba(255,255,255,${al})`; c.stroke(); };
  hl(f.w * .55, .06, 11); hl(f.w * .32, .08, 10); hl(f.w * .13, .1 + pat.sheen * .25 * (.7 + .3 * Math.sin(tNow * 1.7 + f.idx)), 9);
  c.beginPath(); c.moveTo(pointAt(f, .3, 0).x, tmp.y); for (let t = .34; t <= .64; t += .04) { const q = pointAt(f, t, 0); c.lineTo(q.x, q.y); }
  c.lineWidth = f.w * .09; c.strokeStyle = pat.base === '#1e1d21' ? 'rgba(255,255,255,.08)' : 'rgba(0,0,0,.09)'; c.stroke();
  bodyPath(c, f); c.lineWidth = f.w * .34; c.strokeStyle = 'rgba(8,40,48,.13)'; c.stroke(); c.lineWidth = f.w * .13; c.stroke();
  if (f.depth > .05) { c.fillStyle = `rgba(110,180,185,${f.depth * .12})`; c.fill(); }
  c.restore();
  for (const sd of [1, -1]) {
    const q = pointAt(f, .06, .62 * sd), qx = q.x, qy = q.y;
    if (f.look) { // bigger eyes whose pupils follow a point (the koi on the section pages)
      const R = f.w * .11, pr = f.w * .055, dx = f.look.x - qx, dy = f.look.y - qy, dd = Math.hypot(dx, dy) || 1, m = (R - pr) * .9 * Math.min(1, dd / (f.w * 1.5));
      c.fillStyle = '#f6f2e9'; c.beginPath(); c.arc(qx, qy, R, 0, TAU); c.fill();
      c.strokeStyle = 'rgba(20,24,26,.35)'; c.lineWidth = Math.max(.6, f.w * .012); c.stroke();
      const ex = qx + dx / dd * m, ey = qy + dy / dd * m;
      c.fillStyle = '#16191a'; c.beginPath(); c.arc(ex, ey, pr, 0, TAU); c.fill();
      c.fillStyle = 'rgba(255,255,255,.8)'; c.beginPath(); c.arc(ex - pr * .35, ey - pr * .35, pr * .32, 0, TAU); c.fill();
    } else {
      const r = f.w * .05; c.fillStyle = '#16191a'; c.beginPath(); c.arc(qx, qy, r, 0, TAU); c.fill(); c.fillStyle = 'rgba(255,255,255,.7)'; c.beginPath(); c.arc(qx - r * .3, qy - r * .3, r * .35, 0, TAU); c.fill();
    }
  }
  c.restore();
}
let fish = [];
function placeFish() {
  const b = L.b;
  if (!fish.length) {
    const R = mulberry(2026);
    fish = SECTIONS.map((s, i) => makeKoi(s, i, L.baseLen * s.size, lerp(b.l + 60, b.r - 60, R()), lerp(b.t + 60, b.b - 60, R()), R() * TAU, R));
    fish.forEach(f => { f.mode = 'cruise'; f.wp = pickWaypoint(f); f.modeT = 14; });
  } else {
    for (const f of fish) {
      const nl = L.baseLen * f.sec.size, sc2 = nl / f.len; f.len = nl; f.w = nl * .24; f.seg = nl / (f.N - 1); f.base *= sc2;
      const hx = clamp(f.pts[0].x, b.l + 20, b.r - 20), hy = clamp(f.pts[0].y, b.t + 20, b.b - 20);
      for (let i = 0; i < f.N; i++) { f.pts[i].x = hx - Math.cos(f.h) * f.seg * i; f.pts[i].y = hy - Math.sin(f.h) * f.seg * i; }
    }
  }
}
/* ---- koi behaviour: destinations, coasting, resting, following, nibbling, curiosity, food ---- */
let food = [];
function pickWaypoint(f) {
  const b = L.b, x = f.pts[0].x, y = f.pts[0].y, m = f.len * .6; let best = null, bs = -1;
  for (let i = 0; i < 7; i++) {
    const px = lerp(b.l + m, b.r - m, Math.random()), py = lerp(b.t + m, b.b - m, Math.random());
    const d = Math.hypot(px - x, py - y), ang = Math.abs(wrapA(Math.atan2(py - y, px - x) - f.h));
    const sc = d * (1.25 - ang / Math.PI * .75) + Math.random() * 90;
    if (sc > bs) { bs = sc; best = { x: px, y: py }; }
  }
  return best;
}
function nearPad(f) {
  if (!pads.length) return pickWaypoint(f);
  const p = pads[Math.random() * pads.length | 0], b = L.b;
  let dx = W / 2 - p.hx, dy = H / 2 - p.hy; const d = Math.hypot(dx, dy) || 1;
  const o = p.r * .6;
  return { x: clamp(p.hx + dx / d * o, b.l + 10, b.r - 10), y: clamp(p.hy + dy / d * o, b.t + 10, b.b - 10) };
}
function nextMode(f) {
  const r = Math.random();
  f.food = null;
  if (r < .46) { f.mode = 'cruise'; f.wp = pickWaypoint(f); f.modeT = 14; }
  else if (r < .64) { f.mode = 'rest'; f.modeT = 1.5 + Math.random() * 3; }
  else if (r < .84) {
    const c = fish.filter(g => g !== f && g.lead !== f && g.mode !== 'follow' && !g.target && !g.lure);
    if (c.length) { f.mode = 'follow'; f.lead = c[Math.random() * c.length | 0]; f.modeT = 5 + Math.random() * 6; }
    else { f.mode = 'cruise'; f.wp = pickWaypoint(f); f.modeT = 14; }
  }
  else { f.mode = 'nibble'; f.wp = nearPad(f); f.modeT = 12; }
}
function updateFish(f, dt) {
  const x = f.pts[0].x, y = f.pts[0].y, b = L.b, busy = f.target || f.lure;
  f.modeT -= dt; f.nz += dt;
  let gx = Math.cos(f.h), gy = Math.sin(f.h), want = f.base, wobK = 1, pulseOn = true;
  const goTo = (px, py) => { const dx = px - x, dy = py - y, d = Math.hypot(dx, dy) || 1; gx = dx / d; gy = dy / d; return d; };
  if (!busy && f.flee <= 0) {
    if (!f.food || !food.includes(f.food)) {
      f.food = null; let bd = 520 * L.k;
      for (const p of food) { if (p.owner && p.owner !== f) continue; const d = Math.hypot(p.x - x, p.y - y); if (d < bd && p.life > 1) { bd = d; f.food = p; } }
    }
  }
  if (f.target) { const d = goTo(f.target.x, f.target.y); want = f.base * 2.2 * clamp(d / (f.len * .6), .08, 1); wobK = .15; pulseOn = false; }
  else if (f.lure) { goTo(C.land.x, C.land.y); want = f.base * .3; wobK = .3; pulseOn = false; }
  else if (f.food) {
    const mx = x + Math.cos(f.h) * f.w * .3, my = y + Math.sin(f.h) * f.w * .3, d = goTo(f.food.x, f.food.y);
    want = f.base * 2 * clamp(d / (f.len * .5), .3, 1); wobK = .25;
    if (Math.hypot(f.food.x - mx, f.food.y - my) < f.w * .5 + f.food.r) {
      food.splice(food.indexOf(f.food), 1); drop(f.food.x, f.food.y, 1.8, .35); sfx.plink(.05, 280 + Math.random() * 80);
      f.food = null; if (!food.length) { f.mode = 'rest'; f.modeT = 1 + Math.random() * 2; }
    }
  } else switch (f.mode) {
    case 'cruise': { const d = goTo(f.wp.x, f.wp.y); if (d < f.len * .8 || f.modeT < 0) nextMode(f); break; }
    case 'nibble': {
      const d = goTo(f.wp.x, f.wp.y); want = f.base * clamp(d / (f.len * 1.2), .25, .9);
      if (d < f.len * .35 || f.modeT < 0) { drop(x + Math.cos(f.h) * f.w * .3, y + Math.sin(f.h) * f.w * .3, 2.2, .35); f.mode = 'rest'; f.modeT = 1.5 + Math.random() * 2.5; f.kissNext = 2; }
      break;
    }
    case 'rest': {
      want = f.base * .1; wobK = .4; pulseOn = false;
      if (f.kissNext && f.modeT < f.kissNext - .9) { f.kissNext = 0; drop(x + Math.cos(f.h) * f.w * .3, y + Math.sin(f.h) * f.w * .3, 2, .25); }
      if (f.modeT < 0) nextMode(f); break;
    }
    case 'follow': {
      const ld = f.lead, tl = ld.pts[ld.N - 1], bx = tl.x - Math.cos(ld.h) * f.len * .35, by = tl.y - Math.sin(ld.h) * f.len * .35;
      const d = goTo(bx, by); want = clamp(ld.spd * (d > f.len ? 1.35 : .9), f.base * .4, f.base * 2); wobK = .6;
      if (f.modeT < 0 || ld.target || ld.lure || ld.mode === 'rest') nextMode(f); break;
    }
    case 'curious': {
      const d = goTo(mouse.x, mouse.y); want = f.base * clamp((d - f.len * .3) / f.len, .05, .9); wobK = .5; pulseOn = d > f.len;
      if (f.modeT < 0 || mouse.x < -900 || mouse.still < .2) { f.mode = 'cruise'; f.wp = pickWaypoint(f); f.modeT = 14; }
      break;
    }
    default: nextMode(f);
  }
  const wob = (Math.sin(f.nz * .55 + f.dzp) * .3 + Math.sin(f.nz * 1.7 + f.dzp * 2) * .12) * wobK;
  const ga = Math.atan2(gy, gx) + wob;
  let tx = Math.cos(ga), ty = Math.sin(ga);
  const la = f.len * 1.3, ax = x + Math.cos(f.h) * la, ay = y + Math.sin(f.h) * la;
  let ox = 0, oy = 0;
  if (ax < b.l) ox += b.l - ax; if (ax > b.r) ox -= ax - b.r; if (ay < b.t) oy += b.t - ay; if (ay > b.b) oy -= ay - b.b;
  if (x < b.l) ox += (b.l - x) * 2; if (x > b.r) ox -= (x - b.r) * 2; if (y < b.t) oy += (b.t - y) * 2; if (y > b.b) oy -= (y - b.b) * 2;
  if (ox || oy) { const d = Math.hypot(ox, oy), s = clamp(d / (f.len * .4), .3, 3); tx += ox / d * s; ty += oy / d * s; }
  for (const g of fish) {
    if (g === f || g === f.lead || g.lead === f) continue;
    const q = g.pts[6], dx = x - q.x, dy = y - q.y, d = Math.hypot(dx, dy) || 1, R = (f.len + g.len) * .4;
    if (d < R) { const s = (1 - d / R) * (busy ? .4 : 1.4); tx += dx / d * s; ty += dy / d * s; }
  }
  if (f.flee > 0) { f.flee -= dt; const dx = x - f.fleeFrom.x, dy = y - f.fleeFrom.y, d = Math.hypot(dx, dy) || 1; tx += dx / d * 2.5; ty += dy / d * 2.5; want = f.base * 3.2; pulseOn = false; if (f.flee <= 0 && !busy) { f.mode = 'cruise'; f.wp = pickWaypoint(f); f.modeT = 14; } }
  if (f === hovered && !busy) want *= .3;
  f.thrust += dt * (1.3 + f.idx * .09);
  if (pulseOn) want *= .7 + .55 * Math.max(0, Math.sin(f.thrust));
  const sp = Math.min(1, f.spd / (f.base * 1.4)), maxTurn = (.3 + 1.9 * sp) * (f.flee > 0 || f.target ? 1.6 : 1);
  f.h += clamp(wrapA(Math.atan2(ty, tx) - f.h), -maxTurn * dt, maxTurn * dt);
  f.spd += (want - f.spd) * Math.min(1, dt * (f.flee > 0 ? 4 : want > f.spd ? 1.8 : .8));
  f.pts[0].x += Math.cos(f.h) * f.spd * dt; f.pts[0].y += Math.sin(f.h) * f.spd * dt;
  for (let i = 1; i < f.N; i++) { const a = f.pts[i - 1], p = f.pts[i]; const dx = p.x - a.x, dy = p.y - a.y, d = Math.hypot(dx, dy) || 1; p.x = a.x + dx / d * f.seg; p.y = a.y + dy / d * f.seg; }
  f.ph += dt * (1.4 + f.spd / f.len * 8);
  const dz = (f === hovered || busy || f.mode === 'nibble' || f.mode === 'curious' || f.food) ? 0 : .35 + .3 * Math.sin(tNow * f.dzs + f.dzp);
  f.depth += (dz - f.depth) * dt * .8;
  f.glow += (((f === hovered && C.mission !== 'fetch' && !pageOpen) ? 1 : 0) - f.glow) * Math.min(1, dt * 6);
  if (f.spd > f.base * 1.8) { f.wake -= dt; if (f.wake < 0) { f.wake = .14; drop(x, y, 1.6, .05); } }
}
