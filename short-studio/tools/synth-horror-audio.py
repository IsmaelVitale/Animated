#!/usr/bin/env python3
"""
tools/synth-horror-audio.py
Sintetiza BGM minimalista de terror psicológico, drone grave e SFX domésticos de suspense
(44.1 kHz estéreo, 100% offline e custo zero) em library/audio/bgm/ e library/audio/sfx/.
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
RNG = np.random.default_rng(202612)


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


def lowpass(x: np.ndarray, cutoff_hz: float) -> np.ndarray:
    alpha = min(0.99, (2.0 * np.pi * cutoff_hz) / (2.0 * np.pi * cutoff_hz + SR))
    y = np.zeros_like(x, dtype=np.float64)
    acc = 0.0
    for i in range(len(x)):
        acc += alpha * (x[i] - acc)
        y[i] = acc
    return y


def highpass(x: np.ndarray, cutoff_hz: float) -> np.ndarray:
    return x - lowpass(x, cutoff_hz)


def dark_piano_note(freq: float, dur: float, vel: float = 0.5) -> np.ndarray:
    n = int(SR * dur)
    t = np.arange(n) / SR
    env = np.minimum(1.0, t / 0.012) * np.exp(-t * 1.25)
    sig = (
        1.00 * np.sin(2 * np.pi * freq * t)
        + 0.28 * np.sin(2 * np.pi * freq * 2.002 * t) * np.exp(-t * 2.2)
        + 0.11 * np.sin(2 * np.pi * freq * 3.005 * t) * np.exp(-t * 3.6)
        + 0.04 * np.sin(2 * np.pi * freq * 0.5 * t) * np.exp(-t * 1.1)
    )
    return sig * env * vel


def synth_bgm_horror_piano() -> None:
    """BGM minimalista sombria em Dó menor + pulso grave tenso (60s)."""
    dur = 60.0
    n = int(SR * dur)
    t = np.arange(n) / SR
    L = np.zeros(n, dtype=np.float64)
    R = np.zeros(n, dtype=np.float64)

    # Progressão fria: Cm -> Ab -> Fm -> G(b9)
    chords = [
        (65.41, [261.63, 311.13, 392.00, 466.16]),  # Cm7
        (51.91, [207.65, 261.63, 311.13, 392.00]),  # Abmaj7
        (87.31, [261.63, 349.23, 415.30, 523.25]),  # Fm
        (98.00, [246.94, 293.66, 311.13, 392.00]),  # G tensão
    ]
    bar = 4.0
    for b in range(int(dur // bar)):
        root, notes = chords[b % len(chords)]
        t0 = b * bar
        i0 = int(t0 * SR)
        i1 = min(n, int((t0 + bar + 0.6) * SR))
        lt = np.arange(i1 - i0) / SR

        # Pad escuro filtrado
        env = np.minimum(1.0, lt / 0.85) * np.minimum(1.0, np.maximum(0.0, (bar + 0.5 - lt) / 1.0))
        pad = (
            0.16 * np.sin(2 * np.pi * root * lt)
            + 0.08 * np.sin(2 * np.pi * (root * 2.0) * lt)
            + 0.04 * np.sin(2 * np.pi * (root * 2.996) * lt)
        ) * env
        # Pulso grave sutil a cada 1s (escalando a partir de 24s)
        pulse_amp = 0.06 if t0 < 24.0 else 0.11
        pulse = pulse_amp * np.sin(2 * np.pi * root * lt) * (0.5 + 0.5 * np.sin(2 * np.pi * 1.0 * lt - np.pi / 2)) ** 4 * env
        L[i0:i1] += pad + pulse
        R[i0:i1] += pad * 0.96 + pulse

        # Notas esparsas de piano sombrio
        pattern = [(0.0, 0, 0.34), (1.0, 1, 0.24), (2.25, 2, 0.28), (3.25, 3, 0.20)]
        for off, idx, vel in pattern:
            ni0 = int((t0 + off) * SR)
            note = dark_piano_note(notes[idx], 2.8, vel=vel)
            ni1 = min(n, ni0 + len(note))
            pan = 0.42 if idx % 2 == 0 else 0.58
            L[ni0:ni1] += note[: ni1 - ni0] * (1.0 - pan * 0.35)
            R[ni0:ni1] += note[: ni1 - ni0] * (0.65 + pan * 0.35)

    # Tique-taque subliminar muito baixo a partir de 26s
    for sec in range(26, 58):
        for sub in (0.0, 0.5):
            idx = int((sec + sub) * SR)
            tk_len = int(0.025 * SR)
            if idx + tk_len < n:
                tk_t = np.arange(tk_len) / SR
                tk = np.sin(2 * np.pi * (1650 if sub == 0 else 1320) * tk_t) * np.exp(-tk_t * 140) * 0.045
                L[idx : idx + tk_len] += tk
                R[idx : idx + tk_len] += tk

    # Fade in/out suaves
    fade_in = np.minimum(1.0, t / 1.2)
    fade_out = np.minimum(1.0, np.maximum(0.0, (dur - t) / 1.5))
    env_all = fade_in * fade_out
    save_wav(BGM_DIR / "horror_piano_pulse.wav", np.stack([L * env_all, R * env_all], axis=-1))


def synth_drone_horror() -> None:
    """Drone grave sombrio de 52s para o ato final pós-corte seco da BGM."""
    dur = 52.0
    n = int(SR * dur)
    t = np.arange(n) / SR
    swell = 0.72 + 0.28 * np.sin(2 * np.pi * 0.09 * t)
    sub = 0.42 * np.sin(2 * np.pi * 48.99 * t) + 0.26 * np.sin(2 * np.pi * 73.42 * t + 0.4)
    detune_l = 0.14 * np.sin(2 * np.pi * 97.6 * t) + 0.07 * np.sin(2 * np.pi * 146.2 * t)
    detune_r = 0.14 * np.sin(2 * np.pi * 98.4 * t) + 0.07 * np.sin(2 * np.pi * 147.4 * t)
    air = lowpass(RNG.normal(0, 0.04, n), 420.0)
    env = np.minimum(1.0, t / 0.4) * np.minimum(1.0, np.maximum(0.0, (dur - t) / 0.5))
    L = (sub + detune_l + air) * swell * env
    R = (sub + detune_r + air) * swell * env
    save_wav(SFX_DIR / "horror_drone_low.wav", np.stack([L, R], axis=-1))


def synth_sfx_pack() -> None:
    # 1. zipper_close.wav
    n = int(SR * 0.42)
    t = np.arange(n) / SR
    teeth = np.sin(2 * np.pi * (420 + 680 * t) * t) * (0.5 + 0.5 * np.sin(2 * np.pi * 55 * t))
    nz = highpass(RNG.normal(0, 0.35, n), 1800) * np.sin(np.pi * t / 0.42)
    save_wav(SFX_DIR / "zipper_close.wav", (teeth * 0.25 + nz * 0.45) * np.sin(np.pi * t / 0.42))

    # 2. wrench_metal.wav
    n = int(SR * 0.55)
    t = np.arange(n) / SR
    sig = (
        0.5 * np.sin(2 * np.pi * 890 * t) * np.exp(-t * 14)
        + 0.35 * np.sin(2 * np.pi * 1740 * t) * np.exp(-t * 19)
        + 0.25 * np.sin(2 * np.pi * 2890 * t) * np.exp(-t * 24)
        + highpass(RNG.normal(0, 0.2, n), 1400) * np.exp(-t * 28)
    )
    save_wav(SFX_DIR / "wrench_metal.wav", sig)

    # 3. metal_click.wav
    n = int(SR * 0.18)
    t = np.arange(n) / SR
    sig = (np.sin(2 * np.pi * 2400 * t) + 0.6 * np.sin(2 * np.pi * 4100 * t) + RNG.normal(0, 0.25, n)) * np.exp(-t * 48)
    save_wav(SFX_DIR / "metal_click.wav", sig)

    # 4. deadbolt_lock.wav (clique pesado duplo de tranca)
    n = int(SR * 0.48)
    t = np.arange(n) / SR
    sig = np.zeros(n)
    for off, f0, amp in [(0.02, 220, 0.7), (0.14, 170, 0.95)]:
        i0 = int(off * SR)
        m = n - i0
        lt = np.arange(m) / SR
        hit = (
            np.sin(2 * np.pi * f0 * lt) * np.exp(-lt * 32)
            + 0.5 * np.sin(2 * np.pi * (f0 * 5.3) * lt) * np.exp(-lt * 46)
            + highpass(RNG.normal(0, 0.35, m), 900) * np.exp(-lt * 55)
        ) * amp
        sig[i0:] += hit
    save_wav(SFX_DIR / "deadbolt_lock.wav", sig)

    # 5. keys_drop.wav (molho de chaves caindo na mesa)
    n = int(SR * 0.65)
    sig = np.zeros(n)
    for off, amp in [(0.0, 0.75), (0.055, 0.55), (0.12, 0.38), (0.19, 0.22), (0.27, 0.12)]:
        i0 = int(off * SR)
        m = n - i0
        lt = np.arange(m) / SR
        jingle = (
            np.sin(2 * np.pi * 3180 * lt) * np.exp(-lt * 22)
            + 0.8 * np.sin(2 * np.pi * 4620 * lt) * np.exp(-lt * 26)
            + 0.5 * np.sin(2 * np.pi * 6140 * lt) * np.exp(-lt * 32)
            + 0.35 * np.sin(2 * np.pi * 190 * lt) * np.exp(-lt * 38)
        ) * amp
        sig[i0:] += jingle
    save_wav(SFX_DIR / "keys_drop.wav", sig)

    # 6. phone_send_soft.wav (toque discreto de envio de mensagem)
    n = int(SR * 0.28)
    t = np.arange(n) / SR
    sig = (
        np.sin(2 * np.pi * 1046.5 * t) * np.exp(-t * 28) * 0.45
        + np.where(t > 0.06, np.sin(2 * np.pi * 1568.0 * np.maximum(0, t - 0.06)) * np.exp(-np.maximum(0, t - 0.06) * 24) * 0.5, 0.0)
    )
    save_wav(SFX_DIR / "phone_send_soft.wav", sig)

    # 7. reveal_sting.wav (impacto frio de revelação)
    n = int(SR * 1.45)
    t = np.arange(n) / SR
    sub = np.sin(2 * np.pi * (82 * np.exp(-t * 1.8) + 38) * t) * np.exp(-t * 2.1) * 0.85
    glass = (np.sin(2 * np.pi * 880 * t) + 0.5 * np.sin(2 * np.pi * 932 * t)) * np.exp(-t * 3.2) * 0.18
    save_wav(SFX_DIR / "reveal_sting.wav", sub + glass)

    # 8. flash_cut.wav (corte relâmpago P&B estilo ex 5)
    n = int(SR * 0.24)
    t = np.arange(n) / SR
    nz = highpass(RNG.normal(0, 0.5, n), 800) * np.exp(-t * 26)
    punch = np.sin(2 * np.pi * (140 * np.exp(-t * 12) + 45) * t) * np.exp(-t * 18) * 0.7
    save_wav(SFX_DIR / "flash_cut.wav", nz * 0.45 + punch)

    # 9. clock_tick_loud.wav
    n = int(SR * 0.6)
    sig = np.zeros(n)
    for off, freq in [(0.0, 1750), (0.32, 1420)]:
        i0 = int(off * SR)
        m = n - i0
        lt = np.arange(m) / SR
        sig[i0:] += (np.sin(2 * np.pi * freq * lt) + 0.4 * RNG.normal(0, 0.4, m)) * np.exp(-lt * 65) * 0.75
    save_wav(SFX_DIR / "clock_tick_loud.wav", sig)

    # 10. gate_creak.wav (rangido metálico de portão)
    n = int(SR * 1.25)
    t = np.arange(n) / SR
    f_sweep = 260 + 170 * np.sin(2 * np.pi * 1.9 * t) + 90 * t
    phase = 2 * np.pi * np.cumsum(f_sweep) / SR
    creak = (np.sin(phase) + 0.55 * np.sin(2.03 * phase) + 0.28 * np.sin(3.11 * phase)) * (0.55 + 0.45 * np.sin(2 * np.pi * 19 * t))
    env = np.minimum(1.0, t / 0.15) * np.minimum(1.0, np.maximum(0.0, (1.25 - t) / 0.22))
    save_wav(SFX_DIR / "gate_creak.wav", lowpass(creak, 1800) * env * 0.5)

    # 11. key_jingle_subtle.wav
    n = int(SR * 0.36)
    t = np.arange(n) / SR
    sig = (
        np.sin(2 * np.pi * 3800 * t) * np.exp(-t * 16)
        + 0.7 * np.sin(2 * np.pi * 5120 * t) * np.exp(-t * 20)
        + 0.4 * np.sin(2 * np.pi * 6700 * t) * np.exp(-t * 25)
    ) * 0.55
    save_wav(SFX_DIR / "key_jingle_subtle.wav", sig)

    # 12. handle_rattle.wav (maçaneta trancada chacoalhando)
    n = int(SR * 0.65)
    sig = np.zeros(n)
    for off, amp in [(0.0, 0.7), (0.14, 0.85), (0.29, 0.75), (0.44, 0.55)]:
        i0 = int(off * SR)
        m = n - i0
        lt = np.arange(m) / SR
        hit = (
            np.sin(2 * np.pi * 280 * lt) * np.exp(-lt * 34)
            + 0.45 * np.sin(2 * np.pi * 1480 * lt) * np.exp(-lt * 48)
            + highpass(RNG.normal(0, 0.25, m), 600) * np.exp(-lt * 52)
        ) * amp
        sig[i0:] += hit
    save_wav(SFX_DIR / "handle_rattle.wav", sig)

    # 13. keys_slide_cloth.wav (chave arrastando na toalha)
    n = int(SR * 0.62)
    t = np.arange(n) / SR
    cloth = lowpass(highpass(RNG.normal(0, 0.28, n), 700), 3400) * np.sin(np.pi * t / 0.62)
    metal = np.sin(2 * np.pi * 4300 * t) * np.exp(-np.abs(t - 0.35) * 14) * 0.18
    save_wav(SFX_DIR / "keys_slide_cloth.wav", cloth + metal)

    # 14. curtain_draw.wav (cortina correndo no varão)
    n = int(SR * 0.72)
    t = np.arange(n) / SR
    cloth = lowpass(highpass(RNG.normal(0, 0.35, n), 500), 2600) * np.sin(np.pi * t / 0.72)
    rings = np.sin(2 * np.pi * 2100 * t) * (0.5 + 0.5 * np.sin(2 * np.pi * 24 * t)) * np.sin(np.pi * t / 0.72) * 0.12
    save_wav(SFX_DIR / "curtain_draw.wav", cloth + rings)

    # 15. light_switch_off.wav (clique seco de interruptor)
    n = int(SR * 0.14)
    t = np.arange(n) / SR
    click = (np.sin(2 * np.pi * 1850 * t) + 0.7 * np.sin(2 * np.pi * 3400 * t) + RNG.normal(0, 0.45, n)) * np.exp(-t * 95)
    save_wav(SFX_DIR / "light_switch_off.wav", click * 0.9)

    # 16. final_boom_cold.wav (impacto sub-grave gelado no zero)
    n = int(SR * 1.9)
    t = np.arange(n) / SR
    sub = np.sin(2 * np.pi * (68 * np.exp(-t * 1.5) + 34) * t) * np.exp(-t * 1.5) * 0.9
    shimmer = np.sin(2 * np.pi * 523.25 * t) * np.exp(-t * 2.2) * 0.12
    save_wav(SFX_DIR / "final_boom_cold.wav", sub + shimmer)


if __name__ == "__main__":
    synth_bgm_horror_piano()
    synth_drone_horror()
    synth_sfx_pack()
    print("[OK] horror_piano_pulse.wav, horror_drone_low.wav e 16 SFX de terror sintetizados em library/audio/.")
