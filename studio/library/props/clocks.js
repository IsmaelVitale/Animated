/**
 * library/props/clocks.js
 * Relógios analógicos 2D parametrizados com suporte a timeScale real
 * e travamento mecânico com tremor (para Cena 2 e Cena 11 da Rua das Palmeiras + futuros vídeos).
 */

import { resolveEntityTime } from '../../engine/core/timeline.js';
import { shakeDecay } from '../../engine/core/easing.js';
import { roundRectPath } from '../../engine/postfx/masks-and-lights.js';

const OUTLINE = '#262930';

/**
 * Desenha close lateral de um pulso/braço usando relógio analógico.
 * O ponteiro dos segundos respeita `timeScale` (aceita número ou segmentos animados!).
 */
export function drawWristwatch(ctx, x, y, scale, t, opts = {}) {
  const {
    timeScale = 1.0,
    skinColor = '#EBC098',
    sleeveColor = '#4C74A8',
    strapColor = '#5E4230',
    bezelColor = '#D9B65A',
    initialHour = 16.5, // 16:30
  } = opts;

  const { localTime } = resolveEntityTime(t, timeScale);

  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  // Antebraço + manga entrando pela esquerda
  roundRectPath(ctx, -460, -74, 310, 148, 22);
  ctx.fillStyle = sleeveColor;
  ctx.fill();
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 4.5;
  ctx.stroke();

  // Pulso e mão entrando pela direita
  roundRectPath(ctx, -180, -64, 420, 128, 56);
  ctx.fillStyle = skinColor;
  ctx.fill();
  ctx.stroke();

  // Pulseira de couro
  roundRectPath(ctx, -56, -78, 112, 156, 16);
  ctx.fillStyle = strapColor;
  ctx.fill();
  ctx.stroke();

  // Costura sutil na pulseira
  ctx.strokeStyle = 'rgba(255, 240, 210, 0.38)';
  ctx.setLineDash([7, 6]);
  ctx.lineWidth = 2.5;
  ctx.strokeRect(-44, -68, 88, 136);
  ctx.setLineDash([]);

  // Caixa metálica + coroa do relógio
  ctx.fillStyle = bezelColor;
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 4.5;
  roundRectPath(ctx, 84, -14, 18, 28, 6);
  ctx.fill();
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(0, 0, 92, 0, Math.PI * 2);
  ctx.fillStyle = bezelColor;
  ctx.fill();
  ctx.stroke();

  // Mostrador branco
  ctx.beginPath();
  ctx.arc(0, 0, 78, 0, Math.PI * 2);
  ctx.fillStyle = '#FCFBF6';
  ctx.fill();
  ctx.stroke();

  // Marcações das 12 horas
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2 - Math.PI / 2;
    const isMajor = i % 3 === 0;
    const r0 = isMajor ? 56 : 63;
    const r1 = 71;
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = isMajor ? 4.5 : 2.5;
    ctx.beginPath();
    ctx.moveTo(Math.cos(a) * r0, Math.sin(a) * r0);
    ctx.lineTo(Math.cos(a) * r1, Math.sin(a) * r1);
    ctx.stroke();
  }

  // Ponteiro das horas e minutos
  const hourAngle = ((initialHour % 12) / 12) * Math.PI * 2 - Math.PI / 2;
  const minAngle = ((initialHour % 1) + localTime / 3600) * Math.PI * 2 - Math.PI / 2;
  const secAngle = ((localTime % 60) / 60) * Math.PI * 2 - Math.PI / 2;

  // Horas
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 6.5;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(Math.cos(hourAngle) * 40, Math.sin(hourAngle) * 40);
  ctx.stroke();

  // Minutos
  ctx.lineWidth = 4.5;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(Math.cos(minAngle) * 58, Math.sin(minAngle) * 58);
  ctx.stroke();

  // Segundos (vermelho vibrante — foco visual da desaceleração!)
  ctx.strokeStyle = '#DF4436';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(-Math.cos(secAngle) * 14, -Math.sin(secAngle) * 14);
  ctx.lineTo(Math.cos(secAngle) * 66, Math.sin(secAngle) * 66);
  ctx.stroke();

  // Pino central
  ctx.beginPath();
  ctx.arc(0, 0, 7, 0, Math.PI * 2);
  ctx.fillStyle = '#DF4436';
  ctx.fill();
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 2.5;
  ctx.stroke();

  ctx.restore();
}

/**
 * Grande relógio analógico da praça (estilo torre ex 2 / clímax de ex 3 / piloto).
 * Suporta `freezeAt`: ao atingir o segundo exato, o ponteiro treme e trava às 18:00!
 */
export function drawTownClock(ctx, x, y, scale, localT, opts = {}) {
  const {
    freezeAt = 1.4, // segundo local em que trava nas 18:00 exatas
    towerColor = '#73829A',
    rimColor = '#2E3442',
    faceColor = '#F3F2EC',
  } = opts;

  // Calcula posição do ponteiro dos segundos chegando a 12 (0 rad) em freezeAt
  let secValue; // em segundos (ex.: 58 -> 60)
  let stutterAngle = 0;

  if (localT < freezeAt) {
    secValue = 58.2 + (localT / Math.max(freezeAt, 0.01)) * 1.8;
  } else {
    secValue = 60.0;
    const dtFreeze = localT - freezeAt;
    if (dtFreeze < 0.55) {
      const sh = shakeDecay(dtFreeze, { amplitude: 0.14, frequency: 26, decay: 7.5, seed: 19 });
      stutterAngle = sh.x;
    }
  }

  const secAngle = ((secValue % 60) / 60) * Math.PI * 2 - Math.PI / 2 + stutterAngle;
  // 18:00 exatas: hora em 6 (baixo, +PI/2), minuto em 12 (cima, -PI/2)
  const hourAngle = Math.PI * 0.5;
  const minAngle = -Math.PI * 0.5 + (localT < freezeAt ? -0.04 * (1 - localT / freezeAt) : 0);

  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  // Corpo da torre da praça atrás do mostrador
  ctx.fillStyle = towerColor;
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 5;
  roundRectPath(ctx, -230, -290, 460, 720, 18);
  ctx.fill();
  ctx.stroke();

  // Linhas horizontais de alvenaria
  ctx.strokeStyle = 'rgba(38,41,48,0.16)';
  ctx.lineWidth = 3;
  for (let ly = -250; ly < 420; ly += 42) {
    ctx.beginPath();
    ctx.moveTo(-226, ly);
    ctx.lineTo(226, ly);
    ctx.stroke();
  }

  // Aro externo escuro
  ctx.beginPath();
  ctx.arc(0, 0, 186, 0, Math.PI * 2);
  ctx.fillStyle = rimColor;
  ctx.fill();
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 6;
  ctx.stroke();

  // Face do relógio
  ctx.beginPath();
  ctx.arc(0, 0, 166, 0, Math.PI * 2);
  ctx.fillStyle = faceColor;
  ctx.fill();
  ctx.stroke();

  // 12 marcações e números principais (12, 3, 6, 9)
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2 - Math.PI / 2;
    const major = i % 3 === 0;
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = major ? 7 : 3.5;
    ctx.beginPath();
    ctx.moveTo(Math.cos(a) * (major ? 128 : 140), Math.sin(a) * (major ? 128 : 140));
    ctx.lineTo(Math.cos(a) * 154, Math.sin(a) * 154);
    ctx.stroke();
  }

  ctx.fillStyle = OUTLINE;
  ctx.font = '800 32px "Montserrat", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('12', 0, -104);
  ctx.fillText('6', 0, 106);
  ctx.fillText('3', 106, 2);
  ctx.fillText('9', -106, 2);

  // Ponteiro das horas (apontando para 6)
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 13;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(Math.cos(hourAngle) * 86, Math.sin(hourAngle) * 86);
  ctx.stroke();

  // Ponteiro dos minutos (apontando para 12)
  ctx.lineWidth = 9;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(Math.cos(minAngle) * 124, Math.sin(minAngle) * 124);
  ctx.stroke();

  // Ponteiro dos segundos vermelho
  ctx.strokeStyle = '#DF4436';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(-Math.cos(secAngle) * 26, -Math.sin(secAngle) * 26);
  ctx.lineTo(Math.cos(secAngle) * 140, Math.sin(secAngle) * 140);
  ctx.stroke();

  // Centro
  ctx.beginPath();
  ctx.arc(0, 0, 13, 0, Math.PI * 2);
  ctx.fillStyle = '#DF4436';
  ctx.fill();
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 4;
  ctx.stroke();

  ctx.restore();
}
