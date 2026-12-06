/* Pond sounds, generated live with the Web Audio API. */
'use strict';

/* ---------------- sound ---------------- */
const A = { ctx: null, on: false };
const sfx = {
  start() {
    const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return false;
    if (!A.ctx) {
      const c = A.ctx = new AC(); A.master = c.createGain(); A.master.gain.value = 0; A.master.connect(c.destination);
      const len = c.sampleRate * 4, buf = c.createBuffer(1, len, c.sampleRate), d = buf.getChannelData(0); let last = 0;
      for (let i = 0; i < len; i++) { last = (last + .02 * (Math.random() * 2 - 1)) / 1.02; d[i] = last * 3.5; }
      const src = c.createBufferSource(); src.buffer = buf; src.loop = true;
      const lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 520; lp.Q.value = .4;
      const lfo = c.createOscillator(); lfo.frequency.value = .07; const lg = c.createGain(); lg.gain.value = 180; lfo.connect(lg); lg.connect(lp.frequency); lfo.start();
      const g = c.createGain(); g.gain.value = .6; src.connect(lp); lp.connect(g); g.connect(A.master); src.start();
      const wb = c.createBuffer(1, c.sampleRate, c.sampleRate), wd = wb.getChannelData(0); for (let i = 0; i < wd.length; i++) wd[i] = Math.random() * 2 - 1; A.white = wb;
    }
    A.ctx.resume(); A.on = true; A.master.gain.setTargetAtTime(.5, A.ctx.currentTime, .6); return true;
  },
  stop() { A.on = false; if (A.ctx) A.master.gain.setTargetAtTime(0, A.ctx.currentTime, .3); },
  plink(vol = .06, f0 = 700) {
    if (!A.on) return; const c = A.ctx, t = c.currentTime, o = c.createOscillator(), g = c.createGain();
    o.type = 'sine'; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f0 * 2.3, t + .09);
    g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + .008); g.gain.exponentialRampToValueAtTime(.0001, t + .22);
    o.connect(g); g.connect(A.master); o.start(t); o.stop(t + .25);
  },
  noise(vol, f, dur, type, f2) {
    if (!A.on) return; const c = A.ctx, t = c.currentTime, s = c.createBufferSource(), bf = c.createBiquadFilter(), g = c.createGain();
    s.buffer = A.white; bf.type = type; bf.frequency.setValueAtTime(f, t); if (f2) bf.frequency.exponentialRampToValueAtTime(f2, t + dur);
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
    s.connect(bf); bf.connect(g); g.connect(A.master); s.start(t); s.stop(t + dur + .05);
  },
  whoosh() { this.noise(.16, 500, .4, 'bandpass', 2600); },
  hum(level) {
    if (!A.ctx) return;
    if (!A.hum) {
      const c = A.ctx, o1 = c.createOscillator(), o2 = c.createOscillator(), lp = c.createBiquadFilter(), g = c.createGain();
      o1.type = 'sawtooth'; o2.type = 'sawtooth'; o1.frequency.value = 140; o2.frequency.value = 147; lp.type = 'lowpass'; lp.frequency.value = 700; g.gain.value = 0;
      o1.connect(lp); o2.connect(lp); lp.connect(g); g.connect(A.master); o1.start(); o2.start(); A.hum = { o1, o2, lp, g, lv: -1 };
    }
    const h = A.hum; if (Math.abs(h.lv - level) < .01) return; h.lv = level; const t = A.ctx.currentTime;
    h.g.gain.setTargetAtTime(.012 + level * .03, t, .25); h.o1.frequency.setTargetAtTime(110 + level * 90, t, .3); h.o2.frequency.setTargetAtTime(116 + level * 95, t, .3); h.lp.frequency.setTargetAtTime(450 + level * 700, t, .3);
  },
  splash(v) { this.noise(.4 * v, 1900, .5, 'lowpass', 260); this.plink(.1 * v, 300); },
  // a wave washing across, panned left to right with the picture: a swell of surf, foam fizz, and a few bubbles
  wash() {
    if (!A.on) return; const c = A.ctx, t = c.currentTime, D = 1.3;
    const pan = c.createStereoPanner ? c.createStereoPanner() : null, out = pan || A.master;
    if (pan) { pan.pan.setValueAtTime(-.8, t); pan.pan.linearRampToValueAtTime(.8, t + D); pan.connect(A.master); }
    const layer = (type, f0, fPeak, f1, peak, start) => {
      const s = c.createBufferSource(), bf = c.createBiquadFilter(), g = c.createGain();
      s.buffer = A.white; s.loop = true; bf.type = type; bf.Q.value = .7;
      bf.frequency.setValueAtTime(f0, t); bf.frequency.exponentialRampToValueAtTime(fPeak, t + D * .45); bf.frequency.exponentialRampToValueAtTime(f1, t + D);
      g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(peak, t + D * .42); g.gain.exponentialRampToValueAtTime(.0001, t + D);
      s.connect(bf); bf.connect(g); g.connect(out); s.start(t + start); s.stop(t + D + .05);
    };
    layer('lowpass', 260, 1700, 300, .5, 0);       // the body of the surf
    layer('highpass', 2600, 4200, 3000, .09, .08); // foam fizz on the front edge
    for (let i = 0; i < 6; i++) setTimeout(() => this.plink(.025 + Math.random() * .02, 450 + Math.random() * 700), 380 + i * 120 + Math.random() * 80);
  },
  reel() { if (!A.on) return; for (let i = 0; i < 14; i++) setTimeout(() => this.noise(.05, 3200, .025, 'highpass'), i * 55); }
};
const listen = $('#listen');
listen.addEventListener('click', () => {
  const on = listen.getAttribute('aria-pressed') !== 'true';
  if (on) { if (!sfx.start()) return; } else sfx.stop();
  listen.setAttribute('aria-pressed', String(on)); $('#listenLabel').textContent = on ? 'Quiet the pond' : 'Hear the pond';
});
