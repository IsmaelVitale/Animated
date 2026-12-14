/**
 * engine/core/scene-runner.js
 * Orquestrador determinístico de cenas com suporte a transições:
 * - hardCut (corte seco)
 * - whipPanH / whipPanV (com directional blur dirigido pela derivada do Speed Graph)
 * - whiteOut (white-out dissolve para cenas de imaginação)
 * - lightningFlash (pulso duplo de relâmpago)
 */

import { sampleCurve } from './easing.js';
import { drawDirectionalBlur } from './camera2d.js';

export class SceneRunner {
  constructor(width, height, scenes = []) {
    this.width = width;
    this.height = height;
    this.scenes = scenes;
    this._bufA = null;
    this._bufB = null;
  }

  _ensureBuffers() {
    if (!this._bufA) {
      this._bufA = document.createElement('canvas');
      this._bufA.width = this.width;
      this._bufA.height = this.height;
      this._bufB = document.createElement('canvas');
      this._bufB.width = this.width;
      this._bufB.height = this.height;
    } else if (this._bufA.width !== this.width || this._bufA.height !== this.height) {
      this._bufA.width = this.width;
      this._bufA.height = this.height;
      this._bufB.width = this.width;
      this._bufB.height = this.height;
    }
  }

  render(ctx, t, sharedState = {}) {
    const idx = this.scenes.findIndex((s) => t >= s.start && t < s.end);
    const activeIndex = idx >= 0 ? idx : this.scenes.length - 1;
    const scene = this.scenes[activeIndex];
    if (!scene) return;

    const prevScene = activeIndex > 0 ? this.scenes[activeIndex - 1] : null;
    const tr = scene.transitionIn;
    const localT = t - scene.start;

    if (!tr || tr.type === 'hardCut' || !prevScene || localT >= (tr.duration ?? 0.24)) {
      scene.render(ctx, {
        ...sharedState,
        totalDuration: sharedState.duration,
        width: this.width,
        height: this.height,
        t,
        localT,
        duration: scene.end - scene.start,
      });
      return;
    }

    const dur = Math.max(tr.duration ?? 0.24, 0.05);
    const u = Math.min(1, Math.max(0, localT / dur));

    if (tr.type === 'whipPanH' || tr.type === 'whipPanV') {
      this._ensureBuffers();
      const ctxA = this._bufA.getContext('2d');
      const ctxB = this._bufB.getContext('2d');
      ctxA.clearRect(0, 0, this.width, this.height);
      ctxB.clearRect(0, 0, this.width, this.height);

      prevScene.render(ctxA, {
        ...sharedState,
        totalDuration: sharedState.duration,
        width: this.width,
        height: this.height,
        t,
        localT: t - prevScene.start,
        duration: prevScene.end - prevScene.start,
      });
      scene.render(ctxB, {
        ...sharedState,
        totalDuration: sharedState.duration,
        width: this.width,
        height: this.height,
        t,
        localT,
        duration: scene.end - scene.start,
      });

      const { value, speed } = sampleCurve('camWhipPan', u);
      const dir = tr.direction ?? -1; // -1 = entra pela direita/baixo; +1 = entra pela esquerda/cima
      const blurStrength = Math.min(68, Math.abs(speed) * (tr.blurGain ?? 16));

      ctx.save();
      ctx.clearRect(0, 0, this.width, this.height);
      if (tr.type === 'whipPanH') {
        const offsetA = dir * value * this.width;
        const offsetB = offsetA - dir * this.width;
        drawDirectionalBlur(ctx, this._bufA, offsetA, 0, blurStrength, 0, 9);
        drawDirectionalBlur(ctx, this._bufB, offsetB, 0, blurStrength, 0, 9);
      } else {
        const offsetA = dir * value * this.height;
        const offsetB = offsetA - dir * this.height;
        drawDirectionalBlur(ctx, this._bufA, 0, offsetA, 0, blurStrength, 9);
        drawDirectionalBlur(ctx, this._bufB, 0, offsetB, 0, blurStrength, 9);
      }
      ctx.restore();
      return;
    }

    if (tr.type === 'whiteOut') {
      const peak = 0.375;
      const targetScene = u < peak ? prevScene : scene;
      targetScene.render(ctx, {
        ...sharedState,
        totalDuration: sharedState.duration,
        width: this.width,
        height: this.height,
        t,
        localT: t - targetScene.start,
        duration: targetScene.end - targetScene.start,
      });
      const alpha = sampleCurve('transWhiteOut', u).value;
      ctx.save();
      ctx.fillStyle = `rgba(255, 255, 255, ${alpha.toFixed(3)})`;
      ctx.fillRect(0, 0, this.width, this.height);
      ctx.restore();
      return;
    }

    if (tr.type === 'lightningFlash') {
      scene.render(ctx, {
        ...sharedState,
        totalDuration: sharedState.duration,
        width: this.width,
        height: this.height,
        t,
        localT,
        duration: scene.end - scene.start,
      });
      const alpha = sampleCurve('transLightningFlash', u).value * 0.85;
      ctx.save();
      ctx.fillStyle = `rgba(255, 252, 232, ${alpha.toFixed(3)})`;
      ctx.fillRect(0, 0, this.width, this.height);
      ctx.restore();
    }
  }
}
