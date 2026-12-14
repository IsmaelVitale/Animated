/**
 * library/postfx/horror-filter.js
 * Filtro visual de terror psicológico inspirado em ex 5.mp4 (estilo paper-cut sombrio):
 * - Grão analógico fino de papel (tile offscreen rápido em CPU, determinístico por frame)
 * - Dessaturação fria / banho azul-noturno / modo P&B de alto contraste para recapitulação
 * - Spotlight cônico vertical (isolamento dramático)
 * - Vinheta escura progressiva
 * - Círculos e marcações vermelhas desenhadas à mão (montagem relâmpago de pistas)
 * - Halos de blackout legíveis em tela de celular
 */

let _grainCanvas = null;

function ensureGrainTile() {
  if (_grainCanvas) return _grainCanvas;
  if (typeof document === 'undefined') return null;
  const size = 256;
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const g = c.getContext('2d');
  const img = g.createImageData(size, size);
  const data = img.data;
  let s = 133791;
  const rand = () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
  for (let i = 0; i < data.length; i += 4) {
    const v = rand() > 0.5 ? 235 : 22;
    data[i] = v;
    data[i + 1] = v;
    data[i + 2] = v - 4;
    data[i + 3] = Math.floor(18 + rand() * 36);
  }
  g.putImageData(img, 0, 0);
  _grainCanvas = c;
  return c;
}

/**
 * Desenha um círculo vermelho desenhado à mão (estilo marcador de investigação do ex 5).
 */
export function drawHandRedCircle(ctx, {
  x = 360,
  y = 520,
  rx = 120,
  ry = 85,
  rot = -0.08,
  progress = 1.0,
  lineWidth = 8,
  color = '#D93434',
} = {}) {
  const p = Math.max(0, Math.min(1, progress));
  if (p <= 0.01) return;

  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.strokeStyle = color;
  ctx.lineWidth = lineWidth;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.shadowColor = 'rgba(217, 52, 52, 0.35)';
  ctx.shadowBlur = 10;

  const totalAngle = Math.PI * 2.28 * p;
  const steps = 48;
  ctx.beginPath();
  for (let i = 0; i <= steps; i++) {
    const u = i / steps;
    const ang = -Math.PI * 0.65 + u * totalAngle;
    const wobble = 1 + 0.045 * Math.sin(ang * 3.1) + 0.025 * Math.cos(ang * 5.2);
    const spiral = 1 + (u > 0.82 ? (u - 0.82) * 0.28 : 0);
    const px = Math.cos(ang) * rx * wobble * spiral;
    const py = Math.sin(ang) * ry * wobble * spiral;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.stroke();
  ctx.restore();
}

/**
 * Aplica o pacote completo de filtro de terror sobre a cena já composta (720×1280 lógico).
 */
export function applyHorrorFilter(ctx, width, height, t, opts = {}) {
  const {
    grainAlpha = 0.24,
    vignette = 0.48,
    desaturate = 0.18,
    nightTint = 0.0,
    bwMode = false,
    bwContrast = 0.16,
    spotlight = null, // { x, topY, topW, bottomW, darkness, warmTint }
    redCircles = [],
    flashAlpha = 0.0,
  } = opts;

  ctx.save();

  // 1. Modo P&B (recapitulação relâmpago estilo ex 5) ou dessaturação terrosa sutil
  if (bwMode) {
    ctx.globalCompositeOperation = 'saturation';
    ctx.fillStyle = '#000000';
    ctx.fillRect(0, 0, width, height);

    ctx.globalCompositeOperation = 'source-over';
    ctx.fillStyle = `rgba(18, 22, 28, ${bwContrast.toFixed(3)})`;
    ctx.fillRect(0, 0, width, height);
  } else if (desaturate > 0.01) {
    ctx.globalCompositeOperation = 'saturation';
    ctx.fillStyle = `rgba(128, 128, 128, ${Math.min(0.85, desaturate).toFixed(3)})`;
    ctx.fillRect(0, 0, width, height);
    ctx.globalCompositeOperation = 'source-over';
  }

  // 2. Banho azul-noturno / frio
  if (nightTint > 0.01) {
    ctx.globalCompositeOperation = 'multiply';
    const b = Math.min(0.85, nightTint);
    ctx.fillStyle = `rgba(38, 58, 108, ${b.toFixed(3)})`;
    ctx.fillRect(0, 0, width, height);
    ctx.globalCompositeOperation = 'source-over';
    ctx.fillStyle = `rgba(14, 24, 52, ${(b * 0.28).toFixed(3)})`;
    ctx.fillRect(0, 0, width, height);
  }

  // 3. Spotlight cônico vertical (escurece em volta e preserva feixe no centro)
  if (spotlight) {
    const sx = spotlight.x ?? width * 0.5;
    const topY = spotlight.topY ?? -10;
    const topW = spotlight.topW ?? 120;
    const bottomW = spotlight.bottomW ?? 560;
    const darkness = spotlight.darkness ?? 0.62;

    // Máscara escura fora do cone usando evenodd
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, 0, width, height);
    ctx.moveTo(sx - topW * 0.5, topY);
    ctx.lineTo(sx + topW * 0.5, topY);
    ctx.lineTo(sx + bottomW * 0.5, height + 20);
    ctx.lineTo(sx - bottomW * 0.5, height + 20);
    ctx.closePath();
    ctx.fillStyle = `rgba(8, 10, 15, ${darkness.toFixed(3)})`;
    ctx.fill('evenodd');

    // Feixe luminoso sutil dentro do cone
    const coneGrad = ctx.createLinearGradient(sx, topY, sx, height * 0.92);
    const coneCol = spotlight.warmTint ? '255, 244, 210' : '212, 226, 246';
    coneGrad.addColorStop(0, `rgba(${coneCol}, 0.20)`);
    coneGrad.addColorStop(0.55, `rgba(${coneCol}, 0.08)`);
    coneGrad.addColorStop(1, `rgba(${coneCol}, 0.0)`);
    ctx.beginPath();
    ctx.moveTo(sx - topW * 0.5, topY);
    ctx.lineTo(sx + topW * 0.5, topY);
    ctx.lineTo(sx + bottomW * 0.5, height + 20);
    ctx.lineTo(sx - bottomW * 0.5, height + 20);
    ctx.closePath();
    ctx.fillStyle = coneGrad;
    ctx.fill();
    ctx.restore();
  }

  // 4. Vinheta escura progressiva
  if (vignette > 0.01) {
    const cx = width * 0.5;
    const cy = height * 0.48;
    const r0 = Math.min(width, height) * (0.44 - vignette * 0.14);
    const r1 = Math.max(width, height) * 0.78;
    const vg = ctx.createRadialGradient(cx, cy, Math.max(40, r0), cx, cy, r1);
    vg.addColorStop(0, 'rgba(6, 8, 12, 0)');
    vg.addColorStop(0.62, `rgba(6, 8, 12, ${(vignette * 0.36).toFixed(3)})`);
    vg.addColorStop(1, `rgba(4, 6, 10, ${Math.min(0.95, vignette * 0.92).toFixed(3)})`);
    ctx.fillStyle = vg;
    ctx.fillRect(0, 0, width, height);
  }

  // 5. Grão analógico de papel (deslocamento sutil ~10 fps para vida de película)
  const tile = ensureGrainTile();
  if (tile && grainAlpha > 0.005) {
    const step = Math.floor(t * 10);
    const ox = -((step * 53) % 128);
    const oy = -((step * 37) % 128);
    ctx.save();
    ctx.globalAlpha = grainAlpha;
    const pat = ctx.createPattern(tile, 'repeat');
    if (pat) {
      ctx.translate(ox, oy);
      ctx.fillStyle = pat;
      ctx.fillRect(-ox, -oy, width + 128, height + 128);
    }
    ctx.restore();
  }

  // 6. Círculos vermelhos desenhados à mão (sempre acima do P&B para contraste máximo)
  if (Array.isArray(redCircles) && redCircles.length > 0) {
    for (const rc of redCircles) {
      drawHandRedCircle(ctx, rc);
    }
  }

  // 7. Flash branco curto de corte relâmpago
  if (flashAlpha > 0.01) {
    ctx.fillStyle = `rgba(245, 248, 252, ${Math.min(0.85, flashAlpha).toFixed(3)})`;
    ctx.fillRect(0, 0, width, height);
  }

  ctx.restore();
}
