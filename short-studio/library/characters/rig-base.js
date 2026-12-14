/**
 * library/characters/rig-base.js
 * Molde paramétrico 2D cut-out fiel aos 3 vídeos de referência:
 * - Proporções chibi/bloco com contorno grafite uniforme (#262930)
 * - Sombreamento soft-cel lateral, olhos grandes com 2 brilhos especulares e piscada natural
 * - Estampas de roupa (solid, stripes, polka), braços retos e rubber-hose
 * - Acessórios modulares (óculos escuros, boné, capacete com lanterna, faixa, bigode)
 * - Suporte nativo a timeScale (câmera lenta por personagem) e modo silhueta (contraluz)
 */

import { EXPRESSIONS } from './expressions.js';
import { blinkAmount, idleBreath, walkCycle, jumpArc } from '../../engine/core/easing.js';
import { resolveEntityTime } from '../../engine/core/timeline.js';
import { drawFlashlightBeam, roundRectPath } from '../../engine/postfx/masks-and-lights.js';
import { drawSweatDrop } from '../../engine/postfx/comic-fx.js';

const OUTLINE = '#262930';

/**
 * Desenha o personagem ancorado nos pés em (x, y).
 * Altura base (scale = 1.0): ~260 px para criança, ~320 px para adulto.
 */
export function drawCharacter(ctx, opts = {}) {
  const {
    x = 360,
    y = 920,
    scale = 1.0,
    facing = 1, // 1 = frente/direita, -1 = espelhado
    t = 0,
    timeScale = 1.0, // Suporte a câmera lenta independente por personagem!
    seed = 1,
    bodyType = 'kid', // 'kid' | 'adult'

    // Paleta
    skinColor = '#F2C59B',
    hairColor = '#6B4226',
    eyeColor = '#3A74C4',
    shirtColor = '#E24C3B',
    shirtPattern = 'solid', // 'solid' | 'stripes' | 'polka' | 'futuristicBands'
    patternColor = '#FFFFFF',
    torsoShape = 'block', // 'block' | 'trapezoid'
    limbStyle = 'default', // 'default' | 'editorialStick'
    minimalFace = false, // preserva rosto minimalista limpo (ex.: protagonista Cidadão 2050)
    hideEars = false,
    pantsColor = '#3863A8',
    shoeColor = '#FFFFFF',
    hasPocket = true,
    hasSkirt = false,
    skirtColor = '#3D4858',
    hasBelt = false,
    hasBadge = false,

    // Cabelo e acessórios
    hairStyle = 'spiky', // 'spiky' | 'afroPuffs' | 'ponytail' | 'bun' | 'baldSides' | 'short' | 'longWavy' | 'redBangsLong'
    accessory = 'none', // 'none' | 'sunglasses' | 'cap' | 'helmet' | 'headband' | 'partyHat'
    capColor = '#E24C3B',
    hasSunglasses = false,
    hasMustache = false,
    helmetBeam = false,
    helmetBeamAngle = -Math.PI * 0.25,
    showSweat = false,
    tears = false, // lágrimas discretas emocionadas nos olhos
    holdingBaby = false, // segurando bebê enrolado em mantinha no colo
    mouthOverride = null, // permite animar fala sincronizada (ex.: 'speaking')

    // Expressão e poses
    expression = 'worried',
    viewAngle = 'front', // 'front' | 'threeQuarter' (encenação real olhando para o lado!)
    armPose = 'idle', // 'idle' | 'wave' | 'bothUp' | 'crossed' | 'pointUp' | 'handOnChest' | 'shadeEyes'
    leftArmAngle = 0,
    rightArmAngle = 0,
    walk = false,
    walkFreq = 2.2,
    jumpProgress = -1, // 0..1 para pulo
    enableBlink = true,
    enableBreath = true,

    // Modo silhueta (contraluz ex 3)
    silhouette = false,
    silhouetteColor = '#4B5261',
  } = opts;

  const { localTime } = resolveEntityTime(t, timeScale);
  const expr = EXPRESSIONS[expression] || EXPRESSIONS.neutral;

  const isAdult = bodyType === 'adult';
  const isStickLimb = limbStyle === 'editorialStick';
  const isTrapezoid = torsoShape === 'trapezoid';
  const legH = isStickLimb ? 62 : (isAdult ? 86 : 56);
  const torsoH = isTrapezoid ? 96 : (isAdult ? 116 : 96);
  const torsoW = isTrapezoid ? 78 : (isAdult ? 112 : 104);
  const headR = isTrapezoid ? 66 : (isAdult ? 52 : 56);

  // Ciclos orgânicos usando localTime (respeita timeScale!)
  const breath = enableBreath ? idleBreath(localTime, 2.9) : 0;
  const breathScaleY = 1 + (breath - 0.5) * 0.024;
  const breathY = (breath - 0.5) * 2.5;

  const walkState = walk ? walkCycle(localTime, walkFreq) : { bob: 0, tilt: 0, legPhase: 0, armPhase: 0 };
  const jumpState = jumpProgress >= 0 && jumpProgress <= 1 ? jumpArc(jumpProgress) : { y: 0, scaleX: 1, scaleY: 1 };

  const blink = enableBlink && expr.eyeOpen > 0 ? blinkAmount(localTime, { seed }) : 0;
  const effectiveEyeOpen = expr.eyeOpen * (1 - blink);

  const footY = 0;
  const hipY = footY - legH;
  const shoulderY = hipY - torsoH + 14;
  const headY = hipY - torsoH - headR * 0.78;

  // Se modo silhueta, renderiza em canvas auxiliar ou sobrescreve cores
  const fillOf = (c) => (silhouette ? silhouetteColor : c);
  const strokeOf = () => (silhouette ? silhouetteColor : OUTLINE);

  ctx.save();
  ctx.translate(x, y - walkState.bob * 10 * scale - jumpState.y * 55 * scale);
  ctx.scale(scale * facing * jumpState.scaleX, scale * jumpState.scaleY);
  if (walkState.tilt !== 0) ctx.rotate(walkState.tilt);

  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  const lw = 3.8;

  // Feixe de lanterna do capacete (atrás ou na frente do rosto, sem silhueta)
  if (!silhouette && accessory === 'helmet' && helmetBeam) {
    drawFlashlightBeam(ctx, 0, headY - headR * 0.85, {
      angle: helmetBeamAngle,
      length: 560,
      spread: 0.42,
      alpha: 0.35,
      spotRadius: 150,
    });
  }

  // Sombra suave no chão
  if (!silhouette) {
    ctx.fillStyle = 'rgba(20, 24, 34, 0.22)';
    ctx.beginPath();
    ctx.ellipse(0, 3, 46, 9, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // ---- 1. PERNAS E PÉS ----
  const legW = isAdult ? 24 : 23;
  const legOffset = isStickLimb ? 15 : 20;
  const leftLegDy = walk ? Math.max(0, walkState.legPhase) * 8 : 0;
  const rightLegDy = walk ? Math.max(0, -walkState.legPhase) * 8 : 0;

  if (isStickLimb) {
    drawStickLeg(ctx, -legOffset, hipY - leftLegDy, legH, -1, fillOf(shoeColor), strokeOf(), lw);
    drawStickLeg(ctx, legOffset, hipY - rightLegDy, legH, 1, fillOf(shoeColor), strokeOf(), lw);
  } else {
    drawLeg(ctx, -legOffset, hipY - leftLegDy, legW, legH, fillOf(pantsColor), fillOf(shoeColor), strokeOf(), lw);
    drawLeg(ctx, legOffset, hipY - rightLegDy, legW, legH, fillOf(pantsColor), fillOf(shoeColor), strokeOf(), lw);
  }

  // Cabelo comprido atrás dos ombros/tronco — SEMPRE desenhado ANTES do tronco para nunca cobrir o pescoço!
  if (hairStyle === 'longWavy') {
    ctx.save();
    ctx.translate(0, headY + breathY * 1.15);
    ctx.beginPath();
    ctx.moveTo(-headR * 1.10, -14);
    ctx.quadraticCurveTo(-headR * 1.32, headR * 0.62, -headR * 1.12, headR * 1.62);
    ctx.quadraticCurveTo(-headR * 0.62, headR * 1.82, 0, headR * 1.66);
    ctx.quadraticCurveTo(headR * 0.62, headR * 1.82, headR * 1.12, headR * 1.62);
    ctx.quadraticCurveTo(headR * 1.32, headR * 0.62, headR * 1.10, -14);
    ctx.closePath();
    ctx.fillStyle = fillOf(hairColor);
    ctx.fill();
    ctx.strokeStyle = strokeOf();
    ctx.lineWidth = lw;
    ctx.stroke();
    ctx.restore();
  } else if (hairStyle === 'redBangsLong') {
    drawRedBangsBack(ctx, headY + breathY * 1.15, headR, fillOf(hairColor), strokeOf(), lw, silhouette);
  }

  // ---- 2. TRONCO (com respiração) ----
  ctx.save();
  ctx.translate(0, hipY + breathY);
  ctx.scale(1, breathScaleY);

  // Corpo principal (retângulo topo arredondado ou túnica trapézio)
  ctx.save();
  if (isTrapezoid) {
    traceTrapezoidTorsoPath(ctx, -torsoW * 0.5, -torsoH, torsoW, torsoH);
  } else {
    traceTorsoPath(ctx, -torsoW * 0.5, -torsoH, torsoW, torsoH, 28);
  }
  ctx.fillStyle = fillOf(shirtColor);
  ctx.fill();

  if (!silhouette) {
    ctx.save();
    ctx.clip();
    // Estampas opcionais (ex 2 listras / bolinhas / faixas futuristas Cidadão 2050)
    if (shirtPattern === 'stripes') {
      ctx.fillStyle = patternColor;
      for (let sy = -torsoH + 14; sy < 0; sy += 22) {
        ctx.fillRect(-torsoW * 0.5, sy, torsoW, 9);
      }
    } else if (shirtPattern === 'polka') {
      ctx.fillStyle = patternColor;
      for (let sy = -torsoH + 16; sy < -6; sy += 22) {
        for (let sx = -torsoW * 0.4; sx <= torsoW * 0.4; sx += 22) {
          ctx.beginPath();
          ctx.arc(sx + ((Math.round(sy / 22) % 2) * 10), sy, 5, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    } else if (shirtPattern === 'futuristicBands') {
      // Duas faixas horizontais laranja-cobre + costura vertical central fiel à protagonista oficial
      const band1Y = -torsoH * 0.72;
      const band2Y = -torsoH * 0.34;
      const bandH = Math.max(9, torsoH * 0.105);
      ctx.fillStyle = patternColor;
      ctx.fillRect(-torsoW * 0.65, band1Y, torsoW * 1.3, bandH);
      ctx.fillRect(-torsoW * 0.65, band2Y, torsoW * 1.3, bandH);
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 2.8;
      ctx.beginPath();
      ctx.moveTo(-torsoW * 0.65, band1Y);
      ctx.lineTo(torsoW * 0.65, band1Y);
      ctx.moveTo(-torsoW * 0.65, band1Y + bandH);
      ctx.lineTo(torsoW * 0.65, band1Y + bandH);
      ctx.moveTo(-torsoW * 0.65, band2Y);
      ctx.lineTo(torsoW * 0.65, band2Y);
      ctx.moveTo(-torsoW * 0.65, band2Y + bandH);
      ctx.lineTo(torsoW * 0.65, band2Y + bandH);
      // Costura vertical central da gola até a segunda faixa
      ctx.moveTo(2, -torsoH);
      ctx.lineTo(2, band2Y);
      ctx.stroke();
    }
    // Sombreamento soft-cel lateral direito
    const shade = ctx.createLinearGradient(-torsoW * 0.5, 0, torsoW * 0.5, 0);
    shade.addColorStop(0, 'rgba(255,255,255,0.06)');
    shade.addColorStop(0.68, 'rgba(0,0,0,0)');
    shade.addColorStop(1, 'rgba(0,0,0,0.14)');
    ctx.fillStyle = shade;
    ctx.fillRect(-torsoW * 0.6, -torsoH, torsoW * 1.2, torsoH);
    ctx.restore();
  }

  if (isTrapezoid) {
    traceTrapezoidTorsoPath(ctx, -torsoW * 0.5, -torsoH, torsoW, torsoH);
  } else {
    traceTorsoPath(ctx, -torsoW * 0.5, -torsoH, torsoW, torsoH, 28);
  }
  ctx.strokeStyle = strokeOf();
  ctx.lineWidth = lw;
  ctx.stroke();

  if (!silhouette) {
    // Cinto (guarda)
    if (hasBelt) {
      ctx.fillStyle = '#1E2A44';
      ctx.fillRect(-torsoW * 0.5 + 2, -38, torsoW - 4, 13);
    }
    // Bolso canguru frontal
    if (hasPocket) {
      roundRectPath(ctx, -18, -32, 36, 22, 6);
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 2.8;
      ctx.stroke();
    }
    // Distintivo (guarda)
    if (hasBadge) {
      roundRectPath(ctx, 18, -74, 22, 18, 4);
      ctx.fillStyle = '#F5CC38';
      ctx.fill();
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 2.5;
      ctx.stroke();
    }
  }

  // Saia opcional (personagem feminina)
  if (hasSkirt) {
    ctx.beginPath();
    ctx.moveTo(-torsoW * 0.48, -6);
    ctx.lineTo(torsoW * 0.48, -6);
    ctx.lineTo(torsoW * 0.58, 28);
    ctx.lineTo(-torsoW * 0.58, 28);
    ctx.closePath();
    ctx.fillStyle = fillOf(skirtColor);
    ctx.fill();
    ctx.strokeStyle = strokeOf();
    ctx.lineWidth = lw;
    ctx.stroke();
  }
  ctx.restore();

  // ---- 3. BRAÇOS ----
  const armLen = isStickLimb ? 66 : (isAdult ? 82 : 70);
  const armW = 22;
  const shoulderLocalY = isTrapezoid ? -torsoH + 16 : -torsoH + 22;
  const shoulderAnchorX = isTrapezoid ? torsoW * 0.30 : torsoW * 0.48;
  const waveOsc = Math.sin(localTime * 7.5) * 0.24;

  if (isStickLimb) {
    drawEditorialStickArms(ctx, {
      armPose,
      shoulderAnchorX,
      shoulderLocalY,
      armLen,
      leftArmAngle,
      rightArmAngle,
      walkArmPhase: walkState.armPhase,
      localTime,
      stroke: strokeOf(),
      lw,
      holdingBaby,
      skinColor: fillOf(skinColor),
      silhouette,
    });
  } else if (armPose === 'bothUp') {
    drawCurvedArm(ctx, -torsoW * 0.48, shoulderLocalY, -torsoW * 0.72, shoulderLocalY - 62, armW, fillOf(shirtColor), fillOf(skinColor), strokeOf(), lw);
    drawCurvedArm(ctx, torsoW * 0.48, shoulderLocalY, torsoW * 0.72, shoulderLocalY - 62, armW, fillOf(shirtColor), fillOf(skinColor), strokeOf(), lw);
  } else if (holdingBaby) {
    // Braços embalando o bebê + mantinha fofa claramente visível no colo
    drawCurvedArm(ctx, -torsoW * 0.48, shoulderLocalY, 22, shoulderLocalY + 46, armW, fillOf(shirtColor), fillOf(skinColor), strokeOf(), lw);
    drawCurvedArm(ctx, torsoW * 0.48, shoulderLocalY, -22, shoulderLocalY + 48, armW, fillOf(shirtColor), fillOf(skinColor), strokeOf(), lw);
    drawBabyBundle(ctx, 2, shoulderLocalY + 34, fillOf(skinColor), strokeOf(), lw, silhouette);
  } else if (armPose === 'handOnChest') {
    drawStraightArm(ctx, -torsoW * 0.52, shoulderLocalY, armLen, armW, leftArmAngle, fillOf(shirtColor), fillOf(skinColor), strokeOf(), lw, silhouette);
    drawCurvedArm(ctx, torsoW * 0.48, shoulderLocalY, -8, shoulderLocalY + 18, armW, fillOf(shirtColor), fillOf(skinColor), strokeOf(), lw);
  } else if (armPose === 'shadeEyes') {
    // Braço esquerdo relaxado; braço direito sombreando a testa será desenhado APÓS a cabeça!
    drawStraightArm(ctx, -torsoW * 0.52, shoulderLocalY, armLen, armW, 0.12, fillOf(shirtColor), fillOf(skinColor), strokeOf(), lw, silhouette);
  } else if (armPose === 'wave') {
    drawStraightArm(ctx, -torsoW * 0.52, shoulderLocalY, armLen, armW, leftArmAngle + walkState.armPhase * 0.2, fillOf(shirtColor), fillOf(skinColor), strokeOf(), lw, silhouette);
    drawCurvedArm(
      ctx,
      torsoW * 0.48,
      shoulderLocalY,
      torsoW * 0.78 + Math.sin(localTime * 7.5) * 10,
      shoulderLocalY - 68,
      armW,
      fillOf(shirtColor),
      fillOf(skinColor),
      strokeOf(),
      lw
    );
  } else if (armPose === 'pointUp') {
    drawStraightArm(ctx, -torsoW * 0.52, shoulderLocalY, armLen, armW, leftArmAngle, fillOf(shirtColor), fillOf(skinColor), strokeOf(), lw, silhouette);
    drawCurvedArm(ctx, torsoW * 0.48, shoulderLocalY, torsoW * 0.66, shoulderLocalY - 82, armW, fillOf(shirtColor), fillOf(skinColor), strokeOf(), lw, true);
  } else if (armPose === 'crossed') {
    drawCurvedArm(ctx, -torsoW * 0.48, shoulderLocalY, 20, shoulderLocalY + 34, armW, fillOf(shirtColor), fillOf(skinColor), strokeOf(), lw);
    drawCurvedArm(ctx, torsoW * 0.48, shoulderLocalY, -20, shoulderLocalY + 26, armW, fillOf(shirtColor), fillOf(skinColor), strokeOf(), lw);
  } else {
    drawStraightArm(ctx, -torsoW * 0.54, shoulderLocalY, armLen, armW, leftArmAngle + walkState.armPhase * 0.25, fillOf(shirtColor), fillOf(skinColor), strokeOf(), lw, silhouette);
    drawStraightArm(ctx, torsoW * 0.54, shoulderLocalY, armLen, armW, rightArmAngle - walkState.armPhase * 0.25 + (armPose === 'wave' ? waveOsc : 0), fillOf(shirtColor), fillOf(skinColor), strokeOf(), lw, silhouette);
  }

  ctx.restore(); // Fim do bloco tronco/braços

  // ---- 4. CABEÇA E ROSTO ----
  ctx.save();
  ctx.translate(0, headY + breathY * 1.15);
  // Micro-gesto natural sutil na cabeça (evita personagem "estátua" mesmo em idle)
  if (enableBreath && !silhouette) {
    const headMicroTilt = Math.sin(localTime * 1.4 + seed * 1.7) * 0.022;
    ctx.rotate(headMicroTilt);
  }

  // Cabelo traseiro auxiliar (rabo, coque ou afro)
  if (hairStyle === 'ponytail') {
    ctx.beginPath();
    ctx.ellipse(headR * 0.88, -6, 18, 28, -0.3, 0, Math.PI * 2);
    ctx.fillStyle = fillOf(hairColor);
    ctx.fill();
    ctx.strokeStyle = strokeOf();
    ctx.lineWidth = lw;
    ctx.stroke();
  } else if (hairStyle === 'bun') {
    ctx.beginPath();
    ctx.arc(0, -headR * 1.05, 22, 0, Math.PI * 2);
    ctx.fillStyle = fillOf(hairColor);
    ctx.fill();
    ctx.strokeStyle = strokeOf();
    ctx.lineWidth = lw;
    ctx.stroke();
  } else if (hairStyle === 'afroPuffs') {
    const puffs = [
      [-52, -24, 20], [-42, -46, 20], [-18, -56, 21], [10, -58, 21],
      [36, -48, 20], [50, -26, 20], [54, -2, 18], [-54, -2, 18],
    ];
    for (const [px, py, pr] of puffs) {
      ctx.beginPath();
      ctx.arc(px, py, pr, 0, Math.PI * 2);
      ctx.fillStyle = fillOf(hairColor);
      ctx.fill();
      ctx.strokeStyle = strokeOf();
      ctx.lineWidth = lw;
      ctx.stroke();
    }
  }

  // Orelhas (no modo 3/4, a orelha da frente fica mais recolhida e a de trás aparece de lado)
  const is3Q = viewAngle === 'threeQuarter';
  const faceShiftX = is3Q ? 13 : 0;
  if (!hideEars) {
    const earDirs = is3Q ? [-1] : [-1, 1];
    for (const dir of earDirs) {
      ctx.beginPath();
      ctx.arc(dir * (headR + 3), 4, 12, 0, Math.PI * 2);
      ctx.fillStyle = fillOf(skinColor);
      ctx.fill();
      ctx.strokeStyle = strokeOf();
      ctx.lineWidth = lw;
      ctx.stroke();
    }
  }

  // Forma principal da cabeça
  ctx.beginPath();
  ctx.ellipse(0, 0, headR * 1.06, headR * 0.96, 0, 0, Math.PI * 2);
  ctx.fillStyle = fillOf(skinColor);
  ctx.fill();

  if (!silhouette) {
    ctx.save();
    ctx.clip();
    const headShade = ctx.createRadialGradient(-16, -18, 12, 0, 4, headR * 1.15);
    headShade.addColorStop(0, 'rgba(255,255,255,0.08)');
    headShade.addColorStop(0.75, 'rgba(0,0,0,0)');
    headShade.addColorStop(1, 'rgba(0,0,0,0.12)');
    ctx.fillStyle = headShade;
    ctx.fillRect(-headR * 1.2, -headR * 1.2, headR * 2.4, headR * 2.4);
    ctx.restore();
  }

  ctx.beginPath();
  ctx.ellipse(0, 0, headR * 1.06, headR * 0.96, 0, 0, Math.PI * 2);
  ctx.strokeStyle = strokeOf();
  ctx.lineWidth = lw;
  ctx.stroke();

  // Cabelo frontal (quando não está coberto por capacete/boné)
  if (accessory !== 'helmet' && accessory !== 'cap') {
    drawHairFront(ctx, hairStyle, headR, fillOf(hairColor), strokeOf(), lw);
  } else if (hairStyle === 'spiky') {
    // Base sutil do cabelo sob boné/capacete
    ctx.beginPath();
    ctx.arc(0, -6, headR * 1.02, Math.PI * 1.05, Math.PI * 1.95);
    ctx.fillStyle = fillOf(hairColor);
    ctx.fill();
  }

  // ---- 5. ROSTO (somente se não for silhueta) ----
  if (!silhouette) {
    ctx.save();
    ctx.translate(faceShiftX, 0);
    // Blush nas bochechas (ultra-sutil no modo minimalFace para preservar o rosto branco-marfim)
    const blushA = minimalFace ? expr.blushAlpha * 0.35 : expr.blushAlpha;
    if (blushA > 0.01) {
      ctx.fillStyle = `rgba(226, 108, 102, ${blushA.toFixed(3)})`;
      ctx.beginPath();
      ctx.ellipse(-34, 20, 12, 6.5, 0, 0, Math.PI * 2);
      ctx.ellipse(34, 20, 12, 6.5, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    // Olhos (com olhar direcionado no modo 3/4!)
    const gazeX = is3Q ? 3.5 : 0;
    const eyeRadius = minimalFace ? 19.5 : 17;
    const eyeY = minimalFace ? 2 : -2;
    const eyeSep = minimalFace ? 23 : 22;
    drawEye(ctx, -eyeSep, eyeY, eyeRadius, effectiveEyeOpen, eyeColor, expr.pupilScale, gazeX);
    drawEye(ctx, eyeSep, eyeY, is3Q ? eyeRadius - 1.5 : eyeRadius, effectiveEyeOpen, eyeColor, expr.pupilScale, gazeX);

    // Lágrimas marejadas emocionadas opcionais
    if (tears) {
      ctx.save();
      ctx.fillStyle = 'rgba(182, 228, 255, 0.90)';
      ctx.strokeStyle = 'rgba(70, 118, 168, 0.55)';
      ctx.lineWidth = 1.6;
      for (const tx of [-26, 26]) {
        ctx.beginPath();
        ctx.ellipse(tx, 12, 6.5, 3.0, tx < 0 ? 0.25 : -0.25, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
      const dropY = 16 + ((localTime * 11) % 14);
      ctx.beginPath();
      ctx.arc(-28, dropY, 3.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // Sobrancelhas (no modo minimalFace com franja reta, só desenha em expressões fortes)
    if (!minimalFace || ['worried', 'angry', 'highShock', 'tender'].includes(expr.browStyle)) {
      drawBrows(ctx, expr.browStyle, hairColor === '#E8ECF2' ? '#7E8694' : hairColor);
    }

    // Nariz simples curvo (omitido no modo minimalFace para fidelidade à protagonista oficial)
    if (!minimalFace) {
      ctx.beginPath();
      ctx.arc(is3Q ? 3 : 0, 15, 5, 0.25 * Math.PI, 0.75 * Math.PI);
      ctx.strokeStyle = '#9C7354';
      ctx.lineWidth = 3;
      ctx.stroke();
    }

    // Bigode opcional (guarda / pai)
    if (hasMustache) {
      ctx.fillStyle = hairColor;
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(0, 22);
      ctx.quadraticCurveTo(-15, 16, -24, 26);
      ctx.quadraticCurveTo(-12, 32, 0, 26);
      ctx.quadraticCurveTo(12, 32, 24, 26);
      ctx.quadraticCurveTo(15, 16, 0, 22);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }

    // Boca
    drawMouth(ctx, mouthOverride || expr.mouth, localTime);

    // Óculos escuros (lado seco / guarda)
    if (hasSunglasses || accessory === 'sunglasses') {
      drawSunglasses(ctx);
    }
    ctx.restore();
  }

  // Acessórios de cabeça (aparecem também no contorno da silhueta!)
  if (accessory === 'cap') {
    drawCap(ctx, headR, fillOf(capColor), strokeOf(), lw);
  } else if (accessory === 'helmet') {
    drawMinerHelmet(ctx, headR, silhouette, silhouetteColor, strokeOf(), lw);
  } else if (accessory === 'headband') {
    drawHeadband(ctx, headR, silhouette, silhouetteColor, strokeOf(), lw);
  } else if (accessory === 'partyHat') {
    drawPartyHat(ctx, headR, silhouette, silhouetteColor, strokeOf(), lw);
  }

  // Gota animada de chuva/suor no rosto (ex 1)
  if (!silhouette && showSweat) {
    drawSweatDrop(ctx, headR * 0.85, -headR * 0.45, t, { timeScale, travel: 22, scale: 0.9 });
  }

  ctx.restore(); // Fim da cabeça

  // Braço direito erguido NA FRENTE da cabeça sombreando a testa/olhos do sol!
  if (armPose === 'shadeEyes') {
    ctx.save();
    ctx.translate(0, hipY + breathY);
    ctx.scale(1, breathScaleY);
    const sx = shoulderAnchorX;
    const sy = shoulderLocalY;
    const handX = is3Q ? 26 : 16;
    const handY = (headY - hipY) - headR * 0.46;
    ctx.beginPath();
    ctx.moveTo(sx, sy);
    ctx.quadraticCurveTo(sx + 38, (sy + handY) * 0.52, handX + 18, handY + 4);
    if (isStickLimb) {
      ctx.lineWidth = 7.5;
      ctx.strokeStyle = strokeOf();
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(handX + 6, handY, 11, 0, Math.PI * 2);
      ctx.fillStyle = strokeOf();
      ctx.fill();
    } else {
      ctx.lineWidth = armW + lw * 2;
      ctx.strokeStyle = strokeOf();
      ctx.stroke();
      ctx.lineWidth = armW;
      ctx.strokeStyle = fillOf(shirtColor);
      ctx.stroke();
      ctx.beginPath();
      ctx.ellipse(handX, handY, 22, 10, -0.14, 0, Math.PI * 2);
      ctx.fillStyle = fillOf(skinColor);
      ctx.fill();
      ctx.strokeStyle = strokeOf();
      ctx.lineWidth = lw;
      ctx.stroke();
    }
    ctx.restore();
  }

  ctx.restore(); // Fim do personagem
}

function traceTorsoPath(ctx, x, y, w, h, topR) {
  ctx.beginPath();
  ctx.moveTo(x, y + h);
  ctx.lineTo(x, y + topR);
  ctx.quadraticCurveTo(x, y, x + topR, y);
  ctx.lineTo(x + w - topR, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + topR);
  ctx.lineTo(x + w, y + h);
  ctx.closePath();
}

function traceTrapezoidTorsoPath(ctx, x, y, w, h) {
  const cx = x + w * 0.5;
  const topHalf = w * 0.27;
  const botHalf = w * 0.50;
  ctx.beginPath();
  ctx.moveTo(cx - topHalf, y);
  ctx.lineTo(cx + topHalf, y);
  ctx.lineTo(cx + botHalf, y + h);
  ctx.lineTo(cx - botHalf, y + h);
  ctx.closePath();
}

function drawStickLeg(ctx, cx, hipY, h, sideDir, shoeColor, strokeColor, lw) {
  ctx.save();
  ctx.strokeStyle = strokeColor;
  ctx.lineWidth = 7.5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(cx, hipY);
  ctx.lineTo(cx + sideDir * 3, hipY + h - 8);
  ctx.stroke();

  // Sapato oval pontudo cinza fiel à protagonista oficial
  const footX = cx + sideDir * 14;
  const footY = hipY + h - 4;
  ctx.beginPath();
  ctx.ellipse(footX, footY, 19, 9.5, sideDir * -0.16, 0, Math.PI * 2);
  ctx.fillStyle = shoeColor;
  ctx.fill();
  ctx.strokeStyle = strokeColor;
  ctx.lineWidth = lw;
  ctx.stroke();
  ctx.restore();
}

function drawEditorialStickArms(ctx, cfg) {
  const {
    armPose,
    shoulderAnchorX,
    shoulderLocalY,
    armLen,
    leftArmAngle,
    rightArmAngle,
    walkArmPhase,
    localTime,
    stroke,
    lw,
    holdingBaby,
    skinColor,
    silhouette,
  } = cfg;

  const drawSingleStickArm = (sx, sy, ex, ey, cpx, cpy) => {
    ctx.save();
    ctx.strokeStyle = stroke;
    ctx.lineWidth = 7.2;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(sx, sy);
    ctx.quadraticCurveTo(cpx, cpy, ex, ey);
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(ex, ey, 10.5, 0, Math.PI * 2);
    ctx.fillStyle = stroke;
    ctx.fill();
    ctx.restore();
  };

  const lx = -shoulderAnchorX;
  const rx = shoulderAnchorX;
  const sy = shoulderLocalY;

  if (armPose === 'bothUp') {
    drawSingleStickArm(lx, sy, lx - 38, sy - 54, lx - 28, sy - 16);
    drawSingleStickArm(rx, sy, rx + 38, sy - 54, rx + 28, sy - 16);
  } else if (holdingBaby) {
    drawSingleStickArm(lx, sy, 14, sy + 42, lx - 14, sy + 36);
    drawSingleStickArm(rx, sy, -14, sy + 44, rx + 14, sy + 36);
    drawBabyBundle(ctx, 2, sy + 32, skinColor, stroke, lw, silhouette);
  } else if (armPose === 'handOnChest') {
    drawSingleStickArm(lx, sy, lx - 24, sy + armLen * 0.9, lx - 20, sy + armLen * 0.4);
    drawSingleStickArm(rx, sy, -4, sy + 20, rx + 22, sy + 24);
  } else if (armPose === 'shadeEyes') {
    drawSingleStickArm(lx, sy, lx - 22, sy + armLen * 0.88, lx - 18, sy + armLen * 0.4);
  } else if (armPose === 'wave') {
    const waveX = rx + 44 + Math.sin(localTime * 7.5) * 9;
    drawSingleStickArm(lx, sy, lx - 24, sy + armLen * 0.9, lx - 18, sy + armLen * 0.4);
    drawSingleStickArm(rx, sy, waveX, sy - 52, rx + 34, sy - 10);
  } else if (armPose === 'pointUp') {
    drawSingleStickArm(lx, sy, lx - 24, sy + armLen * 0.9, lx - 18, sy + armLen * 0.4);
    drawSingleStickArm(rx, sy, rx + 32, sy - 64, rx + 26, sy - 20);
  } else if (armPose === 'crossed') {
    drawSingleStickArm(lx, sy, 16, sy + 32, lx - 16, sy + 28);
    drawSingleStickArm(rx, sy, -16, sy + 26, rx + 16, sy + 28);
  } else {
    const lSwing = leftArmAngle + walkArmPhase * 0.25;
    const rSwing = rightArmAngle - walkArmPhase * 0.25;
    const lex = lx - 22 - Math.sin(lSwing) * 26;
    const ley = sy + Math.cos(lSwing) * armLen;
    const rex = rx + 22 + Math.sin(rSwing) * 26;
    const rey = sy + Math.cos(rSwing) * armLen;
    drawSingleStickArm(lx, sy, lex, ley, (lx + lex) * 0.5 - 8, (sy + ley) * 0.5 - 4);
    drawSingleStickArm(rx, sy, rex, rey, (rx + rex) * 0.5 + 8, (sy + rey) * 0.5 - 4);
  }
}

function drawRedBangsBack(ctx, headY, headR, fill, stroke, lw, silhouette) {
  ctx.save();
  ctx.translate(0, headY);
  // Manto traseiro comprido com pontas em bico/camadas fiel à protagonista oficial
  ctx.beginPath();
  ctx.moveTo(-headR * 1.18, -headR * 0.52);
  ctx.quadraticCurveTo(-headR * 1.38, headR * 0.42, -headR * 1.10, headR * 1.56);
  ctx.lineTo(-headR * 0.80, headR * 1.92);
  ctx.lineTo(-headR * 0.68, headR * 1.58);
  ctx.lineTo(0, headR * 1.98);
  ctx.lineTo(headR * 0.68, headR * 1.58);
  ctx.lineTo(headR * 0.82, headR * 1.88);
  ctx.lineTo(headR * 1.08, headR * 1.48);
  ctx.quadraticCurveTo(headR * 1.34, headR * 0.42, headR * 1.18, -headR * 0.52);
  ctx.quadraticCurveTo(headR * 0.72, -headR * 1.32, 0, -headR * 1.28);
  ctx.quadraticCurveTo(-headR * 0.72, -headR * 1.32, -headR * 1.18, -headR * 0.52);
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();

  if (!silhouette) {
    ctx.save();
    ctx.clip();
    // Sombreamento soft-cel sutil na camada traseira para dar profundidade atrás do tronco
    const backShade = ctx.createLinearGradient(0, -headR, 0, headR * 2.0);
    backShade.addColorStop(0, 'rgba(0,0,0,0.02)');
    backShade.addColorStop(0.55, 'rgba(70,18,4,0.16)');
    backShade.addColorStop(1, 'rgba(55,12,2,0.28)');
    ctx.fillStyle = backShade;
    ctx.fillRect(-headR * 1.5, -headR * 1.4, headR * 3.0, headR * 3.5);
    ctx.restore();
  }

  ctx.strokeStyle = stroke;
  ctx.lineWidth = lw;
  ctx.stroke();
  ctx.restore();
}

function drawLeg(ctx, cx, hipY, w, h, pantsColor, shoeColor, strokeColor, lw) {
  ctx.fillStyle = pantsColor;
  ctx.strokeStyle = strokeColor;
  ctx.lineWidth = lw;
  ctx.fillRect(cx - w * 0.5, hipY, w, h);
  ctx.strokeRect(cx - w * 0.5, hipY, w, h);

  // Sapato/tênis em semicírculo achatado
  ctx.beginPath();
  ctx.arc(cx, hipY + h, w * 0.72, Math.PI, 0);
  ctx.closePath();
  ctx.fillStyle = shoeColor;
  ctx.fill();
  ctx.stroke();
}

function drawStraightArm(ctx, sx, sy, len, w, angle, sleeveColor, skinColor, strokeColor, lw, silhouette) {
  ctx.save();
  ctx.translate(sx, sy);
  ctx.rotate(angle);

  roundRectPath(ctx, -w * 0.5, -8, w, len, w * 0.5);
  ctx.fillStyle = sleeveColor;
  ctx.fill();
  ctx.strokeStyle = strokeColor;
  ctx.lineWidth = lw;
  ctx.stroke();

  // Mão circular
  ctx.beginPath();
  ctx.arc(0, len - 4, w * 0.56, 0, Math.PI * 2);
  ctx.fillStyle = skinColor;
  ctx.fill();
  ctx.stroke();

  if (!silhouette) {
    ctx.beginPath();
    ctx.arc(3, len - 3, 4, -0.5, 1.2);
    ctx.strokeStyle = '#9E7454';
    ctx.lineWidth = 2;
    ctx.stroke();
  }
  ctx.restore();
}

function drawCurvedArm(ctx, sx, sy, ex, ey, w, sleeveColor, skinColor, strokeColor, lw, fingerUp = false) {
  const cpx = (sx + ex) * 0.5 + (ex > sx ? 24 : -24);
  const cpy = Math.max(sy, ey) + 12;

  ctx.save();
  ctx.lineCap = 'round';
  // Contorno externo grosso
  ctx.beginPath();
  ctx.moveTo(sx, sy);
  ctx.quadraticCurveTo(cpx, cpy, ex, ey);
  ctx.strokeStyle = strokeColor;
  ctx.lineWidth = w + lw * 2;
  ctx.stroke();

  // Preenchimento interno da manga
  ctx.strokeStyle = sleeveColor;
  ctx.lineWidth = w;
  ctx.stroke();

  // Mão na ponta
  ctx.beginPath();
  ctx.arc(ex, ey, w * 0.58, 0, Math.PI * 2);
  ctx.fillStyle = skinColor;
  ctx.fill();
  ctx.strokeStyle = strokeColor;
  ctx.lineWidth = lw;
  ctx.stroke();

  if (fingerUp) {
    roundRectPath(ctx, ex - 6, ey - 26, 12, 24, 6);
    ctx.fillStyle = skinColor;
    ctx.fill();
    ctx.stroke();
  }
  ctx.restore();
}

function drawEye(ctx, x, y, r, openAmount, irisColor, pupilScale, gazeX = 0) {
  ctx.save();
  ctx.translate(x, y);

  if (openAmount <= 0.12) {
    // Piscada / olho fechado em arco limpo
    ctx.beginPath();
    ctx.arc(0, 2, r * 0.72, 0.12 * Math.PI, 0.88 * Math.PI);
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 3.4;
    ctx.stroke();
    ctx.restore();
    return;
  }

  ctx.scale(1, Math.min(1.08, openAmount));

  // Esclera branca
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, Math.PI * 2);
  ctx.fillStyle = '#FFFFFF';
  ctx.fill();
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 3.2;
  ctx.stroke();

  // Íris 2 tons (com leve deslocamento de olhar em 3/4)
  const irisR = r * 0.62 * pupilScale;
  ctx.beginPath();
  ctx.arc(gazeX, 1, irisR, 0, Math.PI * 2);
  ctx.fillStyle = irisColor;
  ctx.fill();

  // Pupila escura
  ctx.beginPath();
  ctx.arc(gazeX, 1, irisR * 0.52, 0, Math.PI * 2);
  ctx.fillStyle = '#1B202B';
  ctx.fill();

  // 2 brilhos especulares (assinatura dos 3 vídeos!)
  ctx.fillStyle = '#FFFFFF';
  ctx.beginPath();
  ctx.arc(gazeX - irisR * 0.36, -irisR * 0.36, irisR * 0.32, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(gazeX + irisR * 0.34, irisR * 0.34, irisR * 0.16, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

function drawBrows(ctx, style, color) {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';

  for (const dir of [-1, 1]) {
    ctx.beginPath();
    const x0 = dir * 10;
    const x1 = dir * 36;
    if (style === 'worried') {
      ctx.moveTo(x0, -25);
      ctx.quadraticCurveTo(dir * 23, -27, x1, -19);
    } else if (style === 'tender') {
      // Sobrancelha suave e emocionada (interior levemente elevado, arco delicado)
      ctx.moveTo(x0, -28);
      ctx.quadraticCurveTo(dir * 22, -26, x1, -21);
    } else if (style === 'angry') {
      ctx.moveTo(x0, -18);
      ctx.quadraticCurveTo(dir * 23, -24, x1, -27);
    } else if (style === 'highShock') {
      ctx.moveTo(x0, -30);
      ctx.quadraticCurveTo(dir * 23, -36, x1, -27);
    } else if (style === 'raised') {
      ctx.moveTo(x0, -27);
      ctx.quadraticCurveTo(dir * 23, -32, x1, -25);
    } else {
      ctx.moveTo(x0, -24);
      ctx.quadraticCurveTo(dir * 23, -27, x1, -24);
    }
    ctx.stroke();
  }
  ctx.restore();
}

function drawMouth(ctx, type, localTime) {
  ctx.save();
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 3.2;
  ctx.lineCap = 'round';

  if (type === 'wavy') {
    ctx.beginPath();
    ctx.moveTo(-14, 31);
    ctx.quadraticCurveTo(-7, 25, 0, 31);
    ctx.quadraticCurveTo(7, 37, 14, 31);
    ctx.stroke();
  } else if (type === 'openSmile') {
    ctx.beginPath();
    ctx.arc(0, 26, 15, 0, Math.PI);
    ctx.closePath();
    ctx.fillStyle = '#6D1D24';
    ctx.fill();
    ctx.save();
    ctx.clip();
    ctx.fillStyle = '#E87C86';
    ctx.beginPath();
    ctx.ellipse(0, 39, 11, 7, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    ctx.stroke();
  } else if (type === 'openO') {
    ctx.beginPath();
    ctx.ellipse(0, 31, 9, 13, 0, 0, Math.PI * 2);
    ctx.fillStyle = '#6D1D24';
    ctx.fill();
    ctx.stroke();
  } else if (type === 'frown') {
    ctx.beginPath();
    ctx.arc(0, 38, 12, Math.PI * 1.15, Math.PI * 1.85);
    ctx.stroke();
  } else if (type === 'whistle') {
    roundRectPath(ctx, -10, 26, 20, 12, 5);
    ctx.fillStyle = '#D5DCE6';
    ctx.fill();
    ctx.stroke();
    // Risquinhos brancos de som do apito
    const pulse = 0.65 + 0.35 * Math.sin(localTime * 16);
    ctx.strokeStyle = `rgba(255,255,255,${pulse.toFixed(2)})`;
    ctx.lineWidth = 2.6;
    for (let i = 0; i < 2; i++) {
      ctx.beginPath();
      ctx.arc(16 + i * 7, 32, 6 + i * 3, -0.7, 0.7);
      ctx.stroke();
    }
  } else if (type === 'tenderSmile') {
    ctx.beginPath();
    ctx.arc(0, 26, 10, 0.22 * Math.PI, 0.78 * Math.PI);
    ctx.stroke();
  } else if (type === 'speaking') {
    const open = 4.5 + Math.abs(Math.sin(localTime * 16)) * 5.5;
    ctx.beginPath();
    ctx.ellipse(0, 30, 9.5, open, 0, 0, Math.PI * 2);
    ctx.fillStyle = '#6D1D24';
    ctx.fill();
    ctx.stroke();
  } else if (type === 'smallCalm') {
    ctx.beginPath();
    ctx.moveTo(-7, 31);
    ctx.lineTo(7, 31);
    ctx.stroke();
  } else {
    // slightSmile
    ctx.beginPath();
    ctx.arc(0, 25, 11, 0.18 * Math.PI, 0.82 * Math.PI);
    ctx.stroke();
  }
  ctx.restore();
}

function drawHairFront(ctx, style, headR, fill, stroke, lw) {
  ctx.save();
  ctx.fillStyle = fill;
  ctx.strokeStyle = stroke;
  ctx.lineWidth = lw;

  if (style === 'spiky') {
    ctx.beginPath();
    ctx.moveTo(-headR * 1.02, -8);
    ctx.quadraticCurveTo(-headR * 0.96, -headR * 0.92, -16, -headR * 0.92);
    ctx.lineTo(-4, -headR * 1.38);
    ctx.lineTo(8, -headR * 1.04);
    ctx.lineTo(24, -headR * 1.32);
    ctx.lineTo(25, -headR * 0.90);
    ctx.quadraticCurveTo(headR * 0.96, -headR * 0.85, headR * 1.02, -8);
    ctx.quadraticCurveTo(headR * 0.55, -headR * 0.58, 0, -headR * 0.62);
    ctx.quadraticCurveTo(-headR * 0.55, -headR * 0.58, -headR * 1.02, -8);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else if (style === 'baldSides') {
    for (const dir of [-1, 1]) {
      ctx.beginPath();
      ctx.ellipse(dir * (headR * 0.95), -14, 13, 18, dir * 0.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
  } else if (style === 'redBangsLong') {
    // Franja reta cheia com abertura central em "V" invertido + 2 risquinhos sutis + mechas laterais
    ctx.beginPath();
    ctx.moveTo(-headR * 1.18, -headR * 0.24);
    ctx.quadraticCurveTo(-headR * 1.20, -headR * 1.28, 0, -headR * 1.26);
    ctx.quadraticCurveTo(headR * 1.20, -headR * 1.28, headR * 1.18, -headR * 0.24);
    ctx.lineTo(headR * 0.13, -headR * 0.24);
    ctx.lineTo(headR * 0.02, -headR * 0.58);
    ctx.lineTo(-headR * 0.06, -headR * 0.24);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Dois risquinhos verticais sutis na franja (assinatura da referência oficial)
    ctx.beginPath();
    ctx.moveTo(-headR * 0.56, -headR * 0.24);
    ctx.lineTo(-headR * 0.50, -headR * 0.54);
    ctx.moveTo(headR * 0.54, -headR * 0.24);
    ctx.lineTo(headR * 0.48, -headR * 0.52);
    ctx.stroke();

    // Mechas finas frontais emoldurando suavemente os lados do rosto
    for (const dir of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(dir * headR * 0.96, -headR * 0.24);
      ctx.quadraticCurveTo(dir * headR * 1.10, headR * 0.34, dir * headR * 0.90, headR * 0.96);
      ctx.quadraticCurveTo(dir * headR * 0.84, headR * 0.34, dir * headR * 0.80, -headR * 0.24);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }
  } else {
    // short / ponytail / bun / afroPuffs cap
    ctx.beginPath();
    ctx.moveTo(-headR * 1.01, -10);
    ctx.quadraticCurveTo(-headR * 0.92, -headR * 1.02, 0, -headR * 0.98);
    ctx.quadraticCurveTo(headR * 0.92, -headR * 1.02, headR * 1.01, -10);
    ctx.quadraticCurveTo(headR * 0.45, -headR * 0.56, 0, -headR * 0.62);
    ctx.quadraticCurveTo(-headR * 0.45, -headR * 0.56, -headR * 1.01, -10);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }
  ctx.restore();
}

function drawSunglasses(ctx) {
  ctx.save();
  ctx.fillStyle = '#1E222B';
  ctx.strokeStyle = '#12151B';
  ctx.lineWidth = 3;
  // Ponte
  ctx.fillRect(-10, -10, 20, 6);
  // Lente esquerda e direita
  roundRectPath(ctx, -46, -15, 38, 22, 6);
  ctx.fill();
  ctx.stroke();
  roundRectPath(ctx, 8, -15, 38, 22, 6);
  ctx.fill();
  ctx.stroke();
  // Reflexo diagonal sutil nas lentes
  ctx.strokeStyle = 'rgba(255,255,255,0.22)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(-38, 3);
  ctx.lineTo(-26, -11);
  ctx.moveTo(16, 3);
  ctx.lineTo(28, -11);
  ctx.stroke();
  ctx.restore();
}

function drawCap(ctx, headR, fill, stroke, lw) {
  ctx.save();
  ctx.fillStyle = fill;
  ctx.strokeStyle = stroke;
  ctx.lineWidth = lw;
  ctx.beginPath();
  ctx.arc(0, -16, headR * 1.0, Math.PI, 0);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  // Aba lateral longa (igual ao guarda de ex 1)
  roundRectPath(ctx, -headR * 1.04, -22, headR * 2.45, 11, 5);
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}

function drawMinerHelmet(ctx, headR, silhouette, silhouetteColor, stroke, lw) {
  ctx.save();
  const yellow = silhouette ? silhouetteColor : '#F5C938';
  ctx.fillStyle = yellow;
  ctx.strokeStyle = stroke;
  ctx.lineWidth = lw;

  // Cúpula
  ctx.beginPath();
  ctx.arc(0, -18, headR * 0.98, Math.PI, 0);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Aba
  roundRectPath(ctx, -headR * 1.12, -23, headR * 2.24, 12, 6);
  ctx.fill();
  ctx.stroke();

  // Lanterna frontal
  if (!silhouette) {
    roundRectPath(ctx, -14, -50, 28, 22, 6);
    ctx.fillStyle = '#4B5364';
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(0, -39, 7, 0, Math.PI * 2);
    ctx.fillStyle = '#FFF7C2';
    ctx.fill();
    ctx.stroke();
  }
  ctx.restore();
}

function drawHeadband(ctx, headR, silhouette, silhouetteColor, stroke, lw) {
  ctx.save();
  const red = silhouette ? silhouetteColor : '#E24C3B';
  ctx.fillStyle = red;
  ctx.strokeStyle = stroke;
  ctx.lineWidth = lw;
  roundRectPath(ctx, -headR * 1.02, -36, headR * 2.04, 16, 6);
  ctx.fill();
  ctx.stroke();
  // Pontinha da faixa atrás
  ctx.beginPath();
  ctx.moveTo(headR * 0.98, -32);
  ctx.lineTo(headR * 1.32, -22);
  ctx.lineTo(headR * 1.24, -12);
  ctx.lineTo(headR * 0.96, -22);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  if (!silhouette) {
    roundRectPath(ctx, -10, -35, 20, 14, 3);
    ctx.fillStyle = '#FFFFFF';
    ctx.fill();
    ctx.stroke();
  }
  ctx.restore();
}

function drawPartyHat(ctx, headR, silhouette, silhouetteColor, stroke, lw) {
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(-26, -headR * 0.85);
  ctx.lineTo(0, -headR * 1.65);
  ctx.lineTo(26, -headR * 0.85);
  ctx.closePath();
  ctx.fillStyle = silhouette ? silhouetteColor : '#F5C938';
  ctx.fill();
  ctx.strokeStyle = stroke;
  ctx.lineWidth = lw;
  ctx.stroke();
  ctx.restore();
}

function drawBabyBundle(ctx, x, y, skinColor, strokeColor, lw, silhouette) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(-0.12);
  // Mantinha fofa azul-bebê/creme bem legível contra a blusa
  ctx.beginPath();
  ctx.ellipse(4, 6, 44, 24, 0, 0, Math.PI * 2);
  ctx.fillStyle = silhouette ? strokeColor : '#FFF1C9';
  ctx.fill();
  ctx.strokeStyle = strokeColor;
  ctx.lineWidth = lw * 0.9;
  ctx.stroke();

  // Dobra da mantinha
  if (!silhouette) {
    ctx.strokeStyle = '#E0C78B';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.arc(8, 8, 22, -0.4, 1.3);
    ctx.stroke();
  }

  // Cabecinha do bebê dormindo
  ctx.beginPath();
  ctx.arc(-20, -2, 19, 0, Math.PI * 2);
  ctx.fillStyle = skinColor;
  ctx.fill();
  ctx.strokeStyle = strokeColor;
  ctx.lineWidth = lw * 0.9;
  ctx.stroke();

  // Touquinha pequena
  ctx.beginPath();
  ctx.arc(-20, -4, 19, Math.PI * 0.95, Math.PI * 1.95);
  ctx.fillStyle = silhouette ? strokeColor : '#B8E0F7';
  ctx.fill();
  ctx.stroke();

  if (!silhouette) {
    // Olhinhos fechados serenos + bochechinhas
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.arc(-26, -1, 3.6, 0.15 * Math.PI, 0.85 * Math.PI);
    ctx.moveTo(-12, -1);
    ctx.arc(-14, -1, 3.6, 0.15 * Math.PI, 0.85 * Math.PI);
    ctx.stroke();
    ctx.fillStyle = 'rgba(232, 118, 118, 0.50)';
    ctx.beginPath();
    ctx.arc(-28, 5, 3.5, 0, Math.PI * 2);
    ctx.arc(-12, 5, 3.5, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}
