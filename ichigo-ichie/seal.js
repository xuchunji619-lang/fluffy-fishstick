// Vermilion square seal in baiwen (白文, intaglio): carved "会" / "一" motif in code
import { vnoise, clamp } from '/core/lib.js';

export const VERM = [176, 46, 34]; // #B02E22

export function seal(c, x, y, size, am = 1, seed = 7) {
  if (am <= 0) return;
  c.save();
  c.translate(x, y);
  const S = size, jit = S * 0.018;
  // Slightly irregular vermilion square
  c.beginPath();
  const N = 28;
  for (let i = 0; i < N; i++) {
    const t = (i / N) * 4, side = Math.floor(t), u = t - side;
    let px, py;
    if (side === 0) { px = u * S; py = 0; }
    else if (side === 1) { px = S; py = u * S; }
    else if (side === 2) { px = S - u * S; py = S; }
    else { px = 0; py = S - u * S; }
    px += (vnoise(seed + i * 1.3) - 0.5) * jit * 2;
    py += (vnoise(seed + 40 + i * 1.3) - 0.5) * jit * 2;
    i ? c.lineTo(px, py) : c.moveTo(px, py);
  }
  c.closePath();
  c.fillStyle = `rgba(${VERM.join(',')},${clamp(am)})`;
  c.fill();

  // Carved seal-script "一" + "会" (minimalist seal motif)
  c.globalCompositeOperation = 'destination-out';
  c.fillStyle = '#000';
  c.strokeStyle = '#000';
  c.lineCap = 'round';
  c.lineJoin = 'round';
  c.lineWidth = S * 0.082;
  const P = pts => {
    c.beginPath();
    pts.forEach(([a, b], i) => {
      const X = a * S + (vnoise(seed + i * 2.1 + a * 9) - 0.5) * jit;
      const Y = b * S + (vnoise(seed + 7 + i * 2.1 + b * 9) - 0.5) * jit;
      i ? c.lineTo(X, Y) : c.moveTo(X, Y);
    });
    c.stroke();
  };
  // Roof / meeting strokes (人字头 + 一 + 云-like base)
  P([[0.50, 0.14], [0.22, 0.38]]);
  P([[0.50, 0.14], [0.78, 0.38]]);
  P([[0.32, 0.44], [0.68, 0.44]]);
  P([[0.24, 0.58], [0.76, 0.58]]);
  P([[0.48, 0.58], [0.30, 0.78], [0.72, 0.78], [0.64, 0.68]]);

  // Uneven ink-paste specks
  for (let i = 0; i < 65; i++) {
    const a = vnoise(seed + i * 3.7), b = vnoise(seed + 91 + i * 2.9);
    c.globalAlpha = 0.45 + 0.55 * vnoise(i * 1.1);
    c.beginPath();
    c.arc(a * S, b * S, S * (0.004 + 0.011 * vnoise(i * 5.3)), 0, Math.PI * 2);
    c.fill();
  }
  c.restore();
}
