/**
 * projects/experimento-botao-choque-silencio/storyboard.js
 * Orquestrador modular do VL-01 (16:9 · 1280x720 lógico / 1920x1080 final).
 * Blocos ativos:
 *   - Bloco 0: Gancho (00:00,00 – 00:44,50) — APROVADO e intacto
 *   - Bloco 1: Ato 1  (00:44,50 – 01:51,60) — APROVADO e intacto
 *   - Bloco 2: Ato 2A (01:51,60 – 02:59,40) — APROVADO e intacto
 *   - Bloco 3: Ato 2B (02:59,40 – 04:16,40) — APROVADO e intacto
 *   - Bloco 4: Ato 2C (04:16,40 – 05:24,40) — APROVADO e intacto
 *   - Bloco 5: Ato 3  (05:24,40 – 06:20,10) — Em revisão
 */

import { buildGanchoScenes } from './blocks/00_gancho.js';
import { buildAto1Scenes } from './blocks/01_ato1.js';
import { buildAto2AScenes } from './blocks/02_ato2a.js';
import { buildAto2BScenes } from './blocks/03_ato2b.js';
import { buildAto2CScenes } from './blocks/04_ato2c.js';
import { buildAto3Scenes } from './blocks/05_ato3.js';

export async function createStoryboard({ width = 1280, height = 720, fps = 30, timestamps = null } = {}) {
  const scenes = [
    ...buildGanchoScenes({ width, height, fps, timestamps }),
    ...buildAto1Scenes({ width, height, fps, timestamps }),
    ...buildAto2AScenes({ width, height, fps, timestamps }),
    ...buildAto2BScenes({ width, height, fps, timestamps }),
    ...buildAto2CScenes({ width, height, fps, timestamps }),
    ...buildAto3Scenes({ width, height, fps, timestamps }),
  ];

  const duration = scenes.length > 0 ? scenes[scenes.length - 1].end : 380.1;

  return {
    title: 'VL-01 · Gancho + Ato 1 + Ato 2A + Ato 2B + Ato 2C + Ato 3 (16:9)',
    logicalWidth: 1280,
    logicalHeight: 720,
    fps,
    duration,
    autoSubtitles: true,
    subtitleStyle: {
      mode: 'longform',
      yRatio: 0.89,
      fontSizeRatio: 0.0245,
      boxColor: 'rgba(10, 14, 22, 0.74)',
      baseColor: '#F7F9FC',
    },
    scenes,
  };
}
