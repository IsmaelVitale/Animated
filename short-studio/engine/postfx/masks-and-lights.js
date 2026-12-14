/**
 * engine/postfx/masks-and-lights.js
 * Efeitos visuais de iluminação 2D, máscaras, split-screen, reflexo e tratamento de cor:
 * - Gaussian blur por camada (DoF de close-up)
 * - Filtro sépia + vinheta + riscos de filme antigo (flashback ex 1)
 * - Máscara de nuvem com estrelinhas (imaginação ex 2)
 * - Split-screen em grade 2x3 (ex 2)
 * - Cone de luz de poste, feixe de lanterna, sirene pulsante (ex 1 / ex 3)
 * - Reflexo espelhado no piso + contraluz (ex 3)
 */

import { createRng, resolveEntityTime } from '../core/timeline.js';

let _blurBuffer = null;

/**
 * Executa drawFn com efeito Depth-of-Field (Gaussian blur) ultra-rápido em 2 passos:
 * Em vez de aplicar ctx.filter em cada fillRect/stroke individual (que custa ~4.7s/frame no Skia CPU),
 * desenha a cena 1 vez em um offscreen reduzido e compõe de volta com 1 único drawImage suavizado (~1.5ms/frame!).
 */
export function drawWithBlur(ctx, blurPx, drawFn) {
  if (blurPx <= 0.2) {
    drawFn(ctx);
    return;
  }

  const canvas = ctx.canvas;
  if (!canvas || typeof document === 'undefined') {
    ctx.save();
    ctx.filter = `blur(${blurPx.toFixed(1)}px)`;
    drawFn(ctx);
    ctx.restore();
    return;
  }

  // Fator de redução proporcional ao raio de desfoque (quanto maior o blur, menor o buffer)
  const downscale = Math.max(0.14, Math.min(0.45, 1.5 / Math.max(2.0, blurPx)));
  const bw = Math.max(64, Math.round(canvas.width * downscale));
  const bh = Math.max(64, Math.round(canvas.height * downscale));

  if (!_blurBuffer) {
    _blurBuffer = document.createElement('canvas');
  }
  if (_blurBuffer.width !== bw || _blurBuffer.height !== bh) {
    _blurBuffer.width = bw;
    _blurBuffer.height = bh;
  }

  const bCtx = _blurBuffer.getContext('2d');
  const currentTransform = ctx.getTransform();

  bCtx.save();
  bCtx.setTransform(1, 0, 0, 1, 0, 0);
  bCtx.clearRect(0, 0, bw, bh);
  // Replica a transformação atual (ex.: 1080/720 + câmera) escalada para o buffer reduzido
  bCtx.setTransform(
    currentTransform.a * downscale,
    currentTransform.b * downscale,
    currentTransform.c * downscale,
    currentTransform.d * downscale,
    currentTransform.e * downscale,
    currentTransform.f * downscale
  );
  drawFn(bCtx);
  bCtx.restore();

  // Compõe o buffer desfocado 1 única vez no canvas principal com overscan nas bordas
  // para que a convolução do blur nunca puxe pixels transparentes/escuros nos cantos do 9:16
  ctx.save();
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  const residualBlur = Math.max(0.8, blurPx * 0.45);
  const pad = Math.ceil(residualBlur * 2.8);
  ctx.filter = `blur(${residualBlur.toFixed(1)}px)`;
  ctx.drawImage(_blurBuffer, 0, 0, bw, bh, -pad, -pad, canvas.width + pad * 2, canvas.height + pad * 2);
  ctx.restore();
}

/**
 * Aplica tratamento de flashback sépia + vinheta radial + riscos verticais de película.
 */
export function applySepiaFlashback(ctx, width, height, t, { timeScale = 1.0, intensity = 0.85, scratchCount = 4 } = {}) {
  const { localTime } = resolveEntityTime(t, timeScale);

  ctx.save();
  // Tonalização sépia quente
  ctx.globalCompositeOperation = 'color';
  ctx.fillStyle = `rgba(148, 114, 72, ${(0.88 * intensity).toFixed(3)})`;
  ctx.fillRect(0, 0, width, height);

  ctx.globalCompositeOperation = 'multiply';
  ctx.fillStyle = `rgba(232, 212, 178, ${(0.55 * intensity).toFixed(3)})`;
  ctx.fillRect(0, 0, width, height);
  ctx.restore();

  // Vinheta radial escura
  ctx.save();
  const cx = width * 0.5;
  const cy = height * 0.5;
  const rOuter = Math.hypot(cx, cy) * 1.05;
  const vig = ctx.createRadialGradient(cx, cy, width * 0.26, cx, cy, rOuter);
  vig.addColorStop(0, 'rgba(20, 14, 8, 0)');
  vig.addColorStop(0.7, `rgba(28, 19, 10, ${(0.32 * intensity).toFixed(3)})`);
  vig.addColorStop(1, `rgba(18, 12, 6, ${(0.76 * intensity).toFixed(3)})`);
  ctx.fillStyle = vig;
  ctx.fillRect(0, 0, width, height);

  // Riscos verticais determinísticos de película (trocam a ~12 fps)
  const step = Math.floor(localTime * 12);
  const rng = createRng(`film_${step}`);
  ctx.strokeStyle = 'rgba(255, 244, 214, 0.24)';
  ctx.lineWidth = 1.5;
  for (let i = 0; i < scratchCount; i++) {
    const x = rng() * width;
    const jitter = (rng() - 0.5) * 3;
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x + jitter, height);
    ctx.stroke();
  }
  ctx.restore();
}

/**
 * Constrói o caminho de uma moldura recortada em formato de nuvem vertical (ex 2).
 */
function traceCloudMaskPath(ctx, cx, cy, rx, ry, bumps = 18, phase = 0) {
  ctx.beginPath();
  for (let i = 0; i < bumps; i++) {
    const a0 = (i / bumps) * Math.PI * 2 + phase;
    const a1 = ((i + 1) / bumps) * Math.PI * 2 + phase;
    const aMid = (a0 + a1) * 0.5;
    const x0 = cx + Math.cos(a0) * rx;
    const y0 = cy + Math.sin(a0) * ry;
    const x1 = cx + Math.cos(a1) * rx;
    const y1 = cy + Math.sin(a1) * ry;
    const puff = 1.13 + 0.03 * Math.sin(i * 2.3);
    const cpx = cx + Math.cos(aMid) * rx * puff;
    const cpy = cy + Math.sin(aMid) * ry * puff;
    if (i === 0) ctx.moveTo(x0, y0);
    ctx.quadraticCurveTo(cpx, cpy, x1, y1);
  }
  ctx.closePath();
}

/**
 * Desenha cena interna recortada dentro de moldura de nuvem (imaginação / teoria de ex 2)
 * com borda clara externa e estrelinhas brilhando.
 */
export function drawCloudMask(
  ctx,
  width,
  height,
  t,
  drawInnerFn,
  { timeScale = 1.0, borderColor = '#E7E4DC', sparkleColor = '#C7B8F5' } = {}
) {
  const { localTime } = resolveEntityTime(t, timeScale);
  const cx = width * 0.5;
  const cy = height * 0.5;
  const rx = width * 0.455;
  const ry = height * 0.475;
  const sway = Math.sin(localTime * 1.1) * 0.015;

  // Fundo externo suave de pensamento
  ctx.save();
  const bgGrad = ctx.createRadialGradient(cx, cy, width * 0.25, cx, cy, height * 0.68);
  bgGrad.addColorStop(0, '#F5F3EE');
  bgGrad.addColorStop(1, borderColor);
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, width, height);

  // Recorte da cena interna na nuvem
  ctx.save();
  traceCloudMaskPath(ctx, cx, cy, rx, ry, 20, sway);
  ctx.clip();
  drawInnerFn(ctx);
  ctx.restore();

  // Estrelinhas de 4 pontas ao redor da borda
  const rng = createRng('cloud_sparkles');
  for (let i = 0; i < 12; i++) {
    const angle = (i / 12) * Math.PI * 2 + 0.2;
    const dist = 0.96 + (rng() - 0.5) * 0.12;
    const sx = cx + Math.cos(angle) * rx * dist;
    const sy = cy + Math.sin(angle) * ry * dist;
    const baseSize = 7 + rng() * 8;
    const pulse = 0.72 + 0.35 * Math.sin(localTime * 3.2 + i * 1.4);
    drawFourPointStar(ctx, sx, sy, baseSize * pulse, sparkleColor, '#262930');
  }
  ctx.restore();
}

function drawFourPointStar(ctx, x, y, r, fill, stroke) {
  ctx.save();
  ctx.translate(x, y);
  ctx.beginPath();
  ctx.moveTo(0, -r);
  ctx.quadraticCurveTo(r * 0.18, -r * 0.18, r, 0);
  ctx.quadraticCurveTo(r * 0.18, r * 0.18, 0, r);
  ctx.quadraticCurveTo(-r * 0.18, r * 0.18, -r, 0);
  ctx.quadraticCurveTo(-r * 0.18, -r * 0.18, 0, -r);
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
  if (stroke) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = 2;
    ctx.stroke();
  }
  ctx.restore();
}

/**
 * Split-screen em grade (ex.: 2x3 com 6 painéis simultâneos de ex 2).
 * cells: array de funções (ctx, cellW, cellH, index) => void
 */
export function drawSplitGrid(
  ctx,
  width,
  height,
  { cols = 2, rows = 3, gap = 16, pad = 16, radius = 16, frameColor = '#F4F4F6', bgColor = '#1E202B', cells = [] } = {}
) {
  ctx.save();
  ctx.fillStyle = bgColor;
  ctx.fillRect(0, 0, width, height);

  const cellW = (width - pad * 2 - gap * (cols - 1)) / cols;
  const cellH = (height - pad * 2 - gap * (rows - 1)) / rows;

  let idx = 0;
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const x = pad + c * (cellW + gap);
      const y = pad + r * (cellH + gap);

      ctx.save();
      roundRectPath(ctx, x, y, cellW, cellH, radius);
      ctx.clip();
      ctx.translate(x, y);
      if (cells[idx]) {
        cells[idx](ctx, cellW, cellH, idx);
      } else {
        ctx.fillStyle = '#333846';
        ctx.fillRect(0, 0, cellW, cellH);
      }
      ctx.restore();

      // Borda clara limpa de cada painel
      ctx.save();
      roundRectPath(ctx, x, y, cellW, cellH, radius);
      ctx.strokeStyle = frameColor;
      ctx.lineWidth = 6;
      ctx.stroke();
      ctx.restore();

      idx++;
    }
  }
  ctx.restore();
}

/**
 * Cone de luz suave de poste de rua ou luminária de teto (ex 1 / ex 3).
 */
export function drawLampCone(
  ctx,
  x,
  y,
  { topRadius = 18, bottomWidth = 170, length = 340, color = '255, 240, 178', alpha = 0.28, haloRadius = 52 } = {}
) {
  ctx.save();
  // Halo circular ao redor da lâmpada
  const halo = ctx.createRadialGradient(x, y, 4, x, y, haloRadius);
  halo.addColorStop(0, `rgba(${color}, ${(alpha * 1.6).toFixed(3)})`);
  halo.addColorStop(1, `rgba(${color}, 0)`);
  ctx.fillStyle = halo;
  ctx.beginPath();
  ctx.arc(x, y, haloRadius, 0, Math.PI * 2);
  ctx.fill();

  // Cone trapezoidal com gradiente vertical
  const coneGrad = ctx.createLinearGradient(x, y, x, y + length);
  coneGrad.addColorStop(0, `rgba(${color}, ${alpha.toFixed(3)})`);
  coneGrad.addColorStop(1, `rgba(${color}, 0)`);
  ctx.fillStyle = coneGrad;
  ctx.beginPath();
  ctx.moveTo(x - topRadius, y);
  ctx.lineTo(x + topRadius, y);
  ctx.lineTo(x + bottomWidth * 0.5, y + length);
  ctx.lineTo(x - bottomWidth * 0.5, y + length);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

/**
 * Feixe direcional de lanterna / capacete de minerador no escuro (ex 3).
 */
export function drawFlashlightBeam(
  ctx,
  originX,
  originY,
  { angle = -Math.PI * 0.35, length = 520, spread = 0.36, color = '255, 248, 210', alpha = 0.34, spotRadius = 0 } = {}
) {
  ctx.save();
  ctx.translate(originX, originY);
  ctx.rotate(angle);

  const grad = ctx.createLinearGradient(0, 0, length, 0);
  grad.addColorStop(0, `rgba(${color}, ${(alpha * 1.15).toFixed(3)})`);
  grad.addColorStop(0.7, `rgba(${color}, ${(alpha * 0.48).toFixed(3)})`);
  grad.addColorStop(1, `rgba(${color}, 0)`);

  const halfEnd = Math.tan(spread * 0.5) * length;
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.moveTo(0, -10);
  ctx.lineTo(length, -halfEnd);
  ctx.lineTo(length, halfEnd);
  ctx.lineTo(0, 10);
  ctx.closePath();
  ctx.fill();

  if (spotRadius > 0) {
    const spot = ctx.createRadialGradient(length * 0.72, 0, spotRadius * 0.1, length * 0.72, 0, spotRadius);
    spot.addColorStop(0, `rgba(${color}, ${(alpha * 0.85).toFixed(3)})`);
    spot.addColorStop(1, `rgba(${color}, 0)`);
    ctx.fillStyle = spot;
    ctx.beginPath();
    ctx.arc(length * 0.72, 0, spotRadius, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

/**
 * Halo pulsante de sirene / alarme (vermelho ou verde, ex 3 andar 100).
 */
export function drawSirenHalo(
  ctx,
  x,
  y,
  t,
  { timeScale = 1.0, radius = 140, color = '235, 58, 58', freq = 2.0, minAlpha = 0.14, maxAlpha = 0.52 } = {}
) {
  const { localTime } = resolveEntityTime(t, timeScale);
  const pulse = 0.5 + 0.5 * Math.sin(localTime * Math.PI * 2 * freq);
  const alpha = minAlpha + (maxAlpha - minAlpha) * pulse;
  const r = radius * (0.88 + 0.18 * pulse);

  ctx.save();
  const grad = ctx.createRadialGradient(x, y, 4, x, y, r);
  grad.addColorStop(0, `rgba(${color}, ${(alpha * 1.3).toFixed(3)})`);
  grad.addColorStop(0.5, `rgba(${color}, ${(alpha * 0.55).toFixed(3)})`);
  grad.addColorStop(1, `rgba(${color}, 0)`);
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

/**
 * Reflexo espelhado no piso (ex 3 janela gigante / corredor espelhado).
 */
export function drawFloorReflection(
  ctx,
  width,
  height,
  floorY,
  drawSubjectFn,
  { alpha = 0.34, verticalSquash = 1.0, fadeHeight = 280 } = {}
) {
  ctx.save();
  // Clipa apenas abaixo da linha do piso
  ctx.beginPath();
  ctx.rect(0, floorY, width, height - floorY);
  ctx.clip();

  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.translate(0, floorY * 2);
  ctx.scale(1, -verticalSquash);
  drawSubjectFn(ctx);
  ctx.restore();

  // Gradiente suave de dissipação sobre o reflexo
  const grad = ctx.createLinearGradient(0, floorY, 0, floorY + fadeHeight);
  grad.addColorStop(0, 'rgba(130, 142, 158, 0.08)');
  grad.addColorStop(1, 'rgba(110, 122, 138, 0.72)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, floorY, width, height - floorY);
  ctx.restore();
}

/**
 * Feixes diagonais suaves de luz solar (ex 1 mochila no sol).
 */
export function drawSunRays(ctx, width, height, t, { timeScale = 1.0, alpha = 0.22 } = {}) {
  const { localTime } = resolveEntityTime(t, timeScale);
  ctx.save();
  const drift = Math.sin(localTime * 0.7) * 18;
  const rays = [
    { x0: width * 0.55, w0: 110, x1: width * 0.05, w1: 210 },
    { x0: width * 0.88, w0: 95, x1: width * 0.42, w1: 185 },
  ];
  for (const r of rays) {
    const grad = ctx.createLinearGradient(r.x0, 0, r.x1, height);
    grad.addColorStop(0, `rgba(255, 245, 200, ${alpha.toFixed(3)})`);
    grad.addColorStop(1, 'rgba(255, 245, 200, 0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.moveTo(r.x0 + drift, 0);
    ctx.lineTo(r.x0 + r.w0 + drift, 0);
    ctx.lineTo(r.x1 + r.w1 + drift, height);
    ctx.lineTo(r.x1 + drift, height);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
}

export function roundRectPath(ctx, x, y, w, h, r) {
  const rad = Math.min(r, w * 0.5, h * 0.5);
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.lineTo(x + w - rad, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + rad);
  ctx.lineTo(x + w, y + h - rad);
  ctx.quadraticCurveTo(x + w, y + h, x + w - rad, y + h);
  ctx.lineTo(x + rad, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - rad);
  ctx.lineTo(x, y + rad);
  ctx.quadraticCurveTo(x, y, x + rad, y);
  ctx.closePath();
}
