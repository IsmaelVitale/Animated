/**
 * library/props/vl01-ato1-dossier.js
 * Módulos visuais editoriais 16:9 (1280x720 lógico) dedicados ao Bloco 1 — Ato 1 (O Experimento, 2014).
 * - Paleta estrita: grafite/ardósia escuro (#12161F / #1D2432), papel creme (#E9E4D8), aço frio (#7D8AA1),
 *   vermelho-sinal (#E0483E) reservado exclusivamente ao botão e aos destaques de choque (67%, 25%, 190x).
 * - Zero âmbar quente (reservado aos Atos 3 e 4).
 * - Todas as cenas suportam `layer: 'all' | 'bg' | 'mid' | 'fg'` e `t` contínuo.
 * - Sombras sempre 100% vinculadas ao progresso de entrada dos cartões/objetos.
 */

import { roundRectPath } from '../../engine/postfx/masks-and-lights.js';
import { VL01_PALETTE, drawTableShockUnit, drawElectricArcs } from '../environments/vl01-experiment-room.js';

function drawEditorialDeskBg(ctx, w, h, { grid = true, spotlightX = 0.5 } = {}) {
  const grad = ctx.createRadialGradient(w * spotlightX, h * 0.42, 40, w * 0.5, h * 0.5, w * 0.72);
  grad.addColorStop(0, '#222A3B');
  grad.addColorStop(0.58, '#171D2A');
  grad.addColorStop(1, '#0E121B');
  ctx.fillStyle = grad;
  ctx.fillRect(-120, -80, w + 240, h + 160);

  if (grid) {
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.028)';
    ctx.lineWidth = 1.2;
    for (let x = 0; x <= w; x += 64) {
      ctx.beginPath();
      ctx.moveTo(x, -80);
      ctx.lineTo(x, h + 80);
      ctx.stroke();
    }
    for (let y = 0; y <= h; y += 64) {
      ctx.beginPath();
      ctx.moveTo(-80, y);
      ctx.lineTo(w + 80, y);
      ctx.stroke();
    }
  }
}

function drawEditorialVignette(ctx, w, h, strength = 0.58) {
  const vig = ctx.createRadialGradient(w * 0.5, h * 0.46, w * 0.25, w * 0.5, h * 0.5, w * 0.72);
  vig.addColorStop(0, 'rgba(8, 11, 18, 0)');
  vig.addColorStop(1, `rgba(8, 11, 18, ${strength.toFixed(3)})`);
  ctx.fillStyle = vig;
  ctx.fillRect(-120, -80, w + 240, h + 160);
}

/**
 * A1_01: Dossiê científico Science (2014) visto de cima (Wilson & Gilbert).
 */
export function drawScienceDossierTopDown(ctx, w, h, t, { layer = 'all', paperSlide = 1, stampProgress = 0 } = {}) {
  const drawBg = layer === 'all' || layer === 'bg';
  const drawMid = layer === 'all' || layer === 'mid';
  const drawFg = layer === 'all' || layer === 'fg';

  if (drawBg) {
    ctx.save();
    drawEditorialDeskBg(ctx, w, h, { grid: true, spotlightX: 0.48 });
    // Pasta de arquivo aberta em grafite ao fundo
    ctx.fillStyle = 'rgba(6, 9, 15, 0.46)';
    roundRectPath(ctx, w * 0.14 + 10, h * 0.10 + 12, w * 0.72, h * 0.70, 14);
    ctx.fill();
    roundRectPath(ctx, w * 0.14, h * 0.10, w * 0.72, h * 0.70, 14);
    ctx.fillStyle = '#252E40';
    ctx.fill();
    ctx.strokeStyle = VL01_PALETTE.outline;
    ctx.lineWidth = 3.5;
    ctx.stroke();
    // Aba superior esquerda da pasta
    roundRectPath(ctx, w * 0.14, h * 0.068, 180, 42, 8);
    ctx.fillStyle = '#2E384D';
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#9BA9C2';
    ctx.font = '700 12px "Montserrat", monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('ARQUIVO · 2014', w * 0.14 + 90, h * 0.068 + 18);
    ctx.restore();
  }

  if (drawMid) {
    ctx.save();
    // Folha do artigo em papel creme (#E9E4D8) deslizando com sombra 100% vinculada a paperSlide
    if (paperSlide > 0.01) {
      const slideY = (1 - paperSlide) * 70;
      const cx = w * 0.50;
      const cy = h * 0.455 + slideY;
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(-0.015);
      ctx.scale(0.94, 0.94);
      ctx.globalAlpha = paperSlide;

      // Sombra vinculada
      ctx.fillStyle = 'rgba(6, 9, 15, 0.48)';
      roundRectPath(ctx, -310, -214, 636, 444, 6);
      ctx.fill();

      // Folha papel creme
      roundRectPath(ctx, -318, -222, 636, 444, 5);
      ctx.fillStyle = VL01_PALETTE.creamPaper;
      ctx.fill();
      ctx.strokeStyle = '#B8B0A0';
      ctx.lineWidth = 2.2;
      ctx.stroke();

      // Masthead editorial da revista
      ctx.fillStyle = '#181E2B';
      ctx.font = '800 34px Georgia, "Times New Roman", serif';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillText('Science', -276, -172);

      ctx.fillStyle = '#4B5568';
      ctx.font = '700 13px "Montserrat", monospace';
      ctx.textAlign = 'right';
      ctx.fillText('VOL. 345 · 4 JUL 2014', 276, -170);

      ctx.strokeStyle = '#1E2534';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(-276, -142);
      ctx.lineTo(276, -142);
      ctx.stroke();

      // Título e crédito principal limpo
      ctx.fillStyle = '#151B27';
      ctx.font = '800 22px "Montserrat", sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText('Just think: The challenges of', -276, -104);
      ctx.fillText('the disengaged mind', -276, -74);

      ctx.fillStyle = '#38465E';
      ctx.font = '700 15px "Montserrat", sans-serif';
      ctx.fillText('Wilson et al. · Science (2014)', -276, -34);
      ctx.fillStyle = '#5D687C';
      ctx.font = '700 13px "Montserrat", sans-serif';
      ctx.fillText('Timothy D. Wilson · Daniel T. Gilbert · Univ. of Virginia', -276, -10);

      // Colunas editoriais de texto impresso + caixa de protocolo
      ctx.fillStyle = '#8F8A7E';
      for (let r = 0; r < 6; r++) {
        ctx.fillRect(-276, 26 + r * 20, 244 - (r === 5 ? 60 : 0), 7);
        ctx.fillRect(16, 26 + r * 20, 256 - (r === 5 ? 90 : 0), 7);
      }

      // Carimbo editorial "11 ESTUDOS" aparecendo suavemente
      if (stampProgress > 0.01) {
        ctx.save();
        ctx.translate(182, -88);
        ctx.rotate(-0.12);
        ctx.globalAlpha = paperSlide * stampProgress;
        ctx.scale(1.18 - 0.18 * stampProgress, 1.18 - 0.18 * stampProgress);
        roundRectPath(ctx, -84, -24, 168, 48, 5);
        ctx.strokeStyle = '#2A3B58';
        ctx.lineWidth = 3;
        ctx.stroke();
        ctx.fillStyle = '#2A3B58';
        ctx.font = '800 17px "Montserrat", monospace';
        ctx.textAlign = 'center';
        ctx.fillText('11 ESTUDOS', 0, 1);
        ctx.restore();
      }

      ctx.restore();
    }

    // Régua metálica e caneta editorial apoiadas no lado direito
    ctx.save();
    ctx.translate(w * 0.85, h * 0.45);
    ctx.rotate(0.08 + Math.sin(t * 0.7) * 0.004);
    roundRectPath(ctx, -12, -165, 24, 330, 5);
    ctx.fillStyle = '#4B576E';
    ctx.fill();
    ctx.strokeStyle = VL01_PALETTE.outline;
    ctx.lineWidth = 2.6;
    ctx.stroke();
    ctx.strokeStyle = '#A9B8CF';
    ctx.lineWidth = 1.4;
    for (let ry = -145; ry <= 145; ry += 16) {
      ctx.beginPath();
      ctx.moveTo(-12, ry);
      ctx.lineTo(ry % 32 === 0 ? 2 : -4, ry);
      ctx.stroke();
    }
    ctx.restore();

    ctx.restore();
  }

  if (drawFg) {
    ctx.save();
    // Feixe diagonal suave de luminária de bancada
    const beam = ctx.createLinearGradient(w * 0.12, 0, w * 0.78, h);
    beam.addColorStop(0, 'rgba(215, 232, 255, 0.11)');
    beam.addColorStop(0.55, 'rgba(215, 232, 255, 0.02)');
    beam.addColorStop(1, 'rgba(8, 11, 18, 0.25)');
    ctx.fillStyle = beam;
    ctx.fillRect(-120, -80, w + 240, h + 160);
    drawEditorialVignette(ctx, w, h, 0.56);
    ctx.restore();
  }
}

/**
 * A1_02: Leque arquitetônico de 11 estudos numerados (01 a 11) iluminando-se em sequência.
 */
export function drawElevenStudiesFan(ctx, w, h, t, { layer = 'all', activeCount = 11 } = {}) {
  const drawBg = layer === 'all' || layer === 'bg';
  const drawMid = layer === 'all' || layer === 'mid';
  const drawFg = layer === 'all' || layer === 'fg';

  if (drawBg) {
    ctx.save();
    drawEditorialDeskBg(ctx, w, h, { grid: true, spotlightX: 0.5 });
    // Linha de horizonte da bancada editorial
    ctx.fillStyle = '#141925';
    ctx.fillRect(-120, h * 0.64, w + 240, h * 0.45);
    ctx.strokeStyle = 'rgba(186, 212, 245, 0.14)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-120, h * 0.64);
    ctx.lineTo(w + 240, h * 0.64);
    ctx.stroke();
    ctx.restore();
  }

  if (drawMid) {
    ctx.save();
    const total = 11;
    const startX = w * 0.13;
    const endX = w * 0.87;
    const stepX = (endX - startX) / (total - 1);
    const baseY = h * 0.52;

    for (let i = 0; i < total; i++) {
      const prog = Math.max(0, Math.min(1, activeCount - i));
      if (prog <= 0.01) continue;

      const x = startX + i * stepX;
      const arcY = -Math.sin((i / (total - 1)) * Math.PI) * 32;
      const lift = prog * 28 + Math.sin(t * 1.4 + i * 0.6) * 2.2;
      const y = baseY + arcY - lift;
      const isStudy10 = i === 9;

      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(((i - 5) / 5) * 0.075);
      ctx.globalAlpha = prog;

      // Sombra vinculada a prog
      ctx.fillStyle = 'rgba(5, 8, 14, 0.48)';
      roundRectPath(ctx, -46, -124, 102, 248, 8);
      ctx.fill();

      // Cartão/pasta do estudo
      roundRectPath(ctx, -50, -130, 100, 248, 7);
      ctx.fillStyle = isStudy10 ? '#F2ECE0' : VL01_PALETTE.creamPaper;
      ctx.fill();
      ctx.strokeStyle = VL01_PALETTE.outline;
      ctx.lineWidth = 3;
      ctx.stroke();

      // Cabeçalho de barra no topo da ficha
      roundRectPath(ctx, -50, -130, 100, 36, 7);
      ctx.fillStyle = isStudy10 ? '#2D3A52' : '#263044';
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#E9E4D8';
      ctx.font = '800 16px "Montserrat", monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(String(i + 1).padStart(2, '0'), 0, -112);

      // Mini-diagrama editorial dentro da ficha
      ctx.fillStyle = '#7E7A70';
      for (let r = 0; r < 5; r++) {
        ctx.fillRect(-34, -74 + r * 18, 68 - (r % 2) * 18, 5.5);
      }

      // Barrinhas estilizadas no rodapé da ficha
      ctx.fillStyle = isStudy10 ? '#3E5272' : '#9E998D';
      ctx.fillRect(-32, 34, 14, 42);
      ctx.fillRect(-10, 48, 14, 28);
      ctx.fillRect(12, 24, 14, 52);

      ctx.restore();
    }

    // Cabeçalho limpo no topo (sem duplicar com a legenda)
    ctx.fillStyle = '#A8B7CF';
    ctx.font = '800 15px "Montserrat", monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('WILSON ET AL. · SCIENCE (2014) · 11 ESTUDOS', w * 0.5, h * 0.13);

    ctx.restore();
  }

  if (drawFg) {
    ctx.save();
    drawEditorialVignette(ctx, w, h, 0.55);
    ctx.restore();
  }
}

/**
 * A1_04: Inserto dedicado do relógio/cronômetro (6 a 15 minutos) + mão anatômica tamborilando na mesa.
 */
export function drawRestlessClockHandInsert(ctx, w, h, t, { layer = 'all', minProgress = 0.5, tapIntensity = 1 } = {}) {
  const drawBg = layer === 'all' || layer === 'bg';
  const drawMid = layer === 'all' || layer === 'mid';
  const drawFg = layer === 'all' || layer === 'fg';

  if (drawBg) {
    ctx.save();
    drawEditorialDeskBg(ctx, w, h, { grid: false, spotlightX: 0.45 });
    // Tampo da mesa de madeira/grafite escura
    ctx.fillStyle = '#1E2534';
    ctx.fillRect(-120, h * 0.54, w + 240, h * 0.55);
    ctx.strokeStyle = 'rgba(196, 220, 250, 0.14)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-120, h * 0.54);
    ctx.lineTo(w + 240, h * 0.54);
    ctx.stroke();
    ctx.restore();
  }

  if (drawMid) {
    ctx.save();
    // 1. Relógio cronômetro de laboratório à esquerda
    const cx = w * 0.30;
    const cy = h * 0.43;
    const r = 138;

    // Sombra do relógio
    ctx.fillStyle = 'rgba(5, 8, 14, 0.55)';
    ctx.beginPath();
    ctx.arc(cx + 8, cy + 12, r + 10, 0, Math.PI * 2);
    ctx.fill();

    // Botão superior do cronômetro
    roundRectPath(ctx, cx - 22, cy - r - 28, 44, 24, 6);
    ctx.fillStyle = '#56647D';
    ctx.fill();
    ctx.strokeStyle = VL01_PALETTE.outline;
    ctx.lineWidth = 3.2;
    ctx.stroke();

    // Caixa metálica
    ctx.beginPath();
    ctx.arc(cx, cy, r + 12, 0, Math.PI * 2);
    const caseGrad = ctx.createLinearGradient(cx - r, cy - r, cx + r, cy + r);
    caseGrad.addColorStop(0, '#6B7992');
    caseGrad.addColorStop(1, '#2D3648');
    ctx.fillStyle = caseGrad;
    ctx.fill();
    ctx.strokeStyle = VL01_PALETTE.outline;
    ctx.lineWidth = 4;
    ctx.stroke();

    // Mostrador papel creme (#E9E4D8)
    ctx.beginPath();
    ctx.arc(cx, cy, r - 2, 0, Math.PI * 2);
    ctx.fillStyle = VL01_PALETTE.creamPaper;
    ctx.fill();
    ctx.stroke();

    // Setor destacado de 6 a 15 minutos (azul-ardósia editorial, NUNCA vermelho para manter vermelho só no choque!)
    const startAng = -Math.PI * 0.5 + (6 / 60) * Math.PI * 2;
    const curMin = 6 + Math.max(0, Math.min(1, minProgress)) * 9;
    const endAng = -Math.PI * 0.5 + (curMin / 60) * Math.PI * 2;
    ctx.fillStyle = 'rgba(62, 92, 134, 0.34)';
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.arc(cx, cy, r - 12, startAng, endAng);
    ctx.closePath();
    ctx.fill();

    // Marcações de minutos
    for (let m = 0; m < 60; m++) {
      const a = -Math.PI * 0.5 + (m / 60) * Math.PI * 2;
      const major = m % 5 === 0;
      const r1 = major ? r - 24 : r - 14;
      const r2 = r - 7;
      ctx.strokeStyle = major ? '#1B2230' : '#7C786E';
      ctx.lineWidth = major ? 3 : 1.4;
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(a) * r1, cy + Math.sin(a) * r1);
      ctx.lineTo(cx + Math.cos(a) * r2, cy + Math.sin(a) * r2);
      ctx.stroke();
    }

    // Números-chave 6 e 15 alinhados no raio interno do mostrador (sem tocar os ticks)
    ctx.fillStyle = '#1B2434';
    ctx.font = '800 18px "Montserrat", monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const ang6 = -Math.PI * 0.5 + (6 / 60) * Math.PI * 2;
    ctx.fillText('15', cx + r - 44, cy);
    ctx.fillText('6', cx + Math.cos(ang6) * (r - 46), cy + Math.sin(ang6) * (r - 46));

    // Ponteiro principal
    ctx.strokeStyle = '#181E2B';
    ctx.lineWidth = 4.2;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(cx + Math.cos(endAng) * (r - 30), cy + Math.sin(endAng) * (r - 30));
    ctx.stroke();

    // Ponteiro de segundos vivo
    const secAng = -Math.PI * 0.5 + (t * 0.85) * Math.PI * 0.5;
    ctx.strokeStyle = '#4B5E7D';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(cx + Math.cos(secAng) * (r - 22), cy + Math.sin(secAng) * (r - 22));
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(cx, cy, 8, 0, Math.PI * 2);
    ctx.fillStyle = '#1C2331';
    ctx.fill();

    // Rótulo limpo abaixo do relógio
    ctx.fillStyle = '#9BAAC2';
    ctx.font = '800 14px "Montserrat", monospace';
    ctx.fillText('6 A 15 MINUTOS', cx, cy + r + 34);

    // 2. Mão anatômica entrando pela borda direita tamborilando dedos impacientemente no tampo!
    const wristX = w * 0.78;
    const wristY = h * 0.53;
    const tap1 = Math.max(0, Math.sin(t * 6.4)) * 18 * tapIntensity;
    const tap2 = Math.max(0, Math.sin(t * 6.4 - 0.9)) * 16 * tapIntensity;
    const tap3 = Math.max(0, Math.sin(t * 6.4 - 1.8)) * 14 * tapIntensity;

    // Sombra da mão na mesa
    ctx.fillStyle = 'rgba(5, 8, 14, 0.50)';
    ctx.beginPath();
    ctx.ellipse(w * 0.67, h * 0.59, 145, 22, 0, 0, Math.PI * 2);
    ctx.fill();

    // Manga do suéter cruzando além da borda direita
    ctx.beginPath();
    ctx.moveTo(w + 120, wristY - 62);
    ctx.lineTo(wristX + 20, wristY - 46);
    ctx.lineTo(wristX + 12, wristY + 34);
    ctx.lineTo(w + 120, wristY + 46);
    ctx.closePath();
    ctx.fillStyle = '#2A3548';
    ctx.fill();
    ctx.strokeStyle = VL01_PALETTE.outline;
    ctx.lineWidth = 3.8;
    ctx.stroke();

    // Dedos tamborilando (anelar, médio, indicador) — cada um levanta e bate na mesa
    const drawTappingFinger = (fx, baseY, lift, len, width) => {
      ctx.beginPath();
      ctx.moveTo(wristX - 75, baseY - 16);
      ctx.quadraticCurveTo(fx + len * 0.45, baseY - 48 - lift, fx, baseY + 14 - lift);
      ctx.quadraticCurveTo(fx - 14, baseY + 26 - lift, fx + 8, baseY + 30 - lift);
      ctx.quadraticCurveTo(fx + len * 0.4, baseY - 14 - lift * 0.6, wristX - 66, baseY + 12);
      ctx.closePath();
      ctx.fillStyle = '#D3A688';
      ctx.fill();
      ctx.strokeStyle = VL01_PALETTE.outline;
      ctx.lineWidth = 3.2;
      ctx.stroke();
      // Onda sutil de batida na mesa quando o dedo encosta
      if (lift < 3.5 && tapIntensity > 0.2) {
        ctx.strokeStyle = 'rgba(190, 214, 245, 0.28)';
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.ellipse(fx, baseY + 32, 16, 4.5, 0, 0, Math.PI * 2);
        ctx.stroke();
      }
    };

    drawTappingFinger(w * 0.56, wristY + 6, tap3, 120, 14);
    drawTappingFinger(w * 0.59, wristY + 10, tap2, 130, 15);
    drawTappingFinger(w * 0.62, wristY + 14, tap1, 128, 15);

    // Dorso da mão e punho
    ctx.beginPath();
    ctx.moveTo(wristX + 22, wristY - 38);
    ctx.quadraticCurveTo(wristX - 58, wristY - 56, wristX - 118, wristY - 12);
    ctx.quadraticCurveTo(wristX - 126, wristY + 24, wristX - 88, wristY + 32);
    ctx.lineTo(wristX + 16, wristY + 28);
    ctx.closePath();
    const hGrad = ctx.createLinearGradient(wristX - 120, wristY - 40, wristX + 20, wristY + 30);
    hGrad.addColorStop(0, '#E2BA9C');
    hGrad.addColorStop(1, '#BE9174');
    ctx.fillStyle = hGrad;
    ctx.fill();
    ctx.strokeStyle = VL01_PALETTE.outline;
    ctx.lineWidth = 3.6;
    ctx.stroke();

    ctx.restore();
  }

  if (drawFg) {
    ctx.save();
    drawEditorialVignette(ctx, w, h, 0.58);
    ctx.restore();
  }
}

/**
 * A1_06: Escala de incômodo em papel creme + entrada do botão vermelho-sinal #E0483E.
 */
export function drawDossierScaleAndButton(ctx, w, h, t, { layer = 'all', buttonSlide = 0, spark = 0 } = {}) {
  const drawBg = layer === 'all' || layer === 'bg';
  const drawMid = layer === 'all' || layer === 'mid';
  const drawFg = layer === 'all' || layer === 'fg';

  if (drawBg) {
    ctx.save();
    drawEditorialDeskBg(ctx, w, h, { grid: true, spotlightX: 0.65 });
    ctx.fillStyle = '#1A2130';
    ctx.fillRect(-120, h * 0.56, w + 240, h * 0.50);
    ctx.strokeStyle = 'rgba(190, 215, 245, 0.14)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-120, h * 0.56);
    ctx.lineTo(w + 240, h * 0.56);
    ctx.stroke();
    ctx.restore();
  }

  if (drawMid) {
    ctx.save();
    // 1. Cartão de escala de incômodo à esquerda (papel creme #E9E4D8)
    const sx = w * 0.31;
    const sy = h * 0.42;
    ctx.save();
    ctx.translate(sx, sy);
    ctx.fillStyle = 'rgba(5, 8, 14, 0.50)';
    roundRectPath(ctx, -238, -144, 486, 298, 10);
    ctx.fill();
    roundRectPath(ctx, -244, -150, 486, 298, 10);
    ctx.fillStyle = VL01_PALETTE.creamPaper;
    ctx.fill();
    ctx.strokeStyle = VL01_PALETTE.outline;
    ctx.lineWidth = 3.5;
    ctx.stroke();

    ctx.fillStyle = '#181E2B';
    ctx.font = '800 17px "Montserrat", sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('NÍVEL DE INCÔMODO', -208, -104);
    ctx.fillStyle = '#5B6578';
    ctx.font = '700 12px "Montserrat", monospace';
    ctx.fillText('ESTUDO 10 · MEDIÇÃO COMPORTAMENTAL', -208, -80);

    // Barra graduada de 1 a 10
    ctx.strokeStyle = '#2B3548';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-206, 6);
    ctx.lineTo(204, 6);
    ctx.stroke();

    for (let k = 0; k <= 10; k++) {
      const tx = -206 + (k / 10) * 410;
      const tall = k % 5 === 0 ? 18 : 10;
      ctx.beginPath();
      ctx.moveTo(tx, 6 - tall);
      ctx.lineTo(tx, 6 + tall);
      ctx.stroke();
    }

    // Marcador deslizante (vai subindo para direita indicando incômodo crescente)
    const markU = 0.52 + 0.34 * buttonSlide + 0.02 * Math.sin(t * 2.5);
    const mx = -206 + markU * 410;
    ctx.fillStyle = '#253147';
    ctx.beginPath();
    ctx.moveTo(mx, -22);
    ctx.lineTo(mx - 12, -42);
    ctx.lineTo(mx + 12, -42);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#4B5568';
    ctx.font = '700 12px "Montserrat", sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('AGRADÁVEL', -206, 46);
    ctx.textAlign = 'right';
    ctx.fillText('INSUPORTÁVEL', 204, 46);

    // Linha tracejada apontando para o botão à direita
    if (buttonSlide > 0.15) {
      ctx.strokeStyle = `rgba(45, 58, 82, ${(0.75 * buttonSlide).toFixed(3)})`;
      ctx.lineWidth = 2.5;
      ctx.setLineDash([7, 6]);
      ctx.beginPath();
      ctx.moveTo(204, 6);
      ctx.lineTo(278, 6);
      ctx.stroke();
      ctx.setLineDash([]);
    }
    ctx.restore();

    // 2. Unidade física do botão vermelho-sinal deslizando à direita (sombra + corpo vinculados a buttonSlide!)
    if (buttonSlide > 0.01) {
      const bx = w * 0.74 + (1 - buttonSlide) * 260;
      const by = h * 0.56;
      ctx.save();
      ctx.globalAlpha = buttonSlide;
      drawTableShockUnit(ctx, bx, by, 2.25, t, { pressed: 0, spark, pulseBoost: 1.15 });
      ctx.restore();
    }
    ctx.restore();
  }

  if (drawFg) {
    ctx.save();
    if (buttonSlide > 0.1) {
      const cone = ctx.createLinearGradient(w * 0.74, -40, w * 0.74, h * 0.75);
      cone.addColorStop(0, `rgba(216, 232, 252, ${(0.18 * buttonSlide).toFixed(3)})`);
      cone.addColorStop(1, 'rgba(216, 232, 252, 0)');
      ctx.fillStyle = cone;
      ctx.beginPath();
      ctx.moveTo(w * 0.64, -40);
      ctx.lineTo(w * 0.84, -40);
      ctx.lineTo(w * 0.96, h * 0.78);
      ctx.lineTo(w * 0.52, h * 0.78);
      ctx.closePath();
      ctx.fill();
    }
    drawEditorialVignette(ctx, w, h, 0.56);
    ctx.restore();
  }
}

/**
 * Desenha uma micro-silhueta editorial limpa de participante (homem ou mulher) centrada em (x, y).
 */
function drawMiniParticipantIcon(ctx, x, y, { fill, outline, isRed = false, scale = 1, pulse = 0 } = {}) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);

  if (isRed && pulse > 0.02) {
    const glow = ctx.createRadialGradient(0, -4, 3, 0, -4, 30);
    glow.addColorStop(0, `rgba(${VL01_PALETTE.signalRedGlow}, ${(0.45 * pulse).toFixed(3)})`);
    glow.addColorStop(1, `rgba(${VL01_PALETTE.signalRedGlow}, 0)`);
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(0, -4, 30, 0, Math.PI * 2);
    ctx.fill();
  }

  // Cabeça
  ctx.beginPath();
  ctx.arc(0, -16, 8.5, 0, Math.PI * 2);
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.strokeStyle = outline;
  ctx.lineWidth = 2;
  ctx.stroke();

  // Ombros/tronco
  ctx.beginPath();
  ctx.moveTo(-14, 15);
  ctx.quadraticCurveTo(-14, -4, 0, -4);
  ctx.quadraticCurveTo(14, -4, 14, 15);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.restore();
}

/**
 * A1_07 / A1_08 / A1_10: Grade editorial limpa de 42 voluntários (18 homens + 24 mulheres).
 */
export function drawVolunteerGrid42(
  ctx,
  w,
  h,
  t,
  {
    layer = 'all',
    revealProgress = 1,
    shockWave = 0,
    stampProgress = 0,
    doorShadowProgress = 0,
    redHighlightProgress = 0,
    sparkAt = 0,
  } = {}
) {
  const drawBg = layer === 'all' || layer === 'bg';
  const drawMid = layer === 'all' || layer === 'mid';
  const drawFg = layer === 'all' || layer === 'fg';

  if (drawBg) {
    ctx.save();
    drawEditorialDeskBg(ctx, w, h, { grid: true, spotlightX: 0.5 });
    // Painel de quadro editorial central
    roundRectPath(ctx, w * 0.09, h * 0.10, w * 0.82, h * 0.67, 14);
    ctx.fillStyle = '#171E2C';
    ctx.fill();
    ctx.strokeStyle = '#303B52';
    ctx.lineWidth = 2.6;
    ctx.stroke();

    // Linha divisória central entre os 2 grupos (18 homens | 24 mulheres)
    ctx.strokeStyle = 'rgba(160, 182, 212, 0.16)';
    ctx.lineWidth = 2;
    ctx.setLineDash([6, 6]);
    ctx.beginPath();
    ctx.moveTo(w * 0.49, h * 0.21);
    ctx.lineTo(w * 0.49, h * 0.72);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();
  }

  if (drawMid) {
    ctx.save();
    // Cabeçalho limpo da grade
    ctx.fillStyle = VL01_PALETTE.creamPaper;
    ctx.font = '800 22px "Montserrat", sans-serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    const countNum = Math.max(1, Math.min(42, Math.round(revealProgress * 42)));
    ctx.fillText(`${countNum} VOLUNTÁRIOS`, w * 0.125, h * 0.155);

    ctx.fillStyle = '#8FA0BC';
    ctx.font = '700 13px "Montserrat", monospace';
    ctx.textAlign = 'right';
    ctx.fillText('ESTUDO 10 · WILSON ET AL. (2014)', w * 0.875, h * 0.155);

    // Subtítulos dos dois grupos
    ctx.fillStyle = '#9BAAC4';
    ctx.font = '700 13px "Montserrat", monospace';
    ctx.textAlign = 'left';
    ctx.fillText('HOMENS (18)', w * 0.135, h * 0.235);
    ctx.fillText('MULHERES (24)', w * 0.525, h * 0.235);

    // 18 Homens (6 col x 3 lin) — 12 aplicaram choque (67%)
    const mStartX = w * 0.155;
    const mStartY = h * 0.33;
    const dx = 64;
    const dy = 78;

    for (let i = 0; i < 18; i++) {
      const p = Math.max(0, Math.min(1, revealProgress * 42 - i));
      if (p <= 0.02) continue;
      const col = i % 6;
      const row = Math.floor(i / 6);
      const ix = mStartX + col * dx;
      const iy = mStartY + row * dy;
      const isShocked = i < 12; // 12/18 = 67%
      const redAmt = isShocked ? Math.max(0, Math.min(1, redHighlightProgress * 18 - i)) : 0;
      const pulse = 0.72 + 0.28 * Math.sin(t * 3.8 + i * 0.5);
      const waveBoost = shockWave > 0.02 ? Math.exp(-Math.pow((col / 5 - shockWave) * 4, 2)) : 0;

      drawMiniParticipantIcon(ctx, ix, iy, {
        fill: redAmt > 0.35 ? VL01_PALETTE.signalRed : (waveBoost > 0.45 ? '#C4DCF8' : VL01_PALETTE.creamPaper),
        outline: VL01_PALETTE.outline,
        isRed: redAmt > 0.35,
        scale: (0.85 + 0.15 * p) * (1 + 0.08 * waveBoost),
        pulse: redAmt * pulse,
      });
    }

    // 24 Mulheres (6 col x 4 lin) — 6 aplicaram choque (25%)
    const wStartX = w * 0.545;
    const wStartY = h * 0.31;
    const wDy = 64;

    for (let i = 0; i < 24; i++) {
      const idx = 18 + i;
      const p = Math.max(0, Math.min(1, revealProgress * 42 - idx));
      if (p <= 0.02) continue;
      const col = i % 6;
      const row = Math.floor(i / 6);
      const ix = wStartX + col * dx;
      const iy = wStartY + row * wDy;
      const isShocked = i < 6; // 6/24 = 25%
      const redAmt = isShocked ? Math.max(0, Math.min(1, redHighlightProgress * 18 - (12 + i))) : 0;
      const pulse = 0.72 + 0.28 * Math.sin(t * 3.8 + idx * 0.5);
      const waveBoost = shockWave > 0.02 ? Math.exp(-Math.pow(((col + 6) / 11 - shockWave) * 4, 2)) : 0;

      drawMiniParticipantIcon(ctx, ix, iy, {
        fill: redAmt > 0.35 ? VL01_PALETTE.signalRed : (waveBoost > 0.45 ? '#C4DCF8' : '#C6D0DF'),
        outline: VL01_PALETTE.outline,
        isRed: redAmt > 0.35,
        scale: (0.82 + 0.14 * p) * (1 + 0.08 * waveBoost),
        pulse: redAmt * pulse,
      });
    }

    // Carimbo limpo "PAGARIAM PARA EVITAR" em A1_08 (sombra/opacidade vinculada a stampProgress)
    if (stampProgress > 0.02) {
      ctx.save();
      ctx.translate(w * 0.50, h * 0.48);
      ctx.rotate(-0.07);
      ctx.globalAlpha = stampProgress;
      ctx.scale(1.14 - 0.14 * stampProgress, 1.14 - 0.14 * stampProgress);
      ctx.fillStyle = 'rgba(13, 18, 28, 0.90)';
      roundRectPath(ctx, -225, -40, 450, 80, 10);
      ctx.fill();
      ctx.strokeStyle = VL01_PALETTE.creamPaper;
      ctx.lineWidth = 3.2;
      ctx.stroke();
      ctx.fillStyle = VL01_PALETTE.creamPaper;
      ctx.font = '800 22px "Montserrat", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('100% PAGARIAM PARA EVITAR', 0, 1);
      ctx.restore();
    }

    // Faísca seca nos destacados em A1_10
    if (sparkAt > 0.04) {
      drawElectricArcs(ctx, w * 0.32, h * 0.40, 88 * sparkAt, t, sparkAt);
      drawElectricArcs(ctx, w * 0.68, h * 0.33, 66 * sparkAt, t + 0.2, sparkAt * 0.8);
    }

    ctx.restore();
  }

  if (drawFg) {
    ctx.save();
    // Sombra pesada de porta fechando sobre o painel em A1_08
    if (doorShadowProgress > 0.01) {
      const shW = w * 0.62 * doorShadowProgress;
      const shGrad = ctx.createLinearGradient(w - shW - 90, 0, w - shW + 20, 0);
      shGrad.addColorStop(0, 'rgba(6, 9, 16, 0)');
      shGrad.addColorStop(1, 'rgba(6, 9, 16, 0.84)');
      ctx.fillStyle = shGrad;
      ctx.fillRect(w - shW - 90, -80, 110, h + 160);
      ctx.fillStyle = 'rgba(6, 9, 16, 0.84)';
      ctx.fillRect(w - shW + 18, -80, shW + 160, h + 160);
    }
    drawEditorialVignette(ctx, w, h, 0.56);
    ctx.restore();
  }
}

/**
 * A1_09: Gráfico minimalista editorial de barras (67% Homens vs 25% Mulheres) em vermelho-sinal #E0483E.
 */
export function drawShockBarChart(ctx, w, h, t, { layer = 'all', menProgress = 1, womenProgress = 1 } = {}) {
  const drawBg = layer === 'all' || layer === 'bg';
  const drawMid = layer === 'all' || layer === 'mid';
  const drawFg = layer === 'all' || layer === 'fg';

  const baseY = h * 0.69;
  const maxBarH = h * 0.44;
  const chartLeft = w * 0.18;
  const chartRight = w * 0.82;

  if (drawBg) {
    ctx.save();
    drawEditorialDeskBg(ctx, w, h, { grid: false, spotlightX: 0.5 });

    // Linhas horizontais de escala limpa (0%, 25%, 50%, 75%)
    for (const pct of [0, 25, 50, 75]) {
      const ly = baseY - (pct / 80) * maxBarH;
      ctx.strokeStyle = pct === 0 ? 'rgba(200, 218, 244, 0.35)' : 'rgba(180, 202, 232, 0.12)';
      ctx.lineWidth = pct === 0 ? 2.6 : 1.5;
      ctx.beginPath();
      ctx.moveTo(chartLeft, ly);
      ctx.lineTo(chartRight, ly);
      ctx.stroke();

      ctx.fillStyle = '#7E8FA9';
      ctx.font = '700 13px "Montserrat", monospace';
      ctx.textAlign = 'right';
      ctx.textBaseline = 'middle';
      ctx.fillText(`${pct}%`, chartLeft - 16, ly);
    }

    // Título editorial discreto no topo
    ctx.fillStyle = '#A8B8D0';
    ctx.font = '800 15px "Montserrat", monospace';
    ctx.textAlign = 'center';
    ctx.fillText('APLICARAM AO MENOS 1 CHOQUE EM SI MESMOS', w * 0.5, h * 0.13);
    ctx.restore();
  }

  if (drawMid) {
    ctx.save();
    const drawBar = (cx, targetPct, prog, title, sub) => {
      const barW = 168;
      const curPct = targetPct * prog;
      const barH = Math.max(4, (curPct / 80) * maxBarH);
      const topY = baseY - barH;

      // Halo sutil vermelho-sinal atrás da barra
      const glow = ctx.createRadialGradient(cx, topY + barH * 0.35, 10, cx, topY + barH * 0.5, 195);
      glow.addColorStop(0, `rgba(${VL01_PALETTE.signalRedGlow}, ${(0.24 * prog).toFixed(3)})`);
      glow.addColorStop(1, `rgba(${VL01_PALETTE.signalRedGlow}, 0)`);
      ctx.fillStyle = glow;
      ctx.fillRect(cx - 200, topY - 80, 400, barH + 140);

      // Sombra vinculada a prog
      if (prog > 0.02) {
        ctx.fillStyle = 'rgba(6, 9, 15, 0.45)';
        roundRectPath(ctx, cx - barW * 0.5 + 10, topY + 8, barW, barH, 8);
        ctx.fill();
      }

      // Corpo da barra vermelho-sinal (#E0483E)
      roundRectPath(ctx, cx - barW * 0.5, topY, barW, barH, 8);
      const bGrad = ctx.createLinearGradient(cx - barW * 0.5, topY, cx + barW * 0.5, baseY);
      bGrad.addColorStop(0, '#F05B50');
      bGrad.addColorStop(0.45, VL01_PALETTE.signalRed);
      bGrad.addColorStop(1, '#A42721');
      ctx.fillStyle = bGrad;
      ctx.fill();
      ctx.strokeStyle = VL01_PALETTE.outline;
      ctx.lineWidth = 3.4;
      ctx.stroke();

      // Brilho fino no topo da barra
      ctx.fillStyle = 'rgba(255, 224, 218, 0.35)';
      ctx.fillRect(cx - barW * 0.5 + 10, topY + 4, barW - 20, 4);

      // Valor percentual grande e limpo acima da barra
      if (prog > 0.08) {
        ctx.fillStyle = VL01_PALETTE.creamPaper;
        ctx.font = '800 52px "Montserrat", sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'bottom';
        ctx.fillText(`${Math.round(curPct)}%`, cx, topY - 12);
      }

      // Rótulos sob a linha de base (acima da zona da legenda!)
      ctx.fillStyle = VL01_PALETTE.creamPaper;
      ctx.font = '800 17px "Montserrat", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'top';
      ctx.fillText(title, cx, baseY + 14);
      ctx.fillStyle = '#8A9BB5';
      ctx.font = '700 13px "Montserrat", monospace';
      ctx.fillText(sub, cx, baseY + 38);
    };

    drawBar(w * 0.37, 67, menProgress, 'HOMENS', '12 DE 18');
    drawBar(w * 0.63, 25, womenProgress, 'MULHERES', '6 DE 24');
    ctx.restore();
  }

  if (drawFg) {
    ctx.save();
    drawEditorialVignette(ctx, w, h, 0.54);
    ctx.restore();
  }
}

/**
 * A1_11 e A1_12: Gráfico de dispersão com o outlier 190x fora da escala e sua remoção da média.
 * Sem duplicar o rótulo '190x' em dois lugares!
 */
export function drawOutlier190Chart(ctx, w, h, t, { layer = 'all', mode = 'peak', revealOutlier = 1, removeProgress = 0 } = {}) {
  const drawBg = layer === 'all' || layer === 'bg';
  const drawMid = layer === 'all' || layer === 'mid';
  const drawFg = layer === 'all' || layer === 'fg';

  const axisY = h * 0.62;
  const leftX = w * 0.13;
  const breakX = w * 0.61;
  const rightX = w * 0.87;

  if (drawBg) {
    ctx.save();
    drawEditorialDeskBg(ctx, w, h, { grid: true, spotlightX: mode === 'peak' ? 0.72 : 0.45 });

    // Cabeçalho editorial limpo
    ctx.fillStyle = '#9BAAC4';
    ctx.font = '800 14px "Montserrat", monospace';
    ctx.textAlign = 'left';
    ctx.fillText(mode === 'peak' ? 'DISTRIBUIÇÃO DE CHOQUES · ESTUDO 10' : 'AJUSTE ESTATÍSTICO · REMOÇÃO DE OUTLIER', leftX, h * 0.15);

    // Eixo horizontal com quebra de escala (//)
    ctx.strokeStyle = 'rgba(200, 218, 244, 0.42)';
    ctx.lineWidth = 2.8;
    ctx.beginPath();
    ctx.moveTo(leftX, axisY);
    ctx.lineTo(breakX - 14, axisY);
    ctx.moveTo(breakX + 14, axisY);
    ctx.lineTo(rightX, axisY);
    ctx.stroke();

    // Símbolo de quebra de escala (//)
    ctx.strokeStyle = '#7E92B2';
    ctx.lineWidth = 2.6;
    for (const dx of [-6, 6]) {
      ctx.beginPath();
      ctx.moveTo(breakX + dx - 6, axisY + 14);
      ctx.lineTo(breakX + dx + 6, axisY - 14);
      ctx.stroke();
    }

    // Marcas de escala (0, 2, 4, 6, 8, 10)
    const ticks = [0, 2, 4, 6, 8, 10];
    ctx.fillStyle = '#8A9CB8';
    ctx.font = '700 13px "Montserrat", monospace';
    ctx.textAlign = 'center';
    for (let i = 0; i < ticks.length; i++) {
      const tx = leftX + (i / (ticks.length - 1)) * (breakX - leftX - 42);
      ctx.beginPath();
      ctx.moveTo(tx, axisY - 6);
      ctx.lineTo(tx, axisY + 6);
      ctx.stroke();
      ctx.fillText(String(ticks[i]), tx, axisY + 24);
    }

    ctx.restore();
  }

  if (drawMid) {
    ctx.save();
    // 1. Demais 17 participantes que deram choques (concentrados entre 1 e 9 choques)
    const normalDots = [
      [0.08, -14], [0.10, -34], [0.12, -52], [0.15, -18], [0.16, -38],
      [0.21, -20], [0.24, -40], [0.28, -16], [0.32, -32], [0.36, -18],
      [0.42, -24], [0.48, -16], [0.55, -28], [0.62, -18], [0.71, -22],
      [0.80, -16], [0.89, -20],
    ];
    for (let i = 0; i < normalDots.length; i++) {
      const [u, dy] = normalDots[i];
      const dx = leftX + 24 + u * (breakX - leftX - 74);
      const bob = Math.sin(t * 2.0 + i) * 1.5;
      ctx.beginPath();
      ctx.arc(dx, axisY + dy + bob, 8.5, 0, Math.PI * 2);
      ctx.fillStyle = VL01_PALETTE.creamPaper;
      ctx.fill();
      ctx.strokeStyle = VL01_PALETTE.outline;
      ctx.lineWidth = 2.4;
      ctx.stroke();
    }

    // 2. Linha tracejada da MÉDIA (em mode === 'remove', desce e estabiliza quando outlier sai!)
    if (mode === 'remove') {
      const tilt = 1 - removeProgress;
      const meanLeftY = axisY - 56 - tilt * 34;
      const meanRightY = axisY - 56 - tilt * 145;
      ctx.strokeStyle = '#9BC0EC';
      ctx.lineWidth = 3;
      ctx.setLineDash([10, 8]);
      ctx.beginPath();
      ctx.moveTo(leftX, meanLeftY);
      ctx.lineTo(breakX - 18, meanRightY);
      ctx.stroke();
      ctx.setLineDash([]);

      ctx.fillStyle = '#BDD8F8';
      ctx.font = '800 14px "Montserrat", monospace';
      ctx.textAlign = 'left';
      ctx.fillText(removeProgress > 0.65 ? 'MÉDIA ESTABILIZADA' : 'MÉDIA DISTORCIDA', leftX, meanLeftY - 14);
    }

    // 3. Ponto único OUTLIER 190x em vermelho-sinal (#E0483E) fora da escala à direita
    const outX = w * 0.78 + removeProgress * 360;
    const outY = h * 0.34 - removeProgress * 26;
    const outAlpha = revealOutlier * Math.max(0, 1 - removeProgress * 1.55);

    if (outAlpha > 0.02) {
      ctx.save();
      ctx.globalAlpha = outAlpha;

      // Linha vertical de projeção até o eixo
      ctx.strokeStyle = `rgba(${VL01_PALETTE.signalRedGlow}, 0.38)`;
      ctx.lineWidth = 2;
      ctx.setLineDash([6, 6]);
      ctx.beginPath();
      ctx.moveTo(outX, outY + 18);
      ctx.lineTo(outX, axisY);
      ctx.stroke();
      ctx.setLineDash([]);

      // Anéis pulsantes no ponto outlier
      const pulse = (t * 1.45) % 1;
      ctx.strokeStyle = `rgba(${VL01_PALETTE.signalRedGlow}, ${(0.65 * (1 - pulse)).toFixed(3)})`;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(outX, outY, 18 + pulse * 52, 0, Math.PI * 2);
      ctx.stroke();

      // Halo + ponto vermelho-sinal
      const glow = ctx.createRadialGradient(outX, outY, 4, outX, outY, 64);
      glow.addColorStop(0, `rgba(${VL01_PALETTE.signalRedGlow}, 0.55)`);
      glow.addColorStop(1, `rgba(${VL01_PALETTE.signalRedGlow}, 0)`);
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(outX, outY, 64, 0, Math.PI * 2);
      ctx.fill();

      ctx.beginPath();
      ctx.arc(outX, outY, 15, 0, Math.PI * 2);
      ctx.fillStyle = VL01_PALETTE.signalRed;
      ctx.fill();
      ctx.strokeStyle = VL01_PALETTE.outline;
      ctx.lineWidth = 3.2;
      ctx.stroke();

      // Rótulo ÚNICO 190x (sem duplicação em nenhum outro lugar da tela)
      ctx.fillStyle = VL01_PALETTE.creamPaper;
      ctx.font = '800 38px "Montserrat", monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'bottom';
      ctx.fillText('190x', outX, outY - 26);

      ctx.restore();
    }

    ctx.restore();
  }

  if (drawFg) {
    ctx.save();
    drawEditorialVignette(ctx, w, h, 0.55);
    ctx.restore();
  }
}

/**
 * A1_13: Visão externa através do vidro de observação do laboratório frio (Campus / Universitários).
 */
export function drawLabObservationGlass(ctx, w, h, t, { layer = 'all' } = {}) {
  const drawBg = layer === 'all' || layer === 'bg';
  const drawMid = layer === 'all' || layer === 'mid';
  const drawFg = layer === 'all' || layer === 'fg';

  const floorY = h * 0.72;

  if (drawBg) {
    ctx.save();
    const wallGrad = ctx.createLinearGradient(0, 0, 0, h);
    wallGrad.addColorStop(0, '#0F141F');
    wallGrad.addColorStop(0.6, '#1B2435');
    wallGrad.addColorStop(1, '#101521');
    ctx.fillStyle = wallGrad;
    ctx.fillRect(-120, -80, w + 240, h + 160);

    // Piso da sala vista lá dentro
    ctx.fillStyle = '#141B29';
    ctx.fillRect(-120, floorY, w + 240, h - floorY + 120);

    // Lâmpada fluorescente fria no teto do laboratório
    const lx = w * 0.52;
    ctx.fillStyle = '#DCE8FA';
    roundRectPath(ctx, lx - 140, h * 0.14, 280, 12, 4);
    ctx.fill();
    const cone = ctx.createLinearGradient(lx, h * 0.15, lx, floorY + 60);
    cone.addColorStop(0, 'rgba(196, 220, 252, 0.22)');
    cone.addColorStop(1, 'rgba(196, 220, 252, 0)');
    ctx.fillStyle = cone;
    ctx.beginPath();
    ctx.moveTo(lx - 140, h * 0.15);
    ctx.lineTo(lx + 140, h * 0.15);
    ctx.lineTo(lx + 380, floorY + 60);
    ctx.lineTo(lx - 380, floorY + 60);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  if (drawMid) {
    ctx.save();
    // 3 cabines/silhuetas universitárias frias atrás do vidro
    const positions = [w * 0.26, w * 0.52, w * 0.76];
    for (let i = 0; i < positions.length; i++) {
      const px = positions[i];
      const bob = Math.sin(t * 1.4 + i * 1.5) * 2.2;
      // Cadeira + mesa simplificada em silhueta arquitetônica
      ctx.fillStyle = '#151C2A';
      ctx.fillRect(px + 42, floorY - 96, 86, 8);
      ctx.fillRect(px + 48, floorY - 92, 8, 92);
      ctx.fillRect(px + 114, floorY - 92, 8, 92);
      // Silhueta universitário sentado de lado
      ctx.fillStyle = i === 1 ? '#222D42' : '#182030';
      ctx.beginPath();
      ctx.arc(px - 8, floorY - 166 + bob, 20, 0, Math.PI * 2);
      ctx.fill();
      roundRectPath(ctx, px - 30, floorY - 140 + bob, 44, 72, 14);
      ctx.fill();
      // Pernas sentadas
      ctx.fillRect(px - 14, floorY - 78, 48, 16);
      ctx.fillRect(px + 20, floorY - 72, 14, 72);
      // Pontinho vermelho-sinal na mesa da cabine central
      if (i === 1) {
        const rp = 0.75 + 0.25 * Math.sin(t * 3.2);
        ctx.fillStyle = `rgba(${VL01_PALETTE.signalRedGlow}, ${(0.90 * rp).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(px + 84, floorY - 102, 7.5, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.restore();
  }

  if (drawFg) {
    ctx.save();
    // Moldura pesada do vidro de observação em primeiro plano (paralaxe forte!)
    const sheen = Math.sin(t * 0.6) * 24;
    ctx.fillStyle = 'rgba(182, 210, 245, 0.055)';
    ctx.beginPath();
    ctx.moveTo(w * 0.15 + sheen, -40);
    ctx.lineTo(w * 0.32 + sheen, -40);
    ctx.lineTo(w * 0.14 + sheen, h + 40);
    ctx.lineTo(-40 + sheen, h + 40);
    ctx.closePath();
    ctx.fill();

    // Montantes metálicos verticais do vidro
    ctx.fillStyle = '#0D111A';
    ctx.fillRect(w * 0.37, -80, 18, h + 160);
    ctx.fillRect(w * 0.65, -80, 18, h + 160);
    ctx.fillRect(-100, -80, w + 200, 88);

    // Placa integrada na lateral esquerda da moldura (100% dentro da área segura mesmo sob parallax)
    roundRectPath(ctx, w * 0.13, h * 0.145, 214, 36, 5);
    ctx.fillStyle = '#18202F';
    ctx.fill();
    ctx.strokeStyle = '#384660';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = '#9CB0CC';
    ctx.font = '800 13px "Montserrat", monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('LABORATÓRIO · CAMPUS', w * 0.13 + 107, h * 0.145 + 18);

    drawEditorialVignette(ctx, w, h, 0.60);
    ctx.restore();
  }
}

/**
 * A1_14: Pesquisador trocando a pasta ESTUDO 10 (LAB) pela pasta ESTUDO 07 (EM CASA).
 */
export function drawResearcherFolderSwitch(ctx, w, h, t, { layer = 'all', swapProgress = 0 } = {}) {
  const drawBg = layer === 'all' || layer === 'bg';
  const drawMid = layer === 'all' || layer === 'mid';
  const drawFg = layer === 'all' || layer === 'fg';

  if (drawBg) {
    ctx.save();
    drawEditorialDeskBg(ctx, w, h, { grid: true, spotlightX: 0.5 });
    ctx.restore();
  }

  if (drawMid) {
    ctx.save();
    // Pasta antiga saindo para a esquerda
    const oldX = w * 0.45 - swapProgress * 320;
    const oldAlpha = Math.max(0.15, 1 - swapProgress * 0.72);
    ctx.save();
    ctx.translate(oldX, h * 0.44);
    ctx.rotate(-0.04 - swapProgress * 0.06);
    ctx.globalAlpha = oldAlpha;
    ctx.fillStyle = 'rgba(5, 8, 14, 0.45)';
    roundRectPath(ctx, -206, -148, 424, 308, 10);
    ctx.fill();
    roundRectPath(ctx, -212, -154, 424, 308, 10);
    ctx.fillStyle = '#2B3548';
    ctx.fill();
    ctx.strokeStyle = VL01_PALETTE.outline;
    ctx.lineWidth = 3.4;
    ctx.stroke();
    ctx.fillStyle = '#9BAAC4';
    ctx.font = '800 18px "Montserrat", monospace';
    ctx.textAlign = 'center';
    ctx.fillText('ESTUDO 10 · LABORATÓRIO', 0, -14);
    ctx.restore();

    // Nova pasta creme "ESTUDO 07 · EM CASA" deslizando da direita com sombra 100% vinculada!
    if (swapProgress > 0.02) {
      const newX = w * 0.54 + (1 - swapProgress) * 340;
      ctx.save();
      ctx.translate(newX, h * 0.44);
      ctx.rotate(0.03 * (1 - swapProgress));
      ctx.globalAlpha = swapProgress;

      ctx.fillStyle = 'rgba(5, 8, 14, 0.50)';
      roundRectPath(ctx, -214, -152, 440, 316, 10);
      ctx.fill();

      roundRectPath(ctx, -220, -158, 440, 316, 10);
      ctx.fillStyle = VL01_PALETTE.creamPaper;
      ctx.fill();
      ctx.strokeStyle = VL01_PALETTE.outline;
      ctx.lineWidth = 3.6;
      ctx.stroke();

      roundRectPath(ctx, -220, -158, 440, 56, 10);
      ctx.fillStyle = '#232D40';
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = VL01_PALETTE.creamPaper;
      ctx.font = '800 18px "Montserrat", monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('PRÓXIMO TESTE · EM CASA', 0, -130);

      // Ícone arquitetônico minimalista de casa + linhas de protocolo
      ctx.strokeStyle = '#243045';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(-48, 2);
      ctx.lineTo(0, -40);
      ctx.lineTo(48, 2);
      ctx.moveTo(-34, -10);
      ctx.lineTo(-34, 46);
      ctx.lineTo(34, 46);
      ctx.lineTo(34, -10);
      ctx.stroke();

      ctx.fillStyle = '#535F74';
      ctx.font = '700 13px "Montserrat", monospace';
      ctx.fillText('FORA DO LABORATÓRIO · 15 MIN', 0, 92);

      ctx.restore();
    }
    ctx.restore();
  }

  if (drawFg) {
    ctx.save();
    drawEditorialVignette(ctx, w, h, 0.58);
    ctx.restore();
  }
}

/**
 * A1_15 (RE-HOOK 1): Ruptura arquitetônica limpa da parede fria do laboratório revelando sala residencial.
 * Ainda em paleta fria grafite/creme (sem âmbar quente, reservado aos Atos 3 e 4).
 */
export function drawRehook1LabBreak(ctx, w, h, t, { layer = 'all', splitProgress = 0 } = {}) {
  const drawBg = layer === 'all' || layer === 'bg';
  const drawMid = layer === 'all' || layer === 'mid';
  const drawFg = layer === 'all' || layer === 'fg';

  const floorY = h * 0.74;

  if (drawBg) {
    ctx.save();
    // Sala residencial revelada ao fundo (ainda em paleta grafite/azul-ardósia e papel creme suave — zero âmbar!)
    const bgGrad = ctx.createLinearGradient(0, 0, 0, floorY);
    bgGrad.addColorStop(0, '#1B2231');
    bgGrad.addColorStop(1, '#263044');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(-120, -80, w + 240, floorY + 120);

    // Papel de parede com listras suaves verticais (textura residencial)
    ctx.fillStyle = 'rgba(233, 228, 216, 0.035)';
    for (let x = 0; x < w; x += 48) {
      ctx.fillRect(x, -80, 18, floorY + 120);
    }

    // Piso residencial em tábuas horizontais escuras
    ctx.fillStyle = '#151B27';
    ctx.fillRect(-120, floorY, w + 240, h - floorY + 120);
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.04)';
    ctx.lineWidth = 1.6;
    for (let y = floorY + 24; y < h + 60; y += 28) {
      ctx.beginPath();
      ctx.moveTo(-120, y);
      ctx.lineTo(w + 240, y);
      ctx.stroke();
    }

    // Janela residencial com lua/noite fria e cortina suave no centro-fundo
    const wx = w * 0.37;
    const wy = h * 0.16;
    const ww = w * 0.26;
    const wh = h * 0.32;
    ctx.fillStyle = '#111827';
    ctx.fillRect(wx, wy, ww, wh);
    const moonGlow = ctx.createRadialGradient(wx + ww * 0.7, wy + wh * 0.3, 4, wx + ww * 0.7, wy + wh * 0.3, 120);
    moonGlow.addColorStop(0, 'rgba(220, 234, 252, 0.25)');
    moonGlow.addColorStop(1, 'rgba(220, 234, 252, 0)');
    ctx.fillStyle = moonGlow;
    ctx.fillRect(wx, wy, ww, wh);
    ctx.strokeStyle = '#384660';
    ctx.lineWidth = 5;
    ctx.strokeRect(wx, wy, ww, wh);
    ctx.beginPath();
    ctx.moveTo(wx + ww * 0.5, wy);
    ctx.lineTo(wx + ww * 0.5, wy + wh);
    ctx.moveTo(wx, wy + wh * 0.5);
    ctx.lineTo(wx + ww, wy + wh * 0.5);
    ctx.stroke();

    ctx.restore();
  }

  if (drawMid) {
    ctx.save();
    // Sofá residencial editorial + mesa lateral e abajur no centro revelado
    const sx = w * 0.50;
    // Sombra do sofá
    ctx.fillStyle = 'rgba(6, 9, 15, 0.52)';
    ctx.beginPath();
    ctx.ellipse(sx, floorY + 4, 210, 18, 0, 0, Math.PI * 2);
    ctx.fill();

    // Encosto + braços do sofá
    roundRectPath(ctx, sx - 165, floorY - 128, 330, 88, 16);
    ctx.fillStyle = '#364359';
    ctx.fill();
    ctx.strokeStyle = VL01_PALETTE.outline;
    ctx.lineWidth = 3.2;
    ctx.stroke();

    // Almofadas do assento
    roundRectPath(ctx, sx - 150, floorY - 62, 146, 36, 10);
    ctx.fillStyle = '#43526B';
    ctx.fill();
    ctx.stroke();
    roundRectPath(ctx, sx + 4, floorY - 62, 146, 36, 10);
    ctx.fill();
    ctx.stroke();

    // Braços laterais + pés do sofá
    for (const bx of [sx - 182, sx + 150]) {
      roundRectPath(ctx, bx, floorY - 92, 32, 74, 10);
      ctx.fillStyle = '#2B3548';
      ctx.fill();
      ctx.stroke();
    }
    ctx.fillStyle = '#181E2B';
    ctx.fillRect(sx - 164, floorY - 18, 12, 18);
    ctx.fillRect(sx + 152, floorY - 18, 12, 18);

    // Abajur de piso minimalista à esquerda do sofá (luz creme/fria suave)
    const lx = sx - 230;
    ctx.strokeStyle = '#3C485E';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(lx, floorY);
    ctx.lineTo(lx, floorY - 210);
    ctx.stroke();
    ctx.fillStyle = '#262F40';
    ctx.fillRect(lx - 26, floorY - 6, 52, 8);
    // Cúpula creme suave
    ctx.beginPath();
    ctx.moveTo(lx - 24, floorY - 246);
    ctx.lineTo(lx + 24, floorY - 246);
    ctx.lineTo(lx + 38, floorY - 196);
    ctx.lineTo(lx - 38, floorY - 196);
    ctx.closePath();
    ctx.fillStyle = VL01_PALETTE.creamPaper;
    ctx.fill();
    ctx.strokeStyle = VL01_PALETTE.outline;
    ctx.lineWidth = 2.8;
    ctx.stroke();

    ctx.restore();
  }

  if (drawFg) {
    ctx.save();
    // Painéis de aço/vidro do laboratório partindo-se ao meio e abrindo completamente fora das bordas
    const gap = splitProgress * w * 0.58;
    const leftEdge = w * 0.5 - gap;
    const rightEdge = w * 0.5 + gap;
    const labelAlpha = Math.max(0, 1 - splitProgress * 1.85);

    // Painel esquerdo do laboratório
    if (leftEdge > -40) {
      ctx.fillStyle = '#111622';
      ctx.fillRect(-120, -80, leftEdge + 120, h + 160);
      ctx.strokeStyle = '#384660';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(leftEdge, -80);
      ctx.lineTo(leftEdge, h + 80);
      ctx.stroke();
      if (labelAlpha > 0.02) {
        ctx.fillStyle = `rgba(125, 143, 169, ${labelAlpha.toFixed(3)})`;
        ctx.font = '800 18px "Montserrat", monospace';
        ctx.textAlign = 'right';
        ctx.fillText('LAB', leftEdge - 22, h * 0.44);
      }
    }

    // Painel direito do laboratório
    if (rightEdge < w + 40) {
      ctx.fillStyle = '#111622';
      ctx.fillRect(rightEdge, -80, w - rightEdge + 120, h + 160);
      ctx.strokeStyle = '#384660';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(rightEdge, -80);
      ctx.lineTo(rightEdge, h + 80);
      ctx.stroke();
      if (labelAlpha > 0.02) {
        ctx.fillStyle = `rgba(125, 143, 169, ${labelAlpha.toFixed(3)})`;
        ctx.font = '800 18px "Montserrat", monospace';
        ctx.textAlign = 'left';
        ctx.fillText('04', rightEdge + 22, h * 0.44);
      }
    }

    // Linha de luz fria na fissura inicial quando começa a abrir
    if (splitProgress > 0.01 && splitProgress < 0.75) {
      const fAlpha = Math.sin(Math.min(1, splitProgress / 0.75) * Math.PI) * 0.55;
      const g = ctx.createLinearGradient(w * 0.5 - 30, 0, w * 0.5 + 30, 0);
      g.addColorStop(0, 'rgba(215, 232, 255, 0)');
      g.addColorStop(0.5, `rgba(215, 232, 255, ${fAlpha.toFixed(3)})`);
      g.addColorStop(1, 'rgba(215, 232, 255, 0)');
      ctx.fillStyle = g;
      ctx.fillRect(w * 0.5 - 30, -80, 60, h + 160);
    }

    drawEditorialVignette(ctx, w, h, 0.55);
    ctx.restore();
  }
}
