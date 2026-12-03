"""Mix voice, score, ambience, and foley from events.json -> out/mix.wav."""
import os, sys, json
import numpy as np
import soundfile as sf
import soxr
from scipy.signal import butter, lfilter

HERE = os.path.dirname(os.path.abspath(__file__))
LIB = os.environ.get('LIB') or os.path.abspath(os.path.join(HERE, '../..'))
if LIB not in sys.path:
    sys.path.insert(0, LIB)

from core.audio import sfx
from music.score import render_score

SR = 48000
DUR = 45.0
N = int(round(DUR * SR))

LINES_META = [
    ('L1', 1.5),
    ('L2', 6.4),
    ('L3', 13.4),
    ('L4', 22.0),
    ('L5', 29.8),
    ('L6', 37.8),
]


def _add_stereo(buf, mono, t, gain=1.0, pan=0.0):
    i0 = int(round(t * SR))
    if i0 >= len(buf) or i0 + len(mono) <= 0:
        return
    if i0 < 0:
        mono = mono[-i0:]
        i0 = 0
    n = min(len(mono), len(buf) - i0)
    if n <= 0:
        return
    gL = gain * np.cos((pan + 1) * np.pi / 4)
    gR = gain * np.sin((pan + 1) * np.pi / 4)
    buf[i0:i0 + n, 0] += mono[:n] * gL
    buf[i0:i0 + n, 1] += mono[:n] * gR


def _sfx_ink_drop():
    # Crisp "tink" + soft wet thud
    n = int(0.35 * SR)
    t = np.arange(n) / SR
    tink = np.sin(2 * np.pi * 1680 * t) * np.exp(-t * 32.0) * 0.45
    thud = np.sin(2 * np.pi * 110 * np.exp(-t * 8) * t) * np.exp(-t * 16.0) * 0.55
    return (tink + thud).astype(np.float32)


def _sfx_water_drop():
    n = int(0.45 * SR)
    t = np.arange(n) / SR
    f = 920.0 + 480.0 * (1.0 - np.exp(-t * 45.0))
    drop = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 18.0) * 0.65
    return drop.astype(np.float32)


def _sfx_brush(dur=0.45, fast=False, seed=1):
    n = int(dur * SR)
    rng = np.random.default_rng(seed)
    w = rng.normal(0, 1, n)
    lo, hi = (700, 3400) if fast else (400, 2000)
    b, a = butter(2, [lo / (SR / 2), hi / (SR / 2)], btype='band')
    w = lfilter(b, a, w)
    t = np.arange(n) / SR
    env = np.sin(np.pi * np.clip(t / dur, 0, 1)) ** 1.4
    return (w * env * 0.42).astype(np.float32)


def _sfx_seal():
    n = int(0.25 * SR)
    t = np.arange(n) / SR
    thump = np.sin(2 * np.pi * 95 * t) * np.exp(-t * 24.0) * 0.55
    crackle = np.random.default_rng(9).normal(0, 1, n) * np.exp(-t * 35.0) * 0.18
    return (thump + crackle).astype(np.float32)


def _sfx_cup():
    n = int(0.30 * SR)
    t = np.arange(n) / SR
    ring = (0.5 * np.sin(2 * np.pi * 1240 * t) + 0.3 * np.sin(2 * np.pi * 2480 * t)) * np.exp(-t * 22.0)
    wood = np.sin(2 * np.pi * 160 * t) * np.exp(-t * 28.0) * 0.4
    return (ring * 0.35 + wood).astype(np.float32)


def _sfx_gong():
    n = int(3.2 * SR)
    t = np.arange(n) / SR
    g = (0.55 * np.sin(2 * np.pi * 523.25 * t)
         + 0.25 * np.sin(2 * np.pi * 1048.0 * t)
         + 0.15 * np.sin(2 * np.pi * 1568.0 * t)) * np.exp(-t * 1.4)
    return (g * 0.42).astype(np.float32)


def build_mix():
    music = render_score(SR)
    foley = np.zeros((N, 2), dtype=np.float32)

    # Ambience bed (soft wind / room tone, zeroed in both silences)
    rng = np.random.default_rng(42)
    amb_raw = rng.normal(0, 1, N)
    b, a = butter(2, [120 / (SR / 2), 680 / (SR / 2)], btype='band')
    amb_mono = lfilter(b, a, amb_raw) * 0.032
    amb = np.stack([amb_mono, amb_mono], axis=1).astype(np.float32)

    ev_path = os.path.join(HERE, 'events.json')
    events = json.load(open(ev_path)).get('ev', []) if os.path.exists(ev_path) else []
    for idx, ev in enumerate(events):
        t, tp = ev['t'], ev['type']
        gain, pan = ev.get('gain', 0.4), ev.get('pan', 0.0)
        if tp == 'ink_drop':
            _add_stereo(foley, _sfx_ink_drop(), t, gain, pan)
        elif tp == 'water_drop':
            _add_stereo(foley, _sfx_water_drop(), t, gain, pan)
        elif tp == 'seal':
            _add_stereo(foley, _sfx_seal(), t, gain, pan)
        elif tp == 'brush_air':
            _add_stereo(foley, _sfx_brush(0.65, False, 10 + idx), t, gain, pan)
        elif tp == 'brush_fast':
            _add_stereo(foley, _sfx_brush(0.38, True, 20 + idx), t, gain, pan)
        elif tp == 'step':
            _add_stereo(foley, sfx.thump(95, 0.14), t, gain, pan)
        elif tp == 'ink_bloom':
            _add_stereo(foley, _sfx_brush(1.2, False, 30 + idx), t, gain * 0.65, pan)
        elif tp == 'cup_set':
            _add_stereo(foley, _sfx_cup(), t, gain, pan)
        elif tp == 'ripple':
            _add_stereo(foley, _sfx_water_drop() * 0.45, t, gain, pan)
        elif tp == 'gong':
            _add_stereo(foley, _sfx_gong(), t, gain, pan)

    # Voice track + ducking envelope
    voice = np.zeros((N, 2), dtype=np.float32)
    duck = np.ones(N, dtype=np.float32)
    for lid, vt in LINES_META:
        wp = os.path.join(HERE, 'voices', f'{lid}.wav')
        if not os.path.exists(wp):
            continue
        w, wsr = sf.read(wp, dtype='float32')
        if w.ndim > 1:
            w = w[:, 0]
        if wsr != SR:
            w = soxr.resample(w, wsr, SR)
        # Gentle compression on voice
        rms = float(np.sqrt(np.mean(w ** 2)) + 1e-6)
        w = np.tanh(w / (rms * 3.0)) * 0.55
        _add_stereo(voice, w, vt, gain=1.0, pan=0.0)
        i0 = max(0, int((vt - 0.15) * SR))
        i1 = min(N, int((vt + len(w) / SR + 0.25) * SR))
        duck[i0:i1] = np.minimum(duck[i0:i1], 0.35)  # ~9 dB duck under voice

    # Smooth ducking envelope
    k = int(0.06 * SR)
    duck = np.convolve(duck, np.ones(k) / k, mode='same')

    # Enforce literal silences on ambience & foley too
    fade = int(0.06 * SR)
    for s0, s1 in [(19.2, 21.0), (36.2, 37.4)]:
        i0, i1 = int(s0 * SR), int(s1 * SR)
        for arr in (amb, foley):
            arr[max(0, i0 - fade):i0] *= np.linspace(1, 0, min(fade, i0))[:, None]
            arr[i0:i1] = 0.0
            arr[i1:min(N, i1 + fade)] *= np.linspace(0, 1, min(fade, N - i1))[:, None]

    mix = (music * 0.42 + amb * 0.70) * duck[:, None] + foley * 0.65 + voice * 0.95
    peak = float(np.abs(mix).max())
    if peak > 0.95:
        mix *= 0.95 / peak

    os.makedirs(os.path.join(HERE, 'out'), exist_ok=True)
    out_wav = os.path.join(HERE, 'out', 'mix.wav')
    sf.write(out_wav, mix, SR)
    print('wrote', out_wav)


if __name__ == '__main__':
    build_mix()
