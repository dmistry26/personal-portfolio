/* The person on the dock, the drone and how it flies out to each koi. */
'use strict';

/* ---------------- fisherman, rod, line ---------------- */
const feedQ = [];
const C = { state: 'idle', mission: null, zf: 0, dropped: false, t: 0, fish: null, yaw: 0, rot: 0, headYaw: 0, pitch: .32, bob: { x: 0, y: 0, z: 0 }, land: { x: 0, y: 0 }, tension: .15, handOff: 0, lean: 0, dip: 0, wakeT: 1 };
function shadowOn(c, blur, ox, oy, col) { c.shadowColor = col; c.shadowBlur = blur * SD; c.shadowOffsetX = ox * SD; c.shadowOffsetY = oy * SD; }
function drawFisher(c) {
  const k = L.k, lean = C.lean, ho = C.handOff, br = Math.sin(tNow * 1.4) * .5 * k, lx = L.lx, ly = L.ly;
  const SKIN = '#c08f69', SKIN_HI = '#d6a883', HAIR = '#2a170e', HAIR_HI = '#4d3021', HAIR_DK = '#150b06', SHIRT = '#9b4431', SLEEVE = '#a84d38';
  c.save(); c.translate(L.ox, L.oy); c.rotate(L.face); c.lineCap = 'round'; c.lineJoin = 'round';
  // legs over the edge, bare feet dangling
  c.save(); shadowOn(c, 12 * k, 5 * k, 8 * k, 'rgba(20,24,18,.35)');
  c.strokeStyle = '#36475a'; c.lineWidth = 11 * k; c.beginPath(); c.moveTo(-14 * k, -8.5 * k); c.lineTo(29 * k, -9 * k); c.moveTo(-14 * k, 8.5 * k); c.lineTo(29 * k, 9 * k); c.stroke();
  c.restore();
  c.strokeStyle = 'rgba(255,255,255,.12)'; c.lineWidth = 3 * k; c.beginPath(); c.moveTo(-6 * k, -8.5 * k + ly * 2 * k); c.lineTo(28 * k, -9 * k + ly * 2 * k); c.moveTo(-6 * k, 8.5 * k + ly * 2 * k); c.lineTo(28 * k, 9 * k + ly * 2 * k); c.stroke();
  c.fillStyle = SKIN; for (const s of [-1, 1]) { c.beginPath(); c.ellipse(34.5 * k, s * 9 * k, 3.6 * k, 4.4 * k, 0, 0, TAU); c.fill(); }
  // torso and shoulders
  c.save(); shadowOn(c, 12 * k, 5 * k, 8 * k, 'rgba(20,24,18,.3)');
  const tg = c.createRadialGradient(-20 * k + lean + lx * 6 * k, ly * 8 * k, 2 * k, -22 * k + lean, 0, 24 * k);
  tg.addColorStop(0, '#b4553f'); tg.addColorStop(1, SHIRT);
  c.fillStyle = tg; c.beginPath(); c.ellipse(-22 * k + lean, 0, 13 * k + br, 21 * k + br, 0, 0, TAU); c.fill(); c.restore();
  // sleeves then brown forearms
  c.strokeStyle = SLEEVE; c.lineWidth = 8.5 * k; c.beginPath();
  c.moveTo(-16 * k + lean, -17 * k); c.quadraticCurveTo(-4 * k + ho * .3, -20 * k, 6 * k + ho * .5, -15 * k);
  c.moveTo(-16 * k + lean, 17 * k); c.quadraticCurveTo(-4 * k + ho * .3, 20 * k, 6 * k + ho * .5, 15 * k); c.stroke();
  c.strokeStyle = SKIN; c.lineWidth = 6.2 * k; c.beginPath();
  c.moveTo(5 * k + ho * .5, -15 * k); c.lineTo(21 * k + ho, -8 * k); c.moveTo(5 * k + ho * .5, 15 * k); c.lineTo(21 * k + ho, 8 * k); c.stroke();
  // controller held in the lap
  const cxp = 24 * k + ho;
  c.save(); shadowOn(c, 4 * k, 1.5 * k, 2.5 * k, 'rgba(0,0,0,.35)');
  c.fillStyle = '#30363b'; c.beginPath(); c.roundRect(cxp - 5 * k, -10 * k, 10 * k, 20 * k, 4.5 * k); c.fill(); c.restore();
  c.fillStyle = '#1b1f22'; for (const s of [-1, 1]) { c.beginPath(); c.arc(cxp + 1 * k, s * 4.5 * k, 2 * k, 0, TAU); c.fill(); }
  const blink = C.state === 'idle' ? .4 + .3 * Math.sin(tNow * 2) : .6 + .4 * Math.sin(tNow * 12);
  c.fillStyle = `rgba(95,240,221,${blink})`; c.beginPath(); c.arc(cxp + 3 * k, 0, 1 * k, 0, TAU); c.fill();
  // hands on the controller
  for (const s of [-1, 1]) { c.fillStyle = SKIN; c.beginPath(); c.arc(22.5 * k + ho, s * 8.5 * k, 4.1 * k, 0, TAU); c.fill(); c.fillStyle = 'rgba(255,220,190,.18)'; c.beginPath(); c.arc(22.5 * k + ho + lx * 1.2 * k, s * 8.5 * k + ly * 1.2 * k, 1.9 * k, 0, TAU); c.fill(); }
  // long hair down the back
  const hx = -11 * k + lean, hr = 10.5 * k, sway = Math.sin(tNow * .9) * 1.2 * k;
  const hairPath = () => {
    c.beginPath(); c.moveTo(hx + 3 * k, -hr * .98);
    c.bezierCurveTo(hx - 5 * k, -hr * 1.5, hx - 19 * k, -hr * 1.62 + sway, hx - 31 * k, -hr * 1.25 + sway);
    c.quadraticCurveTo(hx - 35 * k, -hr * .9 + sway, hx - 37 * k, -hr * .45 + sway);
    c.quadraticCurveTo(hx - 40 * k, sway, hx - 37 * k, hr * .45 + sway);
    c.quadraticCurveTo(hx - 35 * k, hr * .9 + sway, hx - 31 * k, hr * 1.25 + sway);
    c.bezierCurveTo(hx - 19 * k, hr * 1.62 + sway, hx - 5 * k, hr * 1.5, hx + 3 * k, hr * .98);
    c.closePath();
  };
  c.save(); c.translate(hx, 0); c.rotate(C.headYaw * .12); c.translate(-hx, 0);
  c.save(); shadowOn(c, 10 * k, 4 * k, 6 * k, 'rgba(20,16,10,.35)');
  const hg = c.createLinearGradient(hx, 0, hx - 40 * k, 0); hg.addColorStop(0, HAIR); hg.addColorStop(1, HAIR_DK);
  hairPath(); c.fillStyle = hg; c.fill(); c.restore();
  c.save(); hairPath(); c.clip();
  const sh1 = c.createLinearGradient(hx, -hr * 1.6, hx, hr * 1.6);
  sh1.addColorStop(0, 'rgba(0,0,0,.18)'); sh1.addColorStop(.38 - ly * .1, 'rgba(120,80,55,.0)'); sh1.addColorStop(.46 - ly * .1, 'rgba(150,104,74,.28)'); sh1.addColorStop(.56 - ly * .1, 'rgba(120,80,55,.0)'); sh1.addColorStop(1, 'rgba(0,0,0,.22)');
  c.fillStyle = sh1; c.fillRect(hx - 45 * k, -hr * 2, 50 * k, hr * 4);
  c.restore();
  c.restore();
  { const hy = C.headYaw, lx = L.lx * Math.cos(-hy) - L.ly * Math.sin(-hy), ly = L.lx * Math.sin(-hy) + L.ly * Math.cos(-hy);
  c.save(); c.translate(hx, Math.sin(hy) * 1.4 * k); c.rotate(hy); c.translate(-hx, 0);
  // a sliver of forehead in front of the hairline
  c.fillStyle = SKIN; c.beginPath(); c.ellipse(hx + hr * .62, 0, hr * .42, hr * .7, 0, 0, TAU); c.fill();
  // crown of the head
  c.save(); shadowOn(c, 6 * k, 2 * k, 3 * k, 'rgba(20,16,10,.3)');
  const cg = c.createRadialGradient(hx + lx * hr * .35, ly * hr * .35, 1, hx, 0, hr);
  cg.addColorStop(0, HAIR_HI); cg.addColorStop(.6, HAIR); cg.addColorStop(1, HAIR_DK);
  c.fillStyle = cg; c.beginPath(); c.arc(hx, 0, hr, 0, TAU); c.fill(); c.restore();
  c.save(); c.beginPath(); c.arc(hx, 0, hr, 0, TAU); c.clip();
  c.strokeStyle = 'rgba(170,122,90,.32)'; c.lineWidth = 2.2 * k; c.beginPath(); c.arc(hx - lx * hr * .1, -ly * hr * .1, hr * .62, Math.atan2(ly, lx) - .9, Math.atan2(ly, lx) + .9); c.stroke();
  c.restore();
  // white headband across the top of the head
  c.save(); shadowOn(c, 3 * k, 1 * k, 1.5 * k, 'rgba(20,16,10,.35)');
  c.strokeStyle = '#f6f3ec'; c.lineWidth = 3.4 * k; c.lineCap = 'butt';
  c.lineWidth = 4 * k; c.beginPath(); c.moveTo(hx - hr * .12, -hr * 1.06); c.quadraticCurveTo(hx + hr * .62, 0, hx - hr * .12, hr * 1.06); c.stroke(); c.restore();
  c.strokeStyle = 'rgba(200,196,188,.6)'; c.lineWidth = .7 * k; c.beginPath(); c.moveTo(hx - hr * .2, -hr * 1.02); c.quadraticCurveTo(hx + hr * .52, 0, hx - hr * .2, hr * 1.02); c.stroke();
  c.restore(); }
  c.restore();
}
/* ---------------- drone helper ---------------- */
const ARMS = [.785, 2.356, 3.927, 5.498];
function overWater(x, y) { const d = L.dock; return !(x > d.x0 && x < d.x1 && y > d.y0 && y < d.y1); }
function downwash(dt, rate, str) {
  C.wakeT -= dt;
  if (C.wakeT < 0 && overWater(C.bob.x, C.bob.y) && C.bob.z < 110 * L.k) {
    C.wakeT = rate; const a = Math.random() * TAU, r = Math.random() * 10 * L.k;
    drop(C.bob.x + Math.cos(a) * r, C.bob.y + Math.sin(a) * r, 2.2, str * (1.2 - C.bob.z / (110 * L.k)));
  }
}
function drawDrone(c) {
  const k = L.k, b = C.bob, z = b.z, s = 1 + z / (260 * k), A = 13 * k;
  const sx0 = b.x + z * .35, sy0 = b.y + z * .46, sr = 30 * k * (1 + z / (200 * k)), sa = .34 / (1 + z / (110 * k));
  const g = c.createRadialGradient(sx0, sy0, 0, sx0, sy0, sr); g.addColorStop(0, `rgba(10,25,28,${sa})`); g.addColorStop(1, 'rgba(10,25,28,0)');
  c.fillStyle = g; c.beginPath(); c.arc(sx0, sy0, sr, 0, TAU); c.fill();
  c.save(); c.translate(b.x, b.y); c.rotate(C.yaw); c.scale(s * 1.4, s * 1.4); c.lineCap = 'round';
  const wx = -.6, wy = -.8, cy = Math.cos(-C.yaw), sy = Math.sin(-C.yaw), llx = wx * cy - wy * sy, lly = wx * sy + wy * cy;
  c.strokeStyle = '#3a4147'; c.lineWidth = 2.8 * k; c.beginPath(); for (const a of ARMS) { c.moveTo(0, 0); c.lineTo(Math.cos(a) * A, Math.sin(a) * A); } c.stroke();
  ARMS.forEach((a, i) => {
    const rx = Math.cos(a) * A, ry = Math.sin(a) * A, pr = 7.6 * k, ang = C.rot * (i % 2 ? 1 : -1);
    c.fillStyle = 'rgba(232,244,244,.2)'; c.beginPath(); c.arc(rx, ry, pr, 0, TAU); c.fill();
    c.strokeStyle = 'rgba(28,34,38,.28)'; c.lineWidth = 2.2 * k;
    for (const o of [0, .22, .44]) { c.beginPath(); c.moveTo(rx + Math.cos(ang + o) * pr * .92, ry + Math.sin(ang + o) * pr * .92); c.lineTo(rx - Math.cos(ang + o) * pr * .92, ry - Math.sin(ang + o) * pr * .92); c.stroke(); }
    c.strokeStyle = 'rgba(255,255,255,.7)'; c.lineWidth = 1.1 * k; c.beginPath(); c.arc(rx, ry, pr + .8 * k, 0, TAU); c.stroke();
    c.fillStyle = '#262b30'; c.beginPath(); c.arc(rx, ry, 2.3 * k, 0, TAU); c.fill();
    c.fillStyle = i < 2 ? '#5ff0dd' : '#ffab4a'; c.beginPath(); c.arc(rx * .55, ry * .55, 1.1 * k, 0, TAU); c.fill();
  });
  c.save(); c.shadowColor = 'rgba(0,0,0,.3)'; c.shadowBlur = 4 * k * SD; c.shadowOffsetX = 1.5 * k * SD; c.shadowOffsetY = 2 * k * SD;
  const bg = c.createRadialGradient(llx * 4 * k, lly * 4 * k, 1, 0, 0, 10 * k); bg.addColorStop(0, '#ffffff'); bg.addColorStop(.6, '#e6ebeb'); bg.addColorStop(1, '#b9c3c6');
  c.fillStyle = bg; c.beginPath(); c.roundRect(-8.5 * k, -6.2 * k, 17 * k, 12.4 * k, 5 * k); c.fill(); c.restore();
  c.fillStyle = '#2fb8a8'; c.beginPath(); c.roundRect(-6.5 * k, -1.2 * k, 9 * k, 2.4 * k, 1.2 * k); c.fill();
  if (C.hatch > .02) { c.fillStyle = '#1d2226'; c.beginPath(); c.roundRect(-5 * k, -2.4 * k * C.hatch, 6 * k, 4.8 * k * C.hatch, 1.4 * k); c.fill(); c.fillStyle = '#8a5a2e'; c.beginPath(); c.arc(-2 * k, 0, 1.2 * k * C.hatch, 0, TAU); c.fill(); }
  c.fillStyle = '#1d2226'; c.beginPath(); c.arc(6 * k, 0, 2.7 * k, 0, TAU); c.fill();
  c.fillStyle = 'rgba(120,220,255,.75)'; c.beginPath(); c.arc(6.4 * k, -.6 * k, 1 * k, 0, TAU); c.fill();
  const pulse = .5 + .5 * Math.sin(tNow * (C.state === 'scan' ? 14 : 3));
  c.fillStyle = `rgba(95,240,221,${.35 + .65 * pulse})`; c.beginPath(); c.arc(-3.5 * k, 0, 1.6 * k, 0, TAU); c.fill();
  c.restore();
}
function drawScan(c) {
  if (C.state !== 'scan' && C.state !== 'hold') return;
  const f = C.fish, k = L.k, t = C.state === 'scan' ? C.t : 4 + C.t, cx = C.bob.x, cy = C.bob.y, R = f.len * .8;
  const fade = Math.min(1, t * 3);
  const g = c.createRadialGradient(cx, cy, 0, cx, cy, R); g.addColorStop(0, `rgba(110,245,228,${.22 * fade})`); g.addColorStop(1, 'rgba(110,245,228,0)');
  c.fillStyle = g; c.beginPath(); c.arc(cx, cy, R, 0, TAU); c.fill();
  c.lineWidth = 1.4 * k;
  for (let i = 0; i < 3; i++) { const p = ((t * 1.6 + i / 3) % 1); c.strokeStyle = `rgba(150,250,238,${.55 * (1 - p) * fade})`; c.beginPath(); c.arc(cx, cy, R * p, 0, TAU); c.stroke(); }
  const a = t * 4.2, sg = c.createLinearGradient(cx, cy, cx + Math.cos(a) * R, cy + Math.sin(a) * R);
  sg.addColorStop(0, `rgba(170,255,244,${.8 * fade})`); sg.addColorStop(1, 'rgba(170,255,244,0)');
  c.strokeStyle = sg; c.lineWidth = 2 * k; c.beginPath(); c.moveTo(cx, cy); c.lineTo(cx + Math.cos(a) * R, cy + Math.sin(a) * R); c.stroke();
  const m = f.P[5], half = f.len * (.48 + .5 * Math.max(0, 1 - t * 3)), L0 = half * .32;
  c.strokeStyle = `rgba(160,255,242,${.95 * fade})`; c.lineWidth = 2 * k; c.lineCap = 'round'; c.beginPath();
  for (const [sx2, sy2] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { const px = m.x + sx2 * half, py = m.y + sy2 * half; c.moveTo(px - sx2 * L0, py); c.lineTo(px, py); c.lineTo(px, py - sy2 * L0); }
  c.stroke();
  const tx = clamp(m.x + half + 10 * k, 10, W - 150), ty = clamp(m.y - half, 70, H - 40), prog = clamp(t / 1.35, 0, 1);
  c.font = `600 ${Math.round(13 * clamp(k, .85, 1.1))}px Figtree, system-ui, sans-serif`;
  const label = prog < 1 ? 'Scanning…' : f.sec.label, tw = Math.max(c.measureText(label).width, 70 * k) + 20;
  c.fillStyle = `rgba(8,30,34,${.72 * fade})`; c.beginPath(); c.roundRect(tx, ty, tw, 34, 9); c.fill();
  c.fillStyle = `rgba(230,255,251,${fade})`; c.fillText(label, tx + 10, ty + 18);
  c.fillStyle = 'rgba(150,250,238,.25)'; c.fillRect(tx + 10, ty + 24, tw - 20, 3);
  c.fillStyle = '#7ff3e4'; c.fillRect(tx + 10, ty + 24, (tw - 20) * prog, 3);
}

/* ---------------- dispatching ---------------- */
let spl = [];
function sprinkle(x, y) {
  const k = L.k, n = 5 + (Math.random() * 4 | 0);
  for (let i = 0; i < n; i++) { const a = Math.random() * TAU, r = Math.random() * 34 * k; food.push({ x: x + Math.cos(a) * r, y: y + Math.sin(a) * r, r: (2 + Math.random() * 1.3) * k, life: 30, vx: 0, vy: 0, land: .25 + Math.random() * .3 }); }
  while (food.length > 40) food.shift();
}
function splash(x, y, n, sp) { for (let i = 0; i < n; i++) { const a = Math.random() * TAU, v = sp * (.4 + Math.random() * .8); spl.push({ x, y, z: 2, vx: Math.cos(a) * v, vy: Math.sin(a) * v, vz: 90 + Math.random() * 110 }); } }
function flightTo(x, y) {
  const d = Math.hypot(x - C.bob.x, y - C.bob.y), side = Math.random() < .5 ? -1 : 1, nx = -(y - C.bob.y) / (d || 1), ny = (x - C.bob.x) / (d || 1);
  C.f0 = { x: C.bob.x, y: C.bob.y }; C.dur = .7 + d / 950; C.ctrl = { x: (C.bob.x + x) / 2 + nx * d * .16 * side, y: (C.bob.y + y) / 2 + ny * d * .16 * side };
}
function bez(e, a, b, c2) { const u = 1 - e; return u * u * a + 2 * u * e * b + e * e * c2; }
function castTo(f) {
  if (pageOpen || (C.state !== 'idle' && C.mission !== 'feed')) return false;
  const wasIdle = C.state === 'idle';
  C.fish = f; C.mission = 'fetch'; feedQ.length = 0;
  const ahead = f.len * .3, b = L.b;
  C.land = { x: clamp(f.pts[0].x + Math.cos(f.h) * ahead, b.l, b.r), y: clamp(f.pts[0].y + Math.sin(f.h) * ahead, b.t, b.b) };
  if (wasIdle) { C.state = 'launch'; C.t = 0; C.b0 = { x: C.bob.x, y: C.bob.y }; C.z0 = C.bob.z; C.yaw0 = C.yaw; }
  else { C.state = 'fly'; C.t = 0; C.zf = C.bob.z; flightTo(C.land.x, C.land.y); }
  f.lure = true; f.target = null; f.flee = 0;
  document.body.classList.add('busy'); hovered = null;
  sfx.whoosh(); sfx.plink(.05, 900);
  return true;
}
function requestFeed(x, y) {
  if (C.mission === 'fetch') return;
  const p = { x: clamp(x, 8, W - 8), y: clamp(y, 8, H - 8) };
  if (C.state === 'idle') {
    C.mission = 'feed'; C.land = p; C.state = 'launch'; C.t = 0; C.b0 = { x: C.bob.x, y: C.bob.y }; C.z0 = C.bob.z; C.yaw0 = C.yaw; C.dropped = false; sfx.whoosh();
  } else if (C.state === 'return') {
    C.state = 'fly'; C.t = 0; C.zf = C.bob.z; C.land = p; C.dropped = false; flightTo(p.x, p.y);
  } else if (feedQ.length < 5) feedQ.push(p);
}
function drawMarkers(c) {
  if (C.mission !== 'feed') return;
  const pts = (C.state === 'launch' || C.state === 'fly' || (C.state === 'drop' && !C.dropped)) ? [C.land, ...feedQ] : feedQ.slice();
  const k = L.k, pu = .5 + .5 * Math.sin(tNow * 5);
  pts.forEach((p, i) => {
    c.strokeStyle = `rgba(150,250,238,${.85 - i * .1})`; c.lineWidth = 1.6 * k; c.setLineDash([4 * k, 3.5 * k]);
    c.beginPath(); c.arc(p.x, p.y, (11 + pu * 3) * k, tNow, tNow + TAU); c.stroke(); c.setLineDash([]);
    c.fillStyle = 'rgba(150,250,238,.9)'; c.beginPath(); c.arc(p.x, p.y, 2 * k, 0, TAU); c.fill();
  });
}
function updateCast(dt) {
  const k = L.k, pad = L.pad; C.t += dt; const t = C.t; C.hatch = Math.max(0, (C.hatch || 0) - dt * 1.4);
  { // head turns to watch the drone, or the cursor; a neck turns about 70° each way, no further
    const hp = toWorld(-11 * k + C.lean, 0), tg = C.state !== 'idle' ? C.bob : (look.x > -900 ? look : null);
    let want = Math.sin(tNow * .23) * .3;
    if (tg) { const rel = wrapA(Math.atan2(tg.y - hp.y, tg.x - hp.x) - L.face); want = Math.abs(rel) > 2.3 ? 0 : clamp(rel, -1.2, 1.2); }
    C.headYaw += (want - C.headYaw) * Math.min(1, dt * (tg ? 4.5 : 1.5));
  }
  C.rot += dt * (C.state === 'idle' ? 16 : 60);
  sfx.hum(C.state === 'idle' ? .25 : C.state === 'scan' || C.state === 'hold' ? .7 : 1);
  switch (C.state) {
    case 'idle': {
      C.bob.x = lerp(C.bob.x, pad.x, Math.min(1, dt * 4)); C.bob.y = lerp(C.bob.y, pad.y, Math.min(1, dt * 4));
      C.bob.z = lerp(C.bob.z, 6 * k + Math.sin(tNow * 2.1) * 1.4 * k, Math.min(1, dt * 3));
      C.yaw = lerpA(C.yaw, L.face + Math.sin(tNow * .35) * .2, Math.min(1, dt * 2));
      break;
    }
    case 'launch': {
      const u = clamp(t / .5, 0, 1), e = ease(u), aim = Math.atan2(C.land.y - C.b0.y, C.land.x - C.b0.x);
      C.bob.z = lerp(C.z0, 72 * k, e); C.yaw = lerpA(C.yaw0, aim, e);
      if (u >= 1) { C.state = 'fly'; C.t = 0; C.zf = C.bob.z; flightTo(C.land.x, C.land.y); }
      break;
    }
    case 'fly': {
      const f = C.fish, fetch = C.mission === 'fetch';
      if (fetch) { C.land.x = lerp(C.land.x, clamp(f.pts[0].x, L.b.l, L.b.r), Math.min(1, dt * 1.2)); C.land.y = lerp(C.land.y, clamp(f.pts[0].y, L.b.t, L.b.b), Math.min(1, dt * 1.2)); }
      const u = clamp(t / C.dur, 0, 1), e = ease(u), px = C.bob.x, py = C.bob.y;
      C.bob.x = bez(e, C.f0.x, C.ctrl.x, C.land.x); C.bob.y = bez(e, C.f0.y, C.ctrl.y, C.land.y);
      if (Math.hypot(C.bob.x - px, C.bob.y - py) > .3) C.yaw = lerpA(C.yaw, Math.atan2(C.bob.y - py, C.bob.x - px), Math.min(1, dt * 6));
      const zEnd = fetch ? 50 * k : 40 * k;
      C.bob.z = u < .6 ? lerp(C.zf, 72 * k, ease(clamp(u / .3, 0, 1))) : lerp(72 * k, zEnd, (u - .6) / .4);
      downwash(dt, .09, .07);
      if (u >= 1 && !fetch) { C.state = 'drop'; C.t = 0; C.dropped = false; break; }
      if (u >= 1) { C.state = 'scan'; C.t = 0; C.dropped = false; }
      break;
    }
    case 'scan': {
      const f = C.fish, mx = f.pts[0].x + Math.cos(f.h) * f.len * .32, my = f.pts[0].y + Math.sin(f.h) * f.len * .32;
      if (!C.dropped) { C.bob.x = lerp(C.bob.x, mx, Math.min(1, dt * 2.5)); C.bob.y = lerp(C.bob.y, my, Math.min(1, dt * 2.5)); }
      C.bob.z = 46 * k + Math.sin(t * 3) * 2 * k; C.yaw = lerpA(C.yaw, f.h, Math.min(1, dt * 2));
      downwash(dt, .08, .07);
      if (t > 1.4 && !C.dropped) {
        C.dropped = true; C.hatch = 1;
        for (let i = 0; i < 4; i++) { const a = Math.random() * TAU, r = Math.random() * 9 * k; food.push({ x: mx + Math.cos(a) * r, y: my + Math.sin(a) * r, r: (2.2 + Math.random() * 1.2) * k, life: 30, vx: 0, vy: 0, land: .3 + Math.random() * .2, owner: f }); }
        f.lure = false; f.target = null; f.flee = 0; f.food = null;
        sfx.plink(.05, 1100); setTimeout(() => sfx.plink(.04, 1300), 90);
      }
      const left = C.dropped && food.some(p => p.owner === f);
      if (C.dropped && ((!left && t > 2) || t > 4.8)) {
        for (let i = food.length - 1; i >= 0; i--) if (food[i].owner === f) food.splice(i, 1);
        C.state = 'hold'; C.t = 0; sfx.plink(.07, 2000); openPage(f.sec, { x: f.pts[0].x, y: f.pts[0].y });
      }
      break;
    }
    case 'drop': {
      C.bob.z = 40 * k + Math.sin(t * 4) * 1.5 * k; downwash(dt, .08, .07);
      if (t > .3 && !C.dropped) {
        C.dropped = true; C.hatch = 1; const n = 6 + (Math.random() * 4 | 0);
        for (let i = 0; i < n; i++) { const a = Math.random() * TAU, r = Math.random() * 16 * k; food.push({ x: C.bob.x + Math.cos(a) * r, y: C.bob.y + Math.sin(a) * r, r: (2 + Math.random() * 1.3) * k, life: 30, vx: Math.cos(a) * 6, vy: Math.sin(a) * 6, land: .3 + Math.random() * .3 }); }
        while (food.length > 50) food.shift();
        sfx.plink(.05, 1100); setTimeout(() => sfx.plink(.04, 1300), 90);
      }
      if (t > .8) {
        if (feedQ.length) { C.land = feedQ.shift(); C.state = 'fly'; C.t = 0; C.zf = C.bob.z; C.dropped = false; flightTo(C.land.x, C.land.y); }
        else { C.state = 'return'; C.t = 0; C.z0 = C.bob.z; flightTo(L.pad.x, L.pad.y); }
      }
      break;
    }
    case 'hold': { C.bob.z = 50 * k + Math.sin(tNow * 3) * 2 * k; downwash(dt, .12, .06); break; }
    case 'return': {
      const u = clamp(t / C.dur, 0, 1), e = ease(u), px = C.bob.x, py = C.bob.y;
      C.bob.x = bez(e, C.f0.x, C.ctrl.x, pad.x); C.bob.y = bez(e, C.f0.y, C.ctrl.y, pad.y);
      if (u < .85 && Math.hypot(C.bob.x - px, C.bob.y - py) > .3) C.yaw = lerpA(C.yaw, Math.atan2(C.bob.y - py, C.bob.x - px), Math.min(1, dt * 6));
      else C.yaw = lerpA(C.yaw, L.face, Math.min(1, dt * 3));
      C.bob.z = u < .7 ? lerp(C.z0, 76 * k, ease(clamp(u / .3, 0, 1))) : lerp(76 * k, 6 * k, ease((u - .7) / .3));
      downwash(dt, .09, .07);
      if (u >= 1) { C.state = 'idle'; C.t = 0; C.fish = null; C.mission = null; document.body.classList.remove('busy'); sfx.plink(.04, 600); }
      break;
    }
  }
}
