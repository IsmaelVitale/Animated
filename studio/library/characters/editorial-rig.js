/**
 * library/characters/editorial-rig.js
 * Módulo oficial de personagens expressivos em 3/4 (padrão Studio 16:9 / VL-01 do Ato 2A ao Ato 4).
 *
 * Calibrado EXATAMENTE nas proporções limpas e esguias de `rua-das-palmeiras-parte-2` (`look_check_01..04.jpg`):
 * - Razão cabeça/tronco elegante e esguia: largura do tronco ~= 0.92x–1.0x a largura da cabeça
 *   (NUNCA cabeça pequena em tronco largo/barrigudo!).
 * - Tronco limpo levemente afilado, braços e pernas esguios proporcionais, contorno grafite `#262930`.
 * - Atuação facial viva em `frontThreeQuarter` / `threeQuarter` / `backThreeQuarter` com OS DOIS OLHOS VISÍVEIS,
 *   íris colorida, 2 brilhos especulares, pálpebras articuladas, sobrancelhas em par e bocas variadas.
 * - Pose sentada FRONTAL / FRONT-3/4 real para sofá voltado para a câmera (`drawExpressiveSeatedFrontSofa`):
 *   costas apoiadas no encosto, joelhos apontando para frente sobre a borda do assento, pernas descendo retas
 *   até as pantufas no tapete e tronco/braço inclinando lateralmente para o celular ao lado!
 * - ZERO `stroke()` na sombra sob o queixo (zero coleira preta).
 */

import { roundRectPath } from '../../engine/postfx/masks-and-lights.js';
import { blinkAmount, idleBreath } from '../../engine/core/easing.js';

export const RIG_INK = '#262930';

export const EDITORIAL_EXPRESSIONS = {
  neutral: {
    brow: 'neutral',
    mouth: 'neutral',
    topLid: 0.05,
    botLid: 0.0,
    pupilScale: 1.0,
    blush: 0.16,
  },
  bored: {
    brow: 'flatHeavy',
    mouth: 'boredFlat',
    topLid: 0.38,
    botLid: 0.05,
    pupilScale: 0.96,
    blush: 0.12,
  },
  restless: {
    brow: 'restlessAsym',
    mouth: 'wavy',
    topLid: 0.08,
    botLid: 0.04,
    pupilScale: 0.96,
    blush: 0.16,
  },
  tempted: {
    brow: 'tempted',
    mouth: 'temptedParted',
    topLid: 0.04,
    botLid: 0.0,
    pupilScale: 1.05,
    blush: 0.20,
  },
  guilty: {
    brow: 'worried',
    mouth: 'guiltyWavy',
    topLid: 0.02,
    botLid: 0.08,
    pupilScale: 0.94,
    blush: 0.24,
  },
  uneasy: {
    brow: 'worried',
    mouth: 'frown',
    topLid: 0.10,
    botLid: 0.04,
    pupilScale: 0.96,
    blush: 0.15,
  },
  calm: {
    brow: 'soft',
    mouth: 'slightSmile',
    topLid: 0.06,
    botLid: 0.0,
    pupilScale: 1.0,
    blush: 0.16,
  },
  warm: {
    brow: 'raised',
    mouth: 'warmSmile',
    topLid: 0.04,
    botLid: 0.16,
    pupilScale: 1.04,
    blush: 0.24,
  },
  reflective: {
    brow: 'soft',
    mouth: 'tenderSmile',
    topLid: 0.14,
    botLid: 0.05,
    pupilScale: 1.02,
    blush: 0.18,
  },
  relief: {
    brow: 'raised',
    mouth: 'warmSmile',
    topLid: 0.58,
    botLid: 0.18,
    pupilScale: 1.0,
    blush: 0.22,
  },
};

function clamp01(v) {
  return Math.max(0, Math.min(1, v));
}

function lerp(a, b, t) {
  return a + (b - a) * t;
}

/**
 * Olho expressivo estilo Rua das Palmeiras 2 (esclera limpa, íris saturada, pupila escura,
 * 2 brilhos especulares, pálpebra superior/inferior articuladas e piscada natural).
 */
function drawExpressiveEye(ctx, cx, cy, rx, ry, opts = {}) {
  const {
    openAmount = 1.0,
    topLid = 0.06,
    botLid = 0.0,
    irisColor = '#3E5E7E',
    skinColor = '#E4BE9F',
    pupilScale = 1.0,
    gazeX = 0,
    gazeY = 0,
    redGlint = 0,
    lw = 2.6,
  } = opts;

  ctx.save();
  ctx.translate(cx, cy);
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  if (openAmount <= 0.14) {
    ctx.strokeStyle = RIG_INK;
    ctx.lineWidth = lw * 1.05;
    ctx.beginPath();
    ctx.moveTo(-rx * 0.90, 1);
    ctx.quadraticCurveTo(0, ry * 0.52, rx * 0.90, 0.5);
    ctx.stroke();
    ctx.restore();
    return;
  }

  const effRy = ry * Math.min(1.06, openAmount);
  const traceSocket = () => {
    ctx.beginPath();
    ctx.ellipse(0, 0, rx, effRy, 0, 0, Math.PI * 2);
  };

  traceSocket();
  ctx.fillStyle = '#FFFFFF';
  ctx.fill();

  ctx.save();
  ctx.clip();

  const ix = gazeX * rx * 0.36;
  const iy = gazeY * effRy * 0.34;
  const irisR = Math.min(rx, ry) * 0.62 * pupilScale;

  ctx.fillStyle = irisColor;
  ctx.beginPath();
  ctx.arc(ix, iy, irisR, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#181C26';
  ctx.beginPath();
  ctx.arc(ix + gazeX * 0.6, iy + gazeY * 0.4, irisR * 0.52, 0, Math.PI * 2);
  ctx.fill();

  // 2 brilhos especulares (assinatura dos vídeos-raiz!)
  ctx.fillStyle = '#FFFFFF';
  ctx.beginPath();
  ctx.arc(ix - irisR * 0.34, iy - irisR * 0.34, Math.max(1.4, irisR * 0.28), 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(ix + irisR * 0.30, iy + irisR * 0.30, Math.max(1.0, irisR * 0.15), 0, Math.PI * 2);
  ctx.fill();

  if (redGlint > 0.08) {
    ctx.fillStyle = `rgba(255, 118, 108, ${(0.82 * redGlint).toFixed(3)})`;
    ctx.beginPath();
    ctx.arc(ix + irisR * 0.44, iy + irisR * 0.08, Math.max(1.3, irisR * 0.20), 0, Math.PI * 2);
    ctx.fill();
  }

  if (topLid > 0.01) {
    const lidY = -effRy + topLid * effRy * 1.42;
    ctx.fillStyle = skinColor;
    ctx.fillRect(-rx - 4, -effRy - 4, rx * 2 + 8, lidY - (-effRy - 4));
    ctx.strokeStyle = RIG_INK;
    ctx.lineWidth = lw;
    ctx.beginPath();
    ctx.moveTo(-rx - 2, lidY);
    ctx.quadraticCurveTo(0, lidY + 1.4, rx + 2, lidY);
    ctx.stroke();
  }

  if (botLid > 0.01) {
    const bLidY = effRy - botLid * effRy * 1.1;
    ctx.fillStyle = skinColor;
    ctx.fillRect(-rx - 4, bLidY, rx * 2 + 8, effRy + 6);
    ctx.strokeStyle = RIG_INK;
    ctx.lineWidth = lw * 0.72;
    ctx.beginPath();
    ctx.moveTo(-rx - 2, bLidY);
    ctx.quadraticCurveTo(0, bLidY - 1.4, rx + 2, bLidY);
    ctx.stroke();
  }
  ctx.restore();

  traceSocket();
  ctx.strokeStyle = RIG_INK;
  ctx.lineWidth = lw;
  ctx.stroke();

  ctx.restore();
}

function drawExpressiveBrows(ctx, style, color, lw = 3.8) {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = lw;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  const pairs = [
    { x0: -28, x1: -6, side: -1 },
    { x0: 7, x1: 27, side: 1 },
  ];

  for (const p of pairs) {
    const xm = (p.x0 + p.x1) * 0.5;
    ctx.beginPath();
    if (style === 'worried') {
      if (p.side < 0) {
        ctx.moveTo(p.x0, -19);
        ctx.quadraticCurveTo(xm, -23, p.x1, -26);
      } else {
        ctx.moveTo(p.x0, -26);
        ctx.quadraticCurveTo(xm, -23, p.x1, -19);
      }
    } else if (style === 'flatHeavy') {
      ctx.moveTo(p.x0, -17.5);
      ctx.quadraticCurveTo(xm, -18.5, p.x1, -17);
    } else if (style === 'restlessAsym') {
      if (p.side < 0) {
        ctx.moveTo(p.x0, -21);
        ctx.quadraticCurveTo(xm, -25, p.x1, -20);
      } else {
        ctx.moveTo(p.x0, -18);
        ctx.quadraticCurveTo(xm, -20.5, p.x1, -22.5);
      }
    } else if (style === 'tempted') {
      if (p.side < 0) {
        ctx.moveTo(p.x0, -22);
        ctx.quadraticCurveTo(xm, -28, p.x1, -25);
      } else {
        ctx.moveTo(p.x0, -25);
        ctx.quadraticCurveTo(xm, -28.5, p.x1, -23);
      }
    } else if (style === 'raised') {
      ctx.moveTo(p.x0, -22);
      ctx.quadraticCurveTo(xm, -28, p.x1, -22);
    } else if (style === 'soft') {
      ctx.moveTo(p.x0, -20.5);
      ctx.quadraticCurveTo(xm, -24, p.x1, -21);
    } else {
      ctx.moveTo(p.x0, -20);
      ctx.quadraticCurveTo(xm, -22.5, p.x1, -20);
    }
    ctx.stroke();
  }
  ctx.restore();
}

function drawExpressiveMouth(ctx, type, lw = 2.8) {
  ctx.save();
  ctx.strokeStyle = RIG_INK;
  ctx.lineWidth = lw;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  if (type === 'wavy' || type === 'guiltyWavy') {
    ctx.beginPath();
    ctx.moveTo(-11, 25);
    ctx.quadraticCurveTo(-4, 21, 2, 25);
    ctx.quadraticCurveTo(8, 28.5, 14, 24);
    ctx.stroke();
  } else if (type === 'boredFlat') {
    ctx.beginPath();
    ctx.moveTo(-9, 25.5);
    ctx.quadraticCurveTo(2, 24, 12, 26.5);
    ctx.stroke();
  } else if (type === 'frown') {
    ctx.beginPath();
    ctx.moveTo(-10, 27);
    ctx.quadraticCurveTo(2, 21, 12, 27);
    ctx.stroke();
  } else if (type === 'temptedParted') {
    ctx.beginPath();
    ctx.moveTo(-10, 25);
    ctx.quadraticCurveTo(-2, 22.2, 5, 24.6);
    ctx.quadraticCurveTo(10, 26, 13, 23.6);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(110, 62, 54, 0.48)';
    ctx.lineWidth = lw * 0.62;
    ctx.beginPath();
    ctx.moveTo(-2, 27.5);
    ctx.quadraticCurveTo(3, 28.8, 8, 27.5);
    ctx.stroke();
  } else if (type === 'warmSmile') {
    ctx.beginPath();
    ctx.moveTo(-11, 22.5);
    ctx.quadraticCurveTo(2, 31.5, 14, 22);
    ctx.stroke();
  } else if (type === 'tenderSmile' || type === 'slightSmile') {
    ctx.beginPath();
    ctx.moveTo(-9, 23.5);
    ctx.quadraticCurveTo(2, 28.5, 12, 23);
    ctx.stroke();
  } else {
    ctx.beginPath();
    ctx.moveTo(-8, 24.5);
    ctx.lineTo(11, 24.2);
    ctx.stroke();
  }

  ctx.restore();
}

/**
 * CABEÇA EXPRESSIVA NO PADRÃO PROPORCIONAL DE `rua-das-palmeiras-parte-2`.
 * Raio generoso (~46x43 px em escala 1.0) para que cabeça e tronco tenham proporção elegante e esguia!
 * Pescoço curto limpo (ZERO `stroke()` na sombra sob o queixo!).
 */
export function drawExpressiveHead(ctx, opts = {}) {
  const {
    facing = 1,
    viewAngle = 'threeQuarter', // 'front' | 'frontThreeQuarter' | 'threeQuarter' | 'backThreeQuarter'
    t = 0,
    seed = 7,
    skin = '#E5BE9E',
    skinShade = '#C69978',
    irisColor = '#3E5E7E',
    hairColor = '#302726',
    hairStyle = 'shortSidePart', // 'shortSidePart' | 'wavyBob' | 'seniorBun' | 'curly' | 'greyShort' | 'ponytail'
    expression = 'calm',
    gazeX = 0.20,
    gazeY = 0.0,
    glasses = false,
    beard = false,
    earring = false,
    ageLines = false,
    redGlow = 0,
    showSweat = false,
    lw = 3.0,
  } = opts;

  const expr = EDITORIAL_EXPRESSIONS[expression] || EDITORIAL_EXPRESSIONS.calm;
  const blink = blinkAmount(t, { seed });
  const eyeOpen = Math.max(0.05, 1 - blink);

  ctx.save();
  ctx.scale(facing, 1);
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  // ---- 1. PESCOÇO CURTO E LIMPO (SEM STROKE NA SOMBRA DO QUEIXO!) ----
  ctx.beginPath();
  ctx.moveTo(-12, 28);
  ctx.lineTo(12, 28);
  ctx.lineTo(13, 52);
  ctx.lineTo(-13, 52);
  ctx.closePath();
  ctx.fillStyle = skin;
  ctx.fill();

  ctx.save();
  ctx.clip();
  ctx.fillStyle = 'rgba(46, 28, 20, 0.22)';
  ctx.beginPath();
  ctx.ellipse(0, 33, 18, 10, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  ctx.strokeStyle = RIG_INK;
  ctx.lineWidth = lw;
  ctx.beginPath();
  ctx.moveTo(-12, 32); ctx.lineTo(-13, 50);
  ctx.moveTo(12, 32); ctx.lineTo(13, 50);
  ctx.stroke();

  // ---- 2. CAMADA TRASEIRA DE CABELO ----
  if (hairStyle === 'seniorBun') {
    const bunX = viewAngle === 'backThreeQuarter' ? -24 : (viewAngle === 'front' ? 0 : -46);
    const bunY = viewAngle === 'front' ? -46 : -4;
    ctx.beginPath();
    ctx.ellipse(bunX, bunY, 17, 17, 0.12, 0, Math.PI * 2);
    ctx.fillStyle = hairColor;
    ctx.fill();
    ctx.strokeStyle = RIG_INK;
    ctx.lineWidth = lw;
    ctx.stroke();
  } else if (hairStyle === 'wavyBob') {
    ctx.beginPath();
    ctx.moveTo(-36, -24);
    ctx.bezierCurveTo(-56, -4, -56, 36, -34, 52);
    ctx.quadraticCurveTo(0, 56, 34, 48);
    ctx.bezierCurveTo(50, 30, 50, -4, 34, -24);
    ctx.closePath();
    ctx.fillStyle = hairColor;
    ctx.fill();
    ctx.strokeStyle = RIG_INK;
    ctx.lineWidth = lw;
    ctx.stroke();
  } else if (hairStyle === 'ponytail') {
    ctx.beginPath();
    ctx.moveTo(-38, -8);
    ctx.bezierCurveTo(-60, -2, -62, 30, -46, 48);
    ctx.quadraticCurveTo(-34, 38, -30, 10);
    ctx.closePath();
    ctx.fillStyle = hairColor;
    ctx.fill();
    ctx.strokeStyle = RIG_INK;
    ctx.lineWidth = lw;
    ctx.stroke();
  } else if (hairStyle === 'pascalWavy') {
    // Cabelo ondulado clássico do séc. XVII caindo atrás dos ombros (Blaise Pascal)
    ctx.beginPath();
    ctx.moveTo(-40, -22);
    ctx.bezierCurveTo(-62, 2, -64, 38, -48, 60);
    ctx.quadraticCurveTo(-32, 66, -22, 54);
    ctx.quadraticCurveTo(0, 62, 24, 52);
    ctx.quadraticCurveTo(42, 60, 48, 42);
    ctx.bezierCurveTo(56, 20, 52, -6, 36, -22);
    ctx.closePath();
    ctx.fillStyle = hairColor;
    ctx.fill();
    ctx.strokeStyle = RIG_INK;
    ctx.lineWidth = lw;
    ctx.stroke();
  }

  // ---- 3. COSTAS 3/4 (`backThreeQuarter`) ----
  if (viewAngle === 'backThreeQuarter') {
    ctx.beginPath();
    ctx.ellipse(38, 4, 9, 11.5, 0.1, 0, Math.PI * 2);
    ctx.fillStyle = skin;
    ctx.fill();
    ctx.strokeStyle = RIG_INK;
    ctx.lineWidth = lw;
    ctx.stroke();

    ctx.beginPath();
    ctx.ellipse(0, -2, 44, 42, 0, 0, Math.PI * 2);
    ctx.fillStyle = skin;
    ctx.fill();
    ctx.stroke();

    const traceBackHair = () => {
      ctx.beginPath();
      ctx.moveTo(32, -18);
      ctx.bezierCurveTo(28, -50, -34, -54, -46, -12);
      ctx.bezierCurveTo(-50, 20, -28, 38, 6, 36);
      ctx.quadraticCurveTo(26, 32, 30, 12);
      ctx.quadraticCurveTo(24, 4, 26, -6);
      ctx.closePath();
    };
    traceBackHair();
    ctx.fillStyle = hairColor;
    ctx.fill();
    ctx.save();
    ctx.clip();
    ctx.fillStyle = 'rgba(255,255,255,0.08)';
    ctx.beginPath();
    ctx.ellipse(-6, -36, 26, 10, -0.1, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    traceBackHair();
    ctx.strokeStyle = RIG_INK;
    ctx.lineWidth = lw;
    ctx.stroke();
    ctx.restore();
    return;
  }

  // ---- 4. ORELHAS (2 em `front`, 1 traseira em `threeQuarter`/`frontThreeQuarter`) ----
  const isFront = viewAngle === 'front';
  const isFront3Q = viewAngle === 'frontThreeQuarter';
  const earDirs = isFront ? [-1, 1] : [-1];
  for (const dir of earDirs) {
    const ex = dir * 45;
    ctx.beginPath();
    ctx.ellipse(ex, 4, 9.5, 11.5, dir * 0.08, 0, Math.PI * 2);
    ctx.fillStyle = skin;
    ctx.fill();
    ctx.strokeStyle = RIG_INK;
    ctx.lineWidth = lw;
    ctx.stroke();
    ctx.strokeStyle = skinShade;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(ex - dir * 1.2, 4, 4.4, -0.8, 1.4);
    ctx.stroke();
    if (earring && dir === -1) {
      ctx.fillStyle = '#ECE4D4';
      ctx.beginPath();
      ctx.arc(ex, 16, 3.4, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = RIG_INK;
      ctx.lineWidth = 1.5;
      ctx.stroke();
    }
  }

  // ---- 5. FORMA PRINCIPAL DA CABEÇA (OVAL EXPRESSIVA ESTILO RUA DAS PALMEIRAS 2!) ----
  const traceHead = () => {
    ctx.beginPath();
    ctx.ellipse(0, 0, 46, 43, 0, 0, Math.PI * 2);
  };
  traceHead();
  ctx.fillStyle = skin;
  ctx.fill();

  ctx.save();
  ctx.clip();
  // Sombreamento soft-cel limpo
  const headShade = ctx.createRadialGradient(-14, -16, 10, 0, 4, 52);
  headShade.addColorStop(0, 'rgba(255, 255, 255, 0.09)');
  headShade.addColorStop(0.72, 'rgba(0, 0, 0, 0)');
  headShade.addColorStop(1, 'rgba(30, 20, 18, 0.14)');
  ctx.fillStyle = headShade;
  ctx.fillRect(-54, -52, 108, 104);

  if (beard) {
    ctx.fillStyle = 'rgba(54, 49, 52, 0.28)';
    ctx.beginPath();
    ctx.moveTo(-48, 14);
    ctx.quadraticCurveTo(0, 20, 48, 14);
    ctx.lineTo(50, 50);
    ctx.lineTo(-50, 50);
    ctx.closePath();
    ctx.fill();
  }

  if (redGlow > 0.04) {
    const rg = ctx.createLinearGradient(6, 0, 48, 8);
    rg.addColorStop(0, 'rgba(224, 72, 62, 0)');
    rg.addColorStop(0.58, `rgba(224, 72, 62, ${(0.22 * redGlow).toFixed(3)})`);
    rg.addColorStop(1, `rgba(255, 138, 126, ${(0.44 * redGlow).toFixed(3)})`);
    ctx.fillStyle = rg;
    ctx.fillRect(4, -48, 48, 98);
  }
  ctx.restore();

  traceHead();
  ctx.strokeStyle = RIG_INK;
  ctx.lineWidth = lw;
  ctx.stroke();

  // ---- 6. ROSTO EXPRESSIVO (DOIS OLHOS GRANDES E VIVOS + SOBRANCELHAS + BOCA!) ----
  const faceShiftX = isFront ? 0 : (isFront3Q ? 5 : 10);
  ctx.save();
  ctx.translate(faceShiftX, 0);

  if (expr.blush > 0.02) {
    ctx.fillStyle = `rgba(222, 110, 100, ${expr.blush.toFixed(3)})`;
    ctx.beginPath();
    ctx.ellipse(-24, 14, 9.5, 4.8, 0, 0, Math.PI * 2);
    ctx.ellipse(24, 14, 8.5, 4.4, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  drawExpressiveEye(ctx, -16, -2, 12.2, 12.6, {
    openAmount: eyeOpen,
    topLid: expr.topLid,
    botLid: expr.botLid,
    irisColor,
    skinColor: skin,
    pupilScale: expr.pupilScale,
    gazeX,
    gazeY,
    redGlint: redGlow,
    lw: lw * 0.88,
  });
  drawExpressiveEye(ctx, 16, -2, isFront ? 12.2 : 10.8, isFront ? 12.6 : 11.8, {
    openAmount: eyeOpen,
    topLid: expr.topLid,
    botLid: expr.botLid,
    irisColor,
    skinColor: skin,
    pupilScale: expr.pupilScale,
    gazeX,
    gazeY,
    redGlint: redGlow,
    lw: lw * 0.88,
  });

  const browColor = hairColor === '#D8DADF' || hairColor === '#C8CCD2' ? '#777C86' : hairColor;
  drawExpressiveBrows(ctx, expr.brow, browColor, Math.max(2.8, lw * 1.25));

  // Nariz sutil em arco (estilo Rua das Palmeiras 2!)
  ctx.strokeStyle = '#9C7354';
  ctx.lineWidth = lw * 0.82;
  ctx.beginPath();
  ctx.arc(isFront ? 0 : 3, 12, 4.2, 0.22 * Math.PI, 0.78 * Math.PI);
  ctx.stroke();

  if (ageLines) {
    ctx.strokeStyle = 'rgba(112, 78, 60, 0.34)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(-13, 16); ctx.quadraticCurveTo(-15, 22, -12, 27);
    ctx.moveTo(17, 16); ctx.quadraticCurveTo(19, 22, 16, 26);
    ctx.stroke();
  }

  drawExpressiveMouth(ctx, expr.mouth, lw * 0.90);

  if (glasses) {
    ctx.strokeStyle = '#6E665C';
    ctx.lineWidth = 2.3;
    ctx.beginPath(); ctx.ellipse(-16, -2, 15, 13.5, 0, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(16, -2, isFront ? 15 : 13.5, 13.0, 0, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-1, -3); ctx.quadraticCurveTo(1, -6, 2.8, -3);
    ctx.moveTo(-31, -2); ctx.lineTo(-48, 0);
    ctx.stroke();
  }
  ctx.restore();

  // ---- 7. CABELO FRONTAL LIMPO ----
  const traceFrontHair = () => {
    ctx.beginPath();
    if (hairStyle === 'seniorBun' || hairStyle === 'ponytail') {
      ctx.moveTo(-45, -4);
      ctx.bezierCurveTo(-48, -36, -20, -52, 4, -50);
      ctx.bezierCurveTo(28, -48, 48, -32, 45, -6);
      ctx.quadraticCurveTo(20, -28, 0, -26);
      ctx.quadraticCurveTo(-24, -26, -45, -4);
      ctx.closePath();
    } else if (hairStyle === 'wavyBob') {
      ctx.moveTo(-46, 2);
      ctx.bezierCurveTo(-50, -34, -22, -54, 6, -51);
      ctx.bezierCurveTo(32, -48, 50, -30, 46, 2);
      ctx.quadraticCurveTo(24, -28, 2, -26);
      ctx.quadraticCurveTo(-24, -26, -46, 2);
      ctx.closePath();
    } else if (hairStyle === 'pascalWavy') {
      // Reparte suave do séc. XVII emoldurando as têmporas com ondas discretas
      ctx.moveTo(-46, 12);
      ctx.bezierCurveTo(-54, -26, -24, -56, 6, -52);
      ctx.bezierCurveTo(34, -49, 52, -28, 46, 6);
      ctx.quadraticCurveTo(30, -18, 12, -26);
      ctx.quadraticCurveTo(-6, -30, -22, -20);
      ctx.quadraticCurveTo(-36, -8, -46, 12);
      ctx.closePath();
    } else if (hairStyle === 'curly') {
      ctx.moveTo(-45, -4);
      ctx.bezierCurveTo(-52, -22, -44, -46, -22, -52);
      ctx.bezierCurveTo(-6, -60, 18, -58, 32, -46);
      ctx.bezierCurveTo(48, -36, 50, -16, 44, -8);
      ctx.quadraticCurveTo(22, -28, 2, -24);
      ctx.quadraticCurveTo(-18, -28, -45, -4);
      ctx.closePath();
    } else if (hairStyle === 'greyShort') {
      ctx.moveTo(-45, -4);
      ctx.bezierCurveTo(-48, -34, -24, -52, 4, -50);
      ctx.bezierCurveTo(30, -48, 48, -34, 45, -8);
      ctx.quadraticCurveTo(20, -30, 0, -28);
      ctx.quadraticCurveTo(-24, -26, -45, -4);
      ctx.closePath();
    } else {
      ctx.moveTo(-45, -4);
      ctx.bezierCurveTo(-50, -34, -24, -54, 6, -52);
      ctx.bezierCurveTo(32, -50, 50, -32, 45, -8);
      ctx.quadraticCurveTo(26, -26, 12, -26);
      ctx.quadraticCurveTo(-8, -32, -24, -24);
      ctx.quadraticCurveTo(-36, -18, -45, -4);
      ctx.closePath();
    }
  };
  traceFrontHair();
  ctx.fillStyle = hairColor;
  ctx.fill();
  ctx.save();
  ctx.clip();
  ctx.fillStyle = 'rgba(255, 255, 255, 0.10)';
  ctx.beginPath();
  ctx.ellipse(-4, -40, 28, 9, -0.06, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  traceFrontHair();
  ctx.strokeStyle = RIG_INK;
  ctx.lineWidth = lw;
  ctx.stroke();

  if (showSweat) {
    const dropY = -12 + ((t * 14) % 12);
    ctx.fillStyle = 'rgba(182, 224, 248, 0.85)';
    ctx.strokeStyle = RIG_INK;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(-30, dropY - 7);
    ctx.quadraticCurveTo(-25, dropY, -30, dropY + 5);
    ctx.quadraticCurveTo(-35, dropY, -30, dropY - 7);
    ctx.fill();
    ctx.stroke();
  }

  ctx.restore();
}

/**
 * Mão humana articulada com manga, punho ribana, palma, polegar e dedos bem desenhados.
 */
export function drawArticulatedPressHand(ctx, x, y, opts = {}) {
  const {
    scale = 1.0,
    angle = 0,
    skin = '#E5BE9E',
    skinShade = '#C09474',
    sleeveColor = '#486054',
    cuffColor = '#34473E',
    lw = 3.0,
  } = opts;

  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.scale(scale, scale);
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  ctx.fillStyle = skinShade;
  ctx.strokeStyle = RIG_INK;
  ctx.lineWidth = lw;
  for (const [fx, fy, fw, fh] of [[44, 15, 24, 14], [52, 24, 22, 13], [60, 31, 18, 12]]) {
    roundRectPath(ctx, fx, fy, fw, fh, 7);
    ctx.fill();
    ctx.stroke();
  }

  ctx.beginPath();
  ctx.moveTo(64, 22);
  ctx.quadraticCurveTo(42, 34, 22, 26);
  ctx.quadraticCurveTo(14, 20, 22, 13);
  ctx.quadraticCurveTo(38, 14, 58, 10);
  ctx.closePath();
  ctx.fillStyle = skin;
  ctx.fill();
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(155, -24);
  ctx.lineTo(94, -22);
  ctx.quadraticCurveTo(68, -22, 50, -14);
  ctx.lineTo(8, -10);
  ctx.quadraticCurveTo(-5, -8, -4, 1);
  ctx.quadraticCurveTo(-2, 9, 10, 9);
  ctx.lineTo(54, 10);
  ctx.quadraticCurveTo(72, 28, 98, 24);
  ctx.lineTo(155, 20);
  ctx.closePath();
  const handGrad = ctx.createLinearGradient(0, -24, 0, 28);
  handGrad.addColorStop(0, '#ECC9AC');
  handGrad.addColorStop(0.58, skin);
  handGrad.addColorStop(1, skinShade);
  ctx.fillStyle = handGrad;
  ctx.fill();
  ctx.strokeStyle = RIG_INK;
  ctx.lineWidth = lw;
  ctx.stroke();

  ctx.fillStyle = 'rgba(255, 244, 236, 0.65)';
  ctx.beginPath();
  ctx.ellipse(4, -5, 6.2, 3.0, 0.05, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(116, 78, 58, 0.44)';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(26, -9); ctx.lineTo(26, -3);
  ctx.moveTo(46, -12); ctx.lineTo(46, -4);
  ctx.stroke();

  roundRectPath(ctx, 146, -31, 24, 58, 7);
  ctx.fillStyle = cuffColor;
  ctx.fill();
  ctx.strokeStyle = RIG_INK;
  ctx.lineWidth = lw;
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(168, -34);
  ctx.lineTo(480, -56);
  ctx.lineTo(480, 48);
  ctx.lineTo(168, 30);
  ctx.closePath();
  ctx.fillStyle = sleeveColor;
  ctx.fill();
  ctx.stroke();

  ctx.restore();
}

/**
 * PERSONAGEM ESGIO SENTADO DE FRENTE / FRONT-3/4 EM UM SOFÁ DE FRENTE (A2A_01 e A2A_03)!
 * - Costas apoiadas diretamente no encosto do sofá;
 * - Quadril no centro da almofada esquerda;
 * - OS DOIS JOELHOS apontando para frente sobre a borda frontal do assento e AS DUAS PERNAS descendo retas
 *   até as pantufas apoiadas no tapete (coerência espacial 100% com o sofá de frente!);
 * - Proporções esguias fiéis a `rua-das-palmeiras-parte-2` (`torsoW = 78` vs `headW = 80`);
 * - Quando `peekProgress` sobe (A2A_03): cabeça vira em 3/4 para a direita, tronco inclina levemente para o lado
 *   do celular e o braço direito alcança o aparelho aceso em `#E0483E` sobre a almofada vizinha!
 */
export function drawExpressiveSeatedFrontSofa(ctx, seatX, seatY, t, opts = {}) {
  const {
    peekProgress = 0,
    phoneAlert = 0,
    scale = 1.0,
    expression = null,
    shirtColor = '#4B6457',
    shirtDark = '#374B41',
    collarColor = '#E2DACB',
    pantsColor = '#3A4658',
    pantsShade = '#2B3544',
    skin = '#E5BE9E',
    skinShade = '#C09474',
    hairColor = '#2F2625',
  } = opts;

  const p = clamp01(peekProgress);
  const breath = (idleBreath(t, 3.2) - 0.5) * 2.4;
  const restlessFoot = p > 0.05 ? Math.sin(t * 7.2) * 3.0 * p : Math.sin(t * 2.0) * 1.2;
  const lw = 2.8;

  const activeExpr = expression || (p > 0.55 ? 'guilty' : (p > 0.12 ? 'tempted' : (Math.sin(t * 0.7) > 0.2 ? 'restless' : 'bored')));
  const gazeX = p > 0.05 ? lerp(0.35, 0.90, p) : Math.sin(t * 0.85) * 0.60;
  const gazeY = p > 0.05 ? lerp(0.10, 0.55, p) : Math.cos(t * 0.6) * 0.18;

  ctx.save();
  ctx.translate(seatX, seatY); // (0, 0) = centro do assento onde o quadril se apoia!
  ctx.scale(scale, scale);
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  // ---- 1. PERNAS SENTADAS DE FRENTE (JOELHOS SOBRE A QUINA -> CANELAS DESCENDO -> PÉS NO TAPETE!) ----
  const kneeY = 14;
  const footY = 92;

  // Quadril + coxas em perspectiva frontal sobre o assento
  roundRectPath(ctx, -36, -12, 72, 32, 12);
  ctx.fillStyle = pantsShade;
  ctx.fill();
  ctx.strokeStyle = RIG_INK;
  ctx.lineWidth = lw;
  ctx.stroke();

  // Perna esquerda (descendo reta da quina do sofá até o tapete)
  roundRectPath(ctx, -35, kneeY - 8, 26, footY - kneeY + 8, 10);
  ctx.fillStyle = pantsColor;
  ctx.fill();
  ctx.stroke();

  // Perna direita (descendo reta, leve batida nervosa opcional)
  roundRectPath(ctx, 9, kneeY - 8, 26, footY - kneeY + 8 - restlessFoot, 10);
  ctx.fillStyle = pantsColor;
  ctx.fill();
  ctx.stroke();

  // Meias creme + pantufas/sapatos de frente apoiados no tapete
  ctx.fillStyle = '#DDD5C7';
  ctx.fillRect(-31, footY - 4, 18, 10);
  ctx.strokeRect(-31, footY - 4, 18, 10);
  ctx.fillRect(13, footY - 4 - restlessFoot, 18, 10);
  ctx.strokeRect(13, footY - 4 - restlessFoot, 18, 10);

  // Sapato/pantufa esquerdo (levemente virado para fora)
  ctx.fillStyle = '#473D36';
  ctx.beginPath();
  ctx.ellipse(-25, footY + 9, 17, 8.5, -0.10, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Sapato/pantufa direito
  ctx.beginPath();
  ctx.ellipse(25, footY + 9 - restlessFoot, 17, 8.5, 0.12, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // ---- 2. TRONCO ESGUIO PROPORCIONAL (ALINHADO COM O ENCOSTO DO SOFÁ; INCLINA LATERALMENTE P/ O CELULAR!) ----
  ctx.save();
  ctx.translate(0, -6 + breath * 0.6);
  ctx.rotate(p * 0.22); // inclina sutilmente para a direita na direção do celular!

  // Tronco limpo estilo Rua das Palmeiras 2 (largura 76 px — ESGUIO, NUNCA BARRIGUDO!)
  const torsoW = 74;
  const torsoH = 92;
  const traceTorso = () => {
    roundRectPath(ctx, -torsoW * 0.5, -torsoH, torsoW, torsoH + 4, 22);
  };
  traceTorso();
  const swGrad = ctx.createLinearGradient(-torsoW * 0.5, -torsoH, torsoW * 0.5, 0);
  swGrad.addColorStop(0, shirtDark);
  swGrad.addColorStop(0.45, shirtColor);
  swGrad.addColorStop(1, '#5D776A');
  ctx.fillStyle = swGrad;
  ctx.fill();

  ctx.save();
  ctx.clip();
  ctx.fillStyle = 'rgba(20, 26, 22, 0.22)';
  ctx.fillRect(-torsoW * 0.5 - 2, -10, torsoW + 4, 16);
  if (phoneAlert > 0.04) {
    const rChest = ctx.createLinearGradient(6, -50, torsoW * 0.5 + 4, -36);
    rChest.addColorStop(0, 'rgba(224, 72, 62, 0)');
    rChest.addColorStop(1, `rgba(224, 72, 62, ${(0.28 * phoneAlert).toFixed(3)})`);
    ctx.fillStyle = rChest;
    ctx.fillRect(4, -torsoH, torsoW * 0.5 + 4, torsoH + 8);
  }
  ctx.restore();

  traceTorso();
  ctx.strokeStyle = RIG_INK;
  ctx.lineWidth = lw;
  ctx.stroke();

  // ---- 3. CABEÇA EXPRESSIVA EM FRONT-3/4 / 3/4 (GENEROSA E PROPORCIONAL AO TRONCO ESGUIO!) ----
  ctx.save();
  ctx.translate(0, -torsoH - 36 + breath * 0.35);
  ctx.rotate(p * 0.08 + Math.sin(t * 0.9) * 0.018);
  ctx.scale(0.86, 0.86);
  drawExpressiveHead(ctx, {
    facing: 1,
    viewAngle: p > 0.20 ? 'threeQuarter' : 'frontThreeQuarter',
    t,
    seed: 13,
    skin,
    skinShade,
    hairColor,
    hairStyle: 'shortSidePart',
    expression: activeExpr,
    gazeX,
    gazeY,
    redGlow: phoneAlert * 0.92,
    showSweat: p > 0.65,
    lw: 3.1,
  });
  ctx.restore();

  // Gola careca limpa SOBRE a base do pescoço
  ctx.beginPath();
  ctx.moveTo(-18, -torsoH + 2);
  ctx.quadraticCurveTo(0, -torsoH + 15, 18, -torsoH + 2);
  ctx.lineTo(14, -torsoH - 6);
  ctx.quadraticCurveTo(0, -torsoH + 5, -14, -torsoH - 6);
  ctx.closePath();
  ctx.fillStyle = collarColor;
  ctx.fill();
  ctx.strokeStyle = RIG_INK;
  ctx.lineWidth = 2.4;
  ctx.stroke();

  // ---- 4. BRAÇOS ESGUIOS NASCENDO DOS OMBROS (ESQUERDO NO COLO, DIREITO ALCANÇANDO O CELULAR AO LADO!) ----
  // Braço esquerdo (descendo do ombro esquerdo apoiado sobre a coxa esquerda)
  ctx.strokeStyle = RIG_INK;
  ctx.lineWidth = 20;
  ctx.beginPath();
  ctx.moveTo(-34, -torsoH + 18);
  ctx.quadraticCurveTo(-48, -36, -24, -4);
  ctx.stroke();
  ctx.strokeStyle = shirtColor;
  ctx.lineWidth = 14.5;
  ctx.stroke();
  ctx.fillStyle = skin;
  ctx.strokeStyle = RIG_INK;
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.arc(-22, -2, 8.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Braço direito (em repouso no colo direito -> alcança suavemente o celular na almofada direita quando p -> 1!)
  const rElbX = lerp(48, 66, p);
  const rElbY = lerp(-36, -34, p);
  const rHandX = lerp(24, 108, p);
  const rHandY = lerp(-4, -8, p);

  ctx.strokeStyle = RIG_INK;
  ctx.lineWidth = 20;
  ctx.beginPath();
  ctx.moveTo(34, -torsoH + 18);
  ctx.quadraticCurveTo(rElbX, rElbY, rHandX, rHandY);
  ctx.stroke();
  ctx.strokeStyle = shirtColor;
  ctx.lineWidth = 14.5;
  ctx.stroke();

  // Mão direita
  ctx.fillStyle = skin;
  ctx.strokeStyle = RIG_INK;
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.ellipse(rHandX + p * 6, rHandY, 9.5, 7.5, p * 0.1, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.restore(); // fim tronco
  ctx.restore();
}

/**
 * PERSONAGEM ESGUIO DA CINTURA PARA CIMA (proporção Rua das Palmeiras 2: tronco ~78 px vs cabeça ~80 px!).
 * Usado em Painel 1 do Tríptico, Feira, Igreja e Gerações 18–77 — ZERO corpo gordo/inchado!
 */
export function drawExpressiveWaistUp(ctx, x, waistY, t, opts = {}) {
  const {
    facing = 1,
    viewAngle = 'threeQuarter',
    scale = 1.0,
    seed = 5,
    skin = '#E5BE9E',
    skinShade = '#C09474',
    irisColor = '#3E5E7E',
    hairColor = '#2F2625',
    hairStyle = 'shortSidePart',
    shirtColor = '#4F6678',
    shirtDark = null,
    shirtAccent = '#E2DACB',
    glasses = false,
    beard = false,
    earring = false,
    ageLines = false,
    expression = 'calm',
    gazeX = 0.25,
    gazeY = 0.0,
    redGlow = 0,
    pose = 'idle', // 'vendorBag' | 'toteBag' | 'inspectFruit' | 'hymnal' | 'book' | 'coffee' | 'foldedArms' | 'clasped' | 'holdPhone'
    clothingDetail = 'none', // 'none' | 'apron' | 'backpack' | 'knit' | 'cardigan'
  } = opts;

  const breath = (idleBreath(t, 3.2 + (seed % 3) * 0.35) - 0.5) * 2.4;
  const lw = 2.8;
  const torsoW = 76; // esguio e limpo (cabeça tem ~80 px de largura!)
  const torsoH = 98;

  ctx.save();
  ctx.translate(x, waistY);
  ctx.scale(scale * facing, scale);
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  // ---- 1. TRONCO ESGUIO E LIMPO (ESTILO RUA DAS PALMEIRAS 2!) ----
  const traceTorso = () => {
    roundRectPath(ctx, -torsoW * 0.5, -torsoH + breath, torsoW, torsoH + 26, 22);
  };
  traceTorso();
  ctx.fillStyle = shirtColor;
  ctx.fill();

  ctx.save();
  ctx.clip();
  // Sombreamento soft-cel sutil
  const shade = ctx.createLinearGradient(-torsoW * 0.5, 0, torsoW * 0.5, 0);
  shade.addColorStop(0, 'rgba(20, 18, 24, 0.16)');
  shade.addColorStop(0.5, 'rgba(0, 0, 0, 0)');
  shade.addColorStop(1, 'rgba(255, 255, 255, 0.06)');
  ctx.fillStyle = shade;
  ctx.fillRect(-torsoW * 0.5 - 4, -torsoH - 6, torsoW + 8, torsoH + 36);

  if (clothingDetail === 'apron') {
    ctx.fillStyle = '#4B6656';
    ctx.fillRect(-24, -76 + breath, 50, 106);
    ctx.strokeStyle = RIG_INK;
    ctx.lineWidth = 2.2;
    ctx.strokeRect(-24, -76 + breath, 50, 106);
  } else if (clothingDetail === 'backpack') {
    ctx.fillStyle = '#313B4A';
    ctx.fillRect(-24, -torsoH + breath, 12, 124);
    ctx.strokeStyle = RIG_INK;
    ctx.lineWidth = 2.2;
    ctx.strokeRect(-24, -torsoH + breath, 12, 124);
  } else if (clothingDetail === 'knit') {
    ctx.strokeStyle = 'rgba(245, 238, 226, 0.16)';
    ctx.lineWidth = 2;
    for (let sx = -30; sx <= 30; sx += 10) {
      ctx.beginPath(); ctx.moveTo(sx, -torsoH); ctx.lineTo(sx, 26); ctx.stroke();
    }
  } else if (clothingDetail === 'cardigan') {
    ctx.fillStyle = shirtAccent;
    ctx.beginPath();
    ctx.moveTo(-9, -torsoH + breath);
    ctx.lineTo(13, -torsoH + breath);
    ctx.lineTo(9, 26);
    ctx.lineTo(-5, 26);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = RIG_INK;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-9, -torsoH + breath); ctx.lineTo(-5, 26);
    ctx.moveTo(13, -torsoH + breath); ctx.lineTo(9, 26);
    ctx.stroke();
  }
  ctx.restore();

  traceTorso();
  ctx.strokeStyle = RIG_INK;
  ctx.lineWidth = lw;
  ctx.stroke();

  // ---- 2. CABEÇA EXPRESSIVA GENEROSA (PROPORÇÃO 1:1 COM O TRONCO ESGUIO!) ----
  ctx.save();
  ctx.translate(1, -torsoH - 36 + breath * 1.1);
  ctx.rotate(Math.sin(t * 0.85 + seed) * 0.022);
  ctx.scale(0.88, 0.88);
  drawExpressiveHead(ctx, {
    facing: 1,
    viewAngle,
    t,
    seed,
    skin,
    skinShade,
    irisColor,
    hairColor,
    hairStyle,
    expression,
    gazeX,
    gazeY,
    glasses,
    beard,
    earring,
    ageLines,
    redGlow,
    lw: 3.0,
  });
  ctx.restore();

  // Gola limpa SOBRE a base do pescoço
  ctx.beginPath();
  ctx.moveTo(-17, -torsoH + 2 + breath);
  ctx.quadraticCurveTo(1, -torsoH + 15 + breath, 19, -torsoH + 2 + breath);
  ctx.lineTo(15, -torsoH - 6 + breath);
  ctx.quadraticCurveTo(1, -torsoH + 5 + breath, -13, -torsoH - 6 + breath);
  ctx.closePath();
  ctx.fillStyle = shirtAccent;
  ctx.fill();
  ctx.strokeStyle = RIG_INK;
  ctx.lineWidth = 2.4;
  ctx.stroke();

  // ---- 3. BRAÇOS ESGUIOS NASCENDO DOS OMBROS + PROPS ----
  const drawArm = (x0, y0, cx1, cy1, x1, y1, col = shirtColor, wArm = 15) => {
    ctx.strokeStyle = RIG_INK;
    ctx.lineWidth = wArm + 5.2;
    ctx.beginPath();
    ctx.moveTo(x0, y0);
    ctx.quadraticCurveTo(cx1, cy1, x1, y1);
    ctx.stroke();
    ctx.strokeStyle = col;
    ctx.lineWidth = wArm;
    ctx.stroke();
  };

  if (pose === 'holdPhone') {
    const phoneBob = Math.sin(t * 2.0) * 2.5;
    drawArm(-30, -76 + breath, -18, -8, 56, -46 + phoneBob, shirtColor, 16);
    drawArm(28, -74 + breath, 42, -26, 62, -42 + phoneBob, shirtDark || shirtColor, 14);

    ctx.save();
    ctx.translate(64, -56 + phoneBob);
    ctx.rotate(-0.22);
    ctx.fillStyle = skinShade;
    ctx.strokeStyle = RIG_INK;
    ctx.lineWidth = 2.2;
    for (const fy of [-16, -4, 8, 20]) {
      roundRectPath(ctx, -20, fy, 14, 9.5, 4);
      ctx.fill();
      ctx.stroke();
    }
    roundRectPath(ctx, -13, -40, 24, 78, 6);
    ctx.fillStyle = '#1E232D';
    ctx.fill();
    ctx.stroke();
    roundRectPath(ctx, -10, -35, 8, 68, 2);
    ctx.fillStyle = '#E0483E';
    ctx.fill();
    ctx.fillStyle = skin;
    ctx.beginPath();
    ctx.ellipse(9, 14, 9.5, 13, 0.1, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  } else if (pose === 'vendorBag') {
    drawArm(-28, -76 + breath, -12, -32, 24, -34, shirtColor, 15);
    ctx.save();
    ctx.translate(36, -42);
    ctx.fillStyle = '#C9A97E';
    ctx.strokeStyle = RIG_INK;
    ctx.lineWidth = 2.4;
    roundRectPath(ctx, -16, -20, 32, 44, 4);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#587862';
    ctx.beginPath();
    ctx.ellipse(-5, -26, 7.5, 12, -0.35, 0, Math.PI * 2);
    ctx.ellipse(6, -24, 6.5, 11, 0.35, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
    ctx.fillStyle = skin;
    ctx.strokeStyle = RIG_INK;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.ellipse(24, -34, 8.5, 6.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  } else if (pose === 'toteBag') {
    drawArm(-26, -76 + breath, -28, -32, 8, -24, shirtColor, 14.5);
    ctx.strokeStyle = '#9C7D56';
    ctx.lineWidth = 3.8;
    ctx.beginPath();
    ctx.arc(10, -4, 15, Math.PI, 0);
    ctx.stroke();
    roundRectPath(ctx, -12, -6, 44, 38, 6);
    ctx.fillStyle = '#C7B08A';
    ctx.fill();
    ctx.strokeStyle = RIG_INK;
    ctx.lineWidth = 2.4;
    ctx.stroke();
    ctx.fillStyle = skin;
    ctx.beginPath();
    ctx.ellipse(11, -24, 8, 6, 0.1, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  } else if (pose === 'inspectFruit') {
    const fBob = Math.sin(t * 1.4) * 2;
    drawArm(-26, -76 + breath, -8, -34, 34, -52 + fBob, shirtColor, 14);
    ctx.fillStyle = '#C96D54';
    ctx.strokeStyle = RIG_INK;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.arc(43, -62 + fBob, 10.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = skin;
    ctx.beginPath();
    ctx.ellipse(36, -52 + fBob, 8.5, 6, -0.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  } else if (pose === 'hymnal') {
    drawArm(-26, -74 + breath, -12, -32, 18, -30, shirtColor, 14);
    ctx.save();
    ctx.translate(28, -36);
    ctx.fillStyle = '#EDE7DB';
    ctx.strokeStyle = RIG_INK;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(-15, -11); ctx.lineTo(0, -7); ctx.lineTo(15, -11);
    ctx.lineTo(13, 13); ctx.lineTo(0, 17); ctx.lineTo(-13, 13);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0, -7); ctx.lineTo(0, 17); ctx.stroke();
    ctx.restore();
    ctx.fillStyle = skin;
    ctx.beginPath();
    ctx.ellipse(18, -30, 7.5, 5.8, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  } else if (pose === 'book') {
    drawArm(-26, -74 + breath, -16, -28, 18, -34, shirtColor, 14.5);
    roundRectPath(ctx, 8, -50, 32, 42, 3);
    ctx.fillStyle = '#735747';
    ctx.fill();
    ctx.strokeStyle = RIG_INK;
    ctx.lineWidth = 2.4;
    ctx.stroke();
    ctx.fillStyle = '#EDE7DB';
    ctx.fillRect(14, -42, 20, 7);
    ctx.fillStyle = skin;
    ctx.beginPath();
    ctx.ellipse(18, -32, 8.5, 6, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  } else if (pose === 'coffee') {
    drawArm(-26, -74 + breath, -14, -30, 20, -40, shirtColor, 14);
    roundRectPath(ctx, 18, -54, 20, 22, 4);
    ctx.fillStyle = '#EDE7DB';
    ctx.fill();
    ctx.strokeStyle = RIG_INK;
    ctx.lineWidth = 2.4;
    ctx.stroke();
    ctx.fillStyle = skin;
    ctx.beginPath();
    ctx.ellipse(20, -42, 8, 6, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  } else if (pose === 'foldedArms') {
    drawArm(-28, -74 + breath, -22, -32, 24, -34, shirtColor, 15);
    drawArm(26, -72 + breath, 28, -34, -14, -26, shirtColor, 14.5);
    ctx.fillStyle = skin;
    ctx.strokeStyle = RIG_INK;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.ellipse(26, -34, 7.5, 5.8, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  } else if (pose === 'clasped') {
    drawArm(-26, -74 + breath, -18, -30, 10, -26, shirtColor, 14);
    ctx.fillStyle = skin;
    ctx.strokeStyle = RIG_INK;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.ellipse(14, -26, 9, 6.5, 0.1, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }

  ctx.restore();
}

/**
 * FIGURA HUMANA ESGUIA E PROPORCIONAL CAMINHANDO (estilo `10_stands_up` / `16_finale_no_chair` de Rua das Palmeiras 2!).
 */
export function drawExpressiveWalking(ctx, x, groundY, walkPhase, opts = {}) {
  const {
    scale = 1.0,
    facing = 1,
    viewAngle = 'backThreeQuarter',
    shirtColor = '#4D675A',
    shirtDark = '#3B5247',
    pantsColor = '#3A4658',
    pantsDark = '#2A3342',
    skin = '#E5BE9E',
    skinShade = '#C09474',
    hairColor = '#2F2625',
  } = opts;

  const lw = 2.8;
  const stride = Math.sin(walkPhase) * 0.42;
  const bob = Math.abs(Math.cos(walkPhase)) * 4.5;

  ctx.save();
  ctx.translate(x, groundY);
  ctx.scale(scale * facing, scale);
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  ctx.fillStyle = 'rgba(16, 12, 10, 0.34)';
  ctx.beginPath();
  ctx.ellipse(0, 2, 36, 8, 0, 0, Math.PI * 2);
  ctx.fill();

  // Perna traseira esguia
  ctx.save();
  ctx.translate(-4, -90 - bob);
  ctx.rotate(-0.20 - stride * 0.44);
  ctx.fillStyle = pantsDark;
  ctx.strokeStyle = RIG_INK;
  ctx.lineWidth = lw;
  roundRectPath(ctx, -9, 0, 19, 86, 6);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#332C28';
  ctx.beginPath();
  ctx.moveTo(-10, 82); ctx.lineTo(10, 82);
  ctx.quadraticCurveTo(25, 84, 24, 93); ctx.lineTo(-12, 93);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  // Braço traseiro esguio
  ctx.save();
  ctx.translate(8, -158 - bob);
  ctx.rotate(-0.32 - stride * 0.38);
  ctx.strokeStyle = RIG_INK;
  ctx.lineWidth = 15;
  ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(8, 30, 15, 58); ctx.stroke();
  ctx.strokeStyle = shirtDark;
  ctx.lineWidth = 10.5;
  ctx.stroke();
  ctx.fillStyle = skinShade;
  ctx.strokeStyle = RIG_INK;
  ctx.lineWidth = 2.2;
  ctx.beginPath(); ctx.arc(17, 62, 6, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.restore();

  // Perna dianteira esguia
  ctx.save();
  ctx.translate(4, -90 - bob);
  ctx.rotate(0.22 + stride * 0.44);
  ctx.fillStyle = pantsColor;
  ctx.strokeStyle = RIG_INK;
  ctx.lineWidth = lw;
  roundRectPath(ctx, -10, 0, 20, 86, 6);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#473D36';
  ctx.beginPath();
  ctx.moveTo(-10, 82); ctx.lineTo(11, 82);
  ctx.quadraticCurveTo(28, 84, 26, 94); ctx.lineTo(-12, 94);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  // Tronco esguio proporcional (largura 46 px em perfil/3-4 — nada barrigudo!)
  ctx.save();
  ctx.translate(0, -90 - bob);
  ctx.rotate(0.06);
  roundRectPath(ctx, -22, -82, 46, 86, 16);
  ctx.fillStyle = shirtColor;
  ctx.fill();
  ctx.strokeStyle = RIG_INK;
  ctx.lineWidth = lw;
  ctx.stroke();

  // Cabeça generosa proporcional ao tronco esguio!
  ctx.save();
  ctx.translate(2, -110);
  ctx.scale(0.66, 0.66);
  drawExpressiveHead(ctx, {
    facing: 1,
    viewAngle,
    t: walkPhase,
    seed: 31,
    skin,
    skinShade,
    hairColor,
    hairStyle: 'shortSidePart',
    expression: 'restless',
    lw: 3.4,
  });
  ctx.restore();

  ctx.fillStyle = '#DDD5C7';
  ctx.strokeStyle = RIG_INK;
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.ellipse(2, -80, 12, 4.8, 0.06, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Braço dianteiro esguio
  ctx.save();
  ctx.translate(-8, -68);
  ctx.rotate(0.26 + stride * 0.42);
  ctx.strokeStyle = RIG_INK;
  ctx.lineWidth = 15.5;
  ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(-6, 28, 4, 58); ctx.stroke();
  ctx.strokeStyle = '#587566';
  ctx.lineWidth = 11;
  ctx.stroke();
  ctx.fillStyle = skin;
  ctx.strokeStyle = RIG_INK;
  ctx.lineWidth = 2.2;
  ctx.beginPath(); ctx.arc(6, 62, 6.2, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.restore();

  ctx.restore();
  ctx.restore();
}
