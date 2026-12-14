#!/usr/bin/env python3
"""
tools/synth-library-audio.py
Sintetiza um banco inicial reutilizável de BGM minimalista + SFX limpos (44.1 kHz estéreo)
em library/audio/bgm/ e library/audio/sfx/ usando NumPy (100% offline, custo zero).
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
    peak = np.max(np.abs(stereo)) + 1e-9
    if peak > 0.96:
        stereo = stereo * (0.94 / peak)
    pcm = np.clip(stereo * 32767.0, -32768, 32767).astype(np.int16)
    with wave.open(str(path), "wb") as wf:
        wf.setnchannels(2)
        wf.setsampwidth(2)
        wf.setframerate(SR)
        wf.writeframes(pcm.tobytes())


def one_pole_lowpass(x: np.ndarray, cutoff_hz: float) -> np.ndarray:
    alpha = min(0.99, (2 * np.pi * cutoff_hz) / (2 * np.pi * cutoff_hz + SR))
    y = np.zeros_like(x)
    acc = 0.0
    for i in range(len(x)):
        acc += alpha * (x[i] - acc)
        y[i] = acc
    return y


def piano_note(freq: float, dur: float, vel: float = 0.5) -> np.ndarray:
    n = int(SR * dur)
    t = np.arange(n) / SR
    env = np.minimum(1.0, t / 0.015) * np.exp(-t * 1.45)
    sig = (
        1.00 * np.sin(2 * np.pi * freq * t)
        + 0.34 * np.sin(2 * np.pi * freq * 2.0 * t) * np.exp(-t * 2.4)
        + 0.14 * np.sin(2 * np.pi * freq * 3.0 * t) * np.exp(-t * 3.8)
        + 0.05 * np.sin(2 * np.pi * freq * 4.0 * t) * np.exp(-t * 5.0)
    )
    return sig * env * vel


def synth_bgm_story_piano() -> None:
    """Piano minimalista melancólico + pad quente em Ré menor (68s)."""
    dur = 68.0
    n = int(SR * dur)
    t = np.arange(n) / SR
    L = np.zeros(n, dtype=np.float64)
    R = np.zeros(n, dtype=np.float64)

    # Progressão cinematográfica: Dm -> Bb -> F -> C (repetida com variações suaves)
    chords = [
        (146.83, [293.66, 349.23, 440.00, 523.25]),  # Dm7
        (116.54, [233.08, 293.66, 349.23, 440.00]),  # Bbmaj7
        (174.61, [261.63, 349.23, 440.00, 523.25]),  # F
        (130.81, [261.63, 329.63, 392.00, 440.00]),  # C6
    ]
    bar_dur = 4.0
    num_bars = int(dur // bar_dur)

    for b in range(num_bars):
        root, notes = chords[b % len(chords)]
        start_s = b * bar_dur
        i0 = int(start_s * SR)
        i1 = min(n, int((start_s + bar_dur + 0.5) * SR))
        lt = np.arange(i1 - i0) / SR

        # Pad quente sutil sustentado
        pad_env = np.minimum(1.0, lt / 0.8) * np.minimum(1.0, np.maximum(0.0, (bar_dur + 0.4 - lt) / 0.9))
        pad = (
            0.14 * np.sin(2 * np.pi * root * lt)
            + 0.08 * np.sin(2 * np.pi * (root * 1.5) * lt)
            + 0.05 * np.sin(2 * np.pi * (root * 2.003) * lt)
        ) * pad_env
        L[i0:i1] += pad * 0.95
        R[i0:i1] += pad * 1.05

        # Dedilhado suave de piano (3 notas por compasso)
        pattern = [(0.0, 0, 0.36, -0.2), (1.33, 2, 0.28, 0.25), (2.66, 1, 0.30, -0.1)]
        if b % 2 == 1:
            pattern.append((3.33, 3, 0.22, 0.3))
        for offset, nidx, vel, pan in pattern:
            st = int((start_s + offset) * SR)
            note = piano_note(notes[nidx], 2.8, vel=vel)
            end = min(n, st + len(note))
            seg = note[: end - st]
            L[st:end] += seg * (0.5 - pan * 0.35)
            R[st:end] += seg * (0.5 + pan * 0.35)

    # Leve reverberação simples (delay estéreo suave)
    d1 = int(0.11 * SR)
    d2 = int(0.19 * SR)
    L[d1:] += 0.22 * R[:-d1]
    R[d2:] += 0.20 * L[:-d2]

    save_wav(BGM_DIR / "story_piano_pad.wav", np.stack([L, R], axis=-1))


def synth_sfx() -> None:
    rng = np.random.default_rng(42)

    # 1. sub_hit.wav (impacto grave seco)
    t = np.arange(int(SR * 0.55)) / SR
    freq = 92.0 * np.exp(-t * 6.5) + 36.0
    phase = 2 * np.pi * np.cumsum(freq) / SR
    hit = np.sin(phase) * np.minimum(1.0, t / 0.008) * np.exp(-t * 6.2)
    save_wav(SFX_DIR / "sub_hit.wav", hit * 0.85)

    # 2. clock_slowdown.wav (tique-taque que desacelera pela metade)
    n = int(SR * 3.4)
    clk = np.zeros(n)
    ticks = [(0.15, 1900, 1.0), (0.65, 1650, 0.9), (1.15, 1850, 0.95), (1.78, 1250, 0.85), (2.65, 920, 0.8)]
    for pos, f0, amp in ticks:
        st = int(pos * SR)
        lt = np.arange(int(SR * 0.06)) / SR
        ping = (np.sin(2 * np.pi * f0 * lt) + 0.5 * np.sin(2 * np.pi * f0 * 1.47 * lt)) * np.exp(-lt * 85)
        end = min(n, st + len(ping))
        clk[st:end] += ping[: end - st] * amp
    save_wav(SFX_DIR / "clock_slowdown.wav", clk * 0.85)

    # 3. whoosh_whip.wav (whip-pan rápido)
    t = np.arange(int(SR * 0.30)) / SR
    noise = rng.standard_normal(len(t))
    env = np.sin(np.pi * t / 0.30) ** 1.6
    low = one_pole_lowpass(noise, 1400)
    whoosh = low * env + 0.25 * np.sin(2 * np.pi * (140 + 260 * env) * t) * env
    save_wav(SFX_DIR / "whoosh_whip.wav", whoosh * 0.8)

    # 4. shadow_hum.wav (zumbido grave calmo da câmera lenta)
    t = np.arange(int(SR * 3.2)) / SR
    env = np.minimum(1.0, t / 0.45) * np.minimum(1.0, np.maximum(0.0, (3.2 - t) / 0.7))
    hum = (0.6 * np.sin(2 * np.pi * 62 * t) + 0.35 * np.sin(2 * np.pi * 93 * t) + 0.15 * np.sin(2 * np.pi * 124.3 * t)) * env
    save_wav(SFX_DIR / "shadow_hum.wav", hum * 0.55)

    # 5. sign_click.wav (clique metálico na placa)
    t = np.arange(int(SR * 0.22)) / SR
    clink = (np.sin(2 * np.pi * 1420 * t) + 0.6 * np.sin(2 * np.pi * 2380 * t)) * np.exp(-t * 36)
    save_wav(SFX_DIR / "sign_click.wav", clink * 0.7)

    # 6. paper_rustle.wav (papel do exame)
    t = np.arange(int(SR * 0.5)) / SR
    noise = rng.standard_normal(len(t))
    lp1 = one_pole_lowpass(noise, 2800)
    lp2 = one_pole_lowpass(noise, 700)
    band = lp1 - lp2
    env = np.sin(np.pi * t / 0.5) * (0.6 + 0.4 * np.sin(2 * np.pi * 9 * t))
    save_wav(SFX_DIR / "paper_rustle.wav", band * env * 0.75)

    # 7. chair_open_slow.wav (alumínio abrindo e desacelerando)
    n = int(SR * 2.2)
    ch = np.zeros(n)
    for pos, f0, dec in [(0.15, 1180, 32), (0.48, 860, 26), (0.98, 520, 16)]:
        st = int(pos * SR)
        lt = np.arange(int(SR * 0.28)) / SR
        s = (np.sin(2 * np.pi * f0 * lt) + 0.4 * np.sin(2 * np.pi * f0 * 1.62 * lt)) * np.exp(-lt * dec)
        end = min(n, st + len(s))
        ch[st:end] += s[: end - st]
    save_wav(SFX_DIR / "chair_open_slow.wav", ch * 0.72)

    # 8. riser_sunset.wav (tensão crescente suave até 18h)
    t = np.arange(int(SR * 4.2)) / SR
    u = t / 4.2
    freq = 55.0 + 135.0 * (u ** 2.2)
    phase = 2 * np.pi * np.cumsum(freq) / SR
    noise = one_pole_lowpass(rng.standard_normal(len(t)), 900)
    riser = (0.55 * np.sin(phase) + 0.30 * np.sin(phase * 1.5) + 0.18 * noise) * (u ** 1.8) * np.minimum(1.0, (4.2 - t) / 0.08)
    save_wav(SFX_DIR / "riser_sunset.wav", riser * 0.75)

    # 9. shadow_sweep.wav (onda grave varrendo a rua inteira)
    t = np.arange(int(SR * 1.3)) / SR
    u = t / 1.3
    env = np.sin(np.pi * u) ** 1.2
    f = 120.0 * np.exp(-u * 1.8) + 42.0
    ph = 2 * np.pi * np.cumsum(f) / SR
    noise = one_pole_lowpass(rng.standard_normal(len(t)), 650)
    sweep = (0.65 * np.sin(ph) + 0.35 * noise) * env
    save_wav(SFX_DIR / "shadow_sweep.wav", sweep * 0.85)

    # 10. clock_lock.wav (estalo mecânico seco do relógio travando)
    t = np.arange(int(SR * 0.32)) / SR
    snap = (
        np.sin(2 * np.pi * 980 * t) * np.exp(-t * 48)
        + 0.7 * np.sin(2 * np.pi * 240 * t) * np.exp(-t * 28)
        + 0.5 * one_pole_lowpass(rng.standard_normal(len(t)), 2400) * np.exp(-t * 55)
    )
    save_wav(SFX_DIR / "clock_lock.wav", snap * 0.9)

    # 11. heartbeat_double.wav (batida cardíaca dupla suave no final)
    n = int(SR * 1.8)
    hb = np.zeros(n)
    for pos, amp in [(0.15, 0.95), (0.48, 0.65), (1.10, 0.55), (1.42, 0.35)]:
        st = int(pos * SR)
        lt = np.arange(int(SR * 0.24)) / SR
        f = 72.0 * np.exp(-lt * 10) + 38.0
        ph = 2 * np.pi * np.cumsum(f) / SR
        beat = np.sin(ph) * np.minimum(1.0, lt / 0.015) * np.exp(-lt * 13)
        end = min(n, st + len(beat))
        hb[st:end] += beat[: end - st] * amp
    save_wav(SFX_DIR / "heartbeat_double.wav", hb * 0.85)


if __name__ == "__main__":
    synth_bgm_story_piano()
    synth_sfx()
    print(f"[OK] BGM e 11 SFX sintetizados em {BGM_DIR.parent}")
