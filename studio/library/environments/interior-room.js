/**
 * library/environments/interior-room.js
 * Sala interna 2D modular com papel de parede listrado, janela com luz de tarde,
 * quadro decorativo, luminária e mesa em primeiro plano para cenas intimistas.
 */

import { drawLampCone, drawSunRays, roundRectPath } from '../../engine/postfx/masks-and-lights.js';

const OUTLINE = '#262930';

export function drawInteriorRoom(ctx, width, height, t, opts = {}) {
  const {
    wallColor = '#DFD6C7',
    stripeColor = 'rgba(255, 255, 255, 0.22)',
    tableY = height * 0.72,
    showWindow = true,
    showTable = true,
    warmLamp = true,
    timeScale = 1.0,
  } = opts;

  ctx.save();
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  // ---- 1. PAREDE ----
  ctx.fillStyle = wallColor;
  ctx.fillRect(0, 0, width, height);

  ctx.fillStyle = stripeColor;
  for (let sx = 0; sx < width; sx += 44) {
    ctx.fillRect(sx, 0, 18, height);
  }

  // Rodapé / faixa horizontal
  ctx.fillStyle = '#BFB4A2';
  ctx.fillRect(0, tableY - 40, width, 16);
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(0, tableY - 40);
  ctx.lineTo(width, tableY - 40);
  ctx.stroke();

  // ---- 2. JANELA À DIREITA ----
  if (showWindow) {
    const wx = width * 0.56;
    const wy = height * 0.16;
    const ww = 235;
    const wh = 270;

    // Céu dourado lá fora
    const sky = ctx.createLinearGradient(wx, wy, wx, wy + wh);
    sky.addColorStop(0, '#A5D4EE');
    sky.addColorStop(1, '#F7E3B5');
    ctx.fillStyle = sky;
    ctx.fillRect(wx, wy, ww, wh);

    // Moldura branca
    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = 10;
    ctx.strokeRect(wx + 5, wy + 5, ww - 10, wh - 10);
    ctx.beginPath();
    ctx.moveTo(wx + ww * 0.5, wy);
    ctx.lineTo(wx + ww * 0.5, wy + wh);
    ctx.moveTo(wx, wy + wh * 0.52);
    ctx.lineTo(wx + ww, wy + wh * 0.52);
    ctx.stroke();

    // Contorno externo grafite
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 3.5;
    ctx.strokeRect(wx, wy, ww, wh);

    // Cortinas laterais
    ctx.fillStyle = '#B89B82';
    roundRectPath(ctx, wx - 22, wy - 14, 48, wh + 28, 10);
    ctx.fill();
    ctx.stroke();
    roundRectPath(ctx, wx + ww - 26, wy - 14, 48, wh + 28, 10);
    ctx.fill();
    ctx.stroke();

    // Varão
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.moveTo(wx - 34, wy - 16);
    ctx.lineTo(wx + ww + 34, wy - 16);
    ctx.stroke();

    drawSunRays(ctx, width, height, t, { timeScale, alpha: 0.18 });
  }

  // ---- 3. QUADRO NA PAREDE ESQUERDA ----
  const qx = width * 0.11;
  const qy = height * 0.22;
  ctx.fillStyle = '#9C734C';
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 3.5;
  ctx.fillRect(qx, qy, 136, 108);
  ctx.strokeRect(qx, qy, 136, 108);
  ctx.fillStyle = '#C9E5F4';
  ctx.fillRect(qx + 12, qy + 12, 112, 84);
  ctx.strokeRect(qx + 12, qy + 12, 112, 84);
  // Silhueta simples de paisagem no quadro
  ctx.fillStyle = '#7BB868';
  ctx.beginPath();
  ctx.moveTo(qx + 12, qy + 96);
  ctx.quadraticCurveTo(qx + 58, qy + 52, qx + 124, qy + 96);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#F7DA68';
  ctx.beginPath();
  ctx.arc(qx + 96, qy + 36, 12, 0, Math.PI * 2);
  ctx.fill();

  // ---- 4. LUMINÁRIA NO TETO ----
  if (warmLamp) {
    const lx = width * 0.38;
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(lx, 0);
    ctx.lineTo(lx, 125);
    ctx.stroke();

    ctx.fillStyle = '#D9B768';
    ctx.beginPath();
    ctx.moveTo(lx - 48, 155);
    ctx.quadraticCurveTo(lx, 110, lx + 48, 155);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    drawLampCone(ctx, lx, 155, { topRadius: 28, bottomWidth: 360, length: 580, alpha: 0.16 });
  }

  // ---- 5. MESA EM PRIMEIRO PLANO ----
  if (showTable) {
    drawForegroundTable(ctx, width, height, tableY);
  }

  ctx.restore();
}

export function drawForegroundTable(ctx, width, height, tableY) {
  ctx.save();
  // Tampo de madeira quente
  const grad = ctx.createLinearGradient(0, tableY, 0, height);
  grad.addColorStop(0, '#B88456');
  grad.addColorStop(1, '#8C5E39');
  ctx.fillStyle = grad;
  ctx.fillRect(0, tableY, width, height - tableY);

  // Borda superior nítida
  ctx.fillStyle = '#C99567';
  ctx.fillRect(0, tableY, width, 24);
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(0, tableY);
  ctx.lineTo(width, tableY);
  ctx.moveTo(0, tableY + 24);
  ctx.lineTo(width, tableY + 24);
  ctx.stroke();
  ctx.restore();
}
