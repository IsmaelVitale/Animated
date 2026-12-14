/**
 * library/environments/dark-corridor.js
 * Dois cenários dramáticos de ex 3:
 * - mode: 'shaft' (poço escuro com escada amarela, placa luminosa / número gigante "70", sirene e bokeh)
 * - mode: 'windowBacklit' (janela panorâmica gigante em contraluz branco + piso espelhado)
 */

import { resolveEntityTime } from '../../engine/core/timeline.js';
import { drawSirenHalo, roundRectPath } from '../../engine/postfx/masks-and-lights.js';
import { drawBokeh } from '../../engine/postfx/comic-fx.js';

const OUTLINE = '#262930';

export function drawDarkCorridor(ctx, width, height, t, opts = {}) {
  const {
    mode = 'shaft', // 'shaft' | 'windowBacklit'
    timeScale = 1.0,
    floorLabel = '70',
    showSiren = true,
    sirenColor = '235, 58, 58',
    ladderScrollY = 0,
  } = opts;

  if (mode === 'windowBacklit') {
    drawBacklitWindowRoom(ctx, width, height);
    return;
  }

  const { localTime } = resolveEntityTime(t, timeScale);
  ctx.save();
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  // Fundo escuro industrial
  const bg = ctx.createLinearGradient(0, 0, 0, height);
  bg.addColorStop(0, '#232832');
  bg.addColorStop(0.5, '#303744');
  bg.addColorStop(1, '#1E222B');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, width, height);

  // Vigas horizontais metálicas com rebites
  for (const vy of [height * 0.22, height * 0.78]) {
    ctx.fillStyle = '#1E232D';
    ctx.fillRect(0, vy, width, 42);
    ctx.strokeStyle = '#141820';
    ctx.lineWidth = 3;
    ctx.strokeRect(0, vy, width, 42);
    ctx.fillStyle = '#4B5364';
    for (let rx = 38; rx < width; rx += 92) {
      ctx.beginPath();
      ctx.arc(rx, vy + 21, 5, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Faixa amarela horizontal de segurança
  ctx.fillStyle = '#D9B12E';
  ctx.fillRect(0, height * 0.62, width, 16);

  // Número gigante do andar na parede (ex3_k2_flashlight.png)
  ctx.save();
  ctx.fillStyle = 'rgba(240, 200, 62, 0.20)';
  ctx.beginPath();
  ctx.ellipse(width * 0.72, height * 0.50, 210, 145, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.font = '800 220px "Montserrat", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.lineWidth = 10;
  ctx.strokeStyle = OUTLINE;
  ctx.strokeText(floorLabel, width * 0.72, height * 0.51);
  ctx.fillStyle = '#E8BE3B';
  ctx.fillText(floorLabel, width * 0.72, height * 0.51);
  ctx.restore();

  // Escada vertical metálica amarela à esquerda
  const ladX = width * 0.16;
  const ladW = 164;
  ctx.fillStyle = '#D4A536';
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 3.5;

  // Degraus (suportam scroll contínuo!)
  const rungStep = 44;
  const offset = ((ladderScrollY % rungStep) + rungStep) % rungStep;
  for (let ry = -rungStep + offset; ry < height + rungStep; ry += rungStep) {
    ctx.fillRect(ladX + 10, ry, ladW - 20, 12);
    ctx.strokeRect(ladX + 10, ry, ladW - 20, 12);
  }
  // Trilhos laterais
  ctx.fillRect(ladX, 0, 14, height);
  ctx.strokeRect(ladX, 0, 14, height);
  ctx.fillRect(ladX + ladW - 14, 0, 14, height);
  ctx.strokeRect(ladX + ladW - 14, 0, 14, height);

  // Sirene opcional no topo direito
  if (showSiren) {
    const sx = width * 0.76;
    const sy = height * 0.14;
    drawSirenHalo(ctx, sx, sy, t, { timeScale, radius: 155, color: sirenColor, freq: 1.8 });
    ctx.fillStyle = `rgb(${sirenColor})`;
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(sx, sy, 18, Math.PI, 0);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    roundRectPath(ctx, sx - 24, sy, 48, 12, 4);
    ctx.fillStyle = '#4B5364';
    ctx.fill();
    ctx.stroke();
  }

  // Poeira luminosa suave no escuro
  drawBokeh(ctx, width, height, localTime, { count: 16, minR: 3, maxR: 11, color: '255, 245, 200' });

  ctx.restore();
}

function drawBacklitWindowRoom(ctx, width, height) {
  const floorY = height * 0.66;
  ctx.save();

  // Contraluz intenso da janela panorâmica
  const light = ctx.createLinearGradient(0, 0, 0, floorY);
  light.addColorStop(0, '#DCE7F2');
  light.addColorStop(0.45, '#F8FBFF');
  light.addColorStop(1, '#FFFFFF');
  ctx.fillStyle = light;
  ctx.fillRect(0, 0, width, floorY);

  // Montantes escuros da janela gigante
  ctx.fillStyle = '#1E232C';
  const vCols = [width * 0.24, width * 0.49, width * 0.76];
  for (const vx of vCols) {
    ctx.fillRect(vx - 6, 0, 12, floorY);
  }
  ctx.fillRect(0, height * 0.30, width, 16);
  ctx.fillRect(0, floorY - 12, width, 12);

  // Piso reflexivo cinza-azulado
  const floorGrad = ctx.createLinearGradient(0, floorY, 0, height);
  floorGrad.addColorStop(0, '#B2BDC9');
  floorGrad.addColorStop(0.5, '#95A2B2');
  floorGrad.addColorStop(1, '#798799');
  ctx.fillStyle = floorGrad;
  ctx.fillRect(0, floorY, width, height - floorY);

  // Reflexo sutil dos montantes no piso
  ctx.fillStyle = 'rgba(30, 35, 44, 0.14)';
  for (const vx of vCols) {
    ctx.beginPath();
    ctx.moveTo(vx - 6, floorY);
    ctx.lineTo(vx + 6, floorY);
    ctx.lineTo(vx + (vx - width * 0.5) * 0.25 + 14, height);
    ctx.lineTo(vx + (vx - width * 0.5) * 0.25 - 14, height);
    ctx.closePath();
    ctx.fill();
  }

  ctx.restore();
}
