// Inscription subtitles (题跋) for 1080x1920 vertical frame
import { clamp, eo } from '/core/lib.js';
import { LINES, W, H } from './story.js';
import { VERM } from './seal.js';

export function activeLine(t) {
  for (const L of LINES) {
    if (t >= L.t0 && t <= L.t1) return L;
  }
  return null;
}

export function drawSub(L, t, nosub = false) {
  if (nosub) return [];
  const line = activeLine(t);
  if (!line) return [];
  const dt = t - line.t0;
  const rem = line.t1 - t;
  const fadeIn = eo(clamp(dt / 0.35));
  const fadeOut = clamp(rem / 0.3);
  const a = Math.min(fadeIn, fadeOut);
  if (a <= 0.01) return [];

  const cd = L.cd, cc = L.cc;
  const sc = cd.canvas.width / W;
  const fontPx = 42;
  const font = `500 ${fontPx}px "NotoSerifSC", serif`;
  cd.save();
  cd.setTransform(sc, 0, 0, sc, 0, 0);
  cd.font = font;
  const tw = cd.measureText(line.text).width;

  const y = line.spot === 'top' ? Math.round(H * 0.14) : Math.round(H * 0.85);
  const x = Math.round((W - tw) * 0.5 + 14);

  // Ink-coloured inscription, no box
  cd.globalAlpha = a * 0.86;
  cd.fillStyle = '#1a1815';
  cd.textBaseline = 'middle';
  cd.textAlign = 'left';
  cd.fillText(line.text, x, y);
  cd.restore();

  // Small vermilion square mark at start of line
  cc.save();
  cc.setTransform(sc, 0, 0, sc, 0, 0);
  cc.globalAlpha = a * 0.88;
  cc.fillStyle = `rgb(${VERM.join(',')})`;
  const sq = 13;
  cc.fillRect(x - 28, y - sq * 0.5, sq, sq);
  cc.restore();

  return [{
    id: line.id,
    text: line.text,
    x0: x - 28,
    y0: y - fontPx * 0.7,
    x1: x + tw + 10,
    y1: y + fontPx * 0.7,
  }];
}
