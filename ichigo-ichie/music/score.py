"""Original Chinese pentatonic guqin + xiao + frame-drum score for '一期一会' (45.0 s)."""
import os, sys
import numpy as np
from scipy.signal import butter, lfilter

LIB = os.environ.get('LIB') or os.path.abspath(os.path.join(os.path.dirname(__file__), '../../..'))
if LIB not in sys.path:
    sys.path.insert(0, LIB)

from core.audio.pluck import pluck, strum

SR = 48000
DUR = 45.0


def _add(buf, sig, t, gain=1.0, pan=0.0):
    i0 = int(round(t * SR))
    if i0 >= len(buf) or i0 + len(sig) <= 0:
        return
    if i0 < 0:
        sig = sig[-i0:]
        i0 = 0
    n = min(len(sig), len(buf) - i0)
    if n <= 0:
        return
    gL = gain * np.cos((pan + 1) * np.pi / 4)
    gR = gain * np.sin((pan + 1) * np.pi / 4)
    buf[i0:i0 + n, 0] += sig[:n] * gL
    buf[i0:i0 + n, 1] += sig[:n] * gR


def _xiao_note(freq, dur, vel=0.5, seed=1):
    """Soft breathy bamboo xiao tone (fundamental + gentle 2nd harmonic + air breath)."""
    n = int(round(dur * SR))
    t = np.arange(n) / SR
    vib = 1.0 + 0.004 * np.sin(2 * np.pi * 4.8 * t) * np.clip(t / 0.6, 0, 1)
    phase = 2 * np.pi * freq * np.cumsum(vib) / SR
    tone = 0.82 * np.sin(phase) + 0.18 * np.sin(2 * phase)
    rng = np.random.default_rng(seed)
    breath = rng.normal(0, 1, n)
    b, a = butter(2, [freq * 0.7 / (SR / 2), min(freq * 2.5, SR * 0.45) / (SR / 2)], btype='band')
    breath = lfilter(b, a, breath) * 0.28
    env = np.clip(t / 0.28, 0, 1) * np.clip((dur - t) / 0.35, 0, 1)
    return ((tone + breath) * env * vel * 0.28).astype(np.float32)


def _frame_drum(dur=0.35, freq=88.0, vel=0.7):
    n = int(round(dur * SR))
    t = np.arange(n) / SR
    f = freq * (1.0 + 0.45 * np.exp(-t * 28.0))
    body = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 9.5)
    skin = np.random.default_rng(7).normal(0, 1, n) * np.exp(-t * 32.0) * 0.25
    return ((body + skin) * vel * 0.45).astype(np.float32)


def render_score(sr=SR):
    N = int(round(DUR * sr))
    buf = np.zeros((N, 2), dtype=np.float32)

    # 1. DROP (0.0 - 5.8 s): unmetred open string + glassy harmonic
    _add(buf, pluck('guqin', 'D3', dur=4.5, vel=0.65), 0.25, 0.55, -0.1)
    _add(buf, pluck('guqin', 'D5', dur=3.5, vel=0.55, harmonic=True), 0.90, 0.45, 0.15)
    _add(buf, pluck('guqin', 'A3', dur=3.0, vel=0.50, vib=(4.5, 0.15)), 2.80, 0.42, -0.05)

    # 2. TRAIL (5.8 - 13.0 s, 72 BPM): sparse pentatonic + xiao drone
    _add(buf, _xiao_note(196.0, 5.8, vel=0.45, seed=11), 6.0, 0.45, 0.12)
    trail_notes = [
        (5.90, 'G3', 2.4, 0.52, False, None),
        (6.73, 'A3', 2.2, 0.48, False, [(0.0, 0.0), (0.15, -1.5), (0.5, 0.0)]),
        (8.40, 'D4', 2.6, 0.55, False, None),
        (10.06, 'E4', 2.0, 0.46, False, [(0.0, -1.0), (0.18, 0.0)]),
        (11.73, 'A3', 2.0, 0.50, False, None),
    ]
    for t, p, d, v, h, bend in trail_notes:
        _add(buf, pluck('guqin', p, dur=d, vel=v, harmonic=h, bend=bend), t, 0.50, -0.12)

    # 3. RUSH (13.0 - 19.2 s, 108 BPM): frame drum pulse + urgent guqin sweeps
    beat = 60.0 / 108.0
    for k in range(10):
        bt = 13.0 + k * beat
        if bt < 18.4:
            _add(buf, _frame_drum(0.32, 84.0 + (k % 2) * 14, vel=0.55 + k * 0.03), bt, 0.55, 0.0)
    _add(buf, strum('guqin', ['D3', 'A3', 'D4', 'E4'], 1.8, vel=0.60, spread=0.04), 13.2, 0.42, 0.15)
    _add(buf, strum('guqin', ['E3', 'A3', 'E4', 'G4'], 1.6, vel=0.65, spread=0.035), 15.4, 0.46, -0.15)
    _add(buf, pluck('guqin', 'D5', dur=1.4, vel=0.55), 17.6, 0.42, 0.0)

    # 4. SILENCE 1 (19.2 - 21.0 s): literal digital silence (zeroed below)

    # 5. BLOOM (21.0 - 29.5 s, 64 BPM): warm stopped-string melody + low xiao
    _add(buf, _xiao_note(146.83, 7.6, vel=0.48, seed=22), 21.3, 0.42, -0.15)
    bloom_notes = [
        (21.15, 'D3', 4.2, 0.65, False, None),
        (22.05, 'A3', 2.8, 0.58, False, [(0.0, -2.0), (0.22, 0.0)]),
        (23.90, 'G4', 2.6, 0.52, False, None),
        (25.75, 'E4', 2.5, 0.50, False, [(0.0, 0.0), (0.2, -1.5)]),
        (27.60, 'D4', 3.0, 0.55, False, None),
    ]
    for t, p, d, v, h, bend in bloom_notes:
        _add(buf, pluck('guqin', p, dur=d, vel=v, harmonic=h, bend=bend), t, 0.52, 0.1)

    # 6. TEA (29.5 - 36.2 s, 64 BPM): expressive slides & harmonics
    tea_notes = [
        (29.70, 'A4', 3.2, 0.54, True, None),
        (31.50, 'G3', 3.4, 0.56, False, [(0.0, -1.5), (0.25, 0.0)]),
        (33.40, 'D4', 2.4, 0.48, False, None),
    ]
    for t, p, d, v, h, bend in tea_notes:
        _add(buf, pluck('guqin', p, dur=d, vel=v, harmonic=h, bend=bend), t, 0.48, -0.08)

    # 7. SILENCE 2 (36.2 - 37.4 s) & ECHO (37.4 - 45.0 s)
    _add(buf, pluck('guqin', 'A5', dur=5.5, vel=0.58, harmonic=True), 37.4, 0.48, 0.12)
    _add(buf, pluck('guqin', 'D3', dur=6.5, vel=0.55), 37.8, 0.48, -0.1)
    _add(buf, pluck('guqin', 'D5', dur=4.5, vel=0.45, harmonic=True), 41.2, 0.40, 0.0)

    # Enforce literal silences with short 80 ms fades
    fade = int(0.08 * sr)
    for s0, s1 in [(19.2, 21.0), (36.2, 37.4)]:
        i0, i1 = int(s0 * sr), int(s1 * sr)
        buf[max(0, i0 - fade):i0] *= np.linspace(1, 0, min(fade, i0))[:, None]
        buf[i0:i1] = 0.0
        buf[i1:min(N, i1 + fade)] *= np.linspace(0, 1, min(fade, N - i1))[:, None]

    # End fade
    ef = int(0.8 * sr)
    buf[-ef:] *= np.linspace(1, 0, ef)[:, None]
    return buf


if __name__ == '__main__':
    import soundfile as sf
    os.makedirs('out', exist_ok=True)
    sf.write('out/score.wav', render_score(), SR)
