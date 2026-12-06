/* Resizing, the animation loop, and starting everything up. Loaded last. */
'use strict';

/* ---------------- resize ---------------- */
function resize() {
  W = innerWidth; H = innerHeight;
  const dpr = devicePixelRatio || 1;
  S = Math.min(dpr, 1.5, Math.sqrt(3.4e6 / (W * H))); SD = Math.min(dpr, 2);
  gc.width = Math.round(W * S); gc.height = Math.round(H * S);
  fishC.width = gc.width; fishC.height = gc.height;
  sc.width = Math.round(W * SD); sc.height = Math.round(H * SD);
  shC.width = Math.ceil(W / 4); shC.height = Math.ceil(H / 4);
  layout(); buildRocks(); buildFloor(); buildStatic(); buildPads(); simInit(); placeFish();
  if (C.state === 'idle') { C.bob.x = L.pad.x; C.bob.y = L.pad.y; C.bob.z = 6 * L.k; C.yaw = L.face; }
  if (gl) {
    gl.viewport(0, 0, gc.width, gc.height);
    gl.activeTexture(gl.TEXTURE0); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, floorC);
  }
}
let rzT = 0;
addEventListener('resize', () => { clearTimeout(rzT); rzT = setTimeout(resize, 160); });

/* ---------------- frame ---------------- */
let textK = 0, last = performance.now(), acc = 0, fade = 0, dripT = 1.2, leafT = 6, pondPaused = false;
function frame(now) {
  const dt = Math.min(.05, (now - last) / 1000); last = now; tNow += dt; fade = Math.min(1, fade + dt / 1.8);
  acc += dt; let steps = 0; while (acc > 1 / 60 && steps < 3) { simStep(); acc -= 1 / 60; steps++; } if (steps === 3) acc = 0; if (steps) simEncode();
  if (mouse.mouse && mouse.x > -900 && !pageOpen && C.mission !== 'fetch') hovered = hitFish(mouse.x, mouse.y, 8); else if (C.mission === 'fetch') hovered = null;
  if (hovered !== lastHover) { if (hovered) { drop(hovered.pts[0].x, hovered.pts[0].y, 2.4, .2); sfx.plink(.025, 900); } lastHover = hovered; gc.style.cursor = hovered ? 'pointer' : ''; }
  updateCast(dt);
  for (const f of fish) updateFish(f, dt);
  dripT -= dt; if (dripT < 0) { dripT = 2.5 + Math.random() * 5; const b = L.b, x = lerp(b.l, b.r, Math.random()), y = lerp(b.t, b.b, Math.random()); drop(x, y, 1.8, .3); sfx.plink(.02 + Math.random() * .03, 500 + Math.random() * 700); }
  leafT -= dt; if (leafT < 0) { leafT = 9 + Math.random() * 8; const l = leaves[Math.random() * leaves.length | 0]; l.x = lerp(L.b.l, L.b.r, Math.random()); l.y = lerp(L.b.t, L.b.b, Math.random()); l.fall = 1; }
  for (const p of pads) {
    const g = gradAt(p.x, p.y);
    p.vx += (-g[0] * 260 - p.ox * 1.2) * dt; p.vy += (-g[1] * 260 - p.oy * 1.2) * dt; p.vx *= 1 - dt * 1.2; p.vy *= 1 - dt * 1.2;
    p.ox += p.vx * dt; p.oy += p.vy * dt; p.x = p.hx + p.ox; p.y = p.hy + p.oy; p.rot = p.rot0 + Math.sin(tNow * .15 + p.ph) * .06 + p.ox * .004;
  }
  for (const l of leaves) {
    const g = gradAt(l.x, l.y);
    l.vx += (-g[0] * 160 + Math.sin(tNow * .1 + l.r) * .6) * dt; l.vy += (-g[1] * 160) * dt; l.vx *= 1 - dt * .4; l.vy *= 1 - dt * .4;
    if (!l.fall) { l.x += (l.vx + 3) * dt; l.y += (l.vy + 1) * dt; l.a += l.va * dt; }
    else { l.fall = Math.max(0, l.fall - dt / 1.6); l.a += dt * 2.2; if (!l.fall) drop(l.x, l.y, 2, .3); }
    if (l.x > W + 30) l.x = -30; if (l.x < -30) l.x = W + 30; if (l.y > H + 30) l.y = -30; if (l.y < -30) l.y = H + 30;
  }
  for (let i = food.length - 1; i >= 0; i--) { const p = food[i]; if (p.land > 0) { p.land -= dt; if (p.land <= 0) { p.land = 0; drop(p.x, p.y, 1.3, .1); } continue; } const g = gradAt(p.x, p.y); p.vx += -g[0] * 120 * dt; p.vy += -g[1] * 120 * dt; p.vx *= 1 - dt; p.vy *= 1 - dt; p.x += (p.vx + Math.sin(tNow * .4 + i) * 2) * dt; p.y += p.vy * dt; p.life -= dt; if (p.life <= 0) food.splice(i, 1); }
  mouse.still += dt;
  if (mouse.mouse && mouse.still > 1.2 && mouse.x > -900 && !pageOpen && C.state === 'idle' && !food.length && !hovered) { mouse.cur -= dt; if (mouse.cur < 0) { mouse.cur = 2.2; if (fish.filter(f => f.mode === 'curious').length < 2) { let best = null, bd = 420 * L.k; for (const f of fish) { if (f.mode === 'curious' || f.target || f.lure || f.flee > 0) continue; const d = Math.hypot(f.pts[0].x - mouse.x, f.pts[0].y - mouse.y); if (d < bd) { bd = d; best = f; } } if (best) { best.mode = 'curious'; best.modeT = 7; best.food = null; } } } }
  for (const m of motes) { const g = gradAt(m.x, m.y); m.vx += (-g[0] * 220 + Math.sin(tNow * .2 + m.p) * .8) * dt; m.vy += (-g[1] * 220 + Math.cos(tNow * .17 + m.p) * .8) * dt; m.vx *= 1 - dt * .6; m.vy *= 1 - dt * .6; m.x += (m.vx + 2.5) * dt; m.y += (m.vy + .8) * dt; if (m.x > W + 5) m.x = -5; if (m.x < -5) m.x = W + 5; if (m.y > H + 5) m.y = -5; if (m.y < -5) m.y = H + 5; }
  for (let i = spl.length - 1; i >= 0; i--) { const p = spl[i]; p.vz -= 600 * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; if (p.z < 0) { drop(p.x, p.y, 1.2, .06); spl.splice(i, 1); } }
  if (reveal.dir) {
    reveal.t = clamp(reveal.t + dt / (reduced ? .25 : reveal.dir > 0 ? .9 : .75) * reveal.dir, 0, 1);
    if ((reveal.dir > 0 && reveal.t >= 1) || (reveal.dir < 0 && reveal.t <= 0)) { const d = reveal.done; reveal.dir = 0; reveal.done = null; if (d) d(); }
  }
  const ink = reveal.t > .5; if (ink !== document.body.classList.contains('paged')) document.body.classList.toggle('paged', ink);
  // pause the pond behind open pages: draw one last full frame under the dark tint, then stop drawing until the page closes
  const covered = reveal.t >= 1 && !reveal.dir && page.classList.contains('open');
  if (covered && pondPaused) { requestAnimationFrame(frame); return; }
  pondPaused = covered;
  if (ring.on) { ring.t += dt; ring.r = ring.t * Math.max(W, H) * .75; ring.a = ring.amp * Math.pow(1 - clamp(ring.t / 1.8, 0, 1), 2); if (ring.t > 1.8) { ring.on = false; ring.a = 0; } }

  // fish layer + shadow layer
  fx.setTransform(1, 0, 0, 1, 0, 0); fx.clearRect(0, 0, fishC.width, fishC.height); fx.setTransform(S, 0, 0, S, 0, 0);
  shx.setTransform(1, 0, 0, 1, 0, 0); shx.clearRect(0, 0, shC.width, shC.height); shx.setTransform(.25, 0, 0, .25, 0, 0);
  const order = fish.slice().sort((a, b) => b.depth - a.depth), k = L.k;
  for (const f of order) drawKoi(fx, f);
  shx.fillStyle = 'rgba(0,0,0,.72)';
  for (const f of order) { const o = (7 + (1 - f.depth) * 13) * k; shx.save(); shx.translate(o * .6, o * .8); bodyPath(shx, f); shx.fill(); tailPath(shx, f); shx.fill(); shx.restore(); }
  shx.fillStyle = 'rgba(0,0,0,.95)';
  for (const p of pads) { shx.beginPath(); shx.arc(p.x + 7 * k, p.y + 9 * k, p.r * .97, 0, TAU); shx.fill(); }
  for (const p of food) { shx.beginPath(); shx.arc(p.x + 3 * k, p.y + 4 * k, p.r * 1.2, 0, TAU); shx.fill(); }
  for (const l of leaves) { const o = (5 + l.fall * 40) * k; shx.save(); shx.translate(l.x + o * .6, l.y + o * .8); shx.rotate(l.a); leafPath(shx, l.r); shx.fill(); shx.restore(); }

  // surface layer
  sx.setTransform(1, 0, 0, 1, 0, 0); sx.clearRect(0, 0, sc.width, sc.height); sx.setTransform(SD, 0, 0, SD, 0, 0);
  for (const p of pads) {
    const sz = p.spr.width / SD; sx.save(); sx.translate(p.x, p.y); sx.rotate(p.rot); sx.drawImage(p.spr, -sz / 2, -sz / 2, sz, sz);
    if (p.fl) { const fs = p.fl.width / SD; sx.rotate(-p.rot * 1.4 + tNow * .02); sx.drawImage(p.fl, p.fo[0] - fs / 2, p.fo[1] - fs / 2, fs, fs); }
    sx.restore();
  }
  for (const m of motes) { sx.fillStyle = `rgba(255,253,240,${m.a * (.75 + .25 * Math.sin(tNow * 1.3 + m.p))})`; sx.beginPath(); sx.arc(m.x, m.y, m.s, 0, TAU); sx.fill(); }
  for (const l of leaves) {
    const s = 1 + l.fall * .8; sx.save(); sx.translate(l.x, l.y); sx.rotate(l.a); sx.scale(s, s); sx.globalAlpha = 1 - l.fall * .25;
    leafPath(sx, l.r); sx.fillStyle = l.col; sx.fill(); sx.strokeStyle = 'rgba(120,80,20,.4)'; sx.lineWidth = .7; sx.beginPath(); sx.moveTo(-l.r * .9, 0); sx.lineTo(l.r * .9, 0); sx.stroke();
    sx.restore();
  }
  for (const p of food) { const s = 1 + p.land * 2.5; sx.globalAlpha = Math.min(1, p.life / 2); sx.fillStyle = '#8a5a2e'; sx.beginPath(); sx.arc(p.x, p.y, p.r * s, 0, TAU); sx.fill(); sx.fillStyle = 'rgba(255,225,170,.6)'; sx.beginPath(); sx.arc(p.x - p.r * .35 * s, p.y - p.r * .35 * s, p.r * .4 * s, 0, TAU); sx.fill(); }
  sx.globalAlpha = 1;
  drawMarkers(sx);
  sx.drawImage(staticC, 0, 0, W, H);
  drawFisher(sx); drawScan(sx); drawDrone(sx);
  sx.fillStyle = 'rgba(255,255,255,.85)';
  for (const p of spl) { sx.beginPath(); sx.arc(p.x, p.y - p.z * .2, 1.6 * k * (1 + p.z / 70), 0, TAU); sx.fill(); }
  drawReveal(sx);

  // water
  if (gl) {
    gl.uniform2f(U.uRes, W, H); gl.uniform1f(U.uT, reduced ? tNow * .4 : tNow); gl.uniform1f(U.uFade, ease(fade));
    textK = lerp(textK, document.body.classList.contains('busy') || pageOpen ? 0 : 1, Math.min(1, dt * 2.5));
    gl.uniform4f(U.uText, L.text.x0, L.text.y0, L.text.x1, L.text.y1); gl.uniform1f(U.uTextK, textK);
    gl.uniform4f(U.uRing, ring.x, ring.y, ring.r, ring.a); gl.uniform2f(U.uShTex, 1 / shC.width, 1 / shC.height); gl.uniform2f(U.uRipS, W / (gw * CELL), H / (gh * CELL));
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
    gl.activeTexture(gl.TEXTURE1); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, fishC);
    gl.activeTexture(gl.TEXTURE2); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, shC);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
    gl.activeTexture(gl.TEXTURE3); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gw, gh, 0, gl.RGBA, gl.UNSIGNED_BYTE, R8);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  } else if (wx2) {
    wx2.setTransform(1, 0, 0, 1, 0, 0); wx2.drawImage(floorC, 0, 0, gc.width, gc.height); wx2.globalAlpha = .35; wx2.drawImage(shC, 0, 0, gc.width, gc.height); wx2.globalAlpha = 1; wx2.drawImage(fishC, 0, 0);
  }

  // hover tag
  const show = hovered && C.mission !== 'fetch' && !pageOpen;
  if (show) {
    if (tagT.textContent !== hovered.sec.label) { tagT.textContent = hovered.sec.label; tagS.textContent = hovered.sec.sub; tagX = hovered.pts[0].x; tagY = hovered.pts[0].y; }
    tagX = lerp(tagX, hovered.pts[0].x, Math.min(1, dt * 10)); tagY = lerp(tagY, hovered.pts[0].y, Math.min(1, dt * 10));
    const tw = tag.offsetWidth, th = tag.offsetHeight;
    tag.style.transform = `translate(${clamp(tagX - tw / 2, 8, W - tw - 8)}px,${clamp(tagY - hovered.w - th - 18, 8, H - th - 8)}px)`;
  }
  tag.classList.toggle('on', !!show);
  requestAnimationFrame(frame);
}

resize();
if (document.fonts && document.fonts.ready) document.fonts.ready.then(textRect);
for (let i = 0; i < 5; i++) setTimeout(() => { const b = L.b; drop(lerp(b.l, b.r, Math.random()), lerp(b.t, b.b, Math.random()), 3, .6); }, 300 + i * 380);
const startSec = SECTIONS.find(s => s.id === location.hash.slice(1));
if (startSec) setTimeout(() => castTo(fish.find(f => f.sec === startSec)), 1300);
requestAnimationFrame(t => { last = t; frame(t); });
