/**
 * projects/contador-de-encontros/storyboard.js
 * "O Contador de Encontros" — 44 micro-planos sincronizados ao frame com timestamps.json (99,80 s)
 *
 * Referências de produção:
 * - Vídeos-raiz ex 1, ex 2, ex 3 + style_brain.md + expressões/movimentos de Rua das Palmeiras 2
 * - Estilo, tema de terror de regra de mundo e filtro de terror de ex 5.mp4
 *   (grão analógico de papel, vinheta progressiva, spotlight cônico, azul-noturno e P&B + círculos vermelhos)
 * - 3 mundos novos modulares (`night-garage.js`, `kitchen-terror.js`, `backyard-gate.js`)
 *   + 3 mundos reaproveitados (`street-side.js`, `street-topdown.js`, `interior-room.js`)
 */

import { anticipateTime } from '../../engine/core/timeline.js';
import { sampleCurve, shakeDecay } from '../../engine/core/easing.js';
import { Camera2D } from '../../engine/core/camera2d.js';
import { composeThreeLayers } from '../../engine/core/composition.js';
import { drawCharacter } from '../../library/characters/rig-base.js';
import { CONTADOR_CAST, drawCounterTag } from '../../library/characters/presets/contador-cast.js';
import { drawStreetSide } from '../../library/environments/street-side.js';
import { drawStreetTopDown } from '../../library/environments/street-topdown.js';
import { drawInteriorRoom } from '../../library/environments/interior-room.js';
import { drawNightGarage } from '../../library/environments/night-garage.js';
import { drawKitchenTerror } from '../../library/environments/kitchen-terror.js';
import { drawBackyardGate } from '../../library/environments/backyard-gate.js';
import { applyHorrorFilter } from '../../library/postfx/horror-filter.js';
import {
  drawCounterDropInsert,
  drawGarageHoodInsert,
  drawKeysDropTableInsert,
  drawPhoneMessageInsert,
  drawTiagoHandOnGlassClose,
  drawRenatoKeyHandInsert,
  drawLockedHandleInsert,
  drawCamilaPullKeyInsert,
  drawLightSwitchOffInsert,
} from '../../library/props/counter-inserts.js';

function clamp01(v) {
  return Math.max(0, Math.min(1, v));
}

function lerp(a, b, u) {
  return a + (b - a) * clamp01(u);
}

function handheldDrift(t, { ampX = 7.5, ampY = 5.5, ampRotDeg = 0.55, seed = 1 } = {}) {
  const x = Math.sin(t * 1.45 + seed * 1.7) * ampX + Math.sin(t * 3.1 + seed) * (ampX * 0.34);
  const y = Math.cos(t * 1.25 + seed * 2.3) * ampY + Math.sin(t * 2.7 + seed * 0.6) * (ampY * 0.28);
  const rot = Math.sin(t * 1.15 + seed * 1.3) * ampRotDeg * (Math.PI / 180);
  return { x, y, rot };
}

function applyImpactShake(cam, dt, {
  amplitude = 11,
  frequency = 34,
  decay = 10.0,
  rotAmplitude = 0.012,
  seed = 11,
} = {}) {
  if (dt < 0 || dt > 0.45) return cam;
  const s = shakeDecay(dt, { amplitude, frequency, decay, rotAmplitude, seed });
  cam.shakeX += s.x;
  cam.shakeY += s.y;
  cam.shakeRot += s.rot;
  return cam;
}

function snapZoomCurve(localT, dur, { startZoom = 1.0, peakZoom = 1.16, endZoom = 1.22, snapDur = 0.26 } = {}) {
  if (localT <= snapDur) {
    const e = sampleCurve('easeOutExpo', clamp01(localT / Math.max(snapDur, 0.05))).value;
    return lerp(startZoom, peakZoom, e);
  }
  const tailU = clamp01((localT - snapDur) / Math.max(dur - snapDur, 0.05));
  const e = sampleCurve('camPushInSlow', tailU).value;
  return lerp(peakZoom, endZoom, e);
}

/**
 * Desenha um carro calmo passando no asfalto em P43 (escala realista na pista).
 */
function drawPassingStreetCar(ctx, x, y) {
  ctx.save();
  ctx.translate(x, y);
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  ctx.strokeStyle = '#262930';
  ctx.lineWidth = 3.5;

  // Sombra ancorada no asfalto
  ctx.fillStyle = 'rgba(12, 16, 24, 0.42)';
  ctx.beginPath();
  ctx.ellipse(0, 32, 108, 15, 0, 0, Math.PI * 2);
  ctx.fill();

  // Cabine
  ctx.fillStyle = '#738294';
  ctx.beginPath();
  ctx.moveTo(-62, -4);
  ctx.lineTo(-34, -44);
  ctx.lineTo(44, -44);
  ctx.lineTo(68, -4);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Vidros
  ctx.fillStyle = '#36465B';
  ctx.beginPath();
  ctx.moveTo(-48, -8);
  ctx.lineTo(-26, -36);
  ctx.lineTo(36, -36);
  ctx.lineTo(54, -8);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Corpo
  ctx.fillStyle = '#8596A8';
  ctx.beginPath();
  ctx.roundRect(-104, -8, 208, 42, 14);
  ctx.fill();
  ctx.stroke();

  // Rodas
  for (const wx of [-58, 58]) {
    ctx.fillStyle = '#1E232D';
    ctx.beginPath();
    ctx.arc(wx, 30, 18, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#AEB8C4';
    ctx.beginPath();
    ctx.arc(wx, 30, 8, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

export function createStoryboard({ width: W = 720, height: H = 1280, fps = 30 } = {}) {
  const duration = 99.80;
  const ant = (sec, f = 2) => anticipateTime(sec, f, fps);

  const scenes = [
    // =========================================================================
    // ATO 1 — A REGRA DO MUNDO & A PAZ DE TIAGO (0.00 – 19.00 s | P01–P09)
    // =========================================================================
    {
      id: 'P01_world_rule_street',
      label: 'P01. Abertura: Rua com Contadores',
      framing: 'wide',
      start: 0.00,
      end: 2.46,
      render(ctx, { t, localT, duration: dur }) {
        const u = clamp01(localT / dur);
        const cam = new Camera2D({ zoom: lerp(1.03, 1.09, u), x: lerp(-22, 24, u), y: -12 });
        applyImpactShake(cam, localT, { amplitude: 7, decay: 12, seed: 1 });
        composeThreeLayers(ctx, W, H, cam, {
          t,
          bgParallax: 0.78,
          midParallax: 1.0,
          fgParallax: 1.24,
          background: (c) => drawStreetSide(c, W, H, t, { mode: 'sunny', cinematicSun: true }),
          midground: (c) => {
            const walkX1 = 175 + localT * 38;
            const walkX2 = 545 - localT * 34;
            drawCharacter(c, { ...CONTADOR_CAST.pedestreA, x: walkX1, y: 1010, scale: 0.92, facing: 1, viewAngle: 'threeQuarter', walk: true, expression: 'neutral', t });
            drawCharacter(c, { ...CONTADOR_CAST.pedestreB, x: walkX2, y: 1018, scale: 0.90, facing: -1, viewAngle: 'threeQuarter', walk: true, expression: 'neutral', t });
            drawCounterTag(c, walkX1, 668, '920', { t, scale: 0.95 });
            drawCounterTag(c, walkX2, 678, '4.100', { t, scale: 0.95 });
          },
        });
        applyHorrorFilter(ctx, W, H, t, { grainAlpha: 0.22, vignette: 0.46, desaturate: 0.28 });
      },
    },

    {
      id: 'P02_rule_closeup_number',
      label: 'P02. Close-up Pedestre & Número 4.100',
      framing: 'closeup',
      start: 2.46,
      end: 6.28,
      render(ctx, { t, localT, duration: dur }) {
        const u = clamp01(localT / dur);
        const d = handheldDrift(t, { ampX: 7, ampY: 5, seed: 2 });
        const shift = localT > 1.45 ? sampleCurve('easeInOutCubic', clamp01((localT - 1.45) / 0.5)).value : 0;
        const cam = new Camera2D({
          zoom: lerp(1.04, 1.12, u),
          x: d.x + lerp(-12, 14, shift),
          y: d.y + lerp(8, -14, u),
          rotation: d.rot,
        });
        composeThreeLayers(ctx, W, H, cam, {
          t,
          bgBlurPx: 8,
          bgParallax: 1.0,
          background: (c) => drawStreetSide(c, W, H, t, { mode: 'sunny', cinematicSun: true }),
          midground: (c) => {
            drawCharacter(c, {
              ...CONTADOR_CAST.pedestreA,
              x: 360,
              y: 1410,
              scale: 2.95,
              facing: 1,
              viewAngle: 'threeQuarter',
              expression: 'neutral',
              t,
            });
            const popAlpha = clamp01((t - ant(3.02, 2)) / 0.22);
            drawCounterTag(c, 368, 225, '4.100', { t, scale: 1.25, alpha: Math.max(0.25, popAlpha) });
          },
        });
        applyHorrorFilter(ctx, W, H, t, { grainAlpha: 0.24, vignette: 0.52, desaturate: 0.30 });
      },
    },

    {
      id: 'P03_insert_drop_to_one',
      label: 'P03. Inserto: Contador Caindo pra 1',
      framing: 'insert',
      start: 6.28,
      end: 7.56,
      render(ctx, { t, localT, duration: dur }) {
        const u = clamp01(localT / dur);
        const cam = new Camera2D({ zoom: snapZoomCurve(localT, dur, { startZoom: 1.0, peakZoom: 1.15, endZoom: 1.20 }) });
        applyImpactShake(cam, t - ant(7.10, 1), { amplitude: 10, decay: 11, seed: 3 });
        composeThreeLayers(ctx, W, H, cam, {
          t,
          midground: (c) => drawCounterDropInsert(c, W, H, t, { mode: 'dropToOne', progress: u }),
        });
        applyHorrorFilter(ctx, W, H, t, { grainAlpha: 0.28, vignette: 0.66, desaturate: 0.12 });
      },
    },

    {
      id: 'P04_farewell_dusk',
      label: 'P04. Hora de se Despedir (Poste Frio)',
      framing: 'medium',
      start: 7.56,
      end: 9.24,
      render(ctx, { t, localT, duration: dur }) {
        const u = clamp01(localT / dur);
        const cam = new Camera2D({ zoom: lerp(1.12, 1.02, sampleCurve('camRevealOut', u).value), y: lerp(-12, 6, u) });
        composeThreeLayers(ctx, W, H, cam, {
          t,
          bgParallax: 1.0,
          midParallax: 1.0,
          background: (c) => drawStreetSide(c, W, H, t, { mode: 'night' }),
          midground: (c) => {
            drawCharacter(c, { ...CONTADOR_CAST.maeTiago, x: 300, y: 1015, scale: 1.12, facing: 1, viewAngle: 'threeQuarter', armPose: 'handOnChest', expression: 'sad', t });
            drawCharacter(c, { ...CONTADOR_CAST.pedestreB, x: 422, y: 1018, scale: 1.10, facing: -1, viewAngle: 'threeQuarter', armPose: 'handOnChest', expression: 'tenderEmotional', t });
            drawCounterTag(c, 300, 610, '1', { t, state: 'danger', scale: 0.95 });
          },
        });
        applyHorrorFilter(ctx, W, H, t, {
          grainAlpha: 0.26,
          vignette: 0.64,
          nightTint: 0.25,
          spotlight: { x: 360, topW: 110, bottomW: 480, darkness: 0.42 },
        });
      },
    },

    {
      id: 'P05_tiago_peace_street',
      label: 'P05. Tiago Vivia em Paz (Casa 118)',
      framing: 'wide',
      start: 9.24,
      end: 10.90,
      render(ctx, { t, localT, duration: dur }) {
        const u = clamp01(localT / dur);
        const cam = new Camera2D({ zoom: lerp(1.04, 1.10, u), x: lerp(22, -20, u), y: -6 });
        composeThreeLayers(ctx, W, H, cam, {
          t,
          bgParallax: 0.78,
          midParallax: 1.0,
          background: (c) => drawStreetSide(c, W, H, t, { mode: 'sunny', cinematicSun: true, houseNumber: '118' }),
          midground: (c) => {
            drawCharacter(c, {
              ...CONTADOR_CAST.tiago,
              x: lerp(270, 390, u),
              y: 1020,
              scale: 1.05,
              facing: 1,
              viewAngle: 'threeQuarter',
              walk: true,
              expression: 'happy',
              t,
            });
          },
        });
        applyHorrorFilter(ctx, W, H, t, { grainAlpha: 0.20, vignette: 0.42, desaturate: 0.22 });
      },
    },

    {
      id: 'P06_mother_380',
      label: 'P06. Na Mãe, Trezentos (380)',
      framing: 'medium',
      start: 10.90,
      end: 12.48,
      render(ctx, { t, localT, duration: dur }) {
        const u = clamp01(localT / dur);
        const cam = new Camera2D({ zoom: lerp(1.02, 1.10, u), y: lerp(26, -18, u) });
        composeThreeLayers(ctx, W, H, cam, {
          t,
          bgParallax: 0.85,
          midParallax: 1.0,
          background: (c) => drawInteriorRoom(c, W, H, t, { showWindow: true, showTable: true, warmLamp: true }),
          midground: (c) => {
            drawCharacter(c, {
              ...CONTADOR_CAST.maeTiago,
              x: 345,
              y: 948,
              scale: 1.32,
              facing: -1,
              viewAngle: 'threeQuarter',
              armPose: 'handOnChest',
              expression: 'happy',
              t,
            });
            drawCounterTag(c, 345, 455, '380', { t, scale: 1.15 });
          },
        });
        applyHorrorFilter(ctx, W, H, t, { grainAlpha: 0.21, vignette: 0.45, desaturate: 0.20 });
      },
    },

    {
      id: 'P07_renato_8500',
      label: 'P07. No Vizinho Renato, Oito Mil (8.500)',
      framing: 'closeup',
      start: 12.48,
      end: 14.62,
      render(ctx, { t, localT, duration: dur }) {
        const u = clamp01(localT / dur);
        const d = handheldDrift(t, { ampX: 6.5, ampY: 5, seed: 7 });
        const cam = new Camera2D({ zoom: lerp(1.03, 1.11, u), x: d.x, y: d.y - 10, rotation: d.rot });
        composeThreeLayers(ctx, W, H, cam, {
          t,
          bgBlurPx: 8,
          bgParallax: 1.0,
          background: (c) => drawStreetSide(c, W, H, t, { mode: 'sunny', cinematicSun: true }),
          midground: (c) => {
            drawCharacter(c, {
              ...CONTADOR_CAST.renato,
              x: 365,
              y: 1410,
              scale: 2.92,
              facing: -1,
              viewAngle: 'threeQuarter',
              armPose: 'wave',
              expression: 'happy',
              t,
            });
            drawCounterTag(c, 365, 225, '8.500', { t, scale: 1.24 });
          },
        });
        applyHorrorFilter(ctx, W, H, t, { grainAlpha: 0.22, vignette: 0.48, desaturate: 0.24 });
      },
    },

    {
      id: 'P08_camila_14200',
      label: 'P08. Na Esposa Camila, Quatorze Mil (Chave no Gancho)',
      framing: 'medium',
      start: 14.62,
      end: 17.00,
      render(ctx, { t, localT, duration: dur }) {
        const u = clamp01(localT / dur);
        const cam = new Camera2D({ zoom: lerp(1.02, 1.11, u), x: lerp(-16, 12, u), y: -6 });
        composeThreeLayers(ctx, W, H, cam, {
          t,
          bgParallax: 0.85,
          midParallax: 1.0,
          fgParallax: 1.22,
          background: (c) => drawKitchenTerror(c, W, H, t, { layer: 'bg', daylight: 'warm', clockTime: '17:30', dayLabel: 'QUI', hasKey: true }),
          midground: (c) => {
            drawCharacter(c, {
              ...CONTADOR_CAST.camila,
              x: 335,
              y: 950,
              scale: 1.32,
              facing: 1,
              viewAngle: 'threeQuarter',
              expression: 'happy',
              t,
            });
            drawKitchenTerror(c, W, H, t, { layer: 'mid', showTable: true });
            drawCounterTag(c, 335, 452, '14.200', { t, scale: 1.16 });
          },
          foreground: (c) => drawKitchenTerror(c, W, H, t, { layer: 'fg', lampOn: true }),
        });
        applyHorrorFilter(ctx, W, H, t, { grainAlpha: 0.21, vignette: 0.46, desaturate: 0.18 });
      },
    },

    {
      id: 'P09_life_together_topdown',
      label: 'P09. Uma Vida Inteira Juntos (Top-Down)',
      framing: 'topDown',
      start: 17.00,
      end: 19.00,
      render(ctx, { t, localT, duration: dur }) {
        const u = clamp01(localT / dur);
        const cam = new Camera2D({
          zoom: lerp(1.12, 1.02, sampleCurve('camRevealOut', u).value),
          rotation: lerp(-0.02, 0.02, u),
        });
        composeThreeLayers(ctx, W, H, cam, {
          t,
          bgParallax: 1.0,
          midParallax: 1.0,
          midground: (c) => {
            drawKitchenTerror(c, W, H, t, { mode: 'topDown', darkIsolation: false });
            // Ombros/cabeças vistos de cima sentados frente a frente à mesa
            c.save();
            c.strokeStyle = '#262930';
            c.lineWidth = 4;
            // Tiago (esquerda)
            c.fillStyle = '#5B748C';
            c.beginPath(); c.ellipse(145, 650, 34, 62, 0, 0, Math.PI * 2); c.fill(); c.stroke();
            c.fillStyle = '#3A2C24';
            c.beginPath(); c.arc(158, 650, 34, 0, Math.PI * 2); c.fill(); c.stroke();
            // Camila (direita)
            c.fillStyle = '#C48A7E';
            c.beginPath(); c.ellipse(575, 650, 34, 62, 0, 0, Math.PI * 2); c.fill(); c.stroke();
            c.fillStyle = '#3D281D';
            c.beginPath(); c.arc(562, 650, 34, 0, Math.PI * 2); c.fill(); c.stroke();
            c.restore();
          },
        });
        applyHorrorFilter(ctx, W, H, t, { grainAlpha: 0.22, vignette: lerp(0.46, 0.62, u), nightTint: lerp(0, 0.25, u) });
      },
    },

    // =========================================================================
    // ATO 2 — QUINTA À NOITE & O CHOQUE DA SEXTA (19.00 – 46.34 s | P10–P22)
    // =========================================================================
    {
      id: 'P10_thursday_suitcase',
      label: 'P10. Quinta à Noite: Arrumando a Mala',
      framing: 'medium',
      start: 19.00,
      end: 21.96,
      render(ctx, { t, localT, duration: dur }) {
        const u = clamp01(localT / dur);
        const cam = new Camera2D({ zoom: lerp(1.04, 1.12, u), x: lerp(-24, 24, u), y: -8 });
        composeThreeLayers(ctx, W, H, cam, {
          t,
          bgParallax: 0.84,
          midParallax: 1.0,
          background: (c) => {
            drawInteriorRoom(c, W, H, t, { wallColor: '#8B877E', stripeColor: 'rgba(20,28,46,0.18)', showWindow: true, showTable: true, warmLamp: true });
            // Relógio digital 22:40 e calendário QUI integrados na parede/criado-mudo
            c.save();
            c.fillStyle = '#191E28';
            c.strokeStyle = '#262930';
            c.lineWidth = 3;
            c.beginPath(); c.roundRect(78, 868, 122, 46, 8); c.fill(); c.stroke();
            c.fillStyle = '#E8534A';
            c.font = '800 26px "Montserrat", monospace';
            c.textAlign = 'center'; c.textBaseline = 'middle';
            c.fillText('22:40', 139, 892);
            c.restore();
          },
          midground: (c) => {
            drawCharacter(c, {
              ...CONTADOR_CAST.tiago,
              x: 345,
              y: 948,
              scale: 1.30,
              facing: 1,
              viewAngle: 'threeQuarter',
              expression: 'neutral',
              t,
            });
            // Mala de viagem sobre a mesa/cama
            c.save();
            c.fillStyle = '#4B5568';
            c.strokeStyle = '#262930';
            c.lineWidth = 4;
            c.beginPath(); c.roundRect(410, 825, 195, 118, 14); c.fill(); c.stroke();
            c.strokeStyle = '#232833';
            c.lineWidth = 4;
            c.beginPath(); c.moveTo(410, 884); c.lineTo(605, 884); c.stroke();
            c.restore();
          },
        });
        applyHorrorFilter(ctx, W, H, t, { grainAlpha: 0.25, vignette: 0.58, nightTint: 0.42 });
      },
    },

    {
      id: 'P11_renato_garage_wide',
      label: 'P11. Garagem Noturna: Renato Revisando o Carro',
      framing: 'wide',
      start: 21.96,
      end: 23.86,
      render(ctx, { t, localT, duration: dur }) {
        const u = clamp01(localT / dur);
        const cam = new Camera2D({ zoom: lerp(1.02, 1.11, u), x: lerp(-12, 16, u), rotation: lerp(0, -0.022, u) });
        composeThreeLayers(ctx, W, H, cam, {
          t,
          bgParallax: 0.78,
          midParallax: 1.0,
          fgParallax: 1.24,
          background: (c) => drawNightGarage(c, W, H, t, { layer: 'bg', hasKey: true }),
          midground: (c) => {
            drawCharacter(c, { ...CONTADOR_CAST.tiago, x: 108, y: 970, scale: 0.96, facing: 1, viewAngle: 'threeQuarter', expression: 'neutral', t });
            drawNightGarage(c, W, H, t, { layer: 'mid', hoodOpen: true, showToolbox: true });
            drawCharacter(c, { ...CONTADOR_CAST.renato, x: 256, y: 1015, scale: 1.06, facing: 1, viewAngle: 'threeQuarter', armPose: 'idle', rightArmAngle: -0.75, expression: 'neutral', t });
          },
          foreground: (c) => drawNightGarage(c, W, H, t, { layer: 'fg' }),
        });
        applyHorrorFilter(ctx, W, H, t, { grainAlpha: 0.26, vignette: 0.62, nightTint: 0.34 });
      },
    },

    {
      id: 'P12_insert_garage_hood',
      label: 'P12. Inserto Garagem: Capô + Chave Sumindo',
      framing: 'insert',
      start: 23.86,
      end: 24.84,
      render(ctx, { t, localT, duration: dur }) {
        const u = clamp01(localT / dur);
        const cam = new Camera2D({ zoom: snapZoomCurve(localT, dur, { startZoom: 1.02, peakZoom: 1.14, endZoom: 1.18 }) });
        composeThreeLayers(ctx, W, H, cam, {
          t,
          midground: (c) => drawGarageHoodInsert(c, W, H, t, { progress: u }),
        });
        applyHorrorFilter(ctx, W, H, t, { grainAlpha: 0.28, vignette: 0.68, nightTint: 0.32 });
      },
    },

    {
      id: 'P13_friday_kitchen_entry',
      label: 'P13. Sexta Cedo: Entrada na Cozinha (Gancho Vazio)',
      framing: 'medium',
      start: 24.84,
      end: 27.14,
      render(ctx, { t, localT, duration: dur }) {
        const u = clamp01(localT / dur);
        const cam = new Camera2D({ zoom: lerp(1.02, 1.09, u), x: lerp(-24, 18, u) });
        composeThreeLayers(ctx, W, H, cam, {
          t,
          bgParallax: 0.84,
          midParallax: 1.0,
          fgParallax: 1.22,
          background: (c) => drawKitchenTerror(c, W, H, t, { layer: 'bg', daylight: 'cloudy', clockTime: '06:45', dayLabel: 'SEX', hasKey: false }),
          midground: (c) => {
            drawCharacter(c, { ...CONTADOR_CAST.camila, x: 455, y: 952, scale: 1.26, facing: -1, viewAngle: 'threeQuarter', expression: 'neutral', t });
            drawCharacter(c, { ...CONTADOR_CAST.tiago, x: lerp(150, 265, u), y: 960, scale: 1.28, facing: 1, viewAngle: 'threeQuarter', walk: u < 0.82, expression: 'happy', t });
            drawKitchenTerror(c, W, H, t, { layer: 'mid', showTable: true, showSuitcase: true });
          },
          foreground: (c) => drawKitchenTerror(c, W, H, t, { layer: 'fg', lampOn: true }),
        });
        applyHorrorFilter(ctx, W, H, t, { grainAlpha: 0.24, vignette: 0.50, desaturate: 0.28 });
      },
    },

    {
      id: 'P14_tiago_freezes_closeup',
      label: 'P14. Tiago Congela (Snap-Zoom)',
      framing: 'closeup',
      start: 27.14,
      end: 29.50,
      render(ctx, { t, localT, duration: dur }) {
        const froze = t >= ant(28.74, 2);
        const d = handheldDrift(t, { ampX: froze ? 4 : 7, ampY: 4.5, seed: 14 });
        const snap = froze ? sampleCurve('easeOutExpo', clamp01((t - ant(28.74, 2)) / 0.24)).value : 0;
        const cam = new Camera2D({
          zoom: lerp(1.04, 1.24, snap),
          x: d.x,
          y: d.y - lerp(0, 16, snap),
          rotation: d.rot,
        });
        applyImpactShake(cam, t - ant(28.74, 1), { amplitude: 9, decay: 12, seed: 14 });
        composeThreeLayers(ctx, W, H, cam, {
          t,
          bgBlurPx: 8,
          bgParallax: 1.0,
          background: (c) => drawKitchenTerror(c, W, H, t, { layer: 'bg', daylight: 'cloudy', hasKey: false }),
          midground: (c) => {
            drawCharacter(c, {
              ...CONTADOR_CAST.tiago,
              x: 350,
              y: 1415,
              scale: 2.98,
              facing: 1,
              viewAngle: 'threeQuarter',
              expression: froze ? 'shocked' : 'happy',
              showSweat: froze,
              t,
            });
          },
        });
        applyHorrorFilter(ctx, W, H, t, { grainAlpha: 0.27, vignette: lerp(0.50, 0.74, snap), desaturate: 0.34 });
      },
    },

    {
      id: 'P15_insert_14200_vanish',
      label: 'P15. Inserto: 14.200 Piscando e Sumindo',
      framing: 'insert',
      start: 29.50,
      end: 31.56,
      render(ctx, { t, localT, duration: dur }) {
        const u = clamp01(localT / dur);
        const cam = new Camera2D({ zoom: lerp(1.02, 1.14, u) });
        applyImpactShake(cam, t - ant(30.68, 1), { amplitude: 8, decay: 12, seed: 15 });
        composeThreeLayers(ctx, W, H, cam, {
          t,
          midground: (c) => drawCounterDropInsert(c, W, H, t, { mode: 'vanish14200', progress: u }),
        });
        applyHorrorFilter(ctx, W, H, t, { grainAlpha: 0.30, vignette: 0.72 });
      },
    },

    {
      id: 'P16_camila_number_one',
      label: 'P16. Acima de Camila Brilha o Número 1',
      framing: 'closeup',
      start: 31.56,
      end: 34.00,
      render(ctx, { t, localT, duration: dur }) {
        const u = clamp01(localT / dur);
        const d = handheldDrift(t, { ampX: 6, ampY: 5, seed: 16 });
        const cam = new Camera2D({ zoom: lerp(1.04, 1.15, u), x: d.x, y: d.y + lerp(28, -22, u), rotation: d.rot });
        applyImpactShake(cam, t - ant(33.38, 1), { amplitude: 12, decay: 10, seed: 16 });
        composeThreeLayers(ctx, W, H, cam, {
          t,
          bgBlurPx: 8,
          bgParallax: 1.0,
          background: (c) => drawKitchenTerror(c, W, H, t, { layer: 'bg', daylight: 'dim', hasKey: false }),
          midground: (c) => {
            drawCharacter(c, {
              ...CONTADOR_CAST.camila,
              x: 360,
              y: 1425,
              scale: 2.86,
              facing: -1,
              viewAngle: 'threeQuarter',
              expression: 'neutral',
              t,
            });
            const hit = t >= ant(33.38, 2);
            drawCounterTag(c, 360, 235, '1', { t, state: 'danger', scale: hit ? 1.55 : 1.32 });
          },
        });
        applyHorrorFilter(ctx, W, H, t, {
          grainAlpha: 0.28,
          vignette: 0.72,
          spotlight: { x: 360, topW: 110, bottomW: 480, darkness: 0.48 },
        });
      },
    },

    {
      id: 'P17_panic_lock_house',
      label: 'P17. Em Pânico: Cancela Viagem e Tranca a Casa',
      framing: 'medium',
      start: 34.00,
      end: 37.34,
      render(ctx, { t, localT, duration: dur }) {
        const u = clamp01(localT / dur);
        const locked = t >= ant(36.22, 1);
        const cam = new Camera2D({ zoom: lerp(1.02, 1.13, u), x: lerp(-34, 24, u), y: -6 });
        applyImpactShake(cam, t - ant(36.22, 0), { amplitude: 9, decay: 12, seed: 17 });
        composeThreeLayers(ctx, W, H, cam, {
          t,
          bgParallax: 0.85,
          midParallax: 1.0,
          fgParallax: 1.22,
          background: (c) => drawKitchenTerror(c, W, H, t, { mode: 'frontDoor', layer: 'bg', locked, keyInLock: !locked }),
          midground: (c) => {
            drawKitchenTerror(c, W, H, t, { mode: 'frontDoor', layer: 'mid' });
            drawCharacter(c, {
              ...CONTADOR_CAST.tiago,
              x: lerp(230, 330, u),
              y: 995,
              scale: 1.24,
              facing: 1,
              viewAngle: 'threeQuarter',
              armPose: locked ? 'idle' : 'handOnChest',
              rightArmAngle: locked ? -0.95 : 0,
              walk: u < 0.45,
              expression: 'worried',
              showSweat: true,
              t,
            });
          },
          foreground: (c) => drawKitchenTerror(c, W, H, t, { mode: 'frontDoor', layer: 'fg' }),
        });
        applyHorrorFilter(ctx, W, H, t, { grainAlpha: 0.26, vignette: 0.62, desaturate: 0.30 });
      },
    },

    {
      id: 'P18_insert_keys_table',
      label: 'P18. Inserto: Jogou a Chave na Mesa (chave#1)',
      framing: 'insert',
      start: 37.34,
      end: 38.80,
      render(ctx, { t, localT, duration: dur }) {
        const u = clamp01(localT / dur);
        const cam = new Camera2D({ zoom: lerp(1.04, 1.13, u), y: lerp(-18, 12, u) });
        applyImpactShake(cam, t - ant(37.82, 0), { amplitude: 9, decay: 13, seed: 18 });
        composeThreeLayers(ctx, W, H, cam, {
          t,
          midground: (c) => drawKeysDropTableInsert(c, W, H, t, { progress: u }),
        });
        applyHorrorFilter(ctx, W, H, t, { grainAlpha: 0.26, vignette: 0.58, desaturate: 0.22 });
      },
    },

    {
      id: 'P19_thought_she_would_die',
      label: 'P19. Achou que Ela ia Morrer Hoje',
      framing: 'closeup',
      start: 38.80,
      end: 40.74,
      render(ctx, { t, localT, duration: dur }) {
        const u = clamp01(localT / dur);
        const d = handheldDrift(t, { ampX: 6, ampY: 5, seed: 19 });
        const cam = new Camera2D({ zoom: lerp(1.06, 1.14, u), x: d.x, y: d.y, rotation: d.rot });
        composeThreeLayers(ctx, W, H, cam, {
          t,
          bgBlurPx: 8,
          bgParallax: 1.0,
          background: (c) => drawKitchenTerror(c, W, H, t, { layer: 'bg', daylight: 'dim', hasKey: false }),
          midground: (c) => {
            drawCharacter(c, {
              ...CONTADOR_CAST.tiago,
              x: 345,
              y: 1415,
              scale: 2.95,
              facing: 1,
              viewAngle: 'threeQuarter',
              armPose: 'handOnChest',
              expression: 'sad',
              tears: true,
              showSweat: true,
              t,
            });
          },
        });
        applyHorrorFilter(ctx, W, H, t, { grainAlpha: 0.27, vignette: 0.68, desaturate: 0.34 });
      },
    },

    {
      id: 'P20_camila_did_not_cry',
      label: 'P20. Mas Camila Não Chorou (Frieza)',
      framing: 'medium',
      start: 40.74,
      end: 42.34,
      render(ctx, { t, localT, duration: dur }) {
        const u = clamp01(localT / dur);
        const cam = new Camera2D({ zoom: lerp(1.02, 1.11, u), x: lerp(-8, 10, u) });
        composeThreeLayers(ctx, W, H, cam, {
          t,
          bgParallax: 0.84,
          midParallax: 1.0,
          background: (c) => drawKitchenTerror(c, W, H, t, { layer: 'bg', daylight: 'dim', clockTime: '06:49', dayLabel: 'SEX', hasKey: false }),
          midground: (c) => {
            drawCharacter(c, {
              ...CONTADOR_CAST.camila,
              x: 375,
              y: 952,
              scale: 1.32,
              facing: -1,
              viewAngle: 'threeQuarter',
              expression: 'neutral',
              t,
            });
            drawKitchenTerror(c, W, H, t, { layer: 'mid', showTable: true, showTableKeys: true, showPhone: true, phoneGlow: true });
            drawCounterTag(c, 375, 452, '1', { t, state: 'danger', scale: 1.08 });
          },
        });
        applyHorrorFilter(ctx, W, H, t, {
          grainAlpha: 0.27,
          vignette: 0.66,
          spotlight: { x: 375, topW: 115, bottomW: 500, darkness: 0.46 },
        });
      },
    },

    {
      id: 'P21_camila_text_message',
      label: 'P21. Só Mandou uma Mensagem Rápida no Celular',
      framing: 'closeup',
      start: 42.34,
      end: 44.84,
      render(ctx, { t, localT, duration: dur }) {
        const u = clamp01(localT / dur);
        const d = handheldDrift(t, { ampX: 5, ampY: 4, seed: 21 });
        const cam = new Camera2D({ zoom: lerp(1.02, 1.10, u), x: d.x, y: d.y, rotation: d.rot });
        composeThreeLayers(ctx, W, H, cam, {
          t,
          midground: (c) => drawPhoneMessageInsert(c, W, H, t, { progress: u }),
        });
        applyHorrorFilter(ctx, W, H, t, { grainAlpha: 0.26, vignette: 0.64, desaturate: 0.16 });
      },
    },

    {
      id: 'P22_insert_number_unchanged',
      label: 'P22. Inserto: O Número 1 Não Mudou',
      framing: 'insert',
      start: 44.84,
      end: 46.34,
      render(ctx, { t, localT, duration: dur }) {
        const u = clamp01(localT / dur);
        const cam = new Camera2D({ zoom: lerp(1.02, 1.12, u) });
        applyImpactShake(cam, t - ant(45.68, 0), { amplitude: 7, decay: 12, seed: 22 });
        composeThreeLayers(ctx, W, H, cam, {
          t,
          midground: (c) => drawCounterDropInsert(c, W, H, t, { mode: 'steadyOne', progress: u }),
        });
        applyHorrorFilter(ctx, W, H, t, { grainAlpha: 0.30, vignette: 0.76 });
      },
    },

    // =========================================================================
    // ATO 3 — A VIRADA DA REGRA & RECAPITULAÇÃO P&B (46.34 – 68.86 s | P23–P32)
    // =========================================================================
    {
      id: 'P23_remembered_the_rule',
      label: 'P23. Lembrou da Regra (CORTE SECO BGM)',
      framing: 'medium',
      start: 46.34,
      end: 48.56,
      render(ctx, { t, localT, duration: dur }) {
        const hit = t >= ant(47.98, 2);
        const snap = hit ? sampleCurve('easeOutExpo', clamp01((t - ant(47.98, 2)) / 0.24)).value : 0;
        const cam = new Camera2D({ zoom: lerp(1.03, 1.22, snap), x: lerp(-10, 6, snap) });
        applyImpactShake(cam, t - ant(47.98, 1), { amplitude: 12, decay: 10, seed: 23 });
        composeThreeLayers(ctx, W, H, cam, {
          t,
          bgParallax: 0.85,
          midParallax: 1.0,
          background: (c) => drawKitchenTerror(c, W, H, t, { layer: 'bg', daylight: 'dim', clockTime: '06:50', hasKey: false }),
          midground: (c) => {
            drawCharacter(c, {
              ...CONTADOR_CAST.tiago,
              x: lerp(360, 315, snap),
              y: 965,
              scale: 1.32,
              facing: 1,
              viewAngle: 'threeQuarter',
              expression: hit ? 'shocked' : 'worried',
              showSweat: true,
              t,
            });
            drawKitchenTerror(c, W, H, t, { layer: 'mid', showTable: true, showTableKeys: true, showPhone: true });
          },
        });
        applyHorrorFilter(ctx, W, H, t, {
          grainAlpha: 0.30,
          vignette: lerp(0.64, 0.84, snap),
          desaturate: 0.42,
          spotlight: { x: 340, topW: 95, bottomW: 420, darkness: lerp(0.45, 0.72, snap) },
        });
      },
    },

    {
      id: 'P24_rule_not_other_death',
      label: 'P24. Não Marca a Morte do Outro',
      framing: 'closeup',
      start: 48.56,
      end: 50.90,
      render(ctx, { t, localT, duration: dur }) {
        const u = clamp01(localT / dur);
        const d = handheldDrift(t, { ampX: 6.5, ampY: 5, seed: 24 });
        const cam = new Camera2D({ zoom: lerp(1.06, 1.15, u), x: d.x, y: d.y, rotation: d.rot });
        composeThreeLayers(ctx, W, H, cam, {
          t,
          bgBlurPx: 8,
          bgParallax: 1.0,
          background: (c) => drawKitchenTerror(c, W, H, t, { layer: 'bg', daylight: 'dim', hasKey: false }),
          midground: (c) => {
            drawCharacter(c, {
              ...CONTADOR_CAST.tiago,
              x: 360,
              y: 1425,
              scale: 3.00,
              facing: 1,
              viewAngle: 'threeQuarter',
              expression: 'shocked',
              showSweat: true,
              t,
            });
          },
        });
        applyHorrorFilter(ctx, W, H, t, { grainAlpha: 0.30, vignette: 0.80, desaturate: 0.48 });
      },
    },

    {
      id: 'P25_one_of_the_two_topdown',
      label: 'P25. Antes de Um dos Dois Morrer (Top-Down Isolado)',
      framing: 'topDown',
      start: 50.90,
      end: 54.30,
      render(ctx, { t, localT, duration: dur }) {
        const u = clamp01(localT / dur);
        const cam = new Camera2D({ zoom: lerp(1.16, 1.01, sampleCurve('camRevealOut', u).value) });
        composeThreeLayers(ctx, W, H, cam, {
          t,
          bgParallax: 1.0,
          midParallax: 1.0,
          midground: (c) => {
            drawKitchenTerror(c, W, H, t, { mode: 'topDown', darkIsolation: true, showTableKeys: true, showPhone: true });
            c.save();
            c.strokeStyle = '#262930';
            c.lineWidth = 4;
            // Tiago recuado perto da janela superior-esquerda
            c.fillStyle = '#5B748C';
            c.beginPath(); c.ellipse(175, 430, 34, 58, 0.3, 0, Math.PI * 2); c.fill(); c.stroke();
            c.fillStyle = '#3A2C24';
            c.beginPath(); c.arc(185, 435, 32, 0, Math.PI * 2); c.fill(); c.stroke();
            // Camila imóvel atrás da mesa à direita
            c.fillStyle = '#C48A7E';
            c.beginPath(); c.ellipse(575, 650, 34, 58, 0, 0, Math.PI * 2); c.fill(); c.stroke();
            c.fillStyle = '#3D281D';
            c.beginPath(); c.arc(562, 650, 32, 0, Math.PI * 2); c.fill(); c.stroke();
            c.restore();
          },
        });
        applyHorrorFilter(ctx, W, H, t, {
          grainAlpha: 0.30,
          vignette: 0.82,
          spotlight: { x: 360, topW: 160, bottomW: 540, darkness: 0.56 },
        });
      },
    },

    {
      id: 'P26_recap_garage_bw',
      label: 'P26. Recap P&B + Círculo Vermelho: Carro na Garagem',
      framing: 'insert',
      start: 54.30,
      end: 56.46,
      render(ctx, { t, localT, duration: dur }) {
        const u = clamp01(localT / dur);
        const cam = new Camera2D({ zoom: snapZoomCurve(localT, dur, { startZoom: 1.02, peakZoom: 1.15, endZoom: 1.20 }) });
        applyImpactShake(cam, localT, { amplitude: 10, decay: 12, seed: 26 });
        composeThreeLayers(ctx, W, H, cam, {
          t,
          midground: (c) => drawGarageHoodInsert(c, W, H, t, { progress: 0.72 }),
        });
        applyHorrorFilter(ctx, W, H, t, {
          grainAlpha: 0.34,
          vignette: 0.74,
          bwMode: true,
          flashAlpha: localT < 0.14 ? (1 - localT / 0.14) * 0.55 : 0,
          redCircles: [
            { x: 340, y: 760, rx: 168, ry: 112, progress: clamp01((u - 0.1) * 2.4), rot: -0.1 },
            { x: 130, y: 272, rx: 66, ry: 52, progress: clamp01((u - 0.32) * 2.5), rot: 0.08 },
          ],
        });
      },
    },

    {
      id: 'P27_recap_clock_bw',
      label: 'P27. Recap P&B + Círculo Vermelho: Olhar pro Relógio',
      framing: 'closeup',
      start: 56.46,
      end: 58.50,
      render(ctx, { t, localT, duration: dur }) {
        const u = clamp01(localT / dur);
        const cam = new Camera2D({ zoom: snapZoomCurve(localT, dur, { startZoom: 1.04, peakZoom: 1.16, endZoom: 1.20 }), x: lerp(12, -16, u) });
        applyImpactShake(cam, localT, { amplitude: 9, decay: 12, seed: 27 });
        composeThreeLayers(ctx, W, H, cam, {
          t,
          bgParallax: 0.88,
          midParallax: 1.0,
          background: (c) => drawKitchenTerror(c, W, H, t, { layer: 'bg', daylight: 'dim', clockTime: '06:50', hasKey: false }),
          midground: (c) => {
            drawCharacter(c, {
              ...CONTADOR_CAST.camila,
              x: 425,
              y: 1125,
              scale: 1.92,
              facing: -1,
              viewAngle: 'threeQuarter',
              expression: 'angry',
              t,
            });
          },
        });
        applyHorrorFilter(ctx, W, H, t, {
          grainAlpha: 0.34,
          vignette: 0.76,
          bwMode: true,
          flashAlpha: localT < 0.14 ? (1 - localT / 0.14) * 0.50 : 0,
          redCircles: [
            { x: 96, y: 275, rx: 72, ry: 72, progress: clamp01((u - 0.12) * 2.6), rot: -0.05 },
          ],
        });
      },
    },

    {
      id: 'P28_recap_not_camila',
      label: 'P28. Não Era Camila Quem ia Morrer',
      framing: 'medium',
      start: 58.50,
      end: 60.56,
      render(ctx, { t, localT, duration: dur }) {
        const u = clamp01(localT / dur);
        const cam = new Camera2D({ zoom: lerp(1.04, 1.16, u) });
        composeThreeLayers(ctx, W, H, cam, {
          t,
          bgParallax: 0.85,
          midParallax: 1.0,
          background: (c) => drawKitchenTerror(c, W, H, t, { layer: 'bg', daylight: 'dim', hasKey: false }),
          midground: (c) => {
            drawCharacter(c, { ...CONTADOR_CAST.camila, x: 525, y: 940, scale: 1.08, facing: -1, viewAngle: 'threeQuarter', expression: 'neutral', t });
            drawCharacter(c, { ...CONTADOR_CAST.tiago, x: 310, y: 990, scale: 1.38, facing: 1, viewAngle: 'threeQuarter', expression: 'shocked', showSweat: true, t });
          },
        });
        applyHorrorFilter(ctx, W, H, t, {
          grainAlpha: 0.32,
          vignette: 0.80,
          bwMode: u < 0.58,
          desaturate: 0.45,
          spotlight: { x: 315, topW: 100, bottomW: 410, darkness: 0.62 },
          redCircles: u < 0.72 ? [{ x: 310, y: 690, rx: 138, ry: 175, progress: clamp01(u * 2.4), rot: 0.04 }] : [],
        });
      },
    },

    {
      id: 'P29_backyard_gate_opens',
      label: 'P29. Pela Janela: Portão dos Fundos Abre Devagar',
      framing: 'wide',
      start: 60.56,
      end: 63.86,
      render(ctx, { t, localT, duration: dur }) {
        const u = clamp01(localT / dur);
        const openU = sampleCurve('easeInOutCubic', clamp01((t - 61.5) / 2.1)).value;
        const cam = new Camera2D({ zoom: lerp(1.02, 1.12, u), y: lerp(-12, 12, u) });
        composeThreeLayers(ctx, W, H, cam, {
          t,
          bgParallax: 0.74,
          midParallax: 1.0,
          fgParallax: 1.24,
          background: (c) => drawBackyardGate(c, W, H, t, { layer: 'bg' }),
          midground: (c) => {
            drawBackyardGate(c, W, H, t, { layer: 'mid', gateOpen: openU });
            if (openU > 0.38) {
              drawCharacter(c, {
                ...CONTADOR_CAST.renato,
                x: 372,
                y: 842,
                scale: 0.76,
                facing: 1,
                viewAngle: 'threeQuarter',
                walk: true,
                silhouette: true,
                silhouetteColor: '#1B2230',
                t,
              });
            }
          },
          foreground: (c) => drawBackyardGate(c, W, H, t, { layer: 'fg', showWindowFrame: true }),
        });
        applyHorrorFilter(ctx, W, H, t, { grainAlpha: 0.28, vignette: 0.68, nightTint: 0.35 });
      },
    },

    {
      id: 'P30_tiago_hand_glass_climax',
      label: 'P30. Clímax Emocional: Rosto & Mão de Tiago no Vidro',
      framing: 'closeup',
      start: 63.86,
      end: 65.06,
      render(ctx, { t, localT, duration: dur }) {
        const u = clamp01(localT / dur);
        const d = handheldDrift(t, { ampX: 6.5, ampY: 5, seed: 30 });
        const cam = new Camera2D({ zoom: lerp(1.02, 1.10, u), x: d.x, y: d.y, rotation: d.rot });
        composeThreeLayers(ctx, W, H, cam, {
          t,
          midground: (c) => drawTiagoHandOnGlassClose(c, W, H, t, { progress: u }),
        });
        applyHorrorFilter(ctx, W, H, t, { grainAlpha: 0.28, vignette: 0.72, nightTint: 0.16 });
      },
    },

    {
      id: 'P31_insert_renato_spare_key',
      label: 'P31. Inserto: Mão de Renato com a Chave Reserva',
      framing: 'insert',
      start: 65.06,
      end: 66.34,
      render(ctx, { t, localT, duration: dur }) {
        const u = clamp01(localT / dur);
        const cam = new Camera2D({ zoom: snapZoomCurve(localT, dur, { startZoom: 1.0, peakZoom: 1.13, endZoom: 1.18 }) });
        composeThreeLayers(ctx, W, H, cam, {
          t,
          midground: (c) => drawRenatoKeyHandInsert(c, W, H, t, { progress: u }),
        });
        applyHorrorFilter(ctx, W, H, t, { grainAlpha: 0.28, vignette: 0.68, nightTint: 0.24 });
      },
    },

    {
      id: 'P32_renato_crossing_yard_one',
      label: 'P32. Renato Atravessando o Quintal com 1 Vermelho (um#5)',
      framing: 'medium',
      start: 66.34,
      end: 68.86,
      render(ctx, { t, localT, duration: dur }) {
        const u = clamp01(localT / dur);
        const cam = new Camera2D({ zoom: lerp(1.03, 1.16, u), rotation: lerp(0, -0.024, u) });
        applyImpactShake(cam, t - ant(68.18, 1), { amplitude: 12, decay: 10, seed: 32 });
        composeThreeLayers(ctx, W, H, cam, {
          t,
          bgParallax: 0.76,
          midParallax: 1.0,
          fgParallax: 1.24,
          background: (c) => drawBackyardGate(c, W, H, t, { layer: 'bg' }),
          midground: (c) => {
            drawBackyardGate(c, W, H, t, { layer: 'mid', gateOpen: 0.92 });
            // Coerência temporal: Renato ainda no quintal atravessando em direção à casa!
            const sc = lerp(0.95, 1.28, u);
            const ry = lerp(890, 995, u);
            drawCharacter(c, {
              ...CONTADOR_CAST.renato,
              x: 364,
              y: ry,
              scale: sc,
              facing: 1,
              viewAngle: 'threeQuarter',
              walk: true,
              walkFreq: 2.0,
              expression: 'angry',
              t,
            });
            const hit = t >= ant(68.18, 2);
            drawCounterTag(c, 364, ry - 365 * sc, '1', { t, state: 'danger', scale: hit ? 1.48 : 1.18 });
          },
          foreground: (c) => drawBackyardGate(c, W, H, t, { layer: 'fg', showWindowFrame: true }),
        });
        applyHorrorFilter(ctx, W, H, t, { grainAlpha: 0.30, vignette: 0.74, nightTint: 0.28 });
      },
    },

    // =========================================================================
    // ATO 4 — DESFECHO FECHADO (68.86 – 99.80 s | P33–P44)
    // =========================================================================
    {
      id: 'P33_tiago_runs_front_door',
      label: 'P33. Tiago Corre pra Porta da Frente',
      framing: 'wide',
      start: 68.86,
      end: 71.82,
      render(ctx, { t, localT, duration: dur }) {
        const u = clamp01(localT / dur);
        const cam = new Camera2D({ zoom: lerp(1.03, 1.11, u), x: lerp(-36, 38, u) });
        composeThreeLayers(ctx, W, H, cam, {
          t,
          bgParallax: 0.72,
          midParallax: 1.0,
          fgParallax: 1.25,
          background: (c) => drawKitchenTerror(c, W, H, t, { layer: 'bg', daylight: 'dim', hasKey: false }),
          midground: (c) => {
            drawCharacter(c, { ...CONTADOR_CAST.camila, x: 540, y: 938, scale: 1.06, facing: -1, viewAngle: 'threeQuarter', expression: 'neutral', t });
            drawKitchenTerror(c, W, H, t, { layer: 'mid', showTable: true, showTableKeys: true, showSuitcase: true, suitcaseFallen: true });
            // Corrida em perfil real (Rua das Palmeiras 2)
            drawCharacter(c, {
              ...CONTADOR_CAST.tiago,
              x: lerp(215, 520, u),
              y: 1015,
              scale: 1.22,
              facing: 1,
              viewAngle: 'threeQuarter',
              walk: true,
              walkFreq: 4.4,
              expression: 'shocked',
              showSweat: true,
              t,
            });
          },
          foreground: (c) => drawKitchenTerror(c, W, H, t, { layer: 'fg', lampOn: true }),
        });
        applyHorrorFilter(ctx, W, H, t, { grainAlpha: 0.28, vignette: 0.70, desaturate: 0.36 });
      },
    },

    {
      id: 'P34_tiago_realizes_mistake',
      label: 'P34. Percebe o Erro na Porta Trancada',
      framing: 'closeup',
      start: 71.82,
      end: 74.70,
      render(ctx, { t, localT, duration: dur }) {
        const u = clamp01(localT / dur);
        const d = handheldDrift(t, { ampX: 8, ampY: 6, seed: 34 });
        const cam = new Camera2D({ zoom: lerp(1.06, 1.18, u), x: d.x, y: d.y, rotation: d.rot });
        applyImpactShake(cam, t - ant(73.30, 0), { amplitude: 10, decay: 10, seed: 34 });
        composeThreeLayers(ctx, W, H, cam, {
          t,
          bgBlurPx: 8,
          bgParallax: 1.0,
          background: (c) => drawKitchenTerror(c, W, H, t, { mode: 'frontDoor', layer: 'bg', locked: true, keyInLock: false }),
          midground: (c) => {
            drawCharacter(c, {
              ...CONTADOR_CAST.tiago,
              x: 335,
              y: 1415,
              scale: 2.95,
              facing: 1,
              viewAngle: 'threeQuarter',
              armPose: 'handOnChest',
              expression: 'shocked',
              showSweat: true,
              t,
            });
          },
        });
        applyHorrorFilter(ctx, W, H, t, { grainAlpha: 0.30, vignette: 0.78, desaturate: 0.40 });
      },
    },

    {
      id: 'P35_insert_locked_handle',
      label: 'P35. Inserto: Maçaneta Travada + Miolo Vazio',
      framing: 'insert',
      start: 74.70,
      end: 76.90,
      render(ctx, { t, localT, duration: dur }) {
        const u = clamp01(localT / dur);
        const cam = new Camera2D({ zoom: snapZoomCurve(localT, dur, { startZoom: 1.02, peakZoom: 1.15, endZoom: 1.20 }) });
        applyImpactShake(cam, t - ant(75.58, 0), { amplitude: 12, decay: 9, seed: 35 });
        composeThreeLayers(ctx, W, H, cam, {
          t,
          midground: (c) => drawLockedHandleInsert(c, W, H, t, { progress: u }),
        });
        applyHorrorFilter(ctx, W, H, t, { grainAlpha: 0.30, vignette: 0.74, desaturate: 0.30 });
      },
    },

    {
      id: 'P36_keys_in_front_of_camila',
      label: 'P36. A Chave na Mesa na Frente de Camila (mesa#2)',
      framing: 'medium',
      start: 76.90,
      end: 80.24,
      render(ctx, { t, localT, duration: dur }) {
        const u = clamp01(localT / dur);
        const whip = sampleCurve('easeOutExpo', clamp01(localT / 0.32)).value;
        const cam = new Camera2D({ zoom: lerp(1.04, 1.14, u), x: lerp(-90, 0, whip) });
        composeThreeLayers(ctx, W, H, cam, {
          t,
          bgParallax: 0.85,
          midParallax: 1.0,
          background: (c) => drawKitchenTerror(c, W, H, t, { layer: 'bg', daylight: 'dim', clockTime: '06:50', hasKey: false }),
          midground: (c) => {
            drawCharacter(c, {
              ...CONTADOR_CAST.camila,
              x: 385,
              y: 952,
              scale: 1.30,
              facing: -1,
              viewAngle: 'threeQuarter',
              expression: 'neutral',
              t,
            });
            drawKitchenTerror(c, W, H, t, { layer: 'mid', showTable: true, showTableKeys: true, showPhone: true });
            drawCounterTag(c, 385, 456, '1', { t, state: 'danger', scale: 1.14 });
          },
        });
        applyHorrorFilter(ctx, W, H, t, {
          grainAlpha: 0.30,
          vignette: 0.78,
          spotlight: { x: 385, topW: 110, bottomW: 480, darkness: 0.62 },
        });
      },
    },

    {
      id: 'P37_insert_camila_pulls_key',
      label: 'P37. Inserto: Camila Puxa a Chave na Toalha',
      framing: 'insert',
      start: 80.24,
      end: 83.14,
      render(ctx, { t, localT, duration: dur }) {
        const u = clamp01(localT / dur);
        const cam = new Camera2D({ zoom: lerp(1.02, 1.12, u) });
        composeThreeLayers(ctx, W, H, cam, {
          t,
          midground: (c) => drawCamilaPullKeyInsert(c, W, H, t, { progress: clamp01((t - 81.2) / 1.6) }),
        });
        applyHorrorFilter(ctx, W, H, t, {
          grainAlpha: 0.28,
          vignette: 0.74,
          spotlight: { x: 360, topW: 140, bottomW: 520, darkness: 0.42 },
        });
      },
    },

    {
      id: 'P38_camila_closes_curtain',
      label: 'P38. Camila Fecha a Cortina',
      framing: 'closeup',
      start: 83.14,
      end: 84.46,
      render(ctx, { t, localT, duration: dur }) {
        const u = clamp01(localT / dur);
        const d = handheldDrift(t, { ampX: 5, ampY: 4, seed: 38 });
        const cam = new Camera2D({ zoom: lerp(1.05, 1.13, u), x: d.x, y: d.y - 10, rotation: d.rot });
        composeThreeLayers(ctx, W, H, cam, {
          t,
          bgBlurPx: 8,
          bgParallax: 1.0,
          background: (c) => drawKitchenTerror(c, W, H, t, { layer: 'bg', daylight: 'dim', curtainProgress: u, hasKey: false }),
          midground: (c) => {
            drawCharacter(c, {
              ...CONTADOR_CAST.camila,
              x: 370,
              y: 1415,
              scale: 2.88,
              facing: -1,
              viewAngle: 'threeQuarter',
              armPose: 'idle',
              rightArmAngle: -0.9,
              expression: 'angry',
              t,
            });
            drawCounterTag(c, 370, 232, '1', { t, state: 'danger', scale: 1.32 });
          },
        });
        applyHorrorFilter(ctx, W, H, t, { grainAlpha: 0.30, vignette: lerp(0.72, 0.86, u), nightTint: lerp(0.18, 0.42, u) });
      },
    },

    {
      id: 'P39_renato_enters_turns_key',
      label: 'P39. Renato Entra na Cozinha e Gira a Chave (girou#1)',
      framing: 'medium',
      start: 84.46,
      end: 87.64,
      render(ctx, { t, localT, duration: dur }) {
        const u = clamp01(localT / dur);
        const closed = t >= ant(85.88, 2);
        const cam = new Camera2D({ zoom: lerp(1.02, 1.13, u), x: lerp(18, -14, u) });
        applyImpactShake(cam, t - ant(85.88, 0), { amplitude: 9, decay: 12, seed: 39 });
        composeThreeLayers(ctx, W, H, cam, {
          t,
          bgParallax: 0.85,
          midParallax: 1.0,
          background: (c) => drawKitchenTerror(c, W, H, t, {
            layer: 'bg',
            daylight: 'dim',
            curtainProgress: 1.0,
            backDoorOpen: closed ? 0.0 : lerp(0.7, 0.0, clamp01(u * 2.2)),
            hasKey: false,
          }),
          midground: (c) => {
            drawCharacter(c, { ...CONTADOR_CAST.camila, x: 245, y: 952, scale: 1.24, facing: 1, viewAngle: 'threeQuarter', expression: 'neutral', t });
            drawCharacter(c, {
              ...CONTADOR_CAST.renato,
              x: lerp(555, 485, clamp01(u * 1.5)),
              y: 960,
              scale: 1.30,
              facing: -1,
              viewAngle: 'threeQuarter',
              armPose: 'idle',
              leftArmAngle: closed ? -0.95 : 0,
              walk: u < 0.35,
              expression: 'angry',
              t,
            });
            drawKitchenTerror(c, W, H, t, { layer: 'mid', showTable: true });
            drawCounterTag(c, 245, 470, '1', { t, state: 'danger', scale: 1.06 });
            drawCounterTag(c, lerp(555, 485, clamp01(u * 1.5)), 460, '1', { t, state: 'danger', scale: 1.12 });
          },
        });
        applyHorrorFilter(ctx, W, H, t, { grainAlpha: 0.30, vignette: 0.82, nightTint: 0.36 });
      },
    },

    {
      id: 'P40_insert_light_switch_off',
      label: 'P40. Inserto: Dedo no Interruptor → BLACKOUT',
      framing: 'insert',
      start: 87.64,
      end: 88.90,
      render(ctx, { t, localT, duration: dur }) {
        const u = clamp01(localT / dur);
        const isOff = t >= ant(88.30, 1);
        const cam = new Camera2D({ zoom: lerp(1.02, 1.14, u) });
        composeThreeLayers(ctx, W, H, cam, {
          t,
          midground: (c) => drawLightSwitchOffInsert(c, W, H, t, { isOff, progress: u }),
        });
        applyHorrorFilter(ctx, W, H, t, { grainAlpha: isOff ? 0.14 : 0.28, vignette: isOff ? 0.90 : 0.72 });
      },
    },

    {
      id: 'P41_blackout_two_ones_flicker',
      label: 'P41. Blackout Legível: Dois 1 Vermelhos Piscando',
      framing: 'wide',
      start: 88.90,
      end: 92.86,
      render(ctx, { t, localT, duration: dur }) {
        const u = clamp01(localT / dur);
        const cam = new Camera2D({ zoom: lerp(1.14, 1.01, sampleCurve('camRevealOut', u).value) });
        const flick = t >= ant(91.08, 1) ? (Math.sin(t * 46) > -0.25 ? 1.0 : 0.35) : 1.0;
        composeThreeLayers(ctx, W, H, cam, {
          t,
          bgParallax: 1.0,
          midParallax: 1.0,
          background: (c) => drawKitchenTerror(c, W, H, t, { mode: 'blackout', layer: 'bg', flicker: flick }),
          midground: (c) => {
            // Rostos/olhos claramente legíveis em celular sob o halo vermelho nítido (sem olhos duplicados)!
            drawCharacter(c, { ...CONTADOR_CAST.camila, x: 218, y: 948, scale: 1.22, facing: 1, viewAngle: 'threeQuarter', expression: 'angry', t });
            drawCharacter(c, { ...CONTADOR_CAST.renato, x: 518, y: 948, scale: 1.26, facing: -1, viewAngle: 'threeQuarter', expression: 'angry', t });
            drawCharacter(c, { ...CONTADOR_CAST.tiago, x: 362, y: 1018, scale: 1.12, facing: 1, viewAngle: 'threeQuarter', expression: 'shocked', showSweat: true, t });

            // Véu escuro moderado preservando nitidez dos rostos e olhos reais sob a luz vermelha
            c.save();
            c.fillStyle = 'rgba(5, 7, 12, 0.34)';
            c.fillRect(0, 0, W, H);
            c.restore();

            drawCounterTag(c, 218, 430, '1', { t, state: 'danger', scale: 1.32, alpha: flick });
            drawCounterTag(c, 518, 420, '1', { t, state: 'danger', scale: 1.36, alpha: flick });
          },
          foreground: (c) => drawKitchenTerror(c, W, H, t, { mode: 'blackout', layer: 'fg', flicker: flick }),
        });
        applyHorrorFilter(ctx, W, H, t, { grainAlpha: 0.24, vignette: 0.72 });
      },
    },

    {
      id: 'P42_insert_drop_to_zero',
      label: 'P42. Inserto Blackout: Caiu pra Zero (Azul-Gelo Legível)',
      framing: 'insert',
      start: 92.86,
      end: 94.52,
      render(ctx, { t, localT, duration: dur }) {
        const u = clamp01(localT / dur);
        const cam = new Camera2D({ zoom: lerp(1.02, 1.09, u) });
        applyImpactShake(cam, t - ant(93.74, 0), { amplitude: 9, decay: 10, seed: 42 });
        composeThreeLayers(ctx, W, H, cam, {
          t,
          midground: (c) => drawCounterDropInsert(c, W, H, t, { mode: 'toZero', progress: u }),
        });
        applyHorrorFilter(ctx, W, H, t, { grainAlpha: 0.22, vignette: 0.76 });
      },
    },

    {
      id: 'P43_street_normal_day',
      label: 'P43. Lá Fora: Rua Normal + Cortina Fechada (Casa 118)',
      framing: 'wide',
      start: 94.52,
      end: 97.14,
      render(ctx, { t, localT, duration: dur }) {
        const u = clamp01(localT / dur);
        const cam = new Camera2D({ zoom: lerp(1.03, 1.09, u), x: lerp(-18, 18, u) });
        composeThreeLayers(ctx, W, H, cam, {
          t,
          bgParallax: 0.76,
          midParallax: 1.0,
          background: (c) => drawStreetSide(c, W, H, t, { mode: 'sunny', cinematicSun: true, houseNumber: '118', curtainClosed: true }),
          midground: (c) => {
            drawCharacter(c, {
              ...CONTADOR_CAST.pedestreB,
              x: lerp(540, 445, u),
              y: 1014,
              scale: 0.90,
              facing: -1,
              viewAngle: 'threeQuarter',
              walk: true,
              expression: 'neutral',
              t,
            });
            drawPassingStreetCar(c, lerp(-140, 820, u), 1142);
          },
        });
        applyHorrorFilter(ctx, W, H, t, { grainAlpha: 0.22, vignette: 0.46, desaturate: 0.26 });
      },
    },

    {
      id: 'P44_topdown_finale_quiet',
      label: 'P44. Fechamento Aéreo Enxuto (Tiago#6)',
      framing: 'topDown',
      start: 97.14,
      end: 99.80,
      render(ctx, { t, localT, duration: dur }) {
        const u = clamp01(localT / dur);
        const cam = new Camera2D({ zoom: lerp(1.14, 1.00, sampleCurve('camRevealOut', u).value) });
        composeThreeLayers(ctx, W, H, cam, {
          t,
          bgParallax: 1.0,
          midParallax: 1.0,
          midground: (c) => {
            drawStreetTopDown(c, W, H, t, { shadowProgress: 0.22, sunTimeScale: 0.85, shadowTimeScale: 0.85 });
            // Detalhe enxuto da casa 118 à esquerda: telhado com marcação sutil + sombra da cortina fechada
            c.save();
            c.fillStyle = '#2B313F';
            c.strokeStyle = '#262930';
            c.lineWidth = 2.5;
            c.beginPath(); c.roundRect(14, 392, 54, 28, 5); c.fill(); c.stroke();
            c.fillStyle = '#F2EFE6';
            c.font = '800 16px "Montserrat", system-ui, sans-serif';
            c.textAlign = 'center'; c.textBaseline = 'middle';
            c.fillText('118', 41, 407);
            c.restore();
          },
        });
        applyHorrorFilter(ctx, W, H, t, { grainAlpha: 0.24, vignette: lerp(0.48, 0.82, u), desaturate: 0.28 });
      },
    },
  ];

  return {
    title: 'O Contador de Encontros',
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
