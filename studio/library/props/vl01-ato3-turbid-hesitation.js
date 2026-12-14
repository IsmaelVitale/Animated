/**
 * library/props/vl01-ato3-turbid-hesitation.js
 * Props e cenários cinematográficos do Bloco 5 — Ato 3 (Rodada 1: 05:24,40 – 05:50,60):
 *   1. drawQuietRoomFirstMinutesScene — Quarto silencioso nos primeiros minutos (personagem sentado completo
 *      com braços conectados aos ombros, mãos inquietas, respiração e atuação facial restless/uneasy)
 *   2. drawTurbidWaterGlassScene      — Copo/jarra de água turva com sedimento subindo em vórtice à superfície
 *   3. drawPhysicalUrgeReachScene     — Vontade quase física de apertar o botão: tronco/ombros/braços reais
 *      + mão articulada com dedos pairando sobre o estímulo vermelho #E0483E
 *   4. drawWalkingOutEarlyScene       — A maioria levantando cedo demais e saindo pela porta do quarto frio
 *      ("acreditando que a própria mente é um lugar hostil.") — prepara o corte seco da BGM em 350.22 s.
 *
 * Rigor obrigatório:
 *   - 100% paleta fria azul-ardósia/grafite (âmbar quente #E6A85C só entra na Rodada 2 após "hostil."!)
 *   - Zero gráficos/slides, zero bonecos sem braços, zero primitivas cruas.
 *   - Todos os personagens usam editorial-rig.js (proporção esguia, braços reais, expressões vivas).
 */

import {
  RIG_INK,
  drawExpressiveHead,
  drawArticulatedPressHand,
  drawExpressiveWalking,
} from '../characters/editorial-rig.js';

const INK = RIG_INK;
const SIGNAL_RED = '#E0483E';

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
// 1. QUARTO SILENCIOSO — PRIMEIROS MINUTOS (personagem sentado completo c/ braços)
// ============================================================================
export function drawQuietRoomFirstMinutesScene(ctx, w, h, t, {
  layer = 'all',
  tension = 0.4, // 0..1 inquietação crescente
} = {}) {
  const showBg = layer === 'all' || layer === 'bg';
  const showMid = layer === 'all' || layer === 'mid';
  const showFg = layer === 'all' || layer === 'fg';

  const floorY = h * 0.77;

  // --- BG: Parede fria azul-ardósia, janela com luz noturna fria, relógio de parede ---
  if (showBg) {
    const wallGrad = ctx.createLinearGradient(0, 0, 0, floorY);
    wallGrad.addColorStop(0, '#131924');
    wallGrad.addColorStop(0.65, '#1B2434');
    wallGrad.addColorStop(1, '#141B27');
    ctx.fillStyle = wallGrad;
    ctx.fillRect(0, 0, w, floorY);

    // Textura sutil de papel de parede / reboco frio
    ctx.strokeStyle = 'rgba(255,255,255,0.025)';
    ctx.lineWidth = 1;
    for (let x = 40; x < w; x += 68) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, floorY);
      ctx.stroke();
    }

    // Rodapé + piso de madeira fria
    const floorGrad = ctx.createLinearGradient(0, floorY, 0, h);
    floorGrad.addColorStop(0, '#1C222D');
    floorGrad.addColorStop(1, '#0F131B');
    ctx.fillStyle = floorGrad;
    ctx.fillRect(0, floorY, w, h - floorY);

    ctx.fillStyle = '#252E3D';
    ctx.fillRect(0, floorY - 12, w, 14);
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, floorY - 12);
    ctx.lineTo(w, floorY - 12);
    ctx.moveTo(0, floorY + 2);
    ctx.lineTo(w, floorY + 2);
    ctx.stroke();

    // Janela à direita com céu frio azul-ardósia (sem âmbar!)
    const winX = w * 0.67;
    const winY = h * 0.12;
    const winW = 240;
    const winH = 270;

    // Facho frio diagonal projetado na parede
    ctx.save();
    const beam = ctx.createLinearGradient(winX, winY, winX - 240, floorY);
    beam.addColorStop(0, 'rgba(130, 165, 210, 0.14)');
    beam.addColorStop(1, 'rgba(130, 165, 210, 0.0)');
    ctx.fillStyle = beam;
    ctx.beginPath();
    ctx.moveTo(winX, winY);
    ctx.lineTo(winX + winW, winY + winH);
    ctx.lineTo(winX - 180, floorY);
    ctx.lineTo(winX - 280, floorY - 110);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    ctx.fillStyle = '#0D131E';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3;
    rrect(ctx, winX, winY, winW, winH, 4);
    ctx.fill();
    ctx.stroke();

    // Silhueta suave de prédios distantes pela janela
    ctx.fillStyle = '#151E2E';
    ctx.fillRect(winX + 12, winY + 150, 56, 118);
    ctx.fillRect(winX + 78, winY + 118, 66, 150);
    ctx.fillRect(winX + 154, winY + 140, 74, 128);

    // Caixilhos
    ctx.strokeStyle = '#2B3648';
    ctx.lineWidth = 7;
    ctx.strokeRect(winX + 4, winY + 4, winW - 8, winH - 8);
    ctx.beginPath();
    ctx.moveTo(winX + winW / 2, winY);
    ctx.lineTo(winX + winW / 2, winY + winH);
    ctx.moveTo(winX, winY + winH * 0.54);
    ctx.lineTo(winX + winW, winY + winH * 0.54);
    ctx.stroke();

    // Relógio de parede discreto à esquerda (ponteiro de segundos andando!)
    const clkX = w * 0.21;
    const clkY = h * 0.24;
    ctx.fillStyle = '#242E3F';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.arc(clkX, clkY, 34, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#DCE4EF';
    ctx.beginPath();
    ctx.arc(clkX, clkY, 27, 0, Math.PI * 2);
    ctx.fill();
    const secAng = -Math.PI / 2 + t * 0.9;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(clkX, clkY);
    ctx.lineTo(clkX + Math.cos(-Math.PI / 3) * 14, clkY + Math.sin(-Math.PI / 3) * 14);
    ctx.moveTo(clkX, clkY);
    ctx.lineTo(clkX + Math.cos(secAng) * 21, clkY + Math.sin(secAng) * 21);
    ctx.stroke();
  }

  // --- MID: Poltrona editorial + Personagem completo sentado (braços, mãos, pernas, expressão viva) + mesa lateral ---
  if (showMid) {
    const chairX = w * 0.45;
    const seatY = floorY - 76;

    // Sombra de contato no chão
    ctx.fillStyle = 'rgba(0,0,0,0.42)';
    ctx.beginPath();
    ctx.ellipse(chairX, floorY + 6, 145, 16, 0, 0, Math.PI * 2);
    ctx.fill();

    // Encosto da poltrona (visto de frente/leve 3/4)
    ctx.fillStyle = '#2A3548';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3;
    rrect(ctx, chairX - 108, seatY - 140, 216, 146, 22);
    ctx.fill();
    ctx.stroke();

    // Pés da poltrona
    ctx.fillStyle = '#3B2F28';
    ctx.fillRect(chairX - 96, seatY + 34, 14, 42);
    ctx.fillRect(chairX + 82, seatY + 34, 14, 42);
    ctx.strokeRect(chairX - 96, seatY + 34, 14, 42);
    ctx.strokeRect(chairX + 82, seatY + 34, 14, 42);

    // Assento da poltrona
    ctx.fillStyle = '#324056';
    rrect(ctx, chairX - 104, seatY - 10, 208, 48, 12);
    ctx.fill();
    ctx.stroke();

    // --- PERSONAGEM COMPLETO SENTADO (proporção esguia, braços saindo dos ombros, mãos tamborilando!) ---
    const breath = Math.sin(t * (2.2 + tension * 1.4)) * (2.2 + tension * 1.5);
    const fidget = Math.sin(t * 5.8) * tension * 2.5;
    const px = chairX;
    const hipY = seatY - 2;

    // Pernas (calça grafite-azul, coxas -> joelhos -> canelas -> sapatos no chão)
    ctx.fillStyle = '#252E3C';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.6;
    // Perna esquerda
    ctx.beginPath();
    ctx.moveTo(px - 32, hipY - 4);
    ctx.lineTo(px - 44, hipY + 34);
    ctx.lineTo(px - 46, floorY - 6);
    ctx.lineTo(px - 18, floorY - 6);
    ctx.lineTo(px - 14, hipY + 26);
    ctx.lineTo(px - 4, hipY - 4);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Perna direita (pé batendo levemente no ritmo da inquietação!)
    const footTap = Math.max(0, Math.sin(t * 7.5)) * tension * 5;
    ctx.beginPath();
    ctx.moveTo(px + 4, hipY - 4);
    ctx.lineTo(px + 14, hipY + 26);
    ctx.lineTo(px + 20, floorY - 6 - footTap * 0.4);
    ctx.lineTo(px + 48, floorY - 6 - footTap * 0.4);
    ctx.lineTo(px + 44, hipY + 34);
    ctx.lineTo(px + 32, hipY - 4);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Sapatos
    ctx.fillStyle = '#181D26';
    rrect(ctx, px - 52, floorY - 12, 38, 15, 6);
    ctx.fill();
    ctx.stroke();
    rrect(ctx, px + 18, floorY - 12 - footTap, 40, 15, 6);
    ctx.fill();
    ctx.stroke();

    // Tronco esguio (torsoW ≈ 0.96 × headW, inclinando sutilmente para frente com tensão)
    const shoulderY = hipY - 96 + breath;
    const leanX = tension * 6;
    ctx.fillStyle = '#3E526B';
    ctx.beginPath();
    ctx.moveTo(px - 36 + leanX, shoulderY);
    ctx.quadraticCurveTo(px + leanX, shoulderY - 8, px + 36 + leanX, shoulderY);
    ctx.lineTo(px + 34, hipY + 4);
    ctx.lineTo(px - 34, hipY + 4);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Braço esquerdo (conectado ao ombro esquerdo -> apoiado no braço da poltrona, mão articulada)
    const armRestY = seatY - 34;
    ctx.fillStyle = '#3E526B';
    ctx.beginPath();
    ctx.moveTo(px - 36 + leanX, shoulderY + 4);
    ctx.quadraticCurveTo(px - 68, shoulderY + 44, px - 86, armRestY - 2);
    ctx.lineTo(px - 68, armRestY + 14);
    ctx.quadraticCurveTo(px - 48, shoulderY + 52, px - 28 + leanX, shoulderY + 24);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Braço direito (conectado ao ombro direito -> mão no braço direito da poltrona, dedos tamborilando)
    ctx.beginPath();
    ctx.moveTo(px + 36 + leanX, shoulderY + 4);
    ctx.quadraticCurveTo(px + 68, shoulderY + 44, px + 86, armRestY - 2);
    ctx.lineTo(px + 68, armRestY + 14);
    ctx.quadraticCurveTo(px + 48, shoulderY + 52, px + 28 + leanX, shoulderY + 24);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Braços laterais da poltrona (sobrepostos abaixo dos antebraços)
    ctx.fillStyle = '#253042';
    rrect(ctx, chairX - 118, armRestY + 6, 36, 76, 12);
    ctx.fill();
    ctx.stroke();
    rrect(ctx, chairX + 82, armRestY + 6, 36, 76, 12);
    ctx.fill();
    ctx.stroke();

    // Mãos reais apoiadas nos braços da poltrona (com dedos articulados!)
    ctx.fillStyle = '#DFB496';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.2;
    // Mão esquerda
    ctx.beginPath();
    ctx.ellipse(chairX - 96, armRestY + 4, 13, 9, -0.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    // Mão direita (dedos tamborilando)
    ctx.beginPath();
    ctx.ellipse(chairX + 96, armRestY + 4 - Math.abs(fidget) * 0.6, 13, 9, 0.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Pescoço + Gola desenhada POR CIMA da base do pescoço (zero coleira preta!)
    ctx.fillStyle = '#DFB496';
    ctx.fillRect(px - 10 + leanX, shoulderY - 24, 20, 26);
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(px - 10 + leanX, shoulderY - 22);
    ctx.lineTo(px - 10 + leanX, shoulderY - 2);
    ctx.moveTo(px + 10 + leanX, shoulderY - 22);
    ctx.lineTo(px + 10 + leanX, shoulderY - 2);
    ctx.stroke();

    // Gola da camisa sobre a base do pescoço
    ctx.fillStyle = '#CFD8E3';
    ctx.beginPath();
    ctx.ellipse(px + leanX, shoulderY - 1, 18, 7, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Cabeça expressiva (editorial-rig.js) olhando inquieto para a mesa lateral à direita
    const expr = tension > 0.55 ? 'uneasy' : 'restless';
    drawExpressiveHead(ctx, px + leanX, shoulderY - 54, {
      scale: 0.92,
      t,
      expression: expr,
      viewAngle: 'frontThreeQuarter',
      facing: 1,
      lookX: 0.55 + Math.sin(t * 1.4) * 0.25,
      lookY: 0.15,
      hairStyle: 'shortSidePart',
      skinColor: '#DFB496',
      hairColor: '#252120',
      seed: 31,
    });

    // Mesa lateral à direita com o celular virado para baixo (tentação silenciosa)
    const tblX = w * 0.63;
    const tblY = floorY - 82;
    ctx.fillStyle = '#332C2A';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.5;
    rrect(ctx, tblX - 48, tblY, 96, 12, 4);
    ctx.fill();
    ctx.stroke();
    ctx.fillRect(tblX - 38, tblY + 12, 8, 70);
    ctx.fillRect(tblX + 30, tblY + 12, 8, 70);
    ctx.strokeRect(tblX - 38, tblY + 12, 8, 70);
    ctx.strokeRect(tblX + 30, tblY + 12, 8, 70);

    // Celular na mesa com LED vermelho discreto pulsando
    ctx.fillStyle = '#181E2A';
    rrect(ctx, tblX - 20, tblY - 7, 40, 7, 3);
    ctx.fill();
    ctx.stroke();
    const ledPulse = 0.45 + 0.55 * Math.sin(t * 4.5);
    ctx.fillStyle = `rgba(224, 72, 62, ${0.35 + ledPulse * 0.65})`;
    ctx.beginPath();
    ctx.arc(tblX + 12, tblY - 4, 3.2, 0, Math.PI * 2);
    ctx.fill();
  }

  // --- FG: Vinheta suave e poeira fria suspensa ---
  if (showFg) {
    const vig = ctx.createRadialGradient(w * 0.5, h * 0.48, w * 0.28, w * 0.5, h * 0.5, w * 0.72);
    vig.addColorStop(0, 'rgba(0,0,0,0)');
    vig.addColorStop(1, 'rgba(6, 10, 18, 0.58)');
    ctx.fillStyle = vig;
    ctx.fillRect(0, 0, w, h);
  }
}

// ============================================================================
// 2. ÁGUA TURVA — COPO DE VIDRO COM SEDIMENTOS EM VÓRTICE SUBINDO À SUPERFÍCIE
// ============================================================================
export function drawTurbidWaterGlassScene(ctx, w, h, t, {
  layer = 'all',
  swirlIntensity = 0.85, // 0..1 agitação dos pensamentos adiados
} = {}) {
  const showBg = layer === 'all' || layer === 'bg';
  const showMid = layer === 'all' || layer === 'mid';
  const showFg = layer === 'all' || layer === 'fg';

  const tableY = h * 0.72;

  // --- BG: Fundo editorial azul-ardósia profundo + luz fria lateral ---
  if (showBg) {
    const bgGrad = ctx.createLinearGradient(0, 0, w, h);
    bgGrad.addColorStop(0, '#0F1520');
    bgGrad.addColorStop(0.55, '#192232');
    bgGrad.addColorStop(1, '#101622');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, w, h);

    // Superfície da mesa
    const tblGrad = ctx.createLinearGradient(0, tableY, 0, h);
    tblGrad.addColorStop(0, '#232B38');
    tblGrad.addColorStop(1, '#121720');
    ctx.fillStyle = tblGrad;
    ctx.fillRect(0, tableY, w, h - tableY);

    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(0, tableY);
    ctx.lineTo(w, tableY);
    ctx.stroke();

    // Halo frio atrás do copo
    const backGlow = ctx.createRadialGradient(w * 0.5, h * 0.45, 30, w * 0.5, h * 0.45, 340);
    backGlow.addColorStop(0, 'rgba(128, 162, 206, 0.16)');
    backGlow.addColorStop(1, 'rgba(128, 162, 206, 0)');
    ctx.fillStyle = backGlow;
    ctx.fillRect(0, 0, w, h);
  }

  // --- MID: Copo de vidro editorial cheio de água turva agitada + sedimentos ---
  if (showMid) {
    const cx = w * 0.50;
    const topY = h * 0.18;
    const botY = tableY + 18;
    const topW = 248;
    const botW = 196;
    const waterTopY = topY + 62;

    // Sombra do copo na mesa
    ctx.fillStyle = 'rgba(0,0,0,0.44)';
    ctx.beginPath();
    ctx.ellipse(cx + 12, botY + 8, botW * 0.62, 18, 0, 0, Math.PI * 2);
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

    // Corpo da água turva (cinza-ardósia opaco/nebuloso)
    const waterGrad = ctx.createLinearGradient(0, waterTopY, 0, botY);
    waterGrad.addColorStop(0, 'rgba(92, 114, 140, 0.72)');
    waterGrad.addColorStop(0.45, 'rgba(64, 80, 102, 0.86)');
    waterGrad.addColorStop(1, 'rgba(38, 48, 64, 0.94)');
    ctx.fillStyle = waterGrad;
    ctx.fillRect(cx - topW, waterTopY - 20, topW * 2, botY - waterTopY + 30);

    // Nuvens de sedimento girando em vórtice (subindo à superfície!)
    for (let i = 0; i < 8; i++) {
      const ang = t * (0.9 + i * 0.15) * swirlIntensity + i * 1.1;
      const rx = Math.cos(ang) * (58 + (i % 3) * 20);
      const ry = lerp(botY - 35, waterTopY + 28, ((t * 0.22 * swirlIntensity + i * 0.13) % 1));
      const rad = 34 + (i % 4) * 14;
      const cloud = ctx.createRadialGradient(cx + rx, ry, 4, cx + rx, ry, rad);
      cloud.addColorStop(0, 'rgba(168, 176, 186, 0.34)');
      cloud.addColorStop(1, 'rgba(60, 74, 92, 0)');
      ctx.fillStyle = cloud;
      ctx.beginPath();
      ctx.arc(cx + rx, ry, rad, 0, Math.PI * 2);
      ctx.fill();
    }

    // 48 partículas de sedimento/pensamentos adiados disputando espaço
    for (let i = 0; i < 48; i++) {
      const seed = i * 37.3;
      const speed = (0.35 + (i % 5) * 0.14) * swirlIntensity;
      const uY = 1.0 - ((t * speed + (seed % 1)) % 1);
      const py = lerp(waterTopY + 12, botY - 18, uY);
      const orbit = 18 + (i % 7) * 14;
      const px = cx + Math.sin(t * (1.8 + (i % 4) * 0.5) * swirlIntensity + seed) * orbit;
      const sz = 2.0 + (i % 4) * 1.3;
      ctx.fillStyle = i % 3 === 0 ? 'rgba(218, 224, 232, 0.62)' : 'rgba(145, 160, 178, 0.55)';
      ctx.beginPath();
      ctx.arc(px, py, sz, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();

    // Superfície ondulada (menisco) da água agitada
    ctx.save();
    ctx.fillStyle = 'rgba(134, 160, 190, 0.55)';
    ctx.strokeStyle = 'rgba(214, 228, 245, 0.65)';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    const wave = Math.sin(t * 4.2) * 5 * swirlIntensity;
    ctx.ellipse(cx, waterTopY + wave * 0.35, topW * 0.455, 13, wave * 0.008, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    // Paredes externas de vidro do copo
    ctx.strokeStyle = 'rgba(212, 228, 246, 0.78)';
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.moveTo(cx - topW * 0.5, topY);
    ctx.lineTo(cx - botW * 0.5, botY);
    ctx.quadraticCurveTo(cx, botY + 14, cx + botW * 0.5, botY);
    ctx.lineTo(cx + topW * 0.5, topY);
    ctx.stroke();

    // Borda superior elíptica do copo
    ctx.beginPath();
    ctx.ellipse(cx, topY, topW * 0.5, 15, 0, 0, Math.PI * 2);
    ctx.stroke();

    // Reflexos especulares verticais no vidro
    ctx.strokeStyle = 'rgba(235, 244, 255, 0.34)';
    ctx.lineWidth = 8;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(cx - topW * 0.39, topY + 26);
    ctx.lineTo(cx - botW * 0.39, botY - 22);
    ctx.stroke();
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(cx + topW * 0.36, topY + 34);
    ctx.lineTo(cx + botW * 0.36, botY - 26);
    ctx.stroke();
  }

  // --- FG: Partículas fora de foco em primeiro plano ---
  if (showFg) {
    ctx.fillStyle = 'rgba(175, 195, 220, 0.14)';
    for (let i = 0; i < 6; i++) {
      const fx = ((i * 237 + t * 28) % (w + 100)) - 50;
      const fy = h * 0.22 + Math.sin(t * 1.4 + i) * 60 + i * 55;
      ctx.beginPath();
      ctx.arc(fx, fy, 7 + (i % 3) * 4, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

// ============================================================================
// 3. VONTADE QUASE FÍSICA — PERSONAGEM COMPLETO + BRAÇO REAL + MÃO ARTICULADA
// ============================================================================
export function drawPhysicalUrgeReachScene(ctx, w, h, t, {
  layer = 'all',
  reachProgress = 0.7, // 0..1 mão avança em direção ao botão vermelho #E0483E
} = {}) {
  const showBg = layer === 'all' || layer === 'bg';
  const showMid = layer === 'all' || layer === 'mid';
  const showFg = layer === 'all' || layer === 'fg';

  const deskY = h * 0.68;

  // --- BG: Sala fria escura com foco dramático sobre a mesa ---
  if (showBg) {
    const bgGrad = ctx.createLinearGradient(0, 0, 0, h);
    bgGrad.addColorStop(0, '#0E131D');
    bgGrad.addColorStop(0.7, '#18202F');
    bgGrad.addColorStop(1, '#0C1018');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, w, h);

    // Cone de luz frio vindo de cima
    const cone = ctx.createRadialGradient(w * 0.58, h * 0.22, 20, w * 0.58, deskY, 460);
    cone.addColorStop(0, 'rgba(155, 185, 225, 0.14)');
    cone.addColorStop(1, 'rgba(155, 185, 225, 0)');
    ctx.fillStyle = cone;
    ctx.fillRect(0, 0, w, h);
  }

  // --- MID: Personagem cintura-para-cima à esquerda (com 2 braços reais!) + mesa + botão vermelho ---
  if (showMid) {
    const breath = Math.sin(t * 2.8) * 2.6;
    const lean = reachProgress * 34;
    const px = w * 0.30 + lean;
    const shoulderY = deskY - 122 + breath;

    // Mesa escura em primeiro plano médio
    const deskGrad = ctx.createLinearGradient(0, deskY, 0, h);
    deskGrad.addColorStop(0, '#252E3D');
    deskGrad.addColorStop(1, '#121721');
    ctx.fillStyle = deskGrad;
    ctx.fillRect(0, deskY, w, h - deskY);
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(0, deskY);
    ctx.lineTo(w, deskY);
    ctx.stroke();

    // Console / Botão de choque vermelho #E0483E à direita na mesa
    const btnX = w * 0.69;
    const btnY = deskY - 12;

    // Halo vermelho-sinal exclusivo no botão
    const redGlow = ctx.createRadialGradient(btnX, btnY - 10, 6, btnX, btnY - 10, 120 + reachProgress * 40);
    redGlow.addColorStop(0, `rgba(224, 72, 62, ${0.30 + reachProgress * 0.25})`);
    redGlow.addColorStop(1, 'rgba(224, 72, 62, 0)');
    ctx.fillStyle = redGlow;
    ctx.beginPath();
    ctx.arc(btnX, btnY - 10, 160, 0, Math.PI * 2);
    ctx.fill();

    // Base do console
    ctx.fillStyle = '#2A3342';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.8;
    rrect(ctx, btnX - 58, btnY - 12, 116, 26, 8);
    ctx.fill();
    ctx.stroke();

    // Cúpula vermelha do botão
    ctx.fillStyle = SIGNAL_RED;
    ctx.beginPath();
    ctx.ellipse(btnX, btnY - 14, 32, 14, 0, Math.PI, 0);
    ctx.lineTo(btnX + 32, btnY - 10);
    ctx.ellipse(btnX, btnY - 10, 32, 10, 0, 0, Math.PI);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Braço de trás (esquerdo, apoiado na borda da mesa segurando o corpo)
    ctx.fillStyle = '#33455C';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.8;
    ctx.beginPath();
    ctx.moveTo(px - 28, shoulderY + 10);
    ctx.quadraticCurveTo(px - 44, shoulderY + 72, px - 12, deskY + 8);
    ctx.lineTo(px + 12, deskY + 8);
    ctx.quadraticCurveTo(px - 16, shoulderY + 66, px - 6, shoulderY + 26);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Tronco esguio inclinado para frente (proporção Rua das Palmeiras 2!)
    ctx.fillStyle = '#3E526B';
    ctx.beginPath();
    ctx.moveTo(px - 40, shoulderY);
    ctx.quadraticCurveTo(px, shoulderY - 10, px + 40, shoulderY + 6);
    ctx.lineTo(px + 28, deskY + 2);
    ctx.lineTo(px - 48, deskY + 2);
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
    ctx.ellipse(px + 2, shoulderY - 1, 20, 8, 0.08, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Cabeça expressiva em 3/4 olhando fixo para o botão vermelho (expressão tempted/uneasy!)
    drawExpressiveHead(ctx, px + 8, shoulderY - 64, {
      scale: 1.06,
      t,
      expression: reachProgress > 0.6 ? 'tempted' : 'uneasy',
      viewAngle: 'threeQuarter',
      facing: 1,
      lookX: 0.72,
      lookY: 0.32,
      hairStyle: 'shortSidePart',
      skinColor: '#DFB496',
      hairColor: '#252120',
      seed: 33,
    });

    // Braço direito (frente) estendendo-se do ombro direito até a mão articulada pairando sobre o botão!
    const tremor = Math.sin(t * 22) * (1.2 + reachProgress * 1.8);
    const wristX = lerp(px + 115, btnX - 56, reachProgress) + tremor;
    const wristY = lerp(deskY - 32, btnY - 38, reachProgress) + Math.cos(t * 17) * 1.2;
    const elbowX = lerp(px + 48, (px + 34 + wristX) * 0.48, 0.7);
    const elbowY = lerp(shoulderY + 76, deskY - 26, 0.55);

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

    // Mão articulada com dedos reais pairando sobre o botão!
    drawArticulatedPressHand(ctx, wristX + 26, wristY + 4, {
      scale: 0.88,
      angle: 0.12,
      skinColor: '#DFB496',
      sleeveColor: '#475D78',
      pressDepth: reachProgress * 0.25,
    });
  }

  // --- FG: Vinheta fria ---
  if (showFg) {
    const vig = ctx.createRadialGradient(w * 0.52, h * 0.5, w * 0.26, w * 0.5, h * 0.5, w * 0.72);
    vig.addColorStop(0, 'rgba(0,0,0,0)');
    vig.addColorStop(1, 'rgba(5, 9, 16, 0.62)');
    ctx.fillStyle = vig;
    ctx.fillRect(0, 0, w, h);
  }
}

// ============================================================================
// 4. SAINDO CEDO DEMAIS — PERSONAGEM COMPLETO ATRAVESSANDO A PORTA DO QUARTO FRIO
// ============================================================================
export function drawWalkingOutEarlyScene(ctx, w, h, t, {
  layer = 'all',
  exitProgress = 0.5, // 0..1 pessoa se afasta da cadeira vazia e sai pela porta
} = {}) {
  const showBg = layer === 'all' || layer === 'bg';
  const showMid = layer === 'all' || layer === 'mid';
  const showFg = layer === 'all' || layer === 'fg';

  const floorY = h * 0.78;

  // --- BG: Parede fria, porta aberta à direita com corredor escuro ---
  if (showBg) {
    const wallGrad = ctx.createLinearGradient(0, 0, 0, floorY);
    wallGrad.addColorStop(0, '#121824');
    wallGrad.addColorStop(1, '#1A2333');
    ctx.fillStyle = wallGrad;
    ctx.fillRect(0, 0, w, floorY);

    const floorGrad = ctx.createLinearGradient(0, floorY, 0, h);
    floorGrad.addColorStop(0, '#1B222E');
    floorGrad.addColorStop(1, '#0E121A');
    ctx.fillStyle = floorGrad;
    ctx.fillRect(0, floorY, w, h - floorY);

    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(0, floorY);
    ctx.lineTo(w, floorY);
    ctx.stroke();

    // Batente e vão da porta à direita
    const doorX = w * 0.69;
    const doorY = h * 0.16;
    const doorW = 164;
    const doorH = floorY - doorY;

    // Corredor lá fora (azul-frio suave)
    const hallGrad = ctx.createLinearGradient(doorX, doorY, doorX + doorW, floorY);
    hallGrad.addColorStop(0, '#27354A');
    hallGrad.addColorStop(1, '#131A26');
    ctx.fillStyle = hallGrad;
    ctx.fillRect(doorX, doorY, doorW, doorH);

    // Folha da porta entreaberta
    const openAmt = 1.0 - exitProgress * 0.35;
    ctx.fillStyle = '#2B3547';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(doorX + doorW, doorY);
    ctx.lineTo(doorX + doorW - 62 * openAmt, doorY + 18);
    ctx.lineTo(doorX + doorW - 62 * openAmt, floorY + 14);
    ctx.lineTo(doorX + doorW, floorY);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.strokeRect(doorX, doorY, doorW, doorH);
  }

  // --- MID: Cadeira vazia deixada para trás à esquerda + personagem completo andando até a porta ---
  if (showMid) {
    // Cadeira vazia à esquerda
    const chX = w * 0.28;
    const seatY = floorY - 70;
    ctx.fillStyle = 'rgba(0,0,0,0.36)';
    ctx.beginPath();
    ctx.ellipse(chX, floorY + 6, 86, 12, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#2B3649';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.6;
    rrect(ctx, chX - 58, seatY - 96, 116, 102, 16);
    ctx.fill();
    ctx.stroke();
    rrect(ctx, chX - 64, seatY - 6, 128, 30, 8);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#382E28';
    ctx.fillRect(chX - 54, seatY + 24, 10, 46);
    ctx.fillRect(chX + 44, seatY + 24, 10, 46);
    ctx.strokeRect(chX - 54, seatY + 24, 10, 46);
    ctx.strokeRect(chX + 44, seatY + 24, 10, 46);

    // Personagem completo andando (braços e pernas articulados em passada real!)
    const walkX = lerp(w * 0.44, w * 0.72, exitProgress);
    drawExpressiveWalking(ctx, walkX, floorY + 2, {
      scale: 0.96,
      t,
      facing: 1,
      expression: 'uneasy',
      hairStyle: 'shortSidePart',
      skinColor: '#DFB496',
      shirtColor: '#3E526B',
      pantsColor: '#242D3B',
      hairColor: '#252120',
      seed: 34,
    });
  }

  // --- FG: Escurecimento progressivo preparando o corte seco de "hostil." ---
  if (showFg) {
    const dimAlpha = 0.25 + exitProgress * 0.28;
    const vig = ctx.createRadialGradient(w * 0.55, h * 0.48, w * 0.22, w * 0.5, h * 0.5, w * 0.70);
    vig.addColorStop(0, 'rgba(0,0,0,0)');
    vig.addColorStop(1, `rgba(4, 7, 13, ${dimAlpha + 0.35})`);
    ctx.fillStyle = vig;
    ctx.fillRect(0, 0, w, h);
  }
}
