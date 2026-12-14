/**
 * projects/rua-das-palmeiras-parte-2/storyboard.js
 * "A Sombra de Meia Velocidade (Parte 2)" — Revisão Cinematográfica Completa.
 *
 * Correções de direção de arte implementadas:
 * 1. Sol cinematográfico limpo (drawCinematicSun) — zero sol cartoon com óculos.
 * 2. Insertos dedicados e desenhados sob medida (cinematic-inserts.js):
 *    - 03_watch_near_freeze: braço entrando da diagonal inferior-esquerda sobre rua desfocada
 *    - 04_clock_to_sky_strobe: torre arquitetônica real de alvenaria ancorada no chão -> zoom-out contínuo
 *    - 07_heavy_effort: Seu Antônio realmente sentado em 3/4 + close dedicado das mãos tremendo no alumínio
 *    - 08_split_weeks: painel superior com sapato de perfil deslizando 1 cm no concreto azul
 *    - 09_ultrasound_falls: mão em escala real soltando o ultrassom sobre a lona listrada em 1º plano
 *    - 11_step_out: close baixo lateral no asfalto/calçada com sapato de perfil cruzando azul -> amarelo
 * 3. Encenação real 3/4 (viewAngle: 'threeQuarter', armPose: 'shadeEyes', frente a frente no final).
 * 4. Closes reais com DoF forte (bgBlurPx: 11–13) e expressão suave/marejada (tenderEmotional).
 * 5. Top-Down Timelapse real com rastros longos de farol/lanterna e pedestres borrados.
 */

import { sampleCurve, shakeDecay } from '../../engine/core/easing.js';
import { resolveEntityTime, anticipateTime } from '../../engine/core/timeline.js';
import { Camera2D } from '../../engine/core/camera2d.js';
import { composeThreeLayers, drawSecondaryLife } from '../../engine/core/composition.js';
import { drawLampCone, drawSunRays, drawSplitGrid, roundRectPath } from '../../engine/postfx/masks-and-lights.js';
import { drawCharacter } from '../../library/characters/rig-base.js';
import { CHARACTER_PRESETS } from '../../library/characters/presets/core-cast.js';
import { drawStreetTopDown } from '../../library/environments/street-topdown.js';
import { drawStreetModern } from '../../library/environments/street-modern.js';
import {
  drawBeachChair,
  drawShadowRuleSign,
} from '../../library/props/story-props.js';
import {
  drawSpeedStreaks2D,
  drawTimelapseTree,
  drawFlyingCalendars,
} from '../../library/props/timelapse-fx.js';
import { drawCinematicSun } from '../../library/props/core-props.js';
import {
  drawSideStepShoeInsert,
  drawSeatedAntonioInChair,
  drawTremblingHandsOnArmrest,
  drawWatchDiagonalInsert,
  drawRealClockTower,
  drawUltrasoundDropClose,
  drawTopDownMotionTrails,
  drawStandingUpAntonioSequence,
  drawProfileEncounterAntonio,
  drawProfileEncounterGranddaughter,
} from '../../library/props/cinematic-inserts.js';

const OUTLINE = '#262930';

// Continuidade exata da Parte 1 (mesmo Seu Antônio!)
const SEU_ANTONIO = {
  ...CHARACTER_PRESETS.dryResident,
  id: 'seuAntonio',
  bodyType: 'adult',
  skinColor: '#EBC29E',
  hairColor: '#E5E9F0',
  eyeColor: '#4A6E94',
  shirtColor: '#EDE7DA',
  pantsColor: '#5B6475',
  shoeColor: '#3A3E4A',
  hairStyle: 'baldSides',
  accessory: 'none',
  hasSunglasses: false,
  hasPocket: true,
};

const NETA_ADULTA = {
  ...CHARACTER_PRESETS.granddaughter,
};

const VIZINHO_A = {
  ...CHARACTER_PRESETS.bestFriend,
  shirtColor: '#4C8AD6',
  pantsColor: '#2E3A4D',
};

const VIZINHO_B = {
  ...CHARACTER_PRESETS.girl,
  shirtColor: '#E88A4B',
  shirtPattern: 'solid',
};

function lerpHex(hexA, hexB, u) {
  const t = Math.max(0, Math.min(1, u));
  const a = parseInt(hexA.slice(1), 16);
  const b = parseInt(hexB.slice(1), 16);
  const r = Math.round(((a >> 16) & 255) * (1 - t) + ((b >> 16) & 255) * t);
  const g = Math.round(((a >> 8) & 255) * (1 - t) + ((b >> 8) & 255) * t);
  const bl = Math.round((a & 255) * (1 - t) + (b & 255) * t);
  return `rgb(${r},${g},${bl})`;
}

/**
 * Cenário povoado da Rua das Palmeiras clássica (Ano 0) com overscan seguro,
 * sol cinematográfico limpo (sem carinha/óculos), torre arquitetônica real de relógio opcional,
 * casas detalhadas, prédios, palmeiras, placa no poste, poste de luz e sombra rígida.
 */
function drawPopulatedOldStreet(ctx, W, H, t, opts = {}) {
  const {
    splitX = W * 0.48,
    fullDark = false,
    strobeNight = 0,
    sunset = 0,
    timeScale = 1.0,
    showClockTower = false,
    clockSpinT = 0,
    showOldSign = true,
  } = opts;

  const { localTime } = resolveEntityTime(t, timeScale);
  const horizonY = H * 0.65;
  const sidewalkY = H * 0.76;
  const roadY = H * 0.86;
  const darkFactor = fullDark ? 1 : strobeNight;

  ctx.save();
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  // ---- 1. CÉU COM OVERSCAN ----
  const sky = ctx.createLinearGradient(0, -200, 0, horizonY);
  if (darkFactor > 0.01) {
    sky.addColorStop(0, lerpHex('#8AC8EB', '#131D38', darkFactor));
    sky.addColorStop(1, lerpHex('#F6ECCB', '#253660', darkFactor));
  } else if (sunset > 0.01) {
    sky.addColorStop(0, lerpHex('#8AC8EB', '#29224E', sunset));
    sky.addColorStop(0.55, lerpHex('#C8E6F2', '#B55B54', sunset));
    sky.addColorStop(1, lerpHex('#FAF1CE', '#F29D4B', sunset));
  } else {
    sky.addColorStop(0, '#8AC8EB');
    sky.addColorStop(1, '#F6ECCB');
  }
  ctx.fillStyle = sky;
  ctx.fillRect(-300, -200, W + 600, horizonY + 200);

  // Sol cinematográfico limpo (dia/pôr do sol) ou Lua + estrelas (noite)
  if (darkFactor > 0.55) {
    ctx.fillStyle = '#F7F0C6';
    ctx.beginPath();
    ctx.arc(W * 0.78, H * 0.13, 36, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,250,220,0.75)';
    for (const [sx, sy] of [[80, 95], [210, 145], [340, 82], [490, 128], [620, 88]]) {
      ctx.beginPath();
      ctx.arc(sx, sy, 2.5, 0, Math.PI * 2);
      ctx.fill();
    }
  } else {
    drawCinematicSun(ctx, W * 0.18, H * (0.14 + sunset * 0.30), t, {
      timeScale,
      radius: 46,
      glowRadius: 155,
      warmth: sunset,
    });
  }

  // Nuvens em movimento contínuo
  const drift = ((localTime * 22) % (W + 300)) - 150;
  ctx.fillStyle = darkFactor > 0.5 ? 'rgba(65, 82, 128, 0.72)' : 'rgba(255, 255, 255, 0.90)';
  for (const [ox, cy, sc] of [[0, 190, 0.9], [360, 235, 0.78]]) {
    const cx = ((ox + drift) % (W + 300) + (W + 300)) % (W + 300) - 150;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(sc, sc);
    ctx.beginPath();
    ctx.arc(-28, 8, 22, 0, Math.PI * 2);
    ctx.arc(0, -5, 32, 0, Math.PI * 2);
    ctx.arc(32, 8, 24, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // Prédios ao fundo à direita (projetam a sombra!)
  const bColor = lerpHex('#73829C', '#1D2847', Math.max(darkFactor, sunset * 0.6));
  const bWin = darkFactor > 0.5 ? '#F4D574' : '#C9E1F2';
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 3.5;
  const rightBuildings = showClockTower
    ? [[W * 0.66, horizonY - 360, 130, 360], [W * 0.82, horizonY - 450, 190, 450]]
    : [[W * 0.58, horizonY - 380, 150, 380], [W * 0.78, horizonY - 460, 210, 460]];

  for (const [bx, by, bw, bh] of rightBuildings) {
    ctx.fillStyle = bColor;
    ctx.fillRect(bx, by, bw, bh);
    ctx.strokeRect(bx, by, bw, bh);
    ctx.fillStyle = bWin;
    for (let wy = by + 28; wy < horizonY - 40; wy += 52) {
      for (let wx = bx + 20; wx < bx + bw - 34; wx += 44) {
        ctx.fillRect(wx, wy, 26, 30);
        ctx.strokeRect(wx, wy, 26, 30);
      }
    }
  }

  // Casas detalhadas à esquerda
  const houseX = -30;
  const houseW = showClockTower ? 250 : 290;
  const houseH = 198;
  ctx.fillStyle = lerpHex('#F8DFC6', '#384461', darkFactor);
  ctx.fillRect(houseX, horizonY - houseH, houseW, houseH);
  ctx.strokeRect(houseX, horizonY - houseH, houseW, houseH);
  ctx.fillStyle = lerpHex('#D97254', '#26304A', darkFactor);
  ctx.beginPath();
  ctx.moveTo(houseX - 16, horizonY - houseH);
  ctx.lineTo(houseX + houseW * 0.5, horizonY - houseH - 88);
  ctx.lineTo(houseX + houseW + 16, horizonY - houseH);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Janelas + porta + cerquinha branca
  ctx.fillStyle = darkFactor > 0.5 ? '#F7DA72' : '#BFE6F7';
  ctx.fillRect(houseX + 42, horizonY - 140, 74, 64);
  ctx.strokeRect(houseX + 42, horizonY - 140, 74, 64);
  ctx.fillStyle = '#7A543E';
  ctx.fillRect(houseX + 150, horizonY - 118, 60, 118);
  ctx.strokeRect(houseX + 150, horizonY - 118, 60, 118);
  ctx.fillStyle = darkFactor > 0.5 ? '#8D99B2' : '#FFFFFF';
  for (let fx = -20; fx < houseX + houseW; fx += 22) {
    ctx.fillRect(fx, horizonY - 30, 12, 30);
    ctx.strokeRect(fx, horizonY - 30, 12, 30);
  }

  // Torre arquitetônica REAL do relógio da praça apoiada no chão (sem nada obstruindo o mostrador!)
  if (showClockTower) {
    drawRealClockTower(ctx, W * 0.50, horizonY + 12, 0.86, clockSpinT, { darkFactor });
  }

  // Palmeiras características (afasta a central quando a torre do relógio está presente!)
  drawPalm(ctx, showClockTower ? W * 0.25 : W * 0.40, horizonY + 18, 0.92, localTime);
  drawPalm(ctx, W * 0.03, horizonY + 22, 0.80, localTime + 1.5);
  drawPalm(ctx, W * 0.92, horizonY + 22, 0.88, localTime + 0.7);

  // Gramado
  ctx.fillStyle = lerpHex('#7BC146', '#2B4248', darkFactor);
  ctx.fillRect(-300, horizonY, W + 600, sidewalkY - horizonY);

  // Calçada pavimentada
  ctx.fillStyle = lerpHex('#E6DCC8', '#667185', darkFactor);
  ctx.fillRect(-300, sidewalkY, W + 600, roadY - sidewalkY);
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.moveTo(-300, sidewalkY); ctx.lineTo(W + 300, sidewalkY);
  ctx.moveTo(-300, roadY); ctx.lineTo(W + 300, roadY);
  ctx.stroke();

  ctx.strokeStyle = 'rgba(38,41,48,0.20)';
  ctx.lineWidth = 2.4;
  for (let gx = -240; gx < W + 280; gx += 86) {
    ctx.beginPath();
    ctx.moveTo(gx, sidewalkY);
    ctx.lineTo(gx - 22, roadY);
    ctx.stroke();
  }

  // Placa clássica de aviso no poste
  if (showOldSign) {
    drawShadowRuleSign(ctx, W * 0.30, sidewalkY - 172, 0.34, 1.0);
  }

  // Asfalto + faixa
  ctx.fillStyle = lerpHex('#4E5563', '#262D3E', darkFactor);
  ctx.fillRect(-300, roadY, W + 600, H - roadY + 240);
  ctx.fillStyle = darkFactor > 0.5 ? '#7B8296' : '#F2CA44';
  for (let rx = -220; rx < W + 260; rx += 92) {
    roundRectPath(ctx, rx, roadY + 62, 48, 9, 4);
    ctx.fill();
  }

  // Poste de luz na calçada
  const px = W * 0.19;
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.moveTo(px, sidewalkY + 4);
  ctx.lineTo(px, sidewalkY - 350);
  ctx.lineTo(px + 54, sidewalkY - 350);
  ctx.stroke();
  if (darkFactor > 0.45) {
    drawLampCone(ctx, px + 54, sidewalkY - 342, {
      topRadius: 16,
      bottomWidth: 270,
      length: 375,
      color: '210, 232, 255',
      alpha: 0.20 * darkFactor,
    });
  }

  // Divisão rígida Sol Amarelo (esq) vs. Sombra Azul (dir)
  if (!fullDark) {
    if (splitX > -300 && darkFactor < 0.85) {
      ctx.fillStyle = `rgba(255, 224, 102, ${(0.16 * (1 - darkFactor)).toFixed(3)})`;
      ctx.fillRect(-300, -200, splitX + 300, H + 420);
    }
    if (splitX < W + 300) {
      ctx.fillStyle = 'rgba(16, 38, 94, 0.54)';
      ctx.fillRect(splitX, -200, W + 300 - splitX, H + 420);
      ctx.strokeStyle = 'rgba(255, 245, 195, 0.52)';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(splitX, -200);
      ctx.lineTo(splitX, H + 220);
      ctx.stroke();
    }
  } else {
    ctx.fillStyle = 'rgba(12, 26, 62, 0.34)';
    ctx.fillRect(-300, -200, W + 600, H + 420);
  }

  ctx.restore();
}

function drawPalm(ctx, x, groundY, scale, localTime) {
  const sway = Math.sin(localTime * 1.3 + x) * 0.04;
  ctx.save();
  ctx.translate(x, groundY);
  ctx.scale(scale, scale);
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 22;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.quadraticCurveTo(14, -95, 26, -195);
  ctx.stroke();
  ctx.strokeStyle = '#B87B4B';
  ctx.lineWidth = 14;
  ctx.stroke();
  ctx.translate(26, -195);
  ctx.rotate(sway);
  for (const a of [-2.7, -2.0, -1.2, -0.4, 0.35]) {
    ctx.save();
    ctx.rotate(a);
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(46, -24, 94, 16);
    ctx.quadraticCurveTo(42, -2, 0, 8);
    ctx.closePath();
    ctx.fillStyle = '#4CA64C';
    ctx.fill();
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.restore();
  }
  ctx.restore();
}

/**
 * Silhuetas sutis de folhagem no 1º plano (camada 3 com paralaxe 1.24).
 */
function drawForegroundFramingLeaves(ctx, W, H, t, { dark = false, timeScale = 1.0 } = {}) {
  const { localTime } = resolveEntityTime(t, timeScale);
  const sway = Math.sin(localTime * 1.5) * 10;
  ctx.save();
  ctx.fillStyle = dark ? 'rgba(12, 20, 44, 0.65)' : 'rgba(34, 84, 46, 0.55)';
  ctx.beginPath();
  ctx.ellipse(-24 + sway, 46, 120, 42, 0.35, 0, Math.PI * 2);
  ctx.ellipse(W + 18 - sway, 68, 115, 38, -0.32, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

export function createStoryboard({ width: W = 720, height: H = 1280, fps = 30 } = {}) {
  const duration = 62.6;

  // Antecipação padrão de 2 frames (~0.067s) antes das palavras-chave reais de timestamps.json
  const ant = (sec, f = 2) => anticipateTime(sec, f, fps);

  const scenes = [
    // =========================================================================
    // CENA 1 (0.00 - 3.45s) [wide]: Pull-out liso, contínuo e sem solavancos
    // saindo da cadeira vazia + ultrassom e revelando a Rua das Palmeiras escura!
    // =========================================================================
    {
      id: '01_chair_pullout_wide',
      label: '1. Cadeira Vazia -> Rua Inteira (Pull-out)',
      framing: 'wide',
      start: 0.0,
      end: 3.45,
      render(ctx, { t, localT, duration: dur }) {
        const u = Math.max(0, Math.min(1, localT / Math.max(dur, 0.01)));
        // Movimento contínuo quase linear (zero shake/overscan pulando, zero quebra de curva!)
        const smooth = u * u * (3 - 2 * u);
        const p = 0.72 * u + 0.28 * smooth;

        const cam = new Camera2D({
          zoom: 1.42 - 0.40 * p,
          x: 52 * (1 - p),
          y: 78 * (1 - p),
          rotation: 0,
        });

        composeThreeLayers(ctx, W, H, cam, {
          t,
          timeScale: 0.08,
          bgParallax: 1.0, // cadeira 100% chumbada na calçada sem patinar!
          midParallax: 1.0,
          fgParallax: 1.18,
          background: (c) => drawPopulatedOldStreet(c, W, H, t, { fullDark: true, timeScale: 0.08 }),
          midground: (c) => {
            drawBeachChair(c, W * 0.58, H * 0.85, 1.50, { facing: -1, showUltrasound: true });
          },
          foreground: (c) => drawForegroundFramingLeaves(c, W, H, t, { dark: true, timeScale: 0.08 }),
          secondaryLife: { mood: 'night', intensity: 1.0 },
        });
      },
    },

    // =========================================================================
    // CENA 2 (3.45 - 7.65s) [medium]: Whip-pan reverso revelando Seu Antônio REALMENTE
    // SENTADO em perfil 3/4 na cadeira de praia em escala real, segurando o ultrassom!
    // =========================================================================
    {
      id: '02_reverse_reveal_antonio',
      label: '2. Reverso -> Seu Antônio Sentado na Cadeira',
      framing: 'medium',
      start: 3.45,
      end: 7.65,
      transitionIn: { type: 'whipPanH', duration: 0.24, direction: 1, blurGain: 16 },
      render(ctx, { t, localT, duration: dur }) {
        const blurRamp = 2.5 + 6.5 * sampleCurve('camPanSmooth', Math.min(1, localT / dur)).value;
        const isShocked = t >= ant(6.18); // 2 frames antes de "sumiu/foi a rua inteira"

        const cam = new Camera2D().applyAntiStaticMotion(localT, dur, {
          mode: 'dramaticRoll',
          baseZoom: 1.14,
          zoomDelta: 0.14,
          rollDeg: -3.0,
          baseY: 22,
        });

        composeThreeLayers(ctx, W, H, cam, {
          t,
          timeScale: 0.08,
          bgBlurPx: blurRamp,
          bgParallax: 0.45,
          background: (c) => drawPopulatedOldStreet(c, W, H, t, { splitX: W * 0.12, fullDark: true, timeScale: 0.1 }),
          midground: (c) => {
            drawSeatedAntonioInChair(c, W * 0.54, H * 0.87, 1.40, localT, {
              facing: -1,
              timeScale: 0.08,
              effortLean: 0.05,
              expression: isShocked ? 'shocked' : 'worried',
              holdingUltrasound: true,
            });
          },
          foreground: (c) => drawForegroundFramingLeaves(c, W, H, t, { dark: true, timeScale: 0.08 }),
          secondaryLife: { mood: 'shadow', intensity: 1.1 },
        });
      },
    },

    // =========================================================================
    // CENA 3 (7.65 - 11.85s) [insert]: Inserto natural do braço entrando pela diagonal
    // inferior-esquerda com relógio quase travando (0.48x -> 0.015x) sobre rua desfocada!
    // =========================================================================
    {
      id: '03_watch_near_freeze',
      label: '3. Relógio de Pulso Congelando (Diagonal Natural)',
      framing: 'insert',
      start: 7.65,
      end: 11.85,
      render(ctx, { t, localT, duration: dur }) {
        const sunsetFade = Math.min(1, localT / 2.2);
        const freezeMoment = ant(10.82) - 7.65; // 2 frames antes de "congelou."

        const cam = new Camera2D().applyAntiStaticMotion(localT, dur, {
          mode: 'pushIn',
          baseZoom: 1.03,
          zoomDelta: 0.15,
          impactAt: freezeMoment,
          impactAmplitude: 6,
        });

        composeThreeLayers(ctx, W, H, cam, {
          t,
          timeScale: 0.05,
          bgBlurPx: 6.0,
          bgParallax: 0.4,
          background: (c) => {
            drawPopulatedOldStreet(c, W, H, t, {
              splitX: W * (0.34 - 0.34 * sunsetFade),
              sunset: 0.82 + 0.18 * sunsetFade,
              strobeNight: sunsetFade * 0.65,
              timeScale: 0.08,
            });
          },
          midground: (c) => {
            drawWatchDiagonalInsert(c, W, H, localT, freezeMoment);
          },
          secondaryLife: { mood: 'tension', intensity: 0.9 },
        });
      },
    },

    // =========================================================================
    // CENA 4 (11.85 - 18.10s) [closeup -> wide contínuo]: Torre arquitetônica REAL
    // do relógio da praça disparando -> ZOOM-OUT CONTÍNUO revelando a rua piscando
    // dia/noite com Seu Antônio sentado quase congelado abaixo!
    // =========================================================================
    {
      id: '04_clock_to_sky_strobe',
      label: '4. Torre do Relógio -> Zoom-Out Rua Piscando',
      framing: 'wide',
      start: 11.85,
      end: 18.10,
      render(ctx, { t, localT, duration: dur }) {
        // 0..1.95s: close firme no mostrador da torre disparando ("E lá fora... disparou.")
        // 1.95..6.25s: zoom-out contínuo revelando a rua inteira piscando dia/noite!
        const pullU = sampleCurve('camRevealOut', Math.min(1, Math.max(0, (localT - 1.95) / 1.45))).value;
        const creep = sampleCurve('camPushInSlow', Math.min(1, Math.max(0, (localT - 3.4) / 2.85))).value;

        const isSpinning = t >= ant(12.56); // 2 frames antes de "disparou."
        const isStrobing = t >= ant(15.2);  // céu piscando dia/noite
        const strobeWave = isStrobing
          ? (Math.sin(localT * 18.5) > 0 ? 1 : 0)
          : (isSpinning ? 0.5 + 0.5 * Math.sin(localT * 11) : 0.7);

        const cam = new Camera2D();
        // Centro do mostrador na torre: groundY = 844, dialY = 844 - 335*0.86 = 556 (centro tela = 640 -> dy = -84)
        cam.zoom = 2.55 - 1.55 * pullU + 0.06 * creep;
        cam.y = -84 * (1 - pullU) + 10 * creep;
        cam.rotation = (2.6 * Math.PI / 180) * (1 - pullU);
        if (localT >= 0.65 && localT <= 0.95) {
          const sh = shakeDecay(localT - 0.65, { amplitude: 7, frequency: 34, decay: 10, seed: 4 });
          cam.shakeX = sh.x;
          cam.shakeY = sh.y;
        }

        composeThreeLayers(ctx, W, H, cam, {
          t,
          timeScale: 2.5,
          bgParallax: 1.0,
          midParallax: 1.0,
          fgParallax: 1.18,
          background: (c) => drawPopulatedOldStreet(c, W, H, t, {
            splitX: W * 0.44,
            strobeNight: strobeWave,
            timeScale: isSpinning ? 4.5 : 0.2,
            showClockTower: true,
            clockSpinT: isSpinning ? localT * 1.6 : 0,
          }),
          midground: (c) => {
            // Seu Antônio sentado quase congelado na sombra azul enquanto o mundo pisca!
            drawSeatedAntonioInChair(c, W * 0.70, H * 0.87, 1.08, localT, {
              facing: -1,
              timeScale: 0.03,
              expression: 'shocked',
              holdingUltrasound: true,
            });
          },
          foreground: (c) => drawForegroundFramingLeaves(c, W, H, t, { dark: strobeWave > 0.5, timeScale: 2.5 }),
          secondaryLife: { mood: 'tension', intensity: 0.9 },
        });
      },
    },

    // =========================================================================
    // CENA 5 (18.10 - 21.30s) [topDown]: PLANO TOP-DOWN DENSO EM TIMELAPSE REAL!
    // Rastros luminosos de farol/lanterna + pedestres borrados em movimento rápido
    // no lado do sol enquanto Seu Antônio permanece imóvel na sombra azul!
    // =========================================================================
    {
      id: '05_topdown_timelapse',
      label: '5. Top-Down Timelapse (Rastros Reais)',
      framing: 'topDown',
      start: 18.10,
      end: 21.30,
      transitionIn: { type: 'whipPanH', duration: 0.22, direction: -1, blurGain: 16 },
      render(ctx, { t, localT, duration: dur }) {
        const cam = new Camera2D().applyAntiStaticMotion(localT, dur, {
          mode: 'topDownDrift',
          baseZoom: 1.08,
          zoomDelta: 0.14,
          rollDeg: 3.5,
        });

        composeThreeLayers(ctx, W, H, cam, {
          t,
          timeScale: 4.5,
          bgParallax: 1.0,
          midParallax: 1.0,
          fgParallax: 1.2,
          background: (c) => {
            drawStreetTopDown(c, W, H, localT, {
              sunTimeScale: 6.5,
              shadowTimeScale: 0.03,
              shadowProgress: 0.44,
              diagonalSkew: 165,
              sunsetTint: 0.15 + 0.25 * Math.sin(localT * 5.0),
              timelapseMode: true,
            });
          },
          midground: (c) => {
            // Rastros longos de farol/lanterna na avenida + pedestres borrados na calçada solar!
            drawTopDownMotionTrails(c, W, H, localT, { roadX: W * 0.31, roadW: W * 0.38 });

            // Cadeira listrada + Seu Antônio vistos de cima na calçada da sombra azul (estático!)
            c.save();
            c.translate(W * 0.76, H * 0.52);
            // Sombra da cadeira
            c.fillStyle = 'rgba(8, 14, 30, 0.34)';
            c.beginPath();
            c.ellipse(6, 8, 38, 34, 0, 0, Math.PI * 2);
            c.fill();
            // Assento/encosto listrado em escala fiel
            roundRectPath(c, -34, -30, 68, 60, 10);
            c.fillStyle = '#3E7EC7';
            c.fill();
            c.fillStyle = '#F5F7FA';
            c.fillRect(-32, -14, 64, 10);
            c.fillRect(-32, 6, 64, 10);
            c.strokeStyle = OUTLINE;
            c.lineWidth = 3.5;
            roundRectPath(c, -34, -30, 68, 60, 10);
            c.stroke();
            // Ombros + cabeça do Seu Antônio visto de cima
            roundRectPath(c, -18, -26, 36, 52, 16);
            c.fillStyle = '#EDE7DA';
            c.fill();
            c.stroke();
            c.beginPath();
            c.arc(0, 0, 17, 0, Math.PI * 2);
            c.fillStyle = '#EBC29E';
            c.fill();
            c.stroke();
            // Cabelo branco lateral visto de cima
            c.beginPath();
            c.arc(0, 0, 17, Math.PI * 0.65, Math.PI * 1.35);
            c.strokeStyle = '#E5E9F0';
            c.lineWidth = 5;
            c.stroke();
            c.restore();
          },
          secondaryLife: { mood: 'day', intensity: 0.9 },
        });
      },
    },

    // =========================================================================
    // CENA 6 (21.30 - 24.85s) [wide]: Árvores crescendo e perdendo folhas em segundos
    // (com sol cinematográfico limpo e rastros na rua!)
    // =========================================================================
    {
      id: '06_seasons_tree',
      label: '6. Árvores Ciclando Estações (Timelapse)',
      framing: 'wide',
      start: 21.30,
      end: 24.85,
      render(ctx, { t, localT, duration: dur }) {
        const cam = new Camera2D().applyAntiStaticMotion(localT, dur, {
          mode: 'panV',
          direction: -1,
          baseZoom: 1.08,
          panDistance: 68,
        });

        composeThreeLayers(ctx, W, H, cam, {
          t,
          timeScale: 3.5,
          bgParallax: 0.45,
          midParallax: 1.0,
          fgParallax: 1.25,
          background: (c) => drawPopulatedOldStreet(c, W, H, t, { splitX: W * 0.78, timeScale: 3.5, showOldSign: false }),
          midground: (c) => {
            drawTimelapseTree(c, W * 0.44, H * 0.77, 1.28, localT, { cycleDuration: 2.3 });
            drawSpeedStreaks2D(c, W, H, localT, { timeScale: 4.5, yMin: H * 0.76, yMax: H * 0.87, count: 7, seed: 'tree_pass' });
          },
          foreground: (c) => drawForegroundFramingLeaves(c, W, H, t, { dark: false, timeScale: 3.5 }),
          secondaryLife: { mood: 'day', intensity: 1.1 },
        });
      },
    },

    // =========================================================================
    // CENA 7 (24.85 - 30.55s) [medium -> closeup dedicado]:
    // Sub-beat 1: Seu Antônio REALMENTE SENTADO inclinando o tronco nos braços da cadeira
    // Sub-beat 2 ("corpo feito de chumbo"): Close dedicado nas MÃOS ENRUGADAS TREMENDAS
    // agarrando o tubo de alumínio com o ultrassom escorregando perto dos dedos!
    // =========================================================================
    {
      id: '07_heavy_effort',
      label: '7. Esforço Sentado -> Mãos de Chumbo no Alumínio',
      framing: 'medium',
      start: 24.85,
      end: 30.55,
      render(ctx, { t, localT, duration: dur }) {
        const chumboCut = t >= ant(28.0); // 2 frames antes de "Mas o corpo dele..."
        const effortLean = 0.25 + 0.75 * sampleCurve('camPanSmooth', Math.min(1, localT / 3.1)).value;

        const cam = new Camera2D().applyAntiStaticMotion(localT, dur, {
          mode: 'pushIn',
          baseZoom: chumboCut ? 1.04 : 1.12,
          zoomDelta: 0.14,
          baseY: chumboCut ? 0 : 18,
          rollDeg: chumboCut ? 2.2 : 0,
        });
        if (chumboCut) {
          cam.shakeX += Math.sin(localT * 21) * 3.0;
          cam.shakeY += Math.cos(localT * 25) * 3.0;
        }

        composeThreeLayers(ctx, W, H, cam, {
          t,
          timeScale: 0.06,
          bgBlurPx: chumboCut ? 9.0 : 4.5,
          bgParallax: 0.4,
          background: (c) => {
            drawPopulatedOldStreet(c, W, H, t, { splitX: W * 0.16, timeScale: 2.2 });
            drawSpeedStreaks2D(c, W, H, localT, { timeScale: 4.5, yMin: H * 0.72, yMax: H * 0.86, count: 6, seed: 'bg_eff' });
          },
          midground: (c) => {
            if (!chumboCut) {
              drawSeatedAntonioInChair(c, W * 0.54, H * 0.87, 1.38, localT, {
                facing: -1,
                timeScale: 0.06,
                effortLean,
                expression: 'effort',
                showSweat: true,
                holdingUltrasound: true,
              });
            } else {
              drawTremblingHandsOnArmrest(c, W, H, localT);
            }
          },
          secondaryLife: { mood: 'tension', intensity: 1.1 },
        });
      },
    },

    // =========================================================================
    // CENA 8 (30.55 - 33.50s) [insert]: Split-screen 1x2 —
    // Superior: Close baixo dedicado do SAPATO DE PERFIL deslizando 1 cm no concreto azul!
    // Inferior: Rua acelerada + cascata de folhas de calendário voando!
    // =========================================================================
    {
      id: '08_split_weeks',
      label: '8. Split 1x2: Sapato 1cm vs. Semanas Voando',
      framing: 'insert',
      start: 30.55,
      end: 33.50,
      render(ctx, { t, localT, duration: dur }) {
        const footSlide = sampleCurve('camPushInSlow', Math.min(1, localT / dur)).value;
        drawSplitGrid(ctx, W, H, {
          cols: 1,
          rows: 2,
          gap: 14,
          pad: 14,
          radius: 16,
          cells: [
            // Painel Superior: Close dedicado do sapato de perfil deslizando 1 cm na sombra azul!
            (c, cw, ch) => {
              drawSideStepShoeInsert(c, cw, ch, {
                fullShadow: true,
                slidePx: footSlide * 34,
              });
              drawSecondaryLife(c, cw, ch, localT, { mood: 'shadow', timeScale: 0.06 });
            },
            // Painel Inferior: Rua das Palmeiras acelerada + cascata de calendários voando!
            (c, cw, ch) => {
              drawPopulatedOldStreet(c, cw, ch * 1.35, t, { splitX: cw * 0.95, timeScale: 5.0, showOldSign: false });
              drawSpeedStreaks2D(c, cw, ch, localT, { timeScale: 5.5, yMin: ch * 0.55, yMax: ch * 0.92, count: 8, seed: 'sp_cal' });
              drawFlyingCalendars(c, cw, ch, localT, { timeScale: 4.0, count: 14, seed: 'weeks_fly' });
            },
          ],
        });
      },
    },

    // =========================================================================
    // CENA 9 (33.50 - 37.55s) [closeup]: Inserto dedicado da mão aberta soltando o
    // ultrassom em escala realista, flutuando até pousar na lona listrada em 1º plano!
    // =========================================================================
    {
      id: '09_ultrasound_falls',
      label: '9. Ultrassom Cai dos Dedos no Assento Listrado',
      framing: 'closeup',
      start: 33.50,
      end: 37.55,
      render(ctx, { t, localT, duration: dur }) {
        const dropStart = Math.max(0.2, ant(34.9) - 33.50);
        const dropU = sampleCurve('camPanSmooth', Math.min(1, Math.max(0, (localT - dropStart) / 2.2))).value;

        const cam = new Camera2D().applyAntiStaticMotion(localT, dur, {
          mode: 'panV',
          direction: 1,
          baseZoom: 1.04,
          panDistance: 44,
        });

        composeThreeLayers(ctx, W, H, cam, {
          t,
          timeScale: 0.12,
          bgBlurPx: 8.5,
          bgParallax: 0.4,
          background: (c) => drawPopulatedOldStreet(c, W, H, t, { fullDark: true, timeScale: 0.08 }),
          midground: (c) => {
            drawUltrasoundDropClose(c, W, H, dropU);
          },
          secondaryLife: { mood: 'shadow', intensity: 1.0 },
        });
      },
    },

    // =========================================================================
    // CENA 10 (37.55 - 41.95s) [medium]: Progressão REAL em perfil 3/4:
    // empurra o corpo para cima saindo da cadeira em escala real até ficar de pé
    // a centímetros da linha dourada de luz (cadeira vazia + ultrassom atrás!)
    // =========================================================================
    {
      id: '10_stands_up',
      label: '10. Empurra o Chão e Fica de Pé (Progressão 3/4)',
      framing: 'medium',
      start: 37.55,
      end: 41.95,
      render(ctx, { t, localT, duration: dur }) {
        const standU = sampleCurve('camPanSmooth', Math.min(1, localT / (dur * 0.88))).value;
        const stood = t >= ant(41.0); // 2 frames antes de "pé."

        const cam = new Camera2D().applyAntiStaticMotion(localT, dur, {
          mode: 'panV',
          direction: -1,
          baseZoom: 1.08,
          panDistance: 56,
          rollDeg: 2.2,
        });

        composeThreeLayers(ctx, W, H, cam, {
          t,
          timeScale: 0.22,
          bgBlurPx: 2.8,
          bgParallax: 0.45,
          background: (c) => drawStreetModern(c, W, H, t, { splitX: W * 0.58, timeScale: 0.35, showCars: true }),
          midground: (c) => {
            drawStandingUpAntonioSequence(c, W * 0.25, H * 0.86, 1.16, standU, localT, {
              timeScale: stood ? 0.45 : 0.14,
              showSweat: true,
              stood,
            });
          },
          foreground: (c) => drawSunRays(c, W, H, t, { timeScale: 0.35, alpha: 0.18 }),
          secondaryLife: { mood: 'tension', intensity: 0.9 },
        });
      },
    },

    // =========================================================================
    // CENA 11 (41.95 - 44.85s) [insert]: CLOSE BAIXO DEDICADO DO SAPATO DE PERFIL
    // cruzando a linha nítida entre azul-sombra e amarelo-sol no concreto!
    // =========================================================================
    {
      id: '11_step_out',
      label: '11. Sapato de Perfil Cruza a Linha Escura!',
      framing: 'insert',
      start: 41.95,
      end: 44.85,
      render(ctx, { t, localT, duration: dur }) {
        const stepImpactLocal = Math.max(0.6, ant(43.55) - 41.95);
        const stepU = sampleCurve('springSnappy', Math.min(1, Math.max(0, (localT - (stepImpactLocal - 0.40)) / 0.46))).value;
        const impactWave = localT >= stepImpactLocal ? Math.min(1, (localT - stepImpactLocal) / 0.55) : 0;

        const cam = new Camera2D().applyAntiStaticMotion(localT, dur, {
          mode: 'pushIn',
          baseZoom: 1.03,
          zoomDelta: 0.14,
          impactAt: stepImpactLocal,
          impactAmplitude: 9.0,
        });

        composeThreeLayers(ctx, W, H, cam, {
          t,
          timeScale: 1.0,
          bgParallax: 1.0,
          midParallax: 1.0,
          background: (c) => {
            drawSideStepShoeInsert(c, W, H, {
              splitX: W * 0.50,
              stepProgress: stepU,
              impactWave,
            });
          },
          foreground: (c) => drawSunRays(c, W, H, t, { alpha: 0.22 }),
          secondaryLife: { mood: 'day', intensity: 1.0 },
        });
      },
    },

    // =========================================================================
    // CENA 12 (44.85 - 47.45s) [closeup]: CLOSE REAL ROSTO/OMBROS com DoF forte!
    // Mão genuinamente erguida na testa protegendo os olhos semicerrados do sol dourado!
    // =========================================================================
    {
      id: '12_sun_on_face',
      label: '12. Sol Amarelo no Rosto (Mão na Testa + DoF)',
      framing: 'closeup',
      start: 44.85,
      end: 47.45,
      render(ctx, { t, localT, duration: dur }) {
        const cam = new Camera2D().applyAntiStaticMotion(localT, dur, {
          mode: 'pushIn',
          baseZoom: 1.04,
          zoomDelta: 0.12,
        });

        composeThreeLayers(ctx, W, H, cam, {
          t,
          timeScale: 1.0,
          bgBlurPx: 11.0,
          bgParallax: 0.35,
          background: (c) => drawStreetModern(c, W, H, t, { splitX: W * 0.08 }),
          midground: (c) => {
            drawCharacter(c, {
              ...SEU_ANTONIO,
              x: W * 0.46,
              y: H * 0.96,
              scale: 2.25,
              facing: 1,
              viewAngle: 'threeQuarter',
              t: localT,
              timeScale: 1.0,
              expression: localT < 0.85 ? 'squintRelief' : 'tenderEmotional',
              armPose: 'shadeEyes',
            });
          },
          foreground: (c) => {
            drawSunRays(c, W, H, t, { alpha: 0.36 });
            const glow = c.createRadialGradient(W * 0.78, H * 0.18, 20, W * 0.62, H * 0.36, 520);
            glow.addColorStop(0, 'rgba(255, 236, 140, 0.44)');
            glow.addColorStop(1, 'rgba(255, 224, 100, 0)');
            c.fillStyle = glow;
            c.fillRect(0, 0, W, H);
          },
          secondaryLife: { mood: 'day', intensity: 1.2 },
        });
      },
    },

    // =========================================================================
    // CENA 13 (47.45 - 52.35s) [wide]: O barulho volta + PAN HORIZONTAL AMPLO
    // revelando os prédios modernos da Rua das Palmeiras + figurantes caminhando
    // naturalmente pelo passeio (sem acenar!) + carro em escala real no asfalto!
    // =========================================================================
    {
      id: '13_modern_street_reveal',
      label: '13. Rua Normal & Prédios Modernos (Pan Amplo)',
      framing: 'wide',
      start: 47.45,
      end: 52.35,
      render(ctx, { t, localT, duration: dur }) {
        const panPhase = t >= ant(49.5); // "Mas os prédios estavam diferentes."
        const panU = sampleCurve('camPanSmooth', Math.min(1, localT / dur)).value;
        const cam = new Camera2D();
        cam.zoom = 1.06 + 0.04 * Math.sin(panU * Math.PI);
        cam.x = -55 + panU * 235; // Pan amplo esquerda -> direita revelando toda a rua modernizada!
        cam.y = -6 * panU;

        composeThreeLayers(ctx, W, H, cam, {
          t,
          timeScale: 1.0,
          bgParallax: 0.65,
          midParallax: 1.0,
          fgParallax: 1.24,
          background: (c) => drawStreetModern(c, W, H, t, { splitX: W * 0.14, showCars: true, showBirds: true }),
          midground: (c) => {
            drawCharacter(c, {
              ...SEU_ANTONIO,
              x: W * 0.25,
              y: H * 0.84,
              scale: 1.05,
              facing: 1,
              viewAngle: 'threeQuarter',
              t: localT,
              timeScale: 1.0,
              armPose: 'idle',
              expression: panPhase ? 'shocked' : 'worried',
            });
            // Figurantes caminhando naturalmente pelo passeio (armPose: 'idle', zero aceno!)
            drawCharacter(c, {
              ...VIZINHO_A,
              x: W * 0.52 + localT * 46,
              y: H * 0.84,
              scale: 0.98,
              facing: 1,
              viewAngle: 'threeQuarter',
              t: localT,
              timeScale: 1.0,
              walk: true,
              armPose: 'idle',
              expression: 'neutral',
            });
            drawCharacter(c, {
              ...VIZINHO_B,
              x: W * 1.08 - localT * 44,
              y: H * 0.84,
              scale: 0.96,
              facing: -1,
              viewAngle: 'threeQuarter',
              t: localT,
              timeScale: 1.0,
              walk: true,
              armPose: 'idle',
              expression: 'neutral',
            });
          },
          foreground: (c) => drawForegroundFramingLeaves(c, W, H, t, { dark: false }),
          secondaryLife: { mood: 'day', intensity: 1.0 },
        });
      },
    },

    // =========================================================================
    // CENA 14 (52.35 - 55.70s) [medium]: Whip-pan suave -> Jovem em 3/4 com bebê
    // bem visível no colo trava o passo (SEM carro passando nos pés!)
    // =========================================================================
    {
      id: '14_granddaughter_stops',
      label: '14. Jovem com Bebê Trava o Passo (3/4)',
      framing: 'medium',
      start: 52.35,
      end: 55.70,
      transitionIn: { type: 'whipPanH', duration: 0.26, direction: -1, blurGain: 14 },
      render(ctx, { t, localT, duration: dur }) {
        const stopped = t >= ant(54.98); // 2 frames antes de "parou..."
        const walkX = stopped ? 0 : (1 - Math.min(1, localT / 2.2)) * 84;

        const cam = new Camera2D().applyAntiStaticMotion(localT, dur, {
          mode: 'pushIn',
          baseZoom: 1.12,
          zoomDelta: 0.14,
          impactAt: stopped ? ant(54.98) - 52.35 : null,
          impactAmplitude: 4.5,
        });

        composeThreeLayers(ctx, W, H, cam, {
          t,
          timeScale: 1.0,
          bgBlurPx: 5.5,
          bgParallax: 0.45,
          background: (c) => drawStreetModern(c, W, H, t, { splitX: W * 0.08, showCars: false }),
          midground: (c) => {
            drawCharacter(c, {
              ...NETA_ADULTA,
              x: W * 0.54 + walkX,
              y: H * 0.86,
              scale: 1.28,
              facing: -1,
              viewAngle: 'threeQuarter',
              t: localT,
              timeScale: 1.0,
              walk: !stopped,
              holdingBaby: true,
              expression: stopped ? 'tenderEmotional' : 'neutral',
            });
          },
          foreground: (c) => drawSunRays(c, W, H, t, { alpha: 0.18 }),
          secondaryLife: { mood: 'day', intensity: 0.9 },
        });
      },
    },

    // =========================================================================
    // CENA 15 (55.70 - 60.20s) [closeup]: CLOSE-UP REAL DE ROSTO E OMBROS!
    // (Escala 3.70, rosto no terço médio-superior 100% acima da legenda,
    // DoF forte bgBlurPx: 14, expressão suave e marejada + "Espera... Vô?")
    // =========================================================================
    {
      id: '15_eyes_and_vo_closeup',
      label: '15. Close-up Real Rosto/Ombros -> "Espera... Vô?"',
      framing: 'closeup',
      start: 55.70,
      end: 60.20,
      render(ctx, { t, localT, duration: dur }) {
        const showYoungWoman = t >= 57.15;
        const isSpeaking =
          (t >= ant(58.66) && t <= 59.38) ||
          (t >= ant(59.66) && t <= 60.12);

        const cam = new Camera2D().applyAntiStaticMotion(localT, dur, {
          mode: 'pushIn',
          baseZoom: 1.03,
          zoomDelta: 0.10,
        });

        composeThreeLayers(ctx, W, H, cam, {
          t,
          timeScale: 0.85,
          bgBlurPx: 14.0,
          bgParallax: 0.28,
          background: (c) => drawStreetModern(c, W, H, t, { splitX: W * 0.06, showCars: false }),
          midground: (c) => {
            if (!showYoungWoman) {
              drawCharacter(c, {
                ...SEU_ANTONIO,
                x: W * 0.47,
                y: H * 1.15,
                scale: 3.70,
                facing: 1,
                viewAngle: 'threeQuarter',
                t: localT,
                expression: 'tenderEmotional',
                tears: true,
              });
            } else {
              drawCharacter(c, {
                ...NETA_ADULTA,
                x: W * 0.53,
                y: H * 1.15,
                scale: 3.65,
                facing: -1,
                viewAngle: 'threeQuarter',
                t: localT,
                holdingBaby: true,
                expression: 'tenderEmotional',
                mouthOverride: isSpeaking ? 'speaking' : null,
                tears: true,
              });
            }
          },
          foreground: (c) => drawSunRays(c, W, H, t, { alpha: 0.24 }),
          secondaryLife: { mood: 'day', intensity: 0.7 },
        });
      },
    },

    // =========================================================================
    // CENA 16 (60.20 - 62.60s) [wide]: REENCONTRO REAL FRENTE A FRENTE (PERFIL/3/4)!
    // Seu Antônio (à esquerda, junto à linha azul da sombra, SEM a cadeira, mão no peito)
    // e a neta com o bebê (à direita, sob o sol) virados UM PARA O OUTRO olhando-se nos olhos!
    // SEM carro distraindo no fundo! -> Corte seco para preto nos últimos 0.35s.
    // =========================================================================
    {
      id: '16_finale_no_chair',
      label: '16. Final: Frente a Frente Perfil/3/4 (Sem Cadeira)',
      framing: 'wide',
      start: 60.20,
      end: 62.60,
      render(ctx, { t, localT, duration: dur }) {
        if (localT >= dur - 0.35) {
          ctx.fillStyle = '#000000';
          ctx.fillRect(0, 0, W, H);
          return;
        }

        const cam = new Camera2D().applyAntiStaticMotion(localT, dur - 0.35, {
          mode: 'pullOut',
          baseZoom: 1.0,
          zoomDelta: 0.16,
        });

        composeThreeLayers(ctx, W, H, cam, {
          t,
          timeScale: 0.9,
          bgParallax: 0.45,
          midParallax: 1.0,
          fgParallax: 1.24,
          background: (c) => drawStreetModern(c, W, H, t, { splitX: W * 0.23, showOldSign: true, showCars: false }),
          midground: (c) => {
            drawProfileEncounterAntonio(c, W * 0.33, H * 0.85, 1.18, localT);
            drawProfileEncounterGranddaughter(c, W * 0.69, H * 0.85, 1.18, localT);
          },
          foreground: (c) => {
            drawSunRays(c, W, H, t, { alpha: 0.24 });
            drawForegroundFramingLeaves(c, W, H, t, { dark: false });
          },
          secondaryLife: { mood: 'day', intensity: 0.85 },
        });
      },
    },
  ];

  return {
    title: 'A Sombra de Meia Velocidade (Parte 2) — Rua das Palmeiras',
    logicalWidth: W,
    logicalHeight: H,
    fps,
    duration,
    scenes,
    autoSubtitles: true,
    subtitleStyle: {
      fontFamily: '"Montserrat", "Fredoka", sans-serif',
      fontSizeRatio: 0.064,
      yRatio: 0.80,
      quoteBaseColor: '#FFF5F8',
      quoteActiveColor: '#FFE08A',
      subtlePop: false,
    },
  };
}
