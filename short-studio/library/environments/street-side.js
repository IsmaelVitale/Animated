/**
 * library/environments/street-side.js
 * Cenário modular de rua lateral em camadas 2D (fiel a ex 1 e ex 2):
 * - mode: 'split' (lado esquerdo chuvoso vs lado direito seco + linha amarela)
 * - mode: 'sunny' (bairro ensolarado completo)
 * - mode: 'night' (rua noturna estrelada com lua e janelas acesas, estilo ex 2)
 */

import { resolveEntityTime } from '../../engine/core/timeline.js';
import { drawLampCone, roundRectPath } from '../../engine/postfx/masks-and-lights.js';
import { drawCinematicSun, drawCoolSun, drawStormCloud } from '../props/core-props.js';

const OUTLINE = '#262930';

export function drawStreetSide(ctx, width, height, t, opts = {}) {
  const {
    mode = 'split', // 'split' | 'sunny' | 'night'
    timeScale = 1.0,
    splitRatio = 0.5,
    showLine = true,
    cinematicSun = false,
    houseNumber = null,
    curtainClosed = false,
  } = opts;

  const { localTime } = resolveEntityTime(t, timeScale);
  const splitX = width * splitRatio;
  const horizonY = height * 0.67;
  const sidewalkY = height * 0.77;
  const roadY = height * 0.82;

  ctx.save();
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  // ---- 1. CÉU ----
  if (mode === 'split') {
    // Metade esquerda chuvosa
    const wetSky = ctx.createLinearGradient(0, 0, 0, horizonY);
    wetSky.addColorStop(0, '#495260');
    wetSky.addColorStop(1, '#687382');
    ctx.fillStyle = wetSky;
    ctx.fillRect(0, 0, splitX, horizonY);

    // Metade direita ensolarada
    const drySky = ctx.createLinearGradient(0, 0, 0, horizonY);
    drySky.addColorStop(0, '#BFE2EE');
    drySky.addColorStop(1, '#E5F3E8');
    ctx.fillStyle = drySky;
    ctx.fillRect(splitX, 0, width - splitX, horizonY);
  } else if (mode === 'night') {
    const nightSky = ctx.createLinearGradient(0, 0, 0, horizonY);
    nightSky.addColorStop(0, '#222446');
    nightSky.addColorStop(1, '#3D3E6E');
    ctx.fillStyle = nightSky;
    ctx.fillRect(0, 0, width, horizonY);

    // Estrelas + Lua cheia
    ctx.fillStyle = 'rgba(255, 250, 220, 0.75)';
    const stars = [
      [88, 92, 2.5], [180, 140, 2], [295, 76, 3], [410, 118, 2],
      [512, 82, 2.5], [640, 155, 2], [130, 225, 2], [460, 210, 2.5],
    ];
    for (const [sx, sy, sr] of stars) {
      const tw = 0.65 + 0.35 * Math.sin(localTime * 2.4 + sx);
      ctx.globalAlpha = tw;
      ctx.beginPath();
      ctx.arc(sx, sy, sr, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
    // Lua
    ctx.beginPath();
    ctx.arc(width * 0.82, height * 0.12, 42, 0, Math.PI * 2);
    ctx.fillStyle = '#F7F0C6';
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,248,210,0.22)';
    ctx.lineWidth = 14;
    ctx.stroke();
  } else {
    const drySky = ctx.createLinearGradient(0, 0, 0, horizonY);
    drySky.addColorStop(0, '#B8DFEE');
    drySky.addColorStop(1, '#E6F4E6');
    ctx.fillStyle = drySky;
    ctx.fillRect(0, 0, width, horizonY);
  }

  // Elementos do céu
  const cloudDrift = Math.sin(localTime * 0.45) * 18;
  if (mode === 'split') {
    drawStormCloud(ctx, width * 0.27 + cloudDrift * 0.4, height * 0.13, 1.15);
    drawCoolSun(ctx, width * 0.82, height * 0.13, t, { timeScale, scale: 0.78 });
  } else if (mode === 'sunny') {
    if (cinematicSun) {
      drawCinematicSun(ctx, width * 0.82, height * 0.13, t, { timeScale, radius: 44 });
    } else {
      drawCoolSun(ctx, width * 0.82, height * 0.13, t, { timeScale, scale: 0.85 });
    }
    drawFluffyCloud(ctx, width * 0.25 + cloudDrift, height * 0.16, 1.0);
    drawFluffyCloud(ctx, width * 0.56 - cloudDrift * 0.7, height * 0.23, 0.75);
  } else {
    drawFluffyCloud(ctx, width * 0.26 + cloudDrift, height * 0.16, 0.95, '#4A4B7B');
    drawFluffyCloud(ctx, width * 0.66 - cloudDrift * 0.6, height * 0.19, 0.8, '#4A4B7B');
  }

  // ---- 2. GRAMA / TERRENO ----
  if (mode === 'split') {
    ctx.fillStyle = '#537457';
    ctx.fillRect(0, horizonY, splitX, sidewalkY - horizonY);
    ctx.fillStyle = '#7AC142';
    ctx.fillRect(splitX, horizonY, width - splitX, sidewalkY - horizonY);
  } else if (mode === 'night') {
    ctx.fillStyle = '#3B5849';
    ctx.fillRect(0, horizonY, width, sidewalkY - horizonY);
  } else {
    ctx.fillStyle = '#7AC142';
    ctx.fillRect(0, horizonY, width, sidewalkY - horizonY);
  }

  // Detalhes de graminha no lado seco
  if (mode !== 'night') {
    const startG = mode === 'split' ? splitX + 26 : 36;
    ctx.strokeStyle = 'rgba(72, 130, 38, 0.48)';
    ctx.lineWidth = 3;
    for (let gx = startG; gx < width - 20; gx += 64) {
      ctx.beginPath();
      ctx.moveTo(gx - 7, horizonY + 34);
      ctx.lineTo(gx, horizonY + 18);
      ctx.lineTo(gx + 7, horizonY + 34);
      ctx.stroke();
    }
  }

  // ---- 3. CASAS ----
  if (mode === 'split') {
    drawWetHouse(ctx, -20, horizonY + 18, 290, 260);
    drawDryHouse(ctx, splitX + 42, horizonY + 18, 320, 285, {
      wallColor: '#F7C2D4',
      roofColor: '#9B5BC0',
      shutterColor: '#48A88C',
    });
    drawPalmTree(ctx, width - 58, horizonY + 22, 0.92, localTime);
    drawStreetLamp(ctx, splitX - 88, sidewalkY + 4, 340, true);
  } else if (mode === 'sunny') {
    drawDryHouse(ctx, 28, horizonY + 18, 310, 275, {
      wallColor: '#FFFFFF',
      roofColor: '#4C8AD6',
      shutterColor: '#48A88C',
    });
    drawDryHouse(ctx, 375, horizonY + 18, 310, 285, {
      wallColor: '#F7C2D4',
      roofColor: '#9B5BC0',
      shutterColor: '#48A88C',
    });
    drawPalmTree(ctx, 345, horizonY + 24, 0.9, localTime);
    if (houseNumber) {
      ctx.save();
      ctx.fillStyle = '#2B313F';
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 2.5;
      roundRectPath(ctx, 148, horizonY - 118, 60, 28, 5);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#F2EFE6';
      ctx.font = '800 17px "Montserrat", system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(String(houseNumber), 178, horizonY - 103);
      ctx.restore();
    }
    if (curtainClosed) {
      // Cobre exatamente as duas janelas da casa 118 (esquerda) com cortina fechada escura (P43)
      ctx.save();
      const wy = horizonY - 126.5;
      for (const wx of [64, 228]) {
        ctx.fillStyle = '#4E433C';
        ctx.fillRect(wx + 2, wy + 2, 70, 52);
        // Pregas sutis da cortina fechada
        ctx.strokeStyle = 'rgba(22, 18, 16, 0.45)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(wx + 24, wy + 2);
        ctx.lineTo(wx + 24, wy + 54);
        ctx.moveTo(wx + 37, wy + 2);
        ctx.lineTo(wx + 37, wy + 54);
        ctx.moveTo(wx + 50, wy + 2);
        ctx.lineTo(wx + 50, wy + 54);
        ctx.stroke();
        ctx.strokeStyle = OUTLINE;
        ctx.lineWidth = 3;
        ctx.strokeRect(wx, wy, 74, 56);
      }
      ctx.restore();
    }
  } else {
    // Noite (casas geminadas estilo ex 2)
    drawNightHouse(ctx, 26, horizonY + 18, 315, 290, { wallColor: '#E8D9A0', roofColor: '#8B4D9E', winGlow: '#F7B4C4' });
    drawNightHouse(ctx, 372, horizonY + 18, 315, 290, { wallColor: '#A2CBE8', roofColor: '#456EA8', winGlow: '#F9D876' });
    drawStreetLamp(ctx, width * 0.5, sidewalkY + 4, 330, true);
  }

  // ---- 4. CALÇADA E ASFALTO ----
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 3.5;

  // Calçada
  if (mode === 'split') {
    ctx.fillStyle = '#8C949E';
    ctx.fillRect(0, sidewalkY, splitX, roadY - sidewalkY);
    ctx.fillStyle = '#D9D2C5';
    ctx.fillRect(splitX, sidewalkY, width - splitX, roadY - sidewalkY);
  } else if (mode === 'night') {
    ctx.fillStyle = '#7E8292';
    ctx.fillRect(0, sidewalkY, width, roadY - sidewalkY);
  } else {
    ctx.fillStyle = '#DFD7C8';
    ctx.fillRect(0, sidewalkY, width, roadY - sidewalkY);
  }
  ctx.beginPath();
  ctx.moveTo(0, sidewalkY);
  ctx.lineTo(width, sidewalkY);
  ctx.moveTo(0, roadY);
  ctx.lineTo(width, roadY);
  ctx.stroke();

  // Juntas da calçada
  ctx.strokeStyle = 'rgba(38, 41, 48, 0.25)';
  ctx.lineWidth = 2.5;
  for (let cx = 60; cx < width; cx += 95) {
    ctx.beginPath();
    ctx.moveTo(cx, sidewalkY);
    ctx.lineTo(cx - 14, roadY);
    ctx.stroke();
  }

  // Asfalto
  const roadGrad = ctx.createLinearGradient(0, roadY, 0, height);
  roadGrad.addColorStop(0, mode === 'night' ? '#3B3F4E' : '#4C525E');
  roadGrad.addColorStop(1, mode === 'night' ? '#2B2E3B' : '#3C414D');
  ctx.fillStyle = roadGrad;
  ctx.fillRect(0, roadY, width, height - roadY);

  // Faixa tracejada horizontal da rua
  ctx.fillStyle = mode === 'night' ? '#959AA8' : '#E5BE4B';
  for (let rx = 24; rx < width; rx += 92) {
    roundRectPath(ctx, rx, roadY + (height - roadY) * 0.45, 48, 9, 4);
    ctx.fill();
  }

  // Poças estáticas no lado molhado
  if (mode === 'split') {
    ctx.fillStyle = 'rgba(130, 165, 205, 0.42)';
    ctx.beginPath();
    ctx.ellipse(width * 0.18, roadY + 60, 62, 16, 0, 0, Math.PI * 2);
    ctx.ellipse(width * 0.36, roadY + 130, 48, 13, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // ---- 5. LINHA AMARELA DIVISÓRIA (assinatura de ex 1) ----
  if (mode === 'split' && showLine) {
    ctx.fillStyle = '#F4C832';
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 3;
    ctx.fillRect(splitX - 9, horizonY + 18, 18, height - (horizonY + 18));
    ctx.strokeRect(splitX - 9, horizonY + 18, 18, height - (horizonY + 18));
  }

  ctx.restore();
}

function drawWetHouse(ctx, x, groundY, w, h) {
  const wallH = h * 0.65;
  const wallY = groundY - wallH;
  const roofH = h * 0.35;

  ctx.save();
  // Parede cinza com tábuas verticais
  ctx.fillStyle = '#757D89';
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 3.5;
  ctx.fillRect(x, wallY, w, wallH);
  ctx.strokeRect(x, wallY, w, wallH);

  ctx.strokeStyle = 'rgba(38,41,48,0.22)';
  ctx.lineWidth = 2;
  for (let px = x + 24; px < x + w; px += 26) {
    ctx.beginPath();
    ctx.moveTo(px, wallY);
    ctx.lineTo(px, groundY);
    ctx.stroke();
  }

  // Telhado cinza-escuro com remendos
  ctx.fillStyle = '#535A66';
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.moveTo(x - 16, wallY);
  ctx.lineTo(x + w * 0.5, wallY - roofH);
  ctx.lineTo(x + w + 16, wallY);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Remendos no telhado (detalhe ex 1)
  ctx.save();
  ctx.translate(x + w * 0.38, wallY - roofH * 0.42);
  ctx.rotate(-0.18);
  ctx.fillStyle = '#4B8ED4';
  ctx.fillRect(-26, -12, 52, 24);
  ctx.strokeRect(-26, -12, 52, 24);
  ctx.restore();

  ctx.save();
  ctx.translate(x + w * 0.66, wallY - roofH * 0.34);
  ctx.rotate(0.14);
  ctx.fillStyle = '#CFA267';
  ctx.fillRect(-18, -11, 36, 22);
  ctx.strokeRect(-18, -11, 36, 22);
  ctx.restore();

  // Janela com luz quente
  ctx.fillStyle = '#F7DA72';
  ctx.fillRect(x + 36, wallY + 26, 78, 62);
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 3.5;
  ctx.strokeRect(x + 36, wallY + 26, 78, 62);
  ctx.beginPath();
  ctx.moveTo(x + 75, wallY + 26);
  ctx.lineTo(x + 75, wallY + 88);
  ctx.moveTo(x + 36, wallY + 57);
  ctx.lineTo(x + 114, wallY + 57);
  ctx.stroke();

  // Porta simples
  ctx.fillStyle = '#4B515E';
  ctx.fillRect(x + w - 92, groundY - 102, 54, 102);
  ctx.strokeRect(x + w - 92, groundY - 102, 54, 102);
  ctx.fillStyle = '#E6BD6A';
  ctx.beginPath();
  ctx.arc(x + w - 48, groundY - 48, 4.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawDryHouse(ctx, x, groundY, w, h, { wallColor, roofColor, shutterColor }) {
  const wallH = h * 0.62;
  const wallY = groundY - wallH;
  const roofH = h * 0.38;

  ctx.save();
  // Chaminé
  ctx.fillStyle = '#C86446';
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 3.5;
  ctx.fillRect(x + w - 58, wallY - roofH + 10, 32, 68);
  ctx.strokeRect(x + w - 58, wallY - roofH + 10, 32, 68);

  // Parede com ripas horizontais
  ctx.fillStyle = wallColor;
  ctx.fillRect(x, wallY, w, wallH);
  ctx.strokeStyle = 'rgba(38,41,48,0.12)';
  ctx.lineWidth = 2;
  for (let py = wallY + 14; py < groundY; py += 16) {
    ctx.beginPath();
    ctx.moveTo(x, py);
    ctx.lineTo(x + w, py);
    ctx.stroke();
  }
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 3.5;
  ctx.strokeRect(x, wallY, w, wallH);

  // Telhado colorido
  ctx.fillStyle = roofColor;
  ctx.beginPath();
  ctx.moveTo(x - 20, wallY);
  ctx.lineTo(x + w * 0.5, wallY - roofH);
  ctx.lineTo(x + w + 20, wallY);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Janela redonda no sótão
  ctx.fillStyle = '#FFFFFF';
  ctx.beginPath();
  ctx.arc(x + w * 0.5, wallY - roofH * 0.45, 18, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(x + w * 0.5 - 18, wallY - roofH * 0.45);
  ctx.lineTo(x + w * 0.5 + 18, wallY - roofH * 0.45);
  ctx.moveTo(x + w * 0.5, wallY - roofH * 0.45 - 18);
  ctx.lineTo(x + w * 0.5, wallY - roofH * 0.45 + 18);
  ctx.stroke();

  // Duas janelas com venezianas e floreira
  for (const wx of [x + 36, x + w - 110]) {
    const wy = wallY + 26;
    ctx.fillStyle = shutterColor;
    ctx.fillRect(wx - 16, wy, 16, 56);
    ctx.strokeRect(wx - 16, wy, 16, 56);
    ctx.fillRect(wx + 74, wy, 16, 56);
    ctx.strokeRect(wx + 74, wy, 16, 56);

    ctx.fillStyle = '#C9ECFA';
    ctx.fillRect(wx, wy, 74, 56);
    ctx.strokeRect(wx, wy, 74, 56);
    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(wx + 37, wy + 2);
    ctx.lineTo(wx + 37, wy + 54);
    ctx.moveTo(wx + 2, wy + 28);
    ctx.lineTo(wx + 72, wy + 28);
    ctx.stroke();

    // Floreira
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 3;
    ctx.fillStyle = '#9C6244';
    ctx.fillRect(wx - 4, wy + 54, 82, 14);
    ctx.strokeRect(wx - 4, wy + 54, 82, 14);
  }

  // Cerquinha branca
  ctx.fillStyle = '#FFFFFF';
  for (let fx = x - 8; fx < x + w + 8; fx += 22) {
    ctx.fillRect(fx, groundY - 34, 12, 34);
    ctx.strokeRect(fx, groundY - 34, 12, 34);
  }

  // Arbustos fofos
  ctx.fillStyle = '#6DC049';
  for (const [bx, br] of [[x + 18, 22], [x + 42, 26], [x + w - 24, 24]]) {
    ctx.beginPath();
    ctx.arc(bx, groundY - 12, br, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }
  ctx.restore();
}

function drawNightHouse(ctx, x, groundY, w, h, { wallColor, roofColor, winGlow }) {
  const wallH = h * 0.72;
  const wallY = groundY - wallH;
  const roofH = h * 0.28;

  ctx.save();
  ctx.fillStyle = wallColor;
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 3.5;
  ctx.fillRect(x, wallY, w, wallH);
  ctx.strokeRect(x, wallY, w, wallH);

  ctx.fillStyle = roofColor;
  ctx.beginPath();
  ctx.moveTo(x - 10, wallY);
  ctx.lineTo(x + w * 0.5, wallY - roofH);
  ctx.lineTo(x + w + 10, wallY);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // 3 janelas iluminadas no 2º andar (ex 2)
  for (let i = 0; i < 3; i++) {
    const wx = x + 28 + i * 94;
    const wy = wallY + 26;
    ctx.fillStyle = winGlow;
    ctx.fillRect(wx, wy, 68, 62);
    ctx.strokeRect(wx, wy, 68, 62);
    ctx.beginPath();
    ctx.moveTo(wx + 34, wy);
    ctx.lineTo(wx + 34, wy + 62);
    ctx.stroke();
  }

  // Porta central
  ctx.fillStyle = '#2A2D38';
  ctx.fillRect(x + w * 0.5 - 32, groundY - 86, 64, 86);
  ctx.strokeRect(x + w * 0.5 - 32, groundY - 86, 64, 86);
  ctx.restore();
}

function drawPalmTree(ctx, x, groundY, scale, localTime) {
  ctx.save();
  ctx.translate(x, groundY);
  ctx.scale(scale, scale);
  const sway = Math.sin(localTime * 1.4) * 0.04;

  // Tronco curvo
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 22;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.quadraticCurveTo(10, -90, 22, -175);
  ctx.stroke();

  ctx.strokeStyle = '#B87B4B';
  ctx.lineWidth = 15;
  ctx.stroke();

  // Folhas
  ctx.translate(22, -175);
  ctx.rotate(sway);
  const angles = [-2.6, -2.0, -1.2, -0.4, 0.3];
  for (const a of angles) {
    ctx.save();
    ctx.rotate(a);
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(45, -24, 92, 16);
    ctx.quadraticCurveTo(42, -2, 0, 8);
    ctx.closePath();
    ctx.fillStyle = '#4CA64C';
    ctx.fill();
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.restore();
  }
  ctx.restore();
}

function drawStreetLamp(ctx, x, baseY, height, lit = true) {
  ctx.save();
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 12;
  ctx.beginPath();
  ctx.moveTo(x, baseY);
  ctx.lineTo(x, baseY - height);
  ctx.quadraticCurveTo(x, baseY - height - 26, x + 36, baseY - height - 26);
  ctx.lineTo(x + 62, baseY - height - 26);
  ctx.stroke();

  ctx.strokeStyle = '#4B5260';
  ctx.lineWidth = 6;
  ctx.stroke();

  const lx = x + 62;
  const ly = baseY - height - 18;
  ctx.fillStyle = '#5B6270';
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(lx - 18, ly - 10);
  ctx.lineTo(lx + 18, ly - 10);
  ctx.lineTo(lx + 12, ly + 4);
  ctx.lineTo(lx - 12, ly + 4);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  if (lit) {
    ctx.fillStyle = '#FFF5BA';
    ctx.beginPath();
    ctx.ellipse(lx, ly + 4, 10, 5, 0, 0, Math.PI * 2);
    ctx.fill();
    drawLampCone(ctx, lx, ly + 6, { topRadius: 14, bottomWidth: 195, length: height + 20, alpha: 0.24 });
  }
  ctx.restore();
}

function drawFluffyCloud(ctx, x, y, scale, color = '#FFFFFF') {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(-32, 8, 26, 0, Math.PI * 2);
  ctx.arc(0, -6, 36, 0, Math.PI * 2);
  ctx.arc(36, 8, 28, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}
