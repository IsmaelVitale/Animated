/**
 * library/props/vl01-ato2c-compass.js
 * RODADA 2 DO BLOCO 4 (Ato 2C — 297.55 s a 324.40 s): O Custo Silencioso, a Bússola e o Re-hook 4.
 * - drawSilentCostIdeasScene: circuito interno digerindo vivências e conectando ideias novas em constelação azul-gelo
 * - drawWrongPathRunnerScene: personagem articulado esguio correndo em linha reta preso à tela enquanto ignora desvio
 * - drawSpinningCompassInsert: inserto macro tátil de bússola metálica girando sem norte e travando em "bússola."
 * - drawRehook4HiddenTurnScene: Re-hook 4 preparando a metáfora da água turva do Ato 3 ("virada escondida nos 15 minutos")
 *
 * Regras rigorosas aplicadas:
 * - 100% sobre `library/characters/editorial-rig.js` (proporção esguia `torsoW ≈ headW`, 2 olhos expressivos,
 *   ZERO coleira preta, ZERO boneco de placa de banheiro).
 * - Sem antecipar o âmbar quente saturado dos Atos 3 e 4; vermelho-sinal `#E0483E` apenas no ponto da tela/ponta da agulha.
 * - 3 camadas reais (`layer: 'all' | 'bg' | 'mid' | 'fg'`), `t` contínuo e zona inferior (`yRatio 0.89`) livre.
 */

import { roundRectPath } from '../../engine/postfx/masks-and-lights.js';
import { idleBreath } from '../../engine/core/easing.js';
import { createRng } from '../../engine/core/timeline.js';
import { VL01_PALETTE } from '../environments/vl01-experiment-room.js';
import {
  RIG_INK,
  drawExpressiveHead,
  drawExpressiveWalking,
} from '../characters/editorial-rig.js';

const COMP = {
  bgDeep: '#0D111A',
  bgMid: '#151D2C',
  iceCore: '#ECF6FF',
  iceBright: '#8EC5FC',
  iceGlow: '142, 197, 252',
  cream: '#E9E4D8',
  brassDark: '#4D4438',
  brassMid: '#786A54',
  brassLight: '#A39276',
};

function clamp01(v) {
  return Math.max(0, Math.min(1, v));
}

function lerp(a, b, t) {
  return a + (b - a) * t;
}

function drawVignette(ctx, w, h, rgb = '7, 10, 17', strength = 0.46) {
  const vig = ctx.createRadialGradient(w * 0.5, h * 0.45, w * 0.25, w * 0.5, h * 0.5, w * 0.74);
  vig.addColorStop(0, `rgba(${rgb}, 0)`);
  vig.addColorStop(1, `rgba(${rgb}, ${strength.toFixed(3)})`);
  ctx.fillStyle = vig;
  ctx.fillRect(-120, -80, w + 240, h + 160);
}

// ============================================================================
// 1. A2C_11 & A2C_12 — CUSTO SILENCIOSO: DIGERINDO VIVÊNCIAS E CONECTANDO IDEIAS
// ============================================================================
export function drawSilentCostIdeasScene(ctx, w, h, t, {
  layer = 'all',
  ideaProgress = 0.5, // 0..1 conexões entre memórias e ideias novas se acendendo!
} = {}) {
  const drawBg = layer === 'all' || layer === 'bg';
  const drawMid = layer === 'all' || layer === 'mid';
  const drawFg = layer === 'all' || layer === 'fg';
  const ip = clamp01(ideaProgress);

  if (drawBg) {
    ctx.save();
    const bgGrad = ctx.createRadialGradient(w * 0.48, h * 0.42, 30, w * 0.50, h * 0.46, w * 0.75);
    bgGrad.addColorStop(0, '#1B263B');
    bgGrad.addColorStop(0.55, '#111725');
    bgGrad.addColorStop(1, '#090C14');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(-120, -80, w + 240, h + 160);

    // Anéis sutis de bússola/constelação ao fundo
    ctx.strokeStyle = 'rgba(142, 197, 252, 0.07)';
    ctx.lineWidth = 1.5;
    for (const r of [160, 260, 360]) {
      ctx.beginPath(); ctx.arc(w * 0.52, h * 0.40, r, 0, Math.PI * 2); ctx.stroke();
    }
    ctx.restore();
  }

  if (drawMid) {
    ctx.save();
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';

    const breath = (idleBreath(t, 3.4) - 0.5) * 2.4;

    // ---- 1. CONSTELAÇÃO DE MEMÓRIAS & IDEIAS CONECTANDO-SE EM PONTES LUMINOSAS ----
    const nodes = [
      { x: w * 0.16, y: 186, r: 22, kind: 'memory' },
      { x: w * 0.28, y: 112, r: 18, kind: 'spark' },
      { x: w * 0.45, y: 94, r: 24, kind: 'idea' },
      { x: w * 0.68, y: 136, r: 26, kind: 'idea' },
      { x: w * 0.83, y: 212, r: 22, kind: 'path' },
      { x: w * 0.74, y: 344, r: 24, kind: 'memory' },
      { x: w * 0.56, y: 248, r: 20, kind: 'spark' },
      { x: w * 0.21, y: 346, r: 20, kind: 'path' },
    ];
    const links = [
      [0, 1], [1, 2], [2, 3], [3, 4], [2, 6], [6, 3], [6, 5], [5, 4], [0, 7], [7, 6],
    ];

    // Pontes luminosas desenhando-se progressivamente
    for (let i = 0; i < links.length; i++) {
      const [ai, bi] = links[i];
      const a = nodes[ai];
      const b = nodes[bi];
      const lp = clamp01((ip - i * 0.06) / 0.42);
      if (lp <= 0.01) continue;

      const ax = a.x + Math.sin(t * 0.9 + ai) * 4;
      const ay = a.y + Math.cos(t * 0.8 + ai) * 4;
      const bx = b.x + Math.sin(t * 0.9 + bi) * 4;
      const by = b.y + Math.cos(t * 0.8 + bi) * 4;

      ctx.strokeStyle = `rgba(${COMP.iceGlow}, ${(0.52 * lp).toFixed(3)})`;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(ax, ay);
      ctx.lineTo(lerp(ax, bx, lp), lerp(ay, by, lp));
      ctx.stroke();

      if (lp > 0.7) {
        const sp = (t * 0.85 + i * 0.23) % 1;
        ctx.fillStyle = COMP.iceCore;
        ctx.beginPath();
        ctx.arc(lerp(ax, bx, sp), lerp(ay, by, sp), 2.8, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Nós estilizados da constelação mental
    for (let i = 0; i < nodes.length; i++) {
      const nd = nodes[i];
      const np = clamp01((ip - i * 0.05) / 0.35);
      if (np <= 0.02) continue;
      const nx = nd.x + Math.sin(t * 0.9 + i) * 4;
      const ny = nd.y + Math.cos(t * 0.8 + i) * 4;

      const halo = ctx.createRadialGradient(nx, ny, 4, nx, ny, nd.r * 2.2);
      halo.addColorStop(0, `rgba(${COMP.iceGlow}, ${(0.32 * np).toFixed(3)})`);
      halo.addColorStop(1, `rgba(${COMP.iceGlow}, 0)`);
      ctx.fillStyle = halo;
      ctx.beginPath(); ctx.arc(nx, ny, nd.r * 2.2, 0, Math.PI * 2); ctx.fill();

      ctx.fillStyle = '#19253A';
      ctx.strokeStyle = `rgba(196, 224, 250, ${(0.82 * np).toFixed(3)})`;
      ctx.lineWidth = 2.2;
      ctx.beginPath(); ctx.arc(nx, ny, nd.r, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

      // Micro-símbolo interno limpo (estrela de ideia, moldura de memória ou seta de rumo)
      ctx.strokeStyle = COMP.iceCore;
      ctx.lineWidth = 1.8;
      if (nd.kind === 'idea' || nd.kind === 'spark') {
        ctx.beginPath();
        ctx.moveTo(nx, ny - 8); ctx.lineTo(nx, ny + 8);
        ctx.moveTo(nx - 8, ny); ctx.lineTo(nx + 8, ny);
        ctx.stroke();
      } else if (nd.kind === 'memory') {
        ctx.strokeRect(nx - 7, ny - 6, 14, 12);
      } else {
        ctx.beginPath();
        ctx.moveTo(nx - 6, ny + 4); ctx.lineTo(nx + 6, ny - 4);
        ctx.moveTo(nx + 1, ny - 5); ctx.lineTo(nx + 6, ny - 4); ctx.lineTo(nx + 5, ny + 1);
        ctx.stroke();
      }
    }

    // ---- 2. PERSONAGEM EXPRESSIVO ESGUIO EM 3/4 NO CENTRO-ESQUERDA ----
    ctx.save();
    ctx.translate(w * 0.39, h * 0.56 + breath);

    roundRectPath(ctx, -84, 48, 168, 200, 40);
    ctx.fillStyle = '#2B3A52';
    ctx.fill();
    ctx.strokeStyle = RIG_INK;
    ctx.lineWidth = 3.2;
    ctx.stroke();

    ctx.save();
    ctx.translate(0, -48);
    ctx.scale(1.82, 1.82);
    drawExpressiveHead(ctx, {
      facing: 1,
      viewAngle: 'threeQuarter',
      t,
      seed: 311,
      skin: '#E2BA9B',
      skinShade: '#BA9072',
      irisColor: '#4A749E',
      hairColor: '#26242C',
      hairStyle: 'shortSidePart',
      expression: 'reflective',
      gazeX: 0.42,
      gazeY: -0.28, // olhando para cima-direita para as ideias se conectando!
      lw: 1.65,
    });
    ctx.restore();

    ctx.beginPath();
    ctx.moveTo(-38, 50); ctx.quadraticCurveTo(0, 74, 38, 50);
    ctx.lineTo(32, 38); ctx.quadraticCurveTo(0, 58, -32, 38);
    ctx.closePath();
    ctx.fillStyle = COMP.cream;
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    ctx.restore();
  }

  if (drawFg) {
    ctx.save();
    const rng = createRng('ideas_constellation_dust');
    for (let i = 0; i < 16; i++) {
      const px = rng() * w;
      const py = (rng() * h * 0.78 - t * (6 + rng() * 8) + 800) % (h * 0.78);
      ctx.fillStyle = `rgba(${COMP.iceGlow}, ${(0.16 + rng() * 0.18).toFixed(3)})`;
      ctx.beginPath(); ctx.arc(px + Math.sin(t + i) * 7, py, 1.4 + rng() * 1.6, 0, Math.PI * 2); ctx.fill();
    }
    drawVignette(ctx, w, h, '7, 10, 17', 0.46);
    ctx.restore();
  }
}

// ============================================================================
// 2. A2C_13 — CORRENDO EM LINHA RETA NUM CAMINHO SEM SENTIDO (306.00 – 312.10)
// ============================================================================
export function drawWrongPathRunnerScene(ctx, w, h, t, {
  layer = 'all',
  runProgress = 0.5,
} = {}) {
  const drawBg = layer === 'all' || layer === 'bg';
  const drawMid = layer === 'all' || layer === 'mid';
  const drawFg = layer === 'all' || layer === 'fg';

  const groundY = h * 0.71;

  if (drawBg) {
    ctx.save();
    // Céu cinza-ardósia noturno + horizonte infinito em linha reta
    const skyGrad = ctx.createLinearGradient(0, 0, 0, groundY);
    skyGrad.addColorStop(0, '#0E131F');
    skyGrad.addColorStop(0.65, '#192234');
    skyGrad.addColorStop(1, '#243046');
    ctx.fillStyle = skyGrad;
    ctx.fillRect(-120, -80, w + 240, groundY + 80);

    // Fileira repetitiva de postes/colunas passando rápido para a esquerda (sensação de esteira sem fim!)
    const scrollX = (t * 165) % 240;
    for (let x = -scrollX - 120; x < w + 260; x += 240) {
      ctx.fillStyle = '#182030';
      ctx.fillRect(x, 120, 18, groundY - 120);
      // Topo de poste frio
      ctx.fillStyle = 'rgba(182, 210, 240, 0.24)';
      ctx.beginPath(); ctx.arc(x + 9, 120, 10, 0, Math.PI * 2); ctx.fill();
      const lg = ctx.createRadialGradient(x + 9, 124, 4, x + 9, 148, 120);
      lg.addColorStop(0, 'rgba(182, 210, 240, 0.14)');
      lg.addColorStop(1, 'rgba(182, 210, 240, 0)');
      ctx.fillStyle = lg;
      ctx.beginPath(); ctx.arc(x + 9, 148, 120, 0, Math.PI * 2); ctx.fill();
    }

    // Placa/bifurcação lateral discreta que passa atrás despercebida (caminho alternativo ignorado!)
    const turnX = lerp(w * 0.78, w * 0.14, clamp01(runProgress));
    ctx.save();
    ctx.globalAlpha = 0.55;
    ctx.fillStyle = '#2A364C';
    ctx.strokeStyle = RIG_INK;
    ctx.lineWidth = 2.4;
    ctx.fillRect(turnX - 5, groundY - 154, 10, 154);
    ctx.strokeRect(turnX - 5, groundY - 154, 10, 154);
    // Seta apontando para cima-esquerda (outra direção)
    ctx.beginPath();
    ctx.moveTo(turnX - 56, groundY - 142);
    ctx.lineTo(turnX + 18, groundY - 142);
    ctx.lineTo(turnX + 18, groundY - 116);
    ctx.lineTo(turnX - 56, groundY - 116);
    ctx.lineTo(turnX - 74, groundY - 129);
    ctx.closePath();
    ctx.fillStyle = '#3B4E6B';
    ctx.fill(); ctx.stroke();
    ctx.restore();

    // Pista reta contínua com faixas passando rapidamente
    ctx.fillStyle = '#151B27';
    ctx.fillRect(-120, groundY, w + 240, h - groundY + 120);
    ctx.strokeStyle = 'rgba(142, 197, 252, 0.22)';
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(-120, groundY); ctx.lineTo(w + 120, groundY); ctx.stroke();

    const dashScroll = (t * 260) % 120;
    ctx.fillStyle = 'rgba(202, 218, 238, 0.24)';
    for (let dx = -dashScroll - 80; dx < w + 160; dx += 120) {
      roundRectPath(ctx, dx, groundY + 34, 62, 6, 3);
      ctx.fill();
    }
    ctx.restore();
  }

  if (drawMid) {
    ctx.save();
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';

    // Personagem humano esguio articulado correndo rápido em linha reta (`drawExpressiveWalking` em cadência rápida!)
    const runnerX = w * 0.48 + Math.sin(t * 1.4) * 14;
    drawExpressiveWalking(ctx, runnerX, groundY + 18, t * 8.2, {
      scale: 1.24,
      facing: 1,
      viewAngle: 'threeQuarter',
      shirtColor: '#354862',
      shirtDark: '#263549',
      pantsColor: '#252F40',
      pantsDark: '#1A2230',
    });

    // Pequena bússola translúcida girando descontrolada acima/atrás dele (antecipando o corte da bússola!)
    const cx = runnerX + 195;
    const cy = 228 + Math.sin(t * 2.2) * 6;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.globalAlpha = 0.65;
    ctx.fillStyle = 'rgba(18, 25, 38, 0.78)';
    ctx.strokeStyle = 'rgba(182, 210, 240, 0.65)';
    ctx.lineWidth = 2.6;
    ctx.beginPath(); ctx.arc(0, 0, 48, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.rotate(t * 7.5 + Math.sin(t * 4) * 1.4);
    ctx.fillStyle = VL01_PALETTE.signalRed;
    ctx.beginPath(); ctx.moveTo(0, -34); ctx.lineTo(7, 0); ctx.lineTo(-7, 0); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#C8D6E8';
    ctx.beginPath(); ctx.moveTo(0, 34); ctx.lineTo(7, 0); ctx.lineTo(-7, 0); ctx.closePath(); ctx.fill();
    ctx.restore();

    ctx.restore();
  }

  if (drawFg) {
    ctx.save();
    // Linhas sutis de velocidade + pilares desfocados passando em primeiro plano (paralaxe forte)
    const fgScroll = (t * 420) % 920;
    ctx.fillStyle = 'rgba(8, 11, 18, 0.62)';
    ctx.fillRect(w - fgScroll, -60, 46, h + 120);
    drawVignette(ctx, w, h, '7, 10, 17', 0.48);
    ctx.restore();
  }
}

// ============================================================================
// 3. A2C_14 — INSERTO MACRO: BÚSSOLA GIRANDO SEM NORTE E TRAVANDO ("Bloqueia a própria bússola.")
// ============================================================================
export function drawSpinningCompassInsert(ctx, w, h, t, {
  layer = 'all',
  lockProgress = 0, // 0 = agulha girando perdida sem norte | 1 = trava seca no golpe de "bússola."!
} = {}) {
  const drawBg = layer === 'all' || layer === 'bg';
  const drawMid = layer === 'all' || layer === 'mid';
  const drawFg = layer === 'all' || layer === 'fg';
  const lp = clamp01(lockProgress);

  if (drawBg) {
    ctx.save();
    // Mesa/mapa topográfico escuro em azul-ardósia com curvas de nível finas
    const bgGrad = ctx.createRadialGradient(w * 0.5, h * 0.46, 40, w * 0.5, h * 0.48, w * 0.72);
    bgGrad.addColorStop(0, '#1C2536');
    bgGrad.addColorStop(0.55, '#121824');
    bgGrad.addColorStop(1, '#090C13');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(-120, -80, w + 240, h + 160);

    // Curvas topográficas / rotas sutis no mapa
    ctx.strokeStyle = 'rgba(142, 197, 252, 0.08)';
    ctx.lineWidth = 1.6;
    for (let i = 0; i < 6; i++) {
      ctx.beginPath();
      ctx.ellipse(w * 0.5 + (i - 2.5) * 42, h * 0.48 + (i % 2) * 24, 240 + i * 76, 150 + i * 48, 0.25, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.restore();
  }

  if (drawMid) {
    ctx.save();
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';

    const cx = w * 0.50;
    const cy = h * 0.44;
    const R = 196;

    // Sombra realista da bússola sobre o mapa
    ctx.fillStyle = 'rgba(5, 8, 14, 0.55)';
    ctx.beginPath(); ctx.ellipse(cx + 12, cy + 20, R + 18, R + 12, 0, 0, Math.PI * 2); ctx.fill();

    // Argola metálica superior de bolso
    ctx.strokeStyle = COMP.brassMid;
    ctx.lineWidth = 12;
    ctx.beginPath(); ctx.arc(cx, cy - R - 26, 26, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = RIG_INK;
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(cx, cy - R - 26, 32, 0, Math.PI * 2); ctx.stroke();

    // Aro externo metálico (latão escovado fosco + aço)
    const bezelGrad = ctx.createLinearGradient(cx - R, cy - R, cx + R, cy + R);
    bezelGrad.addColorStop(0, COMP.brassLight);
    bezelGrad.addColorStop(0.45, COMP.brassMid);
    bezelGrad.addColorStop(1, COMP.brassDark);
    ctx.fillStyle = bezelGrad;
    ctx.beginPath(); ctx.arc(cx, cy, R + 18, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = RIG_INK;
    ctx.lineWidth = 3.6;
    ctx.stroke();

    // Mostrador interno papel creme #E9E4D8 com rosa dos ventos clássica
    ctx.fillStyle = COMP.cream;
    ctx.beginPath(); ctx.arc(cx, cy, R - 4, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = RIG_INK;
    ctx.lineWidth = 2.8;
    ctx.stroke();

    // Graduação de graus na borda
    for (let i = 0; i < 36; i++) {
      const a = (i / 36) * Math.PI * 2;
      const major = i % 9 === 0;
      const med = i % 3 === 0;
      ctx.strokeStyle = major ? '#1E2430' : 'rgba(38, 41, 48, 0.45)';
      ctx.lineWidth = major ? 3.2 : (med ? 2.0 : 1.2);
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(a) * (R - (major ? 26 : med ? 19 : 14)), cy + Math.sin(a) * (R - (major ? 26 : med ? 19 : 14)));
      ctx.lineTo(cx + Math.cos(a) * (R - 6), cy + Math.sin(a) * (R - 6));
      ctx.stroke();
    }

    // Estrela da rosa dos ventos ao centro
    ctx.save();
    ctx.translate(cx, cy);
    for (let k = 0; k < 4; k++) {
      ctx.rotate(Math.PI * 0.5);
      ctx.fillStyle = '#2B3445';
      ctx.beginPath(); ctx.moveTo(0, -104); ctx.lineTo(14, -14); ctx.lineTo(0, 0); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#B8B0A0';
      ctx.beginPath(); ctx.moveTo(0, -104); ctx.lineTo(-14, -14); ctx.lineTo(0, 0); ctx.closePath(); ctx.fill();
    }
    ctx.restore();

    // Pontos cardeais nítidos (N / S / L / O)
    ctx.fillStyle = '#1E2430';
    ctx.font = '800 28px Georgia, "Times New Roman", serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('N', cx, cy - R + 48);
    ctx.fillText('S', cx, cy + R - 46);
    ctx.fillText('L', cx + R - 46, cy + 2);
    ctx.fillText('O', cx - R + 46, cy + 2);
    ctx.textBaseline = 'alphabetic';

    // ---- AGULHA DA BÚSSOLA: GIRA PERDIDA SEM NORTE E TRAVA SECA EM `lockProgress -> 1`! ----
    const spinAngle = t * 9.5 + Math.sin(t * 3.7) * 2.4;
    const lockedAngle = 2.38 + Math.sin(t * 28) * 0.04 * (1 - lp); // trava torta longe do Norte!
    const needleAngle = lerp(spinAngle, lockedAngle, lp);

    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(needleAngle);

    // Sombra da agulha no mostrador
    ctx.fillStyle = 'rgba(20, 18, 16, 0.24)';
    ctx.beginPath();
    ctx.moveTo(4, -138); ctx.lineTo(16, 4); ctx.lineTo(4, 138); ctx.lineTo(-8, 4); ctx.closePath();
    ctx.fill();

    // Metade Norte da agulha em VERMELHO-SINAL #E0483E
    ctx.beginPath();
    ctx.moveTo(0, -138); ctx.lineTo(14, 0); ctx.lineTo(-14, 0); ctx.closePath();
    ctx.fillStyle = VL01_PALETTE.signalRed;
    ctx.fill();
    ctx.strokeStyle = RIG_INK;
    ctx.lineWidth = 2.4;
    ctx.stroke();

    // Metade Sul da agulha em aço grafite
    ctx.beginPath();
    ctx.moveTo(0, 138); ctx.lineTo(14, 0); ctx.lineTo(-14, 0); ctx.closePath();
    ctx.fillStyle = '#303B4D';
    ctx.fill();
    ctx.stroke();

    // Pino central metálico
    ctx.fillStyle = COMP.brassLight;
    ctx.beginPath(); ctx.arc(0, 0, 12, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.restore();

    // Reflexo diagonal sutil de vidro abobadado
    ctx.save();
    ctx.beginPath(); ctx.arc(cx, cy, R - 5, 0, Math.PI * 2); ctx.clip();
    ctx.fillStyle = 'rgba(255, 255, 255, 0.14)';
    ctx.beginPath();
    ctx.moveTo(cx - R, cy - 30); ctx.lineTo(cx + 20, cy - R);
    ctx.lineTo(cx + 84, cy - R); ctx.lineTo(cx - R, cy + 36);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    ctx.restore();
  }

  if (drawFg) {
    ctx.save();
    drawVignette(ctx, w, h, '7, 10, 17', 0.48);
    ctx.restore();
  }
}

// ============================================================================
// 4. A2C_15 — RE-HOOK 4: "existe uma virada escondida naqueles 15 minutos..."
//    (Ponte visual direta para a água turva do Ato 3!)
// ============================================================================
export function drawRehook4HiddenTurnScene(ctx, w, h, t, {
  layer = 'all',
  revealProgress = 0,
} = {}) {
  const drawBg = layer === 'all' || layer === 'bg';
  const drawMid = layer === 'all' || layer === 'mid';
  const drawFg = layer === 'all' || layer === 'fg';
  const rp = clamp01(revealProgress);

  if (drawBg) {
    ctx.save();
    const bgGrad = ctx.createRadialGradient(w * 0.62, h * 0.44, 30, w * 0.5, h * 0.48, w * 0.74);
    bgGrad.addColorStop(0, '#1B273B');
    bgGrad.addColorStop(0.58, '#111826');
    bgGrad.addColorStop(1, '#090C14');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(-120, -80, w + 240, h + 160);
    ctx.restore();
  }

  if (drawMid) {
    ctx.save();
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    const breath = (idleBreath(t, 3.4) - 0.5) * 2.4;

    // ---- 1. PERSONAGEM EXPRESSIVO ESGUIO EM 3/4 À ESQUERDA OLHANDO PARA O RECIPIENTE DE ÁGUA ----
    ctx.save();
    ctx.translate(w * 0.28, h * 0.54 + breath);

    roundRectPath(ctx, -86, 48, 172, 206, 42);
    ctx.fillStyle = '#2A384F';
    ctx.fill();
    ctx.strokeStyle = RIG_INK;
    ctx.lineWidth = 3.2;
    ctx.stroke();

    ctx.save();
    ctx.translate(2, -48);
    ctx.scale(1.86, 1.86);
    drawExpressiveHead(ctx, {
      facing: 1,
      viewAngle: 'threeQuarter',
      t,
      seed: 315,
      skin: '#E2BA9B',
      skinShade: '#BA9072',
      irisColor: '#4B76A2',
      hairColor: '#26242C',
      hairStyle: 'shortSidePart',
      expression: rp > 0.5 ? 'reflective' : 'neutral',
      gazeX: 0.72,
      gazeY: 0.04,
      lw: 1.60,
    });
    ctx.restore();

    ctx.beginPath();
    ctx.moveTo(-38, 50); ctx.quadraticCurveTo(2, 74, 40, 50);
    ctx.lineTo(34, 38); ctx.quadraticCurveTo(2, 58, -32, 38);
    ctx.closePath();
    ctx.fillStyle = COMP.cream;
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    // ---- 2. RECIPIENTE DE VIDRO COM ÁGUA AGITADA / PARTÍCULAS EM SUSPENSÃO (PRELÚDIO DO ATO 3!) ----
    const gx = w * 0.65;
    const gy = h * 0.44;
    const gw = 330;
    const gh = 330;

    // Halo frio atravessando o vidro
    const wGlow = ctx.createRadialGradient(gx, gy, 20, gx, gy, 260);
    wGlow.addColorStop(0, `rgba(${COMP.iceGlow}, ${(0.28 * (0.4 + 0.6 * rp)).toFixed(3)})`);
    wGlow.addColorStop(1, `rgba(${COMP.iceGlow}, 0)`);
    ctx.fillStyle = wGlow;
    ctx.beginPath(); ctx.arc(gx, gy, 260, 0, Math.PI * 2); ctx.fill();

    // Corpo do recipiente de vidro + água turva girando
    ctx.save();
    roundRectPath(ctx, gx - gw * 0.5, gy - gh * 0.5, gw, gh, 22);
    ctx.fillStyle = '#142033';
    ctx.fill();
    ctx.clip();

    // Superfície ondulada da água
    const waterTop = gy - gh * 0.24;
    ctx.beginPath();
    ctx.moveTo(gx - gw * 0.5, gy + gh * 0.5);
    ctx.lineTo(gx - gw * 0.5, waterTop);
    for (let x = -gw * 0.5; x <= gw * 0.5; x += 14) {
      const wy = waterTop + Math.sin(x * 0.04 + t * 3.6) * 7;
      ctx.lineTo(gx + x, wy);
    }
    ctx.lineTo(gx + gw * 0.5, gy + gh * 0.5);
    ctx.closePath();
    const watGrad = ctx.createLinearGradient(gx, waterTop, gx, gy + gh * 0.5);
    watGrad.addColorStop(0, 'rgba(104, 158, 214, 0.46)');
    watGrad.addColorStop(0.55, 'rgba(54, 92, 138, 0.56)');
    watGrad.addColorStop(1, 'rgba(28, 48, 76, 0.75)');
    ctx.fillStyle = watGrad;
    ctx.fill();

    // Partículas turvas rodopiando em suspensão (preparando a decantação do Ato 3!)
    const rng = createRng('rehook4_water_swirl');
    for (let i = 0; i < 42; i++) {
      const ang = t * (0.7 + (i % 4) * 0.28) + i * 0.9;
      const radX = 24 + rng() * 116;
      const radY = 18 + rng() * 88;
      const px = gx + Math.cos(ang) * radX;
      const py = gy + 26 + Math.sin(ang * 1.1) * radY;
      const r = 2.0 + rng() * 3.4;
      ctx.fillStyle = `rgba(210, 226, 244, ${(0.22 + rng() * 0.36).toFixed(3)})`;
      ctx.beginPath(); ctx.arc(px, py, r, 0, Math.PI * 2); ctx.fill();
    }

    // Marcação discreta "15:00" refletida no vidro
    ctx.fillStyle = `rgba(233, 228, 216, ${(0.30 * rp).toFixed(3)})`;
    ctx.font = '800 28px "Segoe UI", Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('15:00', gx, gy - gh * 0.32);

    // Reflexos verticais de vidro
    ctx.fillStyle = 'rgba(255, 255, 255, 0.08)';
    ctx.fillRect(gx - gw * 0.5 + 18, gy - gh * 0.5 + 16, 16, gh - 32);
    ctx.restore();

    roundRectPath(ctx, gx - gw * 0.5, gy - gh * 0.5, gw, gh, 22);
    ctx.strokeStyle = 'rgba(182, 212, 242, 0.52)';
    ctx.lineWidth = 3.2;
    ctx.stroke();

    ctx.restore();
  }

  if (drawFg) {
    ctx.save();
    drawVignette(ctx, w, h, '7, 10, 17', 0.48);
    ctx.restore();
  }
}
