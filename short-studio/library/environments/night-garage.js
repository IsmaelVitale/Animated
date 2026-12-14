/**
 * library/environments/night-garage.js
 * Mundo Novo 1 — Garagem Noturna da Casa 118 (Planos P11, P12, P26):
 * - Arquitetura editorial 2D em 3 camadas reais (`layer: 'all' | 'bg' | 'mid' | 'fg'`)
 * - `t` contínuo: lâmpada cônica pendente balançando, gota de óleo pingando, poeira no feixe
 * - Pista silenciosa da chave reserva no gancho da parede (`hasKey: true | false`)
 * - Modo `insertMode: 'hood'` para o close dedicado P12 (mão sob o capô + gancho ao fundo)
 */

import { roundRectPath } from '../../engine/postfx/masks-and-lights.js';

const OUTLINE = '#262930';

function drawWallKeyHook(ctx, x, y, hasKey, t) {
  ctx.save();
  // Placa de madeira pequena presa à parede
  ctx.fillStyle = '#5C4738';
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 3;
  roundRectPath(ctx, x - 24, y - 16, 48, 34, 6);
  ctx.fill();
  ctx.stroke();

  // Parafusos
  ctx.fillStyle = '#9BA3AE';
  ctx.beginPath();
  ctx.arc(x - 16, y - 8, 2.5, 0, Math.PI * 2);
  ctx.arc(x + 16, y - 8, 2.5, 0, Math.PI * 2);
  ctx.fill();

  // Gancho metálico em J
  ctx.strokeStyle = '#C9D0DA';
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.moveTo(x, y - 2);
  ctx.lineTo(x, y + 10);
  ctx.arc(x + 4, y + 10, 4, Math.PI, 0, true);
  ctx.stroke();

  if (hasKey) {
    const sway = Math.sin(t * 1.9) * 0.04;
    ctx.save();
    ctx.translate(x + 2, y + 12);
    ctx.rotate(sway);
    // Argola + chave prateada reserva
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 2.6;
    ctx.fillStyle = '#D7E0EA';
    ctx.beginPath();
    ctx.arc(0, 8, 7.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#2B3242';
    ctx.beginPath();
    ctx.arc(0, 8, 2.8, 0, Math.PI * 2);
    ctx.fill();

    // Haste da chave com dentes
    ctx.fillStyle = '#D7E0EA';
    ctx.beginPath();
    ctx.moveTo(-2.8, 15);
    ctx.lineTo(2.8, 15);
    ctx.lineTo(2.8, 36);
    ctx.lineTo(7, 36);
    ctx.lineTo(7, 32);
    ctx.lineTo(2.8, 32);
    ctx.lineTo(2.8, 28);
    ctx.lineTo(6.2, 28);
    ctx.lineTo(6.2, 25);
    ctx.lineTo(2.8, 25);
    ctx.lineTo(-2.8, 36);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }
  ctx.restore();
}

function drawGarageBg(ctx, width, height, t, opts) {
  const { hasKey = true } = opts;
  const floorY = height * 0.72;

  ctx.save();
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  // Parede de reboco noturno frio com textura de juntas e manchas discretas
  const wallGrad = ctx.createLinearGradient(0, 0, 0, floorY);
  wallGrad.addColorStop(0, '#1C2333');
  wallGrad.addColorStop(0.55, '#2A3346');
  wallGrad.addColorStop(1, '#232B3B');
  ctx.fillStyle = wallGrad;
  ctx.fillRect(0, 0, width, floorY);

  // Blocos de alvenaria sutis na parede
  ctx.strokeStyle = 'rgba(12, 16, 26, 0.24)';
  ctx.lineWidth = 2;
  for (let row = 0; row < 12; row++) {
    const ry = 70 + row * 68;
    if (ry > floorY) break;
    ctx.beginPath();
    ctx.moveTo(0, ry);
    ctx.lineTo(width, ry);
    ctx.stroke();
    const off = (row % 2) * 58;
    for (let cx = off; cx < width; cx += 116) {
      ctx.beginPath();
      ctx.moveTo(cx, ry);
      ctx.lineTo(cx, ry + 68);
      ctx.stroke();
    }
  }

  // Faixa de rodapé pintada em cinza-chumbo
  ctx.fillStyle = '#1E2534';
  ctx.fillRect(0, floorY - 120, width, 120);
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.moveTo(0, floorY - 120);
  ctx.lineTo(width, floorY - 120);
  ctx.stroke();

  // Tubulação metálica horizontal no alto
  ctx.fillStyle = '#475268';
  ctx.fillRect(0, 128, width, 16);
  ctx.strokeRect(0, 128, width, 16);
  for (const bx of [110, 340, 580]) {
    ctx.fillStyle = '#333B4D';
    ctx.fillRect(bx, 122, 14, 28);
    ctx.strokeRect(bx, 122, 14, 28);
  }

  // Janela basculante estreita à esquerda (noite azul lá fora)
  const wx = 58;
  const wy = 220;
  const ww = 188;
  const wh = 96;
  ctx.fillStyle = '#14203D';
  ctx.fillRect(wx, wy, ww, wh);
  // Nuvem noturna sutil
  ctx.fillStyle = 'rgba(70, 96, 150, 0.35)';
  const drift = Math.sin(t * 0.4) * 10;
  ctx.beginPath();
  ctx.ellipse(wx + 86 + drift, wy + 52, 46, 16, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 4;
  ctx.strokeRect(wx, wy, ww, wh);
  ctx.beginPath();
  ctx.moveTo(wx, wy + wh * 0.5);
  ctx.lineTo(wx + ww, wy + wh * 0.5);
  ctx.moveTo(wx + ww * 0.5, wy);
  ctx.lineTo(wx + ww * 0.5, wy + wh);
  ctx.stroke();

  // Prateleira de madeira com latas de óleo e garrafas (clutter narrativo real)
  const sx = 435;
  const sy = 360;
  ctx.fillStyle = '#604A3B';
  roundRectPath(ctx, sx, sy, 230, 18, 4);
  ctx.fill();
  ctx.stroke();
  // Suportes em L
  ctx.fillStyle = '#384152';
  ctx.fillRect(sx + 24, sy + 18, 12, 34);
  ctx.strokeRect(sx + 24, sy + 18, 12, 34);
  ctx.fillRect(sx + 190, sy + 18, 12, 34);
  ctx.strokeRect(sx + 190, sy + 18, 12, 34);

  // Latas / frascos sobre a prateleira
  const cans = [
    { x: sx + 22, w: 38, h: 58, col: '#B55342' },
    { x: sx + 74, w: 32, h: 48, col: '#C9A44B' },
    { x: sx + 120, w: 42, h: 64, col: '#4E6B8A' },
    { x: sx + 174, w: 30, h: 44, col: '#697485' },
  ];
  for (const c of cans) {
    ctx.fillStyle = c.col;
    roundRectPath(ctx, c.x, sy - c.h, c.w, c.h, 5);
    ctx.fill();
    ctx.stroke();
    // Tampa
    ctx.fillStyle = '#2B313F';
    ctx.fillRect(c.x + c.w * 0.25, sy - c.h - 9, c.w * 0.5, 9);
    ctx.strokeRect(c.x + c.w * 0.25, sy - c.h - 9, c.w * 0.5, 9);
  }

  // Porta interna à esquerda (onde Tiago observa em P11)
  ctx.fillStyle = '#4B3A2F';
  ctx.fillRect(24, floorY - 360, 138, 360);
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 4;
  ctx.strokeRect(24, floorY - 360, 138, 360);
  // Painéis da porta
  ctx.strokeStyle = 'rgba(26, 20, 16, 0.45)';
  ctx.lineWidth = 3;
  ctx.strokeRect(42, floorY - 332, 102, 136);
  ctx.strokeRect(42, floorY - 172, 102, 140);
  // Maçaneta
  ctx.fillStyle = '#C9B47E';
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(140, floorY - 178, 7, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Gancho da chave reserva (ao lado direito da porta interna — pista silenciosa!)
  drawWallKeyHook(ctx, 206, floorY - 228, hasKey, t);

  // Piso de concreto queimado com juntas em perspectiva
  const floorGrad = ctx.createLinearGradient(0, floorY, 0, height);
  floorGrad.addColorStop(0, '#2C3340');
  floorGrad.addColorStop(1, '#1A1F29');
  ctx.fillStyle = floorGrad;
  ctx.fillRect(0, floorY, width, height - floorY);

  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.moveTo(0, floorY);
  ctx.lineTo(width, floorY);
  ctx.stroke();

  // Juntas de dilatação no cimento
  ctx.strokeStyle = 'rgba(15, 19, 28, 0.42)';
  ctx.lineWidth = 2.5;
  for (let i = 1; i <= 3; i++) {
    const jy = floorY + i * 95;
    ctx.beginPath();
    ctx.moveTo(0, jy);
    ctx.lineTo(width, jy);
    ctx.stroke();
  }
  ctx.beginPath();
  ctx.moveTo(width * 0.34, floorY);
  ctx.lineTo(width * 0.16, height);
  ctx.moveTo(width * 0.68, floorY);
  ctx.lineTo(width * 0.86, height);
  ctx.stroke();

  ctx.restore();
}

function drawGarageMid(ctx, width, height, t, opts) {
  const { hoodOpen = true, showToolbox = true } = opts;
  const floorY = height * 0.72;
  const carBaseY = floorY + 128;

  ctx.save();
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  // Sombra projetada ancorada sob o carro
  ctx.fillStyle = 'rgba(8, 11, 18, 0.62)';
  ctx.beginPath();
  ctx.ellipse(472, carBaseY + 10, 232, 30, 0, 0, Math.PI * 2);
  ctx.fill();

  // Poça escura de óleo + gota caindo do motor (movimento contínuo t!)
  ctx.fillStyle = '#0D1017';
  ctx.beginPath();
  ctx.ellipse(358, carBaseY + 26, 46, 11, 0, 0, Math.PI * 2);
  ctx.fill();
  const dropCycle = (t * 0.72) % 1;
  if (dropCycle < 0.78) {
    const u = dropCycle / 0.78;
    const dy = carBaseY - 78 + u * u * 102;
    ctx.fillStyle = '#18202D';
    ctx.beginPath();
    ctx.ellipse(358, dy, 4, 6.5, 0, 0, Math.PI * 2);
    ctx.fill();
  } else {
    const rip = (dropCycle - 0.78) / 0.22;
    ctx.strokeStyle = `rgba(140, 165, 200, ${(0.35 * (1 - rip)).toFixed(3)})`;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(358, carBaseY + 26, 8 + rip * 26, 2 + rip * 6, 0, 0, Math.PI * 2);
    ctx.stroke();
  }

  // ---- CARRO SEDÃ DE TIAGO (frente voltada à esquerda, capô erguido) ----
  const carX = 278;
  const carY = carBaseY - 122;

  // Cabine / teto (parte direita do quadro)
  ctx.fillStyle = '#4A5B72';
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(carX + 165, carY + 22);
  ctx.lineTo(carX + 235, carY - 62);
  ctx.lineTo(carX + 435, carY - 62);
  ctx.lineTo(carX + 468, carY + 22);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Para-brisa e vidro lateral
  ctx.fillStyle = '#253247';
  ctx.beginPath();
  ctx.moveTo(carX + 186, carY + 14);
  ctx.lineTo(carX + 244, carY - 48);
  ctx.lineTo(carX + 340, carY - 48);
  ctx.lineTo(carX + 340, carY + 14);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Reflexo diagonal no vidro
  ctx.strokeStyle = 'rgba(190, 215, 245, 0.22)';
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(carX + 222, carY - 36);
  ctx.lineTo(carX + 258, carY + 6);
  ctx.stroke();

  // Carroceria principal
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 4;
  ctx.fillStyle = '#566A84';
  roundRectPath(ctx, carX, carY + 16, 465, 98, 22);
  ctx.fill();
  ctx.stroke();

  // Compartimento do motor aberto (bloco + cabos)
  if (hoodOpen) {
    ctx.fillStyle = '#1E2430';
    ctx.fillRect(carX + 18, carY + 6, 148, 34);
    ctx.strokeRect(carX + 18, carY + 6, 148, 34);

    // Bloco do motor + mangueiras
    ctx.fillStyle = '#6A7485';
    roundRectPath(ctx, carX + 42, carY - 6, 62, 32, 6);
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = '#C95A49';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(carX + 36, carY + 16);
    ctx.quadraticCurveTo(carX + 95, carY - 12, carX + 146, carY + 12);
    ctx.stroke();

    // Haste segurando o capô
    ctx.strokeStyle = '#B8C2D0';
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.moveTo(carX + 98, carY + 16);
    ctx.lineTo(carX + 128, carY - 68);
    ctx.stroke();

    // Capô erguido em ângulo
    ctx.fillStyle = '#5F7490';
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(carX + 168, carY + 16);
    ctx.lineTo(carX + 36, carY - 112);
    ctx.lineTo(carX + 52, carY - 124);
    ctx.lineTo(carX + 184, carY + 10);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }

  // Farol dianteiro + grade + para-choque
  ctx.fillStyle = '#D9DEE6';
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 3.5;
  roundRectPath(ctx, carX + 4, carY + 34, 24, 28, 6);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#2B313F';
  roundRectPath(ctx, carX - 8, carY + 76, 48, 28, 8);
  ctx.fill();
  ctx.stroke();

  // Roda dianteira ancorada no chão
  const wheelX = carX + 108;
  const wheelY = carY + 110;
  ctx.fillStyle = '#1B202A';
  ctx.beginPath();
  ctx.arc(wheelX, wheelY, 44, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#9AA5B4';
  ctx.beginPath();
  ctx.arc(wheelX, wheelY, 24, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#4A5466';
  ctx.beginPath();
  ctx.arc(wheelX, wheelY, 8, 0, Math.PI * 2);
  ctx.fill();

  // Caixa de ferramentas aberta no piso (à esquerda do carro)
  if (showToolbox) {
    const tx = 134;
    const ty = carBaseY + 14;
    ctx.fillStyle = 'rgba(8, 11, 18, 0.45)';
    ctx.beginPath();
    ctx.ellipse(tx + 52, ty + 52, 64, 14, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#9E3834';
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 3.5;
    roundRectPath(ctx, tx, ty, 104, 48, 7);
    ctx.fill();
    ctx.stroke();

    // Tampa aberta + chave de boca despontando
    ctx.fillStyle = '#7E2B28';
    ctx.beginPath();
    ctx.moveTo(tx, ty);
    ctx.lineTo(tx - 14, ty - 26);
    ctx.lineTo(tx + 90, ty - 26);
    ctx.lineTo(tx + 104, ty);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Chave metálica saindo da caixa
    ctx.strokeStyle = '#CFD8E4';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(tx + 56, ty + 2);
    ctx.lineTo(tx + 78, ty - 22);
    ctx.stroke();
  }

  ctx.restore();
}

function drawGarageFg(ctx, width, height, t) {
  ctx.save();
  // Lâmpada pendente no teto balançando suavemente + feixe cônico
  const sway = Math.sin(t * 1.35) * 0.045;
  const pivotX = width * 0.56;
  const pivotY = 0;
  const cordLen = 185;

  ctx.save();
  ctx.translate(pivotX, pivotY);
  ctx.rotate(sway);

  // Fio
  ctx.strokeStyle = '#181C24';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(0, cordLen);
  ctx.stroke();

  // Cúpula metálica industrial
  ctx.fillStyle = '#363E4F';
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.moveTo(-18, cordLen);
  ctx.lineTo(18, cordLen);
  ctx.lineTo(44, cordLen + 30);
  ctx.lineTo(-44, cordLen + 30);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Bulbo aceso
  ctx.fillStyle = '#FFF1C2';
  ctx.beginPath();
  ctx.arc(0, cordLen + 32, 13, 0, Math.PI);
  ctx.fill();

  // Cone de luz frio-amarelado (pisca muito sutilmente)
  const flicker = 0.94 + 0.06 * Math.sin(t * 11.3) * Math.sin(t * 2.7);
  const beam = ctx.createLinearGradient(0, cordLen + 30, 0, height * 0.88);
  beam.addColorStop(0, `rgba(255, 242, 198, ${(0.24 * flicker).toFixed(3)})`);
  beam.addColorStop(0.55, `rgba(218, 230, 248, ${(0.10 * flicker).toFixed(3)})`);
  beam.addColorStop(1, 'rgba(200, 218, 245, 0)');
  ctx.fillStyle = beam;
  ctx.beginPath();
  ctx.moveTo(-36, cordLen + 30);
  ctx.lineTo(36, cordLen + 30);
  ctx.lineTo(320, height);
  ctx.lineTo(-320, height);
  ctx.closePath();
  ctx.fill();

  // Partículas de poeira vivas dentro do cone
  ctx.fillStyle = 'rgba(245, 240, 218, 0.36)';
  for (let i = 0; i < 14; i++) {
    const px = Math.sin(i * 4.3 + t * 0.45) * (50 + i * 14);
    const py = cordLen + 80 + ((i * 68 + t * 14) % 720);
    ctx.beginPath();
    ctx.arc(px, py, 1.8 + (i % 3) * 0.7, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  // Batente lateral direito desfocado em primeiro plano para paralaxe real
  ctx.fillStyle = 'rgba(14, 18, 26, 0.72)';
  ctx.fillRect(width - 28, 0, 48, height);
  ctx.restore();
}

/**
 * Desenha a garagem noturna suportando separação real em 3 camadas.
 */
export function drawNightGarage(ctx, width, height, t, opts = {}) {
  const { layer = 'all' } = opts;
  if (layer === 'all' || layer === 'bg') drawGarageBg(ctx, width, height, t, opts);
  if (layer === 'all' || layer === 'mid') drawGarageMid(ctx, width, height, t, opts);
  if (layer === 'all' || layer === 'fg') drawGarageFg(ctx, width, height, t, opts);
}
