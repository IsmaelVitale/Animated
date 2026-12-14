/**
 * projects/rua-das-palmeiras/storyboard.js
 * Vídeo-piloto oficial: "A Sombra de Meia Velocidade — Rua das Palmeiras"
 * 19 blocos cinematográficos ancorados nos timestamps reais de narration.mp3 (68.8s + respiro -> 69.8s).
 */

import { sampleCurve, shakeDecay, SHAKE_PRESETS } from '../../engine/core/easing.js';
import { resolveEntityTime } from '../../engine/core/timeline.js';
import { Camera2D } from '../../engine/core/camera2d.js';
import { drawWithBlur, drawLampCone, drawSunRays, roundRectPath } from '../../engine/postfx/masks-and-lights.js';
import { drawSoundWaves, drawBokeh } from '../../engine/postfx/comic-fx.js';
import { drawCharacter } from '../../library/characters/rig-base.js';
import { CHARACTER_PRESETS } from '../../library/characters/presets/core-cast.js';
import { drawStreetTopDown } from '../../library/environments/street-topdown.js';
import { drawInteriorRoom, drawForegroundTable } from '../../library/environments/interior-room.js';
import { drawWristwatch, drawTownClock } from '../../library/props/clocks.js';
import {
  drawBeachChair,
  drawFallingLeaf,
  drawShadowRuleSign,
  drawUltrasoundPhoto,
  drawWallCalendar,
  drawMedicalPaper,
} from '../../library/props/story-props.js';
import { drawCoolSun } from '../../library/props/core-props.js';

const OUTLINE = '#262930';

// Preset dedicado do Seu Antônio (baseado em dryResident sem óculos escuros)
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

const VIZINHO_A = {
  ...CHARACTER_PRESETS.bestFriend,
  shirtColor: '#4C8AD6',
  pantsColor: '#2E3A4D',
  hasSunglasses: false,
};

const VIZINHO_B = {
  ...CHARACTER_PRESETS.girl,
  shirtColor: '#E88A4B',
  shirtPattern: 'solid',
  hasSunglasses: false,
};

const HOMEM_SOMBRA = {
  ...CHARACTER_PRESETS.dryResident,
  hairColor: '#4A3628',
  hairStyle: 'short',
  shirtColor: '#5C7FA8',
  pantsColor: '#363E4D',
  accessory: 'none',
  hasSunglasses: false,
};

/**
 * Helper: desenha a calçada lateral da Rua das Palmeiras dividida entre sol amarelo e sombra azul.
 * splitX: posição horizontal da borda da sombra (tudo à direita fica na sombra azul).
 * sunset: 0 (tarde clara) .. 1 (crepúsculo roxo/noturno).
 */
function drawPalmeirasSidewalk(ctx, W, H, t, { splitX = W * 0.5, sunset = 0, fullDark = false, timeScale = 1.0 } = {}) {
  const { localTime } = resolveEntityTime(t, timeScale);
  const horizonY = H * 0.64;
  const sidewalkY = H * 0.76;
  const roadY = H * 0.86;

  ctx.save();
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  // ---- 1. CÉU COM TRANSIÇÃO DE PÔR DO SOL ----
  const sky = ctx.createLinearGradient(0, 0, 0, horizonY);
  if (fullDark) {
    sky.addColorStop(0, '#131D38');
    sky.addColorStop(1, '#23335C');
  } else if (sunset > 0.01) {
    sky.addColorStop(0, lerpHex('#8AC8EB', '#29224E', sunset));
    sky.addColorStop(0.55, lerpHex('#C8E6F2', '#B55B54', sunset));
    sky.addColorStop(1, lerpHex('#FAF1CE', '#F29D4B', sunset));
  } else {
    sky.addColorStop(0, '#96D0EE');
    sky.addColorStop(1, '#F6ECCB');
  }
  ctx.fillStyle = sky;
  ctx.fillRect(-260, -140, W + 520, horizonY + 140);

  // Sol no topo esquerdo (quando não estiver totalmente escuro)
  if (!fullDark && sunset < 0.85) {
    const sunY = H * (0.14 + sunset * 0.34);
    drawCoolSun(ctx, W * 0.18, sunY, t, { timeScale, scale: 0.72 });
  }

  // Prédios ao fundo à direita (responsáveis pela sombra!)
  const bColor = fullDark ? '#1A243F' : lerpHex('#73829C', '#3A3554', sunset);
  const bWin = fullDark ? '#EBD078' : '#C9E1F2';
  const buildings = [
    [W * 0.56, horizonY - 380, 150, 380],
    [W * 0.75, horizonY - 460, 190, 460],
  ];
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 3.5;
  for (const [bx, by, bw, bh] of buildings) {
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

  // Casa acolhedora à esquerda (lado do sol)
  const houseX = 18;
  const houseW = 280;
  const houseH = 195;
  ctx.fillStyle = fullDark ? '#3F4B66' : '#F8DFC6';
  ctx.fillRect(houseX, horizonY - houseH, houseW, houseH);
  ctx.strokeRect(houseX, horizonY - houseH, houseW, houseH);
  ctx.fillStyle = fullDark ? '#2C354C' : '#D97254';
  ctx.beginPath();
  ctx.moveTo(houseX - 16, horizonY - houseH);
  ctx.lineTo(houseX + houseW * 0.5, horizonY - houseH - 86);
  ctx.lineTo(houseX + houseW + 16, horizonY - houseH);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Janela da casa
  ctx.fillStyle = fullDark ? '#F5D470' : '#BFE6F7';
  ctx.fillRect(houseX + 46, horizonY - 135, 76, 62);
  ctx.strokeRect(houseX + 46, horizonY - 135, 76, 62);
  // Porta / portão
  ctx.fillStyle = '#7A543E';
  ctx.fillRect(houseX + 168, horizonY - 116, 64, 116);
  ctx.strokeRect(houseX + 168, horizonY - 116, 64, 116);

  // Palmeira elegante à esquerda
  drawSidePalm(ctx, W * 0.43, horizonY + 18, 0.92, localTime);
  drawSidePalm(ctx, W * 0.05, horizonY + 24, 0.8, localTime + 1.2);

  // Gramado (com overscan lateral para pans/shakes sem borda preta)
  ctx.fillStyle = fullDark ? '#2B4248' : '#7BC146';
  ctx.fillRect(-260, horizonY, W + 520, sidewalkY - horizonY);

  // Calçada
  ctx.fillStyle = fullDark ? '#667185' : '#E6DCC8';
  ctx.fillRect(-260, sidewalkY, W + 520, roadY - sidewalkY);
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.moveTo(-260, sidewalkY);
  ctx.lineTo(W + 260, sidewalkY);
  ctx.moveTo(-260, roadY);
  ctx.lineTo(W + 260, roadY);
  ctx.stroke();

  // Juntas da calçada
  ctx.strokeStyle = 'rgba(38,41,48,0.22)';
  ctx.lineWidth = 2.5;
  for (let gx = -220; gx < W + 260; gx += 90) {
    ctx.beginPath();
    ctx.moveTo(gx, sidewalkY);
    ctx.lineTo(gx - 22, roadY);
    ctx.stroke();
  }

  // Asfalto
  ctx.fillStyle = fullDark ? '#282F40' : '#4E5563';
  ctx.fillRect(-260, roadY, W + 520, H - roadY + 180);
  ctx.fillStyle = fullDark ? '#7B8296' : '#F2CA44';
  for (let rx = -200; rx < W + 240; rx += 92) {
    roundRectPath(ctx, rx, roadY + 62, 48, 9, 4);
    ctx.fill();
  }

  // Poste aceso quando está escuro
  if (fullDark) {
    const px = W * 0.22;
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.moveTo(px, sidewalkY + 4);
    ctx.lineTo(px, sidewalkY - 360);
    ctx.lineTo(px + 55, sidewalkY - 360);
    ctx.stroke();
    drawLampCone(ctx, px + 55, sidewalkY - 352, { topRadius: 16, bottomWidth: 260, length: 380, color: '195, 220, 255', alpha: 0.18 });
  }

  // ---- 2. DIVISÃO SOL AMARELO VS. SOMBRA AZUL ----
  if (!fullDark) {
    if (splitX > -260) {
      ctx.fillStyle = `rgba(255, 224, 102, ${(0.16 * (1 - sunset * 0.5)).toFixed(3)})`;
      ctx.fillRect(-260, -140, splitX + 260, H + 320);
    }
    if (splitX < W + 260) {
      ctx.fillStyle = 'rgba(18, 42, 98, 0.52)';
      ctx.fillRect(splitX, -140, W + 260 - splitX, H + 320);
      // Borda nítida da sombra (como uma régua)
      ctx.strokeStyle = 'rgba(255, 245, 195, 0.52)';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(splitX, -140);
      ctx.lineTo(splitX, H + 180);
      ctx.stroke();
    }
  } else {
    ctx.fillStyle = 'rgba(12, 26, 62, 0.34)';
    ctx.fillRect(-260, -140, W + 520, H + 320);
  }

  ctx.restore();
}

function drawSidePalm(ctx, x, groundY, scale, localTime) {
  const sway = Math.sin(localTime * 1.3) * 0.04;
  ctx.save();
  ctx.translate(x, groundY);
  ctx.scale(scale, scale);

  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 22;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.quadraticCurveTo(14, -95, 28, -195);
  ctx.stroke();
  ctx.strokeStyle = '#B87B4B';
  ctx.lineWidth = 14;
  ctx.stroke();

  ctx.translate(28, -195);
  ctx.rotate(sway);
  for (const a of [-2.7, -2.0, -1.2, -0.4, 0.35]) {
    ctx.save();
    ctx.rotate(a);
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(46, -24, 96, 16);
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
 * Factory padrão lida tanto por render-page.html quanto por preview-project.html.
 */
export function createStoryboard({ width: W = 720, height: H = 1280, fps = 30, timestamps = null } = {}) {
  const duration = 69.8;

  const scenes = [
    // =========================================================================
    // CENA 1 (0.00 - 4.46s): Top-Down Rua das Palmeiras dividida Sol vs Sombra
    // =========================================================================
    {
      id: '01_topdown_intro',
      label: '1. Rua das Palmeiras (Top-Down)',
      start: 0.0,
      end: 4.46,
      render(ctx, { localT, duration: dur }) {
        const cam = new Camera2D();
        const rev = sampleCurve('camRevealOut', Math.min(1, localT / 0.85)).value;
        const drift = sampleCurve('camTopDownDrift', Math.min(1, localT / dur)).value;
        cam.zoom = 1.32 - 0.24 * rev + 0.14 * drift;
        cam.rotation = -0.06 * (1 - rev) + 0.03 * drift;
        cam.withLayer(ctx, W, H, 1.0, () => {
          drawStreetTopDown(ctx, W, H, localT, {
            sunTimeScale: 1.0,
            shadowTimeScale: 0.42,
            shadowProgress: 0.5,
            diagonalSkew: 185,
          });
        });
      },
    },

    // =========================================================================
    // CENA 2 (4.46 - 8.00s): Relógio de pulso cruzando para a sombra e desacelerando
    // =========================================================================
    {
      id: '02_wristwatch_slow',
      label: '2. Relógio de Pulso (timeScale 1.0 -> 0.35)',
      start: 4.46,
      end: 8.0,
      render(ctx, { localT, duration: dur }) {
        const moveU = sampleCurve('camPanSmooth', Math.min(1, localT / 1.45)).value;
        const zoomU = sampleCurve('camRevealOut', Math.min(1, Math.max(0, (localT - 0.9) / 1.4))).value;

        // Fundo dividido verticalmente: amarelo sol à esquerda, azul sombra à direita
        ctx.fillStyle = '#F7E7B4';
        ctx.fillRect(0, 0, W * 0.5, H);
        ctx.fillStyle = '#2B467C';
        ctx.fillRect(W * 0.5, 0, W * 0.5, H);

        // Textura suave de calçada/fundo desfocado
        drawWithBlur(ctx, 5, () => {
          ctx.fillStyle = 'rgba(255,255,255,0.22)';
          ctx.fillRect(0, H * 0.22, W * 0.5, H * 0.56);
          ctx.fillStyle = 'rgba(15, 28, 62, 0.35)';
          ctx.fillRect(W * 0.5, H * 0.22, W * 0.5, H * 0.56);
        });

        const cam = new Camera2D();
        cam.zoom = 1.0 + 0.26 * zoomU;
        cam.x = 24 * zoomU;
        cam.withLayer(ctx, W, H, 1.0, () => {
          // Relógio desliza da esquerda (sol) para a direita (sombra)
          const watchX = W * (0.28 + 0.30 * moveU);
          drawWristwatch(ctx, watchX, H * 0.49, 1.38, localT, {
            timeScale: [
              { t: 0, scale: 1.0 },
              { t: 0.95, scale: 0.32 },
            ],
            initialHour: 15.25,
          });
        });

        // Borda luminosa da sombra sobrepondo o lado direito do quadro
        ctx.fillStyle = 'rgba(16, 38, 92, 0.32)';
        ctx.fillRect(W * 0.5, 0, W * 0.5, H);
        ctx.strokeStyle = 'rgba(255, 245, 195, 0.65)';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(W * 0.5, 0);
        ctx.lineTo(W * 0.5, H);
        ctx.stroke();

        // Micro indicador visual de velocidade
        if (localT > 1.05) {
          const badgePop = sampleCurve('popSubtle', Math.min(1, (localT - 1.05) / 0.28)).value;
          ctx.save();
          ctx.translate(W * 0.72, H * 0.27);
          ctx.scale(badgePop, badgePop);
          roundRectPath(ctx, -64, -24, 128, 48, 24);
          ctx.fillStyle = '#19284C';
          ctx.fill();
          ctx.strokeStyle = '#9BC2F5';
          ctx.lineWidth = 3;
          ctx.stroke();
          ctx.fillStyle = '#FFFFFF';
          ctx.font = '800 24px "Montserrat", sans-serif';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText('0.5x', 0, 1);
          ctx.restore();
        }
      },
    },

    // =========================================================================
    // CENA 3A (8.00 - 12.00s): Plano aberto da calçada partida por uma linha perfeita
    // =========================================================================
    {
      id: '03a_sidewalk_line',
      label: '3A. Linha Perfeita na Calçada',
      start: 8.0,
      end: 12.0,
      render(ctx, { t, localT, duration: dur }) {
        const cam = new Camera2D();
        const pan = sampleCurve('camPanSmooth', Math.min(1, localT / dur)).value;
        cam.zoom = 1.06 + 0.08 * pan;
        cam.x = -38 + 76 * pan;
        cam.withLayer(ctx, W, H, 1.0, () => {
          drawPalmeirasSidewalk(ctx, W, H, t, { splitX: W * 0.5 });
          // Morador no sol (1.0x) vs morador na sombra (0.35x) convivendo no mesmo plano!
          drawCharacter(ctx, { ...VIZINHO_A, x: W * 0.26 + localT * 26, y: H * 0.84, scale: 0.92, t, timeScale: 1.0, walk: true, expression: 'neutral' });
          drawCharacter(ctx, { ...HOMEM_SOMBRA, x: W * 0.72 - localT * 6, y: H * 0.84, scale: 0.92, t, timeScale: 0.28, walk: true, expression: 'neutral' });
        });
      },
    },

    // =========================================================================
    // CENA 3B (12.00 - 14.70s): Lado amarelo — vida corre normal (rápido)
    // =========================================================================
    {
      id: '03b_sun_normal',
      label: '3B. Sol Amarelo (1.25x Normal)',
      start: 12.0,
      end: 14.7,
      render(ctx, { t, localT, duration: dur }) {
        const cam = new Camera2D();
        const pan = sampleCurve('camPanSmooth', Math.min(1, localT / dur)).value;
        cam.zoom = 1.28;
        cam.x = -125 + 65 * pan;
        cam.y = 35;
        cam.withLayer(ctx, W, H, 1.0, () => {
          drawPalmeirasSidewalk(ctx, W, H, t, { splitX: W * 0.82 });
          drawCharacter(ctx, { ...VIZINHO_B, x: W * 0.20 + localT * 52, y: H * 0.85, scale: 1.15, t, timeScale: 1.3, walk: true, expression: 'happy', armPose: 'wave' });
          drawCharacter(ctx, { ...VIZINHO_A, x: W * 0.44 + localT * 46, y: H * 0.85, scale: 1.18, t, timeScale: 1.25, walk: true, expression: 'neutral' });
        });
      },
    },

    // =========================================================================
    // CENA 3C (14.70 - 18.85s): Whip-Pan H -> Sombra azul (0.12x eternidade)
    // =========================================================================
    {
      id: '03c_shadow_slow',
      label: '3C. Whip-Pan H -> Sombra Azul (0.12x)',
      start: 14.7,
      end: 18.85,
      transitionIn: { type: 'whipPanH', duration: 0.24, direction: -1, blurGain: 16 },
      render(ctx, { t, localT, duration: dur }) {
        const cam = new Camera2D();
        const push = sampleCurve('camPushInSlow', Math.min(1, localT / dur)).value;
        cam.zoom = 1.16 + 0.18 * push;
        cam.x = 70;
        cam.y = 32;
        cam.withLayer(ctx, W, H, 1.0, () => {
          drawPalmeirasSidewalk(ctx, W, H, t, { splitX: W * 0.14, timeScale: 0.12 });
          drawCharacter(ctx, {
            ...HOMEM_SOMBRA,
            x: W * 0.56 + localT * 4.5,
            y: H * 0.84,
            scale: 1.24,
            t: localT + 0.35,
            timeScale: 0.12, // Quase congelado!
            walk: true,
            walkFreq: 1.8,
            expression: 'neutral',
            seed: 4,
          });
        });
        drawBokeh(ctx, W, H, localT, { timeScale: 0.12, count: 16, minR: 3, maxR: 12, color: '165, 205, 255' });
      },
    },

    // =========================================================================
    // CENA 4 (18.85 - 22.45s): Folha seca cai rápido e congela ao entrar na sombra
    // =========================================================================
    {
      id: '04_falling_leaf',
      label: '4. Folha Quase Congelada no Ar',
      start: 18.85,
      end: 22.45,
      render(ctx, { t, localT, duration: dur }) {
        // Fundo desfocado com DoF dividido diagonalmente (topo-esq sol -> centro/dir sombra)
        drawWithBlur(ctx, 7, () => {
          drawPalmeirasSidewalk(ctx, W, H, t, { splitX: W * 0.44, timeScale: 0.1 });
        });

        // Linha diagonal luminosa dividindo o plano da folha
        ctx.save();
        ctx.fillStyle = 'rgba(18, 42, 98, 0.38)';
        ctx.beginPath();
        ctx.moveTo(W * 0.58, 0);
        ctx.lineTo(W, 0);
        ctx.lineTo(W, H);
        ctx.lineTo(W * 0.22, H);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = 'rgba(255, 245, 195, 0.6)';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(W * 0.58, 0);
        ctx.lineTo(W * 0.22, H);
        ctx.stroke();
        ctx.restore();

        // Folha cai rápido até t=1.15s, cruza a borda azul e freia para timeScale 0.08!
        const { localTime: leafT } = resolveEntityTime(localT, [
          { t: 0, scale: 1.0 },
          { t: 1.15, scale: 0.08 },
        ]);
        const leafX = W * 0.28 + leafT * 175 + Math.sin(leafT * 3.8) * 32;
        const leafY = H * 0.16 + leafT * 310;
        const leafRot = -0.3 + leafT * 1.4 + Math.sin(leafT * 4) * 0.25;

        const tilt = sampleCurve('camPanSmooth', Math.min(1, localT / 1.8)).value;
        const cam = new Camera2D();
        cam.zoom = 1.08 + 0.14 * tilt;
        cam.y = -70 + 135 * tilt;
        cam.withLayer(ctx, W, H, 1.0, () => {
          drawFallingLeaf(ctx, leafX, leafY, 1.45, leafRot, { color: '#D9863B' });
        });

        drawBokeh(ctx, W, H, localT, { timeScale: 0.12, count: 14, minR: 4, maxR: 15, color: '210, 232, 255' });
      },
    },

    // =========================================================================
    // CENA 5A (22.45 - 25.95s): Placa da Regra do Bairro
    // =========================================================================
    {
      id: '05a_rule_sign',
      label: '5A. Placa da Regra do Bairro',
      start: 22.45,
      end: 25.95,
      render(ctx, { t, localT, duration: dur }) {
        drawWithBlur(ctx, 5, () => {
          drawPalmeirasSidewalk(ctx, W, H, t, { splitX: W * 0.5, sunset: 0.25 });
        });

        const cam = new Camera2D();
        const rev = sampleCurve('camRevealOut', Math.min(1, localT / 0.55)).value;
        const push = sampleCurve('camPushInSlow', Math.min(1, localT / dur)).value;
        cam.zoom = 0.92 + 0.16 * rev + 0.08 * push;
        cam.withLayer(ctx, W, H, 1.0, () => {
          drawShadowRuleSign(ctx, W * 0.5, H * 0.45, 1.18, localT);
        });
      },
    },

    // =========================================================================
    // CENA 5B (25.95 - 29.10s): Whip-Pan V -> Moradores correndo no entardecer
    // =========================================================================
    {
      id: '05b_sunset_rush',
      label: '5B. Whip-Pan V -> Correria no Entardecer',
      start: 25.95,
      end: 29.1,
      transitionIn: { type: 'whipPanV', duration: 0.24, direction: -1, blurGain: 15 },
      render(ctx, { localT, duration: dur }) {
        const u = Math.min(1, localT / dur);
        const cam = new Camera2D();
        const drift = sampleCurve('camTopDownDrift', u).value;
        cam.zoom = 1.24 - 0.18 * drift;
        cam.withLayer(ctx, W, H, 1.0, () => {
          drawStreetTopDown(ctx, W, H, localT, {
            sunTimeScale: 1.35,
            shadowTimeScale: 0.4,
            shadowProgress: 0.46 + 0.18 * u,
            diagonalSkew: 150,
            sunsetTint: 0.65,
            rushToSun: true,
          });
        });
      },
    },

    // =========================================================================
    // CENA 6 (29.10 - 34.70s): Seu Antônio em casa com o exame médico
    // =========================================================================
    {
      id: '06_antonio_diagnosis',
      label: '6. Seu Antônio — O Diagnóstico',
      start: 29.1,
      end: 34.7,
      render(ctx, { t, localT, duration: dur }) {
        const cam = new Camera2D();
        const push = sampleCurve('camPushInSlow', Math.min(1, localT / dur)).value;
        // Sub-beat aos 2.6s: câmera aproxima mais do rosto dele para aumentar intimidade
        const beat2 = sampleCurve('camPanSmooth', Math.min(1, Math.max(0, (localT - 2.4) / 2.2))).value;
        cam.zoom = 1.0 + 0.12 * push + 0.16 * beat2;
        cam.y = -25 - 45 * beat2;

        const tableY = H * 0.72;
        cam.withLayer(ctx, W, H, 1.0, () => {
          drawWithBlur(ctx, 2.5, () => {
            drawInteriorRoom(ctx, W, H, t, { tableY, showTable: false });
          });

          // Seu Antônio sentado atrás da mesa
          drawCharacter(ctx, {
            ...SEU_ANTONIO,
            x: W * 0.46,
            y: tableY + 135,
            scale: 1.42,
            t: localT,
            expression: 'sad',
            armPose: 'idle',
            leftArmAngle: -0.35,
            rightArmAngle: 0.35,
            seed: 12,
          });

          drawForegroundTable(ctx, W, H, tableY);

          // Papel do exame sobre a mesa
          const paperTilt = Math.sin(localT * 1.1) * 0.03;
          drawMedicalPaper(ctx, W * 0.48, tableY + 62, 1.08, -0.08 + paperTilt);
        });
      },
    },

    // =========================================================================
    // CENA 7 (34.70 - 37.85s): Inserto Emocional — Ultrassom & Calendário Dezembro
    // =========================================================================
    {
      id: '07_ultrasound_calendar',
      label: '7. Ultrassom + Calendário Dezembro',
      start: 34.7,
      end: 37.85,
      render(ctx, { localT, duration: dur }) {
        // Fundo quente de sala/madeira
        const bg = ctx.createLinearGradient(0, 0, 0, H);
        bg.addColorStop(0, '#D9CFC0');
        bg.addColorStop(0.58, '#C8BBA7');
        bg.addColorStop(0.581, '#A4754B');
        bg.addColorStop(1, '#7D5432');
        ctx.fillStyle = bg;
        ctx.fillRect(0, 0, W, H);

        // Pan suave do ultrassom (esquerda) para o calendário DEZEMBRO (direita)
        const pan = sampleCurve('camPanSmooth', Math.min(1, Math.max(0, (localT - 0.5) / 1.9))).value;
        const circleProg = sampleCurve('poseSnap', Math.min(1, Math.max(0, (localT - 1.45) / 0.75))).value;

        const cam = new Camera2D();
        cam.zoom = 1.18;
        cam.x = -75 + 150 * pan;
        cam.y = -20;

        cam.withLayer(ctx, W, H, 1.0, () => {
          drawWallCalendar(ctx, W * 0.64, H * 0.42, 1.08, circleProg, { month: 'DEZEMBRO', highlightDay: 22 });
          drawUltrasoundPhoto(ctx, W * 0.30, H * 0.56, 1.15, -0.09);
        });

        drawSunRays(ctx, W, H, localT, { alpha: 0.16 });
        drawBokeh(ctx, W, H, localT, { count: 14, minR: 6, maxR: 22, color: '255, 236, 185' });
      },
    },

    // =========================================================================
    // CENA 8A (37.85 - 41.55s): Seu Antônio sai com a cadeira de praia dobrada
    // =========================================================================
    {
      id: '08a_antonio_chair',
      label: '8A. Pegando a Cadeira de Praia',
      start: 37.85,
      end: 41.55,
      render(ctx, { t, localT, duration: dur }) {
        const u = Math.min(1, localT / dur);
        const cam = new Camera2D();
        cam.zoom = 1.12;
        cam.x = -45 + 95 * sampleCurve('camPanSmooth', u).value;

        cam.withLayer(ctx, W, H, 1.0, () => {
          drawPalmeirasSidewalk(ctx, W, H, t, { splitX: W * 0.72, sunset: 0.18 });
          const ax = W * 0.24 + u * 210;
          drawCharacter(ctx, {
            ...SEU_ANTONIO,
            x: ax,
            y: H * 0.85,
            scale: 1.08,
            t: localT,
            timeScale: 1.0,
            walk: true,
            expression: 'neutral',
          });
          // Cadeira dobrada debaixo do braço
          drawBeachChair(ctx, ax + 46, H * 0.85 - 122, 0.92, { folded: true });
        });
      },
    },

    // =========================================================================
    // CENA 8B (41.55 - 44.45s): Cruzando a linha escura e sentando na cadeira
    // =========================================================================
    {
      id: '08b_antonio_sits',
      label: '8B. Cruzando a Linha & Sentando',
      start: 41.55,
      end: 44.45,
      render(ctx, { t, localT, duration: dur }) {
        const cam = new Camera2D();
        const push = sampleCurve('camPushInSlow', Math.min(1, localT / dur)).value;
        cam.zoom = 1.14 + 0.12 * push;
        cam.y = 36;

        const splitX = W * 0.44;
        const crossU = sampleCurve('camPanSmooth', Math.min(1, localT / 1.35)).value;
        const settled = localT >= 1.35;

        cam.withLayer(ctx, W, H, 1.0, () => {
          drawPalmeirasSidewalk(ctx, W, H, t, { splitX, sunset: 0.24, timeScale: 0.45 });

          // Cadeira já aberta esperando no lado azul após cruzar
          const chairPop = settled ? sampleCurve('popSubtle', Math.min(1, (localT - 1.2) / 0.35)).value : 0;
          if (chairPop > 0.01) {
            drawBeachChair(ctx, W * 0.65, H * 0.84, 1.18 * chairPop, { facing: -1 });
          }

          const ax = settled ? W * 0.65 : W * 0.36 + crossU * (W * 0.29);
          const ay = settled ? H * 0.84 - 16 : H * 0.85;
          drawCharacter(ctx, {
            ...SEU_ANTONIO,
            x: ax,
            y: ay,
            scale: 1.04,
            t: localT,
            timeScale: settled ? 0.32 : 1.0,
            walk: !settled,
            expression: settled ? 'sleeping' : 'neutral',
          });
        });
      },
    },

    // =========================================================================
    // CENA 9A (44.45 - 46.70s): Whip-Pan H -> Vizinhos gritam no lado do sol
    // =========================================================================
    {
      id: '09a_neighbors_shout',
      label: '9A. Vizinhos Gritando (1.3x)',
      start: 44.45,
      end: 46.7,
      transitionIn: { type: 'whipPanH', duration: 0.22, direction: 1, blurGain: 15 },
      render(ctx, { t, localT, duration: dur }) {
        const cam = new Camera2D();
        cam.zoom = 1.2 + 0.08 * sampleCurve('camPushInSlow', Math.min(1, localT / dur)).value;
        cam.x = -65;
        cam.y = 26;

        cam.withLayer(ctx, W, H, 1.0, () => {
          drawPalmeirasSidewalk(ctx, W, H, t, { splitX: W * 0.78, sunset: 0.32 });
          drawSoundWaves(ctx, W * 0.44, H * 0.60, localT, { timeScale: 1.25, color: '#F5CC38', maxRadius: 190, period: 0.9 });
          drawCharacter(ctx, { ...VIZINHO_A, x: W * 0.30, y: H * 0.85, scale: 1.16, t: localT, timeScale: 1.3, armPose: 'bothUp', expression: 'shocked' });
          drawCharacter(ctx, { ...VIZINHO_B, x: W * 0.52, y: H * 0.85, scale: 1.12, t: localT, timeScale: 1.3, armPose: 'wave', expression: 'shocked' });
        });
      },
    },

    // =========================================================================
    // CENA 9B (46.70 - 51.30s): Close no Seu Antônio — Sorriso em câmera lenta (0.16x)
    // =========================================================================
    {
      id: '09b_slow_smile',
      label: '9B. Sorriso em Câmera Lenta (0.16x)',
      start: 46.7,
      end: 51.3,
      render(ctx, { t, localT, duration: dur }) {
        // Fundo azul profundo com DoF forte
        drawWithBlur(ctx, 7, () => {
          drawPalmeirasSidewalk(ctx, W, H, t, { splitX: 0, sunset: 0.42, timeScale: 0.16 });
        });

        const cam = new Camera2D();
        const push = sampleCurve('camPushInSlow', Math.min(1, localT / dur)).value;
        cam.zoom = 1.02 + 0.14 * push;
        cam.y = -20 * push;

        // Braço erguendo muito devagar + sorriso formando aos 1.45s
        const handLift = sampleCurve('camPanSmooth', Math.min(1, localT / 3.4)).value;
        const isSmiling = localT >= 1.45;

        cam.withLayer(ctx, W, H, 1.0, () => {
          drawBeachChair(ctx, W * 0.5, H * 0.96, 1.75, { facing: -1 });
          drawCharacter(ctx, {
            ...SEU_ANTONIO,
            x: W * 0.5,
            y: H * 0.94,
            scale: 1.72,
            t: localT,
            timeScale: 0.16,
            expression: isSmiling ? 'happy' : 'neutral',
            armPose: 'idle',
            leftArmAngle: 0.1,
            rightArmAngle: -0.25 - handLift * 2.15,
            seed: 22,
          });
          // Folha quase estática atrás para reforçar visualmente o 0.16x
          drawFallingLeaf(ctx, W * 0.18 + localT * 4, H * 0.34 + localT * 7, 0.95, 0.4 + localT * 0.08);
        });

        // Banho suave azulado de sombra sobre o close
        ctx.fillStyle = 'rgba(20, 46, 102, 0.24)';
        ctx.fillRect(0, 0, W, H);
        drawBokeh(ctx, W, H, localT, { timeScale: 0.16, count: 16, minR: 4, maxR: 16, color: '185, 220, 255' });
      },
    },

    // =========================================================================
    // CENA 10A (51.30 - 54.80s): "Ganhar tempo" — céu escurecendo sobre a cadeira
    // =========================================================================
    {
      id: '10a_sunset_watch',
      label: '10A. Pôr do Sol Chegando',
      start: 51.3,
      end: 54.8,
      render(ctx, { t, localT, duration: dur }) {
        const u = Math.min(1, localT / dur);
        const sunset = 0.45 + 0.42 * u;
        const splitX = W * (0.42 - 0.22 * u);

        const cam = new Camera2D();
        cam.zoom = 1.02 + 0.08 * sampleCurve('camPushInSlow', u).value;
        cam.withLayer(ctx, W, H, 1.0, () => {
          drawPalmeirasSidewalk(ctx, W, H, t, { splitX, sunset, timeScale: 0.25 });
          drawBeachChair(ctx, W * 0.62, H * 0.85, 1.18, { facing: -1 });
          drawCharacter(ctx, {
            ...SEU_ANTONIO,
            x: W * 0.62,
            y: H * 0.83,
            scale: 1.02,
            t: localT,
            timeScale: 0.2,
            expression: 'neutral',
          });
        });
      },
    },

    // =========================================================================
    // CENA 10B (54.80 - 58.65s): Às seis da tarde, o sol some atrás dos prédios
    // =========================================================================
    {
      id: '10b_sun_disappears',
      label: '10B. O Sol Some às 18h',
      start: 54.8,
      end: 58.65,
      render(ctx, { localT, duration: dur }) {
        const u = Math.min(1, localT / dur);
        const dropU = sampleCurve('camPanSmooth', Math.min(1, localT / 2.65)).value;
        const gone = localT >= 2.35;

        // Shake micro exatamente quando o sol apaga atrás dos prédios ("sumiu" ~2.2s)
        const sh = localT >= 2.25 ? shakeDecay(localT - 2.25, SHAKE_PRESETS.shakeMicro) : { x: 0, y: 0, rot: 0 };

        const cam = new Camera2D();
        cam.y = 40 - 75 * sampleCurve('camPanSmooth', u).value;
        cam.shakeX = sh.x;
        cam.shakeY = sh.y;

        cam.withLayer(ctx, W, H, 1.0, () => {
          // Céu indo de laranja ardente -> roxo profundo -> noite azul-escura
          const sky = ctx.createLinearGradient(0, 0, 0, H);
          sky.addColorStop(0, lerpHex('#4A326B', '#101933', u));
          sky.addColorStop(0.55, lerpHex('#C85E48', '#1C2A52', u));
          sky.addColorStop(1, lerpHex('#F5A94C', '#243564', u));
          ctx.fillStyle = sky;
          ctx.fillRect(0, 0, W, H);

          // Grande disco solar descendo atrás do horizonte de prédios
          const sunY = H * (0.36 + 0.36 * dropU);
          const halo = ctx.createRadialGradient(W * 0.5, sunY, 30, W * 0.5, sunY, 260);
          halo.addColorStop(0, `rgba(255, 224, 128, ${(0.85 * (1 - dropU * 0.85)).toFixed(3)})`);
          halo.addColorStop(1, 'rgba(255, 160, 70, 0)');
          ctx.fillStyle = halo;
          ctx.beginPath();
          ctx.arc(W * 0.5, sunY, 260, 0, Math.PI * 2);
          ctx.fill();

          ctx.beginPath();
          ctx.arc(W * 0.5, sunY, 96, 0, Math.PI * 2);
          ctx.fillStyle = '#FFE078';
          ctx.fill();

          // Silhueta escura dos prédios engolindo o sol
          ctx.fillStyle = '#151D33';
          ctx.strokeStyle = OUTLINE;
          ctx.lineWidth = 4;
          const skyline = [
            [-20, H * 0.54, 170, H * 0.55],
            [135, H * 0.47, 165, H * 0.60],
            [285, H * 0.52, 160, H * 0.55],
            [430, H * 0.44, 155, H * 0.65],
            [570, H * 0.50, 180, H * 0.58],
          ];
          for (const [bx, by, bw, bh] of skyline) {
            ctx.fillRect(bx, by, bw, bh);
            ctx.strokeRect(bx, by, bw, bh);
          }

          if (gone) {
            const darkFade = Math.min(0.45, (localT - 2.35) * 0.5);
            ctx.fillStyle = `rgba(10, 18, 42, ${darkFade.toFixed(3)})`;
            ctx.fillRect(0, 0, W, H);
          }
        });
      },
    },

    // =========================================================================
    // CENA 11A (58.65 - 60.90s): A sombra engole a rua inteira (Top-Down)
    // =========================================================================
    {
      id: '11a_shadow_swallows',
      label: '11A. A Sombra Engole a Rua Inteira',
      start: 58.65,
      end: 60.9,
      render(ctx, { localT, duration: dur }) {
        const sweep = sampleCurve('camRevealOut', Math.min(1, localT / 0.85)).value;
        const shadowProgress = 0.48 + 0.52 * sweep;

        const cam = new Camera2D();
        cam.zoom = 1.28 - 0.24 * sweep;
        cam.withLayer(ctx, W, H, 1.0, () => {
          drawStreetTopDown(ctx, W, H, localT, {
            sunTimeScale: Math.max(0, 1 - sweep * 1.4),
            shadowTimeScale: 0.0, // Estátuas congeladas!
            shadowProgress,
            diagonalSkew: 140,
            sunsetTint: 0.9,
          });
        });
      },
    },

    // =========================================================================
    // CENA 11B (60.90 - 62.95s): O relógio da praça trava às 18:00
    // =========================================================================
    {
      id: '11b_clock_freezes',
      label: '11B. Relógio da Praça Trava (18:00)',
      start: 60.9,
      end: 62.95,
      render(ctx, { localT, duration: dur }) {
        const freezeAt = 1.12; // 60.90 + 1.12 = 62.02s ("travou.")
        const sh = localT >= freezeAt ? shakeDecay(localT - freezeAt, SHAKE_PRESETS.shakeMicro) : { x: 0, y: 0, rot: 0 };

        // Céu noturno azul-escuro
        const sky = ctx.createLinearGradient(0, 0, 0, H);
        sky.addColorStop(0, '#101830');
        sky.addColorStop(1, '#202E54');
        ctx.fillStyle = sky;
        ctx.fillRect(0, 0, W, H);

        const cam = new Camera2D();
        const rev = sampleCurve('camRevealOut', Math.min(1, localT / 0.45)).value;
        cam.zoom = 0.94 + 0.22 * rev;
        cam.shakeX = sh.x;
        cam.shakeY = sh.y;

        cam.withLayer(ctx, W, H, 1.0, () => {
          drawTownClock(ctx, W * 0.5, H * 0.48, 1.25, localT, { freezeAt });
        });
      },
    },

    // =========================================================================
    // CENA 12A (62.95 - 66.85s): Calçada azul-escura — a cadeira continuava lá
    // =========================================================================
    {
      id: '12a_empty_chair_wide',
      label: '12A. A Cadeira Continuava Lá',
      start: 62.95,
      end: 66.85,
      render(ctx, { t, localT, duration: dur }) {
        const u = Math.min(1, localT / dur);
        const cam = new Camera2D();
        const pan = sampleCurve('camPanSmooth', u).value;
        cam.zoom = 1.04 + 0.16 * pan;
        cam.x = -55 + 95 * pan;
        cam.y = 22 * pan;

        cam.withLayer(ctx, W, H, 1.0, () => {
          drawPalmeirasSidewalk(ctx, W, H, t, { fullDark: true, timeScale: 0.05 });
          // Cadeira de praia sozinha na calçada com a foto do ultrassom no assento!
          drawBeachChair(ctx, W * 0.58, H * 0.85, 1.22, { facing: -1, showUltrasound: true });
        });
        drawBokeh(ctx, W, H, localT, { timeScale: 0.05, count: 14, minR: 3, maxR: 10, color: '175, 205, 245' });
      },
    },

    // =========================================================================
    // CENA 12B (66.85 - 69.80s): Plot Twist — Close no assento vazio + Ultrassom -> Preto
    // =========================================================================
    {
      id: '12b_ultrasound_twist',
      label: '12B. Completamente Vazia (Ultrassom)',
      start: 66.85,
      end: 69.8,
      render(ctx, { localT, duration: dur }) {
        // Corte seco para preto nos últimos 0.35s
        if (localT >= dur - 0.35) {
          ctx.fillStyle = '#000000';
          ctx.fillRect(0, 0, W, H);
          return;
        }

        const push = sampleCurve('camPushInSlow', Math.min(1, localT / (dur - 0.35))).value;
        const cam = new Camera2D();
        cam.zoom = 1.0 + 0.16 * push;

        cam.withLayer(ctx, W, H, 1.0, () => {
          // Close-up do tecido listrado azul e branco do assento da cadeira de praia
          ctx.fillStyle = '#2B5694';
          ctx.fillRect(-80, -80, W + 160, H + 160);
          ctx.fillStyle = '#BCC8DC';
          for (let sx = -40; sx < W + 100; sx += 116) {
            ctx.fillRect(sx, -80, 52, H + 160);
          }

          // Tubos de alumínio nas bordas superior e inferior do assento
          ctx.fillStyle = '#8F9BB0';
          ctx.strokeStyle = OUTLINE;
          ctx.lineWidth = 6;
          ctx.fillRect(-80, 60, W + 160, 42);
          ctx.strokeRect(-80, 60, W + 160, 42);
          ctx.fillRect(-80, H - 180, W + 160, 42);
          ctx.strokeRect(-80, H - 180, W + 160, 42);

          // Sombra ambiente fria noturna sobre o tecido
          const vig = ctx.createRadialGradient(W * 0.5, H * 0.46, 80, W * 0.5, H * 0.46, H * 0.65);
          vig.addColorStop(0, 'rgba(18, 34, 72, 0.15)');
          vig.addColorStop(1, 'rgba(8, 16, 38, 0.72)');
          ctx.fillStyle = vig;
          ctx.fillRect(-80, -80, W + 160, H + 160);

          // Foto do ultrassom repousando sozinha sobre o assento vazio
          drawUltrasoundPhoto(ctx, W * 0.5, H * 0.47, 1.68, -0.07);
        });
      },
    },
  ];

  return {
    title: 'A Sombra de Meia Velocidade — Rua das Palmeiras',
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
      subtlePop: false,
    },
  };
}
