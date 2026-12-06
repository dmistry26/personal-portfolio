/* Opening and closing the section pages, and the #links in the address bar. */
'use strict';

/* ---------------- page ---------------- */
const page = $('#page'), pin = page.querySelector('.pin');
let pageOpen = false, current = null, lastFocus = null;
const ring = { x: 0, y: 0, r: 0, a: 0, t: 0, on: false };
function startRing(x, y, amp) { Object.assign(ring, { x, y, r: 0, a: amp, t: 0, on: !reduced, amp }); }
function fillPage(sec) {
  current = sec;
  page.style.setProperty('--ac', sec.accent);
  $('#pTitle').textContent = sec.title; $('#pLede').textContent = sec.lede;
  $('#pCap').innerHTML = ''; const sp = document.createElement('span'); sp.textContent = sec.variety; $('#pCap').append(sp, document.createTextNode(' koi · ' + sec.label));
  $('#pBody').innerHTML = sec.body;
  const ma = $('#mailAddr'); if (ma) ma.textContent = SITE.email;
  const cb = $('#copyMail'); if (cb) cb.addEventListener('click', () => { const done = () => { cb.textContent = 'Copied'; setTimeout(() => cb.textContent = 'Copy email', 1600); }; try { navigator.clipboard.writeText(SITE.email).then(done, () => { cb.textContent = 'Select the address above'; }); } catch (e) { cb.textContent = 'Select the address above'; } });
  const nx = SECTIONS[(SECTIONS.indexOf(sec) + 1) % SECTIONS.length];
  $('#next').innerHTML = ''; const sm = document.createElement('small'); sm.textContent = 'Next koi'; const nsp = document.createElement('span'); nsp.textContent = nx.label + ' →';
  $('#next').append(sm, nsp); $('#next').dataset.id = nx.id;
  requestAnimationFrame(() => previewKoi(sec));
}
// The koi at the top of each section page swims like a real fish holding its place in a gentle current:
// the head wanders, the body follows the head's path, the tail beats, and the eyes follow your cursor.
let koiAnim = 0;
function previewKoi(sec) {
  const cv = $('#pKoi'), src = fish.find(f => f.sec === sec), token = ++koiAnim;
  let f = null, w = 0, h = 0, d = 1, len = 0, hx0 = 0, t = Math.random() * 20, last = performance.now(), px = 0;
  const setup = () => {
    w = cv.clientWidth || 320; h = cv.clientHeight || 140; d = Math.min(devicePixelRatio || 1, 2);
    cv.width = w * d; cv.height = h * d;
    len = Math.min(w * .55, h * 1.15, 220);
    f = makeKoi(sec, src.idx, len, 0, 0, 0, mulberry(3), src.pat);
    f.ph = 1.4; f.spd = f.base; f.depth = 0; hx0 = w / 2 + len * .5;
    for (let i = 0; i < f.N; i++) { f.pts[i].x = hx0 - i * f.seg; f.pts[i].y = h / 2; }
    px = hx0;
  };
  const draw = now => {
    if (token !== koiAnim) return; // a newer page took over
    if ((cv.clientWidth || 320) !== w || (cv.clientHeight || 140) !== h) setup();
    const dt = Math.min(.05, Math.max(0, now - last) / 1000); last = now; t += dt;
    const r = cv.getBoundingClientRect(), mx = look.x - r.left, my = look.y - r.top, cursor = look.x > -900;
    // where the head wants to be: a slow wander, nudged a little toward the cursor's height
    const lean = cursor ? clamp((my - h / 2) * .12, -h * .1, h * .1) : 0;
    const hx = hx0 + Math.sin(t * .31) * len * .1 + Math.sin(t * .83) * len * .035;
    const hy = h / 2 + Math.sin(t * .9) * h * .13 + Math.sin(t * .37 + 1) * h * .07 + lean;
    const head = f.pts[0]; head.x = hx; head.y = lerp(head.y, hy, Math.min(1, dt * 4));
    // the water flows past, so the body trails behind along the path the head took
    const flow = len * .9;
    for (let i = 1; i < f.N; i++) f.pts[i].x -= flow * dt;
    for (let i = 1; i < f.N; i++) { const a = f.pts[i - 1], p = f.pts[i], dx = p.x - a.x, dy = p.y - a.y, dd = Math.hypot(dx, dy) || 1; p.x = a.x + dx / dd * f.seg; p.y = a.y + dy / dd * f.seg; }
    // swim harder when surging forward, ease off when drifting back
    const vx = dt > 0 ? (hx - px) / dt : 0; px = hx;
    f.spd = f.base * clamp((flow + vx) / flow, .6, 1.6);
    f.ph += dt * (1.4 + f.spd / f.len * 8);
    f.look = cursor ? { x: mx, y: my } : { x: head.x + len, y: head.y };
    const c = cv.getContext('2d'); c.setTransform(d, 0, 0, d, 0, 0); c.clearRect(0, 0, w, h);
    c.save(); c.translate(6, 10); c.globalAlpha = .18; c.filter = 'blur(6px)'; geom(f); bodyPath(c, f); c.fillStyle = '#0b3036'; c.fill(); c.restore();
    drawKoi(c, f);
    if (pageOpen && !reduced) requestAnimationFrame(draw);
  };
  setup(); draw(last);
}
const PAGE_TINT = 'rgba(3,20,24,.76)'; // how dark the pond looks behind section pages
const reveal = { t: 0, dir: 0, x: 0, y: 0, col: '#eef5f2', done: null };
let closing = false;
function runReveal(dir, x, y, done) { reveal.dir = dir; reveal.x = x; reveal.y = y; reveal.done = done; reveal.col = PAGE_TINT; }
function drawReveal(c) {
  if (reveal.t <= 0) return;
  c.fillStyle = reveal.col;
  if (reveal.t >= 1) { c.fillRect(0, 0, W, H); return; }
  const far = Math.hypot(Math.max(reveal.x, W - reveal.x), Math.max(reveal.y, H - reveal.y)) + 60;
  const e = ease(reveal.t), R = e * far, amp = Math.min(22, R * .07) * (1 - e * .6), n = 72;
  c.beginPath();
  for (let i = 0; i <= n; i++) {
    const a = i / n * TAU, r = R + Math.sin(a * 5 + tNow * 5) * amp + Math.sin(a * 9 - tNow * 3.4) * amp * .5 + Math.sin(a * 3 + tNow * 2) * amp * .4;
    const px = reveal.x + Math.cos(a) * r, py = reveal.y + Math.sin(a) * r; i ? c.lineTo(px, py) : c.moveTo(px, py);
  }
  c.closePath(); c.fill();
  c.lineWidth = 3; c.strokeStyle = 'rgba(255,255,255,.55)'; c.stroke();
  c.lineWidth = 10; c.strokeStyle = 'rgba(255,255,255,.12)'; c.stroke();
}
function openPage(sec, at) {
  fillPage(sec);
  lastFocus = document.activeElement; pageOpen = true; closing = false;
  startRing(at.x, at.y, 1.5); sfx.splash(1);
  setHash(sec.id);
  runReveal(1, at.x, at.y, () => {
    if (!pageOpen || closing) return;
    page.scrollTop = 0; page.classList.add('open'); page.setAttribute('aria-hidden', 'false');
    document.body.classList.add('shown');
    setTimeout(() => { if (pageOpen && !closing) $('#back').focus({ preventScroll: true }); }, 120);
  });
}
function closePage() {
  if (!pageOpen || closing) return;
  closing = true;
  const visible = page.classList.contains('open');
  page.classList.remove('open'); page.setAttribute('aria-hidden', 'true'); document.body.classList.remove('shown');
  setHash('');
  setTimeout(() => {
    pageOpen = false; closing = false;
    const f = C.fish;
    C.state = 'return'; C.t = 0; C.z0 = C.bob.z; flightTo(L.pad.x, L.pad.y);
    if (f) { f.target = null; f.lure = false; f.flee = 1.1; f.fleeFrom = { x: C.bob.x - Math.cos(f.h) * 20, y: C.bob.y - Math.sin(f.h) * 20 }; }
    runReveal(-1, C.bob.x, C.bob.y, null);
    drop(C.bob.x, C.bob.y, 3, .6); startRing(C.bob.x, C.bob.y, .9); sfx.whoosh();
    if (lastFocus && lastFocus.focus) lastFocus.focus({ preventScroll: true });
  }, visible ? 300 : 0);
}
function switchTo(sec) {
  if (pageOpen) {
    if (current === sec) return;
    const old = C.fish, nf = fish.find(f => f.sec === sec);
    if (old) { old.target = null; old.flee = 1; old.fleeFrom = { x: C.bob.x, y: C.bob.y }; }
    nf.target = C.bob; nf.flee = 0; C.fish = nf;
    washWave(() => { fillPage(sec); page.scrollTop = 0; setHash(sec.id); });
    sfx.wash();
  } else castTo(fish.find(f => f.sec === sec));
}
let hashSet = '';
function setHash(id) {
  hashSet = id;
  try { if (id) location.hash = id; else if (location.hash) history.replaceState(null, '', location.pathname + location.search); } catch (e) { try { location.hash = id; } catch (e2) { } }
}
addEventListener('hashchange', () => {
  const id = location.hash.slice(1); if (id === hashSet) return; hashSet = id;
  const sec = SECTIONS.find(s => s.id === id);
  if (!sec) { if (pageOpen) closePage(); } else switchTo(sec);
});
