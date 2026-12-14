/**
 * library/props/vl01-ato2a-home-community.js
 * RODADA 1 — Cenas A2A_01 a A2A_08 (Casa, Tríptico de Trapaça, Feiras & Igrejas, Gerações 18–77 e Caderno de Campo)
 * construídas integralmente sobre o módulo oficial de personagens expressivos `library/characters/editorial-rig.js`.
 *
 * Padrão rigoroso:
 * - Zero clones em perfil 90º: personagens em `threeQuarter`, `frontThreeQuarter` e `backThreeQuarter`
 *   com OS DOIS OLHOS VISÍVEIS, sobrancelhas articuladas, bocas variadas e atuação facial viva sincronizada à narração.
 * - Zero `stroke()` na sombra sob o queixo (zero anel/coleira preta), golas sempre sobre a base do pescoço.
 * - Zero primitivas cruas (sem boneco de placa de banheiro, sem braço decepado flutuando, sem mão-salsicha).
 * - Todas as cenas em 3 camadas reais (`layer: 'all' | 'bg' | 'mid' | 'fg'`), `t` contínuo e zona inferior (yRatio 0.89) limpa.
 */

import { roundRectPath } from '../../engine/postfx/masks-and-lights.js';
import { idleBreath } from '../../engine/core/easing.js';
import { createRng } from '../../engine/core/timeline.js';
import { VL01_PALETTE } from '../environments/vl01-experiment-room.js';
import {
  RIG_INK,
  drawExpressiveHead,
  drawExpressiveSeatedFrontSofa,
  drawExpressiveWaistUp,
  drawExpressiveWalking,
  drawArticulatedPressHand,
} from '../characters/editorial-rig.js';

const HOME = {
  wallTop: '#4A433D',
  wallMid: '#645B52',
  wallBot: '#4E463F',
  molding: '#36302B',
  floorTop: '#564334',
  floorBot: '#3A2C21',
  woodDark: '#3A2A1E',
  woodMid: '#5D4431',
  woodLight: '#7D5E45',
  sofaBase: '#4B5B66',
  sofaLight: '#637683',
  sofaDark: '#34414A',
  linenCream: '#DDD5C7',
  linenShade: '#B9AFA0',
  sageDark: '#3C5447',
  sageMid: '#547361',
  sageLight: '#779A85',
  terracotta: '#9E624D',
  terracottaDark: '#734435',
  cream: '#EDE7DB',
  lampGlow: '246, 238, 222',
};

function clamp01(v) {
  return Math.max(0, Math.min(1, v));
}

function lerp(a, b, t) {
  return a + (b - a) * t;
}

function drawSoftVignette(ctx, w, h, color = '14, 12, 11', strength = 0.40) {
  const vig = ctx.createRadialGradient(w * 0.5, h * 0.44, w * 0.28, w * 0.5, h * 0.5, w * 0.74);
  vig.addColorStop(0, `rgba(${color}, 0)`);
  vig.addColorStop(1, `rgba(${color}, ${strength.toFixed(3)})`);
  ctx.fillStyle = vig;
  ctx.fillRect(-120, -80, w + 240, h + 160);
}

/**
 * Planta doméstica orgânica em vaso de terracota (caules curvos + folhas lanceoladas com nervura).
 */
function drawOrganicHousePlant(ctx, x, y, t, scale = 1.0) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  ctx.fillStyle = 'rgba(16, 12, 10, 0.34)';
  ctx.beginPath();
  ctx.ellipse(0, 4, 38, 9, 0, 0, Math.PI * 2);
  ctx.fill();

  const leaves = [
    { ang: -0.95, len: 92, w: 22, shade: HOME.sageDark, sway: 0.03 },
    { ang: -0.52, len: 118, w: 26, shade: HOME.sageMid, sway: 0.04 },
    { ang: -0.14, len: 132, w: 27, shade: HOME.sageLight, sway: 0.035 },
    { ang: 0.26, len: 120, w: 25, shade: HOME.sageMid, sway: 0.042 },
    { ang: 0.68, len: 98, w: 23, shade: HOME.sageDark, sway: 0.032 },
    { ang: 1.02, len: 78, w: 19, shade: HOME.sageMid, sway: 0.025 },
  ];

  for (let i = 0; i < leaves.length; i++) {
    const lf = leaves[i];
    const sw = Math.sin(t * 1.15 + i * 1.1) * lf.sway;
    ctx.save();
    ctx.translate(0, -68);
    ctx.rotate(lf.ang + sw);

    ctx.strokeStyle = HOME.sageDark;
    ctx.lineWidth = 4.5;
    ctx.beginPath();
    ctx.moveTo(0, 12);
    ctx.quadraticCurveTo(4, -lf.len * 0.26, 0, -lf.len * 0.42);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(0, -lf.len * 0.22);
    ctx.bezierCurveTo(-lf.w, -lf.len * 0.48, -lf.w * 0.85, -lf.len * 0.85, 0, -lf.len);
    ctx.bezierCurveTo(lf.w * 0.85, -lf.len * 0.85, lf.w, -lf.len * 0.48, 0, -lf.len * 0.22);
    ctx.closePath();
    ctx.fillStyle = lf.shade;
    ctx.fill();
    ctx.strokeStyle = RIG_INK;
    ctx.lineWidth = 2.6;
    ctx.stroke();

    ctx.strokeStyle = 'rgba(232, 240, 232, 0.28)';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(0, -lf.len * 0.26);
    ctx.lineTo(0, -lf.len * 0.90);
    ctx.stroke();
    ctx.restore();
  }

  const tracePot = () => {
    ctx.beginPath();
    ctx.moveTo(-34, -64);
    ctx.lineTo(34, -64);
    ctx.lineTo(25, 0);
    ctx.quadraticCurveTo(0, 6, -25, 0);
    ctx.closePath();
  };
  tracePot();
  const potGrad = ctx.createLinearGradient(-34, 0, 34, 0);
  potGrad.addColorStop(0, HOME.terracottaDark);
  potGrad.addColorStop(0.35, HOME.terracotta);
  potGrad.addColorStop(0.75, '#B2745D');
  potGrad.addColorStop(1, HOME.terracottaDark);
  ctx.fillStyle = potGrad;
  ctx.fill();
  ctx.strokeStyle = RIG_INK;
  ctx.lineWidth = 2.8;
  ctx.stroke();

  roundRectPath(ctx, -39, -76, 78, 16, 6);
  ctx.fillStyle = '#AE7059';
  ctx.fill();
  ctx.stroke();

  ctx.restore();
}

// ============================================================================
// 1. A2A_01 & A2A_03 — SALA DE ESTAR DOMÉSTICA + PERSONAGEM EXPRESSIVO SENTADO
// ============================================================================
export function drawHomeLivingRoomScene(ctx, w, h, t, {
  layer = 'all',
  peekProgress = 0,
  phoneAlert = 0,
  fromCorridor = false,
} = {}) {
  const drawBg = layer === 'all' || layer === 'bg';
  const drawMid = layer === 'all' || layer === 'mid';
  const drawFg = layer === 'all' || layer === 'fg';

  const floorY = h * 0.672; // 484 px -> sofá + pernas + pantufas no tapete 100% ACIMA da legenda
  const lampX = w * 0.295;
  const lampY = h * 0.38;

  if (drawBg) {
    ctx.save();
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';

    // Parede quente-neutra de apartamento
    const wallGrad = ctx.createLinearGradient(0, 0, 0, floorY);
    wallGrad.addColorStop(0, HOME.wallTop);
    wallGrad.addColorStop(0.55, HOME.wallMid);
    wallGrad.addColorStop(1, HOME.wallBot);
    ctx.fillStyle = wallGrad;
    ctx.fillRect(-120, -80, w + 240, floorY + 80);

    // Papel de parede listrado suave
    ctx.fillStyle = 'rgba(255, 248, 236, 0.028)';
    for (let sx = -100; sx < w + 120; sx += 34) {
      ctx.fillRect(sx, -80, 14, floorY + 80);
    }

    // Halo acolhedor do abajur na parede
    const lampPulse = 0.94 + 0.06 * Math.sin(t * 2.1);
    const wallGlow = ctx.createRadialGradient(lampX, lampY + 12, 16, lampX, lampY + 40, 390);
    wallGlow.addColorStop(0, `rgba(${HOME.lampGlow}, ${(0.36 * lampPulse).toFixed(3)})`);
    wallGlow.addColorStop(0.45, `rgba(${HOME.lampGlow}, ${(0.14 * lampPulse).toFixed(3)})`);
    wallGlow.addColorStop(1, `rgba(${HOME.lampGlow}, 0)`);
    ctx.fillStyle = wallGlow;
    ctx.fillRect(-80, -40, w + 160, floorY + 80);

    // Rodapé
    ctx.fillStyle = HOME.molding;
    ctx.fillRect(-120, floorY - 18, w + 240, 18);
    ctx.strokeStyle = RIG_INK;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(-120, floorY - 18);
    ctx.lineTo(w + 120, floorY - 18);
    ctx.stroke();

    // Piso de tábuas de madeira em perspectiva
    const flGrad = ctx.createLinearGradient(0, floorY, 0, h + 80);
    flGrad.addColorStop(0, HOME.floorTop);
    flGrad.addColorStop(1, HOME.floorBot);
    ctx.fillStyle = flGrad;
    ctx.fillRect(-120, floorY, w + 240, h - floorY + 120);

    ctx.strokeStyle = 'rgba(24, 16, 10, 0.34)';
    ctx.lineWidth = 2;
    for (let fy = floorY + 24; fy < h + 60; fy += 26) {
      ctx.beginPath(); ctx.moveTo(-120, fy); ctx.lineTo(w + 120, fy); ctx.stroke();
    }
    for (let px = -80; px < w + 160; px += 170) {
      ctx.beginPath(); ctx.moveTo(px, floorY); ctx.lineTo(px + (px - w * 0.5) * 0.28, h + 60); ctx.stroke();
    }

    // Estante de madeira à esquerda
    const bx = w * 0.055;
    const by = h * 0.11;
    const bw = 192;
    const bh = floorY - by;
    roundRectPath(ctx, bx, by, bw, bh, 5);
    ctx.fillStyle = HOME.woodDark;
    ctx.fill();
    ctx.strokeStyle = RIG_INK;
    ctx.lineWidth = 3;
    ctx.stroke();

    ctx.strokeStyle = HOME.woodMid;
    ctx.lineWidth = 8;
    ctx.strokeRect(bx + 4, by + 4, bw - 8, bh - 8);

    const bookPalette = ['#B8AF9E', '#587063', '#8B6854', '#506478', '#D1C7B6', '#7B5A4C', '#687A84'];
    const rng = createRng('vl01_home_books_v3');
    for (let s = 0; s < 4; s++) {
      const shelfY = by + 86 + s * 90;
      ctx.fillStyle = HOME.woodLight;
      ctx.fillRect(bx + 8, shelfY, bw - 16, 11);
      ctx.strokeStyle = RIG_INK;
      ctx.lineWidth = 2.2;
      ctx.strokeRect(bx + 8, shelfY, bw - 16, 11);

      let curX = bx + 16;
      while (curX < bx + bw - 34) {
        const bW = 14 + Math.floor(rng() * 14);
        const bH = 42 + Math.floor(rng() * 28);
        const tilt = rng() > 0.84 ? 0.14 : 0;
        if (s === 1 && curX > bx + 112 && curX < bx + 142) {
          ctx.fillStyle = HOME.linenCream;
          ctx.beginPath();
          ctx.ellipse(curX + 14, shelfY - 20, 11, 17, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = RIG_INK;
          ctx.lineWidth = 2;
          ctx.stroke();
          curX += 34;
          continue;
        }
        ctx.save();
        ctx.translate(curX + bW * 0.5, shelfY);
        ctx.rotate(tilt);
        ctx.fillStyle = bookPalette[Math.floor(rng() * bookPalette.length)];
        roundRectPath(ctx, -bW * 0.5, -bH, bW, bH, 2);
        ctx.fill();
        ctx.strokeStyle = RIG_INK;
        ctx.lineWidth = 1.8;
        ctx.stroke();
        ctx.fillStyle = 'rgba(255,255,255,0.22)';
        ctx.fillRect(-bW * 0.5 + 2, -bH + 8, bW - 4, 3);
        ctx.restore();
        curX += bW + 3;
      }
    }

    // Quadros emoldurados na parede
    const drawFrame = (fx, fy, fw, fh, artType) => {
      ctx.fillStyle = 'rgba(18, 14, 12, 0.28)';
      ctx.fillRect(fx + 5, fy + 6, fw, fh);
      ctx.fillStyle = HOME.woodMid;
      ctx.fillRect(fx, fy, fw, fh);
      ctx.strokeStyle = RIG_INK;
      ctx.lineWidth = 2.6;
      ctx.strokeRect(fx, fy, fw, fh);
      ctx.fillStyle = HOME.cream;
      ctx.fillRect(fx + 9, fy + 9, fw - 18, fh - 18);

      ctx.save();
      ctx.beginPath();
      ctx.rect(fx + 16, fy + 16, fw - 32, fh - 32);
      ctx.clip();
      if (artType === 'landscape') {
        ctx.fillStyle = '#CAD3D8';
        ctx.fillRect(fx + 16, fy + 16, fw - 32, fh - 32);
        ctx.fillStyle = '#5C7066';
        ctx.beginPath();
        ctx.moveTo(fx + 14, fy + fh - 16);
        ctx.quadraticCurveTo(fx + fw * 0.45, fy + fh * 0.36, fx + fw - 14, fy + fh - 16);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = '#8FA096';
        ctx.beginPath();
        ctx.moveTo(fx + fw * 0.35, fy + fh - 16);
        ctx.quadraticCurveTo(fx + fw * 0.72, fy + fh * 0.46, fx + fw + 8, fy + fh - 16);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = '#DDD3BE';
        ctx.beginPath();
        ctx.arc(fx + fw * 0.72, fy + fh * 0.34, 10, 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.fillStyle = '#DFD8CC';
        ctx.fillRect(fx + 16, fy + 16, fw - 32, fh - 32);
        ctx.strokeStyle = HOME.sageDark;
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        ctx.moveTo(fx + fw * 0.34, fy + fh - 22);
        ctx.quadraticCurveTo(fx + fw * 0.52, fy + fh * 0.50, fx + fw * 0.66, fy + 24);
        ctx.stroke();
        ctx.fillStyle = HOME.sageMid;
        ctx.beginPath();
        ctx.ellipse(fx + fw * 0.45, fy + fh * 0.52, 13, 6, -0.5, 0, Math.PI * 2);
        ctx.ellipse(fx + fw * 0.58, fy + fh * 0.38, 11, 5.5, 0.55, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    };
    drawFrame(w * 0.385, h * 0.115, 136, 94, 'landscape');
    drawFrame(w * 0.515, h * 0.135, 96, 88, 'botanical');

    // Janela noturna urbana com cortinas de linho
    const wx = w * 0.735;
    const wy = h * 0.105;
    const ww = 228;
    const wh = 236;

    const skyGrad = ctx.createLinearGradient(wx, wy, wx, wy + wh);
    skyGrad.addColorStop(0, '#1C283B');
    skyGrad.addColorStop(0.62, '#2A3B52');
    skyGrad.addColorStop(1, '#394D66');
    ctx.fillStyle = skyGrad;
    ctx.fillRect(wx, wy, ww, wh);

    ctx.save();
    ctx.beginPath();
    ctx.rect(wx, wy, ww, wh);
    ctx.clip();
    ctx.fillStyle = '#182233';
    ctx.fillRect(wx, wy + wh - 72, 62, 72);
    ctx.fillRect(wx + 56, wy + wh - 98, 54, 98);
    ctx.fillRect(wx + 106, wy + wh - 62, 60, 62);
    ctx.fillRect(wx + 160, wy + wh - 84, 72, 84);
    ctx.fillStyle = 'rgba(235, 224, 198, 0.38)';
    for (const [lx, ly] of [[wx + 70, wy + wh - 78], [wx + 88, wy + wh - 62], [wx + 178, wy + wh - 64], [wx + 24, wy + wh - 48]]) {
      ctx.fillRect(lx, ly, 8, 10);
    }
    ctx.fillStyle = 'rgba(232, 238, 246, 0.80)';
    ctx.beginPath();
    ctx.arc(wx + ww * 0.70, wy + 50, 14, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    ctx.strokeStyle = HOME.woodLight;
    ctx.lineWidth = 7;
    ctx.strokeRect(wx, wy, ww, wh);
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(wx + ww * 0.5, wy); ctx.lineTo(wx + ww * 0.5, wy + wh);
    ctx.moveTo(wx, wy + wh * 0.52); ctx.lineTo(wx + ww, wy + wh * 0.52);
    ctx.stroke();
    ctx.strokeStyle = RIG_INK;
    ctx.lineWidth = 2.4;
    ctx.strokeRect(wx - 3, wy - 3, ww + 6, wh + 6);

    roundRectPath(ctx, wx - 16, wy + wh, ww + 32, 14, 4);
    ctx.fillStyle = HOME.woodMid;
    ctx.fill();
    ctx.stroke();

    ctx.strokeStyle = HOME.woodDark;
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(wx - 34, wy - 12);
    ctx.lineTo(wx + ww + 34, wy - 12);
    ctx.stroke();

    const cSway = Math.sin(t * 0.9) * 3.5;
    for (const side of [-1, 1]) {
      const cx0 = side < 0 ? wx - 26 : wx + ww - 22;
      const traceCurtain = () => {
        ctx.beginPath();
        ctx.moveTo(cx0, wy - 12);
        ctx.lineTo(cx0 + 48, wy - 12);
        ctx.quadraticCurveTo(cx0 + 46 + cSway * 0.6, wy + wh * 0.5, cx0 + 50 + cSway, wy + wh + 56);
        ctx.lineTo(cx0 - 4 + cSway * 0.5, wy + wh + 56);
        ctx.quadraticCurveTo(cx0 - 2 + cSway * 0.3, wy + wh * 0.5, cx0, wy - 12);
        ctx.closePath();
      };
      traceCurtain();
      ctx.fillStyle = HOME.linenShade;
      ctx.fill();
      ctx.save();
      ctx.clip();
      ctx.fillStyle = 'rgba(255, 250, 240, 0.16)';
      ctx.fillRect(cx0 + 10, wy - 12, 11, wh + 74);
      ctx.fillStyle = 'rgba(28, 22, 18, 0.16)';
      ctx.fillRect(cx0 + 28, wy - 12, 10, wh + 74);
      ctx.restore();
      traceCurtain();
      ctx.strokeStyle = RIG_INK;
      ctx.lineWidth = 2.4;
      ctx.stroke();
    }

    ctx.restore();
  }

  if (drawMid) {
    ctx.save();
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';

    // Tapete tecido em perspectiva (100% acima da legenda!)
    ctx.beginPath();
    ctx.moveTo(w * 0.20, floorY + 8);
    ctx.lineTo(w * 0.80, floorY + 8);
    ctx.lineTo(w * 0.85, floorY + 78);
    ctx.lineTo(w * 0.15, floorY + 78);
    ctx.closePath();
    ctx.fillStyle = '#6C6054';
    ctx.fill();
    ctx.strokeStyle = RIG_INK;
    ctx.lineWidth = 2.4;
    ctx.stroke();

    ctx.strokeStyle = 'rgba(235, 226, 210, 0.34)';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(w * 0.225, floorY + 17);
    ctx.lineTo(w * 0.775, floorY + 17);
    ctx.lineTo(w * 0.815, floorY + 68);
    ctx.lineTo(w * 0.185, floorY + 68);
    ctx.closePath();
    ctx.stroke();

    // Planta orgânica
    drawOrganicHousePlant(ctx, w * 0.225, floorY + 16, t, 0.90);

    // Abajur com cone de luz
    ctx.fillStyle = '#2B2826';
    ctx.strokeStyle = RIG_INK;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.ellipse(lampX, floorY + 18, 28, 7, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.strokeStyle = '#3B3632';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(lampX, floorY + 16);
    ctx.lineTo(lampX, lampY + 24);
    ctx.stroke();

    const coneGrad = ctx.createLinearGradient(lampX, lampY + 18, lampX, floorY + 16);
    coneGrad.addColorStop(0, `rgba(${HOME.lampGlow}, 0.26)`);
    coneGrad.addColorStop(0.6, `rgba(${HOME.lampGlow}, 0.08)`);
    coneGrad.addColorStop(1, `rgba(${HOME.lampGlow}, 0)`);
    ctx.fillStyle = coneGrad;
    ctx.beginPath();
    ctx.moveTo(lampX - 42, lampY + 24);
    ctx.lineTo(lampX + 42, lampY + 24);
    ctx.lineTo(lampX + 128, floorY + 16);
    ctx.lineTo(lampX - 96, floorY + 16);
    ctx.closePath();
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(lampX - 28, lampY - 36);
    ctx.lineTo(lampX + 28, lampY - 36);
    ctx.lineTo(lampX + 44, lampY + 24);
    ctx.lineTo(lampX - 44, lampY + 24);
    ctx.closePath();
    const shadeGrad = ctx.createLinearGradient(lampX, lampY - 36, lampX, lampY + 24);
    shadeGrad.addColorStop(0, '#DFD5C3');
    shadeGrad.addColorStop(1, '#F5EFE2');
    ctx.fillStyle = shadeGrad;
    ctx.fill();
    ctx.strokeStyle = RIG_INK;
    ctx.lineWidth = 2.8;
    ctx.stroke();

    // ---- SOFÁ EM 3/4 (ESTRUTURA + ASSENTO COM PLANO SUPERIOR!) ----
    const sx = w * 0.34;
    const sy = floorY - 122;
    const sw = 382;
    const seatTopY = sy + 64;

    ctx.fillStyle = 'rgba(14, 11, 9, 0.38)';
    ctx.beginPath();
    ctx.ellipse(sx + sw * 0.5, floorY + 26, sw * 0.52, 16, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = HOME.woodMid;
    ctx.strokeStyle = RIG_INK;
    ctx.lineWidth = 2.6;
    for (const lx of [sx + 26, sx + sw - 38]) {
      ctx.beginPath();
      ctx.moveTo(lx, floorY - 4);
      ctx.lineTo(lx + 14, floorY - 4);
      ctx.lineTo(lx + 11, floorY + 22);
      ctx.lineTo(lx + 3, floorY + 22);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }

    roundRectPath(ctx, sx + 14, sy, sw - 28, 76, 16);
    ctx.fillStyle = HOME.sofaDark;
    ctx.fill();
    ctx.lineWidth = 3;
    ctx.stroke();

    for (const [cx, cw] of [[sx + 20, (sw - 46) * 0.5], [sx + 26 + (sw - 46) * 0.5, (sw - 46) * 0.5]]) {
      roundRectPath(ctx, cx, sy + 6, cw, 64, 13);
      ctx.fillStyle = HOME.sofaBase;
      ctx.fill();
      ctx.lineWidth = 2.6;
      ctx.stroke();
      ctx.fillStyle = HOME.sofaDark;
      ctx.beginPath();
      ctx.arc(cx + cw * 0.5, sy + 38, 3.5, 0, Math.PI * 2);
      ctx.fill();
    }

    // Braço direito + manta de tricô dobrada
    roundRectPath(ctx, sx + sw - 34, sy + 36, 38, 88, 12);
    ctx.fillStyle = HOME.sofaBase;
    ctx.fill();
    ctx.lineWidth = 2.8;
    ctx.stroke();

    roundRectPath(ctx, sx + sw - 38, sy + 32, 42, 48, 8);
    ctx.fillStyle = HOME.linenCream;
    ctx.fill();
    ctx.lineWidth = 2.4;
    ctx.stroke();
    ctx.strokeStyle = 'rgba(130, 118, 102, 0.45)';
    ctx.lineWidth = 1.6;
    for (let gy = sy + 42; gy < sy + 74; gy += 8) {
      ctx.beginPath(); ctx.moveTo(sx + sw - 34, gy); ctx.lineTo(sx + sw, gy); ctx.stroke();
    }

    // Almofada terracota
    ctx.save();
    ctx.translate(sx + 68, sy + 48);
    ctx.rotate(-0.14);
    roundRectPath(ctx, -28, -28, 56, 54, 12);
    ctx.fillStyle = '#9A6957';
    ctx.fill();
    ctx.strokeStyle = RIG_INK;
    ctx.lineWidth = 2.6;
    ctx.stroke();
    ctx.restore();

    // Plano superior do assento
    ctx.beginPath();
    ctx.moveTo(sx + 18, seatTopY);
    ctx.lineTo(sx + sw - 18, seatTopY);
    ctx.lineTo(sx + sw - 10, seatTopY + 26);
    ctx.lineTo(sx + 10, seatTopY + 26);
    ctx.closePath();
    ctx.fillStyle = HOME.sofaLight;
    ctx.fill();
    ctx.strokeStyle = RIG_INK;
    ctx.lineWidth = 2.6;
    ctx.stroke();

    const cushW = (sw - 34) * 0.5;
    for (let c = 0; c < 2; c++) {
      const cx = sx + 14 + c * (cushW + 6);
      roundRectPath(ctx, cx, seatTopY + 18, cushW, 28, 8);
      ctx.fillStyle = HOME.sofaBase;
      ctx.fill();
      ctx.stroke();
    }
    roundRectPath(ctx, sx + 14, seatTopY + 44, sw - 28, 18, 5);
    ctx.fillStyle = HOME.sofaDark;
    ctx.fill();
    ctx.stroke();

    // Braço esquerdo
    roundRectPath(ctx, sx - 6, sy + 36, 42, 88, 12);
    ctx.fillStyle = HOME.sofaBase;
    ctx.fill();
    ctx.lineWidth = 2.8;
    ctx.stroke();

    // Smartphone no assento direito (acende vermelho-sinal #E0483E quando phoneAlert sobe)
    const phX = sx + 262;
    const phY = seatTopY + 4;
    if (phoneAlert > 0.02) {
      const pGlow = ctx.createRadialGradient(phX + 18, phY + 4, 4, phX + 18, phY + 4, 110);
      pGlow.addColorStop(0, `rgba(${VL01_PALETTE.signalRedGlow}, ${(0.58 * phoneAlert).toFixed(3)})`);
      pGlow.addColorStop(0.5, `rgba(${VL01_PALETTE.signalRedGlow}, ${(0.18 * phoneAlert).toFixed(3)})`);
      pGlow.addColorStop(1, `rgba(${VL01_PALETTE.signalRedGlow}, 0)`);
      ctx.fillStyle = pGlow;
      ctx.fillRect(phX - 90, phY - 90, 220, 190);
    }
    ctx.save();
    ctx.translate(phX + 18, phY + 4);
    ctx.rotate(-0.10);
    roundRectPath(ctx, -20, -9, 40, 18, 4);
    ctx.fillStyle = phoneAlert > 0.15 ? '#261D24' : '#1E232C';
    ctx.fill();
    ctx.strokeStyle = RIG_INK;
    ctx.lineWidth = 2.4;
    ctx.stroke();
    if (phoneAlert > 0.08) {
      roundRectPath(ctx, -16, -6, 32, 12, 2);
      ctx.fillStyle = `rgba(235, 92, 82, ${(0.88 * phoneAlert).toFixed(3)})`;
      ctx.fill();
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.arc(0, 0, 2.8, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();

    // PERSONAGEM ESGUIO SENTADO DE FRENTE NO SOFÁ DE FRENTE (costas no encosto, pernas descendo no tapete!)
    drawExpressiveSeatedFrontSofa(ctx, sx + 132, seatTopY + 14, t, {
      peekProgress,
      phoneAlert,
      scale: 0.96,
    });

    // Mesinha lateral com livro e caneca fumegante
    const tx = sx + sw + 22;
    const ty = floorY - 36;
    const tw = 148;

    ctx.fillStyle = 'rgba(14, 11, 9, 0.34)';
    ctx.beginPath();
    ctx.ellipse(tx + tw * 0.5, floorY + 24, tw * 0.48, 10, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = HOME.woodDark;
    ctx.strokeStyle = RIG_INK;
    ctx.lineWidth = 2.4;
    ctx.fillRect(tx + 14, ty + 14, 11, 46);
    ctx.strokeRect(tx + 14, ty + 14, 11, 46);
    ctx.fillRect(tx + tw - 25, ty + 14, 11, 46);
    ctx.strokeRect(tx + tw - 25, ty + 14, 11, 46);

    roundRectPath(ctx, tx, ty, tw, 15, 5);
    ctx.fillStyle = HOME.woodLight;
    ctx.fill();
    ctx.stroke();

    roundRectPath(ctx, tx + 16, ty - 11, 56, 11, 2);
    ctx.fillStyle = '#4C6070';
    ctx.fill();
    ctx.stroke();

    roundRectPath(ctx, tx + 96, ty - 26, 24, 26, 4);
    ctx.fillStyle = HOME.cream;
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = HOME.cream;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(tx + 120, ty - 13, 6.5, -Math.PI * 0.5, Math.PI * 0.5);
    ctx.stroke();
    ctx.strokeStyle = RIG_INK;
    ctx.lineWidth = 1.6;
    ctx.stroke();

    ctx.strokeStyle = 'rgba(244, 238, 228, 0.32)';
    ctx.lineWidth = 1.8;
    for (let v = 0; v < 2; v++) {
      const ph = (t * 0.8 + v * 0.5) % 1;
      const vx = tx + 104 + v * 8 + Math.sin(t * 2 + v) * 3;
      ctx.beginPath();
      ctx.moveTo(vx, ty - 28 - ph * 10);
      ctx.quadraticCurveTo(vx + 5, ty - 38 - ph * 16, vx - 2, ty - 48 - ph * 22);
      ctx.stroke();
    }

    ctx.restore();
  }

  if (drawFg) {
    ctx.save();
    if (fromCorridor) {
      ctx.fillStyle = '#1B1715';
      ctx.fillRect(-100, -80, 178, h + 160);
      ctx.fillRect(w - 78, -80, 178, h + 160);
      ctx.strokeStyle = 'rgba(235, 226, 210, 0.14)';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(78, -80); ctx.lineTo(78, h + 80);
      ctx.moveTo(w - 78, -80); ctx.lineTo(w - 78, h + 80);
      ctx.stroke();
    } else {
      ctx.fillStyle = '#1F2B25';
      ctx.beginPath();
      ctx.moveTo(-40, h + 40);
      ctx.bezierCurveTo(-15, h - 130, 52, h - 105, 62, h + 40);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = '#25332C';
      ctx.beginPath();
      ctx.moveTo(w + 40, h + 40);
      ctx.bezierCurveTo(w + 15, h - 110, w - 45, h - 85, w - 58, h + 40);
      ctx.closePath();
      ctx.fill();
    }

    const rng = createRng('home_dust_v3');
    for (let i = 0; i < 16; i++) {
      const px = rng() * w;
      const py = (rng() * h * 0.78 + t * (4 + rng() * 5)) % (h * 0.78);
      const r = 1.2 + rng() * 1.8;
      ctx.fillStyle = `rgba(${HOME.lampGlow}, ${(0.14 + rng() * 0.16).toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(px + Math.sin(t * 0.7 + i) * 7, py, r, 0, Math.PI * 2);
      ctx.fill();
    }

    drawSoftVignette(ctx, w, h, '14, 11, 10', fromCorridor ? 0.48 : 0.36);
    ctx.restore();
  }
}

// ============================================================================
// 2. A2A_02 — INSERTO TÁTIL NA MESINHA DE CASA ("desligar tudo · 15:00")
// ============================================================================
export function drawTurnOffDevicesInsert(ctx, w, h, t, {
  layer = 'all',
  switchProgress = 0,
} = {}) {
  const drawBg = layer === 'all' || layer === 'bg';
  const drawMid = layer === 'all' || layer === 'mid';
  const drawFg = layer === 'all' || layer === 'fg';
  const sw = clamp01(switchProgress);

  if (drawBg) {
    ctx.save();
    const wallGrad = ctx.createLinearGradient(0, 0, 0, h * 0.38);
    wallGrad.addColorStop(0, '#3D3630');
    wallGrad.addColorStop(1, '#544A41');
    ctx.fillStyle = wallGrad;
    ctx.fillRect(-120, -80, w + 240, h * 0.42 + 80);

    const lGlow = ctx.createRadialGradient(w * 0.18, h * 0.12, 10, w * 0.18, h * 0.16, 460);
    lGlow.addColorStop(0, `rgba(${HOME.lampGlow}, 0.34)`);
    lGlow.addColorStop(1, `rgba(${HOME.lampGlow}, 0)`);
    ctx.fillStyle = lGlow;
    ctx.fillRect(-80, -80, w * 0.65, h * 0.6);

    const deskY = h * 0.34;
    const deskGrad = ctx.createLinearGradient(0, deskY, 0, h + 80);
    deskGrad.addColorStop(0, '#6B4F3A');
    deskGrad.addColorStop(0.5, '#543D2C');
    deskGrad.addColorStop(1, '#3A291E');
    ctx.fillStyle = deskGrad;
    ctx.fillRect(-120, deskY, w + 240, h - deskY + 120);

    ctx.strokeStyle = 'rgba(246, 236, 218, 0.22)';
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(-120, deskY); ctx.lineTo(w + 120, deskY); ctx.stroke();

    ctx.strokeStyle = 'rgba(26, 16, 10, 0.22)';
    ctx.lineWidth = 2;
    for (let gy = deskY + 26; gy < h + 40; gy += 32) {
      ctx.beginPath();
      ctx.moveTo(-100, gy);
      ctx.bezierCurveTo(w * 0.3, gy - 6, w * 0.7, gy + 7, w + 100, gy - 2);
      ctx.stroke();
    }
    ctx.restore();
  }

  if (drawMid) {
    ctx.save();
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';

    // Relógio analógico 15 MIN
    const cx = w * 0.26;
    const cy = h * 0.49;
    ctx.fillStyle = 'rgba(16, 10, 6, 0.42)';
    ctx.beginPath();
    ctx.ellipse(cx + 8, cy + 104, 118, 22, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#4B443E';
    ctx.strokeStyle = RIG_INK;
    ctx.lineWidth = 3;
    for (const dx of [-58, 58]) {
      ctx.beginPath();
      ctx.ellipse(cx + dx, cy + 94, 14, 10, dx < 0 ? 0.35 : -0.35, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }

    ctx.beginPath();
    ctx.arc(cx, cy, 102, 0, Math.PI * 2);
    const bodyGrad = ctx.createLinearGradient(cx - 90, cy - 90, cx + 90, cy + 90);
    bodyGrad.addColorStop(0, '#6E8277');
    bodyGrad.addColorStop(1, '#3B4B43');
    ctx.fillStyle = bodyGrad;
    ctx.fill();
    ctx.lineWidth = 3.6;
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(cx, cy, 84, 0, Math.PI * 2);
    ctx.fillStyle = HOME.cream;
    ctx.fill();
    ctx.lineWidth = 2.6;
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.arc(cx, cy, 74, -Math.PI * 0.5, 0);
    ctx.closePath();
    ctx.fillStyle = 'rgba(84, 115, 97, 0.20)';
    ctx.fill();

    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2 - Math.PI * 0.5;
      const major = i % 3 === 0;
      ctx.strokeStyle = RIG_INK;
      ctx.lineWidth = major ? 3.2 : 1.8;
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(a) * (major ? 64 : 70), cy + Math.sin(a) * (major ? 64 : 70));
      ctx.lineTo(cx + Math.cos(a) * 77, cy + Math.sin(a) * 77);
      ctx.stroke();
    }

    const secAng = -Math.PI * 0.5 + (t % 60) * (Math.PI * 2 / 60);
    ctx.strokeStyle = RIG_INK;
    ctx.lineWidth = 4.6;
    ctx.beginPath();
    ctx.moveTo(cx, cy); ctx.lineTo(cx, cy - 42);
    ctx.moveTo(cx, cy); ctx.lineTo(cx + 56, cy);
    ctx.stroke();

    ctx.strokeStyle = '#734435';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(cx - Math.cos(secAng) * 14, cy - Math.sin(secAng) * 14);
    ctx.lineTo(cx + Math.cos(secAng) * 66, cy + Math.sin(secAng) * 66);
    ctx.stroke();

    ctx.fillStyle = RIG_INK;
    ctx.beginPath();
    ctx.arc(cx, cy, 6, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#4B453F';
    ctx.font = '700 13px "Segoe UI", Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('15 MIN', cx, cy + 44);

    // Controle remoto
    ctx.save();
    ctx.translate(w * 0.48, h * 0.44);
    ctx.rotate(-0.18);
    ctx.fillStyle = 'rgba(14, 9, 6, 0.36)';
    roundRectPath(ctx, -22, -62, 52, 134, 12);
    ctx.fill();
    roundRectPath(ctx, -26, -68, 52, 134, 12);
    ctx.fillStyle = '#2F343D';
    ctx.fill();
    ctx.strokeStyle = RIG_INK;
    ctx.lineWidth = 2.8;
    ctx.stroke();
    ctx.fillStyle = '#4D5563';
    for (let r = 0; r < 5; r++) {
      for (let c = 0; c < 3; c++) {
        ctx.beginPath();
        ctx.arc(-12 + c * 12, -34 + r * 17, 3.6, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.restore();

    // Smartphone sendo silenciado/desligado
    const px = w * 0.63;
    const py = h * 0.54;
    ctx.save();
    ctx.translate(px, py);
    ctx.rotate(-0.08);
    ctx.fillStyle = 'rgba(14, 9, 6, 0.44)';
    roundRectPath(ctx, -78, -118, 172, 246, 22);
    ctx.fill();

    roundRectPath(ctx, -86, -124, 172, 246, 22);
    ctx.fillStyle = '#252B36';
    ctx.fill();
    ctx.strokeStyle = RIG_INK;
    ctx.lineWidth = 3.4;
    ctx.stroke();

    const screenBright = 1 - sw * 0.88;
    roundRectPath(ctx, -74, -108, 148, 214, 12);
    ctx.fillStyle = `rgb(${Math.round(28 + 38 * screenBright)}, ${Math.round(33 + 48 * screenBright)}, ${Math.round(44 + 62 * screenBright)})`;
    ctx.fill();
    ctx.strokeStyle = '#151922';
    ctx.lineWidth = 2;
    ctx.stroke();

    const toggleX = -28;
    const toggleY = -12;
    roundRectPath(ctx, toggleX, toggleY, 56, 28, 14);
    ctx.fillStyle = sw > 0.55 ? '#36434E' : '#587868';
    ctx.fill();
    ctx.strokeStyle = RIG_INK;
    ctx.lineWidth = 2;
    ctx.stroke();

    const knobX = lerp(toggleX + 42, toggleX + 14, sw);
    ctx.fillStyle = HOME.cream;
    ctx.beginPath();
    ctx.arc(knobX, toggleY + 14, 10.5, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = `rgba(235, 232, 225, ${(0.35 + 0.55 * (1 - sw * 0.65)).toFixed(3)})`;
    ctx.font = '700 13px "Segoe UI", Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(sw > 0.55 ? 'DESLIGADO' : 'NOTIFICAÇÕES', 0, toggleY + 52);

    ctx.fillStyle = 'rgba(255, 255, 255, 0.05)';
    ctx.beginPath();
    ctx.moveTo(-70, -104); ctx.lineTo(-10, -104); ctx.lineTo(-70, 12);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    // Mão articulada entrando da direita acionando o toggle
    const handPullOut = clamp01((sw - 0.72) / 0.28);
    const handX = px + lerp(16, -6, clamp01(sw * 1.4)) + handPullOut * 145;
    const handY = py - 4 + handPullOut * 48;
    drawArticulatedPressHand(ctx, handX, handY, {
      scale: 1.08,
      angle: 0.14,
      sleeveColor: '#486054',
      cuffColor: '#364A40',
    });

    ctx.restore();
  }

  if (drawFg) {
    ctx.save();
    ctx.fillStyle = 'rgba(38, 28, 22, 0.45)';
    ctx.beginPath();
    ctx.ellipse(w * 0.94, h * 0.86, 86, 62, -0.2, 0, Math.PI * 2);
    ctx.fill();
    drawSoftVignette(ctx, w, h, '16, 12, 10', 0.36);
    ctx.restore();
  }
}

// ============================================================================
// 3. A2A_04 — CLOSE-UP EXPRESSIVO 3/4 (CULPA + TENTAÇÃO) + DADO LIMPO "32%"
// ============================================================================
export function drawCheat32Closeup(ctx, w, h, t, {
  layer = 'all',
  dataProgress = 0,
} = {}) {
  const drawBg = layer === 'all' || layer === 'bg';
  const drawMid = layer === 'all' || layer === 'mid';
  const drawFg = layer === 'all' || layer === 'fg';
  const dp = clamp01(dataProgress);

  if (drawBg) {
    ctx.save();
    const bgGrad = ctx.createLinearGradient(0, 0, w, h);
    bgGrad.addColorStop(0, '#36302B');
    bgGrad.addColorStop(0.55, '#2A2522');
    bgGrad.addColorStop(1, '#1E1B1A');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(-120, -80, w + 240, h + 160);

    const b1 = ctx.createRadialGradient(w * 0.14, h * 0.26, 12, w * 0.14, h * 0.26, 220);
    b1.addColorStop(0, `rgba(${HOME.lampGlow}, 0.26)`);
    b1.addColorStop(1, `rgba(${HOME.lampGlow}, 0)`);
    ctx.fillStyle = b1;
    ctx.fillRect(-40, -40, 440, 440);

    const rPulse = 0.85 + 0.15 * Math.sin(t * 3.8);
    const rGlow = ctx.createRadialGradient(w * 0.44, h * 0.50, 14, w * 0.44, h * 0.50, 320);
    rGlow.addColorStop(0, `rgba(${VL01_PALETTE.signalRedGlow}, ${(0.40 * rPulse).toFixed(3)})`);
    rGlow.addColorStop(0.55, `rgba(${VL01_PALETTE.signalRedGlow}, ${(0.12 * rPulse).toFixed(3)})`);
    rGlow.addColorStop(1, `rgba(${VL01_PALETTE.signalRedGlow}, 0)`);
    ctx.fillStyle = rGlow;
    ctx.fillRect(w * 0.12, h * 0.08, w * 0.65, h * 0.82);
    ctx.restore();
  }

  if (drawMid) {
    ctx.save();
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    const breath = (idleBreath(t, 3.0) - 0.5) * 3.2;

    // ---- 1. PERSONAGEM EM CLOSE-UP 3/4 ESGUIO E PROPORCIONAL (padrão Rua das Palmeiras 2: tronco ~= cabeça!) ----
    ctx.save();
    ctx.translate(w * 0.275, h * 0.50 + breath);

    // Tronco esguio e limpo (largura ~186 px para cabeça ~184 px — ZERO tronco inchado!)
    const traceTorso = () => {
      roundRectPath(ctx, -92, 56, 184, 210, 44);
    };
    traceTorso();
    const swGrad = ctx.createLinearGradient(-92, 56, 92, 220);
    swGrad.addColorStop(0, '#32453C');
    swGrad.addColorStop(0.55, '#4A6357');
    swGrad.addColorStop(1, '#5D776A');
    ctx.fillStyle = swGrad;
    ctx.fill();
    ctx.strokeStyle = RIG_INK;
    ctx.lineWidth = 3.2;
    ctx.stroke();

    // Braço esquerdo esguio descendo ao lado do corpo
    ctx.strokeStyle = RIG_INK;
    ctx.lineWidth = 38;
    ctx.beginPath();
    ctx.moveTo(-88, 102);
    ctx.quadraticCurveTo(-116, 182, -108, 270);
    ctx.stroke();
    ctx.strokeStyle = '#3F564A';
    ctx.lineWidth = 31;
    ctx.stroke();

    // Cabeça 3/4 expressiva generosa e proporcional (ANTES da gola!)
    ctx.save();
    ctx.translate(2, -48);
    ctx.rotate(0.06 + Math.sin(t * 1.2) * 0.02);
    ctx.scale(1.96, 1.96);
    drawExpressiveHead(ctx, {
      facing: 1,
      viewAngle: 'threeQuarter',
      t,
      seed: 21,
      skin: '#E5BE9E',
      skinShade: '#C09474',
      hairColor: '#2F2625',
      hairStyle: 'shortSidePart',
      expression: dp > 0.45 ? 'guilty' : 'tempted',
      gazeX: 0.72,
      gazeY: 0.24,
      redGlow: 0.92,
      showSweat: dp > 0.35,
      lw: 1.55,
    });
    ctx.restore();

    // Gola careca creme SOBRE a base do pescoço
    ctx.beginPath();
    ctx.moveTo(-42, 58);
    ctx.quadraticCurveTo(2, 86, 44, 60);
    ctx.lineTo(36, 46);
    ctx.quadraticCurveTo(2, 68, -34, 46);
    ctx.closePath();
    ctx.fillStyle = HOME.linenCream;
    ctx.fill();
    ctx.strokeStyle = RIG_INK;
    ctx.lineWidth = 3.0;
    ctx.stroke();

    // Braço direito esguio nascendo REALMENTE do ombro direito (x=82, y=102) e erguendo o celular!
    const phoneBob = Math.sin(t * 1.8) * 3;
    ctx.strokeStyle = RIG_INK;
    ctx.lineWidth = 38;
    ctx.beginPath();
    ctx.moveTo(82, 104);
    ctx.quadraticCurveTo(146, 206, 214, 80 + phoneBob);
    ctx.stroke();
    ctx.strokeStyle = '#4A6357';
    ctx.lineWidth = 31;
    ctx.stroke();

    // Smartphone + mão articulada exatamente no punho conectado ao braço!
    ctx.save();
    ctx.translate(216, 4 + phoneBob);
    ctx.rotate(-0.22);

    roundRectPath(ctx, -22, 68, 46, 18, 6);
    ctx.fillStyle = '#364A40';
    ctx.fill();
    ctx.strokeStyle = RIG_INK;
    ctx.lineWidth = 3.0;
    ctx.stroke();

    ctx.fillStyle = '#C09474';
    for (const fy of [-30, -9, 12, 33]) {
      roundRectPath(ctx, -36, fy, 24, 16, 7);
      ctx.fill();
      ctx.stroke();
    }
    roundRectPath(ctx, -24, -74, 42, 144, 10);
    ctx.fillStyle = '#1E232E';
    ctx.fill();
    ctx.stroke();
    roundRectPath(ctx, -20, -66, 13, 128, 4);
    ctx.fillStyle = VL01_PALETTE.signalRed;
    ctx.fill();
    ctx.fillStyle = 'rgba(255, 224, 218, 0.85)';
    ctx.fillRect(-16, -30, 5.5, 34);

    ctx.beginPath();
    ctx.moveTo(-8, 72);
    ctx.quadraticCurveTo(28, 70, 34, 34);
    ctx.quadraticCurveTo(36, 2, 14, -6);
    ctx.quadraticCurveTo(-2, -8, -4, 6);
    ctx.quadraticCurveTo(-2, 20, 12, 22);
    ctx.lineTo(12, 58);
    ctx.closePath();
    ctx.fillStyle = '#E5BE9E';
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    ctx.restore(); // fim close-up

    // ---- 2. DADO EDITORIAL LIMPO À DIREITA: "32%" ----
    const dx = w * 0.62;
    const dy = h * 0.42;
    ctx.save();
    ctx.globalAlpha = clamp01(dp * 1.4);

    ctx.strokeStyle = 'rgba(237, 231, 219, 0.22)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(dx - 38, dy - 130);
    ctx.lineTo(dx - 38, dy + 125);
    ctx.stroke();

    const val = Math.round(32 * dp);
    ctx.fillStyle = VL01_PALETTE.signalRed;
    ctx.font = '800 132px "Segoe UI", Arial, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(`${val}%`, dx, dy + 12);

    ctx.fillStyle = HOME.cream;
    ctx.font = '700 22px "Segoe UI", Arial, sans-serif';
    ctx.fillText('TRAPACEARAM EM CASA', dx + 6, dy + 54);

    const activeDots = 3.2 * dp;
    for (let i = 0; i < 10; i++) {
      const px = dx + 14 + i * 31;
      const py = dy + 94;
      const fillAmt = clamp01(activeDots - i);
      ctx.beginPath();
      ctx.arc(px, py, 8.5, 0, Math.PI * 2);
      ctx.fillStyle = fillAmt > 0.35 ? VL01_PALETTE.signalRed : 'rgba(237, 231, 219, 0.18)';
      ctx.fill();
      if (fillAmt > 0.35) {
        ctx.strokeStyle = 'rgba(255, 190, 182, 0.45)';
        ctx.lineWidth = 1.6;
        ctx.stroke();
      }
    }
    ctx.restore();

    ctx.restore();
  }

  if (drawFg) {
    ctx.save();
    drawSoftVignette(ctx, w, h, '12, 10, 9', 0.38);
    ctx.restore();
  }
}

// ============================================================================
// 4. A2A_05 — SPLIT-SCREEN EDITORIAL EM 3 PAINÉIS CINEMATOGRÁFICOS
//    (1) Corpo 3/4 conectado segurando celular | (2) Mão articulada apertando play no rádio | (3) Humano completo saindo pra porta
// ============================================================================
export function drawCheatTriptych(ctx, w, h, t, {
  layer = 'all',
  p1 = 0,
  p2 = 0,
  p3 = 0,
} = {}) {
  const drawBg = layer === 'all' || layer === 'bg';
  const drawMid = layer === 'all' || layer === 'mid';
  const drawFg = layer === 'all' || layer === 'fg';

  const padX = 48;
  const gap = 22;
  const panelW = (w - padX * 2 - gap * 2) / 3;
  const panelY = 44;
  const panelH = 524; // termina em y=568 -> 100% acima da legenda longform

  if (drawBg) {
    ctx.save();
    ctx.fillStyle = '#191614';
    ctx.fillRect(-120, -80, w + 240, h + 160);
    ctx.restore();
  }

  if (drawMid) {
    ctx.save();
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';

    const panels = [
      { idx: 0, prog: clamp01(p1), x: padX },
      { idx: 1, prog: clamp01(p2), x: padX + panelW + gap },
      { idx: 2, prog: clamp01(p3), x: padX + (panelW + gap) * 2 },
    ];

    for (const pn of panels) {
      const { idx, prog, x } = pn;
      const slideY = (1 - prog) * 30;
      ctx.save();
      ctx.globalAlpha = Math.min(1, prog * 1.6);
      ctx.translate(0, slideY);

      roundRectPath(ctx, x, panelY, panelW, panelH, 12);
      ctx.save();
      ctx.clip();

      if (idx === 0) {
        // ---- PAINEL 1: CORPO COMPLETO EM 3/4 COM BRAÇOS CONECTADOS AOS OMBROS SEGURANDO O CELULAR ----
        const bg1 = ctx.createLinearGradient(x, panelY, x, panelY + panelH);
        bg1.addColorStop(0, '#4E463E');
        bg1.addColorStop(0.65, '#3A332D');
        bg1.addColorStop(1, '#26211D');
        ctx.fillStyle = bg1;
        ctx.fillRect(x, panelY, panelW, panelH);

        // Quadro na parede
        ctx.fillStyle = '#5B5147';
        ctx.fillRect(x + 28, panelY + 34, 118, 86);
        ctx.fillStyle = '#D5CCC0';
        ctx.fillRect(x + 36, panelY + 42, 102, 70);
        ctx.fillStyle = '#6A7B70';
        ctx.beginPath();
        ctx.moveTo(x + 36, panelY + 112);
        ctx.quadraticCurveTo(x + 84, panelY + 66, x + 138, panelY + 112);
        ctx.closePath();
        ctx.fill();

        // Encosto do sofá atrás
        roundRectPath(ctx, x - 20, panelY + 236, panelW * 0.78, 250, 26);
        ctx.fillStyle = HOME.sofaBase;
        ctx.fill();
        ctx.strokeStyle = RIG_INK;
        ctx.lineWidth = 3;
        ctx.stroke();

        // Halo vermelho-sinal irradiando do celular
        const glow1 = ctx.createRadialGradient(x + panelW * 0.72, panelY + 332, 8, x + panelW * 0.62, panelY + 300, 220);
        glow1.addColorStop(0, `rgba(${VL01_PALETTE.signalRedGlow}, 0.52)`);
        glow1.addColorStop(0.55, `rgba(${VL01_PALETTE.signalRedGlow}, 0.14)`);
        glow1.addColorStop(1, `rgba(${VL01_PALETTE.signalRedGlow}, 0)`);
        ctx.fillStyle = glow1;
        ctx.fillRect(x, panelY, panelW, panelH);

        // Personagem expressivo completo em 3/4 (ambos os braços nascendo dos ombros e segurando o celular!)
        drawExpressiveWaistUp(ctx, x + panelW * 0.40, panelY + 468, t, {
          facing: 1,
          viewAngle: 'threeQuarter',
          scale: 1.56,
          seed: 41,
          skin: '#E2BA9B',
          skinShade: '#BE9070',
          hairColor: '#2D2524',
          hairStyle: 'shortSidePart',
          shirtColor: '#4B6457',
          shirtDark: '#364A40',
          shirtAccent: HOME.linenCream,
          expression: 'tempted',
          gazeX: 0.78,
          gazeY: 0.32,
          redGlow: 0.90,
          pose: 'holdPhone',
        });
      } else if (idx === 1) {
        // ---- PAINEL 2: RÁDIO/APARELHO DE SOM RECONHECÍVEL + MÃO ARTICULADA COM DEDOS REAIS ----
        const bg2 = ctx.createLinearGradient(x, panelY, x, panelY + panelH);
        bg2.addColorStop(0, '#50473F');
        bg2.addColorStop(0.62, '#3E362F');
        bg2.addColorStop(1, '#2B221B');
        ctx.fillStyle = bg2;
        ctx.fillRect(x, panelY, panelW, panelH);

        ctx.fillStyle = '#6A4E39';
        ctx.fillRect(x, panelY + 332, panelW, panelH - 332);
        ctx.strokeStyle = RIG_INK;
        ctx.lineWidth = 2.8;
        ctx.beginPath();
        ctx.moveTo(x, panelY + 332);
        ctx.lineTo(x + panelW, panelY + 332);
        ctx.stroke();

        const spX = x + panelW * 0.44;
        const spY = panelY + 292;
        for (let r = 0; r < 4; r++) {
          const ph = (t * 0.72 + r * 0.25) % 1;
          const rad = 70 + ph * 165;
          const alpha = (1 - ph) * 0.36;
          ctx.strokeStyle = `rgba(238, 230, 214, ${alpha.toFixed(3)})`;
          ctx.lineWidth = 3 * (1 - ph * 0.5);
          ctx.beginPath();
          ctx.arc(spX - 42, spY, rad, -Math.PI * 0.88, -Math.PI * 0.12);
          ctx.stroke();
        }

        ctx.fillStyle = 'rgba(18, 12, 8, 0.42)';
        ctx.beginPath();
        ctx.ellipse(spX, spY + 62, 134, 16, 0, 0, Math.PI * 2);
        ctx.fill();

        roundRectPath(ctx, spX - 122, spY - 62, 244, 120, 14);
        const radGrad = ctx.createLinearGradient(spX, spY - 62, spX, spY + 58);
        radGrad.addColorStop(0, '#7A5940');
        radGrad.addColorStop(1, '#4C3625');
        ctx.fillStyle = radGrad;
        ctx.fill();
        ctx.strokeStyle = RIG_INK;
        ctx.lineWidth = 3.2;
        ctx.stroke();

        roundRectPath(ctx, spX - 108, spY - 48, 216, 92, 8);
        ctx.fillStyle = '#332C27';
        ctx.fill();
        ctx.stroke();

        const bass = 1 + Math.sin(t * 9.5) * 0.025;
        roundRectPath(ctx, spX - 98, spY - 38, 112, 72, 6);
        ctx.fillStyle = '#4B443D';
        ctx.fill();
        ctx.stroke();
        ctx.strokeStyle = 'rgba(26, 22, 18, 0.42)';
        ctx.lineWidth = 1.6;
        for (let gx = spX - 90; gx < spX + 10; gx += 10) {
          ctx.beginPath(); ctx.moveTo(gx, spY - 36); ctx.lineTo(gx, spY + 32); ctx.stroke();
        }
        ctx.strokeStyle = 'rgba(237, 231, 219, 0.16)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(spX - 42, spY - 2, 24 * bass, 0, Math.PI * 2);
        ctx.stroke();

        roundRectPath(ctx, spX + 24, spY - 38, 74, 24, 4);
        ctx.fillStyle = '#D8D1C2';
        ctx.fill();
        ctx.strokeStyle = RIG_INK;
        ctx.lineWidth = 2;
        ctx.stroke();
        ctx.strokeStyle = '#585048';
        ctx.lineWidth = 1.4;
        for (let tx = spX + 32; tx <= spX + 90; tx += 9) {
          ctx.beginPath(); ctx.moveTo(tx, spY - 32); ctx.lineTo(tx, spY - 20); ctx.stroke();
        }
        ctx.strokeStyle = '#9E463A';
        ctx.lineWidth = 2.4;
        ctx.beginPath(); ctx.moveTo(spX + 64, spY - 36); ctx.lineTo(spX + 64, spY - 16); ctx.stroke();

        const btnX = spX + 62;
        const btnY = spY + 14;
        ctx.beginPath();
        ctx.arc(btnX, btnY, 20, 0, Math.PI * 2);
        ctx.fillStyle = HOME.cream;
        ctx.fill();
        ctx.strokeStyle = RIG_INK;
        ctx.lineWidth = 2.8;
        ctx.stroke();
        ctx.fillStyle = '#332C27';
        ctx.beginPath();
        ctx.moveTo(btnX - 5, btnY - 8);
        ctx.lineTo(btnX + 9, btnY);
        ctx.lineTo(btnX - 5, btnY + 8);
        ctx.closePath();
        ctx.fill();

        const pressMove = Math.sin(t * 2.6) * 4;
        drawArticulatedPressHand(ctx, btnX + 8 + pressMove, btnY + 2, {
          scale: 0.96,
          angle: -0.14,
          sleeveColor: '#5B6774',
          cuffColor: '#414B56',
        });
      } else {
        // ---- PAINEL 3: POLTRONA + HUMANO ARTICULADO DE COSTAS/3/4 INDO PARA A PORTA ILUMINADA ----
        const bg3 = ctx.createLinearGradient(x, panelY, x, panelY + panelH);
        bg3.addColorStop(0, '#4B443D');
        bg3.addColorStop(0.66, '#3B342E');
        bg3.addColorStop(1, '#2D241E');
        ctx.fillStyle = bg3;
        ctx.fillRect(x, panelY, panelW, panelH);

        const f3Y = panelY + 378;
        ctx.fillStyle = '#5A4434';
        ctx.fillRect(x, f3Y, panelW, panelH - 378);
        ctx.strokeStyle = RIG_INK;
        ctx.lineWidth = 2.4;
        ctx.beginPath(); ctx.moveTo(x, f3Y); ctx.lineTo(x + panelW, f3Y); ctx.stroke();

        ctx.fillStyle = '#38302A';
        ctx.fillRect(x, f3Y - 14, panelW, 14);

        const doorX = x + panelW - 124;
        const doorY = panelY + 114;
        const doorW = 92;
        const doorH = f3Y - doorY;

        const hallBeam = ctx.createLinearGradient(doorX + doorW, f3Y, doorX - 95, f3Y + 110);
        hallBeam.addColorStop(0, 'rgba(222, 232, 240, 0.34)');
        hallBeam.addColorStop(1, 'rgba(222, 232, 240, 0)');
        ctx.fillStyle = hallBeam;
        ctx.beginPath();
        ctx.moveTo(doorX, f3Y); ctx.lineTo(doorX + doorW, f3Y);
        ctx.lineTo(doorX + doorW - 20, panelY + panelH); ctx.lineTo(doorX - 115, panelY + panelH);
        ctx.closePath();
        ctx.fill();

        const hallGrad = ctx.createLinearGradient(doorX, doorY, doorX, f3Y);
        hallGrad.addColorStop(0, '#96A6B4');
        hallGrad.addColorStop(1, '#6C7D8D');
        ctx.fillStyle = hallGrad;
        ctx.fillRect(doorX, doorY, doorW, doorH);
        ctx.strokeStyle = RIG_INK;
        ctx.lineWidth = 3;
        ctx.strokeRect(doorX, doorY, doorW, doorH);

        ctx.beginPath();
        ctx.moveTo(doorX + doorW, doorY);
        ctx.lineTo(doorX + doorW + 28, doorY + 16);
        ctx.lineTo(doorX + doorW + 28, f3Y + 18);
        ctx.lineTo(doorX + doorW, f3Y);
        ctx.closePath();
        ctx.fillStyle = HOME.woodLight;
        ctx.fill();
        ctx.stroke();

        // Poltrona vazia recém-deixada
        const chX = x + 30;
        const chY = f3Y - 124;
        ctx.fillStyle = 'rgba(18, 12, 8, 0.36)';
        ctx.beginPath();
        ctx.ellipse(chX + 62, f3Y + 18, 66, 12, 0, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = HOME.woodDark;
        ctx.strokeStyle = RIG_INK;
        ctx.lineWidth = 2.4;
        ctx.fillRect(chX + 14, f3Y - 8, 10, 24);
        ctx.strokeRect(chX + 14, f3Y - 8, 10, 24);
        ctx.fillRect(chX + 98, f3Y - 8, 10, 24);
        ctx.strokeRect(chX + 98, f3Y - 8, 10, 24);

        roundRectPath(ctx, chX + 12, chY, 100, 92, 16);
        ctx.fillStyle = HOME.sofaBase;
        ctx.fill();
        ctx.lineWidth = 2.8;
        ctx.stroke();

        ctx.beginPath();
        ctx.moveTo(chX + 12, chY + 84);
        ctx.quadraticCurveTo(chX + 62, chY + 95, chX + 112, chY + 84);
        ctx.lineTo(chX + 112, chY + 114);
        ctx.lineTo(chX + 12, chY + 114);
        ctx.closePath();
        ctx.fillStyle = HOME.sofaLight;
        ctx.fill();
        ctx.stroke();

        roundRectPath(ctx, chX, chY + 52, 24, 66, 9);
        ctx.fillStyle = HOME.sofaDark;
        ctx.fill();
        ctx.stroke();
        roundRectPath(ctx, chX + 100, chY + 52, 24, 66, 9);
        ctx.fillStyle = HOME.sofaDark;
        ctx.fill();
        ctx.stroke();

        // Humano completo articulado caminhando em costas/3/4 até a porta!
        const walkerX = lerp(x + 178, x + 266, clamp01(prog) * 0.72 + Math.sin(t * 0.6) * 0.04);
        drawExpressiveWalking(ctx, walkerX, f3Y + 26, t * 4.6, {
          scale: 0.96,
          facing: 1,
          viewAngle: 'backThreeQuarter',
        });
      }

      ctx.restore();

      roundRectPath(ctx, x, panelY, panelW, panelH, 12);
      ctx.strokeStyle = 'rgba(237, 231, 219, 0.28)';
      ctx.lineWidth = 2.4;
      ctx.stroke();

      ctx.restore();
    }

    ctx.restore();
  }

  if (drawFg) {
    ctx.save();
    drawSoftVignette(ctx, w, h, '10, 9, 8', 0.34);
    ctx.restore();
  }
}

// ============================================================================
// 5. A2A_06 — FEIRAS LIVRES & IGREJAS DE BAIRRO
//    (POSTURAS, ÂNGULOS E ALTURAS VARIADAS — ZERO 4 CLONES EM FILA INDIANA!)
// ============================================================================
export function drawMarketAndChurchScene(ctx, w, h, t, { layer = 'all' } = {}) {
  const drawBg = layer === 'all' || layer === 'bg';
  const drawMid = layer === 'all' || layer === 'mid';
  const drawFg = layer === 'all' || layer === 'fg';
  const splitX = w * 0.50;

  if (drawBg) {
    ctx.save();
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';

    // ---- ESQUERDA: CÉU DE MANHÃ + FACHADAS E ÁRVORES DE BAIRRO ----
    ctx.save();
    ctx.beginPath();
    ctx.rect(-120, -80, splitX + 120, h + 160);
    ctx.clip();

    const mSky = ctx.createLinearGradient(0, 0, 0, h * 0.65);
    mSky.addColorStop(0, '#667D92');
    mSky.addColorStop(0.55, '#8DA1B2');
    mSky.addColorStop(1, '#B8C1C6');
    ctx.fillStyle = mSky;
    ctx.fillRect(-120, -80, splitX + 120, h + 160);

    const drawSoftCloud = (cx, cy, s) => {
      ctx.beginPath();
      ctx.moveTo(cx - 54 * s, cy + 14 * s);
      ctx.bezierCurveTo(cx - 62 * s, cy - 6 * s, cx - 34 * s, cy - 26 * s, cx - 12 * s, cy - 18 * s);
      ctx.bezierCurveTo(cx + 2 * s, cy - 36 * s, cx + 36 * s, cy - 30 * s, cx + 42 * s, cy - 8 * s);
      ctx.bezierCurveTo(cx + 62 * s, cy - 4 * s, cx + 62 * s, cy + 14 * s, cx + 46 * s, cy + 14 * s);
      ctx.closePath();
      ctx.fillStyle = 'rgba(244, 240, 232, 0.28)';
      ctx.fill();
    };
    drawSoftCloud(136 + Math.sin(t * 0.14) * 8, 86, 1.05);
    drawSoftCloud(456 + Math.sin(t * 0.12 + 1.4) * 8, 98, 1.12);

    const houses = [
      { x: -18, y: 204, w: 148, h: 280, col: '#7A7269' },
      { x: 122, y: 164, w: 164, h: 320, col: '#8D8174' },
      { x: 280, y: 190, w: 158, h: 294, col: '#727B7F' },
      { x: 430, y: 154, w: 196, h: 330, col: '#85786B' },
    ];
    for (const hs of houses) {
      ctx.fillStyle = hs.col;
      ctx.fillRect(hs.x, hs.y, hs.w, hs.h);
      ctx.strokeStyle = 'rgba(34, 32, 38, 0.35)';
      ctx.lineWidth = 2;
      ctx.strokeRect(hs.x, hs.y, hs.w, hs.h);
      ctx.fillStyle = 'rgba(232, 224, 208, 0.34)';
      for (let rx = hs.x + 22; rx < hs.x + hs.w - 28; rx += 42) {
        for (let ry = hs.y + 28; ry < hs.y + 160; ry += 48) {
          ctx.fillRect(rx, ry, 22, 30);
        }
      }
    }

    ctx.fillStyle = '#536D5C';
    ctx.beginPath();
    ctx.arc(540, 210, 56, 0, Math.PI * 2);
    ctx.arc(592, 225, 48, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#5B5650';
    ctx.fillRect(-120, h * 0.68, splitX + 120, h * 0.42);
    ctx.restore();

    // ---- DIREITA: IGREJA DE BAIRRO + VITRAIS OGIVAIS LUMINOSOS ----
    ctx.save();
    ctx.beginPath();
    ctx.rect(splitX, -80, w - splitX + 120, h + 160);
    ctx.clip();

    const cWall = ctx.createLinearGradient(splitX, 0, splitX, h);
    cWall.addColorStop(0, '#3D3935');
    cWall.addColorStop(0.58, '#4F4942');
    cWall.addColorStop(1, '#312C28');
    ctx.fillStyle = cWall;
    ctx.fillRect(splitX, -80, w - splitX + 120, h + 160);

    for (const vx of [splitX + 188, splitX + 462]) {
      ctx.beginPath();
      ctx.moveTo(vx - 72, 390);
      ctx.lineTo(vx - 72, 168);
      ctx.quadraticCurveTo(vx - 72, 66, vx, 34);
      ctx.quadraticCurveTo(vx + 72, 66, vx + 72, 168);
      ctx.lineTo(vx + 72, 390);
      ctx.closePath();
      ctx.fillStyle = '#332E2A';
      ctx.fill();
      ctx.strokeStyle = RIG_INK;
      ctx.lineWidth = 3;
      ctx.stroke();

      const traceGlass = () => {
        ctx.beginPath();
        ctx.moveTo(vx - 56, 376);
        ctx.lineTo(vx - 56, 174);
        ctx.quadraticCurveTo(vx - 56, 86, vx, 56);
        ctx.quadraticCurveTo(vx + 56, 86, vx + 56, 174);
        ctx.lineTo(vx + 56, 376);
        ctx.closePath();
      };
      traceGlass();
      const glGrad = ctx.createLinearGradient(vx, 56, vx, 376);
      glGrad.addColorStop(0, '#9CB7C9');
      glGrad.addColorStop(0.45, '#86A4A8');
      glGrad.addColorStop(1, '#CFC9BC');
      ctx.fillStyle = glGrad;
      ctx.fill();

      ctx.save();
      ctx.clip();
      ctx.strokeStyle = 'rgba(34, 32, 38, 0.55)';
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.arc(vx, 146, 26, 0, Math.PI * 2);
      ctx.moveTo(vx, 56); ctx.lineTo(vx, 376);
      ctx.moveTo(vx - 56, 210); ctx.lineTo(vx + 56, 210);
      ctx.moveTo(vx - 56, 290); ctx.lineTo(vx + 56, 290);
      ctx.stroke();
      ctx.restore();

      traceGlass();
      ctx.strokeStyle = RIG_INK;
      ctx.lineWidth = 3;
      ctx.stroke();

      const beam = ctx.createLinearGradient(vx, 120, vx - 120, 560);
      beam.addColorStop(0, 'rgba(242, 236, 224, 0.24)');
      beam.addColorStop(0.65, 'rgba(242, 236, 224, 0.08)');
      beam.addColorStop(1, 'rgba(242, 236, 224, 0)');
      ctx.fillStyle = beam;
      ctx.beginPath();
      ctx.moveTo(vx - 44, 108); ctx.lineTo(vx + 52, 108);
      ctx.lineTo(vx - 54, 590); ctx.lineTo(vx - 190, 590);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
    ctx.restore();
  }

  if (drawMid) {
    ctx.save();
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';

    // ==================== ESQUERDA: FEIRA LIVRE (ÂNGULOS, ALTURAS E GESTOS VARIADOS) ====================
    ctx.save();
    ctx.beginPath();
    ctx.rect(-80, -40, splitX + 80, h + 80);
    ctx.clip();

    const stallX = 28;
    const stallW = 548;
    const awnY = 176;
    const counterY = 418;

    ctx.fillStyle = HOME.woodMid;
    ctx.strokeStyle = RIG_INK;
    ctx.lineWidth = 2.8;
    ctx.fillRect(stallX + 18, awnY + 48, 15, counterY - awnY - 40);
    ctx.strokeRect(stallX + 18, awnY + 48, 15, counterY - awnY - 40);
    ctx.fillRect(stallX + stallW - 34, awnY + 48, 15, counterY - awnY - 40);
    ctx.strokeRect(stallX + stallW - 34, awnY + 48, 15, counterY - awnY - 40);

    // FEIRANTE com corpo inteiro da cintura para cima, avental e saco de verduras atrás do balcão!
    drawExpressiveWaistUp(ctx, 214, counterY + 20, t, {
      facing: 1,
      viewAngle: 'threeQuarter',
      scale: 0.92,
      seed: 101,
      skin: '#D4A88B',
      skinShade: '#A87C61',
      hairColor: '#5B5E65',
      hairStyle: 'greyShort',
      shirtColor: '#DCD4C6',
      shirtAccent: '#B5AC9C',
      beard: true,
      expression: 'warm',
      gazeX: 0.35,
      gazeY: 0.15,
      pose: 'vendorBag',
      clothingDetail: 'apron',
    });

    // Balcão de madeira + caixotes de frutas/verduras
    roundRectPath(ctx, stallX, counterY, stallW, 134, 6);
    ctx.fillStyle = HOME.woodMid;
    ctx.fill();
    ctx.strokeStyle = RIG_INK;
    ctx.lineWidth = 3;
    ctx.stroke();

    ctx.strokeStyle = 'rgba(28, 18, 12, 0.35)';
    ctx.lineWidth = 2;
    for (let ry = counterY + 26; ry < counterY + 128; ry += 26) {
      ctx.beginPath(); ctx.moveTo(stallX + 4, ry); ctx.lineTo(stallX + stallW - 4, ry); ctx.stroke();
    }

    const crates = [
      { cx: stallX + 26, w: 152, col: '#5B7D61', items: 'greens' },
      { cx: stallX + 194, w: 158, col: '#B9644F', items: 'apples' },
      { cx: stallX + 368, w: 152, col: '#CFA05C', items: 'citrus' },
    ];
    for (const cr of crates) {
      for (let i = 0; i < 6; i++) {
        const ix = cr.cx + 20 + i * 22;
        const iy = counterY - 12 - (i % 2) * 7;
        ctx.fillStyle = cr.col;
        ctx.strokeStyle = RIG_INK;
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        if (cr.items === 'greens') {
          ctx.ellipse(ix, iy, 14, 11, (i - 2.5) * 0.2, 0, Math.PI * 2);
        } else {
          ctx.arc(ix, iy, 11.5, 0, Math.PI * 2);
        }
        ctx.fill();
        ctx.stroke();
      }
      roundRectPath(ctx, cr.cx, counterY - 10, cr.w, 34, 4);
      ctx.fillStyle = HOME.woodLight;
      ctx.fill();
      ctx.strokeStyle = RIG_INK;
      ctx.lineWidth = 2.4;
      ctx.stroke();
    }

    // Toldo listrado balançando no vento
    const sway = Math.sin(t * 1.4) * 2.5;
    const stripes = 10;
    const stW = stallW / stripes;
    for (let s = 0; s < stripes; s++) {
      const sx0 = stallX + s * stW;
      ctx.beginPath();
      ctx.moveTo(sx0 + 10, awnY);
      ctx.lineTo(sx0 + stW + 10, awnY);
      ctx.lineTo(sx0 + stW, awnY + 58 + sway);
      ctx.quadraticCurveTo(sx0 + stW * 0.5, awnY + 72 + sway, sx0, awnY + 58 + sway);
      ctx.closePath();
      ctx.fillStyle = s % 2 === 0 ? HOME.sageDark : HOME.cream;
      ctx.fill();
      ctx.strokeStyle = RIG_INK;
      ctx.lineWidth = 2.4;
      ctx.stroke();
    }

    // 3 FREQUENTADORES DA FEIRA COM ALTURAS, ÂNGULOS E DIREÇÕES DIFERENTES (zero fila de clones!):
    // (a) Senhora (70s) à esquerda-frente voltada para a DIREITA inspecionando maçãs (menor estatura)
    drawExpressiveWaistUp(ctx, 134, 566, t, {
      facing: 1,
      viewAngle: 'threeQuarter',
      scale: 0.92,
      seed: 103,
      skin: '#DAB398',
      skinShade: '#AD866D',
      hairColor: '#D8DADF',
      hairStyle: 'seniorBun',
      shirtColor: '#7B7062',
      shirtAccent: '#EAE3D6',
      glasses: true,
      ageLines: true,
      expression: 'warm',
      gazeX: 0.45,
      gazeY: 0.10,
      pose: 'inspectFruit',
      clothingDetail: 'knit',
    });

    // (b) Mulher (36 anos) no centro-direita em `frontThreeQuarter` voltada para a ESQUERDA (conversando com o feirante!)
    drawExpressiveWaistUp(ctx, 374, 558, t, {
      facing: -1,
      viewAngle: 'frontThreeQuarter',
      scale: 1.03,
      seed: 102,
      skin: '#E4BD9F',
      skinShade: '#B68C70',
      hairColor: '#3B2A23',
      hairStyle: 'wavyBob',
      shirtColor: '#7D5C62',
      shirtAccent: '#E4DACB',
      earring: true,
      expression: 'warm',
      gazeX: 0.40,
      gazeY: -0.10,
      pose: 'toteBag',
    });

    // (c) Jovem de costas/3/4 à direita olhando os cítricos da banca (quebra totalmente a fila!)
    drawExpressiveWaistUp(ctx, 540, 564, t, {
      facing: -1,
      viewAngle: 'backThreeQuarter',
      scale: 0.95,
      seed: 104,
      skin: '#D6AB8E',
      skinShade: '#A57B61',
      hairColor: '#2B2220',
      hairStyle: 'curly',
      shirtColor: '#486075',
      shirtAccent: '#DCE0E6',
      clothingDetail: 'backpack',
    });

    ctx.restore();

    // ==================== DIREITA: IGREJA (FIÉIS EM COSTAS/3/4 E 3/4 VARIADOS SOB OS VITRAIS) ====================
    ctx.save();
    ctx.beginPath();
    ctx.rect(splitX, -40, w - splitX + 80, h + 80);
    ctx.clip();

    const drawPew = (px, py, pw, ph, col) => {
      roundRectPath(ctx, px, py, pw, ph, 5);
      ctx.fillStyle = col;
      ctx.fill();
      ctx.strokeStyle = RIG_INK;
      ctx.lineWidth = 2.8;
      ctx.stroke();
      ctx.fillStyle = 'rgba(246, 236, 220, 0.14)';
      ctx.fillRect(px + 6, py + 4, pw - 12, 6);
      roundRectPath(ctx, px - 12, py - 8, 22, ph + 32, 8);
      ctx.fillStyle = HOME.woodDark;
      ctx.fill();
      ctx.stroke();
    };

    // Fileira distante (de costas/3/4 para o altar + leve giro, alturas distintas)
    drawExpressiveWaistUp(ctx, splitX + 158, 444, t, {
      facing: 1,
      viewAngle: 'backThreeQuarter',
      scale: 0.78,
      seed: 201,
      skin: '#D6AB8E',
      skinShade: '#A57B61',
      hairColor: '#342925',
      hairStyle: 'shortSidePart',
      shirtColor: '#4E6375',
      shirtAccent: '#DCD6CA',
    });
    drawExpressiveWaistUp(ctx, splitX + 332, 448, t, {
      facing: -1,
      viewAngle: 'backThreeQuarter',
      scale: 0.73,
      seed: 202,
      skin: '#DEB79B',
      skinShade: '#AD866D',
      hairColor: '#D8DADF',
      hairStyle: 'seniorBun',
      shirtColor: '#7A6E62',
      shirtAccent: '#E9E3D7',
      clothingDetail: 'knit',
    });
    drawExpressiveWaistUp(ctx, splitX + 498, 442, t, {
      facing: -1,
      viewAngle: 'threeQuarter',
      scale: 0.79,
      seed: 205,
      skin: '#E0B89B',
      skinShade: '#B0876D',
      hairColor: '#4A342B',
      hairStyle: 'ponytail',
      shirtColor: '#69786A',
      shirtAccent: '#E5DDD0',
      expression: 'calm',
      gazeX: 0.2,
    });

    drawPew(splitX + 66, 404, 560, 44, HOME.woodMid);

    // Fileira do meio (ângulos variados: homem virado em 3/4 segurando hinário + senhora de costas/3/4!)
    drawExpressiveWaistUp(ctx, splitX + 242, 522, t, {
      facing: 1,
      viewAngle: 'threeQuarter',
      scale: 0.94,
      seed: 203,
      skin: '#CFA386',
      skinShade: '#9E7358',
      hairColor: '#5B5E65',
      hairStyle: 'greyShort',
      shirtColor: '#4C5E56',
      shirtAccent: '#DED7CB',
      beard: true,
      expression: 'reflective',
      gazeX: 0.30,
      gazeY: 0.25,
      pose: 'hymnal',
      clothingDetail: 'cardigan',
    });
    drawExpressiveWaistUp(ctx, splitX + 458, 526, t, {
      facing: -1,
      viewAngle: 'backThreeQuarter',
      scale: 0.90,
      seed: 204,
      skin: '#E0B89B',
      skinShade: '#B0876D',
      hairColor: '#3D2B24',
      hairStyle: 'wavyBob',
      shirtColor: '#745B63',
      shirtAccent: '#E5DDD0',
    });

    drawPew(splitX + 82, 476, 560, 50, '#543C2B');
    drawPew(splitX + 98, 550, 560, 54, '#3D2B1F');

    ctx.restore();

    // Divisória arquitetônica entre Feira e Igreja
    ctx.fillStyle = '#25211E';
    ctx.fillRect(splitX - 6, -40, 12, h + 80);
    ctx.strokeStyle = 'rgba(237, 231, 219, 0.25)';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(splitX - 6, -40); ctx.lineTo(splitX - 6, h + 40);
    ctx.moveTo(splitX + 6, -40); ctx.lineTo(splitX + 6, h + 40);
    ctx.stroke();

    ctx.restore();
  }

  if (drawFg) {
    ctx.save();
    ctx.fillStyle = 'rgba(42, 32, 24, 0.55)';
    ctx.beginPath();
    ctx.ellipse(-18, h * 0.84, 72, 92, 0.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(26, 22, 19, 0.58)';
    ctx.fillRect(w - 34, -40, 80, h + 80);

    const rng = createRng('church_motes_v3');
    for (let i = 0; i < 18; i++) {
      const px = splitX + 40 + rng() * (w - splitX - 80);
      const py = (80 + rng() * 440 + t * (5 + rng() * 6)) % 520;
      ctx.fillStyle = `rgba(244, 238, 226, ${(0.18 + rng() * 0.20).toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(px + Math.sin(t + i) * 5, py, 1.4 + rng() * 1.6, 0, Math.PI * 2);
      ctx.fill();
    }

    drawSoftVignette(ctx, w, h, '14, 12, 11', 0.32);
    ctx.restore();
  }
}

// ============================================================================
// 6. A2A_07 — GERAÇÕES (18 A 77 ANOS) — 4 RETRATOS EXPRESSIVOS EM 3/4 DISTINTOS
//    (ZERO perfil 90º, ZERO coleira no pescoço, ZERO "feijão cinza" na têmpora, ZERO triângulo na camisa!)
// ============================================================================
export function drawGenerations18To77(ctx, w, h, t, {
  layer = 'all',
  revealProgress = 1,
} = {}) {
  const drawBg = layer === 'all' || layer === 'bg';
  const drawMid = layer === 'all' || layer === 'mid';
  const drawFg = layer === 'all' || layer === 'fg';
  const rev = clamp01(revealProgress);

  if (drawBg) {
    ctx.save();
    const bgGrad = ctx.createLinearGradient(0, 0, 0, h);
    bgGrad.addColorStop(0, '#2C2824');
    bgGrad.addColorStop(0.55, '#23201D');
    bgGrad.addColorStop(1, '#1A1715');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(-120, -80, w + 240, h + 160);
    ctx.restore();
  }

  if (drawMid) {
    ctx.save();
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';

    const padX = 52;
    const gap = 20;
    const cardW = (w - padX * 2 - gap * 3) / 4;
    const cardY = 82;
    const cardH = 446; // termina em y=528 -> 100% livre acima das legendas de 2 linhas!

    // Linha etária editorial no topo
    const lineY = 48;
    const xStart = padX + cardW * 0.5;
    const xEnd = w - padX - cardW * 0.5;
    ctx.strokeStyle = 'rgba(237, 231, 219, 0.22)';
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(xStart, lineY); ctx.lineTo(xEnd, lineY); ctx.stroke();

    ctx.strokeStyle = HOME.cream;
    ctx.lineWidth = 2.6;
    ctx.beginPath(); ctx.moveTo(xStart, lineY); ctx.lineTo(lerp(xStart, xEnd, rev), lineY); ctx.stroke();

    const profiles = [
      {
        age: '18 ANOS',
        sub: 'UNIVERSIDADE',
        scene: 'campus',
        facing: 1,
        viewAngle: 'threeQuarter',
        skin: '#E2BA9B',
        skinShade: '#BE9070',
        irisColor: '#4A5E72',
        hairColor: '#2B2220',
        hairStyle: 'curly',
        shirtColor: '#486075',
        shirtAccent: '#DCE0E6',
        expression: 'bored',
        gazeX: 0.35,
        gazeY: 0.12,
        pose: 'book',
        clothingDetail: 'backpack',
      },
      {
        age: '36 ANOS',
        sub: 'COMUNIDADE',
        scene: 'cafe',
        facing: -1,
        viewAngle: 'frontThreeQuarter',
        skin: '#E6BF9F',
        skinShade: '#B88D6E',
        irisColor: '#5B4536',
        hairColor: '#3A2822',
        hairStyle: 'wavyBob',
        shirtColor: '#845E58',
        shirtAccent: '#E7DDD0',
        earring: true,
        expression: 'restless',
        gazeX: 0.30,
        gazeY: -0.05,
        pose: 'coffee',
        clothingDetail: 'none',
      },
      {
        age: '58 ANOS',
        sub: 'PRÉ-INTERNET',
        scene: 'study',
        facing: 1,
        viewAngle: 'threeQuarter',
        skin: '#D2A689',
        skinShade: '#A2775C',
        irisColor: '#3E554B',
        hairColor: '#666A72',
        hairStyle: 'greyShort',
        shirtColor: '#4C5E56',
        shirtAccent: '#E3DCD0',
        beard: true,
        ageLines: true,
        expression: 'uneasy',
        gazeX: 0.18,
        gazeY: 0.08,
        pose: 'foldedArms',
        clothingDetail: 'cardigan',
      },
      {
        age: '77 ANOS',
        sub: 'PRÉ-REDES',
        scene: 'vintage',
        facing: -1,
        viewAngle: 'frontThreeQuarter',
        skin: '#DCB49A',
        skinShade: '#AE866E',
        irisColor: '#566470',
        hairColor: '#D8DADF',
        hairStyle: 'seniorBun',
        shirtColor: '#7A6E61',
        shirtAccent: '#ECE5D8',
        glasses: true,
        ageLines: true,
        expression: 'reflective',
        gazeX: 0.25,
        gazeY: 0.05,
        pose: 'clasped',
        clothingDetail: 'knit',
      },
    ];

    for (let i = 0; i < profiles.length; i++) {
      const pr = profiles[i];
      const cx = padX + i * (cardW + gap);
      const localRev = clamp01((rev - i * 0.16) / 0.42);
      const ySlide = (1 - localRev) * 26;

      ctx.fillStyle = localRev > 0.3 ? HOME.cream : 'rgba(237, 231, 219, 0.25)';
      ctx.beginPath();
      ctx.arc(cx + cardW * 0.5, lineY, 5.5, 0, Math.PI * 2);
      ctx.fill();

      ctx.save();
      ctx.globalAlpha = Math.min(1, localRev * 1.4);
      ctx.translate(0, ySlide);

      roundRectPath(ctx, cx, cardY, cardW, cardH, 12);
      ctx.save();
      ctx.clip();

      // Mini-cenário ambiental de cada geração
      if (pr.scene === 'campus') {
        const g1 = ctx.createLinearGradient(cx, cardY, cx, cardY + cardH);
        g1.addColorStop(0, '#516375');
        g1.addColorStop(1, '#313C49');
        ctx.fillStyle = g1;
        ctx.fillRect(cx, cardY, cardW, cardH);

        ctx.fillStyle = '#9BB0C1';
        ctx.fillRect(cx + 22, cardY + 26, 120, 146);
        ctx.fillStyle = '#5C7767';
        ctx.beginPath();
        ctx.arc(cx + 68, cardY + 126, 36, 0, Math.PI * 2);
        ctx.arc(cx + 106, cardY + 140, 30, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#3D4B59';
        ctx.lineWidth = 4;
        ctx.strokeRect(cx + 22, cardY + 26, 120, 146);
        ctx.beginPath();
        ctx.moveTo(cx + 82, cardY + 26); ctx.lineTo(cx + 82, cardY + 172);
        ctx.moveTo(cx + 22, cardY + 99); ctx.lineTo(cx + 142, cardY + 99);
        ctx.stroke();

        ctx.fillStyle = '#4B3A2E';
        ctx.fillRect(cx + cardW - 76, cardY + 38, 68, 210);
        for (let r = 0; r < 3; r++) {
          ctx.fillStyle = '#6A513F';
          ctx.fillRect(cx + cardW - 72, cardY + 94 + r * 52, 60, 6);
        }
      } else if (pr.scene === 'cafe') {
        const g2 = ctx.createLinearGradient(cx, cardY, cx, cardY + cardH);
        g2.addColorStop(0, '#6B5A4D');
        g2.addColorStop(1, '#41352D');
        ctx.fillStyle = g2;
        ctx.fillRect(cx, cardY, cardW, cardH);

        ctx.strokeStyle = '#2E2620';
        ctx.lineWidth = 3;
        ctx.beginPath(); ctx.moveTo(cx + cardW * 0.72, cardY); ctx.lineTo(cx + cardW * 0.72, cardY + 58); ctx.stroke();
        ctx.fillStyle = '#DDD3C2';
        ctx.beginPath();
        ctx.arc(cx + cardW * 0.72, cardY + 68, 24, Math.PI, 0);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        const cg = ctx.createRadialGradient(cx + cardW * 0.72, cardY + 82, 6, cx + cardW * 0.72, cardY + 92, 130);
        cg.addColorStop(0, `rgba(${HOME.lampGlow}, 0.28)`);
        cg.addColorStop(1, `rgba(${HOME.lampGlow}, 0)`);
        ctx.fillStyle = cg;
        ctx.fillRect(cx, cardY, cardW, 230);

        ctx.fillStyle = HOME.woodMid;
        ctx.fillRect(cx + 18, cardY + 114, 108, 9);
        ctx.fillStyle = HOME.cream;
        ctx.fillRect(cx + 30, cardY + 94, 16, 20);
        ctx.fillRect(cx + 56, cardY + 98, 14, 16);
      } else if (pr.scene === 'study') {
        const g3 = ctx.createLinearGradient(cx, cardY, cx, cardY + cardH);
        g3.addColorStop(0, '#4C5954');
        g3.addColorStop(1, '#2D3633');
        ctx.fillStyle = g3;
        ctx.fillRect(cx, cardY, cardW, cardH);

        ctx.fillStyle = HOME.woodMid;
        ctx.beginPath();
        ctx.arc(cx + cardW - 58, cardY + 72, 30, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = RIG_INK;
        ctx.lineWidth = 2.4;
        ctx.stroke();
        ctx.fillStyle = HOME.cream;
        ctx.beginPath();
        ctx.arc(cx + cardW - 58, cardY + 72, 23, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = RIG_INK;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(cx + cardW - 58, cardY + 72); ctx.lineTo(cx + cardW - 58, cardY + 56);
        ctx.moveTo(cx + cardW - 58, cardY + 72); ctx.lineTo(cx + cardW - 46, cardY + 74);
        ctx.stroke();

        ctx.fillStyle = HOME.woodLight;
        ctx.fillRect(cx + 22, cardY + 48, 74, 90);
        ctx.fillStyle = '#D7CFC2';
        ctx.fillRect(cx + 30, cardY + 56, 58, 74);
      } else {
        const g4 = ctx.createLinearGradient(cx, cardY, cx, cardY + cardH);
        g4.addColorStop(0, '#6B6257');
        g4.addColorStop(1, '#443D35');
        ctx.fillStyle = g4;
        ctx.fillRect(cx, cardY, cardW, cardH);

        ctx.fillStyle = '#C7C9C4';
        ctx.fillRect(cx + 24, cardY + 24, 126, 152);
        ctx.fillStyle = 'rgba(244, 238, 228, 0.58)';
        ctx.fillRect(cx + 24, cardY + 24, 34, 152);
        ctx.strokeStyle = HOME.woodMid;
        ctx.lineWidth = 4;
        ctx.strokeRect(cx + 24, cardY + 24, 126, 152);

        roundRectPath(ctx, cx + cardW - 102, cardY + 180, 84, 52, 6);
        ctx.fillStyle = HOME.woodMid;
        ctx.fill();
        ctx.strokeStyle = RIG_INK;
        ctx.lineWidth = 2.2;
        ctx.stroke();
        ctx.fillStyle = '#D6CEBE';
        ctx.fillRect(cx + cardW - 92, cardY + 190, 40, 30);
      }

      // Personagem expressivo em 3/4 com dois olhos, sobrancelhas e atuação viva!
      drawExpressiveWaistUp(ctx, cx + cardW * 0.5, cardY + 354, t, {
        facing: pr.facing,
        viewAngle: pr.viewAngle,
        scale: 1.14,
        seed: 300 + i * 17,
        skin: pr.skin,
        skinShade: pr.skinShade,
        irisColor: pr.irisColor,
        hairColor: pr.hairColor,
        hairStyle: pr.hairStyle,
        shirtColor: pr.shirtColor,
        shirtAccent: pr.shirtAccent,
        glasses: pr.glasses,
        beard: pr.beard,
        earring: pr.earring,
        ageLines: pr.ageLines,
        expression: pr.expression,
        gazeX: pr.gazeX + Math.sin(t * 0.9 + i * 1.4) * 0.22,
        gazeY: pr.gazeY,
        pose: pr.pose,
        clothingDetail: pr.clothingDetail,
      });

      const footGrad = ctx.createLinearGradient(cx, cardY + cardH - 116, cx, cardY + cardH);
      footGrad.addColorStop(0, 'rgba(20, 18, 16, 0)');
      footGrad.addColorStop(0.45, 'rgba(20, 18, 16, 0.78)');
      footGrad.addColorStop(1, 'rgba(20, 18, 16, 0.94)');
      ctx.fillStyle = footGrad;
      ctx.fillRect(cx, cardY + cardH - 116, cardW, 116);

      ctx.fillStyle = HOME.cream;
      ctx.font = '800 28px "Segoe UI", Arial, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(pr.age, cx + cardW * 0.5, cardY + cardH - 42);

      ctx.fillStyle = 'rgba(237, 231, 219, 0.76)';
      ctx.font = '700 13px "Segoe UI", Arial, sans-serif';
      ctx.fillText(pr.sub, cx + cardW * 0.5, cardY + cardH - 18);

      ctx.restore();

      roundRectPath(ctx, cx, cardY, cardW, cardH, 12);
      ctx.strokeStyle = 'rgba(237, 231, 219, 0.28)';
      ctx.lineWidth = 2.2;
      ctx.stroke();

      ctx.restore();
    }

    ctx.restore();
  }

  if (drawFg) {
    ctx.save();
    drawSoftVignette(ctx, w, h, '12, 10, 9', 0.34);
    ctx.restore();
  }
}

// ============================================================================
// 7. A2A_08 — CADERNO DE CAMPO EDITORIAL + LINHA CONSTANTE POR IDADE
// ============================================================================
export function drawAgeFlatChart(ctx, w, h, t, {
  layer = 'all',
  barProgress = 1,
  lineProgress = 0,
} = {}) {
  const drawBg = layer === 'all' || layer === 'bg';
  const drawMid = layer === 'all' || layer === 'mid';
  const drawFg = layer === 'all' || layer === 'fg';

  const bp = clamp01(barProgress);
  const lp = clamp01(lineProgress);

  if (drawBg) {
    ctx.save();
    const deskGrad = ctx.createLinearGradient(0, 0, w, h);
    deskGrad.addColorStop(0, '#4E3B2D');
    deskGrad.addColorStop(0.5, '#3E2E22');
    deskGrad.addColorStop(1, '#2B2017');
    ctx.fillStyle = deskGrad;
    ctx.fillRect(-120, -80, w + 240, h + 160);

    ctx.strokeStyle = 'rgba(20, 12, 8, 0.22)';
    ctx.lineWidth = 2;
    for (let y = 24; y < h + 60; y += 38) {
      ctx.beginPath();
      ctx.moveTo(-100, y);
      ctx.bezierCurveTo(w * 0.35, y - 8, w * 0.68, y + 8, w + 100, y);
      ctx.stroke();
    }
    ctx.restore();
  }

  if (drawMid) {
    ctx.save();
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';

    const cardX = w * 0.14;
    const cardY = 66;
    const cardW = w * 0.72;
    const cardH = 496;

    ctx.fillStyle = 'rgba(12, 8, 5, 0.44)';
    roundRectPath(ctx, cardX + 10, cardY + 14, cardW, cardH, 10);
    ctx.fill();

    roundRectPath(ctx, cardX - 8, cardY - 6, cardW + 16, cardH + 12, 12);
    ctx.fillStyle = '#2B313B';
    ctx.fill();
    ctx.strokeStyle = RIG_INK;
    ctx.lineWidth = 3;
    ctx.stroke();

    roundRectPath(ctx, cardX, cardY, cardW, cardH, 6);
    ctx.fillStyle = HOME.cream;
    ctx.fill();
    ctx.lineWidth = 2.4;
    ctx.stroke();

    ctx.strokeStyle = 'rgba(42, 48, 58, 0.08)';
    ctx.lineWidth = 1;
    for (let gx = cardX + 32; gx < cardX + cardW - 20; gx += 32) {
      ctx.beginPath(); ctx.moveTo(gx, cardY + 86); ctx.lineTo(gx, cardY + cardH - 28); ctx.stroke();
    }
    for (let gy = cardY + 96; gy < cardY + cardH - 24; gy += 32) {
      ctx.beginPath(); ctx.moveTo(cardX + 32, gy); ctx.lineTo(cardX + cardW - 32, gy); ctx.stroke();
    }

    ctx.fillStyle = '#262C36';
    ctx.font = '800 22px "Segoe UI", Arial, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('ESTUDO 9 · AMOSTRA DA COMUNIDADE (18 A 77 ANOS)', cardX + 42, cardY + 46);

    ctx.fillStyle = '#626A75';
    ctx.font = '600 14px "Segoe UI", Arial, sans-serif';
    ctx.fillText('NÍVEL DE DESCONFORTO EM 15 MINUTOS DE SILÊNCIO POR FAIXA ETÁRIA', cardX + 42, cardY + 70);

    const plotX = cardX + 78;
    const plotW = cardW - 140;
    const baseY = cardY + cardH - 76;
    const maxH = 264;

    ctx.strokeStyle = '#3C4452';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(plotX, baseY - maxH - 18);
    ctx.lineTo(plotX, baseY);
    ctx.lineTo(plotX + plotW, baseY);
    ctx.stroke();

    const groups = [
      { label: '18 – 29 ANOS', hRatio: 0.72 },
      { label: '30 – 44 ANOS', hRatio: 0.70 },
      { label: '45 – 59 ANOS', hRatio: 0.71 },
      { label: '60 – 77 ANOS', hRatio: 0.69 },
    ];
    const colW = plotW / groups.length;
    const barW = 92;

    for (let i = 0; i < groups.length; i++) {
      const g = groups[i];
      const localP = clamp01((bp - i * 0.10) / 0.62);
      const bh = maxH * g.hRatio * localP;
      const bx = plotX + i * colW + (colW - barW) * 0.5;
      const by = baseY - bh;

      roundRectPath(ctx, bx, by, barW, bh, 5);
      ctx.fillStyle = '#4B5B6B';
      ctx.fill();
      ctx.strokeStyle = RIG_INK;
      ctx.lineWidth = 2.4;
      ctx.stroke();

      ctx.fillStyle = '#2B323D';
      ctx.font = '700 15px "Segoe UI", Arial, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(g.label, bx + barW * 0.5, baseY + 28);
    }

    if (lp > 0.01) {
      const lineY = baseY - maxH * 0.705;
      const lx0 = plotX + 12;
      const lx1 = lerp(lx0, plotX + plotW - 16, lp);

      ctx.strokeStyle = VL01_PALETTE.signalRed;
      ctx.lineWidth = 5;
      ctx.beginPath(); ctx.moveTo(lx0, lineY); ctx.lineTo(lx1, lineY); ctx.stroke();

      for (let i = 0; i < groups.length; i++) {
        const px = plotX + i * colW + colW * 0.5;
        if (px <= lx1 + 4) {
          ctx.fillStyle = HOME.cream;
          ctx.strokeStyle = VL01_PALETTE.signalRed;
          ctx.lineWidth = 3.5;
          ctx.beginPath();
          ctx.arc(px, lineY, 7.5, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
        }
      }

      if (lp > 0.65) {
        const a = clamp01((lp - 0.65) / 0.35);
        ctx.save();
        ctx.globalAlpha = a;
        const badgeW = 244;
        const badgeX = plotX + plotW - badgeW - 6;
        const badgeY = lineY - 54;
        roundRectPath(ctx, badgeX, badgeY, badgeW, 34, 6);
        ctx.fillStyle = VL01_PALETTE.signalRed;
        ctx.fill();
        ctx.fillStyle = '#FFFFFF';
        ctx.font = '800 14px "Segoe UI", Arial, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('DESCONFORTO CONSTANTE', badgeX + badgeW * 0.5, badgeY + 22);
        ctx.restore();
      }
    }

    ctx.restore();
  }

  if (drawFg) {
    ctx.save();
    ctx.translate(w * 0.87, h * 0.72);
    ctx.rotate(-0.42);
    ctx.fillStyle = 'rgba(14, 9, 6, 0.38)';
    ctx.fillRect(-10, 8, 220, 14);
    ctx.fillStyle = '#C79B52';
    ctx.strokeStyle = RIG_INK;
    ctx.lineWidth = 2.4;
    ctx.fillRect(0, 0, 210, 14);
    ctx.strokeRect(0, 0, 210, 14);
    ctx.beginPath();
    ctx.moveTo(0, 0); ctx.lineTo(-26, 7); ctx.lineTo(0, 14);
    ctx.closePath();
    ctx.fillStyle = '#E0C79E';
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-18, 4.8); ctx.lineTo(-26, 7); ctx.lineTo(-18, 9.2);
    ctx.closePath();
    ctx.fillStyle = RIG_INK;
    ctx.fill();
    ctx.restore();

    drawSoftVignette(ctx, w, h, '14, 10, 8', 0.34);
  }
}
