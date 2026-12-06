/* Works out where the dock, pond edges and hero text sit for the current screen size. */
'use strict';

/* ---------------- layout ---------------- */
const ROCKS_L = [[.015, .06, .11], [.085, .0, .07], [-.01, .25, .08], [.065, .17, .042], [.02, .94, .12], [.115, 1.01, .075], [-.012, .75, .06], [.93, 1.01, .12], [.83, .975, .068], [1.0, .82, .06], [.86, .2, .058], [.875, .735, .052], [.975, .03, .085], [.52, 1.04, .05], [.42, -.035, .045]];
const ROCKS_P = [[.0, .03, .16], [.2, .0, .09], [1.0, .05, .15], [.84, -.01, .08], [-.03, .43, .09], [1.03, .52, .085], [.0, .985, .17], [.22, 1.01, .09], [.99, .99, .12], [.41, 1.02, .06]];
function toWorld(lx, ly) { return { x: L.ox + lx * L.cos - ly * L.sin, y: L.oy + lx * L.sin + ly * L.cos }; }
function layout() {
  L.port = H > W * 1.05;
  const k = L.k = clamp(Math.min(W, H) / 850, .62, 1.25);
  if (!L.port) { L.D = clamp(W * .15, 120, 300); L.hw = clamp(H * .17, 95, 175); L.ox = W - L.D; L.oy = H * .46; L.face = Math.PI; }
  else { L.D = clamp(H * .13, 100, 190); L.hw = clamp(W * .2, 70, 120); L.ox = W * .64; L.oy = H - L.D; L.face = -Math.PI / 2; }
  L.cos = Math.cos(L.face); L.sin = Math.sin(L.face);
  const wx = -.6, wy = -.8; L.lx = wx * L.cos + wy * L.sin; L.ly = -wx * L.sin + wy * L.cos;
  const m = 26 * k;
  L.b = L.port ? { l: m, r: W - m, t: m + 30 * k, b: H - L.D - 46 * k } : { l: m + 24 * k, r: L.ox - 46 * k, t: m, b: H - m };
  L.dock = L.port ? { x0: L.ox - L.hw - 12, x1: L.ox + L.hw + 12, y0: L.oy - 30 * k, y1: H + 10 } : { x0: L.ox - 30 * k, x1: W + 10, y0: L.oy - L.hw - 12, y1: L.oy + L.hw + 12 };
  L.rodL = clamp(Math.min(W, H) * .3, 150, 330);
  L.yaw0 = L.face + (L.port ? -.35 : .3);
  L.pitch0 = .32;
  L.pivot0 = toWorld(22 * k, 0);
  L.padL = { x: -6 * k, y: -Math.max(50 * k, L.hw * .52) }; L.pad = toWorld(L.padL.x, L.padL.y);
  L.baseLen = clamp(Math.min(W, H) * .2, 66, 200);
  const hr = $('#hero').getBoundingClientRect(); L.hero = { x0: hr.left, x1: hr.right, y0: hr.top, y1: hr.bottom };
  textRect();
}
function textRect() {
  const h1 = $('#hero h1').getBoundingClientRect(), hp = $('#heroText').getBoundingClientRect();
  L.text = { x0: Math.min(h1.left, hp.left) + 10, y0: h1.top + 6, x1: Math.max(h1.right, hp.right) - 10, y1: hp.bottom };
}
function idleBob() { return { x: L.pad.x, y: L.pad.y }; }
