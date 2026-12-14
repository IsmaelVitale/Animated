/**
 * library/props/story-props.js
 * Props narrativos reutilizáveis construídos para o piloto "Rua das Palmeiras"
 * e prontos para reaproveitamento em futuros Shorts:
 * - Cadeira de praia listrada (aberta, dobrada ou close do assento com ultrassom)
 * - Folha seca caindo com nervura
 * - Placa de regra do bairro (sol / linha / X vermelho na sombra)
 * - Foto de ultrassom (polaroid escura com silhueta delicada)
 * - Calendário de parede ("DEZEMBRO" com círculo vermelho animado)
 * - Folha de exame médico
 */

import { sampleCurve } from '../../engine/core/easing.js';
import { roundRectPath } from '../../engine/postfx/masks-and-lights.js';

const OUTLINE = '#262930';

/**
 * Cadeira de praia listrada azul e branca (ancorada na base em x, y).
 */
export function drawBeachChair(ctx, x, y, scale = 1.0, opts = {}) {
  const {
    stripeColor = '#3E7EC7',
    stripeAlt = '#F5F7FA',
    frameColor = '#C7D0DC',
    facing = 1,
    folded = false,
    showUltrasound = false,
  } = opts;

  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale * facing, scale);
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  if (folded) {
    // Cadeira dobrada para carregar debaixo do braço
    roundRectPath(ctx, -44, -22, 88, 44, 10);
    ctx.fillStyle = stripeColor;
    ctx.fill();
    ctx.fillStyle = stripeAlt;
    ctx.fillRect(-38, -8, 76, 10);
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 3.5;
    roundRectPath(ctx, -44, -22, 88, 44, 10);
    ctx.stroke();
    // Tubos de alumínio nas pontas
    ctx.strokeStyle = frameColor;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(-48, -22);
    ctx.lineTo(48, -22);
    ctx.moveTo(-48, 22);
    ctx.lineTo(48, 22);
    ctx.stroke();
    ctx.restore();
    return;
  }

  // Sombra no chão
  ctx.fillStyle = 'rgba(15, 20, 32, 0.25)';
  ctx.beginPath();
  ctx.ellipse(0, 4, 68, 12, 0, 0, Math.PI * 2);
  ctx.fill();

  // Pernas traseiras e dianteiras de alumínio em X
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 11;
  ctx.beginPath();
  ctx.moveTo(-46, 0);
  ctx.lineTo(28, -68);
  ctx.moveTo(48, 0);
  ctx.lineTo(-32, -68);
  ctx.stroke();

  ctx.strokeStyle = frameColor;
  ctx.lineWidth = 5.5;
  ctx.stroke();

  // Encosto inclinado listrado
  ctx.save();
  ctx.translate(-34, -64);
  ctx.rotate(-0.28);
  roundRectPath(ctx, -12, -96, 28, 100, 9);
  ctx.fillStyle = stripeColor;
  ctx.fill();
  ctx.save();
  ctx.clip();
  ctx.fillStyle = stripeAlt;
  for (let sy = -88; sy < 0; sy += 22) {
    ctx.fillRect(-14, sy, 32, 10);
  }
  ctx.restore();
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 3.6;
  roundRectPath(ctx, -12, -96, 28, 100, 9);
  ctx.stroke();
  ctx.restore();

  // Assento listrado
  roundRectPath(ctx, -38, -72, 92, 22, 9);
  ctx.fillStyle = stripeColor;
  ctx.fill();
  ctx.save();
  ctx.clip();
  ctx.fillStyle = stripeAlt;
  for (let sx = -26; sx < 54; sx += 22) {
    ctx.fillRect(sx, -74, 10, 26);
  }
  ctx.restore();
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 3.6;
  roundRectPath(ctx, -38, -72, 92, 22, 9);
  ctx.stroke();

  // Apoio de braço
  roundRectPath(ctx, -40, -96, 86, 12, 6);
  ctx.fillStyle = '#E5ECF4';
  ctx.fill();
  ctx.stroke();

  if (showUltrasound) {
    drawUltrasoundPhoto(ctx, 14, -79, 0.21, -0.14);
  }

  ctx.restore();
}

/**
 * Folha seca estilizada com nervura central (Cena 4).
 */
export function drawFallingLeaf(ctx, x, y, scale = 1.0, rotation = 0, { color = '#D9863B' } = {}) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rotation);
  ctx.scale(scale, scale);
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  // Limbo da folha
  ctx.beginPath();
  ctx.moveTo(-36, 0);
  ctx.quadraticCurveTo(-4, -28, 38, 0);
  ctx.quadraticCurveTo(-4, 28, -36, 0);
  ctx.closePath();
  ctx.fillStyle = color;
  ctx.fill();
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 3.6;
  ctx.stroke();

  // Cabo + nervura central
  ctx.beginPath();
  ctx.moveTo(-50, 2);
  ctx.lineTo(30, 0);
  ctx.moveTo(-10, 0);
  ctx.lineTo(2, -10);
  ctx.moveTo(4, 0);
  ctx.lineTo(14, 9);
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 2.6;
  ctx.stroke();

  ctx.restore();
}

/**
 * Placa metálica de regra do bairro (sol | linha | X vermelho na sombra).
 */
export function drawShadowRuleSign(ctx, x, y, scale = 1.0, localT = 1.0) {
  const pop = sampleCurve('popSubtle', Math.min(1, Math.max(0, localT / 0.3))).value;

  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  // Poste metálico
  ctx.fillStyle = '#7B8494';
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 4;
  ctx.fillRect(-12, 0, 24, 480);
  ctx.strokeRect(-12, 0, 24, 480);

  // Chapa principal com popSubtle
  ctx.save();
  ctx.scale(pop, pop);

  const pw = 330;
  const ph = 240;
  roundRectPath(ctx, -pw * 0.5, -ph * 0.5, pw, ph, 18);
  ctx.fillStyle = '#F7F8FA';
  ctx.fill();
  ctx.lineWidth = 6;
  ctx.stroke();

  // Lado esquerdo da placa (Sol)
  roundRectPath(ctx, -pw * 0.5 + 14, -ph * 0.5 + 14, pw * 0.5 - 18, ph - 74, 10);
  ctx.fillStyle = '#FDE9A8';
  ctx.fill();

  // Sol estilizado
  ctx.beginPath();
  ctx.arc(-pw * 0.25, -24, 34, 0, Math.PI * 2);
  ctx.fillStyle = '#F5C432';
  ctx.fill();
  ctx.lineWidth = 3.5;
  ctx.stroke();

  // Lado direito da placa (Sombra azul)
  roundRectPath(ctx, 4, -ph * 0.5 + 14, pw * 0.5 - 18, ph - 74, 10);
  ctx.fillStyle = '#2B467C';
  ctx.fill();

  // X vermelho grande sobre o lado da sombra
  ctx.strokeStyle = '#E03E36';
  ctx.lineWidth = 14;
  ctx.beginPath();
  ctx.moveTo(40, -64);
  ctx.lineTo(122, 18);
  ctx.moveTo(122, -64);
  ctx.lineTo(40, 18);
  ctx.stroke();

  // Linha divisória central
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(0, -ph * 0.5 + 12);
  ctx.lineTo(0, ph * 0.5 - 58);
  ctx.stroke();

  // Faixa de texto inferior
  ctx.fillStyle = '#262930';
  ctx.font = '800 22px "Montserrat", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('EVITE A SOMBRA ÀS 18H', 0, ph * 0.5 - 28);

  ctx.restore();
  ctx.restore();
}

/**
 * Foto de ultrassom em moldura polaroid (usada na Cena 7 e no plot twist final da Cena 12).
 */
export function drawUltrasoundPhoto(ctx, x, y, scale = 1.0, rotation = 0) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rotation);
  ctx.scale(scale, scale);
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  // Sombra suave da foto
  ctx.fillStyle = 'rgba(10, 14, 24, 0.30)';
  roundRectPath(ctx, -98, -112, 208, 242, 10);
  ctx.fill();

  // Moldura branca polaroid
  roundRectPath(ctx, -104, -120, 208, 242, 10);
  ctx.fillStyle = '#F7F6F0';
  ctx.fill();
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 4;
  ctx.stroke();

  // Tela escura do ultrassom
  ctx.fillStyle = '#1B222E';
  ctx.fillRect(-86, -102, 172, 158);
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 3;
  ctx.strokeRect(-86, -102, 172, 158);

  // Feixe cônico característico do exame
  const cone = ctx.createRadialGradient(0, -96, 12, 0, -24, 130);
  cone.addColorStop(0, 'rgba(170, 205, 232, 0.35)');
  cone.addColorStop(1, 'rgba(60, 82, 112, 0.08)');
  ctx.fillStyle = cone;
  ctx.beginPath();
  ctx.moveTo(0, -100);
  ctx.lineTo(-82, 52);
  ctx.lineTo(82, 52);
  ctx.closePath();
  ctx.fill();

  // Silhueta delicada e emocionante do bebê (cabeça + corpinho curvado)
  ctx.fillStyle = 'rgba(218, 232, 245, 0.86)';
  ctx.beginPath();
  ctx.arc(-18, -28, 22, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(16, -8, 28, 18, 0.45, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(-2, 14, 10, 0, Math.PI * 2);
  ctx.fill();

  // Pequeno coração vermelho manuscrito na borda inferior da polaroid
  ctx.fillStyle = '#E24C3B';
  ctx.beginPath();
  ctx.moveTo(0, 96);
  ctx.bezierCurveTo(-16, 82, -16, 68, 0, 77);
  ctx.bezierCurveTo(16, 68, 16, 82, 0, 96);
  ctx.fill();

  // Linhas técnicas sutis no topo do exame
  ctx.fillStyle = 'rgba(210, 226, 240, 0.55)';
  ctx.fillRect(-76, -92, 34, 4);
  ctx.fillRect(46, -92, 28, 4);

  ctx.restore();
}

/**
 * Calendário de parede (ex 1 style) com mês DEZEMBRO e círculo vermelho animado.
 */
export function drawWallCalendar(ctx, x, y, scale = 1.0, circleProgress = 1.0, { month = 'DEZEMBRO', highlightDay = 22 } = {}) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  // Fio pendurando no prego
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.moveTo(-70, -140);
  ctx.lineTo(0, -190);
  ctx.lineTo(70, -140);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(0, -190, 6, 0, Math.PI * 2);
  ctx.fillStyle = OUTLINE;
  ctx.fill();

  // Corpo do calendário
  roundRectPath(ctx, -135, -140, 270, 280, 14);
  ctx.fillStyle = '#FFFFFF';
  ctx.fill();
  ctx.lineWidth = 4.5;
  ctx.stroke();

  // Cabeçalho vermelho
  ctx.save();
  roundRectPath(ctx, -135, -140, 270, 280, 14);
  ctx.clip();
  ctx.fillStyle = '#DF4B3C';
  ctx.fillRect(-135, -140, 270, 68);
  ctx.restore();

  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(-135, -72);
  ctx.lineTo(135, -72);
  ctx.stroke();

  ctx.fillStyle = '#FFFFFF';
  ctx.font = '800 30px "Montserrat", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(month, 0, -104);

  // Grade dos dias
  ctx.font = '700 18px "Montserrat", sans-serif';
  let hlX = 0;
  let hlY = 0;
  for (let d = 1; d <= 31; d++) {
    const col = (d - 1) % 7;
    const row = Math.floor((d - 1) / 7);
    const dx = -102 + col * 34;
    const dy = -42 + row * 36;
    ctx.fillStyle = d === highlightDay ? '#D93B30' : '#3C4250';
    ctx.fillText(String(d), dx, dy);
    if (d === highlightDay) {
      hlX = dx;
      hlY = dy;
    }
  }

  // Círculo vermelho animado em volta do dia do nascimento da neta
  if (circleProgress > 0.01) {
    const p = Math.min(1, circleProgress);
    ctx.strokeStyle = '#E03B32';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(hlX, hlY, 17, -Math.PI * 0.6, -Math.PI * 0.6 + p * Math.PI * 2.1);
    ctx.stroke();
  }

  ctx.restore();
}

/**
 * Folha branca de exame médico (Cena 6).
 */
export function drawMedicalPaper(ctx, x, y, scale = 1.0, rotation = 0) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rotation);
  ctx.scale(scale, scale);

  roundRectPath(ctx, -56, -72, 112, 144, 6);
  ctx.fillStyle = '#FAFBFD';
  ctx.fill();
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 3.5;
  ctx.stroke();

  // Cruz médica azul discreta no topo
  ctx.fillStyle = '#4C8AD6';
  ctx.fillRect(-38, -56, 16, 5);
  ctx.fillRect(-32.5, -61.5, 5, 16);

  // Linhas de texto do exame
  ctx.strokeStyle = '#9BA4B5';
  ctx.lineWidth = 3.5;
  ctx.lineCap = 'round';
  for (let ly = -30; ly <= 44; ly += 16) {
    ctx.beginPath();
    ctx.moveTo(-38, ly);
    ctx.lineTo(ly === 44 ? 10 : 38, ly);
    ctx.stroke();
  }
  ctx.restore();
}
