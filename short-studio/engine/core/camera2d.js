/**
 * engine/core/camera2d.js
 * Câmera 2D com pan X/Y, zoom, rotação/roll dramático, paralaxe por camada,
 * overscan automático contra bordas pretas, direção anti-estática (máx. 4 frames parados),
 * camera shake com decaimento e directional motion blur guiado pela velocidade real.
 */

import { evalKeyframes } from './timeline.js';
import { sampleCurve, shakeDecay, SHAKE_PRESETS } from './easing.js';

/**
 * Presets nomeados de enquadramento para alternância real de planos (look-check valida variação).
 */
export const SHOT_FRAMINGS = {
  wide: { id: 'wide', label: 'Plano Aberto', baseZoom: 1.0 },
  medium: { id: 'medium', label: 'Plano Médio', baseZoom: 1.18 },
  closeup: { id: 'closeup', label: 'Close-Up', baseZoom: 1.48 },
  insert: { id: 'insert', label: 'Inserto de Objeto', baseZoom: 1.25 },
  topDown: { id: 'topDown', label: 'Vista Aérea (Top-Down)', baseZoom: 1.08 },
};

/**
 * Calcula a compensação mínima exata de escala (overscan) para impedir cantos pretos
 * ou bordas lavadas no quadro 9:16 quando houver roll/rotação, shake ou blur de fundo.
 */
export function computeSafeOverscanScale(width, height, { rotation = 0, shakeX = 0, shakeY = 0, blurPx = 0 } = {}) {
  const w = Math.max(1, width);
  const h = Math.max(1, height);
  const absRot = Math.abs(rotation);

  let rotScale = 1.0;
  if (absRot > 1e-4) {
    const aspect = Math.max(w / h, h / w);
    rotScale = Math.cos(absRot) + aspect * Math.sin(absRot);
  }

  let shakeScale = 1.0;
  if (Math.abs(shakeX) > 0.1 || Math.abs(shakeY) > 0.1) {
    shakeScale = Math.max(1 + (2 * Math.abs(shakeX)) / w, 1 + (2 * Math.abs(shakeY)) / h);
  }

  let blurScale = 1.0;
  if (blurPx > 0.2) {
    blurScale = 1 + (blurPx * 4.5) / Math.min(w, h);
  }

  const combined = rotScale * shakeScale * blurScale;
  return combined > 1.0001 ? combined + 0.01 : 1.0;
}

export class Camera2D {
  constructor({ x = 0, y = 0, zoom = 1, rotation = 0 } = {}) {
    this.x = x;
    this.y = y;
    this.zoom = zoom;
    this.rotation = rotation;
    this.vx = 0;
    this.vy = 0;
    this.vZoom = 0;
    this.shakeX = 0;
    this.shakeY = 0;
    this.shakeRot = 0;
  }

  reset() {
    this.x = 0;
    this.y = 0;
    this.zoom = 1;
    this.rotation = 0;
    this.vx = 0;
    this.vy = 0;
    this.vZoom = 0;
    this.shakeX = 0;
    this.shakeY = 0;
    this.shakeRot = 0;
  }

  /**
   * Avalia trilhas de keyframes de câmera e shakes no instante t.
   * tracks: { x?: Kf[], y?: Kf[], zoom?: Kf[], rotation?: Kf[], shakes?: [{ t, preset?, amplitude?, ... }] }
   */
  evaluate(t, tracks = {}) {
    if (tracks.x) {
      const r = evalKeyframes(t, tracks.x, 'camPanSmooth');
      this.x = r.value;
      this.vx = r.speed;
    } else {
      this.vx = 0;
    }
    if (tracks.y) {
      const r = evalKeyframes(t, tracks.y, 'camPanSmooth');
      this.y = r.value;
      this.vy = r.speed;
    } else {
      this.vy = 0;
    }
    if (tracks.zoom) {
      const r = evalKeyframes(t, tracks.zoom, 'camRevealOut');
      this.zoom = r.value;
      this.vZoom = r.speed;
    } else {
      this.vZoom = 0;
    }
    if (tracks.rotation) {
      const r = evalKeyframes(t, tracks.rotation, 'linear');
      this.rotation = r.value;
    }

    this.shakeX = 0;
    this.shakeY = 0;
    this.shakeRot = 0;
    if (tracks.shakes) {
      for (const sh of tracks.shakes) {
        const dt = t - sh.t;
        if (dt >= 0) {
          const base = sh.preset ? SHAKE_PRESETS[sh.preset] || {} : {};
          const s = shakeDecay(dt, { ...base, ...sh });
          this.shakeX += s.x;
          this.shakeY += s.y;
          this.shakeRot += s.rot;
        }
      }
    }
    return this;
  }

  /**
   * Helper Anti-Estática: garante movimento contínuo (nenhum plano congelado > 4 frames)
   * com suporte a pushIn/pullOut, pan H/V, topDownDrift, roll dramático (3°-5°) e
   * impact shake curto (~7 frames = 0.233s) acoplado ao easing.js.
   */
  applyAntiStaticMotion(localT, duration, opts = {}) {
    const {
      mode = 'pushIn', // 'pushIn' | 'pullOut' | 'revealOut' | 'panH' | 'panV' | 'topDownDrift' | 'dramaticRoll'
      baseZoom = 1.0,
      zoomDelta = 0.12,
      panDistance = 72,
      direction = 1,
      rollDeg = 0, // ex.: 3.5 a 5.0 graus em clímax
      impactAt = null, // número (segundos locais) ou array de timestamps p/ shake de ~7 frames
      impactAmplitude = 8.5,
      baseX = 0,
      baseY = 0,
    } = opts;

    const dur = Math.max(0.15, duration || 2.5);
    const u = Math.min(1, Math.max(0, localT / dur));

    this.x = baseX;
    this.y = baseY;
    this.zoom = baseZoom;
    this.rotation = 0;
    this.shakeX = 0;
    this.shakeY = 0;
    this.shakeRot = 0;

    if (mode === 'pushIn') {
      const e = sampleCurve('camPushInSlow', u).value;
      this.zoom = baseZoom + zoomDelta * e;
      this.y = baseY - 14 * e;
    } else if (mode === 'pullOut') {
      const e = sampleCurve('camPushInSlow', u).value;
      this.zoom = baseZoom + zoomDelta * (1 - e);
    } else if (mode === 'revealOut') {
      const rev = sampleCurve('camRevealOut', Math.min(1, localT / Math.min(dur, 0.65))).value;
      const tail = sampleCurve('camPushInSlow', u).value;
      this.zoom = baseZoom + 0.32 * (1 - rev) + 0.05 * tail;
    } else if (mode === 'panH') {
      const e = sampleCurve('camPanSmooth', u).value;
      this.zoom = Math.max(baseZoom, 1.08);
      this.x = baseX + direction * panDistance * (e - 0.5);
    } else if (mode === 'panV') {
      const e = sampleCurve('camPanSmooth', u).value;
      this.zoom = Math.max(baseZoom, 1.08);
      this.y = baseY + direction * panDistance * (e - 0.5);
    } else if (mode === 'topDownDrift') {
      const e = sampleCurve('camTopDownDrift', u).value;
      this.zoom = baseZoom + zoomDelta * e;
      this.rotation = direction * ((rollDeg || 3.2) * Math.PI / 180) * (e - 0.5);
    } else if (mode === 'dramaticRoll') {
      const e = sampleCurve('camPushInSlow', u).value;
      const deg = rollDeg || 4.0;
      this.zoom = baseZoom + Math.max(zoomDelta, 0.10) * e;
      this.rotation = direction * (deg * Math.PI / 180) * e;
    }

    // Roll extra opcional combinável com qualquer modo
    if (rollDeg && mode !== 'dramaticRoll' && mode !== 'topDownDrift') {
      const e = sampleCurve('camPushInSlow', u).value;
      this.rotation += direction * (rollDeg * Math.PI / 180) * e;
    }

    // Shake de impacto curto (~7 frames @ 30fps = 0.233s)
    const impacts = Array.isArray(impactAt) ? impactAt : (typeof impactAt === 'number' ? [impactAt] : []);
    for (let i = 0; i < impacts.length; i++) {
      const dt = localT - impacts[i];
      if (dt >= 0 && dt <= 0.30) {
        const s = shakeDecay(dt, {
          amplitude: impactAmplitude,
          frequency: 36,
          decay: 11.5,
          rotAmplitude: 0.011,
          seed: 13 + i * 7,
        });
        this.shakeX += s.x;
        this.shakeY += s.y;
        this.shakeRot += s.rot;
      }
    }

    return this;
  }

  /**
   * Aplica a transformação de câmera em torno do centro do canvas,
   * respeitando paralaxe e compensando automaticamente overscan contra bordas pretas.
   */
  applyLayer(ctx, width, height, parallax = 1.0, { safeOverscan = true, blurPx = 0 } = {}) {
    const cx = width * 0.5;
    const cy = height * 0.5;
    const totalRot = this.rotation + this.shakeRot;
    const effShakeX = this.shakeX * parallax;
    const effShakeY = this.shakeY * parallax;

    let effZoom = 1 + (this.zoom - 1) * (0.25 + 0.75 * parallax);
    if (safeOverscan) {
      const overscan = computeSafeOverscanScale(width, height, {
        rotation: totalRot,
        shakeX: effShakeX,
        shakeY: effShakeY,
        blurPx,
      });
      effZoom = Math.max(effZoom, overscan);
      if (Math.abs(totalRot) > 1e-4 && this.zoom > 1) {
        effZoom = Math.max(effZoom, this.zoom * computeSafeOverscanScale(width, height, { rotation: totalRot }));
      }
    }

    ctx.translate(cx + effShakeX, cy + effShakeY);
    if (totalRot !== 0) {
      ctx.rotate(totalRot);
    }
    ctx.scale(effZoom, effZoom);
    ctx.translate(-cx - this.x * parallax, -cy - this.y * parallax);
  }

  /**
   * Executa drawFn dentro do espaço transformado da câmera.
   */
  withLayer(ctx, width, height, parallax, drawFn, opts = {}) {
    ctx.save();
    this.applyLayer(ctx, width, height, parallax, opts);
    drawFn(ctx);
    ctx.restore();
  }

  /**
   * Calcula a intensidade de motion blur direcional (em px) a partir da velocidade real.
   */
  getMotionBlur(strength = 0.018, maxPx = 46) {
    const bx = Math.min(maxPx, Math.abs(this.vx) * strength);
    const by = Math.min(maxPx, Math.abs(this.vy) * strength);
    return {
      blurX: bx < 1.5 ? 0 : bx,
      blurY: by < 1.5 ? 0 : by,
    };
  }
}

/**
 * Aplica motion blur direcional 2D multi-amostra sobre uma imagem/canvas fonte.
 * Produz o efeito exato de whip-pan horizontal ou vertical visto nos 3 vídeos.
 */
export function drawDirectionalBlur(ctx, sourceCanvas, dx, dy, blurX = 0, blurY = 0, samples = 9) {
  const mag = Math.hypot(blurX, blurY);
  if (mag < 1.5) {
    ctx.drawImage(sourceCanvas, dx, dy);
    return;
  }

  const count = Math.max(3, samples | 1);
  const half = (count - 1) / 2;
  ctx.save();
  for (let i = 0; i < count; i++) {
    const norm = (i - half) / half; // -1 .. +1
    const ox = norm * blurX;
    const oy = norm * blurY;
    const weight = Math.exp(-norm * norm * 1.4);
    ctx.globalAlpha = i === 0 ? 1 : Math.min(0.65, (weight / count) * 2.2);
    ctx.drawImage(sourceCanvas, dx + ox, dy + oy);
  }
  ctx.restore();
}
