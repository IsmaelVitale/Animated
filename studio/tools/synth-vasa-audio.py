"""
tools/synth-vasa-audio.py
Synthesizes reusable zero-cost nautical/baroque march BGM + naval cartoon SFX into library/audio/.
Outputs 44.1 kHz 16-bit stereo WAV files ready for tools/audio-mix.mjs.
"""
import math
import os
import wave
import numpy as np

SR = 44100
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
BGM_DIR = os.path.join(ROOT, "library", "audio", "bgm")
SFX_DIR = os.path.join(ROOT, "library", "audio", "sfx")
os.makedirs(BGM_DIR, exist_ok=True)
os.makedirs(SFX_DIR, exist_ok=True)

rng = np.random.default_rng(1628)


def save_wav(path: str, L: np.ndarray, R: np.ndarray | None = None, peak: float = 0.88):
    if R is None:
        R = L
    stereo = np.stack([L, R], axis=1)
    mx = float(np.max(np.abs(stereo))) + 1e-9
    if mx > peak:
        stereo = stereo * (peak / mx)
    pcm = np.clip(stereo * 32767.0, -32768, 32767).astype(np.int16)
    with wave.open(path, "wb") as wf:
        wf.setnchannels(2)
        wf.setsampwidth(2)
        wf.setframerate(SR)
        wf.writeframes(pcm.tobytes())
    print(f"[OK] {os.path.relpath(path, ROOT)} ({len(L)/SR:.2f}s)")


def lowpass(x: np.ndarray, cutoff_hz: float) -> np.ndarray:
    rc = 1.0 / (2.0 * math.pi * max(20.0, cutoff_hz))
    dt = 1.0 / SR
    a = dt / (rc + dt)
    out = np.empty_like(x)
    acc = 0.0
    for i in range(len(x)):
        acc += a * (x[i] - acc)
        out[i] = acc
    return out


def midi_hz(m: int) -> float:
    return 440.0 * (2.0 ** ((m - 69) / 12.0))


def synth_baroque_march(dur: float = 106.0):
    """Jaunty 17th-century Nordic/nautical baroque march: pizzicato bass, harpsichord/flute motif, light snare."""
    n = int(dur * SR)
    L = np.zeros(n, dtype=np.float64)
    R = np.zeros(n, dtype=np.float64)
    bpm = 114.0
    beat = 60.0 / bpm

    # D major / B minor playful nautical chord progression (8-bar loop)
    # Bars: D, A, Bm, F#m, G, D, Em, A
    chords = [
        (50, [62, 66, 69]),  # D
        (45, [61, 64, 69]),  # A
        (47, [62, 66, 71]),  # Bm
        (42, [61, 66, 69]),  # F#m
        (43, [62, 67, 71]),  # G
        (50, [62, 66, 69]),  # D
        (40, [64, 67, 71]),  # Em
        (45, [61, 64, 69]),  # A
    ]
    melody = [
        74, 78, 81, 78,  76, 73, 76, 81,
        79, 78, 74, 71,  73, 76, 78, 73,
        71, 74, 79, 74,  78, 74, 81, 78,
        76, 74, 76, 79,  76, 73, 69, 73,
    ]

    total_beats = int(dur / beat)
    for b in range(total_beats):
        t0 = b * beat
        i0 = int(t0 * SR)
        bar = (b // 4) % len(chords)
        sub = b % 4
        bass_m, triad = chords[bar]

        # 1) Plucked bass pizzicato on beats 1 & 3 (with fifth on beat 3)
        if sub in (0, 2):
            f = midi_hz(bass_m + (7 if sub == 2 else 0))
            ln = min(int(0.45 * SR), n - i0)
            tt = np.arange(ln) / SR
            env = np.exp(-tt * 7.5) * (1 - np.exp(-tt * 220))
            sig = (np.sin(2 * math.pi * f * tt) + 0.35 * np.sin(4 * math.pi * f * tt)) * env * 0.28
            L[i0:i0+ln] += sig * 0.95
            R[i0:i0+ln] += sig * 0.85

        # 2) Crisp harpsichord/staccato strings on offbeats (beats 2 & 4)
        if sub in (1, 3):
            ln = min(int(0.28 * SR), n - i0)
            tt = np.arange(ln) / SR
            env = np.exp(-tt * 12.0) * (1 - np.exp(-tt * 300))
            ch_sig = np.zeros(ln)
            for m in triad:
                f = midi_hz(m)
                ch_sig += (np.sin(2 * math.pi * f * tt) + 0.25 * np.sin(6 * math.pi * f * tt))
            ch_sig *= env * 0.085
            L[i0:i0+ln] += ch_sig * 0.8
            R[i0:i0+ln] += ch_sig * 1.05

        # 3) Gentle woodwind / flute melody (8th-note bounce, calm enough to sit cleanly behind narration)
        mel_m = melody[b % len(melody)]
        f = midi_hz(mel_m)
        ln = min(int(beat * 0.85 * SR), n - i0)
        tt = np.arange(ln) / SR
        vib = 1.0 + 0.004 * np.sin(2 * math.pi * 5.2 * tt)
        env = np.sin(np.minimum(1.0, tt / 0.03) * math.pi / 2) * np.exp(-tt * 3.4)
        fl = (np.sin(2 * math.pi * f * vib * tt) + 0.16 * np.sin(4 * math.pi * f * tt)) * env * 0.12
        L[i0:i0+ln] += fl * 1.05
        R[i0:i0+ln] += fl * 0.88

        # 4) Soft naval parade snare tap on beats 2 & 4
        if sub in (1, 3):
            ln = min(int(0.09 * SR), n - i0)
            tt = np.arange(ln) / SR
            noise = rng.standard_normal(ln) * np.exp(-tt * 42.0) * 0.09
            L[i0:i0+ln] += noise * 0.9
            R[i0:i0+ln] += noise * 0.9

    # Smooth fade in/out
    fi = int(0.8 * SR)
    fo = int(1.6 * SR)
    L[:fi] *= np.linspace(0, 1, fi)
    R[:fi] *= np.linspace(0, 1, fi)
    L[-fo:] *= np.linspace(1, 0, fo)
    R[-fo:] *= np.linspace(1, 0, fo)
    save_wav(os.path.join(BGM_DIR, "vasa_baroque_march.wav"), L, R, peak=0.72)


def synth_sfx():
    # 1. Breeze whoosh
    dur = 1.6
    t = np.linspace(0, dur, int(dur * SR))
    env = np.sin(math.pi * (t / dur)) ** 1.6
    n1 = lowpass(rng.standard_normal(len(t)), 750) - lowpass(rng.standard_normal(len(t)), 180)
    whistle = np.sin(2 * math.pi * (380 + 140 * np.sin(math.pi * t / dur)) * t) * 0.12
    sig = (n1 * 2.2 + whistle) * env
    save_wav(os.path.join(SFX_DIR, "breeze_whoosh.wav"), sig * 0.9, sig * 1.0, peak=0.75)

    # 2. Wooden ship creak
    dur = 1.25
    t = np.linspace(0, dur, int(dur * SR))
    freq = 95 + 48 * np.sin(2 * math.pi * 1.2 * t) - 25 * (t / dur)
    phase = np.cumsum(2 * math.pi * freq / SR)
    creak = (np.sin(phase) + 0.5 * np.sin(2.03 * phase) + 0.3 * np.sin(3.1 * phase))
    env = np.sin(math.pi * t / dur) ** 1.3 * (0.65 + 0.35 * np.sin(2 * math.pi * 9 * t))
    sig = lowpass(creak * env, 900)
    save_wav(os.path.join(SFX_DIR, "wood_creak_ship.wav"), sig, sig * 0.95, peak=0.8)

    # 3. Deck running footsteps burst
    dur = 1.8
    n = int(dur * SR)
    sig = np.zeros(n)
    for k in range(14):
        i0 = int((k * 0.12 + rng.uniform(0, 0.02)) * SR)
        ln = min(int(0.08 * SR), n - i0)
        tt = np.arange(ln) / SR
        thump = np.sin(2 * math.pi * (120 * np.exp(-tt * 28) + 45) * tt) * np.exp(-tt * 32)
        click = rng.standard_normal(ln) * np.exp(-tt * 65) * 0.25
        sig[i0:i0+ln] += (thump + click) * (0.7 + 0.3 * math.sin(k))
    save_wav(os.path.join(SFX_DIR, "deck_footsteps_run.wav"), sig, sig * 0.92, peak=0.82)

    # 4. Bronze cannon salute boom
    dur = 2.0
    t = np.linspace(0, dur, int(dur * SR))
    sub = np.sin(2 * math.pi * (95 * np.exp(-t * 9.5) + 34) * t) * np.exp(-t * 3.8)
    blast = lowpass(rng.standard_normal(len(t)) * np.exp(-t * 5.2), 620) * 2.4
    crack = rng.standard_normal(len(t)) * np.exp(-t * 48.0) * 0.8
    sig = sub * 0.95 + blast + crack
    save_wav(os.path.join(SFX_DIR, "cannon_boom.wav"), sig, sig * 0.96, peak=0.9)

    # 5. Water flood & splash
    dur = 2.4
    t = np.linspace(0, dur, int(dur * SR))
    env = (1 - np.exp(-t * 14)) * np.exp(-t * 1.35)
    rush = lowpass(rng.standard_normal(len(t)), 1400) * env * 1.4
    # Add cartoon bubble pops
    bub = np.zeros_like(t)
    for _ in range(18):
        i0 = int(rng.uniform(0.15, 2.0) * SR)
        ln = min(int(0.08 * SR), len(t) - i0)
        tt = np.arange(ln) / SR
        f0 = rng.uniform(280, 620)
        bub[i0:i0+ln] += np.sin(2 * math.pi * (f0 + 480 * tt) * tt) * np.exp(-tt * 34) * 0.35
    sig = rush + bub
    save_wav(os.path.join(SFX_DIR, "water_flood_splash.wav"), sig, sig * 0.95, peak=0.82)

    # 6. Courtroom gavel bang
    dur = 0.55
    t = np.linspace(0, dur, int(dur * SR))
    sig = (np.sin(2 * math.pi * 240 * t) * np.exp(-t * 24)
           + np.sin(2 * math.pi * 620 * t) * np.exp(-t * 45) * 0.6
           + rng.standard_normal(len(t)) * np.exp(-t * 80) * 0.5)
    save_wav(os.path.join(SFX_DIR, "gavel_bang.wav"), sig, sig, peak=0.88)

    # 7. Roly-poly springy boing
    dur = 0.9
    t = np.linspace(0, dur, int(dur * SR))
    f = 220 + 190 * np.exp(-t * 4.0) * np.sin(2 * math.pi * 6.5 * t) + 120 * (t / dur)
    ph = np.cumsum(2 * math.pi * f / SR)
    sig = np.sin(ph) * np.exp(-t * 3.2) * (1 - np.exp(-t * 120))
    save_wav(os.path.join(SFX_DIR, "boing_rolypoly.wav"), sig, sig, peak=0.82)

    # 8. Top-heavy crash topple (wood + bronze clatter)
    dur = 1.1
    t = np.linspace(0, dur, int(dur * SR))
    thud = np.sin(2 * math.pi * (110 * np.exp(-t * 14) + 38) * t) * np.exp(-t * 7.5)
    clang = (np.sin(2 * math.pi * 412 * t) + 0.6 * np.sin(2 * math.pi * 673 * t)) * np.exp(-t * 8.5) * 0.45
    noise = lowpass(rng.standard_normal(len(t)) * np.exp(-t * 16), 1200) * 1.1
    sig = thud + clang + noise
    save_wav(os.path.join(SFX_DIR, "crash_topple.wav"), sig, sig * 0.94, peak=0.88)

    # 9. Underwater bubbles + gentle hoist rumble
    dur = 3.2
    t = np.linspace(0, dur, int(dur * SR))
    bed = lowpass(rng.standard_normal(len(t)), 240) * np.sin(math.pi * t / dur) * 0.8
    bub = np.zeros_like(t)
    for _ in range(28):
        i0 = int(rng.uniform(0.05, 2.95) * SR)
        ln = min(int(0.07 * SR), len(t) - i0)
        tt = np.arange(ln) / SR
        f0 = rng.uniform(320, 740)
        bub[i0:i0+ln] += np.sin(2 * math.pi * (f0 + 520 * tt) * tt) * np.exp(-tt * 38) * 0.35
    sig = bed + bub
    save_wav(os.path.join(SFX_DIR, "underwater_bubbles.wav"), sig, sig * 0.92, peak=0.76)

    # 10. Museum camera shutter click
    dur = 0.25
    t = np.linspace(0, dur, int(dur * SR))
    c1 = rng.standard_normal(len(t)) * np.exp(-t * 160) * 0.9
    t2 = np.maximum(0, t - 0.06)
    c2 = rng.standard_normal(len(t)) * np.exp(-t2 * 180) * (t >= 0.06) * 0.7
    sig = c1 + c2
    save_wav(os.path.join(SFX_DIR, "camera_shutter.wav"), sig, sig, peak=0.82)


if __name__ == "__main__":
    synth_baroque_march(106.0)
    synth_sfx()
