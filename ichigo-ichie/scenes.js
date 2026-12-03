// All 7 scenes for "一期一会" (1080x1920 vertical Chinese Ink Wash)
import { clamp, eio as easeInOut, eo as easeOut, lerp, vnoise } from '/core/lib.js';
import { TONE, mk, draw, drawSeq, blot, mass, qpts } from './ink.js';
import { mountainLayer, ridgeFn, cun, cliff, pine, reed, ripple } from './land.js';
import { seal, VERM } from './seal.js';
import { W, H } from './story.js';

// Pre-cached mountain layers (computed once at startup for fast deterministic rendering)
let farMtn = null, midMtn = null, nearMtn = null;
function ensureMountains() {
  if (farMtn) return;
  farMtn = mountainLayer({
    W: 800, H: 350,
    ridge: ridgeFn([[110, 160, 130], [325, 205, 160], [575, 155, 140], [740, 180, 110]], 310, 11, 8),
    depth: 180, tone: TONE.qing * 0.9, rim: 0.4, rimW: 10, mist: 0.65, seed: 11
  });
  midMtn = mountainLayer({
    W: 800, H: 380,
    ridge: ridgeFn([[90, 140, 120], [260, 200, 130], [490, 175, 145], [680, 205, 120]], 340, 29, 11),
    depth: 190, tone: TONE.dan * 0.85, rim: 0.65, rimW: 9, mist: 0.55, seed: 29
  });
  nearMtn = mountainLayer({
    W: 800, H: 400,
    ridge: ridgeFn([[150, 150, 110], [420, 190, 140], [640, 145, 120]], 370, 47, 13),
    depth: 210, tone: TONE.dan * 1.15, rim: 0.75, rimW: 8, mist: 0.45, seed: 47
  });
}

// Xieyi traveler figure (100-unit rig, stepped on twos at 12fps)
function drawTraveler(L, x, y, scale, stepPhase, hasLantern = true, alpha = 1) {
  if (alpha <= 0.01) return;
  const cw = L.cw, cd = L.cd, cc = L.cc;
  const bob = Math.abs(Math.sin(stepPhase * Math.PI)) * 5;
  const stride = Math.sin(stepPhase * Math.PI) * 14;

  for (const ctx of [cw, cd, cc]) {
    ctx.save();
    ctx.translate(x, y - bob * scale);
    ctx.scale(scale, scale);
    ctx.globalAlpha *= alpha;
  }

  // Robe pale wash mass
  mass(cw, [
    [-12, -54], [14, -52], [20 - stride * 0.3, -4], [-18 + stride * 0.3, -4]
  ], TONE.dan * 0.85, 2.5, 13);

  // Robe loaded strokes
  const robeL = mk(qpts(-10, -52, -16, -28, -16 + stride * 0.25, -4, 7, 0.7, 1.0), {
    w: 9, tone: TONE.nong, dry: 0.25, darkDir: -1, side: 0.6, brWet: 0.4, seed: 101
  });
  const robeR = mk(qpts(12, -50, 16, -26, 18 - stride * 0.25, -4, 7, 0.6, 0.9), {
    w: 8, tone: TONE.zhong, dry: 0.3, darkDir: 1, side: 0.5, brWet: 0.3, seed: 102
  });
  draw(L.ink, robeL, 1, alpha);
  draw(L.ink, robeR, 1, alpha);

  // Conical bamboo hat (斗笠)
  const hat = mk([[-24, -56], [0, -72], [24, -56]], {
    w: 11, tone: TONE.jiao, dry: 0.22, profile: 'lens', seed: 103
  });
  draw(L.ink, hat, 1, alpha);

  // Legs in burnt ink
  const leg1 = mk([[-4, -6], [-4 + stride, 22]], { w: 4.5, tone: TONE.jiao, dry: 0.15, seed: 104 });
  const leg2 = mk([[5, -6], [5 - stride, 22]], { w: 4.5, tone: TONE.jiao, dry: 0.15, seed: 105 });
  draw(L.ink, leg1, 1, alpha);
  draw(L.ink, leg2, 1, alpha);

  // Tiny vermilion lantern/bundle (sole color accent)
  if (hasLantern) {
    const lx = 22, ly = -28 + Math.sin(stepPhase * Math.PI * 2) * 2;
    const arm = mk([[10, -44], [lx, -34]], { w: 3.5, tone: TONE.nong, dry: 0.2, seed: 106 });
    draw(L.ink, arm, 1, alpha);
    cc.fillStyle = `rgba(${VERM.join(',')},${0.88 * alpha})`;
    cc.beginPath();
    cc.ellipse(lx, ly, 5.5, 7.5, 0, 0, Math.PI * 2);
    cc.fill();
  }

  for (const ctx of [cw, cd, cc]) ctx.restore();
}

// Xieyi seated figure for tea room
function drawSeatedFigure(L, x, y, scale, dir, breath, alpha = 1) {
  if (alpha <= 0.01) return;
  const cw = L.cw, cd = L.cd, cc = L.cc;
  for (const ctx of [cw, cd, cc]) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale * dir, scale);
    ctx.globalAlpha *= alpha;
  }

  const lean = breath * 2.5;
  // Body wash
  mass(cw, [
    [-22, -68 + lean], [20, -64 + lean], [38, 8], [-32, 10]
  ], TONE.dan, 3, 41);

  // Shoulder & sleeve loaded strokes
  const back = mk(qpts(-18, -68 + lean, -30, -32, -30, 8, 8, 0.8, 1.1), {
    w: 12, tone: TONE.nong, dry: 0.22, darkDir: -1, side: 0.65, brWet: 0.45, seed: 201
  });
  const front = mk(qpts(16, -62 + lean, 28, -30, 34, 6, 8, 0.7, 0.9), {
    w: 10, tone: TONE.zhong, dry: 0.28, darkDir: 1, side: 0.5, brWet: 0.35, seed: 202
  });
  draw(L.ink, back, 1, alpha);
  draw(L.ink, front, 1, alpha);

  // Head (simple xieyi wash + hair knot)
  blot(cw, -2 + lean * 0.4, -84 + lean, 14, TONE.qing * 1.2, 0.1, 0.9, 203);
  const hair = mk(qpts(-14 + lean * 0.4, -86 + lean, -2 + lean * 0.4, -100 + lean, 12 + lean * 0.4, -84 + lean, 6, 0.7, 0.8), {
    w: 8, tone: TONE.jiao, dry: 0.2, seed: 204
  });
  draw(L.ink, hair, 1, alpha);

  for (const ctx of [cw, cd, cc]) ctx.restore();
}

// Close-up xieyi tea bowl + steam + vermilion camellia petal
function drawTeaBowl(L, cx, cy, scale, t, alpha = 1) {
  if (alpha <= 0.01) return;
  const cw = L.cw, cd = L.cd, cc = L.cc;
  for (const ctx of [cw, cd, cc]) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(scale, scale);
    ctx.globalAlpha *= alpha;
  }

  // Subtle bamboo mat line
  const mat1 = mk([[-240, 82], [240, 82]], { w: 6, tone: TONE.zhong, dry: 0.45, profile: 'even', seed: 301 });
  const mat2 = mk([[-210, 96], [220, 96]], { w: 4, tone: TONE.dan, dry: 0.55, profile: 'even', seed: 302 });
  draw(L.ink, mat1, 1, alpha);
  draw(L.ink, mat2, 1, alpha);

  // Bowl shadow wash
  blot(cw, 0, 74, 96, TONE.qing * 1.1, 0, 0.22, 303);

  // Bowl body mass
  mass(cw, [
    [-108, -24], [108, -24], [84, 54], [44, 74], [-44, 74], [-84, 54]
  ], TONE.dan * 0.95, 3, 304);

  // Bowl rim & outer loaded strokes (no closed vector outline)
  const rim = mk(qpts(-110, -24, 0, -4, 110, -24, 10, 0.8, 0.9), {
    w: 11, tone: TONE.jiao, dry: 0.18, darkDir: 1, side: 0.6, brWet: 0.4, seed: 305
  });
  const rimBack = mk(qpts(-108, -25, 0, -44, 108, -25, 10, 0.6, 0.7), {
    w: 7, tone: TONE.zhong, dry: 0.25, seed: 306
  });
  const bellyL = mk(qpts(-108, -22, -92, 40, -42, 72, 8, 0.9, 1.0), {
    w: 15, tone: TONE.nong, dry: 0.2, darkDir: -1, side: 0.7, brWet: 0.45, seed: 307
  });
  const bellyR = mk(qpts(108, -22, 92, 40, 42, 72, 8, 0.8, 0.9), {
    w: 12, tone: TONE.zhong, dry: 0.28, darkDir: 1, side: 0.55, brWet: 0.35, seed: 308
  });
  drawSeq(L.ink, [rimBack, rim, bellyL, bellyR], 1, alpha, 0.2);

  // Tea surface & concentric ripples (smooth at 24fps)
  const rp = (t * 0.45) % 1;
  ripple(L.ink, 0, -24, 18 + rp * 68, (1 - rp) * 0.55 * alpha, 310, 0.22, 3.5);
  const rp2 = ((t * 0.45) + 0.5) % 1;
  ripple(L.ink, 0, -24, 18 + rp2 * 68, (1 - rp2) * 0.45 * alpha, 311, 0.22, 3.0);

  // Rising steam washes (smooth at 24fps)
  for (let i = 0; i < 3; i++) {
    const ph = (t * 0.28 + i * 0.33) % 1;
    const sy = -55 - ph * 190;
    const sx = (i - 1) * 34 + Math.sin(t * 1.4 + i * 2.1) * 14;
    const sa = Math.sin(ph * Math.PI) * TONE.qing * 0.85 * alpha;
    if (sa > 0.01) {
      const st = mk(qpts(sx, sy + 55, sx + Math.sin(t + i) * 18, sy + 20, sx - 8, sy - 30, 6, 0.5, 0.9), {
        w: 18 + i * 3, tone: sa, dry: 0.08, seed: 320 + i
      });
      draw(L.ink, st, 1, 1);
    }
  }

  // Vermilion camellia petal beside the bowl (sole red accent)
  cc.save();
  cc.fillStyle = `rgba(${VERM.join(',')},${0.86 * alpha})`;
  cc.beginPath();
  cc.ellipse(152, 68, 16, 9, -0.35, 0, Math.PI * 2);
  cc.fill();
  cc.beginPath();
  cc.ellipse(166, 74, 11, 7, 0.2, 0, Math.PI * 2);
  cc.fill();
  cc.restore();

  for (const ctx of [cw, cd, cc]) ctx.restore();
}

// Scene 1: Opening ink drop + vertical title "一期一会" + vermilion seal
export function renderDrop(L, t) {
  L.clear();
  const s = 1 + easeInOut(clamp(t / 5.8)) * 0.05;
  L.xf(s, W * (1 - s) * 0.5, H * (1 - s) * 0.5);

  if (t >= 0.25) {
    const dt = t - 0.25;
    const r = 18 + easeOut(clamp(dt / 1.4)) * 68;
    blot(L.cw, W * 0.44, H * 0.42, r, TONE.nong * clamp(dt / 0.2), 0.3, 0.88, 1);
    if (dt > 0.35) {
      const rp = clamp((dt - 0.35) / 2.8);
      ripple(L.ink, W * 0.44, H * 0.42, 40 + rp * 165, (1 - rp * 0.7) * 0.55, 2, 0.82, 4.5);
    }
    if (dt > 1.0) {
      const rp2 = clamp((dt - 1.0) / 3.2);
      ripple(L.ink, W * 0.44, H * 0.42, 60 + rp2 * 240, (1 - rp2 * 0.8) * 0.35, 3, 0.85, 3.0);
    }
  }

  // Vertical calligraphy title "一期一会" on upper right empty paper
  if (t >= 0.9) {
    const ta = easeOut(clamp((t - 0.9) / 0.7));
    const chars = ['一', '期', '一', '会'];
    L.cd.save();
    L.cd.font = '400 84px "MaShanZheng", serif';
    L.cd.textAlign = 'center';
    L.cd.textBaseline = 'middle';
    chars.forEach((ch, idx) => {
      const ca = easeOut(clamp((t - (0.9 + idx * 0.16)) / 0.45));
      if (ca <= 0) return;
      L.cd.globalAlpha = ca * 0.90;
      L.cd.fillStyle = '#191714';
      L.cd.fillText(ch, W * 0.78, 360 + idx * 102);
    });
    L.cd.restore();

    // Vermilion seal below title
    if (t >= 1.4) {
      const sa = easeOut(clamp((t - 1.4) / 0.25));
      seal(L.cc, W * 0.78 - 32, 770, 64, sa, 7);
    }
  }
}

// Scene 2: Hanging scroll tilt down misty mountains & Nakasendo pine trail
export function renderTrail(L, t) {
  ensureMountains();
  L.clear();
  const lt = t - 5.8;
  const p = clamp(lt / 7.2);
  // Hanging scroll vertical tilt (sky -> trail)
  const tiltY = lerp(-240, 140, easeInOut(p));

  // Far & mid mountains with subtle parallax
  L.cw.save();
  L.cw.globalAlpha = 0.88;
  L.cw.drawImage(farMtn, -260 + p * 35, 220 + tiltY * 0.35, 1600, 700);
  L.cw.drawImage(midMtn, -220 - p * 45, 520 + tiltY * 0.65, 1600, 760);
  L.cw.drawImage(nearMtn, -240 + p * 20, 820 + tiltY * 0.95, 1600, 800);
  L.cw.restore();

  // Trail cliff & pine on the right/left
  const groundY = 1280 + tiltY * 0.95;
  cliff(L.ink, 120, groundY + 40, 1.35, 19, 1);
  pine(L.ink, 180, groundY + 10, 1.15, 23, t, 0.4, 1);

  // Winding path stroke
  const path = mk(qpts(40, groundY + 55, 520, groundY + 25, 1040, groundY + 70, 14, 0.7, 0.9), {
    w: 14, tone: TONE.zhong, dry: 0.42, darkDir: 1, side: 0.5, seed: 309
  });
  draw(L.ink, path, easeOut(clamp(lt / 1.5)), 0.85);

  // Tiny xieyi traveler stepping on twos (12fps)
  const tStepped = Math.floor(t * 12) / 12;
  const tx = lerp(280, 740, p);
  const ty = groundY + 34 + Math.sin(p * Math.PI) * -12;
  drawTraveler(L, tx, ty, 1.55, tStepped * 1.4, true, easeOut(clamp(lt / 0.8)));

  // Foreground reeds at bottom
  for (let i = 0; i < 6; i++) {
    reed(L.ink, 760 + i * 48, H - 10, 180 + (i % 3) * 45, 1.0, 50 + i, 0.25 + Math.sin(t * 1.6 + i) * 0.08, TONE.nong);
  }
}

// Scene 3: Accelerating flying-white (飞白) strokes
export function renderRush(L, t) {
  ensureMountains();
  L.clear();
  const lt = t - 13.0;
  const p = clamp(lt / 6.2);

  // Dimming trail behind
  const fadeOut = 1 - easeInOut(clamp((p - 0.72) / 0.28));
  L.cw.save();
  L.cw.globalAlpha = 0.45 * fadeOut;
  L.cw.drawImage(midMtn, -280 - p * 160, 620, 1600, 760);
  L.cw.restore();

  const tStepped = Math.floor(t * 12) / 12;
  drawTraveler(L, lerp(420, 620, p), 1320, 1.75, tStepped * 2.6, true, fadeOut);

  // Sweeping dry-brush flying-white strokes across the frame
  const count = 9;
  for (let i = 0; i < count; i++) {
    const start = i * 0.55;
    const sp = clamp((lt - start) / 0.48);
    if (sp <= 0) continue;
    const vanish = 1 - clamp((lt - (start + 1.1)) / 0.8);
    const a = vanish * fadeOut * 0.88;
    if (a <= 0.02) continue;
    const y0 = 260 + ((i * 173) % 1280);
    const dir = i % 2 === 0 ? 1 : -1;
    const x0 = dir > 0 ? -60 : W + 60;
    const x1 = dir > 0 ? W + 60 : -60;
    const s = mk(qpts(x0, y0, W * 0.5, y0 + (i % 3 - 1) * 90, x1, y0 + (i % 2 ? -40 : 40), 12, 0.9, 0.6), {
      w: 24 + (i % 3) * 10, tone: TONE.nong, dry: 0.68, profile: 'nail', seed: 400 + i
    });
    draw(L.ink, s, sp, a);
  }
}

// Scene 4: Silence #1 (88% blank paper)
export function renderSilence1(L, t) {
  L.clear();
  const lt = t - 19.2;
  const a = 0.22 * (1 - clamp(lt / 1.6));
  if (a > 0.01) {
    blot(L.cw, W * 0.5, H * 0.52, 26, a, 0, 0.9, 501);
  }
}

// Scene 5 & 6 & 7: Tea bowl close-up -> seated figures -> pull-back echo
export function renderTeaWorld(L, t) {
  ensureMountains();
  L.clear();

  // Pull-back scale in Scene 7 (echo: 37.4 -> 45.0)
  let scale = 1.0;
  let camY = 0;
  if (t >= 37.4) {
    const ep = easeInOut(clamp((t - 37.4) / 6.2));
    scale = lerp(1.0, 0.30, ep);
    camY = lerp(0, -140, ep);
  }

  L.xf(scale, W * (1 - scale) * 0.5, H * (1 - scale) * 0.5 + camY);

  // Subtle distant mountain mist behind when pulling back
  if (t >= 37.4) {
    const ma = easeOut(clamp((t - 38.0) / 3.0)) * 0.55;
    L.cw.save();
    L.cw.globalAlpha = ma;
    L.cw.drawImage(farMtn, -220, -240, 1600, 700);
    L.cw.restore();
  }

  // Seated figures grounded on tea mat level (H * 0.65)
  const figAlpha = t >= 29.0 ? easeOut(clamp((t - 29.0) / 1.4)) : 0;
  if (figAlpha > 0.01) {
    const tStepped = Math.floor(t * 12) / 12;
    const breath = Math.sin(tStepped * 1.5);
    drawSeatedFigure(L, W * 0.23, H * 0.65, 2.2, 1, breath, figAlpha * 0.90);
    drawSeatedFigure(L, W * 0.77, H * 0.65, 2.2, -1, -breath, figAlpha * 0.90);
  }

  const bowlScale = t < 29.5 ? lerp(1.55, 1.15, easeInOut(clamp((t - 26.0) / 3.5))) : 1.15;
  const bowlY = t < 29.5 ? lerp(H * 0.54, H * 0.62, easeInOut(clamp((t - 26.0) / 3.5))) : H * 0.62;
  drawTeaBowl(L, W * 0.5, bowlY, bowlScale, t, 1.0);

  // Reset transform for screen-space final seal in echo
  L.xf(1, 0, 0);
  if (t >= 42.2) {
    const sa = easeOut(clamp((t - 42.2) / 0.35));
    seal(L.cc, W * 0.74, H * 0.72, 72, sa, 19);
  }
}
