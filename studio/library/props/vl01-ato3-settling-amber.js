/**
 * library/props/vl01-ato3-settling-amber.js
 * Props e cenários cinematográficos do Bloco 5 — Ato 3 (Rodada 2: 05:50,65 – 06:20,10):
 *   1. drawHandPullsBackResistingScene   — Personagem cintura-para-cima (2 braços reais!) recolhendo a mão
 *      para longe do botão/celular, ombros relaxando, primeiro fio de luz âmbar #E6A85C.
 *   2. drawSettlingWaterAmberGlassScene  — Copo de vidro da água turva agora assentando: sedimentos descem
 *      ao fundo, água fica cristalina e feixe âmbar quente #E6A85C cria cáusticas douradas na mesa.
 *   3. drawCalmVoiceWindowAmberScene     — Clímax emocional: personagem sentado completo na poltrona (braços
 *      relaxados, pernas/pés no chão, expressão calm/relief) banhado por luz âmbar #E6A85C da janela.
 *   4. drawListeningWeightLiftCloseup    — Close-up emocional em 3/4 com mão real no peito/ombro, rim-light
 *      âmbar quente #E6A85C, expressão relief/warm e poeira dourada flutuando.
 */

import {
  RIG_INK,
  drawExpressiveHead,
  drawArticulatedPressHand,
} from '../characters/editorial-rig.js';

const INK = RIG_INK;
const AMBER = '#E6A85C';

function clamp01(v) {
  return Math.max(0, Math.min(1, v));
}

function lerp(a, b, u) {
  return a + (b - a) * u;
}

function rrect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}

// ============================================================================
// 1. RESISTINDO E RECOLHENDO A MÃO (2 BRAÇOS REAIS + PRIMEIRA LUZ ÂMBAR)
// ============================================================================
export function drawHandPullsBackResistingScene(ctx, w, h, t, {
  layer = 'all',
  pullBack = 0.5, // 0 = mão perto do botão | 1 = mão recolhida ao peito/mesa, ombros relaxados
  warmth = 0.3,   // 0 = azul-ardósia frio | 1 = primeiro toque âmbar quente #E6A85C
} = {}) {
  const showBg = layer === 'all' || layer === 'bg';
  const showMid = layer === 'all' || layer === 'mid';
  const showFg = layer === 'all' || layer === 'fg';

  const deskY = h * 0.69;

  // --- BG: Parede transitando suavemente do frio para o primeiro calor âmbar lateral ---
  if (showBg) {
    const bgGrad = ctx.createLinearGradient(0, 0, w, h);
    bgGrad.addColorStop(0, '#101622');
    bgGrad.addColorStop(0.65, '#192232');
    bgGrad.addColorStop(1, '#141B27');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, w, h);

    if (warmth > 0.01) {
      const warmBeam = ctx.createRadialGradient(w * 0.88, h * 0.22, 30, w * 0.65, h * 0.45, w * 0.72);
      warmBeam.addColorStop(0, `rgba(230, 168, 92, ${0.26 * warmth})`);
      warmBeam.addColorStop(0.55, `rgba(230, 168, 92, ${0.09 * warmth})`);
      warmBeam.addColorStop(1, 'rgba(230, 168, 92, 0)');
      ctx.fillStyle = warmBeam;
      ctx.fillRect(0, 0, w, h);
    }
  }

  // --- MID: Personagem recolhendo a mão do botão/celular com respiração profunda ---
  if (showMid) {
    const breath = Math.sin(t * 1.65) * 3.2; // respiração mais lenta e funda!
    const px = lerp(w * 0.36, w * 0.31, pullBack);
    const shoulderY = deskY - 124 + pullBack * 10 + breath;

    // Mesa
    const deskGrad = ctx.createLinearGradient(0, deskY, 0, h);
    deskGrad.addColorStop(0, '#27303F');
    deskGrad.addColorStop(1, '#131822');
    ctx.fillStyle = deskGrad;
    ctx.fillRect(0, deskY, w, h - deskY);
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(0, deskY);
    ctx.lineTo(w, deskY);
    ctx.stroke();

    // Botão/console à direita agora perdendo o brilho vermelho (desativado pela escolha!)
    const btnX = w * 0.72;
    const btnY = deskY - 12;
    ctx.fillStyle = '#262F3D';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.6;
    rrect(ctx, btnX - 54, btnY - 10, 108, 24, 8);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = pullBack > 0.6 ? '#7A3838' : '#B8443E';
    ctx.beginPath();
    ctx.ellipse(btnX, btnY - 12, 28, 12, 0, Math.PI, 0);
    ctx.lineTo(btnX + 28, btnY - 8);
    ctx.ellipse(btnX, btnY - 8, 28, 9, 0, 0, Math.PI);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Braço esquerdo (atrás, apoiado tranquilo na mesa)
    ctx.fillStyle = '#33455C';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.8;
    ctx.beginPath();
    ctx.moveTo(px - 28, shoulderY + 10);
    ctx.quadraticCurveTo(px - 46, shoulderY + 70, px - 14, deskY + 6);
    ctx.lineTo(px + 10, deskY + 6);
    ctx.quadraticCurveTo(px - 18, shoulderY + 62, px - 8, shoulderY + 26);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Tronco esguio endireitando a postura conforme recolhe a mão
    ctx.fillStyle = '#3E526B';
    ctx.beginPath();
    ctx.moveTo(px - 38, shoulderY);
    ctx.quadraticCurveTo(px, shoulderY - 8, px + 38, shoulderY + 4);
    ctx.lineTo(px + 32, deskY + 2);
    ctx.lineTo(px - 42, deskY + 2);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Pescoço + gola por cima (zero coleira preta!)
    ctx.fillStyle = '#DFB496';
    ctx.fillRect(px - 10, shoulderY - 28, 22, 30);
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(px - 10, shoulderY - 26);
    ctx.lineTo(px - 10, shoulderY - 2);
    ctx.moveTo(px + 12, shoulderY - 26);
    ctx.lineTo(px + 12, shoulderY - 2);
    ctx.stroke();

    ctx.fillStyle = '#CFD8E3';
    ctx.beginPath();
    ctx.ellipse(px + 1, shoulderY - 1, 20, 8, 0.04, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Cabeça expressiva em 3/4: sai de uneasy -> reflective -> calm!
    const expr = pullBack > 0.65 ? 'calm' : (pullBack > 0.3 ? 'reflective' : 'uneasy');
    drawExpressiveHead(ctx, px + 4, shoulderY - 64, {
      scale: 1.06,
      t,
      expression: expr,
      viewAngle: 'threeQuarter',
      facing: 1,
      lookX: lerp(0.65, 0.25, pullBack),
      lookY: lerp(0.28, -0.05, pullBack),
      hairStyle: 'shortSidePart',
      skinColor: '#DFB496',
      hairColor: '#252120',
      seed: 35,
    });

    // Braço direito (frente) RECOLHENDO do botão de volta para perto do corpo/mesa!
    const wristX = lerp(btnX - 64, px + 88, pullBack);
    const wristY = lerp(btnY - 34, deskY - 14, pullBack);
    const elbowX = lerp((px + 34 + wristX) * 0.48, px + 48, pullBack);
    const elbowY = lerp(deskY - 22, shoulderY + 78, pullBack);

    ctx.fillStyle = '#475D78';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.8;
    ctx.beginPath();
    ctx.moveTo(px + 30, shoulderY + 12);
    ctx.quadraticCurveTo(elbowX + 8, elbowY - 14, wristX, wristY - 10);
    ctx.lineTo(wristX - 4, wristY + 12);
    ctx.quadraticCurveTo(elbowX - 10, elbowY + 16, px + 14, shoulderY + 42);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Mão articulada relaxando os dedos ao recolher
    drawArticulatedPressHand(ctx, wristX + 22, wristY + 4, {
      scale: 0.86,
      angle: lerp(0.12, -0.05, pullBack),
      skinColor: '#DFB496',
      sleeveColor: '#475D78',
      pressDepth: 0,
    });
  }

  // --- FG: Poeira dourada discreta entrando com o âmbar ---
  if (showFg && warmth > 0.08) {
    ctx.fillStyle = `rgba(230, 168, 92, ${0.32 * warmth})`;
    for (let i = 0; i < 10; i++) {
      const dx = (w * 0.45 + i * 78 + Math.sin(t * 0.5 + i) * 28) % w;
      const dy = (h * 0.15 + i * 54 + t * 8) % (h * 0.82);
      ctx.beginPath();
      ctx.arc(dx, dy, 2.2 + (i % 3) * 1.1, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

// ============================================================================
// 2. ÁGUA ASSENTANDO + FEIXE ÂMBAR QUENTE #E6A85C (CÁUSTICAS NA MESA)
// ============================================================================
export function drawSettlingWaterAmberGlassScene(ctx, w, h, t, {
  layer = 'all',
  settleProgress = 0.6, // 0 = turva | 1 = cristalina com sedimento assentado no fundo
  amberWarmth = 0.7,    // 0..1 intensidade do feixe âmbar #E6A85C
} = {}) {
  const showBg = layer === 'all' || layer === 'bg';
  const showMid = layer === 'all' || layer === 'mid';
  const showFg = layer === 'all' || layer === 'fg';

  const tableY = h * 0.72;

  // --- BG: Fundo aquecendo suavemente + feixe diagonal âmbar quente ---
  if (showBg) {
    const bgGrad = ctx.createLinearGradient(0, 0, w, h);
    bgGrad.addColorStop(0, '#141B27');
    bgGrad.addColorStop(0.55, '#1F2633');
    bgGrad.addColorStop(1, '#191C22');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, w, h);

    // Feixe diagonal de sol âmbar quente #E6A85C vindo da janela à direita
    ctx.save();
    const sunBeam = ctx.createLinearGradient(w * 0.92, 0, w * 0.25, h * 0.85);
    sunBeam.addColorStop(0, `rgba(230, 168, 92, ${0.34 * amberWarmth})`);
    sunBeam.addColorStop(0.55, `rgba(230, 168, 92, ${0.14 * amberWarmth})`);
    sunBeam.addColorStop(1, 'rgba(230, 168, 92, 0)');
    ctx.fillStyle = sunBeam;
    ctx.beginPath();
    ctx.moveTo(w * 0.72, 0);
    ctx.lineTo(w, 0);
    ctx.lineTo(w, h * 0.35);
    ctx.lineTo(w * 0.26, h);
    ctx.lineTo(w * 0.05, h);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    // Mesa de madeira aquecida pela luz âmbar
    const tblGrad = ctx.createLinearGradient(0, tableY, 0, h);
    tblGrad.addColorStop(0, '#2E2B2A');
    tblGrad.addColorStop(1, '#16161B');
    ctx.fillStyle = tblGrad;
    ctx.fillRect(0, tableY, w, h - tableY);

    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(0, tableY);
    ctx.lineTo(w, tableY);
    ctx.stroke();

    // Cáusticas douradas projetadas na mesa à esquerda do copo!
    if (amberWarmth > 0.1) {
      const caust = ctx.createRadialGradient(w * 0.33, tableY + 46, 10, w * 0.33, tableY + 46, 150);
      caust.addColorStop(0, `rgba(242, 194, 122, ${0.34 * amberWarmth * (0.4 + settleProgress * 0.6)})`);
      caust.addColorStop(1, 'rgba(230, 168, 92, 0)');
      ctx.fillStyle = caust;
      ctx.beginPath();
      ctx.ellipse(w * 0.33, tableY + 46, 145, 36, -0.06, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // --- MID: Copo de vidro com água clareando e poeira descendo suavemente ao fundo ---
  if (showMid) {
    const cx = w * 0.52;
    const topY = h * 0.18;
    const botY = tableY + 18;
    const topW = 248;
    const botW = 196;
    const waterTopY = topY + 62;

    // Sombra do copo na mesa
    ctx.fillStyle = 'rgba(0,0,0,0.34)';
    ctx.beginPath();
    ctx.ellipse(cx - 10, botY + 8, botW * 0.62, 18, 0, 0, Math.PI * 2);
    ctx.fill();

    // Clip interno do líquido
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(cx - topW * 0.46, waterTopY);
    ctx.lineTo(cx + topW * 0.46, waterTopY);
    ctx.lineTo(cx + botW * 0.45, botY - 12);
    ctx.lineTo(cx - botW * 0.45, botY - 12);
    ctx.closePath();
    ctx.clip();

    // Água clareando de turva (opaca) para cristalina com reflexo âmbar!
    const clarity = settleProgress;
    const waterGrad = ctx.createLinearGradient(0, waterTopY, 0, botY);
    waterGrad.addColorStop(0, `rgba(186, 204, 224, ${lerp(0.65, 0.24, clarity)})`);
    waterGrad.addColorStop(0.55, `rgba(148, 174, 198, ${lerp(0.80, 0.28, clarity)})`);
    waterGrad.addColorStop(1, `rgba(92, 108, 124, ${lerp(0.92, 0.46, clarity)})`);
    ctx.fillStyle = waterGrad;
    ctx.fillRect(cx - topW, waterTopY - 20, topW * 2, botY - waterTopY + 30);

    // Reflexo âmbar atravessando a água limpa
    const innerAmber = ctx.createLinearGradient(cx + 120, waterTopY, cx - 100, botY);
    innerAmber.addColorStop(0, `rgba(230, 168, 92, ${0.32 * amberWarmth * clarity})`);
    innerAmber.addColorStop(1, 'rgba(230, 168, 92, 0)');
    ctx.fillStyle = innerAmber;
    ctx.fillRect(cx - topW, waterTopY, topW * 2, botY - waterTopY);

    // Camada de sedimento repousando calma no fundo do copo
    const sedH = 8 + settleProgress * 18;
    ctx.fillStyle = 'rgba(72, 66, 62, 0.72)';
    ctx.beginPath();
    ctx.ellipse(cx, botY - 12, botW * 0.46, sedH, 0, Math.PI, 0);
    ctx.fill();

    // Partículas descendo devagar para o fundo (gravidade serena!)
    for (let i = 0; i < 40; i++) {
      const seed = i * 29.7;
      const basePos = (seed % 1);
      // Conforme settleProgress cresce, a faixa vertical desce para o fundo
      const py = lerp(
        lerp(waterTopY + 16, botY - 18, basePos),
        botY - 16 - (basePos * 46 * (1.0 - settleProgress * 0.72)),
        settleProgress
      );
      const drift = Math.sin(t * 0.8 + seed) * (10 * (1.0 - settleProgress * 0.65));
      const px = cx + Math.sin(seed * 3.1) * 76 + drift;
      const sz = 1.8 + (i % 3) * 1.1;
      ctx.fillStyle = amberWarmth > 0.4 && i % 2 === 0
        ? `rgba(242, 198, 132, ${0.58 * (1.0 - settleProgress * 0.35)})`
        : `rgba(175, 188, 204, ${0.46 * (1.0 - settleProgress * 0.35)})`;
      ctx.beginPath();
      ctx.arc(px, py, sz, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();

    // Superfície quase espelhada (calma!)
    ctx.fillStyle = `rgba(220, 232, 244, ${0.32 + amberWarmth * 0.12})`;
    ctx.strokeStyle = 'rgba(246, 224, 186, 0.72)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(cx, waterTopY, topW * 0.455, 12, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Paredes de vidro + reflexos dourados
    ctx.strokeStyle = 'rgba(232, 224, 212, 0.80)';
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.moveTo(cx - topW * 0.5, topY);
    ctx.lineTo(cx - botW * 0.5, botY);
    ctx.quadraticCurveTo(cx, botY + 14, cx + botW * 0.5, botY);
    ctx.lineTo(cx + topW * 0.5, topY);
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(cx, topY, topW * 0.5, 15, 0, 0, Math.PI * 2);
    ctx.stroke();

    ctx.strokeStyle = `rgba(255, 228, 184, ${0.28 + amberWarmth * 0.25})`;
    ctx.lineWidth = 8;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(cx + topW * 0.38, topY + 28);
    ctx.lineTo(cx + botW * 0.38, botY - 22);
    ctx.stroke();
  }

  // --- FG: Poeira dourada flutuando lentamente no feixe de luz ---
  if (showFg) {
    ctx.fillStyle = `rgba(242, 196, 124, ${0.38 * amberWarmth})`;
    for (let i = 0; i < 12; i++) {
      const fx = ((i * 119 + t * 9) % w);
      const fy = h * 0.12 + ((i * 63 + t * 6) % (h * 0.74));
      ctx.beginPath();
      ctx.arc(fx, fy, 2.2 + (i % 3) * 1.4, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

// ============================================================================
// 3. VOZ MAIS CALMA — QUARTO BANHADO EM ÂMBAR QUENTE #E6A85C + PERSONAGEM COMPLETO
// ============================================================================
export function drawCalmVoiceWindowAmberScene(ctx, w, h, t, {
  layer = 'all',
  amberWarmth = 0.9, // 0..1 luz âmbar quente preenchendo o quarto
} = {}) {
  const showBg = layer === 'all' || layer === 'bg';
  const showMid = layer === 'all' || layer === 'mid';
  const showFg = layer === 'all' || layer === 'fg';

  const floorY = h * 0.77;

  // --- BG: Mesmo quarto do início do Ato 3, agora transformado pela luz âmbar dourada da janela ---
  if (showBg) {
    const wallGrad = ctx.createLinearGradient(0, 0, w, floorY);
    wallGrad.addColorStop(0, '#1B212E');
    wallGrad.addColorStop(0.55, '#2A282D');
    wallGrad.addColorStop(1, '#3B2F28');
    ctx.fillStyle = wallGrad;
    ctx.fillRect(0, 0, w, floorY);

    const floorGrad = ctx.createLinearGradient(0, floorY, 0, h);
    floorGrad.addColorStop(0, '#2E2826');
    floorGrad.addColorStop(1, '#161418');
    ctx.fillStyle = floorGrad;
    ctx.fillRect(0, floorY, w, h - floorY);

    ctx.fillStyle = '#38302E';
    ctx.fillRect(0, floorY - 12, w, 14);
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, floorY - 12);
    ctx.lineTo(w, floorY - 12);
    ctx.moveTo(0, floorY + 2);
    ctx.lineTo(w, floorY + 2);
    ctx.stroke();

    // Janela à direita agora com céu quente dourado/âmbar!
    const winX = w * 0.67;
    const winY = h * 0.12;
    const winW = 240;
    const winH = 270;

    const skyGrad = ctx.createLinearGradient(winX, winY, winX, winY + winH);
    skyGrad.addColorStop(0, '#5E6884');
    skyGrad.addColorStop(0.52, '#C88E58');
    skyGrad.addColorStop(1, AMBER);
    ctx.fillStyle = skyGrad;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3;
    rrect(ctx, winX, winY, winW, winH, 4);
    ctx.fill();
    ctx.stroke();

    // Silhueta suave de prédios contra o pôr do sol âmbar
    ctx.fillStyle = '#3B302C';
    ctx.fillRect(winX + 12, winY + 165, 56, 103);
    ctx.fillRect(winX + 78, winY + 135, 66, 133);
    ctx.fillRect(winX + 154, winY + 154, 74, 114);

    // Caixilhos
    ctx.strokeStyle = '#342B28';
    ctx.lineWidth = 7;
    ctx.strokeRect(winX + 4, winY + 4, winW - 8, winH - 8);
    ctx.beginPath();
    ctx.moveTo(winX + winW / 2, winY);
    ctx.lineTo(winX + winW / 2, winY + winH);
    ctx.moveTo(winX, winY + winH * 0.54);
    ctx.lineTo(winX + winW, winY + winH * 0.54);
    ctx.stroke();

    // Amplo feixe de luz âmbar quente atravessando o quarto até o personagem!
    ctx.save();
    const beam = ctx.createLinearGradient(winX + winW * 0.4, winY + 40, w * 0.25, floorY);
    beam.addColorStop(0, `rgba(230, 168, 92, ${0.36 * amberWarmth})`);
    beam.addColorStop(0.6, `rgba(230, 168, 92, ${0.15 * amberWarmth})`);
    beam.addColorStop(1, 'rgba(230, 168, 92, 0)');
    ctx.fillStyle = beam;
    ctx.beginPath();
    ctx.moveTo(winX, winY);
    ctx.lineTo(winX + winW, winY + winH);
    ctx.lineTo(w * 0.22, floorY + 20);
    ctx.lineTo(w * 0.14, floorY - 120);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  // --- MID: Poltrona + Personagem completo relaxado (braços soltos, respiração calma, expressão relief!) ---
  if (showMid) {
    const chairX = w * 0.45;
    const seatY = floorY - 76;

    ctx.fillStyle = 'rgba(0,0,0,0.34)';
    ctx.beginPath();
    ctx.ellipse(chairX, floorY + 6, 145, 16, 0, 0, Math.PI * 2);
    ctx.fill();

    // Poltrona
    ctx.fillStyle = '#333C4D';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3;
    rrect(ctx, chairX - 108, seatY - 140, 216, 146, 22);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#4A392E';
    ctx.fillRect(chairX - 96, seatY + 34, 14, 42);
    ctx.fillRect(chairX + 82, seatY + 34, 14, 42);
    ctx.strokeRect(chairX - 96, seatY + 34, 14, 42);
    ctx.strokeRect(chairX + 82, seatY + 34, 14, 42);

    ctx.fillStyle = '#3D485C';
    rrect(ctx, chairX - 104, seatY - 10, 208, 48, 12);
    ctx.fill();
    ctx.stroke();

    // Personagem completo sentado relaxado (ombros baixos, braços reais descansando, pés quietos no chão)
    const breath = Math.sin(t * 1.45) * 2.5;
    const px = chairX;
    const hipY = seatY - 2;

    // Pernas tranquilas apoiadas no chão
    ctx.fillStyle = '#2A3240';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(px - 32, hipY - 4);
    ctx.lineTo(px - 42, hipY + 34);
    ctx.lineTo(px - 44, floorY - 6);
    ctx.lineTo(px - 16, floorY - 6);
    ctx.lineTo(px - 14, hipY + 26);
    ctx.lineTo(px - 4, hipY - 4);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(px + 4, hipY - 4);
    ctx.lineTo(px + 14, hipY + 26);
    ctx.lineTo(px + 18, floorY - 6);
    ctx.lineTo(px + 46, floorY - 6);
    ctx.lineTo(px + 42, hipY + 34);
    ctx.lineTo(px + 32, hipY - 4);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Sapatos quietos no chão
    ctx.fillStyle = '#1C2028';
    rrect(ctx, px - 50, floorY - 12, 38, 15, 6);
    ctx.fill();
    ctx.stroke();
    rrect(ctx, px + 16, floorY - 12, 38, 15, 6);
    ctx.fill();
    ctx.stroke();

    // Tronco esguio encostado relaxado
    const shoulderY = hipY - 94 + breath;
    ctx.fillStyle = '#475A72';
    ctx.beginPath();
    ctx.moveTo(px - 36, shoulderY);
    ctx.quadraticCurveTo(px, shoulderY - 6, px + 36, shoulderY);
    ctx.lineTo(px + 34, hipY + 4);
    ctx.lineTo(px - 34, hipY + 4);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Dois braços reais descansando sobre os braços da poltrona
    const armRestY = seatY - 34;
    ctx.beginPath();
    ctx.moveTo(px - 36, shoulderY + 4);
    ctx.quadraticCurveTo(px - 66, shoulderY + 46, px - 86, armRestY);
    ctx.lineTo(px - 68, armRestY + 14);
    ctx.quadraticCurveTo(px - 48, shoulderY + 54, px - 28, shoulderY + 24);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(px + 36, shoulderY + 4);
    ctx.quadraticCurveTo(px + 66, shoulderY + 46, px + 86, armRestY);
    ctx.lineTo(px + 68, armRestY + 14);
    ctx.quadraticCurveTo(px + 48, shoulderY + 54, px + 28, shoulderY + 24);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Braços laterais da poltrona
    ctx.fillStyle = '#2C3545';
    rrect(ctx, chairX - 118, armRestY + 6, 36, 76, 12);
    ctx.fill();
    ctx.stroke();
    rrect(ctx, chairX + 82, armRestY + 6, 36, 76, 12);
    ctx.fill();
    ctx.stroke();

    // Mãos abertas e relaxadas
    ctx.fillStyle = '#E3B99B';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.ellipse(chairX - 96, armRestY + 5, 13, 9, -0.1, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(chairX + 96, armRestY + 5, 13, 9, 0.1, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Pescoço + gola por cima
    ctx.fillStyle = '#E3B99B';
    ctx.fillRect(px - 10, shoulderY - 24, 20, 26);
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(px - 10, shoulderY - 22);
    ctx.lineTo(px - 10, shoulderY - 2);
    ctx.moveTo(px + 10, shoulderY - 22);
    ctx.lineTo(px + 10, shoulderY - 2);
    ctx.stroke();

    ctx.fillStyle = '#DED9CF';
    ctx.beginPath();
    ctx.ellipse(px, shoulderY - 1, 18, 7, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Cabeça expressiva olhando serenamente para a luz âmbar da janela (expressão relief/calm!)
    drawExpressiveHead(ctx, px, shoulderY - 54, {
      scale: 0.92,
      t,
      expression: amberWarmth > 0.75 ? 'relief' : 'calm',
      viewAngle: 'frontThreeQuarter',
      facing: 1,
      lookX: 0.42,
      lookY: -0.12,
      hairStyle: 'shortSidePart',
      skinColor: '#E3B99B',
      hairColor: '#252120',
      seed: 36,
    });
  }

  // --- FG: Partículas de poeira dourada flutuando devagar no feixe âmbar ---
  if (showFg) {
    ctx.fillStyle = `rgba(244, 202, 136, ${0.42 * amberWarmth})`;
    for (let i = 0; i < 16; i++) {
      const fx = w * 0.20 + ((i * 93 + t * 8) % (w * 0.72));
      const fy = h * 0.14 + ((i * 57 + Math.sin(t * 0.7 + i) * 24) % (h * 0.66));
      ctx.beginPath();
      ctx.arc(fx, fy, 2.0 + (i % 3) * 1.3, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

// ============================================================================
// 4. CLOSE-UP EMOCIONAL FINAL DO ATO 3 ("O PESO DE ANOS SEM ESCUTÁ-LA")
// ============================================================================
export function drawListeningWeightLiftCloseup(ctx, w, h, t, {
  layer = 'all',
  reliefProgress = 0.7, // 0..1 expressão aprofundando de reflective -> relief/warm
} = {}) {
  const showBg = layer === 'all' || layer === 'bg';
  const showMid = layer === 'all' || layer === 'mid';
  const showFg = layer === 'all' || layer === 'fg';

  // --- BG: Bokeh suave quente/âmbar de janela ao entardecer ---
  if (showBg) {
    const bgGrad = ctx.createLinearGradient(0, 0, w, h);
    bgGrad.addColorStop(0, '#181D29');
    bgGrad.addColorStop(0.58, '#2B2629');
    bgGrad.addColorStop(1, '#3D2F26');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, w, h);

    const halo = ctx.createRadialGradient(w * 0.74, h * 0.34, 24, w * 0.68, h * 0.42, w * 0.56);
    halo.addColorStop(0, `rgba(230, 168, 92, ${0.38 + reliefProgress * 0.14})`);
    halo.addColorStop(0.55, 'rgba(230, 168, 92, 0.12)');
    halo.addColorStop(1, 'rgba(230, 168, 92, 0)');
    ctx.fillStyle = halo;
    ctx.fillRect(0, 0, w, h);
  }

  // --- MID: Close-up em 3/4 com ombros, braço visível, rim-light âmbar e expressão relief/warm ---
  if (showMid) {
    const breath = Math.sin(t * 1.4) * 3.8;
    const cx = w * 0.48;
    const shoulderY = h * 0.68 + breath;

    // Ombros e torso esguio em close-up (proporção Rua das Palmeiras 2!)
    ctx.fillStyle = '#475A72';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.moveTo(cx - 118, h + 20);
    ctx.quadraticCurveTo(cx - 110, shoulderY + 14, cx - 72, shoulderY);
    ctx.quadraticCurveTo(cx, shoulderY - 14, cx + 76, shoulderY + 4);
    ctx.quadraticCurveTo(cx + 114, shoulderY + 20, cx + 124, h + 20);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Rim-light âmbar no ombro direito (voltado para a janela)
    ctx.strokeStyle = 'rgba(244, 198, 128, 0.58)';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(cx + 58, shoulderY);
    ctx.quadraticCurveTo(cx + 98, shoulderY + 16, cx + 116, h * 0.88);
    ctx.stroke();

    // Pescoço + gola por cima (zero coleira preta!)
    ctx.fillStyle = '#E4BA9C';
    ctx.fillRect(cx - 22, shoulderY - 58, 44, 62);
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.8;
    ctx.beginPath();
    ctx.moveTo(cx - 22, shoulderY - 54);
    ctx.lineTo(cx - 22, shoulderY - 2);
    ctx.moveTo(cx + 22, shoulderY - 54);
    ctx.lineTo(cx + 22, shoulderY - 2);
    ctx.stroke();

    ctx.fillStyle = '#E2DDD2';
    ctx.beginPath();
    ctx.ellipse(cx, shoulderY - 2, 40, 14, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Cabeça expressiva grande em close-up (3/4, expressão relief -> warm)
    drawExpressiveHead(ctx, cx + 4, shoulderY - 134, {
      scale: 1.95,
      t,
      expression: reliefProgress > 0.55 ? 'warm' : 'relief',
      viewAngle: 'threeQuarter',
      facing: 1,
      lookX: 0.35,
      lookY: -0.06,
      hairStyle: 'shortSidePart',
      skinColor: '#E4BA9C',
      hairColor: '#252120',
      seed: 37,
    });
  }

  // --- FG: Partículas douradas suaves fora de foco ---
  if (showFg) {
    ctx.fillStyle = 'rgba(245, 204, 140, 0.36)';
    for (let i = 0; i < 12; i++) {
      const fx = ((i * 131 + t * 10) % (w + 60)) - 30;
      const fy = h * 0.14 + Math.sin(t * 0.6 + i * 1.4) * 40 + (i % 5) * 95;
      ctx.beginPath();
      ctx.arc(fx, fy, 3.0 + (i % 3) * 2.2, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}
