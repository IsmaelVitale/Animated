/**
 * projects/cidadao-2050-ep01-escolha-sua-casa/storyboard.js
 * "Cidadão 2050 — Ep. 01: Qual casa de 2050 você aguentaria por 1 ano?"
 *
 * RODADA 5 — DIREÇÃO CINEMATOGRÁFICA COMPLETA (34 cenas rápidas, média 1,89 s/cena, máx. 2,45 s):
 * - Paralaxe real em 3 camadas (bgParallax 0.65–0.78 / midParallax 1.0 / fgParallax 1.24–1.30)
 *   usando a arquitetura modular `layer: 'bg' | 'mid' | 'fg'` das 4 casas reconstruídas.
 * - Coreografia variada de câmera: tracking lateral, tilt vertical, snap-zoom/punch-in ease-out
 *   com shake real de impacto, micro-drift handheld orgânico em closes emocionais e pull-out final.
 * - Protagonista `cidadao2050` 100% viva em todos os planos (caminhada, respiração, piscada,
 *   peso corporal, cabelo/túnica secundários, inclinação de cabeça e gestos físicos reais).
 * - Sincronia cirúrgica no frame com `timestamps.json` e `audio-manifest.json`:
 *   "quarta" (1.14s), "3, 2, 1" (7.34/8.04/8.66s), "apaga" 21H (19.50s),
 *   "preço?" baleia (31.68s), "passos" (42.16s), "Terra" saudade (45.04s),
 *   "entrar" trava orbital + corte seco BGM (54.86s).
 */

import { anticipateTime } from '../../engine/core/timeline.js';
import { sampleCurve, shakeDecay } from '../../engine/core/easing.js';
import { Camera2D } from '../../engine/core/camera2d.js';
import { composeThreeLayers } from '../../engine/core/composition.js';
import { drawSunRays } from '../../engine/postfx/masks-and-lights.js';
import { drawBokeh } from '../../engine/postfx/comic-fx.js';
import {
  drawRootTowerCutaway,
  drawSubmergedColony,
  drawMarsDomeVillage,
  drawOrbitalStation,
  drawChoiceGrid2050,
} from '../../library/environments/future-houses-2050.js';
import {
  drawProtagonistBackView,
  drawProtagonistProfileAction,
  drawEyesInPitchBlack,
  drawInsertDoor4Challenge,
  drawInsertRootWateringHands,
  drawInsertRootInteriorClose,
  drawInsertPanel21HBlackout,
  drawInsertSubmarinePareCorals,
  drawInsertSubmergedDomeInterior,
  drawInsertHandOnGlassWhale,
  drawInsertMarsDailyLife,
  drawInsertMarsFloatStep,
  drawInsertMarsBlueDotSky,
  drawInsertOrbitalSunriseDial,
  drawInsertOrbitalHologramTable,
  drawInsertOrbitalLockSlam,
  drawOrbitalClimaxFaceGlass,
} from '../../library/props/future-2050-inserts.js';

const OUTLINE = '#262930';

function clamp01(v) {
  return Math.max(0, Math.min(1, v));
}

function lerp(a, b, u) {
  return a + (b - a) * clamp01(u);
}

/**
 * Micro-drift handheld orgânico (duplo seno em X/Y + micro-rotação sutil em radianos).
 */
function handheldDrift(t, { ampX = 8.5, ampY = 6.5, ampRotDeg = 0.65, seed = 1 } = {}) {
  const x = Math.sin(t * 1.45 + seed * 1.7) * ampX + Math.sin(t * 3.15 + seed) * (ampX * 0.34);
  const y = Math.cos(t * 1.25 + seed * 2.3) * ampY + Math.sin(t * 2.75 + seed * 0.6) * (ampY * 0.30);
  const rot = (Math.sin(t * 1.1 + seed * 1.3) * ampRotDeg) * (Math.PI / 180);
  return { x, y, rot };
}

/**
 * Aplica shake físico real (API correta de `shakeDecay`) na `Camera2D` com overscan automático.
 */
function applyImpactShake(cam, dt, {
  amplitude = 13,
  frequency = 34,
  decay = 9.5,
  rotAmplitude = 0.015,
  seed = 11,
} = {}) {
  if (dt < 0 || dt > 0.45) return cam;
  const s = shakeDecay(dt, { amplitude, frequency, decay, rotAmplitude, seed });
  cam.shakeX += s.x;
  cam.shakeY += s.y;
  cam.shakeRot += s.rot;
  return cam;
}

/**
 * Snap-zoom / punch-in com ease-out rápido seguido de drift contínuo.
 */
function snapZoomCurve(localT, dur, { startZoom = 1.0, peakZoom = 1.18, endZoom = 1.24, snapDur = 0.28 } = {}) {
  if (localT <= snapDur) {
    const e = sampleCurve('easeOutExpo', clamp01(localT / Math.max(snapDur, 0.05))).value;
    return lerp(startZoom, peakZoom, e);
  }
  const tailU = clamp01((localT - snapDur) / Math.max(dur - snapDur, 0.05));
  const e = sampleCurve('camPushInSlow', tailU).value;
  return lerp(peakZoom, endZoom, e);
}

function drawHouseNumberPill(ctx, num, accent = '#F5CC38') {
  ctx.save();
  ctx.beginPath();
  ctx.arc(58, 108, 27, 0, Math.PI * 2);
  ctx.fillStyle = accent;
  ctx.fill();
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 4;
  ctx.stroke();

  ctx.fillStyle = '#161B24';
  ctx.font = '800 28px "Montserrat", "Fredoka", system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(String(num), 58, 110);
  ctx.restore();
}

function drawCountdownPop(ctx, W, H, label, progress) {
  const u = clamp01(progress);
  const popScale = u < 0.22 ? 1.62 - (u / 0.22) * 0.62 : 1.0 + Math.sin(u * Math.PI) * 0.08;
  const alpha = u < 0.92 ? 1.0 : clamp01((1 - u) / 0.08);

  ctx.save();
  ctx.translate(W * 0.5, H * 0.44);
  ctx.scale(popScale, popScale);
  ctx.globalAlpha = alpha;

  const halo = ctx.createRadialGradient(0, 0, 24, 0, 0, 152);
  halo.addColorStop(0, 'rgba(245, 204, 56, 0.52)');
  halo.addColorStop(1, 'rgba(245, 204, 56, 0)');
  ctx.fillStyle = halo;
  ctx.beginPath();
  ctx.arc(0, 0, 152, 0, Math.PI * 2);
  ctx.fill();

  ctx.beginPath();
  ctx.arc(0, 0, 92, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(14, 20, 34, 0.94)';
  ctx.fill();
  ctx.strokeStyle = '#F5CC38';
  ctx.lineWidth = 8;
  ctx.stroke();

  ctx.fillStyle = '#F5CC38';
  ctx.font = '800 110px "Montserrat", "Fredoka", system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(String(label), 0, 6);
  ctx.restore();
}

export function createStoryboard({ width: W = 720, height: H = 1280, fps = 30 } = {}) {
  const duration = 64.24;
  const ant = (sec, f = 2) => anticipateTime(sec, f, fps);

  const scenes = [
    // =========================================================================
    // ABERTURA & CONTAGEM (0,00 – 9,25 s | 6 planos rápidos)
    // =========================================================================
    {
      id: '01_hook_grid_flash',
      label: '01. Gancho: Grade 2x2 Viva (Reveal-Out)',
      framing: 'wide',
      start: 0.00,
      end: 1.12,
      render(ctx, { t, localT, duration: dur }) {
        const u = clamp01(localT / Math.max(dur, 0.01));
        const rev = sampleCurve('camRevealOut', u).value;
        const cam = new Camera2D({
          zoom: lerp(1.22, 1.02, rev),
          x: lerp(-18, 12, u),
          y: lerp(14, -8, u),
        });
        applyImpactShake(cam, localT, { amplitude: 9, decay: 12, seed: 1 });
        composeThreeLayers(ctx, W, H, cam, {
          t,
          bgParallax: 1.0,
          midParallax: 1.0,
          fgParallax: 1.26,
          background: (c) => drawChoiceGrid2050(c, W, H, t, { highlightIndex: 3, lockFourth: false }),
          foreground: (c) => drawBokeh(c, W, H, t, { count: 12, color: '245, 204, 56', minR: 3, maxR: 11, seed: 'hook1' }),
          secondaryLife: { mood: 'night', intensity: 0.4 },
        });
      },
    },

    {
      id: '02_hook_door4_crash',
      label: '02. Crash-Zoom: Escotilha 04 Travando ("quarta")',
      framing: 'insert',
      start: 1.12,
      end: 3.30,
      render(ctx, { t, localT, duration: dur }) {
        const hitTime = ant(1.14, 0);
        const lockU = clamp01(localT / 0.52);
        const cam = new Camera2D({
          zoom: snapZoomCurve(localT, dur, { startZoom: 0.98, peakZoom: 1.18, endZoom: 1.28, snapDur: 0.30 }),
          x: lerp(-22, 16, clamp01(localT / dur)),
          y: lerp(18, -14, clamp01(localT / dur)),
          rotation: lerp(-0.018, 0.014, clamp01(localT / dur)),
        });
        applyImpactShake(cam, t - hitTime, { amplitude: 16, decay: 9.2, rotAmplitude: 0.018, seed: 2 });
        composeThreeLayers(ctx, W, H, cam, {
          t,
          bgParallax: 0.72,
          midParallax: 1.0,
          fgParallax: 1.26,
          background: (c) => drawInsertDoor4Challenge(c, W, H, t, lockU, { layer: 'bg' }),
          midground: (c) => drawInsertDoor4Challenge(c, W, H, t, lockU, { layer: 'mid' }),
          foreground: (c) => drawInsertDoor4Challenge(c, W, H, t, lockU, { layer: 'fg' }),
          secondaryLife: { mood: 'night', intensity: 0.4 },
        });
      },
    },

    {
      id: '03_hook_protagonist_turn',
      label: '03. Desafio: Protagonista de Perfil Virando o Olhar',
      framing: 'medium',
      start: 3.30,
      end: 5.20,
      render(ctx, { t, localT, duration: dur }) {
        const u = clamp01(localT / Math.max(dur, 0.01));
        const e = sampleCurve('camPanSmooth', u).value;
        const drift = handheldDrift(t, { ampX: 6, ampY: 5, ampRotDeg: 0.5, seed: 3 });
        const cam = new Camera2D({
          zoom: lerp(1.04, 1.16, e),
          x: lerp(-34, 24, e) + drift.x,
          y: lerp(12, -16, e) + drift.y,
          rotation: drift.rot,
        });
        const hl = Math.floor(localT * 1.8) % 4;
        composeThreeLayers(ctx, W, H, cam, {
          t,
          bgBlurPx: 6,
          bgParallax: 0.68,
          midParallax: 1.0,
          fgParallax: 1.25,
          background: (c) => drawChoiceGrid2050(c, W, H, t, { highlightIndex: hl, lockFourth: hl === 3 }),
          midground: (c) => {
            drawProtagonistProfileAction(c, W * lerp(0.36, 0.44, e), H * 0.785, 1.72, t, {
              facing: 1,
              lookUp: lerp(0.10, 0.46, e),
              action: 'idle',
              expression: u > 0.55 ? 'wonder' : 'serene',
              rimLightColor: '#F5CC38',
            });
          },
          foreground: (c) => drawBokeh(c, W, H, t, { count: 10, color: '245, 204, 56', minR: 3, maxR: 10, seed: 'turn3' }),
          secondaryLife: { mood: 'day', intensity: 0.45 },
        });
      },
    },

    {
      id: '04_hook_worlds_sweep',
      label: '04. Varredura Acelerada Pelas 4 Casas (Grade 2x2)',
      framing: 'topDown',
      start: 5.20,
      end: 7.28,
      render(ctx, { t, localT, duration: dur }) {
        const u = clamp01(localT / Math.max(dur, 0.01));
        const hl = Math.min(3, Math.floor(u * 4));
        const cam = new Camera2D({
          zoom: lerp(1.02, 1.18, sampleCurve('camTopDownDrift', u).value),
          x: Math.sin(u * Math.PI * 2) * 26,
          y: Math.cos(u * Math.PI * 2) * 18,
          rotation: lerp(-0.025, 0.028, u),
        });
        composeThreeLayers(ctx, W, H, cam, {
          t,
          bgParallax: 1.0,
          midParallax: 1.0,
          fgParallax: 1.28,
          background: (c) => drawChoiceGrid2050(c, W, H, t, { highlightIndex: hl, lockFourth: hl === 3 }),
          foreground: (c) => drawBokeh(c, W, H, t, { count: 16, color: '245, 204, 56', minR: 4, maxR: 14, seed: 'sweep4' }),
        });
      },
    },

    {
      id: '05_countdown_3_2',
      label: '05. Contagem 3 e 2 com Snap-Zoom + Shake',
      framing: 'insert',
      start: 7.28,
      end: 8.62,
      render(ctx, { t }) {
        const hit3 = ant(7.34, 1);
        const hit2 = ant(8.04, 1);
        const isTwo = t >= hit2;
        const beatStart = isTwo ? hit2 : hit3;
        const beatDur = isTwo ? 0.58 : 0.70;
        const prog = clamp01((t - beatStart) / beatDur);
        const num = isTwo ? '2' : '3';
        const hl = isTwo ? 1 : 0;

        const cam = new Camera2D({
          zoom: snapZoomCurve(Math.max(0, t - beatStart), beatDur, { startZoom: 1.0, peakZoom: 1.16, endZoom: 1.20, snapDur: 0.16 }),
          x: isTwo ? 18 : -18,
          y: isTwo ? -10 : 10,
          rotation: isTwo ? 0.022 : -0.022,
        });
        applyImpactShake(cam, t - beatStart, { amplitude: 12, decay: 12, seed: isTwo ? 52 : 51 });

        composeThreeLayers(ctx, W, H, cam, {
          t,
          bgBlurPx: 8,
          bgParallax: 0.78,
          midParallax: 1.0,
          background: (c) => drawChoiceGrid2050(c, W, H, t, { highlightIndex: hl, lockFourth: false }),
        });
        drawCountdownPop(ctx, W, H, num, prog);
      },
    },

    {
      id: '06_countdown_1_boom',
      label: '06. Contagem 1 — Punch-In Final Para Casa 1',
      framing: 'closeup',
      start: 8.62,
      end: 9.25,
      render(ctx, { t, localT, duration: dur }) {
        const hit1 = ant(8.66, 1);
        const prog = clamp01((t - hit1) / Math.max(dur, 0.45));
        const cam = new Camera2D({
          zoom: snapZoomCurve(localT, dur, { startZoom: 1.04, peakZoom: 1.24, endZoom: 1.32, snapDur: 0.18 }),
          x: 0,
          y: lerp(8, -16, prog),
          rotation: lerp(0.026, -0.012, prog),
        });
        applyImpactShake(cam, t - hit1, { amplitude: 14, decay: 11, seed: 61 });

        composeThreeLayers(ctx, W, H, cam, {
          t,
          bgBlurPx: 9,
          bgParallax: 0.75,
          midParallax: 1.0,
          background: (c) => drawChoiceGrid2050(c, W, H, t, { highlightIndex: 0, lockFourth: false }),
        });
        drawCountdownPop(ctx, W, H, '1', prog);
      },
    },

    // =========================================================================
    // CASA 1 — TORRE-RAIZ (9,25 – 22,25 s | 7 planos dinâmicos)
    // =========================================================================
    {
      id: '07_casa1_tilt_up_tree',
      label: '07. Casa 1: Tilt Vertical Subindo a Árvore Colossal',
      framing: 'wide',
      start: 9.25,
      end: 11.40,
      render(ctx, { t, localT, duration: dur }) {
        const u = clamp01(localT / Math.max(dur, 0.01));
        const e = sampleCurve('camPanSmooth', u).value;
        // Tilt vertical revelando da base da cascata até a copa frondosa e a ponte aérea!
        const cam = new Camera2D({
          zoom: lerp(1.22, 1.05, e),
          x: lerp(-20, 14, e),
          y: lerp(96, -88, e),
        });
        composeThreeLayers(ctx, W, H, cam, {
          t,
          bgParallax: 0.68,
          midParallax: 1.0,
          fgParallax: 1.26,
          background: (c) => drawRootTowerCutaway(c, W, H, t, { nightFactor: 0, layer: 'bg' }),
          midground: (c) => {
            drawRootTowerCutaway(c, W, H, t, { nightFactor: 0, layer: 'mid' });
            drawProtagonistProfileAction(c, W * 0.40, H * 0.495, 0.94, t, {
              facing: -1,
              action: 'walk',
              expression: 'happy',
            });
          },
          foreground: (c) => {
            drawRootTowerCutaway(c, W, H, t, { nightFactor: 0, layer: 'fg' });
            drawSunRays(c, W, H, t, { alpha: 0.22 });
          },
          secondaryLife: { mood: 'day', intensity: 0.65 },
        });
        drawHouseNumberPill(ctx, 1, '#7CE09B');
      },
    },

    {
      id: '08_casa1_walk_water_loft',
      label: '08. Casa 1: Tracking Protagonista Regando no 2º Andar',
      framing: 'medium',
      start: 11.40,
      end: 13.30,
      render(ctx, { t, localT, duration: dur }) {
        const u = clamp01(localT / Math.max(dur, 0.01));
        const e = sampleCurve('camPanSmooth', u).value;
        const walking = u < 0.38;
        const protX = W * lerp(0.46, 0.34, clamp01(u / 0.42));
        // Tracking lateral acompanhando ela caminhar até a parede-horta e começar a regar!
        const cam = new Camera2D({
          zoom: lerp(1.26, 1.38, e),
          x: lerp(24, -64, e),
          y: lerp(-124, -148, e),
        });
        composeThreeLayers(ctx, W, H, cam, {
          t,
          bgParallax: 0.70,
          midParallax: 1.0,
          fgParallax: 1.26,
          background: (c) => drawRootTowerCutaway(c, W, H, t, { nightFactor: 0, layer: 'bg' }),
          midground: (c) => {
            drawRootTowerCutaway(c, W, H, t, { nightFactor: 0, layer: 'mid' });
            drawProtagonistProfileAction(c, protX, H * 0.495, 0.98, t, {
              facing: -1,
              action: walking ? 'walk' : 'watering',
              expression: 'happy',
            });
          },
          foreground: (c) => {
            drawRootTowerCutaway(c, W, H, t, { nightFactor: 0, layer: 'fg' });
            drawSunRays(c, W, H, t, { alpha: 0.20 });
          },
          secondaryLife: { mood: 'day', intensity: 0.6 },
        });
        drawHouseNumberPill(ctx, 1, '#7CE09B');
      },
    },

    {
      id: '09_casa1_insert_watering_hands',
      label: '09. Inserto Casa 1: Regador + Gotas Vivas na Horta',
      framing: 'insert',
      start: 13.30,
      end: 15.10,
      render(ctx, { t, localT, duration: dur }) {
        const u = clamp01(localT / Math.max(dur, 0.01));
        const e = sampleCurve('camPanSmooth', u).value;
        // Tracking diagonal acompanhando o arco das gotas d'água até as folhas vibrando
        const cam = new Camera2D({
          zoom: lerp(1.06, 1.18, e),
          x: lerp(-38, 42, e),
          y: lerp(-24, 34, e),
        });
        composeThreeLayers(ctx, W, H, cam, {
          t,
          bgParallax: 0.72,
          midParallax: 1.0,
          fgParallax: 1.28,
          background: (c) => drawInsertRootWateringHands(c, W, H, t, { layer: 'bg' }),
          midground: (c) => drawInsertRootWateringHands(c, W, H, t, { layer: 'mid' }),
          foreground: (c) => drawInsertRootWateringHands(c, W, H, t, { layer: 'fg' }),
        });
        drawHouseNumberPill(ctx, 1, '#7CE09B');
      },
    },

    {
      id: '10_casa1_interior_close',
      label: '10. Close Casa 1: Café, Gato Respirando, Abelha Fig-8 e Cascata',
      framing: 'closeup',
      start: 15.10,
      end: 16.75,
      render(ctx, { t, localT, duration: dur }) {
        const u = clamp01(localT / Math.max(dur, 0.01));
        const e = sampleCurve('camPanSmooth', u).value;
        // Pan lateral da cascata e caneca fumegando até o gato ruivo respirando e a abelha!
        const cam = new Camera2D({
          zoom: lerp(1.12, 1.20, e),
          x: lerp(-58, 52, e),
          y: lerp(16, -22, e),
        });
        composeThreeLayers(ctx, W, H, cam, {
          t,
          bgParallax: 0.70,
          midParallax: 1.0,
          fgParallax: 1.30,
          background: (c) => drawInsertRootInteriorClose(c, W, H, t, { layer: 'bg' }),
          midground: (c) => drawInsertRootInteriorClose(c, W, H, t, { layer: 'mid' }),
          foreground: (c) => drawInsertRootInteriorClose(c, W, H, t, { layer: 'fg' }),
        });
        drawHouseNumberPill(ctx, 1, '#7CE09B');
      },
    },

    {
      id: '11_casa1_medium_balcony',
      label: '11. Casa 1: De Costas na Varanda Anoitecendo',
      framing: 'medium',
      start: 16.75,
      end: 18.25,
      render(ctx, { t, localT, duration: dur }) {
        const u = clamp01(localT / Math.max(dur, 0.01));
        const e = sampleCurve('camPushInSlow', u).value;
        const nf = lerp(0.06, 0.36, u);
        const drift = handheldDrift(t, { ampX: 5, ampY: 4, ampRotDeg: 0.45, seed: 11 });
        const cam = new Camera2D({
          zoom: lerp(1.16, 1.32, e),
          x: lerp(-22, 16, e) + drift.x,
          y: lerp(-88, -118, e) + drift.y,
          rotation: drift.rot,
        });
        composeThreeLayers(ctx, W, H, cam, {
          t,
          bgParallax: 0.72,
          midParallax: 1.0,
          fgParallax: 1.26,
          background: (c) => drawRootTowerCutaway(c, W, H, t, { nightFactor: nf, layer: 'bg' }),
          midground: (c) => {
            drawRootTowerCutaway(c, W, H, t, { nightFactor: nf, layer: 'mid' });
            drawProtagonistBackView(c, W * lerp(0.47, 0.51, e), H * 0.495, 1.18, t, {
              facing: 1,
              armReachGlass: false,
              rimLightColor: nf > 0.22 ? '#88FFD0' : '#FFE8A0',
              darkness: nf * 0.55,
            });
          },
          foreground: (c) => {
            drawRootTowerCutaway(c, W, H, t, { nightFactor: nf, layer: 'fg' });
            drawSunRays(c, W, H, t, { alpha: 0.22 * (1 - nf * 2) });
          },
        });
        drawHouseNumberPill(ctx, 1, '#7CE09B');
      },
    },

    {
      id: '12_casa1_insert_blackout_21h',
      label: '12. Inserto Casa 1: Painel 20:59 -> 21H Apagando ("apaga")',
      framing: 'insert',
      start: 18.25,
      end: 20.15,
      render(ctx, { t, localT, duration: dur }) {
        // Sincronia exata com "apaga" (19.50s) e sign_click.wav (19.48s)!
        const blackoutHit = ant(19.50, 1);
        const blackoutU = t < blackoutHit
          ? clamp01(localT / (blackoutHit - 18.25)) * 0.53
          : 0.55 + clamp01((t - blackoutHit) / 0.46) * 0.45;
        const postHitT = Math.max(0, t - blackoutHit);
        const cam = new Camera2D({
          zoom: t < blackoutHit
            ? lerp(1.02, 1.09, clamp01(localT / (blackoutHit - 18.25)))
            : snapZoomCurve(postHitT, 20.15 - blackoutHit, { startZoom: 1.09, peakZoom: 1.24, endZoom: 1.28, snapDur: 0.18 }),
          x: lerp(-18, 12, clamp01(localT / dur)),
          y: lerp(10, -10, clamp01(localT / dur)),
        });
        applyImpactShake(cam, t - blackoutHit, { amplitude: 14, decay: 10.5, rotAmplitude: 0.016, seed: 12 });

        composeThreeLayers(ctx, W, H, cam, {
          t,
          bgParallax: 0.76,
          midParallax: 1.0,
          fgParallax: 1.28,
          background: (c) => drawInsertPanel21HBlackout(c, W, H, t, blackoutU, { layer: 'bg' }),
          midground: (c) => drawInsertPanel21HBlackout(c, W, H, t, blackoutU, { layer: 'mid' }),
          foreground: (c) => drawInsertPanel21HBlackout(c, W, H, t, blackoutU, { layer: 'fg' }),
        });
        drawHouseNumberPill(ctx, 1, '#5CF5B8');
      },
    },

    {
      id: '13_casa1_pitch_black_eyes',
      label: '13. Close Breu Total: Olhos Procurando Luz + Gato ao Fundo',
      framing: 'closeup',
      start: 20.15,
      end: 22.25,
      render(ctx, { t, localT, duration: dur }) {
        const u = clamp01(localT / Math.max(dur, 0.01));
        const e = sampleCurve('camPushInSlow', u).value;
        const drift = handheldDrift(t, { ampX: 10, ampY: 7.5, ampRotDeg: 0.85, seed: 13 });
        const cam = new Camera2D({
          zoom: lerp(1.02, 1.18, e),
          x: drift.x,
          y: lerp(12, -10, e) + drift.y,
          rotation: drift.rot,
        });
        composeThreeLayers(ctx, W, H, cam, {
          t,
          bgParallax: 0.72,
          midParallax: 1.0,
          fgParallax: 1.30,
          background: (c) => drawEyesInPitchBlack(c, W, H, t, { layer: 'bg' }),
          midground: (c) => drawEyesInPitchBlack(c, W, H, t, { layer: 'mid' }),
          foreground: (c) => drawEyesInPitchBlack(c, W, H, t, { layer: 'fg' }),
        });
        drawHouseNumberPill(ctx, 1, '#5CF5B8');
      },
    },

    // =========================================================================
    // CASA 2 — COLÔNIA SUBMERSA (22,25 – 35,55 s | 6 planos dinâmicos)
    // =========================================================================
    {
      id: '14_casa2_wide_tracking_entry',
      label: '14. Casa 2: Wide Tracking Entrando no Domo Submerso',
      framing: 'wide',
      start: 22.25,
      end: 24.70,
      render(ctx, { t, localT, duration: dur }) {
        const u = clamp01(localT / Math.max(dur, 0.01));
        const e = sampleCurve('camPanSmooth', u).value;
        // Tracking lateral acompanhando a protagonista caminhando sobre o piso de cáusticas!
        const cam = new Camera2D({
          zoom: lerp(1.12, 1.04, e),
          x: lerp(-56, 52, e),
          y: lerp(26, -24, e),
        });
        composeThreeLayers(ctx, W, H, cam, {
          t,
          bgParallax: 0.68,
          midParallax: 1.0,
          fgParallax: 1.26,
          background: (c) => drawSubmergedColony(c, W, H, t, { whaleProgress: 0.04 + u * 0.22, layer: 'bg' }),
          midground: (c) => {
            drawSubmergedColony(c, W, H, t, { whaleProgress: 0.04 + u * 0.22, layer: 'mid' });
            drawProtagonistBackView(c, W * lerp(0.36, 0.52, e), H * 0.815, 1.30, t, {
              facing: 1,
              walk: true,
              rimLightColor: '#7CEEFF',
            });
          },
          foreground: (c) => drawSubmergedColony(c, W, H, t, { whaleProgress: 0.04 + u * 0.22, layer: 'fg' }),
          secondaryLife: { mood: 'night', intensity: 0.35 },
        });
        drawHouseNumberPill(ctx, 2, '#5CEEFF');
      },
    },

    {
      id: '15_casa2_insert_pare_corals',
      label: '15. Inserto Casa 2: Leito Marinho (PARE, Semáforo, Caranguejo, Submarino)',
      framing: 'insert',
      start: 24.70,
      end: 27.10,
      render(ctx, { t, localT, duration: dur }) {
        const u = clamp01(localT / Math.max(dur, 0.01));
        const e = sampleCurve('camPanSmooth', u).value;
        // Tracking lateral acompanhando o submarino, o cardume e o caranguejo no leito marinho!
        const cam = new Camera2D({
          zoom: lerp(1.06, 1.18, e),
          x: lerp(-58, 56, e),
          y: lerp(-20, 28, e),
        });
        composeThreeLayers(ctx, W, H, cam, {
          t,
          bgParallax: 0.68,
          midParallax: 1.0,
          fgParallax: 1.30,
          background: (c) => drawInsertSubmarinePareCorals(c, W, H, t, { layer: 'bg' }),
          midground: (c) => drawInsertSubmarinePareCorals(c, W, H, t, { layer: 'mid' }),
          foreground: (c) => drawInsertSubmarinePareCorals(c, W, H, t, { layer: 'fg' }),
        });
        drawHouseNumberPill(ctx, 2, '#5CEEFF');
      },
    },

    {
      id: '16_casa2_dome_interior_180m',
      label: '16. Inserto Casa 2: Traje de Mergulho + Console 180M + Condensação',
      framing: 'medium',
      start: 27.10,
      end: 29.35,
      render(ctx, { t, localT, duration: dur }) {
        const u = clamp01(localT / Math.max(dur, 0.01));
        const e = sampleCurve('camPanSmooth', u).value;
        // Pan + tilt suave do traje de mergulho no cabide até o medidor 180M pulsando!
        const cam = new Camera2D({
          zoom: lerp(1.10, 1.22, e),
          x: lerp(-48, 48, e),
          y: lerp(-24, 20, e),
        });
        composeThreeLayers(ctx, W, H, cam, {
          t,
          bgParallax: 0.74,
          midParallax: 1.0,
          fgParallax: 1.28,
          background: (c) => drawInsertSubmergedDomeInterior(c, W, H, t, { layer: 'bg' }),
          midground: (c) => drawInsertSubmergedDomeInterior(c, W, H, t, { layer: 'mid' }),
          foreground: (c) => drawInsertSubmergedDomeInterior(c, W, H, t, { layer: 'fg' }),
        });
        drawHouseNumberPill(ctx, 2, '#5CEEFF');
      },
    },

    {
      id: '17_casa2_wide_approach_glass',
      label: '17. Casa 2: Tilt Vertical Subindo — Aproximando e Erguendo a Mão ("Lindo por fora")',
      framing: 'wide',
      start: 29.35,
      end: 31.50,
      render(ctx, { t, localT, duration: dur }) {
        const u = clamp01(localT / Math.max(dur, 0.01));
        const e = sampleCurve('camPushInSlow', u).value;
        // Tilt vertical revelando o teto do domo e a baleia chegando lá em cima enquanto ela ergue a mão!
        const cam = new Camera2D({
          zoom: lerp(1.16, 1.28, e),
          x: lerp(20, -14, e),
          y: lerp(42, -52, e),
        });
        composeThreeLayers(ctx, W, H, cam, {
          t,
          bgParallax: 0.68,
          midParallax: 1.0,
          fgParallax: 1.26,
          background: (c) => drawSubmergedColony(c, W, H, t, { whaleProgress: 0.24 + u * 0.26, layer: 'bg' }),
          midground: (c) => {
            drawSubmergedColony(c, W, H, t, { whaleProgress: 0.24 + u * 0.26, layer: 'mid' });
            drawProtagonistBackView(c, W * 0.50, H * lerp(0.835, 0.805, e), lerp(1.42, 1.56, e), t, {
              facing: 1,
              walk: u < 0.35,
              armReachGlass: u >= 0.30,
              rimLightColor: '#88F4FF',
              darkness: 0.14 + u * 0.14,
            });
          },
          foreground: (c) => drawSubmergedColony(c, W, H, t, { whaleProgress: 0.24 + u * 0.26, layer: 'fg' }),
        });
        drawHouseNumberPill(ctx, 2, '#5CEEFF');
      },
    },

    {
      id: '18_casa2_insert_hand_whale',
      label: '18. Inserto "O Preço?": Mão Real no Vidro + Baleia Engolindo a Luz',
      framing: 'insert',
      start: 31.50,
      end: 33.70,
      render(ctx, { t, localT, duration: dur }) {
        const hitPrice = ant(31.68, 1);
        const u = clamp01(localT / Math.max(dur, 0.01));
        const e = sampleCurve('camPushInSlow', u).value;
        const postHit = Math.max(0, t - hitPrice);
        // Snap-zoom + shake pesado em "preço?" (31.68s) + tracking lento acompanhando a baleia colossal!
        const cam = new Camera2D({
          zoom: t < hitPrice
            ? 1.02
            : snapZoomCurve(postHit, 33.70 - hitPrice, { startZoom: 1.02, peakZoom: 1.16, endZoom: 1.24, snapDur: 0.24 }),
          x: lerp(-24, 34, e),
          y: lerp(18, -26, e),
        });
        applyImpactShake(cam, t - hitPrice, { amplitude: 13, decay: 8.5, rotAmplitude: 0.014, seed: 18 });

        composeThreeLayers(ctx, W, H, cam, {
          t,
          bgParallax: 0.72,
          midParallax: 1.0,
          fgParallax: 1.26,
          background: (c) => drawInsertHandOnGlassWhale(c, W, H, t, 0.14 + u * 0.72, { layer: 'bg' }),
          midground: (c) => drawInsertHandOnGlassWhale(c, W, H, t, 0.14 + u * 0.72, { layer: 'mid' }),
          foreground: (c) => drawInsertHandOnGlassWhale(c, W, H, t, 0.14 + u * 0.72, { layer: 'fg' }),
        });
        drawHouseNumberPill(ctx, 2, '#5CEEFF');
      },
    },

    {
      id: '19_casa2_closeup_shadow_reaction',
      label: '19. Close Reação Sombria: Presa a 180M Sem Céu Nem Vento',
      framing: 'closeup',
      start: 33.70,
      end: 35.55,
      render(ctx, { t, localT, duration: dur }) {
        const u = clamp01(localT / Math.max(dur, 0.01));
        const e = sampleCurve('camPushInSlow', u).value;
        const drift = handheldDrift(t, { ampX: 8, ampY: 6.5, ampRotDeg: 0.75, seed: 19 });
        const cam = new Camera2D({
          zoom: lerp(1.04, 1.18, e),
          x: drift.x,
          y: lerp(10, -14, e) + drift.y,
          rotation: drift.rot,
        });
        composeThreeLayers(ctx, W, H, cam, {
          t,
          bgBlurPx: 11,
          bgParallax: 0.66,
          midParallax: 1.0,
          fgParallax: 1.26,
          background: (c) => {
            drawSubmergedColony(c, W, H, t, { whaleProgress: 0.52 + u * 0.16, compact: true });
            c.fillStyle = 'rgba(2, 12, 26, 0.42)';
            c.fillRect(-100, -100, W + 200, H + 200);
          },
          midground: (c) => {
            drawProtagonistProfileAction(c, W * 0.42, H * 0.96, 2.48, t, {
              facing: 1,
              lookUp: lerp(0.35, 0.72, e),
              action: 'idle',
              expression: 'sad',
              rimLightColor: '#6CE8FF',
            });
          },
          foreground: (c) => {
            const vig = c.createRadialGradient(W * 0.5, H * 0.46, W * 0.25, W * 0.5, H * 0.48, H * 0.70);
            vig.addColorStop(0, 'rgba(0,0,0,0)');
            vig.addColorStop(1, 'rgba(2, 10, 24, 0.52)');
            c.fillStyle = vig;
            c.fillRect(-80, -80, W + 160, H + 160);
          },
        });
        drawHouseNumberPill(ctx, 2, '#5CEEFF');
      },
    },

    // =========================================================================
    // CASA 3 — CÚPULA DE MARTE (35,55 – 47,05 s | 6 planos dinâmicos)
    // =========================================================================
    {
      id: '20_casa3_wide_mars_tracking',
      label: '20. Casa 3: Wide Tracking Lateral na Vila Marciana',
      framing: 'wide',
      start: 35.55,
      end: 37.90,
      render(ctx, { t, localT, duration: dur }) {
        const u = clamp01(localT / Math.max(dur, 0.01));
        const e = sampleCurve('camPanSmooth', u).value;
        // Tracking lateral acompanhando a protagonista andando/saltando leve pela calçada de pedras!
        const hop = Math.abs(Math.sin(localTimeHop(localT))) * 16;
        const cam = new Camera2D({
          zoom: lerp(1.06, 1.14, e),
          x: lerp(-62, 64, e),
          y: lerp(16, -20, e),
        });
        composeThreeLayers(ctx, W, H, cam, {
          t,
          bgParallax: 0.66,
          midParallax: 1.0,
          fgParallax: 1.26,
          background: (c) => drawMarsDomeVillage(c, W, H, t, { showEarthHighlight: 0.45, layer: 'bg' }),
          midground: (c) => {
            drawMarsDomeVillage(c, W, H, t, { showEarthHighlight: 0.45, layer: 'mid' });
            drawProtagonistProfileAction(c, W * lerp(0.20, 0.46, e), H * 0.835 - hop, 1.22, t, {
              facing: 1,
              action: 'walk',
              expression: 'happy',
            });
          },
          foreground: (c) => drawMarsDomeVillage(c, W, H, t, { showEarthHighlight: 0.45, layer: 'fg' }),
          secondaryLife: { mood: 'day', intensity: 0.5 },
        });
        drawHouseNumberPill(ctx, 3, '#F29D4B');
      },
    },

    {
      id: '21_casa3_insert_mars_daily_life',
      label: '21. Inserto Casa 3: Cachorro de Capacete Saltando Alto + Rover',
      framing: 'insert',
      start: 37.90,
      end: 40.15,
      render(ctx, { t, localT, duration: dur }) {
        const u = clamp01(localT / Math.max(dur, 0.01));
        const e = sampleCurve('camPanSmooth', u).value;
        // Tracking diagonal acompanhando o salto altíssimo do cachorro e o rover passando!
        const cam = new Camera2D({
          zoom: lerp(1.06, 1.18, e),
          x: lerp(-42, 46, e),
          y: lerp(38, -42, e),
        });
        composeThreeLayers(ctx, W, H, cam, {
          t,
          bgParallax: 0.70,
          midParallax: 1.0,
          fgParallax: 1.28,
          background: (c) => drawInsertMarsDailyLife(c, W, H, t, { layer: 'bg' }),
          midground: (c) => drawInsertMarsDailyLife(c, W, H, t, { layer: 'mid' }),
          foreground: (c) => drawInsertMarsDailyLife(c, W, H, t, { layer: 'fg' }),
        });
        drawHouseNumberPill(ctx, 3, '#F29D4B');
      },
    },

    {
      id: '22_casa3_float_step_slowmo',
      label: '22. Inserto Casa 3: Passo Flutuando em Câmera Lenta ("passos")',
      framing: 'medium',
      start: 40.15,
      end: 42.55,
      render(ctx, { t, localT, duration: dur }) {
        const u = clamp01(localT / Math.max(dur, 0.01));
        const e = sampleCurve('camPanSmooth', u).value;
        const popHit = ant(42.16, 1);
        const popKick = t >= popHit ? sampleCurve('easeOutExpo', clamp01((t - popHit) / 0.22)).value * 0.08 : 0;
        // Tracking vertical acompanhando o sapato decolando e flutuando sobre as pedras!
        const cam = new Camera2D({
          zoom: lerp(1.06, 1.16, e) + popKick,
          x: lerp(-24, 28, e),
          y: lerp(42, -52, e),
        });
        composeThreeLayers(ctx, W, H, cam, {
          t,
          bgParallax: 0.70,
          midParallax: 1.0,
          fgParallax: 1.28,
          background: (c) => drawInsertMarsFloatStep(c, W, H, t, u, { layer: 'bg' }),
          midground: (c) => drawInsertMarsFloatStep(c, W, H, t, u, { layer: 'mid' }),
          foreground: (c) => drawInsertMarsFloatStep(c, W, H, t, u, { layer: 'fg' }),
        });
        drawHouseNumberPill(ctx, 3, '#F29D4B');
      },
    },

    {
      id: '23_casa3_wide_stop_lookup',
      label: '23. Casa 3: Tilt Vertical — Parando e Inclinando a Cabeça para o Céu',
      framing: 'wide',
      start: 42.55,
      end: 44.05,
      render(ctx, { t, localT, duration: dur }) {
        const u = clamp01(localT / Math.max(dur, 0.01));
        const e = sampleCurve('camPanSmooth', u).value;
        // Tilt vertical subindo dela até o céu rosado da cúpula onde está o ponto azul!
        const cam = new Camera2D({
          zoom: lerp(1.22, 1.12, e),
          x: lerp(-18, 22, e),
          y: lerp(44, -68, e),
        });
        composeThreeLayers(ctx, W, H, cam, {
          t,
          bgParallax: 0.68,
          midParallax: 1.0,
          fgParallax: 1.26,
          background: (c) => drawMarsDomeVillage(c, W, H, t, { showEarthHighlight: 0.7 + 0.3 * e, layer: 'bg' }),
          midground: (c) => {
            drawMarsDomeVillage(c, W, H, t, { showEarthHighlight: 0.7 + 0.3 * e, layer: 'mid' });
            drawProtagonistProfileAction(c, W * 0.44, H * 0.835, 1.26, t, {
              facing: 1,
              lookUp: lerp(0.15, 0.82, e),
              action: 'idle',
              expression: 'serene',
              rimLightColor: '#FFD8B4',
            });
          },
          foreground: (c) => drawMarsDomeVillage(c, W, H, t, { showEarthHighlight: 0.7 + 0.3 * e, layer: 'fg' }),
        });
        drawHouseNumberPill(ctx, 3, '#F29D4B');
      },
    },

    {
      id: '24_casa3_closeup_sad_sky',
      label: '24. Close-Up Marte: Perfil Olhando pro Céu (Saudade)',
      framing: 'closeup',
      start: 44.05,
      end: 45.40,
      render(ctx, { t, localT, duration: dur }) {
        const u = clamp01(localT / Math.max(dur, 0.01));
        const e = sampleCurve('camPushInSlow', u).value;
        const drift = handheldDrift(t, { ampX: 7.5, ampY: 6, ampRotDeg: 0.7, seed: 24 });
        const cam = new Camera2D({
          zoom: lerp(1.04, 1.18, e),
          x: drift.x,
          y: lerp(8, -12, e) + drift.y,
          rotation: drift.rot,
        });
        composeThreeLayers(ctx, W, H, cam, {
          t,
          bgBlurPx: 12,
          bgParallax: 0.65,
          midParallax: 1.0,
          background: (c) => drawMarsDomeVillage(c, W, H, t, { showEarthHighlight: 1.0, compact: true }),
          midground: (c) => {
            drawProtagonistProfileAction(c, W * 0.42, H * 0.96, 2.58, t, {
              facing: 1,
              lookUp: lerp(0.68, 0.96, e),
              action: 'idle',
              expression: t >= ant(45.04, 2) ? 'sad' : 'serene',
              rimLightColor: '#FFD6B0',
            });
          },
        });
        drawHouseNumberPill(ctx, 3, '#F29D4B');
      },
    },

    {
      id: '25_casa3_insert_blue_dot_lar',
      label: '25. Inserto Céu da Cúpula: Push-In Lento no Ponto Azul "LAR"',
      framing: 'insert',
      start: 45.40,
      end: 47.05,
      render(ctx, { t, localT, duration: dur }) {
        const u = clamp01(localT / Math.max(dur, 0.01));
        const e = sampleCurve('camPushInSlow', u).value;
        const drift = handheldDrift(t, { ampX: 5, ampY: 4, ampRotDeg: 0.5, seed: 25 });
        const cam = new Camera2D({
          zoom: lerp(1.02, 1.24, e),
          x: drift.x,
          y: lerp(14, -26, e) + drift.y,
          rotation: drift.rot,
        });
        composeThreeLayers(ctx, W, H, cam, {
          t,
          bgParallax: 0.74,
          midParallax: 1.0,
          fgParallax: 1.26,
          background: (c) => drawInsertMarsBlueDotSky(c, W, H, t, { layer: 'bg' }),
          midground: (c) => drawInsertMarsBlueDotSky(c, W, H, t, { layer: 'mid' }),
          foreground: (c) => drawInsertMarsBlueDotSky(c, W, H, t, { layer: 'fg' }),
        });
        drawHouseNumberPill(ctx, 3, '#F29D4B');
      },
    },

    // =========================================================================
    // CASA 4 — ESTAÇÃO ORBITAL (47,05 – 59,75 s | 7 planos — O CLÍMAX)
    // =========================================================================
    {
      id: '26_casa4_wide_earth_entry',
      label: '26. Casa 4: Wide Panorâmico + Tilt Vertical na Terra Girando',
      framing: 'wide',
      start: 47.05,
      end: 49.30,
      render(ctx, { t, localT, duration: dur }) {
        const u = clamp01(localT / Math.max(dur, 0.01));
        const e = sampleCurve('camPanSmooth', u).value;
        // Tilt vertical + tracking lateral entrando na estação diante da Terra colossal!
        const cam = new Camera2D({
          zoom: lerp(1.16, 1.05, e),
          x: lerp(-46, 38, e),
          y: lerp(42, -38, e),
        });
        composeThreeLayers(ctx, W, H, cam, {
          t,
          bgParallax: 0.68,
          midParallax: 1.0,
          fgParallax: 1.24,
          background: (c) => drawOrbitalStation(c, W, H, t, { lockProgress: 0, showHologramTable: true, layer: 'bg' }),
          midground: (c) => {
            drawOrbitalStation(c, W, H, t, { lockProgress: 0, showHologramTable: true, layer: 'mid' });
            drawProtagonistBackView(c, W * lerp(0.54, 0.62, e), H * 0.74, 1.24, t, {
              facing: 1,
              walk: u < 0.72,
              armReachGlass: false,
              rimLightColor: '#7CE4FF',
              darkness: 0.16,
            });
          },
          foreground: (c) => drawOrbitalStation(c, W, H, t, { lockProgress: 0, showHologramTable: true, layer: 'fg' }),
        });
        drawHouseNumberPill(ctx, 4, '#F5CC38');
      },
    },

    {
      id: '27_casa4_insert_sunrise_16x',
      label: '27. Inserto Casa 4: 16 Amanheceres em Timelapse + 16x + DIA 07',
      framing: 'insert',
      start: 49.30,
      end: 51.25,
      render(ctx, { t, localT, duration: dur }) {
        const u = clamp01(localT / Math.max(dur, 0.01));
        const e = sampleCurve('camPanSmooth', u).value;
        // Tracking lateral acompanhando o flare do amanhecer varrendo o horizonte + mostrador 16x!
        const cam = new Camera2D({
          zoom: lerp(1.06, 1.18, e),
          x: lerp(-48, 46, e),
          y: lerp(-22, 24, e),
        });
        composeThreeLayers(ctx, W, H, cam, {
          t,
          bgParallax: 0.70,
          midParallax: 1.0,
          fgParallax: 1.26,
          background: (c) => drawInsertOrbitalSunriseDial(c, W, H, t, { layer: 'bg' }),
          midground: (c) => drawInsertOrbitalSunriseDial(c, W, H, t, { layer: 'mid' }),
          foreground: (c) => drawInsertOrbitalSunriseDial(c, W, H, t, { layer: 'fg' }),
        });
        drawHouseNumberPill(ctx, 4, '#F5CC38');
      },
    },

    {
      id: '28_casa4_medium_hologram_table',
      label: '28. Inserto Casa 4: Mesa Posta Vazia + 3 Amigos Holograma c/ Glitches',
      framing: 'medium',
      start: 51.25,
      end: 53.20,
      render(ctx, { t, localT, duration: dur }) {
        const u = clamp01(localT / Math.max(dur, 0.01));
        const e = sampleCurve('camPushInSlow', u).value;
        const drift = handheldDrift(t, { ampX: 6, ampY: 5, ampRotDeg: 0.45, seed: 28 });
        const cam = new Camera2D({
          zoom: lerp(1.04, 1.18, e),
          x: lerp(34, -26, e) + drift.x,
          y: lerp(14, -12, e) + drift.y,
          rotation: drift.rot,
        });
        composeThreeLayers(ctx, W, H, cam, {
          t,
          bgParallax: 0.72,
          midParallax: 1.0,
          fgParallax: 1.28,
          background: (c) => drawInsertOrbitalHologramTable(c, W, H, t, { layer: 'bg' }),
          midground: (c) => drawInsertOrbitalHologramTable(c, W, H, t, { layer: 'mid' }),
          foreground: (c) => drawInsertOrbitalHologramTable(c, W, H, t, { layer: 'fg' }),
        });
        drawHouseNumberPill(ctx, 4, '#F5CC38');
      },
    },

    {
      id: '29_casa4_close_turn_to_hatch',
      label: '29. Close Tenso: Protagonista Virando o Rosto Para a Escotilha',
      framing: 'closeup',
      start: 53.20,
      end: 54.35,
      render(ctx, { t, localT, duration: dur }) {
        const u = clamp01(localT / Math.max(dur, 0.01));
        const e = sampleCurve('easeOutCubic', u).value;
        const drift = handheldDrift(t, { ampX: 6, ampY: 4, ampRotDeg: 0.6, seed: 29 });
        const cam = new Camera2D({
          zoom: lerp(1.06, 1.22, e),
          x: lerp(-22, 18, e) + drift.x,
          y: drift.y,
          rotation: lerp(0, -0.028, e) + drift.rot,
        });
        composeThreeLayers(ctx, W, H, cam, {
          t,
          bgBlurPx: 10,
          bgParallax: 0.66,
          midParallax: 1.0,
          background: (c) => drawOrbitalStation(c, W, H, t, { lockProgress: 0.25 + u * 0.4, showHologramTable: false, compact: true }),
          midground: (c) => {
            drawProtagonistProfileAction(c, W * 0.44, H * 0.96, 2.52, t, {
              facing: 1,
              lookUp: lerp(0.18, 0.02, e),
              action: 'idle',
              expression: u > 0.42 ? 'wonder' : 'serene',
              rimLightColor: u > 0.55 ? '#F59E0B' : '#7CE4FF',
            });
          },
        });
        drawHouseNumberPill(ctx, 4, '#F59E0B');
      },
    },

    {
      id: '30_casa4_insert_lock_slam',
      label: '30. Inserto Escotilha Real Travando Seco ("entrar" 54.86s + Corte BGM)',
      framing: 'insert',
      start: 54.35,
      end: 55.55,
      render(ctx, { t, localT, duration: dur }) {
        // Impacto cirúrgico no frame de "entrar" (54.86s) + clock_lock.wav + corte seco BGM!
        const hitTime = ant(54.86, 1);
        const slamU = t < hitTime
          ? clamp01(localT / (hitTime - 54.35)) * 0.53
          : 0.55 + clamp01((t - hitTime) / 0.24) * 0.45;
        const postHit = Math.max(0, t - hitTime);
        const cam = new Camera2D({
          zoom: t < hitTime
            ? lerp(1.02, 1.08, clamp01(localT / (hitTime - 54.35)))
            : snapZoomCurve(postHit, 55.55 - hitTime, { startZoom: 1.08, peakZoom: 1.24, endZoom: 1.28, snapDur: 0.16 }),
          x: 0,
          y: lerp(12, -10, clamp01(localT / dur)),
        });
        applyImpactShake(cam, t - hitTime, { amplitude: 17, decay: 9.0, rotAmplitude: 0.020, seed: 30 });

        composeThreeLayers(ctx, W, H, cam, {
          t,
          bgParallax: 0.78,
          midParallax: 1.0,
          fgParallax: 1.26,
          background: (c) => drawInsertOrbitalLockSlam(c, W, H, t, slamU, { layer: 'bg' }),
          midground: (c) => drawInsertOrbitalLockSlam(c, W, H, t, slamU, { layer: 'mid' }),
          foreground: (c) => drawInsertOrbitalLockSlam(c, W, H, t, slamU, { layer: 'fg' }),
        });
        drawHouseNumberPill(ctx, 4, '#F04E2A');
      },
    },

    {
      id: '31_casa4_climax_face_glass',
      label: '31. CLÍMAX EMOCIONAL: Rosto & Mão no Vidro + Terra nas Pupilas',
      framing: 'closeup',
      start: 55.55,
      end: 57.85,
      render(ctx, { t, localT, duration: dur }) {
        const u = clamp01(localT / Math.max(dur, 0.01));
        const e = sampleCurve('camPushInSlow', u).value;
        // Dolly-in suave + micro-drift handheld orgânico no pico emocional!
        const drift = handheldDrift(t, { ampX: 9, ampY: 7, ampRotDeg: 0.85, seed: 31 });
        const cam = new Camera2D({
          zoom: lerp(1.02, 1.18, e),
          x: lerp(-16, 18, e) + drift.x,
          y: lerp(10, -14, e) + drift.y,
          rotation: drift.rot,
        });
        composeThreeLayers(ctx, W, H, cam, {
          t,
          timeScale: 0.65,
          bgParallax: 0.72,
          midParallax: 1.0,
          fgParallax: 1.26,
          background: (c) => drawOrbitalClimaxFaceGlass(c, W, H, t, { progress: u, timeScale: 0.65, layer: 'bg' }),
          midground: (c) => drawOrbitalClimaxFaceGlass(c, W, H, t, { progress: u, timeScale: 0.65, layer: 'mid' }),
          foreground: (c) => drawOrbitalClimaxFaceGlass(c, W, H, t, { progress: u, timeScale: 0.65, layer: 'fg' }),
        });
        drawHouseNumberPill(ctx, 4, '#F04E2A');
      },
    },

    {
      id: '32_casa4_climax_isolation_pullout',
      label: '32. Clímax Pull-Out Final: Isolamento Diante da Terra e 3 Cadeiras Vazias',
      framing: 'wide',
      start: 57.85,
      end: 59.75,
      render(ctx, { t, localT, duration: dur }) {
        const u = clamp01(localT / Math.max(dur, 0.01));
        const e = sampleCurve('camRevealOut', u).value;
        // Pull-out dramático unificado isolando ela pequena diante da Terra gigante (bg===mid=1.0 no piso p/ zero patinação!)
        const cam = new Camera2D({
          zoom: lerp(1.30, 1.00, e),
          x: lerp(38, 0, e),
          y: lerp(-34, 0, e),
        });
        composeThreeLayers(ctx, W, H, cam, {
          t,
          timeScale: 0.45,
          bgParallax: 0.80,
          midParallax: 1.0,
          fgParallax: 1.22,
          background: (c) => drawOrbitalStation(c, W, H, t, {
            lockProgress: 1.0,
            showHologramTable: true,
            timeScale: 0.45,
            layer: 'bg',
          }),
          midground: (c) => {
            drawOrbitalStation(c, W, H, t, {
              lockProgress: 1.0,
              showHologramTable: true,
              timeScale: 0.45,
              layer: 'mid',
            });
            const hx = W * 0.59;
            const hy = H * 0.725;
            // Reflexo real no piso metálico polido
            c.save();
            c.beginPath(); c.rect(0, hy, W, H - hy); c.clip();
            c.globalAlpha = 0.28;
            c.translate(0, hy * 2); c.scale(1, -0.88);
            drawProtagonistBackView(c, hx, hy, 1.22, t, {
              facing: 1,
              timeScale: 0.45,
              armReachGlass: true,
              rimLightColor: '#6AD8FF',
              darkness: 0.58,
            });
            c.restore();

            drawProtagonistBackView(c, hx, hy, 1.22, t, {
              facing: 1,
              timeScale: 0.45,
              armReachGlass: true,
              rimLightColor: '#6AD8FF',
              darkness: 0.52,
            });
          },
          foreground: (c) => drawOrbitalStation(c, W, H, t, {
            lockProgress: 1.0,
            showHologramTable: true,
            timeScale: 0.45,
            layer: 'fg',
          }),
        });
        drawHouseNumberPill(ctx, 4, '#F04E2A');
      },
    },

    // =========================================================================
    // FECHAMENTO — REPLAY & CONVITE AO COMENTÁRIO (59,75 – 64,24 s | 2 planos)
    // =========================================================================
    {
      id: '33_finale_grid_easter_eggs',
      label: '33. Fechamento: Grade 2x2 Viva Destacando os 4 Mundos',
      framing: 'topDown',
      start: 59.75,
      end: 62.05,
      render(ctx, { t, localT, duration: dur }) {
        const u = clamp01(localT / Math.max(dur, 0.01));
        const hlIdx = Math.floor(localT * 1.75) % 4;
        const cam = new Camera2D({
          zoom: lerp(1.06, 1.16, sampleCurve('camTopDownDrift', u).value),
          x: Math.sin(u * Math.PI * 2) * 24,
          y: Math.cos(u * Math.PI * 2) * 16,
          rotation: lerp(-0.020, 0.022, u),
        });
        composeThreeLayers(ctx, W, H, cam, {
          t,
          bgParallax: 1.0,
          midParallax: 1.0,
          fgParallax: 1.28,
          background: (c) => drawChoiceGrid2050(c, W, H, t, { highlightIndex: hlIdx, lockFourth: false }),
          foreground: (c) => drawBokeh(c, W, H, t, { count: 16, color: '245, 204, 56', minR: 3, maxR: 13, seed: 'fin33' }),
          secondaryLife: { mood: 'day', intensity: 0.45 },
        });
      },
    },

    {
      id: '34_finale_grid_pullout_gold',
      label: '34. Fechamento: Pull-Out Final Dourado (Convite ao Replay)',
      framing: 'wide',
      start: 62.05,
      end: 64.24,
      render(ctx, { t, localT, duration: dur }) {
        const u = clamp01(localT / Math.max(dur, 0.01));
        const e = sampleCurve('camRevealOut', u).value;
        const cam = new Camera2D({
          zoom: lerp(1.14, 1.00, e),
          x: lerp(14, 0, e),
          y: lerp(-12, 0, e),
        });
        composeThreeLayers(ctx, W, H, cam, {
          t,
          bgParallax: 1.0,
          midParallax: 1.0,
          fgParallax: 1.28,
          background: (c) => drawChoiceGrid2050(c, W, H, t, { highlightIndex: -1, lockFourth: false }),
          foreground: (c) => drawBokeh(c, W, H, t, { count: 22, color: '245, 204, 56', minR: 4, maxR: 15, seed: 'fin34' }),
          secondaryLife: { mood: 'day', intensity: 0.55 },
        });
      },
    },
  ];

  return {
    title: 'Cidadão 2050 — Ep. 01: Qual casa de 2050 você aguentaria por 1 ano?',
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

function localTimeHop(localT) {
  return localT * 2.4;
}
