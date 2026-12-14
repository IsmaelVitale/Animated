/**
 * library/environments/tower-cutaway.js
 * Prédio em corte transversal multi-andar (fiel a ex 3 — ex3_k1_tower.png):
 * - Suporta scrollY para pan vertical contínuo entre andares
 * - Céu azul com nuvens flutuantes, numeração circular em cada andar,
 *   janelas, luminárias, móveis e transição de andares ricos -> escuros.
 */

import { resolveEntityTime } from '../../engine/core/timeline.js';
import { drawLampCone, roundRectPath } from '../../engine/postfx/masks-and-lights.js';

const OUTLINE = '#262930';

export function drawTowerCutaway(ctx, width, height, t, opts = {}) {
  const {
    timeScale = 1.0,
    scrollY = 0, // positivo = câmera sobe para andares mais altos
    topFloor = 43,
    floorHeight = 250,
    towerWidthRatio = 0.64,
  } = opts;

  const { localTime } = resolveEntityTime(t, timeScale);
  const towerW = width * towerWidthRatio;
  const towerX = (width - towerW) * 0.5;

  ctx.save();
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  // Céu azul-claro
  const sky = ctx.createLinearGradient(0, 0, 0, height);
  sky.addColorStop(0, '#6CA9E0');
  sky.addColorStop(1, '#A9D2F2');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, width, height);

  // Nuvens externas com leve paralaxe vertical
  const drift = Math.sin(localTime * 0.5) * 16;
  const cloudSpots = [
    [60 + drift, 170, 1.1],
    [width - 55 - drift, 320, 1.25],
    [40 + drift * 0.7, 680, 1.0],
    [width - 45 - drift * 0.8, 920, 1.15],
  ];
  ctx.fillStyle = 'rgba(255, 255, 255, 0.92)';
  for (const [cx, cy, sc] of cloudSpots) {
    const wy = ((cy + scrollY * 0.25) % (height + 260) + (height + 260)) % (height + 260) - 130;
    ctx.save();
    ctx.translate(cx, wy);
    ctx.scale(sc, sc);
    ctx.beginPath();
    ctx.arc(-36, 12, 34, 0, Math.PI * 2);
    ctx.arc(0, -10, 44, 0, Math.PI * 2);
    ctx.arc(38, 12, 32, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // Estrutura principal do prédio
  const firstVisibleIdx = Math.floor(-scrollY / floorHeight) - 1;
  const visibleCount = Math.ceil(height / floorHeight) + 3;

  const wallPalettes = ['#ECEAE2', '#F0ECD9', '#E2EEE8', '#EAE2EE', '#EEEAD9', '#8E8475'];

  for (let i = 0; i < visibleCount; i++) {
    const idx = firstVisibleIdx + i;
    const floorNum = topFloor - idx;
    const fy = idx * floorHeight + scrollY;
    const isPoor = floorNum <= 37;

    // Parede do andar
    ctx.fillStyle = isPoor ? '#8D8272' : wallPalettes[Math.abs(floorNum) % (wallPalettes.length - 1)];
    ctx.fillRect(towerX, fy, towerW, floorHeight);

    // Listras sutis de papel de parede
    ctx.fillStyle = isPoor ? 'rgba(0,0,0,0.05)' : 'rgba(255,255,255,0.28)';
    for (let sx = towerX + 12; sx < towerX + towerW; sx += 26) {
      ctx.fillRect(sx, fy, 11, floorHeight);
    }

    // Laje (teto/piso)
    ctx.fillStyle = isPoor ? '#5E564C' : '#BDB6AA';
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 3;
    ctx.fillRect(towerX, fy, towerW, 14);
    ctx.strokeRect(towerX, fy, towerW, 14);

    // Janela (andares acima do 37) ou rachaduras (andar escuro)
    if (!isPoor) {
      const wx = floorNum % 2 === 0 ? towerX + towerW * 0.34 : towerX + towerW * 0.62;
      const wy = fy + 48;
      ctx.fillStyle = '#9ED0F5';
      ctx.fillRect(wx, wy, 104, 86);
      ctx.strokeRect(wx, wy, 104, 86);
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(wx + 52, wy + 2);
      ctx.lineTo(wx + 52, wy + 84);
      ctx.moveTo(wx + 2, wy + 43);
      ctx.lineTo(wx + 102, wy + 43);
      ctx.stroke();

      // Quadro gráfico decorativo alternado
      const qx = floorNum % 2 === 0 ? towerX + towerW * 0.66 : towerX + towerW * 0.25;
      ctx.fillStyle = '#FFFFFF';
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 2.6;
      ctx.fillRect(qx, fy + 58, 76, 52);
      ctx.strokeRect(qx, fy + 58, 76, 52);
      ctx.strokeStyle = '#38A86C';
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.moveTo(qx + 10, fy + 98);
      ctx.lineTo(qx + 34, fy + 82);
      ctx.lineTo(qx + 50, fy + 88);
      ctx.lineTo(qx + 66, fy + 68);
      ctx.stroke();
    } else {
      // Rachaduras na parede e cone fraco de luz
      ctx.strokeStyle = 'rgba(38,41,48,0.45)';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(towerX + 110, fy + 32);
      ctx.lineTo(towerX + 120, fy + 56);
      ctx.lineTo(towerX + 112, fy + 76);
      ctx.stroke();
      drawLampCone(ctx, towerX + towerW * 0.5, fy + 26, { topRadius: 10, bottomWidth: 165, length: floorHeight - 28, alpha: 0.2 });
    }

    // Luminária central no teto
    ctx.fillStyle = '#D9DCE2';
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.arc(towerX + towerW * 0.5, fy + 26, 13, Math.PI, 0);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Mesa de escritório simples
    ctx.fillStyle = '#9D7148';
    ctx.fillRect(towerX + towerW - 118, fy + floorHeight - 66, 86, 66);
    ctx.strokeRect(towerX + towerW - 118, fy + floorHeight - 66, 86, 66);

    // Badge circular com número do andar
    const bx = towerX + 38;
    const by = fy + 44;
    ctx.beginPath();
    ctx.arc(bx, by, 21, 0, Math.PI * 2);
    ctx.fillStyle = isPoor ? '#9E9484' : '#FFF8DB';
    ctx.fill();
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 2.8;
    ctx.stroke();

    ctx.fillStyle = OUTLINE;
    ctx.font = '800 18px "Montserrat", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(String(floorNum), bx, by + 1);
  }

  // Paredes laterais externas da torre
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 4;
  ctx.strokeRect(towerX, -10, towerW, height + 20);

  ctx.restore();
}
