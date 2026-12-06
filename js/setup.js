/* Shared helpers, canvases and screen-size state used by every other file. */
'use strict';

const $ = s => document.querySelector(s);
const TAU = Math.PI * 2;
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const lerp = (a, b, t) => a + (b - a) * t;
const ease = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
const easeOut = t => 1 - Math.pow(1 - t, 3);
const wrapA = a => { while (a > Math.PI) a -= TAU; while (a < -Math.PI) a += TAU; return a; };
const lerpA = (a, b, t) => a + wrapA(b - a) * t;
function mulberry(a) { return function () { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

let gc = $('#water');
const sc = $('#surface'), sx = sc.getContext('2d');
const fishC = document.createElement('canvas'), fx = fishC.getContext('2d');
const shC = document.createElement('canvas'), shx = shC.getContext('2d');
const floorC = document.createElement('canvas');
const staticC = document.createElement('canvas');
let W = 0, H = 0, S = 1, SD = 1;
const L = {};
let tNow = 0;
