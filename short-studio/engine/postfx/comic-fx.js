/**
 * engine/postfx/comic-fx.js
 * Sistemas de partículas e micro-efeitos 2D reutilizáveis (todos determinísticos e com timeScale):
 * - Chuva direcional + respingos/poças (com suporte a recorte por linha divisória como em ex 1)
 * - Ondas sonoras concêntricas (ex 2)
 * - Linhas de impacto / choque HQ (ex 2)
 * - Zzz de sono, ?, estrelinhas / tontura, confete, bokeh luminoso e gota de suor/chuva
 */

import { createRng, resolveEntityTime } from '../core/timeline.js';
import { sampleCurve } from '../core/easing.js';

/**
 * Chuva direcional com respingos ovais no chão.
 * Suporta xMin / xMax (ex.: chover só do lado esquerdo até a linha amarela) e timeScale (câmera lenta!).
 */
export function drawRain(
  ctx,
  width,
  height,
  t,
  {
    timeScale = 1.0,
    xMin = 0,
    xMax = width,
    yMin = 0,
    yMax = height,
    groundY = height * 0.82,
    count = 65,
    speed = 1150,
    angle = 0.08,
    color = 'rgba(210, 226, 245, 0.58)',
    rippleColor = 'rgba(205, 224, 245, 0.55)',
    seed = 'rain_default',
  } = {}
) {
  const { localTime } = resolveEntityTime(t, timeScale);
  const rng = createRng(seed);
  const spanX = Math.max(10, xMax - xMin);
  const spanY = Math.max(10, yMax - yMin);

  ctx.save();
  ctx.beginPath();
  ctx.rect(xMin, yMin, spanX, spanY);
  ctx.clip();

  ctx.strokeStyle = color;
  ctx.lineCap = 'round';

  for (let i = 0; i < count; i++) {
    const baseX = rng() * (spanX + 120) - 60;
    const baseY = rng() * spanY;
    const dropLen = 22 + rng() * 26;
    const dropSpeed = speed * (0.82 + rng() * 0.38);
    const lw = 1.6 + rng() * 1.4;

    const travel = (baseY + localTime * dropSpeed) % (spanY + dropLen);
    const y = yMin + travel - dropLen;
    const x = xMin + ((baseX - travel * Math.sin(angle)) % spanX + spanX) % spanX;

    ctx.lineWidth = lw;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x - dropLen * Math.sin(angle), y + dropLen);
    ctx.stroke();
  }

  // Respingos elípticos no chão (asfalto/poças)
  const rippleCount = Math.max(6, Math.round(count * 0.16));
  ctx.strokeStyle = rippleColor;
  ctx.lineWidth = 2;
  for (let i = 0; i < rippleCount; i++) {
    const rx = xMin + 20 + rng() * Math.max(10, spanX - 40);
    const ry = groundY + rng() * Math.max(20, yMax - groundY - 20);
    const phaseOffset = rng();
    const cycle = (localTime * 1.7 + phaseOffset) % 1;
    const ease = sampleCurve('easeOutCubic', cycle).value;
    const radX = 5 + ease * 20;
    const radY = 2 + ease * 6;
    ctx.globalAlpha = (1 - cycle) * 0.7;
    ctx.beginPath();
    ctx.ellipse(rx, ry, radX, radY, 0, 0, Math.PI * 2);
    ctx.stroke();
  }

  ctx.restore();
}

/**
 * Ondas sonoras concêntricas expansivas (ex 2).
 */
export function drawSoundWaves(
  ctx,
  x,
  y,
  t,
  { timeScale = 1.0, rings = 3, maxRadius = 260, period = 1.4, color = '#F48FB1', lineWidth = 4 } = {}
) {
  const { localTime } = resolveEntityTime(t, timeScale);
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = lineWidth;

  for (let i = 0; i < rings; i++) {
    const u = ((localTime / period) + i / rings) % 1;
    const eased = sampleCurve('easeOutCubic', u).value;
    const r = 18 + eased * maxRadius;
    ctx.globalAlpha = Math.max(0, (1 - u) * 0.78);
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.restore();
}

/**
 * Linhas radiais de impacto/ação estilo HQ (ex 2 portinhola, choque).
 */
export function drawImpactLines(
  ctx,
  x,
  y,
  t,
  { timeScale = 1.0, count = 8, innerRadius = 38, length = 34, color = '#FFFFFF', stroke = '#262930', period = 0.5 } = {}
) {
  const { localTime } = resolveEntityTime(t, timeScale);
  const u = (localTime % period) / period;
  const pop = sampleCurve('popSubtle', Math.min(1, u * 2)).value;
  const fade = u > 0.65 ? 1 - (u - 0.65) / 0.35 : 1;

  ctx.save();
  ctx.translate(x, y);
  ctx.globalAlpha = Math.max(0, fade);
  ctx.lineCap = 'round';

  for (let i = 0; i < count; i++) {
    const a = (i / count) * Math.PI * 2;
    const r0 = innerRadius * (0.85 + 0.2 * pop);
    const r1 = r0 + length * pop;
    ctx.beginPath();
    ctx.moveTo(Math.cos(a) * r0, Math.sin(a) * r0);
    ctx.lineTo(Math.cos(a) * r1, Math.sin(a) * r1);
    if (stroke) {
      ctx.strokeStyle = stroke;
      ctx.lineWidth = 8;
      ctx.stroke();
    }
    ctx.strokeStyle = color;
    ctx.lineWidth = 4;
    ctx.stroke();
  }
  ctx.restore();
}

/**
 * Letras "Z z Z" flutuando para personagem dormindo (ex 2 / ex 3).
 */
export function drawZzz(ctx, x, y, t, { timeScale = 1.0, color = '#FFFFFF', stroke = '#262930' } = {}) {
  const { localTime } = resolveEntityTime(t, timeScale);
  ctx.save();
  ctx.font = '800 28px "Montserrat", "Fredoka", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.lineJoin = 'round';

  for (let i = 0; i < 3; i++) {
    const u = ((localTime * 0.55) + i / 3) % 1;
    const dx = u * 34 + Math.sin(u * Math.PI * 2) * 8;
    const dy = -u * 78;
    const sc = 0.55 + u * 0.65;
    const alpha = u < 0.15 ? u / 0.15 : u > 0.75 ? (1 - u) / 0.25 : 1;

    ctx.save();
    ctx.translate(x + dx, y + dy);
    ctx.scale(sc, sc);
    ctx.globalAlpha = Math.max(0, alpha);
    ctx.strokeStyle = stroke;
    ctx.lineWidth = 6;
    ctx.strokeText('Z', 0, 0);
    ctx.fillStyle = color;
    ctx.fillText('Z', 0, 0);
    ctx.restore();
  }
  ctx.restore();
}

/**
 * Ponto de interrogação (?) surgindo acima da cabeça com popSubtle.
 */
export function drawQuestionMark(ctx, x, y, localT, { color = '#FFFFFF', stroke = '#262930', size = 46 } = {}) {
  if (localT < 0) return;
  const u = Math.min(1, localT / 0.26);
  const sc = sampleCurve('popSubtle', u).value;
  const sway = Math.sin(localT * 5) * 0.08;

  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(sway);
  ctx.scale(sc, sc);
  ctx.font = `800 ${size}px "Montserrat", "Fredoka", sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.lineJoin = 'round';
  ctx.strokeStyle = stroke;
  ctx.lineWidth = size * 0.18;
  ctx.strokeText('?', 0, 0);
  ctx.fillStyle = color;
  ctx.fillText('?', 0, 0);
  ctx.restore();
}

/**
 * Estrelinhas de brilho / tontura girando em órbita (ex 2 / ex 3).
 */
export function drawOrbitStars(ctx, cx, cy, t, { timeScale = 1.0, rx = 44, ry = 13, count = 3, color = '#F9D849' } = {}) {
  const { localTime } = resolveEntityTime(t, timeScale);
  ctx.save();
  for (let i = 0; i < count; i++) {
    const a = localTime * 3.4 + (i / count) * Math.PI * 2;
    const sx = cx + Math.cos(a) * rx;
    const sy = cy + Math.sin(a) * ry;
    const depth = 0.78 + 0.25 * Math.sin(a);
    drawFivePointStar(ctx, sx, sy, 10 * depth, color, '#262930');
  }
  ctx.restore();
}

function drawFivePointStar(ctx, x, y, r, fill, stroke) {
  ctx.save();
  ctx.translate(x, y);
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const rad = i % 2 === 0 ? r : r * 0.45;
    const a = (i * Math.PI) / 5 - Math.PI / 2;
    if (i === 0) ctx.moveTo(Math.cos(a) * rad, Math.sin(a) * rad);
    else ctx.lineTo(Math.cos(a) * rad, Math.sin(a) * rad);
  }
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.strokeStyle = stroke;
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.restore();
}

/**
 * Confete colorido caindo em comemoração (ex 3).
 */
export function drawConfetti(ctx, width, height, t, { timeScale = 1.0, count = 42, seed = 'confetti' } = {}) {
  const { localTime } = resolveEntityTime(t, timeScale);
  const rng = createRng(seed);
  const colors = ['#E24C3B', '#F5CC38', '#4C8AD6', '#7AC142', '#9B5BC0', '#F78FB3'];

  ctx.save();
  for (let i = 0; i < count; i++) {
    const x0 = rng() * width;
    const y0 = rng() * height;
    const fall = 130 + rng() * 160;
    const sway = 18 + rng() * 26;
    const spin = 2 + rng() * 4;
    const w = 9 + rng() * 8;
    const h = 5 + rng() * 5;
    const color = colors[Math.floor(rng() * colors.length)];

    const y = (y0 + localTime * fall) % (height + 40) - 20;
    const x = x0 + Math.sin(localTime * 2.2 + i) * sway;

    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(localTime * spin + i);
    ctx.fillStyle = color;
    ctx.fillRect(-w * 0.5, -h * 0.5, w, h);
    ctx.restore();
  }
  ctx.restore();
}

/**
 * Partículas luminosas / bokeh suave flutuando (ex 3 escuro / promessa de dedinho).
 */
export function drawBokeh(
  ctx,
  width,
  height,
  t,
  { timeScale = 1.0, count = 24, color = '255, 240, 195', minR = 4, maxR = 26, seed = 'bokeh' } = {}
) {
  const { localTime } = resolveEntityTime(t, timeScale);
  const rng = createRng(seed);

  ctx.save();
  for (let i = 0; i < count; i++) {
    const x0 = rng() * width;
    const y0 = rng() * height;
    const r = minR + rng() * (maxR - minR);
    const vy = 12 + rng() * 28;
    const vx = (rng() - 0.5) * 18;
    const alpha = 0.08 + rng() * 0.22;

    const x = ((x0 + localTime * vx) % (width + r * 2) + (width + r * 2)) % (width + r * 2) - r;
    const y = ((y0 - localTime * vy) % (height + r * 2) + (height + r * 2)) % (height + r * 2) - r;

    ctx.fillStyle = `rgba(${color}, ${(alpha * (0.7 + 0.3 * Math.sin(localTime * 2 + i))).toFixed(3)})`;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

/**
 * Gota de chuva/suor azul-claro com contorno escuro escorrendo (ex 1 reg_001.png).
 */
export function drawSweatDrop(ctx, x, y, t, { timeScale = 1.0, travel = 18, scale = 1.0 } = {}) {
  const { localTime } = resolveEntityTime(t, timeScale);
  const u = (localTime * 0.75) % 1;
  const dy = sampleCurve('easeInQuad', u).value * travel;
  const alpha = u < 0.15 ? u / 0.15 : u > 0.8 ? (1 - u) / 0.2 : 1;

  ctx.save();
  ctx.translate(x, y + dy);
  ctx.scale(scale, scale);
  ctx.globalAlpha = Math.max(0, alpha);
  ctx.beginPath();
  ctx.moveTo(0, -11);
  ctx.quadraticCurveTo(8, 2, 0, 10);
  ctx.quadraticCurveTo(-8, 2, 0, -11);
  ctx.closePath();
  ctx.fillStyle = '#A8D8F8';
  ctx.fill();
  ctx.strokeStyle = '#262930';
  ctx.lineWidth = 2.4;
  ctx.stroke();
  ctx.restore();
}
