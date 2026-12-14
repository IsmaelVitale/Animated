/**
 * library/props/timelapse-fx.js
 * Efeitos visuais 2D reutilizáveis para passagens aceleradas de tempo (timelapse):
 * - drawSpeedStreaks2D: vizinhos/carros virando rastros borrados horizontais na calçada
 * - drawTimelapseTree: árvore crescendo e ciclando as 4 estações (verde -> outono -> seca -> florida)
 * - drawFlyingCalendars: cascata acelerada de folhas de calendário voando pela tela
 * - drawClockSpeedBlur: borrão circular dos ponteiros girando em altíssima velocidade
 */

import { createRng, resolveEntityTime } from '../../engine/core/timeline.js';
import { roundRectPath } from '../../engine/postfx/masks-and-lights.js';
import { drawFallingLeaf } from './story-props.js';

const OUTLINE = '#262930';

/**
 * Rastros coloridos horizontais representando pedestres/carros passando em timelapse.
 */
export function drawSpeedStreaks2D(
  ctx,
  width,
  height,
  t,
  { timeScale = 5.0, yMin = height * 0.66, yMax = height * 0.88, count = 14, seed = 'streaks' } = {}
) {
  const { localTime } = resolveEntityTime(t, timeScale);
  const rng = createRng(seed);
  const palette = ['#E24C3B', '#4C8AD6', '#F5CC38', '#9B5BC0', '#58B87E', '#F28A4B', '#EAEFF5'];

  ctx.save();
  for (let i = 0; i < count; i++) {
    const y = yMin + rng() * (yMax - yMin);
    const dir = i % 2 === 0 ? 1 : -1;
    const speed = 420 + rng() * 520;
    const len = 180 + rng() * 240;
    const h = 26 + rng() * 44;
    const color = palette[Math.floor(rng() * palette.length)];
    const x0 = rng() * (width + len * 2);
    const span = width + len * 2;
    const x = (((x0 + dir * localTime * speed) % span) + span) % span - len;

    // Gradiente de motion blur horizontal
    const grad = ctx.createLinearGradient(x, y, x + len, y);
    if (dir > 0) {
      grad.addColorStop(0, 'rgba(255,255,255,0)');
      grad.addColorStop(0.55, color);
      grad.addColorStop(1, 'rgba(255,255,255,0)');
    } else {
      grad.addColorStop(0, 'rgba(255,255,255,0)');
      grad.addColorStop(0.45, color);
      grad.addColorStop(1, 'rgba(255,255,255,0)');
    }

    ctx.globalAlpha = 0.52 + rng() * 0.25;
    ctx.fillStyle = grad;
    roundRectPath(ctx, x, y - h * 0.5, len, h, h * 0.5);
    ctx.fill();

    // Silhueta de cabeça esticada no topo do rastro
    ctx.globalAlpha = 0.42;
    roundRectPath(ctx, x + len * 0.28, y - h * 0.88, len * 0.44, h * 0.42, h * 0.2);
    ctx.fill();
  }
  ctx.restore();
}

/**
 * Árvore em timelapse ciclando crescimento + estações:
 * cycleU em [0..1]: 0.0-0.30 verde cheia -> 0.30-0.55 outono (folhas voando) -> 0.55-0.75 galhos secos -> 0.75-1.0 primavera florida!
 */
export function drawTimelapseTree(ctx, x, groundY, scale, localT, { cycleDuration = 2.6 } = {}) {
  const growth = Math.min(1.22, 0.76 + localT * 0.14);
  const u = ((localT / cycleDuration) % 1 + 1) % 1;

  let leafAlpha = 1;
  let canopyColor = '#4CA64C';
  let accentColor = '#6DC45A';
  let blossoms = false;
  let shedding = 0;

  if (u < 0.28) {
    canopyColor = '#4CA64C';
    accentColor = '#6DC45A';
  } else if (u < 0.54) {
    const p = (u - 0.28) / 0.26;
    canopyColor = '#D97B34';
    accentColor = '#F0A842';
    leafAlpha = 1 - p * 0.75;
    shedding = 1;
  } else if (u < 0.74) {
    leafAlpha = 0.0;
  } else {
    const p = (u - 0.74) / 0.26;
    canopyColor = '#56B856';
    accentColor = '#84D96A';
    leafAlpha = p;
    blossoms = true;
  }

  ctx.save();
  ctx.translate(x, groundY);
  ctx.scale(scale * growth, scale * growth);
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  // Tronco + galhos principais (visíveis mesmo no inverno!)
  ctx.fillStyle = '#7D5236';
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(-22, 0);
  ctx.quadraticCurveTo(-14, -100, -14, -210);
  ctx.lineTo(14, -210);
  ctx.quadraticCurveTo(14, -100, 22, 0);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Galhos
  ctx.strokeStyle = '#7D5236';
  ctx.lineWidth = 14;
  ctx.beginPath();
  ctx.moveTo(0, -155); ctx.lineTo(-68, -228);
  ctx.moveTo(0, -165); ctx.lineTo(72, -234);
  ctx.moveTo(0, -185); ctx.lineTo(-28, -275);
  ctx.moveTo(0, -185); ctx.lineTo(36, -270);
  ctx.stroke();
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 3.5;
  ctx.stroke();

  // Copa folhosa
  if (leafAlpha > 0.02) {
    ctx.save();
    ctx.globalAlpha = leafAlpha;
    const puffs = [[-64, -225, 48], [64, -225, 48], [-38, -275, 52], [40, -272, 52], [0, -305, 56], [0, -235, 54]];
    ctx.fillStyle = OUTLINE;
    for (const [px, py, r] of puffs) {
      ctx.beginPath(); ctx.arc(px, py, r + 4.5, 0, Math.PI * 2); ctx.fill();
    }
    ctx.fillStyle = canopyColor;
    for (const [px, py, r] of puffs) {
      ctx.beginPath(); ctx.arc(px, py, r, 0, Math.PI * 2); ctx.fill();
    }
    ctx.fillStyle = accentColor;
    ctx.beginPath(); ctx.arc(-22, -280, 30, 0, Math.PI * 2); ctx.fill();

    if (blossoms) {
      ctx.fillStyle = '#F7B5CE';
      for (const [fx, fy] of [[-55, -240], [-18, -310], [28, -286], [58, -232], [4, -254]]) {
        ctx.beginPath(); ctx.arc(fx, fy, 8, 0, Math.PI * 2); ctx.fill();
      }
    }
    ctx.restore();
  }

  // Rajada de folhas voando no outono
  if (shedding > 0) {
    const p = (u - 0.28) / 0.26;
    for (let i = 0; i < 9; i++) {
      const lx = -60 + i * 24 + p * (150 + i * 18);
      const ly = -255 + (i % 3) * 30 + p * (170 + (i % 2) * 55);
      drawFallingLeaf(ctx, lx, ly, 0.45, p * 5 + i, { color: i % 2 === 0 ? '#D97B34' : '#E8A538' });
    }
  }

  ctx.restore();
}

/**
 * Cascata frenética de folhas de calendário voando pela tela ("Cada movimento custava semanas lá fora").
 */
export function drawFlyingCalendars(ctx, width, height, t, { timeScale = 3.8, count = 14, seed = 'cals' } = {}) {
  const { localTime } = resolveEntityTime(t, timeScale);
  const rng = createRng(seed);
  const months = ['JAN', 'FEV', 'MAR', 'ABR', 'MAI', 'JUN', 'JUL', 'AGO', 'SET', 'OUT', 'NOV', 'DEZ'];

  ctx.save();
  for (let i = 0; i < count; i++) {
    const startX = rng() * (width + 180) - 90;
    const startY = rng() * (height + 160);
    const vx = 120 + rng() * 180;
    const vy = -150 - rng() * 160;
    const spin = (rng() - 0.5) * 4.5;
    const sc = 0.55 + rng() * 0.55;
    const m = months[i % months.length];
    const day = 1 + (i * 5) % 28;

    const x = (((startX + localTime * vx) % (width + 220)) + (width + 220)) % (width + 220) - 110;
    const y = (((startY + localTime * vy) % (height + 220)) + (height + 220)) % (height + 220) - 110;

    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(localTime * spin + i);
    ctx.scale(sc, sc);
    roundRectPath(ctx, -44, -52, 88, 104, 8);
    ctx.fillStyle = '#FFFFFF';
    ctx.fill();
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 3;
    ctx.stroke();

    ctx.fillStyle = '#DF4B3C';
    ctx.fillRect(-44, -52, 88, 28);
    ctx.strokeRect(-44, -52, 88, 28);

    ctx.fillStyle = '#FFFFFF';
    ctx.font = '800 16px "Montserrat", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(m, 0, -37);

    ctx.fillStyle = OUTLINE;
    ctx.font = '800 32px "Montserrat", sans-serif';
    ctx.fillText(String(day), 0, 14);
    ctx.restore();
  }
  ctx.restore();
}

/**
 * Borrão circular dos ponteiros de relógio disparando em alta velocidade (Cena 4).
 */
export function drawClockSpeedBlur(ctx, x, y, radius, localT) {
  ctx.save();
  ctx.translate(x, y);
  const angle = localT * 26;

  // Arcos translúcidos de rastro circular
  for (let i = 0; i < 6; i++) {
    const a0 = angle - i * 0.42;
    ctx.strokeStyle = i % 2 === 0 ? `rgba(38, 41, 48, ${(0.36 - i * 0.05).toFixed(2)})` : `rgba(223, 68, 54, ${(0.42 - i * 0.06).toFixed(2)})`;
    ctx.lineWidth = 10 - i * 1.1;
    ctx.beginPath();
    ctx.arc(0, 0, radius * (0.58 + (i % 2) * 0.2), a0 - 1.1, a0);
    ctx.stroke();
  }

  // Ponteiro em rotação ultrarrápida
  ctx.strokeStyle = '#262930';
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(Math.cos(angle) * radius * 0.78, Math.sin(angle) * radius * 0.78);
  ctx.stroke();

  ctx.strokeStyle = '#DF4436';
  ctx.lineWidth = 4.5;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(Math.cos(angle * 2.4) * radius * 0.88, Math.sin(angle * 2.4) * radius * 0.88);
  ctx.stroke();

  ctx.restore();
}
