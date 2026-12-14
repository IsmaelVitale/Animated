/**
 * projects/experimento-botao-choque-silencio/blocks/01_ato1.js
 * Bloco 1 — Ato 1: O Experimento (00:44,50 – 01:51,60) em 16:9 (1280x720 lógico / 1920x1080 final).
 * 15 planos editoriais com ritmo de ensaio longo (4,0–6,3 s no desenvolvimento, apertando para 2,3–3,9 s
 * nos dados 67%/25%, no outlier 190x e no Re-hook 1 em "destruiu essa desculpa.").
 */

import { Camera2D } from '../../../engine/core/camera2d.js';
import { composeThreeLayers } from '../../../engine/core/composition.js';
import { sampleCurve } from '../../../engine/core/easing.js';
import { drawExperimentRoom } from '../../../library/environments/vl01-experiment-room.js';
import { drawEditorialSubject } from '../../../library/props/vl01-gancho-inserts.js';
import {
  drawScienceDossierTopDown,
  drawElevenStudiesFan,
  drawRestlessClockHandInsert,
  drawDossierScaleAndButton,
  drawVolunteerGrid42,
  drawShockBarChart,
  drawOutlier190Chart,
  drawLabObservationGlass,
  drawResearcherFolderSwitch,
  drawRehook1LabBreak,
} from '../../../library/props/vl01-ato1-dossier.js';

function clamp01(v) {
  return Math.max(0, Math.min(1, v));
}

function pulseAt(t, peakT, attack = 0.04, decay = 0.30) {
  const dt = t - peakT;
  if (dt < -attack || dt > decay) return 0;
  if (dt < 0) return clamp01(1 + dt / attack);
  return clamp01(1 - dt / decay);
}

export function buildAto1Scenes() {
  const cam = new Camera2D();

  return [
    // =========================================================================
    // A1_01 — 00:44,50 – 00:50,35 (5,85 s | topDown)
    // "Em 2014, os psicólogos Timothy Wilson, Daniel Gilbert e sua equipe publicaram..."
    // =========================================================================
    {
      id: 'A1_01_dossie_science_2014',
      label: 'A1.01 · Dossiê Science (2014)',
      framing: 'topDown',
      start: 44.50,
      end: 50.35,
      transitionIn: { type: 'hardCut' },
      render(ctx, { width: w, height: h, t, localT, duration }) {
        const paperSlide = sampleCurve('easeOutCubic', clamp01((localT - 0.12) / 0.85)).value;
        const stampProgress = sampleCurve('easeOutExpo', clamp01((t - 49.40) / 0.55)).value;

        cam.applyAntiStaticMotion(localT, duration, {
          mode: 'topDownDrift',
          baseZoom: 1.0,
          zoomDelta: 0.08,
          rollDeg: 1.8,
          direction: 1,
        });

        composeThreeLayers(ctx, w, h, cam, {
          t,
          bgParallax: 0.78,
          midParallax: 1.0,
          fgParallax: 1.18,
          background: (c) => drawScienceDossierTopDown(c, w, h, t, { layer: 'bg', paperSlide, stampProgress }),
          midground: (c) => drawScienceDossierTopDown(c, w, h, t, { layer: 'mid', paperSlide, stampProgress }),
          foreground: (c) => drawScienceDossierTopDown(c, w, h, t, { layer: 'fg', paperSlide, stampProgress }),
          secondaryLife: { mood: 'interior', intensity: 0.35, seed: 'a1_01' },
        });
      },
    },

    // =========================================================================
    // A1_02 — 00:50,35 – 00:55,00 (4,65 s | medium)
    // "...onze estudos em uma das revistas científicas mais respeitadas do mundo."
    // =========================================================================
    {
      id: 'A1_02_onze_estudos',
      label: 'A1.02 · Onze estudos (01–11)',
      framing: 'medium',
      start: 50.35,
      end: 55.00,
      transitionIn: { type: 'hardCut' },
      render(ctx, { width: w, height: h, t, localT, duration }) {
        const activeCount = 1 + sampleCurve('easeOutCubic', clamp01(localT / 1.85)).value * 10.5;

        cam.applyAntiStaticMotion(localT, duration, {
          mode: 'panH',
          baseZoom: 1.03,
          panDistance: 52,
          direction: 1,
        });

        composeThreeLayers(ctx, w, h, cam, {
          t,
          bgParallax: 0.72,
          midParallax: 1.0,
          fgParallax: 1.22,
          background: (c) => drawElevenStudiesFan(c, w, h, t, { layer: 'bg', activeCount }),
          midground: (c) => drawElevenStudiesFan(c, w, h, t, { layer: 'mid', activeCount }),
          foreground: (c) => drawElevenStudiesFan(c, w, h, t, { layer: 'fg', activeCount }),
          secondaryLife: { mood: 'tension', intensity: 0.38, seed: 'a1_02' },
        });
      },
    },

    // =========================================================================
    // A1_03 — 00:55,00 – 01:00,40 (5,40 s | wide)
    // "A dúvida era básica: nós conseguimos gostar de passar alguns minutos apenas pensando?"
    // =========================================================================
    {
      id: 'A1_03_duvida_basica',
      label: 'A1.03 · Apenas pensando',
      framing: 'wide',
      start: 55.00,
      end: 60.40,
      transitionIn: { type: 'hardCut' },
      render(ctx, { width: w, height: h, t, localT, duration }) {
        const floorY = h * 0.73;
        const thinkWave = sampleCurve('easeOutQuad', clamp01((t - 57.40) / 1.4)).value;

        cam.applyAntiStaticMotion(localT, duration, {
          mode: 'pushIn',
          baseZoom: 1.0,
          zoomDelta: 0.11,
          baseX: -24,
          baseY: -6,
        });

        composeThreeLayers(ctx, w, h, cam, {
          t,
          bgParallax: 0.76,
          midParallax: 1.0,
          fgParallax: 1.24,
          background: (c) =>
            drawExperimentRoom(c, w, h, t, {
              layer: 'bg',
              showTimer: true,
              timerText: t >= 58.6 ? '06:00' : '15:00',
              timerActive: true,
              floorY,
            }),
          midground: (c) => {
            // Sem o botão ainda! Apenas a cadeira vazia -> voluntário sozinho pensando (coerente com a narrativa!)
            drawExperimentRoom(c, w, h, t, {
              layer: 'mid',
              showChair: true,
              showTable: false,
              chairX: w * 0.45,
              floorY,
            });
            // Ondas suaves de pensamento no ar vazio
            if (thinkWave > 0.02) {
              c.save();
              for (let i = 0; i < 3; i++) {
                const ph = (t * 0.35 + i * 0.33) % 1;
                const r = 42 + ph * 165;
                c.strokeStyle = `rgba(186, 214, 248, ${(0.32 * (1 - ph) * thinkWave).toFixed(3)})`;
                c.lineWidth = 2.4;
                c.setLineDash([10, 10]);
                c.beginPath();
                c.arc(w * 0.46, floorY - 252, r, 0, Math.PI * 2);
                c.stroke();
              }
              c.restore();
            }
            drawEditorialSubject(c, {
              x: w * 0.45,
              y: floorY,
              scale: 1.0,
              t,
              mode: 'seatedSide',
              expression: 'uneasy',
              fidgetFoot: 0.25,
              eyeTarget: Math.sin(t * 0.8) * 0.5,
              headTilt: -0.06 * thinkWave,
            });
          },
          foreground: (c) => drawExperimentRoom(c, w, h, t, { layer: 'fg', floorY, coneTightness: 0.2 }),
          secondaryLife: { mood: 'tension', intensity: 0.48, seed: 'a1_03' },
        });
      },
    },

    // =========================================================================
    // A1_04 — 01:00,40 – 01:06,70 (6,30 s | insert)
    // "Desde o primeiro teste, a resposta incomodou. Sozinhos por seis a quinze minutos,"
    // =========================================================================
    {
      id: 'A1_04_resposta_incomodou',
      label: 'A1.04 · 6 a 15 minutos (inquietação)',
      framing: 'insert',
      start: 60.40,
      end: 66.70,
      transitionIn: { type: 'hardCut' },
      render(ctx, { width: w, height: h, t, localT, duration }) {
        const minProgress = sampleCurve('easeInOutCubic', clamp01((t - 64.6) / 1.9)).value;
        const tapIntensity = 0.45 + 0.55 * clamp01((t - 62.6) / 1.6);

        cam.applyAntiStaticMotion(localT, duration, {
          mode: 'panH',
          baseZoom: 1.02,
          panDistance: 46,
          direction: 1,
        });

        composeThreeLayers(ctx, w, h, cam, {
          t,
          bgParallax: 0.74,
          midParallax: 1.0,
          fgParallax: 1.22,
          background: (c) => drawRestlessClockHandInsert(c, w, h, t, { layer: 'bg', minProgress, tapIntensity }),
          midground: (c) => drawRestlessClockHandInsert(c, w, h, t, { layer: 'mid', minProgress, tapIntensity }),
          foreground: (c) => drawRestlessClockHandInsert(c, w, h, t, { layer: 'fg', minProgress, tapIntensity }),
          secondaryLife: { mood: 'tension', intensity: 0.45, seed: 'a1_04' },
        });
      },
    },

    // =========================================================================
    // A1_05 — 01:06,70 – 01:12,40 (5,70 s | closeup — semi-perfil inquieto, sem rosto frontal!)
    // "muitos participantes acharam difícil se concentrar e disseram não ter gostado da experiência."
    // =========================================================================
    {
      id: 'A1_05_dificil_concentrar',
      label: 'A1.05 · Difícil se concentrar',
      framing: 'closeup',
      start: 66.70,
      end: 72.40,
      transitionIn: { type: 'hardCut' },
      render(ctx, { width: w, height: h, t, localT, duration }) {
        const turnU = sampleCurve('easeInOutCubic', clamp01(localT / duration)).value;

        cam.applyAntiStaticMotion(localT, duration, {
          mode: 'pullOut',
          baseZoom: 1.02,
          zoomDelta: 0.08,
        });
        cam.x += Math.sin(localT * 1.4) * 6;
        cam.y += Math.cos(localT * 1.1) * 4;

        composeThreeLayers(ctx, w, h, cam, {
          t,
          bgBlurPx: 10,
          bgParallax: 0.68,
          midParallax: 1.0,
          fgParallax: 1.22,
          background: (c) =>
            drawExperimentRoom(c, w, h, t, {
              layer: 'bg',
              showTimer: false,
              floorY: h * 0.78,
            }),
          midground: (c) => {
            // Espelhado para a esquerda (ângulo distinto de G11 e sem brilho vermelho, pois o botão ainda não entrou!)
            c.save();
            c.translate(w * 0.56, h * 0.44);
            c.scale(-1, 1);
            drawEditorialSubject(c, {
              x: 0,
              y: 0,
              scale: 1.24,
              t,
              mode: 'closeup',
              expression: 'uneasy',
              eyeTarget: -0.4 + 0.9 * Math.sin(localT * 1.3),
              redEyeGlint: 0,
              headTilt: 0.03 - 0.07 * turnU,
              turnProgress: 1 - turnU,
            });
            c.restore();
          },
          foreground: (c) => {
            const vig = c.createRadialGradient(w * 0.52, h * 0.42, w * 0.22, w * 0.5, h * 0.48, w * 0.68);
            vig.addColorStop(0, 'rgba(8, 11, 18, 0)');
            vig.addColorStop(1, 'rgba(8, 11, 18, 0.64)');
            c.fillStyle = vig;
            c.fillRect(-120, -80, w + 240, h + 160);
          },
          secondaryLife: { mood: 'tension', intensity: 0.50, seed: 'a1_05' },
        });
      },
    },

    // =========================================================================
    // A1_06 — 01:12,40 – 01:17,80 (5,40 s | medium)
    // "Os cientistas quiseram medir o tamanho desse incômodo. Foi aí que entrou o botão."
    // =========================================================================
    {
      id: 'A1_06_medir_incomodo',
      label: 'A1.06 · Entrou o botão',
      framing: 'medium',
      start: 72.40,
      end: 77.80,
      transitionIn: { type: 'hardCut' },
      render(ctx, { width: w, height: h, t, localT, duration }) {
        const buttonSlide = sampleCurve('easeOutExpo', clamp01((t - 75.85) / 1.15)).value;
        const spark = pulseAt(t, 77.06, 0.03, 0.28);

        cam.applyAntiStaticMotion(localT, duration, {
          mode: 'pushIn',
          baseZoom: 1.0,
          zoomDelta: 0.09,
          impactAt: 4.66, // 77.06s ("botão.")
          impactAmplitude: 5.5,
        });

        composeThreeLayers(ctx, w, h, cam, {
          t,
          bgParallax: 0.74,
          midParallax: 1.0,
          fgParallax: 1.24,
          background: (c) => drawDossierScaleAndButton(c, w, h, t, { layer: 'bg', buttonSlide, spark }),
          midground: (c) => drawDossierScaleAndButton(c, w, h, t, { layer: 'mid', buttonSlide, spark }),
          foreground: (c) => drawDossierScaleAndButton(c, w, h, t, { layer: 'fg', buttonSlide, spark }),
          secondaryLife: { mood: 'tension', intensity: 0.45, seed: 'a1_06' },
        });
      },
    },

    // =========================================================================
    // A1_07 — 01:17,80 – 01:24,10 (6,30 s | wide)
    // "Antes do teste, todos provaram um choque leve, e a equipe acompanhou os 42 voluntários..."
    // =========================================================================
    {
      id: 'A1_07_grade_42_voluntarios',
      label: 'A1.07 · Grade dos 42 voluntários',
      framing: 'wide',
      start: 77.80,
      end: 84.10,
      transitionIn: { type: 'hardCut' },
      render(ctx, { width: w, height: h, t, localT, duration }) {
        const revealProgress = sampleCurve('easeOutCubic', clamp01((localT - 0.15) / 4.4)).value;
        const shockWave = t >= 80.15 && t <= 81.45 ? (t - 80.15) / 1.30 : 0;

        cam.applyAntiStaticMotion(localT, duration, {
          mode: 'pullOut',
          baseZoom: 1.0,
          zoomDelta: 0.09,
        });

        composeThreeLayers(ctx, w, h, cam, {
          t,
          bgParallax: 0.80,
          midParallax: 1.0,
          fgParallax: 1.18,
          background: (c) => drawVolunteerGrid42(c, w, h, t, { layer: 'bg', revealProgress, shockWave }),
          midground: (c) => drawVolunteerGrid42(c, w, h, t, { layer: 'mid', revealProgress, shockWave }),
          foreground: (c) => drawVolunteerGrid42(c, w, h, t, { layer: 'fg', revealProgress, shockWave }),
          secondaryLife: { mood: 'tension', intensity: 0.40, seed: 'a1_07' },
        });
      },
    },

    // =========================================================================
    // A1_08 — 01:24,10 – 01:28,50 (4,40 s | insert)
    // "...que afirmaram que pagariam dinheiro para evitar outro igual. Quando a porta fechou,"
    // =========================================================================
    {
      id: 'A1_08_pagariam_e_porta',
      label: 'A1.08 · Evitar + porta fechando',
      framing: 'insert',
      start: 84.10,
      end: 88.50,
      transitionIn: { type: 'hardCut' },
      render(ctx, { width: w, height: h, t, localT, duration }) {
        const stampProgress = sampleCurve('easeOutExpo', clamp01((t - 84.55) / 0.60)).value;
        const doorShadowProgress = sampleCurve('easeInOutCubic', clamp01((t - 87.30) / 0.85)).value;

        cam.applyAntiStaticMotion(localT, duration, {
          mode: 'panH',
          baseZoom: 1.04,
          panDistance: 44,
          direction: -1,
          impactAt: 3.68, // 87.78s ("porta fechou")
          impactAmplitude: 7.0,
        });

        composeThreeLayers(ctx, w, h, cam, {
          t,
          bgParallax: 0.78,
          midParallax: 1.0,
          fgParallax: 1.22,
          background: (c) =>
            drawVolunteerGrid42(c, w, h, t, { layer: 'bg', revealProgress: 1, stampProgress, doorShadowProgress }),
          midground: (c) =>
            drawVolunteerGrid42(c, w, h, t, { layer: 'mid', revealProgress: 1, stampProgress, doorShadowProgress }),
          foreground: (c) =>
            drawVolunteerGrid42(c, w, h, t, { layer: 'fg', revealProgress: 1, stampProgress, doorShadowProgress }),
          secondaryLife: { mood: 'tension', intensity: 0.45, seed: 'a1_08' },
        });
      },
    },

    // =========================================================================
    // A1_09 — 01:28,50 – 01:32,45 (3,95 s | medium — PICO DE DADOS 67% / 25%!)
    // "67% dos homens e 25% das mulheres..."
    // =========================================================================
    {
      id: 'A1_09_barras_67_25',
      label: 'A1.09 · Gráfico 67% vs 25%',
      framing: 'medium',
      start: 88.50,
      end: 92.45,
      transitionIn: { type: 'hardCut' },
      render(ctx, { width: w, height: h, t, localT, duration }) {
        const menProgress = sampleCurve('easeOutExpo', clamp01((t - 88.74) / 0.95)).value;
        const womenProgress = sampleCurve('easeOutExpo', clamp01((t - 90.88) / 0.85)).value;

        cam.applyAntiStaticMotion(localT, duration, {
          mode: 'pushIn',
          baseZoom: 1.0,
          zoomDelta: 0.09,
          impactAt: [0.24, 2.38],
          impactAmplitude: 4.0,
        });

        composeThreeLayers(ctx, w, h, cam, {
          t,
          bgParallax: 0.78,
          midParallax: 1.0,
          fgParallax: 1.20,
          background: (c) => drawShockBarChart(c, w, h, t, { layer: 'bg', menProgress, womenProgress }),
          midground: (c) => drawShockBarChart(c, w, h, t, { layer: 'mid', menProgress, womenProgress }),
          foreground: (c) => drawShockBarChart(c, w, h, t, { layer: 'fg', menProgress, womenProgress }),
          secondaryLife: { mood: 'tension', intensity: 0.45, seed: 'a1_09' },
        });
      },
    },

    // =========================================================================
    // A1_10 — 01:32,45 – 01:35,75 (3,30 s | closeup)
    // "...deram pelo menos um choque em si mesmos."
    // =========================================================================
    {
      id: 'A1_10_choque_em_si_mesmos',
      label: 'A1.10 · 18 acenderam o choque',
      framing: 'closeup',
      start: 92.45,
      end: 95.75,
      transitionIn: { type: 'hardCut' },
      render(ctx, { width: w, height: h, t, localT, duration }) {
        const redHighlightProgress = sampleCurve('easeOutCubic', clamp01(localT / 1.55)).value;
        const sparkAt = pulseAt(t, 94.14, 0.03, 0.34);

        cam.applyAntiStaticMotion(localT, duration, {
          mode: 'panH',
          baseZoom: 1.12,
          panDistance: 48,
          direction: 1,
          impactAt: 1.69, // 94.14s ("choque")
          impactAmplitude: 6.5,
        });

        composeThreeLayers(ctx, w, h, cam, {
          t,
          bgParallax: 0.76,
          midParallax: 1.0,
          fgParallax: 1.22,
          background: (c) =>
            drawVolunteerGrid42(c, w, h, t, { layer: 'bg', revealProgress: 1, redHighlightProgress, sparkAt }),
          midground: (c) =>
            drawVolunteerGrid42(c, w, h, t, { layer: 'mid', revealProgress: 1, redHighlightProgress, sparkAt }),
          foreground: (c) =>
            drawVolunteerGrid42(c, w, h, t, { layer: 'fg', revealProgress: 1, redHighlightProgress, sparkAt }),
          secondaryLife: { mood: 'tension', intensity: 0.50, seed: 'a1_10' },
        });
      },
    },

    // =========================================================================
    // A1_11 — 01:35,75 – 01:38,65 (2,90 s | insert — OUTLIER 190x FORA DA ESCALA!)
    // "E o participante dos 190 choques..."
    // =========================================================================
    {
      id: 'A1_11_outlier_190x',
      label: 'A1.11 · Outlier 190x fora da escala',
      framing: 'insert',
      start: 95.75,
      end: 98.65,
      transitionIn: { type: 'hardCut' },
      render(ctx, { width: w, height: h, t, localT, duration }) {
        const revealOutlier = sampleCurve('easeOutExpo', clamp01((t - 96.75) / 0.45)).value;

        cam.applyAntiStaticMotion(localT, duration, {
          mode: 'panH',
          baseZoom: 1.05,
          panDistance: 64,
          direction: 1,
          impactAt: 1.35, // 97.10s ("190")
          impactAmplitude: 6.0,
        });

        composeThreeLayers(ctx, w, h, cam, {
          t,
          bgParallax: 0.78,
          midParallax: 1.0,
          fgParallax: 1.22,
          background: (c) => drawOutlier190Chart(c, w, h, t, { layer: 'bg', mode: 'peak', revealOutlier }),
          midground: (c) => drawOutlier190Chart(c, w, h, t, { layer: 'mid', mode: 'peak', revealOutlier }),
          foreground: (c) => drawOutlier190Chart(c, w, h, t, { layer: 'fg', mode: 'peak', revealOutlier }),
          secondaryLife: { mood: 'tension', intensity: 0.48, seed: 'a1_11' },
        });
      },
    },

    // =========================================================================
    // A1_12 — 01:38,65 – 01:41,60 (2,95 s | wide)
    // "...precisou sair da média para não distorcer os dados."
    // =========================================================================
    {
      id: 'A1_12_sair_da_media',
      label: 'A1.12 · Removido da média',
      framing: 'wide',
      start: 98.65,
      end: 101.60,
      transitionIn: { type: 'hardCut' },
      render(ctx, { width: w, height: h, t, localT, duration }) {
        const removeProgress = sampleCurve('easeInOutCubic', clamp01((t - 98.90) / 1.45)).value;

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
          background: (c) => drawOutlier190Chart(c, w, h, t, { layer: 'bg', mode: 'remove', revealOutlier: 1, removeProgress }),
          midground: (c) => drawOutlier190Chart(c, w, h, t, { layer: 'mid', mode: 'remove', revealOutlier: 1, removeProgress }),
          foreground: (c) => drawOutlier190Chart(c, w, h, t, { layer: 'fg', mode: 'remove', revealOutlier: 1, removeProgress }),
          secondaryLife: { mood: 'tension', intensity: 0.42, seed: 'a1_12' },
        });
      },
    },

    // =========================================================================
    // A1_13 — 01:41,60 – 01:46,45 (4,85 s | medium)
    // "Se você acha que isso só aconteceu com universitários presos em um laboratório frio,"
    // =========================================================================
    {
      id: 'A1_13_laboratorio_frio',
      label: 'A1.13 · Laboratório frio (campus)',
      framing: 'medium',
      start: 101.60,
      end: 106.45,
      transitionIn: { type: 'hardCut' },
      render(ctx, { width: w, height: h, t, localT, duration }) {
        cam.applyAntiStaticMotion(localT, duration, {
          mode: 'panH',
          baseZoom: 1.04,
          panDistance: 60,
          direction: 1,
        });

        composeThreeLayers(ctx, w, h, cam, {
          t,
          bgParallax: 0.70,
          midParallax: 1.0,
          fgParallax: 1.28,
          background: (c) => drawLabObservationGlass(c, w, h, t, { layer: 'bg' }),
          midground: (c) => drawLabObservationGlass(c, w, h, t, { layer: 'mid' }),
          foreground: (c) => drawLabObservationGlass(c, w, h, t, { layer: 'fg' }),
          secondaryLife: { mood: 'tension', intensity: 0.52, seed: 'a1_13' },
        });
      },
    },

    // =========================================================================
    // A1_14 — 01:46,45 – 01:48,75 (2,30 s | closeup)
    // "os cientistas pensaram o mesmo."
    // =========================================================================
    {
      id: 'A1_14_cientistas_pensaram',
      label: 'A1.14 · Troca de protocolo',
      framing: 'closeup',
      start: 106.45,
      end: 108.75,
      transitionIn: { type: 'hardCut' },
      render(ctx, { width: w, height: h, t, localT, duration }) {
        const swapProgress = sampleCurve('easeOutCubic', clamp01((localT - 0.12) / 1.25)).value;

        cam.applyAntiStaticMotion(localT, duration, {
          mode: 'pushIn',
          baseZoom: 1.02,
          zoomDelta: 0.08,
        });

        composeThreeLayers(ctx, w, h, cam, {
          t,
          bgParallax: 0.78,
          midParallax: 1.0,
          fgParallax: 1.20,
          background: (c) => drawResearcherFolderSwitch(c, w, h, t, { layer: 'bg', swapProgress }),
          midground: (c) => drawResearcherFolderSwitch(c, w, h, t, { layer: 'mid', swapProgress }),
          foreground: (c) => drawResearcherFolderSwitch(c, w, h, t, { layer: 'fg', swapProgress }),
          secondaryLife: { mood: 'interior', intensity: 0.36, seed: 'a1_14' },
        });
      },
    },

    // =========================================================================
    // A1_15 — 01:48,75 – 01:51,60 (2,85 s | wide — RE-HOOK 1!)
    // "E o teste seguinte destruiu essa desculpa." (108,86 – 111,28 s)
    // =========================================================================
    {
      id: 'A1_15_rehook1_destruiu',
      label: 'A1.15 · Re-hook 1 (destruiu)',
      framing: 'wide',
      start: 108.75,
      end: 111.60,
      transitionIn: { type: 'hardCut' },
      render(ctx, { width: w, height: h, t, localT, duration }) {
        // Ruptura limpa da parede fria do laboratório exatamente em "destruiu" (109,80 s)
        const splitProgress = sampleCurve('easeOutExpo', clamp01((t - 109.76) / 0.95)).value;

        cam.applyAntiStaticMotion(localT, duration, {
          mode: 'pushIn',
          baseZoom: 1.0,
          zoomDelta: 0.13,
          impactAt: 1.05, // 109.80s ("destruiu")
          impactAmplitude: 9.0,
        });

        composeThreeLayers(ctx, w, h, cam, {
          t,
          bgParallax: 0.76,
          midParallax: 1.0,
          fgParallax: 1.24,
          background: (c) => drawRehook1LabBreak(c, w, h, t, { layer: 'bg', splitProgress }),
          midground: (c) => drawRehook1LabBreak(c, w, h, t, { layer: 'mid', splitProgress }),
          foreground: (c) => drawRehook1LabBreak(c, w, h, t, { layer: 'fg', splitProgress }),
          secondaryLife: { mood: 'tension', intensity: 0.50, seed: 'a1_15' },
        });
      },
    },
  ];
}
