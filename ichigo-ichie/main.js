// Entry point: exposes window.DUR, window.render, window.READY, window.EV, window.TEXTS
import { clamp, eo as easeOut } from '/core/lib.js';
import { makeComp, layerSet } from './comp.js';
import { DUR, W, H, EV } from './story.js';
import { renderDrop, renderTrail, renderRush, renderSilence1, renderTeaWorld } from './scenes.js';
import { drawSub } from './subs.js';

const params = new URLSearchParams(location.search);
const nosub = params.get('nosub') === '1';
const textsOnly = params.get('texts') === '1';

const VW = innerWidth || W;
const VH = innerHeight || H;
const SC = VW / W;

const cv = document.getElementById('c');
cv.width = VW;
cv.height = VH;

const comp = textsOnly ? null : makeComp(cv);
const A = layerSet(VW, VH);
const B = layerSet(VW, VH);

const wrapXf = (L) => {
  const origXf = L.xf;
  L.xf = (s, tx, ty) => origXf(s * SC, tx * SC, ty * SC);
  const origClear = L.clear;
  L.clear = () => { origClear(); L.xf(1, 0, 0); };
};
wrapXf(A);
wrapXf(B);

window.DUR = DUR;
window.EV = EV;

window.TEXTS = (t) => {
  A.xf(1, 0, 0);
  return drawSub(A, clamp(t, 0, DUR), nosub).map(b => ({
    ...b, x0: b.x0 * SC, y0: b.y0 * SC, x1: b.x1 * SC, y1: b.y1 * SC
  }));
};

window.render = (t) => {
  if (textsOnly) return;
  t = clamp(t, 0, DUR);
  let tr = [0, 0, 0, 0];
  let fade = 0;

  if (t < 5.8) {
    renderDrop(A, t);
  } else if (t < 13.0) {
    renderTrail(A, t);
  } else if (t < 19.2) {
    renderRush(A, t);
  } else if (t < 21.0) {
    renderSilence1(A, t);
  } else if (t < 23.2) {
    // Ink-bloom transition from Silence #1 into Tea World
    renderSilence1(A, t);
    renderTeaWorld(B, t);
    const bp = easeOut(clamp((t - 21.0) / 2.0));
    tr = [VW * 0.5, VH * 0.54, bp * 2400 * SC, 1];
  } else {
    renderTeaWorld(A, t);
  }

  // Subtitles drawn on active visible layer (outside world camera transform)
  const target = tr[3] > 0.5 ? B : A;
  target.xf(1, 0, 0);
  drawSub(target, t, nosub);

  if (t > 44.3) {
    fade = clamp((t - 44.3) / 0.7) * 0.18;
  }

  comp(A, B, {
    trans: tr,
    bleed: 6 * SC,
    rim: 0.82,
    bleedB: 6 * SC,
    rimB: 0.82,
    vig: 0.22,
    warm: 0.5,
    fade,
  });
};

// Wait for subsetted Chinese fonts before marking READY
document.fonts.ready.then(() => {
  window.READY = true;
});
