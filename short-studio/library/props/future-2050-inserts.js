/**
 * library/props/future-2050-inserts.js
 * Módulo dedicado de atuação cinematográfica da Protagonista Oficial (`cidadao2050`)
 * e insertos dedicados sob medida para "Cidadão 2050 — Ep. 01":
 *
 * Poses atuadas vivas (respiração, piscada, cabelo/túnica secundários, peso corporal e olhar):
 * - drawProtagonistBackView      : Protagonista DE COSTAS / 3/4 traseiro com mão no vidro e rim-light
 * - drawProtagonistProfileAction : Protagonista DE PERFIL REAL (regando horta, caminhando, olhando pra cima)
 * - drawEyesInPitchBlack         : Breu profundo da Torre-Raiz com olhos expressivos + olhos do gato + esporos
 *
 * Insertos cinematográficos dedicados (zero zoom preguiçoso no boneco inteiro):
 * - drawInsertDoor4Challenge     : Close dramático na Porta 4 fechando com trava âmbar no gancho
 * - drawInsertRootWateringHands  : Close dinâmico da protagonista/mãos regando a parede-horta com gotas vivas
 * - drawInsertRootInteriorClose  : Dentro da Torre-Raiz (prateleira orgânica, gato respirando+rabo, café, abelha fig-8, cascata, folhagem FG)
 * - drawInsertPanel21HBlackout   : Painel 20:59 -> 21H na parede de raiz/madeira + queda de luz + onda bioluminescente
 * - drawInsertSubmarinePareCorals: Leito marinho vivo (areia, semáforo em curto, PARE c/ cracas/algas, caranguejo, submarino, cardume FG)
 * - drawInsertSubmergedDomeInterior: Close interno do domo (traje no cabide, 180M pulsando, condensação escorrendo, cáusticas nas paredes)
 * - drawInsertHandOnGlassWhale   : Mão e braço reais da protagonista no vidro frio (névoa + reflexo) + baleia colossal texturizada escurecendo a cena
 * - drawInsertMarsDailyLife      : Close vivo marciano (cachorro de capacete saltando alto + bolinha + rover + estufa de morangos)
 * - drawInsertMarsFloatStep      : Passo em gravidade leve sobre pedras texturizadas (sombra separando, pedrinhas/folhas e túnica flutuando)
 * - drawInsertMarsBlueDotSky     : Céu crepuscular marciano vivo através da treliça da cúpula -> ponto azul pulsante + seta "LAR"
 * - drawInsertOrbitalSunriseDial : Close na janela (16 amanheceres em timelapse + mostrador 16x girando + plantinha + post-it DIA 07)
 * - drawInsertOrbitalHologramTable: Mesa posta para 4 em perspectiva + 3 cadeiras vazias + amigos holograma mexendo c/ glitches + 4ª cadeira vazia
 * - drawInsertOrbitalLockSlam    : Escotilha espacial real de aço c/ pistões hidráulicos, vapor/faísca e barra verde->âmbar/vermelho (zero cadeado UI)
 * - drawOrbitalClimaxFaceGlass   : Close emocional vivo da protagonista no vidro frio (reflexo da Terra nas pupilas, respiração embaçando o vidro)
 */

import { resolveEntityTime } from '../../engine/core/timeline.js';
import { blinkAmount, idleBreath, walkCycle } from '../../engine/core/easing.js';
import { roundRectPath, drawLampCone } from '../../engine/postfx/masks-and-lights.js';

const OUTLINE = '#262930';
const HAIR_MAIN = '#C44C16';
const HAIR_DARK = '#8C310C';
const TUNIC_GRAY = '#5E6268';
const BAND_ORANGE = '#D95B26';
const FACE_IVORY = '#FAF8F4';
const SHOE_GRAY = '#7B828A';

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

/**
 * Folha botânica orgânica com nervura central (zero elipses soltas cruas).
 */
function drawBotanicalLeaf(ctx, x, y, len, wid, angle, {
  fill = '#4EA85B',
  highlight = 'rgba(218, 255, 198, 0.36)',
  stroke = OUTLINE,
  lineWidth = 2.6,
  curl = 0,
} = {}) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.bezierCurveTo(len * 0.28, -wid + curl, len * 0.74, -wid * 0.85 + curl * 0.5, len, curl * 0.6);
  ctx.bezierCurveTo(len * 0.74, wid * 0.85 + curl * 0.5, len * 0.28, wid + curl, 0, 0);
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
  if (stroke && lineWidth > 0) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = lineWidth;
    ctx.stroke();
  }
  if (highlight) {
    ctx.beginPath();
    ctx.moveTo(len * 0.08, 0);
    ctx.quadraticCurveTo(len * 0.5, curl * 0.45, len * 0.86, curl * 0.5);
    ctx.strokeStyle = highlight;
    ctx.lineWidth = Math.max(1.2, lineWidth * 0.6);
    ctx.stroke();
  }
  ctx.restore();
}

/**
 * Avalia um ponto (x, y) em curva cúbica de Bézier para propagação de pulsos nos veios.
 */
function sampleCubicBezier(p0, p1, p2, p3, u) {
  const k = clamp01(u);
  const inv = 1 - k;
  return {
    x: inv * inv * inv * p0[0] + 3 * inv * inv * k * p1[0] + 3 * inv * k * k * p2[0] + k * k * k * p3[0],
    y: inv * inv * inv * p0[1] + 3 * inv * inv * k * p1[1] + 3 * inv * k * k * p2[1] + k * k * k * p3[1],
  };
}

// =============================================================================
// 1. PROTAGONISTA DE COSTAS / CONTRALUZ REAL (Viva: respiração, peso, cabelo/túnica)
// =============================================================================
export function drawProtagonistBackView(ctx, x, y, scale = 1.0, t = 0, opts = {}) {
  const {
    facing = 1, // 1 = corpo levemente virado pra direita, -1 = pra esquerda
    timeScale = 1.0,
    armReachGlass = false, // braço direito erguido tocando o vidro à frente
    rimLightColor = null,  // ex.: '#6ED4FF' na Estação Orbital ou '#7AE8FF' no Domo
    darkness = 0.0,        // 0..0.75 para contraluz real preservando identidade
    walk = false,
  } = opts;

  const { localTime } = resolveEntityTime(t, timeScale);
  const breath = idleBreath(localTime, 2.9);
  const breathY = (breath - 0.5) * 3.4;
  const chestScaleX = 1 + (breath - 0.5) * 0.035;
  const weightShiftX = walk ? 0 : Math.sin(localTime * 0.95) * 3.2;
  const bodyTilt = walk ? 0 : Math.sin(localTime * 0.95) * 0.028;
  const headTurnTilt = Math.sin(localTime * 1.15 + 0.6) * 0.045;
  const walkSt = walk ? walkCycle(localTime, 1.8) : { bob: 0, tilt: 0, legPhase: 0, armPhase: 0 };

  const legH = 62;
  const torsoH = 96;
  const torsoW = 78;
  const headR = 66;
  const hipY = -legH;
  const headY = hipY - torsoH - headR * 0.72;
  const lw = 3.8;

  ctx.save();
  ctx.translate(x, y - walkSt.bob * 8 * scale);
  ctx.scale(scale * facing, scale);
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  // Sombra no piso acompanhando transferência de peso
  ctx.fillStyle = 'rgba(12, 18, 30, 0.30)';
  ctx.beginPath();
  ctx.ellipse(weightShiftX * 0.5, 3, 44 + (breath - 0.5) * 2, 9, 0, 0, Math.PI * 2);
  ctx.fill();

  // Pernas finas + sapatos cinza vistos por trás (ancorados no chão enquanto o quadril transfere peso)
  const leftDy = walk ? Math.max(0, walkSt.legPhase) * 8 : 0;
  const rightDy = walk ? Math.max(0, -walkSt.legPhase) * 8 : 0;
  for (const [cx, dy, dir] of [[-15, leftDy, -1], [15, rightDy, 1]]) {
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 7.5;
    ctx.beginPath();
    ctx.moveTo(cx + weightShiftX, hipY - dy);
    ctx.lineTo(cx + dir * 2, -6 - dy);
    ctx.stroke();

    ctx.beginPath();
    ctx.ellipse(cx + dir * 10, -4 - dy, 17, 9, dir * -0.1, 0, Math.PI * 2);
    ctx.fillStyle = SHOE_GRAY;
    ctx.fill();
    ctx.lineWidth = lw;
    ctx.stroke();
  }

  // Grupo superior articulado no quadril (peso corporal + respiração + balanço)
  ctx.save();
  ctx.translate(weightShiftX, hipY + breathY);
  ctx.rotate(bodyTilt + walkSt.tilt * 0.5);

  const sy = -torsoH + 22;
  const hemSway = Math.sin(localTime * 1.85 - 0.7) * 3.8 + (walk ? walkSt.legPhase * 4.5 : 0);

  const drawBackArms = () => {
    ctx.save();
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 7.6;
    ctx.lineCap = 'round';
    const armSwingL = walk ? walkSt.armPhase * 12 : Math.sin(localTime * 1.15) * 3.5;
    // Braço esquerdo
    ctx.beginPath();
    ctx.moveTo(-26 * chestScaleX, sy);
    ctx.quadraticCurveTo(-52 - armSwingL * 0.4, sy + 24, -46 - armSwingL * 0.6, sy + 64 + breathY * 0.5);
    ctx.stroke();
    ctx.fillStyle = OUTLINE;
    ctx.beginPath();
    ctx.arc(-46 - armSwingL * 0.6, sy + 64 + breathY * 0.5, 10.5, 0, Math.PI * 2);
    ctx.fill();

    // Braço direito
    if (armReachGlass) {
      const reachY = (headY - hipY) - 16 + Math.sin(localTime * 1.6) * 3.8;
      const reachX = 106 + Math.cos(localTime * 1.2) * 2.6;
      ctx.beginPath();
      ctx.moveTo(26 * chestScaleX, sy);
      ctx.quadraticCurveTo(82, sy - 10, reachX, reachY);
      ctx.stroke();
      if (rimLightColor) {
        ctx.fillStyle = 'rgba(130, 230, 255, 0.34)';
        ctx.beginPath();
        ctx.arc(reachX + 3, reachY - 4, 24, 0, Math.PI * 2);
        ctx.fill();
      }
      // Mão estendida tocando o vidro (silhueta nítida para fora do cabelo)
      ctx.fillStyle = OUTLINE;
      ctx.beginPath();
      ctx.ellipse(reachX + 3, reachY - 5, 13, 16, 0.22, 0, Math.PI * 2);
      ctx.fill();
      if (rimLightColor) {
        ctx.strokeStyle = rimLightColor;
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        ctx.arc(reachX + 3, reachY - 5, 14, -0.9, 0.9);
        ctx.stroke();
      }
    } else {
      const armSwingR = walk ? -walkSt.armPhase * 12 : Math.sin(localTime * 1.15 + 1.4) * 3.5;
      ctx.beginPath();
      ctx.moveTo(26 * chestScaleX, sy);
      ctx.quadraticCurveTo(52 + armSwingR * 0.4, sy + 24, 46 + armSwingR * 0.6, sy + 64 + breathY * 0.5);
      ctx.stroke();
      ctx.fillStyle = OUTLINE;
      ctx.beginPath();
      ctx.arc(46 + armSwingR * 0.6, sy + 64 + breathY * 0.5, 10.5, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  };

  // Túnica trapézio vista de costas com respiração + balanço secundário da barra
  ctx.save();
  const topHalf = torsoW * 0.30 * chestScaleX;
  const botHalf = torsoW * 0.56;
  const traceBackTunic = () => {
    ctx.beginPath();
    ctx.moveTo(-topHalf, -torsoH);
    ctx.lineTo(topHalf, -torsoH);
    ctx.quadraticCurveTo(botHalf * 0.86 + hemSway * 0.4, -torsoH * 0.45, botHalf + hemSway, 0);
    ctx.quadraticCurveTo(hemSway * 0.5, 4, -botHalf + hemSway, 0);
    ctx.quadraticCurveTo(-botHalf * 0.86 + hemSway * 0.4, -torsoH * 0.45, -topHalf, -torsoH);
    ctx.closePath();
  };
  traceBackTunic();
  ctx.fillStyle = TUNIC_GRAY;
  ctx.fill();

  ctx.save();
  ctx.clip();
  ctx.fillStyle = BAND_ORANGE;
  ctx.fillRect(-botHalf - 10, -torsoH * 0.68, torsoW * 1.3 + 20, 10);
  ctx.fillRect(-botHalf - 10, -torsoH * 0.28, torsoW * 1.3 + 20, 11);
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.moveTo(-botHalf - 8, -torsoH * 0.68); ctx.lineTo(botHalf + 8, -torsoH * 0.68);
  ctx.moveTo(-botHalf - 8, -torsoH * 0.68 + 10); ctx.lineTo(botHalf + 8, -torsoH * 0.68 + 10);
  ctx.moveTo(-botHalf - 8, -torsoH * 0.28); ctx.lineTo(botHalf + 8, -torsoH * 0.28);
  ctx.moveTo(-botHalf - 8, -torsoH * 0.28 + 11); ctx.lineTo(botHalf + 8, -torsoH * 0.28 + 11);
  ctx.stroke();
  if (darkness > 0) {
    ctx.fillStyle = `rgba(8, 16, 34, ${(darkness * 0.78).toFixed(2)})`;
    ctx.fillRect(-botHalf - 12, -torsoH - 6, torsoW * 1.4 + 24, torsoH + 14);
  }
  ctx.restore();

  traceBackTunic();
  ctx.strokeStyle = rimLightColor || OUTLINE;
  ctx.lineWidth = rimLightColor ? 4.4 : lw;
  ctx.stroke();
  if (rimLightColor) {
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 2.6;
    ctx.stroke();
  }
  ctx.restore();

  drawBackArms();

  // Cabeça vista DE COSTAS — movimento suave de olhar/pescoço + cabelo ruivo com atraso secundário
  ctx.save();
  ctx.translate(0, (headY - hipY) + breathY * 0.45);
  ctx.rotate(headTurnTilt);
  const hairSway = Math.sin(localTime * 1.7 - 0.55) * 6.5 + Math.sin(localTime * 3.1) * 1.8;

  if (rimLightColor) {
    ctx.save();
    ctx.shadowColor = rimLightColor;
    ctx.shadowBlur = 22;
    ctx.strokeStyle = rimLightColor;
    ctx.lineWidth = 8.5;
    traceBackHairShape(ctx, headR, hairSway);
    ctx.stroke();
    ctx.restore();
  }

  traceBackHairShape(ctx, headR, hairSway);
  const hairGrad = ctx.createLinearGradient(0, -headR * 1.25, 0, headR * 1.95);
  hairGrad.addColorStop(0, HAIR_MAIN);
  hairGrad.addColorStop(0.65, '#A93D10');
  hairGrad.addColorStop(1, HAIR_DARK);
  ctx.fillStyle = hairGrad;
  ctx.fill();

  ctx.save();
  ctx.clip();
  ctx.strokeStyle = 'rgba(72, 20, 6, 0.32)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(-headR * 0.35, -headR * 0.7);
  ctx.quadraticCurveTo(-headR * 0.42, headR * 0.4, -headR * 0.32 + hairSway * 0.55, headR * 1.45);
  ctx.moveTo(headR * 0.32, -headR * 0.75);
  ctx.quadraticCurveTo(headR * 0.40, headR * 0.4, headR * 0.30 + hairSway * 0.55, headR * 1.42);
  ctx.stroke();
  if (darkness > 0) {
    ctx.fillStyle = `rgba(8, 16, 36, ${darkness.toFixed(2)})`;
    ctx.fillRect(-headR * 1.6, -headR * 1.5, headR * 3.2, headR * 3.8);
  }
  ctx.restore();

  traceBackHairShape(ctx, headR, hairSway);
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = lw;
  ctx.stroke();
  ctx.restore();

  ctx.restore(); // fim do grupo superior articulado
  ctx.restore();
}

function traceBackHairShape(ctx, headR, sway) {
  ctx.beginPath();
  ctx.moveTo(-headR * 1.08, -headR * 0.35);
  ctx.quadraticCurveTo(-headR * 1.14, -headR * 1.24, 0, -headR * 1.22);
  ctx.quadraticCurveTo(headR * 1.14, -headR * 1.24, headR * 1.08, -headR * 0.35);
  ctx.quadraticCurveTo(headR * 1.18, headR * 0.42, headR * 0.92 + sway * 0.4, headR * 1.10);
  ctx.lineTo(headR * 0.68 + sway * 0.85, headR * 1.38);
  ctx.lineTo(headR * 0.44 + sway * 0.65, headR * 1.14);
  ctx.lineTo(sway * 0.75, headR * 1.44);
  ctx.lineTo(-headR * 0.44 + sway * 0.65, headR * 1.14);
  ctx.lineTo(-headR * 0.68 + sway * 0.85, headR * 1.38);
  ctx.lineTo(-headR * 0.92 + sway * 0.4, headR * 1.10);
  ctx.quadraticCurveTo(-headR * 1.18, headR * 0.42, -headR * 1.08, -headR * 0.35);
  ctx.closePath();
}

// =============================================================================
// 2. PROTAGONISTA DE PERFIL REAL ATUANDO (100% viva: peso, respiração, piscada, cabelo)
// =============================================================================
export function drawProtagonistProfileAction(ctx, x, y, scale = 1.0, t = 0, opts = {}) {
  const {
    facing = 1, // 1 = olhando pra direita, -1 = pra esquerda
    timeScale = 1.0,
    lookUp = 0, // 0..1 inclina a cabeça e os olhos para cima (ex.: olhando ponto azul LAR!)
    action = 'idle', // 'idle' | 'watering' | 'walk' | 'touchGlass'
    expression = 'serene', // 'serene' | 'happy' | 'wonder' | 'sad'
    rimLightColor = null,
  } = opts;

  const { localTime } = resolveEntityTime(t, timeScale);
  const breath = idleBreath(localTime, 2.85);
  const breathY = (breath - 0.5) * 3.2;
  const chestExp = 1 + (breath - 0.5) * 0.036;
  const blink = blinkAmount(localTime, { seed: 2050, minInterval: 2.3, maxInterval: 3.8 });
  const walkSt = action === 'walk' ? walkCycle(localTime, 1.6) : { bob: 0, tilt: 0, legPhase: 0, armPhase: 0 };

  // Transferência contínua de peso + micro-gesto de cabeça e cabelo com atraso secundário
  const weightShift = action === 'walk'
    ? 0
    : (action === 'watering' ? Math.sin(localTime * 2.1) * 4.5 + 3.0 : Math.sin(localTime * 1.05) * 3.2);
  const torsoTilt = action === 'watering'
    ? 0.055 + Math.sin(localTime * 2.1) * 0.035
    : (action === 'walk' ? 0.05 + walkSt.tilt * 0.6 : Math.sin(localTime * 1.05) * 0.025);
  const headNod = action === 'watering'
    ? 0.08 + Math.sin(localTime * 2.1 - 0.4) * 0.045
    : Math.sin(localTime * 1.35 + 0.5) * 0.04;
  const hairLag = Math.sin(localTime * 2.0 - 0.65) * 7.5 + (action === 'walk' ? -8 : 0);
  const hemSway = Math.sin(localTime * 1.9 - 0.5) * 4.2 + (action === 'walk' ? walkSt.legPhase * 5.5 : 0);

  const legH = 62;
  const torsoH = 96;
  const torsoW = 70;
  const headR = 66;
  const hipY = -legH;
  const headRelY = -torsoH - headR * 0.72;
  const lw = 3.8;

  ctx.save();
  ctx.translate(x, y - walkSt.bob * 8 * scale);
  ctx.scale(scale * facing, scale);
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  // Sombra no chão
  ctx.fillStyle = 'rgba(16, 20, 30, 0.24)';
  ctx.beginPath();
  ctx.ellipse(weightShift * 0.45, 3, 40 + (breath - 0.5) * 2, 8, 0, 0, Math.PI * 2);
  ctx.fill();

  // Pernas de perfil (uma na frente, uma atrás — joelho leve no passo)
  const stride = action === 'walk' ? walkSt.legPhase * 16 : 7;
  for (const [dx, isFront] of [[-stride, false], [stride, true]]) {
    const footLift = action === 'walk' ? Math.max(0, isFront ? walkSt.legPhase : -walkSt.legPhase) * 9 : 0;
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 7.4;
    ctx.beginPath();
    ctx.moveTo((isFront ? 4 : -4) + weightShift, hipY);
    ctx.quadraticCurveTo(dx * 0.55 + weightShift * 0.4 + 4, hipY * 0.5, dx, -6 - footLift);
    ctx.stroke();

    ctx.beginPath();
    ctx.ellipse(dx + 12, -4 - footLift, 19, 9, -0.06 - (footLift * 0.015), 0, Math.PI * 2);
    ctx.fillStyle = SHOE_GRAY;
    ctx.fill();
    ctx.lineWidth = lw;
    ctx.stroke();
  }

  // Grupo superior articulado no quadril (peso corporal + respiração + tronco vivo)
  ctx.save();
  ctx.translate(weightShift, hipY + breathY);
  ctx.rotate(torsoTilt);

  // Manto traseiro do cabelo ruivo caindo atrás das costas (balanço secundário real!)
  ctx.save();
  ctx.translate(0, headRelY + breathY * 0.3);
  ctx.rotate(-0.24 * lookUp + headNod);
  ctx.beginPath();
  ctx.moveTo(-headR * 1.15, -headR * 0.25);
  ctx.quadraticCurveTo(-headR * 1.48 + hairLag * 0.4, headR * 0.75, -headR * 0.85 + hairLag, headR * 1.94);
  ctx.lineTo(-headR * 0.42 + hairLag * 0.7, headR * 1.62);
  ctx.lineTo(-headR * 0.10 + hairLag * 0.85, headR * 1.96);
  ctx.quadraticCurveTo(headR * 0.25 + hairLag * 0.3, headR * 1.1, headR * 0.15, -headR * 0.15);
  ctx.closePath();
  ctx.fillStyle = HAIR_DARK;
  ctx.fill();
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = lw;
  ctx.stroke();
  ctx.restore();

  // Tronco trapézio de perfil com respiração e barra da túnica viva
  ctx.save();
  const topH = torsoW * 0.28 * chestExp;
  const botH = torsoW * 0.50;
  ctx.beginPath();
  ctx.moveTo(-topH, -torsoH);
  ctx.lineTo(topH, -torsoH);
  ctx.quadraticCurveTo(botH * 0.84 + hemSway * 0.4, -torsoH * 0.42, botH + hemSway, 0);
  ctx.quadraticCurveTo(hemSway * 0.5, 4, -botH + hemSway, 0);
  ctx.quadraticCurveTo(-botH * 0.84 + hemSway * 0.4, -torsoH * 0.42, -topH, -torsoH);
  ctx.closePath();
  ctx.fillStyle = TUNIC_GRAY;
  ctx.fill();
  ctx.save();
  ctx.clip();
  ctx.fillStyle = BAND_ORANGE;
  ctx.fillRect(-botH - 12, -torsoH * 0.72, torsoW + 24, 10);
  ctx.fillRect(-botH - 12, -torsoH * 0.34, torsoW + 24, 10);
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 2.6;
  ctx.strokeRect(-botH - 12, -torsoH * 0.72, torsoW + 24, 10);
  ctx.strokeRect(-botH - 12, -torsoH * 0.34, torsoW + 24, 10);
  ctx.restore();
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = lw;
  ctx.stroke();
  ctx.restore();

  // Braço em ação (regando planta com regador orgânico / tocando vidro / caminhando)
  const sy = -torsoH + 18;
  ctx.save();
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 7.2;
  if (action === 'watering') {
    const pourWave = Math.sin(localTime * 2.6);
    const pourY = pourWave * 5.5;
    const tiltCan = 0.26 + pourWave * 0.09;
    ctx.beginPath();
    ctx.moveTo(8, sy);
    ctx.quadraticCurveTo(36, sy + 14, 62, sy + 2 + pourY);
    ctx.stroke();
    ctx.fillStyle = OUTLINE;
    ctx.beginPath();
    ctx.arc(62, sy + 2 + pourY, 10, 0, Math.PI * 2);
    ctx.fill();

    // Regador Solarpunk cobre+menta inclinando com jato de gotas vivas
    ctx.save();
    ctx.translate(82, sy + 2 + pourY);
    ctx.rotate(tiltCan);
    // Alça traseira
    ctx.beginPath();
    ctx.arc(-15, -2, 12, Math.PI * 0.45, Math.PI * 1.55);
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 4.2;
    ctx.stroke();
    // Corpo do regador
    roundRectPath(ctx, -18, -14, 34, 26, 8);
    ctx.fillStyle = '#5CE1A6';
    ctx.fill();
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.fillStyle = '#E09252';
    ctx.fillRect(-16, -6, 30, 6);
    // Bico + crivo
    ctx.beginPath();
    ctx.moveTo(15, 2);
    ctx.lineTo(39, -11);
    ctx.lineWidth = 5.5;
    ctx.stroke();
    ctx.fillStyle = '#E09252';
    ctx.beginPath();
    ctx.ellipse(41, -12, 4.5, 8.5, 0.55, 0, Math.PI * 2);
    ctx.fill();
    ctx.lineWidth = 2.4;
    ctx.stroke();
    // Arco parabólico de gotas d'água vivas
    for (let d = 0; d < 6; d++) {
      const du = (localTime * 2.5 + d * 0.165) % 1;
      const dx = 45 + du * 24 + (d % 2) * 4;
      const dy = -10 + du * 12 + du * du * 42;
      ctx.fillStyle = d % 2 === 0 ? '#84E6FF' : '#C8F7FF';
      ctx.beginPath();
      ctx.ellipse(dx, dy, 2.8, 4.4, -0.35 + du * 0.4, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  } else if (action === 'touchGlass') {
    const reachDrift = Math.sin(localTime * 1.5) * 2.5;
    ctx.beginPath();
    ctx.moveTo(8, sy);
    ctx.quadraticCurveTo(42, sy - 10, 68, sy - 26 + reachDrift);
    ctx.stroke();
    ctx.fillStyle = OUTLINE;
    ctx.beginPath();
    ctx.arc(68, sy - 26 + reachDrift, 10.5, 0, Math.PI * 2);
    ctx.fill();
  } else {
    const sw = action === 'walk' ? walkSt.armPhase * 18 : Math.sin(localTime * 1.15) * 4;
    ctx.beginPath();
    ctx.moveTo(6, sy);
    ctx.quadraticCurveTo(14 + sw * 0.5, sy + 30, 12 + sw, sy + 64);
    ctx.stroke();
    ctx.fillStyle = OUTLINE;
    ctx.beginPath();
    ctx.arc(12 + sw, sy + 64, 10, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  // Cabeça em PERFIL / 3/4 com movimento natural de olhar + piscada
  ctx.save();
  ctx.translate(0, headRelY + breathY * 0.35);
  ctx.rotate(-0.24 * lookUp + headNod);

  if (rimLightColor) {
    ctx.save();
    ctx.shadowColor = rimLightColor;
    ctx.shadowBlur = 18;
    ctx.beginPath();
    ctx.ellipse(0, 0, headR * 1.05, headR * 0.96, 0, 0, Math.PI * 2);
    ctx.strokeStyle = rimLightColor;
    ctx.lineWidth = 6;
    ctx.stroke();
    ctx.restore();
  }

  // Rosto branco-marfim #FAF8F4
  ctx.beginPath();
  ctx.ellipse(0, 0, headR * 1.05, headR * 0.96, 0, 0, Math.PI * 2);
  ctx.fillStyle = FACE_IVORY;
  ctx.fill();
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = lw;
  ctx.stroke();

  // Olhos de perfil 3/4 — piscada natural + micro-olhar vivo
  const eyeOpen = 1 - blink;
  const microGazeX = Math.sin(localTime * 1.4) * 1.8;
  const microGazeY = action === 'watering' ? 3.5 + Math.sin(localTime * 2.6) * 1.4 : Math.cos(localTime * 1.1) * 1.2;
  const gazeX = 6.5 + microGazeX;
  const gazeY = -7.5 * lookUp + microGazeY;
  for (const [ex, er] of [[6, 18.5], [42, 15.5]]) {
    ctx.save();
    ctx.translate(ex, 2 - lookUp * 6);
    if (eyeOpen <= 0.14) {
      ctx.beginPath();
      ctx.arc(0, 2, er * 0.65, 0.15 * Math.PI, 0.85 * Math.PI);
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 3.2;
      ctx.stroke();
    } else {
      ctx.scale(1, eyeOpen);
      ctx.beginPath();
      ctx.arc(0, 0, er, 0, Math.PI * 2);
      ctx.fillStyle = '#FFFFFF';
      ctx.fill();
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 3.2;
      ctx.stroke();

      const ir = er * 0.56;
      ctx.fillStyle = '#20242C';
      ctx.beginPath();
      ctx.arc(gazeX, gazeY, ir, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.arc(gazeX - ir * 0.32, gazeY - ir * 0.34, ir * 0.34, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(gazeX + ir * 0.32, gazeY + ir * 0.32, ir * 0.17, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  // Boca de perfil coerente com a emoção
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 3.2;
  ctx.beginPath();
  if (expression === 'sad') {
    ctx.arc(28, 36 - lookUp * 4, 10, Math.PI * 1.15, Math.PI * 1.85);
  } else if (expression === 'wonder') {
    ctx.ellipse(30, 30 - lookUp * 4, 6, 8, 0, 0, Math.PI * 2);
    ctx.fillStyle = '#6D1D24';
    ctx.fill();
  } else {
    ctx.arc(26, 25 - lookUp * 4, 11, 0.12 * Math.PI, 0.78 * Math.PI);
  }
  ctx.stroke();

  // Cabelo frontal (franja em "V" + mecha lateral viva com atraso secundário)
  const frontHairSway = hairLag * 0.45;
  ctx.beginPath();
  ctx.moveTo(-headR * 1.18, -headR * 0.24);
  ctx.quadraticCurveTo(-headR * 1.22, -headR * 1.28, 0, -headR * 1.26);
  ctx.quadraticCurveTo(headR * 1.18, -headR * 1.24, headR * 1.12, -headR * 0.24);
  ctx.lineTo(headR * 0.38, -headR * 0.24);
  ctx.lineTo(headR * 0.26, -headR * 0.56);
  ctx.lineTo(headR * 0.16, -headR * 0.24);
  ctx.lineTo(-headR * 0.28, -headR * 0.24);
  ctx.quadraticCurveTo(-headR * 0.18 + frontHairSway * 0.4, headR * 0.65, -headR * 0.45 + frontHairSway, headR * 1.65);
  ctx.lineTo(-headR * 0.92 + frontHairSway * 0.85, headR * 1.38);
  ctx.quadraticCurveTo(-headR * 1.28 + frontHairSway * 0.3, headR * 0.48, -headR * 1.18, -headR * 0.24);
  ctx.closePath();
  ctx.fillStyle = HAIR_MAIN;
  ctx.fill();
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = lw;
  ctx.stroke();

  ctx.restore();
  ctx.restore(); // fim do grupo superior articulado
  ctx.restore();
}

// =============================================================================
// 3. CENA DO BREU TOTAL — ESPOROS + RAÍZES + OLHOS DA PROTAGONISTA + OLHINHOS DO GATO
// =============================================================================
export function drawEyesInPitchBlack(ctx, W, H, t, opts = {}) {
  const { timeScale = 1.0, layer = 'all' } = opts;
  const { localTime } = resolveEntityTime(t, timeScale);

  const pulse = 0.62 + 0.38 * Math.sin(localTime * 2.2);
  const breath = idleBreath(localTime, 3.1);
  const breathY = (breath - 0.5) * 6.5;

  // Olhar expressivo orgânico reagindo ao silêncio (degraus suaves: esq -> pausa -> dir -> centro-esq)
  const glanceCycle = localTime % 4.6;
  let lookX = 0;
  let lookY = 1;
  let eyeAlert = 1.0;
  if (glanceCycle < 1.1) {
    lookX = lerp(0, -15, clamp01(glanceCycle / 0.35));
    lookY = -2;
  } else if (glanceCycle < 2.2) {
    lookX = lerp(-15, 16, clamp01((glanceCycle - 1.1) / 0.32));
    lookY = 1;
    eyeAlert = 1.06;
  } else if (glanceCycle < 3.4) {
    lookX = lerp(16, 12, clamp01((glanceCycle - 2.2) / 0.6));
    lookY = -4;
    eyeAlert = 1.08;
  } else {
    lookX = lerp(12, -5, clamp01((glanceCycle - 3.4) / 0.45));
    lookY = 2;
  }

  const blink = blinkAmount(localTime, { seed: 77, minInterval: 1.9, maxInterval: 3.1 });
  const eyeOpen = 1 - blink;

  ctx.save();
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  // ---- CAMADA BG: BREU PROFUNDO + RAÍZES PULSANDO + FOLHAS ORGÂNICAS + OLHOS DO GATO ----
  if (layer === 'all' || layer === 'bg') {
    const bg = ctx.createRadialGradient(W * 0.5, H * 0.46, 28, W * 0.5, H * 0.46, H * 0.72);
    bg.addColorStop(0, '#091A22');
    bg.addColorStop(0.50, '#040911');
    bg.addColorStop(1, '#010307');
    ctx.fillStyle = bg;
    ctx.fillRect(-140, -140, W + 280, H + 280);

    // Silhuetas de raízes orgânicas grossas + veios bioluminescentes pulsando suave ao fundo
    const bgRoots = [
      [[34, -40], [82, H * 0.32], [18, H * 0.66], [92, H + 40]],
      [[W - 36, -40], [W - 94, H * 0.36], [W - 22, H * 0.68], [W - 86, H + 40]],
      [[-20, H * 0.24], [W * 0.30, H * 0.19], [W * 0.72, H * 0.28], [W + 20, H * 0.21]],
    ];
    for (let i = 0; i < bgRoots.length; i++) {
      const rp = bgRoots[i];
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(rp[0][0], rp[0][1]);
      ctx.bezierCurveTo(rp[1][0], rp[1][1], rp[2][0], rp[2][1], rp[3][0], rp[3][1]);
      ctx.strokeStyle = 'rgba(7, 16, 22, 0.92)';
      ctx.lineWidth = 22;
      ctx.stroke();

      const localPulse = 0.55 + 0.45 * Math.sin(localTime * 2.1 + i * 1.4);
      ctx.strokeStyle = `rgba(92, 245, 184, ${(0.34 * localPulse).toFixed(2)})`;
      ctx.lineWidth = 3.8;
      ctx.shadowColor = '#5CF5B8';
      ctx.shadowBlur = 18;
      ctx.stroke();

      // Micro pulso viajando pela raiz no escuro
      const u = (localTime * 0.22 + i * 0.37) % 1;
      const pt = sampleCubicBezier(rp[0], rp[1], rp[2], rp[3], u);
      ctx.fillStyle = 'rgba(176, 255, 228, 0.78)';
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, 4.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // Folhas botânicas bioluminescentes balançando devagar nas bordas
    const leafSpecs = [
      [62, H * 0.17, 56, 17, 0.45],
      [96, H * 0.24, 46, 14, 0.75],
      [W - 60, H * 0.18, 54, 16, Math.PI - 0.48],
      [W - 92, H * 0.26, 44, 13, Math.PI - 0.72],
      [54, H * 0.62, 52, 16, 0.28],
      [W - 56, H * 0.65, 50, 15, Math.PI - 0.32],
    ];
    for (let i = 0; i < leafSpecs.length; i++) {
      const [lx, ly, len, wid, ang] = leafSpecs[i];
      const sway = Math.sin(localTime * 1.35 + i * 1.7) * 0.08;
      const lAlpha = 0.34 + 0.24 * Math.sin(localTime * 2.0 + i * 1.2);
      ctx.save();
      ctx.shadowColor = '#5CF5B8';
      ctx.shadowBlur = 16;
      drawBotanicalLeaf(ctx, lx, ly, len, wid, ang + sway, {
        fill: `rgba(74, 232, 172, ${lAlpha.toFixed(2)})`,
        highlight: `rgba(190, 255, 232, ${(lAlpha * 1.2).toFixed(2)})`,
        stroke: null,
        lineWidth: 0,
      });
      ctx.restore();
    }

    // OLHINHOS DO GATO RUIVO PISCANDO NO GALHO AO FUNDO!
    const catX = W * 0.79;
    const catY = H * 0.245;
    const catBlink = blinkAmount(localTime, { seed: 303, minInterval: 2.2, maxInterval: 3.6 });
    const catOpen = 1 - catBlink;
    ctx.save();
    ctx.translate(catX, catY);
    // Silhueta sutil das orelhinhas do gato recortada no escuro
    ctx.fillStyle = '#071219';
    ctx.strokeStyle = `rgba(92, 245, 184, ${(0.22 * pulse).toFixed(2)})`;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-26, 6); ctx.lineTo(-30, -18); ctx.lineTo(-10, -6);
    ctx.lineTo(10, -6); ctx.lineTo(30, -18); ctx.lineTo(26, 6);
    ctx.quadraticCurveTo(0, 20, -26, 6);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Dois olhinhos âmbar felinos piscando com pupila vertical
    for (const ex of [-13, 13]) {
      ctx.save();
      ctx.translate(ex, 2);
      if (catOpen <= 0.16) {
        ctx.strokeStyle = '#F5CC38';
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        ctx.moveTo(-7, 1); ctx.quadraticCurveTo(0, 4, 7, 1);
        ctx.stroke();
      } else {
        ctx.scale(1, catOpen);
        ctx.shadowColor = '#FFB838';
        ctx.shadowBlur = 14;
        ctx.fillStyle = '#FFE066';
        ctx.beginPath();
        ctx.ellipse(0, 0, 8, 6.2, ex < 0 ? 0.12 : -0.12, 0, Math.PI * 2);
        ctx.fill();
        ctx.shadowBlur = 0;
        // Pupila vertical de gato
        ctx.fillStyle = '#0A0D12';
        ctx.beginPath();
        ctx.ellipse(0, 0, 2.1, 5.2, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#FFFFFF';
        ctx.beginPath();
        ctx.arc(-2.5, -2, 1.4, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
    ctx.restore();
  }

  // ---- CAMADA MID: SILHUETA RESPIRANDO + OLHOS EXPRESSIVOS DA PROTAGONISTA ----
  if (layer === 'all' || layer === 'mid') {
    const cx = W * 0.50;
    const cy = H * 0.475 + breathY;
    const headMicroTilt = lookX * 0.0024;
    const hairSway = Math.sin(localTime * 1.5) * 4.5;

    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(headMicroTilt);

    // Silhueta sutil dos ombros e cabelo longo respirando no breu (rim-light bioluminescente)
    ctx.save();
    ctx.fillStyle = '#03080E';
    ctx.strokeStyle = `rgba(98, 245, 194, ${(0.34 * pulse).toFixed(2)})`;
    ctx.lineWidth = 3.2;
    ctx.shadowColor = '#5CF5B8';
    ctx.shadowBlur = 14;
    // Ombros sutis
    ctx.beginPath();
    ctx.moveTo(-124, 240);
    ctx.quadraticCurveTo(-112, 148, -56, 136);
    ctx.lineTo(56, 136);
    ctx.quadraticCurveTo(112, 148, 124, 240);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Contorno limpo do cabelo ruivo + franja característica em "V" acima das sobrancelhas (sem linhas cruzando os olhos)
    ctx.beginPath();
    ctx.moveTo(-152, -32);
    ctx.quadraticCurveTo(-154, -172, 0, -166);
    ctx.quadraticCurveTo(154, -172, 152, -32);
    ctx.quadraticCurveTo(164, 92, 138 + hairSway, 212);
    ctx.lineTo(100 + hairSway * 0.7, 178);
    ctx.quadraticCurveTo(118, 72, 112, -56);
    ctx.lineTo(24, -68);
    ctx.lineTo(2, -104);
    ctx.lineTo(-20, -68);
    ctx.lineTo(-112, -56);
    ctx.quadraticCurveTo(-118, 72, -100 + hairSway * 0.7, 178);
    ctx.lineTo(-138 + hairSway, 212);
    ctx.quadraticCurveTo(-164, 92, -152, -32);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    // Sobrancelhas expressivas finas em rim-light acompanhando o alerta ao silêncio
    ctx.save();
    ctx.strokeStyle = `rgba(148, 255, 220, ${(0.42 * pulse).toFixed(2)})`;
    ctx.lineWidth = 3.2;
    const browLift = (eyeAlert - 1) * 75;
    ctx.beginPath();
    ctx.moveTo(-88, -50 - browLift);
    ctx.quadraticCurveTo(-56, -62 - browLift, -26, -48 - browLift * 0.5);
    ctx.moveTo(88, -50 - browLift);
    ctx.quadraticCurveTo(56, -62 - browLift, 26, -48 - browLift * 0.5);
    ctx.stroke();
    ctx.restore();

    // OLHOS GRANDES EXPRESSIVOS DA PROTAGONISTA BRILHANDO NO BREU
    for (const ex of [-56, 56]) {
      ctx.save();
      ctx.translate(ex, 6);
      if (eyeOpen <= 0.14) {
        ctx.strokeStyle = '#DCFFF2';
        ctx.shadowColor = '#88FFD4';
        ctx.shadowBlur = 12;
        ctx.lineWidth = 5.5;
        ctx.beginPath();
        ctx.arc(0, 6, 32, 0.12 * Math.PI, 0.88 * Math.PI);
        ctx.stroke();
      } else {
        ctx.scale(1, eyeOpen * eyeAlert);
        ctx.shadowColor = '#B2FFE2';
        ctx.shadowBlur = 26;
        ctx.fillStyle = '#F3FFFA';
        ctx.beginPath();
        ctx.arc(0, 0, 42, 0, Math.PI * 2);
        ctx.fill();
        ctx.shadowBlur = 0;

        // Sombra suave da pálpebra superior dando expressividade
        ctx.save();
        ctx.beginPath();
        ctx.arc(0, 0, 42, 0, Math.PI * 2);
        ctx.clip();
        ctx.fillStyle = 'rgba(18, 48, 48, 0.16)';
        ctx.fillRect(-44, -44, 88, 18);

        // Íris / pupila reagindo ao silêncio
        ctx.fillStyle = '#0D151F';
        ctx.beginPath();
        ctx.arc(lookX, lookY, 20.5, 0, Math.PI * 2);
        ctx.fill();

        // Anel sutil esmeralda refletido na íris
        ctx.strokeStyle = 'rgba(92, 245, 184, 0.48)';
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        ctx.arc(lookX, lookY, 17, 0.2 * Math.PI, 0.85 * Math.PI);
        ctx.stroke();

        // Dois brilhos especulares bioluminescentes
        ctx.fillStyle = '#B8FFE6';
        ctx.beginPath();
        ctx.arc(lookX - 7.5, lookY - 7.5, 6.8, 0, Math.PI * 2);
        ctx.arc(lookX + 6.5, lookY + 6.5, 3.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();

        // Contorno sutil escuro da esclera
        ctx.strokeStyle = 'rgba(16, 40, 36, 0.55)';
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        ctx.arc(0, 0, 42, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.restore();
    }
    ctx.restore();
  }

  // ---- CAMADA FG: ESPOROS LUMINOSOS FLUTUANDO EM 2 PROFUNDIDADES ----
  if (layer === 'all' || layer === 'fg') {
    for (let i = 0; i < 22; i++) {
      const isClose = i % 4 === 0;
      const speed = isClose ? 28 : 15;
      const fx = ((i * 119 + localTime * (speed + (i % 3) * 6)) % (W + 80)) - 40;
      const fy = ((i * 97 + Math.sin(localTime * 1.6 + i * 1.3) * 42 - localTime * (isClose ? 14 : 7)) % (H + 60) + (H + 60)) % (H + 60) - 30;
      const a = (isClose ? 0.36 : 0.52) * (0.45 + 0.55 * Math.sin(localTime * 3.8 + i * 1.9));
      const r = isClose ? 9.5 : 3.6;

      if (isClose) {
        const g = ctx.createRadialGradient(fx, fy, 1, fx, fy, r * 2.2);
        g.addColorStop(0, `rgba(148, 255, 214, ${a.toFixed(2)})`);
        g.addColorStop(1, 'rgba(92, 245, 184, 0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(fx, fy, r * 2.2, 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.fillStyle = `rgba(148, 255, 214, ${a.toFixed(2)})`;
        ctx.beginPath();
        ctx.arc(fx, fy, r, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  ctx.restore();
}

// =============================================================================
// 4. INSERTO GANCHO — ESCOTILHA ESPACIAL 04 FECHANDO C/ PISTÕES (ZERO CADEADO UI!)
// =============================================================================
export function drawInsertDoor4Challenge(ctx, W, H, t, lockU = 1, opts = {}) {
  const { timeScale = 1.0, layer = 'all' } = opts;
  const { localTime } = resolveEntityTime(t, timeScale);
  const lp = clamp01(lockU);
  const locked = lp >= 0.50;
  const slamProg = clamp01(lp / 0.50);
  const postU = locked ? clamp01((lp - 0.50) / 0.50) : 0;

  const dx = W * 0.11;
  const dy = H * 0.125;
  const dw = W * 0.78;
  const dh = H * 0.64;

  ctx.save();
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  // ---- CAMADA BG: CORREDOR ESPACIAL EM PERSPECTIVA + TERRA GIRANDO NO VISOR ----
  if (layer === 'all' || layer === 'bg') {
    const bg = ctx.createLinearGradient(0, 0, 0, H);
    bg.addColorStop(0, '#070C18');
    bg.addColorStop(0.55, '#121B2E');
    bg.addColorStop(1, '#090E1B');
    ctx.fillStyle = bg;
    ctx.fillRect(-120, -120, W + 240, H + 240);

    // Costelas estruturais do corredor espacial em perspectiva convergindo para a escotilha
    ctx.strokeStyle = 'rgba(42, 58, 86, 0.55)';
    ctx.lineWidth = 6;
    for (let i = 0; i < 3; i++) {
      const m = 24 + i * 36;
      roundRectPath(ctx, dx - m, dy - m * 0.6, dw + m * 2, dh + m * 1.4, 28);
      ctx.stroke();
    }
  }

  // ---- CAMADA MID: ESCOTILHA BLINDADA 04 + VISOR DA TERRA + PISTÕES + BARRA LUMINOSA ----
  if (layer === 'all' || layer === 'mid') {
    // Marco externo pesado de aço da escotilha 04
    roundRectPath(ctx, dx - 14, dy - 14, dw + 28, dh + 28, 30);
    const frameG = ctx.createLinearGradient(dx, dy, dx + dw, dy + dh);
    frameG.addColorStop(0, '#2F3B52');
    frameG.addColorStop(0.5, '#1D273B');
    frameG.addColorStop(1, '#121826');
    ctx.fillStyle = frameG;
    ctx.fill();
    ctx.strokeStyle = OUTLINE; ctx.lineWidth = 6; ctx.stroke();

    // Corpo metálico escovado da escotilha com fenda vertical fechando
    roundRectPath(ctx, dx, dy, dw, dh, 22);
    const doorG = ctx.createLinearGradient(dx, dy, dx + dw, dy + dh);
    doorG.addColorStop(0, '#2A364D');
    doorG.addColorStop(0.5, '#35445E');
    doorG.addColorStop(1, '#1D2638');
    ctx.fillStyle = doorG;
    ctx.fill();
    ctx.strokeStyle = OUTLINE; ctx.lineWidth = 5; ctx.stroke();

    // Visor panorâmico blindado revelando a Terra girando lá fora (com nuvens e flare!)
    const vx = dx + 46;
    const vy = dy + 88;
    const vw = dw - 92;
    const vh = dh * 0.40;
    roundRectPath(ctx, vx, vy, vw, vh, 16);
    ctx.fillStyle = '#050B18';
    ctx.fill();

    ctx.save();
    ctx.clip();
    // Estrelas no espaço
    for (let i = 0; i < 20; i++) {
      ctx.fillStyle = 'rgba(232, 246, 255, 0.72)';
      ctx.beginPath();
      ctx.arc(vx + ((i * 67) % vw), vy + ((i * 43) % (vh * 0.55)), 1.5, 0, Math.PI * 2);
      ctx.fill();
    }
    // Terra azul girando lá fora com nuvens e halo
    const ex = W * 0.50;
    const ey = vy + vh * 1.48;
    const er = vw * 0.86;
    const halo = ctx.createRadialGradient(ex, ey, er - 12, ex, ey, er + 44);
    halo.addColorStop(0, 'rgba(128, 226, 255, 0.92)');
    halo.addColorStop(0.45, 'rgba(66, 168, 248, 0.36)');
    halo.addColorStop(1, 'rgba(66, 168, 248, 0)');
    ctx.fillStyle = halo;
    ctx.fillRect(vx, vy, vw, vh);

    ctx.fillStyle = '#1868BA';
    ctx.beginPath(); ctx.arc(ex, ey, er, 0, Math.PI * 2); ctx.fill();
    // Nuvens deslizando
    ctx.fillStyle = 'rgba(230, 248, 255, 0.45)';
    const cDrift = (localTime * 36) % (vw + 160);
    for (let c = 0; c < 4; c++) {
      ctx.beginPath();
      ctx.ellipse(vx + ((cDrift + c * 115) % (vw + 160)) - 80, vy + vh * 0.68 + (c % 2) * 28, 66, 11, -0.06, 0, Math.PI * 2);
      ctx.fill();
    }

    // Persiana blindada descendo parcialmente no topo/base do visor ao travar!
    const shutterH = lerp(0, vh * 0.16, Math.pow(slamProg, 1.8));
    if (shutterH > 1) {
      ctx.fillStyle = '#1C2638';
      ctx.fillRect(vx, vy, vw, shutterH);
      ctx.fillRect(vx, vy + vh - shutterH, vw, shutterH);
    }
    // Reflexo diagonal no vidro blindado
    ctx.fillStyle = 'rgba(200, 240, 255, 0.12)';
    ctx.beginPath();
    ctx.moveTo(vx + 36, vy); ctx.lineTo(vx + 104, vy);
    ctx.lineTo(vx + 22, vy + vh); ctx.lineTo(vx - 16, vy + vh);
    ctx.closePath(); ctx.fill();
    ctx.restore();

    roundRectPath(ctx, vx, vy, vw, vh, 16);
    ctx.strokeStyle = locked ? '#F04E2A' : '#5CEEFF';
    ctx.lineWidth = 4.2;
    ctx.stroke();

    // PISTÕES HIDRÁULICOS PESADOS ENCAIXANDO NA PARTE INFERIOR DA ESCOTILHA (ZERO CADEADO UI!)
    const boltTravel = lerp(82, 0, Math.pow(slamProg, 2.0));
    for (const by of [dy + dh * 0.65, dy + dh * 0.81]) {
      for (const side of [-1, 1]) {
        const edge = W * 0.5 + side * boltTravel;
        // Cilindro
        const cx = side < 0 ? dx + 18 : dx + dw - 134;
        roundRectPath(ctx, cx, by - 18, 116, 36, 7);
        ctx.fillStyle = '#243044'; ctx.fill();
        ctx.strokeStyle = OUTLINE; ctx.lineWidth = 3.8; ctx.stroke();
        // Haste cromada avançando até o centro
        const rx = side < 0 ? edge - 92 : edge;
        roundRectPath(ctx, rx, by - 12, 92, 24, 5);
        const chr = ctx.createLinearGradient(0, by - 12, 0, by + 12);
        chr.addColorStop(0, '#DCE6F2');
        chr.addColorStop(0.5, '#8A9BB2');
        chr.addColorStop(1, '#4C5A70');
        ctx.fillStyle = chr; ctx.fill(); ctx.stroke();
      }
    }

    // Cabeçote superior: Badge "4" + Barra luminosa industrial verde -> âmbar/vermelho implacável!
    const pulse = 0.78 + 0.22 * Math.sin(localTime * 9.5);
    const barCol = locked ? '#F04E2A' : '#42E296';
    const barGlow = ctx.createRadialGradient(W * 0.5, dy + 42, 12, W * 0.5, dy + 42, 185);
    barGlow.addColorStop(0, locked ? `rgba(240, 78, 42, ${(0.56 * pulse).toFixed(2)})` : 'rgba(66, 226, 150, 0.28)');
    barGlow.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = barGlow;
    ctx.beginPath(); ctx.arc(W * 0.5, dy + 42, 185, 0, Math.PI * 2); ctx.fill();

    // Barra de contenção horizontal
    roundRectPath(ctx, dx + 112, dy + 30, dw - 156, 24, 7);
    ctx.fillStyle = '#0C121D'; ctx.fill();
    ctx.strokeStyle = OUTLINE; ctx.lineWidth = 3.2; ctx.stroke();
    roundRectPath(ctx, dx + 118, dy + 35, dw - 168, 14, 5);
    ctx.fillStyle = barCol;
    ctx.shadowColor = barCol;
    ctx.shadowBlur = locked ? 22 : 10;
    ctx.fill();
    ctx.shadowBlur = 0;

    // Estêncil circular industrial "4"
    ctx.beginPath(); ctx.arc(dx + 64, dy + 42, 34, 0, Math.PI * 2);
    ctx.fillStyle = locked ? '#F04E2A' : '#F5CC38';
    ctx.fill();
    ctx.strokeStyle = OUTLINE; ctx.lineWidth = 4.6; ctx.stroke();
    ctx.fillStyle = locked ? '#FFF8F2' : '#141923';
    ctx.font = '800 38px "Montserrat", system-ui, sans-serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('4', dx + 64, dy + 44);
  }

  // ---- CAMADA FG: VAPOR DE PRESSURIZAÇÃO + FAÍSCAS + LUZ DE ALERTA ----
  if (layer === 'all' || layer === 'fg') {
    if (locked && postU < 0.85) {
      const vU = postU / 0.85;
      for (const py of [dy + dh * 0.65, dy + dh * 0.81]) {
        for (const side of [-1, 1]) {
          const px = W * 0.5 + side * (22 + vU * 155);
          const pr = 18 + vU * 34;
          const pg = ctx.createRadialGradient(px, py, 2, px, py, pr);
          pg.addColorStop(0, `rgba(214, 242, 255, ${((1 - vU) * 0.36).toFixed(3)})`);
          pg.addColorStop(1, 'rgba(214, 242, 255, 0)');
          ctx.fillStyle = pg;
          ctx.beginPath(); ctx.arc(px, py, pr, 0, Math.PI * 2); ctx.fill();
        }
      }
    }

    drawLampCone(ctx, W * 0.5, 0, {
      widthTop: 76,
      widthBottom: 380,
      length: H * 0.62,
      color: locked ? '240, 88, 42' : '116, 224, 255',
      alpha: 0.16,
    });
  }

  ctx.restore();
}

// =============================================================================
// 5A. NOVO INSERTO CASA 1 — MÃO / REGADOR CUIDANDO DA PAREDE-HORTA COM GOTAS VIVAS
// =============================================================================
export function drawInsertRootWateringHands(ctx, W, H, t, opts = {}) {
  const { timeScale = 1.0, layer = 'all' } = opts;
  const { localTime } = resolveEntityTime(t, timeScale);
  const breath = idleBreath(localTime, 2.8);
  const breathY = (breath - 0.5) * 6;
  const pourWave = Math.sin(localTime * 2.4);
  const wind = Math.sin(localTime * 1.45) * 5;

  ctx.save();
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  // ---- CAMADA BG: PAREDE ORGÂNICA DE MADEIRA + JANELA SOLAR + VEIO BIOLUMINESCENTE ----
  if (layer === 'all' || layer === 'bg') {
    const wall = ctx.createLinearGradient(0, 0, W, H);
    wall.addColorStop(0, '#F1E3C2');
    wall.addColorStop(0.55, '#DFCA9E');
    wall.addColorStop(1, '#BC9E72');
    ctx.fillStyle = wall;
    ctx.fillRect(-120, -120, W + 240, H + 240);

    // Tábuas orgânicas verticais de madeira + veios sutis (zero parede lisa)
    ctx.strokeStyle = 'rgba(116, 78, 44, 0.22)';
    ctx.lineWidth = 2.6;
    for (let x = -40; x < W + 60; x += 68) {
      ctx.beginPath();
      ctx.moveTo(x, -80);
      ctx.bezierCurveTo(x + 8, H * 0.35, x - 6, H * 0.72, x + 4, H + 80);
      ctx.stroke();
    }

    // Fresta de janela em arco no topo-direito deixando entrar luz solar intensa
    const winGlow = ctx.createRadialGradient(W * 0.92, H * 0.08, 12, W * 0.92, H * 0.08, W * 0.72);
    winGlow.addColorStop(0, 'rgba(255, 250, 205, 0.72)');
    winGlow.addColorStop(0.5, 'rgba(255, 240, 178, 0.22)');
    winGlow.addColorStop(1, 'rgba(255, 240, 178, 0)');
    ctx.fillStyle = winGlow;
    ctx.fillRect(-80, -80, W + 160, H + 160);

    // Raiz orgânica atravessando o fundo com brilho verde sutil
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(-40, H * 0.22);
    ctx.bezierCurveTo(W * 0.28, H * 0.18, W * 0.56, H * 0.30, W + 40, H * 0.25);
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 26;
    ctx.stroke();
    ctx.strokeStyle = '#9D6D44';
    ctx.lineWidth = 18;
    ctx.stroke();
    const veinAlpha = 0.45 + 0.25 * Math.sin(localTime * 2.9);
    ctx.strokeStyle = `rgba(92, 245, 184, ${veinAlpha.toFixed(2)})`;
    ctx.lineWidth = 4.5;
    ctx.shadowColor = '#5CF5B8';
    ctx.shadowBlur = 12;
    ctx.stroke();
    ctx.restore();
  }

  // ---- CAMADA MID: PROTAGONISTA DE PERFIL + MÃOS NO REGADOR + GOTAS + PAREDE-HORTA ----
  if (layer === 'all' || layer === 'mid') {
    // 1. PAREDE-HORTA ORGÂNICA À DIREITA (2 jardineiras esculpidas em madeira viva + folhas que vibram ao receber água!)
    const gardenX = W * 0.54;
    const tiers = [
      { y: H * 0.55, w: W * 0.48, hitPhase: 0.0 },
      { y: H * 0.76, w: W * 0.50, hitPhase: 0.48 },
    ];

    for (let ti = 0; ti < tiers.length; ti++) {
      const tier = tiers[ti];
      // Calha de raiz/madeira curva ancorada na parede direita
      ctx.save();
      roundRectPath(ctx, gardenX, tier.y, tier.w + 40, 42, 18);
      const boxGrad = ctx.createLinearGradient(gardenX, tier.y, gardenX, tier.y + 42);
      boxGrad.addColorStop(0, '#B88052');
      boxGrad.addColorStop(1, '#7D5132');
      ctx.fillStyle = boxGrad;
      ctx.fill();
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 4.2;
      ctx.stroke();

      // Terra escura orgânica + musgo na borda
      ctx.fillStyle = '#4B3626';
      ctx.beginPath();
      ctx.ellipse(gardenX + tier.w * 0.46, tier.y + 4, tier.w * 0.42, 11, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 2.6;
      ctx.stroke();

      // Folhas botânicas exuberantes reagindo FISICAMENTE ao impacto das gotas d'água!
      for (let li = 0; li < 6; li++) {
        const lx = gardenX + 26 + li * 48;
        const ly = tier.y + 4;
        // Pulso elástico quando a gota atinge a folha
        const dropCycle = (localTime * 2.8 + tier.hitPhase + li * 0.19) % 1;
        const hitImpulse = dropCycle > 0.72
          ? Math.sin(((dropCycle - 0.72) / 0.28) * Math.PI * 3) * Math.exp(-(dropCycle - 0.72) * 8) * 0.22
          : 0;
        const baseAng = -1.78 + (li - 2.5) * 0.24;
        const leafSway = Math.sin(localTime * 2.1 + li + ti) * 0.04 + hitImpulse;
        const leafLen = 84 + (li % 3) * 18;
        const leafWid = 26 + (li % 2) * 7;
        const fillCol = li % 3 === 0 ? '#3E9A4E' : (li % 3 === 1 ? '#58BD60' : '#7FD46A');

        drawBotanicalLeaf(ctx, lx, ly, leafLen, leafWid, baseAng + leafSway, {
          fill: fillCol,
          highlight: 'rgba(225, 255, 200, 0.48)',
          lineWidth: 3.0,
          curl: hitImpulse * 28,
        });

        // Gota de orvalho escorrendo pela folha
        const dewU = (localTime * 0.9 + li * 0.27 + ti * 0.5) % 1;
        const dx = lx + Math.cos(baseAng + leafSway) * (leafLen * (0.35 + dewU * 0.52));
        const dy = ly + Math.sin(baseAng + leafSway) * (leafLen * (0.35 + dewU * 0.52));
        ctx.fillStyle = 'rgba(186, 248, 255, 0.92)';
        ctx.beginPath();
        ctx.arc(dx, dy, 4.2, 0, Math.PI * 2);
        ctx.fill();

        // Respingo vivo no instante do impacto da gota!
        if (dropCycle > 0.72 && dropCycle < 0.92 && ti === 0 && li >= 0 && li <= 3) {
          const spU = (dropCycle - 0.72) / 0.20;
          const ix = lx + Math.cos(baseAng) * leafLen * 0.72;
          const iy = ly + Math.sin(baseAng) * leafLen * 0.72;
          ctx.fillStyle = `rgba(175, 245, 255, ${(1 - spU).toFixed(2)})`;
          for (const dir of [-1, 0, 1]) {
            ctx.beginPath();
            ctx.arc(ix + dir * spU * 24, iy - Math.sin(spU * Math.PI) * 18, 3.2 * (1 - spU * 0.4), 0, Math.PI * 2);
            ctx.fill();
          }
        }
      }

      // Ramos pendentes caindo na frente da jardineira
      for (let v = 0; v < 3; v++) {
        const vx = gardenX + 46 + v * 92;
        const vSway = Math.sin(localTime * 1.9 + v + ti) * 7;
        ctx.strokeStyle = '#387D42';
        ctx.lineWidth = 3.2;
        ctx.beginPath();
        ctx.moveTo(vx, tier.y + 34);
        ctx.quadraticCurveTo(vx + vSway * 0.5, tier.y + 72, vx + vSway, tier.y + 106);
        ctx.stroke();
        drawBotanicalLeaf(ctx, vx + vSway * 0.6, tier.y + 72, 24, 9, 0.7, { fill: '#64C268', lineWidth: 2 });
        drawBotanicalLeaf(ctx, vx + vSway, tier.y + 104, 22, 8.5, 1.35, { fill: '#4AA854', lineWidth: 2 });
      }
      ctx.restore();
    }

    // 2. PROTAGONISTA EM CLOSE DE PERFIL (ESQUERDA) — VIVA (respirando, piscando, acompanhando a água!)
    const protX = W * 0.14;
    const protY = H * 0.66 + breathY;
    const headTilt = 0.08 + pourWave * 0.045;
    const hairSway = Math.sin(localTime * 1.8 - 0.6) * 7;
    const blink = blinkAmount(localTime, { seed: 2051, minInterval: 2.2, maxInterval: 3.6 });
    const eyeOpen = 1 - blink;

    ctx.save();
    ctx.translate(protX, protY);

    // Manto traseiro do cabelo ruivo
    ctx.save();
    ctx.translate(0, -172);
    ctx.rotate(headTilt);
    ctx.beginPath();
    ctx.moveTo(-98, -32);
    ctx.quadraticCurveTo(-132 + hairSway * 0.5, 76, -86 + hairSway, 212);
    ctx.lineTo(-32 + hairSway * 0.7, 178);
    ctx.lineTo(14 + hairSway * 0.5, 206);
    ctx.quadraticCurveTo(36, 98, 22, -20);
    ctx.closePath();
    ctx.fillStyle = HAIR_DARK;
    ctx.fill();
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 4.5;
    ctx.stroke();
    ctx.restore();

    // Ombro/tronco com túnica cinza e faixas laranja respirando
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(-95, -52);
    ctx.lineTo(68, -52);
    ctx.lineTo(106, 210);
    ctx.lineTo(-125, 210);
    ctx.closePath();
    ctx.fillStyle = TUNIC_GRAY;
    ctx.fill();
    ctx.save();
    ctx.clip();
    ctx.fillStyle = BAND_ORANGE;
    ctx.fillRect(-130, 8, 250, 22);
    ctx.fillRect(-130, 92, 250, 22);
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 3.5;
    ctx.strokeRect(-130, 8, 250, 22);
    ctx.strokeRect(-130, 92, 250, 22);
    ctx.restore();
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 4.8;
    ctx.stroke();
    ctx.restore();

    // Cabeça de perfil 3/4 sorrindo serena olhando as gotas
    ctx.save();
    ctx.translate(8, -172);
    ctx.rotate(headTilt);
    ctx.beginPath();
    ctx.ellipse(0, 0, 92, 86, 0, 0, Math.PI * 2);
    ctx.fillStyle = FACE_IVORY;
    ctx.fill();
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 4.6;
    ctx.stroke();

    // Blush suave + olhos vivos acompanhando o jato d'água
    ctx.fillStyle = 'rgba(232, 118, 108, 0.28)';
    ctx.beginPath();
    ctx.ellipse(38, 24, 15, 9, 0.1, 0, Math.PI * 2);
    ctx.fill();

    for (const [ex, er] of [[14, 24], [60, 20]]) {
      ctx.save();
      ctx.translate(ex, 2);
      if (eyeOpen <= 0.14) {
        ctx.strokeStyle = OUTLINE;
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.arc(0, 4, er * 0.68, 0.15 * Math.PI, 0.85 * Math.PI);
        ctx.stroke();
      } else {
        ctx.scale(1, eyeOpen);
        ctx.beginPath();
        ctx.arc(0, 0, er, 0, Math.PI * 2);
        ctx.fillStyle = '#FFFFFF';
        ctx.fill();
        ctx.strokeStyle = OUTLINE;
        ctx.lineWidth = 3.8;
        ctx.stroke();
        const gx = 8 + pourWave * 1.4;
        const gy = 5 + pourWave * 1.2;
        ctx.fillStyle = '#1E232B';
        ctx.beginPath();
        ctx.arc(gx, gy, er * 0.56, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#FFFFFF';
        ctx.beginPath();
        ctx.arc(gx - 4.5, gy - 4.8, er * 0.21, 0, Math.PI * 2);
        ctx.arc(gx + 4.2, gy + 4.0, er * 0.11, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    // Sorriso leve de cuidado
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 3.8;
    ctx.beginPath();
    ctx.arc(38, 34, 15, 0.12 * Math.PI, 0.78 * Math.PI);
    ctx.stroke();

    // Cabelo ruivo frontal com franja em "V" + mecha balançando
    ctx.beginPath();
    ctx.moveTo(-104, -22);
    ctx.quadraticCurveTo(-108, -114, 0, -112);
    ctx.quadraticCurveTo(104, -110, 98, -22);
    ctx.lineTo(36, -22);
    ctx.lineTo(24, -52);
    ctx.lineTo(14, -22);
    ctx.lineTo(-24, -22);
    ctx.quadraticCurveTo(-16 + hairSway * 0.4, 58, -42 + hairSway * 0.85, 146);
    ctx.lineTo(-84 + hairSway * 0.7, 122);
    ctx.quadraticCurveTo(-114 + hairSway * 0.3, 44, -104, -22);
    ctx.closePath();
    ctx.fillStyle = HAIR_MAIN;
    ctx.fill();
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 4.6;
    ctx.stroke();
    ctx.restore();

    // 3. BRAÇOS E MÃOS INCLINANDO O REGADOR SOLARPUNK EM CLOSE + ARCO DE GOTAS VIVAS
    const canX = W * 0.28;
    const canY = -12 + pourWave * 10;
    const canAngle = 0.34 + pourWave * 0.08;

    // Braço de apoio (esquerdo) segurando a base do regador
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 14;
    ctx.beginPath();
    ctx.moveTo(28, -24);
    ctx.quadraticCurveTo(110, 26, canX - 24, canY + 34);
    ctx.stroke();
    // Braço principal (direito) segurando a alça traseira
    ctx.beginPath();
    ctx.moveTo(4, -28);
    ctx.quadraticCurveTo(86, -42, canX - 66, canY - 12);
    ctx.stroke();

    // Regador detalhado em close
    ctx.save();
    ctx.translate(canX, canY);
    ctx.rotate(canAngle);

    // Alça traseira metálica
    ctx.beginPath();
    ctx.arc(-56, -4, 34, Math.PI * 0.42, Math.PI * 1.58);
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 11;
    ctx.stroke();
    ctx.strokeStyle = '#C77A44';
    ctx.lineWidth = 5;
    ctx.stroke();

    // Bico longo e elegante + crivo de latão perfurado
    ctx.beginPath();
    ctx.moveTo(48, 12);
    ctx.lineTo(136, -34);
    ctx.lineTo(128, -46);
    ctx.lineTo(42, -8);
    ctx.closePath();
    ctx.fillStyle = '#48C996';
    ctx.fill();
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 4.4;
    ctx.stroke();

    // Crivo (chuveirinho de cobre)
    ctx.save();
    ctx.translate(138, -42);
    ctx.rotate(0.55);
    ctx.beginPath();
    ctx.ellipse(0, 0, 12, 24, 0, 0, Math.PI * 2);
    ctx.fillStyle = '#DF9350';
    ctx.fill();
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 4;
    ctx.stroke();
    ctx.fillStyle = '#382214';
    for (let h = -12; h <= 12; h += 6) {
      ctx.beginPath();
      ctx.arc(3, h, 2, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();

    // Corpo do regador Solarpunk (verde-menta + faixa cobre + brilho especular)
    roundRectPath(ctx, -58, -42, 112, 82, 20);
    const canGrad = ctx.createLinearGradient(-58, -42, 54, 40);
    canGrad.addColorStop(0, '#72ECB8');
    canGrad.addColorStop(0.55, '#46C892');
    canGrad.addColorStop(1, '#2D946C');
    ctx.fillStyle = canGrad;
    ctx.fill();
    ctx.save();
    ctx.clip();
    ctx.fillStyle = '#DF9350';
    ctx.fillRect(-60, -14, 118, 18);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.34)';
    ctx.fillRect(-44, -36, 82, 10);
    ctx.restore();
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 4.6;
    ctx.stroke();

    // Mão esquerda apoiando embaixo + mão direita segurando a alça
    ctx.fillStyle = OUTLINE;
    ctx.beginPath();
    ctx.ellipse(-74, -6, 17, 15, -0.2, 0, Math.PI * 2);
    ctx.ellipse(-18, 42, 18, 14, 0.25, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // 4. ARCOS PARABÓLICOS DE GOTAS D'ÁGUA VIVAS SAINDO DO CRIVO ATÉ A HORTA!
    const nozzleWorldX = canX + Math.cos(canAngle) * 144 - Math.sin(canAngle) * (-40);
    const nozzleWorldY = canY + Math.sin(canAngle) * 144 + Math.cos(canAngle) * (-40);

    for (let stream = 0; stream < 4; stream++) {
      const spreadX = 115 + stream * 42;
      const spreadY = 235 + (stream % 2) * 55;
      // Fio sutil de água translúcida conectando o fluxo
      ctx.save();
      ctx.strokeStyle = 'rgba(155, 238, 255, 0.28)';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(nozzleWorldX, nozzleWorldY + (stream - 1.5) * 6);
      ctx.quadraticCurveTo(
        nozzleWorldX + spreadX * 0.56,
        nozzleWorldY + spreadY * 0.16,
        nozzleWorldX + spreadX,
        nozzleWorldY + spreadY
      );
      ctx.stroke();
      ctx.restore();

      // Gotas individuais brilhantes descendo em arco com gravidade
      for (let d = 0; d < 5; d++) {
        const u = (localTime * 2.15 + stream * 0.17 + d * 0.20) % 1;
        const dx = nozzleWorldX + spreadX * u;
        const dy = nozzleWorldY + (stream - 1.5) * 5 + spreadY * (0.18 * u + 0.82 * u * u);
        const tangent = Math.atan2(spreadY * (0.18 + 1.64 * u), spreadX);

        ctx.save();
        ctx.translate(dx, dy);
        ctx.rotate(tangent);
        ctx.fillStyle = d % 2 === 0 ? '#8BE8FF' : '#D0FAFF';
        ctx.beginPath();
        ctx.moveTo(9, 0);
        ctx.quadraticCurveTo(0, -5.5, -9, 0);
        ctx.quadraticCurveTo(0, 5.5, 9, 0);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = 'rgba(38, 86, 118, 0.55)';
        ctx.lineWidth = 1.6;
        ctx.stroke();
        // Brilho especular branco na gota
        ctx.fillStyle = '#FFFFFF';
        ctx.beginPath();
        ctx.arc(2.5, -1.5, 1.8, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    }
    ctx.restore(); // fim da protagonista + regador
  }

  // ---- CAMADA FG: FEIXE DE SOL + POEIRA DOURADA BRILHANDO + FOLHAGEM EM PARALAXE ----
  if (layer === 'all' || layer === 'fg') {
    const sunPulse = 0.82 + 0.18 * Math.sin(localTime * 1.9);
    const beam = ctx.createLinearGradient(W, 0, W * 0.18, H * 0.85);
    beam.addColorStop(0, `rgba(255, 248, 192, ${(0.38 * sunPulse).toFixed(3)})`);
    beam.addColorStop(0.6, `rgba(255, 240, 170, ${(0.14 * sunPulse).toFixed(3)})`);
    beam.addColorStop(1, 'rgba(255, 240, 170, 0)');
    ctx.fillStyle = beam;
    ctx.beginPath();
    ctx.moveTo(W * 0.58, -40);
    ctx.lineTo(W + 60, -40);
    ctx.lineTo(W * 0.56, H + 40);
    ctx.lineTo(W * 0.04, H + 40);
    ctx.closePath();
    ctx.fill();

    // Poeira dourada brilhando no feixe de sol
    for (let i = 0; i < 20; i++) {
      const mx = ((i * 89 + localTime * (14 + (i % 4) * 4)) % (W + 40)) - 20;
      const my = ((i * 113 - localTime * (10 + (i % 3) * 5) + Math.sin(localTime * 1.7 + i) * 18) % H + H) % H;
      const a = 0.35 + 0.55 * Math.sin(localTime * 3.6 + i * 2.1);
      ctx.fillStyle = `rgba(255, 246, 178, ${a.toFixed(2)})`;
      ctx.beginPath();
      ctx.arc(mx, my, i % 4 === 0 ? 5.2 : 2.8, 0, Math.PI * 2);
      ctx.fill();
    }

    // Folhas de primeiro plano balançando no canto superior esquerdo e inferior direito
    ctx.save();
    ctx.translate(-16, H * 0.06);
    ctx.rotate(wind * 0.008);
    drawBotanicalLeaf(ctx, 0, 0, 128, 36, 0.35, { fill: '#2B6E3A', lineWidth: 3.4 });
    drawBotanicalLeaf(ctx, 18, 42, 108, 30, 0.62, { fill: '#3E8F4B', lineWidth: 3.2 });
    ctx.restore();

    ctx.save();
    ctx.translate(W + 18, H * 0.90);
    ctx.rotate(-wind * 0.009);
    drawBotanicalLeaf(ctx, 0, 0, 140, 38, -2.55, { fill: '#255E32', lineWidth: 3.6 });
    drawBotanicalLeaf(ctx, -28, -32, 114, 30, -2.25, { fill: '#3B8A48', lineWidth: 3.2 });
    ctx.restore();
  }

  ctx.restore();
}

// =============================================================================
// 5B. INSERTO INTERIOR CASA 1 — PRATELEIRA ORGÂNICA, GATO VIVO, CAFÉ, ABELHA FIG-8, CASCATA
// =============================================================================
export function drawInsertRootInteriorClose(ctx, W, H, t, opts = {}) {
  const { timeScale = 1.0, layer = 'all' } = opts;
  const { localTime } = resolveEntityTime(t, timeScale);
  const wind = Math.sin(localTime * 1.4) * 6;

  ctx.save();
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  // ---- CAMADA BG: PAREDE ORGÂNICA DE MADEIRA + JANELA + CASCATA CORRENDO + RAIZ PULSANDO ----
  if (layer === 'all' || layer === 'bg') {
    const wall = ctx.createLinearGradient(0, 0, W, H);
    wall.addColorStop(0, '#F0E2C2');
    wall.addColorStop(0.55, '#DFCA9E');
    wall.addColorStop(1, '#BFA278');
    ctx.fillStyle = wall;
    ctx.fillRect(-120, -120, W + 240, H + 240);

    // Tábuas orgânicas verticais com textura real (zero parede lisa)
    for (let x = -40; x < W + 80; x += 62) {
      ctx.fillStyle = (Math.floor(x / 62) % 2 === 0) ? 'rgba(136, 96, 58, 0.08)' : 'rgba(255, 245, 220, 0.06)';
      ctx.fillRect(x, -80, 32, H + 160);
      ctx.strokeStyle = 'rgba(104, 70, 38, 0.18)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(x, -80);
      ctx.lineTo(x, H + 80);
      ctx.stroke();
    }

    // Nicho rústico na parede direita com potes de vidro e raminho pendente
    ctx.save();
    roundRectPath(ctx, W * 0.66, H * 0.13, 195, 118, 22);
    ctx.fillStyle = '#B79367';
    ctx.fill();
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 3.8;
    ctx.stroke();
    // Vasinhos no nicho
    for (const [vx, vh, col] of [[W * 0.72, 46, '#C86B49'], [W * 0.80, 56, '#5A9E86'], [W * 0.87, 38, '#E0B454']]) {
      roundRectPath(ctx, vx - 15, H * 0.13 + 114 - vh, 30, vh, 8);
      ctx.fillStyle = col;
      ctx.fill();
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 2.8;
      ctx.stroke();
    }
    ctx.restore();

    // Cascata interna correndo ao fundo esquerdo em canal de pedra com musgo e névoa!
    const wfX = 44;
    const wfW = 148;
    ctx.save();
    // Rochas/bordas orgânicas da cascata
    ctx.fillStyle = '#737E78';
    ctx.fillRect(wfX - 16, -60, wfW + 32, H + 120);
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 4.5;
    ctx.strokeRect(wfX - 16, -60, wfW + 32, H + 120);

    // Correnteza em camadas
    const wfGrad = ctx.createLinearGradient(wfX, 0, wfX + wfW, H);
    wfGrad.addColorStop(0, '#96E8FF');
    wfGrad.addColorStop(0.5, '#54C0E8');
    wfGrad.addColorStop(1, '#318EBA');
    ctx.fillStyle = wfGrad;
    ctx.fillRect(wfX, -60, wfW, H + 120);

    ctx.save();
    ctx.beginPath();
    ctx.rect(wfX, -60, wfW, H + 120);
    ctx.clip();
    // Fitas ondulantes rápidas descendo
    for (let i = 0; i < 9; i++) {
      const sy = ((localTime * (210 + (i % 3) * 48) + i * 165) % (H + 180)) - 120;
      const sx = wfX + 14 + i * 15 + Math.sin(localTime * 4.5 + i) * 3.5;
      ctx.strokeStyle = i % 2 === 0 ? 'rgba(255, 255, 255, 0.72)' : 'rgba(205, 250, 255, 0.45)';
      ctx.lineWidth = i % 2 === 0 ? 5 : 3;
      ctx.beginPath();
      ctx.moveTo(sx, sy);
      ctx.quadraticCurveTo(sx + 6, sy + 45, sx - 3, sy + 96);
      ctx.stroke();
    }
    // Névoa viva subindo na base da cascata
    for (let m = 0; m < 10; m++) {
      const u = (localTime * 0.85 + m * 0.11) % 1;
      const mx = wfX + 18 + ((m * 31) % (wfW - 36));
      const my = H * 0.86 - u * 160;
      ctx.fillStyle = `rgba(232, 252, 255, ${((1 - u) * 0.48).toFixed(2)})`;
      ctx.beginPath();
      ctx.arc(mx, my, 12 + u * 22, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();

    // Musgo e folhinhas agarradas na pedra da cascata
    for (const [mx, my, ang] of [[wfX - 10, H * 0.24, 0.4], [wfX + wfW + 10, H * 0.34, 2.6], [wfX + wfW + 8, H * 0.48, 2.8]]) {
      drawBotanicalLeaf(ctx, mx, my, 38, 13, ang + Math.sin(localTime * 2.2 + my) * 0.08, {
        fill: '#4CA858', lineWidth: 2.4,
      });
    }
    ctx.restore();

    // Raiz luminosa viva atravessando a parede atrás da prateleira
    ctx.save();
    const rPts = [[wfX + wfW + 10, H * 0.30], [W * 0.45, H * 0.35], [W * 0.70, H * 0.23], [W + 40, H * 0.29]];
    ctx.beginPath();
    ctx.moveTo(rPts[0][0], rPts[0][1]);
    ctx.bezierCurveTo(rPts[1][0], rPts[1][1], rPts[2][0], rPts[2][1], rPts[3][0], rPts[3][1]);
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 22;
    ctx.stroke();
    ctx.strokeStyle = '#8F603B';
    ctx.lineWidth = 14;
    ctx.stroke();
    const rPulse = 0.65 + 0.35 * Math.sin(localTime * 3.0);
    ctx.strokeStyle = `rgba(92, 245, 184, ${rPulse.toFixed(2)})`;
    ctx.lineWidth = 5;
    ctx.shadowColor = '#5CF5B8';
    ctx.shadowBlur = 16;
    ctx.stroke();
    // Ponto de luz viajando pelo veio
    const bp = sampleCubicBezier(rPts[0], rPts[1], rPts[2], rPts[3], (localTime * 0.32) % 1);
    ctx.fillStyle = '#D8FFF0';
    ctx.beginPath();
    ctx.arc(bp.x, bp.y, 5.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // ---- CAMADA MID: PRATELEIRA/GALHO ORGÂNICO + GATO RESPIRANDO/RABO + CANECA VAPOR + ABELHA FIG-8 ----
  if (layer === 'all' || layer === 'mid') {
    const shelfY = H * 0.565;

    // Prateleira esculpida em galho vivo com casca orgânica, nós de madeira e musgo
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(-40, shelfY - 4);
    ctx.bezierCurveTo(W * 0.28, shelfY - 12, W * 0.65, shelfY + 6, W + 40, shelfY - 6);
    ctx.lineTo(W + 40, shelfY + 56);
    ctx.bezierCurveTo(W * 0.72, shelfY + 72, W * 0.35, shelfY + 46, -40, shelfY + 62);
    ctx.closePath();
    const shGrad = ctx.createLinearGradient(0, shelfY - 10, 0, shelfY + 68);
    shGrad.addColorStop(0, '#BC8552');
    shGrad.addColorStop(0.35, '#9B683E');
    shGrad.addColorStop(1, '#684225');
    ctx.fillStyle = shGrad;
    ctx.fill();

    ctx.save();
    ctx.clip();
    // Veios orgânicos e nó de madeira no galho
    ctx.strokeStyle = 'rgba(62, 34, 16, 0.38)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-20, shelfY + 18);
    ctx.bezierCurveTo(W * 0.30, shelfY + 10, W * 0.62, shelfY + 30, W + 20, shelfY + 16);
    ctx.moveTo(-20, shelfY + 40);
    ctx.bezierCurveTo(W * 0.38, shelfY + 48, W * 0.70, shelfY + 34, W + 20, shelfY + 46);
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(W * 0.44, shelfY + 30, 24, 9, -0.06, 0, Math.PI * 2);
    ctx.stroke();
    // Brilho quente superior da prateleira
    ctx.fillStyle = 'rgba(255, 242, 200, 0.22)';
    ctx.fillRect(-40, shelfY - 12, W + 80, 14);
    ctx.restore();

    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 4.8;
    ctx.stroke();

    // Suporte de galho curvado sob a prateleira
    ctx.beginPath();
    ctx.moveTo(W * 0.22, shelfY + 54);
    ctx.quadraticCurveTo(W * 0.14, shelfY + 115, W * 0.08, shelfY + 160);
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 18;
    ctx.stroke();
    ctx.strokeStyle = '#7E5230';
    ctx.lineWidth = 10;
    ctx.stroke();
    ctx.restore();

    // Pilha de 2 livros botânicos no centro-esquerdo (dando vida à prateleira)
    ctx.save();
    roundRectPath(ctx, W * 0.06, shelfY - 24, 114, 22, 4);
    ctx.fillStyle = '#4B8FB8';
    ctx.fill();
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 3.4;
    ctx.stroke();
    roundRectPath(ctx, W * 0.08, shelfY - 44, 96, 20, 4);
    ctx.fillStyle = '#D9644A';
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    // CANECA DE CERÂMICA ARTESANAL + FIO DE VAPOR CONTÍNUO SUBINDO
    ctx.save();
    ctx.translate(W * 0.32, shelfY - 36);
    // Sombra da caneca na madeira
    ctx.fillStyle = 'rgba(42, 24, 10, 0.28)';
    ctx.beginPath();
    ctx.ellipse(2, 34, 42, 9, 0, 0, Math.PI * 2);
    ctx.fill();
    // Descanso de madeira (bolacha de tronco)
    ctx.fillStyle = '#C99662';
    ctx.beginPath();
    ctx.ellipse(0, 32, 38, 8, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 3.2;
    ctx.stroke();
    // Alça da caneca
    ctx.beginPath();
    ctx.arc(30, -2, 18, -Math.PI * 0.52, Math.PI * 0.52);
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 11;
    ctx.stroke();
    ctx.strokeStyle = '#F6EFE2';
    ctx.lineWidth = 5;
    ctx.stroke();
    // Corpo da caneca (creme com faixa terracota + pintinhas artesanais)
    roundRectPath(ctx, -32, -34, 64, 66, 12);
    ctx.fillStyle = '#FAF3E4';
    ctx.fill();
    ctx.save();
    ctx.clip();
    ctx.fillStyle = '#D97B4E';
    ctx.fillRect(-34, 10, 68, 24);
    ctx.fillStyle = 'rgba(130, 92, 62, 0.24)';
    for (const [sx, sy] of [[-16, -12], [12, -18], [4, 2], [-20, 4]]) {
      ctx.beginPath(); ctx.arc(sx, sy, 2.2, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 4.2;
    ctx.stroke();
    // Borda superior mostrando o café escuro quente
    ctx.fillStyle = '#4B2A18';
    ctx.beginPath();
    ctx.ellipse(0, -32, 28, 7, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 3.2;
    ctx.stroke();

    // Fio de vapor contínuo e orgânico subindo e dissipando no feixe de sol!
    for (let s = 0; s < 3; s++) {
      const phase = localTime * 2.2 + s * 2.1;
      const sx0 = -12 + s * 12;
      ctx.save();
      ctx.beginPath();
      for (let step = 0; step <= 18; step++) {
        const u = step / 18;
        const px = sx0 + Math.sin(u * 5.2 - phase) * (8 + u * 16) + u * 14;
        const py = -40 - u * 128;
        if (step === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
      }
      const stGrad = ctx.createLinearGradient(0, -40, 0, -170);
      stGrad.addColorStop(0, 'rgba(255, 252, 242, 0.78)');
      stGrad.addColorStop(0.65, 'rgba(255, 250, 238, 0.36)');
      stGrad.addColorStop(1, 'rgba(255, 250, 238, 0)');
      ctx.strokeStyle = stGrad;
      ctx.lineWidth = s === 1 ? 5.5 : 3.6;
      ctx.stroke();
      ctx.restore();
    }
    ctx.restore();

    // GATO RUIVO EM CLOSE DETALHADO (BARRIGA SUBINDO/DESCENDO + PONTA DO RABO MEXENDO!)
    const catBreath = Math.sin(localTime * 2.55);
    const bellyLift = catBreath * 6.5;
    const tailWave = Math.sin(localTime * 2.0) * 18 + Math.sin(localTime * 4.6) * 5;
    const earTwitch = Math.pow(Math.max(0, Math.sin(localTime * 1.4)), 22) * 0.22;

    ctx.save();
    ctx.translate(W * 0.69, shelfY - 38);

    // Sombra suave do gato sobre a prateleira
    ctx.fillStyle = 'rgba(42, 24, 10, 0.26)';
    ctx.beginPath();
    ctx.ellipse(4, 38, 88, 12, 0, 0, Math.PI * 2);
    ctx.fill();

    // Rabo comprido caindo por cima da prateleira com a ponta balançando suavemente
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(64, 14);
    ctx.bezierCurveTo(106, 22, 118, 66, 94 + tailWave * 0.45, 108);
    ctx.quadraticCurveTo(78 + tailWave, 136, 48 + tailWave * 1.25, 130);
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 24;
    ctx.stroke();
    ctx.strokeStyle = '#E68A3C';
    ctx.lineWidth = 15;
    ctx.stroke();
    // Listras e ponta creme do rabo
    ctx.strokeStyle = '#FBE2BE';
    ctx.lineWidth = 11;
    ctx.beginPath();
    ctx.moveTo(64 + tailWave * 1.05, 132);
    ctx.lineTo(48 + tailWave * 1.25, 130);
    ctx.stroke();
    ctx.restore();

    // Corpo enrolado respirando (barriga subindo e descendo com clareza!)
    ctx.save();
    ctx.beginPath();
    ctx.ellipse(8, -bellyLift * 0.35, 82, 46 + bellyLift * 0.85, -0.02, 0, Math.PI * 2);
    const catGrad = ctx.createLinearGradient(-40, -56, 40, 44);
    catGrad.addColorStop(0, '#F5A552');
    catGrad.addColorStop(0.65, '#E48636');
    catGrad.addColorStop(1, '#C46822');
    ctx.fillStyle = catGrad;
    ctx.fill();

    ctx.save();
    ctx.clip();
    // Barriguinha creme clara expandindo na respiração
    ctx.fillStyle = '#FCE6C6';
    ctx.beginPath();
    ctx.ellipse(12, 26, 56, 22 + bellyLift * 0.5, 0, 0, Math.PI * 2);
    ctx.fill();
    // Listras rajadas acompanhando o volume das costas
    ctx.fillStyle = '#B85A1C';
    for (const [lx, lw] of [[-12, 11], [14, 12], [40, 10]]) {
      ctx.beginPath();
      ctx.ellipse(lx, -28 - bellyLift * 0.65, lw, 22, 0.14, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();

    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 4.6;
    ctx.stroke();
    ctx.restore();

    // Patinha dobrada sob o queixo
    ctx.fillStyle = '#FCE6C6';
    ctx.beginPath();
    ctx.ellipse(-42, 28, 22, 11, -0.08, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 4;
    ctx.stroke();

    // Cabeça do gato apoiada com respiração sutil + orelha com micro-tremor
    ctx.save();
    ctx.translate(-52, -4 - bellyLift * 0.25);
    ctx.fillStyle = '#F29F4C';
    ctx.beginPath();
    ctx.ellipse(0, 0, 36, 31, -0.05, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 4.4;
    ctx.stroke();

    // Orelha esquerda (com micro-tremor)
    ctx.save();
    ctx.translate(-22, -20);
    ctx.rotate(-earTwitch);
    ctx.beginPath();
    ctx.moveTo(0, 0); ctx.lineTo(-12, -32); ctx.lineTo(16, -12);
    ctx.closePath();
    ctx.fillStyle = '#F29F4C'; ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#F4B6AE';
    ctx.beginPath();
    ctx.moveTo(0, -4); ctx.lineTo(-7, -21); ctx.lineTo(10, -10);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    // Orelha direita
    ctx.beginPath();
    ctx.moveTo(8, -28); ctx.lineTo(26, -48); ctx.lineTo(28, -16);
    ctx.closePath();
    ctx.fillStyle = '#F29F4C'; ctx.fill(); ctx.stroke();

    // Olhos fechados serenos + bigodes + focinho rosado
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.arc(-14, 0, 8, 0.14 * Math.PI, 0.86 * Math.PI);
    ctx.moveTo(18, 0);
    ctx.arc(10, 0, 8, 0.14 * Math.PI, 0.86 * Math.PI);
    ctx.stroke();
    ctx.fillStyle = '#EC8282';
    ctx.beginPath();
    ctx.moveTo(-5, 9); ctx.lineTo(3, 9); ctx.lineTo(-1, 14);
    ctx.closePath();
    ctx.fill();
    // Bigodinhos
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(-28, 6); ctx.lineTo(-46, 3);
    ctx.moveTo(-28, 13); ctx.lineTo(-45, 16);
    ctx.moveTo(26, 6); ctx.lineTo(44, 3);
    ctx.moveTo(26, 13); ctx.lineTo(43, 16);
    ctx.stroke();
    ctx.restore();
    ctx.restore();

    // DRONE-ABELHA DETALHADO VOANDO EM FIGURA-8 (LISSAJOUS REAL) COM ASAS TRANSLÚCIDAS VIBRANDO!
    const omega = 1.65;
    const phi = localTime * omega;
    const bx = W * 0.50 + Math.sin(phi) * 168;
    const by = H * 0.29 + Math.sin(phi * 2) * 56;
    const vx = Math.cos(phi) * 168 * omega;
    const vy = Math.cos(phi * 2) * 112 * omega;
    const dir = vx >= 0 ? 1 : -1;
    const bank = clamp01(Math.abs(vy) / 280) * (vy >= 0 ? 0.18 : -0.18);

    // Rastro sutil de pólen dourado atrás da abelha
    for (let tr = 1; tr <= 5; tr++) {
      const tp = phi - tr * 0.14;
      const tx = W * 0.50 + Math.sin(tp) * 168;
      const ty = H * 0.29 + Math.sin(tp * 2) * 56;
      ctx.fillStyle = `rgba(255, 232, 128, ${(0.52 * (1 - tr / 6)).toFixed(2)})`;
      ctx.beginPath();
      ctx.arc(tx, ty, 4.5 - tr * 0.6, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.save();
    ctx.translate(bx, by);
    ctx.scale(dir, 1);
    ctx.rotate(bank);

    // Asas translúcidas vibrando em alta frequência com leque de motion blur + nervuras
    const flap1 = Math.sin(localTime * 62) * 0.48;
    const flap2 = Math.cos(localTime * 62) * 0.42;
    ctx.save();
    // Leque translúcido de blur das asas
    ctx.fillStyle = 'rgba(204, 248, 255, 0.32)';
    ctx.beginPath();
    ctx.ellipse(-6, -34, 42, 22, -0.25, 0, Math.PI * 2);
    ctx.fill();
    // Asa traseira
    ctx.save();
    ctx.translate(-12, -16);
    ctx.rotate(-0.45 + flap2);
    ctx.fillStyle = 'rgba(218, 250, 255, 0.80)';
    ctx.beginPath();
    ctx.ellipse(0, -18, 14, 28, -0.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(92, 152, 178, 0.72)';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.restore();
    // Asa dianteira
    ctx.save();
    ctx.translate(4, -18);
    ctx.rotate(-0.2 + flap1);
    ctx.fillStyle = 'rgba(232, 252, 255, 0.88)';
    ctx.beginPath();
    ctx.ellipse(0, -20, 15, 32, 0.15, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(72, 138, 168, 0.78)';
    ctx.lineWidth = 2.2;
    ctx.stroke();
    ctx.restore();
    ctx.restore();

    // Perninhas articuladas e cestinha de pólen
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-10, 18); ctx.lineTo(-16, 30);
    ctx.moveTo(4, 20); ctx.lineTo(2, 32);
    ctx.moveTo(18, 18); ctx.lineTo(22, 29);
    ctx.stroke();

    // Corpo articulado amarelo/latão do drone-abelha
    const beeGrad = ctx.createLinearGradient(0, -24, 0, 24);
    beeGrad.addColorStop(0, '#FFE066');
    beeGrad.addColorStop(0.6, '#F2BE32');
    beeGrad.addColorStop(1, '#C48A1E');
    ctx.fillStyle = beeGrad;
    ctx.beginPath();
    ctx.ellipse(0, 0, 42, 24, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.save();
    ctx.clip();
    ctx.fillStyle = '#252B36';
    ctx.fillRect(-20, -26, 11, 52);
    ctx.fillRect(2, -26, 11, 52);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.42)';
    ctx.beginPath();
    ctx.ellipse(-4, -13, 28, 6, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 4.2;
    ctx.stroke();

    // Antenas finas + lente óptica ciano frontal brilhante
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(32, -14); ctx.quadraticCurveTo(44, -28, 52, -22);
    ctx.moveTo(28, -17); ctx.quadraticCurveTo(38, -32, 46, -30);
    ctx.stroke();
    ctx.fillStyle = '#62F4FF';
    ctx.shadowColor = '#62F4FF';
    ctx.shadowBlur = 12;
    ctx.beginPath();
    ctx.arc(32, -2, 8.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.shadowBlur = 0;
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 2.6;
    ctx.stroke();
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.arc(34, -5, 2.8, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // ---- CAMADA FG: FEIXE SOLAR + POEIRA + FOLHAGEM EM PRIMEIRO PLANO BALANÇANDO (PARALAXE!) ----
  if (layer === 'all' || layer === 'fg') {
    const sunBeam = ctx.createLinearGradient(W, 0, W * 0.20, H * 0.78);
    sunBeam.addColorStop(0, 'rgba(255, 244, 184, 0.32)');
    sunBeam.addColorStop(1, 'rgba(255, 244, 184, 0)');
    ctx.fillStyle = sunBeam;
    ctx.beginPath();
    ctx.moveTo(W * 0.62, -40); ctx.lineTo(W + 60, -40);
    ctx.lineTo(W * 0.46, H + 40); ctx.lineTo(W * 0.04, H + 40);
    ctx.closePath();
    ctx.fill();

    // Poeira solar flutuando
    for (let i = 0; i < 16; i++) {
      const px = ((i * 101 + localTime * (12 + (i % 3) * 5)) % (W + 40)) - 20;
      const py = ((i * 83 - localTime * 9 + Math.sin(localTime * 1.6 + i) * 16) % H + H) % H;
      const a = 0.35 + 0.45 * Math.sin(localTime * 3.2 + i);
      ctx.fillStyle = `rgba(255, 246, 188, ${a.toFixed(2)})`;
      ctx.beginPath();
      ctx.arc(px, py, i % 3 === 0 ? 4.5 : 2.6, 0, Math.PI * 2);
      ctx.fill();
    }

    // Folhagem viva em primeiro plano (cantos inferior-esquerdo e superior-direito)
    ctx.save();
    ctx.translate(-22, H * 0.86);
    ctx.rotate(wind * 0.012);
    drawBotanicalLeaf(ctx, 0, 0, 170, 44, -0.58, { fill: '#22582F', lineWidth: 3.8 });
    drawBotanicalLeaf(ctx, 26, 22, 148, 38, -0.25, { fill: '#337D41', lineWidth: 3.6 });
    drawBotanicalLeaf(ctx, 56, 46, 126, 32, 0.06, { fill: '#479C52', lineWidth: 3.2 });
    ctx.restore();

    ctx.save();
    ctx.translate(W + 24, H * 0.06);
    ctx.rotate(-wind * 0.011);
    drawBotanicalLeaf(ctx, 0, 0, 152, 40, 2.62, { fill: '#245E32', lineWidth: 3.6 });
    drawBotanicalLeaf(ctx, -20, 38, 132, 34, 2.34, { fill: '#378246', lineWidth: 3.4 });
    ctx.restore();
  }

  ctx.restore();
}

// =============================================================================
// 6. INSERTO BLACKOUT 21H — PAINEL NA PAREDE DE RAIZ/MADEIRA + ONDA BIOLUMINESCENTE
// =============================================================================
export function drawInsertPanel21HBlackout(ctx, W, H, t, blackoutU = 0, opts = {}) {
  const { timeScale = 1.0, layer = 'all' } = opts;
  const { localTime } = resolveEntityTime(t, timeScale);
  const bu = clamp01(blackoutU); // 0..0.55 ligado (20:59), 0.55..1.0 QUEDA BRUSCA + ONDA (21H)!
  const isOff = bu >= 0.55;
  const postU = isOff ? clamp01((bu - 0.55) / 0.45) : 0;
  // Queda brusca de luz (quase instantânea nos primeiros 12% pós-21H)
  const darkDrop = isOff ? clamp01(postU / 0.14) : 0;

  // Rede de raízes orgânicas saindo de trás do painel e ramificando pela parede toda
  const cx = W * 0.50;
  const cy = H * 0.455;
  const rootVeins = [
    [[cx - 170, cy - 85], [W * 0.18, cy - 135], [W * 0.10, H * 0.18], [-40, H * 0.11]],
    [[cx + 170, cy - 95], [W * 0.84, cy - 145], [W * 0.90, H * 0.16], [W + 40, H * 0.09]],
    [[cx - 190, cy + 70], [W * 0.16, cy + 125], [W * 0.12, H * 0.72], [-40, H * 0.78]],
    [[cx + 190, cy + 64], [W * 0.82, cy + 135], [W * 0.88, H * 0.75], [W + 40, H * 0.82]],
    [[cx - 40, cy - 135], [cx - 75, H * 0.16], [cx + 20, H * 0.08], [cx - 10, -40]],
    [[cx + 35, cy + 130], [cx + 68, H * 0.70], [cx - 24, H * 0.86], [cx + 18, H + 40]],
  ];

  ctx.save();
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  // ---- CAMADA BG: PAREDE ORGÂNICA DE MADEIRA & RAÍZES + ONDA DE PULSO BIOLUMINESCENTE ----
  if (layer === 'all' || layer === 'bg') {
    const wallGrad = ctx.createLinearGradient(0, 0, W, H);
    wallGrad.addColorStop(0, lerpRgb([212, 184, 144], [10, 19, 28], darkDrop));
    wallGrad.addColorStop(0.55, lerpRgb([184, 148, 108], [7, 14, 22], darkDrop));
    wallGrad.addColorStop(1, lerpRgb([144, 108, 74], [4, 9, 16], darkDrop));
    ctx.fillStyle = wallGrad;
    ctx.fillRect(-120, -120, W + 240, H + 240);

    // Tábuas orgânicas curvas de madeira com veios e nós
    for (let x = -40; x < W + 80; x += 72) {
      ctx.strokeStyle = isOff ? 'rgba(92, 245, 184, 0.05)' : 'rgba(96, 62, 34, 0.24)';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(x, -60);
      ctx.bezierCurveTo(x + 12, H * 0.35, x - 10, H * 0.70, x + 6, H + 60);
      ctx.stroke();
    }

    // Luz ambiente quente derramada antes do apagão
    if (darkDrop < 0.95) {
      const warmSpill = ctx.createRadialGradient(cx, cy, 80, cx, cy, 460);
      warmSpill.addColorStop(0, `rgba(255, 228, 162, ${(0.34 * (1 - darkDrop)).toFixed(2)})`);
      warmSpill.addColorStop(1, 'rgba(255, 228, 162, 0)');
      ctx.fillStyle = warmSpill;
      ctx.fillRect(-80, -80, W + 160, H + 160);
    }

    // Troncos/raízes grossas abraçando a parede e o painel
    for (const rv of rootVeins) {
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(rv[0][0], rv[0][1]);
      ctx.bezierCurveTo(rv[1][0], rv[1][1], rv[2][0], rv[2][1], rv[3][0], rv[3][1]);
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 34;
      ctx.stroke();
      ctx.strokeStyle = lerpRgb([124, 84, 52], [18, 28, 36], darkDrop);
      ctx.lineWidth = 24;
      ctx.stroke();
      ctx.restore();
    }

    // VEIOS BIOLUMINESCENTES + ONDA DE PULSO RADIAL CORRENDO PELAS RAÍZES AO BATER 21H!
    const waveFront = isOff ? clamp01(postU * 1.45) : 0; // 0..1 percorrendo do painel até as bordas
    for (let i = 0; i < rootVeins.length; i++) {
      const rv = rootVeins[i];
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(rv[0][0], rv[0][1]);
      ctx.bezierCurveTo(rv[1][0], rv[1][1], rv[2][0], rv[2][1], rv[3][0], rv[3][1]);

      if (!isOff) {
        ctx.strokeStyle = 'rgba(72, 168, 122, 0.38)';
        ctx.lineWidth = 4.2;
        ctx.stroke();
      } else {
        // Brilho base que desperta na raiz após a passagem da onda
        const awake = clamp01(postU * 1.8);
        ctx.strokeStyle = `rgba(88, 245, 182, ${(0.88 * awake).toFixed(2)})`;
        ctx.lineWidth = 7.5;
        ctx.shadowColor = '#5CF5B8';
        ctx.shadowBlur = 22;
        ctx.stroke();

        // Cabeça brilhante da onda de pulso percorrendo o veio das raízes!
        for (let k = 0; k < 5; k++) {
          const u = clamp01(waveFront - k * 0.045);
          if (u > 0.01 && u < 0.99) {
            const pt = sampleCubicBezier(rv[0], rv[1], rv[2], rv[3], u);
            const alpha = (1 - k / 5) * (1 - postU * 0.35);
            const rad = 14 - k * 2;
            const pg = ctx.createRadialGradient(pt.x, pt.y, 1, pt.x, pt.y, rad * 2.1);
            pg.addColorStop(0, `rgba(218, 255, 240, ${alpha.toFixed(2)})`);
            pg.addColorStop(0.45, `rgba(92, 245, 184, ${(alpha * 0.85).toFixed(2)})`);
            pg.addColorStop(1, 'rgba(92, 245, 184, 0)');
            ctx.fillStyle = pg;
            ctx.beginPath();
            ctx.arc(pt.x, pt.y, rad * 2.1, 0, Math.PI * 2);
            ctx.fill();
          }
        }
      }
      ctx.restore();
    }

    // Anel de choque bioluminescente expandindo suavemente no ar ao bater 21H
    if (isOff && postU < 0.78) {
      const ringU = postU / 0.78;
      const ringR = 140 + ringU * 520;
      ctx.save();
      ctx.strokeStyle = `rgba(110, 255, 200, ${((1 - ringU) * 0.55).toFixed(2)})`;
      ctx.lineWidth = 10 * (1 - ringU) + 2;
      ctx.shadowColor = '#5CF5B8';
      ctx.shadowBlur = 24;
      ctx.beginPath();
      ctx.arc(cx, cy, ringR, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }
  }

  // ---- CAMADA MID: PAINEL EMBUTIDO 20:59 -> 21H COM MOLDURA ORGÂNICA + REFLEXO DE VIDRO ----
  if (layer === 'all' || layer === 'mid') {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(-0.035);

    // Sombra projetada da moldura na madeira
    roundRectPath(ctx, -238, -162, 484, 316, 28);
    ctx.fillStyle = 'rgba(4, 9, 16, 0.45)';
    ctx.fill();

    // Moldura orgânica externa de madeira entalhada e bronze
    roundRectPath(ctx, -242, -166, 484, 312, 26);
    const frameGrad = ctx.createLinearGradient(-242, -166, 242, 146);
    frameGrad.addColorStop(0, lerpRgb([114, 78, 48], [26, 36, 44], darkDrop));
    frameGrad.addColorStop(1, lerpRgb([72, 48, 30], [14, 20, 28], darkDrop));
    ctx.fillStyle = frameGrad;
    ctx.fill();
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 5.5;
    ctx.stroke();

    // Aro interno escuro metálico
    roundRectPath(ctx, -220, -144, 440, 268, 18);
    ctx.fillStyle = '#111924';
    ctx.fill();
    ctx.strokeStyle = isOff ? 'rgba(92, 245, 184, 0.58)' : '#394B5E';
    ctx.lineWidth = 3.2;
    ctx.stroke();

    // Tela de vidro embutida
    roundRectPath(ctx, -206, -130, 412, 240, 13);
    ctx.fillStyle = isOff ? '#05090F' : '#16344C';
    ctx.fill();

    ctx.save();
    ctx.clip();
    if (!isOff) {
      // Interface Solarpunk ativa antes de 21H: onda ambiental viva + barras + relógio 20:59
      const scrGrad = ctx.createLinearGradient(-206, -130, 206, 110);
      scrGrad.addColorStop(0, '#1B435E');
      scrGrad.addColorStop(1, '#10263A');
      ctx.fillStyle = scrGrad;
      ctx.fillRect(-206, -130, 412, 240);

      // Onda orgânica viva de energia solar
      ctx.strokeStyle = '#5CF5B8';
      ctx.lineWidth = 4;
      ctx.beginPath();
      for (let px = -182; px <= 182; px += 12) {
        const wy = 46 + Math.sin(localTime * 4.2 + px * 0.045) * 18;
        if (px === -182) ctx.moveTo(px, wy); else ctx.lineTo(px, wy);
      }
      ctx.stroke();

      // Barras limpas de leitura rápida
      ctx.fillStyle = '#5CE1A6';
      roundRectPath(ctx, -172, 18, 42, 66, 6); ctx.fill();
      ctx.fillStyle = '#62C8F5';
      roundRectPath(ctx, -114, -12, 42, 96, 6); ctx.fill();
      ctx.fillStyle = '#F5CC38';
      roundRectPath(ctx, -56, -34, 42, 118, 6); ctx.fill();

      // Relógio 20:59 com dois-pontos piscando
      const colonOn = Math.sin(localTime * 7) > -0.2;
      ctx.fillStyle = '#ECFFF7';
      ctx.font = '800 66px "Montserrat", system-ui, sans-serif';
      ctx.textAlign = 'right';
      ctx.textBaseline = 'middle';
      ctx.fillText(colonOn ? '20:59' : '20 59', 184, -46);

      // LED ativo verde
      ctx.fillStyle = '#5CF5B8';
      ctx.beginPath();
      ctx.arc(-176, -98, 7, 0, Math.PI * 2);
      ctx.fill();
    } else {
      // APAGÃO ABRUPTO EM 21H: linha branca de tela colapsando + brilho esmeralda 21H!
      const collapseU = clamp01(postU / 0.28);
      if (collapseU < 1) {
        const lineH = Math.max(2, 28 * (1 - collapseU));
        const lineW = 396 * (1 - collapseU * 0.78);
        ctx.fillStyle = '#EEFFFF';
        ctx.shadowColor = '#98FFFF';
        ctx.shadowBlur = 28;
        ctx.fillRect(-lineW * 0.5, -10 - lineH * 0.5, lineW, lineH);
        ctx.shadowBlur = 0;
      }

      // Reflexo verde suave das raízes no vidro apagado
      const bioRefl = ctx.createRadialGradient(0, -10, 12, 0, -10, 210);
      bioRefl.addColorStop(0, `rgba(92, 245, 184, ${(0.20 * postU).toFixed(2)})`);
      bioRefl.addColorStop(1, 'rgba(92, 245, 184, 0)');
      ctx.fillStyle = bioRefl;
      ctx.fillRect(-206, -130, 412, 240);

      // Código "21H" acendendo limpo em bioluminescência suave
      const textA = clamp01((postU - 0.10) / 0.25) * (0.82 + 0.18 * Math.sin(localTime * 3.5));
      if (textA > 0.02) {
        ctx.save();
        ctx.fillStyle = `rgba(116, 255, 200, ${textA.toFixed(2)})`;
        ctx.shadowColor = '#5CF5B8';
        ctx.shadowBlur = 20;
        ctx.font = '800 72px "Montserrat", system-ui, sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('21H', 0, -6);
        ctx.restore();
      }
    }

    // REFLEXO DIAGONAL REAL DE VIDRO (presente ligado e apagado!)
    ctx.fillStyle = isOff ? 'rgba(180, 255, 232, 0.09)' : 'rgba(255, 255, 255, 0.16)';
    ctx.beginPath();
    ctx.moveTo(-165, -134);
    ctx.lineTo(-78, -134);
    ctx.lineTo(-195, 114);
    ctx.lineTo(-225, 114);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = isOff ? 'rgba(180, 255, 232, 0.05)' : 'rgba(255, 255, 255, 0.09)';
    ctx.beginPath();
    ctx.moveTo(-48, -134);
    ctx.lineTo(-24, -134);
    ctx.lineTo(-142, 114);
    ctx.lineTo(-164, 114);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    // Pequenas gavinhas/folhinhas abraçando a quina superior esquerda do painel
    drawBotanicalLeaf(ctx, -228, -148, 42, 14, -0.55 + Math.sin(localTime * 1.8) * 0.05, {
      fill: isOff ? '#36B882' : '#58B660', lineWidth: 2.6,
    });
    drawBotanicalLeaf(ctx, -206, -158, 34, 11, -0.15 + Math.sin(localTime * 1.8 + 1) * 0.05, {
      fill: isOff ? '#5CF5B8' : '#7AD06A', lineWidth: 2.4,
    });
    ctx.restore();
  }

  // ---- CAMADA FG: ESPOROS DESPERTANDO + FLASH DE CORTE DE ENERGIA + VINHETA ----
  if (layer === 'all' || layer === 'fg') {
    if (isOff) {
      // Breve flash seco no exato frame da queda de energia
      if (postU < 0.08) {
        ctx.fillStyle = `rgba(210, 255, 240, ${((1 - postU / 0.08) * 0.32).toFixed(2)})`;
        ctx.fillRect(-100, -100, W + 200, H + 200);
      }
      // Esporos luminosos acordando na parede
      for (let i = 0; i < 16; i++) {
        const sx = ((i * 113 + localTime * (16 + (i % 3) * 5)) % (W + 40)) - 20;
        const sy = ((i * 97 - localTime * 12 + Math.sin(localTime * 2 + i) * 24) % H + H) % H;
        const a = postU * (0.45 + 0.55 * Math.sin(localTime * 4.2 + i * 1.7));
        ctx.fillStyle = `rgba(130, 255, 206, ${a.toFixed(2)})`;
        ctx.beginPath();
        ctx.arc(sx, sy, i % 3 === 0 ? 4.8 : 2.8, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    const vig = ctx.createRadialGradient(cx, cy, W * 0.30, cx, cy, H * 0.72);
    vig.addColorStop(0, 'rgba(0, 0, 0, 0)');
    vig.addColorStop(1, `rgba(2, 6, 12, ${(0.28 + darkDrop * 0.36).toFixed(2)})`);
    ctx.fillStyle = vig;
    ctx.fillRect(-100, -100, W + 200, H + 200);
  }

  ctx.restore();
}

// =============================================================================
// HELPERS ORGÂNICOS DA CASA 2 (Corais, Algas, Caranguejo, Submarino, Baleia)
// =============================================================================

function drawSeabedCoralCluster(ctx, x, y, scale, localTime, {
  color = '#F0708E',
  highlight = '#FFB6C8',
  seed = 1,
} = {}) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.rotate(Math.sin(localTime * 1.5 + seed * 1.7) * 0.06);
  ctx.lineCap = 'round';
  const arms = [
    [[0, 0], [-10, -32], [-26, -54], [-38, -80]],
    [[-14, -26], [-32, -38], [-48, -44], [-58, -60]],
    [[0, 0], [4, -38], [14, -66], [8, -94]],
    [[8, -34], [26, -52], [40, -64], [50, -82]],
    [[6, -20], [26, -28], [44, -34], [54, -48]],
  ];
  for (const pts of arms) {
    ctx.beginPath();
    ctx.moveTo(pts[0][0], pts[0][1]);
    ctx.bezierCurveTo(pts[1][0], pts[1][1], pts[2][0], pts[2][1], pts[3][0], pts[3][1]);
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 14;
    ctx.stroke();
    ctx.strokeStyle = color;
    ctx.lineWidth = 8.4;
    ctx.stroke();
    ctx.strokeStyle = highlight;
    ctx.lineWidth = 2.6;
    ctx.stroke();
  }
  ctx.restore();
}

function drawAlgaeRibbon(ctx, x, y, length, baseAngle, localTime, {
  color = '#389D78',
  seed = 1,
  width = 8,
} = {}) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(baseAngle);
  ctx.beginPath();
  ctx.moveTo(0, 0);
  const segs = 6;
  for (let i = 1; i <= segs; i++) {
    const u = i / segs;
    const px = length * u;
    const py = Math.sin(localTime * 2.4 - u * 3.8 + seed) * (14 * u * u + 4 * u);
    ctx.lineTo(px, py);
  }
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = width + 3.4;
  ctx.stroke();
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.stroke();
  ctx.restore();
}

function drawWalkingCrab(ctx, x, y, scale, localTime) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);

  const stepPhase = localTime * 5.2;
  const bodyBob = Math.abs(Math.sin(stepPhase)) * 3.2;

  // Sombra na pedra
  ctx.fillStyle = 'rgba(2, 14, 24, 0.36)';
  ctx.beginPath();
  ctx.ellipse(0, 18, 42, 8, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.translate(0, -bodyBob);

  // 6 patinhas articuladas alternando passo lento
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 6.2;
  for (const dir of [-1, 1]) {
    for (let leg = 0; leg < 3; leg++) {
      const lift = Math.max(0, Math.sin(stepPhase + leg * 2.1 + (dir > 0 ? Math.PI : 0))) * 7;
      const sx = dir * (16 + leg * 5);
      const sy = 2 + leg * 3;
      const kx = dir * (32 + leg * 6);
      const ky = -2 + leg * 4 - lift * 0.7;
      const fx = dir * (40 + leg * 7);
      const fy = 18 + leg * 2 - lift;

      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 6.5;
      ctx.beginPath();
      ctx.moveTo(sx, sy); ctx.lineTo(kx, ky); ctx.lineTo(fx, fy);
      ctx.stroke();
      ctx.strokeStyle = '#DC523C';
      ctx.lineWidth = 3.2;
      ctx.stroke();
    }
  }

  // Pinças dianteiras articuladas abrindo/fechando
  const pinch = 0.22 + 0.18 * Math.sin(localTime * 3.8);
  for (const dir of [-1, 1]) {
    ctx.save();
    ctx.translate(dir * 26, -6);
    ctx.rotate(dir * (0.28 + Math.sin(localTime * 2.4 + dir) * 0.12));
    // Braço da pinça
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 7.5;
    ctx.beginPath();
    ctx.moveTo(0, 0); ctx.lineTo(dir * 12, -16);
    ctx.stroke();
    ctx.strokeStyle = '#E65E46';
    ctx.lineWidth = 4;
    ctx.stroke();
    // Garra aberta
    ctx.translate(dir * 14, -20);
    ctx.fillStyle = '#EB644B';
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(0, 0, 12, pinch, Math.PI * 2 - pinch);
    ctx.lineTo(0, 0);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  // Carapaça orgânica texturizada
  const shellGrad = ctx.createRadialGradient(-6, -8, 4, 0, 0, 32);
  shellGrad.addColorStop(0, '#FA7B5C');
  shellGrad.addColorStop(0.65, '#DE4E38');
  shellGrad.addColorStop(1, '#9E2E22');
  ctx.fillStyle = shellGrad;
  ctx.beginPath();
  ctx.ellipse(0, 0, 30, 19, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 3.6;
  ctx.stroke();

  // Olhinhos em haste olhando atentos
  const eyeWiggle = Math.sin(localTime * 2.1) * 1.8;
  for (const dir of [-1, 1]) {
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.moveTo(dir * 9, -15); ctx.lineTo(dir * 11 + eyeWiggle * 0.3, -27);
    ctx.stroke();
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.arc(dir * 11 + eyeWiggle * 0.3, -29, 5.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#181E28';
    ctx.beginPath();
    ctx.arc(dir * 11.8 + eyeWiggle * 0.4, -29, 2.4, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();
}

// =============================================================================
// 7. INSERTO CASA 2 — LEITO MARINHO VIVO (Semáforo curto, PARE c/ cracas, caranguejo, submarino)
// =============================================================================
export function drawInsertSubmarinePareCorals(ctx, W, H, t, opts = {}) {
  const { timeScale = 1.0, layer = 'all' } = opts;
  const { localTime } = resolveEntityTime(t, timeScale);

  ctx.save();
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  // ---- CAMADA BG: ABISMO + GOD RAYS + RUÍNAS DISTANTES + SUBMARINO COM FAROL VOLUMÉTRICO ----
  if (layer === 'all' || layer === 'bg') {
    const sea = ctx.createLinearGradient(0, 0, 0, H);
    sea.addColorStop(0, '#0D6A8E');
    sea.addColorStop(0.48, '#073F62');
    sea.addColorStop(0.84, '#04223B');
    sea.addColorStop(1, '#021222');
    ctx.fillStyle = sea;
    ctx.fillRect(-120, -120, W + 240, H + 240);

    // Feixes volumétricos oscilando
    for (let i = 0; i < 6; i++) {
      const rx = W * (0.08 + i * 0.18) + Math.sin(localTime * 0.78 + i * 1.4) * 32;
      const alpha = 0.18 + 0.08 * Math.sin(localTime * 1.4 + i);
      const g = ctx.createLinearGradient(rx, -30, rx - 100, H * 0.88);
      g.addColorStop(0, `rgba(142, 248, 255, ${alpha.toFixed(3)})`);
      g.addColorStop(1, 'rgba(130, 245, 255, 0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.moveTo(rx - 30, -50); ctx.lineTo(rx + 48, -50);
      ctx.lineTo(rx - 44, H * 0.90); ctx.lineTo(rx - 148, H * 0.90);
      ctx.closePath();
      ctx.fill();
    }

    // Ruínas de prédios inclinados envoltos em névoa azul ao fundo
    ctx.fillStyle = 'rgba(5, 28, 48, 0.74)';
    ctx.beginPath();
    ctx.moveTo(-20, H * 0.82); ctx.lineTo(14, H * 0.24); ctx.lineTo(138, H * 0.28);
    ctx.lineTo(164, H * 0.82); ctx.closePath(); ctx.fill();
    ctx.beginPath();
    ctx.moveTo(W * 0.68, H * 0.82); ctx.lineTo(W * 0.72, H * 0.20); ctx.lineTo(W * 0.86, H * 0.26);
    ctx.lineTo(W * 0.98, H * 0.22); ctx.lineTo(W + 30, H * 0.82); ctx.closePath(); ctx.fill();

    // Submarino-ônibus cruzando ao fundo com farol volumétrico varrendo a água
    const subX = lerp(-210, W + 240, (localTime * 0.165 + 0.22) % 1);
    const subY = H * 0.22 + Math.sin(localTime * 1.4) * 14;
    ctx.save();
    ctx.translate(subX, subY);
    const beamSweep = Math.sin(localTime * 1.8) * 12;
    const beam = ctx.createLinearGradient(76, 0, 290, beamSweep);
    beam.addColorStop(0, 'rgba(255, 248, 188, 0.56)');
    beam.addColorStop(0.55, 'rgba(176, 244, 255, 0.18)');
    beam.addColorStop(1, 'rgba(176, 244, 255, 0)');
    ctx.fillStyle = beam;
    ctx.beginPath();
    ctx.moveTo(76, -10); ctx.lineTo(290, -56 + beamSweep);
    ctx.lineTo(290, 52 + beamSweep); ctx.lineTo(76, 10);
    ctx.closePath();
    ctx.fill();

    // Bolhas do motor do submarino
    for (let b = 0; b < 6; b++) {
      const bu = (localTime * 2.0 + b * 0.17) % 1;
      ctx.strokeStyle = `rgba(195, 246, 255, ${((1 - bu) * 0.65).toFixed(2)})`;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(-88 - bu * 88, Math.sin(localTime * 7 + b) * 7 - bu * 16, 3 + (b % 3) * 2, 0, Math.PI * 2);
      ctx.stroke();
    }

    roundRectPath(ctx, -84, -30, 168, 60, 30);
    ctx.fillStyle = '#EAB543'; ctx.fill();
    ctx.strokeStyle = OUTLINE; ctx.lineWidth = 4; ctx.stroke();
    ctx.fillStyle = '#1E5470';
    ctx.fillRect(-74, 14, 148, 12);
    for (let j = 0; j < 4; j++) {
      ctx.fillStyle = '#CFF8FF';
      ctx.beginPath(); ctx.arc(-50 + j * 34, -2, 12, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#203244';
      ctx.beginPath(); ctx.arc(-50 + j * 34, 1, 5.2, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
  }

  // ---- CAMADA MID: LEITO ARENOSO, ESCOMBROS, SEMÁFORO EM CURTO, PARE C/ CRACAS, CARANGUEJO ----
  if (layer === 'all' || layer === 'mid') {
    const sandY = H * 0.72;

    // 1. Solo arenoso ondulado do leito marinho com cáusticas vivas
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(-80, sandY + 18);
    ctx.bezierCurveTo(W * 0.24, sandY - 26, W * 0.58, sandY + 34, W + 80, sandY - 12);
    ctx.lineTo(W + 80, H + 120);
    ctx.lineTo(-80, H + 120);
    ctx.closePath();
    const sandGrad = ctx.createLinearGradient(0, sandY - 30, 0, H);
    sandGrad.addColorStop(0, '#2B6274');
    sandGrad.addColorStop(0.35, '#1D4759');
    sandGrad.addColorStop(1, '#0C2434');
    ctx.fillStyle = sandGrad;
    ctx.fill();

    // Ondulações e cáusticas dançando sobre a areia
    ctx.save();
    ctx.clip();
    for (let r = 0; r < 6; r++) {
      const cx = W * (0.08 + r * 0.18) + Math.sin(localTime * 1.7 + r * 1.4) * 28;
      const cy = sandY + 26 + (r % 3) * 38;
      ctx.strokeStyle = 'rgba(130, 245, 255, 0.20)';
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.ellipse(cx, cy, 68 + Math.sin(localTime * 2 + r) * 14, 12, -0.05, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.restore();
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 4;
    ctx.stroke();
    ctx.restore();

    // Pedras arredondadas e blocos de concreto/asfalto partido no leito marinho
    const rocks = [
      { x: W * 0.14, y: sandY + 42, rx: 78, ry: 34, col: '#2D4B5C' },
      { x: W * 0.56, y: sandY + 56, rx: 94, ry: 38, col: '#284456' },
      { x: W * 0.84, y: sandY + 32, rx: 86, ry: 40, col: '#315264' },
    ];
    for (const rk of rocks) {
      ctx.fillStyle = rk.col;
      ctx.beginPath();
      ctx.ellipse(rk.x, rk.y, rk.rx, rk.ry, -0.08, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 3.6;
      ctx.stroke();
    }
    // Bloco de escombro inclinado com vergalhão
    ctx.save();
    ctx.translate(W * 0.24, sandY + 22);
    ctx.rotate(0.18);
    roundRectPath(ctx, -46, -24, 92, 46, 6);
    ctx.fillStyle = '#3E5566';
    ctx.fill(); ctx.strokeStyle = OUTLINE; ctx.lineWidth = 3.8; ctx.stroke();
    ctx.restore();

    // Corais ramificados no fundo das pedras
    drawSeabedCoralCluster(ctx, W * 0.11, sandY + 18, 1.05, localTime, { color: '#EA6B8A', highlight: '#FFB4C8', seed: 1.5 });
    drawSeabedCoralCluster(ctx, W * 0.86, sandY + 10, 0.95, localTime, { color: '#4AD4A4', highlight: '#A6FFE0', seed: 3.1 });

    // 2. SEMÁFORO ENFERRUJADO TORTO + LUZ PISCANDO EM CURTO + PLACA PARE COM CRACAS E ALGAS!
    ctx.save();
    ctx.translate(W * 0.34, H * 0.57);
    ctx.rotate(-0.12);

    // Poste enferrujado com manchas de oxidação e cracas na base
    ctx.fillStyle = '#4B5B6C';
    ctx.fillRect(-16, -246, 32, 470);
    ctx.fillStyle = 'rgba(148, 76, 44, 0.45)';
    ctx.fillRect(-14, -120, 14, 92);
    ctx.fillRect(0, 20, 14, 110);
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 4.8;
    ctx.strokeRect(-16, -246, 32, 470);

    // Cabo elétrico solto balançando na correnteza saindo do semáforo
    const wireSwing = Math.sin(localTime * 2.6) * 14;
    ctx.strokeStyle = '#1C242E';
    ctx.lineWidth = 4.2;
    ctx.beginPath();
    ctx.moveTo(-48, -110);
    ctx.bezierCurveTo(-96, -70, -82 + wireSwing * 0.5, 10, -114 + wireSwing, 54);
    ctx.stroke();

    // Caixa do semáforo enferrujado com palas (viseiras) reais
    roundRectPath(ctx, -58, -248, 116, 228, 18);
    const boxGrad = ctx.createLinearGradient(-58, -248, 58, -20);
    boxGrad.addColorStop(0, '#324252');
    boxGrad.addColorStop(1, '#1E2A36');
    ctx.fillStyle = boxGrad;
    ctx.fill();
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 4.8;
    ctx.stroke();

    // Curto-circuito intermitente na luz âmbar central!
    const flickerRaw = Math.sin(localTime * 23) * Math.sin(localTime * 6.7) + Math.sin(localTime * 3.1) * 0.4;
    const shortOn = flickerRaw > 0.28;
    const shortIntensity = shortOn ? (0.55 + 0.45 * clamp01(flickerRaw)) : 0.08;

    for (let l = 0; l < 3; l++) {
      const ly = -194 + l * 64;
      // Viseira superior da lente
      ctx.fillStyle = '#1A2430';
      ctx.beginPath();
      ctx.arc(0, ly, 27, Math.PI * 1.05, Math.PI * 1.95);
      ctx.fill(); ctx.stroke();

      if (l === 1) {
        // Luz âmbar em curto com halo sutil na água!
        if (shortOn) {
          const sg = ctx.createRadialGradient(0, ly, 4, 0, ly, 76);
          sg.addColorStop(0, `rgba(255, 206, 78, ${(0.58 * shortIntensity).toFixed(2)})`);
          sg.addColorStop(1, 'rgba(255, 190, 60, 0)');
          ctx.fillStyle = sg;
          ctx.beginPath(); ctx.arc(0, ly, 76, 0, Math.PI * 2); ctx.fill();
        }
        ctx.fillStyle = shortOn ? `rgba(255, 212, 88, ${shortIntensity.toFixed(2)})` : '#594C28';
      } else {
        ctx.fillStyle = l === 0 ? '#5E2D32' : '#254C42';
      }
      ctx.beginPath();
      ctx.arc(0, ly, 22, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 3.4;
      ctx.stroke();
    }

    // Placa PARE octogonal coberta de CRACAS, corais e ALGAS ONDULANDO na correnteza!
    ctx.save();
    ctx.translate(122, 16);
    ctx.rotate(0.20);

    // Algas ondulando saindo por trás e pela borda da placa
    drawAlgaeRibbon(ctx, 56, -54, 118, -0.18, localTime, { color: '#3AA680', seed: 1.2, width: 9 });
    drawAlgaeRibbon(ctx, 68, 12, 102, 0.12, localTime, { color: '#2B8568', seed: 2.8, width: 8 });
    drawAlgaeRibbon(ctx, -64, 48, 86, 2.7, localTime, { color: '#3FA882', seed: 4.1, width: 7 });

    // Octógono PARE desgastado
    ctx.beginPath();
    for (let k = 0; k < 8; k++) {
      const a = (k * Math.PI) / 4 + Math.PI / 8;
      const px = Math.cos(a) * 90;
      const py = Math.sin(a) * 90;
      if (k === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fillStyle = '#B03A40';
    ctx.fill();
    ctx.strokeStyle = '#DCE6F0';
    ctx.lineWidth = 7.5;
    ctx.stroke();
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 3.2;
    ctx.stroke();

    // Manchas de ferrugem e texto PARE
    ctx.fillStyle = 'rgba(72, 34, 24, 0.34)';
    ctx.beginPath(); ctx.arc(36, -34, 26, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#F6FAFF';
    ctx.font = '800 44px "Montserrat", system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('PARE', 0, 2);

    // Cracas orgânicas (barnacles: pequenos cones calcários agrupados na borda da placa!)
    const barnacles = [
      [-62, -46, 11], [-48, -58, 9], [-36, -52, 8], [-56, -32, 7.5],
      [52, 46, 12], [64, 34, 9], [40, 58, 8.5], [58, 56, 7],
      [-58, 42, 9.5], [-46, 52, 7.5],
    ];
    for (const [bx, by, br] of barnacles) {
      ctx.fillStyle = '#C8D4C6';
      ctx.beginPath();
      ctx.arc(bx, by, br, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 2.4;
      ctx.stroke();
      // Abertura calcária escura da craca
      ctx.fillStyle = '#3C4A46';
      ctx.beginPath();
      ctx.arc(bx, by, br * 0.42, 0, Math.PI * 2);
      ctx.fill();
    }

    // Ramificações de coral crescendo sobre a placa PARE
    drawSeabedCoralCluster(ctx, -46, -42, 0.56, localTime, { color: '#F27A9A', highlight: '#FFC6D6', seed: 5.2 });
    drawSeabedCoralCluster(ctx, 48, 52, 0.48, localTime, { color: '#58E0AC', highlight: '#B2FFE2', seed: 8.4 });
    ctx.restore();
    ctx.restore();

    // 3. CARANGUEJO ANDANDO DEVAGAR NAS PEDRAS DO LEITO MARINHO!
    const crabWalkX = W * 0.44 + ((localTime * 22) % (W * 0.34));
    const crabWalkY = sandY + 26 + Math.sin(crabWalkX * 0.02) * 8;
    drawWalkingCrab(ctx, crabWalkX, crabWalkY, 1.08, localTime);
  }

  // ---- CAMADA FG: CARDUME PASSANDO NA FRENTE DA LENTE + BOLHAS + ALGAS DE 1º PLANO ----
  if (layer === 'all' || layer === 'fg') {
    // Cardume luminoso grande passando bem perto da lente (em primeiro plano!)
    for (let f = 0; f < 9; f++) {
      const speed = 115 + (f % 3) * 32;
      const fx = ((localTime * speed + f * 104) % (W + 220)) - 110;
      const fy = H * 0.36 + Math.sin(localTime * 2.4 + f * 0.9) * 48 + (f % 4) * 68;
      const tailWag = Math.sin(localTime * 16 + f * 1.7) * 7;
      const sc = 1.05 + (f % 3) * 0.25;
      ctx.save();
      ctx.translate(fx, fy);
      ctx.scale(sc, sc);
      ctx.rotate(Math.cos(localTime * 2.4 + f * 0.9) * 0.14);
      ctx.fillStyle = f % 2 === 0 ? 'rgba(126, 246, 255, 0.88)' : 'rgba(255, 182, 102, 0.88)';
      ctx.beginPath();
      ctx.moveTo(22, 0);
      ctx.quadraticCurveTo(4, -10.5, -16, 0);
      ctx.quadraticCurveTo(4, 10.5, 22, 0);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = 'rgba(12, 34, 52, 0.65)';
      ctx.lineWidth = 2;
      ctx.stroke();
      // Cauda batendo
      ctx.beginPath();
      ctx.moveTo(-14, 0);
      ctx.lineTo(-29, -9 + tailWag);
      ctx.lineTo(-25, tailWag * 0.4);
      ctx.lineTo(-29, 9 + tailWag);
      ctx.closePath();
      ctx.fill();
      // Olhinho brilhante
      ctx.fillStyle = '#0A1E2E';
      ctx.beginPath(); ctx.arc(12, -2, 2.2, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }

    // Bolhas próximas subindo rápido
    for (let b = 0; b < 12; b++) {
      const bx = ((b * 89 + 34) % W) + Math.sin(localTime * 2.2 + b) * 14;
      const by = H + 30 - ((localTime * (68 + (b % 4) * 20) + b * 112) % (H + 90));
      const br = 4 + (b % 4) * 2.8;
      ctx.strokeStyle = 'rgba(210, 250, 255, 0.56)';
      ctx.lineWidth = 2.2;
      ctx.beginPath(); ctx.arc(bx, by, br, 0, Math.PI * 2); ctx.stroke();
    }

    // Algas escuras em primeiro plano balançando na base (profundidade/paralaxe)
    drawAlgaeRibbon(ctx, -12, H * 0.96, 175, -1.22, localTime, { color: '#144942', seed: 9.1, width: 14 });
    drawAlgaeRibbon(ctx, W + 12, H * 0.94, 185, -1.94, localTime, { color: '#144942', seed: 11.4, width: 15 });
  }

  ctx.restore();
}

// =============================================================================
// 7B. NOVO INSERTO CASA 2 — INTERIOR DO DOMO (Traje no cabide, 180M pulsando, condensação)
// =============================================================================
export function drawInsertSubmergedDomeInterior(ctx, W, H, t, opts = {}) {
  const { timeScale = 1.0, layer = 'all' } = opts;
  const { localTime } = resolveEntityTime(t, timeScale);

  ctx.save();
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  // ---- CAMADA BG: PAREDES METÁLICAS REBITADAS + JANELA ABISSAL + CÁUSTICAS DANÇANDO ----
  if (layer === 'all' || layer === 'bg') {
    const wallGrad = ctx.createLinearGradient(0, 0, W, H);
    wallGrad.addColorStop(0, '#22364A');
    wallGrad.addColorStop(0.55, '#172838');
    wallGrad.addColorStop(1, '#0D1926');
    ctx.fillStyle = wallGrad;
    ctx.fillRect(-120, -120, W + 240, H + 240);

    // Painéis de chapa metálica com costuras e rebites
    ctx.strokeStyle = 'rgba(8, 16, 26, 0.62)';
    ctx.lineWidth = 3.5;
    for (let x = 0; x <= W; x += 180) {
      ctx.beginPath(); ctx.moveTo(x, -60); ctx.lineTo(x, H + 60); ctx.stroke();
    }
    ctx.beginPath();
    ctx.moveTo(-60, H * 0.24); ctx.lineTo(W + 60, H * 0.24);
    ctx.moveTo(-60, H * 0.72); ctx.lineTo(W + 60, H * 0.72);
    ctx.stroke();

    // Escotilha/vigia circular superior revelando o azul profundo do oceano + bolhas lá fora
    const portX = W * 0.72;
    const portY = H * 0.21;
    const portR = 112;
    ctx.save();
    ctx.beginPath();
    ctx.arc(portX, portY, portR, 0, Math.PI * 2);
    const outSea = ctx.createRadialGradient(portX, portY - 30, 12, portX, portY, portR);
    outSea.addColorStop(0, '#1B82A8');
    outSea.addColorStop(0.65, '#094466');
    outSea.addColorStop(1, '#041E32');
    ctx.fillStyle = outSea;
    ctx.fill();

    ctx.save();
    ctx.clip();
    // Bolhas subindo do lado de fora da vigia
    for (let b = 0; b < 7; b++) {
      const bx = portX - 75 + b * 24 + Math.sin(localTime * 2.2 + b) * 7;
      const by = portY + portR - ((localTime * (36 + b * 6) + b * 38) % (portR * 2.2));
      ctx.strokeStyle = 'rgba(204, 248, 255, 0.65)';
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(bx, by, 3 + (b % 3) * 2, 0, Math.PI * 2); ctx.stroke();
    }
    ctx.restore();

    // Aro pesado rebitado da vigia
    ctx.strokeStyle = '#2B3F54';
    ctx.lineWidth = 20;
    ctx.beginPath(); ctx.arc(portX, portY, portR, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 4.5;
    ctx.beginPath(); ctx.arc(portX, portY, portR + 10, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.arc(portX, portY, portR - 10, 0, Math.PI * 2); ctx.stroke();
    for (let k = 0; k < 10; k++) {
      const a = (k / 10) * Math.PI * 2;
      ctx.fillStyle = '#6D8AA4';
      ctx.beginPath();
      ctx.arc(portX + Math.cos(a) * portR, portY + Math.sin(a) * portR, 4, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();

    // Sombra das águas e CÁUSTICAS AZUIS DANÇANDO nas paredes metálicas do domo!
    ctx.save();
    for (let c = 0; c < 8; c++) {
      const cx = W * (0.10 + (c % 4) * 0.27) + Math.sin(localTime * 1.7 + c * 1.4) * 42;
      const cy = H * (0.18 + Math.floor(c / 4) * 0.36) + Math.cos(localTime * 1.5 + c) * 28;
      const a = 0.08 + 0.06 * Math.sin(localTime * 2.8 + c * 1.9);
      ctx.strokeStyle = `rgba(116, 238, 255, ${(a * 1.8).toFixed(3)})`;
      ctx.fillStyle = `rgba(92, 224, 255, ${a.toFixed(3)})`;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.ellipse(cx, cy, 88 + Math.sin(localTime * 2 + c) * 22, 24, Math.sin(localTime + c) * 0.25, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
    ctx.restore();
  }

  // ---- CAMADA MID: TRAJE DE MERGULHO NO CABIDE + CONSOLE FÍSICO 180M PULSANDO EM CIANO ----
  if (layer === 'all' || layer === 'mid') {
    // 1. TRAJE DE MERGULHO PENDURADO NO CABIDE (ESQUERDA) — balanço sutil de vibração submersa
    const suitSway = Math.sin(localTime * 1.15) * 0.022;
    ctx.save();
    ctx.translate(W * 0.27, H * 0.34);

    // Prateleira metálica superior + capacete esférico de mergulho
    roundRectPath(ctx, -96, -118, 192, 18, 6);
    ctx.fillStyle = '#3B5066';
    ctx.fill(); ctx.strokeStyle = OUTLINE; ctx.lineWidth = 4; ctx.stroke();

    // Capacete de mergulho com visor refletindo ciano
    ctx.fillStyle = '#31455A';
    ctx.beginPath(); ctx.arc(0, -166, 52, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    const visGrad = ctx.createRadialGradient(-12, -178, 8, 0, -166, 40);
    visGrad.addColorStop(0, '#D4FCFF');
    visGrad.addColorStop(0.55, '#68D8F5');
    visGrad.addColorStop(1, '#1E5E82');
    ctx.fillStyle = visGrad;
    ctx.beginPath(); ctx.arc(0, -164, 36, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,0.55)';
    ctx.beginPath(); ctx.ellipse(-12, -178, 12, 6, -0.5, 0, Math.PI * 2); ctx.fill();

    // Gancho + cabide metálico industrial
    ctx.strokeStyle = '#92AABF';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(0, -100); ctx.lineTo(0, -76);
    ctx.lineTo(-68, -42); ctx.moveTo(0, -76); ctx.lineTo(68, -42);
    ctx.stroke();

    // Corpo articulado do traje pendurado (balançando minimamente)
    ctx.save();
    ctx.translate(0, -74);
    ctx.rotate(suitSway);
    // Mangas penduradas
    ctx.fillStyle = '#D96A34';
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 4.4;
    roundRectPath(ctx, -104, 34, 38, 184, 16); ctx.fill(); ctx.stroke();
    roundRectPath(ctx, 66, 34, 38, 184, 16); ctx.fill(); ctx.stroke();
    // Luvas escuras nas pontas das mangas
    roundRectPath(ctx, -100, 206, 30, 34, 10); ctx.fillStyle = '#263445'; ctx.fill(); ctx.stroke();
    roundRectPath(ctx, 70, 206, 30, 34, 10); ctx.fill(); ctx.stroke();

    // Torso do traje laranja-industrial + arreios e medidor peitoral
    roundRectPath(ctx, -72, 26, 144, 246, 26);
    const suitGrad = ctx.createLinearGradient(-72, 26, 72, 272);
    suitGrad.addColorStop(0, '#F08446');
    suitGrad.addColorStop(0.6, '#DE6A32');
    suitGrad.addColorStop(1, '#A6461E');
    ctx.fillStyle = suitGrad;
    ctx.fill();
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 4.6;
    ctx.stroke();

    // Arnês cinza-titânio + zíper selado + fivela
    ctx.fillStyle = '#2B3C4E';
    ctx.fillRect(-70, 128, 140, 28);
    ctx.fillRect(-18, 26, 36, 246);
    ctx.strokeRect(-70, 128, 140, 28);
    ctx.fillStyle = '#92AABF';
    roundRectPath(ctx, -20, 132, 40, 20, 4); ctx.fill(); ctx.stroke();

    // Mangueira amarela de oxigênio enrolada no ombro direito
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 11;
    ctx.beginPath(); ctx.arc(54, 72, 26, 0.25, Math.PI * 1.45); ctx.stroke();
    ctx.strokeStyle = '#F5CC38';
    ctx.lineWidth = 6;
    ctx.stroke();
    ctx.restore();
    ctx.restore();

    // 2. CONSOLE FÍSICO "180M" PULSANDO EM CIANO (DIREITA)
    const cX = W * 0.52;
    const cY = H * 0.42;
    const cW = W * 0.42;
    const cH = 340;
    const cyanPulse = 0.72 + 0.28 * Math.sin(localTime * 3.4);

    ctx.save();
    // Brilho ciano derramado na parede ao redor do console
    const cGlow = ctx.createRadialGradient(cX + cW * 0.5, cY + 95, 24, cX + cW * 0.5, cY + 95, 245);
    cGlow.addColorStop(0, `rgba(92, 238, 255, ${(0.34 * cyanPulse).toFixed(2)})`);
    cGlow.addColorStop(1, 'rgba(92, 238, 255, 0)');
    ctx.fillStyle = cGlow;
    ctx.beginPath(); ctx.arc(cX + cW * 0.5, cY + 95, 245, 0, Math.PI * 2); ctx.fill();

    // Carcaça metálica pesada com parafusos
    roundRectPath(ctx, cX, cY, cW, cH, 20);
    const panelGrad = ctx.createLinearGradient(cX, cY, cX + cW, cY + cH);
    panelGrad.addColorStop(0, '#2E4359');
    panelGrad.addColorStop(1, '#162230');
    ctx.fillStyle = panelGrad;
    ctx.fill();
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 5;
    ctx.stroke();

    // Visor digital principal "180M" pulsando em ciano vivo
    roundRectPath(ctx, cX + 18, cY + 22, cW - 36, 114, 14);
    ctx.fillStyle = '#071724';
    ctx.fill();
    ctx.strokeStyle = `rgba(92, 238, 255, ${cyanPulse.toFixed(2)})`;
    ctx.lineWidth = 3.8;
    ctx.stroke();

    // LED de vedação hermética verde
    const sealBlink = 0.55 + 0.45 * Math.sin(localTime * 5.2);
    ctx.fillStyle = `rgba(72, 238, 168, ${sealBlink.toFixed(2)})`;
    ctx.shadowColor = '#48EEA8';
    ctx.shadowBlur = 12;
    ctx.beginPath(); ctx.arc(cX + 42, cY + 52, 8, 0, Math.PI * 2); ctx.fill();
    ctx.shadowBlur = 0;

    // Código 180M nítido
    ctx.fillStyle = '#E6FEFF';
    ctx.shadowColor = '#5CEEFF';
    ctx.shadowBlur = 16 * cyanPulse;
    ctx.font = '800 58px "Montserrat", system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('180M', cX + cW * 0.54, cY + 82);
    ctx.shadowBlur = 0;

    // Manômetro analógico de pressão oscilando + barras de O2/pressão
    const gCx = cX + 76;
    const gCy = cY + 218;
    ctx.fillStyle = '#081622';
    ctx.beginPath(); ctx.arc(gCx, gCy, 46, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#5CEEFF'; ctx.lineWidth = 3.2; ctx.stroke();
    // Marcações do dial
    for (let tck = 0; tck < 9; tck++) {
      const a = Math.PI * 0.75 + (tck / 8) * Math.PI * 1.5;
      ctx.strokeStyle = tck >= 7 ? '#F59E0B' : '#7AE8FF';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(gCx + Math.cos(a) * 32, gCy + Math.sin(a) * 32);
      ctx.lineTo(gCx + Math.cos(a) * 41, gCy + Math.sin(a) * 41);
      ctx.stroke();
    }
    const needle = -0.35 + Math.sin(localTime * 2.4) * 0.36 + Math.sin(localTime * 6.3) * 0.08;
    ctx.strokeStyle = '#F5CC38';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(gCx, gCy);
    ctx.lineTo(gCx + Math.cos(needle) * 34, gCy + Math.sin(needle) * 34);
    ctx.stroke();
    ctx.fillStyle = '#D8E6F2';
    ctx.beginPath(); ctx.arc(gCx, gCy, 6, 0, Math.PI * 2); ctx.fill();

    // Barras oscilantes de telemetria à direita do manômetro
    for (let b = 0; b < 5; b++) {
      const bh = 34 + Math.sin(localTime * (2.5 + b * 0.65) + b * 1.1) * 24;
      const bx = cX + 144 + b * 24;
      ctx.fillStyle = '#0C2030';
      roundRectPath(ctx, bx, cY + 174, 16, 86, 4); ctx.fill();
      ctx.fillStyle = b === 4 ? '#F5CC38' : '#5CEEFF';
      roundRectPath(ctx, bx, cY + 260 - bh, 16, bh, 4); ctx.fill();
    }

    // Linha de botões e status no rodapé do console
    for (let k = 0; k < 4; k++) {
      const on = Math.sin(localTime * 3.8 + k * 1.7) > -0.2;
      ctx.fillStyle = k === 0 ? '#48EEA8' : (on ? '#5CEEFF' : '#1E3448');
      ctx.beginPath(); ctx.arc(cX + 42 + k * 34, cY + 306, 7, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = OUTLINE; ctx.lineWidth = 2.2; ctx.stroke();
    }
    ctx.restore();
  }

  // ---- CAMADA FG: VIDRO FRIO COM GOTÍCULAS DE CONDENSAÇÃO ESCORRENDO + VINHETA ----
  if (layer === 'all' || layer === 'fg') {
    // Faixa de vidro curvo translúcido na borda superior direita com gotículas escorrendo!
    ctx.save();
    for (let d = 0; d < 10; d++) {
      const dx = W * (0.08 + (d * 0.095) % 0.88);
      const speed = 22 + (d % 4) * 11;
      const dy = ((localTime * speed + d * 137) % (H * 0.86)) + 30;
      const trailLen = 28 + (d % 3) * 16;

      // Trilha úmida atrás da gota
      const trGrad = ctx.createLinearGradient(dx, dy - trailLen, dx, dy);
      trGrad.addColorStop(0, 'rgba(190, 245, 255, 0)');
      trGrad.addColorStop(1, 'rgba(190, 245, 255, 0.34)');
      ctx.strokeStyle = trGrad;
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(dx, dy - trailLen);
      ctx.lineTo(dx, dy);
      ctx.stroke();

      // Gotícula brilhante de condensação
      ctx.fillStyle = 'rgba(216, 252, 255, 0.72)';
      ctx.beginPath();
      ctx.ellipse(dx, dy, 3.6 + (d % 2) * 1.2, 5.2 + (d % 2) * 1.5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.arc(dx - 1.2, dy - 1.5, 1.3, 0, Math.PI * 2);
      ctx.fill();
    }

    const vig = ctx.createRadialGradient(W * 0.5, H * 0.48, W * 0.28, W * 0.5, H * 0.48, H * 0.72);
    vig.addColorStop(0, 'rgba(0,0,0,0)');
    vig.addColorStop(1, 'rgba(2, 9, 18, 0.52)');
    ctx.fillStyle = vig;
    ctx.fillRect(-80, -80, W + 160, H + 160);
    ctx.restore();
  }

  ctx.restore();
}

// =============================================================================
// 8. INSERTO "O PREÇO?" CASA 2 — MÃO REAL NO VIDRO FRIO + BALEIA COLOSSAL ESCURECENDO A CENA
// =============================================================================
export function drawInsertHandOnGlassWhale(ctx, W, H, t, whaleU = 0.5, opts = {}) {
  const { timeScale = 1.0, layer = 'all' } = opts;
  const { localTime } = resolveEntityTime(t, timeScale);
  const wu = clamp01(whaleU);
  // Curva de sombra pesada: escurece dramaticamente quando a baleia cobre o topo do domo!
  const shadowPass = Math.pow(Math.sin(wu * Math.PI), 0.75);

  // Animação da mão se aproximando suavemente e encostando no vidro frio
  const approachU = clamp01(wu / 0.26);
  const easeApproach = 1 - Math.pow(1 - approachU, 3);
  const touchStrength = clamp01((wu - 0.18) / 0.22); // 0 -> 1 forma o anel de névoa/condensação!

  ctx.save();
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  // ---- CAMADA BG: OCEANO ESCURECENDO + BALEIA COLOSSAL TEXTURIZADA COM CAUDA VIVA ----
  if (layer === 'all' || layer === 'bg') {
    const sea = ctx.createLinearGradient(0, 0, 0, H);
    sea.addColorStop(0, lerpRgb([18, 106, 142], [4, 24, 42], shadowPass));
    sea.addColorStop(0.52, lerpRgb([10, 62, 92], [3, 16, 30], shadowPass));
    sea.addColorStop(1, '#020C18');
    ctx.fillStyle = sea;
    ctx.fillRect(-120, -120, W + 240, H + 240);

    // Raios de luz vindos de cima sendo sufocados pela sombra da baleia
    const rayAlpha = (1 - shadowPass * 0.78) * 0.24;
    if (rayAlpha > 0.02) {
      for (let i = 0; i < 5; i++) {
        const rx = W * (0.10 + i * 0.21) + Math.sin(localTime * 0.75 + i) * 26;
        const rg = ctx.createLinearGradient(rx, -40, rx - 90, H * 0.76);
        rg.addColorStop(0, `rgba(136, 244, 255, ${rayAlpha.toFixed(3)})`);
        rg.addColorStop(1, 'rgba(136, 244, 255, 0)');
        ctx.fillStyle = rg;
        ctx.beginPath();
        ctx.moveTo(rx - 28, -40); ctx.lineTo(rx + 46, -40);
        ctx.lineTo(rx - 44, H * 0.78); ctx.lineTo(rx - 140, H * 0.78);
        ctx.closePath();
        ctx.fill();
      }
    }

    // Cortina de sombra pesada projetada pela baleia sobre a água abaixo dela
    const wx = lerp(-430, W + 410, wu);
    const wy = H * 0.31 + Math.sin(localTime * 1.15) * 14;
    const castGrad = ctx.createLinearGradient(wx, wy + 20, wx, H);
    castGrad.addColorStop(0, `rgba(1, 8, 18, ${(0.68 * shadowPass).toFixed(2)})`);
    castGrad.addColorStop(1, 'rgba(1, 8, 18, 0)');
    ctx.fillStyle = castGrad;
    ctx.beginPath();
    ctx.moveTo(wx - 360, wy + 10);
    ctx.lineTo(wx + 290, wy + 10);
    ctx.lineTo(wx + 420, H + 60);
    ctx.lineTo(wx - 480, H + 60);
    ctx.closePath();
    ctx.fill();

    // BALEIA COLOSSAL E TEXTURIZADA NADANDO LENTAMENTE POR CIMA MOVIMENTANDO A CAUDA!
    const tailSweep = Math.sin(localTime * 2.1) * 44;
    const finSweep = Math.sin(localTime * 1.5 + 0.7) * 16;

    ctx.save();
    ctx.translate(wx, wy);

    // Rastro suave de turbulência e bolhinhas deslocadas pela cauda
    for (let e = 0; e < 7; e++) {
      const eu = (localTime * 1.2 + e * 0.14) % 1;
      ctx.strokeStyle = `rgba(166, 232, 252, ${((1 - eu) * 0.35).toFixed(2)})`;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(-430 - eu * 90, tailSweep * 0.6 + Math.sin(localTime * 4 + e) * 18, 3 + e * 1.1, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Corpo monumental da baleia
    ctx.beginPath();
    ctx.moveTo(315, 18);
    ctx.bezierCurveTo(265, -96, 108, -148, -48, -118);
    ctx.bezierCurveTo(-195, -88, -298, -48, -372, -16 + tailSweep * 0.55);
    // Cauda enorme em movimento senoidal lento
    ctx.bezierCurveTo(-415, -58 + tailSweep, -448, -98 + tailSweep, -478, -104 + tailSweep);
    ctx.quadraticCurveTo(-426, -18 + tailSweep * 0.85, -406, 6 + tailSweep * 0.75);
    ctx.quadraticCurveTo(-428, 30 + tailSweep * 0.85, -468, 106 + tailSweep);
    ctx.bezierCurveTo(-420, 82 + tailSweep * 0.9, -378, 46 + tailSweep * 0.6, -328, 32 + tailSweep * 0.35);
    ctx.bezierCurveTo(-210, 44, -68, 124, 118, 106);
    ctx.bezierCurveTo(244, 92, 306, 56, 315, 18);
    ctx.closePath();

    const whaleGrad = ctx.createLinearGradient(0, -145, 0, 118);
    whaleGrad.addColorStop(0, '#0E3B5C');
    whaleGrad.addColorStop(0.45, '#07243D');
    whaleGrad.addColorStop(0.82, '#0A2E4B');
    whaleGrad.addColorStop(1, '#1B5274');
    ctx.fillStyle = whaleGrad;
    ctx.fill();

    // Texturas anatômicas reais dentro da silhueta da baleia (pregas ventrais, marcas, cracas)
    ctx.save();
    ctx.clip();
    // Luz azul suave filtrada no dorso superior
    ctx.fillStyle = 'rgba(92, 206, 240, 0.16)';
    ctx.beginPath();
    ctx.ellipse(20, -118, 260, 44, -0.05, 0, Math.PI * 2);
    ctx.fill();

    // Pregas ventrais longitudinais (throat pleats características de baleia-jubarte/azul)
    ctx.strokeStyle = 'rgba(4, 18, 32, 0.68)';
    ctx.lineWidth = 4.2;
    for (let g = 0; g < 6; g++) {
      ctx.beginPath();
      ctx.moveTo(298 - g * 8, 36 + g * 12);
      ctx.quadraticCurveTo(105, 72 + g * 11, -76, 46 + g * 9);
      ctx.stroke();
    }

    // Manchas claras/cicatrizes marinhas e cracas sutis na pele
    ctx.fillStyle = 'rgba(130, 214, 242, 0.18)';
    for (const [mx, my, mrx, mry] of [
      [148, -32, 34, 14], [42, -52, 46, 16], [-115, -24, 38, 12], [235, 6, 18, 9],
    ]) {
      ctx.beginPath(); ctx.ellipse(mx, my, mrx, mry, -0.18, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();

    ctx.strokeStyle = '#16466A';
    ctx.lineWidth = 4.2;
    ctx.stroke();

    // Nadadeira peitoral longa com borda recortada
    ctx.beginPath();
    ctx.moveTo(78, 62);
    ctx.bezierCurveTo(44, 152 + finSweep, -22, 198 + finSweep, -78, 178 + finSweep);
    ctx.quadraticCurveTo(-18, 118 + finSweep * 0.5, 4, 56);
    ctx.closePath();
    ctx.fillStyle = '#062036';
    ctx.fill();
    ctx.strokeStyle = '#184A6E';
    ctx.lineWidth = 3.5;
    ctx.stroke();

    // Linha da boca + olho antigo calmo brilhando suavemente
    ctx.strokeStyle = '#031220';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(312, 22);
    ctx.quadraticCurveTo(235, 36, 148, 22);
    ctx.stroke();

    ctx.fillStyle = '#84E2FA';
    ctx.beginPath(); ctx.arc(192, 12, 10.5, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#03101B';
    ctx.beginPath(); ctx.arc(194, 12, 5.5, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath(); ctx.arc(190, 9, 2.2, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }

  // ---- CAMADA MID: VIDRO GROSSO FRIO + NÉVOA + REFLEXO AZUL + MÃO/BRAÇO REAIS DA PROTAGONISTA ----
  if (layer === 'all' || layer === 'mid') {
    // Aro estrutural interno pesado do domo de aço
    ctx.save();
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 38;
    ctx.beginPath();
    ctx.arc(W * 0.5, H * 0.90, W * 0.70, Math.PI, 0);
    ctx.stroke();
    ctx.strokeStyle = '#1C2B3B';
    ctx.lineWidth = 28;
    ctx.beginPath();
    ctx.arc(W * 0.5, H * 0.90, W * 0.70, Math.PI, 0);
    ctx.stroke();
    // Rebites no arco
    for (let r = 1; r <= 11; r++) {
      const a = Math.PI + (r / 12) * Math.PI;
      ctx.fillStyle = '#4B647C';
      ctx.beginPath();
      ctx.arc(W * 0.5 + Math.cos(a) * W * 0.70, H * 0.90 + Math.sin(a) * W * 0.70, 4.5, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();

    // Reflexos diagonais frios no vidro espesso + gotículas sutis de condensação
    ctx.save();
    ctx.fillStyle = `rgba(176, 238, 255, ${(0.10 * (1 - shadowPass * 0.4)).toFixed(3)})`;
    ctx.beginPath();
    ctx.moveTo(W * 0.14, 0); ctx.lineTo(W * 0.30, 0);
    ctx.lineTo(W * 0.04, H); ctx.lineTo(-40, H);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    // Posição dinâmica da mão se aproximando e encostando no vidro (com respiração sutil)
    const breathMicro = Math.sin(localTime * 1.9) * 3.2;
    const handX = lerp(W * 0.64, W * 0.51, easeApproach);
    const handY = lerp(H * 0.64, H * 0.515, easeApproach) + breathMicro;
    const handScale = lerp(1.16, 1.0, easeApproach);

    // 1. ANEL SUTIL DE NÉVOA / CONDENSAÇÃO SE FORMANDO AO REDOR DA PALMA NO VIDRO FRIO!
    if (touchStrength > 0.02) {
      const mistBreath = 1 + Math.sin(localTime * 2.2) * 0.05;
      const mistR = (105 + touchStrength * 48) * mistBreath;
      const mistGrad = ctx.createRadialGradient(handX - 6, handY - 12, 22, handX - 6, handY - 12, mistR);
      mistGrad.addColorStop(0, `rgba(210, 248, 255, ${(0.34 * touchStrength).toFixed(3)})`);
      mistGrad.addColorStop(0.55, `rgba(168, 234, 252, ${(0.18 * touchStrength).toFixed(3)})`);
      mistGrad.addColorStop(1, 'rgba(168, 234, 252, 0)');
      ctx.fillStyle = mistGrad;
      ctx.beginPath();
      ctx.arc(handX - 6, handY - 12, mistR, 0, Math.PI * 2);
      ctx.fill();
    }

    // Helper para desenhar a mão anatômica estilizada de 5 dedos + antebraço com manga da protagonista
    const drawRealProtagonistHandAndArm = (offsetX, offsetY, isReflection) => {
      ctx.save();
      ctx.translate(handX + offsetX, handY + offsetY);
      ctx.scale(handScale, handScale);
      if (isReflection) {
        ctx.globalAlpha = 0.24 * touchStrength;
      }

      // Antebraço emergindo do canto inferior direito com a túnica cinza + faixa laranja da protagonista!
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(28, 76);
      ctx.bezierCurveTo(96, 178, 178, 305, 258, 445);
      ctx.lineTo(132, 495);
      ctx.bezierCurveTo(68, 342, 16, 212, -24, 96);
      ctx.closePath();

      if (isReflection) {
        ctx.fillStyle = '#7CE8FF';
        ctx.fill();
      } else {
        // Pulso em tom marfim + manga da túnica cinza com punho laranja
        ctx.fillStyle = FACE_IVORY;
        ctx.fill();
        ctx.save();
        ctx.clip();
        // Manga da túnica começando logo abaixo do pulso
        ctx.fillStyle = TUNIC_GRAY;
        ctx.beginPath();
        ctx.moveTo(-45, 138);
        ctx.lineTo(108, 92);
        ctx.lineTo(290, 480);
        ctx.lineTo(95, 520);
        ctx.closePath();
        ctx.fill();
        // Faixa laranja característica da cidadao2050 no punho!
        ctx.fillStyle = BAND_ORANGE;
        ctx.beginPath();
        ctx.moveTo(-36, 168);
        ctx.lineTo(122, 120);
        ctx.lineTo(138, 154);
        ctx.lineTo(-20, 202);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = OUTLINE;
        ctx.lineWidth = 3.4;
        ctx.stroke();
        // Sombreamento azul abissal na manga conforme a baleia escurece a cena
        ctx.fillStyle = `rgba(6, 22, 42, ${(0.28 + shadowPass * 0.34).toFixed(2)})`;
        ctx.fillRect(-100, 70, 420, 450);
        ctx.restore();

        ctx.strokeStyle = OUTLINE;
        ctx.lineWidth = 5;
        ctx.stroke();
      }
      ctx.restore();

      // Palma + 5 dedos articulados pressionando o vidro frio!
      const fingers = [
        // [baseX, baseY, tipX, tipY, width]
        [-42, 22, -88, -14, 21],  // polegar
        [-30, -28, -56, -118, 19], // indicador
        [-4, -38, -8, -138, 20],   // médio
        [24, -30, 38, -124, 19],   // anelar
        [44, -10, 74, -84, 16.5],  // mínimo
      ];

      // Rim-light azul frio recortando a mão contra o vidro abissal
      if (!isReflection) {
        ctx.save();
        ctx.shadowColor = '#7CEEFF';
        ctx.shadowBlur = 18 * (1 - shadowPass * 0.45);
        ctx.strokeStyle = 'rgba(136, 236, 255, 0.72)';
        ctx.lineWidth = 7;
        for (const [bx, by, tx, ty, fw] of fingers) {
          ctx.beginPath(); ctx.moveTo(bx, by); ctx.lineTo(tx, ty); ctx.stroke();
        }
        ctx.restore();
      }

      // Desenho dos 5 dedos com ponta arredondada encostada no vidro
      for (const [bx, by, tx, ty, fw] of fingers) {
        ctx.save();
        ctx.beginPath();
        ctx.moveTo(bx, by);
        ctx.lineTo(tx, ty);
        ctx.strokeStyle = isReflection ? '#88ECFF' : OUTLINE;
        ctx.lineWidth = isReflection ? fw + 2 : fw + 9;
        ctx.stroke();
        if (!isReflection) {
          ctx.strokeStyle = FACE_IVORY;
          ctx.lineWidth = fw;
          ctx.stroke();
          // Leve sombra cel azulada no lado interno do dedo
          ctx.strokeStyle = `rgba(92, 168, 208, ${(0.22 + shadowPass * 0.25).toFixed(2)})`;
          ctx.lineWidth = fw * 0.42;
          ctx.stroke();
        }
        ctx.restore();
      }

      // Palma sólida conectando os dedos ao pulso
      ctx.beginPath();
      ctx.moveTo(-46, 22);
      ctx.bezierCurveTo(-56, -24, -38, -52, 4, -52);
      ctx.bezierCurveTo(46, -52, 62, -16, 52, 34);
      ctx.bezierCurveTo(44, 72, 26, 92, 2, 94);
      ctx.bezierCurveTo(-24, 94, -40, 64, -46, 22);
      ctx.closePath();

      if (isReflection) {
        ctx.fillStyle = '#82ECFF';
        ctx.fill();
      } else {
        const palmGrad = ctx.createRadialGradient(-8, -8, 10, 6, 18, 86);
        palmGrad.addColorStop(0, '#FFFFFF');
        palmGrad.addColorStop(0.55, FACE_IVORY);
        palmGrad.addColorStop(1, '#C5D8E6');
        ctx.fillStyle = palmGrad;
        ctx.fill();

        // Linhas sutis da palma + sombra abissal
        ctx.strokeStyle = 'rgba(72, 92, 114, 0.28)';
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.moveTo(-26, -6); ctx.quadraticCurveTo(2, 2, 28, -8);
        ctx.moveTo(-22, 16); ctx.quadraticCurveTo(6, 22, 24, 34);
        ctx.stroke();

        ctx.strokeStyle = OUTLINE;
        ctx.lineWidth = 5;
        ctx.stroke();
      }
      ctx.restore();
    };

    // Primeiro desenha o reflexo azul translúcido deslocado na espessura do vidro, depois a mão real!
    if (touchStrength > 0.05) {
      drawRealProtagonistHandAndArm(-14, -10, true);
    }
    drawRealProtagonistHandAndArm(0, 0, false);
  }

  // ---- CAMADA FG: DISPLAY 180M FRIO + SOMBRA CLAUSTROFÓBICA DA BALEIA ----
  if (layer === 'all' || layer === 'fg') {
    // Gotículas sutis de condensação no canto do vidro frio
    for (let d = 0; d < 6; d++) {
      const dx = W * (0.12 + d * 0.16);
      const dy = ((localTime * (16 + d * 4) + d * 170) % (H * 0.78)) + 40;
      ctx.fillStyle = 'rgba(196, 246, 255, 0.42)';
      ctx.beginPath();
      ctx.ellipse(dx, dy, 2.8, 4.4, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    // Painel físico lateral "180M" aceso em ciano frio
    ctx.save();
    roundRectPath(ctx, 36, H * 0.59, 134, 52, 12);
    ctx.fillStyle = 'rgba(8, 22, 36, 0.90)';
    ctx.fill();
    ctx.strokeStyle = '#5CEEFF';
    ctx.lineWidth = 3.2;
    ctx.stroke();
    const ledPulse = 0.55 + 0.45 * Math.sin(localTime * 4.2);
    ctx.fillStyle = `rgba(72, 238, 168, ${ledPulse.toFixed(2)})`;
    ctx.beginPath(); ctx.arc(58, H * 0.59 + 26, 6, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#E4FDFF';
    ctx.font = '800 23px "Montserrat", system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('180M', 115, H * 0.59 + 27);
    ctx.restore();

    // Vinheta claustrofóbica pesada apertando quando a baleia cobre a luz acima
    const vig = ctx.createRadialGradient(W * 0.5, H * 0.48, W * 0.24, W * 0.5, H * 0.48, H * 0.72);
    vig.addColorStop(0, 'rgba(0, 0, 0, 0)');
    vig.addColorStop(1, `rgba(1, 7, 16, ${(0.40 + shadowPass * 0.36).toFixed(2)})`);
    ctx.fillStyle = vig;
    ctx.fillRect(-100, -100, W + 200, H + 200);
  }

  ctx.restore();
}

// =============================================================================
// HELPERS ORGÂNICOS DA CASA 3 (Calçada de Pedras, Estufa, Rover e Cachorro)
// =============================================================================

function drawMarsStoneWalkway(ctx, W, H, topY, height) {
  ctx.save();
  ctx.fillStyle = '#C9BFA9';
  ctx.fillRect(-120, topY, W + 240, height + 120);

  const stoneCols = ['#E6DDD0', '#D9CEBB', '#ECE4D6', '#D1C4AE'];
  const rows = 4;
  let yCur = topY;
  for (let r = 0; r < rows; r++) {
    const rh = (height / rows) * (0.72 + r * 0.22);
    const cols = 6;
    const stepW = (W + 180) / cols;
    const shift = (r % 2 === 1) ? -stepW * 0.45 : 0;
    for (let c = -1; c <= cols + 1; c++) {
      const sx = -90 + c * stepW + shift;
      roundRectPath(ctx, sx + 3, yCur + 3, stepW - 6, rh - 5, 10);
      ctx.fillStyle = stoneCols[(c * 3 + r * 5 + 16) % stoneCols.length];
      ctx.fill();
      ctx.strokeStyle = 'rgba(72, 60, 50, 0.48)';
      ctx.lineWidth = 2.8;
      ctx.stroke();
      ctx.fillStyle = 'rgba(255, 252, 245, 0.34)';
      ctx.fillRect(sx + 10, yCur + 6, stepW - 22, 5);
    }
    yCur += rh;
  }

  // Meio-fio de pedra firme no topo da calçada
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 4.6;
  ctx.beginPath();
  ctx.moveTo(-120, topY);
  ctx.lineTo(W + 120, topY);
  ctx.stroke();
  ctx.restore();
}

function drawMartianBackdropMesas(ctx, W, H, horizonY, localTime) {
  // Céu rosado-âmbar com luz difusa na poeira
  const sky = ctx.createLinearGradient(0, 0, 0, horizonY + 40);
  sky.addColorStop(0, '#6B3E58');
  sky.addColorStop(0.42, '#BE6862');
  sky.addColorStop(0.78, '#ECA07A');
  sky.addColorStop(1, '#F8CFA2');
  ctx.fillStyle = sky;
  ctx.fillRect(-120, -120, W + 240, horizonY + 200);

  // Luz solar difusa sem disco duro
  const glow = ctx.createRadialGradient(W * 0.16, H * 0.16, 12, W * 0.16, H * 0.16, 260);
  glow.addColorStop(0, 'rgba(255, 246, 224, 0.68)');
  glow.addColorStop(0.45, 'rgba(248, 188, 144, 0.24)');
  glow.addColorStop(1, 'rgba(248, 188, 144, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(-100, -100, W + 200, horizonY + 120);

  // Platôs achatados (mesas marcianas — zero pirâmides!)
  ctx.fillStyle = '#B85A48';
  ctx.beginPath();
  ctx.moveTo(-100, horizonY + 40);
  ctx.lineTo(-40, horizonY - 90);
  ctx.lineTo(148, horizonY - 94);
  ctx.lineTo(188, horizonY - 40);
  ctx.lineTo(340, horizonY - 38);
  ctx.lineTo(384, horizonY - 118);
  ctx.lineTo(576, horizonY - 114);
  ctx.lineTo(618, horizonY - 52);
  ctx.lineTo(W + 100, horizonY - 54);
  ctx.lineTo(W + 100, horizonY + 40);
  ctx.closePath();
  ctx.fill();

  // Poeira ocre soprando fora da cúpula
  for (let i = 0; i < 6; i++) {
    const sx = ((localTime * (85 + i * 16) + i * 145) % (W + 320)) - 160;
    const sy = horizonY - 140 + (i % 4) * 32;
    const dg = ctx.createLinearGradient(sx, sy, sx + 170, sy - 8);
    dg.addColorStop(0, 'rgba(250, 198, 156, 0)');
    dg.addColorStop(0.5, 'rgba(250, 198, 156, 0.24)');
    dg.addColorStop(1, 'rgba(250, 198, 156, 0)');
    ctx.strokeStyle = dg;
    ctx.lineWidth = 11;
    ctx.beginPath();
    ctx.moveTo(sx, sy); ctx.quadraticCurveTo(sx + 85, sy - 12, sx + 170, sy - 4);
    ctx.stroke();
  }

  // Arcos leves da treliça da cúpula geodésica atrás
  ctx.strokeStyle = 'rgba(255, 246, 236, 0.34)';
  ctx.lineWidth = 3.2;
  ctx.beginPath();
  ctx.moveTo(-60, H * 0.24); ctx.quadraticCurveTo(W * 0.5, H * 0.14, W + 60, H * 0.24);
  ctx.moveTo(W * 0.24, -40); ctx.quadraticCurveTo(W * 0.16, horizonY * 0.5, W * 0.10, horizonY);
  ctx.moveTo(W * 0.76, -40); ctx.quadraticCurveTo(W * 0.84, horizonY * 0.5, W * 0.90, horizonY);
  ctx.stroke();
}

// =============================================================================
// 9A. NOVO INSERTO CASA 3 — VIDA MARCIANA (Cachorro saltando alto + Bolinha + Rover + Estufa)
// =============================================================================
export function drawInsertMarsDailyLife(ctx, W, H, t, opts = {}) {
  const { timeScale = 1.0, layer = 'all' } = opts;
  const { localTime } = resolveEntityTime(t, timeScale);
  const floorY = H * 0.68;
  const breeze = Math.sin(localTime * 1.7) * 5;

  ctx.save();
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  // ---- CAMADA BG: CÉU MARCIANO + MESAS + ESTUFA DE MORANGOS BRILHANDO AO FUNDO ----
  if (layer === 'all' || layer === 'bg') {
    drawMartianBackdropMesas(ctx, W, H, floorY - 20, localTime);

    // Estufa geodésica de morangos em colmeia brilhando quente ao fundo direito
    const ghX = W * 0.72;
    const ghY = floorY - 12;
    const ghR = 168;
    ctx.save();
    const ghGlow = ctx.createRadialGradient(ghX, ghY - 64, 18, ghX, ghY - 64, ghR * 1.25);
    ghGlow.addColorStop(0, 'rgba(220, 255, 224, 0.74)');
    ghGlow.addColorStop(0.55, 'rgba(136, 224, 192, 0.44)');
    ghGlow.addColorStop(1, 'rgba(120, 210, 184, 0)');
    ctx.fillStyle = ghGlow;
    ctx.beginPath(); ctx.arc(ghX, ghY - 40, ghR * 1.25, 0, Math.PI * 2); ctx.fill();

    ctx.beginPath();
    ctx.arc(ghX, ghY, ghR, Math.PI, 0);
    ctx.closePath();
    ctx.fillStyle = 'rgba(182, 240, 214, 0.56)';
    ctx.fill();

    ctx.save();
    ctx.clip();
    // Fileiras vivas de morangos dentro da estufa
    for (let row = 0; row < 2; row++) {
      const ry = ghY - 26 - row * 48;
      ctx.fillStyle = '#D6E2DC';
      ctx.fillRect(ghX - 140, ry, 280, 10);
      for (let k = -3; k <= 3; k++) {
        const mx = ghX + k * 38;
        drawBotanicalLeaf(ctx, mx, ry + 2, 24, 8, -2.0 + Math.sin(localTime * 2 + k) * 0.08, {
          fill: '#3F9E54', lineWidth: 1.8,
        });
        drawBotanicalLeaf(ctx, mx, ry + 2, 24, 8, -1.1 + Math.sin(localTime * 2 + k) * 0.08, {
          fill: '#5AC266', lineWidth: 1.8,
        });
        ctx.fillStyle = '#EB4246';
        ctx.beginPath(); ctx.ellipse(mx + 8, ry - 4, 5.5, 7, 0.15, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = OUTLINE; ctx.lineWidth = 1.6; ctx.stroke();
      }
    }
    // Malha hexagonal em colmeia
    ctx.strokeStyle = 'rgba(248, 255, 252, 0.65)';
    ctx.lineWidth = 2.4;
    const hr = 28;
    const hdx = hr * 1.5;
    const hdy = hr * Math.sqrt(3);
    for (let col = -5; col <= 5; col++) {
      for (let row = -5; row <= 0; row++) {
        const hx = ghX + col * hdx;
        const hy = ghY + row * hdy + (col % 2 === 0 ? 0 : hdy * 0.5);
        ctx.beginPath();
        for (let s = 0; s < 6; s++) {
          const a = (s * Math.PI) / 3;
          const px = hx + Math.cos(a) * hr;
          const py = hy + Math.sin(a) * hr;
          if (s === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
        }
        ctx.closePath(); ctx.stroke();
      }
    }
    ctx.restore();
    ctx.beginPath();
    ctx.arc(ghX, ghY, ghR, Math.PI, 0);
    ctx.closePath();
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 4.2;
    ctx.stroke();
    ctx.restore();

    // Jardim ondulado atrás da calçada com folhagens balançando na brisa
    ctx.fillStyle = '#4B964E';
    ctx.beginPath();
    ctx.moveTo(-80, floorY - 26);
    ctx.bezierCurveTo(W * 0.32, floorY - 40, W * 0.68, floorY - 12, W + 80, floorY - 28);
    ctx.lineTo(W + 80, floorY + 20);
    ctx.lineTo(-80, floorY + 20);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 3.6;
    ctx.stroke();

    for (let g = 0; g < 9; g++) {
      const gx = W * (0.04 + g * 0.12);
      drawBotanicalLeaf(ctx, gx, floorY - 14, 34 + (g % 2) * 10, 10, -1.75 + breeze * 0.018, {
        fill: g % 2 === 0 ? '#3E8A46' : '#5EB862', lineWidth: 2,
      });
    }
  }

  // ---- CAMADA MID: CALÇADA DE PEDRAS + ROVER COM CAIXAS + CACHORRO DE CAPACETE SALTANDO ALTO ----
  if (layer === 'all' || layer === 'mid') {
    drawMarsStoneWalkway(ctx, W, H, floorY, H - floorY);

    // 1. ROVER-ENTREGADOR PASSANDO PELA CALÇADA DE PEDRAS ATRÁS DO CACHORRO COM CAIXAS!
    const roverX = lerp(-140, W + 160, (localTime * 0.16 + 0.32) % 1);
    const roverY = floorY + 34;
    const wheelRot = localTime * 6.5;
    const antSway = Math.sin(localTime * 5) * 6;
    ctx.save();
    ctx.translate(roverX, roverY);
    // Sombra do rover
    ctx.fillStyle = 'rgba(26, 20, 24, 0.25)';
    ctx.beginPath(); ctx.ellipse(0, 18, 66, 10, 0, 0, Math.PI * 2); ctx.fill();
    // Farol
    const rBeam = ctx.createLinearGradient(52, -16, 156, 8);
    rBeam.addColorStop(0, 'rgba(255, 244, 178, 0.48)');
    rBeam.addColorStop(1, 'rgba(255, 244, 178, 0)');
    ctx.fillStyle = rBeam;
    ctx.beginPath();
    ctx.moveTo(52, -24); ctx.lineTo(156, -42); ctx.lineTo(156, 18); ctx.lineTo(52, -6);
    ctx.closePath(); ctx.fill();
    // Antena piscando
    ctx.strokeStyle = OUTLINE; ctx.lineWidth = 3.6;
    ctx.beginPath(); ctx.moveTo(-40, -38); ctx.quadraticCurveTo(-46 + antSway * 0.5, -68, -42 + antSway, -90); ctx.stroke();
    ctx.fillStyle = Math.sin(localTime * 8) > 0 ? '#5CEEFF' : '#E87A3C';
    ctx.beginPath(); ctx.arc(-42 + antSway, -93, 6.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    // Caixas presas com cinta
    ctx.fillStyle = '#DDA05E';
    roundRectPath(ctx, -34, -72, 42, 32, 4); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#C88646';
    roundRectPath(ctx, 12, -62, 30, 22, 4); ctx.fill(); ctx.stroke();
    // Chassi branco/laranja
    roundRectPath(ctx, -56, -40, 112, 38, 12);
    ctx.fillStyle = '#F5F7FA'; ctx.fill();
    ctx.save(); ctx.clip();
    ctx.fillStyle = '#E87A3C'; ctx.fillRect(-58, -19, 116, 10);
    ctx.restore();
    ctx.strokeStyle = OUTLINE; ctx.lineWidth = 4; ctx.stroke();
    // 3 rodas girando
    for (const wx of [-36, 0, 36]) {
      ctx.save();
      ctx.translate(wx, 8);
      ctx.rotate(wheelRot);
      ctx.fillStyle = '#2B323E';
      ctx.beginPath(); ctx.arc(0, 0, 13, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = OUTLINE; ctx.lineWidth = 3.2; ctx.stroke();
      ctx.strokeStyle = '#9BA8B8'; ctx.lineWidth = 2.6;
      ctx.beginPath(); ctx.moveTo(-7, 0); ctx.lineTo(7, 0); ctx.moveTo(0, -7); ctx.lineTo(0, 7); ctx.stroke();
      ctx.restore();
    }
    ctx.restore();

    // 2. BOLINHA AMARELA FLUTUANDO EM ARCO DE BAIXA GRAVIDADE
    const jumpU = (localTime * 0.40) % 1;
    const ballU = (jumpU + 0.08) % 1;
    const ballArc = 4 * ballU * (1 - ballU);
    const ballX = W * 0.72 + Math.sin(localTime * 1.2) * 28;
    const ballY = floorY + 26 - ballArc * 380;

    // Sombra suave da bolinha lá embaixo
    ctx.fillStyle = `rgba(26, 20, 24, ${(0.24 * (1 - ballArc * 0.72)).toFixed(2)})`;
    ctx.beginPath();
    ctx.ellipse(ballX, floorY + 120, 22 - ballArc * 10, 6 - ballArc * 3, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.save();
    ctx.translate(ballX, ballY);
    ctx.rotate(localTime * 2.4);
    ctx.fillStyle = '#F7CF3E';
    ctx.beginPath(); ctx.arc(0, 0, 24, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = OUTLINE; ctx.lineWidth = 4; ctx.stroke();
    ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = 4.2;
    ctx.beginPath(); ctx.arc(0, 0, 16, -0.7, 0.85); ctx.stroke();
    ctx.beginPath(); ctx.arc(0, 0, 16, Math.PI - 0.7, Math.PI + 0.85); ctx.stroke();
    ctx.restore();

    // 3. HERO: CACHORRO CARAMELO DE CAPACETE TRANSPARENTE FAZENDO SALTO ALTÍSSIMO EM GRAVIDADE LEVE!
    const dogArc = 4 * jumpU * (1 - jumpU);
    const dogVel = 1 - 2 * jumpU; // + subindo, - caindo
    const dogX = W * 0.37 + Math.sin(jumpU * Math.PI) * 62;
    const dogBaseY = floorY + 115;
    const dogY = dogBaseY - 46 - dogArc * 355;
    const dogTilt = -dogVel * 0.42;
    const earTrail = -dogVel * 0.55 + Math.sin(localTime * 7) * 0.08;
    const tailWag = Math.sin(localTime * 18) * 0.48;

    // Sombra do cachorro se afastando e suavizando lá embaixo nas pedras!
    const shGrad = ctx.createRadialGradient(dogX, dogBaseY + 16, 8, dogX, dogBaseY + 16, 86 + dogArc * 28);
    shGrad.addColorStop(0, `rgba(24, 18, 22, ${(0.34 * (1 - dogArc * 0.68)).toFixed(2)})`);
    shGrad.addColorStop(1, 'rgba(24, 18, 22, 0)');
    ctx.fillStyle = shGrad;
    ctx.beginPath();
    ctx.ellipse(dogX, dogBaseY + 16, 88 - dogArc * 22, 22 - dogArc * 6, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.save();
    ctx.translate(dogX, dogY);
    ctx.rotate(dogTilt);

    // Rabo abanando alegre no ar
    ctx.save();
    ctx.translate(-68, -8);
    ctx.rotate(-0.55 + tailWag);
    ctx.strokeStyle = OUTLINE; ctx.lineWidth = 18;
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(-28, -22, -46, -48); ctx.stroke();
    ctx.strokeStyle = '#DC8A3E'; ctx.lineWidth = 10;
    ctx.stroke();
    ctx.restore();

    // Pernas traseiras estendidas no impulso + dianteiras alcançando a bolinha!
    const legSpecs = [
      [-42, 22, -88, 62 - dogVel * 14, '#B86A2A'],
      [-22, 26, -64, 72 - dogVel * 10, '#DC8A3E'],
      [36, 22, 86, 36 - dogVel * 24, '#B86A2A'],
      [48, 14, 102, 12 - dogVel * 30, '#E49448'],
    ];
    for (const [x0, y0, x1, y1, col] of legSpecs) {
      ctx.strokeStyle = OUTLINE; ctx.lineWidth = 19;
      ctx.beginPath(); ctx.moveTo(x0, y0); ctx.quadraticCurveTo((x0 + x1) * 0.5, (y0 + y1) * 0.5 + 10, x1, y1); ctx.stroke();
      ctx.strokeStyle = col; ctx.lineWidth = 11;
      ctx.stroke();
      // Patinha creme
      ctx.fillStyle = '#F7DFC2';
      ctx.beginPath(); ctx.arc(x1, y1, 9, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = OUTLINE; ctx.lineWidth = 3.2; ctx.stroke();
    }

    // Corpo caramelo fofo com peitoral creme + coleira espacial laranja
    ctx.beginPath();
    ctx.ellipse(0, 0, 74, 42, -0.04, 0, Math.PI * 2);
    const furGrad = ctx.createLinearGradient(0, -42, 0, 42);
    furGrad.addColorStop(0, '#EC9E52');
    furGrad.addColorStop(0.65, '#D8833A');
    furGrad.addColorStop(1, '#AE5E22');
    ctx.fillStyle = furGrad;
    ctx.fill();
    ctx.save();
    ctx.clip();
    ctx.fillStyle = '#FAE3C6';
    ctx.beginPath(); ctx.ellipse(26, 22, 46, 24, -0.1, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
    ctx.strokeStyle = OUTLINE; ctx.lineWidth = 4.6; ctx.stroke();

    // Anel metálico da base do capacete espacial no pescoço
    ctx.save();
    ctx.translate(48, -14);
    ctx.rotate(-0.28);
    roundRectPath(ctx, -16, -34, 24, 68, 10);
    ctx.fillStyle = '#E87A3C'; ctx.fill();
    ctx.strokeStyle = OUTLINE; ctx.lineWidth = 4.2; ctx.stroke();
    ctx.restore();

    // Cabeça expressiva + orelha flutuando + língua feliz + capacete bolha transparente!
    ctx.save();
    ctx.translate(76, -28);
    ctx.fillStyle = '#E8964A';
    ctx.beginPath(); ctx.ellipse(0, 0, 36, 31, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = OUTLINE; ctx.lineWidth = 4.4; ctx.stroke();
    // Focinho creme + narizinho + sorriso alegre com língua
    ctx.fillStyle = '#FAE2C4';
    ctx.beginPath(); ctx.ellipse(28, 6, 18, 14, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#EA6878';
    ctx.beginPath(); ctx.ellipse(26, 22, 7.5, 11, 0.2, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = OUTLINE;
    ctx.beginPath(); ctx.ellipse(41, 1, 7, 5, 0, 0, Math.PI * 2); ctx.fill();
    // Olho brilhante olhando focado para a bolinha!
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath(); ctx.arc(14, -8, 10, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#1E242E';
    ctx.beginPath(); ctx.arc(17, -9, 5.8, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath(); ctx.arc(15, -11, 2.2, 0, Math.PI * 2); ctx.fill();
    // Orelha comprida flutuando conforme o salto
    ctx.save();
    ctx.translate(-14, -10);
    ctx.rotate(0.24 + earTrail);
    ctx.fillStyle = '#A85C22';
    ctx.beginPath(); ctx.ellipse(0, 20, 14, 28, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.restore();

    // CAPACETE BOLHA TRANSPARENTE COM BRILHO ESPECULAR
    ctx.fillStyle = 'rgba(182, 238, 255, 0.24)';
    ctx.strokeStyle = '#EEFCFF';
    ctx.lineWidth = 4.2;
    ctx.beginPath(); ctx.arc(6, -2, 58, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.78)';
    ctx.lineWidth = 5.5;
    ctx.beginPath(); ctx.arc(6, -2, 46, Math.PI * 1.14, Math.PI * 1.46); ctx.stroke();
    ctx.restore();
    ctx.restore();
  }

  // ---- CAMADA FG: FOLHAS BALANÇANDO NA BASE + POEIRA SOLAR DOURADA ----
  if (layer === 'all' || layer === 'fg') {
    for (let i = 0; i < 14; i++) {
      const px = ((i * 97 + localTime * 18) % (W + 40)) - 20;
      const py = ((i * 113 - localTime * 11 + Math.sin(localTime * 1.8 + i) * 18) % H + H) % H;
      const a = 0.28 + 0.42 * Math.sin(localTime * 3.1 + i);
      ctx.fillStyle = `rgba(255, 238, 198, ${a.toFixed(2)})`;
      ctx.beginPath(); ctx.arc(px, py, i % 3 === 0 ? 4.4 : 2.5, 0, Math.PI * 2); ctx.fill();
    }
    for (let i = 0; i < 4; i++) {
      drawBotanicalLeaf(ctx, -12 + i * 26, H * 0.99, 92 - i * 10, 20, -1.2 + i * 0.14 + breeze * 0.014, {
        fill: i % 2 === 0 ? '#275E30' : '#3C8644', lineWidth: 2.8,
      });
      drawBotanicalLeaf(ctx, W + 12 - i * 26, H * 0.99, 88 - i * 10, 20, -1.94 - i * 0.14 - breeze * 0.014, {
        fill: i % 2 === 0 ? '#275E30' : '#3C8644', lineWidth: 2.8,
      });
    }
  }

  ctx.restore();
}

// =============================================================================
// 9B. INSERTO CASA 3 — PASSO FLUTUANDO EM GRAVIDADE LEVE (Movimento físico real)
// =============================================================================
export function drawInsertMarsFloatStep(ctx, W, H, t, stepU = 0.5, opts = {}) {
  const { timeScale = 1.0, layer = 'all' } = opts;
  const { localTime } = resolveEntityTime(t, timeScale);
  const su = clamp01(stepU);
  // Curva de salto suave em 0.38g: impulso rápido, flutuação longa no topo!
  const liftNorm = Math.pow(Math.sin(su * Math.PI), 0.72);
  const lift = liftNorm * 215;
  const vel = Math.cos(su * Math.PI); // + subindo, - pousando
  const floorY = H * 0.67;
  const breeze = Math.sin(localTime * 1.6) * 5;

  ctx.save();
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  // ---- CAMADA BG: MARTE + MESAS + JARDIM ONDULADO BALANÇANDO + CACHORRO AO FUNDO ----
  if (layer === 'all' || layer === 'bg') {
    drawMartianBackdropMesas(ctx, W, H, floorY - 22, localTime);

    // Jardim orgânico vivo margeando a calçada (zero barra verde chapada!)
    ctx.fillStyle = '#4B964E';
    ctx.beginPath();
    ctx.moveTo(-80, floorY - 36);
    ctx.bezierCurveTo(W * 0.28, floorY - 48, W * 0.72, floorY - 24, W + 80, floorY - 38);
    ctx.lineTo(W + 80, floorY + 14);
    ctx.lineTo(-80, floorY + 14);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 3.8;
    ctx.stroke();

    for (let i = 0; i < 10; i++) {
      const gx = W * (0.02 + i * 0.11);
      drawBotanicalLeaf(ctx, gx, floorY - 20, 42 + (i % 3) * 10, 12, -1.7 + breeze * 0.015, {
        fill: i % 2 === 0 ? '#3E8A44' : '#64BE66', lineWidth: 2.2,
      });
    }

    // Cachorro de capacete saltando suavemente ao fundo direito
    const bgJump = Math.abs(Math.sin(localTime * 1.25));
    const dogY = floorY - 62 - bgJump * 112;
    ctx.save();
    ctx.translate(W * 0.80, dogY);
    ctx.rotate(-0.18 * bgJump);
    ctx.fillStyle = '#D88840';
    ctx.beginPath(); ctx.ellipse(0, 0, 28, 16, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = OUTLINE; ctx.lineWidth = 3; ctx.stroke();
    ctx.beginPath(); ctx.arc(24, -10, 13, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = 'rgba(182, 238, 255, 0.34)';
    ctx.strokeStyle = '#ECFCFF'; ctx.lineWidth = 2.6;
    ctx.beginPath(); ctx.arc(24, -10, 21, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.restore();
  }

  // ---- CAMADA MID: CALÇADA TEXTURIZADA + SOMBRA SEPARANDO + PEDRINHAS/FOLHAS + PASSO FLUTUANDO ----
  if (layer === 'all' || layer === 'mid') {
    drawMarsStoneWalkway(ctx, W, H, floorY, H - floorY);

    // 1. SOMBRA NO CHÃO SE SEPARANDO E SUAVIZANDO EM GRADIENTE DIFUSO CONFORME SOBE!
    const shX = W * 0.43;
    const shY = floorY + 76 + liftNorm * 16;
    const shRx = lerp(128, 86, liftNorm);
    const shRy = lerp(26, 16, liftNorm);
    const shAlpha = lerp(0.36, 0.11, liftNorm);
    const shGrad = ctx.createRadialGradient(shX, shY, 8, shX, shY, shRx * 1.25);
    shGrad.addColorStop(0, `rgba(22, 18, 28, ${shAlpha.toFixed(3)})`);
    shGrad.addColorStop(0.65, `rgba(22, 18, 28, ${(shAlpha * 0.55).toFixed(3)})`);
    shGrad.addColorStop(1, 'rgba(22, 18, 28, 0)');
    ctx.fillStyle = shGrad;
    ctx.beginPath();
    ctx.ellipse(shX, shY, shRx * 1.25, shRy * 1.4, 0, 0, Math.PI * 2);
    ctx.fill();

    // 2. PEDRINHAS E FOLHAS LEVANTANDO DEVAGAR EM CÂMERA LENTA AO REDOR DO IMPULSO!
    const debrisLift = Math.pow(clamp01(su * 1.25), 0.7);
    for (let p = 0; p < 12; p++) {
      const side = (p % 2 === 0 ? 1 : -1);
      const spread = (18 + (p * 23) % 140) * side;
      const px = shX + spread * (0.55 + debrisLift * 0.55);
      const py = floorY + 56 - debrisLift * (48 + (p % 4) * 34) + Math.sin(localTime * 2.2 + p) * 10;
      const rot = localTime * (1.2 + (p % 3) * 0.7) * side + p;
      const alpha = clamp01(1 - su * 0.35);

      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.translate(px, py);
      ctx.rotate(rot);
      if (p % 3 === 0) {
        // Folhinha verde levantando devagar
        drawBotanicalLeaf(ctx, -10, 0, 24, 8, 0, { fill: '#5CB862', lineWidth: 1.8 });
      } else {
        // Pedrinha marciana / grão de calçada flutuando
        ctx.fillStyle = p % 2 === 0 ? '#C97B56' : '#A89B89';
        ctx.beginPath();
        ctx.ellipse(0, 0, 5.5 + (p % 3) * 2.2, 4 + (p % 2) * 1.8, 0.3, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = OUTLINE;
        ctx.lineWidth = 1.8;
        ctx.stroke();
      }
      ctx.restore();
    }

    // 3. PERNAS, SAPATOS DETALHADOS E TÚNICA BALANÇANDO EM CÂMERA LENTA (CRUZA ALÉM DO TOPO!)
    const drawEditorialSneaker = (sx, sy, rot, scale = 1.0) => {
      ctx.save();
      ctx.translate(sx, sy);
      ctx.rotate(rot);
      ctx.scale(scale, scale);
      // Corpo do tênis cinza editorial com biqueira e sola real
      ctx.beginPath();
      ctx.moveTo(-58, 12);
      ctx.lineTo(-56, -24);
      ctx.quadraticCurveTo(-18, -32, 16, -24);
      ctx.quadraticCurveTo(64, -18, 76, 8);
      ctx.quadraticCurveTo(78, 22, 54, 24);
      ctx.lineTo(-48, 24);
      ctx.quadraticCurveTo(-60, 22, -58, 12);
      ctx.closePath();
      const shG = ctx.createLinearGradient(0, -28, 0, 24);
      shG.addColorStop(0, '#969FA8');
      shG.addColorStop(1, SHOE_GRAY);
      ctx.fillStyle = shG;
      ctx.fill();
      ctx.save();
      ctx.clip();
      // Sola clara + detalhe laranja sutil da protagonista
      ctx.fillStyle = '#ECEAE4';
      ctx.fillRect(-66, 13, 150, 14);
      ctx.fillStyle = BAND_ORANGE;
      ctx.fillRect(-58, 8, 140, 5);
      ctx.restore();
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 5.4;
      ctx.stroke();
      // Brilho na biqueira
      ctx.fillStyle = 'rgba(255, 255, 255, 0.28)';
      ctx.beginPath();
      ctx.ellipse(26, -10, 24, 6.5, 0.08, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    };

    const hemBillow = Math.sin(su * Math.PI) * 28 + Math.sin(localTime * 2.2) * 8;
    ctx.save();
    ctx.translate(W * 0.43, floorY + 26 - lift * 0.72);
    ctx.rotate(-0.08 * liftNorm);

    // Perna traseira dobrada com impulso leve
    const backKneeBend = liftNorm * 32;
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 22;
    ctx.beginPath();
    ctx.moveTo(-56, -330);
    ctx.quadraticCurveTo(-118, -190, -146 - backKneeBend * 0.5, -62 - backKneeBend * 0.8);
    ctx.stroke();
    drawEditorialSneaker(-124 - backKneeBend * 0.5, -52 - backKneeBend * 0.8, 0.34 + liftNorm * 0.16, 0.94);

    // Perna dianteira estendendo no impulso (toe-off) e flutuando
    const frontToeAng = -0.18 + vel * 0.16;
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 22;
    ctx.beginPath();
    ctx.moveTo(22, -330);
    ctx.quadraticCurveTo(44, -172, 18, -26);
    ctx.stroke();
    drawEditorialSneaker(56, -12, frontToeAng, 1.04);

    // Túnica cinza + faixa laranja balançando suavemente em câmera lenta (estende além do topo!)
    const traceFloatTunic = () => {
      ctx.beginPath();
      ctx.moveTo(-125, -1100);
      ctx.lineTo(105, -1100);
      ctx.quadraticCurveTo(154, -560, 172 + hemBillow, -268);
      ctx.quadraticCurveTo(0, -252 - hemBillow * 0.45, -190 - hemBillow * 0.85, -268);
      ctx.quadraticCurveTo(-162, -560, -125, -1100);
      ctx.closePath();
    };
    traceFloatTunic();
    ctx.fillStyle = TUNIC_GRAY;
    ctx.fill();
    ctx.save();
    ctx.clip();
    ctx.fillStyle = BAND_ORANGE;
    ctx.beginPath();
    ctx.moveTo(-220, -372);
    ctx.quadraticCurveTo(0, -356 - hemBillow * 0.35, 220, -372);
    ctx.lineTo(220, -326);
    ctx.quadraticCurveTo(0, -310 - hemBillow * 0.35, -220, -326);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 5;
    ctx.stroke();
    ctx.restore();
    traceFloatTunic();
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 6;
    ctx.stroke();
    ctx.restore();
  }

  // ---- CAMADA FG: FOLHINHAS E POEIRA EM PRIMEIRO PLANO ----
  if (layer === 'all' || layer === 'fg') {
    for (let i = 0; i < 10; i++) {
      const px = ((i * 107 + localTime * 24) % (W + 40)) - 20;
      const py = H * 0.62 + ((i * 73 - localTime * 18) % (H * 0.38) + H * 0.38) % (H * 0.38);
      ctx.fillStyle = 'rgba(255, 214, 174, 0.44)';
      ctx.beginPath(); ctx.arc(px, py, 3.2 + (i % 2) * 1.8, 0, Math.PI * 2); ctx.fill();
    }
    drawBotanicalLeaf(ctx, -18, H * 0.96, 128, 32, -0.7 + breeze * 0.014, { fill: '#265E30', lineWidth: 3.2 });
    drawBotanicalLeaf(ctx, W + 18, H * 0.96, 122, 30, -2.42 - breeze * 0.014, { fill: '#265E30', lineWidth: 3.2 });
  }

  ctx.restore();
}

// =============================================================================
// 10. INSERTO PONTO AZUL "LAR" (Céu crepuscular marciano vivo + treliça + poeira + estrelas)
// =============================================================================
export function drawInsertMarsBlueDotSky(ctx, W, H, t, opts = {}) {
  const { timeScale = 1.0, layer = 'all' } = opts;
  const { localTime } = resolveEntityTime(t, timeScale);

  ctx.save();
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  // ---- CAMADA BG: CÉU CREPUSCULAR MARCIANO + ESTRELAS PISCANDO + POEIRA FINA DESLIZANDO ----
  if (layer === 'all' || layer === 'bg') {
    const sky = ctx.createLinearGradient(0, 0, 0, H);
    sky.addColorStop(0, '#120D22');
    sky.addColorStop(0.32, '#341F3E');
    sky.addColorStop(0.68, '#7A3D52');
    sky.addColorStop(1, '#C4685E');
    ctx.fillStyle = sky;
    ctx.fillRect(-120, -120, W + 240, H + 240);

    // Estrelas reais piscando suavemente no céu alto marciano
    for (let i = 0; i < 52; i++) {
      const sx = ((i * 163 + 29) % (W + 40)) - 20;
      const sy = ((i * 97 + 17) % Math.round(H * 0.78));
      const tw = 0.25 + 0.65 * (0.5 + 0.5 * Math.sin(localTime * (2.2 + (i % 4) * 0.7) + i * 1.9));
      const r = (i % 7 === 0) ? 2.6 : (i % 3 === 0 ? 1.8 : 1.2);
      ctx.fillStyle = i % 5 === 0
        ? `rgba(218, 236, 255, ${tw.toFixed(2)})`
        : `rgba(255, 240, 228, ${tw.toFixed(2)})`;
      ctx.beginPath(); ctx.arc(sx, sy, r, 0, Math.PI * 2); ctx.fill();
    }

    // Véus finos de poeira marciana deslizando lentamente pelo céu crepuscular
    for (let d = 0; d < 6; d++) {
      const dx = ((localTime * (34 + (d % 3) * 14) + d * 175) % (W + 420)) - 210;
      const dy = H * (0.28 + d * 0.11) + Math.sin(localTime * 0.9 + d) * 16;
      const dw = 280 + (d % 3) * 90;
      const dGrad = ctx.createLinearGradient(dx, dy, dx + dw, dy - 18);
      dGrad.addColorStop(0, 'rgba(242, 168, 138, 0)');
      dGrad.addColorStop(0.5, 'rgba(242, 168, 138, 0.12)');
      dGrad.addColorStop(1, 'rgba(242, 168, 138, 0)');
      ctx.strokeStyle = dGrad;
      ctx.lineWidth = 28 + (d % 2) * 14;
      ctx.beginPath();
      ctx.moveTo(dx, dy);
      ctx.quadraticCurveTo(dx + dw * 0.5, dy - 22, dx + dw, dy - 8);
      ctx.stroke();
    }
  }

  // ---- CAMADA MID: TRELIÇA DA CÚPULA EM PERSPECTIVA + PONTO AZUL PULSANDO + SETA "LAR" ----
  if (layer === 'all' || layer === 'mid') {
    // Treliça estrutural geodésica curva olhando de baixo para o teto da cúpula
    ctx.save();
    ctx.strokeStyle = 'rgba(28, 20, 36, 0.80)';
    ctx.lineWidth = 14;
    ctx.beginPath();
    ctx.moveTo(-40, H * 0.22); ctx.quadraticCurveTo(W * 0.5, H * 0.11, W + 40, H * 0.22);
    ctx.moveTo(-40, H * 0.60); ctx.quadraticCurveTo(W * 0.5, H * 0.47, W + 40, H * 0.60);
    ctx.moveTo(W * 0.23, -40); ctx.quadraticCurveTo(W * 0.17, H * 0.48, W * 0.06, H + 40);
    ctx.moveTo(W * 0.77, -40); ctx.quadraticCurveTo(W * 0.83, H * 0.48, W * 0.94, H + 40);
    ctx.stroke();

    // Travessas diagonais finas geodésicas + filete metálico refletindo o crepúsculo
    ctx.strokeStyle = 'rgba(255, 212, 198, 0.24)';
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.moveTo(-40, H * 0.22); ctx.quadraticCurveTo(W * 0.5, H * 0.11, W + 40, H * 0.22);
    ctx.moveTo(-40, H * 0.60); ctx.quadraticCurveTo(W * 0.5, H * 0.47, W + 40, H * 0.60);
    ctx.moveTo(W * 0.21, H * 0.17); ctx.lineTo(W * 0.86, H * 0.56);
    ctx.moveTo(W * 0.79, H * 0.17); ctx.lineTo(W * 0.14, H * 0.56);
    ctx.stroke();

    // Nós parafusados das interseções da treliça
    for (const [nx, ny] of [
      [W * 0.21, H * 0.17], [W * 0.79, H * 0.17],
      [W * 0.14, H * 0.56], [W * 0.86, H * 0.56],
    ]) {
      ctx.fillStyle = '#2A2034';
      ctx.beginPath(); ctx.arc(nx, ny, 11, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = 'rgba(255, 216, 200, 0.32)'; ctx.lineWidth = 2.4; ctx.stroke();
    }

    // Reflexo suave deslizando no vidro curvo da cúpula
    const sheenShift = Math.sin(localTime * 0.7) * 28;
    ctx.fillStyle = 'rgba(255, 224, 214, 0.06)';
    ctx.beginPath();
    ctx.moveTo(W * 0.28 + sheenShift, -40); ctx.lineTo(W * 0.42 + sheenShift, -40);
    ctx.lineTo(W * 0.16 + sheenShift, H + 40); ctx.lineTo(W * 0.04 + sheenShift, H + 40);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    // O PONTO AZUL PÁLIDO DA TERRA PULSANDO DELICADO COM HALO ATMOSFÉRICO!
    const ex = W * 0.50;
    const ey = H * 0.355;
    const pulse = 0.78 + 0.22 * Math.sin(localTime * 2.8);
    const outerR = 88 + Math.sin(localTime * 2.8) * 14;

    // Halo atmosférico multicamada
    const halo = ctx.createRadialGradient(ex, ey, 2, ex, ey, outerR);
    halo.addColorStop(0, `rgba(176, 240, 255, ${(0.98 * pulse).toFixed(2)})`);
    halo.addColorStop(0.22, `rgba(102, 202, 255, ${(0.56 * pulse).toFixed(2)})`);
    halo.addColorStop(0.55, `rgba(68, 154, 238, ${(0.18 * pulse).toFixed(2)})`);
    halo.addColorStop(1, 'rgba(68, 154, 238, 0)');
    ctx.fillStyle = halo;
    ctx.beginPath(); ctx.arc(ex, ey, outerR, 0, Math.PI * 2); ctx.fill();

    // Cruz fina de difração estelar azulada
    ctx.save();
    ctx.strokeStyle = `rgba(186, 242, 255, ${(0.48 * pulse).toFixed(2)})`;
    ctx.lineWidth = 2;
    const crossLen = 22 + pulse * 8;
    ctx.beginPath();
    ctx.moveTo(ex - crossLen, ey); ctx.lineTo(ex + crossLen, ey);
    ctx.moveTo(ex, ey - crossLen); ctx.lineTo(ex, ey + crossLen);
    ctx.stroke();
    ctx.restore();

    // Núcleo pálido azul-branco da Terra
    ctx.fillStyle = '#DCF8FF';
    ctx.beginPath(); ctx.arc(ex, ey, 7.5, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath(); ctx.arc(ex - 1.5, ey - 1.5, 3.2, 0, Math.PI * 2); ctx.fill();

    // SETINHA RISCADA À MÃO NO VIDRO EMPOEIRADO APONTANDO "LAR"
    ctx.save();
    // Leve mancha de poeira ao redor do risco no vidro
    const smudge = ctx.createRadialGradient(ex + 74, ey + 96, 8, ex + 74, ey + 96, 78);
    smudge.addColorStop(0, 'rgba(255, 244, 234, 0.10)');
    smudge.addColorStop(1, 'rgba(255, 244, 234, 0)');
    ctx.fillStyle = smudge;
    ctx.beginPath(); ctx.arc(ex + 74, ey + 96, 78, 0, Math.PI * 2); ctx.fill();

    // Traço orgânico duplo (aspecto riscado no vidro)
    ctx.strokeStyle = 'rgba(255, 248, 236, 0.90)';
    ctx.lineWidth = 4.2;
    ctx.beginPath();
    ctx.moveTo(ex + 66, ey + 80);
    ctx.quadraticCurveTo(ex + 40, ey + 34, ex + 19, ey + 19);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(ex + 19, ey + 19); ctx.lineTo(ex + 36, ey + 21);
    ctx.moveTo(ex + 19, ey + 19); ctx.lineTo(ex + 23, ey + 36);
    ctx.stroke();

    ctx.fillStyle = '#FFF8EE';
    ctx.shadowColor = 'rgba(255, 224, 198, 0.45)';
    ctx.shadowBlur = 10;
    ctx.font = '800 34px "Montserrat", system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('LAR', ex + 84, ey + 116);
    ctx.restore();
  }

  // ---- CAMADA FG: MICRO-POEIRA INTERNA + VINHETA POÉTICA ----
  if (layer === 'all' || layer === 'fg') {
    for (let i = 0; i < 12; i++) {
      const px = ((i * 103 + localTime * 10) % (W + 40)) - 20;
      const py = ((i * 89 - localTime * 7 + Math.sin(localTime * 1.4 + i) * 14) % H + H) % H;
      const a = 0.16 + 0.24 * Math.sin(localTime * 2.5 + i);
      ctx.fillStyle = `rgba(255, 232, 218, ${a.toFixed(2)})`;
      ctx.beginPath(); ctx.arc(px, py, 2.5 + (i % 2), 0, Math.PI * 2); ctx.fill();
    }
    const vig = ctx.createRadialGradient(W * 0.5, H * 0.38, W * 0.26, W * 0.5, H * 0.45, H * 0.72);
    vig.addColorStop(0, 'rgba(0,0,0,0)');
    vig.addColorStop(1, 'rgba(10, 6, 18, 0.56)');
    ctx.fillStyle = vig;
    ctx.fillRect(-100, -100, W + 200, H + 200);
  }

  ctx.restore();
}

// =============================================================================
// 11A. NOVO INSERTO CASA 4 — 16 AMANHECERES EM TIMELAPSE + MOSTRADOR 16x + DIA 07
// =============================================================================
export function drawInsertOrbitalSunriseDial(ctx, W, H, t, opts = {}) {
  const { timeScale = 1.0, layer = 'all' } = opts;
  const { localTime } = resolveEntityTime(t, timeScale);
  // Ciclo rápido de amanheceres rasgando a curvatura da Terra!
  const sunriseCycle = (localTime * 0.58) % 1;
  const flarePeak = Math.pow(Math.sin(sunriseCycle * Math.PI), 1.6);
  const sillY = H * 0.68;
  const earthCx = W * 0.52;
  const earthCy = H * 1.10;
  const earthR = W * 1.02;

  ctx.save();
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  // ---- CAMADA BG: ESPAÇO + CURVATURA DA TERRA EM TIMELAPSE + FLARES DE AMANHECER ----
  if (layer === 'all' || layer === 'bg') {
    const space = ctx.createLinearGradient(0, 0, 0, H);
    space.addColorStop(0, '#02040B');
    space.addColorStop(0.50, '#071128');
    space.addColorStop(1, '#10254B');
    ctx.fillStyle = space;
    ctx.fillRect(-120, -120, W + 240, H + 240);

    // Estrelas passando em paralaxe orbital
    for (let i = 0; i < 48; i++) {
      const sx = (((i * 151 + 19 - localTime * (12 + (i % 3) * 6)) % (W + 100)) + (W + 100)) % (W + 100) - 50;
      const sy = (i * 83 + 17) % Math.round(H * 0.52);
      const tw = 0.35 + 0.65 * Math.sin(localTime * 3 + i);
      ctx.fillStyle = `rgba(232, 246, 255, ${tw.toFixed(2)})`;
      ctx.beginPath(); ctx.arc(sx, sy, i % 5 === 0 ? 2.3 : 1.3, 0, Math.PI * 2); ctx.fill();
    }

    // Halo atmosférico da Terra intensificado pelo flare do amanhecer
    const atmo = ctx.createRadialGradient(earthCx, earthCy, earthR - 14, earthCx, earthCy, earthR + 78);
    atmo.addColorStop(0, `rgba(142, 232, 255, ${(0.88 + flarePeak * 0.12).toFixed(2)})`);
    atmo.addColorStop(0.35, 'rgba(66, 174, 255, 0.44)');
    atmo.addColorStop(1, 'rgba(66, 174, 255, 0)');
    ctx.fillStyle = atmo;
    ctx.beginPath(); ctx.arc(earthCx, earthCy, earthR + 78, Math.PI * 1.05, Math.PI * 1.95); ctx.fill();

    // Superfície curva da Terra em timelapse rápido (nuvens e luzes de cidades correndo)
    ctx.save();
    ctx.beginPath();
    ctx.arc(earthCx, earthCy, earthR, 0, Math.PI * 2);
    ctx.clip();
    const pGrad = ctx.createLinearGradient(0, H * 0.36, W, H * 0.72);
    pGrad.addColorStop(0, '#2286D8');
    pGrad.addColorStop(0.42, '#145598');
    pGrad.addColorStop(0.72, '#081C40');
    pGrad.addColorStop(1, '#040B1C');
    ctx.fillStyle = pGrad;
    ctx.fillRect(-100, H * 0.25, W + 200, H);

    // Nuvens em timelapse rápido
    const cDrift = (localTime * 88) % (W + 380);
    ctx.fillStyle = 'rgba(232, 248, 255, 0.44)';
    for (let c = 0; c < 8; c++) {
      const cx = ((cDrift + c * 135) % (W + 380)) - 190;
      const cy = H * 0.44 + (c % 4) * 44;
      ctx.beginPath(); ctx.ellipse(cx, cy, 105, 16, -0.08, 0, Math.PI * 2); ctx.fill();
    }
    // Luzes douradas de cidades no lado escuro
    for (let k = 0; k < 22; k++) {
      const lx = W * 0.56 + ((k * 39 + localTime * 32) % (W * 0.46));
      const ly = H * 0.46 + (k * 23) % 160;
      ctx.fillStyle = 'rgba(255, 214, 118, 0.85)';
      ctx.beginPath(); ctx.arc(lx, ly, k % 3 === 0 ? 2.6 : 1.4, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();

    // SOL RASGANDO A CURVATURA DA TERRA EM TIMELAPSE (FLARE AZUL-DOURADO CORRENDO!)
    const sunAng = Math.PI * lerp(1.18, 1.82, sunriseCycle);
    const sx = earthCx + Math.cos(sunAng) * (earthR + 4);
    const sy = earthCy + Math.sin(sunAng) * (earthR + 4);
    const sunFlare = ctx.createRadialGradient(sx, sy, 4, sx, sy, 235);
    sunFlare.addColorStop(0, `rgba(255, 254, 232, ${(0.98 * (0.4 + 0.6 * flarePeak)).toFixed(2)})`);
    sunFlare.addColorStop(0.22, `rgba(255, 210, 118, ${(0.68 * flarePeak).toFixed(2)})`);
    sunFlare.addColorStop(0.52, `rgba(104, 216, 255, ${(0.36 * flarePeak).toFixed(2)})`);
    sunFlare.addColorStop(1, 'rgba(104, 216, 255, 0)');
    ctx.fillStyle = sunFlare;
    ctx.beginPath(); ctx.arc(sx, sy, 235, 0, Math.PI * 2); ctx.fill();

    // Raio anamórfico horizontal cortando a tela no pico de cada amanhecer
    if (flarePeak > 0.25) {
      const streakA = (flarePeak - 0.25) * 0.72;
      const streak = ctx.createLinearGradient(sx - 340, sy, sx + 340, sy);
      streak.addColorStop(0, 'rgba(130, 224, 255, 0)');
      streak.addColorStop(0.5, `rgba(255, 248, 216, ${streakA.toFixed(2)})`);
      streak.addColorStop(1, 'rgba(130, 224, 255, 0)');
      ctx.fillStyle = streak;
      ctx.fillRect(sx - 340, sy - 6, 680, 12);
    }
  }

  // ---- CAMADA MID: MOSTRADOR ORBITAL 16x GIRANDO + PARAPEITO + PLANTINHA + POST-IT DIA 07 ----
  if (layer === 'all' || layer === 'mid') {
    // Viga estrutural inclinada da janela panorâmica + parapeito metálico frio
    ctx.fillStyle = '#182132';
    ctx.fillRect(W * 0.72, -40, 22, sillY + 40);
    ctx.strokeStyle = OUTLINE; ctx.lineWidth = 3.5;
    ctx.strokeRect(W * 0.72, -40, 22, sillY + 40);

    // Parapeito metálico frio refletindo o flash de cada amanhecer!
    const sillGrad = ctx.createLinearGradient(0, sillY, 0, H);
    sillGrad.addColorStop(0, lerpRgb([48, 64, 88], [98, 124, 152], flarePeak * 0.55));
    sillGrad.addColorStop(0.35, '#1D273A');
    sillGrad.addColorStop(1, '#0D1320');
    ctx.fillStyle = sillGrad;
    ctx.fillRect(-100, sillY, W + 200, H - sillY + 120);
    ctx.strokeStyle = OUTLINE; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(-100, sillY); ctx.lineTo(W + 100, sillY); ctx.stroke();

    // 1. MOSTRADOR ORBITAL "16x" GIRANDO EM DESTAQUE NO VIDRO SUPERIOR ESQUERDO
    const dialX = W * 0.28;
    const dialY = H * 0.255;
    const dialR = 112;
    ctx.save();
    ctx.fillStyle = 'rgba(8, 16, 32, 0.76)';
    ctx.beginPath(); ctx.arc(dialX, dialY, dialR, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = 'rgba(104, 214, 255, 0.72)';
    ctx.lineWidth = 4;
    ctx.stroke();

    // Anel interno tracejado girando suavemente
    ctx.save();
    ctx.translate(dialX, dialY);
    ctx.rotate(localTime * 0.65);
    ctx.setLineDash([10, 8]);
    ctx.strokeStyle = 'rgba(130, 226, 255, 0.35)';
    ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.arc(0, 0, dialR - 14, 0, Math.PI * 2); ctx.stroke();
    ctx.restore();

    // 16 pontos de amanhecer iluminando em sequência + ponteiro solar girando!
    const sweepAng = (localTime * 1.8) % (Math.PI * 2) - Math.PI * 0.5;
    const activeCount = Math.floor(((localTime * 1.8) / (Math.PI * 2) * 16) % 16);
    for (let s = 0; s < 16; s++) {
      const a = (s / 16) * Math.PI * 2 - Math.PI * 0.5;
      const px = dialX + Math.cos(a) * (dialR - 26);
      const py = dialY + Math.sin(a) * (dialR - 26);
      const isHead = s === activeCount;
      const isLit = s <= activeCount;
      ctx.fillStyle = isHead ? '#FFF7C4' : (isLit ? '#F5CC38' : 'rgba(128, 166, 206, 0.28)');
      if (isHead) {
        ctx.shadowColor = '#FFD86B';
        ctx.shadowBlur = 16;
      }
      ctx.beginPath();
      ctx.arc(px, py, isHead ? 8.5 : (isLit ? 5.6 : 3.8), 0, Math.PI * 2);
      ctx.fill();
      ctx.shadowBlur = 0;
    }

    // Ponteiro orbital luminoso girando
    ctx.strokeStyle = '#FFD96B';
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.moveTo(dialX + Math.cos(sweepAng) * 44, dialY + Math.sin(sweepAng) * 44);
    ctx.lineTo(dialX + Math.cos(sweepAng) * (dialR - 36), dialY + Math.sin(sweepAng) * (dialR - 36));
    ctx.stroke();

    // Texto central "16x"
    ctx.fillStyle = '#ECF8FF';
    ctx.font = '800 44px "Montserrat", system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('16x', dialX, dialY + 2);
    ctx.restore();

    // 2. POST-IT AMARELO "DIA 07" COLADO NO VIDRO FRIO (canto dobrado pegando reflexo!)
    ctx.save();
    ctx.translate(W * 0.58, sillY - 122);
    ctx.rotate(-0.07);
    // Sombra sutil no vidro
    ctx.fillStyle = 'rgba(4, 10, 22, 0.34)';
    ctx.fillRect(-68, -46, 146, 102);
    // Folha do post-it com quina inferior direita levemente levantada
    ctx.beginPath();
    ctx.moveTo(-72, -50);
    ctx.lineTo(72, -50);
    ctx.lineTo(72, 34);
    ctx.quadraticCurveTo(46, 52, 34, 52);
    ctx.lineTo(-72, 52);
    ctx.closePath();
    const postGrad = ctx.createLinearGradient(-72, -50, 72, 52);
    postGrad.addColorStop(0, '#FFF099');
    postGrad.addColorStop(1, '#F2CE5C');
    ctx.fillStyle = postGrad;
    ctx.fill();
    ctx.strokeStyle = OUTLINE; ctx.lineWidth = 3.8; ctx.stroke();
    // Dobra da quina
    ctx.fillStyle = '#D9B244';
    ctx.beginPath();
    ctx.moveTo(34, 52); ctx.lineTo(42, 32); ctx.lineTo(72, 34);
    ctx.closePath(); ctx.fill(); ctx.stroke();

    ctx.fillStyle = '#1E232D';
    ctx.font = '800 32px "Montserrat", system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('DIA 07', -2, 2);
    ctx.restore();

    // 3. VASINHO COM A PLANTINHA BALANÇANDO IMPERCEPTIVELMENTE NA VENTILAÇÃO
    const ventSway = Math.sin(localTime * 1.15) * 0.036;
    ctx.save();
    ctx.translate(W * 0.28, sillY + 4);
    // Sombra do vaso no parapeito metálico
    ctx.fillStyle = 'rgba(4, 8, 18, 0.42)';
    ctx.beginPath(); ctx.ellipse(4, 6, 58, 12, 0, 0, Math.PI * 2); ctx.fill();
    // Vaso de terracota com rim-light azul/dourado da janela
    ctx.beginPath();
    ctx.moveTo(-46, -84); ctx.lineTo(46, -84);
    ctx.lineTo(34, 4); ctx.lineTo(-34, 4);
    ctx.closePath();
    const potGrad = ctx.createLinearGradient(-46, -84, 46, 4);
    potGrad.addColorStop(0, '#DE7B4E');
    potGrad.addColorStop(0.65, '#B85A34');
    potGrad.addColorStop(1, '#6E331F');
    ctx.fillStyle = potGrad;
    ctx.fill();
    ctx.strokeStyle = OUTLINE; ctx.lineWidth = 4.2; ctx.stroke();
    // Borda superior do vaso
    roundRectPath(ctx, -52, -98, 104, 18, 6);
    ctx.fillStyle = '#CC6B42'; ctx.fill(); ctx.stroke();
    // Folhas botânicas delicadas reagindo quase imperceptivelmente à ventilação
    drawBotanicalLeaf(ctx, -8, -94, 72, 22, -2.18 + ventSway, { fill: '#3E9A54', lineWidth: 3 });
    drawBotanicalLeaf(ctx, 8, -94, 78, 24, -0.96 + ventSway * 1.25, { fill: '#5BC26C', lineWidth: 3 });
    drawBotanicalLeaf(ctx, 0, -96, 58, 18, -1.56 + ventSway * 0.85, { fill: '#7CE086', lineWidth: 2.8 });
    ctx.restore();
  }

  // ---- CAMADA FG: REFLEXO DE VIDRO FRIO + VINHETA ----
  if (layer === 'all' || layer === 'fg') {
    ctx.fillStyle = 'rgba(176, 232, 255, 0.08)';
    ctx.beginPath();
    ctx.moveTo(W * 0.08, -40); ctx.lineTo(W * 0.20, -40);
    ctx.lineTo(-20, H * 0.72); ctx.lineTo(-60, H * 0.72);
    ctx.closePath(); ctx.fill();

    const vig = ctx.createRadialGradient(W * 0.5, H * 0.45, W * 0.30, W * 0.5, H * 0.48, H * 0.72);
    vig.addColorStop(0, 'rgba(0,0,0,0)');
    vig.addColorStop(1, 'rgba(2, 6, 16, 0.48)');
    ctx.fillStyle = vig;
    ctx.fillRect(-100, -100, W + 200, H + 200);
  }

  ctx.restore();
}

// =============================================================================
// 11B. INSERTO CASA 4 — MESA VAZIA POSTA PARA 4 + 3 AMIGOS HOLOGRAMA VIVOS + GLITCHES
// =============================================================================
export function drawInsertOrbitalHologramTable(ctx, W, H, t, opts = {}) {
  const { timeScale = 1.0, layer = 'all' } = opts;
  const { localTime } = resolveEntityTime(t, timeScale);
  const tbY = H * 0.61;

  ctx.save();
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  // ---- CAMADA BG: ESPAÇO + CURVATURA DA TERRA + JANELA PANORÂMICA + POST-IT DIA 07 ----
  if (layer === 'all' || layer === 'bg') {
    const bg = ctx.createLinearGradient(0, 0, 0, H);
    bg.addColorStop(0, '#040814');
    bg.addColorStop(0.52, '#0D1C3A');
    bg.addColorStop(1, '#142034');
    ctx.fillStyle = bg;
    ctx.fillRect(-120, -120, W + 240, H + 240);

    // Estrelas sutis
    for (let i = 0; i < 32; i++) {
      const sx = (i * 149 + 21) % W;
      const sy = (i * 73 + 13) % Math.round(H * 0.40);
      ctx.fillStyle = `rgba(225, 242, 255, ${(0.35 + 0.45 * Math.sin(localTime * 2.3 + i)).toFixed(2)})`;
      ctx.beginPath(); ctx.arc(sx, sy, 1.5, 0, Math.PI * 2); ctx.fill();
    }

    // Curvatura azul da Terra pela janela atrás da mesa
    const eAtmo = ctx.createRadialGradient(W * 0.5, H * 0.90, W * 0.84, W * 0.5, H * 0.90, W * 0.96);
    eAtmo.addColorStop(0, 'rgba(110, 218, 255, 0.72)');
    eAtmo.addColorStop(1, 'rgba(72, 162, 245, 0)');
    ctx.fillStyle = eAtmo;
    ctx.beginPath(); ctx.arc(W * 0.5, H * 0.90, W * 0.96, Math.PI * 1.05, Math.PI * 1.95); ctx.fill();

    ctx.fillStyle = '#145EA8';
    ctx.beginPath(); ctx.arc(W * 0.5, H * 0.90, W * 0.88, Math.PI * 1.08, Math.PI * 1.92); ctx.fill();
    ctx.strokeStyle = 'rgba(138, 228, 255, 0.82)'; ctx.lineWidth = 6; ctx.stroke();

    // Vigas verticais da janela panorâmica
    ctx.fillStyle = '#151D2C';
    ctx.fillRect(W * 0.24 - 7, -40, 14, H * 0.68);
    ctx.fillRect(W * 0.76 - 7, -40, 14, H * 0.68);

    // Post-it "DIA 07" colado no canto superior esquerdo do vidro
    ctx.save();
    ctx.translate(98, 216);
    ctx.rotate(-0.07);
    ctx.fillStyle = '#FCE277';
    ctx.fillRect(-46, -30, 92, 60);
    ctx.strokeStyle = OUTLINE; ctx.lineWidth = 3.2;
    ctx.strokeRect(-46, -30, 92, 60);
    ctx.fillStyle = '#1D222D';
    ctx.font = '800 21px "Montserrat", system-ui, sans-serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('DIA 07', 0, 2);
    ctx.restore();
  }

  // ---- CAMADA MID: 3 CADEIRAS VAZIAS + HOLOGRAMAS SE MEXENDO C/ GLITCHES + MESA POSTA PARA 4 ----
  if (layer === 'all' || layer === 'mid') {
    // 1. TRÊS CADEIRAS FISICAMENTE VAZIAS (encosto + assento visivelmente vazios!)
    const chairXs = [W * 0.20, W * 0.50, W * 0.80];
    for (const cx of chairXs) {
      ctx.save();
      // Pernas da cadeira
      ctx.strokeStyle = '#1E2838'; ctx.lineWidth = 7;
      ctx.beginPath();
      ctx.moveTo(cx - 32, tbY + 12); ctx.lineTo(cx - 38, tbY + 108);
      ctx.moveTo(cx + 32, tbY + 12); ctx.lineTo(cx + 38, tbY + 108);
      ctx.stroke();
      // Encosto curvo da cadeira espacial (visivelmente sem ninguém apoiado!)
      roundRectPath(ctx, cx - 44, tbY - 82, 88, 96, 16);
      const chGrad = ctx.createLinearGradient(cx - 44, tbY - 82, cx + 44, tbY + 14);
      chGrad.addColorStop(0, '#36465E');
      chGrad.addColorStop(1, '#1E283A');
      ctx.fillStyle = chGrad;
      ctx.fill();
      ctx.strokeStyle = OUTLINE; ctx.lineWidth = 3.8; ctx.stroke();
      // Abertura/friso do encosto mostrando que a cadeira está vazia
      roundRectPath(ctx, cx - 26, tbY - 62, 52, 16, 6);
      ctx.fillStyle = '#0D1728'; ctx.fill();
      ctx.restore();
    }

    // 2. TRÊS AMIGOS EM HOLOGRAMA AZULADO SE MEXENDO (acenando / rindo silenciosamente) + GLITCHES!
    const glitchHit = Math.sin(localTime * 17.3) * Math.sin(localTime * 5.9);
    const isGlitching = glitchHit > 0.72;
    const baseFlicker = isGlitching ? 0.34 : (0.64 + 0.14 * Math.sin(localTime * 11.5));

    for (let i = 0; i < 3; i++) {
      const fx = chairXs[i] + (isGlitching && i === Math.floor(localTime * 4) % 3 ? (Math.sin(localTime * 80) * 9) : 0);
      const laughBob = i === 1 ? Math.abs(Math.sin(localTime * 5.2)) * 5 : Math.sin(localTime * 2.2 + i) * 3;
      const fy = tbY - 126 - laughBob;
      const headTilt = i === 1 ? Math.sin(localTime * 2.6) * 0.10 : Math.sin(localTime * 1.8 + i) * 0.06;

      ctx.save();
      ctx.globalAlpha = baseFlicker;

      // Cone de projeção luminoso saindo do projetor central da mesa
      const beam = ctx.createLinearGradient(W * 0.50, tbY + 2, fx, fy - 42);
      beam.addColorStop(0, 'rgba(84, 238, 255, 0.44)');
      beam.addColorStop(0.6, 'rgba(84, 238, 255, 0.12)');
      beam.addColorStop(1, 'rgba(84, 238, 255, 0)');
      ctx.fillStyle = beam;
      ctx.beginPath();
      ctx.moveTo(W * 0.50, tbY + 2);
      ctx.lineTo(fx - 52, fy + 48);
      ctx.lineTo(fx + 52, fy + 48);
      ctx.closePath();
      ctx.fill();

      // Corpo holográfico + gestos vivos (Amigo 0 acenando, Amigo 1 rindo, Amigo 2 brindando)
      ctx.save();
      ctx.translate(fx, fy);

      // Tronco holográfico
      ctx.fillStyle = '#74F0FF';
      roundRectPath(ctx, -38, 4, 76, 74, 22);
      ctx.fill();

      // Gestos animados por amigo
      ctx.strokeStyle = '#8CF6FF';
      ctx.lineWidth = 11;
      if (i === 0) {
        // Amigo esquerdo ACENANDO alegremente!
        const waveAng = Math.sin(localTime * 7.2) * 18;
        ctx.beginPath();
        ctx.moveTo(32, 22);
        ctx.quadraticCurveTo(54, 4, 58 + waveAng * 0.5, -24);
        ctx.stroke();
        ctx.fillStyle = '#A8FAFF';
        ctx.beginPath(); ctx.arc(58 + waveAng * 0.5, -26, 9, 0, Math.PI * 2); ctx.fill();
      } else if (i === 2) {
        // Amigo direito erguendo um brinde suave
        const toastLift = Math.sin(localTime * 2.5) * 8;
        ctx.beginPath();
        ctx.moveTo(-32, 24);
        ctx.quadraticCurveTo(-54, 8, -48, -14 + toastLift);
        ctx.stroke();
        ctx.fillStyle = '#A8FAFF';
        ctx.fillRect(-56, -34 + toastLift, 14, 18);
      }

      // Cabeça com leve inclinação viva
      ctx.save();
      ctx.translate(0, -32);
      ctx.rotate(headTilt);
      ctx.fillStyle = '#84F4FF';
      ctx.beginPath(); ctx.arc(0, 0, 32, 0, Math.PI * 2); ctx.fill();

      // Olhos e sorriso silencioso no holograma
      ctx.strokeStyle = '#0A354E';
      ctx.fillStyle = '#0A354E';
      ctx.lineWidth = 3.2;
      if (i === 1) {
        // Olhinhos fechados rindo silenciosamente!
        ctx.beginPath();
        ctx.arc(-11, -3, 6, Math.PI * 1.15, Math.PI * 1.85);
        ctx.moveTo(17, -3);
        ctx.arc(11, -3, 6, Math.PI * 1.15, Math.PI * 1.85);
        ctx.stroke();
        ctx.beginPath(); ctx.arc(0, 7, 11, 0.08 * Math.PI, 0.92 * Math.PI); ctx.fill();
      } else {
        ctx.beginPath();
        ctx.arc(-11, -4, 4.2, 0, Math.PI * 2);
        ctx.arc(11, -4, 4.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath(); ctx.arc(0, 6, 10, 0.14 * Math.PI, 0.86 * Math.PI); ctx.stroke();
      }
      ctx.restore();

      // Scanlines horizontais subindo continuamente sobre o holograma
      const scanOff = (localTime * 28) % 9;
      ctx.strokeStyle = 'rgba(10, 46, 78, 0.48)';
      ctx.lineWidth = 2.2;
      for (let sy = -68 + scanOff; sy < 78; sy += 9) {
        ctx.beginPath(); ctx.moveTo(-64, sy); ctx.lineTo(68, sy); ctx.stroke();
      }

      // Micro-glitch horizontal de falha de sinal (lembra que não são reais!)
      if (isGlitching) {
        const gy = -34 + ((Math.floor(localTime * 24) * 29) % 88);
        ctx.fillStyle = 'rgba(184, 252, 255, 0.78)';
        ctx.fillRect(-52, gy, 104, 5);
        ctx.fillStyle = 'rgba(84, 190, 255, 0.45)';
        ctx.fillRect(-38, gy + 11, 86, 3);
      }
      ctx.restore();
      ctx.restore();
    }

    // 3. MESA EM PERSPECTIVA FORTE POSTA PARA QUATRO (PRATOS, COPOS, TALHERES — NINGUÉM COMENDO!)
    ctx.save();
    // Tampo trapezoidal em perspectiva 1-ponto
    ctx.beginPath();
    ctx.moveTo(58, tbY - 24);
    ctx.lineTo(W - 58, tbY - 24);
    ctx.lineTo(W + 24, tbY + 148);
    ctx.lineTo(-24, tbY + 148);
    ctx.closePath();
    const tbGrad = ctx.createLinearGradient(0, tbY - 24, 0, tbY + 148);
    tbGrad.addColorStop(0, '#CBD6E4');
    tbGrad.addColorStop(0.55, '#9AAAB8');
    tbGrad.addColorStop(1, '#6C7D90');
    ctx.fillStyle = tbGrad;
    ctx.fill();
    ctx.strokeStyle = OUTLINE; ctx.lineWidth = 4.6; ctx.stroke();

    // Borda frontal espessa da mesa
    ctx.fillStyle = '#4A596E';
    ctx.fillRect(-24, tbY + 148, W + 48, 22);
    ctx.strokeRect(-24, tbY + 148, W + 48, 22);

    // Disco emissor holográfico central pulsando em ciano
    const emitPulse = 0.72 + 0.28 * Math.sin(localTime * 4.5);
    const emitGlow = ctx.createRadialGradient(W * 0.50, tbY + 34, 8, W * 0.50, tbY + 34, 96);
    emitGlow.addColorStop(0, `rgba(92, 240, 255, ${(0.55 * emitPulse).toFixed(2)})`);
    emitGlow.addColorStop(1, 'rgba(92, 240, 255, 0)');
    ctx.fillStyle = emitGlow;
    ctx.beginPath(); ctx.ellipse(W * 0.50, tbY + 34, 96, 36, 0, 0, Math.PI * 2); ctx.fill();

    ctx.fillStyle = '#243448';
    ctx.beginPath(); ctx.ellipse(W * 0.50, tbY + 34, 56, 15, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = OUTLINE; ctx.lineWidth = 3.2; ctx.stroke();
    ctx.fillStyle = '#68F2FF';
    ctx.beginPath(); ctx.ellipse(W * 0.50, tbY + 34, 38, 9, 0, 0, Math.PI * 2); ctx.fill();

    // Helper para desenhar 1 lugar posto completo (prato de porcelana, copo translúcido e talheres!)
    const drawPlaceSetting = (px, py, sc) => {
      ctx.save();
      ctx.translate(px, py);
      ctx.scale(sc, sc);
      // Prato branco vazio
      ctx.fillStyle = '#F2F5F8';
      ctx.beginPath(); ctx.ellipse(0, 0, 48, 15, 0, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = OUTLINE; ctx.lineWidth = 3; ctx.stroke();
      ctx.strokeStyle = 'rgba(130, 148, 168, 0.55)'; ctx.lineWidth = 1.8;
      ctx.beginPath(); ctx.ellipse(0, 0, 32, 9, 0, 0, Math.PI * 2); ctx.stroke();
      // Garfo (esquerda) e faca (direita)
      ctx.strokeStyle = '#4B5A6E'; ctx.lineWidth = 3.2;
      ctx.beginPath();
      ctx.moveTo(-62, -10); ctx.lineTo(-66, 12);
      ctx.moveTo(62, -10); ctx.lineTo(66, 12);
      ctx.stroke();
      // Copo de água translúcido pegando brilho azul da Terra
      ctx.fillStyle = 'rgba(166, 232, 255, 0.42)';
      ctx.strokeStyle = OUTLINE; ctx.lineWidth = 2.4;
      roundRectPath(ctx, 48, -36, 18, 26, 4); ctx.fill(); ctx.stroke();
      ctx.restore();
    };

    // 3 lugares postos diante dos hologramas + 4º lugar vazio da protagonista em primeiro plano!
    drawPlaceSetting(W * 0.20, tbY + 8, 0.78);
    drawPlaceSetting(W * 0.50, tbY - 2, 0.74);
    drawPlaceSetting(W * 0.80, tbY + 8, 0.78);
    drawPlaceSetting(W * 0.50, tbY + 104, 1.18);
    ctx.restore();

    // 4. QUARTA CADEIRA (DA PROTAGONISTA) FISICAMENTE VAZIA EM PRIMEIRO PLANO DIANTE DA MESA
    ctx.save();
    roundRectPath(ctx, W * 0.50 - 94, H * 0.78, 188, 190, 26);
    const fgChair = ctx.createLinearGradient(W * 0.50 - 94, H * 0.78, W * 0.50 + 94, H);
    fgChair.addColorStop(0, '#29374C');
    fgChair.addColorStop(1, '#141C2B');
    ctx.fillStyle = fgChair;
    ctx.fill();
    ctx.strokeStyle = OUTLINE; ctx.lineWidth = 5; ctx.stroke();
    // Fenda horizontal do encosto da 4ª cadeira vazia
    roundRectPath(ctx, W * 0.50 - 54, H * 0.815, 108, 22, 9);
    ctx.fillStyle = '#0C1422'; ctx.fill();
    ctx.restore();
  }

  // ---- CAMADA FG: PARTÍCULAS DE PROJEÇÃO SUBINDO + VINHETA SOLITÁRIA ----
  if (layer === 'all' || layer === 'fg') {
    for (let p = 0; p < 20; p++) {
      const u = (localTime * (0.42 + (p % 4) * 0.14) + p * 0.11) % 1;
      const px = W * 0.12 + ((p * 89) % (W * 0.76)) + Math.sin(localTime * 2 + p) * 14;
      const py = tbY + 24 - u * 310;
      const a = Math.sin(u * Math.PI) * 0.65;
      ctx.fillStyle = `rgba(128, 246, 255, ${a.toFixed(2)})`;
      ctx.beginPath(); ctx.arc(px, py, p % 3 === 0 ? 3.8 : 2.2, 0, Math.PI * 2); ctx.fill();
    }

    const vig = ctx.createRadialGradient(W * 0.5, H * 0.48, W * 0.28, W * 0.5, H * 0.48, H * 0.72);
    vig.addColorStop(0, 'rgba(0,0,0,0)');
    vig.addColorStop(1, 'rgba(3, 8, 18, 0.56)');
    ctx.fillStyle = vig;
    ctx.fillRect(-100, -100, W + 200, H + 200);
  }

  ctx.restore();
}

// =============================================================================
// 12. INSERTO ESCOTILHA ORBITAL REAL (Pistões hidráulicos, vapor/faísca — ZERO cadeado UI!)
// =============================================================================
export function drawInsertOrbitalLockSlam(ctx, W, H, t, slamU = 0, opts = {}) {
  const { timeScale = 1.0, layer = 'all' } = opts;
  const { localTime } = resolveEntityTime(t, timeScale);
  const su = clamp01(slamU); // 0..0.55 fechando verde, >=0.55 IMPACTO + TRAVA ÂMBAR/VERMELHO!
  const locked = su >= 0.55;
  const closeU = clamp01(su / 0.55);
  const postU = locked ? clamp01((su - 0.55) / 0.45) : 0;
  // Fechamento pesado com aceleração exponencial até o impacto seco!
  const gap = lerp(128, 0, Math.pow(closeU, 1.8));
  const pinDrive = locked ? clamp01(postU / 0.24) : 0;

  ctx.save();
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  // ---- CAMADA BG: FENDA ESCURA DO CORREDOR ESPACIAL SENDO SELADA ----
  if (layer === 'all' || layer === 'bg') {
    ctx.fillStyle = '#040812';
    ctx.fillRect(-120, -120, W + 240, H + 240);
    // Pequenas estrelas/luzes frias visíveis na fenda antes da escotilha selar
    if (gap > 2) {
      for (let i = 0; i < 10; i++) {
        const sx = W * 0.5 + Math.sin(i * 4.7) * (gap * 0.75);
        const sy = H * (0.18 + i * 0.07);
        ctx.fillStyle = 'rgba(180, 224, 255, 0.55)';
        ctx.beginPath(); ctx.arc(sx, sy, 1.8, 0, Math.PI * 2); ctx.fill();
      }
    }
  }

  // ---- CAMADA MID: DUAS FOLHAS MACIÇAS DE AÇO + PISTÕES HIDRÁULICOS + BARRA LUMINOSA ----
  if (layer === 'all' || layer === 'mid') {
    const drawDoorLeaf = (side) => {
      // side = -1 (esquerda) | +1 (direita)
      const edgeX = W * 0.5 + side * gap;
      const x0 = side < 0 ? -90 : edgeX;
      const w = side < 0 ? (edgeX + 90) : (W + 90 - edgeX);

      ctx.save();
      const steel = ctx.createLinearGradient(x0, 0, x0 + w, H);
      steel.addColorStop(0, '#263144');
      steel.addColorStop(0.5, '#344259');
      steel.addColorStop(1, '#1A2232');
      ctx.fillStyle = steel;
      ctx.fillRect(x0, -80, w, H + 160);

      // Ranhuras estruturais e chapas chanfradas de aço espacial
      ctx.strokeStyle = 'rgba(12, 18, 28, 0.62)';
      ctx.lineWidth = 4;
      for (const ry of [H * 0.22, H * 0.76]) {
        ctx.beginPath(); ctx.moveTo(x0, ry); ctx.lineTo(x0 + w, ry); ctx.stroke();
      }

      // Faixa de advertência industrial chanfrada na borda interna da escotilha
      const stripX = side < 0 ? edgeX - 24 : edgeX + 4;
      ctx.fillStyle = '#202A3A';
      ctx.fillRect(stripX, H * 0.22, 20, H * 0.54);
      ctx.fillStyle = locked ? 'rgba(245, 118, 42, 0.72)' : 'rgba(184, 152, 68, 0.55)';
      for (let sy = H * 0.24; sy < H * 0.74; sy += 34) {
        ctx.beginPath();
        ctx.moveTo(stripX, sy);
        ctx.lineTo(stripX + 20, sy + 12);
        ctx.lineTo(stripX + 20, sy + 24);
        ctx.lineTo(stripX, sy + 12);
        ctx.closePath();
        ctx.fill();
      }

      // Rebites industriais pesados ao longo da folha
      for (let r = 0; r < 5; r++) {
        const rx = side < 0 ? edgeX - 52 : edgeX + 52;
        const ry = H * (0.26 + r * 0.115);
        ctx.fillStyle = '#5C6F88';
        ctx.beginPath(); ctx.arc(rx, ry, 6.5, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = OUTLINE; ctx.lineWidth = 2.4; ctx.stroke();
      }

      // Contorno da borda central maciça
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 6.5;
      ctx.beginPath();
      ctx.moveTo(edgeX, -80); ctx.lineTo(edgeX, H + 80);
      ctx.stroke();
      ctx.restore();
    };

    drawDoorLeaf(-1);
    drawDoorLeaf(1);

    // PISTÕES HIDRÁULICOS E PINOS METÁLICOS PESADOS TRAVANDO COM FORÇA NO CENTRO!
    const pistonYs = [H * 0.36, H * 0.52, H * 0.68];
    const recoil = locked && postU < 0.35 ? Math.sin((postU / 0.35) * Math.PI * 2) * 4 : 0;
    const pistonTravel = lerp(96, 0, pinDrive) + recoil;

    for (let i = 0; i < pistonYs.length; i++) {
      const py = pistonYs[i];
      for (const side of [-1, 1]) {
        const baseEdge = W * 0.5 + side * (gap + pistonTravel);
        ctx.save();
        // Cilindro hidráulico externo
        const cylX = side < 0 ? baseEdge - 255 : baseEdge + 85;
        roundRectPath(ctx, cylX, py - 24, 170, 48, 8);
        const cylG = ctx.createLinearGradient(0, py - 24, 0, py + 24);
        cylG.addColorStop(0, '#4E5D75');
        cylG.addColorStop(0.5, '#334056');
        cylG.addColorStop(1, '#1C2434');
        ctx.fillStyle = cylG;
        ctx.fill();
        ctx.strokeStyle = OUTLINE; ctx.lineWidth = 4.4; ctx.stroke();

        // Haste cromada do pistão + pino metálico de travamento engatando na fenda central!
        const rodX = side < 0 ? baseEdge - 88 : baseEdge;
        roundRectPath(ctx, rodX, py - 15, 88, 30, 5);
        const chrome = ctx.createLinearGradient(0, py - 15, 0, py + 15);
        chrome.addColorStop(0, '#D4DFEC');
        chrome.addColorStop(0.45, '#8A9BB2');
        chrome.addColorStop(1, '#4C5A70');
        ctx.fillStyle = chrome;
        ctx.fill();
        ctx.strokeStyle = OUTLINE; ctx.lineWidth = 4; ctx.stroke();

        // Anel vedador da trava
        const ringX = side < 0 ? baseEdge - 96 : baseEdge + 80;
        ctx.fillStyle = '#202938';
        ctx.fillRect(ringX, py - 20, 16, 40);
        ctx.strokeRect(ringX, py - 20, 16, 40);
        ctx.restore();
      }
    }

    // CABEÇOTE SUPERIOR DA ESCOTILHA + BARRA LUMINOSA VERDE -> ÂMBAR/VERMELHO IMPLACÁVEL (ZERO CADEADO!)
    ctx.save();
    roundRectPath(ctx, W * 0.14, H * 0.13, W * 0.72, 108, 16);
    const hdrGrad = ctx.createLinearGradient(0, H * 0.13, 0, H * 0.13 + 108);
    hdrGrad.addColorStop(0, '#222C3E');
    hdrGrad.addColorStop(1, '#121824');
    ctx.fillStyle = hdrGrad;
    ctx.fill();
    ctx.strokeStyle = OUTLINE; ctx.lineWidth = 5; ctx.stroke();

    // Barra luminosa principal de status de selagem
    const barColor = locked ? '#F04E2A' : '#42E296';
    const barCore = locked ? '#FFB066' : '#B8FFE0';
    const barPulse = locked ? (0.85 + 0.15 * Math.sin(localTime * 9)) : 0.9;

    const halo = ctx.createRadialGradient(W * 0.5, H * 0.13 + 54, 16, W * 0.5, H * 0.13 + 54, 240);
    halo.addColorStop(0, locked ? `rgba(240, 78, 42, ${(0.55 * barPulse).toFixed(2)})` : 'rgba(66, 226, 150, 0.34)');
    halo.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = halo;
    ctx.beginPath(); ctx.arc(W * 0.5, H * 0.13 + 54, 240, 0, Math.PI * 2); ctx.fill();

    roundRectPath(ctx, W * 0.19, H * 0.13 + 34, W * 0.62, 40, 10);
    ctx.fillStyle = '#0B1018'; ctx.fill();
    ctx.strokeStyle = OUTLINE; ctx.lineWidth = 3.8; ctx.stroke();

    roundRectPath(ctx, W * 0.205, H * 0.13 + 42, W * 0.59, 24, 6);
    ctx.fillStyle = barColor;
    ctx.shadowColor = barColor;
    ctx.shadowBlur = locked ? 26 : 14;
    ctx.fill();
    ctx.shadowBlur = 0;

    // Núcleo incandescente fino da barra
    ctx.fillStyle = barCore;
    roundRectPath(ctx, W * 0.23, H * 0.13 + 49, W * 0.54, 9, 4);
    ctx.fill();
    ctx.restore();
  }

  // ---- CAMADA FG: VAPOR DE PRESSURIZAÇÃO + FAÍSCAS SUTIS NO IMPACTO + CONE DE LUZ ----
  if (layer === 'all' || layer === 'fg') {
    if (locked && postU < 0.88) {
      const vU = postU / 0.88;
      // Jatos de vapor pressurizado escapando pelas laterais da fenda central
      for (const py of [H * 0.36, H * 0.52, H * 0.68]) {
        for (const side of [-1, 1]) {
          for (let puff = 0; puff < 4; puff++) {
            const pu = clamp01(vU * 1.15 - puff * 0.08);
            const px = W * 0.5 + side * (24 + pu * (165 + puff * 28));
            const ppy = py + Math.sin(puff * 2.1 + py) * 18 - pu * 22;
            const pr = 18 + pu * 36;
            const pa = (1 - pu) * 0.34;
            if (pa > 0.01) {
              const pg = ctx.createRadialGradient(px, ppy, 2, px, ppy, pr);
              pg.addColorStop(0, `rgba(214, 240, 255, ${pa.toFixed(3)})`);
              pg.addColorStop(1, 'rgba(214, 240, 255, 0)');
              ctx.fillStyle = pg;
              ctx.beginPath(); ctx.arc(px, ppy, pr, 0, Math.PI * 2); ctx.fill();
            }
          }
        }
      }

      // Faíscas metálicas sutis nos primeiros 35% pós-travamento
      if (postU < 0.35) {
        const spU = postU / 0.35;
        ctx.strokeStyle = `rgba(255, 224, 146, ${(1 - spU).toFixed(2)})`;
        ctx.lineWidth = 3;
        for (let s = 0; s < 10; s++) {
          const ang = (s / 10) * Math.PI * 2 + 0.3;
          const baseY = H * (0.36 + (s % 3) * 0.16);
          const dist = 12 + spU * (75 + (s % 3) * 28);
          ctx.beginPath();
          ctx.moveTo(W * 0.5 + Math.cos(ang) * (dist - 16), baseY + Math.sin(ang) * (dist - 16));
          ctx.lineTo(W * 0.5 + Math.cos(ang) * dist, baseY + Math.sin(ang) * dist);
          ctx.stroke();
        }
      }
    }

    // Cone de luz industrial dramático descendo sobre a escotilha
    drawLampCone(ctx, W * 0.5, 0, {
      widthTop: 84,
      widthBottom: 420,
      length: H * 0.72,
      color: locked ? '245, 96, 48' : '116, 224, 255',
      alpha: locked ? 0.18 : 0.14,
    });

    const vig = ctx.createRadialGradient(W * 0.5, H * 0.48, W * 0.28, W * 0.5, H * 0.48, H * 0.72);
    vig.addColorStop(0, 'rgba(0,0,0,0)');
    vig.addColorStop(1, 'rgba(3, 6, 14, 0.56)');
    ctx.fillStyle = vig;
    ctx.fillRect(-100, -100, W + 200, H + 200);
  }

  ctx.restore();
}

// =============================================================================
// 13. NOVO CLOSE EMOCIONAL VIVO — ROSTO & MÃO DA PROTAGONISTA NO VIDRO DIANTE DA TERRA
// =============================================================================
export function drawOrbitalClimaxFaceGlass(ctx, W, H, t, opts = {}) {
  const {
    progress = 0.5, // 0..1 arco emocional (aproximação da mão -> olhar de saudade -> dedos deslizando)
    timeScale = 1.0,
    layer = 'all',
  } = opts;

  const { localTime } = resolveEntityTime(t, timeScale);
  const pr = clamp01(progress);
  // Respiração lenta e emotiva (expiração visível embaçando o vidro!)
  const breath = idleBreath(localTime, 3.6);
  const breathY = (breath - 0.5) * 6.5;
  // Fase de expiração: quando breath está descendo -> embaça suavemente o vidro frio!
  const exhalePhase = Math.max(0, Math.sin((localTime / 3.6) * Math.PI * 2 - Math.PI * 0.3));
  const fogStrength = 0.12 + exhalePhase * 0.34;
  // Piscada lenta e carregada de emoção
  const blink = blinkAmount(localTime, { seed: 2059, minInterval: 2.4, maxInterval: 3.8 });
  const eyeOpen = 1 - blink;
  // Expressão caindo suavemente para solidão e saudade ao longo do plano
  const sadMix = clamp01(0.28 + pr * 0.72);
  // Plano vertical do vidro frio à frente do rosto
  const glassX = W * 0.65;

  ctx.save();
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  // ---- CAMADA BG: ESPAÇO PROFUNDO + TERRA GIGANTE BANHANDO O ROSTO DE LUZ AZUL ----
  if (layer === 'all' || layer === 'bg') {
    const space = ctx.createLinearGradient(0, 0, W, H);
    space.addColorStop(0, '#02050E');
    space.addColorStop(0.50, '#08142E');
    space.addColorStop(1, '#0F254E');
    ctx.fillStyle = space;
    ctx.fillRect(-120, -120, W + 240, H + 240);

    // Estrelas silenciosas ao fundo
    for (let i = 0; i < 38; i++) {
      const sx = ((i * 157 + 31) % W);
      const sy = ((i * 97 + 19) % Math.round(H * 0.68));
      const tw = 0.3 + 0.6 * Math.sin(localTime * 2.1 + i * 1.6);
      ctx.fillStyle = `rgba(224, 242, 255, ${tw.toFixed(2)})`;
      ctx.beginPath(); ctx.arc(sx, sy, i % 5 === 0 ? 2.2 : 1.2, 0, Math.PI * 2); ctx.fill();
    }

    // Curvatura colossal da Terra brilhando logo atrás do vidro (lado direito!)
    const ex = W * 1.18;
    const ey = H * 0.56;
    const er = W * 0.68;

    const earthHalo = ctx.createRadialGradient(ex, ey, er - 24, ex, ey, er + 145);
    earthHalo.addColorStop(0, 'rgba(136, 228, 255, 0.92)');
    earthHalo.addColorStop(0.32, 'rgba(72, 180, 255, 0.46)');
    earthHalo.addColorStop(0.72, 'rgba(42, 120, 220, 0.14)');
    earthHalo.addColorStop(1, 'rgba(42, 120, 220, 0)');
    ctx.fillStyle = earthHalo;
    ctx.beginPath(); ctx.arc(ex, ey, er + 145, 0, Math.PI * 2); ctx.fill();

    ctx.save();
    ctx.beginPath(); ctx.arc(ex, ey, er, 0, Math.PI * 2); ctx.clip();
    const eGrad = ctx.createLinearGradient(ex - er, ey - 260, ex, ey + 260);
    eGrad.addColorStop(0, '#2892E6');
    eGrad.addColorStop(0.45, '#1458A4');
    eGrad.addColorStop(1, '#071B3E');
    ctx.fillStyle = eGrad;
    ctx.fillRect(ex - er - 40, ey - er - 40, er * 2 + 80, er * 2 + 80);

    // Continentes sutis e faixas suaves de nuvens acompanhando a curvatura da Terra
    ctx.fillStyle = 'rgba(42, 152, 148, 0.34)';
    ctx.beginPath();
    ctx.ellipse(ex - er * 0.42, ey - 140 + localTime * 4, 155, 78, -0.35, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(ex - er * 0.34, ey + 110 + localTime * 3.5, 130, 62, 0.28, 0, Math.PI * 2);
    ctx.fill();

    // Faixas orgânicas horizontais/diagonais de nuvens (sem bolhas verticais empilhadas!)
    const cloudBands = [
      { ox: -0.58, oy: -240, rx: 145, ry: 22, rot: -0.38, a: 0.32 },
      { ox: -0.44, oy: -105, rx: 185, ry: 26, rot: -0.22, a: 0.28 },
      { ox: -0.62, oy: 20,   rx: 132, ry: 20, rot: -0.14, a: 0.26 },
      { ox: -0.38, oy: 135,  rx: 170, ry: 24, rot: 0.16,  a: 0.22 },
      { ox: -0.52, oy: 250,  rx: 140, ry: 18, rot: 0.26,  a: 0.18 },
    ];
    for (let c = 0; c < cloudBands.length; c++) {
      const cb = cloudBands[c];
      const driftY = ((localTime * (8 + c * 1.4)) % 140) - 40;
      const driftX = Math.sin(localTime * 0.45 + c) * 14;
      ctx.fillStyle = `rgba(226, 246, 255, ${cb.a})`;
      ctx.beginPath();
      ctx.ellipse(ex + er * cb.ox + driftX, ey + cb.oy + driftY, cb.rx, cb.ry, cb.rot, 0, Math.PI * 2);
      ctx.fill();
    }
    // Luzes douradas de cidades na sombra inferior da Terra
    for (let k = 0; k < 14; k++) {
      const lx = ex - er * 0.56 + Math.sin(k * 3.1) * 44;
      const ly = ey + 70 + k * 22;
      ctx.fillStyle = `rgba(255, 214, 118, ${(0.55 + 0.45 * Math.sin(localTime * 3 + k)).toFixed(2)})`;
      ctx.beginPath(); ctx.arc(lx, ly, k % 3 === 0 ? 2.8 : 1.6, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();

    // Brilho azul da Terra banhando o lado direito da cabine
    const blueWash = ctx.createLinearGradient(W, H * 0.45, W * 0.14, H * 0.52);
    blueWash.addColorStop(0, 'rgba(98, 208, 255, 0.34)');
    blueWash.addColorStop(0.55, 'rgba(72, 166, 240, 0.12)');
    blueWash.addColorStop(1, 'rgba(20, 48, 92, 0)');
    ctx.fillStyle = blueWash;
    ctx.fillRect(-80, -80, W + 160, H + 160);
  }

  // ---- CAMADA MID: CLOSE 3/4-PERFIL DA PROTAGONISTA + OLHOS COM TERRA + MÃO DESLIZANDO NO VIDRO ----
  if (layer === 'all' || layer === 'mid') {
    const faceX = W * 0.35;
    const faceY = H * 0.44 + breathY;
    const headTilt = 0.04 + sadMix * 0.075;
    const hairSway = Math.sin(localTime * 1.45) * 6;

    // 1. BRILHO ESPECULAR SUTIL NA BORDA DO VIDRO FRIO À DIREITA (sem mancha oval chapada)
    ctx.save();
    const glassEdgeGrad = ctx.createLinearGradient(glassX - 6, faceY - 260, glassX + 14, faceY + 260);
    glassEdgeGrad.addColorStop(0, 'rgba(138, 226, 255, 0)');
    glassEdgeGrad.addColorStop(0.5, 'rgba(176, 240, 255, 0.14)');
    glassEdgeGrad.addColorStop(1, 'rgba(138, 226, 255, 0)');
    ctx.strokeStyle = glassEdgeGrad;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(glassX + 2, faceY - 260);
    ctx.lineTo(glassX + 2, faceY + 260);
    ctx.stroke();
    ctx.restore();

    // 2. PROTAGONISTA EM CLOSE EMOCIONAL PROFUNDO (PERFIL 3/4 OLHANDO A TERRA)
    ctx.save();
    ctx.translate(faceX, faceY);

    // Manto traseiro longo do cabelo ruivo com mechas soltas balançando devagar
    ctx.save();
    ctx.rotate(headTilt);
    ctx.beginPath();
    ctx.moveTo(-148, -36);
    ctx.bezierCurveTo(-215, 95, -180 + hairSway, 268, -110 + hairSway * 1.2, 415);
    ctx.lineTo(-22 + hairSway * 0.8, 355);
    ctx.lineTo(38 + hairSway * 0.6, 398);
    ctx.quadraticCurveTo(64, 210, 32, -20);
    ctx.closePath();
    ctx.fillStyle = '#561D09';
    ctx.fill();
    ctx.strokeStyle = OUTLINE; ctx.lineWidth = 5.4; ctx.stroke();
    ctx.restore();

    // Ombros e túnica da protagonista (TUNIC_GRAY + BAND_ORANGE com rim-light azul da Terra!)
    ctx.save();
    const traceClimaxShoulders = () => {
      ctx.beginPath();
      ctx.moveTo(-175, 168);
      ctx.quadraticCurveTo(-55, 136, 68, 164);
      ctx.lineTo(132, 485);
      ctx.lineTo(-245, 485);
      ctx.closePath();
    };
    traceClimaxShoulders();
    ctx.fillStyle = '#3C424E';
    ctx.fill();
    ctx.save();
    ctx.clip();
    ctx.fillStyle = '#B84B20';
    ctx.fillRect(-250, 224, 420, 34);
    ctx.strokeStyle = OUTLINE; ctx.lineWidth = 4; ctx.strokeRect(-250, 224, 420, 34);
    // Rim-light azul da Terra recortando o ombro direito
    ctx.strokeStyle = '#7CE2FF';
    ctx.lineWidth = 12;
    ctx.beginPath(); ctx.moveTo(64, 162); ctx.lineTo(128, 480); ctx.stroke();
    ctx.restore();
    traceClimaxShoulders();
    ctx.strokeStyle = OUTLINE; ctx.lineWidth = 5.4; ctx.stroke();
    ctx.restore();

    // Cabeça 3/4-perfil da protagonista iluminada pela luz azul viva da Terra
    ctx.save();
    ctx.rotate(headTilt);

    // Rim-light brilhante azul da Terra recortando a frente do rosto
    ctx.save();
    ctx.shadowColor = '#72DEFF';
    ctx.shadowBlur = 26;
    ctx.beginPath();
    ctx.ellipse(6, 0, 142, 136, 0, -Math.PI * 0.42, Math.PI * 0.48);
    ctx.strokeStyle = '#92EAFF';
    ctx.lineWidth = 10;
    ctx.stroke();
    ctx.restore();

    // Rosto branco-marfim (#FAF8F4) com sombreamento dramático azul-espacial na nuca
    ctx.beginPath();
    ctx.ellipse(0, 0, 142, 134, 0, 0, Math.PI * 2);
    const faceGrad = ctx.createLinearGradient(-135, -30, 142, 20);
    faceGrad.addColorStop(0, '#B8C4D4');
    faceGrad.addColorStop(0.45, '#ECEAE8');
    faceGrad.addColorStop(0.82, FACE_IVORY);
    faceGrad.addColorStop(1, '#E6F8FF');
    ctx.fillStyle = faceGrad;
    ctx.fill();
    ctx.strokeStyle = OUTLINE; ctx.lineWidth = 5.4; ctx.stroke();

    // Blush sutil frio sob os olhos
    ctx.fillStyle = 'rgba(218, 118, 128, 0.22)';
    ctx.beginPath();
    ctx.ellipse(54, 42, 22, 12, 0.08, 0, Math.PI * 2);
    ctx.fill();

    // OLHOS EMOCIONAIS COM O REFLEXO DA TERRA BRILHANDO DENTRO DAS PUPILAS!
    const eyeSpecs = [
      { ex: 26, ey: 4, er: 34 },
      { ex: 96, ey: 2, er: 27 },
    ];
    for (const { ex, ey, er } of eyeSpecs) {
      ctx.save();
      ctx.translate(ex, ey);
      if (eyeOpen <= 0.14) {
        ctx.strokeStyle = OUTLINE;
        ctx.lineWidth = 4.6;
        ctx.beginPath();
        ctx.arc(0, 6, er * 0.68, 0.12 * Math.PI, 0.88 * Math.PI);
        ctx.stroke();
      } else {
        ctx.scale(1, eyeOpen);
        ctx.beginPath();
        ctx.arc(0, 0, er, 0, Math.PI * 2);
        ctx.fillStyle = '#FFFFFF';
        ctx.fill();

        ctx.save();
        ctx.clip();
        // Leve queda da pálpebra superior traduzindo saudade e cansaço silencioso
        ctx.fillStyle = 'rgba(26, 44, 72, 0.16)';
        ctx.fillRect(-er - 4, -er - 4, er * 2 + 8, er * (0.28 + sadMix * 0.22));

        // Íris / pupila profunda voltada para a Terra à direita
        const gx = er * 0.24 + Math.sin(localTime * 0.9) * 1.5;
        const gy = er * 0.05 + sadMix * 2;
        const ir = er * 0.62;
        ctx.fillStyle = '#141B28';
        ctx.beginPath();
        ctx.arc(gx, gy, ir, 0, Math.PI * 2);
        ctx.fill();

        // REFLEXO DA TERRA BRILHANDO DENTRO DA PUPILA! (crescente azul-ciano + nuvem branca)
        const refGlow = ctx.createRadialGradient(gx + ir * 0.24, gy - ir * 0.10, 1, gx + ir * 0.24, gy - ir * 0.10, ir * 0.66);
        refGlow.addColorStop(0, '#B8F6FF');
        refGlow.addColorStop(0.45, '#4CC2FF');
        refGlow.addColorStop(1, 'rgba(38, 128, 224, 0)');
        ctx.fillStyle = refGlow;
        ctx.beginPath();
        ctx.arc(gx + ir * 0.24, gy - ir * 0.10, ir * 0.66, 0, Math.PI * 2);
        ctx.fill();

        // Brilho especular cristalino + brilho úmido sutil na pálpebra inferior
        ctx.fillStyle = '#FFFFFF';
        ctx.beginPath();
        ctx.arc(gx - ir * 0.26, gy - ir * 0.34, ir * 0.24, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = `rgba(176, 238, 255, ${(0.35 + sadMix * 0.45).toFixed(2)})`;
        ctx.beginPath();
        ctx.ellipse(0, er * 0.72, er * 0.56, er * 0.16, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();

        ctx.strokeStyle = OUTLINE;
        ctx.lineWidth = 4.2;
        ctx.beginPath();
        ctx.arc(0, 0, er, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.restore();
    }

    // SOBRANCELHAS EXPRESSIVAS CAINDO SUAVEMENTE PARA SOLIDÃO E SAUDADE
    ctx.strokeStyle = '#6E260C';
    ctx.lineWidth = 4.5;
    const innerLift = sadMix * 11;
    // Sobrancelha esquerda (canto interno levantado em saudade!)
    ctx.beginPath();
    ctx.moveTo(-4, -36 + sadMix * 4);
    ctx.quadraticCurveTo(24, -44 - innerLift * 0.4, 52, -46 - innerLift);
    ctx.stroke();
    // Sobrancelha direita
    ctx.beginPath();
    ctx.moveTo(76, -46 - innerLift);
    ctx.quadraticCurveTo(98, -42 - innerLift * 0.3, 118, -32 + sadMix * 5);
    ctx.stroke();

    // Boca delicada caindo suavemente para expressão de solidão silenciosa
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(54, 62 + sadMix * 3);
    ctx.quadraticCurveTo(72, 62 - sadMix * 9, 88, 66 + sadMix * 4);
    ctx.stroke();

    // Cabelo ruivo frontal (franja em "V" + fios soltos balançando suavemente com rim-light azul!)
    ctx.beginPath();
    ctx.moveTo(-152, -32);
    ctx.quadraticCurveTo(-156, -172, 0, -168);
    ctx.quadraticCurveTo(148, -162, 138, -34);
    ctx.lineTo(54, -34);
    ctx.lineTo(36, -78);
    ctx.lineTo(22, -34);
    ctx.lineTo(-34, -34);
    ctx.quadraticCurveTo(-24 + hairSway * 0.35, 92, -64 + hairSway * 0.9, 242);
    ctx.lineTo(-128 + hairSway * 0.7, 206);
    ctx.quadraticCurveTo(-168 + hairSway * 0.3, 72, -152, -32);
    ctx.closePath();
    const hairGrad = ctx.createLinearGradient(-150, -160, 140, 120);
    hairGrad.addColorStop(0, HAIR_DARK);
    hairGrad.addColorStop(0.65, HAIR_MAIN);
    hairGrad.addColorStop(1, '#DF6428');
    ctx.fillStyle = hairGrad;
    ctx.fill();
    ctx.strokeStyle = OUTLINE; ctx.lineWidth = 5.4; ctx.stroke();

    // Rim-light azul elétrico recortando a borda frontal da franja ruiva
    ctx.strokeStyle = 'rgba(130, 228, 255, 0.78)';
    ctx.lineWidth = 4.2;
    ctx.beginPath();
    ctx.moveTo(10, -166);
    ctx.quadraticCurveTo(144, -158, 136, -36);
    ctx.stroke();

    // Fios delicados abraçando suavemente a mecha lateral (sem cortar o rosto)
    const strandDrift = Math.sin(localTime * 1.9) * 4.5;
    ctx.strokeStyle = 'rgba(164, 58, 18, 0.72)';
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.moveTo(-36, -24);
    ctx.quadraticCurveTo(-48 + strandDrift * 0.7, 46, -62 + strandDrift, 124);
    ctx.moveTo(-58, 36);
    ctx.quadraticCurveTo(-76 + strandDrift * 0.6, 114, -92 + strandDrift * 1.1, 188);
    ctx.stroke();
    ctx.restore(); // fim da cabeça
    ctx.restore(); // fim da protagonista

    // 3. SOPRO SUTIL DE RESPIRAÇÃO EMBAÇANDO DE LEVE O VIDRO FRIO PERTO DA BOCA
    const fogX = glassX - 10;
    const fogY = faceY + 64;
    const fogRx = 34 + exhalePhase * 16;
    const fogRy = 42 + exhalePhase * 18;
    const gentleFog = fogStrength * 0.52;
    const fogGrad = ctx.createRadialGradient(fogX, fogY, 4, fogX, fogY, fogRy);
    fogGrad.addColorStop(0, `rgba(214, 244, 255, ${gentleFog.toFixed(3)})`);
    fogGrad.addColorStop(0.55, `rgba(176, 228, 255, ${(gentleFog * 0.36).toFixed(3)})`);
    fogGrad.addColorStop(1, 'rgba(176, 228, 255, 0)');
    ctx.fillStyle = fogGrad;
    ctx.beginPath();
    ctx.ellipse(fogX, fogY, fogRx, fogRy, -0.06, 0, Math.PI * 2);
    ctx.fill();

    // 4. PALMA E DEDOS DA PROTAGONISTA TOCANDO E DESLIZANDO DEVAGAR PELO VIDRO FRIO!
    // Sobe até encostar no vidro nos primeiros 25% e depois desliza sutilmente para baixo sem poder atravessar!
    const liftU = clamp01(pr / 0.25);
    const slideDown = clamp01((pr - 0.28) / 0.72) * 32;
    const handX = lerp(glassX - 110, glassX - 38, 1 - Math.pow(1 - liftU, 3));
    const handY = lerp(H * 0.72, H * 0.585, 1 - Math.pow(1 - liftU, 3)) + slideDown + breathY * 0.4;

    // Halo delicado de condensação onde as pontas dos dedos encostam no vidro
    if (liftU > 0.65) {
      const hFog = ctx.createRadialGradient(handX + 34, handY - 42, 4, handX + 34, handY - 42, 48);
      hFog.addColorStop(0, 'rgba(204, 244, 255, 0.22)');
      hFog.addColorStop(1, 'rgba(204, 244, 255, 0)');
      ctx.fillStyle = hFog;
      ctx.beginPath(); ctx.arc(handX + 34, handY - 42, 48, 0, Math.PI * 2); ctx.fill();
    }

    ctx.save();
    ctx.translate(handX, handY);
    // Antebraço subindo da base com a manga cinza + punho laranja
    const traceClimaxArm = () => {
      ctx.beginPath();
      ctx.moveTo(-24, 48);
      ctx.bezierCurveTo(-68, 152, -122, 278, -168, 420);
      ctx.lineTo(-68, 448);
      ctx.bezierCurveTo(-26, 305, 8, 175, 22, 52);
      ctx.closePath();
    };
    traceClimaxArm();
    ctx.fillStyle = FACE_IVORY;
    ctx.fill();
    ctx.save();
    ctx.clip();
    ctx.fillStyle = TUNIC_GRAY;
    ctx.fillRect(-200, 96, 260, 380);
    ctx.fillStyle = BAND_ORANGE;
    ctx.fillRect(-200, 118, 260, 26);
    ctx.strokeStyle = OUTLINE; ctx.lineWidth = 3.2; ctx.strokeRect(-200, 118, 260, 26);
    ctx.restore();
    traceClimaxArm();
    ctx.strokeStyle = OUTLINE; ctx.lineWidth = 4.8; ctx.stroke();

    // Dedos graciosos em perfil 3/4 curvando-se com delicadeza até encostar no vidro vertical (x ≈ +38)
    const curvedFingers = [
      // [bx, by, cx, cy, tx, ty, fw]
      [-12, 16, -24, -14, -6, -42, 14.5],  // polegar aberto suavemente na frente
      [6, -16, 22, -56, 37, -96, 14],      // indicador tocando o vidro no topo
      [12, -8, 28, -42, 39, -76, 14],      // médio encostado no vidro
      [12, 4, 26, -22, 36, -50, 13],       // anelar ligeiramente atrás
      [8, 18, 20, -2, 28, -24, 11.5],      // mínimo relaxado
    ];
    // Desenha mínimo -> anelar -> médio -> indicador (ordem de profundidade)
    for (let fi = curvedFingers.length - 1; fi >= 1; fi--) {
      const [bx, by, cx, cy, tx, ty, fw] = curvedFingers[fi];
      ctx.beginPath(); ctx.moveTo(bx, by); ctx.quadraticCurveTo(cx, cy, tx, ty);
      ctx.strokeStyle = OUTLINE; ctx.lineWidth = fw + 8.5; ctx.stroke();
      ctx.strokeStyle = FACE_IVORY; ctx.lineWidth = fw; ctx.stroke();
    }

    // Palma/dorso da mão esculpido em perfil 3/4 natural (sem oval genérica)
    ctx.beginPath();
    ctx.moveTo(-24, 52);
    ctx.quadraticCurveTo(-36, 12, -20, -18);
    ctx.quadraticCurveTo(-4, -34, 16, -22);
    ctx.quadraticCurveTo(26, 2, 22, 52);
    ctx.closePath();
    ctx.fillStyle = FACE_IVORY;
    ctx.fill();
    ctx.strokeStyle = OUTLINE; ctx.lineWidth = 4.6; ctx.stroke();

    // Polegar por cima da borda interna da palma
    {
      const [bx, by, cx, cy, tx, ty, fw] = curvedFingers[0];
      ctx.beginPath(); ctx.moveTo(bx, by); ctx.quadraticCurveTo(cx, cy, tx, ty);
      ctx.strokeStyle = OUTLINE; ctx.lineWidth = fw + 8.5; ctx.stroke();
      ctx.strokeStyle = FACE_IVORY; ctx.lineWidth = fw; ctx.stroke();
    }

    // Pontos delicados de rim-light azul da Terra nas pontas dos dedos tocando o vidro
    ctx.fillStyle = 'rgba(154, 238, 255, 0.85)';
    for (const [tx, ty] of [[37, -96], [39, -76], [36, -50]]) {
      ctx.beginPath(); ctx.arc(tx + 2, ty, 4.2, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
  }

  // ---- CAMADA FG: PLANO DO VIDRO FRIO + PARTÍCULAS EM LUZ AZUL + VINHETA POÉTICA ----
  if (layer === 'all' || layer === 'fg') {
    // Plano sutil do vidro panorâmico separando a protagonista da Terra
    const glassLine = ctx.createLinearGradient(glassX - 18, 0, glassX + 24, 0);
    glassLine.addColorStop(0, 'rgba(156, 232, 255, 0)');
    glassLine.addColorStop(0.5, 'rgba(182, 242, 255, 0.22)');
    glassLine.addColorStop(1, 'rgba(156, 232, 255, 0)');
    ctx.fillStyle = glassLine;
    ctx.fillRect(glassX - 18, -40, 42, H + 80);

    // Poeira silenciosa flutuando na cabine sob a luz azul da Terra
    for (let i = 0; i < 14; i++) {
      const px = ((i * 89 + localTime * 7) % (glassX - 20));
      const py = ((i * 113 - localTime * 6 + Math.sin(localTime * 1.2 + i) * 14) % H + H) % H;
      const a = 0.16 + 0.28 * Math.sin(localTime * 2.2 + i);
      ctx.fillStyle = `rgba(154, 232, 255, ${a.toFixed(2)})`;
      ctx.beginPath(); ctx.arc(px, py, i % 3 === 0 ? 3.8 : 2.2, 0, Math.PI * 2); ctx.fill();
    }

    const vig = ctx.createRadialGradient(W * 0.46, H * 0.44, W * 0.28, W * 0.46, H * 0.46, H * 0.72);
    vig.addColorStop(0, 'rgba(0,0,0,0)');
    vig.addColorStop(1, 'rgba(2, 6, 16, 0.58)');
    ctx.fillStyle = vig;
    ctx.fillRect(-100, -100, W + 200, H + 200);
  }

  ctx.restore();
}
