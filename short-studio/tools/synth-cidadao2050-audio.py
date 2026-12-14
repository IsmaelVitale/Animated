#!/usr/bin/env python3
"""
tools/synth-cidadao2050-audio.py
Sintetiza BGM Solarpunk cinematografica + SFX exclusivos da serie Cidadao 2050
(44.1 kHz estereo, 100% offline e a custo zero) diretamente na library/audio/.
"""

import wave
from pathlib import Path
import numpy as np

SR = 44100
ROOT = Path(__file__).resolve().parent.parent
BGM_DIR = ROOT / "library" / "audio" / "bgm"
SFX_DIR = ROOT / "library" / "audio" / "sfx"
BGM_DIR.mkdir(parents=True, exist_ok=True)
SFX_DIR.mkdir(parents=True, exist_ok=True)


def save_wav(path: Path, samples: np.ndarray) -> None:
    if samples.ndim == 1:
        stereo = np.stack([samples, samples], axis=-1)
    else:
        stereo = samples
    peak = float(np.max(np.abs(stereo))) + 1e-9
    if peak > 0.94:
        stereo = stereo * (0.92 / peak)
    pcm = np.clip(stereo * 32767.0, -32768, 32767).astype(np.int16)
    with wave.open(str(path), "wb") as wf:
        wf.setnchannels(2)
        wf.setsampwidth(2)
        wf.setframerate(SR)
        wf.writeframes(pcm.tobytes())


def one_pole_lowpass(x: np.ndarray, cutoff_hz: float) -> np.ndarray:
    alpha = min(0.99, (2.0 * np.pi * cutoff_hz) / (2.0 * np.pi * cutoff_hz + SR))
    y = np.zeros_like(x, dtype=np.float64)
    acc = 0.0
    for i in range(len(x)):
        acc += alpha * (x[i] - acc)
        y[i] = acc
    return y


def crystal_pluck(freq: float, dur: float, vel: float = 0.4) -> np.ndarray:
    n = int(SR * dur)
    t = np.arange(n, dtype=np.float64) / SR
    env = np.minimum(1.0, t / 0.012) * np.exp(-t * 2.2)
    sig = (
        1.00 * np.sin(2.0 * np.pi * freq * t)
        + 0.28 * np.sin(2.0 * np.pi * freq * 2.0 * t) * np.exp(-t * 3.5)
        + 0.12 * np.sin(2.0 * np.pi * freq * 3.0 * t) * np.exp(-t * 5.0)
    )
    return sig * env * vel


def synth_bgm_cit2050_wonder_pulse() -> None:
    """Trilha cinematografica de descoberta futurista (Am9 -> Fmaj7 -> Cmaj9 -> G6, 72s)."""
    dur = 72.0
    n = int(SR * dur)
    L = np.zeros(n, dtype=np.float64)
    R = np.zeros(n, dtype=np.float64)

    chords = [
        (110.00, [220.00, 261.63, 329.63, 392.00, 493.88]),  # Am9
        (87.31,  [174.61, 220.00, 261.63, 329.63, 392.00]),  # Fmaj7
        (130.81, [261.63, 329.63, 392.00, 493.88, 587.33]),  # Cmaj9
        (98.00,  [196.00, 246.94, 293.66, 329.63, 392.00]),  # G6
    ]
    bar_dur = 3.2
    num_bars = int(dur // bar_dur) + 1

    for b in range(num_bars):
        root, notes = chords[b % len(chords)]
        start_s = b * bar_dur
        i0 = int(start_s * SR)
        if i0 >= n:
            break
        i1 = min(n, int((start_s + bar_dur + 0.6) * SR))
        lt = np.arange(i1 - i0, dtype=np.float64) / SR

        # Pad quente com leve detune estereo
        pad_env = np.minimum(1.0, lt / 0.65) * np.minimum(
            1.0, np.maximum(0.0, (bar_dur + 0.5 - lt) / 0.85)
        )
        pad_l = (
            0.16 * np.sin(2.0 * np.pi * root * lt)
            + 0.10 * np.sin(2.0 * np.pi * (root * 1.498) * lt)
            + 0.06 * np.sin(2.0 * np.pi * (root * 2.002) * lt)
        ) * pad_env
        pad_r = (
            0.16 * np.sin(2.0 * np.pi * (root * 1.001) * lt)
            + 0.10 * np.sin(2.0 * np.pi * (root * 1.501) * lt)
            + 0.06 * np.sin(2.0 * np.pi * (root * 1.999) * lt)
        ) * pad_env
        L[i0:i1] += pad_l
        R[i0:i1] += pad_r

        # Pulso grave macio (2 batidas sutis por compasso)
        for beat_off in (0.0, 1.6):
            st = int((start_s + beat_off) * SR)
            if st >= n:
                continue
            pt = np.arange(int(SR * 0.45), dtype=np.float64) / SR
            pulse = np.sin(2.0 * np.pi * root * pt) * np.minimum(1.0, pt / 0.02) * np.exp(-pt * 6.5) * 0.18
            end = min(n, st + len(pulse))
            L[st:end] += pulse[: end - st]
            R[st:end] += pulse[: end - st]

        # Arpeggio cristalino de descoberta (8 passos de 0.4s)
        arp_seq = [0, 2, 1, 3, 2, 4, 3, 1]
        for step, nidx in enumerate(arp_seq):
            st = int((start_s + step * 0.40) * SR)
            if st >= n:
                continue
            vel = 0.24 if step % 2 == 0 else 0.17
            pan = -0.35 if step % 2 == 0 else 0.35
            note = crystal_pluck(notes[nidx] * 2.0, 1.5, vel=vel)
            end = min(n, st + len(note))
            seg = note[: end - st]
            L[st:end] += seg * (0.5 - pan * 0.35)
            R[st:end] += seg * (0.5 + pan * 0.35)

    # Delay estereo atmosferico leve
    d1 = int(0.14 * SR)
    d2 = int(0.22 * SR)
    L[d1:] += 0.24 * R[:-d1]
    R[d2:] += 0.22 * L[:-d2]

    save_wav(BGM_DIR / "cit2050_wonder_pulse.wav", np.stack([L, R], axis=-1))


def synth_sfx_2050() -> None:
    rng = np.random.default_rng(2050)

    # 1. ui_chime_2050.wav (toque cristalino limpo para contagem 3, 2, 1)
    t = np.arange(int(SR * 0.36), dtype=np.float64) / SR
    chime = (
        0.75 * np.sin(2.0 * np.pi * 880.0 * t) * np.exp(-t * 14.0)
        + 0.45 * np.sin(2.0 * np.pi * 1318.5 * t) * np.exp(-t * 18.0)
        + 0.20 * np.sin(2.0 * np.pi * 2637.0 * t) * np.exp(-t * 28.0)
    ) * np.minimum(1.0, t / 0.005)
    save_wav(SFX_DIR / "ui_chime_2050.wav", chime * 0.80)

    # 2. birds_breeze_soft.wav (brisa organica + dois pios suaves distantes na Torre-Raiz)
    dur = 2.4
    t = np.arange(int(SR * dur), dtype=np.float64) / SR
    wind = one_pole_lowpass(rng.standard_normal(len(t)), 900.0)
    wind_env = np.sin(np.pi * t / dur) ** 1.4
    out = wind * wind_env * 0.38
    for pos, f0, f1 in [(0.38, 2850.0, 3550.0), (0.62, 3300.0, 2900.0), (1.35, 2950.0, 3700.0)]:
        st = int(pos * SR)
        bt = np.arange(int(SR * 0.14), dtype=np.float64) / SR
        freq = f0 + (f1 - f0) * np.sin(np.pi * bt / 0.14)
        ph = 2.0 * np.pi * np.cumsum(freq) / SR
        chirp = np.sin(ph) * np.sin(np.pi * bt / 0.14) * 0.22
        end = min(len(out), st + len(chirp))
        out[st:end] += chirp[: end - st]
    save_wav(SFX_DIR / "birds_breeze_soft.wav", out * 0.85)

    # 3. power_down_soft.wav (queda suave de telas/energia ao anoitecer na Torre-Raiz)
    t = np.arange(int(SR * 0.85), dtype=np.float64) / SR
    u = t / 0.85
    freq = 440.0 * np.exp(-u * 2.8) + 52.0
    ph = 2.0 * np.pi * np.cumsum(freq) / SR
    pdown = (0.72 * np.sin(ph) + 0.25 * np.sin(ph * 1.5)) * np.minimum(1.0, t / 0.015) * np.exp(-u * 2.2)
    save_wav(SFX_DIR / "power_down_soft.wav", pdown * 0.82)

    # 4. underwater_whoosh.wav (imersao subaquatica + sonar distante suave)
    dur = 1.8
    t = np.arange(int(SR * dur), dtype=np.float64) / SR
    u = t / dur
    water = one_pole_lowpass(rng.standard_normal(len(t)), 420.0) * (np.sin(np.pi * u) ** 1.2)
    sonar_t = np.maximum(0.0, t - 0.55)
    sonar_mask = (t >= 0.55).astype(np.float64)
    sonar = np.sin(2.0 * np.pi * 1120.0 * sonar_t) * np.exp(-sonar_t * 4.8) * sonar_mask * 0.22
    sub = np.sin(2.0 * np.pi * (85.0 - 30.0 * u) * t) * (np.sin(np.pi * u) ** 1.3) * 0.40
    save_wav(SFX_DIR / "underwater_whoosh.wav", (water * 0.75 + sub + sonar) * 0.85)

    # 5. zero_g_shimmer.wav (brilho etereo leve de gravidade marciana)
    dur = 1.4
    t = np.arange(int(SR * dur), dtype=np.float64) / SR
    env = np.minimum(1.0, t / 0.25) * np.exp(-t * 1.8)
    shimmer = (
        0.40 * np.sin(2.0 * np.pi * 523.25 * t)
        + 0.32 * np.sin(2.0 * np.pi * 783.99 * t)
        + 0.24 * np.sin(2.0 * np.pi * 1046.50 * t)
        + 0.16 * np.sin(2.0 * np.pi * 1567.98 * t)
    ) * env * (0.85 + 0.15 * np.sin(2.0 * np.pi * 5.5 * t))
    save_wav(SFX_DIR / "zero_g_shimmer.wav", shimmer * 0.78)

    # 6. orbital_rise_air.wav (sopro atmosferico espacial amplo)
    dur = 1.6
    t = np.arange(int(SR * dur), dtype=np.float64) / SR
    u = t / dur
    air = one_pole_lowpass(rng.standard_normal(len(t)), 750.0) * (np.sin(np.pi * u) ** 1.5)
    tone = (0.45 * np.sin(2.0 * np.pi * (110.0 + 45.0 * u) * t) + 0.22 * np.sin(2.0 * np.pi * 220.0 * t)) * (u ** 1.1) * np.minimum(1.0, (dur - t) / 0.25)
    save_wav(SFX_DIR / "orbital_rise_air.wav", (air * 0.45 + tone * 0.55) * 0.82)


if __name__ == "__main__":
    synth_bgm_cit2050_wonder_pulse()
    synth_sfx_2050()
    print("[OK] BGM cit2050_wonder_pulse.wav e 6 SFX do Cidadao 2050 sintetizados em library/audio/.")
