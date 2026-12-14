/**
 * library/props/vl01-ato2b-room-noise.js
 * RODADA 2 DO BLOCO 3 (Ato 2B — segunda metade + inserto EEG + Re-hook 3):
 * - drawEegSlowdownInsert: close dedicado na onda EEG desacelerando (complemento de A2B_02)
 * - drawRoomNotEmptyScene: o quarto silencioso que deixa de parecer vazio (rig esguio sentado de frente + sombras vivas)
 * - drawMentalClutterShadowsScene: futuros possíveis (portas entreabertas), decisões adiadas (relógios) e conversas adiadas (balões sem texto)
 * - drawBoredomNoiseConvergeScene: o tédio real — convergência opressiva de tudo que ficou no silencioso falando ao mesmo tempo
 * - drawLabToPocketBridgeScene: transição do laboratório frio para o bolso cotidiano
 * - drawPocketRedButtonRehook3: close tátil de mão/bolso revelando o "botão" moderno (celular) pulsando em VERMELHO-SINAL #E0483E
 *
 * Regras rigorosas aplicadas:
 * - Usa exclusivamente `library/characters/editorial-rig.js` (proporção esguia `torsoW ≈ headW`, 2 olhos expressivos,
 *   golas sobre a base do pescoço, ZERO coleira preta, coerência Móvel × Pose, ZERO boneco de placa de banheiro).
 * - Vermelho-sinal `#E0483E` usado EXCLUSIVAMENTE em `drawPocketRedButtonRehook3` (único vermelho de todo o Ato 2B!).
 * - Zero âmbar saturado dos Atos 3–4; 3 camadas reais (`bg`/`mid`/`fg`), `t` contínuo e zona inferior (`yRatio 0.89`) livre.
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
} from '../characters/editorial-rig.js';

const NOIS = {
  bgDeep: '#0D111A',
  bgMid: '#161E2E',
  bgSlate: '#202B40',
  wallDark: '#1A2130',
  wallMid: '#242E42',
  floorDark: '#121824',
  floorMid: '#1C2434',
  iceCore: '#EBF5FF',
  iceBright: '#8EC5FC',
  iceGlow: '142, 197, 252',
  mist: '176, 198, 224',
  cream: '#E9E4D8',
};

function clamp01(v) {
  return Math.max(0, Math.min(1, v));
}

function lerp(a, b, t) {
  return a + (b - a) * t;
}

function drawVignette(ctx, w, h, rgb = '7, 10, 17', strength = 0.48) {
  const vig = ctx.createRadialGradient(w * 0.5, h * 0.45, w * 0.24, w * 0.5, h * 0.5, w * 0.74);
  vig.addColorStop(0, `rgba(${rgb}, 0)`);
  vig.addColorStop(1, `rgba(${rgb}, ${strength.toFixed(3)})`);
  ctx.fillStyle = vig;
  ctx.fillRect(-120, -80, w + 240, h + 160);
}

/**
 * Helper: relógio fantasma translúcido com ponteiros rodando em tempo irregular (pressão do tempo / decisões adiadas).
 */
function drawGhostClock(ctx, x, y, r, t, alpha = 0.42, speed = 1.0) {
  if (alpha <= 0.01) return;
  ctx.save();
  ctx.translate(x, y);
  ctx.globalAlpha = alpha;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  // Halo suave atrás do mostrador
  const g = ctx.createRadialGradient(0, 0, r * 0.2, 0, 0, r * 1.35);
  g.addColorStop(0, `rgba(${NOIS.iceGlow}, 0.20)`);
  g.addColorStop(1, `rgba(${NOIS.iceGlow}, 0)`);
  ctx.fillStyle = g;
  ctx.beginPath(); ctx.arc(0, 0, r * 1.35, 0, Math.PI * 2); ctx.fill();

  ctx.fillStyle = 'rgba(22, 31, 48, 0.72)';
  ctx.strokeStyle = 'rgba(182, 210, 240, 0.78)';
  ctx.lineWidth = 2.6;
  ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    const major = i % 3 === 0;
    ctx.lineWidth = major ? 2.4 : 1.3;
    ctx.beginPath();
    ctx.moveTo(Math.cos(a) * r * (major ? 0.72 : 0.80), Math.sin(a) * r * (major ? 0.72 : 0.80));
    ctx.lineTo(Math.cos(a) * r * 0.90, Math.sin(a) * r * 0.90);
    ctx.stroke();
  }

  const mAng = t * 1.45 * speed - Math.PI * 0.5;
  const hAng = t * 0.22 * speed - Math.PI * 0.2;
  ctx.strokeStyle = NOIS.iceCore;
  ctx.lineWidth = 3.2;
  ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(hAng) * r * 0.46, Math.sin(hAng) * r * 0.46); ctx.stroke();
  ctx.lineWidth = 2.2;
  ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(mAng) * r * 0.72, Math.sin(mAng) * r * 0.72); ctx.stroke();

  ctx.fillStyle = NOIS.iceCore;
  ctx.beginPath(); ctx.arc(0, 0, 3.8, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

/**
 * Helper: porta entreaberta fantasma em perspectiva com fresta luminosa (futuros possíveis / escolhas adiadas).
 */
function drawGhostAjarDoor(ctx, x, y, dw, dh, openAmt, alpha = 0.36) {
  if (alpha <= 0.01) return;
  ctx.save();
  ctx.translate(x, y);
  ctx.globalAlpha = alpha;
  ctx.lineJoin = 'round';

  // Fresta de luz fria vazando da porta entreaberta
  const glow = ctx.createLinearGradient(dw * 0.4, 0, dw * 1.1, dh * 0.6);
  glow.addColorStop(0, `rgba(${NOIS.iceGlow}, 0.42)`);
  glow.addColorStop(1, `rgba(${NOIS.iceGlow}, 0)`);
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, dw, dh);

  // Moldura do batente
  ctx.strokeStyle = 'rgba(182, 210, 240, 0.70)';
  ctx.lineWidth = 2.4;
  ctx.strokeRect(0, 0, dw, dh);

  // Folha da porta entreaberta
  const leafW = dw * (1 - clamp01(openAmt) * 0.42);
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(leafW, 10 * openAmt);
  ctx.lineTo(leafW, dh + 8 * openAmt);
  ctx.lineTo(0, dh);
  ctx.closePath();
  ctx.fillStyle = 'rgba(18, 25, 38, 0.86)';
  ctx.fill();
  ctx.stroke();

  // Maçaneta
  ctx.fillStyle = 'rgba(216, 232, 248, 0.75)';
  ctx.beginPath(); ctx.arc(leafW * 0.84, dh * 0.54, 3.4, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

/**
 * Helper: balão de diálogo editorial SEM TEXTO com ondas abstratas de conversa (ruído interno / conversas reabertas).
 */
function drawTextlessSpeechBubble(ctx, x, y, bw, bh, tailDir, t, alpha = 0.46, seed = 1) {
  if (alpha <= 0.01) return;
  ctx.save();
  ctx.translate(x, y);
  ctx.globalAlpha = alpha;
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  const r = 16;
  ctx.beginPath();
  ctx.moveTo(-bw * 0.5 + r, -bh * 0.5);
  ctx.lineTo(bw * 0.5 - r, -bh * 0.5);
  ctx.quadraticCurveTo(bw * 0.5, -bh * 0.5, bw * 0.5, -bh * 0.5 + r);
  ctx.lineTo(bw * 0.5, bh * 0.5 - r);
  ctx.quadraticCurveTo(bw * 0.5, bh * 0.5, bw * 0.5 - r, bh * 0.5);
  // Cauda discreta do balão
  if (tailDir > 0) {
    ctx.lineTo(bw * 0.16, bh * 0.5);
    ctx.lineTo(bw * 0.28, bh * 0.5 + 18);
    ctx.lineTo(bw * 0.02, bh * 0.5);
  } else {
    ctx.lineTo(-bw * 0.02, bh * 0.5);
    ctx.lineTo(-bw * 0.28, bh * 0.5 + 18);
    ctx.lineTo(-bw * 0.16, bh * 0.5);
  }
  ctx.lineTo(-bw * 0.5 + r, bh * 0.5);
  ctx.quadraticCurveTo(-bw * 0.5, bh * 0.5, -bw * 0.5, bh * 0.5 - r);
  ctx.lineTo(-bw * 0.5, -bh * 0.5 + r);
  ctx.quadraticCurveTo(-bw * 0.5, -bh * 0.5, -bw * 0.5 + r, -bh * 0.5);
  ctx.closePath();

  ctx.fillStyle = 'rgba(24, 34, 52, 0.78)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(182, 210, 240, 0.72)';
  ctx.lineWidth = 2.2;
  ctx.stroke();

  // Ondas sonoras sutis dentro do balão (ZERO texto — representa sussurro/fala mental!)
  ctx.strokeStyle = 'rgba(218, 236, 255, 0.58)';
  ctx.lineWidth = 2.0;
  ctx.beginPath();
  const pad = bw * 0.34;
  for (let px = -pad; px <= pad; px += 6) {
    const env = Math.cos((px / pad) * Math.PI * 0.5);
    const py = Math.sin(px * 0.14 + t * (5.2 + (seed % 3)) + seed) * (bh * 0.20) * env;
    if (px === -pad) ctx.moveTo(px, py); else ctx.lineTo(px, py);
  }
  ctx.stroke();

  ctx.restore();
}

// ============================================================================
// 1. A2B_02 — INSERTO DEDICADO: ONDA EEG DESACELERANDO EM REPOUSO (O MITO)
// ============================================================================
export function drawEegSlowdownInsert(ctx, w, h, t, {
  layer = 'all',
  slowProgress = 0.5,
} = {}) {
  const drawBg = layer === 'all' || layer === 'bg';
  const drawMid = layer === 'all' || layer === 'mid';
  const drawFg = layer === 'all' || layer === 'fg';
  const sp = clamp01(slowProgress);

  if (drawBg) {
    ctx.save();
    ctx.fillStyle = '#0A101B';
    ctx.fillRect(-120, -80, w + 240, h + 160);

    // Grade milimetrada nítida de papel/tela EEG em close
    ctx.strokeStyle = 'rgba(142, 197, 252, 0.11)';
    ctx.lineWidth = 1.2;
    for (let x = 0; x < w; x += 48) {
      ctx.beginPath(); ctx.moveTo(x, -40); ctx.lineTo(x, h + 40); ctx.stroke();
    }
    for (let y = 0; y < h; y += 48) {
      ctx.beginPath(); ctx.moveTo(-40, y); ctx.lineTo(w + 40, y); ctx.stroke();
    }
    ctx.restore();
  }

  if (drawMid) {
    ctx.save();
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    const channels = [
      { y: h * 0.28, label: 'CH-1 · FRONTAL', amp: 52 },
      { y: h * 0.48, label: 'CH-2 · PARIETAL', amp: 44 },
      { y: h * 0.68, label: 'CH-3 · OCCIPITAL', amp: 38 },
    ];

    const ampMult = lerp(0.95, 0.10, sp);
    const freqMult = lerp(1.0, 0.28, sp);

    for (let c = 0; c < channels.length; c++) {
      const ch = channels[c];
      ctx.fillStyle = 'rgba(182, 210, 240, 0.55)';
      ctx.font = '700 13px "Segoe UI", Arial, sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText(ch.label, 86, ch.y - 30);

      // Rastro brilhante
      ctx.strokeStyle = `rgba(${NOIS.iceGlow}, ${(0.88 - sp * 0.36).toFixed(3)})`;
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      for (let x = 80; x <= w - 80; x += 6) {
        const u = (x - 80) / (w - 160);
        const decayTail = lerp(1.0, 0.25, u * sp);
        const y = ch.y
          + Math.sin(x * 0.045 * freqMult - t * (5.0 - sp * 3.2) + c * 1.4) * ch.amp * ampMult * decayTail
          + Math.sin(x * 0.11 * freqMult - t * (7.8 - sp * 4.5) + c) * (ch.amp * 0.35) * ampMult * decayTail;
        if (x === 80) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      }
      ctx.stroke();

      // Ponto de varredura ativo à direita
      ctx.fillStyle = NOIS.iceCore;
      ctx.beginPath(); ctx.arc(w - 80, ch.y, 4.5, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
  }

  if (drawFg) {
    ctx.save();
    // Reflexo diagonal sutil de vidro CRT + vinheta
    ctx.fillStyle = 'rgba(210, 232, 255, 0.04)';
    ctx.beginPath();
    ctx.moveTo(0, 0); ctx.lineTo(w * 0.42, 0); ctx.lineTo(w * 0.14, h); ctx.lineTo(0, h);
    ctx.closePath();
    ctx.fill();
    drawVignette(ctx, w, h, '6, 9, 16', 0.52);
    ctx.restore();
  }
}

// ============================================================================
// 2. A2B_09 — O QUARTO DEIXA DE PARECER VAZIO (RIG SENTADO DE FRENTE + SOMBRAS VIVAS)
//    "É aí que o quarto deixa de parecer vazio. A Rede de Modo Padrão puxa memórias antigas,"
// ============================================================================
export function drawRoomNotEmptyScene(ctx, w, h, t, {
  layer = 'all',
  fillProgress = 0,
} = {}) {
  const drawBg = layer === 'all' || layer === 'bg';
  const drawMid = layer === 'all' || layer === 'mid';
  const drawFg = layer === 'all' || layer === 'fg';
  const fp = clamp01(fillProgress);

  const floorY = h * 0.675; // 486 px -> sofá/cama + pés no tapete 100% ACIMA da legenda!

  if (drawBg) {
    ctx.save();
    // Quarto noturno silencioso em azul-ardósia profundo
    const wallGrad = ctx.createLinearGradient(0, 0, 0, floorY);
    wallGrad.addColorStop(0, '#121825');
    wallGrad.addColorStop(0.6, '#1B2436');
    wallGrad.addColorStop(1, '#141B29');
    ctx.fillStyle = wallGrad;
    ctx.fillRect(-120, -80, w + 240, floorY + 80);

    // Rodapé + assoalho em perspectiva
    ctx.fillStyle = '#0F1521';
    ctx.fillRect(-120, floorY - 14, w + 240, 14);
    const flGrad = ctx.createLinearGradient(0, floorY, 0, h + 80);
    flGrad.addColorStop(0, '#1D2638');
    flGrad.addColorStop(1, '#0F141F');
    ctx.fillStyle = flGrad;
    ctx.fillRect(-120, floorY, w + 240, h - floorY + 120);

    ctx.strokeStyle = 'rgba(142, 197, 252, 0.08)';
    ctx.lineWidth = 1.6;
    for (let px = -120; px < w + 180; px += 160) {
      ctx.beginPath(); ctx.moveTo(px, floorY); ctx.lineTo(px + (px - w * 0.5) * 0.36, h + 60); ctx.stroke();
    }

    // Sombras translúcidas brotando nas paredes do quarto "vazio" (portas entreabertas + relógios + fotos de memória!)
    if (fp > 0.04) {
      drawGhostAjarDoor(ctx, w * 0.11, 128, 126, floorY - 128, 0.4 + fp * 0.4, fp * 0.42);
      drawGhostAjarDoor(ctx, w * 0.78, 134, 122, floorY - 134, 0.3 + fp * 0.5, fp * 0.38);

      drawGhostClock(ctx, w * 0.27, 152 + Math.sin(t * 1.1) * 5, 48, t, fp * 0.46, 1.1);
      drawGhostClock(ctx, w * 0.71, 168 + Math.cos(t * 0.9) * 5, 42, t + 2, fp * 0.40, -0.8);

      // Molduras flutuantes de memórias antigas (silhuetas suaves, sem texto)
      ctx.save();
      ctx.globalAlpha = fp * 0.32;
      for (const [fx, fy, fw, fh, rot] of [[w * 0.38, 122, 92, 108, -0.08], [w * 0.58, 114, 98, 112, 0.07]]) {
        ctx.save();
        ctx.translate(fx, fy + Math.sin(t * 0.9 + fx) * 4);
        ctx.rotate(rot);
        roundRectPath(ctx, -fw * 0.5, -fh * 0.5, fw, fh, 5);
        ctx.fillStyle = '#25334C';
        ctx.fill();
        ctx.strokeStyle = 'rgba(182, 210, 240, 0.75)';
        ctx.lineWidth = 2;
        ctx.stroke();
        ctx.fillStyle = 'rgba(142, 197, 252, 0.22)';
        ctx.fillRect(-fw * 0.5 + 10, -fh * 0.5 + 10, fw - 20, fh - 34);
        ctx.restore();
      }
      ctx.restore();
    }

    ctx.restore();
  }

  if (drawMid) {
    ctx.save();
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';

    // Tapete sóbrio central
    ctx.beginPath();
    ctx.moveTo(w * 0.24, floorY + 8);
    ctx.lineTo(w * 0.76, floorY + 8);
    ctx.lineTo(w * 0.81, floorY + 74);
    ctx.lineTo(w * 0.19, floorY + 74);
    ctx.closePath();
    ctx.fillStyle = '#222C3E';
    ctx.fill();
    ctx.strokeStyle = RIG_INK;
    ctx.lineWidth = 2.4;
    ctx.stroke();

    // ---- SOFÁ/BANCO DE QUARTO ORIENTADO DE FRENTE + PERSONAGEM ESGUIO SENTADO DE FRENTE! ----
    const sx = w * 0.35;
    const sy = floorY - 118;
    const sw = 384;
    const seatTopY = sy + 62;

    ctx.fillStyle = 'rgba(6, 9, 16, 0.44)';
    ctx.beginPath(); ctx.ellipse(sx + sw * 0.5, floorY + 26, sw * 0.52, 15, 0, 0, Math.PI * 2); ctx.fill();

    // Encosto + assento do sofá voltado de frente
    roundRectPath(ctx, sx + 12, sy, sw - 24, 74, 15);
    ctx.fillStyle = '#243044';
    ctx.fill();
    ctx.strokeStyle = RIG_INK;
    ctx.lineWidth = 2.8;
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(sx + 16, seatTopY); ctx.lineTo(sx + sw - 16, seatTopY);
    ctx.lineTo(sx + sw - 8, seatTopY + 24); ctx.lineTo(sx + 8, seatTopY + 24);
    ctx.closePath();
    ctx.fillStyle = '#33435E';
    ctx.fill();
    ctx.stroke();

    roundRectPath(ctx, sx + 12, seatTopY + 18, sw - 24, 34, 8);
    ctx.fillStyle = '#29374E';
    ctx.fill();
    ctx.stroke();

    roundRectPath(ctx, sx - 6, sy + 36, 38, 82, 11);
    ctx.fillStyle = '#243044';
    ctx.fill();
    ctx.stroke();
    roundRectPath(ctx, sx + sw - 32, sy + 36, 38, 82, 11);
    ctx.fill();
    ctx.stroke();

    // Personagem esguio sentado DE FRENTE sobre o sofá (coerência Móvel × Pose 100%!)
    drawExpressiveSeatedFrontSofa(ctx, sx + sw * 0.5, seatTopY + 14, t, {
      peekProgress: 0,
      phoneAlert: 0,
      scale: 0.96,
      expression: fp > 0.45 ? 'restless' : 'uneasy',
      shirtColor: '#364963',
      shirtDark: '#27364B',
      collarColor: NOIS.cream,
      pantsColor: '#253042',
      pantsShade: '#1B2332',
    });

    // Balões de diálogo sem texto começando a flutuar ao redor do personagem
    if (fp > 0.25) {
      const bA = clamp01((fp - 0.25) / 0.75);
      drawTextlessSpeechBubble(ctx, w * 0.30, 290 + Math.sin(t * 1.4) * 5, 134, 54, 1, t, bA * 0.46, 1);
      drawTextlessSpeechBubble(ctx, w * 0.70, 272 + Math.cos(t * 1.3) * 5, 146, 56, -1, t, bA * 0.44, 2);
    }

    ctx.restore();
  }

  if (drawFg) {
    ctx.save();
    // Silhuetas suaves em primeiro plano (paralaxe real) dando sensação de sala se enchendo
    if (fp > 0.20) {
      ctx.fillStyle = `rgba(10, 14, 24, ${(0.52 * fp).toFixed(3)})`;
      ctx.beginPath();
      ctx.ellipse(-10, h * 0.78, 88, 130, 0.14, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.ellipse(w + 10, h * 0.80, 92, 134, -0.14, 0, Math.PI * 2);
      ctx.fill();
    }
    drawVignette(ctx, w, h, '7, 10, 17', 0.48);
    ctx.restore();
  }
}

// ============================================================================
// 3. A2B_10 & A2B_11 — FUTUROS POSSÍVEIS, DECISÕES ADIADAS E CONVERSAS ENTERRADAS
// ============================================================================
export function drawMentalClutterShadowsScene(ctx, w, h, t, {
  layer = 'all',
  phase = 'decisions', // 'decisions' (A2B_10: portas + relógios) | 'conversations' (A2B_11: silhuetas + balões sem texto)
  clutterProgress = 1,
} = {}) {
  const drawBg = layer === 'all' || layer === 'bg';
  const drawMid = layer === 'all' || layer === 'mid';
  const drawFg = layer === 'all' || layer === 'fg';
  const cp = clamp01(clutterProgress);

  if (drawBg) {
    ctx.save();
    const bgGrad = ctx.createRadialGradient(w * 0.5, h * 0.42, 40, w * 0.5, h * 0.45, w * 0.72);
    bgGrad.addColorStop(0, '#1B253A');
    bgGrad.addColorStop(0.55, '#121826');
    bgGrad.addColorStop(1, '#090D16');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(-120, -80, w + 240, h + 160);

    if (phase === 'decisions') {
      // Múltiplas portas entreabertas em perspectiva (futuros possíveis / bifurcações!)
      drawGhostAjarDoor(ctx, w * 0.08, 108, 138, 378, 0.55, 0.46 * cp);
      drawGhostAjarDoor(ctx, w * 0.24, 146, 112, 310, 0.35, 0.34 * cp);
      drawGhostAjarDoor(ctx, w * 0.68, 144, 114, 314, 0.48, 0.36 * cp);
      drawGhostAjarDoor(ctx, w * 0.82, 106, 138, 380, 0.65, 0.48 * cp);
    } else {
      // Silhuetas humanas esguias translúcidas em contraluz (conversas adiadas/reabertas ao fundo)
      ctx.save();
      ctx.globalAlpha = 0.28 * cp;
      ctx.fillStyle = '#384B6B';
      for (const [sx, sy, sc] of [[w * 0.22, 490, 1.05], [w * 0.78, 495, 1.02], [w * 0.14, 520, 0.88], [w * 0.86, 515, 0.90]]) {
        ctx.save();
        ctx.translate(sx, sy);
        ctx.scale(sc, sc);
        roundRectPath(ctx, -40, -104, 80, 128, 24);
        ctx.fill();
        ctx.beginPath(); ctx.ellipse(0, -142, 40, 38, 0, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
      }
      ctx.restore();
    }
    ctx.restore();
  }

  if (drawMid) {
    ctx.save();
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';

    // ---- PERSONAGEM EXPRESSIVO ESGUIO EM 3/4 NO CENTRO (TENSÃO CRESCENTE!) ----
    drawExpressiveWaistUp(ctx, w * 0.50, 560, t, {
      facing: phase === 'decisions' ? 1 : -1,
      viewAngle: 'threeQuarter',
      scale: phase === 'decisions' ? 1.54 : 1.72,
      seed: phase === 'decisions' ? 210 : 211,
      skin: '#E0B89A',
      skinShade: '#B68C70',
      irisColor: '#486F98',
      hairColor: '#25242B',
      hairStyle: 'shortSidePart',
      shirtColor: '#354862',
      shirtDark: '#263549',
      shirtAccent: NOIS.cream,
      expression: phase === 'decisions' ? 'uneasy' : 'guilty',
      gazeX: Math.sin(t * 1.8) * 0.72,
      gazeY: phase === 'decisions' ? -0.10 : 0.12,
      pose: phase === 'decisions' ? 'foldedArms' : 'clasped',
    });

    if (phase === 'decisions') {
      // Relógios fantasmas acelerados cobrando decisões adiadas ao redor do personagem
      drawGhostClock(ctx, w * 0.23, 214 + Math.sin(t * 1.4) * 7, 56, t, 0.62 * cp, 1.8);
      drawGhostClock(ctx, w * 0.77, 198 + Math.cos(t * 1.2) * 7, 62, t + 1.5, 0.64 * cp, -2.1);
      drawGhostClock(ctx, w * 0.34, 122 + Math.cos(t * 1.6) * 5, 34, t + 3, 0.44 * cp, 2.6);
      drawGhostClock(ctx, w * 0.67, 366 + Math.sin(t * 1.5) * 6, 42, t + 0.7, 0.48 * cp, 1.5);
    } else {
      // Balões de diálogo sem texto multiplicando ao redor da cabeça (conversas que preferia enterrar!)
      const bubbles = [
        [w * 0.26, 176, 178, 68, 1, 1],
        [w * 0.74, 166, 186, 70, -1, 2],
        [w * 0.21, 316, 162, 62, 1, 3],
        [w * 0.79, 306, 168, 64, -1, 4],
        [w * 0.34, 102, 134, 48, 1, 5],
        [w * 0.66, 98, 138, 48, -1, 6],
      ];
      for (let i = 0; i < bubbles.length; i++) {
        const [bx, by, bw, bh, dir, sd] = bubbles[i];
        const bProg = clamp01((cp - i * 0.08) / 0.45);
        const driftX = Math.sin(t * 1.1 + i) * 7;
        const driftY = Math.cos(t * 1.3 + i) * 6;
        drawTextlessSpeechBubble(ctx, bx + driftX, by + driftY, bw, bh, dir, t, bProg * 0.62, sd);
      }
    }

    ctx.restore();
  }

  if (drawFg) {
    ctx.save();
    // Elementos translúcidos em primeiro plano com paralaxe real
    if (phase === 'decisions') {
      drawGhostClock(ctx, w * 0.92, 466, 72, t, 0.24 * cp, 2.4);
    } else {
      drawTextlessSpeechBubble(ctx, w * 0.10, 446, 140, 56, 1, t, 0.26 * cp, 9);
      drawTextlessSpeechBubble(ctx, w * 0.90, 438, 146, 56, -1, t, 0.26 * cp, 10);
    }
    drawVignette(ctx, w, h, '7, 10, 17', 0.48);
    ctx.restore();
  }
}

// ============================================================================
// 4. A2B_12 & A2B_13 — O TÉDIO REAL ("tudo o que você deixou no silencioso volta a falar ao mesmo tempo")
// ============================================================================
export function drawBoredomNoiseConvergeScene(ctx, w, h, t, {
  layer = 'all',
  convergeProgress = 0.5, // 0 = disperso | 1 = convergência opressiva total ao redor do personagem!
} = {}) {
  const drawBg = layer === 'all' || layer === 'bg';
  const drawMid = layer === 'all' || layer === 'mid';
  const drawFg = layer === 'all' || layer === 'fg';
  const cv = clamp01(convergeProgress);

  if (drawBg) {
    ctx.save();
    const bgGrad = ctx.createRadialGradient(w * 0.5, h * 0.44, 24, w * 0.5, h * 0.45, w * 0.72);
    bgGrad.addColorStop(0, '#1F2A42');
    bgGrad.addColorStop(0.55, '#121826');
    bgGrad.addColorStop(1, '#080C14');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(-120, -80, w + 240, h + 160);

    // Anéis concêntricos de pressão mental pulsando para dentro (eco visual do Gancho!)
    for (let i = 0; i < 6; i++) {
      const ph = (1 - ((t * 0.42 + i / 6) % 1));
      const rad = 110 + ph * 460;
      const alpha = Math.sin(ph * Math.PI) * (0.14 + cv * 0.16);
      ctx.strokeStyle = `rgba(${NOIS.iceGlow}, ${alpha.toFixed(3)})`;
      ctx.lineWidth = 2.0;
      ctx.beginPath();
      ctx.arc(w * 0.5, h * 0.42, rad, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Portas entreabertas ao fundo fechando o horizonte
    drawGhostAjarDoor(ctx, lerp(w * 0.04, w * 0.14, cv), 118, 118, 360, 0.55, 0.34 + cv * 0.16);
    drawGhostAjarDoor(ctx, lerp(w * 0.86, w * 0.76, cv), 118, 118, 360, 0.55, 0.34 + cv * 0.16);
    ctx.restore();
  }

  if (drawMid) {
    ctx.save();
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';

    const cx = w * 0.50;
    const cy = h * 0.43;

    // Convergência orbital de relógios e balões de diálogo sem texto se aproximando do personagem!
    const items = [
      { type: 'bubble', ang: -2.65, r0: 470, r1: 275, bw: 162, bh: 58, dir: 1 },
      { type: 'clock', ang: -2.05, r0: 390, r1: 235, r: 44, spd: 2.2 },
      { type: 'bubble', ang: -1.10, r0: 410, r1: 230, bw: 152, bh: 54, dir: -1 },
      { type: 'clock', ang: -0.42, r0: 470, r1: 278, r: 50, spd: -1.9 },
      { type: 'bubble', ang: 0.24, r0: 450, r1: 268, bw: 168, bh: 60, dir: -1 },
      { type: 'bubble', ang: 2.86, r0: 460, r1: 272, bw: 160, bh: 58, dir: 1 },
      { type: 'clock', ang: 2.28, r0: 420, r1: 260, r: 38, spd: 2.8 },
    ];

    for (let i = 0; i < items.length; i++) {
      const it = items[i];
      const dist = lerp(it.r0, it.r1, cv);
      const ix = cx + Math.cos(it.ang) * dist + Math.sin(t * 2.2 + i) * 5;
      const iy = Math.min(480, cy + Math.sin(it.ang) * dist * 0.72 + Math.cos(t * 1.9 + i) * 5);
      if (it.type === 'clock') {
        drawGhostClock(ctx, ix, iy, it.r, t + i, 0.42 + cv * 0.34, it.spd);
      } else {
        drawTextlessSpeechBubble(ctx, ix, iy, it.bw, it.bh, it.dir, t, 0.40 + cv * 0.36, i + 3);
      }
    }

    // Personagem expressivo esguio no epicentro da convergência (100% legível acima da legenda!)
    drawExpressiveWaistUp(ctx, cx, 558, t, {
      facing: 1,
      viewAngle: 'frontThreeQuarter',
      scale: 1.48,
      seed: 213,
      skin: '#E0B89A',
      skinShade: '#B68C70',
      irisColor: '#486F98',
      hairColor: '#25242B',
      hairStyle: 'shortSidePart',
      shirtColor: '#354862',
      shirtDark: '#263549',
      shirtAccent: NOIS.cream,
      expression: cv > 0.55 ? 'guilty' : 'restless',
      gazeX: Math.sin(t * 2.8) * 0.65,
      gazeY: -0.05,
      pose: 'foldedArms',
    });

    ctx.restore();
  }

  if (drawFg) {
    ctx.save();
    // Balões translúcidos em primeiro plano (paralaxe real) intensificando o aperto visual sem tampar o rosto!
    const edgeShift = lerp(80, 0, cv);
    drawTextlessSpeechBubble(ctx, 88 - edgeShift, 128, 150, 56, 1, t, 0.24 + cv * 0.16, 11);
    drawTextlessSpeechBubble(ctx, w - 88 + edgeShift, 136, 154, 56, -1, t, 0.24 + cv * 0.16, 12);
    drawVignette(ctx, w, h, '6, 9, 16', 0.46 + cv * 0.16);
    ctx.restore();
  }
}

// ============================================================================
// 5. A2B_14 — DO LABORATÓRIO PARA O COTIDIANO ("ninguém precisa de laboratório...")
// ============================================================================
export function drawLabToPocketBridgeScene(ctx, w, h, t, {
  layer = 'all',
  fadeProgress = 0,
} = {}) {
  const drawBg = layer === 'all' || layer === 'bg';
  const drawMid = layer === 'all' || layer === 'mid';
  const drawFg = layer === 'all' || layer === 'fg';
  const fp = clamp01(fadeProgress);

  const floorY = h * 0.72;

  if (drawBg) {
    ctx.save();
    const bgGrad = ctx.createLinearGradient(0, 0, w, h);
    bgGrad.addColorStop(0, '#101520');
    bgGrad.addColorStop(0.55, '#192233');
    bgGrad.addColorStop(1, '#111622');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(-120, -80, w + 240, h + 160);

    // Sala de laboratório esmaecendo à esquerda (mesa vazia + vidro de observação)
    ctx.save();
    ctx.globalAlpha = clamp01(1 - fp * 0.78);
    ctx.fillStyle = 'rgba(142, 197, 252, 0.05)';
    ctx.fillRect(92, 92, 420, 220);
    ctx.strokeStyle = 'rgba(142, 197, 252, 0.18)';
    ctx.lineWidth = 3;
    ctx.strokeRect(92, 92, 420, 220);

    // Mesa metálica vazia à esquerda
    ctx.fillStyle = '#253145';
    ctx.strokeStyle = RIG_INK;
    ctx.lineWidth = 2.6;
    roundRectPath(ctx, 146, floorY - 82, 260, 16, 4);
    ctx.fill(); ctx.stroke();
    ctx.fillRect(166, floorY - 66, 12, 74);
    ctx.fillRect(374, floorY - 66, 12, 74);
    // Console desligado/apagado sobre a mesa (SEM vermelho — o vermelho agora vai pro bolso!)
    roundRectPath(ctx, 240, floorY - 104, 72, 22, 5);
    ctx.fillStyle = '#2E3A4E';
    ctx.fill(); ctx.stroke();
    ctx.restore();

    ctx.fillStyle = '#121824';
    ctx.fillRect(-120, floorY, w + 240, h - floorY + 120);
    ctx.restore();
  }

  if (drawMid) {
    ctx.save();
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';

    // Personagem esguio andando/virado para o cotidiano à direita levando a mão ao bolso do casaco!
    const px = lerp(w * 0.56, w * 0.64, fp);
    const breath = (idleBreath(t, 3.2) - 0.5) * 2.2;

    ctx.save();
    ctx.translate(px, floorY + 14);
    ctx.scale(1.12, 1.12);

    ctx.fillStyle = 'rgba(5, 8, 14, 0.42)';
    ctx.beginPath(); ctx.ellipse(0, 4, 46, 10, 0, 0, Math.PI * 2); ctx.fill();

    // Pernas esguias
    ctx.fillStyle = '#232C3C';
    ctx.strokeStyle = RIG_INK;
    ctx.lineWidth = 2.8;
    roundRectPath(ctx, -26, -92, 22, 88, 6); ctx.fill(); ctx.stroke();
    roundRectPath(ctx, 4, -92, 22, 88, 6); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#1A202D';
    ctx.beginPath(); ctx.ellipse(-15, -2, 16, 7.5, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(17, -2, 16, 7.5, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

    // Casaco urbano esguio com bolso frontal visível (`torsoW = 78 px`)
    ctx.save();
    ctx.translate(0, -90 + breath);
    roundRectPath(ctx, -39, -98, 78, 108, 22);
    ctx.fillStyle = '#2E3B50';
    ctx.fill();
    ctx.stroke();

    // Linha do bolso do casaco (lado direito)
    ctx.strokeStyle = RIG_INK;
    ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.moveTo(10, -24); ctx.lineTo(34, -24); ctx.stroke();

    // Cabeça expressiva 3/4 olhando para baixo-direita em direção ao bolso
    ctx.save();
    ctx.translate(2, -134 + breath * 0.4);
    ctx.scale(0.88, 0.88);
    drawExpressiveHead(ctx, {
      facing: 1,
      viewAngle: 'threeQuarter',
      t,
      seed: 214,
      skin: '#E2BA9B',
      skinShade: '#BA9072',
      irisColor: '#486F98',
      hairColor: '#25242B',
      hairStyle: 'shortSidePart',
      expression: 'tempted',
      gazeX: 0.45,
      gazeY: 0.55,
      lw: 3.0,
    });
    ctx.restore();

    // Gola limpa sobre a base do pescoço
    ctx.beginPath();
    ctx.moveTo(-17, -96); ctx.quadraticCurveTo(1, -84, 19, -96);
    ctx.lineTo(15, -104); ctx.quadraticCurveTo(1, -94, -13, -104);
    ctx.closePath();
    ctx.fillStyle = NOIS.cream;
    ctx.fill();
    ctx.stroke();

    // Braço esquerdo relaxado; braço direito deslizando para dentro do bolso!
    ctx.strokeStyle = RIG_INK;
    ctx.lineWidth = 19;
    ctx.beginPath();
    ctx.moveTo(-35, -80); ctx.quadraticCurveTo(-48, -36, -38, 4);
    ctx.moveTo(35, -80); ctx.quadraticCurveTo(48, -46, lerp(38, 22, fp), lerp(-6, -20, fp));
    ctx.stroke();
    ctx.strokeStyle = '#36465E';
    ctx.lineWidth = 14;
    ctx.stroke();
    ctx.fillStyle = '#E2BA9B';
    ctx.strokeStyle = RIG_INK;
    ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.arc(-38, 6, 8, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    if (fp < 0.85) {
      ctx.beginPath(); ctx.arc(lerp(38, 22, fp), lerp(-4, -20, fp), 7.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    }

    ctx.restore();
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
// 6. A2B_15 & A2B_16 — RE-HOOK 3: CLOSE TÁTIL DE MÃO/BOLSO REVELANDO O "BOTÃO" MODERNO
//    ÚNICO USO DO VERMELHO-SINAL `#E0483E` EM TODO O ATO 2B ("cobram um preço escondido.")
// ============================================================================
export function drawPocketRedButtonRehook3(ctx, w, h, t, {
  layer = 'all',
  pullProgress = 0.4, // 0..1 celular saindo do bolso
  redPulse = 0,       // 0..1 brilho vermelho-sinal #E0483E pulsando em "um preço escondido."!
} = {}) {
  const drawBg = layer === 'all' || layer === 'bg';
  const drawMid = layer === 'all' || layer === 'mid';
  const drawFg = layer === 'all' || layer === 'fg';
  const pp = clamp01(pullProgress);
  const rp = clamp01(redPulse);

  if (drawBg) {
    ctx.save();
    // Fundo urbano/cotidiano noturno desfocado em azul-ardósia escuro
    const bgGrad = ctx.createRadialGradient(w * 0.52, h * 0.44, 40, w * 0.5, h * 0.5, w * 0.72);
    bgGrad.addColorStop(0, '#1C2434');
    bgGrad.addColorStop(0.6, '#121722');
    bgGrad.addColorStop(1, '#090C13');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(-120, -80, w + 240, h + 160);

    // Bokeh sutil de rua noturna fora de foco
    ctx.fillStyle = 'rgba(180, 206, 238, 0.06)';
    for (const [bx, by, br] of [[180, 160, 48], [1080, 190, 56], [960, 110, 34], [260, 280, 30]]) {
      ctx.beginPath(); ctx.arc(bx, by, br, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
  }

  if (drawMid) {
    ctx.save();
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';

    const cx = w * 0.50;
    const pocketY = h * 0.53; // costura do bolso em y=382

    // ---- 1. TECIDO DO CASACO / BOLSO EM CLOSE TÁTIL (PARTE TRASEIRA) ----
    const coatGrad = ctx.createLinearGradient(cx - 320, pocketY - 220, cx + 320, h);
    coatGrad.addColorStop(0, '#263144');
    coatGrad.addColorStop(0.5, '#1F2838');
    coatGrad.addColorStop(1, '#141A26');
    ctx.fillStyle = coatGrad;
    ctx.fillRect(cx - 360, pocketY - 240, 720, h - pocketY + 340);

    // Textura diagonal discreta de tecido de lã/sarja
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.025)';
    ctx.lineWidth = 2;
    for (let x = cx - 360; x < cx + 360; x += 18) {
      ctx.beginPath(); ctx.moveTo(x, pocketY - 240); ctx.lineTo(x - 140, h + 80); ctx.stroke();
    }

    // Fenda escura interna do bolso
    roundRectPath(ctx, cx - 185, pocketY - 12, 370, 28, 12);
    ctx.fillStyle = '#0B0F17';
    ctx.fill();
    ctx.strokeStyle = RIG_INK;
    ctx.lineWidth = 3;
    ctx.stroke();

    // ---- 2. SMARTPHONE EMERGINDO DO BOLSO COM BRILHO VERMELHO-SINAL #E0483E ----
    const phoneY = lerp(pocketY + 62, pocketY - 118, pp);
    const pulse = 0.80 + 0.20 * Math.sin(t * 5.2);

    // Halo vermelho-sinal irradiando do bolso/tela no Re-hook 3!
    if (rp > 0.02) {
      const rGlow = ctx.createRadialGradient(cx, phoneY - 14, 14, cx, phoneY - 10, 320);
      rGlow.addColorStop(0, `rgba(${VL01_PALETTE.signalRedGlow}, ${(0.56 * rp * pulse).toFixed(3)})`);
      rGlow.addColorStop(0.45, `rgba(${VL01_PALETTE.signalRedGlow}, ${(0.18 * rp * pulse).toFixed(3)})`);
      rGlow.addColorStop(1, `rgba(${VL01_PALETTE.signalRedGlow}, 0)`);
      ctx.fillStyle = rGlow;
      ctx.fillRect(cx - 340, phoneY - 320, 680, 600);
    }

    // Chassi do smartphone emergindo limpo (clipado acima da borda frontal do bolso!)
    ctx.save();
    ctx.beginPath();
    ctx.rect(-100, -100, w + 200, pocketY + 106);
    ctx.clip();

    ctx.save();
    ctx.translate(cx, phoneY);
    ctx.rotate(lerp(-0.04, 0.03, pp));

    // Corpo metálico escuro
    roundRectPath(ctx, -98, -160, 196, 318, 24);
    ctx.fillStyle = '#191E29';
    ctx.fill();
    ctx.strokeStyle = RIG_INK;
    ctx.lineWidth = 3.6;
    ctx.stroke();

    // Tela OLED escura
    roundRectPath(ctx, -84, -142, 168, 282, 14);
    ctx.fillStyle = '#0F131C';
    ctx.fill();
    ctx.strokeStyle = '#2B3446';
    ctx.lineWidth = 2;
    ctx.stroke();

    // Ícone central de "botão/notificação" pulsando no VERMELHO-SINAL #E0483E (eco exato do botão de choque do Gancho!)
    if (rp > 0.02) {
      const ringR = 46 + Math.sin(t * 4.2) * 4;
      // Anel externo pulsante
      ctx.strokeStyle = `rgba(${VL01_PALETTE.signalRedGlow}, ${(0.45 * rp).toFixed(3)})`;
      ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(0, -28, ringR * 1.38, 0, Math.PI * 2); ctx.stroke();

      // Botão/círculo de notificação vermelho-sinal #E0483E
      const btnGrad = ctx.createRadialGradient(-10, -40, 4, 0, -28, 44);
      btnGrad.addColorStop(0, '#FF7B70');
      btnGrad.addColorStop(0.55, VL01_PALETTE.signalRed);
      btnGrad.addColorStop(1, '#9E2A22');
      ctx.fillStyle = btnGrad;
      ctx.beginPath(); ctx.arc(0, -28, 42 * (0.92 + 0.08 * pulse), 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = RIG_INK;
      ctx.lineWidth = 2.8;
      ctx.stroke();

      // Brilho especular limpo + número "1" discreto de notificação
      ctx.fillStyle = 'rgba(255, 255, 255, 0.28)';
      ctx.beginPath(); ctx.ellipse(-12, -44, 14, 7, -0.45, 0, Math.PI * 2); ctx.fill();

      ctx.fillStyle = '#FFFFFF';
      ctx.font = '800 32px "Segoe UI", Arial, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('1', 0, -17);

      // Barrinhas discretas de alerta abaixo
      ctx.fillStyle = `rgba(235, 228, 220, ${(0.55 * rp).toFixed(3)})`;
      roundRectPath(ctx, -46, 36, 92, 9, 4.5); ctx.fill();
      ctx.fillStyle = `rgba(235, 228, 220, ${(0.30 * rp).toFixed(3)})`;
      roundRectPath(ctx, -30, 56, 60, 7, 3.5); ctx.fill();
    }

    // Mão humana articulada segurando a borda direita do celular (manga estendendo além da borda direita!)
    ctx.save();
    ctx.translate(92, -32);
    // Dedos por trás não visíveis; polegar articulado na frente + 3 dedos envolvendo a lateral direita
    ctx.fillStyle = '#E2BA9B';
    ctx.strokeStyle = RIG_INK;
    ctx.lineWidth = 3.0;
    // Palma + punho estendendo para a direita
    ctx.beginPath();
    ctx.moveTo(18, -32);
    ctx.lineTo(132, -16);
    ctx.lineTo(132, 62);
    ctx.lineTo(14, 58);
    ctx.quadraticCurveTo(-8, 40, -6, 10);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Polegar articulado envolvendo a borda do celular
    ctx.beginPath();
    ctx.moveTo(22, -24);
    ctx.quadraticCurveTo(-18, -32, -42, -18);
    ctx.quadraticCurveTo(-50, -6, -34, 4);
    ctx.quadraticCurveTo(-10, 8, 20, 4);
    ctx.closePath();
    ctx.fillStyle = '#E8C3A6';
    ctx.fill();
    ctx.stroke();

    // Punho + manga estendendo muito além da borda direita
    roundRectPath(ctx, 122, -26, 26, 98, 7);
    ctx.fillStyle = '#243044';
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(146, -30);
    ctx.lineTo(640, -60);
    ctx.lineTo(640, 112);
    ctx.lineTo(146, 76);
    ctx.closePath();
    ctx.fillStyle = '#2E3C52';
    ctx.fill();
    ctx.stroke();
    ctx.restore(); // fim mão

    ctx.restore(); // fim celular
    ctx.restore(); // fim clip

    // ---- 3. ABA FRONTAL DO BOLSO DO CASACO (SOBRE A BASE DO CELULAR PARA PROFUNDIDADE REAL!) ----
    ctx.fillStyle = '#253144';
    ctx.strokeStyle = RIG_INK;
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.moveTo(cx - 210, pocketY + 6);
    ctx.lineTo(cx + 210, pocketY + 6);
    ctx.lineTo(cx + 230, h + 60);
    ctx.lineTo(cx - 230, h + 60);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Costura pespontada na borda do bolso
    ctx.save();
    ctx.setLineDash([8, 6]);
    ctx.strokeStyle = 'rgba(186, 206, 232, 0.30)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(cx - 196, pocketY + 20);
    ctx.lineTo(cx + 196, pocketY + 20);
    ctx.stroke();
    ctx.restore();

    ctx.restore();
  }

  if (drawFg) {
    ctx.save();
    drawVignette(ctx, w, h, '7, 10, 17', 0.50);
    ctx.restore();
  }
}
