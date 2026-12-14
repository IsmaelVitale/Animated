/**
 * projects/experimento-botao-choque-silencio/blocks/02_ato2a.js
 * Bloco 2 — Ato 2A: A Desculpa Cai (01:51,60 – 02:59,40) em 16:9 (1280x720 lógico / 1920x1080 final).
 * 14 planos editoriais com 3 viradas visuais claras:
 *   1. Teste em casa (32% trapacearam)
 *   2. Comunidade em feiras e igrejas (18 a 77 anos)
 *   3. Blaise Pascal no século XVII (gravura/papel creme + sépia à luz de vela contida)
 *   4. Ponte & Re-hook 2 ("Mas o que exatamente acorda no seu cérebro no segundo em que o barulho para?")
 */

import { Camera2D } from '../../../engine/core/camera2d.js';
import { composeThreeLayers } from '../../../engine/core/composition.js';
import { sampleCurve } from '../../../engine/core/easing.js';
import {
  drawHomeLivingRoomScene,
  drawTurnOffDevicesInsert,
  drawCheat32Closeup,
  drawCheatTriptych,
  drawMarketAndChurchScene,
  drawGenerations18To77,
  drawAgeFlatChart,
} from '../../../library/props/vl01-ato2a-home-community.js';
import {
  drawPascalTimelineEngraving,
  drawPascalPortraitCandle,
  drawQuillManuscriptInsert,
  drawSeventeenthRoomWide,
  drawOldEscapeBridge,
  drawRehook2BrainAwaken,
} from '../../../library/props/vl01-ato2a-pascal.js';

function clamp01(v) {
  return Math.max(0, Math.min(1, v));
}

export function buildAto2AScenes() {
  const cam = new Camera2D();

  return [
    // =========================================================================
    // A2A_01 — 01:51,60 – 01:57,95 (6,35 s | medium)
    // "Primeiro, a equipe levou o experimento para a casa dos próprios participantes. A regra continuava simples:"
    // =========================================================================
    {
      id: 'A2A_01_casa_participantes',
      label: 'A2A.01 · Experimento em casa',
      framing: 'medium',
      start: 111.60,
      end: 117.95,
      transitionIn: { type: 'hardCut' },
      render(ctx, { width: w, height: h, t, localT, duration }) {
        cam.applyAntiStaticMotion(localT, duration, {
          mode: 'pushIn',
          baseZoom: 1.0,
          zoomDelta: 0.10,
          baseX: 0,
          baseY: -4,
        });

        composeThreeLayers(ctx, w, h, cam, {
          t,
          bgParallax: 0.76,
          midParallax: 1.0,
          fgParallax: 1.22,
          background: (c) => drawHomeLivingRoomScene(c, w, h, t, { layer: 'bg' }),
          midground: (c) => drawHomeLivingRoomScene(c, w, h, t, { layer: 'mid', peekProgress: 0, phoneAlert: 0 }),
          foreground: (c) => drawHomeLivingRoomScene(c, w, h, t, { layer: 'fg' }),
          secondaryLife: { mood: 'interior', intensity: 0.40, seed: 'a2a_01' },
        });
      },
    },

    // =========================================================================
    // A2A_02 — 01:57,95 – 02:03,95 (6,00 s | insert)
    // "desligar tudo, sentar em um canto confortável e ficar quinze minutos a sós com os pensamentos."
    // =========================================================================
    {
      id: 'A2A_02_desligar_tudo',
      label: 'A2A.02 · Desligar tudo (15 min)',
      framing: 'insert',
      start: 117.95,
      end: 123.95,
      transitionIn: { type: 'hardCut' },
      render(ctx, { width: w, height: h, t, localT, duration }) {
        const switchProgress = sampleCurve('easeOutExpo', clamp01((t - 118.22) / 0.72)).value;

        cam.applyAntiStaticMotion(localT, duration, {
          mode: 'panH',
          baseZoom: 1.03,
          panDistance: 48,
          direction: 1,
        });

        composeThreeLayers(ctx, w, h, cam, {
          t,
          bgParallax: 0.74,
          midParallax: 1.0,
          fgParallax: 1.20,
          background: (c) => drawTurnOffDevicesInsert(c, w, h, t, { layer: 'bg', switchProgress }),
          midground: (c) => drawTurnOffDevicesInsert(c, w, h, t, { layer: 'mid', switchProgress }),
          foreground: (c) => drawTurnOffDevicesInsert(c, w, h, t, { layer: 'fg', switchProgress }),
          secondaryLife: { mood: 'interior', intensity: 0.36, seed: 'a2a_02' },
        });
      },
    },

    // =========================================================================
    // A2A_03 — 02:03,95 – 02:06,45 (2,50 s | wide)
    // "Mesmo sem ninguém vigiando,"
    // =========================================================================
    {
      id: 'A2A_03_sem_ninguem_vigiando',
      label: 'A2A.03 · Sem ninguém vigiando',
      framing: 'wide',
      start: 123.95,
      end: 126.45,
      transitionIn: { type: 'hardCut' },
      render(ctx, { width: w, height: h, t, localT, duration }) {
        const peekProgress = sampleCurve('easeInOutCubic', clamp01((t - 124.75) / 1.35)).value;
        const phoneAlert = sampleCurve('easeOutExpo', clamp01((t - 125.55) / 0.50)).value;

        cam.applyAntiStaticMotion(localT, duration, {
          mode: 'pushIn',
          baseZoom: 1.0,
          zoomDelta: 0.11,
        });

        composeThreeLayers(ctx, w, h, cam, {
          t,
          bgParallax: 0.76,
          midParallax: 1.0,
          fgParallax: 1.26,
          background: (c) => drawHomeLivingRoomScene(c, w, h, t, { layer: 'bg', fromCorridor: true }),
          midground: (c) => drawHomeLivingRoomScene(c, w, h, t, { layer: 'mid', peekProgress, phoneAlert }),
          foreground: (c) => drawHomeLivingRoomScene(c, w, h, t, { layer: 'fg', fromCorridor: true }),
          secondaryLife: { mood: 'tension', intensity: 0.45, seed: 'a2a_03' },
        });
      },
    },

    // =========================================================================
    // A2A_04 — 02:06,45 – 02:09,85 (3,40 s | closeup — PICO DE DADO 32%!)
    // "32% admitiram depois que trapacearam."
    // =========================================================================
    {
      id: 'A2A_04_dado_32_trapaca',
      label: 'A2A.04 · 32% trapacearam',
      framing: 'closeup',
      start: 126.45,
      end: 129.85,
      transitionIn: { type: 'hardCut' },
      render(ctx, { width: w, height: h, t, localT, duration }) {
        const dataProgress = sampleCurve('easeOutExpo', clamp01((t - 126.52) / 0.95)).value;

        cam.applyAntiStaticMotion(localT, duration, {
          mode: 'pushIn',
          baseZoom: 1.0,
          zoomDelta: 0.08,
          impactAt: 0.08,
          impactAmplitude: 4.0,
        });

        composeThreeLayers(ctx, w, h, cam, {
          t,
          bgParallax: 0.74,
          midParallax: 1.0,
          fgParallax: 1.20,
          background: (c) => drawCheat32Closeup(c, w, h, t, { layer: 'bg', dataProgress }),
          midground: (c) => drawCheat32Closeup(c, w, h, t, { layer: 'mid', dataProgress }),
          foreground: (c) => drawCheat32Closeup(c, w, h, t, { layer: 'fg', dataProgress }),
          secondaryLife: { mood: 'tension', intensity: 0.46, seed: 'a2a_04' },
        });
      },
    },

    // =========================================================================
    // A2A_05 — 02:09,85 – 02:14,05 (4,20 s | topDown)
    // "Olharam o celular, colocaram música ou levantaram antes da hora."
    // =========================================================================
    {
      id: 'A2A_05_triptych_trapaca',
      label: 'A2A.05 · Celular, música ou levantaram',
      framing: 'topDown',
      start: 129.85,
      end: 134.05,
      transitionIn: { type: 'hardCut' },
      render(ctx, { width: w, height: h, t, localT, duration }) {
        const p1 = sampleCurve('easeOutCubic', clamp01((t - 129.95) / 0.45)).value;
        const p2 = sampleCurve('easeOutCubic', clamp01((t - 131.15) / 0.45)).value;
        const p3 = sampleCurve('easeOutCubic', clamp01((t - 132.42) / 0.45)).value;

        cam.applyAntiStaticMotion(localT, duration, {
          mode: 'panH',
          baseZoom: 1.02,
          panDistance: 36,
          direction: 1,
        });

        composeThreeLayers(ctx, w, h, cam, {
          t,
          bgParallax: 0.80,
          midParallax: 1.0,
          fgParallax: 1.16,
          background: (c) => drawCheatTriptych(c, w, h, t, { layer: 'bg', p1, p2, p3 }),
          midground: (c) => drawCheatTriptych(c, w, h, t, { layer: 'mid', p1, p2, p3 }),
          foreground: (c) => drawCheatTriptych(c, w, h, t, { layer: 'fg', p1, p2, p3 }),
          secondaryLife: { mood: 'tension', intensity: 0.40, seed: 'a2a_05' },
        });
      },
    },

    // =========================================================================
    // A2A_06 — 02:14,05 – 02:19,95 (5,90 s | wide — VIRADA 2: FEIRAS E IGREJAS)
    // "Depois, os pesquisadores saíram da universidade e recrutaram pessoas comuns em feiras e igrejas,"
    // =========================================================================
    {
      id: 'A2A_06_feiras_e_igrejas',
      label: 'A2A.06 · Feiras livres e igrejas',
      framing: 'wide',
      start: 134.05,
      end: 139.95,
      transitionIn: { type: 'hardCut' },
      render(ctx, { width: w, height: h, t, localT, duration }) {
        cam.applyAntiStaticMotion(localT, duration, {
          mode: 'panH',
          baseZoom: 1.04,
          panDistance: 58,
          direction: 1,
        });

        composeThreeLayers(ctx, w, h, cam, {
          t,
          bgParallax: 0.72,
          midParallax: 1.0,
          fgParallax: 1.24,
          background: (c) => drawMarketAndChurchScene(c, w, h, t, { layer: 'bg' }),
          midground: (c) => drawMarketAndChurchScene(c, w, h, t, { layer: 'mid' }),
          foreground: (c) => drawMarketAndChurchScene(c, w, h, t, { layer: 'fg' }),
          secondaryLife: { mood: 'interior', intensity: 0.42, seed: 'a2a_06' },
        });
      },
    },

    // =========================================================================
    // A2A_07 — 02:19,95 – 02:26,35 (6,40 s | medium)
    // "entre dezoito e 77 anos. Gente que cresceu muito antes da internet ou das redes sociais."
    // =========================================================================
    {
      id: 'A2A_07_geracoes_18_77',
      label: 'A2A.07 · 18 a 77 anos',
      framing: 'medium',
      start: 139.95,
      end: 146.35,
      transitionIn: { type: 'hardCut' },
      render(ctx, { width: w, height: h, t, localT, duration }) {
        const revealProgress = sampleCurve('easeOutCubic', clamp01((localT - 0.12) / 2.2)).value;

        cam.applyAntiStaticMotion(localT, duration, {
          mode: 'pushIn',
          baseZoom: 1.0,
          zoomDelta: 0.08,
        });

        composeThreeLayers(ctx, w, h, cam, {
          t,
          bgParallax: 0.78,
          midParallax: 1.0,
          fgParallax: 1.18,
          background: (c) => drawGenerations18To77(c, w, h, t, { layer: 'bg', revealProgress }),
          midground: (c) => drawGenerations18To77(c, w, h, t, { layer: 'mid', revealProgress }),
          foreground: (c) => drawGenerations18To77(c, w, h, t, { layer: 'fg', revealProgress }),
          secondaryLife: { mood: 'interior', intensity: 0.36, seed: 'a2a_07' },
        });
      },
    },

    // =========================================================================
    // A2A_08 — 02:26,35 – 02:31,95 (5,60 s | insert)
    // "O resultado praticamente não mudou. A idade não curava o desconforto."
    // =========================================================================
    {
      id: 'A2A_08_idade_nao_curava',
      label: 'A2A.08 · Resultado constante',
      framing: 'insert',
      start: 146.35,
      end: 151.95,
      transitionIn: { type: 'hardCut' },
      render(ctx, { width: w, height: h, t, localT, duration }) {
        const barProgress = sampleCurve('easeOutCubic', clamp01(localT / 1.45)).value;
        const lineProgress = sampleCurve('easeInOutCubic', clamp01((t - 148.90) / 1.35)).value;

        cam.applyAntiStaticMotion(localT, duration, {
          mode: 'pullOut',
          baseZoom: 1.0,
          zoomDelta: 0.08,
        });

        composeThreeLayers(ctx, w, h, cam, {
          t,
          bgParallax: 0.80,
          midParallax: 1.0,
          fgParallax: 1.18,
          background: (c) => drawAgeFlatChart(c, w, h, t, { layer: 'bg', barProgress, lineProgress }),
          midground: (c) => drawAgeFlatChart(c, w, h, t, { layer: 'mid', barProgress, lineProgress }),
          foreground: (c) => drawAgeFlatChart(c, w, h, t, { layer: 'fg', barProgress, lineProgress }),
          secondaryLife: { mood: 'tension', intensity: 0.40, seed: 'a2a_08' },
        });
      },
    },

    // =========================================================================
    // A2A_09 — 02:31,95 – 02:37,10 (5,15 s | wide — VIRADA 3: RECUO EM GRAVURA 2014 -> 1670)
    // "Na verdade, a filosofia já sabia disso há mais de 350 anos."
    // =========================================================================
    {
      id: 'A2A_09_filosofia_350_anos',
      label: 'A2A.09 · Há 350 anos (1670)',
      framing: 'wide',
      start: 151.95,
      end: 157.10,
      transitionIn: { type: 'hardCut' },
      render(ctx, { width: w, height: h, t, localT, duration }) {
        const rewindProgress = sampleCurve('easeInOutCubic', clamp01((localT - 0.25) / 3.85)).value;

        // Tracking reverso (direita -> esquerda) reforçando o recuo de 350 anos no tempo
        cam.applyAntiStaticMotion(localT, duration, {
          mode: 'panH',
          baseZoom: 1.08,
          panDistance: 64,
          direction: -1,
        });

        composeThreeLayers(ctx, w, h, cam, {
          t,
          bgParallax: 0.72,
          midParallax: 1.0,
          fgParallax: 1.24,
          background: (c) => drawPascalTimelineEngraving(c, w, h, t, { layer: 'bg', rewindProgress }),
          midground: (c) => drawPascalTimelineEngraving(c, w, h, t, { layer: 'mid', rewindProgress }),
          foreground: (c) => drawPascalTimelineEngraving(c, w, h, t, { layer: 'fg', rewindProgress }),
          secondaryLife: { mood: 'interior', intensity: 0.35, seed: 'a2a_09' },
        });
      },
    },

    // =========================================================================
    // A2A_10 — 02:37,10 – 02:41,20 (4,10 s | closeup — BLAISE PASCAL À LUZ DE VELA)
    // "No século dezessete, o pensador francês Blaise Pascal já escrevia..."
    // =========================================================================
    {
      id: 'A2A_10_blaise_pascal_vela',
      label: 'A2A.10 · Blaise Pascal (1670)',
      framing: 'closeup',
      start: 157.10,
      end: 161.20,
      transitionIn: { type: 'hardCut' },
      render(ctx, { width: w, height: h, t, localT, duration }) {
        const creditProgress = sampleCurve('easeOutCubic', clamp01((t - 158.75) / 0.85)).value;
        const u = clamp01(localT / duration);

        // Micro-drift handheld orgânico (seno duplo X/Y + micro-rotação sutil) no retrato íntimo à vela
        cam.x = Math.sin(localT * 1.15) * 14 - u * 16;
        cam.y = Math.cos(localT * 0.85) * 9 - u * 8;
        cam.zoom = 1.04 + 0.05 * sampleCurve('easeInOutCubic', u).value;
        cam.rotation = Math.sin(localT * 0.9) * 0.0055;
        cam.shakeX = 0;
        cam.shakeY = 0;
        cam.shakeRot = 0;

        composeThreeLayers(ctx, w, h, cam, {
          t,
          bgParallax: 0.72,
          midParallax: 1.0,
          fgParallax: 1.22,
          background: (c) => drawPascalPortraitCandle(c, w, h, t, { layer: 'bg', creditProgress }),
          midground: (c) => drawPascalPortraitCandle(c, w, h, t, { layer: 'mid', creditProgress }),
          foreground: (c) => drawPascalPortraitCandle(c, w, h, t, { layer: 'fg', creditProgress }),
          secondaryLife: { mood: 'interior', intensity: 0.34, seed: 'a2a_10' },
        });
      },
    },

    // =========================================================================
    // A2A_11 — 02:41,20 – 02:44,65 (3,45 s | insert — MANUSCRITO COM PENA)
    // "...que toda infelicidade humana nasce de uma única coisa:"
    // =========================================================================
    {
      id: 'A2A_11_pena_no_papel',
      label: 'A2A.11 · Pena no manuscrito',
      framing: 'insert',
      start: 161.20,
      end: 164.65,
      transitionIn: { type: 'hardCut' },
      render(ctx, { width: w, height: h, t, localT, duration }) {
        const writeProgress = clamp01(0.18 + (localT / duration) * 0.82);

        // Tilt vertical suave acompanhando a pena descendo pelas linhas do manuscrito
        cam.applyAntiStaticMotion(localT, duration, {
          mode: 'panV',
          baseZoom: 1.08,
          panDistance: 46,
          direction: 1,
        });

        composeThreeLayers(ctx, w, h, cam, {
          t,
          bgParallax: 0.74,
          midParallax: 1.0,
          fgParallax: 1.22,
          background: (c) => drawQuillManuscriptInsert(c, w, h, t, { layer: 'bg', writeProgress }),
          midground: (c) => drawQuillManuscriptInsert(c, w, h, t, { layer: 'mid', writeProgress }),
          foreground: (c) => drawQuillManuscriptInsert(c, w, h, t, { layer: 'fg', writeProgress }),
          secondaryLife: { mood: 'interior', intensity: 0.32, seed: 'a2a_11' },
        });
      },
    },

    // =========================================================================
    // A2A_12 — 02:44,65 – 02:48,90 (4,25 s | wide — SOZINHOS EM UM QUARTO SÉC. XVII)
    // "não sabermos ficar em repouso, sozinhos em um quarto."
    // =========================================================================
    {
      id: 'A2A_12_sozinho_em_um_quarto',
      label: 'A2A.12 · Sozinhos em um quarto',
      framing: 'wide',
      start: 164.65,
      end: 168.90,
      transitionIn: { type: 'hardCut' },
      render(ctx, { width: w, height: h, t, localT, duration }) {
        // Pull-out solene com bgParallax === midParallax = 1.0 para cadeira e pés ancorados no assoalho!
        cam.applyAntiStaticMotion(localT, duration, {
          mode: 'pullOut',
          baseZoom: 1.0,
          zoomDelta: 0.12,
        });

        composeThreeLayers(ctx, w, h, cam, {
          t,
          bgParallax: 1.0,
          midParallax: 1.0,
          fgParallax: 1.26,
          background: (c) => drawSeventeenthRoomWide(c, w, h, t, { layer: 'bg' }),
          midground: (c) => drawSeventeenthRoomWide(c, w, h, t, { layer: 'mid' }),
          foreground: (c) => drawSeventeenthRoomWide(c, w, h, t, { layer: 'fg' }),
          secondaryLife: { mood: 'interior', intensity: 0.38, seed: 'a2a_12' },
        });
      },
    },

    // =========================================================================
    // A2A_13 — 02:48,90 – 02:54,60 (5,70 s | medium — PORTA PARA UMA FUGA ANTIGA)
    // "Se o celular não inventou esse medo do silêncio, ele só abriu a porta para uma fuga antiga."
    // =========================================================================
    {
      id: 'A2A_13_fuga_antiga',
      label: 'A2A.13 · Porta para uma fuga antiga',
      framing: 'medium',
      start: 168.90,
      end: 174.60,
      transitionIn: { type: 'hardCut' },
      render(ctx, { width: w, height: h, t, localT, duration }) {
        const doorOpen = sampleCurve('easeInOutCubic', clamp01((t - 170.80) / 2.65)).value;

        // Tracking lateral avançando com paralaxe forte até o vão da porta abrindo
        cam.applyAntiStaticMotion(localT, duration, {
          mode: 'panH',
          baseZoom: 1.08,
          panDistance: 56,
          direction: 1,
        });

        composeThreeLayers(ctx, w, h, cam, {
          t,
          bgParallax: 0.74,
          midParallax: 1.0,
          fgParallax: 1.24,
          background: (c) => drawOldEscapeBridge(c, w, h, t, { layer: 'bg', doorOpen }),
          midground: (c) => drawOldEscapeBridge(c, w, h, t, { layer: 'mid', doorOpen }),
          foreground: (c) => drawOldEscapeBridge(c, w, h, t, { layer: 'fg', doorOpen }),
          secondaryLife: { mood: 'tension', intensity: 0.44, seed: 'a2a_13' },
        });
      },
    },

    // =========================================================================
    // A2A_14 — 02:54,60 – 02:59,40 (4,80 s | closeup — RE-HOOK 2!)
    // "Mas o que exatamente acorda no seu cérebro no segundo em que o barulho para?"
    // =========================================================================
    {
      id: 'A2A_14_rehook2_barulho_para',
      label: 'A2A.14 · Re-hook 2 (o barulho para)',
      framing: 'closeup',
      start: 174.60,
      end: 179.40,
      transitionIn: { type: 'hardCut' },
      render(ctx, { width: w, height: h, t, localT, duration }) {
        const quietProgress = sampleCurve('easeInOutCubic', clamp01((t - 175.40) / 2.40)).value;
        const neuralAwaken = sampleCurve('easeOutExpo', clamp01((t - 175.85) / 2.75)).value;

        // Snap-zoom ease-out no impacto de "acorda no seu cérebro / o barulho para?" + micro-drift orgânico
        const snap = sampleCurve('easeOutExpo', clamp01((t - 176.25) / 1.45)).value;
        const slowTail = clamp01(localT / duration);
        cam.zoom = 1.02 + snap * 0.14 + slowTail * 0.03;
        cam.x = Math.sin(localT * 1.4) * 6;
        cam.y = -18 * snap + Math.cos(localT * 1.1) * 5;
        cam.rotation = Math.sin(localT * 1.2) * 0.004;
        cam.shakeX = 0;
        cam.shakeY = 0;
        cam.shakeRot = 0;

        composeThreeLayers(ctx, w, h, cam, {
          t,
          bgParallax: 0.72,
          midParallax: 1.0,
          fgParallax: 1.26,
          background: (c) => drawRehook2BrainAwaken(c, w, h, t, { layer: 'bg', quietProgress, neuralAwaken }),
          midground: (c) => drawRehook2BrainAwaken(c, w, h, t, { layer: 'mid', quietProgress, neuralAwaken }),
          foreground: (c) => drawRehook2BrainAwaken(c, w, h, t, { layer: 'fg', quietProgress, neuralAwaken }),
          secondaryLife: { mood: 'tension', intensity: 0.52, seed: 'a2a_14' },
        });
      },
    },
  ];
}
