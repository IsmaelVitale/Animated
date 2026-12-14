/**
 * engine/core/composition.js
 * Helpers obrigatórios de Direção Visual:
 * - Composição em 3 Camadas com paralaxe real + proteção automática de overscan (zero bordas pretas/lavadas)
 * - Movimento secundário garantido em 100% das cenas ("algo sempre se move", respeitando timeScale)
 */

import { resolveEntityTime, createRng } from './timeline.js';
import { drawWithBlur } from '../postfx/masks-and-lights.js';
import { drawBokeh } from '../postfx/comic-fx.js';

/**
 * Compõe uma cena estritamente nas 3 camadas obrigatórias:
 *  1. Fundo (background) com paralaxe reduzida e DoF opcional (overscan automático)
 *  2. Plano Médio (midground) com personagens + props de contexto
 *  3. Primeiro Plano / Pós-FX (foreground + movimento secundário vivo)
 */
export function composeThreeLayers(ctx, width, height, camera, layers = {}) {
  const {
    background = null,
    midground = null,
    foreground = null,
    bgBlurPx = 0,
    bgParallax = 0.35,
    midParallax = 1.0,
    fgParallax = 1.22,
    secondaryLife = null, // ex.: { mood: 'day' | 'night' | 'interior' | 'tension' | 'shadow', intensity: 1.0 }
    t = 0,
    timeScale = 1.0,
  } = layers;

  // ---- CAMADA 1: FUNDO (com overscan seguro para roll/shake/blur) ----
  if (typeof background === 'function') {
    const drawBg = (targetCtx) => {
      if (camera) {
        camera.withLayer(targetCtx, width, height, bgParallax, () => background(targetCtx), {
          safeOverscan: true,
          blurPx: bgBlurPx,
        });
      } else {
        background(targetCtx);
      }
    };
    if (bgBlurPx > 0.2) {
      drawWithBlur(ctx, bgBlurPx, drawBg);
    } else {
      drawBg(ctx);
    }
  }

  // ---- CAMADA 2: PLANO MÉDIO POVOADO (personagens + props de contexto) ----
  if (typeof midground === 'function') {
    if (camera) {
      camera.withLayer(ctx, width, height, midParallax, () => midground(ctx), { safeOverscan: true });
    } else {
      midground(ctx);
    }
  }

  // ---- CAMADA 3: PRIMEIRO PLANO + MOVIMENTO SECUNDÁRIO ----
  if (typeof foreground === 'function') {
    if (camera) {
      camera.withLayer(ctx, width, height, fgParallax, () => foreground(ctx), { safeOverscan: false });
    } else {
      foreground(ctx);
    }
  }

  if (secondaryLife) {
    drawSecondaryLife(ctx, width, height, t, {
      timeScale,
      ...(typeof secondaryLife === 'string' ? { mood: secondaryLife } : secondaryLife),
    });
  }
}

/**
 * Injeta movimento secundário sutil e orgânico em 100% das cenas ("algo sempre se move"),
 * respeitando `timeScale` para funcionar perfeitamente em cenas de câmera lenta.
 */
export function drawSecondaryLife(
  ctx,
  width,
  height,
  t,
  { timeScale = 1.0, mood = 'day', intensity = 1.0, seed = 'secondary_life' } = {}
) {
  const { localTime } = resolveEntityTime(t, timeScale);
  const clamped = Math.max(0, Math.min(2, intensity));
  if (clamped <= 0.01) return;

  ctx.save();

  if (mood === 'day') {
    // Partículas solares sutis + leve shimmer de ar quente no topo
    drawBokeh(ctx, width, height, localTime, {
      count: Math.round(10 * clamped),
      minR: 3,
      maxR: 11,
      color: '255, 246, 205',
      seed: `${seed}_day`,
    });
    const shimmerAlpha = (0.045 + 0.025 * Math.sin(localTime * 1.6)) * clamped;
    const grad = ctx.createLinearGradient(0, 0, width, height * 0.45);
    grad.addColorStop(0, `rgba(255, 248, 210, ${shimmerAlpha.toFixed(3)})`);
    grad.addColorStop(1, 'rgba(255, 248, 210, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, width, height * 0.5);
  } else if (mood === 'night') {
    // Poeira fria azulada + micro-estrelas cintilando no terço superior
    drawBokeh(ctx, width, height, localTime, {
      count: Math.round(12 * clamped),
      minR: 2.5,
      maxR: 9,
      color: '185, 212, 255',
      seed: `${seed}_night`,
    });
    const rng = createRng(`${seed}_stars`);
    for (let i = 0; i < 8; i++) {
      const sx = rng() * width;
      const sy = rng() * height * 0.28;
      const tw = (0.25 + 0.45 * (0.5 + 0.5 * Math.sin(localTime * 2.5 + i * 1.9))) * clamped;
      ctx.fillStyle = `rgba(255, 252, 228, ${Math.min(0.8, tw).toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(sx, sy, 2.2, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (mood === 'interior') {
    // Poeira flutuando em feixe de luz interna
    drawBokeh(ctx, width, height, localTime, {
      count: Math.round(14 * clamped),
      minR: 2.5,
      maxR: 8.5,
      color: '255, 238, 198',
      seed: `${seed}_int`,
    });
  } else if (mood === 'tension') {
    // Vinheta viva respirando lentamente + partículas sutis
    const pulse = (0.24 + 0.07 * Math.sin(localTime * 2.2)) * clamped;
    const cx = width * 0.5;
    const cy = height * 0.5;
    const vig = ctx.createRadialGradient(cx, cy, width * 0.28, cx, cy, Math.hypot(cx, cy));
    vig.addColorStop(0, 'rgba(8, 14, 28, 0)');
    vig.addColorStop(1, `rgba(8, 14, 28, ${Math.min(0.65, pulse).toFixed(3)})`);
    ctx.fillStyle = vig;
    ctx.fillRect(0, 0, width, height);
    drawBokeh(ctx, width, height, localTime, {
      count: Math.round(10 * clamped),
      minR: 3,
      maxR: 12,
      color: '195, 215, 245',
      seed: `${seed}_ten`,
    });
  } else {
    // 'shadow' (padrão suave azulado para câmera lenta)
    drawBokeh(ctx, width, height, localTime, {
      count: Math.round(14 * clamped),
      minR: 3,
      maxR: 13,
      color: '175, 210, 255',
      seed: `${seed}_shd`,
    });
  }

  ctx.restore();
}
