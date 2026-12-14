/**
 * projects/experimento-botao-choque-silencio/blocks/00_gancho.js
 * Bloco 0 — Gancho (00:00,00 – 00:44,50) em 16:9 (1280x720 lógico / 1920x1080 final).
 * 12 planos editoriais com ritmo de ensaio longo (média ~3,7 s), zero repetição de framing,
 * 3 camadas reais com paralaxe, paleta grafite/ardósia e vermelho-sinal #E0483E exclusivo do botão.
 */

import { Camera2D } from '../../../engine/core/camera2d.js';
import { composeThreeLayers } from '../../../engine/core/composition.js';
import { sampleCurve, shakeDecay } from '../../../engine/core/easing.js';
import {
  VL01_PALETTE,
  drawExperimentRoom,
  drawLabDoorScene,
  drawElectricArcs,
} from '../../../library/environments/vl01-experiment-room.js';
import {
  drawEditorialSubject,
  drawShockButtonConsoleInsert,
  drawPressingHandOverlay,
  drawConfiscatedTrayTopDown,
  drawElectrodeTestInsert,
  drawConsentFormScene,
} from '../../../library/props/vl01-gancho-inserts.js';

function clamp01(v) {
  return Math.max(0, Math.min(1, v));
}

function pulseAt(t, peakT, attack = 0.05, decay = 0.28) {
  const dt = t - peakT;
  if (dt < -attack || dt > decay) return 0;
  if (dt < 0) return clamp01(1 + dt / attack);
  return clamp01(1 - dt / decay);
}

/**
 * Ondas concêntricas sutis de pensamento/ruído interno (estética editorial fria, sem poluir texto).
 */
function drawThoughtPressureRings(ctx, cx, cy, t, intensity = 1) {
  if (intensity <= 0.02) return;
  ctx.save();
  for (let i = 0; i < 4; i++) {
    const phase = (t * 0.42 + i * 0.25) % 1;
    const r = 46 + phase * 195;
    const alpha = (1 - phase) * 0.36 * intensity;
    ctx.strokeStyle = `rgba(186, 214, 248, ${alpha.toFixed(3)})`;
    ctx.lineWidth = 2.8 - phase * 1.1;
    ctx.setLineDash(i % 2 === 0 ? [14, 10] : [6, 8]);
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.restore();
}

export function buildGanchoScenes() {
  const cam = new Camera2D();

  return [
    // =========================================================================
    // G01 — 00:00,00 – 00:04,15 (4,15 s | wide)
    // "E se você ficasse trancado em uma sala vazia por quinze minutos?"
    // =========================================================================
    {
      id: 'G01_sala_vazia',
      label: 'G01 · Sala vazia (15:00)',
      framing: 'wide',
      start: 0.0,
      end: 4.15,
      transitionIn: { type: 'hardCut' },
      render(ctx, { width: w, height: h, t, localT, duration }) {
        cam.applyAntiStaticMotion(localT, duration, {
          mode: 'pushIn',
          baseZoom: 1.0,
          zoomDelta: 0.11,
          baseX: 0,
          baseY: -6,
        });
        const timerActive = t >= 2.74;
        const timerText = t >= 3.65 ? '14:59' : '15:00';

        composeThreeLayers(ctx, w, h, cam, {
          t,
          bgParallax: 0.72,
          midParallax: 1.0,
          fgParallax: 1.24,
          background: (c) =>
            drawExperimentRoom(c, w, h, t, {
              layer: 'bg',
              showTimer: true,
              timerText,
              timerActive,
              floorY: h * 0.73,
            }),
          midground: (c) =>
            drawExperimentRoom(c, w, h, t, {
              layer: 'mid',
              showChair: true,
              showTable: true,
              chairX: w * 0.37,
              tableX: w * 0.66,
              floorY: h * 0.73,
            }),
          foreground: (c) =>
            drawExperimentRoom(c, w, h, t, {
              layer: 'fg',
              floorY: h * 0.73,
            }),
          secondaryLife: { mood: 'tension', intensity: 0.55, seed: 'g01' },
        });
      },
    },

    // =========================================================================
    // G02 — 00:04,15 – 00:07,55 (3,40 s | insert)
    // "Apertaria um botão vermelho só para levar um choque?"
    // =========================================================================
    {
      id: 'G02_botao_cone_luz',
      label: 'G02 · O botão vermelho',
      framing: 'insert',
      start: 4.15,
      end: 7.55,
      transitionIn: { type: 'hardCut' },
      render(ctx, { width: w, height: h, t, localT, duration }) {
        const spark = pulseAt(t, 6.44, 0.03, 0.32);
        cam.applyAntiStaticMotion(localT, duration, {
          mode: 'panH',
          baseZoom: 1.04,
          panDistance: 46,
          direction: 1,
          impactAt: 2.29, // 6.44s ("choque?")
          impactAmplitude: 5.5,
        });
        cam.zoom += 0.08 * sampleCurve('camPushInSlow', localT / duration).value;

        composeThreeLayers(ctx, w, h, cam, {
          t,
          bgParallax: 0.68,
          midParallax: 1.0,
          fgParallax: 1.26,
          background: (c) =>
            drawShockButtonConsoleInsert(c, w, h, t, { layer: 'bg', pressed: 0, spark }),
          midground: (c) =>
            drawShockButtonConsoleInsert(c, w, h, t, { layer: 'mid', pressed: 0, spark }),
          foreground: (c) =>
            drawShockButtonConsoleInsert(c, w, h, t, { layer: 'fg', pressed: 0, spark }),
          secondaryLife: { mood: 'tension', intensity: 0.45, seed: 'g02' },
        });
      },
    },

    // =========================================================================
    // G03 — 00:07,55 – 00:09,15 (1,60 s | closeup — corte de impacto!)
    // "Eles apertaram." (7,68 – 8,52 s)
    // =========================================================================
    {
      id: 'G03_eles_apertaram',
      label: 'G03 · Eles apertaram',
      framing: 'closeup',
      start: 7.55,
      end: 9.15,
      transitionIn: { type: 'hardCut' },
      render(ctx, { width: w, height: h, t, localT, duration }) {
        // Mão desce firme e crava o botão em 7,86s (localT = 0.31s)
        const approach = sampleCurve('easeOutExpo', clamp01(localT / 0.32)).value;
        const holdDown = localT >= 0.30 ? 1 : approach;
        const btnPressed = localT >= 0.28 ? sampleCurve('easeOutQuad', clamp01((localT - 0.26) / 0.08)).value : 0;
        const spark = pulseAt(t, 7.92, 0.03, 0.36);

        cam.applyAntiStaticMotion(localT, duration, {
          mode: 'pushIn',
          baseZoom: 1.12,
          zoomDelta: 0.14,
          baseX: 18,
          baseY: -8,
          impactAt: 0.31, // 7.86s ("apertaram")
          impactAmplitude: 11.5,
        });

        composeThreeLayers(ctx, w, h, cam, {
          t,
          bgParallax: 0.72,
          midParallax: 1.0,
          fgParallax: 1.24,
          background: (c) =>
            drawShockButtonConsoleInsert(c, w, h, t, { layer: 'bg', pressed: btnPressed, spark }),
          midground: (c) => {
            drawShockButtonConsoleInsert(c, w, h, t, { layer: 'mid', pressed: btnPressed, spark });
            const btnTopY = h * 0.54 - 42 + btnPressed * 22;
            drawPressingHandOverlay(c, w * 0.52, btnTopY, holdDown, { hoverHeight: 110 });
          },
          foreground: (c) => {
            drawShockButtonConsoleInsert(c, w, h, t, { layer: 'fg', pressed: btnPressed, spark });
            if (spark > 0.12) {
              c.save();
              c.fillStyle = `rgba(220, 240, 255, ${(0.14 * spark).toFixed(3)})`;
              c.fillRect(-100, -80, w + 200, h + 160);
              c.restore();
            }
          },
          secondaryLife: { mood: 'tension', intensity: 0.5, seed: 'g03' },
        });
      },
    },

    // =========================================================================
    // G04 — 00:09,15 – 00:13,10 (3,95 s | topDown)
    // "Sem celular, sem relógio, sem livro, sem música."
    // =========================================================================
    {
      id: 'G04_sem_distracoes',
      label: 'G04 · Sem distrações',
      framing: 'topDown',
      start: 9.15,
      end: 13.10,
      transitionIn: { type: 'hardCut' },
      render(ctx, { width: w, height: h, t, localT, duration }) {
        // Cada objeto escurece/sai exatamente no timestamp falado
        const fPhone = sampleCurve('easeOutQuad', clamp01((t - 9.42) / 0.45)).value;
        const fWatch = sampleCurve('easeOutQuad', clamp01((t - 10.40) / 0.45)).value;
        const fBook = sampleCurve('easeOutQuad', clamp01((t - 11.34) / 0.45)).value;
        const fMusic = sampleCurve('easeOutQuad', clamp01((t - 12.10) / 0.45)).value;

        cam.applyAntiStaticMotion(localT, duration, {
          mode: 'topDownDrift',
          baseZoom: 1.02,
          zoomDelta: 0.08,
          rollDeg: 2.2,
          direction: -1,
        });

        composeThreeLayers(ctx, w, h, cam, {
          t,
          bgParallax: 0.82,
          midParallax: 1.0,
          fgParallax: 1.18,
          background: (c) =>
            drawConfiscatedTrayTopDown(c, w, h, t, { layer: 'bg', itemFade: [fPhone, fWatch, fBook, fMusic] }),
          midground: (c) =>
            drawConfiscatedTrayTopDown(c, w, h, t, { layer: 'mid', itemFade: [fPhone, fWatch, fBook, fMusic] }),
          foreground: (c) =>
            drawConfiscatedTrayTopDown(c, w, h, t, { layer: 'fg', itemFade: [fPhone, fWatch, fBook, fMusic] }),
          secondaryLife: { mood: 'tension', intensity: 0.4, seed: 'g04' },
        });
      },
    },

    // =========================================================================
    // G05 — 00:13,10 – 00:17,45 (4,35 s | medium)
    // "Só uma cadeira, quatro paredes e os seus próprios pensamentos."
    // =========================================================================
    {
      id: 'G05_so_uma_cadeira',
      label: 'G05 · Cadeira e pensamentos',
      framing: 'medium',
      start: 13.10,
      end: 17.45,
      transitionIn: { type: 'hardCut' },
      render(ctx, { width: w, height: h, t, localT, duration }) {
        // Pull-out lento claustrofóbico com bgParallax === midParallax = 1.0 (cadeira ancorada no piso!)
        cam.applyAntiStaticMotion(localT, duration, {
          mode: 'pullOut',
          baseZoom: 1.04,
          zoomDelta: 0.14,
          baseX: -12,
          baseY: -12,
        });
        const thoughtIntensity = sampleCurve('easeOutQuad', clamp01((t - 15.25) / 1.1)).value;
        const floorY = h * 0.73;

        composeThreeLayers(ctx, w, h, cam, {
          t,
          bgParallax: 1.0,
          midParallax: 1.0,
          fgParallax: 1.20,
          background: (c) =>
            drawExperimentRoom(c, w, h, t, {
              layer: 'bg',
              showTimer: true,
              timerText: '14:46',
              timerActive: true,
              floorY,
            }),
          midground: (c) => {
            drawExperimentRoom(c, w, h, t, {
              layer: 'mid',
              showChair: true,
              showTable: true,
              chairX: w * 0.39,
              tableX: w * 0.68,
              floorY,
            });
            drawThoughtPressureRings(c, w * 0.40, floorY - 252, t, thoughtIntensity);
            drawEditorialSubject(c, {
              x: w * 0.39,
              y: floorY,
              scale: 1.0,
              t,
              mode: 'seatedSide',
              expression: 'uneasy',
              fidgetFoot: 0.35 + 0.45 * thoughtIntensity,
              eyeTarget: Math.sin(t * 0.9) * 0.7 + 0.3,
              headTilt: -0.04 * thoughtIntensity,
            });
          },
          foreground: (c) => drawExperimentRoom(c, w, h, t, { layer: 'fg', floorY, coneTightness: 0.15 }),
          secondaryLife: { mood: 'tension', intensity: 0.58, seed: 'g05' },
        });
      },
    },

    // =========================================================================
    // G06 — 00:17,45 – 00:21,60 (4,15 s | insert)
    // "Minutos antes, aqueles voluntários já tinham testado o aparelho..."
    // =========================================================================
    {
      id: 'G06_teste_previo_eletrodo',
      label: 'G06 · Teste prévio do choque',
      framing: 'insert',
      start: 17.45,
      end: 21.60,
      transitionIn: { type: 'hardCut' },
      render(ctx, { width: w, height: h, t, localT, duration }) {
        const ramp = sampleCurve('easeInOutCubic', clamp01((t - 18.8) / 1.85)).value;
        const needleLevel = 0.16 + 0.72 * ramp;
        const spark = pulseAt(t, 20.68, 0.03, 0.34);
        const flinch = pulseAt(t, 20.74, 0.06, 0.55);

        cam.applyAntiStaticMotion(localT, duration, {
          mode: 'panH',
          baseZoom: 1.04,
          panDistance: 54,
          direction: 1,
          impactAt: 3.23, // 20.68s ("aparelho")
          impactAmplitude: 7.0,
        });

        composeThreeLayers(ctx, w, h, cam, {
          t,
          bgParallax: 0.74,
          midParallax: 1.0,
          fgParallax: 1.22,
          background: (c) => drawElectrodeTestInsert(c, w, h, t, { layer: 'bg', needleLevel, spark, flinch }),
          midground: (c) => drawElectrodeTestInsert(c, w, h, t, { layer: 'mid', needleLevel, spark, flinch }),
          foreground: (c) => drawElectrodeTestInsert(c, w, h, t, { layer: 'fg', needleLevel, spark, flinch }),
          secondaryLife: { mood: 'tension', intensity: 0.45, seed: 'g06' },
        });
      },
    },

    // =========================================================================
    // G07 — 00:21,60 – 00:25,05 (3,45 s | medium)
    // "...e garantido que pagariam dinheiro para nunca mais sentir aquela dor."
    // =========================================================================
    {
      id: 'G07_pagariam_dinheiro',
      label: 'G07 · Pagariam para evitar',
      framing: 'medium',
      start: 21.60,
      end: 25.05,
      transitionIn: { type: 'hardCut' },
      render(ctx, { width: w, height: h, t, localT, duration }) {
        const checkProgress = sampleCurve('easeOutCubic', clamp01((t - 22.02) / 0.85)).value;
        const billSlide = sampleCurve('easeOutCubic', clamp01((t - 22.45) / 0.75)).value;

        cam.applyAntiStaticMotion(localT, duration, {
          mode: 'pushIn',
          baseZoom: 1.0,
          zoomDelta: 0.09,
          baseX: 6,
          baseY: -6,
        });

        composeThreeLayers(ctx, w, h, cam, {
          t,
          bgParallax: 0.76,
          midParallax: 1.0,
          fgParallax: 1.22,
          background: (c) => drawConsentFormScene(c, w, h, t, { layer: 'bg', checkProgress, billSlide }),
          midground: (c) => drawConsentFormScene(c, w, h, t, { layer: 'mid', checkProgress, billSlide }),
          foreground: (c) => drawConsentFormScene(c, w, h, t, { layer: 'fg', checkProgress, billSlide }),
          secondaryLife: { mood: 'interior', intensity: 0.38, seed: 'g07' },
        });
      },
    },

    // =========================================================================
    // G08 — 00:25,05 – 00:29,75 (4,70 s | wide)
    // "Mesmo assim, quando a porta se fechou no experimento da Universidade da Virgínia,"
    // =========================================================================
    {
      id: 'G08_porta_se_fechou',
      label: 'G08 · A porta se fechou',
      framing: 'wide',
      start: 25.05,
      end: 29.75,
      transitionIn: { type: 'hardCut' },
      render(ctx, { width: w, height: h, t, localT, duration }) {
        // Porta fecha em 26,95s, trinco gira entre 27,2s e 27,9s e vedação/feixe de luz apaga entre 27,8s e 28,6s
        const closeProgress = sampleCurve('easeInOutCubic', clamp01((t - 26.05) / 0.92)).value;
        const lockProgress = sampleCurve('easeOutExpo', clamp01((t - 27.18) / 0.72)).value;
        const sealProgress = sampleCurve('easeInOutCubic', clamp01((t - 27.65) / 0.95)).value;

        cam.applyAntiStaticMotion(localT, duration, {
          mode: 'panH',
          baseZoom: 1.03,
          panDistance: 44,
          direction: 1,
          impactAt: 1.92, // 26.97s batida da porta
          impactAmplitude: 8.5,
        });

        composeThreeLayers(ctx, w, h, cam, {
          t,
          bgParallax: 0.78,
          midParallax: 1.0,
          fgParallax: 1.24,
          background: (c) => drawLabDoorScene(c, w, h, t, { layer: 'bg', closeProgress, lockProgress, sealProgress }),
          midground: (c) => drawLabDoorScene(c, w, h, t, { layer: 'mid', closeProgress, lockProgress, sealProgress }),
          foreground: (c) => drawLabDoorScene(c, w, h, t, { layer: 'fg', closeProgress, lockProgress, sealProgress }),
          secondaryLife: { mood: 'tension', intensity: 0.52, seed: 'g08' },
        });
      },
    },

    // =========================================================================
    // G09 — 00:29,75 – 00:34,85 (5,10 s | medium)
    // "a maioria dos homens preferiu acionar o botão a ficar em silêncio com a própria mente."
    // =========================================================================
    {
      id: 'G09_maioria_dos_homens',
      label: 'G09 · Preferiu o botão',
      framing: 'medium',
      start: 29.75,
      end: 34.85,
      transitionIn: { type: 'hardCut' },
      render(ctx, { width: w, height: h, t, localT, duration }) {
        // Mão avança em direção ao botão em 31,24s ("acionar o botão")
        const reachProgress = sampleCurve('easeInOutCubic', clamp01((t - 30.85) / 1.15)).value;
        const btnPressed = pulseAt(t, 31.82, 0.06, 0.25) * 0.85;
        const btnSpark = pulseAt(t, 31.86, 0.03, 0.28) * 0.7;
        const observers = sampleCurve('easeOutQuad', clamp01((localT - 0.35) / 1.2)).value;
        const floorY = h * 0.74;

        cam.applyAntiStaticMotion(localT, duration, {
          mode: 'pushIn',
          baseZoom: 1.05,
          zoomDelta: 0.09,
          baseX: 20,
          baseY: 16,
          impactAt: 2.07, // 31.82s clique sutil
          impactAmplitude: 4.5,
        });

        composeThreeLayers(ctx, w, h, cam, {
          t,
          bgParallax: 0.80,
          midParallax: 1.0,
          fgParallax: 1.24,
          background: (c) =>
            drawExperimentRoom(c, w, h, t, {
              layer: 'bg',
              showTimer: true,
              timerText: '09:12',
              timerActive: true,
              shadowObservers: observers,
              floorY,
            }),
          midground: (c) => {
            drawExperimentRoom(c, w, h, t, {
              layer: 'mid',
              showChair: true,
              showTable: true,
              chairX: w * 0.495,
              tableX: w * 0.625,
              buttonPressed: btnPressed,
              buttonSpark: btnSpark,
              floorY,
            });
            drawEditorialSubject(c, {
              x: w * 0.495,
              y: floorY,
              scale: 1.02,
              t,
              mode: 'seatedSide',
              expression: 'tense',
              reachProgress,
              fidgetFoot: 0.85,
              eyeTarget: 0.9,
            });
          },
          foreground: (c) => drawExperimentRoom(c, w, h, t, { layer: 'fg', floorY, coneTightness: 0.28 }),
          secondaryLife: { mood: 'tension', intensity: 0.60, seed: 'g09' },
        });
      },
    },

    // =========================================================================
    // G10 — 00:34,85 – 00:37,95 (3,10 s | insert — CLÍMAX 190x!)
    // "Um deles apertou 190 vezes." (35,00 – 37,20 s)
    // =========================================================================
    {
      id: 'G10_cento_e_noventa',
      label: 'G10 · 190 vezes (clímax)',
      framing: 'insert',
      start: 34.85,
      end: 37.95,
      transitionIn: { type: 'hardCut' },
      render(ctx, { width: w, height: h, t, localT, duration }) {
        // Sincronizado com os 13 cliques de vl01_clicks_190_burst.wav (35,48 -> 36,86 s)
        const burstStart = 35.48;
        const clickOffsets = [0.00, 0.16, 0.30, 0.43, 0.55, 0.66, 0.76, 0.85, 0.94, 1.03, 1.13, 1.24, 1.38];
        let btnPressed = 0;
        let spark = 0;
        let shakeX = 0;
        let shakeY = 0;

        for (let i = 0; i < clickOffsets.length; i++) {
          const ct = burstStart + clickOffsets[i];
          const p = pulseAt(t, ct, 0.025, 0.095);
          if (p > btnPressed) btnPressed = p;
          if (i % 3 === 2 || i === clickOffsets.length - 1) {
            const sp = pulseAt(t, ct + 0.015, 0.02, 0.16);
            if (sp > spark) spark = sp;
          }
          const dt = t - ct;
          if (dt >= 0 && dt <= 0.14) {
            const sh = shakeDecay(dt, {
              amplitude: 4.5 + (i / clickOffsets.length) * 5.0,
              frequency: 42,
              decay: 18,
              rotAmplitude: 0.004,
              seed: 90 + i,
            });
            shakeX += sh.x;
            shakeY += sh.y;
          }
        }

        // Contador integrado dispara de 001 -> 190x e crava 190x em 36,60s (permanece visível até o corte!)
        const countU = clamp01((t - 35.42) / 1.18);
        const countVal = Math.max(1, Math.min(190, Math.round(1 + 189 * sampleCurve('easeOutCubic', countU).value)));
        const counterText = t >= 36.60 ? '190x' : `${String(countVal).padStart(3, '0')}x`;

        cam.applyAntiStaticMotion(localT, duration, {
          mode: 'dramaticRoll',
          baseZoom: 1.08,
          zoomDelta: 0.14,
          rollDeg: 2.6,
          direction: -1,
        });
        cam.shakeX += shakeX;
        cam.shakeY += shakeY;

        composeThreeLayers(ctx, w, h, cam, {
          t,
          bgParallax: 0.70,
          midParallax: 1.0,
          fgParallax: 1.24,
          background: (c) =>
            drawShockButtonConsoleInsert(c, w, h, t, { layer: 'bg', pressed: btnPressed, spark, counterText: '' }),
          midground: (c) => {
            drawShockButtonConsoleInsert(c, w, h, t, { layer: 'mid', pressed: btnPressed, spark, counterText: '' });
            const handPress = 0.62 + 0.38 * btnPressed;
            const btnTopY = h * 0.54 - 42 + btnPressed * 22;
            drawPressingHandOverlay(c, w * 0.52, btnTopY, handPress, { hoverHeight: 54 });
          },
          foreground: (c) => {
            drawShockButtonConsoleInsert(c, w, h, t, { layer: 'fg', pressed: btnPressed, spark, counterText: '' });
            // Anel concêntrico sutil de impacto ao redor do botão
            if (btnPressed > 0.1) {
              c.save();
              c.strokeStyle = `rgba(${VL01_PALETTE.signalRedGlow}, ${(0.38 * btnPressed).toFixed(3)})`;
              c.lineWidth = 3;
              c.beginPath();
              c.ellipse(w * 0.52, h * 0.54 - 24, 92 + (1 - btnPressed) * 70, 38 + (1 - btnPressed) * 28, 0, 0, Math.PI * 2);
              c.stroke();
              c.restore();
            }
          },
          secondaryLife: { mood: 'tension', intensity: 0.62, seed: 'g10' },
        });

        // Badge editorial 190x ancorado em coordenadas de tela (fora do roll/parallax, 100% nítido e dentro da área segura)
        const badgeScale = t >= 36.58 ? 1 + 0.08 * pulseAt(t, 36.60, 0.04, 0.25) : 1;
        ctx.save();
        ctx.translate(w * 0.84, h * 0.17);
        ctx.scale(badgeScale, badgeScale);
        ctx.fillStyle = 'rgba(13, 17, 26, 0.90)';
        ctx.strokeStyle = t >= 36.58 ? VL01_PALETTE.signalRed : '#4B5770';
        ctx.lineWidth = 2.8;
        ctx.beginPath();
        ctx.roundRect(-84, -34, 168, 68, 8);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = t >= 36.58 ? '#FAF6EE' : '#CBD6E8';
        ctx.font = '800 34px "Montserrat", monospace';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(counterText, 0, 2);
        ctx.restore();
      },
    },

    // =========================================================================
    // G11 — 00:37,95 – 00:40,65 (2,70 s | closeup — rosto + ombros + DoF)
    // "A pergunta não é por que alguém faria isso."
    // =========================================================================
    {
      id: 'G11_a_pergunta',
      label: 'G11 · A verdadeira pergunta',
      framing: 'closeup',
      start: 37.95,
      end: 40.65,
      transitionIn: { type: 'hardCut' },
      render(ctx, { width: w, height: h, t, localT, duration }) {
        cam.applyAntiStaticMotion(localT, duration, {
          mode: 'pushIn',
          baseZoom: 1.0,
          zoomDelta: 0.09,
        });
        // Micro-drift handheld orgânico (seno duplo X/Y + micro-rotação sutil)
        cam.x += Math.sin(localT * 1.9) * 7 + Math.sin(localT * 0.8) * 4;
        cam.y += Math.cos(localT * 1.5) * 4.5;
        cam.rotation += Math.sin(localT * 1.1) * 0.007;

        composeThreeLayers(ctx, w, h, cam, {
          t,
          bgBlurPx: 11,
          bgParallax: 0.65,
          midParallax: 1.0,
          fgParallax: 1.24,
          background: (c) => {
            drawExperimentRoom(c, w, h, t, {
              layer: 'bg',
              showTimer: false,
              floorY: h * 0.78,
            });
            // Brilho desfocado sutil do botão vermelho à direita no bokeh do fundo
            const bokehRed = c.createRadialGradient(w * 0.84, h * 0.56, 8, w * 0.84, h * 0.56, 120);
            bokehRed.addColorStop(0, `rgba(${VL01_PALETTE.signalRedGlow}, 0.36)`);
            bokehRed.addColorStop(1, `rgba(${VL01_PALETTE.signalRedGlow}, 0)`);
            c.fillStyle = bokehRed;
            c.fillRect(w * 0.65, h * 0.35, 380, 320);
          },
          midground: (c) => {
            const turnU = sampleCurve('easeInOutCubic', clamp01(localT / duration)).value;
            drawEditorialSubject(c, {
              x: w * 0.44,
              y: h * 0.44, // Rosto 3/4 olhando para fora do quadro (direita), 100% acima da legenda
              scale: 1.28,
              t,
              mode: 'closeup',
              expression: 'reflective',
              eyeTarget: 0.25 + 0.65 * turnU,
              redEyeGlint: 0.95,
              headTilt: -0.04 + 0.06 * turnU,
              turnProgress: turnU,
            });
          },
          foreground: (c) => {
            const vig = c.createRadialGradient(w * 0.48, h * 0.42, w * 0.20, w * 0.5, h * 0.48, w * 0.68);
            vig.addColorStop(0, 'rgba(8, 11, 18, 0)');
            vig.addColorStop(1, 'rgba(8, 11, 18, 0.66)');
            c.fillStyle = vig;
            c.fillRect(-100, -80, w + 200, h + 160);
          },
          secondaryLife: { mood: 'tension', intensity: 0.52, seed: 'g11' },
        });
      },
    },

    // =========================================================================
    // G12 — 00:40,65 – 00:44,50 (3,85 s | wide — Tese do Gancho + Contraluz)
    // "É o que existe dentro do silêncio que dói mais do que um choque."
    // =========================================================================
    {
      id: 'G12_dentro_do_silencio',
      label: 'G12 · Dentro do silêncio',
      framing: 'wide',
      start: 40.65,
      end: 44.50,
      transitionIn: { type: 'hardCut' },
      render(ctx, { width: w, height: h, t, localT, duration }) {
        const coneTightness = sampleCurve('easeInOutCubic', clamp01((t - 41.2) / 1.8)).value * 0.65;
        const silenceWave = sampleCurve('easeOutQuad', clamp01((t - 41.8) / 1.1)).value;
        const finalSpark = pulseAt(t, 43.60, 0.03, 0.36);
        const floorY = h * 0.73;

        // Pull-out dramático com bgParallax === midParallax = 1.0 para nada patinar no piso
        cam.applyAntiStaticMotion(localT, duration, {
          mode: 'pullOut',
          baseZoom: 1.0,
          zoomDelta: 0.11,
          impactAt: 2.95, // 43.60s ("choque.")
          impactAmplitude: 6.5,
        });

        composeThreeLayers(ctx, w, h, cam, {
          t,
          bgParallax: 1.0,
          midParallax: 1.0,
          fgParallax: 1.24,
          background: (c) =>
            drawExperimentRoom(c, w, h, t, {
              layer: 'bg',
              showTimer: true,
              timerText: '00:00',
              timerActive: true,
              backlightMode: true,
              coneTightness,
              floorY,
            }),
          midground: (c) => {
            drawExperimentRoom(c, w, h, t, {
              layer: 'mid',
              showChair: true,
              showTable: true,
              chairX: w * 0.38,
              tableX: w * 0.67,
              buttonSpark: finalSpark,
              floorY,
            });
            drawThoughtPressureRings(c, w * 0.38, floorY - 252, t, silenceWave * 1.15);
            drawEditorialSubject(c, {
              x: w * 0.38,
              y: floorY,
              scale: 1.0,
              t,
              mode: 'silhouetteSeated',
            });
            if (finalSpark > 0.05) {
              drawElectricArcs(c, w * 0.67 - 6, floorY - 178, 52 * finalSpark, t, finalSpark);
            }
          },
          foreground: (c) =>
            drawExperimentRoom(c, w, h, t, {
              layer: 'fg',
              coneTightness,
              floorY,
            }),
          secondaryLife: { mood: 'tension', intensity: 0.62, seed: 'g12' },
        });
      },
    },
  ];
}
