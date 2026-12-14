/**
 * projects/experimento-botao-choque-silencio/blocks/05_ato3.js
 * Bloco 5 — Ato 3: A Virada Escondida (05:24,40 – 06:20,10 | 324.40 s – 380.10 s) em 16:9.
 * 12 planos editoriais (A3_01 a A3_12) sem repetição consecutiva de framing e com câmera variada:
 *   1. Parte 1 (324.40 – 350.65 s · Paleta fria): primeiros minutos no quarto, água turva, vontade física
 *      de apertar o botão, maioria saindo cedo demais -> CORTE SECO DA BGM em "hostil." (350.22 s)!
 *   2. Parte 2 (350.65 – 380.10 s · Entrada do Âmbar Quente #E6A85C): mão recolhendo, água/poeira
 *      assentando com cáusticas douradas, quarto banhado em âmbar e close-up emocional (zero gráficos!).
 */

import { Camera2D } from '../../../engine/core/camera2d.js';
import { composeThreeLayers } from '../../../engine/core/composition.js';
import { sampleCurve } from '../../../engine/core/easing.js';
import {
  drawQuietRoomFirstMinutesScene,
  drawTurbidWaterGlassScene,
  drawPhysicalUrgeReachScene,
  drawWalkingOutEarlyScene,
} from '../../../library/props/vl01-ato3-turbid-hesitation.js';
import {
  drawHandPullsBackResistingScene,
  drawSettlingWaterAmberGlassScene,
  drawCalmVoiceWindowAmberScene,
  drawListeningWeightLiftCloseup,
} from '../../../library/props/vl01-ato3-settling-amber.js';

function clamp01(v) {
  return Math.max(0, Math.min(1, v));
}

export function buildAto3Scenes() {
  const cam = new Camera2D();

  return [
    // =========================================================================
    // A3_01 — 05:24,40 – 05:30,35 (5,95 s | wide)
    // "Quando você desliga o barulho e fica parado em um quarto, os primeiros minutos são mesmo os piores."
    // =========================================================================
    {
      id: 'A3_01_primeiros_minutos',
      label: 'A3.01 · Primeiros minutos no quarto',
      framing: 'wide',
      start: 324.40,
      end: 330.35,
      transitionIn: { type: 'hardCut' },
      render(ctx, { width: w, height: h, t, localT, duration }) {
        const tension = 0.35 + sampleCurve('easeInOutCubic', clamp01(localT / duration)).value * 0.35;

        cam.applyAntiStaticMotion(localT, duration, {
          mode: 'panH',
          baseZoom: 1.05,
          panDistance: 42,
          direction: 1,
        });

        composeThreeLayers(ctx, w, h, cam, {
          t,
          bgParallax: 1.0,
          midParallax: 1.0,
          fgParallax: 1.15,
          background: (c) => drawQuietRoomFirstMinutesScene(c, w, h, t, { layer: 'bg', tension }),
          midground: (c) => drawQuietRoomFirstMinutesScene(c, w, h, t, { layer: 'mid', tension }),
          foreground: (c) => drawQuietRoomFirstMinutesScene(c, w, h, t, { layer: 'fg', tension }),
          secondaryLife: { mood: 'tension', intensity: 0.36, seed: 'a3_01' },
        });
      },
    },

    // =========================================================================
    // A3_02 — 05:30,35 – 05:34,60 (4,25 s | insert)
    // "É quando a água está turva. Todos os pensamentos adiados correm"
    // =========================================================================
    {
      id: 'A3_02_agua_turva',
      label: 'A3.02 · Água turva em vórtice',
      framing: 'insert',
      start: 330.35,
      end: 334.60,
      transitionIn: { type: 'hardCut' },
      render(ctx, { width: w, height: h, t, localT, duration }) {
        const swirlIntensity = 0.80 + sampleCurve('easeOutCubic', clamp01(localT / duration)).value * 0.20;

        cam.applyAntiStaticMotion(localT, duration, {
          mode: 'pushIn',
          baseZoom: 1.04,
          zoomAmount: 0.10,
          focusX: 0,
          focusY: -0.02,
        });

        composeThreeLayers(ctx, w, h, cam, {
          t,
          bgParallax: 0.85,
          midParallax: 1.0,
          fgParallax: 1.22,
          background: (c) => drawTurbidWaterGlassScene(c, w, h, t, { layer: 'bg', swirlIntensity }),
          midground: (c) => drawTurbidWaterGlassScene(c, w, h, t, { layer: 'mid', swirlIntensity }),
          foreground: (c) => drawTurbidWaterGlassScene(c, w, h, t, { layer: 'fg', swirlIntensity }),
          secondaryLife: { mood: 'tension', intensity: 0.42, seed: 'a3_02' },
        });
      },
    },

    // =========================================================================
    // A3_03 — 05:34,60 – 05:37,90 (3,30 s | closeup)
    // "para a superfície de uma vez só, disputando espaço,"
    // =========================================================================
    {
      id: 'A3_03_pensamentos_superficie',
      label: 'A3.03 · Inquietação crescente',
      framing: 'closeup',
      start: 334.60,
      end: 337.90,
      transitionIn: { type: 'hardCut' },
      render(ctx, { width: w, height: h, t, localT, duration }) {
        const tension = 0.70 + sampleCurve('easeInOutCubic', clamp01(localT / duration)).value * 0.25;

        const u = clamp01(localT / duration);
        cam.zoom = 1.18 + u * 0.08;
        cam.x = -38 + Math.sin(localT * 1.8) * 6;
        cam.y = -28 + Math.cos(localT * 1.4) * 4;
        cam.rotation = Math.sin(localT * 1.1) * 0.003;
        cam.shakeX = 0;
        cam.shakeY = 0;
        cam.shakeRot = 0;

        composeThreeLayers(ctx, w, h, cam, {
          t,
          bgParallax: 1.0,
          midParallax: 1.0,
          fgParallax: 1.14,
          background: (c) => drawQuietRoomFirstMinutesScene(c, w, h, t, { layer: 'bg', tension }),
          midground: (c) => drawQuietRoomFirstMinutesScene(c, w, h, t, { layer: 'mid', tension }),
          foreground: (c) => drawQuietRoomFirstMinutesScene(c, w, h, t, { layer: 'fg', tension }),
          secondaryLife: { mood: 'tension', intensity: 0.48, seed: 'a3_03' },
        });
      },
    },

    // =========================================================================
    // A3_04 — 05:37,90 – 05:41,20 (3,30 s | medium)
    // "e a vontade de apertar o botão fica quase física."
    // =========================================================================
    {
      id: 'A3_04_vontade_fisica_botao',
      label: 'A3.04 · Vontade quase física',
      framing: 'medium',
      start: 337.90,
      end: 341.20,
      transitionIn: { type: 'hardCut' },
      render(ctx, { width: w, height: h, t, localT, duration }) {
        const reachProgress = 0.25 + sampleCurve('easeOutCubic', clamp01(localT / duration)).value * 0.70;

        cam.applyAntiStaticMotion(localT, duration, {
          mode: 'pushIn',
          baseZoom: 1.04,
          zoomAmount: 0.11,
          focusX: 0.08,
          focusY: 0.04,
        });

        composeThreeLayers(ctx, w, h, cam, {
          t,
          bgParallax: 0.85,
          midParallax: 1.0,
          fgParallax: 1.16,
          background: (c) => drawPhysicalUrgeReachScene(c, w, h, t, { layer: 'bg', reachProgress }),
          midground: (c) => drawPhysicalUrgeReachScene(c, w, h, t, { layer: 'mid', reachProgress }),
          foreground: (c) => drawPhysicalUrgeReachScene(c, w, h, t, { layer: 'fg', reachProgress }),
          secondaryLife: { mood: 'tension', intensity: 0.50, seed: 'a3_04' },
        });
      },
    },

    // =========================================================================
    // A3_05 — 05:41,20 – 05:45,10 (3,90 s | wide)
    // "A maioria das pessoas levanta exatamente nessa parte."
    // =========================================================================
    {
      id: 'A3_05_maioria_levanta',
      label: 'A3.05 · Maioria levanta cedo',
      framing: 'wide',
      start: 341.20,
      end: 345.10,
      transitionIn: { type: 'hardCut' },
      render(ctx, { width: w, height: h, t, localT, duration }) {
        const exitProgress = 0.06 + sampleCurve('easeInOutCubic', clamp01(localT / duration)).value * 0.48;

        cam.applyAntiStaticMotion(localT, duration, {
          mode: 'panH',
          baseZoom: 1.05,
          panDistance: 46,
          direction: 1,
        });

        composeThreeLayers(ctx, w, h, cam, {
          t,
          bgParallax: 1.0,
          midParallax: 1.0,
          fgParallax: 1.16,
          background: (c) => drawWalkingOutEarlyScene(c, w, h, t, { layer: 'bg', exitProgress }),
          midground: (c) => drawWalkingOutEarlyScene(c, w, h, t, { layer: 'mid', exitProgress }),
          foreground: (c) => drawWalkingOutEarlyScene(c, w, h, t, { layer: 'fg', exitProgress }),
          secondaryLife: { mood: 'tension', intensity: 0.40, seed: 'a3_05' },
        });
      },
    },

    // =========================================================================
    // A3_06 — 05:45,10 – 05:50,65 (5,55 s | medium — CORTE SECO DA BGM EM "hostil." 350.22 s!)
    // "E por sair cedo demais, vai embora acreditando que a própria mente é um lugar hostil."
    // =========================================================================
    {
      id: 'A3_06_mente_lugar_hostil',
      label: 'A3.06 · Lugar hostil (corte seco BGM)',
      framing: 'medium',
      start: 345.10,
      end: 350.65,
      transitionIn: { type: 'hardCut' },
      render(ctx, { width: w, height: h, t, localT, duration }) {
        const exitProgress = 0.54 + sampleCurve('easeOutCubic', clamp01(localT / duration)).value * 0.46;

        cam.applyAntiStaticMotion(localT, duration, {
          mode: 'pullOut',
          baseZoom: 1.12,
          zoomAmount: 0.09,
        });

        composeThreeLayers(ctx, w, h, cam, {
          t,
          bgParallax: 1.0,
          midParallax: 1.0,
          fgParallax: 1.15,
          background: (c) => drawWalkingOutEarlyScene(c, w, h, t, { layer: 'bg', exitProgress }),
          midground: (c) => drawWalkingOutEarlyScene(c, w, h, t, { layer: 'mid', exitProgress }),
          foreground: (c) => drawWalkingOutEarlyScene(c, w, h, t, { layer: 'fg', exitProgress }),
          secondaryLife: { mood: 'tension', intensity: 0.34, seed: 'a3_06' },
        });
      },
    },

    // =========================================================================
    // A3_07 — 05:50,65 – 05:55,10 (4,45 s | closeup — ENTRADA DO SILÊNCIO -> DRONE QUENTE!)
    // "Mas quem atravessa essa primeira camada descobre algo inesperado."
    // =========================================================================
    {
      id: 'A3_07_atravessa_camada',
      label: 'A3.07 · Atravessar a primeira camada',
      framing: 'closeup',
      start: 350.65,
      end: 355.10,
      transitionIn: { type: 'hardCut' },
      render(ctx, { width: w, height: h, t, localT, duration }) {
        const pullBack = 0.12 + sampleCurve('easeInOutCubic', clamp01(localT / duration)).value * 0.52;
        const warmth = sampleCurve('easeInOutCubic', clamp01((localT - 0.8) / 3.6)).value * 0.32;

        const u = clamp01(localT / duration);
        cam.zoom = 1.08 - u * 0.04;
        cam.x = Math.sin(localT * 0.85) * 6;
        cam.y = Math.cos(localT * 0.72) * 3.5;
        cam.rotation = Math.sin(localT * 0.6) * 0.002;
        cam.shakeX = 0;
        cam.shakeY = 0;
        cam.shakeRot = 0;

        composeThreeLayers(ctx, w, h, cam, {
          t,
          bgParallax: 0.85,
          midParallax: 1.0,
          fgParallax: 1.16,
          background: (c) => drawHandPullsBackResistingScene(c, w, h, t, { layer: 'bg', pullBack, warmth }),
          midground: (c) => drawHandPullsBackResistingScene(c, w, h, t, { layer: 'mid', pullBack, warmth }),
          foreground: (c) => drawHandPullsBackResistingScene(c, w, h, t, { layer: 'fg', pullBack, warmth }),
          secondaryLife: { mood: 'neutral', intensity: 0.24, seed: 'a3_07' },
        });
      },
    },

    // =========================================================================
    // A3_08 — 05:55,10 – 06:00,30 (5,20 s | medium)
    // "O barulho interno não dura para sempre. Se você resiste e não foge dele,"
    // =========================================================================
    {
      id: 'A3_08_resiste_nao_foge',
      label: 'A3.08 · Resistir e não fugir',
      framing: 'medium',
      start: 355.10,
      end: 360.30,
      transitionIn: { type: 'hardCut' },
      render(ctx, { width: w, height: h, t, localT, duration }) {
        const pullBack = 0.64 + sampleCurve('easeOutCubic', clamp01(localT / duration)).value * 0.36;
        const warmth = 0.32 + sampleCurve('easeInOutCubic', clamp01(localT / duration)).value * 0.48;

        cam.applyAntiStaticMotion(localT, duration, {
          mode: 'pullOut',
          baseZoom: 1.10,
          zoomAmount: 0.08,
        });

        composeThreeLayers(ctx, w, h, cam, {
          t,
          bgParallax: 0.85,
          midParallax: 1.0,
          fgParallax: 1.18,
          background: (c) => drawHandPullsBackResistingScene(c, w, h, t, { layer: 'bg', pullBack, warmth }),
          midground: (c) => drawHandPullsBackResistingScene(c, w, h, t, { layer: 'mid', pullBack, warmth }),
          foreground: (c) => drawHandPullsBackResistingScene(c, w, h, t, { layer: 'fg', pullBack, warmth }),
          secondaryLife: { mood: 'warm', intensity: 0.28, seed: 'a3_08' },
        });
      },
    },

    // =========================================================================
    // A3_09 — 06:00,30 – 06:04,65 (4,35 s | insert — ENTRADA PLENA DO ÂMBAR #E6A85C!)
    // "a poeira começa a assentar. As cobranças perdem o volume."
    // =========================================================================
    {
      id: 'A3_09_poeira_assenta',
      label: 'A3.09 · Poeira assentando (âmbar)',
      framing: 'insert',
      start: 360.30,
      end: 364.65,
      transitionIn: { type: 'hardCut' },
      render(ctx, { width: w, height: h, t, localT, duration }) {
        const settleProgress = 0.10 + sampleCurve('easeOutCubic', clamp01(localT / duration)).value * 0.85;
        const amberWarmth = 0.42 + sampleCurve('easeInOutCubic', clamp01(localT / duration)).value * 0.58;

        cam.applyAntiStaticMotion(localT, duration, {
          mode: 'panV',
          baseZoom: 1.06,
          panDistance: 34,
          direction: 1,
        });

        composeThreeLayers(ctx, w, h, cam, {
          t,
          bgParallax: 0.82,
          midParallax: 1.0,
          fgParallax: 1.24,
          background: (c) => drawSettlingWaterAmberGlassScene(c, w, h, t, { layer: 'bg', settleProgress, amberWarmth }),
          midground: (c) => drawSettlingWaterAmberGlassScene(c, w, h, t, { layer: 'mid', settleProgress, amberWarmth }),
          foreground: (c) => drawSettlingWaterAmberGlassScene(c, w, h, t, { layer: 'fg', settleProgress, amberWarmth }),
          secondaryLife: { mood: 'warm', intensity: 0.34, seed: 'a3_09' },
        });
      },
    },

    // =========================================================================
    // A3_10 — 06:04,65 – 06:09,55 (4,90 s | wide)
    // "E, por baixo da ansiedade, surge uma voz muito mais calma, quase esquecida,"
    // =========================================================================
    {
      id: 'A3_10_voz_mais_calma',
      label: 'A3.10 · Voz mais calma no quarto âmbar',
      framing: 'wide',
      start: 364.65,
      end: 369.55,
      transitionIn: { type: 'hardCut' },
      render(ctx, { width: w, height: h, t, localT, duration }) {
        const amberWarmth = 0.72 + sampleCurve('easeInOutCubic', clamp01(localT / duration)).value * 0.28;

        cam.applyAntiStaticMotion(localT, duration, {
          mode: 'panH',
          baseZoom: 1.05,
          panDistance: 40,
          direction: -1,
        });

        composeThreeLayers(ctx, w, h, cam, {
          t,
          bgParallax: 1.0,
          midParallax: 1.0,
          fgParallax: 1.18,
          background: (c) => drawCalmVoiceWindowAmberScene(c, w, h, t, { layer: 'bg', amberWarmth }),
          midground: (c) => drawCalmVoiceWindowAmberScene(c, w, h, t, { layer: 'mid', amberWarmth }),
          foreground: (c) => drawCalmVoiceWindowAmberScene(c, w, h, t, { layer: 'fg', amberWarmth }),
          secondaryLife: { mood: 'warm', intensity: 0.36, seed: 'a3_10' },
        });
      },
    },

    // =========================================================================
    // A3_11 — 06:09,55 – 06:13,20 (3,65 s | medium)
    // "que só consegue falar quando todo o resto se cala."
    // =========================================================================
    {
      id: 'A3_11_quando_resto_cala',
      label: 'A3.11 · Quando todo o resto se cala',
      framing: 'medium',
      start: 369.55,
      end: 373.20,
      transitionIn: { type: 'hardCut' },
      render(ctx, { width: w, height: h, t, localT, duration }) {
        cam.applyAntiStaticMotion(localT, duration, {
          mode: 'pushIn',
          baseZoom: 1.08,
          zoomAmount: 0.10,
          focusX: -0.04,
          focusY: -0.04,
        });

        composeThreeLayers(ctx, w, h, cam, {
          t,
          bgParallax: 1.0,
          midParallax: 1.0,
          fgParallax: 1.18,
          background: (c) => drawCalmVoiceWindowAmberScene(c, w, h, t, { layer: 'bg', amberWarmth: 1.0 }),
          midground: (c) => drawCalmVoiceWindowAmberScene(c, w, h, t, { layer: 'mid', amberWarmth: 1.0 }),
          foreground: (c) => drawCalmVoiceWindowAmberScene(c, w, h, t, { layer: 'fg', amberWarmth: 1.0 }),
          secondaryLife: { mood: 'warm', intensity: 0.38, seed: 'a3_11' },
        });
      },
    },

    // =========================================================================
    // A3_12 — 06:13,20 – 06:20,10 (6,90 s | closeup — CLÍMAX EMOCIONAL PURO)
    // "Não era sua mente que era insuportável. Era o peso de anos sem nunca parar para escutá-la."
    // =========================================================================
    {
      id: 'A3_12_peso_de_anos_escutar',
      label: 'A3.12 · Parar para escutá-la',
      framing: 'closeup',
      start: 373.20,
      end: 380.10,
      transitionIn: { type: 'hardCut' },
      render(ctx, { width: w, height: h, t, localT, duration }) {
        const reliefProgress = 0.20 + sampleCurve('easeInOutCubic', clamp01(localT / duration)).value * 0.80;

        // Micro-drift respiratório lento e caloroso
        const u = clamp01(localT / duration);
        cam.zoom = 1.02 + u * 0.08;
        cam.x = Math.sin(localT * 0.72) * 7;
        cam.y = Math.cos(localT * 0.58) * 4;
        cam.rotation = Math.sin(localT * 0.52) * 0.0022;
        cam.shakeX = 0;
        cam.shakeY = 0;
        cam.shakeRot = 0;

        composeThreeLayers(ctx, w, h, cam, {
          t,
          bgParallax: 0.80,
          midParallax: 1.0,
          fgParallax: 1.24,
          background: (c) => drawListeningWeightLiftCloseup(c, w, h, t, { layer: 'bg', reliefProgress }),
          midground: (c) => drawListeningWeightLiftCloseup(c, w, h, t, { layer: 'mid', reliefProgress }),
          foreground: (c) => drawListeningWeightLiftCloseup(c, w, h, t, { layer: 'fg', reliefProgress }),
          secondaryLife: { mood: 'warm', intensity: 0.40, seed: 'a3_12' },
        });
      },
    },
  ];
}
