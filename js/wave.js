/* Wave transition: a sheet of water washes across the screen when you move between section pages. */
'use strict';

const WAVE_DUR = 1.25; // seconds for the whole wash, in and out
const wave = { cv: null, c: null, t: 0, on: false, swapped: false, swap: null, queued: null, start: 0, W: 0, H: 0, d: 1 };
const smooth = u => u * u * (3 - 2 * u);

// Start a wash. `swap` runs at the moment the water fully covers the screen.
function washWave(swap) {
  if (reduced) { swap(); return; }
  if (wave.on) { if (!wave.swapped) wave.swap = swap; else wave.queued = swap; return; }
  if (!wave.cv) {
    wave.cv = document.createElement('canvas'); wave.cv.id = 'wave'; wave.cv.setAttribute('aria-hidden', 'true');
    document.body.append(wave.cv); wave.c = wave.cv.getContext('2d');
  }
  wave.W = innerWidth; wave.H = innerHeight; wave.d = Math.min(devicePixelRatio || 1, 2);
  wave.cv.width = Math.round(wave.W * wave.d); wave.cv.height = Math.round(wave.H * wave.d);
  Object.assign(wave, { t: 0, on: true, swapped: false, swap, start: performance.now() });
  wave.cv.style.display = 'block';
  requestAnimationFrame(waveFrame);
}

// x position of a wavy edge at height y
function waveEdge(e, y, t, A) {
  return e + Math.sin(y * .011 + t * 5.5) * A * .55 + Math.sin(y * .029 - t * 3.7) * A * .25 + Math.sin(y * .067 + t * 8) * A * .08;
}

function waveFrame(now) {
  wave.t = Math.max(0, now - wave.start) / 1000; // timed by the clock, so it takes the same time on slow devices
  const { c, W, H, d } = wave, t = wave.t, p = clamp(t / WAVE_DUR, 0, 1), A = clamp(W * .05, 26, 60);
  const lead = lerp(-A * 2, W + A * 2, smooth(clamp(p / .55, 0, 1)));          // front of the water
  const trail = lerp(-A * 2, W + A * 2, smooth(clamp((p - .47) / .53, 0, 1))); // back of the water
  if (!wave.swapped && p >= .5) { wave.swapped = true; const s = wave.swap; wave.swap = null; if (s) s(); }

  c.setTransform(d, 0, 0, d, 0, 0); c.clearRect(0, 0, W, H);
  c.lineJoin = c.lineCap = 'round';
  const step = 12, ys = [];
  for (let y = -step; y <= H + step; y += step) ys.push(y);
  const edge = (e, tt, amp) => { c.beginPath(); ys.forEach((y, i) => { const x = waveEdge(e, y, tt, amp); i ? c.lineTo(x, y) : c.moveTo(x, y); }); };

  // the water itself
  c.beginPath();
  ys.forEach((y, i) => { const x = waveEdge(lead, y, t, A); i ? c.lineTo(x, y) : c.moveTo(x, y); });
  for (let i = ys.length - 1; i >= 0; i--) c.lineTo(waveEdge(trail, ys[i], t + 1.7, A * .8), ys[i]);
  c.closePath();
  const g = c.createLinearGradient(trail - A, 0, lead + A, 0);
  g.addColorStop(0, '#1f6a72'); g.addColorStop(.55, '#3d9298'); g.addColorStop(.9, '#79c4c0'); g.addColorStop(1, '#b6e6df');
  c.fillStyle = g; c.fill();

  // soft light ripples drifting inside the water
  c.save(); c.clip();
  c.strokeStyle = 'rgba(220,250,245,.13)'; c.lineWidth = 2;
  for (let k = 0; k < 9; k++) { const off = (k * 97 + t * 140) % (W + 400) - 200; edge(off, t * .7 + k, A * .5); c.stroke(); }
  c.restore();

  // foam on the front edge, a thinner line on the back edge
  const foam = (e, tt, amp, w, a) => { edge(e, tt, amp); c.lineWidth = w; c.strokeStyle = `rgba(255,255,255,${a})`; c.stroke(); };
  foam(lead, t, A, 7, .9); foam(lead - 14, t + .3, A, 3, .45); foam(lead - 30, t + .6, A, 2, .22);
  foam(trail, t + 1.7, A * .8, 4, .5);

  // bubbles just behind the foam
  c.fillStyle = 'rgba(255,255,255,.85)';
  for (let i = 0; i < ys.length; i++) {
    const r = Math.sin(i * 12.9898) * 43758.5453, fr = r - Math.floor(r);
    if (fr < .45) continue;
    const x = waveEdge(lead, ys[i], t, A) - fr * 22 - Math.sin(t * 9 + i) * 4;
    c.beginPath(); c.arc(x, ys[i] + Math.cos(i + t * 5) * 4, 1 + fr * 2.6, 0, TAU); c.fill();
  }

  if (p < 1) { requestAnimationFrame(waveFrame); return; }
  wave.on = false; c.clearRect(0, 0, W, H); wave.cv.style.display = 'none';
  const q = wave.queued; wave.queued = null; if (q) washWave(q);
}
