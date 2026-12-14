/**
 * library/environments/vl01-experiment-room.js
 * Cenários editoriais 16:9 (1280x720 lógico) para VL-01 — Sala do Experimento (Univ. da Virgínia):
 * - Paleta canônica: grafite/azul-ardósia escuro (#12161F / #1D2432 / #2B3447), luz fria (#DCE6F4),
 *   vermelho-sinal (#E0483E) reservado EXCLUSIVAMENTE ao botão de choque.
 * - Suporte obrigatório a `layer: 'all' | 'bg' | 'mid' | 'fg'` para paralaxe real em 3 camadas.
 * - Zero primitivas cruas; textura sutil de concreto/painéis acústicos, reflexo no piso e luz viva.
 */

import { roundRectPath } from '../../engine/postfx/masks-and-lights.js';
import { createRng } from '../../engine/core/timeline.js';

export const VL01_PALETTE = {
  bgDeep: '#12161F',
  bgMid: '#1D2432',
  bgWall: '#232B3B',
  wallPanel: '#1B2230',
  wallSeam: '#131823',
  floorTop: '#19202D',
  floorBot: '#0F131C',
  creamPaper: '#E9E4D8',
  coldLight: '#DCE6F4',
  steelLight: '#7D8AA1',
  steelMid: '#4B566B',
  steelDark: '#262E3D',
  outline: '#161A24',
  signalRed: '#E0483E',
  signalRedDark: '#9A2520',
  signalRedGlow: '224, 72, 62',
  sparkBlue: '#DDF2FF',
  amberWarm: '#E6A85C',
};

/**
 * Desenha o botão de choque compacto sobre a mesa (usado em planos wide/medium).
 */
export function drawTableShockUnit(ctx, x, y, scale, t, { pressed = 0, spark = 0, pulseBoost = 1 } = {}) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);

  // Sombra de contato na mesa
  ctx.fillStyle = 'rgba(6, 9, 15, 0.55)';
  ctx.beginPath();
  ctx.ellipse(0, 6, 48, 10, 0, 0, Math.PI * 2);
  ctx.fill();

  // Cabo espiralado saindo para trás/direita
  ctx.strokeStyle = '#151923';
  ctx.lineWidth = 4.5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(34, -2);
  ctx.bezierCurveTo(64, -4, 72, 10, 96, 6);
  ctx.stroke();

  // Caixa metálica inclinada (trapezoidal em perspectiva)
  const traceBox = () => {
    ctx.beginPath();
    ctx.moveTo(-42, 4);
    ctx.lineTo(-34, -18);
    ctx.lineTo(34, -18);
    ctx.lineTo(42, 4);
    ctx.closePath();
  };
  traceBox();
  const boxGrad = ctx.createLinearGradient(-40, -18, 40, 6);
  boxGrad.addColorStop(0, '#5A657A');
  boxGrad.addColorStop(0.55, '#3A4354');
  boxGrad.addColorStop(1, '#252C3A');
  ctx.fillStyle = boxGrad;
  ctx.fill();
  ctx.strokeStyle = VL01_PALETTE.outline;
  ctx.lineWidth = 2.6;
  ctx.stroke();

  // Face frontal vertical da caixa
  roundRectPath(ctx, -42, 2, 84, 10, 2);
  ctx.fillStyle = '#222835';
  ctx.fill();
  ctx.stroke();

  // Anel metálico base do botão
  ctx.beginPath();
  ctx.ellipse(0, -13, 21, 8.5, 0, 0, Math.PI * 2);
  ctx.fillStyle = '#272E3D';
  ctx.fill();
  ctx.strokeStyle = VL01_PALETTE.outline;
  ctx.lineWidth = 2.2;
  ctx.stroke();

  // Cúpula vermelho-sinal (#E0483E)
  const pressOffset = pressed * 6;
  const pulse = (0.72 + 0.28 * Math.sin(t * 3.1)) * pulseBoost;

  // Halo vermelho-sinal sobre a mesa
  const glow = ctx.createRadialGradient(0, -18 + pressOffset, 4, 0, -14, 78);
  glow.addColorStop(0, `rgba(${VL01_PALETTE.signalRedGlow}, ${(0.42 * pulse + spark * 0.35).toFixed(3)})`);
  glow.addColorStop(0.55, `rgba(${VL01_PALETTE.signalRedGlow}, ${(0.14 * pulse).toFixed(3)})`);
  glow.addColorStop(1, `rgba(${VL01_PALETTE.signalRedGlow}, 0)`);
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(0, -16, 78, 0, Math.PI * 2);
  ctx.fill();

  const traceCap = () => {
    ctx.beginPath();
    ctx.ellipse(0, -16 + pressOffset, 16, 7.2, 0, 0, Math.PI);
    ctx.lineTo(-16, -24 + pressOffset);
    ctx.ellipse(0, -24 + pressOffset, 16, 7.2, 0, Math.PI, Math.PI * 2);
    ctx.closePath();
  };
  traceCap();
  const capGrad = ctx.createLinearGradient(-16, -30 + pressOffset, 16, -12 + pressOffset);
  capGrad.addColorStop(0, '#F56A60');
  capGrad.addColorStop(0.5, VL01_PALETTE.signalRed);
  capGrad.addColorStop(1, VL01_PALETTE.signalRedDark);
  ctx.fillStyle = capGrad;
  ctx.fill();
  ctx.strokeStyle = VL01_PALETTE.outline;
  ctx.lineWidth = 2.2;
  ctx.stroke();

  // Reflexo especular no topo do botão
  ctx.fillStyle = 'rgba(255, 224, 218, 0.55)';
  ctx.beginPath();
  ctx.ellipse(-4, -26 + pressOffset, 6.5, 2.2, -0.15, 0, Math.PI * 2);
  ctx.fill();

  // Faísca elétrica se ativa
  if (spark > 0.04) {
    drawElectricArcs(ctx, 0, -22 + pressOffset, 42 * spark, t, spark);
  }

  ctx.restore();
}

/**
 * Desenha arcos elétricos secos e editoriais (zero cartoon) centrados em (x, y).
 */
export function drawElectricArcs(ctx, x, y, radius, t, intensity = 1) {
  if (intensity <= 0.02) return;
  const step = Math.floor(t * 24);
  const rng = createRng(`spark_${step}`);
  ctx.save();
  ctx.translate(x, y);

  // Flash core frio
  const flash = ctx.createRadialGradient(0, 0, 2, 0, 0, radius * 1.4);
  flash.addColorStop(0, `rgba(235, 248, 255, ${(0.85 * intensity).toFixed(3)})`);
  flash.addColorStop(0.35, `rgba(170, 220, 255, ${(0.38 * intensity).toFixed(3)})`);
  flash.addColorStop(1, 'rgba(170, 220, 255, 0)');
  ctx.fillStyle = flash;
  ctx.beginPath();
  ctx.arc(0, 0, radius * 1.4, 0, Math.PI * 2);
  ctx.fill();

  // 4 a 6 filamentos quebrados
  const bolts = 5;
  for (let b = 0; b < bolts; b++) {
    const baseAngle = (b / bolts) * Math.PI * 2 + (rng() - 0.5) * 0.7;
    const len = radius * (0.65 + rng() * 0.65);
    ctx.beginPath();
    ctx.moveTo(0, 0);
    const segs = 4;
    for (let s = 1; s <= segs; s++) {
      const frac = s / segs;
      const jitter = (rng() - 0.5) * radius * 0.36;
      const px = Math.cos(baseAngle) * len * frac - Math.sin(baseAngle) * jitter;
      const py = Math.sin(baseAngle) * len * frac + Math.cos(baseAngle) * jitter;
      ctx.lineTo(px, py);
    }
    ctx.strokeStyle = `rgba(175, 224, 255, ${(0.65 * intensity).toFixed(3)})`;
    ctx.lineWidth = 4.2;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.stroke();
    ctx.strokeStyle = `rgba(250, 254, 255, ${(0.95 * intensity).toFixed(3)})`;
    ctx.lineWidth = 1.8;
    ctx.stroke();
  }
  ctx.restore();
}

/**
 * Desenha a Sala do Experimento completa em 16:9 com separação real de camadas ('bg' | 'mid' | 'fg' | 'all').
 */
export function drawExperimentRoom(ctx, w, h, t, opts = {}) {
  const {
    layer = 'all',
    showTimer = true,
    timerText = '15:00',
    timerActive = false,
    showChair = true,
    showTable = true,
    chairX = w * 0.37,
    tableX = w * 0.66,
    floorY = h * 0.73,
    buttonPressed = 0,
    buttonSpark = 0,
    coneTightness = 0, // 0 = amplo, 1 = fechado dramático
    shadowObservers = 0, // 0..1 mostra silhuetas sutis no vidro espelhado ao fundo
    backlightMode = false, // true na cena G12 contraluz dramático
  } = opts;

  const drawBg = layer === 'all' || layer === 'bg';
  const drawMid = layer === 'all' || layer === 'mid';
  const drawFg = layer === 'all' || layer === 'fg';

  // ==================== CAMADA BG: ARQUITETURA DA SALA ====================
  if (drawBg) {
    ctx.save();
    // Parede principal com gradiente de profundidade grafite/ardósia
    const wallGrad = ctx.createLinearGradient(0, 0, 0, floorY);
    wallGrad.addColorStop(0, backlightMode ? '#0D111A' : '#141925');
    wallGrad.addColorStop(0.55, backlightMode ? '#182030' : '#1F2737');
    wallGrad.addColorStop(1, '#161C29');
    ctx.fillStyle = wallGrad;
    ctx.fillRect(-120, -80, w + 240, floorY + 120);

    // Paredes laterais em perspectiva sutil (profundidade arquitetônica real)
    ctx.fillStyle = 'rgba(8, 11, 18, 0.42)';
    ctx.beginPath();
    ctx.moveTo(-120, -80);
    ctx.lineTo(w * 0.12, h * 0.08);
    ctx.lineTo(w * 0.12, floorY);
    ctx.lineTo(-120, h + 80);
    ctx.closePath();
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(w + 120, -80);
    ctx.lineTo(w * 0.88, h * 0.08);
    ctx.lineTo(w * 0.88, floorY);
    ctx.lineTo(w + 120, h + 80);
    ctx.closePath();
    ctx.fill();

    // Linhas de quina das paredes + teto
    ctx.strokeStyle = 'rgba(11, 14, 22, 0.78)';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(w * 0.12, h * 0.08);
    ctx.lineTo(w * 0.12, floorY);
    ctx.moveTo(w * 0.88, h * 0.08);
    ctx.lineTo(w * 0.88, floorY);
    ctx.moveTo(w * 0.12, h * 0.08);
    ctx.lineTo(w * 0.88, h * 0.08);
    ctx.stroke();

    // Painéis acústicos verticais sutis na parede traseira (textura editorial, zero parede chapada)
    const panelStart = w * 0.14;
    const panelEnd = w * 0.86;
    const panelCount = 7;
    const panelW = (panelEnd - panelStart) / panelCount;
    for (let i = 0; i < panelCount; i++) {
      const px = panelStart + i * panelW + 6;
      const pw = panelW - 12;
      ctx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.018)' : 'rgba(0,0,0,0.08)';
      ctx.fillRect(px, h * 0.10, pw, floorY - h * 0.14);
      ctx.strokeStyle = 'rgba(10, 14, 22, 0.35)';
      ctx.lineWidth = 1.4;
      ctx.strokeRect(px, h * 0.10, pw, floorY - h * 0.14);
    }

    // Janela espelhada de observação no fundo (ou vitral contraluz no G12)
    const winX = w * 0.25;
    const winY = h * 0.18;
    const winW = w * 0.50;
    const winH = h * 0.32;

    if (backlightMode) {
      // Contraluz dramático estilo benchmark 06 adaptado ao laboratório escuro
      const blGrad = ctx.createRadialGradient(w * 0.5, winY + winH * 0.5, 20, w * 0.5, winY + winH * 0.5, winW * 0.72);
      blGrad.addColorStop(0, 'rgba(196, 214, 238, 0.34)');
      blGrad.addColorStop(0.55, 'rgba(92, 114, 150, 0.22)');
      blGrad.addColorStop(1, 'rgba(22, 30, 46, 0.85)');
      ctx.fillStyle = blGrad;
    } else {
      const glassGrad = ctx.createLinearGradient(winX, winY, winX + winW, winY + winH);
      glassGrad.addColorStop(0, '#121826');
      glassGrad.addColorStop(0.5, '#192235');
      glassGrad.addColorStop(1, '#101521');
      ctx.fillStyle = glassGrad;
    }
    ctx.fillRect(winX, winY, winW, winH);

    // Reflexos diagonais sutis no vidro espelhado (animados levemente com t)
    ctx.save();
    ctx.beginPath();
    ctx.rect(winX, winY, winW, winH);
    ctx.clip();
    const sheenDrift = Math.sin(t * 0.5) * 14;
    ctx.fillStyle = backlightMode ? 'rgba(220, 234, 250, 0.12)' : 'rgba(176, 204, 238, 0.045)';
    ctx.beginPath();
    ctx.moveTo(winX + 60 + sheenDrift, winY);
    ctx.lineTo(winX + 165 + sheenDrift, winY);
    ctx.lineTo(winX + 55 + sheenDrift, winY + winH);
    ctx.lineTo(winX - 50 + sheenDrift, winY + winH);
    ctx.closePath();
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(winX + 360 - sheenDrift * 0.6, winY);
    ctx.lineTo(winX + 410 - sheenDrift * 0.6, winY);
    ctx.lineTo(winX + 300 - sheenDrift * 0.6, winY + winH);
    ctx.lineTo(winX + 250 - sheenDrift * 0.6, winY + winH);
    ctx.closePath();
    ctx.fill();

    // Silhuetas opcionais sutis no vidro (ecoando outros voluntários em G09)
    if (shadowObservers > 0.02) {
      ctx.fillStyle = `rgba(11, 15, 24, ${(0.55 * shadowObservers).toFixed(3)})`;
      for (let i = 0; i < 5; i++) {
        const ox = winX + 85 + i * 118;
        const oy = winY + winH - 6;
        const bob = Math.sin(t * 1.3 + i * 1.4) * 2.5;
        ctx.beginPath();
        ctx.arc(ox, oy - 74 + bob, 20, 0, Math.PI * 2);
        ctx.fill();
        roundRectPath(ctx, ox - 28, oy - 50 + bob, 56, 62, 18);
        ctx.fill();
      }
    }
    ctx.restore();

    // Moldura metálica + travessas do vidro de observação
    ctx.strokeStyle = '#0D1119';
    ctx.lineWidth = 7;
    ctx.strokeRect(winX, winY, winW, winH);
    ctx.strokeStyle = '#313B50';
    ctx.lineWidth = 2;
    ctx.strokeRect(winX + 4, winY + 4, winW - 8, winH - 8);
    // Divisórias verticais da janela
    ctx.strokeStyle = '#111622';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(winX + winW * 0.33, winY);
    ctx.lineTo(winX + winW * 0.33, winY + winH);
    ctx.moveTo(winX + winW * 0.67, winY);
    ctx.lineTo(winX + winW * 0.67, winY + winH);
    ctx.stroke();

    // Display digital discreto integrado fisicamente acima/lado do vidro (15:00)
    if (showTimer) {
      const tx = w * 0.75;
      const ty = h * 0.145;
      roundRectPath(ctx, tx - 56, ty - 22, 112, 44, 6);
      ctx.fillStyle = '#0E121A';
      ctx.fill();
      ctx.strokeStyle = '#384359';
      ctx.lineWidth = 2.2;
      ctx.stroke();

      // LED indicador de gravação/experimento discreto (frio/pálido, NUNCA vermelho para preservar #E0483E só no botão!)
      const ledA = timerActive ? 0.55 + 0.45 * Math.sin(t * 4.2) : 0.45;
      ctx.fillStyle = `rgba(180, 212, 245, ${ledA.toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(tx - 40, ty, 3.6, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = timerActive ? '#DCE8F8' : '#8A9BB5';
      ctx.font = '800 22px "Montserrat", monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(timerText, tx + 8, ty + 1);
    }

    // Placa arquitetônica discreta na parede esquerda (SALA 10)
    roundRectPath(ctx, w * 0.145, h * 0.21, 78, 28, 4);
    ctx.fillStyle = '#1A2130';
    ctx.fill();
    ctx.strokeStyle = '#364157';
    ctx.lineWidth = 1.6;
    ctx.stroke();
    ctx.fillStyle = '#8F9DB5';
    ctx.font = '700 12px "Montserrat", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('SALA 10', w * 0.145 + 39, h * 0.21 + 14);

    // Rodapé arquitetônico
    ctx.fillStyle = '#121722';
    ctx.fillRect(-120, floorY - 14, w + 240, 14);
    ctx.strokeStyle = '#2A3448';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(-120, floorY - 14);
    ctx.lineTo(w + 240, floorY - 14);
    ctx.stroke();

    // Piso polido com juntas sutis em perspectiva
    const floorGrad = ctx.createLinearGradient(0, floorY, 0, h + 80);
    floorGrad.addColorStop(0, VL01_PALETTE.floorTop);
    floorGrad.addColorStop(0.55, '#141925');
    floorGrad.addColorStop(1, VL01_PALETTE.floorBot);
    ctx.fillStyle = floorGrad;
    ctx.fillRect(-120, floorY, w + 240, h - floorY + 120);

    // Juntas diagonais de piso (perspectiva real convergindo ao centro)
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.032)';
    ctx.lineWidth = 1.5;
    for (let i = -4; i <= 4; i++) {
      ctx.beginPath();
      ctx.moveTo(w * 0.5 + i * 115, floorY);
      ctx.lineTo(w * 0.5 + i * 240, h + 80);
      ctx.stroke();
    }
    for (let r = 1; r <= 3; r++) {
      const ry = floorY + r * r * 26;
      ctx.beginPath();
      ctx.moveTo(-120, ry);
      ctx.lineTo(w + 240, ry);
      ctx.stroke();
    }

    // Poça de luz fria refletida no chão sob a luminária central
    const floorPool = ctx.createRadialGradient(w * 0.52, floorY + 35, 16, w * 0.52, floorY + 45, 360 * (1 - coneTightness * 0.28));
    floorPool.addColorStop(0, 'rgba(195, 218, 245, 0.14)');
    floorPool.addColorStop(0.6, 'rgba(135, 168, 210, 0.05)');
    floorPool.addColorStop(1, 'rgba(135, 168, 210, 0)');
    ctx.fillStyle = floorPool;
    ctx.fillRect(0, floorY, w, h - floorY + 60);

    // Luminária pendente metálica no teto (leve oscilação imperceptível viva)
    const lampX = w * 0.52;
    const sway = Math.sin(t * 0.85) * 3.5;
    ctx.strokeStyle = '#0D1017';
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.moveTo(lampX, -30);
    ctx.lineTo(lampX + sway, h * 0.095);
    ctx.stroke();

    // Cúpula metálica da luminária
    ctx.beginPath();
    ctx.moveTo(lampX + sway - 18, h * 0.09);
    ctx.lineTo(lampX + sway + 18, h * 0.09);
    ctx.lineTo(lampX + sway + 56, h * 0.135);
    ctx.lineTo(lampX + sway - 56, h * 0.135);
    ctx.closePath();
    ctx.fillStyle = '#242C3B';
    ctx.fill();
    ctx.strokeStyle = VL01_PALETTE.outline;
    ctx.lineWidth = 2.6;
    ctx.stroke();

    // Lâmpada interna fria acesa
    const flicker = 0.94 + 0.06 * Math.sin(t * 17.3) * Math.sin(t * 3.1);
    ctx.fillStyle = `rgba(228, 240, 255, ${(0.92 * flicker).toFixed(3)})`;
    ctx.beginPath();
    ctx.ellipse(lampX + sway, h * 0.136, 44, 6, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }

  // ==================== CAMADA MID: CADEIRA + MESA + BOTÃO ====================
  if (drawMid) {
    ctx.save();
    // Reflexo suave no piso polido (cadeira e mesa)
    ctx.save();
    ctx.beginPath();
    ctx.rect(-120, floorY, w + 240, h - floorY + 80);
    ctx.clip();
    ctx.globalAlpha = 0.22;
    ctx.translate(0, floorY * 2);
    ctx.scale(1, -0.58);
    if (showChair) drawLabChair(ctx, chairX, floorY, 1.0);
    if (showTable) drawLabTable(ctx, tableX, floorY, 1.0, t, { buttonPressed, buttonSpark: 0 });
    ctx.restore();

    if (showChair) drawLabChair(ctx, chairX, floorY, 1.0);
    if (showTable) drawLabTable(ctx, tableX, floorY, 1.0, t, { buttonPressed, buttonSpark });
    ctx.restore();
  }

  // ==================== CAMADA FG: CONE DE LUZ VOLUMÉTRICO + POEIRA + VINHETA ====================
  if (drawFg) {
    ctx.save();
    const lampX = w * 0.52 + Math.sin(t * 0.85) * 3.5;
    const lampY = h * 0.136;
    const flicker = 0.94 + 0.06 * Math.sin(t * 17.3) * Math.sin(t * 3.1);
    const halfSpread = (420 - coneTightness * 155);

    const coneGrad = ctx.createLinearGradient(lampX, lampY, lampX, floorY + 120);
    coneGrad.addColorStop(0, `rgba(216, 232, 252, ${(0.20 * flicker).toFixed(3)})`);
    coneGrad.addColorStop(0.55, `rgba(182, 206, 238, ${(0.085 * flicker).toFixed(3)})`);
    coneGrad.addColorStop(1, 'rgba(182, 206, 238, 0)');
    ctx.fillStyle = coneGrad;
    ctx.beginPath();
    ctx.moveTo(lampX - 46, lampY);
    ctx.lineTo(lampX + 46, lampY);
    ctx.lineTo(lampX + halfSpread, floorY + 130);
    ctx.lineTo(lampX - halfSpread, floorY + 130);
    ctx.closePath();
    ctx.fill();

    // Partículas de poeira flutuando lentamente dentro do cone de luz
    const rng = createRng('room_dust_vl01');
    for (let i = 0; i < 24; i++) {
      const bx = lampX + (rng() - 0.5) * halfSpread * 1.45;
      const by = lampY + 40 + rng() * (floorY - lampY);
      const speed = 6 + rng() * 12;
      const dx = Math.sin(t * 0.55 + i * 2.1) * 18;
      const dy = -((t * speed + i * 23) % (floorY - lampY));
      const py = lampY + 40 + ((by - lampY - 40 + dy + (floorY - lampY)) % (floorY - lampY));
      const pr = 1.2 + rng() * 2.2;
      const alpha = (0.14 + 0.24 * (0.5 + 0.5 * Math.sin(t * 1.6 + i))) * flicker;
      ctx.fillStyle = `rgba(226, 238, 255, ${alpha.toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(bx + dx, py, pr, 0, Math.PI * 2);
      ctx.fill();
    }

    // Vinheta editorial nas bordas (deixando o centro e a zona da legenda limpos e legíveis)
    const vig = ctx.createRadialGradient(w * 0.5, h * 0.45, w * 0.26, w * 0.5, h * 0.5, w * 0.72);
    vig.addColorStop(0, 'rgba(8, 11, 18, 0)');
    vig.addColorStop(1, 'rgba(8, 11, 18, 0.58)');
    ctx.fillStyle = vig;
    ctx.fillRect(-100, -80, w + 200, h + 160);
    ctx.restore();
  }
}

/**
 * Cadeira minimalista de laboratório em perfil 3/4 (ancorada em floorY).
 */
export function drawLabChair(ctx, cx, floorY, scale = 1.0) {
  ctx.save();
  ctx.translate(cx, floorY);
  ctx.scale(scale, scale);

  // Sombra de contato
  ctx.fillStyle = 'rgba(5, 8, 14, 0.58)';
  ctx.beginPath();
  ctx.ellipse(0, 4, 62, 11, 0, 0, Math.PI * 2);
  ctx.fill();

  // Pernas metálicas tubulares (traseiras mais escuras, dianteiras mais claras)
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.strokeStyle = '#181E2B';
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(-42, -92);
  ctx.lineTo(-48, 0);
  ctx.moveTo(32, -92);
  ctx.lineTo(38, 0);
  ctx.stroke();

  ctx.strokeStyle = '#4B576E';
  ctx.lineWidth = 4.5;
  ctx.beginPath();
  ctx.moveTo(-36, -92);
  ctx.lineTo(-42, 2);
  ctx.moveTo(42, -92);
  ctx.lineTo(48, 2);
  ctx.stroke();

  // Haste do encosto
  ctx.strokeStyle = '#384357';
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(-42, -92);
  ctx.lineTo(-50, -182);
  ctx.stroke();
  ctx.strokeStyle = VL01_PALETTE.outline;
  ctx.lineWidth = 2.4;
  ctx.stroke();

  // Encosto ergonômico de madeira escura/estofado grafite
  roundRectPath(ctx, -60, -194, 24, 66, 8);
  const backGrad = ctx.createLinearGradient(-60, -194, -36, -128);
  backGrad.addColorStop(0, '#3C475C');
  backGrad.addColorStop(1, '#262E3E');
  ctx.fillStyle = backGrad;
  ctx.fill();
  ctx.strokeStyle = VL01_PALETTE.outline;
  ctx.lineWidth = 3;
  ctx.stroke();

  // Assento em perspectiva 3/4
  roundRectPath(ctx, -46, -100, 96, 16, 6);
  const seatGrad = ctx.createLinearGradient(-46, -100, 50, -84);
  seatGrad.addColorStop(0, '#46526A');
  seatGrad.addColorStop(1, '#2B3446');
  ctx.fillStyle = seatGrad;
  ctx.fill();
  ctx.strokeStyle = VL01_PALETTE.outline;
  ctx.lineWidth = 3;
  ctx.stroke();

  ctx.restore();
}

/**
 * Mesa de laboratório minimalista em aço/grafite + unidade do botão vermelho-sinal.
 */
export function drawLabTable(ctx, cx, floorY, scale = 1.0, t = 0, { buttonPressed = 0, buttonSpark = 0 } = {}) {
  ctx.save();
  ctx.translate(cx, floorY);
  ctx.scale(scale, scale);

  // Sombra larga da mesa no piso
  ctx.fillStyle = 'rgba(5, 8, 14, 0.56)';
  ctx.beginPath();
  ctx.ellipse(0, 6, 128, 16, 0, 0, Math.PI * 2);
  ctx.fill();

  // Pernas traseiras
  ctx.fillStyle = '#1C2230';
  ctx.fillRect(-94, -142, 10, 140);
  ctx.fillRect(84, -142, 10, 140);

  // Pernas dianteiras com contorno limpo
  for (const lx of [-108, 96]) {
    ctx.fillStyle = '#333D52';
    ctx.fillRect(lx, -144, 12, 146);
    ctx.strokeStyle = VL01_PALETTE.outline;
    ctx.lineWidth = 2.8;
    ctx.strokeRect(lx, -144, 12, 146);
  }

  // Barra estrutural horizontal sob o tampo
  ctx.fillStyle = '#232B3A';
  ctx.fillRect(-102, -136, 204, 12);
  ctx.strokeStyle = VL01_PALETTE.outline;
  ctx.lineWidth = 2.4;
  ctx.strokeRect(-102, -136, 204, 12);

  // Tampo da mesa com leve perspectiva superior
  const traceTop = () => {
    ctx.beginPath();
    ctx.moveTo(-124, -144);
    ctx.lineTo(-108, -162);
    ctx.lineTo(108, -162);
    ctx.lineTo(124, -144);
    ctx.closePath();
  };
  traceTop();
  const topGrad = ctx.createLinearGradient(-120, -162, 120, -144);
  topGrad.addColorStop(0, '#444F65');
  topGrad.addColorStop(0.5, '#536079');
  topGrad.addColorStop(1, '#313B4E');
  ctx.fillStyle = topGrad;
  ctx.fill();
  ctx.strokeStyle = VL01_PALETTE.outline;
  ctx.lineWidth = 3;
  ctx.stroke();

  // Borda frontal do tampo
  ctx.fillStyle = '#2B3446';
  ctx.fillRect(-124, -144, 248, 12);
  ctx.strokeRect(-124, -144, 248, 12);

  // Unidade do botão de choque no centro-esquerda da mesa
  drawTableShockUnit(ctx, -6, -156, 1.0, t, { pressed: buttonPressed, spark: buttonSpark });

  ctx.restore();
}

/**
 * Cena da porta do laboratório fechando (G08 — Universidade da Virgínia), 3 camadas reais.
 */
export function drawLabDoorScene(ctx, w, h, t, { layer = 'all', closeProgress = 0, lockProgress = 0, sealProgress = 0 } = {}) {
  const drawBg = layer === 'all' || layer === 'bg';
  const drawMid = layer === 'all' || layer === 'mid';
  const drawFg = layer === 'all' || layer === 'fg';

  const floorY = h * 0.78;
  const doorX = w * 0.34;
  const doorY = h * 0.12;
  const doorW = w * 0.32;
  const doorH = floorY - doorY;

  if (drawBg) {
    ctx.save();
    // Parede do corredor universitário sóbrio (grafite/ardósia)
    const wallGrad = ctx.createLinearGradient(0, 0, 0, floorY);
    wallGrad.addColorStop(0, '#161C29');
    wallGrad.addColorStop(0.65, '#202839');
    wallGrad.addColorStop(1, '#171E2C');
    ctx.fillStyle = wallGrad;
    ctx.fillRect(-100, -80, w + 200, floorY + 120);

    // Friso horizontal arquitetônico do corredor
    ctx.fillStyle = '#19202F';
    ctx.fillRect(-100, h * 0.56, w + 200, floorY - h * 0.56);
    ctx.strokeStyle = '#2E384D';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(-100, h * 0.56);
    ctx.lineTo(w + 200, h * 0.56);
    ctx.stroke();

    // Piso do corredor com reflexo da fresta de luz
    const fGrad = ctx.createLinearGradient(0, floorY, 0, h + 80);
    fGrad.addColorStop(0, '#151B27');
    fGrad.addColorStop(1, '#0C1018');
    ctx.fillStyle = fGrad;
    ctx.fillRect(-100, floorY, w + 200, h - floorY + 120);

    // Interior da sala visível pelo vão da porta (enquanto closeProgress < 1)
    ctx.fillStyle = '#0F141F';
    ctx.fillRect(doorX, doorY, doorW, doorH);
    const innerCone = ctx.createLinearGradient(doorX + doorW * 0.5, doorY, doorX + doorW * 0.5, floorY);
    innerCone.addColorStop(0, 'rgba(186, 212, 245, 0.24)');
    innerCone.addColorStop(1, 'rgba(186, 212, 245, 0.03)');
    ctx.fillStyle = innerCone;
    ctx.fillRect(doorX + 10, doorY + 10, doorW - 20, doorH - 10);

    // Silhueta distante do voluntário + pontinho vermelho do botão lá dentro
    ctx.fillStyle = '#182030';
    ctx.beginPath();
    ctx.arc(doorX + doorW * 0.40, floorY - 125, 22, 0, Math.PI * 2);
    ctx.fill();
    roundRectPath(ctx, doorX + doorW * 0.40 - 28, floorY - 100, 56, 75, 16);
    ctx.fill();
    // Pontinho vermelho-sinal solitário na mesa lá dentro
    const rPulse = 0.7 + 0.3 * Math.sin(t * 3.5);
    ctx.fillStyle = `rgba(${VL01_PALETTE.signalRedGlow}, ${(0.85 * rPulse).toFixed(3)})`;
    ctx.beginPath();
    ctx.arc(doorX + doorW * 0.67, floorY - 82, 6, 0, Math.PI * 2);
    ctx.fill();

    // Placa física integrada na parede à direita: UNIV. DA VIRGÍNIA · LAB 04
    const px = doorX + doorW + 46;
    const py = h * 0.28;
    roundRectPath(ctx, px, py, 232, 74, 6);
    ctx.fillStyle = '#1B2231';
    ctx.fill();
    ctx.strokeStyle = '#3B4760';
    ctx.lineWidth = 2.4;
    ctx.stroke();
    // Parafusos da placa
    ctx.fillStyle = '#56647E';
    for (const [sx, sy] of [[px + 10, py + 10], [px + 222, py + 10], [px + 10, py + 64], [px + 222, py + 64]]) {
      ctx.beginPath();
      ctx.arc(sx, sy, 2.5, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = VL01_PALETTE.creamPaper;
    ctx.font = '800 15px "Montserrat", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('UNIV. DA VIRGÍNIA', px + 116, py + 27);
    ctx.fillStyle = '#8FA0BA';
    ctx.font = '700 12px "Montserrat", sans-serif';
    ctx.fillText('SALA DE TESTE · 04', px + 116, py + 50);

    // Indicador físico de trava integrado acima do batente (muda de ABERTO -> EM TESTE / TRANCADA entre 50% e 85%)
    const indX = doorX + doorW * 0.5;
    const indY = doorY - 30;
    roundRectPath(ctx, indX - 88, indY - 16, 176, 32, 5);
    ctx.fillStyle = '#0F141E';
    ctx.fill();
    ctx.strokeStyle = sealProgress > 0.5 ? '#7E98BF' : '#323D52';
    ctx.lineWidth = 2;
    ctx.stroke();

    // LED frio do indicador (sem vermelho para manter #E0483E exclusivo do botão)
    const ledGlow = sealProgress > 0.45 ? 0.92 : 0.22;
    if (sealProgress > 0.45) {
      const lg = ctx.createRadialGradient(indX - 66, indY, 1, indX - 66, indY, 16);
      lg.addColorStop(0, `rgba(186, 218, 255, ${(0.65 * sealProgress).toFixed(3)})`);
      lg.addColorStop(1, 'rgba(186, 218, 255, 0)');
      ctx.fillStyle = lg;
      ctx.beginPath();
      ctx.arc(indX - 66, indY, 16, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = `rgba(196, 224, 255, ${ledGlow.toFixed(3)})`;
    ctx.beginPath();
    ctx.arc(indX - 66, indY, 4.5, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = sealProgress > 0.5 ? '#E6EEF9' : '#6F7E99';
    ctx.font = '800 11px "Montserrat", monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(sealProgress > 0.5 ? 'TRANCADA · 15:00' : 'PORTA ABERTA', indX + 10, indY + 0.5);

    ctx.restore();
  }

  if (drawMid) {
    ctx.save();
    // Batente metálico pesado ao redor da porta
    ctx.strokeStyle = '#0F131C';
    ctx.lineWidth = 14;
    ctx.strokeRect(doorX - 6, doorY - 6, doorW + 12, doorH + 6);
    ctx.strokeStyle = '#333E54';
    ctx.lineWidth = 3;
    ctx.strokeRect(doorX - 11, doorY - 11, doorW + 22, doorH + 11);

    // Folha da porta girando em perspectiva 2D até fechar completamente (closeProgress 0 -> 1)
    const openFrac = Math.max(0, 1 - closeProgress);
    const leafW = doorW * (1 - openFrac * 0.62);
    const skewDrop = openFrac * 36;

    const traceLeaf = () => {
      ctx.beginPath();
      ctx.moveTo(doorX, doorY);
      ctx.lineTo(doorX + leafW, doorY + skewDrop * 0.45);
      ctx.lineTo(doorX + leafW, floorY + skewDrop * 0.55);
      ctx.lineTo(doorX, floorY);
      ctx.closePath();
    };
    traceLeaf();
    const leafGrad = ctx.createLinearGradient(doorX, doorY, doorX + leafW, doorY);
    leafGrad.addColorStop(0, '#2C3548');
    leafGrad.addColorStop(0.75, '#374259');
    leafGrad.addColorStop(1, '#222A3A');
    ctx.fillStyle = leafGrad;
    ctx.fill();
    ctx.strokeStyle = VL01_PALETTE.outline;
    ctx.lineWidth = 3.2;
    ctx.stroke();

    // Visor estreito de vidro na folha da porta
    const vx = doorX + leafW * 0.62;
    const vw = leafW * 0.22;
    const vy = doorY + 46 + skewDrop * 0.25;
    const vh = 165;
    roundRectPath(ctx, vx, vy, vw, vh, 4);
    ctx.fillStyle = '#111826';
    ctx.fill();
    ctx.strokeStyle = '#181E2B';
    ctx.lineWidth = 3;
    ctx.stroke();
    // Reflexo sutil no visor
    ctx.fillStyle = 'rgba(200, 224, 250, 0.10)';
    ctx.fillRect(vx + 5, vy + 8, vw * 0.35, vh - 16);

    // Maçaneta metálica + indicador de trava
    const hx = doorX + leafW - 34;
    const hy = doorY + doorH * 0.54 + skewDrop * 0.25;
    roundRectPath(ctx, hx - 10, hy - 22, 22, 48, 5);
    ctx.fillStyle = '#5B6880';
    ctx.fill();
    ctx.strokeStyle = VL01_PALETTE.outline;
    ctx.lineWidth = 2.2;
    ctx.stroke();

    // Alavanca da maçaneta
    roundRectPath(ctx, hx - 32, hy - 4, 36, 9, 4);
    ctx.fillStyle = '#8593AC';
    ctx.fill();
    ctx.stroke();

    // Pino giratório da tranca travando (0° -> 90°) + brilho de trava acionada
    ctx.save();
    ctx.translate(hx + 1, hy + 14);
    ctx.rotate(lockProgress * Math.PI * 0.5);
    roundRectPath(ctx, -8, -3.5, 16, 7, 2);
    ctx.fillStyle = lockProgress > 0.55 ? '#E6EFFB' : '#6A778E';
    ctx.fill();
    ctx.strokeStyle = VL01_PALETTE.outline;
    ctx.lineWidth = 1.6;
    ctx.stroke();
    ctx.restore();

    // Placa de tranca eletromagnética no batente superior-direito encaixando em sealProgress
    const boltY = doorY + doorH * 0.54 + 14;
    ctx.fillStyle = '#181E2B';
    ctx.fillRect(doorX + doorW - 2, boltY - 12, 12, 24);
    if (lockProgress > 0.1) {
      ctx.fillStyle = '#B8CBE4';
      ctx.fillRect(doorX + doorW - 10 + lockProgress * 10, boltY - 4, 12, 8);
    }

    ctx.restore();
  }

  if (drawFg) {
    ctx.save();
    // Fresta lateral de luz no piso encolhendo enquanto a porta fecha
    const openFrac = Math.max(0, 1 - closeProgress);
    if (openFrac > 0.02) {
      const slitX = doorX + doorW * (1 - openFrac * 0.62);
      const slitGrad = ctx.createLinearGradient(slitX, floorY, slitX + 120, h);
      slitGrad.addColorStop(0, `rgba(210, 228, 252, ${(0.34 * openFrac).toFixed(3)})`);
      slitGrad.addColorStop(1, 'rgba(210, 228, 252, 0)');
      ctx.fillStyle = slitGrad;
      ctx.beginPath();
      ctx.moveTo(slitX, floorY);
      ctx.lineTo(doorX + doorW, floorY);
      ctx.lineTo(doorX + doorW + 170, h + 40);
      ctx.lineTo(slitX - 40, h + 40);
      ctx.closePath();
      ctx.fill();
    }

    // Feixe fino de luz vazando sob a soleira da porta após fechar, cortado quando a vedação/trava fecha (50% -> 85%)
    const underLight = closeProgress * (1 - sealProgress);
    if (underLight > 0.02) {
      const uGrad = ctx.createLinearGradient(doorX, floorY, doorX, floorY + 75);
      uGrad.addColorStop(0, `rgba(210, 228, 252, ${(0.32 * underLight).toFixed(3)})`);
      uGrad.addColorStop(1, 'rgba(210, 228, 252, 0)');
      ctx.fillStyle = uGrad;
      ctx.beginPath();
      ctx.moveTo(doorX + 4, floorY + 1);
      ctx.lineTo(doorX + doorW - 4, floorY + 1);
      ctx.lineTo(doorX + doorW + 34, floorY + 72);
      ctx.lineTo(doorX - 34, floorY + 72);
      ctx.closePath();
      ctx.fill();
    }

    // Escurecimento sutil do corredor ao travar completamente (diferencia 50% de 85%)
    if (sealProgress > 0.01) {
      ctx.fillStyle = `rgba(6, 9, 15, ${(0.24 * sealProgress).toFixed(3)})`;
      ctx.fillRect(-100, -80, w + 200, h + 160);
    }

    // Vinheta cinematográfica
    const vig = ctx.createRadialGradient(w * 0.5, h * 0.45, w * 0.25, w * 0.5, h * 0.5, w * 0.72);
    vig.addColorStop(0, 'rgba(8, 11, 18, 0)');
    vig.addColorStop(1, 'rgba(8, 11, 18, 0.62)');
    ctx.fillStyle = vig;
    ctx.fillRect(-100, -80, w + 200, h + 160);
    ctx.restore();
  }
}
