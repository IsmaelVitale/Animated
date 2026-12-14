/**
 * library/environments/kitchen-terror.js
 * Mundo Novo 2 — Casa 118: Cozinha, Porta da Frente, Top-Down Interno & Modo Blackout
 * (Planos P08–P09, P13–P25, P27–P28, P33–P41)
 *
 * - 3 camadas reais (`layer: 'all' | 'bg' | 'mid' | 'fg'`) + `t` contínuo
 * - Props narrativos integrados à arquitetura: relógio (`17:30`/`06:45`/`06:49`/`06:50`),
 *   calendário ultracurto (`QUI`/`SEX`), gancho da chave reserva (`hasKey: true|false`),
 *   cortina animável (`curtainProgress: 0..1`), mesa com toalha xadrez + chaves + celular.
 */

import { roundRectPath } from '../../engine/postfx/masks-and-lights.js';

const OUTLINE = '#262930';

function drawWallClock(ctx, x, y, r, clockTime, t) {
  ctx.save();
  ctx.fillStyle = '#F2ECE1';
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Aro interno sutil
  ctx.strokeStyle = 'rgba(38, 41, 48, 0.2)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(x, y, r - 6, 0, Math.PI * 2);
  ctx.stroke();

  // Marcadores das horas
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 2.4;
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2 - Math.PI / 2;
    const r0 = i % 3 === 0 ? r - 13 : r - 9;
    ctx.beginPath();
    ctx.moveTo(x + Math.cos(a) * r0, y + Math.sin(a) * r0);
    ctx.lineTo(x + Math.cos(a) * (r - 4), y + Math.sin(a) * (r - 4));
    ctx.stroke();
  }

  const [hhStr, mmStr] = String(clockTime || '06:45').split(':');
  const hh = (Number(hhStr) || 6) % 12;
  const mm = Number(mmStr) || 45;
  const hAng = ((hh + mm / 60) / 12) * Math.PI * 2 - Math.PI / 2;
  const mAng = (mm / 60) * Math.PI * 2 - Math.PI / 2;
  const sAng = ((Math.floor(t) % 60) / 60) * Math.PI * 2 - Math.PI / 2;

  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(x + Math.cos(hAng) * (r * 0.48), y + Math.sin(hAng) * (r * 0.48));
  ctx.stroke();

  ctx.lineWidth = 2.8;
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(x + Math.cos(mAng) * (r * 0.72), y + Math.sin(mAng) * (r * 0.72));
  ctx.stroke();

  ctx.strokeStyle = '#C93A3A';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(x + Math.cos(sAng) * (r * 0.76), y + Math.sin(sAng) * (r * 0.76));
  ctx.stroke();

  ctx.fillStyle = OUTLINE;
  ctx.beginPath();
  ctx.arc(x, y, 3.8, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawWallCalendar(ctx, x, y, dayLabel = 'SEX') {
  ctx.save();
  ctx.fillStyle = '#F3EEE3';
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 3;
  roundRectPath(ctx, x, y, 64, 72, 6);
  ctx.fill();
  ctx.stroke();

  // Topo vermelho
  ctx.fillStyle = '#B8443C';
  roundRectPath(ctx, x, y, 64, 22, 6);
  ctx.fill();
  ctx.stroke();

  // Código ultracurto integrado ao calendário
  ctx.fillStyle = OUTLINE;
  ctx.font = '800 22px "Montserrat", system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(dayLabel, x + 32, y + 48);
  ctx.restore();
}

function drawKeyHookSmall(ctx, x, y, hasKey, t) {
  ctx.save();
  ctx.fillStyle = '#6E533E';
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 2.8;
  roundRectPath(ctx, x - 18, y - 12, 36, 26, 5);
  ctx.fill();
  ctx.stroke();

  ctx.strokeStyle = '#CBD3DE';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(x, y - 1);
  ctx.lineTo(x, y + 8);
  ctx.arc(x + 3, y + 8, 3, Math.PI, 0, true);
  ctx.stroke();

  if (hasKey) {
    const sway = Math.sin(t * 2.1) * 0.04;
    ctx.save();
    ctx.translate(x + 2, y + 10);
    ctx.rotate(sway);
    ctx.fillStyle = '#DCE4EE';
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.arc(0, 6, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillRect(-2, 11, 4, 17);
    ctx.strokeRect(-2, 11, 4, 17);
    ctx.fillRect(2, 20, 4, 3);
    ctx.fillRect(2, 25, 5, 3);
    ctx.restore();
  }
  ctx.restore();
}

function drawKitchenBg(ctx, width, height, t, opts) {
  const {
    daylight = 'cloudy', // 'warm' | 'cloudy' | 'dim'
    clockTime = '06:45',
    dayLabel = 'SEX',
    hasKey = false,
    curtainProgress = 0.0, // 0 = aberta, 1 = totalmente fechada
    backDoorOpen = 0.0,
  } = opts;

  const counterY = height * 0.62;
  const tileTopY = height * 0.36;

  ctx.save();
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  // Parede superior terrosa dessaturada
  const wallTop = daylight === 'warm' ? '#DDD1BC' : daylight === 'dim' ? '#8E8B85' : '#C5BEB0';
  ctx.fillStyle = wallTop;
  ctx.fillRect(0, 0, width, tileTopY);

  // Textura sutil de reboco (faixas verticais suaves)
  ctx.fillStyle = 'rgba(255,255,255,0.08)';
  for (let sx = 0; sx < width; sx += 46) {
    ctx.fillRect(sx, 0, 16, tileTopY);
  }

  // Azulejos da cozinha (meio da parede)
  const tileBase = daylight === 'warm' ? '#DCE6E2' : daylight === 'dim' ? '#7E8A8C' : '#BAC7C6';
  ctx.fillStyle = tileBase;
  ctx.fillRect(0, tileTopY, width, counterY - tileTopY + 140);

  ctx.strokeStyle = 'rgba(38, 41, 48, 0.16)';
  ctx.lineWidth = 2;
  const ts = 48;
  for (let gx = 0; gx <= width; gx += ts) {
    ctx.beginPath();
    ctx.moveTo(gx, tileTopY);
    ctx.lineTo(gx, counterY + 140);
    ctx.stroke();
  }
  for (let gy = tileTopY; gy <= counterY + 140; gy += ts) {
    ctx.beginPath();
    ctx.moveTo(0, gy);
    ctx.lineTo(width, gy);
    ctx.stroke();
  }

  // Friso divisório da parede
  ctx.fillStyle = '#9E978B';
  ctx.fillRect(0, tileTopY - 6, width, 10);
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(0, tileTopY - 6);
  ctx.lineTo(width, tileTopY - 6);
  ctx.moveTo(0, tileTopY + 4);
  ctx.lineTo(width, tileTopY + 4);
  ctx.stroke();

  // ---- JANELA CENTRAL PRO QUINTAL ----
  const wx = 196;
  const wy = 236;
  const ww = 290;
  const wh = 250;

  const sky = ctx.createLinearGradient(wx, wy, wx, wy + wh);
  if (daylight === 'warm') {
    sky.addColorStop(0, '#96C9E0');
    sky.addColorStop(1, '#E6DEC4');
  } else if (daylight === 'dim') {
    sky.addColorStop(0, '#2B3A57');
    sky.addColorStop(1, '#4C5B73');
  } else {
    sky.addColorStop(0, '#8FA2B4');
    sky.addColorStop(1, '#C5CDD4');
  }
  ctx.fillStyle = sky;
  ctx.fillRect(wx, wy, ww, wh);

  // Nuvem lenta + topo de muro e arbusto no quintal lá fora
  const drift = Math.sin(t * 0.45) * 14;
  ctx.fillStyle = daylight === 'dim' ? 'rgba(130, 148, 178, 0.25)' : 'rgba(244, 246, 248, 0.72)';
  ctx.beginPath();
  ctx.ellipse(wx + 95 + drift, wy + 72, 52, 20, 0, 0, Math.PI * 2);
  ctx.ellipse(wx + 128 + drift, wy + 64, 34, 18, 0, 0, Math.PI * 2);
  ctx.fill();

  // Muro e folhagem orgânica ao vento (zero bolinha infantil)
  const leafSway = Math.sin(t * 1.9) * 5;
  ctx.fillStyle = daylight === 'dim' ? '#2D413B' : '#587857';
  ctx.beginPath();
  ctx.moveTo(wx, wy + wh);
  ctx.lineTo(wx, wy + wh - 76);
  ctx.quadraticCurveTo(wx + 75 + leafSway, wy + wh - 118, wx + 150, wy + wh - 80);
  ctx.quadraticCurveTo(wx + 220 - leafSway, wy + wh - 108, wx + ww, wy + wh - 72);
  ctx.lineTo(wx + ww, wy + wh);
  ctx.closePath();
  ctx.fill();

  // Moldura da janela
  ctx.strokeStyle = '#ECE7DC';
  ctx.lineWidth = 10;
  ctx.strokeRect(wx + 5, wy + 5, ww - 10, wh - 10);
  ctx.beginPath();
  ctx.moveTo(wx + ww * 0.5, wy);
  ctx.lineTo(wx + ww * 0.5, wy + wh);
  ctx.moveTo(wx, wy + wh * 0.52);
  ctx.lineTo(wx + ww, wy + wh * 0.52);
  ctx.stroke();

  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 3.5;
  ctx.strokeRect(wx, wy, ww, wh);

  // Cortinas (animam de 0 aberta até 1 totalmente fechada cobrindo a janela)
  const cp = Math.max(0, Math.min(1, curtainProgress));
  const panelW = 54 + cp * (ww * 0.5 - 48);
  const breeze = (1 - cp) * Math.sin(t * 1.7) * 5;

  ctx.fillStyle = daylight === 'dim' ? '#5E5148' : '#9E8571';
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 3.2;
  // Cortina esquerda
  ctx.beginPath();
  ctx.moveTo(wx - 16, wy - 12);
  ctx.lineTo(wx - 16 + panelW, wy - 12);
  ctx.quadraticCurveTo(wx - 16 + panelW + breeze, wy + wh * 0.5, wx - 16 + panelW, wy + wh + 18);
  ctx.lineTo(wx - 16, wy + wh + 18);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Cortina direita
  ctx.beginPath();
  ctx.moveTo(wx + ww + 16, wy - 12);
  ctx.lineTo(wx + ww + 16 - panelW, wy - 12);
  ctx.quadraticCurveTo(wx + ww + 16 - panelW - breeze, wy + wh * 0.5, wx + ww + 16 - panelW, wy + wh + 18);
  ctx.lineTo(wx + ww + 16, wy + wh + 18);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Varão da cortina
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 6.5;
  ctx.beginPath();
  ctx.moveTo(wx - 28, wy - 14);
  ctx.lineTo(wx + ww + 28, wy - 14);
  ctx.stroke();

  // Relógio de parede (à esquerda da janela) + Calendário ultracurto
  drawWallClock(ctx, 96, 275, 46, clockTime, t);
  drawWallCalendar(ctx, 64, 354, dayLabel);

  // Porta dos fundos à direita + gancho da chave reserva ao lado
  const dx = 562;
  const dy = 262;
  const dw = 136;
  const dh = 468;
  // Vão escuro ou azul-frio atrás se aberta
  ctx.fillStyle = backDoorOpen > 0.05 ? '#1B2842' : '#232833';
  ctx.fillRect(dx, dy, dw, dh);
  // Folha da porta (encolhe em perspectiva se abrindo)
  const leafW = Math.max(22, dw * (1 - backDoorOpen * 0.72));
  ctx.fillStyle = '#6A5342';
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 3.8;
  ctx.fillRect(dx, dy, leafW, dh);
  ctx.strokeRect(dx, dy, leafW, dh);
  if (leafW > 55) {
    ctx.fillStyle = '#99ADB8';
    ctx.fillRect(dx + 18, dy + 28, leafW - 36, 132);
    ctx.strokeRect(dx + 18, dy + 28, leafW - 36, 132);
    ctx.fillStyle = '#C9B37D';
    ctx.beginPath();
    ctx.arc(dx + leafW - 18, dy + 235, 6.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }
  ctx.strokeRect(dx, dy, dw, dh);

  // Gancho da chave reserva (pista: com chave em P08, VAZIO a partir de P13!)
  drawKeyHookSmall(ctx, 526, 405, hasKey, t);

  // Bancada da pia e armários sob a janela
  ctx.fillStyle = '#80644E';
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 3.5;
  ctx.fillRect(0, counterY, 548, 220);
  ctx.strokeRect(0, counterY, 548, 220);
  // Tampo de pedra cinza
  ctx.fillStyle = '#A8A59E';
  ctx.fillRect(0, counterY - 16, 554, 22);
  ctx.strokeRect(0, counterY - 16, 554, 22);

  // Portas dos armários
  ctx.strokeStyle = 'rgba(38,41,48,0.45)';
  ctx.lineWidth = 2.6;
  for (let ax = 24; ax <= 420; ax += 128) {
    ctx.strokeRect(ax, counterY + 24, 108, 135);
    ctx.fillStyle = '#D5CFC2';
    ctx.beginPath();
    ctx.arc(ax + 92, counterY + 90, 4.5, 0, Math.PI * 2);
    ctx.fill();
  }

  // Chaleira sobre a bancada + vapor vivo
  const kx = 128;
  const ky = counterY - 16;
  ctx.fillStyle = '#B8C2CC';
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(kx - 28, ky);
  ctx.lineTo(kx - 20, ky - 44);
  ctx.lineTo(kx + 20, ky - 44);
  ctx.lineTo(kx + 28, ky);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(kx, ky - 44, 16, Math.PI, 0);
  ctx.stroke();

  // Vapor suave contínuo
  ctx.strokeStyle = 'rgba(240, 244, 248, 0.42)';
  ctx.lineWidth = 2.6;
  for (let s = 0; s < 2; s++) {
    const phase = (t * 0.9 + s * 0.5) % 1;
    const sy = ky - 56 - phase * 42;
    ctx.globalAlpha = (1 - phase) * 0.55;
    ctx.beginPath();
    ctx.moveTo(kx - 6 + s * 12, sy + 14);
    ctx.quadraticCurveTo(kx - 14 + s * 12 + Math.sin(t * 3 + s) * 6, sy + 6, kx - 4 + s * 12, sy - 6);
    ctx.stroke();
  }
  ctx.globalAlpha = 1;

  // Piso de cerâmica/madeira
  const floorY = height * 0.72;
  ctx.fillStyle = daylight === 'dim' ? '#524942' : '#968775';
  ctx.fillRect(0, floorY, width, height - floorY);
  ctx.strokeStyle = 'rgba(38, 41, 48, 0.22)';
  ctx.lineWidth = 2;
  for (let fy = floorY + 42; fy < height; fy += 54) {
    ctx.beginPath();
    ctx.moveTo(0, fy);
    ctx.lineTo(width, fy);
    ctx.stroke();
  }
  ctx.restore();
}

function drawKitchenMid(ctx, width, height, t, opts) {
  const {
    showTable = true,
    showTableKeys = false,
    showPhone = false,
    phoneGlow = false,
    showSuitcase = false,
    suitcaseFallen = false,
  } = opts;

  ctx.save();
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  // Mala de viagem encostada ou caída (P13, P17, P33)
  if (showSuitcase) {
    ctx.save();
    ctx.translate(104, height * 0.78);
    if (suitcaseFallen) ctx.rotate(-1.35);
    ctx.fillStyle = '#4B5568';
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 3.5;
    roundRectPath(ctx, -38, -96, 76, 96, 12);
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = '#2B313F';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(-14, -96);
    ctx.lineTo(-14, -124);
    ctx.lineTo(14, -124);
    ctx.lineTo(14, -96);
    ctx.stroke();
    ctx.restore();
  }

  // Mesa de cozinha em primeiro/médio plano com toalha xadrez estilo ex 5
  if (showTable) {
    const ty = height * 0.76;
    const th = 220;

    // Pernas de madeira
    ctx.fillStyle = '#5E4432';
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 3.5;
    ctx.fillRect(68, ty + 100, 26, 200);
    ctx.strokeRect(68, ty + 100, 26, 200);
    ctx.fillRect(width - 94, ty + 100, 26, 200);
    ctx.strokeRect(width - 94, ty + 100, 26, 200);

    // Toalha xadrez (usando clip + re-traço seguro do contorno!)
    const traceCloth = () => roundRectPath(ctx, 18, ty, width - 36, th, 14);
    ctx.save();
    traceCloth();
    ctx.fillStyle = '#EDE4D5';
    ctx.fill();
    ctx.clip();

    ctx.fillStyle = 'rgba(182, 86, 74, 0.34)';
    for (let x = 18; x < width; x += 52) {
      ctx.fillRect(x, ty, 26, th);
    }
    ctx.fillStyle = 'rgba(182, 86, 74, 0.28)';
    for (let y = ty; y < ty + th; y += 52) {
      ctx.fillRect(18, y, width - 36, 26);
    }
    ctx.restore();

    // Re-traça contorno externo após restore (higiene Canvas 2D)
    traceCloth();
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 4;
    ctx.stroke();

    // Borda superior do tampo
    ctx.strokeStyle = 'rgba(38, 41, 48, 0.25)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(22, ty + 52);
    ctx.lineTo(width - 22, ty + 52);
    ctx.stroke();

    // Xícara azul na mesa
    ctx.fillStyle = '#4B6F94';
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 3;
    roundRectPath(ctx, 132, ty - 26, 42, 34, 8);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(174, ty - 10, 9, -Math.PI * 0.5, Math.PI * 0.5);
    ctx.stroke();

    // Molho de chaves jogado na mesa (pista do desfecho!)
    if (showTableKeys) {
      ctx.save();
      ctx.translate(392, ty + 14);
      ctx.fillStyle = '#D8E0EA';
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 2.8;
      ctx.beginPath();
      ctx.arc(0, 0, 11, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = '#CFD8E4';
      ctx.save();
      ctx.rotate(0.42);
      roundRectPath(ctx, 8, -4, 34, 8, 3);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
      ctx.save();
      ctx.rotate(-0.35);
      roundRectPath(ctx, 8, -3, 28, 7, 3);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
      ctx.restore();
    }

    // Celular sobre a mesa (P20–P21)
    if (showPhone) {
      ctx.save();
      ctx.translate(514, ty + 10);
      ctx.fillStyle = '#1E232D';
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 3;
      roundRectPath(ctx, -28, -14, 56, 30, 6);
      ctx.fill();
      ctx.stroke();
      if (phoneGlow) {
        const pulse = 0.8 + 0.2 * Math.sin(t * 5);
        ctx.fillStyle = `rgba(155, 205, 245, ${pulse.toFixed(3)})`;
        ctx.fillRect(-22, -10, 44, 22);
      }
      ctx.restore();
    }
  }
  ctx.restore();
}

function drawKitchenFg(ctx, width, height, t, opts) {
  const { lampOn = true } = opts;
  ctx.save();
  // Cúpula da luminária no alto
  ctx.fillStyle = '#333A48';
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.moveTo(width * 0.5 - 12, 0);
  ctx.lineTo(width * 0.5 + 12, 0);
  ctx.lineTo(width * 0.5 + 48, 56);
  ctx.lineTo(width * 0.5 - 48, 56);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  if (lampOn) {
    const beam = ctx.createLinearGradient(width * 0.5, 56, width * 0.5, height * 0.72);
    beam.addColorStop(0, 'rgba(255, 244, 212, 0.14)');
    beam.addColorStop(1, 'rgba(255, 244, 212, 0)');
    ctx.fillStyle = beam;
    ctx.beginPath();
    ctx.moveTo(width * 0.5 - 44, 56);
    ctx.lineTo(width * 0.5 + 44, 56);
    ctx.lineTo(width * 0.5 + 260, height * 0.76);
    ctx.lineTo(width * 0.5 - 260, height * 0.76);
    ctx.closePath();
    ctx.fill();
  }

  // Partículas sutis em suspensão
  ctx.fillStyle = 'rgba(240, 238, 228, 0.26)';
  for (let i = 0; i < 10; i++) {
    const px = 90 + ((i * 67 + Math.sin(t * 0.5 + i) * 24) % (width - 180));
    const py = 160 + ((i * 93 + t * 10) % 620);
    ctx.beginPath();
    ctx.arc(px, py, 1.8 + (i % 2) * 0.7, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawFrontDoorScene(ctx, width, height, t, opts) {
  const { layer = 'all', locked = true, keyInLock = false } = opts;
  const floorY = height * 0.74;

  if (layer === 'all' || layer === 'bg') {
    ctx.save();
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    // Parede listrada da sala de entrada
    ctx.fillStyle = '#B8B0A0';
    ctx.fillRect(0, 0, width, floorY);
    ctx.fillStyle = 'rgba(255,255,255,0.12)';
    for (let x = 0; x < width; x += 48) ctx.fillRect(x, 0, 18, floorY);

    // Piso de tábuas de madeira
    ctx.fillStyle = '#735B47';
    ctx.fillRect(0, floorY, width, height - floorY);
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.moveTo(0, floorY);
    ctx.lineTo(width, floorY);
    ctx.stroke();

    // Porta principal de madeira escura (lado direito-centro)
    const dx = 372;
    const dy = 212;
    const dw = 248;
    const dh = floorY - dy;
    ctx.fillStyle = '#4E392C';
    ctx.fillRect(dx, dy, dw, dh);
    ctx.strokeRect(dx, dy, dw, dh);

    // Batente
    ctx.strokeStyle = '#38281F';
    ctx.lineWidth = 10;
    ctx.strokeRect(dx - 5, dy - 5, dw + 10, dh + 5);
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 3.5;
    ctx.strokeRect(dx - 10, dy - 10, dw + 20, dh + 10);

    // Almofadas da porta
    ctx.strokeStyle = 'rgba(24, 16, 12, 0.5)';
    ctx.lineWidth = 3.5;
    ctx.strokeRect(dx + 30, dy + 42, dw - 60, 210);
    ctx.strokeRect(dx + 30, dy + 290, dw - 60, 240);

    // Olho mágico
    ctx.fillStyle = '#B9A46D';
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(dx + dw * 0.5, dy + 168, 9, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Espelho da fechadura + maçaneta + tranca
    ctx.fillStyle = '#C6B37C';
    roundRectPath(ctx, dx + 22, dy + 345, 28, 86, 8);
    ctx.fill();
    ctx.stroke();
    // Maçaneta
    roundRectPath(ctx, dx + 28, dy + 360, 52, 14, 6);
    ctx.fill();
    ctx.stroke();
    // Miolo da fechadura
    ctx.fillStyle = locked ? '#1A1E26' : '#39414F';
    ctx.beginPath();
    ctx.arc(dx + 36, dy + 408, 6, 0, Math.PI * 2);
    ctx.fill();
    if (keyInLock) {
      ctx.fillStyle = '#DCE4EE';
      roundRectPath(ctx, dx + 34, dy + 404, 24, 8, 3);
      ctx.fill();
      ctx.stroke();
    }

    // Quadro na parede esquerda
    ctx.fillStyle = '#6D523D';
    ctx.fillRect(68, 286, 168, 124);
    ctx.strokeRect(68, 286, 168, 124);
    ctx.fillStyle = '#8FA09C';
    ctx.fillRect(82, 300, 140, 96);
    ctx.restore();
  }

  if (layer === 'all' || layer === 'mid') {
    ctx.save();
    // Tapete de entrada ancorado no chão
    ctx.fillStyle = '#524942';
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.ellipse(496, floorY + 78, 124, 30, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  if (layer === 'all' || layer === 'fg') {
    ctx.save();
    // Fresta lateral fria + poeira sutil
    const fresta = ctx.createLinearGradient(0, 0, 140, 0);
    fresta.addColorStop(0, 'rgba(18, 22, 30, 0.45)');
    fresta.addColorStop(1, 'rgba(18, 22, 30, 0)');
    ctx.fillStyle = fresta;
    ctx.fillRect(0, 0, 140, height);
    ctx.restore();
  }
}

function drawKitchenTopDown(ctx, width, height, t, opts) {
  const { darkIsolation = false, showTableKeys = false, showPhone = false } = opts;
  ctx.save();
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  // Faixa superior do quintal (vista aérea)
  ctx.fillStyle = darkIsolation ? '#1A2422' : '#587854';
  ctx.fillRect(0, 0, width, 240);
  // Folhagem viva no quintal
  const sway = Math.sin(t * 1.6) * 5;
  ctx.fillStyle = darkIsolation ? '#23332E' : '#456643';
  ctx.beginPath();
  ctx.ellipse(130 + sway, 95, 78, 52, 0.2, 0, Math.PI * 2);
  ctx.ellipse(590 - sway, 115, 86, 56, -0.2, 0, Math.PI * 2);
  ctx.fill();

  // Parede dos fundos dividindo quintal e cozinha
  ctx.fillStyle = '#3B4250';
  ctx.fillRect(0, 228, width, 28);
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 4;
  ctx.strokeRect(0, 228, width, 28);

  // Piso quadriculado da cozinha
  ctx.fillStyle = darkIsolation ? '#36322E' : '#C6B9A5';
  ctx.fillRect(0, 256, width, height - 256);
  ctx.strokeStyle = 'rgba(38, 41, 48, 0.2)';
  ctx.lineWidth = 2;
  for (let x = 0; x <= width; x += 80) {
    ctx.beginPath();
    ctx.moveTo(x, 256);
    ctx.lineTo(x, height);
    ctx.stroke();
  }
  for (let y = 256; y <= height; y += 80) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(width, y);
    ctx.stroke();
  }

  // Bancada superior encostada na parede dos fundos
  ctx.fillStyle = darkIsolation ? '#494744' : '#9E9A92';
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 3.5;
  ctx.fillRect(48, 256, 440, 108);
  ctx.strokeRect(48, 256, 440, 108);

  // Mesa central com toalha xadrez vista de cima
  const mx = 166;
  const my = 528;
  const mw = 388;
  const mh = 248;

  // Sombra da mesa
  ctx.fillStyle = 'rgba(8, 10, 16, 0.35)';
  roundRectPath(ctx, mx + 12, my + 16, mw, mh, 16);
  ctx.fill();

  const traceTop = () => roundRectPath(ctx, mx, my, mw, mh, 14);
  ctx.save();
  traceTop();
  ctx.fillStyle = darkIsolation ? '#6F685E' : '#EDE4D5';
  ctx.fill();
  ctx.clip();
  ctx.fillStyle = darkIsolation ? 'rgba(130, 56, 50, 0.35)' : 'rgba(182, 86, 74, 0.32)';
  for (let x = mx; x < mx + mw; x += 48) ctx.fillRect(x, my, 24, mh);
  for (let y = my; y < my + mh; y += 48) ctx.fillRect(mx, y, mw, 24);
  ctx.restore();
  traceTop();
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 4;
  ctx.stroke();

  // Xícaras vistas de cima
  ctx.fillStyle = '#4B6F94';
  ctx.beginPath();
  ctx.arc(mx + 84, my + 120, 22, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#3B2C22';
  ctx.beginPath();
  ctx.arc(mx + 84, my + 120, 15, 0, Math.PI * 2);
  ctx.fill();

  if (showTableKeys) {
    ctx.fillStyle = '#DCE4EE';
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(mx + 220, my + 125, 11, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillRect(mx + 230, my + 121, 30, 7);
    ctx.strokeRect(mx + 230, my + 121, 30, 7);
  }
  if (showPhone) {
    ctx.fillStyle = '#1D222C';
    roundRectPath(ctx, mx + 292, my + 106, 36, 62, 6);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = 'rgba(150, 200, 240, 0.55)';
    ctx.fillRect(mx + 297, my + 113, 26, 48);
  }
  ctx.restore();
}

function drawBlackoutKitchen(ctx, width, height, t, opts) {
  const { layer = 'all', flicker = 1.0 } = opts;
  if (layer === 'all' || layer === 'bg') {
    ctx.save();
    // Fundo breu profundo com arquitetura sutilmente legível sob luz vermelha
    ctx.fillStyle = '#07090F';
    ctx.fillRect(0, 0, width, height);

    // Silhuetas arquitetônicas discretas (janela fechada + mesa + porta dos fundos)
    ctx.strokeStyle = `rgba(180, 52, 58, ${(0.16 * flicker).toFixed(3)})`;
    ctx.lineWidth = 3;
    ctx.strokeRect(196, 236, 290, 250);
    ctx.strokeRect(562, 262, 136, 468);
    ctx.fillStyle = `rgba(28, 14, 18, ${(0.65 * flicker).toFixed(3)})`;
    roundRectPath(ctx, 24, height * 0.76, width - 48, 220, 14);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  if (layer === 'all' || layer === 'fg') {
    ctx.save();
    // Dois halos radiais vermelhos nítidos (legibilidade mobile garantida para P41!)
    const halos = [
      { x: 225, y: 365, r: 270 },
      { x: 515, y: 350, r: 270 },
    ];
    for (const h of halos) {
      const rg = ctx.createRadialGradient(h.x, h.y, 12, h.x, h.y, h.r);
      rg.addColorStop(0, `rgba(235, 58, 68, ${(0.36 * flicker).toFixed(3)})`);
      rg.addColorStop(0.45, `rgba(195, 34, 46, ${(0.16 * flicker).toFixed(3)})`);
      rg.addColorStop(1, 'rgba(120, 12, 22, 0)');
      ctx.fillStyle = rg;
      ctx.fillRect(0, 0, width, height);
    }
    ctx.restore();
  }
}

/**
 * Desenha o Mundo Novo 2 (Casa 118) suportando separação real em 3 camadas.
 */
export function drawKitchenTerror(ctx, width, height, t, opts = {}) {
  const { mode = 'kitchen', layer = 'all' } = opts;
  if (mode === 'frontDoor') {
    drawFrontDoorScene(ctx, width, height, t, opts);
    return;
  }
  if (mode === 'topDown') {
    if (layer === 'all' || layer === 'bg' || layer === 'mid') {
      drawKitchenTopDown(ctx, width, height, t, opts);
    }
    return;
  }
  if (mode === 'blackout') {
    drawBlackoutKitchen(ctx, width, height, t, opts);
    return;
  }
  if (layer === 'all' || layer === 'bg') drawKitchenBg(ctx, width, height, t, opts);
  if (layer === 'all' || layer === 'mid') drawKitchenMid(ctx, width, height, t, opts);
  if (layer === 'all' || layer === 'fg') drawKitchenFg(ctx, width, height, t, opts);
}
