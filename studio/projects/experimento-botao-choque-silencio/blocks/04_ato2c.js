/**
 * projects/experimento-botao-choque-silencio/blocks/04_ato2c.js
 * Bloco 4 — Ato 2C: O Botão Moderno e o Custo Silencioso (04:16,40 – 05:24,40 | 256.40 s – 324.40 s) em 16:9.
 * 15 planos editoriais (A2C_01 a A2C_15) sem repetição consecutiva de framing e com câmera variada:
 *   1. Vinhetas cotidianas: elevador (10 s / mão no bolso), pia de louça (vídeo ao fundo), quarto escuro (tela acesa)
 *   2. Anatomia do hábito: rolagem/áudio acelerado = clique no botão (#E0483E) -> faísca desliga a DMN
 *   3. Custo silencioso: ideias que se conectam, corredor em caminho sem sentido, bússola travada em "bússola."
 *   4. Re-hook 4 ("existe uma virada escondida naqueles quinze minutos que quase ninguém descobre.")
 *      — ainda 100% na paleta fria azul-ardósia/grafite (âmbar quente reservado exclusivamente aos Atos 3 e 4).
 */

import { Camera2D } from '../../../engine/core/camera2d.js';
import { composeThreeLayers } from '../../../engine/core/composition.js';
import { sampleCurve } from '../../../engine/core/easing.js';
import {
  drawElevatorPocketScene,
  drawKitchenSinkScreenScene,
  drawDarkBedroomScreenScene,
  drawScrollTapComparisonScene,
  drawSparkTurnsOffDMNScene,
} from '../../../library/props/vl01-ato2c-everyday-vignettes.js';
import {
  drawSilentCostIdeasScene,
  drawWrongPathRunnerScene,
  drawSpinningCompassInsert,
  drawRehook4HiddenTurnScene,
} from '../../../library/props/vl01-ato2c-compass.js';

function clamp01(v) {
  return Math.max(0, Math.min(1, v));
}

export function buildAto2CScenes() {
  const cam = new Camera2D();

  return [
    // =========================================================================
    // A2C_01 — 04:16,40 – 04:21,20 (4,80 s | medium)
    // "Repare no seu próprio dia. Você entra no elevador por dez segundos"
    // =========================================================================
    {
      id: 'A2C_01_repare_elevador',
      label: 'A2C.01 · Elevador (10 segundos)',
      framing: 'medium',
      start: 256.40,
      end: 261.20,
      transitionIn: { type: 'hardCut' },
      render(ctx, { width: w, height: h, t, localT, duration }) {
        const doorClose = sampleCurve('easeInOutCubic', clamp01((localT - 1.2) / 3.6)).value * 0.45;
        const handReach = sampleCurve('easeInOutCubic', clamp01((localT - 2.4) / 2.4)).value * 0.35;

        cam.applyAntiStaticMotion(localT, duration, {
          mode: 'panH',
          baseZoom: 1.05,
          panDistance: 36,
          direction: 1,
        });

        composeThreeLayers(ctx, w, h, cam, {
          t,
          bgParallax: 1.0,
          midParallax: 1.0,
          fgParallax: 1.18,
          background: (c) => drawElevatorPocketScene(c, w, h, t, { layer: 'bg', doorClose, handReach }),
          midground: (c) => drawElevatorPocketScene(c, w, h, t, { layer: 'mid', doorClose, handReach }),
          foreground: (c) => drawElevatorPocketScene(c, w, h, t, { layer: 'fg', doorClose, handReach }),
          secondaryLife: { mood: 'tension', intensity: 0.34, seed: 'a2c_01' },
        });
      },
    },

    // =========================================================================
    // A2C_02 — 04:21,20 – 04:23,90 (2,70 s | closeup)
    // "e a mão já busca o bolso antes de a porta fechar."
    // =========================================================================
    {
      id: 'A2C_02_porta_elevador_bolso',
      label: 'A2C.02 · Mão no bolso / porta fechando',
      framing: 'closeup',
      start: 261.20,
      end: 263.90,
      transitionIn: { type: 'hardCut' },
      render(ctx, { width: w, height: h, t, localT, duration }) {
        const doorClose = 0.45 + sampleCurve('easeInOutCubic', clamp01(localT / 2.2)).value * 0.51;
        const handReach = 0.35 + sampleCurve('easeOutCubic', clamp01(localT / 1.45)).value * 0.65;

        cam.applyAntiStaticMotion(localT, duration, {
          mode: 'pushIn',
          baseZoom: 1.08,
          zoomAmount: 0.10,
          focusX: 0.04,
          focusY: 0.08,
        });

        composeThreeLayers(ctx, w, h, cam, {
          t,
          bgParallax: 1.0,
          midParallax: 1.0,
          fgParallax: 1.16,
          background: (c) => drawElevatorPocketScene(c, w, h, t, { layer: 'bg', doorClose, handReach }),
          midground: (c) => drawElevatorPocketScene(c, w, h, t, { layer: 'mid', doorClose, handReach }),
          foreground: (c) => drawElevatorPocketScene(c, w, h, t, { layer: 'fg', doorClose, handReach }),
          secondaryLife: { mood: 'tension', intensity: 0.40, seed: 'a2c_02' },
        });
      },
    },

    // =========================================================================
    // A2C_03 — 04:23,90 – 04:27,85 (3,95 s | wide)
    // "Vai lavar louça e precisa escolher um vídeo para tocar ao fundo."
    // =========================================================================
    {
      id: 'A2C_03_pia_louca_video',
      label: 'A2C.03 · Lavando louça com vídeo',
      framing: 'wide',
      start: 263.90,
      end: 267.85,
      transitionIn: { type: 'hardCut' },
      render(ctx, { width: w, height: h, t, localT, duration }) {
        const washProgress = sampleCurve('easeInOutCubic', clamp01(localT / duration)).value;

        cam.applyAntiStaticMotion(localT, duration, {
          mode: 'panH',
          baseZoom: 1.05,
          panDistance: 44,
          direction: -1,
        });

        composeThreeLayers(ctx, w, h, cam, {
          t,
          bgParallax: 1.0,
          midParallax: 1.0,
          fgParallax: 1.16,
          background: (c) => drawKitchenSinkScreenScene(c, w, h, t, { layer: 'bg', washProgress }),
          midground: (c) => drawKitchenSinkScreenScene(c, w, h, t, { layer: 'mid', washProgress }),
          foreground: (c) => drawKitchenSinkScreenScene(c, w, h, t, { layer: 'fg', washProgress }),
          secondaryLife: { mood: 'neutral', intensity: 0.30, seed: 'a2c_03' },
        });
      },
    },

    // =========================================================================
    // A2C_04 — 04:27,85 – 04:31,55 (3,70 s | medium)
    // "Deita à noite, exausto, mas deixa uma voz falando baixo na tela"
    // =========================================================================
    {
      id: 'A2C_04_quarto_escuro_deita',
      label: 'A2C.04 · Quarto escuro à noite',
      framing: 'medium',
      start: 267.85,
      end: 271.55,
      transitionIn: { type: 'hardCut' },
      render(ctx, { width: w, height: h, t, localT, duration }) {
        const exhaustion = 0.35 + sampleCurve('easeInOutCubic', clamp01(localT / duration)).value * 0.40;

        // Micro-drift handheld intimista
        const u = clamp01(localT / duration);
        cam.zoom = 1.03 + u * 0.05;
        cam.x = Math.sin(localT * 1.15) * 9 - u * 12;
        cam.y = Math.cos(localT * 0.92) * 5;
        cam.rotation = Math.sin(localT * 0.78) * 0.0032;
        cam.shakeX = 0;
        cam.shakeY = 0;
        cam.shakeRot = 0;

        composeThreeLayers(ctx, w, h, cam, {
          t,
          bgParallax: 1.0,
          midParallax: 1.0,
          fgParallax: 1.15,
          background: (c) => drawDarkBedroomScreenScene(c, w, h, t, { layer: 'bg', exhaustion }),
          midground: (c) => drawDarkBedroomScreenScene(c, w, h, t, { layer: 'mid', exhaustion }),
          foreground: (c) => drawDarkBedroomScreenScene(c, w, h, t, { layer: 'fg', exhaustion }),
          secondaryLife: { mood: 'tension', intensity: 0.36, seed: 'a2c_04' },
        });
      },
    },

    // =========================================================================
    // A2C_05 — 04:31,55 – 04:34,85 (3,30 s | closeup)
    // "para não dividir o escuro com a própria cabeça."
    // =========================================================================
    {
      id: 'A2C_05_escuro_propria_cabeca',
      label: 'A2C.05 · Não dividir o escuro',
      framing: 'closeup',
      start: 271.55,
      end: 274.85,
      transitionIn: { type: 'hardCut' },
      render(ctx, { width: w, height: h, t, localT, duration }) {
        const exhaustion = 0.75 + sampleCurve('easeOutCubic', clamp01(localT / duration)).value * 0.25;

        cam.applyAntiStaticMotion(localT, duration, {
          mode: 'pushIn',
          baseZoom: 1.12,
          zoomAmount: 0.11,
          focusX: -0.05,
          focusY: -0.04,
        });

        composeThreeLayers(ctx, w, h, cam, {
          t,
          bgParallax: 1.0,
          midParallax: 1.0,
          fgParallax: 1.14,
          background: (c) => drawDarkBedroomScreenScene(c, w, h, t, { layer: 'bg', exhaustion }),
          midground: (c) => drawDarkBedroomScreenScene(c, w, h, t, { layer: 'mid', exhaustion }),
          foreground: (c) => drawDarkBedroomScreenScene(c, w, h, t, { layer: 'fg', exhaustion }),
          secondaryLife: { mood: 'tension', intensity: 0.44, seed: 'a2c_05' },
        });
      },
    },

    // =========================================================================
    // A2C_06 — 04:34,85 – 04:40,10 (5,25 s | medium)
    // "Não fazemos isso por falta de disciplina. Fazemos porque descobrimos"
    // =========================================================================
    {
      id: 'A2C_06_nao_falta_disciplina',
      label: 'A2C.06 · Jeito indolor de calar',
      framing: 'medium',
      start: 274.85,
      end: 280.10,
      transitionIn: { type: 'hardCut' },
      render(ctx, { width: w, height: h, t, localT, duration }) {
        const scrollProgress = sampleCurve('easeInOutCubic', clamp01(localT / duration)).value * 0.45;
        const clickFlash = 0;

        cam.applyAntiStaticMotion(localT, duration, {
          mode: 'panV',
          baseZoom: 1.06,
          panDistance: 36,
          direction: -1,
        });

        composeThreeLayers(ctx, w, h, cam, {
          t,
          bgParallax: 0.78,
          midParallax: 1.0,
          fgParallax: 1.16,
          background: (c) => drawScrollTapComparisonScene(c, w, h, t, { layer: 'bg', scrollProgress, clickFlash }),
          midground: (c) => drawScrollTapComparisonScene(c, w, h, t, { layer: 'mid', scrollProgress, clickFlash }),
          foreground: (c) => drawScrollTapComparisonScene(c, w, h, t, { layer: 'fg', scrollProgress, clickFlash }),
          secondaryLife: { mood: 'neutral', intensity: 0.34, seed: 'a2c_06' },
        });
      },
    },

    // =========================================================================
    // A2C_07 — 04:40,10 – 04:45,60 (5,50 s | insert)
    // "um jeito indolor de calar aquela sala interna. Cada rolagem de tela, cada áudio acelerado,"
    // =========================================================================
    {
      id: 'A2C_07_calar_sala_interna',
      label: 'A2C.07 · Rolagem e áudio 2x',
      framing: 'insert',
      start: 280.10,
      end: 285.60,
      transitionIn: { type: 'hardCut' },
      render(ctx, { width: w, height: h, t, localT, duration }) {
        const scrollProgress = 0.45 + sampleCurve('easeInOutCubic', clamp01(localT / duration)).value * 0.40;
        const clickFlash = sampleCurve('easeInOutCubic', clamp01((localT - 3.6) / 1.9)).value * 0.18;

        cam.applyAntiStaticMotion(localT, duration, {
          mode: 'panH',
          baseZoom: 1.07,
          panDistance: 46,
          direction: 1,
        });

        composeThreeLayers(ctx, w, h, cam, {
          t,
          bgParallax: 0.80,
          midParallax: 1.0,
          fgParallax: 1.18,
          background: (c) => drawScrollTapComparisonScene(c, w, h, t, { layer: 'bg', scrollProgress, clickFlash }),
          midground: (c) => drawScrollTapComparisonScene(c, w, h, t, { layer: 'mid', scrollProgress, clickFlash }),
          foreground: (c) => drawScrollTapComparisonScene(c, w, h, t, { layer: 'fg', scrollProgress, clickFlash }),
          secondaryLife: { mood: 'tension', intensity: 0.40, seed: 'a2c_07' },
        });
      },
    },

    // =========================================================================
    // A2C_08 — 04:45,60 – 04:49,80 (4,20 s | closeup)
    // "cada som de fundo funciona como um clique no botão:" (clique em 288.58 s!)
    // =========================================================================
    {
      id: 'A2C_08_clique_no_botao',
      label: 'A2C.08 · Como um clique no botão',
      framing: 'closeup',
      start: 285.60,
      end: 289.80,
      transitionIn: { type: 'hardCut' },
      render(ctx, { width: w, height: h, t, localT, duration }) {
        const scrollProgress = 0.85 + sampleCurve('easeOutCubic', clamp01(localT / duration)).value * 0.15;
        // Pulso vermelho #E0483E exato no clique ("clique no botão:" 288.58 s)
        const clickFlash = 0.18 + sampleCurve('easeOutExpo', clamp01((t - 288.45) / 0.55)).value * 0.82;

        // Snap-zoom ease-out em "clique no botão:" (288.58 s)
        const snap = sampleCurve('easeOutExpo', clamp01((t - 288.48) / 0.72)).value;
        const u = clamp01(localT / duration);
        cam.zoom = 1.05 + u * 0.04 + snap * 0.13;
        cam.x = Math.sin(localT * 1.4) * 5;
        cam.y = -12 * snap + Math.cos(localT * 1.1) * 4;
        cam.rotation = Math.sin(localT * 1.0) * 0.003;
        cam.shakeX = 0;
        cam.shakeY = 0;
        cam.shakeRot = 0;

        composeThreeLayers(ctx, w, h, cam, {
          t,
          bgParallax: 0.82,
          midParallax: 1.0,
          fgParallax: 1.18,
          background: (c) => drawScrollTapComparisonScene(c, w, h, t, { layer: 'bg', scrollProgress, clickFlash }),
          midground: (c) => drawScrollTapComparisonScene(c, w, h, t, { layer: 'mid', scrollProgress, clickFlash }),
          foreground: (c) => drawScrollTapComparisonScene(c, w, h, t, { layer: 'fg', scrollProgress, clickFlash }),
          secondaryLife: { mood: 'tension', intensity: 0.50, seed: 'a2c_08' },
        });
      },
    },

    // =========================================================================
    // A2C_09 — 04:49,80 – 04:54,20 (4,40 s | wide)
    // "uma faísca rápida que devolve sua atenção para fora"
    // =========================================================================
    {
      id: 'A2C_09_faisca_para_fora',
      label: 'A2C.09 · Faísca puxando para fora',
      framing: 'wide',
      start: 289.80,
      end: 294.20,
      transitionIn: { type: 'hardCut' },
      render(ctx, { width: w, height: h, t, localT, duration }) {
        const sparkProgress = sampleCurve('easeOutExpo', clamp01((localT - 0.15) / 2.2)).value;
        const dmnOff = sampleCurve('easeInOutCubic', clamp01((localT - 1.6) / 2.8)).value * 0.45;

        cam.applyAntiStaticMotion(localT, duration, {
          mode: 'panH',
          baseZoom: 1.06,
          panDistance: 48,
          direction: -1,
        });

        composeThreeLayers(ctx, w, h, cam, {
          t,
          bgParallax: 0.76,
          midParallax: 1.0,
          fgParallax: 1.20,
          background: (c) => drawSparkTurnsOffDMNScene(c, w, h, t, { layer: 'bg', sparkProgress, dmnOff }),
          midground: (c) => drawSparkTurnsOffDMNScene(c, w, h, t, { layer: 'mid', sparkProgress, dmnOff }),
          foreground: (c) => drawSparkTurnsOffDMNScene(c, w, h, t, { layer: 'fg', sparkProgress, dmnOff }),
          secondaryLife: { mood: 'tension', intensity: 0.46, seed: 'a2c_09' },
        });
      },
    },

    // =========================================================================
    // A2C_10 — 04:54,20 – 04:57,55 (3,35 s | medium)
    // "e desliga a Rede de Modo Padrão por mais alguns segundos."
    // =========================================================================
    {
      id: 'A2C_10_desliga_dmn_segundos',
      label: 'A2C.10 · Desliga a DMN por segundos',
      framing: 'medium',
      start: 294.20,
      end: 297.55,
      transitionIn: { type: 'hardCut' },
      render(ctx, { width: w, height: h, t, localT, duration }) {
        const sparkProgress = 1.0 - sampleCurve('easeInOutCubic', clamp01(localT / duration)).value * 0.58;
        const dmnOff = 0.45 + sampleCurve('easeOutCubic', clamp01(localT / 2.4)).value * 0.55;

        cam.applyAntiStaticMotion(localT, duration, {
          mode: 'pullOut',
          baseZoom: 1.13,
          zoomAmount: 0.11,
        });

        composeThreeLayers(ctx, w, h, cam, {
          t,
          bgParallax: 0.82,
          midParallax: 1.0,
          fgParallax: 1.16,
          background: (c) => drawSparkTurnsOffDMNScene(c, w, h, t, { layer: 'bg', sparkProgress, dmnOff }),
          midground: (c) => drawSparkTurnsOffDMNScene(c, w, h, t, { layer: 'mid', sparkProgress, dmnOff }),
          foreground: (c) => drawSparkTurnsOffDMNScene(c, w, h, t, { layer: 'fg', sparkProgress, dmnOff }),
          secondaryLife: { mood: 'neutral', intensity: 0.34, seed: 'a2c_10' },
        });
      },
    },

    // =========================================================================
    // A2C_11 — 04:57,55 – 05:00,35 (2,80 s | closeup)
    // "Mas existe um custo silencioso."
    // =========================================================================
    {
      id: 'A2C_11_custo_silencioso',
      label: 'A2C.11 · Um custo silencioso',
      framing: 'closeup',
      start: 297.55,
      end: 300.35,
      transitionIn: { type: 'hardCut' },
      render(ctx, { width: w, height: h, t, localT, duration }) {
        const ideaProgress = sampleCurve('easeOutCubic', clamp01(localT / duration)).value * 0.35;

        // Micro-drift reflexivo aproximando suavemente
        const u = clamp01(localT / duration);
        cam.zoom = 1.04 + u * 0.08;
        cam.x = Math.sin(localT * 1.2) * 8;
        cam.y = Math.cos(localT * 0.95) * 4;
        cam.rotation = Math.sin(localT * 0.8) * 0.003;
        cam.shakeX = 0;
        cam.shakeY = 0;
        cam.shakeRot = 0;

        composeThreeLayers(ctx, w, h, cam, {
          t,
          bgParallax: 0.82,
          midParallax: 1.0,
          fgParallax: 1.18,
          background: (c) => drawSilentCostIdeasScene(c, w, h, t, { layer: 'bg', ideaProgress }),
          midground: (c) => drawSilentCostIdeasScene(c, w, h, t, { layer: 'mid', ideaProgress }),
          foreground: (c) => drawSilentCostIdeasScene(c, w, h, t, { layer: 'fg', ideaProgress }),
          secondaryLife: { mood: 'neutral', intensity: 0.32, seed: 'a2c_11' },
        });
      },
    },

    // =========================================================================
    // A2C_12 — 05:00,35 – 05:06,00 (5,65 s | wide)
    // "O mesmo circuito que traz o incômodo também é o único lugar onde o cérebro digere o que você viveu, conecta ideias novas"
    // =========================================================================
    {
      id: 'A2C_12_digere_conecta_ideias',
      label: 'A2C.12 · Digere e conecta ideias',
      framing: 'wide',
      start: 300.35,
      end: 306.00,
      transitionIn: { type: 'hardCut' },
      render(ctx, { width: w, height: h, t, localT, duration }) {
        const ideaProgress = 0.35 + sampleCurve('easeInOutCubic', clamp01(localT / duration)).value * 0.65;

        cam.applyAntiStaticMotion(localT, duration, {
          mode: 'panH',
          baseZoom: 1.06,
          panDistance: 52,
          direction: 1,
        });

        composeThreeLayers(ctx, w, h, cam, {
          t,
          bgParallax: 0.76,
          midParallax: 1.0,
          fgParallax: 1.22,
          background: (c) => drawSilentCostIdeasScene(c, w, h, t, { layer: 'bg', ideaProgress }),
          midground: (c) => drawSilentCostIdeasScene(c, w, h, t, { layer: 'mid', ideaProgress }),
          foreground: (c) => drawSilentCostIdeasScene(c, w, h, t, { layer: 'fg', ideaProgress }),
          secondaryLife: { mood: 'neutral', intensity: 0.36, seed: 'a2c_12' },
        });
      },
    },

    // =========================================================================
    // A2C_13 — 05:06,00 – 05:12,10 (6,10 s | medium)
    // "e percebe quando você está insistindo em um caminho que já não faz sentido."
    // =========================================================================
    {
      id: 'A2C_13_caminho_sem_sentido',
      label: 'A2C.13 · Caminho que não faz sentido',
      framing: 'medium',
      start: 306.00,
      end: 312.10,
      transitionIn: { type: 'hardCut' },
      render(ctx, { width: w, height: h, t, localT, duration }) {
        const runProgress = clamp01(localT / duration);

        cam.applyAntiStaticMotion(localT, duration, {
          mode: 'panH',
          baseZoom: 1.07,
          panDistance: 58,
          direction: 1,
        });

        composeThreeLayers(ctx, w, h, cam, {
          t,
          bgParallax: 0.72,
          midParallax: 1.0,
          fgParallax: 1.26,
          background: (c) => drawWrongPathRunnerScene(c, w, h, t, { layer: 'bg', runProgress }),
          midground: (c) => drawWrongPathRunnerScene(c, w, h, t, { layer: 'mid', runProgress }),
          foreground: (c) => drawWrongPathRunnerScene(c, w, h, t, { layer: 'fg', runProgress }),
          secondaryLife: { mood: 'tension', intensity: 0.38, seed: 'a2c_13' },
        });
      },
    },

    // =========================================================================
    // A2C_14 — 05:12,10 – 05:18,55 (6,45 s | insert)
    // "Bloquear o silêncio o dia inteiro não bloqueia apenas a ansiedade. Bloqueia a própria bússola." (bússola. 317.50 s)
    // =========================================================================
    {
      id: 'A2C_14_bloqueia_bussola',
      label: 'A2C.14 · Bloqueia a própria bússola',
      framing: 'insert',
      start: 312.10,
      end: 318.55,
      transitionIn: { type: 'hardCut' },
      render(ctx, { width: w, height: h, t, localT, duration }) {
        // Agulha gira livre até travar seco exatamente no golpe de "bússola." (317.45 s)
        const lockProgress = sampleCurve('easeOutExpo', clamp01((t - 317.42) / 0.48)).value;

        cam.applyAntiStaticMotion(localT, duration, {
          mode: 'pushIn',
          baseZoom: 1.03,
          zoomAmount: 0.10,
          focusX: 0,
          focusY: -0.02,
        });

        // Micro-impacto metálico no travamento da bússola (317.46 – 317.88 s)
        if (t >= 317.45 && t <= 317.90) {
          const dt = t - 317.45;
          const decay = Math.exp(-dt * 9.5);
          cam.shakeX = Math.sin(dt * 92) * 7.5 * decay;
          cam.shakeY = Math.cos(dt * 78) * 5.0 * decay;
          cam.shakeRot = Math.sin(dt * 65) * 0.008 * decay;
        } else {
          cam.shakeX = 0;
          cam.shakeY = 0;
          cam.shakeRot = 0;
        }

        composeThreeLayers(ctx, w, h, cam, {
          t,
          bgParallax: 0.80,
          midParallax: 1.0,
          fgParallax: 1.18,
          background: (c) => drawSpinningCompassInsert(c, w, h, t, { layer: 'bg', lockProgress }),
          midground: (c) => drawSpinningCompassInsert(c, w, h, t, { layer: 'mid', lockProgress }),
          foreground: (c) => drawSpinningCompassInsert(c, w, h, t, { layer: 'fg', lockProgress }),
          secondaryLife: { mood: 'tension', intensity: 0.42, seed: 'a2c_14' },
        });
      },
    },

    // =========================================================================
    // A2C_15 — 05:18,55 – 05:24,40 (5,85 s | closeup — RE-HOOK 4)
    // "Ainda assim, existe uma virada escondida naqueles quinze minutos que quase ninguém descobre."
    // =========================================================================
    {
      id: 'A2C_15_rehook4_virada_15min',
      label: 'A2C.15 · Re-hook 4 (virada escondida)',
      framing: 'closeup',
      start: 318.55,
      end: 324.40,
      transitionIn: { type: 'hardCut' },
      render(ctx, { width: w, height: h, t, localT, duration }) {
        const revealProgress = sampleCurve('easeInOutCubic', clamp01((localT - 0.35) / 4.6)).value;

        // Snap-zoom sutil em "quinze minutos que quase ninguém descobre." (321.5 – 324.0 s)
        const snap = sampleCurve('easeOutExpo', clamp01((t - 321.30) / 1.90)).value;
        const u = clamp01(localT / duration);
        cam.zoom = 1.02 + u * 0.04 + snap * 0.13;
        cam.x = Math.sin(localT * 1.1) * 5;
        cam.y = -10 * snap + Math.cos(localT * 0.9) * 3.5;
        cam.rotation = Math.sin(localT * 0.75) * 0.0028;
        cam.shakeX = 0;
        cam.shakeY = 0;
        cam.shakeRot = 0;

        composeThreeLayers(ctx, w, h, cam, {
          t,
          bgParallax: 1.0,
          midParallax: 1.0,
          fgParallax: 1.16,
          background: (c) => drawRehook4HiddenTurnScene(c, w, h, t, { layer: 'bg', revealProgress }),
          midground: (c) => drawRehook4HiddenTurnScene(c, w, h, t, { layer: 'mid', revealProgress }),
          foreground: (c) => drawRehook4HiddenTurnScene(c, w, h, t, { layer: 'fg', revealProgress }),
          secondaryLife: { mood: 'tension', intensity: 0.45, seed: 'a2c_15' },
        });
      },
    },
  ];
}
