/**
 * projects/experimento-botao-choque-silencio/blocks/03_ato2b.js
 * Bloco 3 — Ato 2B: O Que Acorda (02:59,40 – 04:16,40 | 179.40 s – 256.40 s) em 16:9.
 * 16 planos editoriais (A2B_01 a A2B_16) sem repetição consecutiva de framing e com câmera variada:
 *   1. Mito do descanso + Raichle et al. · PNAS (2001) + Interruptor ("não desliga") -> DMN ("acende")
 *   2. Balanço energético + Holofote girando literalmente de fora para dentro
 *   3. Quarto que deixa de parecer vazio + sombras de portas/relógios/conversas sem texto + tédio real
 *   4. Ponte do laboratório para o bolso + Re-hook 3 ("um preço escondido.") com vermelho-sinal #E0483E exclusivo
 */

import { Camera2D } from '../../../engine/core/camera2d.js';
import { composeThreeLayers } from '../../../engine/core/composition.js';
import { sampleCurve } from '../../../engine/core/easing.js';
import {
  drawRestingBrainMythScene,
  drawRaichleStudy2001Scene,
  drawLightSwitchDimInsert,
  drawDMNNetworkIgniteScene,
  drawBrainEnergyBalanceScene,
  drawSpotlightFlipInwardScene,
} from '../../../library/props/vl01-ato2b-dmn-brain.js';
import {
  drawEegSlowdownInsert,
  drawRoomNotEmptyScene,
  drawMentalClutterShadowsScene,
  drawBoredomNoiseConvergeScene,
  drawLabToPocketBridgeScene,
  drawPocketRedButtonRehook3,
} from '../../../library/props/vl01-ato2b-room-noise.js';

function clamp01(v) {
  return Math.max(0, Math.min(1, v));
}

export function buildAto2BScenes() {
  const cam = new Camera2D();

  return [
    // =========================================================================
    // A2B_01 — 02:59,40 – 03:04,70 (5,30 s | medium)
    // "Durante décadas, a ciência acreditou que, quando você não realiza nenhuma tarefa,"
    // =========================================================================
    {
      id: 'A2B_01_mito_descanso',
      label: 'A2B.01 · Mito do repouso',
      framing: 'medium',
      start: 179.40,
      end: 184.70,
      transitionIn: { type: 'hardCut' },
      render(ctx, { width: w, height: h, t, localT, duration }) {
        const slowProgress = sampleCurve('easeInOutCubic', clamp01(localT / duration)).value * 0.60;

        cam.applyAntiStaticMotion(localT, duration, {
          mode: 'panH',
          baseZoom: 1.07,
          panDistance: 54,
          direction: 1,
        });

        composeThreeLayers(ctx, w, h, cam, {
          t,
          bgParallax: 1.0,
          midParallax: 1.0,
          fgParallax: 1.22,
          background: (c) => drawRestingBrainMythScene(c, w, h, t, { layer: 'bg', slowProgress }),
          midground: (c) => drawRestingBrainMythScene(c, w, h, t, { layer: 'mid', slowProgress }),
          foreground: (c) => drawRestingBrainMythScene(c, w, h, t, { layer: 'fg', slowProgress }),
          secondaryLife: { mood: 'interior', intensity: 0.30, seed: 'a2b_01' },
        });
      },
    },

    // =========================================================================
    // A2B_02 — 03:04,70 – 03:07,35 (2,65 s | insert)
    // "o cérebro desacelera para descansar."
    // =========================================================================
    {
      id: 'A2B_02_eeg_desacelera',
      label: 'A2B.02 · Onda EEG desacelerando',
      framing: 'insert',
      start: 184.70,
      end: 187.35,
      transitionIn: { type: 'hardCut' },
      render(ctx, { width: w, height: h, t, localT, duration }) {
        const slowProgress = 0.25 + sampleCurve('easeOutCubic', clamp01(localT / duration)).value * 0.75;

        cam.applyAntiStaticMotion(localT, duration, {
          mode: 'pushIn',
          baseZoom: 1.0,
          zoomDelta: 0.09,
        });

        composeThreeLayers(ctx, w, h, cam, {
          t,
          bgParallax: 0.78,
          midParallax: 1.0,
          fgParallax: 1.18,
          background: (c) => drawEegSlowdownInsert(c, w, h, t, { layer: 'bg', slowProgress }),
          midground: (c) => drawEegSlowdownInsert(c, w, h, t, { layer: 'mid', slowProgress }),
          foreground: (c) => drawEegSlowdownInsert(c, w, h, t, { layer: 'fg', slowProgress }),
          secondaryLife: { mood: 'interior', intensity: 0.24, seed: 'a2b_02' },
        });
      },
    },

    // =========================================================================
    // A2B_03 — 03:07,35 – 03:12,60 (5,25 s | wide)
    // "Em 2001, uma equipe de neurologistas nos Estados Unidos provou o oposto."
    // =========================================================================
    {
      id: 'A2B_03_raichle_2001',
      label: 'A2B.03 · Raichle et al. (2001)',
      framing: 'wide',
      start: 187.35,
      end: 192.60,
      transitionIn: { type: 'hardCut' },
      render(ctx, { width: w, height: h, t, localT, duration }) {
        const scanReveal = sampleCurve('easeOutExpo', clamp01((t - 187.70) / 1.45)).value;

        cam.applyAntiStaticMotion(localT, duration, {
          mode: 'panH',
          baseZoom: 1.06,
          panDistance: 52,
          direction: -1,
        });

        composeThreeLayers(ctx, w, h, cam, {
          t,
          bgParallax: 0.74,
          midParallax: 1.0,
          fgParallax: 1.24,
          background: (c) => drawRaichleStudy2001Scene(c, w, h, t, { layer: 'bg', scanReveal }),
          midground: (c) => drawRaichleStudy2001Scene(c, w, h, t, { layer: 'mid', scanReveal }),
          foreground: (c) => drawRaichleStudy2001Scene(c, w, h, t, { layer: 'fg', scanReveal }),
          secondaryLife: { mood: 'interior', intensity: 0.34, seed: 'a2b_03' },
        });
      },
    },

    // =========================================================================
    // A2B_04 — 03:12,60 – 03:18,75 (6,15 s | insert)
    // "Ao medir o cérebro em repouso, eles descobriram que, quando você não faz nada, sua mente não desliga."
    // =========================================================================
    {
      id: 'A2B_04_interruptor_desliga',
      label: 'A2B.04 · Sua mente não desliga',
      framing: 'insert',
      start: 192.60,
      end: 198.75,
      transitionIn: { type: 'hardCut' },
      render(ctx, { width: w, height: h, t, localT, duration }) {
        // Interruptor apaga exatamente sincronizado em "desliga." (197.96 s)!
        const switchOff = sampleCurve('easeOutExpo', clamp01((t - 197.42) / 0.65)).value;

        cam.applyAntiStaticMotion(localT, duration, {
          mode: 'panV',
          baseZoom: 1.07,
          panDistance: 36,
          direction: 1,
        });

        composeThreeLayers(ctx, w, h, cam, {
          t,
          bgParallax: 0.76,
          midParallax: 1.0,
          fgParallax: 1.20,
          background: (c) => drawLightSwitchDimInsert(c, w, h, t, { layer: 'bg', switchOff }),
          midground: (c) => drawLightSwitchDimInsert(c, w, h, t, { layer: 'mid', switchOff }),
          foreground: (c) => drawLightSwitchDimInsert(c, w, h, t, { layer: 'fg', switchOff }),
          secondaryLife: { mood: 'tension', intensity: 0.36, seed: 'a2b_04' },
        });
      },
    },

    // =========================================================================
    // A2B_05 — 03:18,75 – 03:23,25 (4,50 s | closeup — ENTRADA DA REDE DE MODO PADRÃO!)
    // "Ela acende um circuito intenso chamado Rede de Modo Padrão."
    // =========================================================================
    {
      id: 'A2B_05_dmn_acende',
      label: 'A2B.05 · Rede de Modo Padrão',
      framing: 'closeup',
      start: 198.75,
      end: 203.25,
      transitionIn: { type: 'hardCut' },
      render(ctx, { width: w, height: h, t, localT, duration }) {
        const igniteProgress = sampleCurve('easeOutExpo', clamp01((t - 199.10) / 1.40)).value;
        const labelProgress = sampleCurve('easeOutCubic', clamp01((t - 200.85) / 0.85)).value;
        const u = clamp01(localT / duration);

        // Micro-drift handheld + push-in sutil na revelação da Rede de Modo Padrão
        cam.zoom = 1.03 + 0.08 * sampleCurve('easeOutCubic', u).value;
        cam.x = Math.sin(localT * 1.2) * 10;
        cam.y = Math.cos(localT * 0.9) * 7 - u * 10;
        cam.rotation = Math.sin(localT * 0.85) * 0.0045;
        cam.shakeX = 0;
        cam.shakeY = 0;
        cam.shakeRot = 0;

        composeThreeLayers(ctx, w, h, cam, {
          t,
          bgParallax: 0.72,
          midParallax: 1.0,
          fgParallax: 1.24,
          background: (c) => drawDMNNetworkIgniteScene(c, w, h, t, { layer: 'bg', igniteProgress, labelProgress }),
          midground: (c) => drawDMNNetworkIgniteScene(c, w, h, t, { layer: 'mid', igniteProgress, labelProgress }),
          foreground: (c) => drawDMNNetworkIgniteScene(c, w, h, t, { layer: 'fg', igniteProgress, labelProgress }),
          secondaryLife: { mood: 'tension', intensity: 0.44, seed: 'a2b_05' },
        });
      },
    },

    // =========================================================================
    // A2B_06 — 03:23,25 – 03:29,75 (6,50 s | medium)
    // "Essa rede consome quase tanta energia quanto o seu cérebro em foco total, mas inverte a direção."
    // =========================================================================
    {
      id: 'A2B_06_energia_inverte',
      label: 'A2B.06 · Energia e inversão',
      framing: 'medium',
      start: 203.25,
      end: 209.75,
      transitionIn: { type: 'hardCut' },
      render(ctx, { width: w, height: h, t, localT, duration }) {
        const meterProgress = sampleCurve('easeOutCubic', clamp01((localT - 0.15) / 1.85)).value;
        const invertProgress = sampleCurve('easeInOutCubic', clamp01((t - 207.80) / 1.15)).value;

        cam.applyAntiStaticMotion(localT, duration, {
          mode: 'pullOut',
          baseZoom: 1.0,
          zoomDelta: 0.09,
        });

        composeThreeLayers(ctx, w, h, cam, {
          t,
          bgParallax: 0.78,
          midParallax: 1.0,
          fgParallax: 1.18,
          background: (c) => drawBrainEnergyBalanceScene(c, w, h, t, { layer: 'bg', meterProgress, invertProgress }),
          midground: (c) => drawBrainEnergyBalanceScene(c, w, h, t, { layer: 'mid', meterProgress, invertProgress }),
          foreground: (c) => drawBrainEnergyBalanceScene(c, w, h, t, { layer: 'fg', meterProgress, invertProgress }),
          secondaryLife: { mood: 'interior', intensity: 0.34, seed: 'a2b_06' },
        });
      },
    },

    // =========================================================================
    // A2B_07 — 03:29,75 – 03:35,70 (5,95 s | wide)
    // "Quando você trabalha, conversa ou assiste a um vídeo, sua atenção está voltada para fora."
    // =========================================================================
    {
      id: 'A2B_07_atencao_fora',
      label: 'A2B.07 · Atenção voltada para fora',
      framing: 'wide',
      start: 209.75,
      end: 215.70,
      transitionIn: { type: 'hardCut' },
      render(ctx, { width: w, height: h, t, localT, duration }) {
        const inwardProgress = clamp01(localT / duration) * 0.06;

        cam.applyAntiStaticMotion(localT, duration, {
          mode: 'panH',
          baseZoom: 1.06,
          panDistance: 50,
          direction: 1,
        });

        composeThreeLayers(ctx, w, h, cam, {
          t,
          bgParallax: 1.0,
          midParallax: 1.0,
          fgParallax: 1.24,
          background: (c) => drawSpotlightFlipInwardScene(c, w, h, t, { layer: 'bg', inwardProgress }),
          midground: (c) => drawSpotlightFlipInwardScene(c, w, h, t, { layer: 'mid', inwardProgress }),
          foreground: (c) => drawSpotlightFlipInwardScene(c, w, h, t, { layer: 'fg', inwardProgress }),
          secondaryLife: { mood: 'interior', intensity: 0.34, seed: 'a2b_07' },
        });
      },
    },

    // =========================================================================
    // A2B_08 — 03:35,70 – 03:40,70 (5,00 s | medium)
    // "No instante em que o estímulo externo some, o holofote aponta para dentro."
    // =========================================================================
    {
      id: 'A2B_08_holofote_dentro',
      label: 'A2B.08 · Holofote aponta para dentro',
      framing: 'medium',
      start: 215.70,
      end: 220.70,
      transitionIn: { type: 'hardCut' },
      render(ctx, { width: w, height: h, t, localT, duration }) {
        const inwardProgress = 0.06 + sampleCurve('easeInOutCubic', clamp01((t - 216.25) / 3.25)).value * 0.94;

        cam.applyAntiStaticMotion(localT, duration, {
          mode: 'pushIn',
          baseZoom: 1.0,
          zoomDelta: 0.11,
          baseX: -24 * inwardProgress,
        });

        composeThreeLayers(ctx, w, h, cam, {
          t,
          bgParallax: 1.0,
          midParallax: 1.0,
          fgParallax: 1.24,
          background: (c) => drawSpotlightFlipInwardScene(c, w, h, t, { layer: 'bg', inwardProgress }),
          midground: (c) => drawSpotlightFlipInwardScene(c, w, h, t, { layer: 'mid', inwardProgress }),
          foreground: (c) => drawSpotlightFlipInwardScene(c, w, h, t, { layer: 'fg', inwardProgress }),
          secondaryLife: { mood: 'tension', intensity: 0.42, seed: 'a2b_08' },
        });
      },
    },

    // =========================================================================
    // A2B_09 — 03:40,70 – 03:47,05 (6,35 s | wide — O QUARTO DEIXA DE PARECER VAZIO)
    // "É aí que o quarto deixa de parecer vazio. A Rede de Modo Padrão puxa memórias antigas,"
    // =========================================================================
    {
      id: 'A2B_09_quarto_nao_vazio',
      label: 'A2B.09 · O quarto não parece vazio',
      framing: 'wide',
      start: 220.70,
      end: 227.05,
      transitionIn: { type: 'hardCut' },
      render(ctx, { width: w, height: h, t, localT, duration }) {
        const fillProgress = sampleCurve('easeInOutCubic', clamp01((localT - 0.25) / 4.80)).value;

        // Pull-out solene com bgParallax === midParallax = 1.0 para o sofá e os pés ancorados no piso!
        cam.applyAntiStaticMotion(localT, duration, {
          mode: 'pullOut',
          baseZoom: 1.0,
          zoomDelta: 0.11,
        });

        composeThreeLayers(ctx, w, h, cam, {
          t,
          bgParallax: 1.0,
          midParallax: 1.0,
          fgParallax: 1.26,
          background: (c) => drawRoomNotEmptyScene(c, w, h, t, { layer: 'bg', fillProgress }),
          midground: (c) => drawRoomNotEmptyScene(c, w, h, t, { layer: 'mid', fillProgress }),
          foreground: (c) => drawRoomNotEmptyScene(c, w, h, t, { layer: 'fg', fillProgress }),
          secondaryLife: { mood: 'tension', intensity: 0.44, seed: 'a2b_09' },
        });
      },
    },

    // =========================================================================
    // A2B_10 — 03:47,05 – 03:51,05 (4,00 s | medium)
    // "simula futuros possíveis, cobra decisões que você adia há meses"
    // =========================================================================
    {
      id: 'A2B_10_futuros_e_decisoes',
      label: 'A2B.10 · Futuros e decisões adiadas',
      framing: 'medium',
      start: 227.05,
      end: 231.05,
      transitionIn: { type: 'hardCut' },
      render(ctx, { width: w, height: h, t, localT, duration }) {
        const clutterProgress = 0.28 + sampleCurve('easeOutCubic', clamp01(localT / 2.2)).value * 0.72;

        cam.applyAntiStaticMotion(localT, duration, {
          mode: 'panH',
          baseZoom: 1.07,
          panDistance: 54,
          direction: -1,
        });

        composeThreeLayers(ctx, w, h, cam, {
          t,
          bgParallax: 0.74,
          midParallax: 1.0,
          fgParallax: 1.24,
          background: (c) => drawMentalClutterShadowsScene(c, w, h, t, { layer: 'bg', phase: 'decisions', clutterProgress }),
          midground: (c) => drawMentalClutterShadowsScene(c, w, h, t, { layer: 'mid', phase: 'decisions', clutterProgress }),
          foreground: (c) => drawMentalClutterShadowsScene(c, w, h, t, { layer: 'fg', phase: 'decisions', clutterProgress }),
          secondaryLife: { mood: 'tension', intensity: 0.46, seed: 'a2b_10' },
        });
      },
    },

    // =========================================================================
    // A2B_11 — 03:51,05 – 03:54,55 (3,50 s | closeup)
    // "e reabre conversas que preferia enterrar."
    // =========================================================================
    {
      id: 'A2B_11_conversas_enterradas',
      label: 'A2B.11 · Conversas enterradas',
      framing: 'closeup',
      start: 231.05,
      end: 234.55,
      transitionIn: { type: 'hardCut' },
      render(ctx, { width: w, height: h, t, localT, duration }) {
        const clutterProgress = 0.30 + sampleCurve('easeOutCubic', clamp01(localT / 1.9)).value * 0.70;
        const u = clamp01(localT / duration);

        // Micro-drift handheld orgânico de tensão psicológica
        cam.zoom = 1.04 + 0.06 * u;
        cam.x = Math.sin(localT * 1.65) * 12;
        cam.y = Math.cos(localT * 1.25) * 8;
        cam.rotation = Math.sin(localT * 1.1) * 0.006;
        cam.shakeX = 0;
        cam.shakeY = 0;
        cam.shakeRot = 0;

        composeThreeLayers(ctx, w, h, cam, {
          t,
          bgParallax: 0.74,
          midParallax: 1.0,
          fgParallax: 1.24,
          background: (c) => drawMentalClutterShadowsScene(c, w, h, t, { layer: 'bg', phase: 'conversations', clutterProgress }),
          midground: (c) => drawMentalClutterShadowsScene(c, w, h, t, { layer: 'mid', phase: 'conversations', clutterProgress }),
          foreground: (c) => drawMentalClutterShadowsScene(c, w, h, t, { layer: 'fg', phase: 'conversations', clutterProgress }),
          secondaryLife: { mood: 'tension', intensity: 0.50, seed: 'a2b_11' },
        });
      },
    },

    // =========================================================================
    // A2B_12 — 03:54,55 – 03:59,85 (5,30 s | medium)
    // "O tédio não dói porque não há nada acontecendo. Ele dói porque, sem ruído lá fora,"
    // =========================================================================
    {
      id: 'A2B_12_tedio_nao_doi_vazio',
      label: 'A2B.12 · O tédio real',
      framing: 'medium',
      start: 234.55,
      end: 239.85,
      transitionIn: { type: 'hardCut' },
      render(ctx, { width: w, height: h, t, localT, duration }) {
        const convergeProgress = 0.12 + sampleCurve('easeInOutCubic', clamp01(localT / duration)).value * 0.42;

        cam.applyAntiStaticMotion(localT, duration, {
          mode: 'panV',
          baseZoom: 1.07,
          panDistance: 38,
          direction: -1,
        });

        composeThreeLayers(ctx, w, h, cam, {
          t,
          bgParallax: 0.74,
          midParallax: 1.0,
          fgParallax: 1.22,
          background: (c) => drawBoredomNoiseConvergeScene(c, w, h, t, { layer: 'bg', convergeProgress }),
          midground: (c) => drawBoredomNoiseConvergeScene(c, w, h, t, { layer: 'mid', convergeProgress }),
          foreground: (c) => drawBoredomNoiseConvergeScene(c, w, h, t, { layer: 'fg', convergeProgress }),
          secondaryLife: { mood: 'tension', intensity: 0.50, seed: 'a2b_12' },
        });
      },
    },

    // =========================================================================
    // A2B_13 — 03:59,85 – 04:04,65 (4,80 s | wide — PICO DO RUÍDO INTERNO!)
    // "tudo o que você deixou no silencioso volta a falar ao mesmo tempo."
    // =========================================================================
    {
      id: 'A2B_13_tudo_fala_ao_mesmo_tempo',
      label: 'A2B.13 · Tudo volta a falar',
      framing: 'wide',
      start: 239.85,
      end: 244.65,
      transitionIn: { type: 'hardCut' },
      render(ctx, { width: w, height: h, t, localT, duration }) {
        const convergeProgress = 0.52 + sampleCurve('easeOutCubic', clamp01(localT / 3.4)).value * 0.48;

        cam.applyAntiStaticMotion(localT, duration, {
          mode: 'pushIn',
          baseZoom: 1.0,
          zoomDelta: 0.14,
        });

        composeThreeLayers(ctx, w, h, cam, {
          t,
          bgParallax: 0.70,
          midParallax: 1.0,
          fgParallax: 1.28,
          background: (c) => drawBoredomNoiseConvergeScene(c, w, h, t, { layer: 'bg', convergeProgress }),
          midground: (c) => drawBoredomNoiseConvergeScene(c, w, h, t, { layer: 'mid', convergeProgress }),
          foreground: (c) => drawBoredomNoiseConvergeScene(c, w, h, t, { layer: 'fg', convergeProgress }),
          secondaryLife: { mood: 'tension', intensity: 0.58, seed: 'a2b_13' },
        });
      },
    },

    // =========================================================================
    // A2B_14 — 04:04,65 – 04:10,00 (5,35 s | medium)
    // "Por isso hoje ninguém precisa de laboratório para achar aquele botão de choque."
    // =========================================================================
    {
      id: 'A2B_14_lab_para_bolso',
      label: 'A2B.14 · Do laboratório ao bolso',
      framing: 'medium',
      start: 244.65,
      end: 250.00,
      transitionIn: { type: 'hardCut' },
      render(ctx, { width: w, height: h, t, localT, duration }) {
        const fadeProgress = sampleCurve('easeInOutCubic', clamp01(localT / 4.2)).value;

        cam.applyAntiStaticMotion(localT, duration, {
          mode: 'panH',
          baseZoom: 1.06,
          panDistance: 52,
          direction: 1,
        });

        composeThreeLayers(ctx, w, h, cam, {
          t,
          bgParallax: 1.0,
          midParallax: 1.0,
          fgParallax: 1.22,
          background: (c) => drawLabToPocketBridgeScene(c, w, h, t, { layer: 'bg', fadeProgress }),
          midground: (c) => drawLabToPocketBridgeScene(c, w, h, t, { layer: 'mid', fadeProgress }),
          foreground: (c) => drawLabToPocketBridgeScene(c, w, h, t, { layer: 'fg', fadeProgress }),
          secondaryLife: { mood: 'tension', intensity: 0.40, seed: 'a2b_14' },
        });
      },
    },

    // =========================================================================
    // A2B_15 — 04:10,00 – 04:12,85 (2,85 s | insert)
    // "Nós carregamos versões mais discretas no bolso,"
    // =========================================================================
    {
      id: 'A2B_15_versoes_no_bolso',
      label: 'A2B.15 · Versões discretas no bolso',
      framing: 'insert',
      start: 250.00,
      end: 252.85,
      transitionIn: { type: 'hardCut' },
      render(ctx, { width: w, height: h, t, localT, duration }) {
        const pullProgress = sampleCurve('easeOutCubic', clamp01(localT / 2.2)).value * 0.72;
        const redPulse = sampleCurve('easeInOutCubic', clamp01((localT - 1.1) / 1.5)).value * 0.45;

        cam.applyAntiStaticMotion(localT, duration, {
          mode: 'panV',
          baseZoom: 1.06,
          panDistance: 34,
          direction: -1,
        });

        composeThreeLayers(ctx, w, h, cam, {
          t,
          bgParallax: 0.76,
          midParallax: 1.0,
          fgParallax: 1.20,
          background: (c) => drawPocketRedButtonRehook3(c, w, h, t, { layer: 'bg', pullProgress, redPulse }),
          midground: (c) => drawPocketRedButtonRehook3(c, w, h, t, { layer: 'mid', pullProgress, redPulse }),
          foreground: (c) => drawPocketRedButtonRehook3(c, w, h, t, { layer: 'fg', pullProgress, redPulse }),
          secondaryLife: { mood: 'tension', intensity: 0.44, seed: 'a2b_15' },
        });
      },
    },

    // =========================================================================
    // A2B_16 — 04:12,85 – 04:16,40 (3,55 s | closeup — RE-HOOK 3: "um preço escondido.")
    // "que não ardem na pele, mas cobram um preço escondido."
    // =========================================================================
    {
      id: 'A2B_16_rehook3_preco_escondido',
      label: 'A2B.16 · Re-hook 3 (preço escondido)',
      framing: 'closeup',
      start: 252.85,
      end: 256.40,
      transitionIn: { type: 'hardCut' },
      render(ctx, { width: w, height: h, t, localT, duration }) {
        const pullProgress = 0.72 + sampleCurve('easeOutExpo', clamp01(localT / 1.8)).value * 0.28;
        const redPulse = 0.45 + sampleCurve('easeOutExpo', clamp01((t - 254.65) / 0.95)).value * 0.55;

        // Snap-zoom ease-out exatamente em "um preço escondido." (255.08 – 256.08 s)!
        const snap = sampleCurve('easeOutExpo', clamp01((t - 254.95) / 1.15)).value;
        const tail = clamp01(localT / duration);
        cam.zoom = 1.03 + snap * 0.16 + tail * 0.03;
        cam.x = Math.sin(localT * 1.5) * 6;
        cam.y = -24 * snap + Math.cos(localT * 1.2) * 4;
        cam.rotation = Math.sin(localT * 1.1) * 0.004;
        cam.shakeX = 0;
        cam.shakeY = 0;
        cam.shakeRot = 0;

        composeThreeLayers(ctx, w, h, cam, {
          t,
          bgParallax: 0.72,
          midParallax: 1.0,
          fgParallax: 1.26,
          background: (c) => drawPocketRedButtonRehook3(c, w, h, t, { layer: 'bg', pullProgress, redPulse }),
          midground: (c) => drawPocketRedButtonRehook3(c, w, h, t, { layer: 'mid', pullProgress, redPulse }),
          foreground: (c) => drawPocketRedButtonRehook3(c, w, h, t, { layer: 'fg', pullProgress, redPulse }),
          secondaryLife: { mood: 'tension', intensity: 0.54, seed: 'a2b_16' },
        });
      },
    },
  ];
}
