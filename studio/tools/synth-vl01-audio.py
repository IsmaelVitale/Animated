#!/usr/bin/env python3
"""
tools/synth-vl01-audio.py
Sintetiza 100% a custo zero (NumPy + WAV 44.1 kHz estéreo) os assets sonoros
do VL-01 (Experimento do Botão de Choque e o Silêncio):
- BGM: library/audio/bgm/vl01_silence_tension_bgm.wav (pulso minimalista tenso, piano seco + pad grave)
- SFX: library/audio/sfx/vl01_*.wav (tranca de porta, clique mecânico, estalo elétrico, rajada 190x, tique seco, room hum)
"""

import wave
from pathlib import Path
import numpy as np

SR = 44100
ROOT = Path(r"C:\Animated\studio\library\audio")
BGM_DIR = ROOT / "bgm"
SFX_DIR = ROOT / "sfx"
BGM_DIR.mkdir(parents=True, exist_ok=True)
SFX_DIR.mkdir(parents=True, exist_ok=True)


def save_wav_stereo(path: Path, left: np.ndarray, right: np.ndarray | None = None, peak: float = 0.88) -> None:
    if right is None:
        right = left
    l = np.asarray(left, dtype=np.float64)
    r = np.asarray(right, dtype=np.float64)
    m = max(float(np.max(np.abs(l))), float(np.max(np.abs(r))), 1e-9)
    if m > peak:
        l = l * (peak / m)
        r = r * (peak / m)
    interleaved = np.empty(l.size * 2, dtype=np.int16)
    interleaved[0::2] = np.clip(l * 32767.0, -32768, 32767).astype(np.int16)
    interleaved[1::2] = np.clip(r * 32767.0, -32768, 32767).astype(np.int16)
    with wave.open(str(path), "wb") as wf:
        wf.setnchannels(2)
        wf.setsampwidth(2)
        wf.setframerate(SR)
        wf.writeframes(interleaved.tobytes())
    print(f"[synth] OK -> {path.name} ({l.size / SR:.2f}s)")


def lowpass_1pole(x: np.ndarray, cutoff_hz: float) -> np.ndarray:
    rc = 1.0 / (2.0 * np.pi * max(20.0, cutoff_hz))
    dt = 1.0 / SR
    alpha = dt / (rc + dt)
    out = np.empty_like(x)
    y = 0.0
    for i in range(x.size):
        y += alpha * (x[i] - y)
        out[i] = y
    return out


def felt_piano_note(freq: float, dur: float, vel: float = 0.7) -> np.ndarray:
    n = int(SR * dur)
    t = np.arange(n) / SR
    env = (1.0 - np.exp(-t / 0.009)) * np.exp(-t / (0.85 + 140.0 / freq))
    # Harmônicos suaves típicos de piano feltro (ataque macio, poucos agudos)
    sig = (
        1.00 * np.sin(2 * np.pi * freq * t)
        + 0.34 * np.sin(2 * np.pi * freq * 2.001 * t) * np.exp(-t * 2.4)
        + 0.14 * np.sin(2 * np.pi * freq * 3.003 * t) * np.exp(-t * 4.5)
        + 0.05 * np.sin(2 * np.pi * freq * 4.006 * t) * np.exp(-t * 7.0)
    )
    # Leve thump do martelo de feltro no ataque
    rng = np.random.default_rng(int(freq * 100))
    hammer = lowpass_1pole(rng.normal(0, 1, n), 420.0) * np.exp(-t / 0.014) * 0.25
    return (sig * env + hammer) * vel * 0.42


def synth_bgm_silence_tension() -> None:
    """BGM minimalista tensa de 48 s em loop limpo: piano seco + pad grave + pulso discreto (75 BPM)."""
    bpm = 75.0
    beat = 60.0 / bpm  # 0.80 s
    bars = 15  # 60 beats = 48.0 s exatos
    dur = bars * 4 * beat
    n = int(SR * dur)
    t = np.arange(n) / SR

    # 1. Pad grave editorial em Dó menor (C2=65.41, G2=98.00, Eb3=155.56, D3=146.83 respirando)
    lfo1 = 0.5 + 0.5 * np.sin(2 * np.pi * t / 12.0)
    lfo2 = 0.5 + 0.5 * np.sin(2 * np.pi * t / 16.0 + 1.3)
    pad_l = (
        0.22 * np.sin(2 * np.pi * 65.41 * t)
        + 0.12 * np.sin(2 * np.pi * 98.00 * t + 0.2 * np.sin(2 * np.pi * 0.18 * t))
        + 0.08 * np.sin(2 * np.pi * 130.81 * t) * (0.65 + 0.35 * lfo1)
        + 0.055 * np.sin(2 * np.pi * 155.56 * t) * (0.45 + 0.55 * lfo2)
    )
    pad_r = (
        0.22 * np.sin(2 * np.pi * 65.41 * t + 0.18)
        + 0.12 * np.sin(2 * np.pi * 98.00 * t - 0.15)
        + 0.08 * np.sin(2 * np.pi * 130.81 * t + 0.3) * (0.65 + 0.35 * lfo2)
        + 0.055 * np.sin(2 * np.pi * 146.83 * t) * (0.40 + 0.60 * lfo1)
    )

    # 2. Pulso minimalista abafado (sub-pulse no tempo 1 e 3 de cada compasso)
    pulse = np.zeros(n)
    for b in range(0, bars * 4, 2):
        idx = int(b * beat * SR)
        plen = int(0.24 * SR)
        if idx + plen < n:
            tp = np.arange(plen) / SR
            f0 = 72.0 if (b % 4 == 0) else 62.0
            amp = 0.18 if (b % 4 == 0) else 0.11
            p_wave = np.sin(2 * np.pi * (f0 * np.exp(-tp * 5.0) + 38.0) * tp) * np.exp(-tp / 0.085)
            pulse[idx:idx + plen] += p_wave * amp

    # 3. Piano feltro minimalista (ostinato tenso e espaçado em Cm / Ab / Fm / Gsus)
    # Notas: C4=261.63, D4=293.66, Eb4=311.13, F4=349.23, G4=392.00, Ab4=415.30, Bb3=233.08, G3=196.00
    pattern = [
        (0.0, 261.63, 0.72, -0.18),
        (1.5, 311.13, 0.58, 0.15),
        (3.0, 392.00, 0.64, -0.10),
        (4.0, 293.66, 0.68, 0.20),
        (6.0, 311.13, 0.55, -0.15),
        (8.0, 207.65, 0.70, 0.12),  # Ab3
        (9.5, 311.13, 0.56, -0.22),
        (11.0, 349.23, 0.60, 0.18),
        (12.0, 196.00, 0.74, -0.12),  # G3
        (14.5, 293.66, 0.58, 0.14),
    ]
    piano_l = np.zeros(n)
    piano_r = np.zeros(n)
    cycle_beats = 16.0
    for cycle in range(4):
        for b_off, freq, vel, pan in pattern:
            pos_beat = cycle * cycle_beats + b_off
            if pos_beat >= bars * 4 - 1.5:
                continue
            note = felt_piano_note(freq, 2.8, vel=vel)
            idx = int(pos_beat * beat * SR)
            end = min(n, idx + note.size)
            lg = np.sqrt(0.5 * (1.0 - pan))
            rg = np.sqrt(0.5 * (1.0 + pan))
            piano_l[idx:end] += note[:end - idx] * lg
            piano_r[idx:end] += note[:end - idx] * rg

    # Micro-reverb de sala editorial (eco curto discreto)
    delay_l = int(0.19 * SR)
    delay_r = int(0.26 * SR)
    wet_l = np.zeros(n)
    wet_r = np.zeros(n)
    wet_l[delay_l:] = piano_r[:-delay_l] * 0.22
    wet_r[delay_r:] = piano_l[:-delay_r] * 0.22

    left = pad_l + pulse + piano_l + wet_l
    right = pad_r + pulse + piano_r + wet_r

    # Crossfade suave nas pontas (0.15 s) para loop sem clique
    fade = int(0.15 * SR)
    ramp = np.linspace(0.0, 1.0, fade)
    left[:fade] *= ramp
    right[:fade] *= ramp
    left[-fade:] *= ramp[::-1]
    right[-fade:] *= ramp[::-1]

    save_wav_stereo(BGM_DIR / "vl01_silence_tension_bgm.wav", left, right, peak=0.82)


def synth_button_click() -> None:
    """Clique mecânico seco e firme de botão industrial/laboratório."""
    dur = 0.18
    n = int(SR * dur)
    t = np.arange(n) / SR
    rng = np.random.default_rng(101)
    # Transiente metálico agudo + corpo plástico seco
    snap = rng.normal(0, 1, n) * np.exp(-t / 0.0045)
    body = np.sin(2 * np.pi * (480 * np.exp(-t * 28) + 145) * t) * np.exp(-t / 0.022)
    # Micro-clique de retorno 48 ms depois
    t2 = np.maximum(0.0, t - 0.048)
    mask2 = (t >= 0.048).astype(np.float64)
    ret = (rng.normal(0, 0.45, n) * np.exp(-t2 / 0.003) + 0.45 * np.sin(2 * np.pi * 620 * t2) * np.exp(-t2 / 0.012)) * mask2
    sig = 0.65 * snap + 0.80 * body + 0.35 * ret
    save_wav_stereo(SFX_DIR / "vl01_button_click_sharp.wav", sig, sig * 0.96, peak=0.90)


def synth_electric_zap() -> None:
    """Estalo elétrico curto e realista (spark seco de eletrodo, sem soar cartoon)."""
    dur = 0.32
    n = int(SR * dur)
    t = np.arange(n) / SR
    rng = np.random.default_rng(202)
    # Rajada de micro-arcos elétricos + zumbido 120/240 Hz modulando ruído filtrado
    noise = rng.normal(0, 1, n)
    buzz = (
        0.55 * np.sign(np.sin(2 * np.pi * 120 * t))
        + 0.35 * np.sin(2 * np.pi * 360 * t)
        + 0.25 * np.sin(2 * np.pi * 1840 * t)
    )
    crackle = (rng.random(n) > 0.985).astype(np.float64) * rng.normal(0, 1.8, n)
    env = (1.0 - np.exp(-t / 0.002)) * np.exp(-t / 0.075)
    env2 = np.exp(-np.maximum(0, t - 0.06) / 0.045) * (t >= 0.06) * 0.55
    total_env = np.minimum(1.0, env + env2)
    left = (noise * 0.52 + buzz * 0.38 + crackle) * total_env
    right = (rng.normal(0, 1, n) * 0.52 + buzz * 0.38 + crackle * 0.8) * total_env
    # Sub-impacto curto no instante zero
    thump = np.sin(2 * np.pi * (110 * np.exp(-t * 22) + 45) * t) * np.exp(-t / 0.04) * 0.55
    save_wav_stereo(SFX_DIR / "vl01_electric_zap.wav", left + thump, right + thump, peak=0.90)


def synth_door_lock() -> None:
    """Porta pesada fechando + trinco metálico travando em sala vazia."""
    dur = 0.85
    n = int(SR * dur)
    t = np.arange(n) / SR
    rng = np.random.default_rng(303)
    # 1. Batida grave abafada da porta em t=0.0
    thud = np.sin(2 * np.pi * (95 * np.exp(-t * 16) + 36) * t) * np.exp(-t / 0.09) * 0.95
    wood = lowpass_1pole(rng.normal(0, 1, n), 650.0) * np.exp(-t / 0.045) * 0.55
    # 2. Trinco metálico seco em t=0.22s
    t_lat = np.maximum(0.0, t - 0.22)
    m_lat = (t >= 0.22).astype(np.float64)
    latch = (
        np.sin(2 * np.pi * 1420 * t_lat) * np.exp(-t_lat / 0.018) * 0.45
        + np.sin(2 * np.pi * 2380 * t_lat) * np.exp(-t_lat / 0.011) * 0.30
        + rng.normal(0, 0.5, n) * np.exp(-t_lat / 0.009)
    ) * m_lat
    # 3. Trava final pesada em t=0.36s
    t_bolt = np.maximum(0.0, t - 0.36)
    m_bolt = (t >= 0.36).astype(np.float64)
    bolt = (
        np.sin(2 * np.pi * 880 * t_bolt) * np.exp(-t_bolt / 0.025) * 0.55
        + np.sin(2 * np.pi * 170 * t_bolt) * np.exp(-t_bolt / 0.05) * 0.45
        + rng.normal(0, 0.35, n) * np.exp(-t_bolt / 0.012)
    ) * m_bolt
    sig = thud + wood + latch + bolt
    # Leve reverberação seca da sala vazia
    d1 = int(0.042 * SR)
    d2 = int(0.089 * SR)
    left = sig.copy()
    right = sig.copy()
    left[d1:] += sig[:-d1] * 0.18
    right[d2:] += sig[:-d2] * 0.16
    save_wav_stereo(SFX_DIR / "vl01_door_lock_heavy.wav", left, right, peak=0.90)


def synth_clicks_190_burst() -> None:
    """Sequência seca e nervosa de cliques + micro-faíscas (para 'apertou 190 vezes')."""
    dur = 1.65
    n = int(SR * dur)
    left = np.zeros(n)
    right = np.zeros(n)
    rng = np.random.default_rng(404)
    # 13 cliques acelerando em 1.45 s
    times = [0.00, 0.16, 0.30, 0.43, 0.55, 0.66, 0.76, 0.85, 0.94, 1.03, 1.13, 1.24, 1.38]
    for i, ct in enumerate(times):
        idx = int(ct * SR)
        clen = int(0.08 * SR)
        if idx + clen >= n:
            continue
        tc = np.arange(clen) / SR
        pitch = 460 + i * 24 + rng.uniform(-15, 15)
        click = (
            rng.normal(0, 0.75, clen) * np.exp(-tc / 0.0038)
            + np.sin(2 * np.pi * pitch * tc) * np.exp(-tc / 0.014) * 0.7
        )
        # Micro-estalo elétrico a cada 3 cliques e no final
        if i % 3 == 2 or i == len(times) - 1:
            click += rng.normal(0, 0.55, clen) * np.sign(np.sin(2 * np.pi * 160 * tc)) * np.exp(-tc / 0.025)
        gain = 0.55 + 0.45 * (i / (len(times) - 1))
        pan = rng.uniform(-0.22, 0.22)
        left[idx:idx + clen] += click * gain * np.sqrt(0.5 * (1 - pan))
        right[idx:idx + clen] += click * gain * np.sqrt(0.5 * (1 + pan))
    save_wav_stereo(SFX_DIR / "vl01_clicks_190_burst.wav", left, right, peak=0.88)


def synth_tick_quiet() -> None:
    """Tique-taque clínico de cronômetro/relógio de sala de experimento (4 batidas em 2s)."""
    dur = 2.0
    n = int(SR * dur)
    sig = np.zeros(n)
    rng = np.random.default_rng(505)
    for k, ct in enumerate([0.0, 0.5, 1.0, 1.5]):
        idx = int(ct * SR)
        clen = int(0.06 * SR)
        tc = np.arange(clen) / SR
        f = 1950.0 if k % 2 == 0 else 1560.0
        tick = (
            np.sin(2 * np.pi * f * tc) * np.exp(-tc / 0.0055) * 0.75
            + rng.normal(0, 0.35, clen) * np.exp(-tc / 0.0025)
        )
        sig[idx:idx + clen] += tick * (0.95 - k * 0.14)
    save_wav_stereo(SFX_DIR / "vl01_tick_quiet.wav", sig, sig * 0.95, peak=0.80)


def synth_room_hum() -> None:
    """Room tone frio e sutil de lâmpada fluorescente em sala fechada (6 s)."""
    dur = 6.0
    n = int(SR * dur)
    t = np.arange(n) / SR
    rng = np.random.default_rng(606)
    hum = (
        0.24 * np.sin(2 * np.pi * 60.0 * t)
        + 0.14 * np.sin(2 * np.pi * 120.0 * t)
        + 0.05 * np.sin(2 * np.pi * 180.0 * t)
    )
    air = lowpass_1pole(rng.normal(0, 0.18, n), 380.0)
    sig = (hum + air) * (0.85 + 0.15 * np.sin(2 * np.pi * 0.4 * t))
    fade = int(0.35 * SR)
    ramp = np.linspace(0, 1, fade)
    sig[:fade] *= ramp
    sig[-fade:] *= ramp[::-1]
    save_wav_stereo(SFX_DIR / "vl01_room_hum.wav", sig, sig, peak=0.55)


def synth_pizzicato_note(freq: float, dur: float = 0.42, vel: float = 0.5) -> np.ndarray:
    """Nota curta estilo pizzicato abafado de documentário investigativo."""
    n = int(SR * dur)
    t = np.arange(n) / SR
    env = (1.0 - np.exp(-t / 0.004)) * np.exp(-t / 0.11)
    sig = (
        1.00 * np.sin(2 * np.pi * freq * t)
        + 0.42 * np.sin(2 * np.pi * freq * 2.0 * t) * np.exp(-t * 10.0)
        + 0.15 * np.sin(2 * np.pi * freq * 3.0 * t) * np.exp(-t * 18.0)
    )
    return sig * env * vel * 0.28


def synth_bgm_g_a1() -> None:
    """BGM contínua de 112.5 s (Gancho 0-44.5s + Ato 1 44.5-112.5s com pizzicato/clocking discreto)."""
    bpm = 75.0
    beat = 60.0 / bpm  # 0.80 s
    dur = 112.5
    n = int(SR * dur)
    t = np.arange(n) / SR

    # 1. Pad grave editorial em Cm contínuo
    lfo1 = 0.5 + 0.5 * np.sin(2 * np.pi * t / 12.0)
    lfo2 = 0.5 + 0.5 * np.sin(2 * np.pi * t / 16.0 + 1.3)
    pad_l = (
        0.22 * np.sin(2 * np.pi * 65.41 * t)
        + 0.12 * np.sin(2 * np.pi * 98.00 * t + 0.2 * np.sin(2 * np.pi * 0.18 * t))
        + 0.08 * np.sin(2 * np.pi * 130.81 * t) * (0.65 + 0.35 * lfo1)
        + 0.055 * np.sin(2 * np.pi * 155.56 * t) * (0.45 + 0.55 * lfo2)
    )
    pad_r = (
        0.22 * np.sin(2 * np.pi * 65.41 * t + 0.18)
        + 0.12 * np.sin(2 * np.pi * 98.00 * t - 0.15)
        + 0.08 * np.sin(2 * np.pi * 130.81 * t + 0.3) * (0.65 + 0.35 * lfo2)
        + 0.055 * np.sin(2 * np.pi * 146.83 * t) * (0.40 + 0.60 * lfo1)
    )

    # 2. Sub-pulso minimalista no tempo 1 e 3
    pulse = np.zeros(n)
    total_beats = int(dur / beat)
    for b in range(0, total_beats, 2):
        idx = int(b * beat * SR)
        plen = int(0.24 * SR)
        if idx + plen < n:
            tp = np.arange(plen) / SR
            f0 = 72.0 if (b % 4 == 0) else 62.0
            amp = 0.18 if (b % 4 == 0) else 0.11
            p_wave = np.sin(2 * np.pi * (f0 * np.exp(-tp * 5.0) + 38.0) * tp) * np.exp(-tp / 0.085)
            pulse[idx:idx + plen] += p_wave * amp

    # 3. Piano feltro minimalista (ostinato contínuo)
    pattern = [
        (0.0, 261.63, 0.72, -0.18),
        (1.5, 311.13, 0.58, 0.15),
        (3.0, 392.00, 0.64, -0.10),
        (4.0, 293.66, 0.68, 0.20),
        (6.0, 311.13, 0.55, -0.15),
        (8.0, 207.65, 0.70, 0.12),
        (9.5, 311.13, 0.56, -0.22),
        (11.0, 349.23, 0.60, 0.18),
        (12.0, 196.00, 0.74, -0.12),
        (14.5, 293.66, 0.58, 0.14),
    ]
    piano_l = np.zeros(n)
    piano_r = np.zeros(n)
    cycle_beats = 16.0
    for cycle in range(int(total_beats / cycle_beats) + 1):
        for b_off, freq, vel, pan in pattern:
            pos_beat = cycle * cycle_beats + b_off
            if pos_beat * beat >= dur - 1.5:
                continue
            note = felt_piano_note(freq, 2.8, vel=vel)
            idx = int(pos_beat * beat * SR)
            end = min(n, idx + note.size)
            lg = np.sqrt(0.5 * (1.0 - pan))
            rg = np.sqrt(0.5 * (1.0 + pan))
            piano_l[idx:end] += note[:end - idx] * lg
            piano_r[idx:end] += note[:end - idx] * rg

    # 4. Camada investigativa do Ato 1 (entra suavemente em t=44.8s): pizzicato discreto + clocking leve
    pizz_l = np.zeros(n)
    pizz_r = np.zeros(n)
    rng = np.random.default_rng(777)
    pizz_seq = [130.81, 155.56, 196.00, 155.56, 146.83, 196.00, 174.61, 155.56]  # C3 Eb3 G3 Eb3 D3 G3 F3 Eb3
    start_b = int(44.8 / beat)
    for step_idx, b in enumerate(range(start_b, total_beats)):
        t_pos = b * beat
        if t_pos >= dur - 1.2:
            break
        fade_in_a1 = min(1.0, max(0.0, (t_pos - 44.8) / 3.0))
        # Pizzicato em cada tempo (leve e abafado)
        freq = pizz_seq[step_idx % len(pizz_seq)]
        p_note = synth_pizzicato_note(freq, 0.36, vel=0.52 * fade_in_a1)
        idx = int(t_pos * SR)
        end = min(n, idx + p_note.size)
        pan = -0.22 if (step_idx % 2 == 0) else 0.22
        pizz_l[idx:end] += p_note[:end - idx] * np.sqrt(0.5 * (1 - pan))
        pizz_r[idx:end] += p_note[:end - idx] * np.sqrt(0.5 * (1 + pan))

        # Micro-clocking na contratempo (+0.5 beat) para sensação de cronômetro científico
        c_idx = int((t_pos + beat * 0.5) * SR)
        clen = int(0.032 * SR)
        if c_idx + clen < n:
            tc = np.arange(clen) / SR
            ck = (np.sin(2 * np.pi * 1680 * tc) * 0.45 + rng.normal(0, 0.25, clen)) * np.exp(-tc / 0.0045) * 0.065 * fade_in_a1
            pizz_l[c_idx:c_idx + clen] += ck * 0.85
            pizz_r[c_idx:c_idx + clen] += ck * 1.0

    # Micro-reverb editorial
    delay_l = int(0.19 * SR)
    delay_r = int(0.26 * SR)
    wet_l = np.zeros(n)
    wet_r = np.zeros(n)
    wet_l[delay_l:] = (piano_r[:-delay_l] + pizz_r[:-delay_l] * 0.5) * 0.20
    wet_r[delay_r:] = (piano_l[:-delay_r] + pizz_l[:-delay_r] * 0.5) * 0.20

    left = pad_l + pulse + piano_l + pizz_l + wet_l
    right = pad_r + pulse + piano_r + pizz_r + wet_r

    fade = int(0.15 * SR)
    ramp = np.linspace(0.0, 1.0, fade)
    left[:fade] *= ramp
    right[:fade] *= ramp
    left[-fade:] *= ramp[::-1]
    right[-fade:] *= ramp[::-1]

    save_wav_stereo(BGM_DIR / "vl01_bgm_g_a1.wav", left, right, peak=0.82)


def synth_paper_dossier() -> None:
    """Virada/deslize limpo de pasta e papel de dossiê científico."""
    dur = 0.46
    n = int(SR * dur)
    t = np.arange(n) / SR
    rng = np.random.default_rng(701)
    raw = rng.normal(0, 1, n)
    # Passa-banda simples (diferença de dois passa-baixas) para textura real de papel
    bp = lowpass_1pole(raw, 3400.0) - lowpass_1pole(raw, 520.0)
    env = np.sin(np.pi * np.clip(t / 0.34, 0, 1)) ** 1.6 * np.exp(-t / 0.22)
    # Leve batida da pasta apoiando na mesa em t=0.22s
    t2 = np.maximum(0.0, t - 0.22)
    thud = np.sin(2 * np.pi * 135 * t2) * np.exp(-t2 / 0.025) * (t >= 0.22) * 0.28
    sig_l = bp * env * 0.95 + thud
    sig_r = lowpass_1pole(rng.normal(0, 1, n), 3000.0) * env * 0.55 + thud
    save_wav_stereo(SFX_DIR / "vl01_paper_dossier_open.wav", sig_l, sig_r, peak=0.82)


def synth_data_blip_soft() -> None:
    """Clique editorial suave e orgânico para entrada de dados (42, 67%, 25%)."""
    dur = 0.22
    n = int(SR * dur)
    t = np.arange(n) / SR
    rng = np.random.default_rng(702)
    # Ataque de madeira/vidro suave + corpo limpo em 587 Hz (D5) e oitava
    tone = (
        0.75 * np.sin(2 * np.pi * 587.33 * t) * np.exp(-t / 0.048)
        + 0.32 * np.sin(2 * np.pi * 1174.66 * t) * np.exp(-t / 0.022)
    )
    click = lowpass_1pole(rng.normal(0, 0.5, n), 2200.0) * np.exp(-t / 0.005)
    sig = tone + click * 0.45
    save_wav_stereo(SFX_DIR / "vl01_data_blip_soft.wav", sig, sig * 0.95, peak=0.82)


def synth_outlier_ping() -> None:
    """Pulso ressonante isolado e tenso para o outlier 190x fora da escala."""
    dur = 0.72
    n = int(SR * dur)
    t = np.arange(n) / SR
    ping = (
        0.68 * np.sin(2 * np.pi * 880.0 * t) * np.exp(-t / 0.24)
        + 0.34 * np.sin(2 * np.pi * 1318.5 * t) * np.exp(-t / 0.14)
        + 0.42 * np.sin(2 * np.pi * 110.0 * t) * np.exp(-t / 0.16)
    ) * (1.0 - np.exp(-t / 0.004))
    save_wav_stereo(SFX_DIR / "vl01_outlier_ping.wav", ping, ping * 0.92, peak=0.85)


def synth_rehook_break() -> None:
    """Sub-hit editorial + ruptura limpa para 'destruiu essa desculpa' no Re-hook 1."""
    dur = 0.78
    n = int(SR * dur)
    t = np.arange(n) / SR
    rng = np.random.default_rng(704)
    sub = np.sin(2 * np.pi * (88.0 * np.exp(-t * 6.5) + 34.0) * t) * np.exp(-t / 0.22) * 0.95
    air = (lowpass_1pole(rng.normal(0, 1, n), 2400.0) - lowpass_1pole(rng.normal(0, 1, n), 260.0)) * np.exp(-t / 0.095) * 0.48
    sig = sub + air
    save_wav_stereo(SFX_DIR / "vl01_rehook_break.wav", sig, sig * 0.96, peak=0.90)


def synth_chamber_string_note(freq: float, dur: float = 2.4, vel: float = 0.4) -> np.ndarray:
    """Nota de cordas de câmara suaves (ataque lento, timbre orgânico clássico para Pascal)."""
    n = int(SR * dur)
    t = np.arange(n) / SR
    vib = 1.0 + 0.003 * np.sin(2 * np.pi * 4.8 * t)
    phase = 2 * np.pi * np.cumsum(freq * vib) / SR
    env = (1.0 - np.exp(-t / 0.35)) * np.exp(-np.maximum(0.0, t - dur * 0.55) / 0.55)
    sig = (
        0.70 * np.sin(phase)
        + 0.28 * np.sin(2 * phase)
        + 0.14 * np.sin(3 * phase)
        + 0.06 * np.sin(4 * phase)
    )
    return sig * env * vel * 0.24


def synth_bgm_g_a1_a2a() -> None:
    """BGM contínua de 180.5 s: Gancho (0-44.8) + Ato 1 (44.8-111.6) + Ato 2A (111.6-180.5 c/ camada clássica em Pascal)."""
    bpm = 75.0
    beat = 60.0 / bpm  # 0.80 s
    dur = 180.5
    n = int(SR * dur)
    t = np.arange(n) / SR

    # 1. Pad grave editorial em Cm contínuo
    lfo1 = 0.5 + 0.5 * np.sin(2 * np.pi * t / 12.0)
    lfo2 = 0.5 + 0.5 * np.sin(2 * np.pi * t / 16.0 + 1.3)
    pad_l = (
        0.22 * np.sin(2 * np.pi * 65.41 * t)
        + 0.12 * np.sin(2 * np.pi * 98.00 * t + 0.2 * np.sin(2 * np.pi * 0.18 * t))
        + 0.08 * np.sin(2 * np.pi * 130.81 * t) * (0.65 + 0.35 * lfo1)
        + 0.055 * np.sin(2 * np.pi * 155.56 * t) * (0.45 + 0.55 * lfo2)
    )
    pad_r = (
        0.22 * np.sin(2 * np.pi * 65.41 * t + 0.18)
        + 0.12 * np.sin(2 * np.pi * 98.00 * t - 0.15)
        + 0.08 * np.sin(2 * np.pi * 130.81 * t + 0.3) * (0.65 + 0.35 * lfo2)
        + 0.055 * np.sin(2 * np.pi * 146.83 * t) * (0.40 + 0.60 * lfo1)
    )

    # 2. Sub-pulso minimalista (suaviza durante a passagem clássica de Pascal 152-173s)
    pulse = np.zeros(n)
    total_beats = int(dur / beat)
    for b in range(0, total_beats, 2):
        t_pos = b * beat
        idx = int(t_pos * SR)
        plen = int(0.24 * SR)
        if idx + plen < n:
            tp = np.arange(plen) / SR
            f0 = 72.0 if (b % 4 == 0) else 62.0
            pascal_dip = 0.38 if (152.0 <= t_pos <= 173.0) else 1.0
            amp = (0.18 if (b % 4 == 0) else 0.11) * pascal_dip
            p_wave = np.sin(2 * np.pi * (f0 * np.exp(-tp * 5.0) + 38.0) * tp) * np.exp(-tp / 0.085)
            pulse[idx:idx + plen] += p_wave * amp

    # 3. Piano feltro minimalista (ostinato contínuo)
    pattern = [
        (0.0, 261.63, 0.72, -0.18),
        (1.5, 311.13, 0.58, 0.15),
        (3.0, 392.00, 0.64, -0.10),
        (4.0, 293.66, 0.68, 0.20),
        (6.0, 311.13, 0.55, -0.15),
        (8.0, 207.65, 0.70, 0.12),
        (9.5, 311.13, 0.56, -0.22),
        (11.0, 349.23, 0.60, 0.18),
        (12.0, 196.00, 0.74, -0.12),
        (14.5, 293.66, 0.58, 0.14),
    ]
    piano_l = np.zeros(n)
    piano_r = np.zeros(n)
    cycle_beats = 16.0
    for cycle in range(int(total_beats / cycle_beats) + 1):
        for b_off, freq, vel, pan in pattern:
            pos_beat = cycle * cycle_beats + b_off
            if pos_beat * beat >= dur - 1.5:
                continue
            note = felt_piano_note(freq, 2.8, vel=vel)
            idx = int(pos_beat * beat * SR)
            end = min(n, idx + note.size)
            lg = np.sqrt(0.5 * (1.0 - pan))
            rg = np.sqrt(0.5 * (1.0 + pan))
            piano_l[idx:end] += note[:end - idx] * lg
            piano_r[idx:end] += note[:end - idx] * rg

    # 4. Camada investigativa do Ato 1 e primeira metade do Ato 2A (44.8s -> 152.0s)
    pizz_l = np.zeros(n)
    pizz_r = np.zeros(n)
    rng = np.random.default_rng(777)
    pizz_seq = [130.81, 155.56, 196.00, 155.56, 146.83, 196.00, 174.61, 155.56]
    start_b = int(44.8 / beat)
    for step_idx, b in enumerate(range(start_b, total_beats)):
        t_pos = b * beat
        if t_pos >= 153.5:
            break
        fade_in = min(1.0, max(0.0, (t_pos - 44.8) / 3.0))
        fade_out = min(1.0, max(0.0, (153.5 - t_pos) / 2.8))
        env_a = fade_in * fade_out
        freq = pizz_seq[step_idx % len(pizz_seq)]
        p_note = synth_pizzicato_note(freq, 0.36, vel=0.52 * env_a)
        idx = int(t_pos * SR)
        end = min(n, idx + p_note.size)
        pan = -0.22 if (step_idx % 2 == 0) else 0.22
        pizz_l[idx:end] += p_note[:end - idx] * np.sqrt(0.5 * (1 - pan))
        pizz_r[idx:end] += p_note[:end - idx] * np.sqrt(0.5 * (1 + pan))

        # Clocking discreto no Ato 1 (reduz suavemente no Ato 2A em casa)
        clock_gain = 1.0 if t_pos < 112.0 else 0.45
        c_idx = int((t_pos + beat * 0.5) * SR)
        clen = int(0.032 * SR)
        if c_idx + clen < n:
            tc = np.arange(clen) / SR
            ck = (np.sin(2 * np.pi * 1680 * tc) * 0.45 + rng.normal(0, 0.25, clen)) * np.exp(-tc / 0.0045) * 0.065 * env_a * clock_gain
            pizz_l[c_idx:c_idx + clen] += ck * 0.85
            pizz_r[c_idx:c_idx + clen] += ck * 1.0

    # 5. Camada melódica clássica/orgânica na passagem de Blaise Pascal (151.8s -> 175.0s)
    classic_l = np.zeros(n)
    classic_r = np.zeros(n)
    # Cordas de câmara sustentadas (Cm -> Ab -> Fm -> Gsus4 -> Cm)
    chord_events = [
        (152.0, [130.81, 196.00, 311.13], 4.6),
        (156.5, [103.83, 207.65, 311.13], 4.8),
        (161.2, [174.61, 261.63, 349.23], 4.8),
        (165.8, [196.00, 293.66, 392.00], 4.6),
        (170.2, [130.81, 196.00, 311.13], 4.5),
    ]
    for st_sec, freqs, cdur in chord_events:
        for fi, f in enumerate(freqs):
            s_note = synth_chamber_string_note(f, dur=cdur, vel=0.55 if fi < 2 else 0.42)
            idx = int(st_sec * SR)
            end = min(n, idx + s_note.size)
            pan = -0.25 if fi == 0 else (0.25 if fi == 2 else 0.0)
            classic_l[idx:end] += s_note[:end - idx] * np.sqrt(0.5 * (1 - pan))
            classic_r[idx:end] += s_note[:end - idx] * np.sqrt(0.5 * (1 + pan))

    # Melodia clássica delicada em piano de câmara durante Pascal (154s -> 170s)
    pascal_melody = [
        (154.0, 392.00, 0.55), (155.6, 349.23, 0.50), (157.2, 311.13, 0.58),
        (159.4, 293.66, 0.62), (161.0, 311.13, 0.54), (162.6, 392.00, 0.60),
        (164.6, 415.30, 0.56), (166.2, 392.00, 0.58), (168.0, 349.23, 0.52),
        (169.8, 311.13, 0.50),
    ]
    for st_sec, f, vel in pascal_melody:
        note = felt_piano_note(f, 2.6, vel=vel)
        idx = int(st_sec * SR)
        end = min(n, idx + note.size)
        classic_l[idx:end] += note[:end - idx] * 0.72
        classic_r[idx:end] += note[:end - idx] * 0.68

    # Micro-reverb editorial
    delay_l = int(0.19 * SR)
    delay_r = int(0.26 * SR)
    wet_l = np.zeros(n)
    wet_r = np.zeros(n)
    wet_l[delay_l:] = (piano_r[:-delay_l] + pizz_r[:-delay_l] * 0.5 + classic_r[:-delay_l] * 0.6) * 0.20
    wet_r[delay_r:] = (piano_l[:-delay_r] + pizz_l[:-delay_r] * 0.5 + classic_l[:-delay_r] * 0.6) * 0.20

    left = pad_l + pulse + piano_l + pizz_l + classic_l + wet_l
    right = pad_r + pulse + piano_r + pizz_r + classic_r + wet_r

    fade = int(0.15 * SR)
    ramp = np.linspace(0.0, 1.0, fade)
    left[:fade] *= ramp
    right[:fade] *= ramp
    left[-fade:] *= ramp[::-1]
    right[-fade:] *= ramp[::-1]

    save_wav_stereo(BGM_DIR / "vl01_bgm_g_a1_a2a.wav", left, right, peak=0.82)


def synth_phone_vibrate_muffled() -> None:
    """Vibração dupla abafada de celular em sofá/almofada (trapaça em casa)."""
    dur = 0.78
    n = int(SR * dur)
    t = np.arange(n) / SR
    # Dois pulsos curtos de motor háptico (145 Hz + harmônico 290 Hz modulados)
    burst1 = ((t >= 0.02) & (t <= 0.24)).astype(np.float64)
    burst2 = ((t >= 0.36) & (t <= 0.64)).astype(np.float64)
    env = lowpass_1pole(burst1 + burst2, 26.0)
    motor = (
        0.72 * np.sin(2 * np.pi * 142.0 * t)
        + 0.38 * np.sin(2 * np.pi * 284.0 * t)
        + 0.16 * np.sin(2 * np.pi * 426.0 * t)
    )
    sig = lowpass_1pole(motor * env, 520.0)
    save_wav_stereo(SFX_DIR / "vl01_phone_vibrate_muffled.wav", sig, sig * 0.94, peak=0.82)


def synth_quill_write_paper() -> None:
    """Riscar suave e orgânico de pena de ganso no papel em Blaise Pascal."""
    dur = 1.15
    n = int(SR * dur)
    t = np.arange(n) / SR
    rng = np.random.default_rng(802)
    raw = rng.normal(0, 1, n)
    # Textura fina de fricção de pena no papel (1.2 kHz - 4.8 kHz)
    scratch = lowpass_1pole(raw, 4800.0) - lowpass_1pole(raw, 1100.0)
    # 4 traços caligráficos orgânicos
    env = np.zeros(n)
    strokes = [(0.04, 0.22), (0.30, 0.24), (0.60, 0.22), (0.88, 0.20)]
    for s0, sd in strokes:
        u = np.clip((t - s0) / sd, 0.0, 1.0)
        mask = (t >= s0) & (t <= s0 + sd)
        env += np.where(mask, np.sin(np.pi * u) ** 1.4, 0.0)
    sig_l = scratch * env * 0.95
    sig_r = (lowpass_1pole(rng.normal(0, 1, n), 4400.0) - lowpass_1pole(rng.normal(0, 1, n), 1200.0)) * env * 0.72
    save_wav_stereo(SFX_DIR / "vl01_quill_write_paper.wav", sig_l, sig_r, peak=0.78)


def synth_whoosh_rehook2() -> None:
    """Whoosh cinematográfico suave de mergulho interior para o Re-hook 2 ('o barulho para?')."""
    dur = 1.05
    n = int(SR * dur)
    t = np.arange(n) / SR
    rng = np.random.default_rng(803)
    raw = rng.normal(0, 1, n)
    air = lowpass_1pole(raw, 1600.0) - lowpass_1pole(raw, 180.0)
    env = (np.sin(np.pi * np.clip(t / 0.88, 0, 1)) ** 2.0) * np.exp(-np.maximum(0, t - 0.55) / 0.18)
    sub = np.sin(2 * np.pi * (55.0 + 42.0 * np.sin(np.pi * np.clip(t / 0.85, 0, 1))) * t) * env * 0.55
    sig_l = air * env * 0.72 + sub
    sig_r = lowpass_1pole(rng.normal(0, 1, n), 1400.0) * env * 0.58 + sub
    save_wav_stereo(SFX_DIR / "vl01_whoosh_rehook2.wav", sig_l, sig_r, peak=0.86)


def synth_bgm_g_a1_a2a_a2b() -> None:
    """BGM contínua de 257.5 s preservando Gancho (0-44.8), Ato 1 (44.8-111.6) e Ato 2A (111.6-179.4)
    intactos e entrando no Ato 2B (179.4-257.5) com pad atmosférico mais denso e notas introspectivas."""
    bpm = 75.0
    beat = 60.0 / bpm  # 0.80 s
    dur = 257.5
    n = int(SR * dur)
    t = np.arange(n) / SR

    # 1. Pad grave editorial em Cm contínuo (ganha densidade harmônica no Ato 2B: 179.4s -> 257.5s)
    lfo1 = 0.5 + 0.5 * np.sin(2 * np.pi * t / 12.0)
    lfo2 = 0.5 + 0.5 * np.sin(2 * np.pi * t / 16.0 + 1.3)
    a2b_env = np.clip((t - 179.4) / 4.5, 0.0, 1.0)
    room_swell = np.clip((t - 220.5) / 10.0, 0.0, 1.0) * np.clip((248.0 - t) / 4.5, 0.0, 1.0)

    pad_l = (
        0.22 * np.sin(2 * np.pi * 65.41 * t)
        + 0.12 * np.sin(2 * np.pi * 98.00 * t + 0.2 * np.sin(2 * np.pi * 0.18 * t))
        + 0.08 * np.sin(2 * np.pi * 130.81 * t) * (0.65 + 0.35 * lfo1)
        + 0.055 * np.sin(2 * np.pi * 155.56 * t) * (0.45 + 0.55 * lfo2)
    )
    pad_r = (
        0.22 * np.sin(2 * np.pi * 65.41 * t + 0.18)
        + 0.12 * np.sin(2 * np.pi * 98.00 * t - 0.15)
        + 0.08 * np.sin(2 * np.pi * 130.81 * t + 0.3) * (0.65 + 0.35 * lfo2)
        + 0.055 * np.sin(2 * np.pi * 146.83 * t) * (0.40 + 0.60 * lfo1)
    )

    # Camada atmosférica densa do Ato 2B (quintas + nonas abertas em Cm9: G3=196, Bb3=233.08, D4=293.66, Eb4=311.13)
    dmn_pad_l = (
        0.095 * np.sin(2 * np.pi * 196.00 * t + 0.4 * np.sin(2 * np.pi * 0.14 * t))
        + 0.065 * np.sin(2 * np.pi * 293.66 * t) * (0.55 + 0.45 * lfo2)
        + 0.045 * np.sin(2 * np.pi * 311.13 * t) * (0.4 + 0.6 * lfo1)
    ) * (a2b_env * 0.72 + room_swell * 0.48)
    dmn_pad_r = (
        0.095 * np.sin(2 * np.pi * 233.08 * t - 0.3 * np.sin(2 * np.pi * 0.12 * t))
        + 0.065 * np.sin(2 * np.pi * 293.66 * t + 0.5) * (0.55 + 0.45 * lfo1)
        + 0.045 * np.sin(2 * np.pi * 392.00 * t) * (0.35 + 0.65 * lfo2)
    ) * (a2b_env * 0.72 + room_swell * 0.48)

    # 2. Sub-pulso minimalista (suaviza em Pascal 152-173s e respira mais fundo no Ato 2B)
    pulse = np.zeros(n)
    total_beats = int(dur / beat)
    for b in range(0, total_beats, 2):
        t_pos = b * beat
        idx = int(t_pos * SR)
        plen = int(0.24 * SR)
        if idx + plen < n:
            tp = np.arange(plen) / SR
            f0 = 72.0 if (b % 4 == 0) else 62.0
            if 152.0 <= t_pos <= 173.0:
                dip = 0.38
            elif t_pos >= 179.4:
                dip = 0.85 if t_pos < 221.0 else 1.05
            else:
                dip = 1.0
            amp = (0.18 if (b % 4 == 0) else 0.11) * dip
            p_wave = np.sin(2 * np.pi * (f0 * np.exp(-tp * 5.0) + 38.0) * tp) * np.exp(-tp / 0.085)
            pulse[idx:idx + plen] += p_wave * amp

    # 3. Piano feltro minimalista (ostinato contínuo + notas introspectivas adicionais no Ato 2B)
    pattern = [
        (0.0, 261.63, 0.72, -0.18),
        (1.5, 311.13, 0.58, 0.15),
        (3.0, 392.00, 0.64, -0.10),
        (4.0, 293.66, 0.68, 0.20),
        (6.0, 311.13, 0.55, -0.15),
        (8.0, 207.65, 0.70, 0.12),
        (9.5, 311.13, 0.56, -0.22),
        (11.0, 349.23, 0.60, 0.18),
        (12.0, 196.00, 0.74, -0.12),
        (14.5, 293.66, 0.58, 0.14),
    ]
    piano_l = np.zeros(n)
    piano_r = np.zeros(n)
    cycle_beats = 16.0
    for cycle in range(int(total_beats / cycle_beats) + 1):
        for b_off, freq, vel, pan in pattern:
            pos_beat = cycle * cycle_beats + b_off
            if pos_beat * beat >= dur - 1.5:
                continue
            note = felt_piano_note(freq, 2.8, vel=vel)
            idx = int(pos_beat * beat * SR)
            end = min(n, idx + note.size)
            lg = np.sqrt(0.5 * (1.0 - pan))
            rg = np.sqrt(0.5 * (1.0 + pan))
            piano_l[idx:end] += note[:end - idx] * lg
            piano_r[idx:end] += note[:end - idx] * rg

    # Notas introspectivas mais agudas e espaçadas no Ato 2B (181s -> 254s)
    introspective_notes = [
        (181.2, 523.25, 0.42, 0.22), (185.0, 587.33, 0.38, -0.20),
        (188.6, 622.25, 0.45, 0.18), (193.4, 587.33, 0.40, -0.16),
        (199.4, 783.99, 0.50, 0.24), (202.0, 622.25, 0.44, -0.22),
        (206.4, 587.33, 0.42, 0.15), (211.2, 523.25, 0.40, -0.18),
        (216.6, 622.25, 0.46, 0.20), (220.0, 587.33, 0.48, -0.20),
        (224.2, 466.16, 0.45, 0.18), (228.8, 523.25, 0.44, -0.24),
        (233.2, 622.25, 0.46, 0.22), (237.8, 587.33, 0.48, -0.18),
        (241.6, 523.25, 0.50, 0.14), (246.4, 466.16, 0.44, -0.16),
        (250.8, 392.00, 0.46, 0.12), (254.2, 311.13, 0.48, -0.14),
    ]
    for st_sec, f, vel, pan in introspective_notes:
        note = felt_piano_note(f, 3.4, vel=vel)
        idx = int(st_sec * SR)
        end = min(n, idx + note.size)
        piano_l[idx:end] += note[:end - idx] * np.sqrt(0.5 * (1.0 - pan))
        piano_r[idx:end] += note[:end - idx] * np.sqrt(0.5 * (1.0 + pan))

    # 4. Camada investigativa do Ato 1 e primeira metade do Ato 2A (44.8s -> 152.0s) — preservada 100% intacta!
    pizz_l = np.zeros(n)
    pizz_r = np.zeros(n)
    rng = np.random.default_rng(777)
    pizz_seq = [130.81, 155.56, 196.00, 155.56, 146.83, 196.00, 174.61, 155.56]
    start_b = int(44.8 / beat)
    for step_idx, b in enumerate(range(start_b, total_beats)):
        t_pos = b * beat
        if t_pos >= 153.5:
            break
        fade_in = min(1.0, max(0.0, (t_pos - 44.8) / 3.0))
        fade_out = min(1.0, max(0.0, (153.5 - t_pos) / 2.8))
        env_a = fade_in * fade_out
        freq = pizz_seq[step_idx % len(pizz_seq)]
        p_note = synth_pizzicato_note(freq, 0.36, vel=0.52 * env_a)
        idx = int(t_pos * SR)
        end = min(n, idx + p_note.size)
        pan = -0.22 if (step_idx % 2 == 0) else 0.22
        pizz_l[idx:end] += p_note[:end - idx] * np.sqrt(0.5 * (1 - pan))
        pizz_r[idx:end] += p_note[:end - idx] * np.sqrt(0.5 * (1 + pan))

        clock_gain = 1.0 if t_pos < 112.0 else 0.45
        c_idx = int((t_pos + beat * 0.5) * SR)
        clen = int(0.032 * SR)
        if c_idx + clen < n:
            tc = np.arange(clen) / SR
            ck = (np.sin(2 * np.pi * 1680 * tc) * 0.45 + rng.normal(0, 0.25, clen)) * np.exp(-tc / 0.0045) * 0.065 * env_a * clock_gain
            pizz_l[c_idx:c_idx + clen] += ck * 0.85
            pizz_r[c_idx:c_idx + clen] += ck * 1.0

    # 5. Camada clássica em Blaise Pascal (151.8s -> 175.0s) — preservada 100% intacta!
    classic_l = np.zeros(n)
    classic_r = np.zeros(n)
    chord_events = [
        (152.0, [130.81, 196.00, 311.13], 4.6),
        (156.5, [103.83, 207.65, 311.13], 4.8),
        (161.2, [174.61, 261.63, 349.23], 4.8),
        (165.8, [196.00, 293.66, 392.00], 4.6),
        (170.2, [130.81, 196.00, 311.13], 4.5),
    ]
    for st_sec, freqs, cdur in chord_events:
        for fi, f in enumerate(freqs):
            s_note = synth_chamber_string_note(f, dur=cdur, vel=0.55 if fi < 2 else 0.42)
            idx = int(st_sec * SR)
            end = min(n, idx + s_note.size)
            pan = -0.25 if fi == 0 else (0.25 if fi == 2 else 0.0)
            classic_l[idx:end] += s_note[:end - idx] * np.sqrt(0.5 * (1 - pan))
            classic_r[idx:end] += s_note[:end - idx] * np.sqrt(0.5 * (1 + pan))

    pascal_melody = [
        (154.0, 392.00, 0.55), (155.6, 349.23, 0.50), (157.2, 311.13, 0.58),
        (159.4, 293.66, 0.62), (161.0, 311.13, 0.54), (162.6, 392.00, 0.60),
        (164.6, 415.30, 0.56), (166.2, 392.00, 0.58), (168.0, 349.23, 0.52),
        (169.8, 311.13, 0.50),
    ]
    for st_sec, f, vel in pascal_melody:
        note = felt_piano_note(f, 2.6, vel=vel)
        idx = int(st_sec * SR)
        end = min(n, idx + note.size)
        classic_l[idx:end] += note[:end - idx] * 0.72
        classic_r[idx:end] += note[:end - idx] * 0.68

    # Micro-reverb editorial
    delay_l = int(0.19 * SR)
    delay_r = int(0.26 * SR)
    wet_l = np.zeros(n)
    wet_r = np.zeros(n)
    wet_l[delay_l:] = (piano_r[:-delay_l] + pizz_r[:-delay_l] * 0.5 + classic_r[:-delay_l] * 0.6) * 0.20
    wet_r[delay_r:] = (piano_l[:-delay_r] + pizz_l[:-delay_r] * 0.5 + classic_l[:-delay_r] * 0.6) * 0.20

    left = pad_l + dmn_pad_l + pulse + piano_l + pizz_l + classic_l + wet_l
    right = pad_r + dmn_pad_r + pulse + piano_r + pizz_r + classic_r + wet_r

    fade = int(0.15 * SR)
    ramp = np.linspace(0.0, 1.0, fade)
    left[:fade] *= ramp
    right[:fade] *= ramp
    left[-fade:] *= ramp[::-1]
    right[-fade:] *= ramp[::-1]

    save_wav_stereo(BGM_DIR / "vl01_bgm_g_a1_a2a_a2b.wav", left, right, peak=0.82)


def synth_light_switch_off() -> None:
    """Clique tátil realista de interruptor de parede desligando ('sua mente não desliga')."""
    dur = 0.22
    n = int(SR * dur)
    t = np.arange(n) / SR
    rng = np.random.default_rng(901)
    # Duplo estalo plástico seco (soltura da mola + batente)
    snap1 = (rng.normal(0, 0.85, n) * np.exp(-t / 0.0032) + np.sin(2 * np.pi * 1240 * t) * np.exp(-t / 0.008) * 0.55)
    t2 = np.maximum(0.0, t - 0.028)
    m2 = (t >= 0.028).astype(np.float64)
    snap2 = (
        rng.normal(0, 0.95, n) * np.exp(-t2 / 0.0045)
        + np.sin(2 * np.pi * 420 * t2) * np.exp(-t2 / 0.018) * 0.72
        + np.sin(2 * np.pi * 1860 * t2) * np.exp(-t2 / 0.007) * 0.35
    ) * m2
    sig = snap1 * 0.65 + snap2 * 0.95
    save_wav_stereo(SFX_DIR / "vl01_light_switch_off.wav", sig, sig * 0.94, peak=0.88)


def synth_dmn_network_hum() -> None:
    """Zumbido harmônico suave e cristalino da Rede de Modo Padrão acendendo ('acende... Rede de Modo Padrão')."""
    dur = 3.20
    n = int(SR * dur)
    t = np.arange(n) / SR
    env = (1.0 - np.exp(-t / 0.35)) * np.exp(-np.maximum(0.0, t - 1.65) / 0.65)
    # Harmônicos puros em Cm9 (C3, G3, D4, Eb4, G4) com leve batimento binaural
    sig_l = (
        0.34 * np.sin(2 * np.pi * 130.81 * t)
        + 0.28 * np.sin(2 * np.pi * 196.00 * t)
        + 0.22 * np.sin(2 * np.pi * 293.66 * t)
        + 0.16 * np.sin(2 * np.pi * 311.13 * t)
        + 0.12 * np.sin(2 * np.pi * 587.33 * t) * (0.5 + 0.5 * np.sin(2 * np.pi * 1.8 * t))
    ) * env
    sig_r = (
        0.34 * np.sin(2 * np.pi * 131.30 * t)
        + 0.28 * np.sin(2 * np.pi * 196.60 * t)
        + 0.22 * np.sin(2 * np.pi * 294.20 * t)
        + 0.16 * np.sin(2 * np.pi * 311.80 * t)
        + 0.12 * np.sin(2 * np.pi * 622.25 * t) * (0.5 + 0.5 * np.cos(2 * np.pi * 1.5 * t))
    ) * env
    save_wav_stereo(SFX_DIR / "vl01_dmn_network_hum.wav", sig_l, sig_r, peak=0.78)


def synth_room_murmur_low() -> None:
    """Sussurro ambiental bem baixinho de 'sala cheia de pensamentos' (banda vocal filtrada e difusa, 7.6 s)."""
    dur = 7.60
    n = int(SR * dur)
    t = np.arange(n) / SR
    rng = np.random.default_rng(903)

    # 3 camadas de ruído modulado na banda de formantes suaves (280 Hz – 1.3 kHz) simulando murmúrio distante sem palavras inteligíveis
    l_acc = np.zeros(n)
    r_acc = np.zeros(n)
    for k, (f_hi, f_lo, rate, pan) in enumerate([
        (980.0, 280.0, 2.7, -0.35),
        (1280.0, 420.0, 3.4, 0.35),
        (760.0, 220.0, 1.9, 0.0),
    ]):
        raw = rng.normal(0, 1, n)
        band = lowpass_1pole(raw, f_hi) - lowpass_1pole(raw, f_lo)
        # Modulação cadenciada irregular (como múltiplas vozes abafadas ao fundo)
        mod = 0.45 + 0.35 * np.sin(2 * np.pi * rate * t + k * 1.7) + 0.20 * np.sin(2 * np.pi * (rate * 1.63) * t + k)
        voice_bed = band * np.clip(mod, 0.1, 1.0)
        l_acc += voice_bed * np.sqrt(0.5 * (1.0 - pan))
        r_acc += voice_bed * np.sqrt(0.5 * (1.0 + pan))

    # Envelope crescente no clímax do tédio e corte suave
    env = np.clip(t / 1.8, 0.0, 1.0) * np.clip((dur - t) / 1.2, 0.0, 1.0)
    save_wav_stereo(SFX_DIR / "vl01_room_murmur_low.wav", l_acc * env, r_acc * env, peak=0.52)


def synth_rehook3_pulse() -> None:
    """Pulso/sub-hit discreto + ping sutil de notificação moderna para o Re-hook 3 ('um preço escondido.')."""
    dur = 0.95
    n = int(SR * dur)
    t = np.arange(n) / SR
    sub = np.sin(2 * np.pi * (78.0 * np.exp(-t * 5.2) + 38.0) * t) * np.exp(-t / 0.24) * 0.85
    # Toque moderno discreto em 1046.5 Hz + 1568 Hz (C6 + G6)
    ping = (
        0.26 * np.sin(2 * np.pi * 1046.5 * t) * np.exp(-t / 0.14)
        + 0.14 * np.sin(2 * np.pi * 1567.98 * t) * np.exp(-t / 0.09)
    )
    sig_l = sub + ping * 0.90
    sig_r = sub + ping * 1.00
    save_wav_stereo(SFX_DIR / "vl01_rehook3_pulse.wav", sig_l, sig_r, peak=0.88)


def synth_bgm_g_a1_a2a_a2b_a2c() -> None:
    """BGM contínua de 325.5 s preservando Gancho (0-44.8), Ato 1 (44.8-111.6), Ato 2A (111.6-179.4)
    e Ato 2B (179.4-256.4) intactos; no Ato 2C (256.4-325.5) entra pulso cotidiano mais ágil nas
    vinhetas (257-297s) e desacelera dramaticamente em 'custo silencioso' / 'bússola.' até o Re-hook 4."""
    bpm = 75.0
    beat = 60.0 / bpm  # 0.80 s
    dur = 325.5
    n = int(SR * dur)
    t = np.arange(n) / SR

    # 1. Pad grave editorial em Cm contínuo
    lfo1 = 0.5 + 0.5 * np.sin(2 * np.pi * t / 12.0)
    lfo2 = 0.5 + 0.5 * np.sin(2 * np.pi * t / 16.0 + 1.3)
    a2b_env = np.clip((t - 179.4) / 4.5, 0.0, 1.0) * np.clip((258.5 - t) / 2.2, 0.0, 1.0)
    room_swell = np.clip((t - 220.5) / 10.0, 0.0, 1.0) * np.clip((248.0 - t) / 4.5, 0.0, 1.0)
    a2c_cost_pad = np.clip((t - 297.5) / 4.0, 0.0, 1.0) * np.clip((325.0 - t) / 2.0, 0.0, 1.0)

    pad_l = (
        0.22 * np.sin(2 * np.pi * 65.41 * t)
        + 0.12 * np.sin(2 * np.pi * 98.00 * t + 0.2 * np.sin(2 * np.pi * 0.18 * t))
        + 0.08 * np.sin(2 * np.pi * 130.81 * t) * (0.65 + 0.35 * lfo1)
        + 0.055 * np.sin(2 * np.pi * 155.56 * t) * (0.45 + 0.55 * lfo2)
    )
    pad_r = (
        0.22 * np.sin(2 * np.pi * 65.41 * t + 0.18)
        + 0.12 * np.sin(2 * np.pi * 98.00 * t - 0.15)
        + 0.08 * np.sin(2 * np.pi * 130.81 * t + 0.3) * (0.65 + 0.35 * lfo2)
        + 0.055 * np.sin(2 * np.pi * 146.83 * t) * (0.40 + 0.60 * lfo1)
    )

    # Camada atmosférica densa do Ato 2B (intacta) + retorno contido no "custo silencioso" (297.5 -> 324.4s)
    dmn_pad_l = (
        0.095 * np.sin(2 * np.pi * 196.00 * t + 0.4 * np.sin(2 * np.pi * 0.14 * t))
        + 0.065 * np.sin(2 * np.pi * 293.66 * t) * (0.55 + 0.45 * lfo2)
        + 0.045 * np.sin(2 * np.pi * 311.13 * t) * (0.4 + 0.6 * lfo1)
    ) * (a2b_env * 0.72 + room_swell * 0.48 + a2c_cost_pad * 0.52)
    dmn_pad_r = (
        0.095 * np.sin(2 * np.pi * 233.08 * t - 0.3 * np.sin(2 * np.pi * 0.12 * t))
        + 0.065 * np.sin(2 * np.pi * 293.66 * t + 0.5) * (0.55 + 0.45 * lfo1)
        + 0.045 * np.sin(2 * np.pi * 392.00 * t) * (0.35 + 0.65 * lfo2)
    ) * (a2b_env * 0.72 + room_swell * 0.48 + a2c_cost_pad * 0.52)

    # 2. Sub-pulso minimalista (desacelera no fechamento de "bússola." 314-324.4s)
    pulse = np.zeros(n)
    total_beats = int(dur / beat)
    for b in range(0, total_beats, 2):
        t_pos = b * beat
        idx = int(t_pos * SR)
        plen = int(0.24 * SR)
        if idx + plen < n:
            tp = np.arange(plen) / SR
            f0 = 72.0 if (b % 4 == 0) else 62.0
            if 152.0 <= t_pos <= 173.0:
                dip = 0.38
            elif 179.4 <= t_pos < 221.0:
                dip = 0.85
            elif 221.0 <= t_pos < 256.4:
                dip = 1.05
            elif 256.4 <= t_pos < 297.5:
                dip = 1.10
            elif 297.5 <= t_pos < 314.0:
                dip = 0.72
            elif t_pos >= 314.0:
                # Desaceleração dramática em "bússola." e Re-hook 4
                dip = max(0.20, 0.72 * (1.0 - (t_pos - 314.0) / 10.5))
            else:
                dip = 1.0
            amp = (0.18 if (b % 4 == 0) else 0.11) * dip
            p_wave = np.sin(2 * np.pi * (f0 * np.exp(-tp * 5.0) + 38.0) * tp) * np.exp(-tp / 0.085)
            pulse[idx:idx + plen] += p_wave * amp

    # 3. Piano feltro minimalista (ostinato contínuo + notas introspectivas do Ato 2B + frases reflexivas do Ato 2C)
    pattern = [
        (0.0, 261.63, 0.72, -0.18),
        (1.5, 311.13, 0.58, 0.15),
        (3.0, 392.00, 0.64, -0.10),
        (4.0, 293.66, 0.68, 0.20),
        (6.0, 311.13, 0.55, -0.15),
        (8.0, 207.65, 0.70, 0.12),
        (9.5, 311.13, 0.56, -0.22),
        (11.0, 349.23, 0.60, 0.18),
        (12.0, 196.00, 0.74, -0.12),
        (14.5, 293.66, 0.58, 0.14),
    ]
    piano_l = np.zeros(n)
    piano_r = np.zeros(n)
    cycle_beats = 16.0
    for cycle in range(int(total_beats / cycle_beats) + 1):
        for b_off, freq, vel, pan in pattern:
            pos_beat = cycle * cycle_beats + b_off
            t_pos = pos_beat * beat
            if t_pos >= dur - 1.5:
                continue
            # Rarefaz suavemente no trecho final da bússola / Re-hook 4 (315.5s+) para abrir respiro
            vel_mod = 0.62 if t_pos >= 315.5 else 1.0
            note = felt_piano_note(freq, 2.8, vel=vel * vel_mod)
            idx = int(t_pos * SR)
            end = min(n, idx + note.size)
            lg = np.sqrt(0.5 * (1.0 - pan))
            rg = np.sqrt(0.5 * (1.0 + pan))
            piano_l[idx:end] += note[:end - idx] * lg
            piano_r[idx:end] += note[:end - idx] * rg

    # Notas introspectivas do Ato 2B (181s -> 254s) — preservadas 100% intactas!
    introspective_notes = [
        (181.2, 523.25, 0.42, 0.22), (185.0, 587.33, 0.38, -0.20),
        (188.6, 622.25, 0.45, 0.18), (193.4, 587.33, 0.40, -0.16),
        (199.4, 783.99, 0.50, 0.24), (202.0, 622.25, 0.44, -0.22),
        (206.4, 587.33, 0.42, 0.15), (211.2, 523.25, 0.40, -0.18),
        (216.6, 622.25, 0.46, 0.20), (220.0, 587.33, 0.48, -0.20),
        (224.2, 466.16, 0.45, 0.18), (228.8, 523.25, 0.44, -0.24),
        (233.2, 622.25, 0.46, 0.22), (237.8, 587.33, 0.48, -0.18),
        (241.6, 523.25, 0.50, 0.14), (246.4, 466.16, 0.44, -0.16),
        (250.8, 392.00, 0.46, 0.12), (254.2, 311.13, 0.48, -0.14),
    ]
    for st_sec, f, vel, pan in introspective_notes:
        note = felt_piano_note(f, 3.4, vel=vel)
        idx = int(st_sec * SR)
        end = min(n, idx + note.size)
        piano_l[idx:end] += note[:end - idx] * np.sqrt(0.5 * (1.0 - pan))
        piano_r[idx:end] += note[:end - idx] * np.sqrt(0.5 * (1.0 + pan))

    # Notas reflexivas do Ato 2C ("custo silencioso" -> "bússola." -> Re-hook 4: 298s -> 323.5s)
    a2c_reflective_notes = [
        (298.4, 392.00, 0.52, -0.18), (301.2, 466.16, 0.46, 0.18),
        (304.0, 523.25, 0.48, -0.15), (307.6, 587.33, 0.46, 0.20),
        (310.8, 523.25, 0.44, -0.16), (313.6, 466.16, 0.48, 0.14),
        (317.5, 311.13, 0.58, 0.00),  # acento seco no instante de "bússola."
        (319.8, 392.00, 0.46, -0.20), (322.2, 466.16, 0.44, 0.20),
    ]
    for st_sec, f, vel, pan in a2c_reflective_notes:
        note = felt_piano_note(f, 3.6, vel=vel)
        idx = int(st_sec * SR)
        end = min(n, idx + note.size)
        piano_l[idx:end] += note[:end - idx] * np.sqrt(0.5 * (1.0 - pan))
        piano_r[idx:end] += note[:end - idx] * np.sqrt(0.5 * (1.0 + pan))

    # 4. Camada investigativa do Ato 1 e Ato 2A (44.8s -> 152.0s) — preservada 100% intacta!
    pizz_l = np.zeros(n)
    pizz_r = np.zeros(n)
    rng = np.random.default_rng(777)
    pizz_seq = [130.81, 155.56, 196.00, 155.56, 146.83, 196.00, 174.61, 155.56]
    start_b = int(44.8 / beat)
    for step_idx, b in enumerate(range(start_b, total_beats)):
        t_pos = b * beat
        if t_pos >= 153.5:
            break
        fade_in = min(1.0, max(0.0, (t_pos - 44.8) / 3.0))
        fade_out = min(1.0, max(0.0, (153.5 - t_pos) / 2.8))
        env_a = fade_in * fade_out
        freq = pizz_seq[step_idx % len(pizz_seq)]
        p_note = synth_pizzicato_note(freq, 0.36, vel=0.52 * env_a)
        idx = int(t_pos * SR)
        end = min(n, idx + p_note.size)
        pan = -0.22 if (step_idx % 2 == 0) else 0.22
        pizz_l[idx:end] += p_note[:end - idx] * np.sqrt(0.5 * (1 - pan))
        pizz_r[idx:end] += p_note[:end - idx] * np.sqrt(0.5 * (1 + pan))

        clock_gain = 1.0 if t_pos < 112.0 else 0.45
        c_idx = int((t_pos + beat * 0.5) * SR)
        clen = int(0.032 * SR)
        if c_idx + clen < n:
            tc = np.arange(clen) / SR
            ck = (np.sin(2 * np.pi * 1680 * tc) * 0.45 + rng.normal(0, 0.25, clen)) * np.exp(-tc / 0.0045) * 0.065 * env_a * clock_gain
            pizz_l[c_idx:c_idx + clen] += ck * 0.85
            pizz_r[c_idx:c_idx + clen] += ck * 1.0

    # 4B. Camada rítmica cotidiana do Ato 2C (colcheias discretas em 256.8s -> 297.6s, caindo no "custo silencioso")
    a2c_rhythm_l = np.zeros(n)
    a2c_rhythm_r = np.zeros(n)
    rng_2c = np.random.default_rng(2026)
    half_beat = beat * 0.5  # 0.40 s (pulso cotidiano acelerado/constante)
    seq_2c = [196.00, 233.08, 261.63, 233.08, 196.00, 293.66, 261.63, 233.08]
    step_2c = 0
    t_cur = 256.8
    while t_cur < 297.8:
        fade_in = min(1.0, max(0.0, (t_cur - 256.8) / 2.2))
        fade_out = min(1.0, max(0.0, (297.8 - t_cur) / 1.8))
        env_2c = fade_in * fade_out
        freq = seq_2c[step_2c % len(seq_2c)]
        accent = 1.0 if (step_2c % 2 == 0) else 0.62
        p_note = synth_pizzicato_note(freq, 0.22, vel=0.36 * env_2c * accent)
        idx = int(t_cur * SR)
        end = min(n, idx + p_note.size)
        pan = -0.24 if (step_2c % 2 == 0) else 0.24
        a2c_rhythm_l[idx:end] += p_note[:end - idx] * np.sqrt(0.5 * (1 - pan))
        a2c_rhythm_r[idx:end] += p_note[:end - idx] * np.sqrt(0.5 * (1 + pan))

        # Tick táctil muito discreto nas subdivisões de rolagem/cotidiano
        clen = int(0.022 * SR)
        if idx + clen < n:
            tc = np.arange(clen) / SR
            tk = (np.sin(2 * np.pi * 2100 * tc) * 0.35 + rng_2c.normal(0, 0.22, clen)) * np.exp(-tc / 0.0038) * 0.042 * env_2c * accent
            a2c_rhythm_l[idx:idx + clen] += tk * 0.90
            a2c_rhythm_r[idx:idx + clen] += tk * 1.00

        t_cur += half_beat
        step_2c += 1

    # 5. Camada clássica em Blaise Pascal (151.8s -> 175.0s) — preservada 100% intacta!
    classic_l = np.zeros(n)
    classic_r = np.zeros(n)
    chord_events = [
        (152.0, [130.81, 196.00, 311.13], 4.6),
        (156.5, [103.83, 207.65, 311.13], 4.8),
        (161.2, [174.61, 261.63, 349.23], 4.8),
        (165.8, [196.00, 293.66, 392.00], 4.6),
        (170.2, [130.81, 196.00, 311.13], 4.5),
    ]
    for st_sec, freqs, cdur in chord_events:
        for fi, f in enumerate(freqs):
            s_note = synth_chamber_string_note(f, dur=cdur, vel=0.55 if fi < 2 else 0.42)
            idx = int(st_sec * SR)
            end = min(n, idx + s_note.size)
            pan = -0.25 if fi == 0 else (0.25 if fi == 2 else 0.0)
            classic_l[idx:end] += s_note[:end - idx] * np.sqrt(0.5 * (1 - pan))
            classic_r[idx:end] += s_note[:end - idx] * np.sqrt(0.5 * (1 + pan))

    pascal_melody = [
        (154.0, 392.00, 0.55), (155.6, 349.23, 0.50), (157.2, 311.13, 0.58),
        (159.4, 293.66, 0.62), (161.0, 311.13, 0.54), (162.6, 392.00, 0.60),
        (164.6, 415.30, 0.56), (166.2, 392.00, 0.58), (168.0, 349.23, 0.52),
        (169.8, 311.13, 0.50),
    ]
    for st_sec, f, vel in pascal_melody:
        note = felt_piano_note(f, 2.6, vel=vel)
        idx = int(st_sec * SR)
        end = min(n, idx + note.size)
        classic_l[idx:end] += note[:end - idx] * 0.72
        classic_r[idx:end] += note[:end - idx] * 0.68

    # Micro-reverb editorial
    delay_l = int(0.19 * SR)
    delay_r = int(0.26 * SR)
    wet_l = np.zeros(n)
    wet_r = np.zeros(n)
    wet_l[delay_l:] = (piano_r[:-delay_l] + pizz_r[:-delay_l] * 0.5 + a2c_rhythm_r[:-delay_l] * 0.45 + classic_r[:-delay_l] * 0.6) * 0.20
    wet_r[delay_r:] = (piano_l[:-delay_r] + pizz_l[:-delay_r] * 0.5 + a2c_rhythm_l[:-delay_r] * 0.45 + classic_l[:-delay_r] * 0.6) * 0.20

    left = pad_l + dmn_pad_l + pulse + piano_l + pizz_l + a2c_rhythm_l + classic_l + wet_l
    right = pad_r + dmn_pad_r + pulse + piano_r + pizz_r + a2c_rhythm_r + classic_r + wet_r

    fade = int(0.15 * SR)
    ramp = np.linspace(0.0, 1.0, fade)
    left[:fade] *= ramp
    right[:fade] *= ramp
    left[-fade:] *= ramp[::-1]
    right[-fade:] *= ramp[::-1]

    save_wav_stereo(BGM_DIR / "vl01_bgm_g_a1_a2a_a2b_a2c.wav", left, right, peak=0.82)


def synth_elevator_door_close() -> None:
    """Deslizar metálico abafado + batida pneumática de porta de elevador fechando."""
    dur = 0.95
    n = int(SR * dur)
    t = np.arange(n) / SR
    rng = np.random.default_rng(1001)
    raw = rng.normal(0, 1, n)
    slide = (lowpass_1pole(raw, 1450.0) - lowpass_1pole(raw, 240.0)) * np.sin(np.pi * np.clip(t / 0.68, 0, 1)) ** 1.3 * 0.52
    # Motor suave do trilho (180 Hz)
    rail = np.sin(2 * np.pi * (185.0 - 25.0 * t) * t) * np.clip(t / 0.12, 0, 1) * np.clip((0.68 - t) / 0.15, 0, 1) * 0.18
    # Batida pneumática das folhas em t = 0.66 s
    t2 = np.maximum(0.0, t - 0.66)
    m2 = (t >= 0.66).astype(np.float64)
    thud = (
        np.sin(2 * np.pi * (115.0 * np.exp(-t2 * 9.0) + 46.0) * t2) * np.exp(-t2 / 0.065) * 0.88
        + lowpass_1pole(rng.normal(0, 0.7, n), 900.0) * np.exp(-t2 / 0.025) * 0.42
    ) * m2
    sig_l = slide + rail + thud
    sig_r = slide * 0.92 + rail + thud * 0.96
    save_wav_stereo(SFX_DIR / "vl01_elevator_door_close.wav", sig_l, sig_r, peak=0.84)


def synth_faucet_water_soft() -> None:
    """Fio suave de água correndo na pia (textura filtrada e discreta sob a narração, 3.5 s)."""
    dur = 3.50
    n = int(SR * dur)
    t = np.arange(n) / SR
    rng = np.random.default_rng(1002)
    raw_l = rng.normal(0, 1, n)
    raw_r = rng.normal(0, 1, n)
    # Banda d'água limpa (900 Hz - 4.6 kHz) com leve modulação orgânica
    w_l = lowpass_1pole(raw_l, 4600.0) - lowpass_1pole(raw_l, 900.0)
    w_r = lowpass_1pole(raw_r, 4300.0) - lowpass_1pole(raw_r, 950.0)
    mod = 0.78 + 0.14 * np.sin(2 * np.pi * 3.1 * t) + 0.08 * np.sin(2 * np.pi * 7.4 * t)
    env = np.clip(t / 0.35, 0.0, 1.0) * np.clip((dur - t) / 0.45, 0.0, 1.0)
    save_wav_stereo(SFX_DIR / "vl01_faucet_water_soft.wav", w_l * mod * env, w_r * mod * env, peak=0.55)


def synth_screen_tap_click() -> None:
    """Toque seco em tela de vidro + estalo háptico sutil ('clique no botão:')."""
    dur = 0.18
    n = int(SR * dur)
    t = np.arange(n) / SR
    rng = np.random.default_rng(1003)
    glass = (
        0.72 * np.sin(2 * np.pi * 1620.0 * t) * np.exp(-t / 0.008)
        + 0.45 * np.sin(2 * np.pi * 740.0 * t) * np.exp(-t / 0.014)
        + 0.38 * np.sin(2 * np.pi * 320.0 * t) * np.exp(-t / 0.018)
    )
    tick = rng.normal(0, 0.75, n) * np.exp(-t / 0.0028)
    sig = glass + tick * 0.52
    save_wav_stereo(SFX_DIR / "vl01_screen_tap_click.wav", sig, sig * 0.95, peak=0.88)


def synth_compass_lock_metal() -> None:
    """Trava metálica seca de agulha de latão parando bruscamente em 'bússola.'."""
    dur = 0.56
    n = int(SR * dur)
    t = np.arange(n) / SR
    rng = np.random.default_rng(1004)
    # Estalo metálico de pino + ressonância curta de caixa de latão + sub seco
    click = (
        0.65 * np.sin(2 * np.pi * 2480.0 * t) * np.exp(-t / 0.028)
        + 0.42 * np.sin(2 * np.pi * 3890.0 * t) * np.exp(-t / 0.018)
        + 0.50 * np.sin(2 * np.pi * 620.0 * t) * np.exp(-t / 0.045)
        + rng.normal(0, 0.6, n) * np.exp(-t / 0.004)
    )
    sub = np.sin(2 * np.pi * (86.0 * np.exp(-t * 7.5) + 40.0) * t) * np.exp(-t / 0.14) * 0.68
    sig_l = click * 0.78 + sub
    sig_r = click * 0.72 + sub
    save_wav_stereo(SFX_DIR / "vl01_compass_lock_metal.wav", sig_l, sig_r, peak=0.90)


def synth_bgm_g_a1_a2a_a2b_a2c_a3() -> None:
    """BGM contínua de 381.2 s preservando 0-324.4 s intactos, seguindo tensa até o CORTE SECO
    obrigatório em 'hostil.' (350.22 s), 1.20 s de SILÊNCIO ABSOLUTO (350.25-351.45 s), e retornando
    com drone quente harmônico em C maior / Am9 + piano solo minimalista caloroso (351.45-381.2 s)."""
    # Reaproveita o trecho 0..325.5 s já gerado em vl01_bgm_g_a1_a2a_a2b_a2c.wav para 100% de fidelidade!
    prev_path = BGM_DIR / "vl01_bgm_g_a1_a2a_a2b_a2c.wav"
    with wave.open(str(prev_path), "rb") as wf:
        prev_frames = wf.readframes(wf.getnframes())
    prev_i16 = np.frombuffer(prev_frames, dtype=np.int16).reshape(-1, 2).astype(np.float64) / 32767.0

    dur = 381.2
    n = int(SR * dur)
    t = np.arange(n) / SR
    left = np.zeros(n)
    right = np.zeros(n)

    # Copia 0..324.4 s preservando os blocos aprovados intactos
    copy_n = min(n, int(324.4 * SR), prev_i16.shape[0])
    left[:copy_n] = prev_i16[:copy_n, 0]
    right[:copy_n] = prev_i16[:copy_n, 1]

    # --- PARTE 1 DO ATO 3 (324.40 -> 350.22 s): tensão contida fria em Cm até o corte seco ---
    cut_idx = int(350.22 * SR)
    p1_start = int(324.20 * SR)
    t_p1 = t[p1_start:cut_idx]
    fade_in_p1 = np.clip((t_p1 - 324.20) / 0.40, 0.0, 1.0)
    # Pad frio + tensão crescente até 350.22 s
    swell_p1 = 0.72 + 0.32 * np.clip((t_p1 - 324.4) / 25.0, 0.0, 1.0)
    p1_l = (
        0.18 * np.sin(2 * np.pi * 65.41 * t_p1)
        + 0.10 * np.sin(2 * np.pi * 98.00 * t_p1)
        + 0.065 * np.sin(2 * np.pi * 155.56 * t_p1)
        + 0.045 * np.sin(2 * np.pi * 233.08 * t_p1)
    ) * fade_in_p1 * swell_p1
    p1_r = (
        0.18 * np.sin(2 * np.pi * 65.41 * t_p1 + 0.2)
        + 0.10 * np.sin(2 * np.pi * 98.00 * t_p1 - 0.18)
        + 0.065 * np.sin(2 * np.pi * 146.83 * t_p1)
        + 0.045 * np.sin(2 * np.pi * 261.63 * t_p1)
    ) * fade_in_p1 * swell_p1

    # Crossfade suave na emenda 324.2 -> 324.6 s
    left[p1_start:cut_idx] = left[p1_start:cut_idx] * (1.0 - fade_in_p1) + p1_l
    right[p1_start:cut_idx] = right[p1_start:cut_idx] * (1.0 - fade_in_p1) + p1_r

    # Notas esparsas tensas em Cm na Parte 1 (325.2 -> 348.0 s)
    p1_notes = [
        (325.4, 261.63, 0.48, -0.15), (328.6, 311.13, 0.44, 0.16),
        (331.4, 293.66, 0.46, -0.12), (334.8, 311.13, 0.50, 0.18),
        (338.2, 349.23, 0.52, -0.14), (341.8, 311.13, 0.48, 0.14),
        (345.4, 293.66, 0.46, -0.10), (348.2, 261.63, 0.42, 0.08),
    ]
    for st_sec, f, vel, pan in p1_notes:
        note = felt_piano_note(f, 2.4, vel=vel)
        idx = int(st_sec * SR)
        end = min(cut_idx, idx + note.size)
        if end > idx:
            left[idx:end] += note[:end - idx] * np.sqrt(0.5 * (1.0 - pan))
            right[idx:end] += note[:end - idx] * np.sqrt(0.5 * (1.0 + pan))

    # CORTE SECO REAL EM 350.22 s ("hostil."): fade ultra-curto de 35 ms para ZERO ABSOLUTO!
    cut_fade = int(0.035 * SR)
    ramp_cut = np.linspace(1.0, 0.0, cut_fade)
    left[cut_idx - cut_fade:cut_idx] *= ramp_cut
    right[cut_idx - cut_fade:cut_idx] *= ramp_cut
    # 350.22 -> 351.45 s: SILÊNCIO ABSOLUTO (1.23 s)!

    # --- PARTE 2 DO ATO 3 (351.45 -> 381.2 s): DRONE QUENTE + PIANO SOLO MINIMALISTA EM C MAIOR / Am9 ---
    p2_start = int(351.45 * SR)
    t_p2 = t[p2_start:]
    fade_in_p2 = np.clip((t_p2 - 351.45) / 2.6, 0.0, 1.0)
    amber_lift = 0.70 + 0.35 * np.clip((t_p2 - 360.3) / 6.0, 0.0, 1.0)
    lfo_w = 0.5 + 0.5 * np.sin(2 * np.pi * (t_p2 - 351.45) / 14.0)

    # Drone quente e acolhedor em C maior / Am9 (C2=65.41, G2=98.00, E3=164.81, B3=246.94, D4=293.66)
    warm_l = (
        0.22 * np.sin(2 * np.pi * 65.41 * t_p2)
        + 0.14 * np.sin(2 * np.pi * 98.00 * t_p2)
        + 0.10 * np.sin(2 * np.pi * 164.81 * t_p2) * (0.7 + 0.3 * lfo_w)
        + 0.06 * np.sin(2 * np.pi * 246.94 * t_p2) * (0.5 + 0.5 * lfo_w)
    ) * fade_in_p2 * amber_lift
    warm_r = (
        0.22 * np.sin(2 * np.pi * 65.41 * t_p2 + 0.16)
        + 0.14 * np.sin(2 * np.pi * 110.00 * t_p2)  # A2 quente
        + 0.10 * np.sin(2 * np.pi * 164.81 * t_p2 - 0.14) * (0.7 + 0.3 * (1.0 - lfo_w))
        + 0.06 * np.sin(2 * np.pi * 293.66 * t_p2) * (0.5 + 0.5 * (1.0 - lfo_w))
    ) * fade_in_p2 * amber_lift

    left[p2_start:] += warm_l
    right[p2_start:] += warm_r

    # Piano solo minimalista quente (C major / Am9 -> Fmaj7 -> Cmaj9 -> G6)
    warm_piano = [
        (352.2, 261.63, 0.54, -0.14), (353.8, 329.63, 0.48, 0.12), (355.4, 392.00, 0.52, -0.08),
        (357.6, 493.88, 0.50, 0.16),  (360.4, 523.25, 0.60, 0.00),  # entrada do âmbar em "poeira"
        (362.0, 440.00, 0.50, -0.16), (363.6, 392.00, 0.48, 0.14),
        (365.4, 329.63, 0.56, -0.12), (367.2, 392.00, 0.52, 0.16), (369.0, 493.88, 0.54, -0.10),
        (371.2, 523.25, 0.56, 0.12),  (373.6, 440.00, 0.58, -0.14), (375.6, 392.00, 0.54, 0.14),
        (377.4, 329.63, 0.56, -0.08), (379.0, 261.63, 0.60, 0.00),
    ]
    piano_w_l = np.zeros(n)
    piano_w_r = np.zeros(n)
    for st_sec, f, vel, pan in warm_piano:
        note = felt_piano_note(f, 4.2, vel=vel)
        idx = int(st_sec * SR)
        end = min(n, idx + note.size)
        if end > idx:
            piano_w_l[idx:end] += note[:end - idx] * np.sqrt(0.5 * (1.0 - pan))
            piano_w_r[idx:end] += note[:end - idx] * np.sqrt(0.5 * (1.0 + pan))

    # Micro-reverb quente no piano solo
    dl = int(0.24 * SR)
    dr = int(0.32 * SR)
    left[p2_start:] += piano_w_l[p2_start:]
    right[p2_start:] += piano_w_r[p2_start:]
    left[p2_start + dl:] += piano_w_r[p2_start:-dl] * 0.24
    right[p2_start + dr:] += piano_w_l[p2_start:-dr] * 0.24

    fade_end = int(0.15 * SR)
    ramp_end = np.linspace(1.0, 0.0, fade_end)
    left[-fade_end:] *= ramp_end
    right[-fade_end:] *= ramp_end

    save_wav_stereo(BGM_DIR / "vl01_bgm_g_a1_a2a_a2b_a2c_a3.wav", left, right, peak=0.82)


def synth_water_swirl_soft() -> None:
    """Movimento suave de água turva girando dentro de copo de vidro (2.4 s)."""
    dur = 2.40
    n = int(SR * dur)
    t = np.arange(n) / SR
    rng = np.random.default_rng(1101)
    raw = rng.normal(0, 1, n)
    band = lowpass_1pole(raw, 1350.0) - lowpass_1pole(raw, 280.0)
    swirl = 0.55 + 0.45 * np.sin(2 * np.pi * 1.45 * t)
    env = np.clip(t / 0.35, 0.0, 1.0) * np.clip((dur - t) / 0.55, 0.0, 1.0)
    sig_l = band * swirl * env
    sig_r = (lowpass_1pole(rng.normal(0, 1, n), 1250.0) - lowpass_1pole(rng.normal(0, 1, n), 300.0)) * (1.0 - swirl * 0.35) * env
    save_wav_stereo(SFX_DIR / "vl01_water_swirl_soft.wav", sig_l, sig_r, peak=0.58)


def synth_amber_breath_chime() -> None:
    """Respiração harmônica cristalina muito suave para a entrada do âmbar quente ('poeira começa a assentar')."""
    dur = 3.20
    n = int(SR * dur)
    t = np.arange(n) / SR
    env = (1.0 - np.exp(-t / 0.45)) * np.exp(-np.maximum(0.0, t - 0.8) / 1.05)
    sig_l = (
        0.38 * np.sin(2 * np.pi * 523.25 * t)
        + 0.28 * np.sin(2 * np.pi * 659.25 * t)
        + 0.20 * np.sin(2 * np.pi * 783.99 * t)
    ) * env
    sig_r = (
        0.38 * np.sin(2 * np.pi * 523.80 * t)
        + 0.28 * np.sin(2 * np.pi * 659.80 * t)
        + 0.20 * np.sin(2 * np.pi * 987.77 * t)
    ) * env
    save_wav_stereo(SFX_DIR / "vl01_amber_breath_chime.wav", sig_l, sig_r, peak=0.62)


if __name__ == "__main__":
    synth_bgm_silence_tension()
    synth_bgm_g_a1()
    synth_bgm_g_a1_a2a()
    synth_bgm_g_a1_a2a_a2b()
    synth_bgm_g_a1_a2a_a2b_a2c()
    synth_bgm_g_a1_a2a_a2b_a2c_a3()
    synth_button_click()
    synth_electric_zap()
    synth_door_lock()
    synth_clicks_190_burst()
    synth_tick_quiet()
    synth_room_hum()
    synth_paper_dossier()
    synth_data_blip_soft()
    synth_outlier_ping()
    synth_rehook_break()
    synth_phone_vibrate_muffled()
    synth_quill_write_paper()
    synth_whoosh_rehook2()
    synth_light_switch_off()
    synth_dmn_network_hum()
    synth_room_murmur_low()
    synth_rehook3_pulse()
    synth_elevator_door_close()
    synth_faucet_water_soft()
    synth_screen_tap_click()
    synth_compass_lock_metal()
    synth_water_swirl_soft()
    synth_amber_breath_chime()
    print("[synth] Todos os stems custo zero (Gancho + Ato 1 + Ato 2A + Ato 2B + Ato 2C + Ato 3) gerados com sucesso.")
