/**
 * library/environments/street-topdown.js
 * Vista aérea 2D (top-down) modular de rua com calçadas, prédios, palmeiras,
 * carros e pedestres com timeScale independente entre lado ensolarado e lado da sombra.
 */

import { resolveEntityTime } from '../../engine/core/timeline.js';
import { roundRectPath } from '../../engine/postfx/masks-and-lights.js';

const OUTLINE = '#262930';

/**
 * Desenha a Rua das Palmeiras em vista aérea 2D.
 * shadowProgress: 0..1 (0.5 = metade da rua na sombra, 1.0 = sombra engole 100% da rua).
 */
export function drawStreetTopDown(ctx, width, height, t, opts = {}) {
  const {
    sunTimeScale = 1.0,
    shadowTimeScale = 0.45,
    shadowProgress = 0.5, // 0 = tudo sol, 0.5 = diagonal no meio, 1.0 = tudo sombra
    diagonalSkew = 160, // inclinação diagonal da linha da sombra
    sunsetTint = 0, // 0 = tarde clara, 1 = pôr do sol laranja/roxo
    rushToSun = false, // moradores correndo da sombra para o sol
    timelapseMode = false, // quando true, omite carros/pedestres nítidos no lado acelerado para motion trails reais
  } = opts;

  const { localTime: tSun } = resolveEntityTime(t, sunTimeScale);
  const { localTime: tShd } = resolveEntityTime(t, shadowTimeScale);

  // Linha divisória: xDiv(y) = baseX + ((y / height) - 0.5) * diagonalSkew
  const baseX = width * (1 - shadowProgress);
  const shadowLineXAt = (y) => {
    if (shadowProgress <= 0.001) return width + 400;
    if (shadowProgress >= 0.999) return -400;
    return baseX + (y / height - 0.5) * diagonalSkew;
  };
  const isInShadow = (x, y) => x >= shadowLineXAt(y);

  ctx.save();
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  // ---- 1. BASE DO QUARTEIRÃO ----
  // Gramado / jardins laterais
  ctx.fillStyle = '#7AC142';
  ctx.fillRect(0, 0, width, height);

  // Calçadas largas (esquerda e direita)
  const leftSidewalkX = width * 0.16;
  const roadX = width * 0.31;
  const roadW = width * 0.38;
  const rightSidewalkX = roadX + roadW;
  const rightSidewalkW = width * 0.15;

  ctx.fillStyle = '#E0D8C8';
  ctx.fillRect(leftSidewalkX, 0, roadX - leftSidewalkX, height);
  ctx.fillRect(rightSidewalkX, 0, rightSidewalkW, height);

  // Juntas de calçada
  ctx.strokeStyle = 'rgba(38,41,48,0.18)';
  ctx.lineWidth = 2;
  for (let y = 0; y < height; y += 64) {
    ctx.beginPath();
    ctx.moveTo(leftSidewalkX, y);
    ctx.lineTo(roadX, y);
    ctx.moveTo(rightSidewalkX, y);
    ctx.lineTo(rightSidewalkX + rightSidewalkW, y);
    ctx.stroke();
  }

  // Asfalto principal
  ctx.fillStyle = '#585F6D';
  ctx.fillRect(roadX, 0, roadW, height);

  // Guias da calçada
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.moveTo(roadX, 0);
  ctx.lineTo(roadX, height);
  ctx.moveTo(rightSidewalkX, 0);
  ctx.lineTo(rightSidewalkX, height);
  ctx.stroke();

  // Faixa tracejada central
  ctx.fillStyle = '#F2CA44';
  for (let y = 20; y < height; y += 84) {
    roundRectPath(ctx, roadX + roadW * 0.5 - 5, y, 10, 44, 4);
    ctx.fill();
  }

  // ---- 2. TELHADOS DE PRÉDIOS NAS BORDAS ----
  const leftRoofs = [
    { y: 40, h: 210, color: '#E89B82' },
    { y: 300, h: 240, color: '#EED27B' },
    { y: 600, h: 220, color: '#E89EB8' },
    { y: 880, h: 260, color: '#A5C8E8' },
  ];
  for (const r of leftRoofs) {
    drawTopRoof(ctx, -18, r.y, leftSidewalkX + 6, r.h, r.color);
  }

  const rightRoofs = [
    { y: 70, h: 250, color: '#8E99AD' },
    { y: 370, h: 270, color: '#79859C' },
    { y: 700, h: 250, color: '#8490A6' },
    { y: 1000, h: 240, color: '#6E7A90' },
  ];
  for (const r of rightRoofs) {
    drawTopRoof(ctx, rightSidewalkX + rightSidewalkW + 8, r.y, width - (rightSidewalkX + rightSidewalkW) + 20, r.h, r.color);
  }

  // ---- 3. CARROS TOP-DOWN (velocidade respeita lado sol vs sombra!) ----
  const cars = [
    { laneX: roadX + roadW * 0.26, dir: 1, baseY: 160, speed: 240, color: '#E25547' },
    { laneX: roadX + roadW * 0.26, dir: 1, baseY: 790, speed: 240, color: '#F2C249' },
    { laneX: roadX + roadW * 0.74, dir: -1, baseY: 420, speed: 220, color: '#5897D8' },
    { laneX: roadX + roadW * 0.74, dir: -1, baseY: 1020, speed: 220, color: '#EAEFF5' },
  ];

  for (const c of cars) {
    const inShd = c.laneX >= baseX;
    if (timelapseMode && !inShd) continue;
    const tUse = inShd ? tShd : tSun;
    const span = height + 260;
    const cy = (((c.baseY + c.dir * tUse * c.speed) % span) + span) % span - 130;
    drawTopDownCar(ctx, c.laneX, cy, c.color, c.dir);
  }

  // ---- 4. PEDESTRES TOP-DOWN ----
  const peds = [
    { x: leftSidewalkX + 44, baseY: 220, speed: 78, dir: 1, shirt: '#E24C3B', hair: '#4B3222' },
    { x: leftSidewalkX + 68, baseY: 640, speed: 86, dir: -1, shirt: '#4C8AD6', hair: '#252328' },
    { x: leftSidewalkX + 42, baseY: 980, speed: 72, dir: 1, shirt: '#F2B441', hair: '#6A4428' },
    { x: rightSidewalkX + 46, baseY: 260, speed: 76, dir: 1, shirt: '#8E6BC0', hair: '#3B2820' },
    { x: rightSidewalkX + 62, baseY: 610, speed: 80, dir: -1, shirt: '#56A87E', hair: '#5A3D2B' },
    { x: rightSidewalkX + 44, baseY: 930, speed: 74, dir: 1, shirt: '#E57A6B', hair: '#2B2524' },
  ];

  for (let i = 0; i < peds.length; i++) {
    const p = peds[i];
    if (rushToSun) {
      // Moradores cruzam apressados da direita para o lado ensolarado esquerdo
      const prog = Math.min(1, Math.max(0, (tSun - i * 0.22) * 0.45));
      const px = rightSidewalkX + 40 - prog * (roadW + 90);
      const py = p.baseY + Math.sin(tSun * 10 + i) * 5;
      drawTopDownPedestrian(ctx, px, py, p.shirt, p.hair, tSun * 1.4, -Math.PI * 0.5);
    } else {
      const inShd = isInShadow(p.x, p.baseY);
      if (timelapseMode && !inShd) continue;
      const tUse = inShd ? tShd : tSun;
      const span = height + 120;
      const py = (((p.baseY + p.dir * tUse * p.speed) % span) + span) % span - 60;
      drawTopDownPedestrian(ctx, p.x, py, p.shirt, p.hair, tUse, p.dir > 0 ? 0 : Math.PI);
    }
  }

  // ---- 5. PALMEIRAS EM VISTA AÉREA (identidade da Rua das Palmeiras!) ----
  const palms = [
    [leftSidewalkX + 8, 175],
    [leftSidewalkX + 8, 535],
    [leftSidewalkX + 8, 895],
    [rightSidewalkX + rightSidewalkW - 8, 225],
    [rightSidewalkX + rightSidewalkW - 8, 620],
    [rightSidewalkX + rightSidewalkW - 8, 1020],
  ];
  for (const [px, py] of palms) {
    const tUse = isInShadow(px, py) ? tShd : tSun;
    drawTopDownPalm(ctx, px, py, 0.92, tUse);
  }

  // ---- 6. LUZ SOLAR AMARELA VS. SOMBRA AZUL PROFUNDA ----
  const xTop = shadowLineXAt(0);
  const xBot = shadowLineXAt(height);

  // Banho quente no lado do sol
  if (shadowProgress < 0.999) {
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(-400, 0);
    ctx.lineTo(xTop, 0);
    ctx.lineTo(xBot, height);
    ctx.lineTo(-400, height);
    ctx.closePath();
    const sunColor = sunsetTint > 0
      ? `rgba(255, ${Math.round(215 - sunsetTint * 85)}, ${Math.round(92 - sunsetTint * 45)}, ${(0.18 + sunsetTint * 0.14).toFixed(3)})`
      : 'rgba(255, 222, 95, 0.22)';
    ctx.fillStyle = sunColor;
    ctx.fill();
    ctx.restore();
  }

  // Cortina azul-escura da sombra
  if (shadowProgress > 0.001) {
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(xTop, 0);
    ctx.lineTo(width + 400, 0);
    ctx.lineTo(width + 400, height);
    ctx.lineTo(xBot, height);
    ctx.closePath();
    ctx.fillStyle = 'rgba(16, 36, 86, 0.56)';
    ctx.fill();
    ctx.restore();

    // Linha nítida de fronteira sol/sombra (assinatura visual do vídeo!)
    if (shadowProgress < 0.999) {
      ctx.save();
      ctx.strokeStyle = 'rgba(255, 244, 185, 0.55)';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(xTop, 0);
      ctx.lineTo(xBot, height);
      ctx.stroke();

      ctx.strokeStyle = 'rgba(15, 28, 66, 0.72)';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(xTop + 3, 0);
      ctx.lineTo(xBot + 3, height);
      ctx.stroke();
      ctx.restore();
    }
  }

  ctx.restore();
}

function drawTopRoof(ctx, x, y, w, h, color) {
  ctx.save();
  roundRectPath(ctx, x, y, w, h, 8);
  ctx.fillStyle = color;
  ctx.fill();
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 3.5;
  ctx.stroke();

  // Cumeeira ou detalhes de telhado
  ctx.strokeStyle = 'rgba(38,41,48,0.22)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(x + w * 0.5, y + 10);
  ctx.lineTo(x + w * 0.5, y + h - 10);
  ctx.stroke();

  // Caixa d'água / AC no topo
  ctx.fillStyle = 'rgba(255,255,255,0.35)';
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 2.2;
  roundRectPath(ctx, x + w * 0.25, y + 26, 28, 22, 4);
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}

function drawTopDownCar(ctx, cx, cy, color, dir) {
  ctx.save();
  ctx.translate(cx, cy);
  if (dir < 0) ctx.rotate(Math.PI);

  // Sombra
  ctx.fillStyle = 'rgba(15, 18, 26, 0.26)';
  roundRectPath(ctx, -26, -44, 58, 94, 15);
  ctx.fill();

  // Carroceria
  roundRectPath(ctx, -28, -46, 56, 92, 14);
  ctx.fillStyle = color;
  ctx.fill();
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 3.2;
  ctx.stroke();

  // Para-brisa dianteiro e traseiro
  ctx.fillStyle = '#BFE5F8';
  roundRectPath(ctx, -20, 12, 40, 18, 5);
  ctx.fill();
  ctx.stroke();
  roundRectPath(ctx, -18, -32, 36, 13, 4);
  ctx.fill();
  ctx.stroke();

  ctx.restore();
}

function drawTopDownPedestrian(ctx, x, y, shirtColor, hairColor, localTime, angle) {
  const swing = Math.sin(localTime * 7.5) * 5;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 2.6;

  // Sombra
  ctx.fillStyle = 'rgba(15, 18, 26, 0.24)';
  ctx.beginPath();
  ctx.ellipse(3, 3, 18, 13, 0, 0, Math.PI * 2);
  ctx.fill();

  // Ombros / braços alternando
  roundRectPath(ctx, -17, -8 + swing * 0.6, 34, 16, 8);
  ctx.fillStyle = shirtColor;
  ctx.fill();
  ctx.stroke();

  // Cabeça vista de cima
  ctx.beginPath();
  ctx.arc(0, 0, 11.5, 0, Math.PI * 2);
  ctx.fillStyle = hairColor;
  ctx.fill();
  ctx.stroke();

  ctx.restore();
}

function drawTopDownPalm(ctx, x, y, scale, localTime) {
  const sway = Math.sin(localTime * 1.6 + y * 0.01) * 0.05;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.rotate(sway);

  // Sombra no chão
  ctx.fillStyle = 'rgba(15, 18, 26, 0.16)';
  ctx.beginPath();
  ctx.arc(8, 10, 42, 0, Math.PI * 2);
  ctx.fill();

  const fronds = 7;
  for (let i = 0; i < fronds; i++) {
    ctx.save();
    ctx.rotate((i / fronds) * Math.PI * 2);
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(24, -14, 48, 0);
    ctx.quadraticCurveTo(24, 14, 0, 0);
    ctx.closePath();
    ctx.fillStyle = i % 2 === 0 ? '#4AA84C' : '#5EC055';
    ctx.fill();
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 2.6;
    ctx.stroke();
    ctx.restore();
  }

  // Miolo com cocos
  ctx.fillStyle = '#8C5B32';
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.arc(-4, -3, 6, 0, Math.PI * 2);
  ctx.arc(5, -2, 6, 0, Math.PI * 2);
  ctx.arc(0, 5, 6, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.restore();
}
