/**
 * library/props/core-props.js
 * Objetos modulares reutilizáveis presentes nos 3 vídeos de referência:
 * - Sol de óculos escuros (ex 1)
 * - Nuvem de tempestade fofa (ex 1 — nuvem pessoal sobre a cabeça)
 * - Balão de pensamento com popSubtle (ex 2 / ex 3)
 * - Cachorrinho base com rabo abanando (ex 1 / ex 2, com timeScale)
 * - Placa "ANDAR 100" / aviso (ex 3)
 * - Célula de porta + mãozinha girando maçaneta para split-screen 2x3 (ex 2)
 */

import { resolveEntityTime } from '../../engine/core/timeline.js';
import { sampleCurve } from '../../engine/core/easing.js';
import { roundRectPath } from '../../engine/postfx/masks-and-lights.js';

const OUTLINE = '#262930';

export function drawCoolSun(ctx, x, y, t, { timeScale = 1.0, scale = 1.0 } = {}) {
  const { localTime } = resolveEntityTime(t, timeScale);
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);

  // Raios pulsantes
  ctx.save();
  ctx.rotate(localTime * 0.18);
  ctx.strokeStyle = '#F7DC59';
  ctx.lineWidth = 8;
  ctx.lineCap = 'round';
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    const pulse = 1 + 0.08 * Math.sin(localTime * 3 + i);
    ctx.beginPath();
    ctx.moveTo(Math.cos(a) * 62, Math.sin(a) * 62);
    ctx.lineTo(Math.cos(a) * 90 * pulse, Math.sin(a) * 90 * pulse);
    ctx.stroke();
  }
  ctx.restore();

  // Disco solar
  ctx.beginPath();
  ctx.arc(0, 0, 52, 0, Math.PI * 2);
  ctx.fillStyle = '#F9D849';
  ctx.fill();
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 3.5;
  ctx.stroke();

  // Óculos escuros
  ctx.fillStyle = '#1E222B';
  ctx.fillRect(-34, -14, 68, 7);
  roundRectPath(ctx, -32, -12, 28, 19, 5);
  ctx.fill();
  roundRectPath(ctx, 4, -12, 28, 19, 5);
  ctx.fill();

  // Sorriso
  ctx.beginPath();
  ctx.arc(0, 12, 14, 0.15 * Math.PI, 0.85 * Math.PI);
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 3.5;
  ctx.stroke();

  ctx.restore();
}

/**
 * Sol cinematográfico limpo (sem carinha nem óculos) — disco quente + halo radiante suave + raios sutis.
 * Ideal para dramas, storytelling cinematográfico e cenas com iluminação harmônica.
 */
export function drawCinematicSun(ctx, x, y, t, { timeScale = 1.0, scale = 1.0, warmth = 0 } = {}) {
  const { localTime } = resolveEntityTime(t, timeScale);
  const pulse = 1 + 0.04 * Math.sin(localTime * 1.8);

  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);

  // Halo atmosférico amplo
  const outerHalo = ctx.createRadialGradient(0, 0, 32, 0, 0, 145 * pulse);
  outerHalo.addColorStop(0, warmth > 0.4 ? 'rgba(255, 210, 120, 0.58)' : 'rgba(255, 240, 168, 0.55)');
  outerHalo.addColorStop(0.5, warmth > 0.4 ? 'rgba(255, 175, 86, 0.22)' : 'rgba(255, 232, 140, 0.20)');
  outerHalo.addColorStop(1, 'rgba(255, 224, 120, 0)');
  ctx.fillStyle = outerHalo;
  ctx.beginPath();
  ctx.arc(0, 0, 145 * pulse, 0, Math.PI * 2);
  ctx.fill();

  // Raios suaves rotacionando lentamente (sem contorno pesado)
  ctx.save();
  ctx.rotate(localTime * 0.09);
  ctx.strokeStyle = warmth > 0.4 ? 'rgba(255, 206, 118, 0.48)' : 'rgba(255, 236, 146, 0.55)';
  ctx.lineWidth = 6;
  ctx.lineCap = 'round';
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    const rOuter = (i % 2 === 0 ? 84 : 72) * pulse;
    ctx.beginPath();
    ctx.moveTo(Math.cos(a) * 56, Math.sin(a) * 56);
    ctx.lineTo(Math.cos(a) * rOuter, Math.sin(a) * rOuter);
    ctx.stroke();
  }
  ctx.restore();

  // Disco solar limpo com gradiente luminoso interno
  const discGrad = ctx.createRadialGradient(-10, -10, 6, 0, 0, 48);
  discGrad.addColorStop(0, '#FFF9D6');
  discGrad.addColorStop(0.7, warmth > 0.4 ? '#F9BD4E' : '#FBE074');
  discGrad.addColorStop(1, warmth > 0.4 ? '#EB963B' : '#F4C944');
  ctx.beginPath();
  ctx.arc(0, 0, 46, 0, Math.PI * 2);
  ctx.fillStyle = discGrad;
  ctx.fill();

  // Contorno sutil quente
  ctx.strokeStyle = 'rgba(218, 162, 52, 0.42)';
  ctx.lineWidth = 2.5;
  ctx.stroke();

  ctx.restore();
}

export function drawStormCloud(ctx, x, y, scale = 1.0, { color = '#535A64' } = {}) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);

  const circles = [
    [-56, 12, 34],
    [-22, -14, 42],
    [24, -10, 38],
    [58, 14, 30],
    [0, 22, 36],
  ];

  // Contorno externo
  ctx.fillStyle = OUTLINE;
  for (const [cx, cy, r] of circles) {
    ctx.beginPath();
    ctx.arc(cx, cy, r + 4, 0, Math.PI * 2);
    ctx.fill();
  }
  // Preenchimento
  ctx.fillStyle = color;
  for (const [cx, cy, r] of circles) {
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fill();
  }
  // Detalhe interno sutil
  ctx.strokeStyle = 'rgba(255,255,255,0.12)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(-20, -14, 28, Math.PI * 1.1, Math.PI * 1.75);
  ctx.stroke();

  ctx.restore();
}

export function drawThoughtBubble(ctx, x, y, w, h, localT, drawInnerFn) {
  if (localT < 0) return;
  const sc = sampleCurve('popSubtle', Math.min(1, localT / 0.28)).value;

  ctx.save();
  ctx.translate(x, y);
  ctx.scale(sc, sc);

  // Bolinhas descendentes
  ctx.fillStyle = '#F7F3E6';
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 3;
  for (const [bx, by, br] of [[-w * 0.18, h * 0.56, 11], [-w * 0.25, h * 0.72, 7]]) {
    ctx.beginPath();
    ctx.arc(bx, by, br, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }

  // Corpo do balão
  roundRectPath(ctx, -w * 0.5, -h * 0.5, w, h, 26);
  ctx.fillStyle = '#F7F3E6';
  ctx.fill();
  ctx.stroke();

  if (drawInnerFn) {
    ctx.save();
    roundRectPath(ctx, -w * 0.5 + 4, -h * 0.5 + 4, w - 8, h - 8, 22);
    ctx.clip();
    drawInnerFn(ctx);
    ctx.restore();
  }
  ctx.restore();
}

export function drawDog(ctx, x, y, scale, t, { timeScale = 1.0, furColor = '#D69E5C', collarColor = '#D94338' } = {}) {
  const { localTime } = resolveEntityTime(t, timeScale);
  const wag = Math.sin(localTime * 11) * 0.38;

  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 3.2;

  // Rabinho abanando
  ctx.save();
  ctx.translate(-36, -34);
  ctx.rotate(-0.6 + wag);
  roundRectPath(ctx, -6, -24, 12, 26, 6);
  ctx.fillStyle = furColor;
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  // Patinhas
  for (const px of [-24, -10, 14, 26]) {
    roundRectPath(ctx, px - 5, -22, 10, 22, 5);
    ctx.fillStyle = furColor;
    ctx.fill();
    ctx.stroke();
  }

  // Corpo oval
  ctx.beginPath();
  ctx.ellipse(0, -32, 38, 20, -0.1, 0, Math.PI * 2);
  ctx.fillStyle = furColor;
  ctx.fill();
  ctx.stroke();

  // Coleira
  ctx.fillStyle = collarColor;
  ctx.fillRect(18, -46, 12, 20);
  ctx.strokeRect(18, -46, 12, 20);

  // Cabeça
  ctx.beginPath();
  ctx.arc(34, -46, 20, 0, Math.PI * 2);
  ctx.fillStyle = furColor;
  ctx.fill();
  ctx.stroke();

  // Focinho
  ctx.beginPath();
  ctx.ellipse(52, -42, 10, 7, 0, 0, Math.PI * 2);
  ctx.fillStyle = '#F4D8B4';
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(58, -45, 4, 0, Math.PI * 2);
  ctx.fillStyle = OUTLINE;
  ctx.fill();

  // Orelha caída
  ctx.beginPath();
  ctx.ellipse(24, -42, 8, 16, 0.25, 0, Math.PI * 2);
  ctx.fillStyle = '#A8743E';
  ctx.fill();
  ctx.stroke();

  // Olho
  ctx.beginPath();
  ctx.arc(41, -50, 5, 0, Math.PI * 2);
  ctx.fillStyle = '#FFFFFF';
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(42, -50, 2.6, 0, Math.PI * 2);
  ctx.fillStyle = OUTLINE;
  ctx.fill();

  ctx.restore();
}

export function drawWarningSign(ctx, x, y, { title = 'ANDAR 100', subtitle = 'SÓ PESSOAS AUTORIZADAS', w = 290, h = 92 } = {}) {
  ctx.save();
  ctx.translate(x, y);
  roundRectPath(ctx, -w * 0.5, -h * 0.5, w, h, 12);
  ctx.fillStyle = '#F4C63D';
  ctx.fill();
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 4;
  ctx.stroke();

  ctx.fillStyle = '#B8342A';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = '800 34px "Montserrat", sans-serif';
  ctx.fillText(title, 0, -14);
  ctx.font = '800 15px "Montserrat", sans-serif';
  ctx.fillText(subtitle, 0, 22);
  ctx.restore();
}

/**
 * Célula modular para split-screen 2x3 (ex 2 — 6 mãozinhas girando maçanetas).
 */
export function drawDoorPanelCell(
  ctx,
  w,
  h,
  t,
  { timeScale = 1.0, doorColor = '#C9543C', sleeveColor = '#5BA0E0', skinColor = '#8B6244', turnStart = 0.5 } = {}
) {
  const { localTime } = resolveEntityTime(t, timeScale);
  const turnU = Math.min(1, Math.max(0, (localTime - turnStart) / 0.35));
  const turn = sampleCurve('springSnappy', turnU).value;

  ctx.save();
  ctx.fillStyle = doorColor;
  ctx.fillRect(0, 0, w, h);

  // Moldura interna da porta
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 3;
  roundRectPath(ctx, w * 0.12, h * 0.08, w * 0.76, h * 0.36, 8);
  ctx.stroke();

  // Espelho da fechadura
  const hx = w * 0.72;
  const hy = h * 0.68;
  roundRectPath(ctx, hx - 20, hy - 44, 40, 88, 18);
  ctx.fillStyle = '#DFC05B';
  ctx.fill();
  ctx.stroke();

  // Mãozinha segurando a maçaneta
  ctx.save();
  ctx.translate(hx, hy);
  ctx.rotate(-0.35 * turn);

  // Manga entrando pela direita
  ctx.fillStyle = sleeveColor;
  ctx.beginPath();
  ctx.moveTo(0, -16);
  ctx.lineTo(w * 0.45, 22);
  ctx.lineTo(w * 0.45, 58);
  ctx.lineTo(-4, 20);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Punho circular
  ctx.beginPath();
  ctx.arc(-2, 0, 26, 0, Math.PI * 2);
  ctx.fillStyle = skinColor;
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  ctx.restore();
}
