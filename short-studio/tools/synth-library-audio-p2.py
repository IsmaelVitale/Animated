#!/usr/bin/env python3
"""
tools/synth-library-audio-p2.py
Sintetizador local 100% a custo zero (NumPy, 44.1 kHz estéreo) para ampliar
library/audio/bgm/ e library/audio/sfx/ com texturas ricas para a Parte 2
e futuros Shorts (acorde solar quente, rua voltando, nota final sustentada,
timelapse, lâmpada piscando, calendários voando, reverse whoosh, etc.).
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


def lowpass(x: np.ndarray, cutoff_hz: float) -> np.ndarray:
    alpha = min(0.99, (2 * np.pi * cutoff_hz) / (2 * np.pi * cutoff_hz + SR))
    y = np.zeros_like(x)
    acc = 0.0
    for i in range(len(x)):
        acc += alpha * (x[i] - acc)
        y[i] = acc
    return y


def rich_piano_note(freq: float, dur: float, vel: float = 0.5, bright: float = 1.0) -> np.ndarray:
    """Nota de piano acústico quente com harmônicos reais + leve detune de cordas duplas."""
    n = int(SR * dur)
    t = np.arange(n) / SR
    attack = np.minimum(1.0, t / 0.012)
    decay = np.exp(-t * (1.15 + 0.0006 * freq))
    # Cordas duplas com micro-detune para calor acústico
    sig = (
        0.55 * np.sin(2 * np.pi * freq * t)
        + 0.45 * np.sin(2 * np.pi * (freq * 1.0014) * t)
        + 0.32 * bright * np.sin(2 * np.pi * freq * 2.0 * t) * np.exp(-t * 2.0)
        + 0.14 * bright * np.sin(2 * np.pi * freq * 3.0 * t) * np.exp(-t * 3.4)
        + 0.06 * bright * np.sin(2 * np.pi * freq * 4.0 * t) * np.exp(-t * 4.8)
        + 0.025 * bright * np.sin(2 * np.pi * freq * 5.0 * t) * np.exp(-t * 6.5)
    )
    # Leve estalo de martelo no ataque
    hammer = np.sin(2 * np.pi * (freq * 6.5) * t) * np.exp(-t * 95) * 0.08 * bright
    return (sig * attack * decay + hammer) * vel


def add_stereo_reverb(L: np.ndarray, R: np.ndarray, wet: float = 0.32) -> np.ndarray:
    outL = L.copy()
    outR = R.copy()
    taps = [(0.043, 0.35), (0.089, 0.28), (0.147, 0.22), (0.231, 0.16), (0.341, 0.11)]
    for delay_s, gain in taps:
        d = int(delay_s * SR)
        if d < len(L):
            outL[d:] += wet * gain * R[:-d]
            outR[d:] += wet * gain * L[:-d]
    return np.stack([outL, outR], axis=-1)


def synth_bgm_palmeiras_p2() -> None:
    """BGM dedicada Parte 2 (45s): pulso misterioso inicial -> tensão suave até o passo para fora."""
    dur = 48.0
    n = int(SR * dur)
    L = np.zeros(n, dtype=np.float64)
    R = np.zeros(n, dtype=np.float64)

    chords = [
        (146.83, [293.66, 349.23, 440.00, 523.25]),  # Dm7
        (116.54, [233.08, 293.66, 349.23, 440.00]),  # Bbmaj7
        (130.81, [261.63, 329.63, 392.00, 523.25]),  # C
        (110.00, [220.00, 261.63, 329.63, 440.00]),  # Am7
    ]
    bar = 3.0
    for b in range(int(dur // bar)):
        root, notes = chords[b % len(chords)]
        t0 = b * bar
        i0 = int(t0 * SR)
        i1 = min(n, int((t0 + bar + 0.4) * SR))
        lt = np.arange(i1 - i0) / SR

        pad_env = np.minimum(1.0, lt / 0.5) * np.minimum(1.0, np.maximum(0.0, (bar + 0.35 - lt) / 0.7))
        pad = (0.16 * np.sin(2 * np.pi * root * lt) + 0.08 * np.sin(2 * np.pi * root * 1.5 * lt)) * pad_env
        L[i0:i1] += pad * 0.96
        R[i0:i1] += pad * 1.04

        for off, idx, vel, pan in [(0.0, 0, 0.32, -0.25), (0.75, 2, 0.24, 0.2), (1.5, 1, 0.28, -0.1), (2.25, 3, 0.20, 0.3)]:
            st = int((t0 + off) * SR)
            note = rich_piano_note(notes[idx], 2.2, vel=vel, bright=0.85)
            end = min(n, st + len(note))
            seg = note[: end - st]
            L[st:end] += seg * (0.5 - pan * 0.35)
            R[st:end] += seg * (0.5 + pan * 0.35)

    save_wav(BGM_DIR / "palmeiras_p2_bgm.wav", add_stereo_reverb(L, R, wet=0.35))


def synth_sfx_p2() -> None:
    rng = np.random.default_rng(2026)

    # 1. reverse_whoosh.wav (som sugado para trás na virada 180°)
    t = np.arange(int(SR * 0.65)) / SR
    u = t / 0.65
    noise = lowpass(rng.standard_normal(len(t)), 1600)
    env = (u ** 2.6) * np.minimum(1.0, (1.0 - u) / 0.06)
    tone = np.sin(2 * np.pi * np.cumsum(90 + 340 * (u ** 2)) / SR)
    save_wav(SFX_DIR / "reverse_whoosh.wav", (0.65 * noise + 0.35 * tone) * env * 0.85)

    # 2. clock_freeze_heavy.wav (tique lento -> último estalo pesado morrendo)
    n = int(SR * 2.8)
    clk = np.zeros(n)
    for pos, f0, amp, dec in [(0.2, 1350, 0.85, 65), (1.05, 1020, 0.90, 52), (2.05, 620, 1.0, 22)]:
        st = int(pos * SR)
        lt = np.arange(int(SR * 0.25)) / SR
        ping = (np.sin(2 * np.pi * f0 * lt) + 0.55 * np.sin(2 * np.pi * f0 * 0.48 * lt)) * np.exp(-lt * dec)
        end = min(n, st + len(ping))
        clk[st:end] += ping[: end - st] * amp
    save_wav(SFX_DIR / "clock_freeze_heavy.wav", clk * 0.85)

    # 3. clock_windup_fast.wav (corda mecânica acelerando em borrão)
    n = int(SR * 1.9)
    wu = np.zeros(n)
    pos = 0.05
    step = 0.14
    while pos < 1.78:
        st = int(pos * SR)
        lt = np.arange(int(SR * 0.025)) / SR
        f0 = 1500 + (pos / 1.8) * 1400
        tick = np.sin(2 * np.pi * f0 * lt) * np.exp(-lt * 180)
        end = min(n, st + len(tick))
        wu[st:end] += tick[: end - st] * (0.5 + 0.5 * (pos / 1.8))
        pos += step
        step = max(0.022, step * 0.86)
    save_wav(SFX_DIR / "clock_windup_fast.wav", wu * 0.85)

    # 4. lamp_flicker.wav (estalos elétricos rápidos dia/noite)
    n = int(SR * 3.2)
    fl = np.zeros(n)
    t_all = np.arange(n) / SR
    hum60 = np.sin(2 * np.pi * 120 * t_all) * 0.12
    for pos in [0.12, 0.42, 0.78, 1.05, 1.48, 1.72, 2.08, 2.45, 2.78]:
        st = int(pos * SR)
        lt = np.arange(int(SR * 0.07)) / SR
        burst = (lowpass(rng.standard_normal(len(lt)), 3600) * 0.65 + np.sin(2 * np.pi * 1800 * lt) * 0.35) * np.exp(-lt * 60)
        end = min(n, st + len(burst))
        fl[st:end] += burst[: end - st]
    env_all = np.minimum(1.0, t_all / 0.15) * np.minimum(1.0, np.maximum(0.0, (3.2 - t_all) / 0.3))
    save_wav(SFX_DIR / "lamp_flicker.wav", (fl + hum60) * env_all * 0.75)

    # 5. whoosh_streaks_stereo.wav (whooshes rápidos alternando esquerda/direita)
    n = int(SR * 2.6)
    L = np.zeros(n)
    R = np.zeros(n)
    for idx, pos in enumerate([0.1, 0.52, 0.92, 1.38, 1.82, 2.15]):
        st = int(pos * SR)
        lt = np.arange(int(SR * 0.34)) / SR
        u = lt / 0.34
        env = np.sin(np.pi * u) ** 1.5
        sig = lowpass(rng.standard_normal(len(lt)), 1900) * env
        pan = u if idx % 2 == 0 else (1.0 - u)
        end = min(n, st + len(sig))
        seg = sig[: end - st]
        pseg = pan[: end - st]
        L[st:end] += seg * (1.0 - pseg)
        R[st:end] += seg * pseg
    save_wav(SFX_DIR / "whoosh_streaks_stereo.wav", np.stack([L, R], axis=-1) * 0.85)

    # 6. leaves_timelapse.wav (farfalhar acelerado de folhas e vento)
    t = np.arange(int(SR * 3.0)) / SR
    noise = rng.standard_normal(len(t))
    band = lowpass(noise, 3400) - lowpass(noise, 650)
    mod = 0.45 + 0.55 * np.sin(2 * np.pi * 1.8 * t) ** 2
    env = np.minimum(1.0, t / 0.25) * np.minimum(1.0, np.maximum(0.0, (3.0 - t) / 0.4))
    save_wav(SFX_DIR / "leaves_timelapse.wav", band * mod * env * 0.75)

    # 7. chair_creak_slow.wav (rangido grave e lento do alumínio)
    t = np.arange(int(SR * 2.4)) / SR
    f = 220 + 55 * np.sin(2 * np.pi * 1.2 * t)
    ph = 2 * np.pi * np.cumsum(f) / SR
    creak = (np.sin(ph) + 0.5 * np.sin(ph * 2.03) + 0.25 * np.sin(ph * 3.1)) * (0.4 + 0.6 * np.sin(2 * np.pi * 6.5 * t) ** 2)
    env = np.minimum(1.0, t / 0.2) * np.minimum(1.0, np.maximum(0.0, (2.4 - t) / 0.5))
    save_wav(SFX_DIR / "chair_creak_slow.wav", lowpass(creak * env, 900) * 0.65)

    # 8. heartbeat_heavy.wav (batida cardíaca lenta e pesada)
    n = int(SR * 2.6)
    hb = np.zeros(n)
    for pos, amp in [(0.15, 1.0), (0.52, 0.72), (1.45, 0.95), (1.82, 0.68)]:
        st = int(pos * SR)
        lt = np.arange(int(SR * 0.30)) / SR
        f = 64.0 * np.exp(-lt * 9.0) + 34.0
        ph = 2 * np.pi * np.cumsum(f) / SR
        beat = np.sin(ph) * np.minimum(1.0, lt / 0.018) * np.exp(-lt * 10.5)
        end = min(n, st + len(beat))
        hb[st:end] += beat[: end - st] * amp
    save_wav(SFX_DIR / "heartbeat_heavy.wav", hb * 0.9)

    # 9. pages_flip_fast.wav (folhas de calendário virando em cascata)
    n = int(SR * 2.6)
    pg = np.zeros(n)
    for i in range(14):
        st = int((0.08 + i * 0.165) * SR)
        lt = np.arange(int(SR * 0.085)) / SR
        noise = rng.standard_normal(len(lt))
        snap = (lowpass(noise, 4200) - lowpass(noise, 1100)) * np.sin(np.pi * lt / 0.085) ** 2
        end = min(n, st + len(snap))
        pg[st:end] += snap[: end - st]
    save_wav(SFX_DIR / "pages_flip_fast.wav", pg * 0.85)

    # 10. piano_drop_sad.wav (nota melancólica de piano no ultrassom caindo)
    n1 = rich_piano_note(349.23, 3.6, vel=0.62, bright=0.75)  # F4
    n2 = rich_piano_note(293.66, 3.6, vel=0.45, bright=0.65)  # D4
    L = n1 * 0.85 + n2 * 0.55
    R = n1 * 0.55 + n2 * 0.85
    save_wav(SFX_DIR / "piano_drop_sad.wav", add_stereo_reverb(L, R, wet=0.42))

    # 11. step_pop_clean.wav (estalo limpo no passo pra fora da linha escura)
    t = np.arange(int(SR * 0.22)) / SR
    pop = (
        np.sin(2 * np.pi * (420 * np.exp(-t * 32) + 110) * t) * np.exp(-t * 28)
        + 0.4 * lowpass(rng.standard_normal(len(t)), 2600) * np.exp(-t * 65)
    )
    save_wav(SFX_DIR / "step_pop_clean.wav", pop * 0.9)

    # 12. warm_chord_sun.wav (acorde quente e luminoso de piano + cordas suaves em Fmaj9!)
    dur = 6.2
    n = int(SR * dur)
    t = np.arange(n) / SR
    L = np.zeros(n)
    R = np.zeros(n)
    # Acorde Fmaj9 (F3, C4, E4, G4, A4) arpejado rapidinho com brilho dourado
    voicing = [(0.00, 174.61, 0.52, -0.3), (0.04, 261.63, 0.44, 0.15), (0.08, 329.63, 0.42, -0.15), (0.12, 392.00, 0.36, 0.3), (0.16, 440.00, 0.34, 0.0)]
    for off, f0, vel, pan in voicing:
        st = int(off * SR)
        note = rich_piano_note(f0, dur - off, vel=vel, bright=1.1)
        end = min(n, st + len(note))
        seg = note[: end - st]
        L[st:end] += seg * (0.5 - pan * 0.35)
        R[st:end] += seg * (0.5 + pan * 0.35)
    # Cama quente de cordas suaves entrando por baixo
    str_env = np.minimum(1.0, t / 0.85) * np.minimum(1.0, np.maximum(0.0, (dur - t) / 1.4))
    strings = (
        0.18 * np.sin(2 * np.pi * 174.61 * t)
        + 0.14 * np.sin(2 * np.pi * 261.63 * t)
        + 0.11 * np.sin(2 * np.pi * 329.63 * t * 1.002)
        + 0.09 * np.sin(2 * np.pi * 440.00 * t * 0.998)
    ) * str_env
    L += strings * 0.95
    R += strings * 1.05
    save_wav(SFX_DIR / "warm_chord_sun.wav", add_stereo_reverb(L, R, wet=0.45))

    # 13. street_ambience_normal.wav (retorno súbito do som de rua: brisa urbana + pássaros cantando!)
    dur = 10.5
    n = int(SR * dur)
    t = np.arange(n) / SR
    # Brisa / trânsito distante suave filtrado
    city = lowpass(rng.standard_normal(n), 420) * 0.35
    breeze = (lowpass(rng.standard_normal(n), 1500) - lowpass(rng.standard_normal(n), 450)) * 0.10
    L = city + breeze * 0.9
    R = city + breeze * 1.1
    # Pequenos cantos de pássaros limpos (chirps harmônicos sutis)
    chirps = [(0.35, 3100, -0.4), (0.62, 3450, -0.35), (1.85, 2900, 0.45), (2.10, 3250, 0.4), (4.4, 3300, -0.2), (6.2, 3050, 0.35)]
    for pos, base_f, pan in chirps:
        st = int(pos * SR)
        lt = np.arange(int(SR * 0.14)) / SR
        u = lt / 0.14
        cf = base_f + 650 * np.sin(np.pi * u)
        ph = 2 * np.pi * np.cumsum(cf) / SR
        bird = np.sin(ph) * np.sin(np.pi * u) ** 1.4 * 0.14
        end = min(n, st + len(bird))
        seg = bird[: end - st]
        L[st:end] += seg * (0.5 - pan * 0.4)
        R[st:end] += seg * (0.5 + pan * 0.4)
    env = np.minimum(1.0, t / 0.18) * np.minimum(1.0, np.maximum(0.0, (dur - t) / 1.2))
    save_wav(SFX_DIR / "street_ambience_normal.wav", np.stack([L * env, R * env], axis=-1) * 0.85)

    # 14. footsteps_stop.wav (dois passos no concreto parando bruscamente)
    n = int(SR * 0.95)
    fs_sig = np.zeros(n)
    for pos, amp in [(0.08, 0.72), (0.42, 0.95)]:
        st = int(pos * SR)
        lt = np.arange(int(SR * 0.10)) / SR
        step = (lowpass(rng.standard_normal(len(lt)), 950) * 0.7 + np.sin(2 * np.pi * 135 * lt) * 0.5) * np.exp(-lt * 42)
        end = min(n, st + len(step))
        fs_sig[st:end] += step[: end - st] * amp
    save_wav(SFX_DIR / "footsteps_stop.wav", fs_sig * 0.85)

    # 15. final_piano_note.wav (única nota final de piano sustentada, quente e emocionante após "Vô?")
    dur = 4.2
    n = int(SR * dur)
    n_high = rich_piano_note(440.00, dur, vel=0.58, bright=0.92)  # A4
    n_low = rich_piano_note(174.61, dur, vel=0.40, bright=0.60)   # F3 (calor emocional)
    L = n_high * 0.82 + n_low * 0.65
    R = n_high * 0.65 + n_low * 0.82
    save_wav(SFX_DIR / "final_piano_note.wav", add_stereo_reverb(L, R, wet=0.48))


if __name__ == "__main__":
    synth_bgm_palmeiras_p2()
    synth_sfx_p2()
    print(f"[OK] BGM Parte 2 + 15 SFX sintetizados em {BGM_DIR.parent}")
