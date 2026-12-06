/* Ripple simulation that makes the water react to taps, fish and drops. */
'use strict';

/* ---------------- ripple simulation ---------------- */
const CELL = 6;
let gw = 0, gh = 0, RA = null, RB = null, R8 = null;
function simInit() {
  gw = Math.ceil(W / CELL) + 2; gh = Math.ceil(H / CELL) + 2;
  RA = new Float32Array(gw * gh); RB = new Float32Array(gw * gh); R8 = new Uint8Array(gw * gh * 4);
  for (let i = 3; i < R8.length; i += 4) { R8[i] = 255; R8[i - 1] = 128; R8[i - 2] = 128; R8[i - 3] = 128; }
}
function drop(x, y, r, s) {
  if (!RA) return;
  const cx = x / CELL, cy = y / CELL, R = Math.ceil(r);
  for (let j = Math.max(1, Math.floor(cy - R)); j <= Math.min(gh - 2, Math.ceil(cy + R)); j++)
    for (let i = Math.max(1, Math.floor(cx - R)); i <= Math.min(gw - 2, Math.ceil(cx + R)); i++) {
      const d = Math.hypot(i - cx, j - cy); if (d < r) RA[j * gw + i] += s * (.5 + .5 * Math.cos(Math.PI * d / r));
    }
}
function simStep() {
  for (let y = 1; y < gh - 1; y++) {
    let i = y * gw + 1;
    for (let x = 1; x < gw - 1; x++, i++) RB[i] = ((RA[i - 1] + RA[i + 1] + RA[i - gw] + RA[i + gw]) * .5 - RB[i]) * .984;
  }
  const t = RA; RA = RB; RB = t;
}
function simEncode() {
  for (let y = 1; y < gh - 1; y++) {
    let i = y * gw + 1, o = i * 4;
    for (let x = 1; x < gw - 1; x++, i++, o += 4) {
      R8[o] = clamp(128 + (RA[i - 1] - RA[i + 1]) * 95, 0, 255);
      R8[o + 1] = clamp(128 + (RA[i - gw] - RA[i + gw]) * 95, 0, 255);
      R8[o + 2] = clamp(128 + RA[i] * 60, 0, 255);
    }
  }
}
function gradAt(x, y) {
  const i = clamp(x / CELL | 0, 1, gw - 2), j = clamp(y / CELL | 0, 1, gh - 2), k = j * gw + i;
  return [RA[k + 1] - RA[k - 1], RA[k + gw] - RA[k - gw]];
}
