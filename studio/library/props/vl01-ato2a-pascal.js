/**
 * library/props/vl01-ato2a-pascal.js
 * RODADA 2 — Cenas A2A_09 a A2A_14 (Recuo 2014->1670, Blaise Pascal à luz de vela,
 * Manuscrito "Tout le malheur des hommes", Quarto do séc. XVII, Ponte da Porta Antiga e Re-hook 2).
 *
 * Regras rigorosas aplicadas:
 * - Usa o rig expressivo oficial `library/characters/editorial-rig.js` (proporção esguia `torsoW ≈ headW`,
 *   `threeQuarter` com 2 olhos visíveis, sobrancelhas articuladas, zero coleira preta no pescoço).
 * - Coerência espacial Móvel × Pose em `A2A_12`: cadeira de madeira do séc. XVII desenhada de lado/3-4
 *   e personagem humano completo esguio sentado lateralmente nela com pés no assoalho em perspectiva.
 * - Paleta histórica papel creme `#E9E4D8` + sépia contido à luz de vela (SEM antecipar o âmbar saturado
 *   reservado aos Atos 3 e 4); vermelho-sinal `#E0483E` exclusivo no eco do celular na porta moderna (`A2A_13`).
 * - Francês 100% corrigido em `A2A_11`: `"Tout le malheur des hommes"`.
 * - 3 camadas reais (`layer: 'all' | 'bg' | 'mid' | 'fg'`), `t` contínuo e zona inferior (`yRatio: 0.89`) livre.
 */

import { roundRectPath } from '../../engine/postfx/masks-and-lights.js';
import { idleBreath } from '../../engine/core/easing.js';
import { createRng } from '../../engine/core/timeline.js';
import { VL01_PALETTE } from '../environments/vl01-experiment-room.js';
import { RIG_INK, drawExpressiveHead } from '../characters/editorial-rig.js';

const PASCAL = {
  ink: '#241E1A',
  sepiaDeep: '#1E1915',
  sepiaDark: '#302721',
  sepiaMid: '#4A3D33',
  sepiaLight: '#6E5B4C',
  parchment: '#E9E4D8',
  parchmentWarm: '#DDD4C3',
  parchmentShade: '#C6BAA4',
  candleGlow: '240, 229, 206', // luz de vela contida no papel/marfim (sem âmbar saturado dos Atos 3-4!)
  moonLight: '214, 224, 238',
  neuralBlue: '#8EC5FC',
  neuralGlow: '142, 197, 252',
};

function clamp01(v) {
  return Math.max(0, Math.min(1, v));
}

function lerp(a, b, t) {
  return a + (b - a) * t;
}

function drawVignette(ctx, w, h, rgb = '18, 14, 11', strength = 0.46) {
  const vig = ctx.createRadialGradient(w * 0.5, h * 0.45, w * 0.25, w * 0.5, h * 0.5, w * 0.74);
  vig.addColorStop(0, `rgba(${rgb}, 0)`);
  vig.addColorStop(1, `rgba(${rgb}, ${strength.toFixed(3)})`);
  ctx.fillStyle = vig;
  ctx.fillRect(-120, -80, w + 240, h + 160);
}

/**
 * Traça finas linhas diagonais de gravura (copperplate cross-hatching) dentro da região atual (usar dentro de ctx.clip()).
 */
function drawEngravingHatch(ctx, x, y, w, h, spacing = 8, alpha = 0.16, cross = false) {
  ctx.save();
  ctx.strokeStyle = `rgba(36, 30, 26, ${alpha.toFixed(3)})`;
  ctx.lineWidth = 1.1;
  ctx.beginPath();
  for (let d = -h; d < w + h; d += spacing) {
    ctx.moveTo(x + d, y);
    ctx.lineTo(x + d - h * 0.65, y + h);
  }
  if (cross) {
    for (let d = -h; d < w + h; d += spacing * 1.35) {
      ctx.moveTo(x + d, y);
      ctx.lineTo(x + d + h * 0.5, y + h);
    }
  }
  ctx.stroke();
  ctx.restore();
}

/**
 * Chama contida de vela de cera em castiçal de latão fosco (tremulação orgânica em `t`).
 */
function drawCandleInHolder(ctx, x, baseY, t, scale = 1.0) {
  const flicker = Math.sin(t * 9.2) * 0.08 + Math.cos(t * 15.6) * 0.05;
  const sway = Math.sin(t * 6.4) * 2.2;

  ctx.save();
  ctx.translate(x, baseY);
  ctx.scale(scale, scale);
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  // Halo contido em marfim/papel (sem âmbar saturado!)
  const halo = ctx.createRadialGradient(sway * 0.5, -138, 8, 0, -132, 230 * (1 + flicker * 0.6));
  halo.addColorStop(0, `rgba(${PASCAL.candleGlow}, ${(0.44 + flicker * 0.25).toFixed(3)})`);
  halo.addColorStop(0.42, `rgba(${PASCAL.candleGlow}, ${(0.14 + flicker * 0.08).toFixed(3)})`);
  halo.addColorStop(1, `rgba(${PASCAL.candleGlow}, 0)`);
  ctx.fillStyle = halo;
  ctx.fillRect(-250, -370, 500, 440);

  // Sombra de contato do castiçal
  ctx.fillStyle = 'rgba(18, 12, 8, 0.42)';
  ctx.beginPath();
  ctx.ellipse(0, 4, 42, 9, 0, 0, Math.PI * 2);
  ctx.fill();

  // Base + haste + prato do castiçal (bronze/latão envelhecido sépia)
  ctx.fillStyle = '#7D6A52';
  ctx.strokeStyle = PASCAL.ink;
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.moveTo(-34, 0);
  ctx.quadraticCurveTo(-28, -14, -10, -18);
  ctx.lineTo(-8, -48);
  ctx.lineTo(-26, -54);
  ctx.lineTo(26, -54);
  ctx.lineTo(8, -48);
  ctx.lineTo(10, -18);
  ctx.quadraticCurveTo(28, -14, 34, 0);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Alça lateral do castiçal
  ctx.strokeStyle = '#7D6A52';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.arc(28, -22, 13, -Math.PI * 0.45, Math.PI * 0.45);
  ctx.stroke();
  ctx.strokeStyle = PASCAL.ink;
  ctx.lineWidth = 2;
  ctx.stroke();

  // Vela de cera creme com gotas derretidas
  roundRectPath(ctx, -14, -124, 28, 72, 4);
  ctx.fillStyle = PASCAL.parchment;
  ctx.fill();
  ctx.strokeStyle = PASCAL.ink;
  ctx.lineWidth = 2.4;
  ctx.stroke();

  // Escorrido de cera
  ctx.fillStyle = PASCAL.parchmentWarm;
  ctx.beginPath();
  ctx.moveTo(-13, -122);
  ctx.quadraticCurveTo(-8, -98, -3, -116);
  ctx.quadraticCurveTo(4, -92, 10, -118);
  ctx.lineTo(13, -122);
  ctx.closePath();
  ctx.fill();

  // Pavio
  ctx.strokeStyle = PASCAL.ink;
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(0, -124);
  ctx.lineTo(sway * 0.3, -133);
  ctx.stroke();

  // Chama orgânica (marfim luminoso -> núcleo branco-papel, sem laranja/âmbar saturado!)
  const fh = 32 * (1 + flicker);
  ctx.beginPath();
  ctx.moveTo(0, -131);
  ctx.bezierCurveTo(-11, -138, -9, -152, sway, -131 - fh);
  ctx.bezierCurveTo(9, -152, 11, -138, 0, -131);
  ctx.closePath();
  ctx.fillStyle = '#EFE3C2';
  ctx.fill();

  ctx.beginPath();
  ctx.moveTo(0, -132);
  ctx.bezierCurveTo(-5, -137, -4, -146, sway * 0.5, -132 - fh * 0.62);
  ctx.bezierCurveTo(4, -146, 5, -137, 0, -132);
  ctx.closePath();
  ctx.fillStyle = '#FFFDF7';
  ctx.fill();

  ctx.restore();
}

// ============================================================================
// 1. A2A_09 — TRANSIÇÃO CINEMATOGRÁFICA DE ÉPOCA (2014 -> 1670 EM GRAVURA 3 CAMADAS)
//    (ZERO slide marrom com reta e 4 bolinhas!)
// ============================================================================
export function drawPascalTimelineEngraving(ctx, w, h, t, {
  layer = 'all',
  rewindProgress = 0,
} = {}) {
  const drawBg = layer === 'all' || layer === 'bg';
  const drawMid = layer === 'all' || layer === 'mid';
  const drawFg = layer === 'all' || layer === 'fg';
  const rp = clamp01(rewindProgress);

  if (drawBg) {
    ctx.save();
    // Mesa/arquivo histórico sépia profundo com círculos de astrolábio/relógio girando para trás
    const bgGrad = ctx.createRadialGradient(w * 0.5, h * 0.45, 60, w * 0.5, h * 0.48, w * 0.72);
    bgGrad.addColorStop(0, '#3D3229');
    bgGrad.addColorStop(0.55, '#2A221C');
    bgGrad.addColorStop(1, '#1A1511');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(-120, -80, w + 240, h + 160);

    // Anéis concêntricos de relógio/astrolábio antigo girando no sentido anti-horário (recuo no tempo!)
    ctx.save();
    ctx.translate(w * 0.52, h * 0.46);
    const dialAngle = -rp * Math.PI * 1.4 - t * 0.08;
    ctx.rotate(dialAngle);
    ctx.strokeStyle = 'rgba(233, 228, 216, 0.10)';
    ctx.lineWidth = 1.6;
    for (const r of [180, 260, 340, 420]) {
      ctx.beginPath();
      ctx.arc(0, 0, r, 0, Math.PI * 2);
      ctx.stroke();
    }
    // Marcações radiais gravadas
    for (let i = 0; i < 36; i++) {
      const a = (i / 36) * Math.PI * 2;
      const major = i % 3 === 0;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * (major ? 236 : 248), Math.sin(a) * (major ? 236 : 248));
      ctx.lineTo(Math.cos(a) * 260, Math.sin(a) * 260);
      ctx.stroke();
    }
    // Ponteiros antigos girando rapidamente para trás durante o recuo!
    ctx.strokeStyle = 'rgba(233, 228, 216, 0.16)';
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.moveTo(0, 0); ctx.lineTo(Math.cos(-rp * 8) * 168, Math.sin(-rp * 8) * 168);
    ctx.moveTo(0, 0); ctx.lineTo(Math.cos(-rp * 2.2) * 112, Math.sin(-rp * 2.2) * 112);
    ctx.stroke();
    ctx.restore();
    ctx.restore();
  }

  if (drawMid) {
    ctx.save();
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';

    // 3 pranchas/fólios históricos sobrepostos deslizando lateralmente enquanto o tempo recua:
    // (1) Prancha 2014 (moderno) sai para a direita -> (2) Folha séc. XVIII desliza -> (3) Prancha gravada 1670 (Paris) entra em foco!
    const drawArchivalPlate = (px, py, pw, ph, rot, opts) => {
      const { year, subtitle, caption, antique = 0, hatch = 0.12, seal = false } = opts;
      ctx.save();
      ctx.translate(px, py);
      ctx.rotate(rot);

      // Sombra projetada da folha
      ctx.fillStyle = 'rgba(12, 9, 6, 0.42)';
      roundRectPath(ctx, -pw * 0.5 + 10, -ph * 0.5 + 14, pw, ph, 6);
      ctx.fill();

      // Corpo do papel (vai do papel editorial limpo para pergaminho sépia 1670)
      roundRectPath(ctx, -pw * 0.5, -ph * 0.5, pw, ph, 5);
      const pGrad = ctx.createLinearGradient(-pw * 0.5, -ph * 0.5, pw * 0.5, ph * 0.5);
      pGrad.addColorStop(0, antique > 0.5 ? '#EAE2D2' : '#ECEAE4');
      pGrad.addColorStop(1, antique > 0.5 ? '#D4C7AF' : '#DCD9D0');
      ctx.fillStyle = pGrad;
      ctx.fill();

      ctx.save();
      ctx.clip();
      // Hachuras finas de gravura nos cantos/bordas das pranchas antigas
      if (hatch > 0.02) {
        drawEngravingHatch(ctx, -pw * 0.5, -ph * 0.5, pw, 62, 8, hatch, false);
        drawEngravingHatch(ctx, -pw * 0.5, ph * 0.5 - 62, pw, 62, 8, hatch, false);
      }
      ctx.restore();

      roundRectPath(ctx, -pw * 0.5, -ph * 0.5, pw, ph, 5);
      ctx.strokeStyle = PASCAL.ink;
      ctx.lineWidth = 2.6;
      ctx.stroke();

      // Moldura dupla clássica de frontispício (em pranchas antigas)
      if (antique > 0.3) {
        ctx.strokeStyle = 'rgba(42, 33, 26, 0.55)';
        ctx.lineWidth = 1.8;
        ctx.strokeRect(-pw * 0.5 + 18, -ph * 0.5 + 18, pw - 36, ph - 36);
        ctx.lineWidth = 1.0;
        ctx.strokeRect(-pw * 0.5 + 24, -ph * 0.5 + 24, pw - 48, ph - 48);
      }

      // Conteúdo tipográfico limpo da prancha
      ctx.fillStyle = PASCAL.ink;
      ctx.textAlign = 'center';
      ctx.font = antique > 0.5 ? '700 18px Georgia, "Times New Roman", serif' : '700 15px "Segoe UI", Arial, sans-serif';
      ctx.fillText(subtitle, 0, -68);

      // Ornamento horizontal fino
      ctx.strokeStyle = 'rgba(42, 33, 26, 0.45)';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(-110, -48); ctx.lineTo(110, -48);
      ctx.moveTo(-70, 74); ctx.lineTo(70, 74);
      ctx.stroke();

      ctx.font = antique > 0.5 ? '700 112px Georgia, "Times New Roman", serif' : '800 96px "Segoe UI", Arial, sans-serif';
      ctx.fillText(year, 0, 42);

      ctx.fillStyle = '#4B3E34';
      ctx.font = antique > 0.5 ? 'italic 20px Georgia, "Times New Roman", serif' : '600 16px "Segoe UI", Arial, sans-serif';
      ctx.fillText(caption, 0, 108);

      // Selo lacrado discreto no canto superior-direito do frontispício de 1670 (zero colisão com legenda!)
      if (seal) {
        ctx.save();
        ctx.translate(pw * 0.38, -ph * 0.27);
        ctx.fillStyle = '#6E3B32';
        ctx.beginPath();
        ctx.arc(0, 0, 26, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = PASCAL.ink;
        ctx.lineWidth = 2;
        ctx.stroke();
        ctx.strokeStyle = 'rgba(233, 228, 216, 0.55)';
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.arc(0, 0, 19, 0, Math.PI * 2);
        ctx.stroke();
        ctx.fillStyle = PASCAL.parchment;
        ctx.font = '700 13px Georgia, serif';
        ctx.fillText('BP', 0, 5);
        ctx.restore();
      }

      ctx.restore();
    };

    // Prancha 1 — 2014 (recua para a direita e esmaece enquanto voltamos 350 anos)
    const p2014X = lerp(w * 0.52, w * 1.18, clamp01(rp * 1.35));
    drawArchivalPlate(p2014X, h * 0.43, 520, 326, lerp(-0.02, 0.08, rp), {
      year: '2014',
      subtitle: 'WILSON ET AL. · SCIENCE',
      caption: 'O Experimento do Silêncio',
      antique: 0,
      hatch: 0.03,
    });

    // Prancha 2 — Séc. XVIII / XIX intermediária cruzando o quadro (efeito páginas folheadas no tempo!)
    const midX = lerp(-w * 0.16, w * 1.08, clamp01((rp - 0.14) / 0.72));
    if (rp > 0.08 && rp < 0.92) {
      ctx.save();
      ctx.globalAlpha = Math.sin(clamp01((rp - 0.08) / 0.84) * Math.PI) * 0.95;
      drawArchivalPlate(midX, h * 0.45, 500, 318, -0.05 + rp * 0.09, {
        year: '1780',
        subtitle: 'ARQUIVO FILOSÓFICO · SÉC. XVIII',
        caption: 'Há mais de três séculos...',
        antique: 0.75,
        hatch: 0.12,
      });
      ctx.restore();
    }

    // Prancha 3 — 1670 (Frontispício gravado de Pensées entra firme no centro-esquerda!)
    const p1670Enter = clamp01((rp - 0.32) / 0.62);
    const p1670X = lerp(-w * 0.25, w * 0.50, p1670Enter);
    if (p1670Enter > 0.01) {
      drawArchivalPlate(p1670X, h * 0.43, 590, 368, lerp(-0.08, -0.012, p1670Enter), {
        year: '1670',
        subtitle: 'PENSÉES · PARIS · SÉCULO XVII',
        caption: 'Fragmento 139 — Sobre o Divertimento',
        antique: 1.0,
        hatch: 0.16,
        seal: true,
      });
    }

    ctx.restore();
  }

  if (drawFg) {
    ctx.save();
    // Ponta de pena e fibras de pergaminho em primeiro plano (paralaxe real)
    ctx.fillStyle = 'rgba(26, 20, 16, 0.52)';
    ctx.beginPath();
    ctx.moveTo(w + 60, h * 0.74);
    ctx.quadraticCurveTo(w - 90, h * 0.62, w - 160, h + 40);
    ctx.lineTo(w + 60, h + 40);
    ctx.closePath();
    ctx.fill();

    const rng = createRng('pascal_timeline_dust');
    for (let i = 0; i < 18; i++) {
      const px = rng() * w;
      const py = (rng() * h * 0.8 + t * (4 + rng() * 5)) % (h * 0.8);
      ctx.fillStyle = `rgba(${PASCAL.candleGlow}, ${(0.14 + rng() * 0.16).toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(px + Math.sin(t + i) * 6, py, 1.3 + rng() * 1.5, 0, Math.PI * 2);
      ctx.fill();
    }

    drawVignette(ctx, w, h, '16, 12, 9', 0.44);
    ctx.restore();
  }
}

// ============================================================================
// 2. A2A_10 — BLAISE PASCAL À LUZ DE VELA (RIG EXPRESSIVO 3/4 + HACHURAS SÉC. XVII)
// ============================================================================
export function drawPascalPortraitCandle(ctx, w, h, t, {
  layer = 'all',
  creditProgress = 0,
} = {}) {
  const drawBg = layer === 'all' || layer === 'bg';
  const drawMid = layer === 'all' || layer === 'mid';
  const drawFg = layer === 'all' || layer === 'fg';
  const cp = clamp01(creditProgress);

  if (drawBg) {
    ctx.save();
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';

    // Gabinete do séc. XVII em madeira escura e reboco sépia
    const bgGrad = ctx.createLinearGradient(0, 0, w, h);
    bgGrad.addColorStop(0, '#231C17');
    bgGrad.addColorStop(0.5, '#332922');
    bgGrad.addColorStop(1, '#1D1713');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(-120, -80, w + 240, h + 160);

    // Painéis de carvalho na parede + hachuras sutis de gravura
    ctx.strokeStyle = 'rgba(20, 15, 11, 0.55)';
    ctx.lineWidth = 3;
    for (let px = 40; px < w; px += 220) {
      ctx.strokeRect(px, 30, 190, h - 180);
    }

    // Estante antiga de tomos encadernados em couro à esquerda
    const sx = 46;
    const sy = 56;
    const sw = 240;
    const sh = 460;
    ctx.fillStyle = '#241C16';
    ctx.fillRect(sx, sy, sw, sh);
    ctx.strokeStyle = PASCAL.ink;
    ctx.lineWidth = 3;
    ctx.strokeRect(sx, sy, sw, sh);

    const rng = createRng('pascal_tomes_v2');
    const leather = ['#593B2F', '#4A4136', '#69533E', '#3F453E', '#62483B'];
    for (let row = 0; row < 4; row++) {
      const shelfY = sy + 96 + row * 98;
      ctx.fillStyle = '#4B3A2D';
      ctx.fillRect(sx + 6, shelfY, sw - 12, 12);
      ctx.strokeRect(sx + 6, shelfY, sw - 12, 12);

      let bx = sx + 14;
      while (bx < sx + sw - 30) {
        const bw = 18 + Math.floor(rng() * 14);
        const bh = 54 + Math.floor(rng() * 24);
        ctx.fillStyle = leather[Math.floor(rng() * leather.length)];
        roundRectPath(ctx, bx, shelfY - bh, bw, bh, 2);
        ctx.fill();
        ctx.strokeStyle = PASCAL.ink;
        ctx.lineWidth = 1.8;
        ctx.stroke();
        // Nervuras douradas foscas da lombada antiga
        ctx.fillStyle = 'rgba(220, 206, 178, 0.30)';
        ctx.fillRect(bx + 2, shelfY - bh + 12, bw - 4, 3);
        ctx.fillRect(bx + 2, shelfY - 18, bw - 4, 3);
        bx += bw + 3;
      }
    }

    // Janela ogival/quadriculada noturna à direita com cortina pesada sépia
    const wx = w * 0.72;
    const wy = 58;
    const ww = 230;
    const wh = 310;
    ctx.fillStyle = '#1D2430';
    ctx.fillRect(wx, wy, ww, wh);
    ctx.strokeStyle = '#3C3128';
    ctx.lineWidth = 5;
    ctx.strokeRect(wx, wy, ww, wh);
    ctx.lineWidth = 2.4;
    for (let lx = wx + 58; lx < wx + ww; lx += 58) {
      ctx.beginPath(); ctx.moveTo(lx, wy); ctx.lineTo(lx, wy + wh); ctx.stroke();
    }
    for (let ly = wy + 62; ly < wy + wh; ly += 62) {
      ctx.beginPath(); ctx.moveTo(wx, ly); ctx.lineTo(wx + ww, ly); ctx.stroke();
    }

    // Cortina pesada drapeada na borda direita
    ctx.fillStyle = '#3B2F28';
    ctx.beginPath();
    ctx.moveTo(wx + ww - 24, wy - 20);
    ctx.lineTo(wx + ww + 84, wy - 20);
    ctx.lineTo(wx + ww + 84, h);
    ctx.lineTo(wx + ww - 10, h);
    ctx.quadraticCurveTo(wx + ww - 36, wy + wh * 0.6, wx + ww - 24, wy - 20);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = PASCAL.ink;
    ctx.lineWidth = 2.6;
    ctx.stroke();

    // Halo contido da vela iluminando o gabinete atrás de Pascal
    const flick = 0.94 + 0.06 * Math.sin(t * 8.4);
    const roomGlow = ctx.createRadialGradient(w * 0.62, h * 0.56, 20, w * 0.50, h * 0.48, 490);
    roomGlow.addColorStop(0, `rgba(${PASCAL.candleGlow}, ${(0.28 * flick).toFixed(3)})`);
    roomGlow.addColorStop(0.55, `rgba(${PASCAL.candleGlow}, ${(0.09 * flick).toFixed(3)})`);
    roomGlow.addColorStop(1, `rgba(${PASCAL.candleGlow}, 0)`);
    ctx.fillStyle = roomGlow;
    ctx.fillRect(-60, -40, w + 120, h + 80);

    ctx.restore();
  }

  if (drawMid) {
    ctx.save();
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';

    const breath = (idleBreath(t, 3.6) - 0.5) * 2.8;
    const deskY = h * 0.74;

    // ---- 1. BLAISE PASCAL (RIG EXPRESSIVO ESGUIO `editorial-rig.js` + TRAJE SÉC. XVII + HACHURAS!) ----
    ctx.save();
    ctx.translate(w * 0.41, h * 0.46 + breath);

    // Manto/casaco de lã escura do séc. XVII — PROPORÇÃO ESGUIA (`torsoW ≈ 178 px` para cabeça `~172 px`!)
    const traceCloak = () => {
      roundRectPath(ctx, -88, 52, 176, 206, 40);
    };
    traceCloak();
    const cloakGrad = ctx.createLinearGradient(-88, 52, 88, 220);
    cloakGrad.addColorStop(0, '#1E1A18');
    cloakGrad.addColorStop(0.55, '#2E2723');
    cloakGrad.addColorStop(1, '#443830');
    ctx.fillStyle = cloakGrad;
    ctx.fill();

    // Hachuras de gravura clipadas no lado sombreado do manto!
    ctx.save();
    ctx.clip();
    drawEngravingHatch(ctx, -92, 52, 92, 210, 7, 0.24, true);
    // Dobra de lapela/capa
    ctx.strokeStyle = 'rgba(233, 228, 216, 0.14)';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(42, 62); ctx.quadraticCurveTo(64, 130, 56, 250);
    ctx.stroke();
    ctx.restore();

    traceCloak();
    ctx.strokeStyle = PASCAL.ink;
    ctx.lineWidth = 3.2;
    ctx.stroke();

    // Braço esquerdo apoiado suavemente + braço direito pousado sobre a escrivaninha
    ctx.strokeStyle = PASCAL.ink;
    ctx.lineWidth = 36;
    ctx.beginPath();
    ctx.moveTo(-82, 96); ctx.quadraticCurveTo(-112, 166, -98, 240);
    ctx.moveTo(80, 98); ctx.quadraticCurveTo(116, 152, 118, 204);
    ctx.stroke();
    ctx.strokeStyle = '#2E2723';
    ctx.lineWidth = 29;
    ctx.stroke();

    // Cabeça expressiva de Pascal em 3/4 (usando `editorial-rig.js` + cabelo ondulado `pascalWavy`!)
    ctx.save();
    ctx.translate(2, -46);
    ctx.rotate(0.03 + Math.sin(t * 0.8) * 0.015);
    ctx.scale(1.88, 1.88);
    drawExpressiveHead(ctx, {
      facing: 1,
      viewAngle: 'threeQuarter',
      t,
      seed: 1670,
      skin: '#E4C8AF', // tom sépia-papel suave de retrato histórico
      skinShade: '#BC997D',
      irisColor: '#4B443B',
      hairColor: '#362B24',
      hairStyle: 'pascalWavy',
      expression: 'neutral',
      gazeX: 0.42 + Math.sin(t * 0.65) * 0.16,
      gazeY: 0.16,
      ageLines: true,
      lw: 1.65,
    });
    ctx.restore();

    // Colarinho branco clássico do século XVII (*rabat* de linho com 2 abas retangulares SOBRE a base do pescoço!)
    ctx.fillStyle = PASCAL.parchment;
    ctx.strokeStyle = PASCAL.ink;
    ctx.lineWidth = 2.6;
    // Faixa superior abraçando o pescoço
    ctx.beginPath();
    ctx.moveTo(-36, 54);
    ctx.quadraticCurveTo(2, 72, 38, 54);
    ctx.lineTo(32, 44);
    ctx.quadraticCurveTo(2, 58, -30, 44);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Duas abas frontais do *rabat* francês
    roundRectPath(ctx, -22, 62, 22, 44, 4);
    ctx.fill();
    ctx.stroke();
    roundRectPath(ctx, 2, 62, 22, 44, 4);
    ctx.fill();
    ctx.stroke();

    ctx.restore(); // fim Pascal

    // ---- 2. ESCRIVANINHA DE CARVALHO + FÓLIO ABERTO + CASTIÇAL COM VELA ----
    const deskGrad = ctx.createLinearGradient(0, deskY, 0, h + 80);
    deskGrad.addColorStop(0, '#4E3C2F');
    deskGrad.addColorStop(1, '#2D2119');
    ctx.fillStyle = deskGrad;
    ctx.fillRect(-120, deskY, w + 240, h - deskY + 120);
    ctx.strokeStyle = PASCAL.ink;
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(-120, deskY); ctx.lineTo(w + 120, deskY); ctx.stroke();

    // Livro/manuscrito aberto sobre a mesa à frente de Pascal
    ctx.save();
    ctx.translate(w * 0.49, deskY + 16);
    ctx.fillStyle = PASCAL.parchmentWarm;
    ctx.strokeStyle = PASCAL.ink;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(-98, -14); ctx.lineTo(0, -6); ctx.lineTo(98, -14);
    ctx.lineTo(116, 36); ctx.lineTo(0, 44); ctx.lineTo(-116, 36);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0, -6); ctx.lineTo(0, 44); ctx.stroke();
    ctx.restore();

    // Vela tremulante em castiçal à direita de Pascal
    drawCandleInHolder(ctx, w * 0.65, deskY + 12, t, 1.04);

    // ---- 3. CRÉDITO HISTÓRICO LIMPO NO CANTO SUPERIOR DIREITO (100% LONGE DA LEGENDA) ----
    if (cp > 0.02) {
      ctx.save();
      ctx.globalAlpha = cp;
      const cx = w * 0.725;
      const cy = 120;
      ctx.strokeStyle = 'rgba(233, 228, 216, 0.35)';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(cx - 18, cy - 16);
      ctx.lineTo(cx - 18, cy + 56);
      ctx.stroke();

      ctx.fillStyle = PASCAL.parchment;
      ctx.font = '700 32px Georgia, "Times New Roman", serif';
      ctx.textAlign = 'left';
      ctx.fillText('Blaise Pascal', cx, cy + 12);

      ctx.fillStyle = 'rgba(233, 228, 216, 0.78)';
      ctx.font = 'italic 19px Georgia, "Times New Roman", serif';
      ctx.fillText('Pensamentos (pub. 1670)', cx, cy + 44);
      ctx.restore();
    }

    ctx.restore();
  }

  if (drawFg) {
    ctx.save();
    // Cantos desfocados em primeiro plano + poeira fina à luz da vela
    ctx.fillStyle = 'rgba(20, 15, 11, 0.56)';
    ctx.beginPath();
    ctx.ellipse(-26, h * 0.84, 96, 110, 0.25, 0, Math.PI * 2);
    ctx.fill();

    const rng = createRng('pascal_candle_dust');
    for (let i = 0; i < 16; i++) {
      const px = w * 0.28 + rng() * w * 0.56;
      const py = (80 + rng() * 440 - t * (6 + rng() * 6) + 800) % 480 + 40;
      ctx.fillStyle = `rgba(${PASCAL.candleGlow}, ${(0.16 + rng() * 0.18).toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(px + Math.sin(t * 1.1 + i) * 6, py, 1.3 + rng() * 1.5, 0, Math.PI * 2);
      ctx.fill();
    }

    drawVignette(ctx, w, h, '16, 12, 9', 0.46);
    ctx.restore();
  }
}

// ============================================================================
// 3. A2A_11 — MANUSCRITO COM PENA ("Tout le malheur des hommes") + MÃO ARTICULADA
// ============================================================================
export function drawQuillManuscriptInsert(ctx, w, h, t, {
  layer = 'all',
  writeProgress = 0,
} = {}) {
  const drawBg = layer === 'all' || layer === 'bg';
  const drawMid = layer === 'all' || layer === 'mid';
  const drawFg = layer === 'all' || layer === 'fg';
  const wp = clamp01(writeProgress);

  if (drawBg) {
    ctx.save();
    // Tampo de escrivaninha de nogueira antiga em close
    const deskGrad = ctx.createLinearGradient(0, 0, w, h);
    deskGrad.addColorStop(0, '#3C2D22');
    deskGrad.addColorStop(0.55, '#2E2219');
    deskGrad.addColorStop(1, '#1F1711');
    ctx.fillStyle = deskGrad;
    ctx.fillRect(-120, -80, w + 240, h + 160);

    ctx.strokeStyle = 'rgba(16, 10, 6, 0.28)';
    ctx.lineWidth = 2;
    for (let y = 18; y < h + 60; y += 34) {
      ctx.beginPath();
      ctx.moveTo(-100, y);
      ctx.bezierCurveTo(w * 0.32, y - 6, w * 0.66, y + 6, w + 100, y);
      ctx.stroke();
    }
    ctx.restore();
  }

  if (drawMid) {
    ctx.save();
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';

    // ---- 1. TINTEIRO DE VIDRO E LATÃO NO CANTO SUPERIOR ESQUERDO ----
    const ix = w * 0.13;
    const iy = h * 0.24;
    ctx.fillStyle = 'rgba(12, 8, 5, 0.42)';
    ctx.beginPath();
    ctx.ellipse(ix + 6, iy + 54, 48, 13, 0, 0, Math.PI * 2);
    ctx.fill();

    // Frasco facetado com tinta sépia escura
    roundRectPath(ctx, ix - 34, iy - 10, 68, 62, 12);
    ctx.fillStyle = '#332C28';
    ctx.fill();
    ctx.strokeStyle = PASCAL.ink;
    ctx.lineWidth = 2.8;
    ctx.stroke();
    roundRectPath(ctx, ix - 26, iy + 8, 52, 38, 6);
    ctx.fillStyle = '#1B1613';
    ctx.fill();
    // Gargalo metálico
    roundRectPath(ctx, ix - 18, iy - 28, 36, 20, 4);
    ctx.fillStyle = '#857054';
    ctx.fill();
    ctx.stroke();
    // Brilho sutil no vidro
    ctx.fillStyle = 'rgba(240, 232, 218, 0.22)';
    ctx.fillRect(ix - 24, iy - 2, 8, 40);

    // ---- 2. FOLHA DE PERGAMINHO #E9E4D8 COM TEXTO FRANCÊS 100% CORRETO ----
    const px = w * 0.21;
    const py = 54;
    const pw = w * 0.62;
    const ph = 502; // termina em y=556 -> 100% acima da legenda!

    ctx.fillStyle = 'rgba(12, 8, 5, 0.44)';
    roundRectPath(ctx, px + 10, py + 14, pw, ph, 5);
    ctx.fill();

    // Folha inferior ligeiramente desalinhada (sensação tátil de caderno/maço)
    ctx.save();
    ctx.translate(px + pw * 0.5, py + ph * 0.5);
    ctx.rotate(-0.018);
    roundRectPath(ctx, -pw * 0.5, -ph * 0.5, pw, ph, 4);
    ctx.fillStyle = PASCAL.parchmentShade;
    ctx.fill();
    ctx.strokeStyle = PASCAL.ink;
    ctx.lineWidth = 2.2;
    ctx.stroke();
    ctx.restore();

    // Folha principal em papel creme #E9E4D8
    roundRectPath(ctx, px, py, pw, ph, 4);
    const paperGrad = ctx.createLinearGradient(px, py, px + pw, py + ph);
    paperGrad.addColorStop(0, '#EFEAE0');
    paperGrad.addColorStop(0.7, PASCAL.parchment);
    paperGrad.addColorStop(1, '#DCD2BF');
    ctx.fillStyle = paperGrad;
    ctx.fill();

    ctx.save();
    ctx.clip();
    drawEngravingHatch(ctx, px, py, pw, 36, 9, 0.06, false);
    // Pautas suaves manuscritas
    ctx.strokeStyle = 'rgba(72, 58, 46, 0.14)';
    ctx.lineWidth = 1.2;
    for (let ly = py + 132; ly < py + ph - 50; ly += 66) {
      ctx.beginPath(); ctx.moveTo(px + 48, ly); ctx.lineTo(px + pw - 48, ly); ctx.stroke();
    }
    ctx.restore();

    roundRectPath(ctx, px, py, pw, ph, 4);
    ctx.strokeStyle = PASCAL.ink;
    ctx.lineWidth = 2.6;
    ctx.stroke();

    // Cabeçalho discreto do fragmento
    ctx.fillStyle = '#6E5B4C';
    ctx.font = 'italic 18px Georgia, "Times New Roman", serif';
    ctx.textAlign = 'left';
    ctx.fillText('Pensées · Fragment 139 (1670)', px + 56, py + 62);

    // Linhas manuscritas em francês 100% CORRETO ("Tout le malheur des hommes")
    const lines = [
      'Tout le malheur des hommes',
      "vient d'une seule chose,",
      'ne savoir pas demeurer en repos',
      'dans une chambre.',
    ];
    ctx.font = 'italic 36px Georgia, "Times New Roman", serif';
    ctx.fillStyle = '#2B211A';

    const totalChars = lines.reduce((acc, s) => acc + s.length, 0);
    const charsVisible = Math.max(4, Math.floor(wp * totalChars));
    let remaining = charsVisible;
    let tipX = px + 58;
    let tipY = py + 126;

    for (let i = 0; i < lines.length; i++) {
      const fullLine = lines[i];
      const ly = py + 126 + i * 66;
      if (remaining <= 0) break;
      const slice = fullLine.slice(0, Math.min(fullLine.length, remaining));
      ctx.fillText(slice, px + 56, ly);
      const metrics = ctx.measureText(slice);
      tipX = px + 56 + metrics.width + 2;
      tipY = ly - 4;
      remaining -= fullLine.length;
    }

    // ---- 3. PENA DE GANSO DETALHADA + MÃO ARTICULADA COM MANGA/PUNHO DE RENDA SÉC. XVII ----
    const nibJitterX = Math.sin(t * 22) * 1.4;
    const nibJitterY = Math.cos(t * 28) * 1.6;
    ctx.save();
    ctx.translate(tipX + nibJitterX, tipY + nibJitterY);

    // Gota fresca de tinta na ponta da pena
    ctx.fillStyle = '#221812';
    ctx.beginPath();
    ctx.arc(0, 2, 2.8, 0, Math.PI * 2);
    ctx.fill();

    // Haste da pena (raque) + barbas orgânicas detalhadas subindo para cima-direita
    ctx.save();
    ctx.rotate(-0.56);
    // Bico metálico/cortado da pena
    ctx.fillStyle = '#2A211B';
    ctx.beginPath();
    ctx.moveTo(0, 0); ctx.lineTo(18, -4); ctx.lineTo(18, 4); ctx.closePath();
    ctx.fill();

    // Barbas brancas-creme da pluma de ganso
    ctx.beginPath();
    ctx.moveTo(52, -2);
    ctx.bezierCurveTo(96, -34, 178, -40, 246, -12);
    ctx.quadraticCurveTo(212, 2, 184, 2);
    ctx.lineTo(192, -6);
    ctx.lineTo(176, 4);
    ctx.bezierCurveTo(136, 22, 86, 18, 52, 3);
    ctx.closePath();
    ctx.fillStyle = '#F2EDE2';
    ctx.fill();
    ctx.strokeStyle = PASCAL.ink;
    ctx.lineWidth = 2.4;
    ctx.stroke();

    // Nervuras finas da pluma
    ctx.strokeStyle = 'rgba(72, 60, 50, 0.34)';
    ctx.lineWidth = 1.2;
    for (let bx = 72; bx <= 216; bx += 16) {
      ctx.beginPath();
      ctx.moveTo(bx, -1); ctx.lineTo(bx + 12, -20);
      ctx.moveTo(bx, 2); ctx.lineTo(bx + 10, 14);
      ctx.stroke();
    }

    // Raque central da pena
    ctx.strokeStyle = '#C9BEAA';
    ctx.lineWidth = 4.2;
    ctx.beginPath();
    ctx.moveTo(16, 0); ctx.quadraticCurveTo(126, -6, 242, -11);
    ctx.stroke();
    ctx.strokeStyle = PASCAL.ink;
    ctx.lineWidth = 1.6;
    ctx.stroke();
    ctx.restore();

    // Mão articulada do séc. XVII segurando a pena com dedos reais (anelar/mínimo sob a palma, polegar e indicador segurando a haste!)
    ctx.save();
    ctx.translate(32, -8);

    // Dedos médio/anelar/mínimo curvados apoiando sobre o pergaminho
    ctx.fillStyle = '#C49A7C';
    ctx.strokeStyle = PASCAL.ink;
    ctx.lineWidth = 2.6;
    for (const [fx, fy, fw, fh] of [[6, 20, 32, 14], [18, 30, 30, 14], [30, 38, 26, 13]]) {
      roundRectPath(ctx, fx, fy, fw, fh, 7);
      ctx.fill();
      ctx.stroke();
    }

    // Dorso da mão + indicador curvado abraçando a haste da pena
    ctx.beginPath();
    ctx.moveTo(156, 2); // punho topo
    ctx.lineTo(86, -8); // dorso
    ctx.quadraticCurveTo(52, -16, 24, -14); // nó indicador
    ctx.quadraticCurveTo(2, -12, -6, 2); // ponta do indicador na pena
    ctx.quadraticCurveTo(2, 12, 22, 8);
    ctx.lineTo(54, 10);
    ctx.quadraticCurveTo(72, 34, 104, 34); // base da palma
    ctx.lineTo(156, 36); // punho baixo
    ctx.closePath();
    ctx.fillStyle = '#E5BE9E';
    ctx.fill();
    ctx.stroke();

    // Polegar frontal segurando firmemente a pena
    ctx.beginPath();
    ctx.moveTo(56, 22);
    ctx.quadraticCurveTo(26, 22, 4, 14);
    ctx.quadraticCurveTo(-4, 8, 4, 2);
    ctx.quadraticCurveTo(24, 2, 52, 8);
    ctx.closePath();
    ctx.fillStyle = '#EBC6A8';
    ctx.fill();
    ctx.stroke();

    // Punho de renda/linho creme plissado + manga de lã escura estendendo muito além da borda direita!
    ctx.fillStyle = PASCAL.parchment;
    roundRectPath(ctx, 144, -8, 34, 54, 8);
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = 'rgba(72, 60, 50, 0.35)';
    ctx.lineWidth = 1.6;
    for (let ry = 0; ry <= 38; ry += 10) {
      ctx.beginPath(); ctx.moveTo(148, ry); ctx.lineTo(174, ry); ctx.stroke();
    }

    ctx.beginPath();
    ctx.moveTo(176, -12);
    ctx.lineTo(1280, 96);
    ctx.lineTo(1280, 214);
    ctx.lineTo(176, 50);
    ctx.closePath();
    ctx.fillStyle = '#2B231E';
    ctx.fill();
    ctx.strokeStyle = PASCAL.ink;
    ctx.lineWidth = 2.8;
    ctx.stroke();

    ctx.restore(); // fim mão
    ctx.restore(); // fim pena+mão

    ctx.restore();
  }

  if (drawFg) {
    ctx.save();
    // Brilho lateral suave da vela fora de quadro (superior esquerdo)
    const flick = 0.92 + 0.08 * Math.sin(t * 7.8);
    const cLight = ctx.createRadialGradient(w * 0.08, h * 0.14, 10, w * 0.18, h * 0.24, 420);
    cLight.addColorStop(0, `rgba(${PASCAL.candleGlow}, ${(0.24 * flick).toFixed(3)})`);
    cLight.addColorStop(1, `rgba(${PASCAL.candleGlow}, 0)`);
    ctx.fillStyle = cLight;
    ctx.fillRect(-80, -60, 560, 480);

    drawVignette(ctx, w, h, '16, 12, 9', 0.42);
    ctx.restore();
  }
}

// ============================================================================
// 4. A2A_12 — QUARTO SILENCIOSO DO SÉC. XVII (CADEIRA LATERAL + HUMANO ESGUIO COMPLETO!)
//    (ZERO boneco de placa de banheiro; 100% coerência espacial Móvel × Pose!)
// ============================================================================
export function drawSeventeenthRoomWide(ctx, w, h, t, { layer = 'all' } = {}) {
  const drawBg = layer === 'all' || layer === 'bg';
  const drawMid = layer === 'all' || layer === 'mid';
  const drawFg = layer === 'all' || layer === 'fg';

  const floorY = h * 0.67; // 482 px -> cadeira + sapatos no assoalho 100% ACIMA da legenda!

  if (drawBg) {
    ctx.save();
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';

    // Parede de reboco antigo sépia/creme-escuro + vigas de carvalho no teto
    const wallGrad = ctx.createLinearGradient(0, 0, w, floorY);
    wallGrad.addColorStop(0, '#2B241E');
    wallGrad.addColorStop(0.55, '#3E352D');
    wallGrad.addColorStop(1, '#312A24');
    ctx.fillStyle = wallGrad;
    ctx.fillRect(-120, -80, w + 240, floorY + 80);

    // Vigas de madeira no topo + pilastras verticais
    ctx.fillStyle = '#241D17';
    ctx.fillRect(-120, -80, w + 240, 106);
    ctx.strokeStyle = PASCAL.ink;
    ctx.lineWidth = 2.6;
    ctx.beginPath(); ctx.moveTo(-120, 26); ctx.lineTo(w + 120, 26); ctx.stroke();

    // Lambris baixos de madeira na parede
    ctx.fillStyle = '#2D241D';
    ctx.fillRect(-120, floorY - 108, w + 240, 108);
    ctx.strokeStyle = PASCAL.ink;
    ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.moveTo(-120, floorY - 108); ctx.lineTo(w + 120, floorY - 108); ctx.stroke();
    for (let px = -40; px < w + 80; px += 140) {
      ctx.strokeStyle = 'rgba(20, 15, 11, 0.45)';
      ctx.strokeRect(px + 12, floorY - 94, 116, 80);
    }

    // Assoalho de tábuas largas em perspectiva real
    const flGrad = ctx.createLinearGradient(0, floorY, 0, h + 80);
    flGrad.addColorStop(0, '#44352A');
    flGrad.addColorStop(1, '#261D17');
    ctx.fillStyle = flGrad;
    ctx.fillRect(-120, floorY, w + 240, h - floorY + 120);

    ctx.strokeStyle = 'rgba(18, 12, 8, 0.36)';
    ctx.lineWidth = 2;
    for (let fy = floorY + 26; fy < h + 60; fy += 30) {
      ctx.beginPath(); ctx.moveTo(-120, fy); ctx.lineTo(w + 120, fy); ctx.stroke();
    }
    for (let px = -140; px < w + 200; px += 155) {
      ctx.beginPath();
      ctx.moveTo(px, floorY);
      ctx.lineTo(px + (px - w * 0.5) * 0.44, h + 80);
      ctx.stroke();
    }

    // ---- JANELA ALTA COM CHUMBO À DIREITA + FACHO DIAGONAL DE LUAR NO ASSOALHO ----
    const wx = w * 0.72;
    const wy = 78;
    const ww = 186;
    const wh = 276;

    // Recesso profundo de pedra/reboco da janela
    ctx.fillStyle = '#241E19';
    ctx.fillRect(wx - 16, wy - 14, ww + 32, wh + 28);
    ctx.strokeStyle = PASCAL.ink;
    ctx.lineWidth = 2.8;
    ctx.strokeRect(wx - 16, wy - 14, ww + 32, wh + 28);

    // Céu noturno com luar suave atrás do vitral quadriculado
    const nightGrad = ctx.createLinearGradient(wx, wy, wx, wy + wh);
    nightGrad.addColorStop(0, '#273346');
    nightGrad.addColorStop(1, '#445368');
    ctx.fillStyle = nightGrad;
    ctx.fillRect(wx, wy, ww, wh);

    ctx.fillStyle = 'rgba(235, 240, 248, 0.82)';
    ctx.beginPath();
    ctx.arc(wx + ww * 0.68, wy + 68, 18, 0, Math.PI * 2);
    ctx.fill();

    // Grade de chumbo da janela do séc. XVII
    ctx.strokeStyle = '#241E19';
    ctx.lineWidth = 4;
    ctx.strokeRect(wx, wy, ww, wh);
    ctx.lineWidth = 2.4;
    for (let lx = wx + ww / 3; lx < wx + ww - 5; lx += ww / 3) {
      ctx.beginPath(); ctx.moveTo(lx, wy); ctx.lineTo(lx, wy + wh); ctx.stroke();
    }
    for (let ly = wy + wh / 4; ly < wy + wh - 5; ly += wh / 4) {
      ctx.beginPath(); ctx.moveTo(wx, ly); ctx.lineTo(wx + ww, ly); ctx.stroke();
    }

    // Facho volumétrico diagonal de luar caindo sobre o assoalho e o personagem!
    const moonBeam = ctx.createLinearGradient(wx + ww * 0.5, wy + 60, w * 0.40, floorY + 90);
    moonBeam.addColorStop(0, `rgba(${PASCAL.moonLight}, 0.24)`);
    moonBeam.addColorStop(0.55, `rgba(${PASCAL.moonLight}, 0.11)`);
    moonBeam.addColorStop(1, `rgba(${PASCAL.moonLight}, 0)`);
    ctx.fillStyle = moonBeam;
    ctx.beginPath();
    ctx.moveTo(wx, wy);
    ctx.lineTo(wx + ww, wy);
    ctx.lineTo(w * 0.68, floorY + 95);
    ctx.lineTo(w * 0.26, floorY + 95);
    ctx.closePath();
    ctx.fill();

    // Projeção luminosa da grade da janela sobre o assoalho
    ctx.fillStyle = `rgba(${PASCAL.moonLight}, 0.12)`;
    ctx.beginPath();
    ctx.moveTo(w * 0.42, floorY + 8);
    ctx.lineTo(w * 0.68, floorY + 8);
    ctx.lineTo(w * 0.61, floorY + 76);
    ctx.lineTo(w * 0.34, floorY + 76);
    ctx.closePath();
    ctx.fill();

    ctx.restore();
  }

  if (drawMid) {
    ctx.save();
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';

    const breath = (idleBreath(t, 3.6) - 0.5) * 2.2;
    const lw = 2.8;

    // ---- 1. MESA DE MADEIRA DO SÉC. XVII COM VELA QUIETA À DIREITA ----
    const tx = w * 0.57;
    const ty = floorY - 76;
    const tw = 166;

    ctx.fillStyle = 'rgba(14, 10, 8, 0.42)';
    ctx.beginPath();
    ctx.ellipse(tx + tw * 0.5, floorY + 34, tw * 0.52, 12, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#38291E';
    ctx.strokeStyle = PASCAL.ink;
    ctx.lineWidth = 2.6;
    ctx.fillRect(tx + 16, ty + 14, 13, 94);
    ctx.strokeRect(tx + 16, ty + 14, 13, 94);
    ctx.fillRect(tx + tw - 29, ty + 14, 13, 94);
    ctx.strokeRect(tx + tw - 29, ty + 14, 13, 94);

    roundRectPath(ctx, tx, ty, tw, 16, 4);
    ctx.fillStyle = '#574131';
    ctx.fill();
    ctx.stroke();

    // Livro fechado + vela silenciosa na mesa
    roundRectPath(ctx, tx + 20, ty - 11, 56, 11, 2);
    ctx.fillStyle = '#5E4234';
    ctx.fill();
    ctx.stroke();
    drawCandleInHolder(ctx, tx + 118, ty, t, 0.66);

    // ---- 2. CADEIRA DE MADEIRA DE ÉPOCA (ORIENTADA DE LADO PARA A DIREITA!) + PERSONAGEM ESGUIO COMPLETO ----
    const chX = w * 0.38;
    const seatY = floorY - 46; // assento em y=436 -> pés no piso em y=526 (100% ACIMA da legenda!)

    // Sombra realista no assoalho sob cadeira e pés
    ctx.fillStyle = 'rgba(14, 10, 8, 0.44)';
    ctx.beginPath();
    ctx.ellipse(chX + 36, floorY + 46, 94, 15, 0, 0, Math.PI * 2);
    ctx.fill();

    // Estrutura traseira e pernas da cadeira de carvalho (orientação LATERAL -> combinando 100% com pose lateral 3/4!)
    ctx.fillStyle = '#3B2C21';
    ctx.strokeStyle = PASCAL.ink;
    ctx.lineWidth = lw;
    // Perna traseira + encosto alto torneado
    roundRectPath(ctx, chX - 38, seatY - 122, 16, 208, 4);
    ctx.fill();
    ctx.stroke();
    // Perna dianteira da cadeira
    roundRectPath(ctx, chX + 34, seatY + 8, 14, 78, 3);
    ctx.fill();
    ctx.stroke();
    // Travessa horizontal inferior
    ctx.fillRect(chX - 24, seatY + 52, 60, 10);
    ctx.strokeRect(chX - 24, seatY + 52, 60, 10);
    // Assento de madeira maciça
    roundRectPath(ctx, chX - 42, seatY, 96, 15, 4);
    ctx.fillStyle = '#564131';
    ctx.fill();
    ctx.stroke();

    // PERSONAGEM HUMANO COMPLETO ESGUIO SENTADO NA CADEIRA LATERAL (ZERO BONECO DE PLACA DE BANHEIRO!)
    ctx.save();
    ctx.translate(chX + 4, seatY + 2); // quadril apoiado exatamente sobre o assento!

    // Perna de trás (calção de época escuro + meia clara + sapato com fivela)
    ctx.fillStyle = '#2B2521';
    ctx.strokeStyle = PASCAL.ink;
    ctx.lineWidth = lw;
    ctx.beginPath();
    ctx.moveTo(-12, -10);
    ctx.lineTo(54, -10);
    ctx.quadraticCurveTo(72, -10, 74, 10);
    ctx.lineTo(74, 48);
    ctx.lineTo(54, 48);
    ctx.lineTo(48, 12);
    ctx.lineTo(-12, 12);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Meia + sapato de trás
    ctx.fillStyle = '#CFC7B8';
    ctx.fillRect(55, 46, 18, 34);
    ctx.strokeRect(55, 46, 18, 34);
    ctx.fillStyle = '#251F1B';
    ctx.beginPath();
    ctx.moveTo(52, 76); ctx.lineTo(76, 76);
    ctx.quadraticCurveTo(96, 78, 94, 88); ctx.lineTo(50, 88);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Perna da frente (esguia, joelho dobrado na quina do assento, sapato no assoalho)
    ctx.fillStyle = '#3B322C';
    ctx.beginPath();
    ctx.moveTo(-18, -8);
    ctx.lineTo(46, -8);
    ctx.quadraticCurveTo(64, -8, 66, 12);
    ctx.lineTo(62, 50);
    ctx.lineTo(42, 50);
    ctx.lineTo(40, 14);
    ctx.lineTo(-18, 14);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Meia + sapato dianteiro
    ctx.fillStyle = '#DDD5C7';
    ctx.fillRect(43, 48, 18, 36);
    ctx.strokeRect(43, 48, 18, 36);
    ctx.fillStyle = '#302823';
    ctx.beginPath();
    ctx.moveTo(40, 78); ctx.lineTo(64, 78);
    ctx.quadraticCurveTo(86, 80, 84, 91); ctx.lineTo(38, 91);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Tronco esguio ligeiramente inclinado para frente em repouso inquieto (proporção Rua das Palmeiras 2!)
    ctx.save();
    ctx.translate(-8, -4 + breath * 0.6);
    ctx.rotate(0.14);

    // Casaco de época esguio (largura 54 px em 3/4 lateral!)
    roundRectPath(ctx, -26, -92, 54, 96, 18);
    const coatGrad = ctx.createLinearGradient(-26, -92, 28, 0);
    coatGrad.addColorStop(0, '#2B2420');
    coatGrad.addColorStop(1, '#483D35');
    ctx.fillStyle = coatGrad;
    ctx.fill();
    ctx.strokeStyle = PASCAL.ink;
    ctx.lineWidth = lw;
    ctx.stroke();

    // Cabeça expressiva 3/4 (`editorial-rig.js`, generosa e proporcional ao tronco esguio!)
    ctx.save();
    ctx.translate(4, -124 + breath * 0.35);
    ctx.rotate(-0.08 + Math.sin(t * 0.85) * 0.02);
    ctx.scale(0.74, 0.74);
    drawExpressiveHead(ctx, {
      facing: 1,
      viewAngle: 'threeQuarter',
      t,
      seed: 1672,
      skin: '#E4C8AF',
      skinShade: '#BA967A',
      irisColor: '#48433D',
      hairColor: '#3B2F27',
      hairStyle: 'pascalWavy',
      expression: 'uneasy',
      gazeX: 0.45 + Math.sin(t * 0.7) * 0.25,
      gazeY: 0.14,
      lw: 3.3,
    });
    ctx.restore();

    // Colarinho branco sobre a base do pescoço
    ctx.beginPath();
    ctx.moveTo(-13, -90);
    ctx.quadraticCurveTo(4, -78, 20, -88);
    ctx.lineTo(16, -96);
    ctx.quadraticCurveTo(4, -88, -10, -96);
    ctx.closePath();
    ctx.fillStyle = PASCAL.parchment;
    ctx.fill();
    ctx.strokeStyle = PASCAL.ink;
    ctx.lineWidth = 2.2;
    ctx.stroke();

    // Braço esguio nascendo do ombro, cotovelo apoiado no joelho e mãos unidas em inquietação!
    ctx.strokeStyle = PASCAL.ink;
    ctx.lineWidth = 18;
    ctx.beginPath();
    ctx.moveTo(-4, -76);
    ctx.quadraticCurveTo(10, -32, 44, -18);
    ctx.stroke();
    ctx.strokeStyle = '#3E342D';
    ctx.lineWidth = 13;
    ctx.stroke();

    // Punho de linho + mãos unidas apoiadas sobre o joelho
    roundRectPath(ctx, 36, -25, 11, 15, 3);
    ctx.fillStyle = PASCAL.parchment;
    ctx.fill();
    ctx.strokeStyle = PASCAL.ink;
    ctx.lineWidth = 2.2;
    ctx.stroke();

    ctx.fillStyle = '#E4C8AF';
    ctx.beginPath();
    ctx.ellipse(54, -17, 10, 7.5, 0.1, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.restore(); // fim tronco
    ctx.restore(); // fim personagem

    ctx.restore();
  }

  if (drawFg) {
    ctx.save();
    // Moldura de viga/batente escuro em primeiro plano (paralaxe real)
    ctx.fillStyle = 'rgba(20, 15, 11, 0.62)';
    ctx.fillRect(-100, -80, 142, h + 160);
    ctx.fillRect(w - 42, -80, 142, h + 160);

    // Poeira flutuando no facho de luar
    const rng = createRng('room_1670_dust');
    for (let i = 0; i < 22; i++) {
      const px = w * 0.30 + rng() * w * 0.56;
      const py = (60 + rng() * 440 + t * (5 + rng() * 6)) % 460 + 50;
      ctx.fillStyle = `rgba(${PASCAL.moonLight}, ${(0.18 + rng() * 0.22).toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(px + Math.sin(t * 0.9 + i) * 7, py, 1.3 + rng() * 1.6, 0, Math.PI * 2);
      ctx.fill();
    }

    drawVignette(ctx, w, h, '14, 11, 9', 0.44);
    ctx.restore();
  }
}

// ============================================================================
// 5. A2A_13 — PORTA ANTIGA ABRINDO PARA O MUNDO MODERNO ("fuga antiga")
// ============================================================================
export function drawOldEscapeBridge(ctx, w, h, t, {
  layer = 'all',
  doorOpen = 0,
} = {}) {
  const drawBg = layer === 'all' || layer === 'bg';
  const drawMid = layer === 'all' || layer === 'mid';
  const drawFg = layer === 'all' || layer === 'fg';
  const dOpen = clamp01(doorOpen);

  const floorY = h * 0.72;
  const doorX = w * 0.37;
  const doorY = h * 0.13;
  const doorW = 280;
  const doorH = floorY - doorY;

  if (drawBg) {
    ctx.save();
    // Parede histórica de pedra/reboco quente-sépia envolvendo a porta antiga
    const wallGrad = ctx.createLinearGradient(0, 0, w, floorY);
    wallGrad.addColorStop(0, '#2C251F');
    wallGrad.addColorStop(0.5, '#3E342C');
    wallGrad.addColorStop(1, '#26201B');
    ctx.fillStyle = wallGrad;
    ctx.fillRect(-120, -80, w + 240, floorY + 80);

    // Blocos sutis de cantaria ao redor do arco da porta
    ctx.strokeStyle = 'rgba(20, 15, 11, 0.32)';
    ctx.lineWidth = 2;
    for (let y = 24; y < floorY; y += 64) {
      ctx.beginPath(); ctx.moveTo(-100, y); ctx.lineTo(w + 100, y); ctx.stroke();
    }

    // Assoalho antigo em perspectiva
    const flGrad = ctx.createLinearGradient(0, floorY, 0, h + 80);
    flGrad.addColorStop(0, '#403329');
    flGrad.addColorStop(1, '#1E1814');
    ctx.fillStyle = flGrad;
    ctx.fillRect(-120, floorY, w + 240, h - floorY + 120);

    ctx.restore();
  }

  if (drawMid) {
    ctx.save();
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';

    // ---- 1. VÃO INTERNO DA PORTA: CORREDOR MODERNO AZUL-ARDÓSIA + CELULAR PULSANDO EM #E0483E! ----
    const modGrad = ctx.createLinearGradient(doorX, doorY, doorX, floorY);
    modGrad.addColorStop(0, '#121824');
    modGrad.addColorStop(0.6, '#1E283B');
    modGrad.addColorStop(1, '#151D2C');
    ctx.fillStyle = modGrad;
    ctx.fillRect(doorX, doorY, doorW, doorH);

    // Fenda luminosa no assoalho que expande conforme a porta abre!
    if (dOpen > 0.02) {
      const spill = ctx.createLinearGradient(doorX + doorW * 0.5, floorY, doorX + doorW * 0.5, h);
      spill.addColorStop(0, `rgba(142, 184, 232, ${(0.28 * dOpen).toFixed(3)})`);
      spill.addColorStop(1, 'rgba(142, 184, 232, 0)');
      ctx.fillStyle = spill;
      ctx.beginPath();
      ctx.moveTo(doorX + doorW * (1 - dOpen * 0.88), floorY);
      ctx.lineTo(doorX + doorW, floorY);
      ctx.lineTo(doorX + doorW + 180 * dOpen, h + 60);
      ctx.lineTo(doorX - 110 * dOpen, h + 60);
      ctx.closePath();
      ctx.fill();
    }

    // Interior moderno clipado no vão da porta (linhas de perspectiva + smartphone brilhando em #E0483E)
    ctx.save();
    ctx.beginPath();
    ctx.rect(doorX, doorY, doorW, doorH);
    ctx.clip();

    // Grade sutil de corredor contemporâneo
    ctx.strokeStyle = 'rgba(160, 192, 232, 0.14)';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(doorX, doorY); ctx.lineTo(doorX + doorW * 0.5, doorY + doorH * 0.42);
    ctx.moveTo(doorX + doorW, doorY); ctx.lineTo(doorX + doorW * 0.5, doorY + doorH * 0.42);
    ctx.moveTo(doorX, floorY); ctx.lineTo(doorX + doorW * 0.5, doorY + doorH * 0.65);
    ctx.moveTo(doorX + doorW, floorY); ctx.lineTo(doorX + doorW * 0.5, doorY + doorH * 0.65);
    ctx.stroke();

    // Smartphone moderno flutuando sutilmente no centro do vão (eco visual da fuga antiga -> moderna)
    const phCx = doorX + doorW * 0.54;
    const phCy = doorY + doorH * 0.48 + Math.sin(t * 2.2) * 5;
    const pulse = 0.78 + 0.22 * Math.sin(t * 3.6);
    const rGlow = ctx.createRadialGradient(phCx, phCy, 6, phCx, phCy, 130);
    rGlow.addColorStop(0, `rgba(${VL01_PALETTE.signalRedGlow}, ${(0.48 * pulse * Math.max(0.25, dOpen)).toFixed(3)})`);
    rGlow.addColorStop(0.55, `rgba(${VL01_PALETTE.signalRedGlow}, ${(0.14 * pulse * Math.max(0.25, dOpen)).toFixed(3)})`);
    rGlow.addColorStop(1, `rgba(${VL01_PALETTE.signalRedGlow}, 0)`);
    ctx.fillStyle = rGlow;
    ctx.fillRect(doorX, doorY, doorW, doorH);

    roundRectPath(ctx, phCx - 28, phCy - 52, 56, 104, 10);
    ctx.fillStyle = '#1D222D';
    ctx.fill();
    ctx.strokeStyle = '#9FB6D4';
    ctx.lineWidth = 2.2;
    ctx.stroke();
    roundRectPath(ctx, phCx - 22, phCy - 42, 44, 82, 5);
    ctx.fillStyle = '#2A2229';
    ctx.fill();
    // Ponto de notificação vermelho-sinal #E0483E
    ctx.fillStyle = VL01_PALETTE.signalRed;
    ctx.beginPath();
    ctx.arc(phCx, phCy - 8, 9 * (0.9 + 0.1 * pulse), 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255, 224, 218, 0.75)';
    roundRectPath(ctx, phCx - 14, phCy + 10, 28, 6, 3);
    ctx.fill();
    ctx.restore();

    // ---- 2. BATENTE DE PEDRA/CARVALHO + FOLHA DA PORTA ANTIGA ABRINDO EM PERSPECTIVA ----
    ctx.strokeStyle = '#574537';
    ctx.lineWidth = 14;
    ctx.strokeRect(doorX - 7, doorY - 7, doorW + 14, doorH + 7);
    ctx.strokeStyle = PASCAL.ink;
    ctx.lineWidth = 3;
    ctx.strokeRect(doorX - 14, doorY - 14, doorW + 28, doorH + 14);

    // Folha da porta girando na dobradiça esquerda (`dOpen: 0 -> 1`)
    const leafW = doorW * (1 - dOpen * 0.76);
    const skewY = dOpen * 26;
    ctx.beginPath();
    ctx.moveTo(doorX, doorY);
    ctx.lineTo(doorX + leafW, doorY + skewY);
    ctx.lineTo(doorX + leafW, floorY + skewY * 0.85);
    ctx.lineTo(doorX, floorY);
    ctx.closePath();
    const woodGrad = ctx.createLinearGradient(doorX, doorY, doorX + Math.max(24, leafW), doorY);
    woodGrad.addColorStop(0, '#4E3B2D');
    woodGrad.addColorStop(0.6, '#3D2E23');
    woodGrad.addColorStop(1, '#2D2118');
    ctx.fillStyle = woodGrad;
    ctx.fill();
    ctx.strokeStyle = PASCAL.ink;
    ctx.lineWidth = 3;
    ctx.stroke();

    // Almofadas esculpidas da porta antiga + ferragens de ferro forjado
    if (leafW > 52) {
      const m = leafW * 0.16;
      const drawPanel = (y0, y1) => {
        ctx.beginPath();
        ctx.moveTo(doorX + m, y0 + skewY * 0.16);
        ctx.lineTo(doorX + leafW - m, y0 + skewY * 0.84);
        ctx.lineTo(doorX + leafW - m, y1 + skewY * 0.84);
        ctx.lineTo(doorX + m, y1 + skewY * 0.16);
        ctx.closePath();
        ctx.strokeStyle = 'rgba(24, 17, 12, 0.65)';
        ctx.lineWidth = 2.4;
        ctx.stroke();
      };
      drawPanel(doorY + 26, doorY + doorH * 0.44);
      drawPanel(doorY + doorH * 0.52, floorY - 26);

      // Maçaneta / argola de ferro forjado
      const kx = doorX + leafW * 0.84;
      const ky = doorY + doorH * 0.54 + skewY * 0.84;
      ctx.fillStyle = '#7D6A52';
      ctx.strokeStyle = PASCAL.ink;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.arc(kx, ky, 9, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }

    // Dobradiças de ferro na borda esquerda
    ctx.fillStyle = '#25201D';
    ctx.fillRect(doorX - 4, doorY + 46, 22, 12);
    ctx.fillRect(doorX - 4, floorY - 68, 22, 12);

    ctx.restore();
  }

  if (drawFg) {
    ctx.save();
    // Pilar/arco escuro nas bordas (paralaxe real)
    ctx.fillStyle = 'rgba(18, 14, 11, 0.56)';
    ctx.fillRect(-100, -80, 128, h + 160);
    ctx.fillRect(w - 28, -80, 128, h + 160);
    drawVignette(ctx, w, h, '14, 12, 11', 0.44);
    ctx.restore();
  }
}

// ============================================================================
// 6. A2A_14 — RE-HOOK 2 ("o que acorda no seu cérebro no segundo em que o barulho para?")
//    (RIG EXPRESSIVO 3/4 + FILAMENTOS NEURAIS ACENDENDO PARA O ATO 2B!)
// ============================================================================
export function drawRehook2BrainAwaken(ctx, w, h, t, {
  layer = 'all',
  quietProgress = 0,
  neuralAwaken = 0,
} = {}) {
  const drawBg = layer === 'all' || layer === 'bg';
  const drawMid = layer === 'all' || layer === 'mid';
  const drawFg = layer === 'all' || layer === 'fg';
  const qp = clamp01(quietProgress);
  const na = clamp01(neuralAwaken);

  if (drawBg) {
    ctx.save();
    // Fundo azul-ardósia profundo (#12161F) com silêncio crescendo
    const bgGrad = ctx.createRadialGradient(w * 0.50, h * 0.42, 30, w * 0.50, h * 0.45, w * 0.72);
    bgGrad.addColorStop(0, '#1C2536');
    bgGrad.addColorStop(0.55, '#131823');
    bgGrad.addColorStop(1, '#0C1018');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(-120, -80, w + 240, h + 160);

    // Ondas de ruído externo que se acalmam e desaparecem quando `quietProgress -> 1`!
    const noiseAlpha = (1 - qp * 0.92) * 0.22;
    if (noiseAlpha > 0.01) {
      ctx.strokeStyle = `rgba(186, 206, 232, ${noiseAlpha.toFixed(3)})`;
      ctx.lineWidth = 1.8;
      for (let i = 0; i < 6; i++) {
        const yBase = 90 + i * 94;
        ctx.beginPath();
        for (let x = -80; x <= w + 80; x += 28) {
          const amp = (1 - qp * 0.92) * (10 + (i % 3) * 6);
          const y = yBase + Math.sin(x * 0.025 + t * (4.2 + i * 0.5)) * amp;
          if (x === -80) ctx.moveTo(x, y); else ctx.lineTo(x, y);
        }
        ctx.stroke();
      }
    }

    // Aura neural azul-gelo acendendo atrás da cabeça quando o barulho para!
    if (na > 0.02) {
      const nGlow = ctx.createRadialGradient(w * 0.50, h * 0.36, 18, w * 0.50, h * 0.38, 340);
      nGlow.addColorStop(0, `rgba(${PASCAL.neuralGlow}, ${(0.34 * na).toFixed(3)})`);
      nGlow.addColorStop(0.50, `rgba(${PASCAL.neuralGlow}, ${(0.10 * na).toFixed(3)})`);
      nGlow.addColorStop(1, `rgba(${PASCAL.neuralGlow}, 0)`);
      ctx.fillStyle = nGlow;
      ctx.fillRect(w * 0.14, -40, w * 0.72, h * 0.85);
    }

    ctx.restore();
  }

  if (drawMid) {
    ctx.save();
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    const breath = (idleBreath(t, 3.2) - 0.5) * 2.8;

    // ---- 1. BUSTO ESGUIO + CABEÇA EXPRESSIVA EM 3/4 (PADRÃO `editorial-rig.js`, ZERO PERFIL CHAPADO!) ----
    ctx.save();
    ctx.translate(w * 0.50, h * 0.52 + breath);

    // Tronco esguio proporcional (`torsoW = 186 px` para cabeça `~184 px`!)
    roundRectPath(ctx, -92, 56, 184, 210, 44);
    const swGrad = ctx.createLinearGradient(-92, 56, 92, 220);
    swGrad.addColorStop(0, '#1D2534');
    swGrad.addColorStop(0.55, '#293448');
    swGrad.addColorStop(1, '#34425B');
    ctx.fillStyle = swGrad;
    ctx.fill();
    ctx.strokeStyle = RIG_INK;
    ctx.lineWidth = 3.2;
    ctx.stroke();

    // Braços esguios laterais
    ctx.strokeStyle = RIG_INK;
    ctx.lineWidth = 36;
    ctx.beginPath();
    ctx.moveTo(-88, 102); ctx.quadraticCurveTo(-114, 178, -108, 265);
    ctx.moveTo(88, 102); ctx.quadraticCurveTo(114, 178, 108, 265);
    ctx.stroke();
    ctx.strokeStyle = '#252F42';
    ctx.lineWidth = 29;
    ctx.stroke();

    // Cabeça expressiva 3/4 (olhos abrem atentos quando o silêncio bate!)
    ctx.save();
    ctx.translate(0, -52);
    ctx.scale(2.02, 2.02);
    drawExpressiveHead(ctx, {
      facing: 1,
      viewAngle: 'threeQuarter',
      t,
      seed: 99,
      skin: '#DAB59A',
      skinShade: '#A9856E',
      irisColor: '#4A739C',
      hairColor: '#25232A',
      hairStyle: 'shortSidePart',
      expression: na > 0.45 ? 'tempted' : 'restless',
      gazeX: lerp(0.42, 0.15, na),
      gazeY: lerp(0.15, -0.06, na),
      lw: 1.55,
    });
    ctx.restore();

    // Gola clara sobre a base do pescoço
    ctx.beginPath();
    ctx.moveTo(-42, 58);
    ctx.quadraticCurveTo(0, 86, 42, 58);
    ctx.lineTo(35, 46);
    ctx.quadraticCurveTo(0, 68, -35, 46);
    ctx.closePath();
    ctx.fillStyle = '#D5D2CA';
    ctx.fill();
    ctx.strokeStyle = RIG_INK;
    ctx.lineWidth = 3;
    ctx.stroke();

    // ---- 2. REDE DE FILAMENTOS NEURAIS ACENDENDO NO CRÂNIO (PRELÚDIO DA DMN DO ATO 2B!) ----
    if (na > 0.03) {
      ctx.save();
      ctx.translate(0, -104); // posicionado limpo na região superior do crânio/córtex
      const nodes = [
        { x: -64, y: -10 }, // córtex posterior
        { x: -30, y: -48 }, // parietal superior
        { x: 18, y: -52 },  // cingulado anterior
        { x: 64, y: -16 },  // pré-frontal medial
        { x: -20, y: -6 },  // núcleo central
        { x: 28, y: -12 },  // nó frontal interno
        { x: -74, y: 20 },  // temporal posterior
        { x: 46, y: 18 },   // frontal baixo
      ];
      const edges = [
        [0, 1], [1, 2], [2, 3], [0, 4], [1, 4], [2, 5], [3, 5], [4, 5], [0, 6], [6, 4], [5, 7], [3, 7],
      ];

      // Halo suave translúcido dentro da abóbada craniana
      const brainHalo = ctx.createRadialGradient(0, -18, 8, 0, -18, 98);
      brainHalo.addColorStop(0, `rgba(${PASCAL.neuralGlow}, ${(0.42 * na).toFixed(3)})`);
      brainHalo.addColorStop(0.65, `rgba(${PASCAL.neuralGlow}, ${(0.14 * na).toFixed(3)})`);
      brainHalo.addColorStop(1, `rgba(${PASCAL.neuralGlow}, 0)`);
      ctx.fillStyle = brainHalo;
      ctx.beginPath();
      ctx.ellipse(0, -18, 96, 68, 0, 0, Math.PI * 2);
      ctx.fill();

      // Filamentos sinápticos curvos iluminando em cascata!
      for (let e = 0; e < edges.length; e++) {
        const [aIdx, bIdx] = edges[e];
        const a = nodes[aIdx];
        const b = nodes[bIdx];
        const edgeProg = clamp01((na - e * 0.05) / 0.45);
        if (edgeProg <= 0.01) continue;

        const ex = lerp(a.x, b.x, edgeProg);
        const ey = lerp(a.y, b.y, edgeProg);
        const cx = (a.x + b.x) * 0.5;
        const cy = (a.y + b.y) * 0.5 - 10;

        ctx.strokeStyle = `rgba(${PASCAL.neuralGlow}, ${(0.78 * edgeProg).toFixed(3)})`;
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.quadraticCurveTo(lerp(a.x, cx, edgeProg), lerp(a.y, cy, edgeProg), ex, ey);
        ctx.stroke();

        // Impulso luminoso correndo ao longo do axônio!
        if (edgeProg > 0.7) {
          const sp = (t * 1.4 + e * 0.27) % 1;
          const sx = (1 - sp) * (1 - sp) * a.x + 2 * (1 - sp) * sp * cx + sp * sp * b.x;
          const sy = (1 - sp) * (1 - sp) * a.y + 2 * (1 - sp) * sp * cy + sp * sp * b.y;
          ctx.fillStyle = 'rgba(255, 255, 255, 0.90)';
          ctx.beginPath();
          ctx.arc(sx, sy, 2.6, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // Nós sinápticos pulsantes
      for (let n = 0; n < nodes.length; n++) {
        const nd = nodes[n];
        const nProg = clamp01((na - n * 0.06) / 0.35);
        if (nProg <= 0.01) continue;
        const pulse = 0.82 + 0.18 * Math.sin(t * 4.5 + n * 1.3);
        ctx.fillStyle = `rgba(${PASCAL.neuralGlow}, ${(0.35 * nProg * pulse).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(nd.x, nd.y, 10 * pulse, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = `rgba(244, 250, 255, ${(0.95 * nProg).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(nd.x, nd.y, 4.2, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    ctx.restore(); // fim personagem
    ctx.restore();
  }

  if (drawFg) {
    ctx.save();
    // Partículas sinápticas finas em primeiro plano (paralaxe real)
    if (na > 0.05) {
      const rng = createRng('rehook2_sparks');
      for (let i = 0; i < 20; i++) {
        const px = rng() * w;
        const py = (rng() * h * 0.78 - t * (8 + rng() * 10) + 900) % (h * 0.78);
        ctx.fillStyle = `rgba(${PASCAL.neuralGlow}, ${(0.22 * na + rng() * 0.18 * na).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(px + Math.sin(t * 1.3 + i) * 9, py, 1.5 + rng() * 2.0, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    drawVignette(ctx, w, h, '8, 11, 18', 0.50);
    ctx.restore();
  }
}
