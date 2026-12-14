/**
 * library/environments/street-modern.js
 * A mesma Rua das Palmeiras ~24 anos depois:
 * - Fachadas antigas substituídas por prédios modernos envidraçados com sacadas verdes,
 *   café/toldo moderno, placas novas, árvores maduras enormes e carros modernos.
 * - Preserva as âncoras de continuidade: linha rígida sol amarelo vs. sombra azul
 *   e a placa metálica clássica no poste.
 */

import { resolveEntityTime } from '../../engine/core/timeline.js';
import { roundRectPath } from '../../engine/postfx/masks-and-lights.js';
import { drawCinematicSun } from '../props/core-props.js';
import { drawShadowRuleSign } from '../props/story-props.js';

const OUTLINE = '#262930';

export function drawStreetModern(ctx, width, height, t, opts = {}) {
  const {
    timeScale = 1.0,
    splitX = width * 0.22, // linha da sombra atrás do Seu Antônio (à esquerda)
    showOldSign = true,
    showCars = true,
    showBirds = true,
  } = opts;

  const { localTime } = resolveEntityTime(t, timeScale);
  const horizonY = height * 0.65;
  const sidewalkY = height * 0.76;
  const roadY = height * 0.86;

  ctx.save();
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  // ---- 1. CÉU LUMINOSO COM NUVENS & PÁSSAROS (overscan lateral) ----
  const sky = ctx.createLinearGradient(0, -140, 0, horizonY);
  sky.addColorStop(0, '#78C2EC');
  sky.addColorStop(0.6, '#C2E6F5');
  sky.addColorStop(1, '#F8F0D2');
  ctx.fillStyle = sky;
  ctx.fillRect(-420, -180, width + 1040, horizonY + 180);

  drawCinematicSun(ctx, width * 0.82, height * 0.12, t, { timeScale, scale: 0.78 });

  // Nuvens deslizando
  const drift = Math.sin(localTime * 0.4) * 28;
  ctx.fillStyle = 'rgba(255, 255, 255, 0.90)';
  for (const [cx, cy, sc] of [[120 + drift, 180, 1.0], [450 - drift * 0.7, 230, 0.85], [680 + drift * 0.5, 165, 0.78]]) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(sc, sc);
    ctx.beginPath();
    ctx.arc(-32, 8, 25, 0, Math.PI * 2);
    ctx.arc(0, -6, 35, 0, Math.PI * 2);
    ctx.arc(36, 8, 26, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // Pássaros cruzando o céu
  if (showBirds) {
    ctx.strokeStyle = '#38465C';
    ctx.lineWidth = 2.6;
    for (let i = 0; i < 4; i++) {
      const bx = ((localTime * (55 + i * 12) + i * 210) % (width + 260)) - 130;
      const by = 135 + i * 32 + Math.sin(localTime * 4 + i) * 6;
      const flap = Math.sin(localTime * 9 + i * 2) * 5;
      ctx.beginPath();
      ctx.moveTo(bx - 12, by + flap);
      ctx.quadraticCurveTo(bx - 5, by - 5, bx, by);
      ctx.quadraticCurveTo(bx + 5, by - 5, bx + 12, by + flap);
      ctx.stroke();
    }
  }

  // ---- 2. SKYLINE MODERNO ENVIDRAÇADO (24 ANOS DEPOIS — LARGURA EXTRA PARA PAN AMPLO!) ----
  drawGlassTower(ctx, -380, horizonY - 450, 200, 450, '#5A7391', '#A6D4F0');
  drawGlassTower(ctx, -180, horizonY - 460, 210, 460, '#6B88A8', '#B8E0F7');
  drawGlassTower(ctx, 40, horizonY - 520, 225, 520, '#E8ECF2', '#8EC5E8', { balconyGreen: true });
  drawModernCafeFacade(ctx, 278, horizonY - 340, 248, 340);
  drawGlassTower(ctx, 540, horizonY - 490, 240, 490, '#4E6278', '#A5D6F2', { balconyGreen: true });
  drawGlassTower(ctx, 792, horizonY - 430, 195, 430, '#D8E0E8', '#98CBEB', { balconyGreen: true });
  drawGlassTower(ctx, 998, horizonY - 510, 220, 510, '#5E7A96', '#B0DDF5');

  // ---- 3. ÁRVORES ENORMES E PALMEIRAS ALTAS (CRESCERAM 24 ANOS!) ----
  drawMatureTree(ctx, 18, horizonY + 26, 1.12, localTime);
  drawMatureTree(ctx, 525, horizonY + 28, 1.18, localTime + 1.4);
  drawMatureTree(ctx, 965, horizonY + 26, 1.14, localTime + 0.8);
  drawTallPalm(ctx, 262, horizonY + 24, 1.08, localTime);
  drawTallPalm(ctx, 695, horizonY + 24, 1.02, localTime + 2.1);
  drawTallPalm(ctx, 1085, horizonY + 24, 1.06, localTime + 1.1);

  // ---- 4. CINTURÃO VERDE, CALÇADA MODERNA & ASFALTO ----
  ctx.fillStyle = '#6DBB4A';
  ctx.fillRect(-420, horizonY, width + 1040, sidewalkY - horizonY);

  // Calçada clara pavimentada
  ctx.fillStyle = '#EAE4D8';
  ctx.fillRect(-420, sidewalkY, width + 1040, roadY - sidewalkY);
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.moveTo(-420, sidewalkY);
  ctx.lineTo(width + 620, sidewalkY);
  ctx.moveTo(-420, roadY);
  ctx.lineTo(width + 620, roadY);
  ctx.stroke();

  ctx.strokeStyle = 'rgba(38,41,48,0.18)';
  ctx.lineWidth = 2.2;
  for (let gx = -380; gx < width + 620; gx += 82) {
    ctx.beginPath();
    ctx.moveTo(gx, sidewalkY);
    ctx.lineTo(gx - 20, roadY);
    ctx.stroke();
  }

  // Placa clássica de aviso antiga no poste (âncora de continuidade!)
  if (showOldSign) {
    drawShadowRuleSign(ctx, Math.max(85, splitX - 28), sidewalkY - 175, 0.34, 1.0);
  }

  // Asfalto + faixa moderna
  ctx.fillStyle = '#4B5260';
  ctx.fillRect(-420, roadY, width + 1040, height - roadY + 240);
  ctx.fillStyle = '#F2CA44';
  for (let rx = -360; rx < width + 600; rx += 92) {
    roundRectPath(ctx, rx, roadY + 64, 48, 9, 4);
    ctx.fill();
  }

  // Carro elétrico moderno em escala real passando claramente na faixa inferior do asfalto
  if (showCars) {
    const carX = ((localTime * 230 + 240) % (width + 760)) - 280;
    drawModernSideCar(ctx, carX, roadY + 136, '#EEF3F8', 1.68);
  }

  // ---- 5. DIVISÃO RÍGIDA SOMBRA AZUL (ESQ) VS. SOL AMARELO (DIR) ----
  if (splitX > -420) {
    ctx.fillStyle = 'rgba(18, 42, 98, 0.52)';
    ctx.fillRect(-420, -180, splitX + 420, height + 400);
    ctx.strokeStyle = 'rgba(255, 245, 195, 0.55)';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(splitX, -180);
    ctx.lineTo(splitX, height + 220);
    ctx.stroke();
  }
  if (splitX < width + 620) {
    ctx.fillStyle = 'rgba(255, 224, 108, 0.15)';
    ctx.fillRect(splitX, -180, width + 620 - splitX, height + 400);
  }

  ctx.restore();
}

function drawGlassTower(ctx, x, y, w, h, frameColor, glassColor, { balconyGreen = false } = {}) {
  ctx.save();
  ctx.fillStyle = frameColor;
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 3.5;
  ctx.fillRect(x, y, w, h);
  ctx.strokeRect(x, y, w, h);

  // Fachada cortina de vidro com reflexo diagonal
  const rows = Math.floor((h - 40) / 56);
  for (let r = 0; r < rows; r++) {
    const wy = y + 24 + r * 56;
    ctx.fillStyle = glassColor;
    ctx.fillRect(x + 16, wy, w - 32, 34);
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 2.5;
    ctx.strokeRect(x + 16, wy, w - 32, 34);

    // Reflexo luminoso no vidro
    ctx.fillStyle = 'rgba(255, 255, 255, 0.28)';
    ctx.beginPath();
    ctx.moveTo(x + 28, wy + 34);
    ctx.lineTo(x + 56, wy);
    ctx.lineTo(x + 76, wy);
    ctx.lineTo(x + 48, wy + 34);
    ctx.closePath();
    ctx.fill();

    // Jardim vertical / sacada verde moderna alternada
    if (balconyGreen && r % 2 === 1) {
      ctx.fillStyle = '#5BB85D';
      for (let gx = x + 28; gx < x + w - 26; gx += 26) {
        ctx.beginPath();
        ctx.arc(gx, wy + 33, 9, Math.PI, 0);
        ctx.fill();
      }
    }
  }
  ctx.restore();
}

function drawModernCafeFacade(ctx, x, y, w, h) {
  ctx.save();
  ctx.fillStyle = '#F7F3EA';
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 3.5;
  ctx.fillRect(x, y, w, h);
  ctx.strokeRect(x, y, w, h);

  // Letreiro moderno "PALMEIRAS"
  roundRectPath(ctx, x + 22, y + 24, w - 44, 42, 8);
  ctx.fillStyle = '#243554';
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#F5CC38';
  ctx.font = '800 18px "Montserrat", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('PALMEIRAS', x + w * 0.5, y + 46);

  // Janelas superiores modernas
  ctx.fillStyle = '#A6DAF4';
  ctx.fillRect(x + 24, y + 86, w - 48, 76);
  ctx.strokeRect(x + 24, y + 86, w - 48, 76);

  // Toldo listrado moderno no térreo
  const awningY = y + h - 135;
  for (let i = 0; i < 6; i++) {
    ctx.fillStyle = i % 2 === 0 ? '#387A6B' : '#FFFFFF';
    ctx.fillRect(x + 12 + i * ((w - 24) / 6), awningY, (w - 24) / 6, 30);
    ctx.strokeRect(x + 12 + i * ((w - 24) / 6), awningY, (w - 24) / 6, 30);
  }

  // Vitrine do café
  ctx.fillStyle = '#D8EFF8';
  ctx.fillRect(x + 24, awningY + 30, w - 48, 105);
  ctx.strokeRect(x + 24, awningY + 30, w - 48, 105);
  ctx.restore();
}

function drawMatureTree(ctx, x, groundY, scale, localTime) {
  const sway = Math.sin(localTime * 1.1 + x * 0.01) * 0.025;
  ctx.save();
  ctx.translate(x, groundY);
  ctx.scale(scale, scale);
  ctx.fillStyle = '#7E5438';
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 3.5;
  roundRectPath(ctx, -14, -155, 28, 155, 8);
  ctx.fill();
  ctx.stroke();

  ctx.translate(0, -170);
  ctx.rotate(sway);
  const puffs = [[-46, 12, 42], [46, 12, 42], [-26, -26, 44], [28, -24, 44], [0, -48, 46], [0, 8, 46]];
  ctx.fillStyle = OUTLINE;
  for (const [px, py, r] of puffs) {
    ctx.beginPath(); ctx.arc(px, py, r + 4, 0, Math.PI * 2); ctx.fill();
  }
  ctx.fillStyle = '#4EA84E';
  for (const [px, py, r] of puffs) {
    ctx.beginPath(); ctx.arc(px, py, r, 0, Math.PI * 2); ctx.fill();
  }
  ctx.fillStyle = '#6CC45A';
  ctx.beginPath(); ctx.arc(-14, -30, 26, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

function drawTallPalm(ctx, x, groundY, scale, localTime) {
  const sway = Math.sin(localTime * 1.4 + x) * 0.04;
  ctx.save();
  ctx.translate(x, groundY);
  ctx.scale(scale, scale);
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 22;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.quadraticCurveTo(16, -120, 32, -250);
  ctx.stroke();
  ctx.strokeStyle = '#B87B4B';
  ctx.lineWidth = 14;
  ctx.stroke();

  ctx.translate(32, -250);
  ctx.rotate(sway);
  for (const a of [-2.7, -2.1, -1.4, -0.6, 0.1, 0.65]) {
    ctx.save();
    ctx.rotate(a);
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(50, -24, 102, 16);
    ctx.quadraticCurveTo(44, -2, 0, 8);
    ctx.closePath();
    ctx.fillStyle = '#4AA64B';
    ctx.fill();
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.restore();
  }
  ctx.restore();
}

function drawModernSideCar(ctx, x, y, color, scale = 1.65) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 2.6;

  // Sombra do carro no asfalto
  ctx.fillStyle = 'rgba(16, 20, 30, 0.30)';
  ctx.beginPath();
  ctx.ellipse(2, 16, 86, 11, 0, 0, Math.PI * 2);
  ctx.fill();

  // Carroceria aerodinâmica
  ctx.beginPath();
  ctx.moveTo(-78, 0);
  ctx.lineTo(-74, -24);
  ctx.quadraticCurveTo(-48, -50, -8, -52);
  ctx.lineTo(36, -50);
  ctx.quadraticCurveTo(68, -42, 82, -16);
  ctx.lineTo(82, 0);
  ctx.closePath();
  ctx.fillStyle = color;
  ctx.fill();
  ctx.stroke();

  // Janela contínua escura
  ctx.beginPath();
  ctx.moveTo(-42, -26);
  ctx.quadraticCurveTo(-24, -44, 24, -44);
  ctx.lineTo(48, -26);
  ctx.closePath();
  ctx.fillStyle = '#38465C';
  ctx.fill();
  ctx.stroke();

  // Rodas
  for (const wx of [-46, 46]) {
    ctx.beginPath();
    ctx.arc(wx, 2, 17, 0, Math.PI * 2);
    ctx.fillStyle = '#262930';
    ctx.fill();
    ctx.beginPath();
    ctx.arc(wx, 2, 8, 0, Math.PI * 2);
    ctx.fillStyle = '#C8D0DC';
    ctx.fill();
  }
  ctx.restore();
}
