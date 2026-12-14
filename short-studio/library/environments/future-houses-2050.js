/**
 * library/environments/future-houses-2050.js
 * Cenários modulares 2D em 3 camadas para a série "Cidadão 2050":
 * - drawRootTowerCutaway  : Casa 1 — Torre-Raiz (cutaway 2 andares + dia->noite bioluminescente)
 * - drawSubmergedColony   : Casa 2 — Colônia Submersa (domo curvo + semáforo/PARE com corais + baleia)
 * - drawMarsDomeVillage   : Casa 3 — Cúpula de Marte (estufa colmeia + rover + cachorro de capacete + ponto azul LAR)
 * - drawOrbitalStation    : Casa 4 — Estação Orbital (curvatura da Terra + mesa com 3 amigos holograma + 16 sóis + DIA 07)
 * - drawChoiceGrid2050    : Grade 2x2 cinematográfica viva com badges 1..4 e trava de desafio
 *
 * Regras seguidas:
 * - Contorno grafite editorial #262930, texturas reais em paredes/pisos/céus (zero fundo chapado).
 * - Legibilidade Mobile 9:16: apenas códigos ultracurtos (21H, 180M, 24H39, LAR, DIA 07) e ícones limpos.
 */

import { resolveEntityTime } from '../../engine/core/timeline.js';
import { roundRectPath } from '../../engine/postfx/masks-and-lights.js';
import { drawCinematicSun } from '../props/core-props.js';

const OUTLINE = '#262930';

function clamp01(v) {
  return Math.max(0, Math.min(1, v));
}

function lerp(a, b, u) {
  return a + (b - a) * clamp01(u);
}

function lerpRgb(c1, c2, u) {
  const k = clamp01(u);
  const r = Math.round(c1[0] + (c2[0] - c1[0]) * k);
  const g = Math.round(c1[1] + (c2[1] - c1[1]) * k);
  const b = Math.round(c1[2] + (c2[2] - c1[2]) * k);
  return `rgb(${r},${g},${b})`;
}

function drawBadge(ctx, x, y, text, { bg = '#F5CC38', fg = '#181D26', r = 24 } = {}) {
  ctx.save();
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fillStyle = bg;
  ctx.fill();
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 3.5;
  ctx.stroke();

  ctx.fillStyle = fg;
  ctx.font = `800 ${Math.round(r * 1.05)}px "Montserrat", "Fredoka", system-ui, sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(String(text), x, y + 1);
  ctx.restore();
}

function drawMiniPadlock(ctx, x, y, scale = 1.0, { color = '#F59E0B', glow = true } = {}) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);

  if (glow) {
    const g = ctx.createRadialGradient(0, 4, 4, 0, 4, 34);
    g.addColorStop(0, 'rgba(245, 158, 11, 0.48)');
    g.addColorStop(1, 'rgba(245, 158, 11, 0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(0, 4, 34, 0, Math.PI * 2);
    ctx.fill();
  }

  // Arco do cadeado
  ctx.beginPath();
  ctx.arc(0, -8, 11, Math.PI, 0);
  ctx.lineTo(11, 2);
  ctx.moveTo(-11, -8);
  ctx.lineTo(-11, 2);
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 7.5;
  ctx.lineCap = 'round';
  ctx.stroke();
  ctx.strokeStyle = '#DCE3EC';
  ctx.lineWidth = 3.6;
  ctx.stroke();

  // Corpo do cadeado
  roundRectPath(ctx, -16, 0, 32, 24, 6);
  ctx.fillStyle = color;
  ctx.fill();
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 3.2;
  ctx.stroke();

  // Buraco da chave
  ctx.fillStyle = OUTLINE;
  ctx.beginPath();
  ctx.arc(0, 10, 3.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillRect(-1.8, 11, 3.6, 7);
  ctx.restore();
}

function drawShortCodePanel(ctx, x, y, w, h, code, {
  bg = '#17222E',
  border = '#5CE1A6',
  textColor = '#E6FFF4',
  dotColor = '#5CE1A6',
  fontSize = 20,
} = {}) {
  ctx.save();
  roundRectPath(ctx, x, y, w, h, 10);
  ctx.fillStyle = bg;
  ctx.fill();
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 3.2;
  ctx.stroke();

  roundRectPath(ctx, x + 3, y + 3, w - 6, h - 6, 7);
  ctx.strokeStyle = border;
  ctx.lineWidth = 1.8;
  ctx.stroke();

  if (dotColor) {
    ctx.beginPath();
    ctx.arc(x + 16, y + h * 0.5, 5, 0, Math.PI * 2);
    ctx.fillStyle = dotColor;
    ctx.fill();
  }

  ctx.fillStyle = textColor;
  ctx.font = `800 ${fontSize}px "Montserrat", system-ui, sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(code, x + w * 0.5 + (dotColor ? 7 : 0), y + h * 0.5 + 1);
  ctx.restore();
}

// =============================================================================
// HELPERS ORGÂNICOS DA CASA 1 — TORRE-RAIZ (Zero primitivas cruas / 100% vivo)
// =============================================================================

/**
 * Desenha uma copa ou moita orgânica recortada em múltiplos lóbulos curvos (zero bolinhas soltas).
 */
function drawOrganicCanopyCluster(ctx, cx, cy, rx, ry, {
  baseColor,
  shadowColor,
  highlightColor,
  lobes = 9,
  seed = 1,
  sway = 0,
  outline = true,
  outlineWidth = 3.2,
  detailLeaves = 4,
} = {}) {
  ctx.save();
  ctx.translate(cx + sway, cy);
  ctx.rotate(sway * 0.0045);

  // Traçado scalloped orgânico com curvas Bézier assimétricas
  const pts = [];
  for (let i = 0; i < lobes; i++) {
    const a = (i / lobes) * Math.PI * 2;
    const jitter = 0.84 + 0.24 * Math.sin(seed * 7.3 + i * 2.17) * Math.cos(i * 1.3 + seed);
    pts.push({
      x: Math.cos(a) * rx * jitter,
      y: Math.sin(a) * ry * (0.86 + 0.18 * Math.cos(seed * 4.1 + i * 1.9)),
      a,
    });
  }

  const traceCluster = () => {
    ctx.beginPath();
    for (let i = 0; i < lobes; i++) {
      const p0 = pts[i];
      const p1 = pts[(i + 1) % lobes];
      const midA = p0.a + (Math.PI / lobes);
      const bulge = 1.18 + 0.12 * Math.sin(seed * 3.7 + i * 2.9);
      const cpx = Math.cos(midA) * rx * bulge;
      const cpy = Math.sin(midA) * ry * bulge;
      if (i === 0) ctx.moveTo(p0.x, p0.y);
      ctx.quadraticCurveTo(cpx, cpy, p1.x, p1.y);
    }
    ctx.closePath();
  };

  traceCluster();
  const grad = ctx.createLinearGradient(-rx * 0.4, -ry * 0.9, rx * 0.5, ry * 0.9);
  grad.addColorStop(0, highlightColor || baseColor);
  grad.addColorStop(0.55, baseColor);
  grad.addColorStop(1, shadowColor || baseColor);
  ctx.fillStyle = grad;
  ctx.fill();

  // Camada interna de profundidade e folhinhas estilizadas
  ctx.save();
  ctx.clip();
  ctx.fillStyle = shadowColor || 'rgba(12, 42, 28, 0.28)';
  ctx.globalAlpha = 0.34;
  ctx.beginPath();
  ctx.ellipse(rx * 0.18, ry * 0.52, rx * 0.86, ry * 0.58, -0.1, 0, Math.PI * 2);
  ctx.fill();

  ctx.globalAlpha = 0.42;
  ctx.fillStyle = highlightColor || 'rgba(210, 255, 165, 0.45)';
  for (let d = 0; d < detailLeaves; d++) {
    const lx = -rx * 0.52 + (d / Math.max(detailLeaves - 1, 1)) * rx * 0.95;
    const ly = -ry * 0.45 + Math.sin(seed + d * 2.1) * ry * 0.28;
    const ang = -0.4 + Math.sin(seed * 2 + d) * 0.55;
    ctx.save();
    ctx.translate(lx, ly);
    ctx.rotate(ang);
    ctx.beginPath();
    ctx.moveTo(-12, 0);
    ctx.quadraticCurveTo(0, -8, 13, 0);
    ctx.quadraticCurveTo(0, 8, -12, 0);
    ctx.fill();
    ctx.restore();
  }
  ctx.restore();

  if (outline) {
    traceCluster();
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = outlineWidth;
    ctx.stroke();
  }
  ctx.restore();
}

/**
 * Desenha uma folha orgânica pontiaguda com nervura central (usada em hortas, galhos e folhas caindo).
 */
function drawPointedLeaf(ctx, x, y, len, wid, angle, {
  fill = '#57B866',
  vein = 'rgba(220, 255, 200, 0.45)',
  stroke = OUTLINE,
  lineWidth = 2.0,
} = {}) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.bezierCurveTo(len * 0.28, -wid, len * 0.78, -wid * 0.82, len, 0);
  ctx.bezierCurveTo(len * 0.78, wid * 0.82, len * 0.28, wid, 0, 0);
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
  if (stroke && lineWidth > 0) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = lineWidth;
    ctx.stroke();
  }
  if (vein) {
    ctx.beginPath();
    ctx.moveTo(len * 0.08, 0);
    ctx.quadraticCurveTo(len * 0.5, -wid * 0.08, len * 0.86, 0);
    ctx.strokeStyle = vein;
    ctx.lineWidth = Math.max(1, lineWidth * 0.55);
    ctx.stroke();
  }
  ctx.restore();
}

/**
 * Desenha textura orgânica de tábuas de madeira (juntas desencontradas, veios e pregos).
 */
function drawTimberFloorPlanks(ctx, x, y, w, h, nf) {
  ctx.save();
  roundRectPath(ctx, x, y, w, h, 5);
  const grad = ctx.createLinearGradient(x, y, x, y + h);
  grad.addColorStop(0, lerpRgb([178, 128, 84], [52, 44, 58], nf));
  grad.addColorStop(0.5, lerpRgb([146, 100, 62], [38, 32, 46], nf));
  grad.addColorStop(1, lerpRgb([112, 74, 46], [26, 22, 34], nf));
  ctx.fillStyle = grad;
  ctx.fill();

  ctx.save();
  ctx.clip();
  // Linhas horizontais de tábuas + veios sutis
  ctx.strokeStyle = nf > 0.5 ? 'rgba(12, 16, 24, 0.55)' : 'rgba(78, 48, 26, 0.42)';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(x, y + h * 0.5);
  ctx.lineTo(x + w, y + h * 0.5);
  for (let px = x + 64; px < x + w; px += 92) {
    ctx.moveTo(px, y);
    ctx.lineTo(px, y + h * 0.5);
    ctx.moveTo(px + 44, y + h * 0.5);
    ctx.lineTo(px + 44, y + h);
  }
  ctx.stroke();

  // Brilho superior chanfrado da madeira
  ctx.fillStyle = nf > 0.5 ? 'rgba(92, 245, 184, 0.12)' : 'rgba(255, 238, 195, 0.25)';
  ctx.fillRect(x, y + 1, w, 3.5);
  ctx.restore();

  roundRectPath(ctx, x, y, w, h, 5);
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 3.4;
  ctx.stroke();
  ctx.restore();
}

/**
 * Desenha árvore gigante distante de fundo em névoa verde-dourada (tronco curvo + copa em camadas).
 */
function drawDistantGiantTree(ctx, x, baseY, trunkW, height, nf, localTime, seed, depthAlpha = 0.72) {
  ctx.save();
  const sway = Math.sin(localTime * 0.85 + seed * 1.7) * 5;
  const topY = baseY - height;
  const barkCol = lerpRgb([108, 118, 102], [20, 32, 48], nf);
  const barkDark = lerpRgb([82, 96, 86], [14, 22, 36], nf);

  ctx.globalAlpha = depthAlpha;
  // Tronco orgânico com raízes abertas na base
  const tGrad = ctx.createLinearGradient(x - trunkW, 0, x + trunkW, 0);
  tGrad.addColorStop(0, barkDark);
  tGrad.addColorStop(0.55, barkCol);
  tGrad.addColorStop(1, barkDark);
  ctx.fillStyle = tGrad;
  ctx.beginPath();
  ctx.moveTo(x - trunkW * 0.92, baseY + 40);
  ctx.bezierCurveTo(x - trunkW * 0.62, baseY - height * 0.3, x - trunkW * 0.44 + sway * 0.3, topY + height * 0.28, x - trunkW * 0.34 + sway * 0.5, topY);
  ctx.lineTo(x + trunkW * 0.36 + sway * 0.5, topY);
  ctx.bezierCurveTo(x + trunkW * 0.46 + sway * 0.3, topY + height * 0.28, x + trunkW * 0.65, baseY - height * 0.3, x + trunkW * 0.95, baseY + 40);
  ctx.closePath();
  ctx.fill();

  // Janelinhas quentes minúsculas de outra torre-árvore distante
  for (let w = 0; w < 3; w++) {
    const wy = topY + height * (0.28 + w * 0.18);
    const wx = x + (w % 2 === 0 ? -trunkW * 0.12 : trunkW * 0.1) + sway * 0.3;
    ctx.fillStyle = nf > 0.45
      ? `rgba(110, 245, 194, ${(0.35 + 0.18 * Math.sin(localTime * 2 + seed + w)).toFixed(2)})`
      : 'rgba(255, 244, 196, 0.42)';
    ctx.beginPath();
    ctx.arc(wx, wy, 6.5, Math.PI, 0);
    ctx.lineTo(wx + 6.5, wy + 10);
    ctx.lineTo(wx - 6.5, wy + 10);
    ctx.closePath();
    ctx.fill();
  }

  // Galhos e copa orgânica multicamada balançando ao vento
  const cBase = lerpRgb([94, 160, 122], [18, 48, 56], nf);
  const cShadow = lerpRgb([64, 122, 98], [10, 28, 38], nf);
  const cLight = lerpRgb([154, 208, 134], [34, 88, 80], nf);

  drawOrganicCanopyCluster(ctx, x - trunkW * 0.55, topY + 62, trunkW * 1.05, 58, {
    baseColor: cShadow, shadowColor: cShadow, highlightColor: cBase,
    lobes: 7, seed: seed + 1.1, sway: sway * 0.8, outline: false, detailLeaves: 2,
  });
  drawOrganicCanopyCluster(ctx, x + trunkW * 0.58, topY + 48, trunkW * 1.08, 56, {
    baseColor: cBase, shadowColor: cShadow, highlightColor: cLight,
    lobes: 8, seed: seed + 2.3, sway: sway * 1.1, outline: false, detailLeaves: 3,
  });
  drawOrganicCanopyCluster(ctx, x, topY - 4, trunkW * 1.38, 72, {
    baseColor: cBase, shadowColor: cShadow, highlightColor: cLight,
    lobes: 9, seed: seed + 3.5, sway: sway * 1.25, outline: false, detailLeaves: 3,
  });
  ctx.restore();
}

/**
 * Desenha o gatinho ruivo detalhado respirando + rabo balançando (compartilhado em escala).
 */
function drawSleepingGingerCat(ctx, x, y, scale, localTime, nf) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);

  const breath = Math.sin(localTime * 2.5);
  const bellyRise = breath * 2.4;
  const tailSwing = Math.sin(localTime * 1.9) * 8 + Math.sin(localTime * 4.3) * 2.2;

  // Rabo caído sobre a borda com a ponta mexendo continuamente
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(22, 6);
  ctx.bezierCurveTo(38, 8, 46, 20, 38 + tailSwing * 0.45, 34);
  ctx.quadraticCurveTo(32 + tailSwing, 44, 22 + tailSwing * 1.1, 42);
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 11;
  ctx.lineCap = 'round';
  ctx.stroke();
  ctx.strokeStyle = lerpRgb([228, 134, 54], [112, 66, 38], nf);
  ctx.lineWidth = 6.2;
  ctx.stroke();
  ctx.restore();

  // Corpo enrolado respirando (barriga sobe e desce)
  ctx.beginPath();
  ctx.ellipse(2, -bellyRise * 0.35, 30, 17 + bellyRise * 0.6, 0, 0, Math.PI * 2);
  const furGrad = ctx.createLinearGradient(-20, -20, 20, 18);
  furGrad.addColorStop(0, lerpRgb([244, 162, 78], [128, 76, 44], nf));
  furGrad.addColorStop(1, lerpRgb([206, 112, 42], [90, 52, 32], nf));
  ctx.fillStyle = furGrad;
  ctx.fill();
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 2.8;
  ctx.stroke();

  // Listras rajadas
  ctx.fillStyle = lerpRgb([180, 88, 30], [72, 40, 24], nf);
  for (const [lx, lw] of [[-4, 4.5], [7, 4.8], [17, 4.0]]) {
    ctx.beginPath();
    ctx.ellipse(lx, -10 - bellyRise * 0.5, lw, 7.5, 0.14, 0, Math.PI * 2);
    ctx.fill();
  }

  // Cabeça apoiada nas patinhas
  ctx.save();
  ctx.translate(-17, -4 - bellyRise * 0.25);
  ctx.fillStyle = lerpRgb([242, 158, 76], [122, 74, 44], nf);
  ctx.beginPath();
  ctx.ellipse(0, 0, 14, 12.5, -0.06, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 2.6;
  ctx.stroke();

  // Orelhas com leve micro-tremor ocasional
  const earTwitch = Math.pow(Math.max(0, Math.sin(localTime * 1.35)), 18) * 0.16;
  ctx.save();
  ctx.rotate(-earTwitch);
  ctx.beginPath();
  ctx.moveTo(-10, -8); ctx.lineTo(-14, -20); ctx.lineTo(-2, -12);
  ctx.closePath();
  ctx.fill(); ctx.stroke();
  ctx.restore();

  ctx.beginPath();
  ctx.moveTo(2, -11); ctx.lineTo(10, -20); ctx.lineTo(12, -7);
  ctx.closePath();
  ctx.fill(); ctx.stroke();

  // Olhinhos fechados felizes + focinho rosado
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 2.1;
  ctx.beginPath();
  ctx.arc(-5.5, 0, 3.2, 0.15 * Math.PI, 0.85 * Math.PI);
  ctx.moveTo(8, 0);
  ctx.arc(4.5, 0, 3.2, 0.15 * Math.PI, 0.85 * Math.PI);
  ctx.stroke();
  ctx.fillStyle = lerpRgb([236, 134, 134], [140, 76, 82], nf);
  ctx.beginPath();
  ctx.arc(-0.5, 3.5, 2, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Zzz flutuando devagar
  const zCycle = (localTime * 0.7) % 1;
  ctx.save();
  ctx.globalAlpha = Math.sin(zCycle * Math.PI) * 0.75;
  ctx.fillStyle = nf > 0.5 ? '#8AFFCF' : '#586A78';
  ctx.font = '800 11px "Montserrat", system-ui, sans-serif';
  ctx.fillText('z', -28 - zCycle * 10, -20 - zCycle * 18);
  ctx.restore();

  ctx.restore();
}

// =============================================================================
// 1. CASA 1 — TORRE-RAIZ (Tronco orgânico vivo + 3 camadas reais de floresta)
// =============================================================================
export function drawRootTowerCutaway(ctx, W, H, t, opts = {}) {
  const {
    nightFactor = 0, // 0 = dia Solarpunk luminoso, 1 = noite silenciosa bioluminescente
    timeScale = 1.0,
    compact = false,
    layer = 'all',   // 'all' | 'bg' | 'mid' | 'fg' (permite paralaxe real em 3 camadas!)
  } = opts;

  const { localTime } = resolveEntityTime(t, timeScale);
  const nf = clamp01(nightFactor);
  const wind = Math.sin(localTime * 1.15) * 6 + Math.sin(localTime * 2.35) * 2.2;

  const cutL = W * 0.10;
  const cutR = W * 0.90;
  const cutW = cutR - cutL;
  const topY = H * 0.155;
  const midFloorY = H * 0.505;
  const botFloorY = H * 0.835;

  ctx.save();
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  // ===========================================================================
  // CAMADA BG: CÉU + FLORESTA GIGANTE EM NÉVOA + PÁSSAROS + PONTE DE VIDRO + PATINETE
  // ===========================================================================
  if (layer === 'all' || layer === 'bg') {
    const skyGrad = ctx.createLinearGradient(0, 0, 0, H);
    skyGrad.addColorStop(0, lerpRgb([74, 184, 224], [8, 17, 38], nf));
    skyGrad.addColorStop(0.42, lerpRgb([166, 228, 224], [16, 33, 62], nf));
    skyGrad.addColorStop(0.76, lerpRgb([222, 240, 198], [18, 42, 58], nf));
    skyGrad.addColorStop(1, lerpRgb([184, 218, 168], [10, 22, 36], nf));
    ctx.fillStyle = skyGrad;
    ctx.fillRect(-160, -160, W + 320, H + 320);

    // Sol cinematográfico + halo verde-dourado (dia)
    if (nf < 0.72) {
      ctx.save();
      ctx.globalAlpha = 1 - nf / 0.72;
      drawCinematicSun(ctx, W * 0.83, H * 0.115, localTime, { radius: 32, glowRadius: 145 });
      ctx.restore();
    }

    // Estrelas cintilando + halo lunar (noite)
    if (nf > 0.22) {
      ctx.save();
      ctx.globalAlpha = clamp01((nf - 0.22) / 0.65);
      for (let i = 0; i < 34; i++) {
        const sx = ((i * 173 + 37) % (W + 120)) - 60;
        const sy = ((i * 97 + 17) % Math.round(H * 0.52));
        const tw = 0.48 + 0.52 * Math.sin(localTime * 3.1 + i * 1.9);
        ctx.fillStyle = `rgba(226, 250, 255, ${tw.toFixed(2)})`;
        ctx.beginPath();
        ctx.arc(sx, sy, i % 4 === 0 ? 2.5 : 1.5, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    // Nuvens alongadas orgânicas em paralaxe suave
    const cloudShift = (localTime * 11) % (W + 340);
    ctx.save();
    ctx.globalAlpha = lerp(0.78, 0.22, nf);
    ctx.fillStyle = lerpRgb([255, 253, 240], [36, 56, 88], nf);
    for (let i = 0; i < 4; i++) {
      const cx = ((i * 255 + cloudShift) % (W + 340)) - 170;
      const cy = H * (0.07 + (i % 2) * 0.105);
      ctx.beginPath();
      ctx.moveTo(cx - 56, cy + 12);
      ctx.bezierCurveTo(cx - 64, cy - 12, cx - 22, cy - 28, cx + 6, cy - 18);
      ctx.bezierCurveTo(cx + 28, cy - 34, cx + 74, cy - 18, cx + 82, cy + 12);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();

    // Plano distante da floresta: árvores colossais envoltas em névoa verde-dourada
    drawDistantGiantTree(ctx, W * 0.04, H * 1.02, 74, H * 0.88, nf, localTime, 1.2, 0.56);
    drawDistantGiantTree(ctx, W * 0.96, H * 1.02, 82, H * 0.92, nf, localTime, 2.7, 0.56);
    drawDistantGiantTree(ctx, W * 0.22, H * 1.04, 48, H * 0.72, nf, localTime, 4.1, 0.42);
    drawDistantGiantTree(ctx, W * 0.78, H * 1.04, 52, H * 0.74, nf, localTime, 5.5, 0.42);

    // Véu de névoa verde-dourada entre as árvores distantes
    const mistGrad = ctx.createLinearGradient(0, H * 0.16, 0, H * 0.92);
    mistGrad.addColorStop(0, lerpRgb([224, 245, 200], [20, 56, 68], nf).replace('rgb', 'rgba').replace(')', ', 0.16)'));
    mistGrad.addColorStop(0.55, lerpRgb([238, 242, 186], [28, 86, 82], nf).replace('rgb', 'rgba').replace(')', ', 0.34)'));
    mistGrad.addColorStop(1, lerpRgb([196, 224, 174], [14, 34, 48], nf).replace('rgb', 'rgba').replace(')', ', 0.42)'));
    ctx.fillStyle = mistGrad;
    ctx.fillRect(-140, H * 0.14, W + 280, H * 0.88);

    // Pássaros cruzando o céu ao fundo (bando vivo com bater de asas contínuo)
    if (nf < 0.75) {
      ctx.save();
      ctx.globalAlpha = clamp01(1 - nf * 1.2) * 0.72;
      ctx.strokeStyle = lerpRgb([54, 78, 72], [110, 160, 170], nf);
      ctx.lineWidth = 2.4;
      for (let b = 0; b < 5; b++) {
        const bx = ((localTime * (34 + (b % 3) * 9) + b * 145) % (W + 180)) - 90;
        const by = H * (0.095 + (b % 3) * 0.042) + Math.sin(localTime * 2.2 + b * 1.6) * 8;
        const flap = Math.sin(localTime * 9.5 + b * 2.1) * 6;
        const sc = 0.75 + (b % 2) * 0.3;
        ctx.beginPath();
        ctx.moveTo(bx - 11 * sc, by + flap * sc);
        ctx.quadraticCurveTo(bx - 4 * sc, by - 5 * sc, bx, by);
        ctx.quadraticCurveTo(bx + 4 * sc, by - 5 * sc, bx + 11 * sc, by + flap * sc);
        ctx.stroke();
      }
      ctx.restore();
    }

    // EASTER EGG 1: Ponte suspensa de vidro translúcido + cabos + vizinho de patinete aéreo
    const bridgeY = H * 0.255;
    ctx.save();
    // Cabos verticais da ponte
    ctx.strokeStyle = nf > 0.5 ? 'rgba(110, 245, 200, 0.35)' : 'rgba(220, 250, 248, 0.55)';
    ctx.lineWidth = 1.6;
    for (let k = 1; k < 12; k++) {
      const u = k / 12;
      const sx = lerp(-20, W + 20, u);
      const sag = Math.sin(u * Math.PI) * 24;
      ctx.beginPath();
      ctx.moveTo(sx, bridgeY - 22 + sag * 0.65);
      ctx.lineTo(sx, bridgeY + sag);
      ctx.stroke();
    }
    // Faixa de vidro translúcido da ponte
    ctx.beginPath();
    ctx.moveTo(-20, bridgeY);
    ctx.quadraticCurveTo(W * 0.5, bridgeY + 48, W + 20, bridgeY);
    ctx.lineTo(W + 20, bridgeY + 9);
    ctx.quadraticCurveTo(W * 0.5, bridgeY + 57, -20, bridgeY + 9);
    ctx.closePath();
    ctx.fillStyle = nf > 0.5 ? 'rgba(84, 224, 194, 0.35)' : 'rgba(176, 238, 244, 0.55)';
    ctx.fill();
    ctx.strokeStyle = lerpRgb([96, 174, 184], [92, 245, 184], nf);
    ctx.lineWidth = 2.6;
    ctx.stroke();
    // Corrimão superior curvo
    ctx.beginPath();
    ctx.moveTo(-20, bridgeY - 16);
    ctx.quadraticCurveTo(W * 0.5, bridgeY + 32, W + 20, bridgeY - 16);
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.52)';
    ctx.lineWidth = 1.8;
    ctx.stroke();

    // Vizinho deslizando no patinete aéreo sobre a ponte
    const riderU = (localTime * 0.145 + 0.18) % 1;
    const rx = lerp(-45, W + 45, riderU);
    const ry = bridgeY + Math.sin(riderU * Math.PI) * 24 - 7 + Math.sin(localTime * 7) * 1.5;
    // Rastro luminoso do propulsor do patinete
    const wake = ctx.createLinearGradient(rx - 44, ry + 3, rx - 10, ry + 3);
    wake.addColorStop(0, 'rgba(110, 248, 220, 0)');
    wake.addColorStop(1, 'rgba(110, 248, 220, 0.72)');
    ctx.fillStyle = wake;
    ctx.fillRect(rx - 44, ry + 1, 34, 4.5);
    // Prancha + haste + silhueta inclinada com cachecol esvoaçando
    ctx.fillStyle = nf > 0.5 ? '#7EF9C8' : '#2A394A';
    roundRectPath(ctx, rx - 15, ry, 30, 5.5, 3);
    ctx.fill();
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(rx + 10, ry);
    ctx.lineTo(rx + 6, ry - 19);
    ctx.moveTo(rx + 2, ry - 19);
    ctx.lineTo(rx + 10, ry - 19);
    ctx.stroke();
    // Corpo e cabeça do vizinho
    ctx.fillStyle = '#3B72A6';
    ctx.beginPath();
    ctx.moveTo(rx - 7, ry - 1);
    ctx.lineTo(rx - 4, ry - 15);
    ctx.lineTo(rx + 5, ry - 14);
    ctx.lineTo(rx + 3, ry - 1);
    ctx.closePath();
    ctx.fill();
    // Cachecol ao vento
    ctx.strokeStyle = '#F28B44';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(rx - 3, ry - 15);
    ctx.quadraticCurveTo(rx - 14, ry - 16 + Math.sin(localTime * 11) * 3, rx - 21, ry - 12 + Math.cos(localTime * 11) * 3);
    ctx.stroke();
    ctx.fillStyle = '#E8925A';
    ctx.beginPath();
    ctx.arc(rx, ry - 21, 5.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Folhas caindo lentamente pelo cânion da floresta ao fundo
    for (let i = 0; i < 8; i++) {
      const fallU = (localTime * (0.075 + (i % 3) * 0.02) + i * 0.137) % 1;
      const lx = ((i * 107 + Math.sin(localTime * 1.8 + i * 2.1) * 42) % (W + 40)) - 20;
      const ly = lerp(-30, H + 30, fallU);
      const ang = Math.sin(localTime * 2.6 + i) * 1.1;
      drawPointedLeaf(ctx, lx, ly, 15, 5.5, ang, {
        fill: lerpRgb(i % 2 === 0 ? [116, 198, 96] : [188, 214, 92], [58, 178, 134], nf),
        vein: null,
        stroke: null,
        lineWidth: 0,
      });
    }
  }

  // ===========================================================================
  // CAMADA MID: TRONCO COLOSSAL ORGÂNICO + COPA FRONDOSA + CUTAWAY VIVO EM 2 ANDARES
  // ===========================================================================
  if (layer === 'all' || layer === 'mid') {
    // 1. TRONCO COLOSSAL ORGÂNICO COM RAÍZES ABERTAS E CASCA IRREGULAR TEXTURIZADA
    const barkGrad = ctx.createLinearGradient(cutL - 65, 0, cutR + 65, 0);
    barkGrad.addColorStop(0, lerpRgb([90, 58, 38], [20, 18, 30], nf));
    barkGrad.addColorStop(0.22, lerpRgb([130, 88, 56], [34, 28, 44], nf));
    barkGrad.addColorStop(0.5, lerpRgb([148, 102, 66], [40, 34, 52], nf));
    barkGrad.addColorStop(0.82, lerpRgb([114, 74, 48], [28, 24, 38], nf));
    barkGrad.addColorStop(1, lerpRgb([78, 50, 34], [16, 14, 24], nf));

    const traceColossalTrunk = () => {
      ctx.beginPath();
      ctx.moveTo(cutL - 78, H + 50);
      ctx.bezierCurveTo(cutL - 66, botFloorY + 28, cutL - 54, midFloorY + 120, cutL - 44, midFloorY - 20);
      ctx.bezierCurveTo(cutL - 58, topY + 120, cutL - 46, topY + 18, cutL - 28, topY - 34);
      ctx.bezierCurveTo(W * 0.25, topY - 94, W * 0.75, topY - 94, cutR + 28, topY - 34);
      ctx.bezierCurveTo(cutR + 46, topY + 18, cutR + 58, topY + 120, cutR + 44, midFloorY - 20);
      ctx.bezierCurveTo(cutR + 54, midFloorY + 120, cutR + 66, botFloorY + 28, cutR + 78, H + 50);
      ctx.closePath();
    };

    traceColossalTrunk();
    ctx.fillStyle = barkGrad;
    ctx.fill();

    // Textura real de casca (sulcos sinuosos, nós e musgo vivo)
    ctx.save();
    ctx.clip();
    ctx.strokeStyle = nf > 0.5 ? 'rgba(10, 12, 22, 0.55)' : 'rgba(62, 36, 20, 0.36)';
    ctx.lineWidth = 3.2;
    for (let i = 0; i < 6; i++) {
      const bxL = cutL - 52 + i * 10;
      ctx.beginPath();
      ctx.moveTo(bxL, topY - 60);
      ctx.bezierCurveTo(bxL - 10, H * 0.38, bxL + 12, H * 0.68, bxL - 18, H + 40);
      ctx.stroke();
      const bxR = cutR + 52 - i * 10;
      ctx.beginPath();
      ctx.moveTo(bxR, topY - 60);
      ctx.bezierCurveTo(bxR + 10, H * 0.42, bxR - 12, H * 0.72, bxR + 18, H + 40);
      ctx.stroke();
    }
    // Manchas orgânicas de musgo na casca externa
    ctx.fillStyle = lerpRgb([86, 152, 74], [24, 72, 62], nf);
    for (const [mx, my, mrx, mry] of [
      [cutL - 36, topY + 110, 18, 42],
      [cutR + 34, midFloorY - 70, 20, 48],
      [cutL - 44, botFloorY - 90, 22, 54],
      [cutR + 40, botFloorY + 20, 24, 38],
    ]) {
      ctx.beginPath();
      ctx.ellipse(mx, my, mrx, mry, 0.12, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();

    traceColossalTrunk();
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 4.2;
    ctx.stroke();

    // 2. COPA FRONDOSA MULTICAMADA NO TOPO BALANÇANDO SUAVEMENTE COM O VENTO
    const cDark = lerpRgb([42, 114, 62], [12, 40, 38], nf);
    const cMid = lerpRgb([68, 162, 82], [22, 70, 58], nf);
    const cBright = lerpRgb([132, 206, 98], [46, 128, 98], nf);

    // Tier traseiro (sombra densa)
    drawOrganicCanopyCluster(ctx, cutL + 20, topY - 58, 108, 66, {
      baseColor: cDark, shadowColor: cDark, highlightColor: cMid,
      lobes: 9, seed: 11, sway: wind * 0.75, outlineWidth: 3.4, detailLeaves: 3,
    });
    drawOrganicCanopyCluster(ctx, cutR - 20, topY - 54, 112, 68, {
      baseColor: cDark, shadowColor: cDark, highlightColor: cMid,
      lobes: 9, seed: 19, sway: wind * 0.85, outlineWidth: 3.4, detailLeaves: 3,
    });
    // Tier médio principal
    drawOrganicCanopyCluster(ctx, W * 0.28, topY - 82, 134, 74, {
      baseColor: cMid, shadowColor: cDark, highlightColor: cBright,
      lobes: 10, seed: 23, sway: wind * 1.05, outlineWidth: 3.6, detailLeaves: 5,
    });
    drawOrganicCanopyCluster(ctx, W * 0.72, topY - 78, 132, 72, {
      baseColor: cMid, shadowColor: cDark, highlightColor: cBright,
      lobes: 10, seed: 31, sway: wind * 1.15, outlineWidth: 3.6, detailLeaves: 5,
    });
    // Coroa central iluminada pelo sol
    drawOrganicCanopyCluster(ctx, W * 0.50, topY - 96, 152, 78, {
      baseColor: cMid, shadowColor: cDark, highlightColor: cBright,
      lobes: 11, seed: 41, sway: wind * 1.3, outlineWidth: 3.8, detailLeaves: 6,
    });

    // 3. INTERIOR VIVO EM 2 ANDARES (Paredes orgânicas de madeira/reboco natural com arcos)
    const drawCozyRoomCavern = (y0, y1, wallDayTop, wallDayBot, wallNightTop, wallNightBot, isUpper) => {
      const h = y1 - y0;
      ctx.save();
      // Cavidade orgânica com cantos arredondados esculpidos no tronco
      roundRectPath(ctx, cutL, y0, cutW, h, isUpper ? 26 : 16);
      const wg = ctx.createLinearGradient(cutL, y0, cutR, y1);
      wg.addColorStop(0, lerpRgb(wallDayTop, wallNightTop, nf));
      wg.addColorStop(1, lerpRgb(wallDayBot, wallNightBot, nf));
      ctx.fillStyle = wg;
      ctx.fill();

      ctx.save();
      ctx.clip();
      // Lambril de madeira natural na parte inferior da parede (zero parede lisa!)
      const wainscotY = y1 - h * 0.28;
      ctx.fillStyle = lerpRgb([214, 186, 146], [28, 36, 48], nf);
      ctx.fillRect(cutL, wainscotY, cutW, h * 0.28);
      ctx.strokeStyle = nf > 0.5 ? 'rgba(92, 245, 184, 0.08)' : 'rgba(132, 92, 56, 0.18)';
      ctx.lineWidth = 2;
      for (let sx = cutL + 22; sx < cutR; sx += 26) {
        ctx.beginPath();
        ctx.moveTo(sx, wainscotY);
        ctx.lineTo(sx, y1);
        ctx.stroke();
      }
      // Sanca de madeira separando o lambril
      ctx.fillStyle = lerpRgb([172, 128, 86], [42, 46, 60], nf);
      ctx.fillRect(cutL, wainscotY - 5, cutW, 7);

      // Textura sutil de reboco orgânico / tábuas claras acima do lambril
      ctx.fillStyle = nf > 0.5 ? 'rgba(110, 245, 195, 0.035)' : 'rgba(148, 114, 78, 0.07)';
      for (let sx = cutL + 18; sx < cutR; sx += 44) {
        ctx.fillRect(sx, y0, 16, wainscotY - y0);
      }

      // Costelas orgânicas de madeira curvando nos cantos do teto
      ctx.strokeStyle = lerpRgb([138, 96, 62], [32, 34, 46], nf);
      ctx.lineWidth = 10;
      ctx.beginPath();
      ctx.moveTo(cutL - 4, y0 + 68);
      ctx.quadraticCurveTo(cutL + 14, y0 + 10, cutL + 72, y0 - 4);
      ctx.moveTo(cutR + 4, y0 + 68);
      ctx.quadraticCurveTo(cutR - 14, y0 + 10, cutR - 72, y0 - 4);
      ctx.stroke();

      // Sombra de profundidade sob o teto
      const topShadow = ctx.createLinearGradient(0, y0, 0, y0 + 48);
      topShadow.addColorStop(0, 'rgba(26, 18, 12, 0.24)');
      topShadow.addColorStop(1, 'rgba(26, 18, 12, 0)');
      ctx.fillStyle = topShadow;
      ctx.fillRect(cutL, y0, cutW, 48);
      ctx.restore();

      roundRectPath(ctx, cutL, y0, cutW, h, isUpper ? 26 : 16);
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 3.8;
      ctx.stroke();
      ctx.restore();
    };

    drawCozyRoomCavern(topY, midFloorY, [246, 240, 224], [230, 218, 194], [20, 32, 46], [14, 24, 38], true);
    drawCozyRoomCavern(midFloorY, botFloorY, [238, 228, 206], [218, 204, 178], [16, 26, 40], [11, 20, 32], false);

    // 4. ANDAR SUPERIOR — JANELA EM ARCO + RAIOS PULSANDO + HORTA ORGÂNICA + LUMINÁRIAS + ABELHA
    const winCx = cutL + cutW * 0.50;
    const winW = cutW * 0.38;
    const winH = (midFloorY - topY) * 0.62;
    const winBot = topY + 34 + winH;
    const winTop = topY + 34;

    const traceArchWindow = (cx, yTop, yBot, w) => {
      const hw = w * 0.5;
      ctx.beginPath();
      ctx.moveTo(cx - hw, yBot);
      ctx.lineTo(cx - hw, yTop + hw);
      ctx.arc(cx, yTop + hw, hw, Math.PI, 0, false);
      ctx.lineTo(cx + hw, yBot);
      ctx.closePath();
    };

    ctx.save();
    traceArchWindow(winCx, winTop, winBot, winW);
    const winSky = ctx.createLinearGradient(winCx, winTop, winCx, winBot);
    winSky.addColorStop(0, lerpRgb([118, 206, 238], [12, 26, 54], nf));
    winSky.addColorStop(1, lerpRgb([224, 244, 204], [20, 48, 66], nf));
    ctx.fillStyle = winSky;
    ctx.fill();

    ctx.save();
    ctx.clip();
    // Folhagem viva balançando lá fora vista pela janela em arco
    drawOrganicCanopyCluster(ctx, winCx - winW * 0.34, winBot - 18, 62, 38, {
      baseColor: lerpRgb([86, 170, 96], [20, 68, 60], nf),
      shadowColor: lerpRgb([58, 128, 72], [12, 40, 40], nf),
      highlightColor: lerpRgb([148, 212, 114], [46, 128, 96], nf),
      lobes: 7, seed: 71, sway: wind * 0.7, outline: false, detailLeaves: 2,
    });
    drawOrganicCanopyCluster(ctx, winCx + winW * 0.38, winBot - 36, 54, 34, {
      baseColor: lerpRgb([108, 186, 102], [26, 86, 70], nf),
      shadowColor: lerpRgb([66, 138, 78], [16, 48, 48], nf),
      highlightColor: lerpRgb([166, 224, 124], [62, 158, 118], nf),
      lobes: 7, seed: 79, sway: wind * 0.9, outline: false, detailLeaves: 2,
    });
    // Reflexo diagonal no vidro
    ctx.fillStyle = 'rgba(255, 255, 255, 0.20)';
    ctx.beginPath();
    ctx.moveTo(winCx - winW * 0.38, winTop);
    ctx.lineTo(winCx - winW * 0.12, winTop);
    ctx.lineTo(winCx - winW * 0.44, winBot);
    ctx.lineTo(winCx - winW * 0.62, winBot);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    // Caixilho orgânico de madeira em arco
    traceArchWindow(winCx, winTop, winBot, winW);
    ctx.strokeStyle = lerpRgb([124, 84, 52], [34, 38, 52], nf);
    ctx.lineWidth = 7.5;
    ctx.stroke();
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 3.2;
    ctx.stroke();
    // Divisórias em arco da janela
    ctx.beginPath();
    ctx.moveTo(winCx, winTop);
    ctx.lineTo(winCx, winBot);
    ctx.moveTo(winCx - winW * 0.5, winTop + winW * 0.5);
    ctx.lineTo(winCx + winW * 0.5, winTop + winW * 0.5);
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 2.6;
    ctx.stroke();

    // Peitoril da janela com vasinhos de ervas
    roundRectPath(ctx, winCx - winW * 0.56, winBot - 4, winW * 1.12, 13, 4);
    ctx.fillStyle = lerpRgb([152, 106, 68], [40, 38, 50], nf);
    ctx.fill();
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 2.8;
    ctx.stroke();
    for (const [px, col] of [[winCx - 48, '#C96F4B'], [winCx + 42, '#5BA68A']]) {
      ctx.fillStyle = nf > 0.5 ? '#2C3A48' : col;
      ctx.beginPath();
      ctx.moveTo(px - 10, winBot - 22);
      ctx.lineTo(px + 10, winBot - 22);
      ctx.lineTo(px + 7, winBot - 4);
      ctx.lineTo(px - 7, winBot - 4);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      drawPointedLeaf(ctx, px, winBot - 22, 18, 5.5, -1.9 + wind * 0.012, {
        fill: nf > 0.5 ? '#4CE0A4' : '#58B65E', lineWidth: 1.6,
      });
      drawPointedLeaf(ctx, px, winBot - 22, 16, 5, -1.1 + wind * 0.015, {
        fill: nf > 0.5 ? '#6AF2BA' : '#78CC62', lineWidth: 1.6,
      });
    }
    ctx.restore();

    // Raios de sol pulsando suavemente entrando pela janela em arco (dia)
    if (nf < 0.55) {
      const sunPulse = (0.78 + 0.22 * Math.sin(localTime * 1.8)) * (1 - nf / 0.55);
      ctx.save();
      const beam = ctx.createLinearGradient(winCx + 40, winTop, cutL + 30, midFloorY);
      beam.addColorStop(0, `rgba(255, 246, 186, ${(0.30 * sunPulse).toFixed(3)})`);
      beam.addColorStop(0.6, `rgba(255, 242, 174, ${(0.14 * sunPulse).toFixed(3)})`);
      beam.addColorStop(1, 'rgba(255, 242, 174, 0)');
      ctx.fillStyle = beam;
      ctx.beginPath();
      ctx.moveTo(winCx - winW * 0.42, winTop + 18);
      ctx.lineTo(winCx + winW * 0.46, winTop + 10);
      ctx.lineTo(cutL + cutW * 0.44, midFloorY);
      ctx.lineTo(cutL + 10, midFloorY);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }

    // Parede-horta vertical orgânica (esquerda do andar superior — 3 níveis frondosos balançando)
    for (let row = 0; row < 3; row++) {
      const py = topY + 76 + row * 78;
      // Calha de madeira viva
      roundRectPath(ctx, cutL + 16, py, 114, 18, 8);
      ctx.fillStyle = lerpRgb([138, 96, 62], [36, 40, 52], nf);
      ctx.fill();
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 2.6;
      ctx.stroke();

      // Folhas orgânicas variadas balançando suavemente
      for (let k = 0; k < 5; k++) {
        const fx = cutL + 28 + k * 21;
        const leafSway = Math.sin(localTime * 2.1 + row * 1.4 + k * 0.9) * 0.08;
        const lFill = nf > 0.48
          ? (k % 2 === 0 ? '#4CE4A6' : '#7EFAC8')
          : (k % 2 === 0 ? '#46A454' : '#72C85E');
        drawPointedLeaf(ctx, fx, py + 2, 26 + (k % 2) * 5, 8.5, -1.65 + (k - 2) * 0.22 + leafSway, {
          fill: lFill, lineWidth: 1.8,
        });
        // Broto / frutinho orgânico
        if ((row + k) % 3 === 1) {
          ctx.fillStyle = nf > 0.5 ? '#A2FFE0' : '#E85D4A';
          ctx.beginPath();
          ctx.arc(fx + 6, py - 10, 4.2, 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = OUTLINE;
          ctx.lineWidth = 1.6;
          ctx.stroke();
        }
      }
      // Ramo pendente caindo pela borda da horta
      ctx.strokeStyle = nf > 0.5 ? '#48C894' : '#3E8A48';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(cutL + 122, py + 12);
      ctx.quadraticCurveTo(cutL + 130 + wind * 0.3, py + 28, cutL + 124 + wind * 0.5, py + 42);
      ctx.stroke();
    }

    // Estante pequena de livros e vasos à direita do andar superior
    const upShX = cutR - 122;
    const upShY = topY + 128;
    for (let r = 0; r < 2; r++) {
      const sy = upShY + r * 68;
      roundRectPath(ctx, upShX, sy, 102, 10, 4);
      ctx.fillStyle = lerpRgb([148, 104, 68], [38, 36, 48], nf);
      ctx.fill();
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 2.4;
      ctx.stroke();

      if (r === 0) {
        const bCols = ['#D95B43', '#4E8FB8', '#E5B24C', '#69AA68'];
        for (let b = 0; b < 4; b++) {
          const bh = 26 + (b % 3) * 6;
          ctx.fillStyle = nf > 0.5 ? '#263448' : bCols[b];
          ctx.fillRect(upShX + 10 + b * 16, sy - bh, 13, bh);
          ctx.strokeStyle = OUTLINE;
          ctx.lineWidth = 2;
          ctx.strokeRect(upShX + 10 + b * 16, sy - bh, 13, bh);
        }
      } else {
        // Vaso cerâmico + plantinha pendente
        ctx.fillStyle = nf > 0.5 ? '#2D4250' : '#D9865B';
        ctx.beginPath();
        ctx.ellipse(upShX + 34, sy - 14, 13, 14, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        drawPointedLeaf(ctx, upShX + 34, sy - 26, 20, 6, -1.8 + wind * 0.015, {
          fill: nf > 0.5 ? '#5CF5B8' : '#5BB662', lineWidth: 1.6,
        });
        drawPointedLeaf(ctx, upShX + 34, sy - 26, 18, 5.5, -1.1 + wind * 0.015, {
          fill: nf > 0.5 ? '#88FFCE' : '#7AD068', lineWidth: 1.6,
        });
      }
    }

    // Luminárias quentes suspensas balançando levemente no teto do andar superior
    const lampsOn = nf < 0.48;
    for (const [lx, phase] of [[cutL + cutW * 0.30, 0.3], [cutL + cutW * 0.72, 2.1]]) {
      const swing = Math.sin(localTime * 1.45 + phase) * 0.075;
      ctx.save();
      ctx.translate(lx, topY + 6);
      ctx.rotate(swing);
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(0, 38);
      ctx.stroke();

      if (lampsOn) {
        const lGlow = ctx.createRadialGradient(0, 52, 4, 0, 52, 62);
        lGlow.addColorStop(0, `rgba(255, 232, 152, ${(0.52 * (1 - nf * 1.8)).toFixed(2)})`);
        lGlow.addColorStop(1, 'rgba(255, 224, 130, 0)');
        ctx.fillStyle = lGlow;
        ctx.beginPath();
        ctx.arc(0, 52, 62, 0, Math.PI * 2);
        ctx.fill();
      }
      // Cúpula orgânica de vime/bolota
      ctx.fillStyle = lampsOn ? '#FFE699' : '#2A3342';
      ctx.beginPath();
      ctx.arc(0, 48, 12, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = lerpRgb([164, 108, 62], [38, 34, 46], nf);
      ctx.beginPath();
      ctx.arc(0, 42, 14, Math.PI, 0);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }

    // EASTER EGG 3: Drone-abelha detalhado em figura-8 no andar superior
    const beePhase = localTime * 1.55;
    const beeX = cutL + cutW * 0.52 + Math.sin(beePhase) * 86;
    const beeY = topY + 76 + Math.sin(beePhase * 2) * 20;
    const beeDir = Math.cos(beePhase) >= 0 ? 1 : -1;
    ctx.save();
    ctx.translate(beeX, beeY);
    ctx.scale(beeDir, 1);
    ctx.rotate(Math.cos(beePhase * 2) * 0.14);
    const wingBlur = Math.sin(localTime * 54) * 0.42;
    ctx.fillStyle = 'rgba(206, 246, 255, 0.78)';
    ctx.beginPath();
    ctx.ellipse(-3, -10, 12, 5, -0.35 + wingBlur, 0, Math.PI * 2);
    ctx.ellipse(3, -11, 10, 4.5, 0.25 - wingBlur, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#F5CC38';
    ctx.beginPath();
    ctx.ellipse(0, 0, 13, 8, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 2.2;
    ctx.stroke();
    ctx.fillStyle = OUTLINE;
    ctx.fillRect(-5, -7, 3.5, 14);
    ctx.fillRect(2, -6.5, 3.5, 13);
    ctx.fillStyle = '#62F2FF';
    ctx.beginPath();
    ctx.arc(10, -1, 3, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Placa ultracurta mobile "21H" emoldurada em madeira (canto superior direito)
    if (!compact) {
      drawShortCodePanel(ctx, cutR - 108, topY + 22, 90, 38, '21H', {
        bg: nf > 0.5 ? '#0C1822' : '#1E2C36',
        border: nf > 0.5 ? '#5CF5B8' : '#7CE09B',
        textColor: nf > 0.5 ? '#8AFFCF' : '#F4FFF8',
        dotColor: nf > 0.5 ? '#F5CC38' : '#5CE1A6',
        fontSize: 18,
      });
    }

    // 5. ANDAR INFERIOR — CACHOEIRA INTERNA VIVA + ESCADA DE MADEIRA + TELA + ESTANTE + GATO
    // Cachoeira interna em canal de pedra/raiz (esquerda do térreo)
    const wfX = cutL + 22;
    const wfY = midFloorY + 12;
    const wfW = 66;
    const wfH = botFloorY - midFloorY - 22;
    ctx.save();
    // Moldura de pedra/raiz em torno da cascata
    roundRectPath(ctx, wfX - 6, wfY, wfW + 12, wfH, 12);
    ctx.fillStyle = lerpRgb([112, 118, 114], [24, 34, 44], nf);
    ctx.fill();
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 3;
    ctx.stroke();

    // Fluxo contínuo em camadas
    roundRectPath(ctx, wfX, wfY + 2, wfW, wfH - 4, 8);
    const waterGrad = ctx.createLinearGradient(wfX, wfY, wfX + wfW, wfY + wfH);
    waterGrad.addColorStop(0, lerpRgb([134, 226, 250], [46, 168, 198], nf));
    waterGrad.addColorStop(0.55, lerpRgb([78, 194, 236], [28, 124, 164], nf));
    waterGrad.addColorStop(1, lerpRgb([58, 164, 212], [20, 88, 126], nf));
    ctx.fillStyle = waterGrad;
    ctx.fill();

    ctx.save();
    ctx.clip();
    // Fitas ondulantes de correnteza descendo continuamente
    for (let s = 0; s < 7; s++) {
      const sy = wfY + ((localTime * (120 + (s % 3) * 28) + s * 54) % (wfH + 40)) - 34;
      const sx = wfX + 8 + s * 8.5 + Math.sin(localTime * 4 + s) * 2;
      ctx.strokeStyle = s % 2 === 0 ? 'rgba(255, 255, 255, 0.68)' : 'rgba(190, 248, 255, 0.45)';
      ctx.lineWidth = s % 2 === 0 ? 3 : 2;
      ctx.beginPath();
      ctx.moveTo(sx, sy);
      ctx.quadraticCurveTo(sx + 3, sy + 18, sx - 1, sy + 38);
      ctx.stroke();
    }
    // Espuma borbulhando na bacia inferior
    const poolY = wfY + wfH - 18;
    ctx.fillStyle = nf > 0.5 ? 'rgba(130, 250, 230, 0.58)' : 'rgba(238, 252, 255, 0.85)';
    for (let b = 0; b < 7; b++) {
      const bx = wfX + 7 + b * 9;
      const br = 5.5 + Math.sin(localTime * 7.5 + b * 1.7) * 2.5;
      ctx.beginPath();
      ctx.arc(bx, poolY + 4 + Math.cos(localTime * 6 + b) * 2, br, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();

    // Respingos e névoa viva subindo da base da cachoeira
    for (let sp = 0; sp < 8; sp++) {
      const u = (localTime * 1.45 + sp * 0.13) % 1;
      const spx = wfX + 8 + ((sp * 19) % (wfW - 14)) + Math.sin(localTime * 4 + sp) * 6;
      const spy = wfY + wfH - 12 - u * 44;
      ctx.fillStyle = `rgba(225, 252, 255, ${((1 - u) * 0.65).toFixed(2)})`;
      ctx.beginPath();
      ctx.arc(spx, spy, 2 + (1 - u) * 3.5, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();

    // Escada de madeira orgânica com corrimão ligando os 2 andares
    ctx.save();
    const stX0 = cutL + 102;
    const stX1 = cutL + 168;
    // Laterais da escada
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 9.5;
    ctx.beginPath();
    ctx.moveTo(stX0, botFloorY - 8); ctx.lineTo(stX1, midFloorY + 6);
    ctx.moveTo(stX0 + 40, botFloorY - 8); ctx.lineTo(stX1 + 40, midFloorY + 6);
    ctx.stroke();
    ctx.strokeStyle = lerpRgb([144, 100, 62], [44, 38, 52], nf);
    ctx.lineWidth = 5;
    ctx.stroke();
    // Degraus em tábuas
    for (let r = 0; r < 7; r++) {
      const u = (r + 1) / 8;
      const dx = lerp(stX0, stX1, u);
      const dy = lerp(botFloorY - 8, midFloorY + 6, u);
      roundRectPath(ctx, dx - 2, dy - 3, 44, 8, 3);
      ctx.fillStyle = lerpRgb([168, 120, 76], [52, 46, 62], nf);
      ctx.fill();
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 2.2;
      ctx.stroke();
    }
    // Corrimão de galho curvado
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 6.5;
    ctx.beginPath();
    ctx.moveTo(stX0 + 46, botFloorY - 46);
    ctx.quadraticCurveTo(lerp(stX0, stX1, 0.5) + 48, lerp(botFloorY, midFloorY, 0.5) - 46, stX1 + 46, midFloorY - 30);
    ctx.stroke();
    ctx.strokeStyle = lerpRgb([164, 114, 72], [54, 48, 66], nf);
    ctx.lineWidth = 3.2;
    ctx.stroke();
    ctx.restore();

    // Tapete tecido no piso do térreo
    ctx.save();
    ctx.fillStyle = lerpRgb([188, 110, 74], [46, 38, 54], nf);
    ctx.beginPath();
    ctx.ellipse(cutL + cutW * 0.52, botFloorY - 7, 74, 8, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 2.2;
    ctx.stroke();
    ctx.restore();

    // Tela holográfica embutida na parede do térreo (apaga em linha branca ao escurecer)
    const scrX = cutL + cutW * 0.43;
    const scrY = midFloorY + 56;
    const scrW = 122;
    const scrH = 78;
    ctx.save();
    roundRectPath(ctx, scrX - 6, scrY - 6, scrW + 12, scrH + 12, 12);
    ctx.fillStyle = lerpRgb([124, 86, 54], [28, 30, 42], nf);
    ctx.fill();
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 3.2;
    ctx.stroke();

    roundRectPath(ctx, scrX, scrY, scrW, scrH, 8);
    const screenOn = nf < 0.45;
    ctx.fillStyle = screenOn ? '#1A3448' : '#0B1018';
    ctx.fill();
    ctx.stroke();
    if (screenOn) {
      // Onda orgânica viva + barras minimalistas sem texto miúdo
      ctx.strokeStyle = '#5CF5B8';
      ctx.lineWidth = 2.8;
      ctx.beginPath();
      for (let px = 10; px <= scrW - 12; px += 8) {
        const wy = scrY + 34 + Math.sin(localTime * 3.8 + px * 0.12) * 10;
        if (px === 10) ctx.moveTo(scrX + px, wy); else ctx.lineTo(scrX + px, wy);
      }
      ctx.stroke();
      ctx.fillStyle = '#62C8F5';
      ctx.fillRect(scrX + 18, scrY + 52, 22, 14);
      ctx.fillStyle = '#F5CC38';
      ctx.fillRect(scrX + 50, scrY + 46, 22, 20);
      ctx.fillStyle = '#5CE1A6';
      ctx.fillRect(scrX + 82, scrY + 40, 22, 26);
    } else if (nf < 0.62) {
      const collapse = 1 - (nf - 0.45) / 0.17;
      ctx.fillStyle = '#E8FFFF';
      ctx.fillRect(scrX + 8, scrY + scrH * 0.5 - 2 * collapse, scrW - 16, Math.max(2, 5 * collapse));
    }
    ctx.restore();

    // Luminária quente no térreo balançando suave
    const l2Swing = Math.sin(localTime * 1.3 + 1.4) * 0.06;
    ctx.save();
    ctx.translate(cutL + cutW * 0.54, midFloorY + 10);
    ctx.rotate(l2Swing);
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(0, 0); ctx.lineTo(0, 28);
    ctx.stroke();
    if (lampsOn) {
      const lg = ctx.createRadialGradient(0, 38, 4, 0, 38, 56);
      lg.addColorStop(0, `rgba(255, 230, 148, ${(0.48 * (1 - nf * 1.8)).toFixed(2)})`);
      lg.addColorStop(1, 'rgba(255, 220, 130, 0)');
      ctx.fillStyle = lg;
      ctx.beginPath(); ctx.arc(0, 38, 56, 0, Math.PI * 2); ctx.fill();
    }
    ctx.fillStyle = lampsOn ? '#FFE699' : '#26303E';
    ctx.beginPath(); ctx.arc(0, 35, 10, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.restore();

    // Estante rica de madeira à direita com livros variados, vasos e gatinho vivo no topo
    const shX = cutR - 144;
    const shY = midFloorY + 126;
    const shW = 124;
    const shH = botFloorY - shY - 8;
    ctx.save();
    roundRectPath(ctx, shX, shY, shW, shH, 6);
    ctx.fillStyle = lerpRgb([140, 98, 64], [34, 30, 44], nf);
    ctx.fill();
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 3.2;
    ctx.stroke();

    // Nicho escuro interno da estante
    ctx.fillStyle = lerpRgb([96, 66, 44], [20, 20, 30], nf);
    ctx.fillRect(shX + 8, shY + 8, shW - 16, shH - 16);

    for (let row = 0; row < 3; row++) {
      const ry = shY + 56 + row * 60;
      if (ry < botFloorY - 16) {
        ctx.fillStyle = lerpRgb([158, 112, 74], [44, 38, 54], nf);
        ctx.fillRect(shX + 4, ry, shW - 8, 8);
        ctx.strokeStyle = OUTLINE;
        ctx.lineWidth = 2.2;
        ctx.strokeRect(shX + 4, ry, shW - 8, 8);

        const bookPalette = ['#D95843', '#498FB8', '#62B072', '#E2AE46', '#9B6B9E'];
        for (let b = 0; b < 5; b++) {
          const bw = 14 + (b % 2) * 3;
          const bh = 30 + ((b + row) % 3) * 7;
          const bx = shX + 12 + b * 20;
          ctx.save();
          if (b === 4 && row === 0) {
            ctx.translate(bx + 4, ry);
            ctx.rotate(-0.18);
            ctx.fillStyle = nf > 0.5 ? '#263448' : bookPalette[(b + row) % bookPalette.length];
            ctx.fillRect(0, -bh, bw, bh);
            ctx.strokeRect(0, -bh, bw, bh);
          } else {
            ctx.fillStyle = nf > 0.5 ? '#263448' : bookPalette[(b + row) % bookPalette.length];
            ctx.fillRect(bx, ry - bh, bw, bh);
            ctx.strokeRect(bx, ry - bh, bw, bh);
          }
          ctx.restore();
        }
      }
    }
    ctx.restore();

    // Gato ruivo vivo dormindo sobre a estante/galho (barriga respirando + rabo balançando!)
    drawSleepingGingerCat(ctx, shX + 64, shY - 14, 1.02, localTime, nf);

    // 6. LAJES DE MADEIRA TEXTURIZADAS + RAÍZES GROSSAS CURVANDO PELO PISO/TETO + VEIOS BIOLUMINESCENTES
    drawTimberFloorPlanks(ctx, cutL - 10, midFloorY - 9, cutW + 20, 20, nf);
    drawTimberFloorPlanks(ctx, cutL - 12, botFloorY - 9, cutW + 24, 22, nf);

    // Raízes escultóricas grossas abraçando os cantos internos da torre
    const drawRootBranch = (pts, width) => {
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(pts[0][0], pts[0][1]);
      ctx.bezierCurveTo(pts[1][0], pts[1][1], pts[2][0], pts[2][1], pts[3][0], pts[3][1]);
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = width + 5;
      ctx.stroke();
      ctx.strokeStyle = lerpRgb([118, 78, 50], [28, 26, 38], nf);
      ctx.lineWidth = width;
      ctx.stroke();
      ctx.restore();
    };
    const rootPaths = [
      [[cutL - 8, botFloorY + 12], [cutL + 28, midFloorY + 100], [cutL - 6, midFloorY - 40], [cutL + 30, topY + 8]],
      [[cutR + 8, botFloorY + 12], [cutR - 28, midFloorY + 90], [cutR + 6, midFloorY - 52], [cutR - 28, topY + 10]],
      [[cutL + 6, midFloorY + 2], [W * 0.34, midFloorY + 12], [W * 0.66, midFloorY - 6], [cutR - 6, midFloorY + 2]],
    ];
    for (const rp of rootPaths) drawRootBranch(rp, 12);

    // Veios bioluminescentes pulsando continuamente dentro das raízes (onda viva!)
    const rootPulse = 0.62 + 0.38 * Math.sin(localTime * 3.1);
    const rootAlpha = lerp(0.52, 0.98, nf) * (0.76 + 0.24 * rootPulse);
    ctx.save();
    ctx.strokeStyle = `rgba(92, 245, 184, ${rootAlpha.toFixed(2)})`;
    ctx.lineWidth = nf > 0.4 ? 5.2 : 3.2;
    ctx.shadowColor = '#5CF5B8';
    ctx.shadowBlur = nf > 0.4 ? 20 : 8;
    for (const rp of rootPaths) {
      ctx.beginPath();
      ctx.moveTo(rp[0][0], rp[0][1]);
      ctx.bezierCurveTo(rp[1][0], rp[1][1], rp[2][0], rp[2][1], rp[3][0], rp[3][1]);
      ctx.stroke();
    }
    // Pacotes de luz correndo pelos veios como fibra óptica viva
    ctx.fillStyle = '#C6FFE9';
    for (let p = 0; p < 6; p++) {
      const u = (localTime * 0.38 + p * 0.17) % 1;
      const rp = rootPaths[p % 3];
      const inv = 1 - u;
      const px = inv * inv * inv * rp[0][0] + 3 * inv * inv * u * rp[1][0] + 3 * inv * u * u * rp[2][0] + u * u * u * rp[3][0];
      const py = inv * inv * inv * rp[0][1] + 3 * inv * inv * u * rp[1][1] + 3 * inv * u * u * rp[2][1] + u * u * u * rp[3][1];
      ctx.beginPath();
      ctx.arc(px, py, nf > 0.4 ? 4.5 : 3.0, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  // ===========================================================================
  // CAMADA FG: FOLHAGEM DE PRIMEIRO PLANO + BANHO NOTURNO / ESPOROS + VINHETA
  // ===========================================================================
  if (layer === 'all' || layer === 'fg') {
    // Folhagem orgânica em primeiro plano nos cantos (profundidade + paralaxe viva)
    if (!compact) {
      const fgFill = lerpRgb([46, 114, 60], [10, 34, 34], nf);
      const fgLight = lerpRgb([84, 162, 78], [28, 90, 74], nf);
      // Galho pendente canto superior esquerdo
      ctx.save();
      ctx.translate(-12, H * 0.04);
      ctx.rotate(wind * 0.008);
      for (let i = 0; i < 4; i++) {
        drawPointedLeaf(ctx, 10 + i * 22, 16 + i * 14, 54 - i * 5, 16, 0.35 + i * 0.16, {
          fill: i % 2 === 0 ? fgFill : fgLight, lineWidth: 2.6,
        });
      }
      ctx.restore();
      // Galho pendente canto superior direito
      ctx.save();
      ctx.translate(W + 12, H * 0.06);
      ctx.rotate(-wind * 0.009);
      for (let i = 0; i < 4; i++) {
        drawPointedLeaf(ctx, -10 - i * 20, 14 + i * 14, 52 - i * 5, 15, Math.PI - 0.35 - i * 0.14, {
          fill: i % 2 === 0 ? fgFill : fgLight, lineWidth: 2.6,
        });
      }
      ctx.restore();
    }

    // Escurecimento noturno + esporos/vaga-lumes bioluminescentes
    if (nf > 0.04) {
      ctx.save();
      ctx.fillStyle = `rgba(5, 13, 26, ${(nf * 0.50).toFixed(2)})`;
      ctx.fillRect(-140, -140, W + 280, H + 280);
      for (let i = 0; i < 18; i++) {
        const fx = cutL + 20 + ((i * 93 + localTime * (15 + (i % 4) * 5)) % (cutW - 40));
        const fy = topY + 30 + ((i * 127 + Math.sin(localTime * 1.9 + i) * 34) % (botFloorY - topY - 60));
        const a = nf * (0.42 + 0.58 * Math.sin(localTime * 4.2 + i * 2.1));
        ctx.fillStyle = `rgba(128, 255, 202, ${a.toFixed(2)})`;
        ctx.beginPath();
        ctx.arc(fx, fy, i % 3 === 0 ? 4.4 : 2.8, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    // Vinheta editorial suave
    if (!compact) {
      const vig = ctx.createRadialGradient(W * 0.5, H * 0.48, W * 0.34, W * 0.5, H * 0.48, H * 0.74);
      vig.addColorStop(0, 'rgba(0,0,0,0)');
      vig.addColorStop(1, 'rgba(10, 18, 26, 0.32)');
      ctx.fillStyle = vig;
      ctx.fillRect(-80, -80, W + 160, H + 160);
    }
  }

  ctx.restore();
}

// =============================================================================
// HELPERS ORGÂNICOS DA CASA 2 — COLÔNIA SUBMERSA (Abismo vivo em 3 camadas)
// =============================================================================

/**
 * Coral ramificado orgânico balançando sutilmente na correnteza abissal.
 */
function drawBranchingCoral(ctx, x, y, scale, localTime, {
  color = '#E86C88',
  highlight = '#FFA6BA',
  seed = 1,
} = {}) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  const sway = Math.sin(localTime * 1.45 + seed * 1.9) * 0.055;
  ctx.rotate(sway);

  const branches = [
    [[0, 0], [-8, -28], [-22, -48], [-32, -72]],
    [[-10, -24], [-26, -34], [-42, -40], [-50, -56]],
    [[0, 0], [4, -34], [12, -58], [6, -86]],
    [[6, -32], [22, -46], [34, -56], [42, -74]],
    [[4, -18], [22, -24], [36, -30], [46, -42]],
  ];

  // Contorno grafite + preenchimento principal
  ctx.lineCap = 'round';
  for (const pts of branches) {
    ctx.beginPath();
    ctx.moveTo(pts[0][0], pts[0][1]);
    ctx.bezierCurveTo(pts[1][0], pts[1][1], pts[2][0], pts[2][1], pts[3][0], pts[3][1]);
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 13.5;
    ctx.stroke();
    ctx.strokeStyle = color;
    ctx.lineWidth = 8.2;
    ctx.stroke();
    ctx.strokeStyle = highlight;
    ctx.lineWidth = 2.6;
    ctx.stroke();
  }
  ctx.restore();
}

/**
 * Alga marinha longa ondulando continuamente com a correnteza.
 */
function drawSwayingKelp(ctx, x, baseY, height, localTime, {
  stalkColor = '#287B6C',
  leafColor = '#3FA88C',
  seed = 1,
  alpha = 1.0,
} = {}) {
  ctx.save();
  ctx.globalAlpha = alpha;
  const segs = 7;
  const pts = [];
  for (let i = 0; i <= segs; i++) {
    const u = i / segs;
    const wave = Math.sin(localTime * 1.9 - u * 3.2 + seed * 2.1) * (18 * u * u + 4 * u);
    pts.push({ x: x + wave, y: baseY - height * u });
  }

  ctx.beginPath();
  ctx.moveTo(pts[0].x, pts[0].y);
  for (let i = 1; i < pts.length; i++) {
    ctx.lineTo(pts[i].x, pts[i].y);
  }
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 6.5;
  ctx.stroke();
  ctx.strokeStyle = stalkColor;
  ctx.lineWidth = 3.4;
  ctx.stroke();

  // Folhas laterais ondulantes
  for (let i = 1; i < segs; i++) {
    const p = pts[i];
    const side = i % 2 === 0 ? 1 : -1;
    const ang = (side > 0 ? -0.45 : Math.PI + 0.45) + Math.sin(localTime * 2.4 - i * 0.7 + seed) * 0.18;
    drawPointedLeaf(ctx, p.x, p.y, 28 + (i % 2) * 10, 8.5, ang, {
      fill: leafColor,
      vein: 'rgba(150, 245, 220, 0.32)',
      stroke: OUTLINE,
      lineWidth: 1.8,
    });
  }
  ctx.restore();
}

/**
 * Submarino-ônibus detalhado com farol volumétrico varrendo a neblina abissal.
 */
function drawAbyssalSubmarineBus(ctx, x, y, scale, localTime) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);

  // Farol volumétrico duplo varrendo suavemente a neblina
  const beamSweep = Math.sin(localTime * 1.6) * 8;
  const cone = ctx.createLinearGradient(64, 0, 235, beamSweep);
  cone.addColorStop(0, 'rgba(255, 248, 190, 0.56)');
  cone.addColorStop(0.55, 'rgba(190, 245, 255, 0.18)');
  cone.addColorStop(1, 'rgba(170, 240, 255, 0)');
  ctx.fillStyle = cone;
  ctx.beginPath();
  ctx.moveTo(62, -7);
  ctx.lineTo(235, -48 + beamSweep);
  ctx.lineTo(235, 42 + beamSweep);
  ctx.lineTo(62, 8);
  ctx.closePath();
  ctx.fill();

  // Rastro vivo de bolhas saindo da hélice traseira
  for (let b = 0; b < 7; b++) {
    const bu = (localTime * 1.9 + b * 0.15) % 1;
    const bx = -72 - bu * 78;
    const by = Math.sin(localTime * 7 + b * 1.7) * 6 - bu * 14;
    ctx.strokeStyle = `rgba(195, 246, 255, ${((1 - bu) * 0.72).toFixed(2)})`;
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.arc(bx, by, 2.5 + (b % 3) * 1.6, 0, Math.PI * 2);
    ctx.stroke();
  }

  // Hélice girando + leme traseiro
  const propSpin = Math.sin(localTime * 34) * 9;
  ctx.fillStyle = '#3B5268';
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 2.8;
  ctx.beginPath();
  ctx.moveTo(-56, -12); ctx.lineTo(-72, -22); ctx.lineTo(-70, 22); ctx.lineTo(-56, 12);
  ctx.closePath();
  ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#9CE4F5';
  ctx.beginPath();
  ctx.ellipse(-74, 0, 3.5, Math.abs(propSpin) + 4, 0, 0, Math.PI * 2);
  ctx.fill(); ctx.stroke();

  // Torre superior (conning tower) com luz de navegação
  roundRectPath(ctx, -20, -34, 42, 18, 8);
  ctx.fillStyle = '#D49A2E';
  ctx.fill(); ctx.stroke();
  const navPulse = 0.55 + 0.45 * Math.sin(localTime * 6);
  ctx.fillStyle = `rgba(92, 245, 200, ${navPulse.toFixed(2)})`;
  ctx.beginPath(); ctx.arc(12, -26, 3.8, 0, Math.PI * 2); ctx.fill();

  // Casco principal amarelo-ocre/teal com sombreamento cilíndrico
  roundRectPath(ctx, -64, -22, 130, 44, 22);
  const hullGrad = ctx.createLinearGradient(0, -22, 0, 22);
  hullGrad.addColorStop(0, '#F7CC5C');
  hullGrad.addColorStop(0.55, '#E4A834');
  hullGrad.addColorStop(1, '#A66F1E');
  ctx.fillStyle = hullGrad;
  ctx.fill();
  ctx.save();
  ctx.clip();
  ctx.fillStyle = '#1E5470';
  ctx.fillRect(-66, 10, 136, 14);
  ctx.fillStyle = 'rgba(255, 255, 255, 0.28)';
  ctx.fillRect(-48, -18, 96, 6);
  ctx.restore();
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 3.2;
  ctx.stroke();

  // Janelinhas iluminadas com silhuetas de passageiros
  for (let j = 0; j < 4; j++) {
    const jx = -38 + j * 25;
    ctx.fillStyle = '#CFF8FF';
    ctx.beginPath();
    ctx.arc(jx, -3, 8.8, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 2.2;
    ctx.stroke();
    ctx.fillStyle = '#203244';
    ctx.beginPath();
    ctx.arc(jx, -1, 4.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillRect(jx - 4.5, 2.5, 9, 5);
  }

  // Farol dianteiro brilhante
  ctx.fillStyle = '#FFF7C2';
  ctx.beginPath();
  ctx.ellipse(63, 0, 4.5, 8.5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.restore();
}

/**
 * Baleia monumental texturizada nadando lentamente com movimento senoidal da cauda.
 */
function drawAbyssalWhale(ctx, x, y, scale, localTime, { opacity = 0.72 } = {}) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.globalAlpha = opacity;

  const tailWave = Math.sin(localTime * 2.0) * 18;
  const finWave = Math.sin(localTime * 1.6 + 0.8) * 6;

  // Corpo principal volumoso
  ctx.beginPath();
  ctx.moveTo(155, 4);
  ctx.bezierCurveTo(128, -48, 42, -62, -45, -42);
  ctx.bezierCurveTo(-118, -26, -162, -16, -206, -6 + tailWave * 0.65);
  // Cauda em crescente articulada
  ctx.bezierCurveTo(-228, -26 + tailWave, -248, -44 + tailWave, -264, -46 + tailWave);
  ctx.quadraticCurveTo(-234, -8 + tailWave * 0.85, -222, 4 + tailWave * 0.75);
  ctx.quadraticCurveTo(-236, 16 + tailWave * 0.85, -260, 46 + tailWave);
  ctx.bezierCurveTo(-236, 36 + tailWave * 0.9, -214, 20 + tailWave * 0.6, -186, 14 + tailWave * 0.4);
  ctx.bezierCurveTo(-125, 20, -48, 52, 62, 44);
  ctx.bezierCurveTo(126, 38, 152, 24, 155, 4);
  ctx.closePath();

  const wGrad = ctx.createLinearGradient(0, -56, 0, 52);
  wGrad.addColorStop(0, '#072A46');
  wGrad.addColorStop(0.62, '#041C32');
  wGrad.addColorStop(1, '#08324E');
  ctx.fillStyle = wGrad;
  ctx.fill();

  // Pregas ventrais sutis na barriga da baleia
  ctx.save();
  ctx.clip();
  ctx.strokeStyle = 'rgba(72, 168, 208, 0.22)';
  ctx.lineWidth = 2.4;
  for (let g = 0; g < 4; g++) {
    ctx.beginPath();
    ctx.moveTo(138, 18 + g * 7);
    ctx.quadraticCurveTo(42, 34 + g * 6, -42, 22 + g * 5);
    ctx.stroke();
  }
  ctx.restore();

  // Nadadeira peitoral longa recortada
  ctx.beginPath();
  ctx.moveTo(36, 26);
  ctx.bezierCurveTo(18, 66 + finWave, -12, 86 + finWave, -38, 76 + finWave);
  ctx.quadraticCurveTo(-6, 48 + finWave * 0.5, 4, 22);
  ctx.closePath();
  ctx.fillStyle = '#04192C';
  ctx.fill();

  ctx.restore();
}

// =============================================================================
// 2. CASA 2 — COLÔNIA SUBMERSA (Abismo vivo em 3 camadas + domo pesado de aço)
// =============================================================================
export function drawSubmergedColony(ctx, W, H, t, opts = {}) {
  const {
    whaleProgress = 0.5, // 0..1 controla passagem da sombra gigante da baleia
    timeScale = 1.0,
    compact = false,
    layer = 'all',       // 'all' | 'bg' | 'mid' | 'fg'
  } = opts;

  const { localTime } = resolveEntityTime(t, timeScale);
  const floorY = H * 0.775;
  const domeCx = W * 0.50;
  const domeCy = floorY + 26;
  const domeR = W * 0.565;

  ctx.save();
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  // ===========================================================================
  // CAMADA BG: ABISMO VIVO, RUÍNAS REAIS INUNDADAS, VIADUTO PARTIDO, CORAIS, SUBMARINO, BALEIA
  // ===========================================================================
  if (layer === 'all' || layer === 'bg') {
    // 1. Gradiente oceânico abissal profundo
    const seaGrad = ctx.createLinearGradient(0, 0, 0, H);
    seaGrad.addColorStop(0, '#0E6B8E');
    seaGrad.addColorStop(0.36, '#09476A');
    seaGrad.addColorStop(0.72, '#052742');
    seaGrad.addColorStop(1, '#021222');
    ctx.fillStyle = seaGrad;
    ctx.fillRect(-160, -160, W + 320, H + 320);

    // 2. Feixes volumétricos de luz (god rays) oscilando de cima
    ctx.save();
    for (let i = 0; i < 6; i++) {
      const sway = Math.sin(localTime * (0.65 + (i % 3) * 0.18) + i * 1.4) * 32;
      const rx = W * (0.06 + i * 0.175) + sway;
      const alpha = 0.16 + 0.08 * Math.sin(localTime * 1.3 + i * 2.1);
      const rayGrad = ctx.createLinearGradient(rx, -40, rx - 95, H * 0.78);
      rayGrad.addColorStop(0, `rgba(142, 245, 255, ${alpha.toFixed(3)})`);
      rayGrad.addColorStop(0.6, `rgba(98, 224, 248, ${(alpha * 0.42).toFixed(3)})`);
      rayGrad.addColorStop(1, 'rgba(98, 224, 248, 0)');
      ctx.fillStyle = rayGrad;
      ctx.beginPath();
      ctx.moveTo(rx - 26, -60);
      ctx.lineTo(rx + 42, -60);
      ctx.lineTo(rx - 32, H * 0.80);
      ctx.lineTo(rx - 135, H * 0.80);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();

    // 3. Ruínas reais de uma cidade inundada (prédios quebrados e inclinados — zero retângulos chapados!)
    const drawRuinedTower = (x, baseY, w, h, tilt, seed) => {
      ctx.save();
      ctx.translate(x, baseY);
      ctx.rotate(tilt);
      // Silhueta quebrada com topo irregular e vigas expostas
      ctx.beginPath();
      ctx.moveTo(-w * 0.5, 40);
      ctx.lineTo(-w * 0.5, -h);
      ctx.lineTo(-w * 0.24, -h + 26);
      ctx.lineTo(-w * 0.06, -h - 14);
      ctx.lineTo(w * 0.18, -h + 38);
      ctx.lineTo(w * 0.36, -h + 12);
      ctx.lineTo(w * 0.5, -h + 52);
      ctx.lineTo(w * 0.5, 40);
      ctx.closePath();
      const rGrad = ctx.createLinearGradient(-w * 0.5, -h, w * 0.5, 0);
      rGrad.addColorStop(0, 'rgba(11, 48, 74, 0.86)');
      rGrad.addColorStop(1, 'rgba(4, 22, 38, 0.92)');
      ctx.fillStyle = rGrad;
      ctx.fill();

      // Vergalhões tortos saindo do topo quebrado
      ctx.strokeStyle = 'rgba(12, 46, 70, 0.85)';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(-w * 0.38, -h + 10); ctx.lineTo(-w * 0.44, -h - 24);
      ctx.moveTo(w * 0.22, -h + 32); ctx.lineTo(w * 0.28, -h - 6);
      ctx.stroke();

      // Vãos quebrados de janelas em grade irregular (algumas partidas)
      for (let wy = -h + 62; wy < -50; wy += 34) {
        for (let wx = -w * 0.36; wx < w * 0.34; wx += 26) {
          if (((Math.abs(Math.round(wx + wy + seed * 17))) % 5) === 0) continue;
          ctx.fillStyle = 'rgba(24, 92, 122, 0.34)';
          ctx.fillRect(wx, wy, 14, 19);
        }
      }
      ctx.restore();
    };

    drawRuinedTower(W * 0.08, H * 0.82, 128, 495, 0.045, 1);
    drawRuinedTower(W * 0.29, H * 0.84, 146, 560, -0.032, 2);
    drawRuinedTower(W * 0.72, H * 0.84, 138, 520, 0.038, 3);
    drawRuinedTower(W * 0.93, H * 0.82, 122, 455, -0.052, 4);

    // 4. Viaduto partido cruzando as ruínas ao fundo (pilares + pista quebrada inclinada)
    ctx.save();
    ctx.fillStyle = 'rgba(6, 30, 50, 0.88)';
    // Pilares do viaduto
    ctx.fillRect(W * 0.14, H * 0.53, 22, H * 0.32);
    ctx.fillRect(W * 0.42, H * 0.57, 22, H * 0.28);
    ctx.fillRect(W * 0.78, H * 0.54, 22, H * 0.30);
    // Trecho esquerdo do viaduto quebrado no meio
    ctx.beginPath();
    ctx.moveTo(-40, H * 0.51);
    ctx.lineTo(W * 0.45, H * 0.55);
    ctx.lineTo(W * 0.47, H * 0.59);
    ctx.lineTo(W * 0.41, H * 0.58);
    ctx.lineTo(-40, H * 0.545);
    ctx.closePath();
    ctx.fill();
    // Trecho direito desabando inclinado para baixo
    ctx.beginPath();
    ctx.moveTo(W * 0.62, H * 0.62);
    ctx.lineTo(W + 40, H * 0.515);
    ctx.lineTo(W + 40, H * 0.552);
    ctx.lineTo(W * 0.64, H * 0.655);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    // 5. Baleia monumental texturizada nadando por cima do domo
    const whaleX = lerp(-280, W + 320, clamp01(whaleProgress));
    const whaleY = H * 0.185 + Math.sin(localTime * 1.1) * 14;
    drawAbyssalWhale(ctx, whaleX, whaleY, 1.04, localTime, { opacity: 0.72 });

    // 6. Submarino-ônibus deslizando com farol volumétrico varrendo a neblina
    const subX = ((localTime * 38) % (W + 380)) - 190;
    const subY = H * 0.33 + Math.sin(localTime * 1.45) * 11;
    drawAbyssalSubmarineBus(ctx, subX, subY, 0.96, localTime);

    // 7. Corais ramificados e algas ondulando continuamente nos recifes externos
    drawSwayingKelp(ctx, W * 0.07, H * 0.80, 210, localTime, { seed: 1.1, alpha: 0.82 });
    drawSwayingKelp(ctx, W * 0.24, H * 0.80, 168, localTime, { seed: 2.3, alpha: 0.72 });
    drawSwayingKelp(ctx, W * 0.80, H * 0.80, 195, localTime, { seed: 3.7, alpha: 0.80 });
    drawSwayingKelp(ctx, W * 0.93, H * 0.80, 225, localTime, { seed: 4.5, alpha: 0.86 });

    drawBranchingCoral(ctx, W * 0.21, H * 0.74, 0.92, localTime, { color: '#E86E8C', highlight: '#FFB4C6', seed: 1.2 });
    drawBranchingCoral(ctx, W * 0.76, H * 0.75, 0.85, localTime, { color: '#4AD4A4', highlight: '#9CFCE0', seed: 2.8 });
    drawBranchingCoral(ctx, W * 0.88, H * 0.72, 0.78, localTime, { color: '#EE8F52', highlight: '#FFD0A6', seed: 4.1 });

    // 8. Semáforo enferrujado torto + placa PARE coberta de corais do lado de fora (esquerda)
    ctx.save();
    ctx.translate(W * 0.15, H * 0.57);
    ctx.rotate(-0.15);
    ctx.fillStyle = '#4B5B6E';
    ctx.fillRect(-6.5, -155, 13, 235);
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 3;
    ctx.strokeRect(-6.5, -155, 13, 235);
    roundRectPath(ctx, -22, -155, 44, 94, 8);
    ctx.fillStyle = '#243140';
    ctx.fill(); ctx.stroke();
    // Luz âmbar fraca piscando em curto no semáforo submerso
    const shortFlicker = Math.sin(localTime * 19) * Math.sin(localTime * 4.3) > 0.25 ? 1 : 0.22;
    for (let l = 0; l < 3; l++) {
      ctx.fillStyle = l === 1 ? `rgba(255, 196, 72, ${shortFlicker.toFixed(2)})` : (l === 0 ? '#5C2C30' : '#264E44');
      ctx.beginPath();
      ctx.arc(0, -135 + l * 26, 8.5, 0, Math.PI * 2);
      ctx.fill();
    }
    // Placa PARE octogonal com corais e algas
    ctx.save();
    ctx.translate(44, -34);
    ctx.rotate(0.22);
    ctx.beginPath();
    for (let k = 0; k < 8; k++) {
      const a = (k * Math.PI) / 4 + Math.PI / 8;
      const px = Math.cos(a) * 29;
      const py = Math.sin(a) * 29;
      if (k === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fillStyle = '#B83F44';
    ctx.fill();
    ctx.strokeStyle = '#E8EEF5';
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.fillStyle = '#FFFFFF';
    ctx.font = '800 13px "Montserrat", system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('PARE', 0, 1);
    drawBranchingCoral(ctx, -16, -12, 0.34, localTime, { color: '#F27D9A', highlight: '#FFC4D4', seed: 6 });
    drawBranchingCoral(ctx, 18, 18, 0.30, localTime, { color: '#5CE1A6', highlight: '#AEFFE0', seed: 7 });
    ctx.restore();
    ctx.restore();

    // 9. Cardumes de peixes luminosos nadando em ondas suaves
    for (let p = 0; p < 10; p++) {
      const speed = 42 + (p % 3) * 14;
      const fx = ((localTime * speed + p * 82) % (W + 140)) - 70;
      const waveY = Math.sin(localTime * 2.0 + p * 0.75) * 24;
      const fy = H * (0.39 + (p % 4) * 0.048) + waveY;
      const tailWag = Math.sin(localTime * 14 + p * 1.9) * 3.5;
      ctx.save();
      ctx.translate(fx, fy);
      ctx.rotate(Math.cos(localTime * 2.0 + p * 0.75) * 0.14);
      ctx.fillStyle = p % 2 === 0 ? '#7BF4FF' : '#FFAD66';
      ctx.beginPath();
      ctx.moveTo(13, 0);
      ctx.quadraticCurveTo(3, -6.5, -10, 0);
      ctx.quadraticCurveTo(3, 6.5, 13, 0);
      ctx.closePath();
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(-9, 0);
      ctx.lineTo(-18, -5.5 + tailWag);
      ctx.lineTo(-18, 5.5 + tailWag);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }

    // 10. Bolhas de fundo e plano médio subindo em múltiplas profundidades
    for (let b = 0; b < 18; b++) {
      const depth = (b % 3); // 0=fundo pequeno, 1=médio, 2=mais perto
      const sp = 24 + depth * 18 + (b % 4) * 6;
      const bx = ((b * 97 + 28) % (W + 40)) - 20 + Math.sin(localTime * 2.1 + b * 1.4) * (5 + depth * 4);
      const by = H * 0.78 - ((localTime * sp + b * 79) % (H * 0.82));
      const br = 2.2 + depth * 2.4 + (b % 2);
      ctx.strokeStyle = `rgba(204, 248, 255, ${(0.36 + depth * 0.16).toFixed(2)})`;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.arc(bx, by, br, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = 'rgba(255, 255, 255, 0.55)';
      ctx.beginPath();
      ctx.arc(bx - br * 0.32, by - br * 0.32, br * 0.25, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // ===========================================================================
  // CAMADA MID: DOMO PESADO DE AÇO COM REBITES, ESCOTILHA, TRAJE, CONSOLE 180M E CÁUSTICAS
  // ===========================================================================
  if (layer === 'all' || layer === 'mid') {
    // 1. Arcos estruturais de aço escuro com espessura real, reflexo metálico e rebites!
    ctx.save();
    // Costelas secundárias diagonais internas do vidro curvo
    ctx.strokeStyle = 'rgba(28, 42, 58, 0.78)';
    ctx.lineWidth = 12;
    for (const ang of [Math.PI * 1.24, Math.PI * 1.50, Math.PI * 1.76]) {
      ctx.beginPath();
      ctx.moveTo(domeCx + Math.cos(ang) * domeR, domeCy + Math.sin(ang) * domeR);
      ctx.lineTo(domeCx + Math.cos(ang) * (domeR * 0.82), domeCy + Math.sin(ang) * (domeR * 0.82));
      ctx.stroke();
    }

    // Arco principal pesado de aço
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 36;
    ctx.beginPath();
    ctx.arc(domeCx, domeCy, domeR, Math.PI, 0);
    ctx.stroke();

    ctx.strokeStyle = '#243547';
    ctx.lineWidth = 26;
    ctx.beginPath();
    ctx.arc(domeCx, domeCy, domeR, Math.PI, 0);
    ctx.stroke();

    // Chanfro metálico iluminado pelo azul oceânico na borda interna do arco
    ctx.strokeStyle = '#4A6E8C';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(domeCx, domeCy, domeR - 9, Math.PI, 0);
    ctx.stroke();

    // Rebites industriais ao longo do arco de aço
    for (let r = 1; r <= 15; r++) {
      const a = Math.PI + (r / 16) * Math.PI;
      const rx = domeCx + Math.cos(a) * domeR;
      const ry = domeCy + Math.sin(a) * domeR;
      ctx.fillStyle = '#627E98';
      ctx.beginPath();
      ctx.arc(rx, ry, 3.6, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 1.6;
      ctx.stroke();
    }

    // Reflexos translúcidos no vidro grosso do domo
    ctx.strokeStyle = 'rgba(200, 248, 255, 0.20)';
    ctx.lineWidth = 15;
    ctx.beginPath();
    ctx.arc(domeCx, domeCy, domeR - 26, Math.PI * 1.15, Math.PI * 1.42);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(200, 248, 255, 0.10)';
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.arc(domeCx, domeCy, domeR - 26, Math.PI * 1.56, Math.PI * 1.72);
    ctx.stroke();
    ctx.restore();

    // 2. Parede lateral esquerda pesada (escotilha com luz piscando + traje de mergulho detalhado)
    const wallW = W * 0.235;
    const wallTop = H * 0.455;
    ctx.save();
    const wallGrad = ctx.createLinearGradient(0, wallTop, wallW, H);
    wallGrad.addColorStop(0, '#2A3E54');
    wallGrad.addColorStop(1, '#162434');
    ctx.fillStyle = wallGrad;
    ctx.fillRect(-40, wallTop, wallW + 40, H - wallTop + 60);
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 4.2;
    ctx.strokeRect(-40, wallTop, wallW + 40, H - wallTop + 60);

    // Escotilha lateral circular com volante + luz de status piscando!
    const hatchX = W * 0.04;
    const hatchY = H * 0.56;
    ctx.fillStyle = '#1C2A3A';
    ctx.beginPath();
    ctx.arc(hatchX, hatchY, 44, 0, Math.PI * 2);
    ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#33485E';
    ctx.beginPath();
    ctx.arc(hatchX, hatchY, 32, 0, Math.PI * 2);
    ctx.fill(); ctx.stroke();
    // Volante da escotilha
    ctx.strokeStyle = '#9DB4C8';
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.arc(hatchX, hatchY, 15, 0, Math.PI * 2);
    ctx.moveTo(hatchX - 15, hatchY); ctx.lineTo(hatchX + 15, hatchY);
    ctx.moveTo(hatchX, hatchY - 15); ctx.lineTo(hatchX, hatchY + 15);
    ctx.stroke();
    // Luz de status da escotilha piscando suavemente
    const hatchBlink = 0.45 + 0.55 * Math.sin(localTime * 4.5);
    ctx.fillStyle = `rgba(72, 238, 168, ${hatchBlink.toFixed(2)})`;
    ctx.shadowColor = '#48EEA8';
    ctx.shadowBlur = 10;
    ctx.beginPath();
    ctx.arc(W * 0.145, wallTop + 26, 5.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.shadowBlur = 0;

    // Traje de mergulho detalhado pendurado no cabide (balanço mínimo)
    const suitSway = Math.sin(localTime * 1.1) * 0.018;
    ctx.save();
    ctx.translate(W * 0.142, H * 0.605);
    ctx.rotate(suitSway);
    // Prateleira com capacete esférico de mergulho
    ctx.fillStyle = '#4B6074';
    ctx.fillRect(-26, -42, 52, 7);
    ctx.strokeStyle = OUTLINE; ctx.lineWidth = 2.6;
    ctx.strokeRect(-26, -42, 52, 7);
    ctx.fillStyle = '#96E8FF';
    ctx.beginPath(); ctx.arc(0, -56, 15, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,0.45)';
    ctx.beginPath(); ctx.arc(-4, -60, 4.5, 0, Math.PI * 2); ctx.fill();
    // Corpo do traje laranja/grafite com mangas e cintos
    roundRectPath(ctx, -22, -24, 44, 72, 12);
    ctx.fillStyle = '#E8763C';
    ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#2B3B4E';
    ctx.fillRect(-21, 8, 42, 13);
    ctx.fillRect(-7, -22, 14, 70);
    // Mangueira amarela enrolada no ombro
    ctx.strokeStyle = '#F5CC38';
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.arc(16, -8, 10, 0.3, Math.PI * 1.5);
    ctx.stroke();
    ctx.restore();
    ctx.restore();

    // 3. Console físico à direita com display "180M" + medidores oscilando continuamente
    if (!compact) {
      const conX = W - 154;
      const conY = H * 0.51;
      ctx.save();
      // Base metálica do console fixada na parede direita do domo
      roundRectPath(ctx, conX, conY, 138, 168, 14);
      const conGrad = ctx.createLinearGradient(conX, conY, conX + 138, conY + 168);
      conGrad.addColorStop(0, '#2B3E52');
      conGrad.addColorStop(1, '#162230');
      ctx.fillStyle = conGrad;
      ctx.fill();
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 4;
      ctx.stroke();

      // Visor principal "180M"
      drawShortCodePanel(ctx, conX + 12, conY + 14, 114, 42, '180M', {
        bg: '#0C1E2E',
        border: '#5CEEFF',
        textColor: '#E4FDFF',
        dotColor: '#48E59B',
        fontSize: 19,
      });

      // Medidores analógicos/barras oscilando continuamente (pressão + O2)
      const gaugeX = conX + 42;
      const gaugeY = conY + 96;
      ctx.fillStyle = '#0B1824';
      ctx.beginPath(); ctx.arc(gaugeX, gaugeY, 24, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#5CEEFF'; ctx.lineWidth = 2.4; ctx.stroke();
      const needleAng = -2.2 + Math.sin(localTime * 2.3) * 0.45 + Math.cos(localTime * 5.1) * 0.12;
      ctx.strokeStyle = '#F5CC38'; ctx.lineWidth = 2.8;
      ctx.beginPath();
      ctx.moveTo(gaugeX, gaugeY);
      ctx.lineTo(gaugeX + Math.cos(needleAng) * 18, gaugeY + Math.sin(needleAng) * 18);
      ctx.stroke();

      // Barras digitais oscilando ao lado do ponteiro
      for (let m = 0; m < 4; m++) {
        const mh = 18 + Math.sin(localTime * (2.6 + m * 0.7) + m) * 11;
        ctx.fillStyle = m === 3 ? '#F5CC38' : '#5CEEFF';
        ctx.fillRect(conX + 78 + m * 12, conY + 116 - mh, 8, mh);
      }

      // LEDs inferiores de vedação
      for (let d = 0; d < 3; d++) {
        const on = Math.sin(localTime * 4 + d * 2.1) > -0.3;
        ctx.fillStyle = d === 0 ? '#48E59B' : (on ? '#5CEEFF' : '#1E3446');
        ctx.beginPath();
        ctx.arc(conX + 26 + d * 22, conY + 144, 5, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    // 4. Piso metálico/madeira pesado com tábuas, tapete e CÁUSTICAS AZUIS ANIMADAS DANÇANDO!
    const floorGrad = ctx.createLinearGradient(0, floorY, 0, H);
    floorGrad.addColorStop(0, '#364C62');
    floorGrad.addColorStop(0.5, '#25374B');
    floorGrad.addColorStop(1, '#162332');
    ctx.fillStyle = floorGrad;
    ctx.fillRect(-80, floorY, W + 160, H - floorY + 140);

    // Juntas de placas metálicas/tábuas em perspectiva no piso
    ctx.strokeStyle = 'rgba(14, 24, 36, 0.55)';
    ctx.lineWidth = 2.6;
    for (let i = -1; i <= 6; i++) {
      ctx.beginPath();
      ctx.moveTo(i * 130, floorY);
      ctx.lineTo(i * 175 - 110, H + 40);
      ctx.stroke();
    }
    ctx.beginPath();
    ctx.moveTo(-80, floorY + 58); ctx.lineTo(W + 80, floorY + 58);
    ctx.moveTo(-80, floorY + 132); ctx.lineTo(W + 80, floorY + 132);
    ctx.stroke();

    // Rodapé metálico escuro na linha do piso
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 4.5;
    ctx.beginPath();
    ctx.moveTo(-80, floorY);
    ctx.lineTo(W + 80, floorY);
    ctx.stroke();

    // Tapete quente oval com textura costurada
    ctx.save();
    ctx.fillStyle = '#C47352';
    ctx.beginPath();
    ctx.ellipse(W * 0.52, floorY + 62, 184, 34, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 3.2;
    ctx.stroke();
    ctx.setLineDash([8, 6]);
    ctx.strokeStyle = '#EAB896';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.ellipse(W * 0.52, floorY + 62, 162, 24, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();

    // Reflexo animado de CÁUSTICAS AZUIS dançando continuamente sobre o piso e tapete!
    ctx.save();
    ctx.beginPath();
    ctx.rect(-60, floorY, W + 120, H - floorY + 80);
    ctx.clip();
    for (let c = 0; c < 7; c++) {
      const cx = W * (0.12 + c * 0.14) + Math.sin(localTime * 1.9 + c * 1.3) * 34;
      const cy = floorY + 22 + (c % 3) * 32 + Math.cos(localTime * 1.6 + c) * 8;
      const rx = 56 + Math.sin(localTime * 2.7 + c) * 18;
      const ry = 10 + Math.cos(localTime * 2.3 + c) * 4;
      const a = 0.13 + 0.08 * Math.sin(localTime * 3.1 + c * 1.7);
      ctx.strokeStyle = `rgba(130, 244, 255, ${(a * 1.5).toFixed(3)})`;
      ctx.fillStyle = `rgba(116, 238, 255, ${a.toFixed(3)})`;
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.ellipse(cx, cy, rx, ry, Math.sin(localTime + c) * 0.1, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
    ctx.restore();

    // Caranguejo simpático articulado grudado do lado de fora do vidro (canto direito)
    const crabY = H * 0.725 + Math.sin(localTime * 3.2) * 3.5;
    ctx.save();
    ctx.translate(W * 0.86, crabY);
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 2.6;
    for (const dir of [-1, 1]) {
      for (let leg = 0; leg < 3; leg++) {
        const lKick = Math.sin(localTime * 6 + leg * 1.4) * 2.5;
        ctx.beginPath();
        ctx.moveTo(dir * 12, 2 + leg * 3);
        ctx.lineTo(dir * 26, 6 + leg * 5 + lKick);
        ctx.stroke();
      }
    }
    ctx.fillStyle = '#E55A44';
    ctx.beginPath();
    ctx.ellipse(0, 0, 18, 12, 0, 0, Math.PI * 2);
    ctx.fill(); ctx.stroke();
    const pinch = Math.sin(localTime * 5.2) * 4;
    for (const dir of [-1, 1]) {
      ctx.fillStyle = '#E55A44';
      ctx.beginPath();
      ctx.arc(dir * 20, -11 + pinch * dir * 0.4, 7, 0, Math.PI * 2);
      ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.arc(dir * 7, -14, 3.8, 0, Math.PI * 2);
      ctx.fill(); ctx.stroke();
      ctx.fillStyle = OUTLINE;
      ctx.beginPath();
      ctx.arc(dir * 7, -14, 1.6, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  // ===========================================================================
  // CAMADA FG: BOLHAS DE PRIMEIRO PLANO + MARINHA FLUTUANTE + VINHETA OCEÂNICA
  // ===========================================================================
  if (layer === 'all' || layer === 'fg') {
    if (!compact) {
      // Bolhas grandes passando perto do vidro
      for (let b = 0; b < 7; b++) {
        const bx = ((b * 127 + 44) % W) + Math.sin(localTime * 1.7 + b) * 14;
        const by = H * 0.90 - ((localTime * (52 + (b % 3) * 16) + b * 140) % (H * 0.96));
        const br = 6.5 + (b % 3) * 3.5;
        ctx.strokeStyle = 'rgba(206, 250, 255, 0.46)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(bx, by, br, 0, Math.PI * 2);
        ctx.stroke();
        ctx.fillStyle = 'rgba(255, 255, 255, 0.55)';
        ctx.beginPath();
        ctx.arc(bx - br * 0.3, by - br * 0.3, br * 0.24, 0, Math.PI * 2);
        ctx.fill();
      }

      const vig = ctx.createRadialGradient(W * 0.5, H * 0.46, W * 0.30, W * 0.5, H * 0.48, H * 0.72);
      vig.addColorStop(0, 'rgba(0,0,0,0)');
      vig.addColorStop(1, 'rgba(2, 10, 22, 0.46)');
      ctx.fillStyle = vig;
      ctx.fillRect(-80, -80, W + 160, H + 160);
    }
  }

  ctx.restore();
}

// =============================================================================
// HELPERS ORGÂNICOS DA CASA 3 — CÚPULA DE MARTE (Zero pirâmides / 100% vivo)
// =============================================================================

/**
 * Desenha platôs achatados (mesas), cânions escalonados e falésias marcianas autênticas.
 */
function drawMartianMesaLayer(ctx, W, H, baseY, pts, {
  topColor,
  sideColor,
  shadowColor,
  strataColor,
} = {}) {
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(-100, H);
  for (let i = 0; i < pts.length; i++) {
    ctx.lineTo(pts[i][0], baseY + pts[i][1]);
  }
  ctx.lineTo(W + 100, H);
  ctx.closePath();

  const grad = ctx.createLinearGradient(0, baseY - 180, 0, baseY + 120);
  grad.addColorStop(0, topColor);
  grad.addColorStop(0.55, sideColor);
  grad.addColorStop(1, shadowColor);
  ctx.fillStyle = grad;
  ctx.fill();

  // Estratos sedimentares horizontais típicos de falésias/cânions marcianos
  ctx.save();
  ctx.clip();
  ctx.strokeStyle = strataColor;
  ctx.lineWidth = 3.2;
  for (let sy = baseY - 140; sy < baseY + 90; sy += 22) {
    ctx.beginPath();
    ctx.moveTo(-80, sy);
    ctx.bezierCurveTo(W * 0.3, sy + 6, W * 0.7, sy - 6, W + 80, sy + 3);
    ctx.stroke();
  }
  ctx.restore();

  ctx.restore();
}

/**
 * Estufa geodésica de morangos em colmeia hexagonal real.
 */
function drawHoneycombStrawberryGreenhouse(ctx, cx, baseY, radius, localTime) {
  ctx.save();
  // Brilho interno quente das lâmpadas de cultivo
  const innerGlow = ctx.createRadialGradient(cx, baseY - radius * 0.35, 10, cx, baseY - radius * 0.35, radius * 1.05);
  innerGlow.addColorStop(0, 'rgba(218, 255, 224, 0.72)');
  innerGlow.addColorStop(0.6, 'rgba(154, 226, 198, 0.48)');
  innerGlow.addColorStop(1, 'rgba(116, 198, 178, 0.28)');

  ctx.beginPath();
  ctx.arc(cx, baseY, radius, Math.PI, 0);
  ctx.closePath();
  ctx.fillStyle = innerGlow;
  ctx.fill();

  ctx.save();
  ctx.clip();

  // Canteiros escalonados de morangos dentro da estufa
  for (let row = 0; row < 2; row++) {
    const ry = baseY - 18 - row * 34;
    const hw = radius * (0.86 - row * 0.16);
    // Prateleira hidropônica
    ctx.fillStyle = '#D8E4DE';
    ctx.fillRect(cx - hw, ry, hw * 2, 8);
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 2;
    ctx.strokeRect(cx - hw, ry, hw * 2, 8);

    const count = row === 0 ? 5 : 4;
    for (let k = 0; k < count; k++) {
      const mx = cx - hw * 0.78 + (k / Math.max(count - 1, 1)) * hw * 1.56;
      const sway = Math.sin(localTime * 2.0 + row * 1.5 + k) * 0.08;
      drawPointedLeaf(ctx, mx, ry + 1, 18, 6.5, -2.0 + sway, { fill: '#3E9B52', lineWidth: 1.5 });
      drawPointedLeaf(ctx, mx, ry + 1, 19, 6.5, -1.15 + sway, { fill: '#58BC62', lineWidth: 1.5 });
      // Morangos vermelhos brilhantes pendurados
      ctx.fillStyle = '#E84145';
      ctx.beginPath();
      ctx.ellipse(mx + 6, ry - 4, 4.2, 5.4, 0.15, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 1.4;
      ctx.stroke();
    }
  }

  // Malha hexagonal em colmeia sobre o vidro da estufa
  ctx.strokeStyle = 'rgba(246, 255, 252, 0.62)';
  ctx.lineWidth = 2.0;
  const hexR = 19;
  const dx = hexR * 1.5;
  const dy = hexR * Math.sqrt(3);
  for (let col = -5; col <= 5; col++) {
    for (let row = -5; row <= 0; row++) {
      const hx = cx + col * dx;
      const hy = baseY + row * dy + (col % 2 === 0 ? 0 : dy * 0.5);
      ctx.beginPath();
      for (let s = 0; s < 6; s++) {
        const a = (s * Math.PI) / 3;
        const px = hx + Math.cos(a) * hexR;
        const py = hy + Math.sin(a) * hexR;
        if (s === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.stroke();
    }
  }

  // Brilho suave correndo no vidro da estufa
  const sheenX = cx - radius + ((localTime * 36) % (radius * 2.6));
  const sheen = ctx.createLinearGradient(sheenX - 24, baseY - radius, sheenX + 24, baseY);
  sheen.addColorStop(0, 'rgba(255, 255, 255, 0)');
  sheen.addColorStop(0.5, 'rgba(255, 255, 255, 0.30)');
  sheen.addColorStop(1, 'rgba(255, 255, 255, 0)');
  ctx.fillStyle = sheen;
  ctx.fillRect(cx - radius, baseY - radius, radius * 2, radius);
  ctx.restore();

  // Contorno estrutural da estufa + base metálica
  ctx.beginPath();
  ctx.arc(cx, baseY, radius, Math.PI, 0);
  ctx.closePath();
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 3.6;
  ctx.stroke();

  roundRectPath(ctx, cx - radius - 4, baseY - 8, radius * 2 + 8, 12, 4);
  ctx.fillStyle = '#DCE2E8';
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}

/**
 * Rover-entregador marciano de 6 rodas girando + anteninha/farol piscando.
 */
function drawMarsDeliveryRover(ctx, x, y, scale, localTime, dir = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale * dir, scale);

  const bob = Math.sin(localTime * 9) * 1.4;
  const wheelRot = localTime * 5.2;
  const antSway = Math.sin(localTime * 4.5) * 4;

  // Sombra na calçada
  ctx.fillStyle = 'rgba(28, 22, 26, 0.24)';
  ctx.beginPath();
  ctx.ellipse(0, 12, 44, 7, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.translate(0, bob);

  // Farol dianteiro suave iluminando a calçada
  const headBlink = 0.72 + 0.28 * Math.sin(localTime * 6.5);
  const hCone = ctx.createLinearGradient(34, -14, 98, 2);
  hCone.addColorStop(0, `rgba(255, 244, 178, ${(0.52 * headBlink).toFixed(2)})`);
  hCone.addColorStop(1, 'rgba(255, 244, 178, 0)');
  ctx.fillStyle = hCone;
  ctx.beginPath();
  ctx.moveTo(34, -18); ctx.lineTo(98, -28); ctx.lineTo(98, 12); ctx.lineTo(34, -6);
  ctx.closePath();
  ctx.fill();

  // Anteninha flexível com LED piscando no topo
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 2.8;
  ctx.beginPath();
  ctx.moveTo(-26, -28);
  ctx.quadraticCurveTo(-30 + antSway * 0.5, -48, -28 + antSway, -62);
  ctx.stroke();
  const beaconOn = Math.sin(localTime * 8) > 0;
  ctx.fillStyle = beaconOn ? '#5CEEFF' : '#E87A3C';
  ctx.beginPath();
  ctx.arc(-28 + antSway, -64, 4.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Caixas de entrega presas com cinta elástica em cima do rover
  ctx.fillStyle = '#DDA05E';
  roundRectPath(ctx, -22, -48, 26, 20, 3); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#C88646';
  roundRectPath(ctx, 6, -42, 20, 14, 3); ctx.fill(); ctx.stroke();
  ctx.strokeStyle = '#384658';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(-12, -48); ctx.lineTo(-12, -28);
  ctx.moveTo(15, -42); ctx.lineTo(15, -28);
  ctx.stroke();

  // Chassi branco-cerâmico com faixa laranja marciana
  roundRectPath(ctx, -36, -28, 72, 26, 9);
  ctx.fillStyle = '#F4F6F9';
  ctx.fill();
  ctx.save();
  ctx.clip();
  ctx.fillStyle = '#E87A3C';
  ctx.fillRect(-38, -14, 76, 7);
  ctx.restore();
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 3;
  ctx.stroke();

  // Olhinho/farol dianteiro
  ctx.fillStyle = '#FFF3B0';
  ctx.beginPath(); ctx.arc(34, -14, 4.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

  // Suspensão rocker-bogie + 3 rodas visíveis girando continuamente
  ctx.strokeStyle = '#4B5566';
  ctx.lineWidth = 3.2;
  ctx.beginPath();
  ctx.moveTo(-24, -2); ctx.lineTo(-24, 5);
  ctx.moveTo(0, -2); ctx.lineTo(0, 5);
  ctx.moveTo(24, -2); ctx.lineTo(24, 5);
  ctx.stroke();

  for (const wx of [-24, 0, 24]) {
    ctx.save();
    ctx.translate(wx, 6);
    ctx.rotate(wheelRot);
    ctx.fillStyle = '#2B323E';
    ctx.beginPath(); ctx.arc(0, 0, 8.5, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = OUTLINE; ctx.lineWidth = 2.4; ctx.stroke();
    ctx.strokeStyle = '#9BA8B8'; ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-5, 0); ctx.lineTo(5, 0);
    ctx.moveTo(0, -5); ctx.lineTo(0, 5);
    ctx.stroke();
    ctx.restore();
  }

  ctx.restore();
}

/**
 * Cachorro caramelo de mini-capacete transparente pulando em gravidade leve atrás da bolinha.
 */
function drawMarsHelmetDog(ctx, x, groundY, scale, localTime) {
  const jumpCycle = (localTime * 0.42) % 1;
  // Parábola suave de baixa gravidade marciana (muito tempo no ar!)
  const arc = 4 * jumpCycle * (1 - jumpCycle);
  const jumpH = arc * 108 * scale;
  const vel = (1 - 2 * jumpCycle); // + subindo, - descendo
  const tilt = -vel * 0.34;
  const earFlop = -vel * 0.45 + Math.sin(localTime * 6) * 0.08;
  const tailWag = Math.sin(localTime * 16) * 0.42;

  ctx.save();
  // Sombra no chão encolhendo e suavizando conforme sobe!
  ctx.fillStyle = `rgba(28, 20, 24, ${(0.28 * (1 - arc * 0.62)).toFixed(2)})`;
  ctx.beginPath();
  ctx.ellipse(x, groundY + 6, (30 - arc * 12) * scale, (6.5 - arc * 2.5) * scale, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.translate(x, groundY - 22 * scale - jumpH);
  ctx.scale(scale, scale);
  ctx.rotate(tilt);

  // Rabinho abanando alegre no ar
  ctx.save();
  ctx.translate(-22, -4);
  ctx.rotate(-0.6 + tailWag);
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 7.5;
  ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(-12, -10, -18, -20); ctx.stroke();
  ctx.strokeStyle = '#D6863E';
  ctx.lineWidth = 4.2;
  ctx.stroke();
  ctx.restore();

  // Patinhas traseiras e dianteiras esticadas no salto!
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 7.5;
  ctx.beginPath();
  ctx.moveTo(-14, 8); ctx.lineTo(-28, 22 - vel * 6);
  ctx.moveTo(-6, 10); ctx.lineTo(-16, 25 - vel * 4);
  ctx.moveTo(14, 8); ctx.lineTo(30, 14 - vel * 10);
  ctx.moveTo(18, 6); ctx.lineTo(34, 4 - vel * 12);
  ctx.stroke();
  ctx.strokeStyle = '#D6863E';
  ctx.lineWidth = 4.2;
  ctx.stroke();

  // Corpo caramelo com peitoral creme
  ctx.fillStyle = '#DC8C42';
  ctx.beginPath();
  ctx.ellipse(0, 0, 26, 15, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 3;
  ctx.stroke();
  // Colarinho metálico do capacete
  ctx.fillStyle = '#E87A3C';
  roundRectPath(ctx, 11, -13, 10, 22, 4);
  ctx.fill(); ctx.stroke();

  // Cabeça alegre + orelha flutuando + focinho
  ctx.save();
  ctx.translate(25, -10);
  ctx.fillStyle = '#E2964C';
  ctx.beginPath(); ctx.ellipse(0, 0, 13.5, 11.5, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  // Focinho
  ctx.fillStyle = '#F7DFC2';
  ctx.beginPath(); ctx.ellipse(10, 2, 6.5, 5, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.fillStyle = OUTLINE;
  ctx.beginPath(); ctx.arc(15, 0, 2.5, 0, Math.PI * 2); ctx.fill();
  // Olhinho brilhante
  ctx.beginPath(); ctx.arc(5, -3, 2.4, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#FFFFFF';
  ctx.beginPath(); ctx.arc(5.8, -3.8, 0.9, 0, Math.PI * 2); ctx.fill();
  // Orelha balançando com a gravidade leve
  ctx.save();
  ctx.translate(-5, -4);
  ctx.rotate(0.28 + earFlop);
  ctx.fillStyle = '#A85F24';
  ctx.beginPath(); ctx.ellipse(0, 7, 5.2, 10, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.restore();

  // Mini-capacete bolha transparente com reflexo especular
  ctx.fillStyle = 'rgba(182, 238, 255, 0.30)';
  ctx.strokeStyle = '#EBFBFF';
  ctx.lineWidth = 2.6;
  ctx.beginPath(); ctx.arc(2, -1, 21, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.72)';
  ctx.lineWidth = 2.4;
  ctx.beginPath(); ctx.arc(2, -1, 16, Math.PI * 1.15, Math.PI * 1.48); ctx.stroke();
  ctx.restore();

  ctx.restore();
}

// =============================================================================
// 3. CASA 3 — CÚPULA DE MARTE (Mesas, cânions, poeira viva, cúpula geodésica e vila)
// =============================================================================
export function drawMarsDomeVillage(ctx, W, H, t, opts = {}) {
  const {
    showEarthHighlight = 0.5,
    timeScale = 1.0,
    compact = false,
    layer = 'all',       // 'all' | 'bg' | 'mid' | 'fg'
  } = opts;

  const { localTime } = resolveEntityTime(t, timeScale);
  const groundY = H * 0.765;
  const domeCx = W * 0.50;
  const domeCy = groundY + 42;
  const domeR = W * 0.59;
  const breeze = Math.sin(localTime * 1.6) * 5;

  ctx.save();
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  // ===========================================================================
  // CAMADA BG: CÉU MARCIANO + LUZ DIFUSA + PONTO AZUL + MESAS/CÂNIONS + TEMPESTADE DE POEIRA
  // ===========================================================================
  if (layer === 'all' || layer === 'bg') {
    // 1. Céu rosado-âmbar marciano profundo (sem sol de adesivo!)
    const skyGrad = ctx.createLinearGradient(0, 0, 0, H * 0.74);
    skyGrad.addColorStop(0, '#5E3752');
    skyGrad.addColorStop(0.32, '#A65658');
    skyGrad.addColorStop(0.66, '#E49470');
    skyGrad.addColorStop(1, '#F6CA9A');
    ctx.fillStyle = skyGrad;
    ctx.fillRect(-160, -160, W + 320, H + 320);

    // Luz solar difusa espalhada na névoa marciana (zero disco duro de adesivo)
    const sunX = W * 0.18;
    const sunY = H * 0.24;
    const diffuseSun = ctx.createRadialGradient(sunX, sunY, 8, sunX, sunY, 240);
    diffuseSun.addColorStop(0, 'rgba(255, 246, 224, 0.78)');
    diffuseSun.addColorStop(0.22, 'rgba(255, 218, 174, 0.44)');
    diffuseSun.addColorStop(0.58, 'rgba(244, 166, 122, 0.18)');
    diffuseSun.addColorStop(1, 'rgba(244, 166, 122, 0)');
    ctx.fillStyle = diffuseSun;
    ctx.fillRect(-120, -120, W + 240, H * 0.78);

    // Estrelas tênues no topo alto do céu marciano
    for (let i = 0; i < 18; i++) {
      const sx = ((i * 157 + 23) % W);
      const sy = ((i * 71 + 19) % Math.round(H * 0.24));
      const tw = 0.25 + 0.35 * Math.sin(localTime * 2.4 + i * 1.7);
      ctx.fillStyle = `rgba(255, 242, 232, ${tw.toFixed(2)})`;
      ctx.beginPath(); ctx.arc(sx, sy, 1.5, 0, Math.PI * 2); ctx.fill();
    }

    // EASTER EGG 1 (Emocional): Ponto azul pálido da Terra pulsando + seta "LAR"
    const earthX = W * 0.74;
    const earthY = H * 0.165;
    const earthPulse = 0.72 + 0.28 * Math.sin(localTime * 3.1);
    const earthHalo = ctx.createRadialGradient(earthX, earthY, 2, earthX, earthY, 32 + showEarthHighlight * 20);
    earthHalo.addColorStop(0, `rgba(128, 224, 255, ${(0.95 * earthPulse).toFixed(2)})`);
    earthHalo.addColorStop(0.42, 'rgba(84, 184, 255, 0.36)');
    earthHalo.addColorStop(1, 'rgba(84, 184, 255, 0)');
    ctx.fillStyle = earthHalo;
    ctx.beginPath(); ctx.arc(earthX, earthY, 52, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#C4F4FF';
    ctx.beginPath(); ctx.arc(earthX, earthY, 5.2, 0, Math.PI * 2); ctx.fill();

    if (!compact) {
      ctx.save();
      ctx.strokeStyle = 'rgba(255, 248, 236, 0.86)';
      ctx.lineWidth = 2.8;
      ctx.beginPath();
      ctx.moveTo(earthX + 34, earthY + 38);
      ctx.quadraticCurveTo(earthX + 20, earthY + 18, earthX + 12, earthY + 10);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(earthX + 12, earthY + 10); ctx.lineTo(earthX + 22, earthY + 11);
      ctx.moveTo(earthX + 12, earthY + 10); ctx.lineTo(earthX + 14, earthY + 20);
      ctx.stroke();
      ctx.fillStyle = '#FFF7EA';
      ctx.font = '800 18px "Montserrat", system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('LAR', earthX + 46, earthY + 56);
      ctx.restore();
    }

    // 2. PAISAGEM MARCIANA EM 3 CAMADAS (PLATÔS ACHATADOS / MESAS + CÂNIONS + CRATERAS — ZERO PIRÂMIDES!)
    // Plano distante (mesas envoltas em poeira rosada)
    drawMartianMesaLayer(ctx, W, H, H * 0.56, [
      [-80, -34], [48, -38], [86, -124], [214, -128], [248, -62],
      [348, -58], [392, -142], [546, -140], [588, -74], [670, -70], [W + 80, -110],
    ], {
      topColor: '#CE775E',
      sideColor: '#B55B4B',
      shadowColor: '#8E413B',
      strataColor: 'rgba(255, 212, 178, 0.16)',
    });

    // Plano intermediário (falésias e cânions escalonados)
    drawMartianMesaLayer(ctx, W, H, H * 0.63, [
      [-80, -76], [30, -78], [62, -26], [156, -24], [192, -92], [312, -88],
      [342, -32], [472, -28], [510, -104], [648, -98], [682, -46], [W + 80, -48],
    ], {
      topColor: '#B6543E',
      sideColor: '#983F32',
      shadowColor: '#6E2A26',
      strataColor: 'rgba(246, 178, 134, 0.20)',
    });

    // Solo rochoso marciano externo com crateras elípticas sombreadas
    const soilGrad = ctx.createLinearGradient(0, H * 0.63, 0, H);
    soilGrad.addColorStop(0, '#C86042');
    soilGrad.addColorStop(0.45, '#A64632');
    soilGrad.addColorStop(1, '#702C24');
    ctx.fillStyle = soilGrad;
    ctx.fillRect(-100, H * 0.63, W + 200, H * 0.42);

    // Crateras e pedregulhos no solo externo (fora da cúpula)
    for (const [cx, cy, rx, ry] of [
      [W * 0.08, H * 0.68, 42, 11],
      [W * 0.90, H * 0.67, 48, 12],
      [W * 0.52, H * 0.655, 34, 8],
    ]) {
      ctx.fillStyle = '#863326';
      ctx.beginPath(); ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#E0845C';
      ctx.lineWidth = 2.4;
      ctx.beginPath(); ctx.ellipse(cx, cy + 2, rx * 0.88, ry * 0.72, 0, 0.1 * Math.PI, 0.9 * Math.PI); ctx.stroke();
    }

    // 3. TEMPESTADE LEVE DE POEIRA OCRE/ROSADA SOPRANDO CONTINUAMENTE LÁ FORA!
    ctx.save();
    for (let s = 0; s < 8; s++) {
      const sp = 95 + (s % 3) * 42;
      const sx = ((localTime * sp + s * 138) % (W + 360)) - 180;
      const sy = H * (0.34 + (s % 5) * 0.072) + Math.sin(localTime * 1.4 + s) * 10;
      const sw = 150 + (s % 3) * 55;
      const dg = ctx.createLinearGradient(sx, sy, sx + sw, sy - 14);
      dg.addColorStop(0, 'rgba(246, 186, 144, 0)');
      dg.addColorStop(0.5, 'rgba(246, 186, 144, 0.24)');
      dg.addColorStop(1, 'rgba(246, 186, 144, 0)');
      ctx.strokeStyle = dg;
      ctx.lineWidth = 10 + (s % 3) * 5;
      ctx.beginPath();
      ctx.moveTo(sx, sy);
      ctx.quadraticCurveTo(sx + sw * 0.5, sy - 14, sx + sw, sy - 6);
      ctx.stroke();
    }
    // Grãos finos de poeira marciana arrastados pelo vento externo
    for (let p = 0; p < 16; p++) {
      const px = ((localTime * (120 + (p % 4) * 32) + p * 79) % (W + 120)) - 60;
      const py = H * (0.28 + (p % 7) * 0.058) + Math.sin(localTime * 2.5 + p) * 8;
      ctx.fillStyle = 'rgba(255, 214, 174, 0.36)';
      ctx.beginPath(); ctx.arc(px, py, 2 + (p % 2) * 1.4, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
  }

  // ===========================================================================
  // CAMADA MID: CÚPULA GEODÉSICA REAL + VILA SOLARPUNK + CALÇADA DE PEDRAS + ROVER + CACHORRO
  // ===========================================================================
  if (layer === 'all' || layer === 'mid') {
    // 1. CÚPULA GEODÉSICA CURVA REAL COM TRELIÇA EM PERSPECTIVA + BRILHO CORRENDO NOS VIDROS
    ctx.save();
    ctx.beginPath();
    ctx.arc(domeCx, domeCy, domeR, Math.PI, 0);
    ctx.closePath();
    const domeGlass = ctx.createRadialGradient(domeCx - 80, domeCy - domeR * 0.65, 30, domeCx, domeCy, domeR);
    domeGlass.addColorStop(0, 'rgba(255, 250, 240, 0.20)');
    domeGlass.addColorStop(0.65, 'rgba(242, 234, 224, 0.10)');
    domeGlass.addColorStop(1, 'rgba(220, 186, 168, 0.18)');
    ctx.fillStyle = domeGlass;
    ctx.fill();

    ctx.save();
    ctx.clip();
    // Anéis horizontais (latitudes) da cúpula geodésica em perspectiva
    ctx.strokeStyle = 'rgba(255, 246, 236, 0.34)';
    ctx.lineWidth = 2.6;
    for (const frac of [0.28, 0.54, 0.78]) {
      const ry = domeCy - domeR * frac;
      const hw = Math.sqrt(Math.max(0, domeR * domeR - (domeR * frac) * (domeR * frac)));
      ctx.beginPath();
      ctx.moveTo(domeCx - hw, ry);
      ctx.quadraticCurveTo(domeCx, ry - 24 * (1 - frac * 0.4), domeCx + hw, ry);
      ctx.stroke();
    }
    // Nervuras longitudinais e diagonais geodésicas
    for (const f of [-0.66, -0.34, 0, 0.34, 0.66]) {
      ctx.beginPath();
      ctx.moveTo(domeCx + f * domeR, domeCy);
      ctx.quadraticCurveTo(domeCx + f * domeR * 0.62, domeCy - domeR * 0.62, domeCx, domeCy - domeR);
      ctx.stroke();
    }
    // Brilho solar suave correndo pelos vidros da cúpula
    const glintU = (localTime * 0.12) % 1;
    const gx = lerp(-140, W + 220, glintU);
    const gGrad = ctx.createLinearGradient(gx - 70, 0, gx + 70, H * 0.75);
    gGrad.addColorStop(0, 'rgba(255, 252, 240, 0)');
    gGrad.addColorStop(0.5, 'rgba(255, 250, 234, 0.16)');
    gGrad.addColorStop(1, 'rgba(255, 252, 240, 0)');
    ctx.fillStyle = gGrad;
    ctx.fillRect(-60, domeCy - domeR, W + 120, domeR);
    ctx.restore();

    // Aro estrutural externo da cúpula geodésica
    ctx.beginPath();
    ctx.arc(domeCx, domeCy, domeR, Math.PI, 0);
    ctx.strokeStyle = 'rgba(255, 246, 238, 0.62)';
    ctx.lineWidth = 6.5;
    ctx.stroke();
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 2.4;
    ctx.stroke();
    ctx.restore();

    // 2. CASAS BRANCAS ORGÂNICAS SOLARPUNK COM PAINÉIS SOLARES E JARDINS (ESQUERDA)
    // Casa secundária menor ao fundo esquerdo-centro
    ctx.save();
    ctx.beginPath();
    ctx.arc(W * 0.43, groundY + 2, 74, Math.PI, 0);
    ctx.closePath();
    ctx.fillStyle = '#E8E0D6';
    ctx.fill();
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 3.2;
    ctx.stroke();
    roundRectPath(ctx, W * 0.39, groundY - 46, 54, 24, 10);
    ctx.fillStyle = '#4B7B9C';
    ctx.fill(); ctx.stroke();
    ctx.restore();

    // Casa principal orgânica à esquerda com painel solar inclinado e jardim no terraço
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(W * 0.02, groundY + 4);
    ctx.bezierCurveTo(W * 0.01, groundY - 122, W * 0.14, groundY - 144, W * 0.25, groundY - 128);
    ctx.bezierCurveTo(W * 0.35, groundY - 112, W * 0.39, groundY - 54, W * 0.40, groundY + 4);
    ctx.closePath();
    const houseGrad = ctx.createLinearGradient(W * 0.04, groundY - 135, W * 0.38, groundY);
    houseGrad.addColorStop(0, '#FAF6F0');
    houseGrad.addColorStop(0.7, '#EAE1D6');
    houseGrad.addColorStop(1, '#CFC4B8');
    ctx.fillStyle = houseGrad;
    ctx.fill();
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 3.8;
    ctx.stroke();

    // Painel solar fotovoltaico inclinado no teto orgânico com células e reflexo
    ctx.save();
    ctx.translate(W * 0.20, groundY - 126);
    ctx.rotate(-0.18);
    roundRectPath(ctx, -46, -12, 92, 18, 4);
    ctx.fillStyle = '#244A70';
    ctx.fill();
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 2.8;
    ctx.stroke();
    ctx.strokeStyle = 'rgba(130, 214, 255, 0.55)';
    ctx.lineWidth = 1.4;
    for (let cx = -30; cx <= 30; cx += 15) {
      ctx.beginPath(); ctx.moveTo(cx, -11); ctx.lineTo(cx, 5); ctx.stroke();
    }
    ctx.restore();

    // Janela panorâmica curva quente + faixa terracota Solarpunk
    roundRectPath(ctx, W * 0.09, groundY - 82, 146, 48, 20);
    const wGrad = ctx.createLinearGradient(W * 0.09, groundY - 82, W * 0.09, groundY - 34);
    wGrad.addColorStop(0, '#4A84A8');
    wGrad.addColorStop(1, '#2D5878');
    ctx.fillStyle = wGrad;
    ctx.fill();
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 3.2;
    ctx.stroke();
    // Reflexo diagonal no vidro da casa
    ctx.fillStyle = 'rgba(255, 255, 255, 0.22)';
    ctx.beginPath();
    ctx.moveTo(W * 0.13, groundY - 80); ctx.lineTo(W * 0.17, groundY - 80);
    ctx.lineTo(W * 0.14, groundY - 36); ctx.lineTo(W * 0.10, groundY - 36);
    ctx.closePath(); ctx.fill();

    // Faixa laranja arquitetônica + jardineira viva sob a janela
    ctx.fillStyle = '#E47A3C';
    roundRectPath(ctx, W * 0.06, groundY - 24, 198, 10, 4);
    ctx.fill(); ctx.stroke();
    for (let f = 0; f < 5; f++) {
      drawPointedLeaf(ctx, W * 0.10 + f * 28, groundY - 22, 20, 6.5, -1.8 + Math.sin(localTime * 2 + f) * 0.12, {
        fill: f % 2 === 0 ? '#4AA854' : '#72C864', lineWidth: 1.6,
      });
    }
    ctx.restore();

    // 3. ESTUFA GEODÉSICA DE MORANGOS EM COLMEIA À DIREITA!
    drawHoneycombStrawberryGreenhouse(ctx, W * 0.78, groundY + 2, 106, localTime);

    // 4. JARDINS ORGÂNICOS COM FOLHAGENS BALANÇANDO + CALÇADA DE PEDRAS TEXTURIZADAS (ZERO RETÂNGULO CHAPADO!)
    // Jardim superior ondulado com tufos de grama e arbustos balançando na brisa artificial
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(-80, groundY - 4);
    ctx.bezierCurveTo(W * 0.25, groundY - 14, W * 0.72, groundY + 6, W + 80, groundY - 6);
    ctx.lineTo(W + 80, H + 120);
    ctx.lineTo(-80, H + 120);
    ctx.closePath();
    const lawnGrad = ctx.createLinearGradient(0, groundY - 12, 0, H);
    lawnGrad.addColorStop(0, '#58A656');
    lawnGrad.addColorStop(0.45, '#468C48');
    lawnGrad.addColorStop(1, '#2D6234');
    ctx.fillStyle = lawnGrad;
    ctx.fill();
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 3.6;
    ctx.stroke();

    // Arbustos orgânicos e tufos de folhagem balançando na brisa artificial ao longo do jardim
    for (let i = 0; i < 6; i++) {
      const bx = W * (0.08 + i * 0.175);
      const by = groundY - 2 + (i % 2) * 4;
      drawOrganicCanopyCluster(ctx, bx, by, 30 + (i % 2) * 8, 16, {
        baseColor: i % 2 === 0 ? '#4B9E52' : '#5EB45B',
        shadowColor: '#32743C',
        highlightColor: '#8ED674',
        lobes: 7,
        seed: 90 + i * 3.1,
        sway: breeze * (0.45 + (i % 3) * 0.15),
        outlineWidth: 2.4,
        detailLeaves: 2,
      });
    }
    ctx.restore();

    // Calçada de pedras texturizadas (lajes individuais chanfradas em perspectiva — zero retângulo cinza chapado!)
    const walkTop = groundY + 20;
    const walkH = 88;
    ctx.save();
    ctx.fillStyle = '#C9BFA9';
    ctx.fillRect(-80, walkTop, W + 160, walkH);
    // Pedras individuais texturizadas em 2 fileiras desencontradas
    const stonePalette = ['#E3DAC8', '#D7CCB7', '#EAE2D2', '#CFC3AC'];
    for (let row = 0; row < 2; row++) {
      const sy = walkTop + 4 + row * 41;
      const sh = 37;
      const offset = row === 1 ? -46 : 0;
      for (let col = -1; col <= 8; col++) {
        const sx = col * 98 + offset;
        const sw = 91;
        roundRectPath(ctx, sx, sy, sw, sh, 8);
        ctx.fillStyle = stonePalette[(col + row * 3 + 8) % stonePalette.length];
        ctx.fill();
        ctx.strokeStyle = 'rgba(72, 62, 54, 0.48)';
        ctx.lineWidth = 2.4;
        ctx.stroke();
        // Brilho superior sutil da pedra
        ctx.fillStyle = 'rgba(255, 252, 244, 0.35)';
        ctx.fillRect(sx + 6, sy + 3, sw - 12, 4);
      }
    }
    // Meio-fio de pedra separando jardim e calçada
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 3.6;
    ctx.beginPath();
    ctx.moveTo(-80, walkTop); ctx.lineTo(W + 80, walkTop);
    ctx.moveTo(-80, walkTop + walkH); ctx.lineTo(W + 80, walkTop + walkH);
    ctx.stroke();
    ctx.restore();

    // 5. RELÓGIO "24H39" INTEGRADO AO POSTE SOLARPUNK (à direita do centro)
    if (!compact) {
      const postX = W * 0.55;
      ctx.save();
      // Base de pedra do poste + haste curva metálica + topo solar
      roundRectPath(ctx, postX - 16, groundY - 12, 32, 18, 6);
      ctx.fillStyle = '#B8AEA0'; ctx.fill();
      ctx.strokeStyle = OUTLINE; ctx.lineWidth = 3; ctx.stroke();
      ctx.fillStyle = '#4B5668';
      ctx.fillRect(postX - 5, groundY - 124, 10, 114);
      ctx.strokeRect(postX - 5, groundY - 124, 10, 114);
      // Luminária solar no topo do poste
      ctx.fillStyle = '#FFE499';
      ctx.beginPath(); ctx.arc(postX, groundY - 130, 8, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      drawShortCodePanel(ctx, postX - 57, groundY - 114, 114, 40, '24H39', {
        bg: '#231A29',
        border: '#F29D4B',
        textColor: '#FFF3DF',
        dotColor: '#F5CC38',
        fontSize: 18,
      });
      ctx.restore();
    }

    // 6. ROVER-ENTREGADOR RODANDO PELA CALÇADA DE PEDRAS
    const roverX = W * 0.16 + Math.sin(localTime * 0.55) * 44;
    const roverDir = Math.cos(localTime * 0.55) >= 0 ? 1 : -1;
    drawMarsDeliveryRover(ctx, roverX, walkTop + 36, 0.94, localTime, roverDir);

    // 7. CACHORRO DE MINI-CAPACETE SALTANDO EM CÂMERA LENTA + BOLINHA FLUTUANTE!
    const dogX = W * 0.72;
    drawMarsHelmetDog(ctx, dogX, walkTop + 48, 1.0, localTime);

    const ballCycle = (localTime * 0.42 + 0.14) % 1;
    const ballArc = 4 * ballCycle * (1 - ballCycle);
    const ballX = W * 0.855 + Math.sin(localTime * 0.84) * 14;
    const ballY = walkTop + 26 - ballArc * 134;
    ctx.save();
    ctx.translate(ballX, ballY);
    ctx.rotate(localTime * 2.1);
    ctx.fillStyle = '#F5CC38';
    ctx.beginPath(); ctx.arc(0, 0, 10, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = OUTLINE; ctx.lineWidth = 2.6; ctx.stroke();
    ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = 2.2;
    ctx.beginPath(); ctx.arc(0, 0, 6.5, -0.6, 0.9); ctx.stroke();
    ctx.restore();
  }

  // ===========================================================================
  // CAMADA FG: FOLHAS DE JARDIM EM 1º PLANO + NÉVOA SOLAR ROSADA + VINHETA
  // ===========================================================================
  if (layer === 'all' || layer === 'fg') {
    if (!compact) {
      // Folhagens em primeiro plano nos cantos inferiores balançando na brisa
      for (let i = 0; i < 4; i++) {
        drawPointedLeaf(ctx, -10 + i * 24, H * 0.98, 72 - i * 8, 16, -1.25 + i * 0.14 + breeze * 0.015, {
          fill: i % 2 === 0 ? '#2D6B36' : '#448C48', lineWidth: 2.4,
        });
        drawPointedLeaf(ctx, W + 10 - i * 24, H * 0.98, 70 - i * 8, 16, -1.88 - i * 0.14 - breeze * 0.015, {
          fill: i % 2 === 0 ? '#2D6B36' : '#448C48', lineWidth: 2.4,
        });
      }

      // Névoa solar rosada-âmbar suave unificando os planos
      const haze = ctx.createLinearGradient(0, H * 0.42, 0, groundY);
      haze.addColorStop(0, 'rgba(255, 192, 148, 0)');
      haze.addColorStop(0.65, 'rgba(255, 198, 150, 0.20)');
      haze.addColorStop(1, 'rgba(255, 212, 168, 0.06)');
      ctx.fillStyle = haze;
      ctx.fillRect(-80, H * 0.42, W + 160, groundY - H * 0.42);

      const vig = ctx.createRadialGradient(W * 0.5, H * 0.52, W * 0.34, W * 0.5, H * 0.52, H * 0.72);
      vig.addColorStop(0, 'rgba(0,0,0,0)');
      vig.addColorStop(1, 'rgba(42, 16, 24, 0.34)');
      ctx.fillStyle = vig;
      ctx.fillRect(-80, -80, W + 160, H + 160);
    }
  }

  ctx.restore();
}

// =============================================================================
// HELPERS ORGÂNICOS DA CASA 4 — ESTAÇÃO ORBITAL (Terra girando + brilho no piso)
// =============================================================================

/**
 * Desenha o planeta Terra gigante girando lentamente com nuvens, cidades noturnas e flare de amanhecer.
 */
function drawRotatingOrbitalEarth(ctx, W, H, earthCx, earthCy, earthR, localTime, { dawnSpeed = 0.22 } = {}) {
  // Halo atmosférico multicamada azul-ciano abraçando toda a curvatura
  const atmoGrad = ctx.createRadialGradient(earthCx, earthCy, earthR - 18, earthCx, earthCy, earthR + 68);
  atmoGrad.addColorStop(0, 'rgba(138, 228, 255, 0.92)');
  atmoGrad.addColorStop(0.28, 'rgba(72, 180, 255, 0.56)');
  atmoGrad.addColorStop(0.65, 'rgba(46, 128, 224, 0.18)');
  atmoGrad.addColorStop(1, 'rgba(46, 128, 224, 0)');
  ctx.fillStyle = atmoGrad;
  ctx.beginPath();
  ctx.arc(earthCx, earthCy, earthR + 68, Math.PI * 1.05, Math.PI * 1.95);
  ctx.fill();

  ctx.save();
  ctx.beginPath();
  ctx.arc(earthCx, earthCy, earthR, 0, Math.PI * 2);
  ctx.clip();

  // Oceano da Terra (dia azul-safira à esquerda -> terminador crepuscular -> noite profunda à direita)
  const planetGrad = ctx.createLinearGradient(0, earthCy - earthR, W, earthCy - earthR * 0.45);
  planetGrad.addColorStop(0, '#2286D8');
  planetGrad.addColorStop(0.38, '#1762AD');
  planetGrad.addColorStop(0.60, '#0E3266');
  planetGrad.addColorStop(0.76, '#081736');
  planetGrad.addColorStop(1, '#040B1D');
  ctx.fillStyle = planetGrad;
  ctx.fillRect(-160, earthCy - earthR - 40, W + 320, earthR + 120);

  // Continentes orgânicos girando lentamente ao longo da curvatura
  const rot = (localTime * 11) % (W + 360);
  const drawLandmass = (cx, cy, sx, sy, col) => {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(sx, sy);
    ctx.fillStyle = col;
    ctx.beginPath();
    ctx.moveTo(-95, 10);
    ctx.bezierCurveTo(-110, -32, -46, -54, 14, -40);
    ctx.bezierCurveTo(64, -28, 108, -14, 96, 22);
    ctx.bezierCurveTo(84, 52, 24, 48, -28, 38);
    ctx.bezierCurveTo(-68, 30, -86, 32, -95, 10);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  };

  for (const offset of [0, -(W + 360)]) {
    const baseX = rot + offset;
    drawLandmass(baseX - 20, earthCy - earthR + 138, 1.55, 1.05, 'rgba(62, 160, 110, 0.78)');
    drawLandmass(baseX + 260, earthCy - earthR + 185, 1.25, 0.92, 'rgba(78, 148, 96, 0.56)');
    drawLandmass(baseX + 520, earthCy - earthR + 150, 1.45, 0.98, 'rgba(42, 86, 78, 0.42)');
  }

  // Camadas de nuvens brancas/azuladas deslizando em velocidade ligeiramente maior (paralaxe atmosférica)
  const cloudDrift = (localTime * 19) % (W + 420);
  ctx.save();
  for (let i = 0; i < 9; i++) {
    const cx = ((cloudDrift + i * 124) % (W + 420)) - 210;
    const cy = earthCy - earthR + 54 + (i % 4) * 52;
    const cw = 92 + (i % 3) * 44;
    const ch = 14 + (i % 2) * 8;
    const cAlpha = cx > W * 0.62 ? 0.22 : 0.46;
    ctx.fillStyle = `rgba(232, 248, 255, ${cAlpha.toFixed(2)})`;
    ctx.beginPath();
    ctx.ellipse(cx, cy, cw, ch, -0.10 + (i % 3) * 0.06, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  // Máscara suave do lado noturno + teias douradas de luzes de cidades cintilando!
  const nightMask = ctx.createLinearGradient(W * 0.46, 0, W * 0.88, 0);
  nightMask.addColorStop(0, 'rgba(4, 10, 26, 0)');
  nightMask.addColorStop(0.55, 'rgba(4, 10, 26, 0.62)');
  nightMask.addColorStop(1, 'rgba(3, 8, 20, 0.86)');
  ctx.fillStyle = nightMask;
  ctx.fillRect(W * 0.42, earthCy - earthR - 20, W * 0.72, earthR);

  // Luzes douradas de cidades cintilando no lado noturno (direita da Terra)
  const cityClusters = [
    [0.64, 0.14], [0.68, 0.18], [0.73, 0.13], [0.78, 0.20],
    [0.84, 0.16], [0.89, 0.22], [0.71, 0.24], [0.82, 0.26],
  ];
  for (let c = 0; c < cityClusters.length; c++) {
    const [fx, fy] = cityClusters[c];
    const cx = W * fx + ((localTime * 4) % 36) - 18;
    const cy = earthCy - earthR + fy * earthR * 0.92;
    for (let s = 0; s < 5; s++) {
      const px = cx + Math.sin(c * 5 + s * 2.1) * 26;
      const py = cy + Math.cos(c * 3 + s * 1.7) * 14;
      const tw = 0.50 + 0.50 * Math.sin(localTime * (3.2 + s * 0.8) + c * 2.3);
      ctx.fillStyle = `rgba(255, 214, 114, ${tw.toFixed(2)})`;
      ctx.beginPath();
      ctx.arc(px, py, s === 0 ? 2.8 : 1.5, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Faixa luminosa de amanhecer (flare azul-dourado correndo pela borda da atmosfera!)
  const dawnAng = Math.PI * lerp(1.24, 1.52, 0.5 + 0.5 * Math.sin(localTime * dawnSpeed * Math.PI));
  const fx = earthCx + Math.cos(dawnAng) * earthR;
  const fy = earthCy + Math.sin(dawnAng) * earthR;
  const dawnGlow = ctx.createRadialGradient(fx, fy, 4, fx, fy, 175);
  dawnGlow.addColorStop(0, 'rgba(255, 252, 224, 0.96)');
  dawnGlow.addColorStop(0.24, 'rgba(255, 206, 118, 0.62)');
  dawnGlow.addColorStop(0.55, 'rgba(104, 210, 255, 0.34)');
  dawnGlow.addColorStop(1, 'rgba(104, 210, 255, 0)');
  ctx.fillStyle = dawnGlow;
  ctx.fillRect(-120, earthCy - earthR - 80, W + 240, 360);

  ctx.restore();

  // Arco fino azul-elétrico brilhante na atmosfera externa
  ctx.save();
  ctx.strokeStyle = 'rgba(154, 236, 255, 0.85)';
  ctx.lineWidth = 4.5;
  ctx.beginPath();
  ctx.arc(earthCx, earthCy, earthR + 2, Math.PI * 1.12, Math.PI * 1.88);
  ctx.stroke();
  ctx.restore();
}

// =============================================================================
// 4. CASA 4 — ESTAÇÃO ORBITAL (Espaço/Terra em movimento + piso polido + escotilha real)
// =============================================================================
export function drawOrbitalStation(ctx, W, H, t, opts = {}) {
  const {
    lockProgress = 0, // 0 = aberto/amanhecer, 1 = escotilha trancada âmbar-vermelho (clímax)
    showHologramTable = true,
    timeScale = 1.0,
    compact = false,
    layer = 'all',    // 'all' | 'bg' | 'mid' | 'fg'
  } = opts;

  const { localTime } = resolveEntityTime(t, timeScale);
  const lp = clamp01(lockProgress);
  const floorY = H * 0.72;
  const earthCx = W * 0.50;
  const earthCy = H * 1.18;
  const earthR = W * 0.98;

  ctx.save();
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  // ===========================================================================
  // CAMADA BG: ESPAÇO PROFUNDO + ESTRELAS EM PARALAXE + TERRA GIRANDO COM AMANHECER
  // ===========================================================================
  if (layer === 'all' || layer === 'bg') {
    const spaceGrad = ctx.createLinearGradient(0, 0, 0, H * 0.76);
    spaceGrad.addColorStop(0, '#02040B');
    spaceGrad.addColorStop(0.48, '#081024');
    spaceGrad.addColorStop(1, '#102246');
    ctx.fillStyle = spaceGrad;
    ctx.fillRect(-160, -160, W + 320, H + 320);

    // Campo de estrelas em paralaxe lenta e cintilação natural
    for (let i = 0; i < 56; i++) {
      const speed = (i % 3 === 0) ? 3.5 : 1.6;
      const sx = (((i * 157 + 23 - localTime * speed) % (W + 120)) + (W + 120)) % (W + 120) - 60;
      const sy = ((i * 83 + 11) % Math.round(H * 0.56));
      const tw = 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(localTime * (2.2 + (i % 4) * 0.6) + i * 1.7));
      const col = i % 7 === 0 ? '200, 232, 255' : (i % 11 === 0 ? '255, 236, 204' : '240, 248, 255');
      ctx.fillStyle = `rgba(${col}, ${tw.toFixed(2)})`;
      ctx.beginPath();
      ctx.arc(sx, sy, i % 6 === 0 ? 2.4 : 1.3, 0, Math.PI * 2);
      ctx.fill();
    }

    // Terra colossal girando continuamente na janela panorâmica
    drawRotatingOrbitalEarth(ctx, W, H, earthCx, earthCy, earthR, localTime, { dawnSpeed: 0.24 });
  }

  // ===========================================================================
  // CAMADA MID: CABINE ESPACIAL, PISO REFLETINDO A TERRA, PLANTINHA DIA 07, ESCOTILHA REAL
  // ===========================================================================
  if (layer === 'all' || layer === 'mid') {
    // 1. TETO ESTRUTURAL DA ESTAÇÃO COM LUZES DE PAINEL DISCRETAS PULSANDO
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(-80, -60);
    ctx.lineTo(W + 80, -60);
    ctx.lineTo(W + 80, H * 0.115);
    ctx.lineTo(W * 0.84, H * 0.085);
    ctx.lineTo(W * 0.16, H * 0.085);
    ctx.lineTo(-80, H * 0.115);
    ctx.closePath();
    const ceilGrad = ctx.createLinearGradient(0, -40, 0, H * 0.12);
    ceilGrad.addColorStop(0, '#0C1220');
    ceilGrad.addColorStop(1, '#1E2A3E');
    ctx.fillStyle = ceilGrad;
    ctx.fill();
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 4;
    ctx.stroke();

    // Fitas discretas de luz no teto estrutural (ciano calmo -> âmbar frio ao travar)
    const stripCol = lp > 0.45 ? 'rgba(245, 148, 56, 0.72)' : 'rgba(116, 224, 255, 0.62)';
    const stripPulse = 0.78 + 0.22 * Math.sin(localTime * 2.4);
    ctx.save();
    ctx.globalAlpha = stripPulse;
    ctx.fillStyle = stripCol;
    roundRectPath(ctx, W * 0.24, H * 0.062, W * 0.20, 6, 3); ctx.fill();
    roundRectPath(ctx, W * 0.56, H * 0.062, W * 0.20, 6, 3); ctx.fill();
    ctx.restore();
    ctx.restore();

    // 2. COLOSSAL JANELA PANORÂMICA ORBITAL (Vigas estruturais chanfradas com parafusos)
    ctx.save();
    for (const vx of [W * 0.21, W * 0.50, W * 0.79]) {
      ctx.fillStyle = '#182132';
      ctx.fillRect(vx - 8, H * 0.08, 16, floorY - H * 0.08);
      ctx.fillStyle = 'rgba(124, 212, 255, 0.22)';
      ctx.fillRect(vx - 6, H * 0.08, 3, floorY - H * 0.08);
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 2.6;
      ctx.strokeRect(vx - 8, H * 0.08, 16, floorY - H * 0.08);
    }
    // Travessa horizontal superior e peitoril grosso inferior
    ctx.fillStyle = '#1B2538';
    ctx.fillRect(-60, H * 0.33, W + 120, 12);
    ctx.strokeStyle = OUTLINE; ctx.lineWidth = 2.6;
    ctx.strokeRect(-60, H * 0.33, W + 120, 12);

    ctx.fillStyle = '#243045';
    ctx.fillRect(-60, floorY - 12, W + 120, 16);
    ctx.strokeRect(-60, floorY - 12, W + 120, 16);
    ctx.restore();

    // 3. PISO METÁLICO ESCURO POLIDO REFLETINDO DINAMICAMENTE O BRILHO AZUL DA TERRA!
    const metalGrad = ctx.createLinearGradient(0, floorY, 0, H);
    metalGrad.addColorStop(0, '#2B3A52');
    metalGrad.addColorStop(0.42, '#1A2438');
    metalGrad.addColorStop(1, '#0D1320');
    ctx.fillStyle = metalGrad;
    ctx.fillRect(-100, floorY, W + 200, H - floorY + 140);

    // Reflexo dinâmico do brilho azul-dourado da Terra dançando no piso polido!
    const earthGlowShift = Math.sin(localTime * 0.7) * 28;
    const floorRefl = ctx.createRadialGradient(
      W * 0.48 + earthGlowShift, floorY + 26, 20,
      W * 0.48 + earthGlowShift, floorY + 90, W * 0.62
    );
    floorRefl.addColorStop(0, 'rgba(116, 218, 255, 0.38)');
    floorRefl.addColorStop(0.45, 'rgba(64, 152, 232, 0.18)');
    floorRefl.addColorStop(1, 'rgba(64, 152, 232, 0)');
    ctx.fillStyle = floorRefl;
    ctx.fillRect(-80, floorY, W + 160, H - floorY + 80);

    // Juntas metálicas em perspectiva + reflexo das vigas no piso espelhado
    ctx.strokeStyle = 'rgba(12, 18, 30, 0.55)';
    ctx.lineWidth = 2.4;
    for (const vx of [W * 0.21, W * 0.50, W * 0.79]) {
      ctx.fillStyle = 'rgba(10, 15, 26, 0.42)';
      ctx.fillRect(vx - 8, floorY, 16, H - floorY + 80);
    }
    ctx.beginPath();
    ctx.moveTo(-80, floorY + 66); ctx.lineTo(W + 80, floorY + 66);
    ctx.moveTo(-80, floorY + 148); ctx.lineTo(W + 80, floorY + 148);
    ctx.stroke();

    // 4. MOSTRADOR ORBITAL "16x" DISCRETO NO CANTO SUPERIOR ESQUERDO
    if (!compact) {
      ctx.save();
      const calX = W * 0.11;
      const calY = H * 0.205;
      ctx.fillStyle = 'rgba(10, 18, 34, 0.84)';
      ctx.beginPath(); ctx.arc(calX, calY, 44, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = 'rgba(98, 206, 255, 0.72)'; ctx.lineWidth = 2.6; ctx.stroke();
      const activeIdx = Math.floor((localTime * 3.2) % 16);
      for (let s = 0; s < 16; s++) {
        const a = (s / 16) * Math.PI * 2 - Math.PI * 0.5;
        const sx = calX + Math.cos(a) * 31;
        const sy = calY + Math.sin(a) * 31;
        const lit = s <= activeIdx;
        ctx.fillStyle = s === activeIdx ? '#FFF4B2' : (lit ? '#F5CC38' : 'rgba(120, 154, 192, 0.30)');
        ctx.beginPath(); ctx.arc(sx, sy, s === activeIdx ? 4.8 : (lit ? 3.4 : 2.2), 0, Math.PI * 2); ctx.fill();
      }
      ctx.fillStyle = '#E8F6FF';
      ctx.font = '800 16px "Montserrat", system-ui, sans-serif';
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText('16x', calX, calY + 1);
      ctx.restore();
    }

    // 5. ESCOTILHA PESADA DE AÇO À DIREITA (ZERO cadeado de aplicativo — pistões + barra luminosa!)
    if (!compact) {
      const hx = W - 98;
      const hy = H * 0.38;
      const hw = 88;
      const hh = 212;
      ctx.save();
      roundRectPath(ctx, hx, hy, hw, hh, 10);
      const hatchGrad = ctx.createLinearGradient(hx, hy, hx + hw, hy + hh);
      hatchGrad.addColorStop(0, '#2E3A4F');
      hatchGrad.addColorStop(1, '#182030');
      ctx.fillStyle = hatchGrad;
      ctx.fill();
      ctx.strokeStyle = OUTLINE; ctx.lineWidth = 3.6; ctx.stroke();

      // Fenda vertical central + pinos metálicos travando
      ctx.strokeStyle = '#0D131F'; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(hx + hw * 0.5, hy + 28); ctx.lineTo(hx + hw * 0.5, hy + hh - 16); ctx.stroke();
      const pinShift = lerp(12, 0, lp);
      ctx.fillStyle = '#8B9BB2';
      for (const py of [hy + 74, hy + 138]) {
        roundRectPath(ctx, hx + 12 - pinShift * 0.4, py, 28, 16, 3); ctx.fill(); ctx.stroke();
        roundRectPath(ctx, hx + hw - 40 + pinShift * 0.4, py, 28, 16, 3); ctx.fill(); ctx.stroke();
      }

      // Barra luminosa horizontal de pressurização (verde -> âmbar/vermelho frio implacável!)
      const barCol = lp > 0.35 ? '#F56428' : '#48E59B';
      ctx.fillStyle = barCol;
      ctx.shadowColor = barCol;
      ctx.shadowBlur = lp > 0.35 ? 16 : 8;
      roundRectPath(ctx, hx + 14, hy + 12, hw - 28, 10, 4);
      ctx.fill();
      ctx.shadowBlur = 0;
      ctx.restore();
    }

    // 6. PLANTINHA NUM VASO JUNTO AO VIDRO BALANÇANDO IMPERCEPTIVELMENTE + POST-IT "DIA 07"
    if (!compact) {
      // Post-it amarelo "DIA 07" colado no vidro frio
      ctx.save();
      ctx.translate(W * 0.115, H * 0.605);
      ctx.rotate(-0.06);
      ctx.fillStyle = '#FCE277';
      ctx.beginPath();
      ctx.moveTo(-34, -22); ctx.lineTo(34, -22); ctx.lineTo(34, 16);
      ctx.quadraticCurveTo(22, 22, 16, 22); ctx.lineTo(-34, 22);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = OUTLINE; ctx.lineWidth = 2.6; ctx.stroke();
      ctx.fillStyle = '#20242E';
      ctx.font = '800 15px "Montserrat", system-ui, sans-serif';
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText('DIA 07', 0, 1);
      ctx.restore();

      // Vasinho com plantinha balançando imperceptivelmente na ventilação da cabine
      const ventSway = Math.sin(localTime * 1.15) * 0.032;
      ctx.save();
      ctx.translate(W * 0.115, floorY - 10);
      ctx.fillStyle = '#C96C42';
      ctx.beginPath();
      ctx.moveTo(-17, -26); ctx.lineTo(17, -26);
      ctx.lineTo(13, 0); ctx.lineTo(-13, 0);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = OUTLINE; ctx.lineWidth = 2.5; ctx.stroke();
      drawPointedLeaf(ctx, -2, -25, 24, 7.5, -2.05 + ventSway, { fill: '#4AA85E', lineWidth: 1.8 });
      drawPointedLeaf(ctx, 2, -25, 26, 8, -1.08 + ventSway * 1.2, { fill: '#64C874', lineWidth: 1.8 });
      drawPointedLeaf(ctx, 0, -25, 18, 5.5, -1.56 + ventSway * 0.8, { fill: '#7EE088', lineWidth: 1.6 });
      ctx.restore();
    }

    // 7. MESA DE JANTAR VAZIA COM 3 AMIGOS EM HOLOGRAMA AZULADO (quando ativada)
    if (showHologramTable) {
      const tbX = W * 0.24;
      const tbY = floorY + 86;
      ctx.save();
      const chairOffsets = [-82, 0, 82];
      for (const dx of chairOffsets) {
        ctx.fillStyle = '#2E3B50';
        ctx.strokeStyle = OUTLINE; ctx.lineWidth = 2.6;
        roundRectPath(ctx, tbX + dx - 18, tbY - 28, 36, 46, 6);
        ctx.fill(); ctx.stroke();
      }

      const holoFlicker = 0.58 + 0.18 * Math.sin(localTime * 11.5);
      for (let h = 0; h < 3; h++) {
        const hx = tbX + chairOffsets[h];
        const hy = tbY - 58 + Math.sin(localTime * 2.2 + h * 1.4) * 2.5;
        ctx.save();
        ctx.globalAlpha = holoFlicker;
        const beam = ctx.createLinearGradient(tbX, tbY - 10, hx, hy - 22);
        beam.addColorStop(0, 'rgba(82, 232, 255, 0.42)');
        beam.addColorStop(1, 'rgba(82, 232, 255, 0.03)');
        ctx.fillStyle = beam;
        ctx.beginPath();
        ctx.moveTo(tbX, tbY - 10);
        ctx.lineTo(hx - 18, hy + 18);
        ctx.lineTo(hx + 18, hy + 18);
        ctx.closePath();
        ctx.fill();

        ctx.fillStyle = '#7AF2FF';
        ctx.beginPath(); ctx.arc(hx, hy - 14, 14, 0, Math.PI * 2); ctx.fill();
        roundRectPath(ctx, hx - 16, hy + 2, 32, 30, 10); ctx.fill();
        // Scanlines
        ctx.strokeStyle = 'rgba(14, 52, 82, 0.48)'; ctx.lineWidth = 1.6;
        for (let sy = hy - 26; sy < hy + 30; sy += 6) {
          ctx.beginPath(); ctx.moveTo(hx - 18, sy); ctx.lineTo(hx + 18, sy); ctx.stroke();
        }
        ctx.restore();
      }

      roundRectPath(ctx, tbX - 96, tbY - 12, 192, 24, 8);
      ctx.fillStyle = '#C8D3E0'; ctx.fill();
      ctx.strokeStyle = OUTLINE; ctx.lineWidth = 3.2; ctx.stroke();
      ctx.fillStyle = '#435066';
      ctx.fillRect(tbX - 78, tbY + 12, 12, 54);
      ctx.fillRect(tbX + 66, tbY + 12, 12, 54);
      ctx.strokeRect(tbX - 78, tbY + 12, 12, 54);
      ctx.strokeRect(tbX + 66, tbY + 12, 12, 54);
      ctx.fillStyle = '#5CEEFF';
      ctx.beginPath(); ctx.ellipse(tbX, tbY - 10, 18, 5, 0, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }
  }

  // ===========================================================================
  // CAMADA FG: MICRO-PARTÍCULAS EM LUZ AZUL DA TERRA + VINHETA ORBITAL
  // ===========================================================================
  if (layer === 'all' || layer === 'fg') {
    if (!compact) {
      for (let i = 0; i < 12; i++) {
        const px = ((i * 107 + localTime * 10) % (W + 40)) - 20;
        const py = ((i * 93 - localTime * 6 + Math.sin(localTime * 1.4 + i) * 14) % H + H) % H;
        const a = 0.16 + 0.24 * Math.sin(localTime * 2.6 + i);
        ctx.fillStyle = `rgba(146, 224, 255, ${a.toFixed(2)})`;
        ctx.beginPath(); ctx.arc(px, py, 2.4 + (i % 2), 0, Math.PI * 2); ctx.fill();
      }
      const vig = ctx.createRadialGradient(W * 0.5, H * 0.44, W * 0.30, W * 0.5, H * 0.46, H * 0.72);
      vig.addColorStop(0, 'rgba(0,0,0,0)');
      vig.addColorStop(1, `rgba(2, 6, 16, ${(0.38 + lp * 0.22).toFixed(2)})`);
      ctx.fillStyle = vig;
      ctx.fillRect(-80, -80, W + 160, H + 160);
    }
  }

  ctx.restore();
}

// =============================================================================
// 5. GRADE 2x2 CINEMATOGRÁFICA DAS 4 CASAS (Viva, zero cadeado UI, destaque dinâmico)
// =============================================================================
export function drawChoiceGrid2050(ctx, W, H, t, opts = {}) {
  const {
    highlightIndex = -1, // 0..3 destaca a casa ativa com borda dourada e micro-zoom
    lockFourth = false,  // true no gancho ("a quarta casa quase ninguém aguenta")
    timeScale = 1.0,
    layer = 'all',
  } = opts;

  const { localTime } = resolveEntityTime(t, timeScale);
  const pad = 16;
  const gap = 14;
  const topOffset = 88;
  const bottomSafe = 232; // reserva limpa para legenda karaokê em ~80%
  const gridH = H - topOffset - bottomSafe;
  const cellW = (W - pad * 2 - gap) * 0.5;
  const cellH = (gridH - gap) * 0.5;

  if (layer === 'fg') return;

  // Fundo espacial escuro elegante atrás da grade
  const bg = ctx.createLinearGradient(0, 0, 0, H);
  bg.addColorStop(0, '#070B16');
  bg.addColorStop(0.5, '#0F172A');
  bg.addColorStop(1, '#142038');
  ctx.fillStyle = bg;
  ctx.fillRect(-140, -140, W + 280, H + 280);

  const cells = [
    {
      idx: 0,
      num: '1',
      accent: '#7CE09B',
      x: pad,
      y: topOffset,
      draw: (c) => drawRootTowerCutaway(c, W, H, localTime, { nightFactor: 0.14 + 0.18 * Math.sin(localTime * 1.1), compact: true }),
    },
    {
      idx: 1,
      num: '2',
      accent: '#5CEEFF',
      x: pad + cellW + gap,
      y: topOffset,
      draw: (c) => drawSubmergedColony(c, W, H, localTime, { whaleProgress: (localTime * 0.22 + 0.15) % 1, compact: true }),
    },
    {
      idx: 2,
      num: '3',
      accent: '#F29D4B',
      x: pad,
      y: topOffset + cellH + gap,
      draw: (c) => drawMarsDomeVillage(c, W, H, localTime, { showEarthHighlight: 0.85, compact: true }),
    },
    {
      idx: 3,
      num: '4',
      accent: '#F59E0B',
      x: pad + cellW + gap,
      y: topOffset + cellH + gap,
      draw: (c) => drawOrbitalStation(c, W, H, localTime, { lockProgress: lockFourth ? 1 : 0.35, showHologramTable: true, compact: true }),
    },
  ];

  for (const cell of cells) {
    const isHl = highlightIndex === cell.idx;
    const isLocked4 = lockFourth && cell.idx === 3;

    ctx.save();
    roundRectPath(ctx, cell.x, cell.y, cellW, cellH, 18);
    ctx.clip();

    // Renderiza miniatura viva em escala proporcional com micro-zoom quando destacada!
    ctx.save();
    const scaleX = cellW / W;
    const scaleY = cellH / H;
    const hlBoost = isHl ? (1.06 + 0.025 * Math.sin(localTime * 6)) : 1.0;
    const sc = Math.max(scaleX, scaleY) * hlBoost;
    const drawW = W * sc;
    const drawH = H * sc;
    ctx.translate(cell.x + (cellW - drawW) * 0.5, cell.y + (cellH - drawH) * 0.5);
    ctx.scale(sc, sc);
    cell.draw(ctx);
    ctx.restore();

    if (highlightIndex >= 0 && !isHl) {
      ctx.fillStyle = 'rgba(6, 10, 20, 0.42)';
      ctx.fillRect(cell.x, cell.y, cellW, cellH);
    }

    // Alerta de contenção espacial na Casa 4 (barra luminosa + persianas blindadas — zero cadeado UI!)
    if (isLocked4) {
      const pulse = 0.22 + 0.16 * Math.sin(localTime * 8.5);
      ctx.fillStyle = `rgba(240, 88, 38, ${pulse.toFixed(2)})`;
      ctx.fillRect(cell.x, cell.y, cellW, cellH);

      // Persianas blindadas metálicas fechando levemente no topo e base do quadrante 4
      ctx.fillStyle = 'rgba(20, 28, 42, 0.90)';
      ctx.fillRect(cell.x, cell.y, cellW, 42);
      ctx.fillRect(cell.x, cell.y + cellH - 36, cellW, 36);

      // Barra luminosa horizontal âmbar-vermelha pulsante no cabeçote blindado
      ctx.fillStyle = '#F04E2A';
      ctx.shadowColor = '#F04E2A';
      ctx.shadowBlur = 16;
      roundRectPath(ctx, cell.x + cellW * 0.26, cell.y + 16, cellW * 0.62, 10, 4);
      ctx.fill();
      ctx.shadowBlur = 0;

      // Cantoneiras industriais de contenção
      ctx.strokeStyle = '#FFB066';
      ctx.lineWidth = 4;
      const bLen = 22;
      ctx.beginPath();
      ctx.moveTo(cell.x + 14, cell.y + 54 + bLen); ctx.lineTo(cell.x + 14, cell.y + 54); ctx.lineTo(cell.x + 14 + bLen, cell.y + 54);
      ctx.moveTo(cell.x + cellW - 14 - bLen, cell.y + 54); ctx.lineTo(cell.x + cellW - 14, cell.y + 54); ctx.lineTo(cell.x + cellW - 14, cell.y + 54 + bLen);
      ctx.moveTo(cell.x + 14, cell.y + cellH - 48 - bLen); ctx.lineTo(cell.x + 14, cell.y + cellH - 48); ctx.lineTo(cell.x + 14 + bLen, cell.y + cellH - 48);
      ctx.moveTo(cell.x + cellW - 14 - bLen, cell.y + cellH - 48); ctx.lineTo(cell.x + cellW - 14, cell.y + cellH - 48); ctx.lineTo(cell.x + cellW - 14, cell.y + cellH - 48 - bLen);
      ctx.stroke();
    }

    // Reflexo diagonal suave no vidro do quadrante destacado
    if (isHl) {
      const sheenX = cell.x + ((localTime * 190) % (cellW + 140)) - 70;
      const shG = ctx.createLinearGradient(sheenX - 30, cell.y, sheenX + 30, cell.y + cellH);
      shG.addColorStop(0, 'rgba(255, 252, 224, 0)');
      shG.addColorStop(0.5, 'rgba(255, 250, 210, 0.22)');
      shG.addColorStop(1, 'rgba(255, 252, 224, 0)');
      ctx.fillStyle = shG;
      ctx.fillRect(cell.x, cell.y, cellW, cellH);
    }
    ctx.restore();

    // Moldura do quadrante
    ctx.save();
    roundRectPath(ctx, cell.x, cell.y, cellW, cellH, 18);
    if (isHl || isLocked4) {
      ctx.shadowColor = isLocked4 ? '#F04E2A' : '#F5CC38';
      ctx.shadowBlur = 16;
    }
    ctx.strokeStyle = isLocked4 ? '#F04E2A' : (isHl ? '#F5CC38' : '#2C3852');
    ctx.lineWidth = isHl || isLocked4 ? 6 : 3.5;
    ctx.stroke();
    ctx.restore();

    // Badge circular limpo no canto superior esquerdo de cada quadrante
    drawBadge(ctx, cell.x + 32, cell.y + 32, cell.num, {
      bg: isLocked4 ? '#F04E2A' : (isHl ? '#F5CC38' : cell.accent),
      fg: isLocked4 ? '#FFF8F2' : '#141923',
      r: 22,
    });
  }
}
