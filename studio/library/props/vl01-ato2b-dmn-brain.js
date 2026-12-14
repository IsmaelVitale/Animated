/**
 * library/props/vl01-ato2b-dmn-brain.js
 * RODADA 1 DO BLOCO 3 (Ato 2B — 179.40 s a 220.60 s):
 * - drawRestingBrainMythScene: o antigo mito de que o cérebro "desacelera para descansar" (monitor EEG + rig 3/4 esguio)
 * - drawRaichleStudy2001Scene: descoberta científica de 2001 (negatoscópio com cortes PET/fMRI + crédito Raichle et al. · PNAS 2001)
 * - drawLightSwitchDimInsert: inserto tátil de mão articulada desligando o interruptor ("sua mente não desliga")
 * - drawDMNNetworkIgniteScene: personagem expressivo em 3/4 com a Rede de Modo Padrão acendendo em filamentos azul-gelo
 * - drawBrainEnergyBalanceScene: comparativo energético Foco Total vs. Em Repouso (DMN) + inversão de direção
 * - drawSpotlightFlipInwardScene: holofote arquitetônico girando literalmente de fora (estímulos externos) para dentro (mente)
 *
 * Regras rigorosas aplicadas:
 * - Usa exclusivamente `library/characters/editorial-rig.js` (proporção esguia `torsoW ≈ headW`, 2 olhos expressivos,
 *   golas sobre a base do pescoço, ZERO coleira preta, ZERO boneco de placa de banheiro).
 * - ZERO vermelho-sinal `#E0483E` nesta primeira metade (reservado ao botão/celular do Re-hook 3 na Rodada 2)
 *   e ZERO âmbar quente dos Atos 3–4.
 * - Todas as cenas em 3 camadas reais (`layer: 'all' | 'bg' | 'mid' | 'fg'`), `t` contínuo e zona inferior (`yRatio 0.89`) livre.
 */

import { roundRectPath } from '../../engine/postfx/masks-and-lights.js';
import { idleBreath } from '../../engine/core/easing.js';
import { createRng } from '../../engine/core/timeline.js';
import {
  RIG_INK,
  drawExpressiveHead,
  drawArticulatedPressHand,
} from '../characters/editorial-rig.js';

const DMN = {
  bgDeep: '#0E121B',
  bgMid: '#151C2A',
  bgSlate: '#1E283B',
  panelDark: '#192232',
  panelLight: '#263348',
  cream: '#E9E4D8',
  creamDim: '#C9C2B3',
  iceCore: '#EAF5FF',
  iceBright: '#8EC5FC',
  iceMid: '#589BE0',
  iceGlow: '142, 197, 252',
  cyanGlow: '112, 206, 245',
  warmLamp: '234, 226, 210',
};

function clamp01(v) {
  return Math.max(0, Math.min(1, v));
}

function lerp(a, b, t) {
  return a + (b - a) * t;
}

function drawVignette(ctx, w, h, rgb = '8, 11, 18', strength = 0.48) {
  const vig = ctx.createRadialGradient(w * 0.5, h * 0.45, w * 0.25, w * 0.5, h * 0.5, w * 0.74);
  vig.addColorStop(0, `rgba(${rgb}, 0)`);
  vig.addColorStop(1, `rgba(${rgb}, ${strength.toFixed(3)})`);
  ctx.fillStyle = vig;
  ctx.fillRect(-120, -80, w + 240, h + 160);
}

/**
 * Helper: desenha rede anatômica luminosa da Rede de Modo Padrão (DMN) sobre o crânio
 * com nós principais (mPFC, PCC/Precúneo, Córtex Parietal Inferior, Hipocampo) e pulsos correndo nos axônios.
 */
function drawDMNCorticalWeb(ctx, cx, cy, scale, t, intensity = 1.0) {
  if (intensity <= 0.01) return;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(scale, scale);
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  const nodes = [
    { x: -64, y: -4, r: 5.0 },  // córtex occipital/parietal post.
    { x: -34, y: -44, r: 5.8 }, // precúneo / PCC (hub principal DMN!)
    { x: 14, y: -50, r: 5.2 },  // córtex cingulado anterior
    { x: 60, y: -18, r: 6.0 },  // córtex pré-frontal medial (mPFC — hub principal!)
    { x: -16, y: -12, r: 4.5 }, // núcleo límbico / tálamo
    { x: 26, y: -14, r: 4.6 },  // conexões frontais
    { x: -58, y: 24, r: 4.2 },  // giro angular
    { x: 42, y: 18, r: 4.4 },   // córtex orbitofrontal
    { x: 0, y: 16, r: 4.2 },    // lobo temporal medial / hipocampo
  ];

  const edges = [
    [0, 1], [1, 2], [2, 3], [0, 4], [1, 4], [2, 5], [3, 5],
    [4, 5], [0, 6], [6, 4], [6, 8], [4, 8], [8, 5], [5, 7], [3, 7], [1, 3],
  ];

  // Halo cortical interno
  const halo = ctx.createRadialGradient(0, -14, 10, 0, -14, 112);
  halo.addColorStop(0, `rgba(${DMN.iceGlow}, ${(0.44 * intensity).toFixed(3)})`);
  halo.addColorStop(0.55, `rgba(${DMN.cyanGlow}, ${(0.16 * intensity).toFixed(3)})`);
  halo.addColorStop(1, `rgba(${DMN.iceGlow}, 0)`);
  ctx.fillStyle = halo;
  ctx.beginPath();
  ctx.ellipse(0, -14, 106, 74, 0, 0, Math.PI * 2);
  ctx.fill();

  // Contorno translúcido sutil de sulcos cerebrais
  ctx.strokeStyle = `rgba(${DMN.iceGlow}, ${(0.22 * intensity).toFixed(3)})`;
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.moveTo(-66, 18);
  ctx.bezierCurveTo(-84, -34, -36, -68, 12, -64);
  ctx.bezierCurveTo(60, -60, 82, -26, 72, 16);
  ctx.quadraticCurveTo(46, 36, 6, 28);
  ctx.quadraticCurveTo(-34, 38, -66, 18);
  ctx.stroke();

  // Filamentos e impulsos sinápticos
  for (let i = 0; i < edges.length; i++) {
    const [aIdx, bIdx] = edges[i];
    const a = nodes[aIdx];
    const b = nodes[bIdx];
    const eProg = clamp01((intensity - i * 0.032) / 0.45);
    if (eProg <= 0.01) continue;

    const cpx = (a.x + b.x) * 0.5;
    const cpy = (a.y + b.y) * 0.5 - (i % 2 === 0 ? 11 : -8);
    const ex = lerp(a.x, b.x, eProg);
    const ey = lerp(a.y, b.y, eProg);

    ctx.strokeStyle = `rgba(${DMN.iceGlow}, ${(0.72 * eProg).toFixed(3)})`;
    ctx.lineWidth = i === 15 ? 2.8 : 2.1;
    ctx.beginPath();
    ctx.moveTo(a.x, a.y);
    ctx.quadraticCurveTo(lerp(a.x, cpx, eProg), lerp(a.y, cpy, eProg), ex, ey);
    ctx.stroke();

    if (eProg > 0.65) {
      const sp = (t * 1.45 + i * 0.21) % 1;
      const sx = (1 - sp) * (1 - sp) * a.x + 2 * (1 - sp) * sp * cpx + sp * sp * b.x;
      const sy = (1 - sp) * (1 - sp) * a.y + 2 * (1 - sp) * sp * cpy + sp * sp * b.y;
      ctx.fillStyle = `rgba(255, 255, 255, ${(0.92 * intensity).toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(sx, sy, 2.5, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Nós sinápticos pulsantes
  for (let n = 0; n < nodes.length; n++) {
    const nd = nodes[n];
    const nProg = clamp01((intensity - n * 0.045) / 0.35);
    if (nProg <= 0.01) continue;
    const pulse = 0.84 + 0.16 * Math.sin(t * 4.4 + n * 1.2);
    ctx.fillStyle = `rgba(${DMN.iceGlow}, ${(0.36 * nProg * pulse).toFixed(3)})`;
    ctx.beginPath();
    ctx.arc(nd.x, nd.y, nd.r * 2.2 * pulse, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = `rgba(244, 251, 255, ${(0.96 * nProg).toFixed(3)})`;
    ctx.beginPath();
    ctx.arc(nd.x, nd.y, nd.r * 0.78, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();
}

// ============================================================================
// 1. A2B_01 — O MITO DO CÉREBRO EM DESCANSO (EEG DESACELERANDO + PERSONAGEM 3/4)
//    "Durante décadas, a ciência acreditou que, quando você não realiza nenhuma tarefa,
//     o cérebro desacelera para descansar."
// ============================================================================
export function drawRestingBrainMythScene(ctx, w, h, t, {
  layer = 'all',
  slowProgress = 0,
} = {}) {
  const drawBg = layer === 'all' || layer === 'bg';
  const drawMid = layer === 'all' || layer === 'mid';
  const drawFg = layer === 'all' || layer === 'fg';
  const sp = clamp01(slowProgress);

  const floorY = h * 0.70;

  if (drawBg) {
    ctx.save();
    // Laboratório clássico de neurociência em azul-ardósia frio e sóbrio
    const bgGrad = ctx.createLinearGradient(0, 0, 0, h);
    bgGrad.addColorStop(0, DMN.bgDeep);
    bgGrad.addColorStop(0.6, DMN.bgMid);
    bgGrad.addColorStop(1, '#0B0F17');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(-120, -80, w + 240, h + 160);

    // Painéis acústicos discretos na parede de fundo
    ctx.strokeStyle = 'rgba(142, 197, 252, 0.05)';
    ctx.lineWidth = 1.6;
    for (let x = 40; x < w; x += 160) {
      ctx.strokeRect(x, 36, 144, floorY - 76);
    }

    // Bancada / piso ao fundo
    ctx.fillStyle = '#121824';
    ctx.fillRect(-120, floorY, w + 240, h - floorY + 120);
    ctx.strokeStyle = 'rgba(142, 197, 252, 0.14)';
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(-120, floorY); ctx.lineTo(w + 120, floorY); ctx.stroke();
    ctx.restore();
  }

  if (drawMid) {
    ctx.save();
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';

    const breath = (idleBreath(t, 3.8) - 0.5) * 2.4;

    // ---- 1. VOLUNTÁRIO EM REPOUSO NUMA POLTRONA LATERAL (ESQUERDA, COERÊNCIA MÓVEL × POSE!) ----
    const chX = w * 0.25;
    const seatY = floorY - 52;

    // Sombra sob poltrona
    ctx.fillStyle = 'rgba(5, 8, 14, 0.48)';
    ctx.beginPath();
    ctx.ellipse(chX + 24, floorY + 26, 118, 16, 0, 0, Math.PI * 2);
    ctx.fill();

    // Estrutura lateral reclinável de laboratório (orientada para a direita -> pose lateral 3/4 coerente!)
    ctx.fillStyle = '#253144';
    ctx.strokeStyle = RIG_INK;
    ctx.lineWidth = 2.8;
    // Encosto inclinado
    ctx.save();
    ctx.translate(chX - 42, seatY);
    ctx.rotate(-0.20);
    roundRectPath(ctx, -18, -124, 34, 130, 12);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
    // Pés metálicos
    ctx.strokeStyle = '#53647D';
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.moveTo(chX - 44, seatY + 18); ctx.lineTo(chX - 54, floorY + 24);
    ctx.moveTo(chX + 54, seatY + 18); ctx.lineTo(chX + 64, floorY + 24);
    ctx.stroke();
    // Assento
    roundRectPath(ctx, chX - 52, seatY, 118, 24, 9);
    ctx.fillStyle = '#303F56';
    ctx.fill();
    ctx.strokeStyle = RIG_INK;
    ctx.lineWidth = 2.8;
    ctx.stroke();

    // Personagem humano esguio sentado lateralmente (`torsoW ≈ headW`) em repouso calmo
    ctx.save();
    ctx.translate(chX + 6, seatY + 4);
    // Pernas sentadas esguias
    ctx.fillStyle = '#283346';
    ctx.strokeStyle = RIG_INK;
    ctx.lineWidth = 2.8;
    ctx.beginPath();
    ctx.moveTo(-14, -10); ctx.lineTo(62, -10);
    ctx.quadraticCurveTo(80, -10, 82, 10);
    ctx.lineTo(80, 74); ctx.lineTo(58, 74); ctx.lineTo(54, 14); ctx.lineTo(-14, 14);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Sapato apoiado no piso
    ctx.fillStyle = '#1E2533';
    ctx.beginPath();
    ctx.moveTo(56, 70); ctx.lineTo(82, 70);
    ctx.quadraticCurveTo(102, 72, 100, 82); ctx.lineTo(54, 82);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Tronco esguio recostado
    ctx.save();
    ctx.translate(-12, -4 + breath * 0.6);
    ctx.rotate(-0.14);
    roundRectPath(ctx, -28, -94, 56, 98, 18);
    ctx.fillStyle = '#36465E';
    ctx.fill();
    ctx.stroke();

    // Cabeça expressiva 3/4 (olhos semicerrando em descanso conforme o mito)
    ctx.save();
    ctx.translate(4, -126 + breath * 0.3);
    ctx.rotate(0.04);
    ctx.scale(0.76, 0.76);
    drawExpressiveHead(ctx, {
      facing: 1,
      viewAngle: 'threeQuarter',
      t,
      seed: 201,
      skin: '#E2BA9B',
      skinShade: '#BA9072',
      irisColor: '#486886',
      hairColor: '#2B262B',
      hairStyle: 'shortSidePart',
      expression: sp > 0.45 ? 'bored' : 'calm',
      gazeX: 0.35,
      gazeY: 0.08,
      lw: 3.2,
    });
    ctx.restore();

    // Gola clara sobre a base do pescoço
    ctx.beginPath();
    ctx.moveTo(-14, -92);
    ctx.quadraticCurveTo(4, -80, 20, -90);
    ctx.lineTo(16, -98);
    ctx.quadraticCurveTo(4, -90, -10, -98);
    ctx.closePath();
    ctx.fillStyle = DMN.cream;
    ctx.fill();
    ctx.stroke();

    // Braço esguio descansando sobre o apoio da poltrona
    ctx.strokeStyle = RIG_INK;
    ctx.lineWidth = 18;
    ctx.beginPath();
    ctx.moveTo(-4, -76);
    ctx.quadraticCurveTo(4, -36, 46, -26);
    ctx.stroke();
    ctx.strokeStyle = '#40536E';
    ctx.lineWidth = 13;
    ctx.stroke();
    ctx.fillStyle = '#E2BA9B';
    ctx.strokeStyle = RIG_INK;
    ctx.lineWidth = 2.2;
    ctx.beginPath(); ctx.ellipse(54, -26, 9, 6.5, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

    ctx.restore(); // fim tronco
    ctx.restore(); // fim personagem

    // Apoio de braço lateral da poltrona em primeiro plano da cadeira
    roundRectPath(ctx, chX - 36, seatY - 26, 94, 13, 5);
    ctx.fillStyle = '#3C4E69';
    ctx.fill();
    ctx.strokeStyle = RIG_INK;
    ctx.lineWidth = 2.6;
    ctx.stroke();

    // ---- 2. MONITOR OSCILOSCÓPIO / EEG À DIREITA (ONDA DESACELERANDO = O ANTIGO MITO!) ----
    const mx = w * 0.47;
    const my = 112;
    const mw = 540;
    const mh = 342;

    // Suporte metálico ancorado na bancada
    ctx.fillStyle = '#242F42';
    ctx.strokeStyle = RIG_INK;
    ctx.lineWidth = 2.8;
    ctx.fillRect(mx + mw * 0.5 - 24, my + mh, 48, floorY - (my + mh));
    ctx.strokeRect(mx + mw * 0.5 - 24, my + mh, 48, floorY - (my + mh));
    roundRectPath(ctx, mx + mw * 0.5 - 92, floorY - 14, 184, 18, 6);
    ctx.fill();
    ctx.stroke();

    // Chassi do monitor clínico
    roundRectPath(ctx, mx, my, mw, mh, 14);
    ctx.fillStyle = '#202A3C';
    ctx.fill();
    ctx.lineWidth = 3;
    ctx.stroke();

    // Tela de fósforo azul-ardósia com grade milimetrada
    const sx = mx + 24;
    const sy = my + 24;
    const sw = mw - 48;
    const sh = mh - 76;
    roundRectPath(ctx, sx, sy, sw, sh, 8);
    ctx.fillStyle = '#0D1522';
    ctx.fill();
    ctx.stroke();

    ctx.save();
    roundRectPath(ctx, sx, sy, sw, sh, 8);
    ctx.clip();

    // Grade de osciloscópio
    ctx.strokeStyle = 'rgba(142, 197, 252, 0.10)';
    ctx.lineWidth = 1;
    for (let gx = sx + 32; gx < sx + sw; gx += 32) {
      ctx.beginPath(); ctx.moveTo(gx, sy); ctx.lineTo(gx, sy + sh); ctx.stroke();
    }
    for (let gy = sy + 32; gy < sy + sh; gy += 32) {
      ctx.beginPath(); ctx.moveTo(sx, gy); ctx.lineTo(sx + sw, gy); ctx.stroke();
    }

    // Traço EEG que desacelera e achata conforme `slowProgress: 0 -> 1`
    const ampScale = lerp(1.0, 0.14, sp);
    const freqScale = lerp(1.0, 0.32, sp);
    const waveY = sy + sh * 0.52;

    ctx.strokeStyle = `rgba(${DMN.iceGlow}, ${(0.88 - sp * 0.34).toFixed(3)})`;
    ctx.lineWidth = 3;
    ctx.beginPath();
    for (let x = 0; x <= sw; x += 4) {
      const u = x / sw;
      const env = Math.sin(u * Math.PI);
      const y = waveY
        + Math.sin(x * 0.065 * freqScale - t * (5.2 - sp * 3.4)) * 46 * ampScale * env
        + Math.sin(x * 0.145 * freqScale - t * (8.0 - sp * 5.0)) * 18 * ampScale * env;
      if (x === 0) ctx.moveTo(sx + x, y); else ctx.lineTo(sx + x, y);
    }
    ctx.stroke();

    // Cabeçalho limpo da tela
    ctx.fillStyle = 'rgba(202, 224, 248, 0.72)';
    ctx.font = '700 13px "Segoe UI", Arial, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('HIPÓTESE CLÁSSICA · REPOUSO PASSIVO', sx + 16, sy + 24);

    ctx.fillStyle = sp > 0.55 ? 'rgba(142, 197, 252, 0.62)' : 'rgba(233, 228, 216, 0.85)';
    ctx.textAlign = 'right';
    ctx.fillText(sp > 0.55 ? 'ATIVIDADE: BAIXA (?)' : 'ATIVIDADE BASAL', sx + sw - 16, sy + 24);
    ctx.restore();

    // Botões giratórios analógicos no rodapé do monitor
    for (let k = 0; k < 3; k++) {
      const kx = mx + 52 + k * 46;
      const ky = my + mh - 26;
      ctx.fillStyle = '#334157';
      ctx.strokeStyle = RIG_INK;
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(kx, ky, 11, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    }
    ctx.fillStyle = `rgba(${DMN.iceGlow}, ${(0.75 - sp * 0.45).toFixed(3)})`;
    ctx.beginPath(); ctx.arc(mx + mw - 38, my + mh - 26, 6, 0, Math.PI * 2); ctx.fill();

    ctx.restore();
  }

  if (drawFg) {
    ctx.save();
    // Moldura desfocada de equipamento no canto inferior direito (paralaxe)
    ctx.fillStyle = 'rgba(10, 14, 22, 0.54)';
    ctx.fillRect(w - 44, -60, 120, h + 120);
    drawVignette(ctx, w, h, '8, 11, 18', 0.46);
    ctx.restore();
  }
}

// ============================================================================
// 2. A2B_02 — DESCOBERTA CIENTÍFICA (2001): NEGATOSCÓPIO PET/fMRI + RAICHLE ET AL.
//    "Em 2001, uma equipe de neurologistas nos Estados Unidos provou o oposto."
// ============================================================================
export function drawRaichleStudy2001Scene(ctx, w, h, t, {
  layer = 'all',
  scanReveal = 0,
} = {}) {
  const drawBg = layer === 'all' || layer === 'bg';
  const drawMid = layer === 'all' || layer === 'mid';
  const drawFg = layer === 'all' || layer === 'fg';
  const sr = clamp01(scanReveal);

  if (drawBg) {
    ctx.save();
    const bgGrad = ctx.createLinearGradient(0, 0, w, h);
    bgGrad.addColorStop(0, '#0F141F');
    bgGrad.addColorStop(0.55, '#182133');
    bgGrad.addColorStop(1, '#0E131D');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(-120, -80, w + 240, h + 160);

    // Malha sutil de sala de neuroimagem
    ctx.strokeStyle = 'rgba(142, 197, 252, 0.05)';
    ctx.lineWidth = 1.2;
    for (let x = 0; x < w; x += 64) {
      ctx.beginPath(); ctx.moveTo(x, -40); ctx.lineTo(x, h + 40); ctx.stroke();
    }
    ctx.restore();
  }

  if (drawMid) {
    ctx.save();
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';

    // ---- 1. PAINEL NEGATOSCÓPIO DE NEUROIMAGEM À ESQUERDA (2 CORTES CEREBRAIS ACENDENDO!) ----
    const bx = 76;
    const by = 82;
    const bw = 626;
    const bh = 446;

    // Halo frio irradiando do negatoscópio
    const lbGlow = ctx.createRadialGradient(bx + bw * 0.5, by + bh * 0.5, 40, bx + bw * 0.5, by + bh * 0.5, 420);
    lbGlow.addColorStop(0, `rgba(${DMN.iceGlow}, ${(0.24 * sr).toFixed(3)})`);
    lbGlow.addColorStop(1, `rgba(${DMN.iceGlow}, 0)`);
    ctx.fillStyle = lbGlow;
    ctx.fillRect(bx - 120, by - 90, bw + 240, bh + 180);

    // Moldura metálica do negatoscópio
    roundRectPath(ctx, bx, by, bw, bh, 12);
    ctx.fillStyle = '#253247';
    ctx.fill();
    ctx.strokeStyle = RIG_INK;
    ctx.lineWidth = 3.2;
    ctx.stroke();

    // Superfície iluminada de leitura de chapas
    roundRectPath(ctx, bx + 18, by + 18, bw - 36, bh - 36, 6);
    ctx.fillStyle = '#111A29';
    ctx.fill();
    ctx.stroke();

    // 2 chapas radiológicas PET/fMRI lado a lado (Corte Sagital + Corte Axial)
    const drawScanPlate = (px, py, pw, ph, mode) => {
      roundRectPath(ctx, px, py, pw, ph, 6);
      ctx.fillStyle = '#0A101B';
      ctx.fill();
      ctx.strokeStyle = 'rgba(142, 197, 252, 0.25)';
      ctx.lineWidth = 1.8;
      ctx.stroke();

      const cx = px + pw * 0.5;
      const cy = py + ph * 0.5;
      const pulse = 0.85 + 0.15 * Math.sin(t * 3.4 + (mode === 'axial' ? 1.2 : 0));

      ctx.save();
      ctx.translate(cx, cy);
      // Silhueta anatômica do corte cerebral (com sulcos internos!)
      ctx.beginPath();
      if (mode === 'sagittal') {
        ctx.moveTo(-78, 22);
        ctx.bezierCurveTo(-96, -34, -44, -84, 18, -78);
        ctx.bezierCurveTo(78, -72, 98, -24, 82, 26);
        ctx.quadraticCurveTo(46, 50, 8, 36);
        ctx.quadraticCurveTo(-24, 62, -52, 46);
        ctx.closePath();
      } else {
        ctx.moveTo(0, -86);
        ctx.bezierCurveTo(64, -84, 82, -22, 74, 34);
        ctx.bezierCurveTo(66, 78, 26, 92, 0, 82);
        ctx.bezierCurveTo(-26, 92, -66, 78, -74, 34);
        ctx.bezierCurveTo(-82, -22, -64, -84, 0, -86);
        ctx.closePath();
      }
      ctx.fillStyle = '#17263D';
      ctx.fill();
      ctx.strokeStyle = 'rgba(142, 197, 252, 0.55)';
      ctx.lineWidth = 2.4;
      ctx.stroke();

      // Fissura central / sulcos sutis
      ctx.strokeStyle = 'rgba(142, 197, 252, 0.25)';
      ctx.lineWidth = 1.6;
      if (mode === 'axial') {
        ctx.beginPath(); ctx.moveTo(0, -80); ctx.lineTo(0, 78); ctx.stroke();
      } else {
        ctx.beginPath();
        ctx.moveTo(-50, 12); ctx.quadraticCurveTo(-8, -32, 48, -14);
        ctx.moveTo(-24, -46); ctx.quadraticCurveTo(10, -48, 32, -32);
        ctx.stroke();
      }

      // Hotspots metabólicos PET acendendo em azul-gelo/ciano brilhante (mPFC & PCC!)
      const spots = mode === 'sagittal'
        ? [[48, -16, 30], [-28, -26, 34], [-42, 18, 22]]
        : [[0, -44, 30], [0, 36, 32], [-42, 16, 20], [42, 16, 20]];
      for (const [sx0, sy0, rad] of spots) {
        const g = ctx.createRadialGradient(sx0, sy0, 2, sx0, sy0, rad * pulse);
        g.addColorStop(0, `rgba(235, 248, 255, ${(0.92 * sr).toFixed(3)})`);
        g.addColorStop(0.45, `rgba(${DMN.iceGlow}, ${(0.58 * sr).toFixed(3)})`);
        g.addColorStop(1, `rgba(${DMN.iceGlow}, 0)`);
        ctx.fillStyle = g;
        ctx.beginPath(); ctx.arc(sx0, sy0, rad * pulse, 0, Math.PI * 2); ctx.fill();
      }
      ctx.restore();

      ctx.fillStyle = 'rgba(196, 222, 248, 0.68)';
      ctx.font = '700 12px "Segoe UI", Arial, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(mode === 'sagittal' ? 'CORTE SAGITAL · PET REPOUSO' : 'CORTE AXIAL · ATIVAÇÃO BASAL', cx, py + ph - 16);
    };

    drawScanPlate(bx + 34, by + 38, 266, 370, 'sagittal');
    drawScanPlate(bx + 324, by + 38, 266, 370, 'axial');

    // ---- 2. DOSSIÊ CIENTÍFICO PAPEL CREME #E9E4D8 À DIREITA (CRÉDITO LIMPO RAICHLE 2001) ----
    const cardSlide = (1 - sr) * 44;
    const cx = 746;
    const cy = 108 + cardSlide;
    const cw = 456;
    const ch = 396;

    ctx.save();
    ctx.globalAlpha = Math.min(1, sr * 1.5);

    // Sombra vinculada ao progresso de entrada do cartão!
    ctx.fillStyle = `rgba(5, 8, 14, ${(0.46 * sr).toFixed(3)})`;
    roundRectPath(ctx, cx + 10, cy + 14, cw, ch, 8);
    ctx.fill();

    // Folha papel creme #E9E4D8
    roundRectPath(ctx, cx, cy, cw, ch, 8);
    ctx.fillStyle = DMN.cream;
    ctx.fill();
    ctx.strokeStyle = RIG_INK;
    ctx.lineWidth = 2.8;
    ctx.stroke();

    // Faixa superior do periódico
    ctx.fillStyle = '#1E283B';
    ctx.fillRect(cx + 28, cy + 32, cw - 56, 34);
    ctx.fillStyle = DMN.cream;
    ctx.font = '800 14px "Segoe UI", Arial, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('PNAS · NEUROCIÊNCIA · 2001', cx + 42, cy + 54);

    // Ano em destaque editorial limpo
    ctx.fillStyle = '#1E283B';
    ctx.font = '800 76px "Segoe UI", Arial, sans-serif';
    ctx.fillText('2001', cx + 30, cy + 150);

    // Título do estudo original + crédito
    ctx.fillStyle = '#2B3548';
    ctx.font = '700 22px Georgia, "Times New Roman", serif';
    ctx.fillText('Raichle et al. · PNAS (2001)', cx + 30, cy + 198);

    ctx.fillStyle = '#586274';
    ctx.font = 'italic 17px Georgia, "Times New Roman", serif';
    ctx.fillText('"A Default Mode of Brain Function"', cx + 30, cy + 230);

    // Linha divisória + resumo visual curto
    ctx.strokeStyle = 'rgba(30, 40, 59, 0.22)';
    ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.moveTo(cx + 30, cy + 258); ctx.lineTo(cx + cw - 30, cy + 258); ctx.stroke();

    ctx.fillStyle = '#334157';
    ctx.font = '700 15px "Segoe UI", Arial, sans-serif';
    ctx.fillText('DESCOBERTA EM REPOUSO:', cx + 30, cy + 292);
    ctx.font = '600 16px "Segoe UI", Arial, sans-serif';
    ctx.fillStyle = '#4B586E';
    ctx.fillText('Sem tarefa externa, um circuito', cx + 30, cy + 322);
    ctx.fillText('metabólico intenso entra em ação.', cx + 30, cy + 348);

    ctx.restore();
    ctx.restore();
  }

  if (drawFg) {
    ctx.save();
    // Poeira sutil diante do negatoscópio
    const rng = createRng('raichle_dust');
    for (let i = 0; i < 14; i++) {
      const px = 60 + rng() * (w - 120);
      const py = (60 + rng() * 480 + t * (4 + rng() * 5)) % 500 + 40;
      ctx.fillStyle = `rgba(${DMN.iceGlow}, ${(0.12 + rng() * 0.14).toFixed(3)})`;
      ctx.beginPath(); ctx.arc(px + Math.sin(t + i) * 5, py, 1.3 + rng() * 1.4, 0, Math.PI * 2); ctx.fill();
    }
    drawVignette(ctx, w, h, '8, 11, 18', 0.44);
    ctx.restore();
  }
}

// ============================================================================
// 3. A2B_03 — INTERRUPTOR DESLIGANDO ("quando você não faz nada, sua mente não desliga")
// ============================================================================
export function drawLightSwitchDimInsert(ctx, w, h, t, {
  layer = 'all',
  switchOff = 0,
} = {}) {
  const drawBg = layer === 'all' || layer === 'bg';
  const drawMid = layer === 'all' || layer === 'mid';
  const drawFg = layer === 'all' || layer === 'fg';
  const off = clamp01(switchOff);

  if (drawBg) {
    ctx.save();
    // Parede do quarto escurecendo dramaticamente quando o interruptor desliga (`off: 0 -> 1`)
    const topL = lerp(74, 17, off);
    const botL = lerp(58, 12, off);
    const wGrad = ctx.createLinearGradient(0, 0, 0, h);
    wGrad.addColorStop(0, `rgb(${Math.round(topL * 0.92)}, ${Math.round(topL * 0.96)}, ${Math.round(topL * 1.12)})`);
    wGrad.addColorStop(1, `rgb(${Math.round(botL * 0.88)}, ${Math.round(botL * 0.95)}, ${Math.round(botL * 1.18)})`);
    ctx.fillStyle = wGrad;
    ctx.fillRect(-120, -80, w + 240, h + 160);

    // Listras verticais sutis de textura de parede
    ctx.fillStyle = `rgba(255, 255, 255, ${(0.03 * (1 - off * 0.7)).toFixed(3)})`;
    for (let sx = -80; sx < w + 120; sx += 44) {
      ctx.fillRect(sx, -80, 18, h + 160);
    }

    // Banho de luz ambiente que apaga quando `off -> 1`, substituído por brilho sutil azul-gelo da mente!
    if (off < 0.95) {
      const roomLight = ctx.createRadialGradient(w * 0.25, h * 0.14, 20, w * 0.35, h * 0.30, 620);
      roomLight.addColorStop(0, `rgba(${DMN.warmLamp}, ${(0.34 * (1 - off)).toFixed(3)})`);
      roomLight.addColorStop(1, `rgba(${DMN.warmLamp}, 0)`);
      ctx.fillStyle = roomLight;
      ctx.fillRect(-80, -80, w + 160, h + 160);
    }
    ctx.restore();
  }

  if (drawMid) {
    ctx.save();
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';

    const sx = w * 0.43;
    const sy = h * 0.44;
    const pw = 176;
    const ph = 258;

    // Sombra da placa do interruptor na parede
    ctx.fillStyle = `rgba(6, 9, 16, ${(0.38 + off * 0.20).toFixed(3)})`;
    roundRectPath(ctx, sx - pw * 0.5 + 10, sy - ph * 0.5 + 12, pw, ph, 12);
    ctx.fill();

    // Espelho de parede (placa creme-cinza que acompanha a luz do ambiente)
    const plateVal = Math.round(lerp(228, 72, off));
    roundRectPath(ctx, sx - pw * 0.5, sy - ph * 0.5, pw, ph, 12);
    ctx.fillStyle = `rgb(${plateVal}, ${plateVal - 3}, ${plateVal - 6})`;
    ctx.fill();
    ctx.strokeStyle = RIG_INK;
    ctx.lineWidth = 3.2;
    ctx.stroke();

    // Parafusos superior e inferior
    ctx.fillStyle = `rgb(${plateVal - 42}, ${plateVal - 44}, ${plateVal - 42})`;
    for (const py of [sy - 88, sy + 88]) {
      ctx.beginPath(); ctx.arc(sx, py, 7, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(sx - 5, py); ctx.lineTo(sx + 5, py); ctx.stroke();
    }

    // Recesso da tecla central
    roundRectPath(ctx, sx - 32, sy - 58, 64, 116, 6);
    ctx.fillStyle = `rgb(${Math.round(lerp(168, 42, off))}, ${Math.round(lerp(166, 46, off))}, ${Math.round(lerp(162, 54, off))})`;
    ctx.fill();
    ctx.stroke();

    // Tecla basculante (parte superior inclinada para frente quando ON -> pressionada quando OFF!)
    const keyTop = Math.round(lerp(240, 86, off));
    const keyBot = Math.round(lerp(196, 64, off));
    const kGrad = ctx.createLinearGradient(sx, sy - 50, sx, sy + 50);
    kGrad.addColorStop(0, off > 0.5 ? `rgb(${keyBot}, ${keyBot}, ${keyBot + 8})` : `rgb(${keyTop}, ${keyTop - 2}, ${keyTop - 5})`);
    kGrad.addColorStop(1, off > 0.5 ? `rgb(${keyTop}, ${keyTop}, ${keyTop + 10})` : `rgb(${keyBot}, ${keyBot - 2}, ${keyBot - 5})`);
    roundRectPath(ctx, sx - 25, sy - 50, 50, 100, 5);
    ctx.fillStyle = kGrad;
    ctx.fill();
    ctx.stroke();

    // Linha de dobra central da tecla + indicador sutil OFF / ON
    ctx.strokeStyle = 'rgba(20, 24, 34, 0.35)';
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(sx - 23, sy); ctx.lineTo(sx + 23, sy); ctx.stroke();

    // Pequeno LED guia azul-gelo que ACENDE no escuro quando a luz apaga ("sua mente não desliga"!)
    if (off > 0.45) {
      const ledA = clamp01((off - 0.45) / 0.55) * (0.82 + 0.18 * Math.sin(t * 4.2));
      const ledGlow = ctx.createRadialGradient(sx, sy + 32, 2, sx, sy + 32, 48);
      ledGlow.addColorStop(0, `rgba(${DMN.iceGlow}, ${(0.72 * ledA).toFixed(3)})`);
      ledGlow.addColorStop(1, `rgba(${DMN.iceGlow}, 0)`);
      ctx.fillStyle = ledGlow;
      ctx.beginPath(); ctx.arc(sx, sy + 32, 48, 0, Math.PI * 2); ctx.fill();

      roundRectPath(ctx, sx - 10, sy + 29, 20, 5, 2.5);
      ctx.fillStyle = `rgba(224, 244, 255, ${ledA.toFixed(3)})`;
      ctx.fill();
    }

    // Mão humana articulada entrando além da borda direita acionando o interruptor!
    const touchMove = clamp01(off * 1.5);
    const pullBack = clamp01((off - 0.72) / 0.28);
    const handX = sx + lerp(92, 6, touchMove) + pullBack * 95;
    const handY = sy - 16 + touchMove * 28 + pullBack * 26;
    drawArticulatedPressHand(ctx, handX, handY, {
      scale: 1.24,
      angle: 0.08,
      skin: off > 0.5 ? '#BE987E' : '#E5BE9E',
      skinShade: off > 0.5 ? '#94725B' : '#C09474',
      sleeveColor: off > 0.5 ? '#242F42' : '#3A4B63',
      cuffColor: off > 0.5 ? '#1A2230' : '#29374A',
    });

    ctx.restore();
  }

  if (drawFg) {
    ctx.save();
    drawVignette(ctx, w, h, '6, 9, 16', 0.42 + off * 0.22);
    ctx.restore();
  }
}

// ============================================================================
// 4. A2B_04 — REDE DE MODO PADRÃO ACENDENDO (RIG EXPRESSIVO 3/4 + FILAMENTOS DMN)
//    "Ela acende um circuito intenso chamado Rede de Modo Padrão."
// ============================================================================
export function drawDMNNetworkIgniteScene(ctx, w, h, t, {
  layer = 'all',
  igniteProgress = 0,
  labelProgress = 0,
} = {}) {
  const drawBg = layer === 'all' || layer === 'bg';
  const drawMid = layer === 'all' || layer === 'mid';
  const drawFg = layer === 'all' || layer === 'fg';
  const ip = clamp01(igniteProgress);
  const lp = clamp01(labelProgress);

  if (drawBg) {
    ctx.save();
    const bgGrad = ctx.createRadialGradient(w * 0.36, h * 0.42, 30, w * 0.44, h * 0.46, w * 0.76);
    bgGrad.addColorStop(0, '#1B273D');
    bgGrad.addColorStop(0.55, '#111826');
    bgGrad.addColorStop(1, '#090D15');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(-120, -80, w + 240, h + 160);

    // Aura cortical azul-gelo expandindo no fundo conforme a rede acende!
    if (ip > 0.02) {
      const aura = ctx.createRadialGradient(w * 0.36, h * 0.36, 16, w * 0.36, h * 0.38, 420);
      aura.addColorStop(0, `rgba(${DMN.iceGlow}, ${(0.34 * ip).toFixed(3)})`);
      aura.addColorStop(0.45, `rgba(${DMN.cyanGlow}, ${(0.12 * ip).toFixed(3)})`);
      aura.addColorStop(1, `rgba(${DMN.iceGlow}, 0)`);
      ctx.fillStyle = aura;
      ctx.fillRect(-60, -60, w * 0.85, h + 80);
    }
    ctx.restore();
  }

  if (drawMid) {
    ctx.save();
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    const breath = (idleBreath(t, 3.2) - 0.5) * 2.6;

    // ---- 1. PERSONAGEM EXPRESSIVO ESGUIO EM 3/4 (ESQUERDA-CENTRO) + DMN ACENDENDO ----
    ctx.save();
    ctx.translate(w * 0.35, h * 0.51 + breath);

    // Tronco esguio proporcional (`torsoW = 180 px` para cabeça `~180 px`!)
    roundRectPath(ctx, -90, 56, 180, 210, 44);
    const swGrad = ctx.createLinearGradient(-90, 56, 90, 220);
    swGrad.addColorStop(0, '#1B2434');
    swGrad.addColorStop(0.55, '#27344A');
    swGrad.addColorStop(1, '#344663');
    ctx.fillStyle = swGrad;
    ctx.fill();
    ctx.strokeStyle = RIG_INK;
    ctx.lineWidth = 3.2;
    ctx.stroke();

    // Braços esguios laterais
    ctx.strokeStyle = RIG_INK;
    ctx.lineWidth = 36;
    ctx.beginPath();
    ctx.moveTo(-86, 102); ctx.quadraticCurveTo(-112, 178, -104, 264);
    ctx.moveTo(86, 102); ctx.quadraticCurveTo(112, 178, 104, 264);
    ctx.stroke();
    ctx.strokeStyle = '#232E42';
    ctx.lineWidth = 29;
    ctx.stroke();

    // Cabeça expressiva 3/4 (`editorial-rig.js`)
    ctx.save();
    ctx.translate(0, -52);
    ctx.scale(1.98, 1.98);
    drawExpressiveHead(ctx, {
      facing: 1,
      viewAngle: 'threeQuarter',
      t,
      seed: 204,
      skin: '#DAB69A',
      skinShade: '#A9846B',
      irisColor: '#4E7AA8',
      hairColor: '#24232B',
      hairStyle: 'shortSidePart',
      expression: ip > 0.45 ? 'tempted' : 'neutral',
      gazeX: 0.26,
      gazeY: -0.05,
      lw: 1.55,
    });
    ctx.restore();

    // Gola limpa sobre a base do pescoço
    ctx.beginPath();
    ctx.moveTo(-40, 58);
    ctx.quadraticCurveTo(0, 84, 40, 58);
    ctx.lineTo(34, 46);
    ctx.quadraticCurveTo(0, 66, -34, 46);
    ctx.closePath();
    ctx.fillStyle = '#D5D2CA';
    ctx.fill();
    ctx.strokeStyle = RIG_INK;
    ctx.lineWidth = 3;
    ctx.stroke();

    // REDE DE MODO PADRÃO ACENDENDO NO CÓRTEX!
    drawDMNCorticalWeb(ctx, 2, -96, 1.18, t, ip);

    ctx.restore();

    // ---- 2. RÓTULO EDITORIAL LIMPO À DIREITA: "REDE DE MODO PADRÃO" ----
    if (lp > 0.02) {
      ctx.save();
      ctx.globalAlpha = lp;
      const rx = w * 0.58;
      const ry = h * 0.34;
      const shiftX = (1 - lp) * 28;
      ctx.translate(shiftX, 0);

      // Linha conectora fina saindo da rede neural até o título
      ctx.strokeStyle = `rgba(${DMN.iceGlow}, 0.55)`;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(rx - 95, ry + 18);
      ctx.lineTo(rx - 20, ry + 18);
      ctx.stroke();
      ctx.fillStyle = DMN.iceCore;
      ctx.beginPath(); ctx.arc(rx - 95, ry + 18, 4.5, 0, Math.PI * 2); ctx.fill();

      ctx.fillStyle = DMN.iceBright;
      ctx.font = '700 16px "Segoe UI", Arial, sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText('DEFAULT MODE NETWORK (DMN)', rx, ry - 4);

      ctx.fillStyle = DMN.iceCore;
      ctx.font = '800 44px "Segoe UI", Arial, sans-serif';
      ctx.fillText('REDE DE MODO', rx, ry + 44);
      ctx.fillText('PADRÃO', rx, ry + 92);

      // Sub-itens limpos dos 3 módulos internos
      ctx.fillStyle = 'rgba(218, 232, 248, 0.72)';
      ctx.font = '600 17px "Segoe UI", Arial, sans-serif';
      ctx.fillText('· Memória autobiográfica', rx, ry + 136);
      ctx.fillText('· Simulação de futuro', rx, ry + 164);
      ctx.fillText('· Autocrítica e pendências', rx, ry + 192);
      ctx.restore();
    }

    ctx.restore();
  }

  if (drawFg) {
    ctx.save();
    if (ip > 0.05) {
      const rng = createRng('dmn_ignite_sparks');
      for (let i = 0; i < 22; i++) {
        const px = rng() * w;
        const py = (rng() * h * 0.78 - t * (8 + rng() * 10) + 900) % (h * 0.78);
        ctx.fillStyle = `rgba(${DMN.iceGlow}, ${(0.16 * ip + rng() * 0.20 * ip).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(px + Math.sin(t * 1.4 + i) * 9, py, 1.4 + rng() * 2.0, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    drawVignette(ctx, w, h, '7, 10, 17', 0.48);
    ctx.restore();
  }
}

// ============================================================================
// 5. A2B_05 — CONSUMO ENERGÉTICO BASAL VS. FOCO TOTAL + INVERSÃO DE DIREÇÃO
//    "Essa rede consome quase tanta energia quanto o seu cérebro em foco total,
//     mas inverte a direção."
// ============================================================================
export function drawBrainEnergyBalanceScene(ctx, w, h, t, {
  layer = 'all',
  meterProgress = 0,
  invertProgress = 0,
} = {}) {
  const drawBg = layer === 'all' || layer === 'bg';
  const drawMid = layer === 'all' || layer === 'mid';
  const drawFg = layer === 'all' || layer === 'fg';
  const mp = clamp01(meterProgress);
  const inv = clamp01(invertProgress);

  if (drawBg) {
    ctx.save();
    const bgGrad = ctx.createLinearGradient(0, 0, 0, h);
    bgGrad.addColorStop(0, '#0F1420');
    bgGrad.addColorStop(0.5, '#172133');
    bgGrad.addColorStop(1, '#0C101A');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(-120, -80, w + 240, h + 160);

    // Linhas de grade sutis de laboratório
    ctx.strokeStyle = 'rgba(142, 197, 252, 0.06)';
    ctx.lineWidth = 1.2;
    for (let gy = 80; gy < h - 80; gy += 48) {
      ctx.beginPath(); ctx.moveTo(60, gy); ctx.lineTo(w - 60, gy); ctx.stroke();
    }
    ctx.restore();
  }

  if (drawMid) {
    ctx.save();
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';

    const drawEnergyColumn = (cx, title, sub, fillRatio, isDMN) => {
      const colW = 196;
      const colH = 310;
      const colX = cx - colW * 0.5;
      const colY = 148;

      // Título superior limpo
      ctx.fillStyle = isDMN ? DMN.iceCore : '#C8D4E4';
      ctx.font = '800 22px "Segoe UI", Arial, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(title, cx, colY - 34);
      ctx.fillStyle = 'rgba(196, 214, 236, 0.65)';
      ctx.font = '600 14px "Segoe UI", Arial, sans-serif';
      ctx.fillText(sub, cx, colY - 12);

      // Tubo de vidro editorial com reflexo lateral
      roundRectPath(ctx, colX, colY, colW, colH, 14);
      ctx.fillStyle = '#0D1422';
      ctx.fill();
      ctx.strokeStyle = isDMN ? 'rgba(142, 197, 252, 0.45)' : 'rgba(180, 200, 224, 0.30)';
      ctx.lineWidth = 2.6;
      ctx.stroke();

      // Preenchimento energético animado com ondas e partículas subindo
      const curH = (colH - 16) * fillRatio * mp;
      if (curH > 4) {
        ctx.save();
        roundRectPath(ctx, colX + 8, colY + 8, colW - 16, colH - 16, 8);
        ctx.clip();

        const topY = colY + colH - 8 - curH;
        const barGrad = ctx.createLinearGradient(colX, topY, colX, colY + colH);
        if (isDMN) {
          barGrad.addColorStop(0, '#9AD0FF');
          barGrad.addColorStop(0.5, '#5294DB');
          barGrad.addColorStop(1, '#274E82');
        } else {
          barGrad.addColorStop(0, '#8FA6C2');
          barGrad.addColorStop(0.5, '#556B87');
          barGrad.addColorStop(1, '#2D3C52');
        }
        ctx.fillStyle = barGrad;
        ctx.fillRect(colX + 8, topY, colW - 16, curH + 8);

        // Crista luminosa ondulando no topo do fluido energético
        ctx.strokeStyle = isDMN ? DMN.iceCore : '#DCE6F2';
        ctx.lineWidth = 3;
        ctx.beginPath();
        for (let x = colX + 8; x <= colX + colW - 8; x += 8) {
          const wy = topY + Math.sin(x * 0.08 + t * 5.2 + (isDMN ? 1.5 : 0)) * 3.5;
          if (x === colX + 8) ctx.moveTo(x, wy); else ctx.lineTo(x, wy);
        }
        ctx.stroke();

        // Partículas subindo dentro do medidor
        for (let p = 0; p < 8; p++) {
          const py = colY + colH - 12 - ((t * (42 + p * 8) + p * 57) % Math.max(20, curH));
          const px = colX + 24 + ((p * 23) % (colW - 48));
          ctx.fillStyle = 'rgba(240, 248, 255, 0.34)';
          ctx.beginPath(); ctx.arc(px, py, 2.2 + (p % 2), 0, Math.PI * 2); ctx.fill();
        }
        ctx.restore();
      }

      // Reflexo vertical de vidro
      ctx.fillStyle = 'rgba(255, 255, 255, 0.06)';
      ctx.fillRect(colX + 16, colY + 14, 14, colH - 28);

      // Etiqueta de direção sob o medidor
      const dirText = isDMN ? 'DIREÇÃO: PARA DENTRO' : 'DIREÇÃO: PARA FORA';
      ctx.fillStyle = isDMN && inv > 0.3 ? DMN.iceBright : 'rgba(202, 218, 238, 0.72)';
      ctx.font = '700 15px "Segoe UI", Arial, sans-serif';
      ctx.fillText(dirText, cx, colY + colH + 34);
    };

    drawEnergyColumn(w * 0.30, 'FOCO TOTAL', 'TAREFA EXTERNA', 0.92, false);
    drawEnergyColumn(w * 0.70, 'EM REPOUSO', 'REDE DE MODO PADRÃO', 0.87, true);

    // ---- CONECTOR CENTRAL: LINHA DE IGUALDADE + SETA GIRANDO ("mas inverte a direção") ----
    const midX = w * 0.50;
    const midY = 296;

    // Linha tracejada horizontal conectando os topos quase iguais (mostra visualmente "quase tanta energia"!)
    const eqY = 148 + (310 - 16) * (1 - 0.89 * mp) + 8;
    ctx.save();
    ctx.setLineDash([7, 6]);
    ctx.strokeStyle = `rgba(${DMN.iceGlow}, ${(0.45 * mp).toFixed(3)})`;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(w * 0.30 + 104, eqY);
    ctx.lineTo(w * 0.70 - 104, eqY);
    ctx.stroke();
    ctx.restore();

    // Disco central de inversão direcional (gira 180° suavemente quando `invertProgress: 0 -> 1`!)
    ctx.save();
    ctx.translate(midX, midY);
    ctx.fillStyle = '#141D2E';
    ctx.strokeStyle = inv > 0.25 ? DMN.iceBright : 'rgba(180, 200, 224, 0.42)';
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(0, 0, 44, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

    ctx.rotate(inv * Math.PI);
    ctx.strokeStyle = inv > 0.25 ? DMN.iceCore : '#C8D6E8';
    ctx.lineWidth = 4.5;
    ctx.beginPath();
    ctx.moveTo(-20, 0); ctx.lineTo(18, 0);
    ctx.moveTo(6, -12); ctx.lineTo(19, 0); ctx.lineTo(6, 12);
    ctx.stroke();
    ctx.restore();

    ctx.fillStyle = inv > 0.4 ? DMN.iceBright : 'rgba(202, 218, 238, 0.55)';
    ctx.font = '700 13px "Segoe UI", Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(inv > 0.5 ? 'DIREÇÃO INVERTIDA' : 'CONSUMO SIMILAR', midX, midY + 68);

    ctx.restore();
  }

  if (drawFg) {
    ctx.save();
    drawVignette(ctx, w, h, '7, 10, 17', 0.44);
    ctx.restore();
  }
}

// ============================================================================
// 6. A2B_06 & A2B_07 — HOLOFOTE GIRANDO LITERALMENTE DE FORA PARA DENTRO
//    "Quando você trabalha, conversa ou assiste a um vídeo, sua atenção está voltada para fora.
//     No instante em que o estímulo externo some, o holofote aponta para dentro."
// ============================================================================
export function drawSpotlightFlipInwardScene(ctx, w, h, t, {
  layer = 'all',
  inwardProgress = 0, // 0 = holofote apontando PARA FORA (estímulos externos à direita) | 1 = gira PARA DENTRO (personagem!)
} = {}) {
  const drawBg = layer === 'all' || layer === 'bg';
  const drawMid = layer === 'all' || layer === 'mid';
  const drawFg = layer === 'all' || layer === 'fg';
  const inv = clamp01(inwardProgress);

  const floorY = h * 0.72;
  const personX = w * 0.30;

  if (drawBg) {
    ctx.save();
    const bgGrad = ctx.createLinearGradient(0, 0, 0, h);
    bgGrad.addColorStop(0, '#0D121C');
    bgGrad.addColorStop(0.65, '#151D2D');
    bgGrad.addColorStop(1, '#0A0E16');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(-120, -80, w + 240, h + 160);

    // Piso limpo de palco/sala mental em perspectiva
    ctx.fillStyle = '#111826';
    ctx.fillRect(-120, floorY, w + 240, h - floorY + 120);
    ctx.strokeStyle = 'rgba(142, 197, 252, 0.14)';
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(-120, floorY); ctx.lineTo(w + 120, floorY); ctx.stroke();

    // Estímulos externos à direita (trabalha, conversa, assiste vídeo) — VISÍVEIS quando inv=0, SUMINDO quando inv->1!
    const extAlpha = clamp01(1 - inv * 1.45);
    if (extAlpha > 0.02) {
      ctx.save();
      ctx.globalAlpha = extAlpha;
      ctx.lineJoin = 'round';
      ctx.lineCap = 'round';

      // (1) Notebook aberto sobre mesa de trabalho (topo-direita)
      const lx = w * 0.65;
      const ly = 212 + Math.sin(t * 1.3) * 4;
      roundRectPath(ctx, lx - 66, ly - 44, 132, 82, 7);
      ctx.fillStyle = '#243248';
      ctx.fill();
      ctx.strokeStyle = 'rgba(196, 224, 250, 0.55)';
      ctx.lineWidth = 2.4;
      ctx.stroke();
      // Linhas de código/documento na tela
      ctx.fillStyle = 'rgba(142, 197, 252, 0.50)';
      ctx.fillRect(lx - 50, ly - 28, 76, 6);
      ctx.fillRect(lx - 50, ly - 14, 96, 6);
      ctx.fillRect(lx - 50, ly, 58, 6);
      // Base teclado
      ctx.beginPath();
      ctx.moveTo(lx - 76, ly + 40); ctx.lineTo(lx + 76, ly + 40);
      ctx.lineTo(lx + 86, ly + 52); ctx.lineTo(lx - 86, ly + 52);
      ctx.closePath();
      ctx.fillStyle = '#334663';
      ctx.fill();
      ctx.stroke();

      // (2) Diálogo / conversa (2 balões editoriais limpos com ondas de fala — centro-direita)
      const cx2 = w * 0.82;
      const cy2 = 316 + Math.cos(t * 1.5) * 4;
      roundRectPath(ctx, cx2 - 62, cy2 - 34, 118, 56, 14);
      ctx.fillStyle = '#273850';
      ctx.fill();
      ctx.strokeStyle = 'rgba(196, 224, 250, 0.55)';
      ctx.stroke();
      ctx.strokeStyle = 'rgba(218, 236, 252, 0.72)';
      ctx.lineWidth = 2.4;
      for (let i = 0; i < 3; i++) {
        ctx.beginPath();
        ctx.moveTo(cx2 - 42, cy2 - 16 + i * 12);
        ctx.lineTo(cx2 + 34 - i * 14, cy2 - 16 + i * 12);
        ctx.stroke();
      }

      // (3) Moldura de vídeo/tela com botão play (abaixo-direita)
      const vx = w * 0.67;
      const vy = 408 + Math.sin(t * 1.7 + 1) * 4;
      roundRectPath(ctx, vx - 72, vy - 44, 144, 88, 9);
      ctx.fillStyle = '#223045';
      ctx.fill();
      ctx.strokeStyle = 'rgba(196, 224, 250, 0.55)';
      ctx.lineWidth = 2.4;
      ctx.stroke();
      ctx.fillStyle = 'rgba(218, 236, 252, 0.82)';
      ctx.beginPath();
      ctx.moveTo(vx - 12, vy - 16);
      ctx.lineTo(vx + 18, vy);
      ctx.lineTo(vx - 12, vy + 16);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }

    ctx.restore();
  }

  if (drawMid) {
    ctx.save();
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';

    // ---- 1. HOLOFOTE ARQUITETÔNICO DE TETO QUE GIRA FISICAMENTE DE FORA -> PARA DENTRO! ----
    const fixX = w * 0.44;
    const fixY = 66;
    // Ângulo do feixe: aponta para direita-baixo (0.58 rad) nos estímulos externos -> gira para esquerda-baixo (2.06 rad) sobre o personagem!
    const beamAngle = lerp(0.56, 2.02, inv);

    // Cone volumétrico de luz do holofote
    ctx.save();
    ctx.translate(fixX, fixY);
    ctx.rotate(beamAngle);
    const beamLen = lerp(740, 560, inv);
    const spread = lerp(195, 165, inv);
    const bGrad = ctx.createLinearGradient(0, 0, beamLen, 0);
    bGrad.addColorStop(0, `rgba(${DMN.iceGlow}, ${(0.36 + inv * 0.14).toFixed(3)})`);
    bGrad.addColorStop(0.55, `rgba(${DMN.iceGlow}, ${(0.14 + inv * 0.08).toFixed(3)})`);
    bGrad.addColorStop(1, `rgba(${DMN.iceGlow}, 0)`);
    ctx.fillStyle = bGrad;
    ctx.beginPath();
    ctx.moveTo(22, -16);
    ctx.lineTo(beamLen, -spread);
    ctx.lineTo(beamLen, spread);
    ctx.lineTo(22, 16);
    ctx.closePath();
    ctx.fill();

    // Carcaça metálica do projetor de holofote girando junto!
    roundRectPath(ctx, -28, -22, 54, 44, 8);
    ctx.fillStyle = '#2B384D';
    ctx.fill();
    ctx.strokeStyle = RIG_INK;
    ctx.lineWidth = 2.8;
    ctx.stroke();
    // Lente luminosa frontal do projetor
    ctx.fillStyle = DMN.iceCore;
    ctx.fillRect(22, -17, 7, 34);
    ctx.restore();

    // Haste de fixação no teto
    ctx.strokeStyle = '#3B4C66';
    ctx.lineWidth = 7;
    ctx.beginPath(); ctx.moveTo(fixX, -40); ctx.lineTo(fixX, fixY - 18); ctx.stroke();

    // Poça de luz no chão sob o personagem quando o holofote aponta para dentro!
    if (inv > 0.25) {
      const poolA = clamp01((inv - 0.25) / 0.75);
      ctx.fillStyle = `rgba(${DMN.iceGlow}, ${(0.22 * poolA).toFixed(3)})`;
      ctx.beginPath();
      ctx.ellipse(personX, floorY + 18, 138 * poolA, 22, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    // ---- 2. PERSONAGEM ESGUIO EM PÉ (PROPORÇÃO `Rua das Palmeiras 2`, `torsoW ≈ headW`) ----
    const breath = (idleBreath(t, 3.2) - 0.5) * 2.4;
    ctx.save();
    ctx.translate(personX, floorY + 12);
    ctx.scale(1.10, 1.10);

    // Sombra de contato
    ctx.fillStyle = 'rgba(5, 8, 14, 0.42)';
    ctx.beginPath(); ctx.ellipse(0, 4, 46, 10, 0, 0, Math.PI * 2); ctx.fill();

    // Pernas esguias retas
    ctx.fillStyle = '#263144';
    ctx.strokeStyle = RIG_INK;
    ctx.lineWidth = 2.8;
    roundRectPath(ctx, -26, -92, 22, 88, 6); ctx.fill(); ctx.stroke();
    roundRectPath(ctx, 4, -92, 22, 88, 6); ctx.fill(); ctx.stroke();
    // Sapatos
    ctx.fillStyle = '#1B2230';
    ctx.beginPath(); ctx.ellipse(-15, -2, 16, 7.5, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(17, -2, 16, 7.5, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

    // Tronco esguio proporcional (`torsoW = 76 px` vs cabeça `~80 px`)
    ctx.save();
    ctx.translate(0, -90 + breath);
    roundRectPath(ctx, -38, -98, 76, 102, 22);
    ctx.fillStyle = '#33445C';
    ctx.fill();
    ctx.stroke();

    // Cabeça expressiva em 3/4 (muda de `calm` olhando pra fora -> `uneasy` quando o holofote aponta pra dentro!)
    ctx.save();
    ctx.translate(1, -134 + breath * 0.4);
    ctx.scale(0.88, 0.88);
    drawExpressiveHead(ctx, {
      facing: 1,
      viewAngle: 'threeQuarter',
      t,
      seed: 207,
      skin: '#E2BA9B',
      skinShade: '#BA9072',
      irisColor: '#486F98',
      hairColor: '#25242B',
      hairStyle: 'shortSidePart',
      expression: inv > 0.55 ? 'uneasy' : 'calm',
      gazeX: lerp(0.75, 0.05, inv),
      gazeY: lerp(-0.08, 0.18, inv),
      lw: 3.0,
    });
    ctx.restore();

    // Gola limpa sobre a base do pescoço
    ctx.beginPath();
    ctx.moveTo(-17, -96);
    ctx.quadraticCurveTo(1, -84, 19, -96);
    ctx.lineTo(15, -104);
    ctx.quadraticCurveTo(1, -94, -13, -104);
    ctx.closePath();
    ctx.fillStyle = DMN.cream;
    ctx.fill();
    ctx.stroke();

    // Braços esguios (relaxados ao lado -> mão esquerda sobe levemente ao peito/tensão quando holofote vira pra dentro!)
    ctx.strokeStyle = RIG_INK;
    ctx.lineWidth = 19;
    ctx.beginPath();
    ctx.moveTo(-34, -80); ctx.quadraticCurveTo(-48, -36, -38, 4);
    ctx.moveTo(34, -80); ctx.quadraticCurveTo(48, -36, lerp(42, 14, inv), lerp(4, -30, inv));
    ctx.stroke();
    ctx.strokeStyle = '#3B4F6B';
    ctx.lineWidth = 14;
    ctx.stroke();
    ctx.fillStyle = '#E2BA9B';
    ctx.strokeStyle = RIG_INK;
    ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.arc(-38, 6, 8, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.arc(lerp(42, 14, inv), lerp(6, -30, inv), 8, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

    // Filamentos DMN acendendo sutilmente no crânio assim que o holofote aponta para dentro!
    if (inv > 0.35) {
      const dmnA = clamp01((inv - 0.35) / 0.65);
      drawDMNCorticalWeb(ctx, 2, -158, 0.54, t, dmnA);
    }

    ctx.restore(); // fim tronco
    ctx.restore(); // fim personagem

    ctx.restore();
  }

  if (drawFg) {
    ctx.save();
    // Poeira fina iluminada cruzando o feixe do holofote
    const rng = createRng('spotlight_dust');
    for (let i = 0; i < 18; i++) {
      const px = w * 0.16 + rng() * w * 0.72;
      const py = (70 + rng() * 440 + t * (6 + rng() * 7)) % 460 + 50;
      ctx.fillStyle = `rgba(${DMN.iceGlow}, ${(0.14 + rng() * 0.18).toFixed(3)})`;
      ctx.beginPath(); ctx.arc(px + Math.sin(t + i) * 6, py, 1.3 + rng() * 1.6, 0, Math.PI * 2); ctx.fill();
    }
    drawVignette(ctx, w, h, '7, 10, 17', 0.46);
    ctx.restore();
  }
}
