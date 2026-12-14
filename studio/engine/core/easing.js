/**
 * engine/core/easing.js
 * Catálogo de curvas de movimento (Speed Graph: Cubic Bézier com derivada real,
 * molas amortecidas e ciclos procedurais para personagens, câmera e transições).
 */

const clamp01 = (x) => (x < 0 ? 0 : x > 1 ? 1 : x);

/**
 * Cria um avaliador Cubic Bézier de alta precisão que retorna
 * { value, speed }, onde speed = dy/dt (velocidade normalizada do Speed Graph).
 */
export function createCubicBezier(x1, y1, x2, y2) {
  const ax = 3 * x1 - 3 * x2 + 1;
  const bx = 3 * x2 - 6 * x1;
  const cx = 3 * x1;

  const ay = 3 * y1 - 3 * y2 + 1;
  const by = 3 * y2 - 6 * y1;
  const cy = 3 * y1;

  const sampleX = (u) => ((ax * u + bx) * u + cx) * u;
  const sampleY = (u) => ((ay * u + by) * u + cy) * u;
  const sampleDX = (u) => (3 * ax * u + 2 * bx) * u + cx;
  const sampleDY = (u) => (3 * ay * u + 2 * by) * u + cy;

  function solveU(t) {
    let u = t;
    for (let i = 0; i < 6; i++) {
      const err = sampleX(u) - t;
      if (Math.abs(err) < 1e-6) return u;
      const dx = sampleDX(u);
      if (Math.abs(dx) < 1e-6) break;
      u -= err / dx;
      if (u < 0 || u > 1) break;
    }
    let lo = 0;
    let hi = 1;
    u = t;
    for (let i = 0; i < 16; i++) {
      const x = sampleX(u);
      if (Math.abs(x - t) < 1e-6) return u;
      if (t > x) lo = u;
      else hi = u;
      u = 0.5 * (lo + hi);
    }
    return u;
  }

  return function evalBezier(t) {
    if (t <= 0) return { value: 0, speed: 0 };
    if (t >= 1) return { value: 1, speed: 0 };
    const u = solveU(t);
    const value = sampleY(u);
    const dx = Math.max(sampleDX(u), 1e-4);
    const dy = sampleDY(u);
    const speed = Math.min(Math.max(dy / dx, -12), 12);
    return { value, speed };
  };
}

/**
 * Mola física amortecida determinística (solução analítica exata).
 * t está normalizado em [0, 1], mapeado para [0, settleDuration] segundos.
 */
export function createSpring({ stiffness = 320, damping = 24, mass = 1, settleDuration = 0.45 } = {}) {
  const omega0 = Math.sqrt(stiffness / mass);
  const zeta = damping / (2 * Math.sqrt(stiffness * mass));

  return function evalSpring(tNorm) {
    if (tNorm <= 0) return { value: 0, speed: 0 };
    if (tNorm >= 1) return { value: 1, speed: 0 };

    const t = tNorm * settleDuration;
    let value;
    let dValueDt;

    if (zeta < 1) {
      const omegaD = omega0 * Math.sqrt(1 - zeta * zeta);
      const decay = Math.exp(-zeta * omega0 * t);
      const cosT = Math.cos(omegaD * t);
      const sinT = Math.sin(omegaD * t);
      const coeff = (zeta * omega0) / omegaD;
      value = 1 - decay * (cosT + coeff * sinT);
      dValueDt = decay * ((omega0 * omega0) / omegaD) * sinT;
    } else if (Math.abs(zeta - 1) < 1e-5) {
      const decay = Math.exp(-omega0 * t);
      value = 1 - decay * (1 + omega0 * t);
      dValueDt = decay * omega0 * omega0 * t;
    } else {
      const s = omega0 * Math.sqrt(zeta * zeta - 1);
      const r1 = -zeta * omega0 + s;
      const r2 = -zeta * omega0 - s;
      const c1 = r2 / (r2 - r1);
      const c2 = -r1 / (r2 - r1);
      value = 1 - (c1 * Math.exp(r1 * t) + c2 * Math.exp(r2 * t));
      dValueDt = -(c1 * r1 * Math.exp(r1 * t) + c2 * r2 * Math.exp(r2 * t));
    }

    const speed = Math.min(Math.max(dValueDt * settleDuration, -12), 12);
    return { value, speed };
  };
}

/**
 * Curva de flash branco suave (white-out dissolve): sobe rápido até 0.92 e desce suave.
 */
function evalWhiteOut(t) {
  const u = clamp01(t);
  const peak = 0.375; // 0.15s / 0.40s
  if (u < peak) {
    const p = u / peak;
    return { value: 0.92 * p * p, speed: (0.92 * 2 * p) / peak };
  }
  const p = (u - peak) / (1 - peak);
  const inv = 1 - p;
  return { value: 0.92 * inv * inv * inv, speed: (-0.92 * 3 * inv * inv) / (1 - peak) };
}

/**
 * Curva de relâmpago (pulso duplo assimétrico com decaimento exponencial).
 */
function evalLightningFlash(t) {
  const u = clamp01(t);
  if (u <= 0 || u >= 1) return { value: 0, speed: 0 };
  if (u < 0.08) {
    const p = u / 0.08;
    return { value: p, speed: 12 };
  }
  if (u < 0.24) {
    const p = (u - 0.08) / 0.16;
    return { value: 1 - 0.8 * p, speed: -5 };
  }
  if (u < 0.34) {
    const p = (u - 0.24) / 0.10;
    return { value: 0.2 + 0.55 * p, speed: 5.5 };
  }
  const p = (u - 0.34) / 0.66;
  const val = 0.75 * Math.pow(2, -8 * p);
  return { value: val, speed: -val * 5.5 };
}

function evalStep(t) {
  return { value: t >= 1 ? 1 : t > 0 ? 1 : 0, speed: 0 };
}

function evalLinear(t) {
  const u = clamp01(t);
  return { value: u, speed: u > 0 && u < 1 ? 1 : 0 };
}

/**
 * Mapa de avaliadores oficiais do motor.
 */
export const EASING = {
  // Utilitários básicos
  linear: evalLinear,
  easeInQuad: createCubicBezier(0.55, 0.085, 0.68, 0.53),
  easeOutQuad: createCubicBezier(0.25, 0.46, 0.45, 0.94),
  easeOutCubic: createCubicBezier(0.215, 0.61, 0.355, 1),
  easeInOutCubic: createCubicBezier(0.645, 0.045, 0.355, 1),
  easeOutQuart: createCubicBezier(0.25, 1, 0.5, 1),
  easeOutExpo: createCubicBezier(0.16, 1, 0.3, 1),
  easeOutSine: createCubicBezier(0.61, 1, 0.88, 1),

  // Câmera
  camRevealOut: createCubicBezier(0.16, 1, 0.3, 1),
  camPushInSlow: createCubicBezier(0.25, 0.1, 0.25, 1),
  camPanSmooth: createCubicBezier(0.65, 0, 0.35, 1),
  camWhipPan: createCubicBezier(0.86, 0, 0.14, 1),
  camTopDownDrift: createCubicBezier(0.25, 1, 0.5, 1),

  // Personagens e Props
  popSubtle: createCubicBezier(0.34, 1.35, 0.64, 1),
  springSnappy: createSpring({ stiffness: 320, damping: 24, mass: 1, settleDuration: 0.42 }),
  poseSnap: createCubicBezier(0.22, 1, 0.36, 1),
  comicFxPop: createCubicBezier(0.34, 1.35, 0.64, 1),

  // Legendas e Transições
  subtitleCut: evalStep,
  transHardCut: evalStep,
  transWhiteOut: evalWhiteOut,
  transLightningFlash: evalLightningFlash,
};

/**
 * Avalia qualquer curva pelo nome (ou função customizada).
 */
export function sampleCurve(curveNameOrFn, t) {
  if (typeof curveNameOrFn === 'function') {
    const r = curveNameOrFn(t);
    return typeof r === 'number' ? { value: r, speed: 0 } : r;
  }
  const fn = EASING[curveNameOrFn] || EASING.camPanSmooth;
  return fn(t);
}

/**
 * Piscada natural assimétrica (0 = aberto, 1 = fechado).
 * Intervalo irregular determinístico baseado em seed.
 */
export function blinkAmount(t, { seed = 1, minInterval = 2.8, maxInterval = 4.4 } = {}) {
  if (t < 0) return 0;
  let cursor = 0.7 + (((Math.sin(seed * 127.1) * 43758.5453) % 1 + 1) % 1) * 1.4;
  let idx = 0;
  while (cursor + 0.15 < t && idx < 400) {
    const rnd = (((Math.sin((seed + idx * 31.7) * 269.5) * 43758.5453) % 1) + 1) % 1;
    cursor += minInterval + rnd * (maxInterval - minInterval);
    idx++;
  }
  const local = t - cursor;
  if (local < 0 || local > 0.13) return 0;
  if (local < 0.04) return local / 0.04;
  if (local < 0.07) return 1;
  const openU = (local - 0.07) / 0.06;
  return 1 - sampleCurve('easeOutQuad', openU).value;
}

/**
 * Respiração contínua em onda senoidal suave (retorna 0..1).
 */
export function idleBreath(t, period = 2.8) {
  return 0.5 - 0.5 * Math.cos((Math.PI * 2 * t) / Math.max(period, 0.1));
}

/**
 * Ciclo de caminhada leve para personagens cut-out 2D.
 */
export function walkCycle(t, freq = 2.2) {
  const phase = t * freq * Math.PI;
  const bob = Math.abs(Math.sin(phase));
  const tilt = Math.sin(phase) * 0.065; // ~3.7 graus
  const legPhase = Math.sin(phase);
  const armPhase = -Math.sin(phase);
  return { bob, tilt, legPhase, armPhase };
}

/**
 * Arco de pulo com gravidade real + micro squash-and-stretch no pouso.
 * u em [0, 1] cobre decolagem, pico, queda e recuperação do pouso.
 */
export function jumpArc(u) {
  const t = clamp01(u);
  if (t < 0.42) {
    const p = t / 0.42;
    const h = sampleCurve('easeOutQuad', p).value;
    return { y: h, scaleX: 1 - 0.05 * (1 - p), scaleY: 1 + 0.06 * (1 - p) };
  }
  if (t < 0.84) {
    const p = (t - 0.42) / 0.42;
    const h = 1 - sampleCurve('easeInQuad', p).value;
    return { y: h, scaleX: 1 - 0.03 * p, scaleY: 1 + 0.04 * p };
  }
  const p = (t - 0.84) / 0.16;
  const settle = sampleCurve('springSnappy', p).value;
  return {
    y: 0,
    scaleX: 1 + 0.07 * (1 - settle),
    scaleY: 1 - 0.08 * (1 - settle),
  };
}

/**
 * Camera shake determinístico com decaimento exponencial.
 */
export function shakeDecay(t, { amplitude = 10, frequency = 28, decay = 5.5, rotAmplitude = 0.014, seed = 7 } = {}) {
  if (t <= 0) return { x: 0, y: 0, rot: 0 };
  const env = Math.exp(-decay * t);
  if (env < 0.005) return { x: 0, y: 0, rot: 0 };
  const w = Math.PI * 2 * frequency * t;
  const x = amplitude * env * Math.sin(w + seed * 1.7) * Math.cos(w * 0.43 + seed);
  const y = amplitude * env * Math.cos(w * 1.13 + seed * 2.3);
  const rot = rotAmplitude * env * Math.sin(w * 0.87 + seed * 3.1);
  return { x, y, rot };
}

export const SHAKE_PRESETS = {
  shakeMicro: { amplitude: 5, frequency: 34, decay: 9.5, rotAmplitude: 0.006, duration: 0.28 },
  shakeTremor: { amplitude: 13, frequency: 24, decay: 3.2, rotAmplitude: 0.018, duration: 0.9 },
};

/**
 * Metadados estruturados para o simulador visual de Speed Graph no catalogo.html.
 */
export const CURVE_CATALOG = [
  { id: 'camRevealOut', category: 'Câmera', label: 'camRevealOut (Zoom-out revelação)', defaultDuration: 0.55, demoMode: 'zoomOut', description: 'Arrancada imediata com pouso macio (cubic-bezier 0.16, 1, 0.3, 1).' },
  { id: 'camPushInSlow', category: 'Câmera', label: 'camPushInSlow (Push-in dramático)', defaultDuration: 2.4, demoMode: 'zoomIn', description: 'Aproximação contínua e limpa para tensão crescente.' },
  { id: 'camPanSmooth', category: 'Câmera', label: 'camPanSmooth (Pan suave H/V)', defaultDuration: 1.1, demoMode: 'panX', description: 'Curva em sino (~65% influência) para deslocamentos suaves de câmera.' },
  { id: 'camWhipPan', category: 'Câmera', label: 'camWhipPan (Whip-pan + Motion Blur)', defaultDuration: 0.24, demoMode: 'whipX', description: 'Agulha extrema (~86% influência); pico central dirige o blur direcional.' },
  { id: 'camTopDownDrift', category: 'Câmera', label: 'camTopDownDrift (Zoom + rotação aérea)', defaultDuration: 2.2, demoMode: 'topDown', description: 'Desaceleração suave de zoom combinada com rotação constante.' },
  { id: 'popSubtle', category: 'Personagens / Props', label: 'popSubtle (Pop com overshoot sutil)', defaultDuration: 0.28, demoMode: 'pop', description: 'Passa ~7% do alvo e assenta sem ficar caricato (0.34, 1.35, 0.64, 1).' },
  { id: 'springSnappy', category: 'Personagens / Props', label: 'springSnappy (Mola amortecida)', defaultDuration: 0.42, demoMode: 'spring', description: 'Mola física (k=320, d=24) para sustos, portas e gestos vivos.' },
  { id: 'poseSnap', category: 'Personagens / Props', label: 'poseSnap (Troca rápida de pose)', defaultDuration: 0.16, demoMode: 'arm', description: 'EaseOutQuint firme para articulação de braços e sobrancelhas.' },
  { id: 'transWhiteOut', category: 'Transições', label: 'transWhiteOut (White-out dissolve)', defaultDuration: 0.40, demoMode: 'whiteOut', description: 'Flash branco suave entre cenas de imaginação/teoria.' },
  { id: 'transLightningFlash', category: 'Transições', label: 'transLightningFlash (Relâmpago duplo)', defaultDuration: 0.33, demoMode: 'flash', description: 'Pulso duplo assimétrico com decaimento exponencial.' },
  { id: 'subtitleCut', category: 'Legendas', label: 'subtitleCut (Corte seco karaokê)', defaultDuration: 0.25, demoMode: 'step', description: 'Troca instantânea no milissegundo exato da palavra.' },
];
