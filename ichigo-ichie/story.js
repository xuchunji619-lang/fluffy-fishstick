// Single source of truth for timeline, voice cues, subtitles, and sound events
export const DUR = 45.0;
export const W = 1080;
export const H = 1920;

export const SECS = [
  { id: 'drop',     t0: 0.0,  t1: 5.8,  bpm: 72 },
  { id: 'trail',    t0: 5.8,  t1: 13.0, bpm: 72 },
  { id: 'rush',     t0: 13.0, t1: 19.2, bpm: 108 },
  { id: 'silence1', t0: 19.2, t1: 21.0, bpm: 0 },
  { id: 'bloom',    t0: 21.0, t1: 29.5, bpm: 64 },
  { id: 'tea',      t0: 29.5, t1: 36.2, bpm: 64 },
  { id: 'echo',     t0: 36.2, t1: 45.0, bpm: 64 },
];

// Spoken lines + inscription subtitle timings (checked against voices/dur.json)
export const LINES = [
  { id: 'L1', text: '我们总以为，明天还会再来。',       vt: 1.5,  dur: 2.179, t0: 1.2,  t1: 5.7,  spot: 'bottom' },
  { id: 'L2', text: '忙着赶路，却很少真正停在当下。',   vt: 6.4,  dur: 3.149, t0: 6.1,  t1: 11.4, spot: 'top'    },
  { id: 'L3', text: '直到所有的日子，都活成了重复。',   vt: 13.4, dur: 2.771, t0: 13.2, t1: 18.4, spot: 'bottom' },
  { id: 'L4', text: '十六世纪的茶道，把这叫作一期一会。', vt: 22.0, dur: 3.005, t0: 21.8, t1: 27.6, spot: 'top'    },
  { id: 'L5', text: '一生只有这一次的相会，不再重来。', vt: 29.8, dur: 2.944, t0: 29.6, t1: 35.0, spot: 'top'    },
  { id: 'L6', text: '慢下来，好好接住眼前的这一刻。',   vt: 37.8, dur: 3.018, t0: 37.6, t1: 43.2, spot: 'bottom' },
];

// Sound / foley events for mix.py
export const EV = [
  { t: 0.25, type: 'ink_drop',  gain: 0.55, pan: 0.0 },
  { t: 1.40, type: 'seal',      gain: 0.45, pan: 0.25 },
  { t: 6.00, type: 'brush_air', gain: 0.35, pan: -0.15 },
  { t: 7.40, type: 'step',      gain: 0.28, pan: -0.2 },
  { t: 8.60, type: 'step',      gain: 0.26, pan: -0.1 },
  { t: 9.80, type: 'step',      gain: 0.26, pan: 0.0 },
  { t: 11.0, type: 'step',      gain: 0.26, pan: 0.1 },
  { t: 13.1, type: 'brush_fast',gain: 0.42, pan: -0.3 },
  { t: 14.3, type: 'brush_fast',gain: 0.46, pan: 0.3 },
  { t: 15.4, type: 'brush_fast',gain: 0.50, pan: -0.25 },
  { t: 16.5, type: 'brush_fast',gain: 0.54, pan: 0.25 },
  { t: 17.6, type: 'brush_fast',gain: 0.48, pan: 0.0 },
  { t: 21.0, type: 'water_drop',gain: 0.72, pan: 0.0 },
  { t: 21.3, type: 'ink_bloom', gain: 0.40, pan: 0.0 },
  { t: 29.6, type: 'cup_set',   gain: 0.42, pan: 0.0 },
  { t: 31.2, type: 'ripple',    gain: 0.25, pan: 0.0 },
  { t: 37.4, type: 'gong',      gain: 0.48, pan: 0.0 },
  { t: 42.2, type: 'seal',      gain: 0.40, pan: 0.0 },
];
