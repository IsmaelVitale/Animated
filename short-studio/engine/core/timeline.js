/**
 * engine/core/timeline.js
 * Relógio determinístico (frame -> t), suporte nativo a timeScale por entidade/camada,
 * antecipação de reação (0-3 frames antes da palavra-chave), interpolação por keyframes,
 * PRNG determinístico e sincronia com timestamps de palavras.
 */

import { sampleCurve } from './easing.js';

/**
 * Converte string ou número em seed inteiro determinístico.
 */
export function hashSeed(input) {
  if (typeof input === 'number') return (input * 2654435761) >>> 0;
  let h = 2166136261;
  const s = String(input);
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

/**
 * Gerador pseudo-aleatório determinístico (Mulberry32).
 * Garante que chuva, poças, piscadas e partículas sejam 100% reproduzíveis em qualquer worker.
 */
export function createRng(seed = 1) {
  let a = hashSeed(seed);
  return function next() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Aplica a regra de Antecipação de Reação: desloca um evento visual
 * de 0 a 3 frames ANTES da palavra-chave falada para sincronia cinematográfica.
 */
export function anticipateTime(targetSec, framesBefore = 2, fps = 30) {
  const clampedFrames = Math.max(0, Math.min(3, Number(framesBefore) || 0));
  return Math.max(0, Number(targetSec || 0) - clampedFrames / Math.max(1, fps));
}

/**
 * Calcula tempo local a partir do tempo global usando timeScale constante ou
 * segmentos de timeScale variáveis (ex.: desacelerar de 1.0 para 0.15 em câmera lenta real).
 */
export function resolveEntityTime(globalTime, timeSpec = 1.0) {
  if (typeof timeSpec === 'number') {
    return { localTime: globalTime * timeSpec, localScale: timeSpec };
  }
  if (!timeSpec) {
    return { localTime: globalTime, localScale: 1.0 };
  }
  if (Array.isArray(timeSpec)) {
    if (timeSpec.length === 0) return { localTime: globalTime, localScale: 1.0 };
    const sorted = [...timeSpec].sort((a, b) => a.t - b.t);
    let acc = 0;
    let prevT = 0;
    let prevScale = sorted[0].scale ?? 1.0;

    if (globalTime <= sorted[0].t) {
      return { localTime: globalTime * prevScale, localScale: prevScale };
    }

    for (let i = 0; i < sorted.length; i++) {
      const seg = sorted[i];
      const next = sorted[i + 1];
      const segStart = Math.max(prevT, seg.t);
      const segScale = seg.scale ?? 1.0;

      if (i === 0 && seg.t > 0) {
        const dtPre = Math.min(globalTime, seg.t);
        acc += dtPre * prevScale;
        prevT = dtPre;
      }

      if (!next || globalTime <= next.t) {
        const dt = Math.max(0, globalTime - segStart);
        if (next && seg.smooth) {
          const span = Math.max(next.t - segStart, 1e-4);
          const u = Math.min(1, dt / span);
          const s0 = segScale;
          const s1 = next.scale ?? segScale;
          acc += s0 * dt + 0.5 * (s1 - s0) * dt * u;
          return { localTime: acc, localScale: s0 + (s1 - s0) * u };
        }
        acc += dt * segScale;
        return { localTime: acc, localScale: segScale };
      }

      const span = Math.max(0, next.t - segStart);
      if (seg.smooth) {
        const s1 = next.scale ?? segScale;
        acc += 0.5 * (segScale + s1) * span;
      } else {
        acc += span * segScale;
      }
      prevT = next.t;
      prevScale = next.scale ?? segScale;
    }

    return { localTime: acc, localScale: prevScale };
  }

  const offset = timeSpec.timeOffset ?? 0;
  const spec = timeSpec.timeScale ?? 1.0;
  const shifted = Math.max(0, globalTime - offset);
  return resolveEntityTime(shifted, spec);
}

/**
 * Avalia uma lista de keyframes [{ t, v, ease }] retornando { value, speed }.
 */
export function evalKeyframes(t, keyframes, defaultEase = 'camPanSmooth') {
  if (!keyframes || keyframes.length === 0) return { value: 0, speed: 0 };
  if (keyframes.length === 1 || t <= keyframes[0].t) {
    return { value: keyframes[0].v, speed: 0 };
  }
  const last = keyframes[keyframes.length - 1];
  if (t >= last.t) {
    return { value: last.v, speed: 0 };
  }

  let idx = 0;
  for (let i = 0; i < keyframes.length - 1; i++) {
    if (t >= keyframes[i].t && t <= keyframes[i + 1].t) {
      idx = i;
      break;
    }
  }

  const k0 = keyframes[idx];
  const k1 = keyframes[idx + 1];
  const dt = Math.max(k1.t - k0.t, 1e-6);
  const u = (t - k0.t) / dt;
  const easeName = k1.ease || k0.easeOut || defaultEase;
  const { value: e, speed: eSpeed } = sampleCurve(easeName, u);

  if (typeof k0.v === 'number' && typeof k1.v === 'number') {
    const delta = k1.v - k0.v;
    return {
      value: k0.v + delta * e,
      speed: (delta * eSpeed) / dt,
    };
  }

  const value = {};
  const speed = {};
  for (const key of Object.keys(k0.v)) {
    const a = k0.v[key];
    const b = k1.v[key] ?? a;
    value[key] = a + (b - a) * e;
    speed[key] = ((b - a) * eSpeed) / dt;
  }
  return { value, speed };
}

function normalizeWord(str) {
  return String(str || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '');
}

/**
 * Classe Timeline determinística usada tanto no Preview ao vivo quanto no Render MP4.
 */
export class Timeline {
  constructor({ fps = 30, duration = 60, words = [] } = {}) {
    this.fps = fps;
    this.duration = duration;
    this.totalFrames = Math.max(1, Math.round(duration * fps));
    this.words = words;
  }

  frameToTime(frame) {
    return frame / this.fps;
  }

  timeToFrame(t) {
    return Math.round(t * this.fps);
  }

  /**
   * Retorna o timestamp exato (segundos) de uma palavra no timestamps.json.
   */
  wordTime(matcher, occurrence = 0) {
    if (typeof matcher === 'number') {
      return this.words[matcher]?.start ?? 0;
    }
    const target = normalizeWord(matcher);
    let hits = 0;
    for (const w of this.words) {
      if (normalizeWord(w.word) === target) {
        if (hits === occurrence) return Number(w.start || 0);
        hits++;
      }
    }
    return 0;
  }

  /**
   * Retorna o timestamp de uma palavra antecipado em 0 a 3 frames
   * para trocas de expressão, gestos e reações visuais.
   */
  anticipatedWordTime(matcher, { framesBefore = 2, occurrence = 0 } = {}) {
    const base = this.wordTime(matcher, occurrence);
    return anticipateTime(base, framesBefore, this.fps);
  }

  /**
   * Retorna a palavra falada no instante t.
   */
  activeWordAt(t) {
    for (let i = 0; i < this.words.length; i++) {
      const w = this.words[i];
      if (t >= w.start && t <= w.end) return { index: i, ...w };
    }
    return null;
  }

  /**
   * Helper para resolver o tempo local de qualquer entidade com timeScale.
   */
  entityTime(globalTime, timeScale = 1.0) {
    return resolveEntityTime(globalTime, timeScale);
  }
}
