/**
 * library/props/counter-inserts.js
 * Insertos cinematográficos dedicados de "O Contador de Encontros"
 * (Proibido zoom 400% no boneco inteiro — cada inserto é desenhado sob medida com `t` contínuo).
 */

import { roundRectPath } from '../../engine/postfx/masks-and-lights.js';

const OUTLINE = '#262930';

/**
 * Inserto de contador (P03 queda 42->1, P15 14.200 apagando, P22 1 fixo, P42 1->0 azul-gelo legível).
 */
export function drawCounterDropInsert(ctx, width, height, t, opts = {}) {
  const { mode = 'dropToOne', progress = 0.5 } = opts;
  const p = Math.max(0, Math.min(1, progress));
  const cx = width * 0.5;
  const cy = height * 0.44;

  ctx.save();
  // Fundo sombrio com profundidade radial (nunca preto morto sem atmosfera)
  const bg = ctx.createRadialGradient(cx, cy, 30, cx, cy, height * 0.65);
  if (mode === 'toZero') {
    bg.addColorStop(0, p < 0.45 ? '#260E14' : '#121E30');
    bg.addColorStop(1, '#06080D');
  } else {
    bg.addColorStop(0, '#232936');
    bg.addColorStop(1, '#090C12');
  }
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, width, height);

  // Silhueta desfocada de cabeça/ombros abaixo (exceto no blackout total P42)
  if (mode !== 'toZero') {
    ctx.fillStyle = 'rgba(15, 19, 28, 0.72)';
    ctx.beginPath();
    ctx.arc(cx, height * 0.74, 118, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(cx, height * 0.94, 210, 120, 0, Math.PI, 0);
    ctx.fill();
  }

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.lineJoin = 'round';

  if (mode === 'dropToOne') {
    const seq = ['42', '18', '07', '03', '1'];
    const idx = Math.min(seq.length - 1, Math.floor(p * seq.length * 1.15));
    const isOne = idx === seq.length - 1;
    const label = seq[idx];
    const jitter = isOne ? 0 : Math.sin(t * 55) * 6;

    if (isOne) {
      const rg = ctx.createRadialGradient(cx, cy, 12, cx, cy, 240);
      rg.addColorStop(0, 'rgba(238, 52, 64, 0.56)');
      rg.addColorStop(0.55, 'rgba(195, 24, 36, 0.20)');
      rg.addColorStop(1, 'rgba(120, 10, 18, 0)');
      ctx.fillStyle = rg;
      ctx.fillRect(0, 0, width, height);
    }

    ctx.font = `800 ${isOne ? 210 : 148}px "Montserrat", system-ui, sans-serif`;
    ctx.lineWidth = 14;
    ctx.strokeStyle = isOne ? '#2A070B' : OUTLINE;
    ctx.fillStyle = isOne ? '#FF4655' : '#D9D6CE';
    ctx.strokeText(label, cx + jitter, cy);
    ctx.fillText(label, cx + jitter, cy);
  } else if (mode === 'vanish14200') {
    // P15: 14.200 piscando e sumindo em falha elétrica
    const flick = p < 0.72 ? (Math.sin(t * 44) > -0.25 ? 1 - p * 0.7 : 0.12) : 0;
    if (flick > 0.02) {
      ctx.globalAlpha = flick;
      ctx.font = '800 116px "Montserrat", system-ui, sans-serif';
      ctx.lineWidth = 11;
      ctx.strokeStyle = OUTLINE;
      ctx.fillStyle = '#EFECE4';
      const gx = (Math.sin(t * 62) > 0.6 ? 8 : 0);
      ctx.strokeText('14.200', cx + gx, cy);
      ctx.fillText('14.200', cx + gx, cy);
      // Linhas de estática sutis
      ctx.fillStyle = 'rgba(255,255,255,0.22)';
      ctx.fillRect(cx - 210, cy - 12 + Math.sin(t * 38) * 34, 420, 4);
    }
  } else if (mode === 'steadyOne') {
    // P22: 1 vermelho pulsando imóvel e opressivo
    const pulse = 1 + Math.sin(t * 5.2) * 0.04;
    const rg = ctx.createRadialGradient(cx, cy, 16, cx, cy, 260);
    rg.addColorStop(0, 'rgba(240, 50, 62, 0.58)');
    rg.addColorStop(0.55, 'rgba(185, 22, 34, 0.22)');
    rg.addColorStop(1, 'rgba(100, 8, 16, 0)');
    ctx.fillStyle = rg;
    ctx.fillRect(0, 0, width, height);

    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(pulse, pulse);
    ctx.font = '800 225px "Montserrat", system-ui, sans-serif';
    ctx.lineWidth = 15;
    ctx.strokeStyle = '#2A070B';
    ctx.fillStyle = '#FF4755';
    ctx.strokeText('1', 0, 0);
    ctx.fillText('1', 0, 0);
    ctx.restore();
  } else if (mode === 'toZero') {
    // P42: dois "1" vermelhos falham e viram "0" cinza-azulado com brilho frio bem definido antes de apagar
    const isZero = p >= 0.42;
    const fadeOut = p > 0.78 ? Math.max(0, 1 - (p - 0.78) / 0.22) : 1.0;
    const positions = [cx - 148, cx + 148];

    ctx.globalAlpha = fadeOut;
    for (const px of positions) {
      if (!isZero) {
        const flick = Math.sin(t * 52 + px) > -0.35 ? 1 : 0.28;
        const rg = ctx.createRadialGradient(px, cy, 8, px, cy, 175);
        rg.addColorStop(0, `rgba(240, 54, 66, ${(0.52 * flick).toFixed(3)})`);
        rg.addColorStop(1, 'rgba(150, 14, 24, 0)');
        ctx.fillStyle = rg;
        ctx.beginPath();
        ctx.arc(px, cy, 175, 0, Math.PI * 2);
        ctx.fill();

        ctx.font = '800 180px "Montserrat", system-ui, sans-serif';
        ctx.lineWidth = 13;
        ctx.strokeStyle = '#2A070B';
        ctx.fillStyle = '#FF4B59';
        ctx.strokeText('1', px, cy);
        ctx.fillText('1', px, cy);
      } else {
        // Brilho azul-gelo bem definido para leitura instantânea no celular!
        const rg = ctx.createRadialGradient(px, cy, 10, px, cy, 190);
        rg.addColorStop(0, 'rgba(176, 218, 255, 0.56)');
        rg.addColorStop(0.5, 'rgba(110, 162, 224, 0.22)');
        rg.addColorStop(1, 'rgba(40, 72, 120, 0)');
        ctx.fillStyle = rg;
        ctx.beginPath();
        ctx.arc(px, cy, 190, 0, Math.PI * 2);
        ctx.fill();

        ctx.font = '800 184px "Montserrat", system-ui, sans-serif';
        ctx.lineWidth = 13;
        ctx.strokeStyle = '#122238';
        ctx.fillStyle = '#CFE7FF';
        ctx.strokeText('0', px, cy);
        ctx.fillText('0', px, cy);
      }
    }
  }
  ctx.restore();
}

/**
 * P12 — Inserto dedicado sob o capô na garagem (mão com ferramenta + gancho da chave ficando vazio ao fundo).
 */
export function drawGarageHoodInsert(ctx, width, height, t, opts = {}) {
  const { progress = 0.5 } = opts;
  const p = Math.max(0, Math.min(1, progress));

  ctx.save();
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  // Fundo escuro da garagem com parede e gancho ao fundo à esquerda
  ctx.fillStyle = '#1A2130';
  ctx.fillRect(0, 0, width, height);

  // Gancho na parede desfocada ao fundo (chave sai na segunda metade)
  ctx.fillStyle = '#4B3A2E';
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 3;
  roundRectPath(ctx, 94, 240, 68, 48, 8);
  ctx.fill();
  ctx.stroke();
  ctx.strokeStyle = '#BAC4D1';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(128, 258);
  ctx.lineTo(128, 276);
  ctx.arc(134, 276, 6, Math.PI, 0, true);
  ctx.stroke();

  if (p < 0.55) {
    // Chave sendo puxada para cima/fora por dedos discretos
    const lift = Math.max(0, (p - 0.2) / 0.35) * 42;
    ctx.fillStyle = '#DCE4EE';
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(132, 290 - lift, 11, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillRect(128, 300 - lift, 8, 32);
    ctx.strokeRect(128, 300 - lift, 8, 32);
  }

  // Bloco metálico do motor + mangueira de freio em primeiro plano
  ctx.fillStyle = '#2B3342';
  ctx.fillRect(0, height * 0.52, width, height * 0.48);
  ctx.fillStyle = '#4A5466';
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 4;
  roundRectPath(ctx, 180, height * 0.58, 390, 210, 18);
  ctx.fill();
  ctx.stroke();

  // Mangueira de freio preta/vermelha
  ctx.strokeStyle = '#B84A3E';
  ctx.lineWidth = 14;
  ctx.beginPath();
  ctx.moveTo(40, height * 0.68);
  ctx.quadraticCurveTo(320, height * 0.56, 680, height * 0.72);
  ctx.stroke();

  // Braço/manga xadrez de Renato entrando pela borda direita (cruza além do limite!)
  const twist = Math.sin(t * 7) * 0.08;
  ctx.save();
  ctx.translate(415, height * 0.62);
  ctx.rotate(-0.18 + twist);
  ctx.fillStyle = '#8B5A3C';
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 4;
  roundRectPath(ctx, 60, -44, 380, 88, 28);
  ctx.fill();
  ctx.stroke();
  // Mão segurando chave inglesa metálica
  ctx.fillStyle = '#E3B28A';
  roundRectPath(ctx, -18, -36, 86, 72, 24);
  ctx.fill();
  ctx.stroke();

  // Chave inglesa
  ctx.fillStyle = '#CBD4E0';
  roundRectPath(ctx, -125, -14, 128, 28, 8);
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  // Feixe frio de lanterna diagonal iluminando a peça
  const beam = ctx.createRadialGradient(340, height * 0.64, 15, 340, height * 0.64, 320);
  beam.addColorStop(0, 'rgba(235, 244, 255, 0.28)');
  beam.addColorStop(1, 'rgba(180, 200, 230, 0)');
  ctx.fillStyle = beam;
  ctx.fillRect(0, 0, width, height);

  ctx.restore();
}

/**
 * P18 — Molho de chaves caindo e deslizando sobre a toalha xadrez da mesa.
 */
export function drawKeysDropTableInsert(ctx, width, height, t, opts = {}) {
  const { progress = 0.5 } = opts;
  const p = Math.max(0, Math.min(1, progress));

  ctx.save();
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  // Superfície da mesa com toalha xadrez vista de cima-diagonal
  ctx.fillStyle = '#EDE4D5';
  ctx.fillRect(0, 0, width, height);
  ctx.fillStyle = 'rgba(182, 86, 74, 0.34)';
  for (let x = -40; x < width + 80; x += 110) ctx.fillRect(x, 0, 55, height);
  ctx.fillStyle = 'rgba(182, 86, 74, 0.26)';
  for (let y = -40; y < height + 80; y += 110) ctx.fillRect(0, y, width, 55);

  // Xícara no canto superior esquerdo (trepida no impacto)
  const shake = p > 0.25 && p < 0.55 ? Math.sin(t * 50) * 4 : 0;
  ctx.fillStyle = '#4B6F94';
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(145 + shake, 270, 68, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#3B2C22';
  ctx.beginPath();
  ctx.arc(145 + shake, 270, 50, 0, Math.PI * 2);
  ctx.fill();

  // Molho de chaves quicando e deslizando até o centro
  const dropU = Math.min(1, p / 0.32);
  const slideU = Math.max(0, Math.min(1, (p - 0.32) / 0.45));
  const bounce = dropU < 1 ? Math.abs(Math.sin(dropU * Math.PI)) * 90 * (1 - dropU) : 0;
  const kx = 290 + slideU * 88;
  const ky = 560 - bounce + slideU * 35;

  // Sombra
  ctx.fillStyle = 'rgba(20, 22, 30, 0.32)';
  ctx.beginPath();
  ctx.ellipse(kx + 18, 595 + slideU * 35, 92, 34, 0.15, 0, Math.PI * 2);
  ctx.fill();

  ctx.save();
  ctx.translate(kx, ky);
  ctx.rotate(0.25 + slideU * 0.22);

  // Argola metálica
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 9;
  ctx.beginPath();
  ctx.arc(0, 0, 32, 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeStyle = '#DCE4EE';
  ctx.lineWidth = 4;
  ctx.stroke();

  // 2 chaves detalhadas
  const keys = [
    { ang: 0.35, len: 118, col: '#D6DFE9' },
    { ang: -0.45, len: 96, col: '#C4B383' },
  ];
  for (const k of keys) {
    ctx.save();
    ctx.rotate(k.ang);
    ctx.fillStyle = k.col;
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(46, 0, 22, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(64, -8);
    ctx.lineTo(64 + k.len, -8);
    ctx.lineTo(64 + k.len, 8);
    ctx.lineTo(64 + k.len - 18, 8);
    ctx.lineTo(64 + k.len - 18, 18);
    ctx.lineTo(64 + k.len - 34, 18);
    ctx.lineTo(64 + k.len - 34, 8);
    ctx.lineTo(64 + k.len - 48, 8);
    ctx.lineTo(64 + k.len - 48, 16);
    ctx.lineTo(64 + k.len - 64, 16);
    ctx.lineTo(64 + k.len - 64, 8);
    ctx.lineTo(64, 8);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }
  ctx.restore();
  ctx.restore();
}

/**
 * P21 — Mão calma de Camila digitando e enviando mensagem rápida no celular sobre a mesa
 * (zero frase longa na tela — apenas balões limpos e botão de envio clicado!).
 */
export function drawPhoneMessageInsert(ctx, width, height, t, opts = {}) {
  const { progress = 0.5 } = opts;
  const p = Math.max(0, Math.min(1, progress));

  ctx.save();
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  // Mesa xadrez desfocada/sombreada ao fundo
  ctx.fillStyle = '#3C3530';
  ctx.fillRect(0, 0, width, height);
  ctx.fillStyle = 'rgba(130, 62, 54, 0.25)';
  for (let x = 0; x < width; x += 96) ctx.fillRect(x, 0, 48, height);
  for (let y = 0; y < height; y += 96) ctx.fillRect(0, y, width, 48);

  // Smartphone sobre a mesa
  const px = 192;
  const py = 260;
  const pw = 336;
  const ph = 560;

  // Brilho frio projetado pela tela na toalha
  const glow = ctx.createRadialGradient(px + pw * 0.5, py + ph * 0.5, 40, px + pw * 0.5, py + ph * 0.5, 360);
  glow.addColorStop(0, 'rgba(155, 206, 248, 0.30)');
  glow.addColorStop(1, 'rgba(155, 206, 248, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, width, height);

  ctx.fillStyle = '#1B202A';
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 6;
  roundRectPath(ctx, px, py, pw, ph, 34);
  ctx.fill();
  ctx.stroke();

  // Tela limpa (chat minimalista sem texto longo)
  ctx.fillStyle = '#DCE6F0';
  roundRectPath(ctx, px + 18, py + 34, pw - 36, ph - 68, 18);
  ctx.fill();

  // Cabeçalho do contato (ícone + traço simples, zero texto pequeno ilegível)
  ctx.fillStyle = '#2B3A4D';
  ctx.fillRect(px + 18, py + 34, pw - 36, 62);
  ctx.fillStyle = '#8B5A3C';
  ctx.beginPath();
  ctx.arc(px + 58, py + 65, 19, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#DCE4EE';
  roundRectPath(ctx, px + 92, py + 56, 118, 18, 9);
  ctx.fill();

  // Balões visuais limpos (mensagem sendo enviada quando p > 0.55)
  ctx.fillStyle = '#B8C4D0';
  roundRectPath(ctx, px + 36, py + 128, 175, 46, 16);
  ctx.fill();

  if (p > 0.52) {
    const pop = Math.min(1, (p - 0.52) / 0.16);
    ctx.save();
    ctx.globalAlpha = pop;
    ctx.fillStyle = '#3B78B8';
    roundRectPath(ctx, px + pw - 210, py + 206 - (1 - pop) * 18, 174, 52, 16);
    ctx.fill();
    // Dois traços de confirmação (entregue)
    ctx.strokeStyle = '#E8F4FF';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(px + pw - 68, py + 236);
    ctx.lineTo(px + pw - 60, py + 244);
    ctx.lineTo(px + pw - 46, py + 226);
    ctx.stroke();
    ctx.restore();
  }

  // Barra inferior + botão enviar azul
  ctx.fillStyle = '#C8D3DE';
  roundRectPath(ctx, px + 32, py + ph - 102, 206, 44, 22);
  ctx.fill();
  const btnScale = p > 0.45 && p < 0.58 ? 0.88 : 1.0;
  ctx.save();
  ctx.translate(px + pw - 58, py + ph - 80);
  ctx.scale(btnScale, btnScale);
  ctx.fillStyle = '#2F6FB0';
  ctx.beginPath();
  ctx.arc(0, 0, 24, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#FFFFFF';
  ctx.beginPath();
  ctx.moveTo(-7, -9);
  ctx.lineTo(12, 0);
  ctx.lineTo(-7, 9);
  ctx.lineTo(-3, 0);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  // Mão calma de Camila entrando pela borda inferior-direita (cruza além da borda!)
  const tapY = p > 0.45 && p < 0.58 ? 8 : Math.sin(t * 4) * 3;
  ctx.save();
  ctx.translate(px + pw - 56, py + ph - 66 + tapY);
  // Manga
  ctx.fillStyle = '#C48A7E';
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 4.5;
  ctx.beginPath();
  ctx.moveTo(95, 110);
  ctx.lineTo(360, 290);
  ctx.lineTo(240, 410);
  ctx.lineTo(20, 205);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  // Palma e dedo indicador clicando enviar
  ctx.fillStyle = '#DFAC85';
  ctx.beginPath();
  ctx.ellipse(54, 128, 62, 52, 0.55, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  roundRectPath(ctx, -12, -16, 30, 118, 15);
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  ctx.restore();
}

/**
 * P30 — Emoção no Clímax: close-up real de rosto/perfil de Tiago com a mão tremendo no vidro da janela.
 */
export function drawTiagoHandOnGlassClose(ctx, width, height, t, opts = {}) {
  const { progress = 0.5 } = opts;
  const breath = Math.sin(t * 3.8) * 3;
  const trem = Math.sin(t * 28) * 2.2;

  ctx.save();
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  // Fundo frio azulado (quintal desfocado além do vidro)
  const bg = ctx.createLinearGradient(0, 0, 0, height);
  bg.addColorStop(0, '#162236');
  bg.addColorStop(0.55, '#293B54');
  bg.addColorStop(1, '#141A24');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, width, height);

  // Halo vermelho distante (reflexo do "1" de Renato vindo de fora)
  const redBg = ctx.createRadialGradient(width * 0.78, height * 0.32, 8, width * 0.78, height * 0.32, 230);
  redBg.addColorStop(0, 'rgba(235, 52, 64, 0.42)');
  redBg.addColorStop(1, 'rgba(160, 18, 28, 0)');
  ctx.fillStyle = redBg;
  ctx.fillRect(0, 0, width, height);

  // Ombros e pescoço de Tiago em 3/4 (terço médio-superior, 100% acima da legenda!)
  ctx.fillStyle = '#5B748C';
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.ellipse(275, 890 + breath, 240, 210, 0, Math.PI, 0);
  ctx.fill();
  ctx.stroke();

  // Cabeça em 3/4 voltada para a direita (olhando pela janela)
  const hx = 288;
  const hy = 495 + breath;
  ctx.fillStyle = '#E8B892';
  ctx.beginPath();
  ctx.ellipse(hx, hy, 146, 158, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Sombra fria lateral + rim-light da janela
  ctx.fillStyle = 'rgba(24, 38, 66, 0.24)';
  ctx.beginPath();
  ctx.ellipse(hx - 54, hy + 8, 96, 146, 0, Math.PI * 0.5, Math.PI * 1.5);
  ctx.fill();

  // Cabelo castanho-escuro orgânico
  ctx.fillStyle = '#3A2C24';
  ctx.beginPath();
  ctx.arc(hx - 14, hy - 34, 148, Math.PI * 0.96, Math.PI * 2.04);
  ctx.quadraticCurveTo(hx + 76, hy - 118, hx - 20, hy - 98);
  ctx.quadraticCurveTo(hx - 110, hy - 84, hx - 148, hy - 20);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Olhos arregalados em terror (pupilas contraídas + reflexo vermelho do "1"!)
  const eyePositions = [
    { x: hx + 28, y: hy - 14, rx: 32, ry: 36 },
    { x: hx + 102, y: hy - 14, rx: 28, ry: 34 },
  ];
  for (const e of eyePositions) {
    ctx.fillStyle = '#FFFFFF';
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.ellipse(e.x, e.y, e.rx, e.ry, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Íris + pupila contraída olhando à direita
    ctx.fillStyle = '#4A3B2F';
    ctx.beginPath();
    ctx.arc(e.x + 8, e.y + 1, 13, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#14161B';
    ctx.beginPath();
    ctx.arc(e.x + 9, e.y + 1, 6.5, 0, Math.PI * 2);
    ctx.fill();

    // Brilho especular branco + reflexo vermelho sutil
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.arc(e.x + 3, e.y - 6, 4.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#FF5564';
    ctx.beginPath();
    ctx.arc(e.x + 15, e.y + 7, 3.8, 0, Math.PI * 2);
    ctx.fill();

    // Sobrancelhas erguidas em pânico
    ctx.strokeStyle = '#2B201A';
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.moveTo(e.x - 24, e.y - 46);
    ctx.quadraticCurveTo(e.x, e.y - 62, e.x + 24, e.y - 48);
    ctx.stroke();
  }

  // Nariz + boca entreaberta em choque
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 4.5;
  ctx.beginPath();
  ctx.arc(hx + 76, hy + 28, 12, -Math.PI * 0.4, Math.PI * 0.45);
  ctx.stroke();

  ctx.fillStyle = '#5E282B';
  ctx.beginPath();
  ctx.ellipse(hx + 62, hy + 82, 24, 18, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Gota de suor escorrendo pela têmpora
  const sweatY = hy - 34 + progress * 46;
  ctx.fillStyle = '#A8D4F6';
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(hx - 48, sweatY - 14);
  ctx.quadraticCurveTo(hx - 36, sweatY + 6, hx - 48, sweatY + 12);
  ctx.quadraticCurveTo(hx - 60, sweatY + 6, hx - 48, sweatY - 14);
  ctx.fill();
  ctx.stroke();

  // Mão aberta de Tiago pressionada contra o vidro à direita (gesto tátil real!)
  ctx.save();
  ctx.translate(546 + trem, 560 + breath * 0.6);
  // Mancha de vapor/embaçamento ao redor da palma no vidro
  const fog = ctx.createRadialGradient(0, 10, 15, 0, 10, 120);
  fog.addColorStop(0, 'rgba(220, 236, 250, 0.24)');
  fog.addColorStop(1, 'rgba(220, 236, 250, 0)');
  ctx.fillStyle = fog;
  ctx.beginPath();
  ctx.arc(0, 10, 120, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#E0AF89';
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 5;
  // Palma + dedos espalhados no vidro
  roundRectPath(ctx, -44, -22, 92, 106, 28);
  ctx.fill();
  ctx.stroke();
  const fingers = [
    { x: -46, y: -92, w: 22, h: 80, r: -0.16 },
    { x: -18, y: -112, w: 22, h: 98, r: -0.04 },
    { x: 10, y: -108, w: 22, h: 94, r: 0.06 },
    { x: 36, y: -86, w: 20, h: 74, r: 0.18 },
    { x: -72, y: 12, w: 46, h: 24, r: -0.35 },
  ];
  for (const f of fingers) {
    ctx.save();
    ctx.translate(f.x + f.w * 0.5, f.y + f.h * 0.5);
    ctx.rotate(f.r);
    roundRectPath(ctx, -f.w * 0.5, -f.h * 0.5, f.w, f.h, 11);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }
  ctx.restore();

  // Faixa de reflexo de vidro na frente de tudo
  ctx.fillStyle = 'rgba(208, 228, 248, 0.09)';
  ctx.beginPath();
  ctx.moveTo(410, 0);
  ctx.lineTo(540, 0);
  ctx.lineTo(360, height);
  ctx.lineTo(230, height);
  ctx.closePath();
  ctx.fill();

  ctx.restore();
}

/**
 * P31 — Mão de Renato segurando a chave reserva prateada enquanto avança pelo quintal.
 */
export function drawRenatoKeyHandInsert(ctx, width, height, t, opts = {}) {
  const walkBob = Math.sin(t * 7.2) * 14;
  const sway = Math.cos(t * 3.6) * 0.05;

  ctx.save();
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  // Fundo desfocado azul-frio do quintal
  const bg = ctx.createLinearGradient(0, 0, 0, height);
  bg.addColorStop(0, '#1D293E');
  bg.addColorStop(1, '#324056');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, width, height);

  ctx.save();
  ctx.translate(width * 0.5, height * 0.52 + walkBob);
  ctx.rotate(sway);

  // Manga marrom listrada de Renato entrando pela borda direita (ultrapassa borda!)
  ctx.fillStyle = '#8B5A3C';
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 6;
  roundRectPath(ctx, 50, -68, 420, 140, 32);
  ctx.fill();
  ctx.stroke();

  // Punho/mão segurando a chave reserva
  ctx.fillStyle = '#E3B28A';
  roundRectPath(ctx, -48, -56, 120, 112, 34);
  ctx.fill();
  ctx.stroke();

  // Chave reserva prateada destacada à esquerda
  ctx.fillStyle = '#E2EAF4';
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.arc(-58, 0, 34, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#253247';
  ctx.beginPath();
  ctx.arc(-58, 0, 12, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#E2EAF4';
  ctx.beginPath();
  ctx.moveTo(-92, -12);
  ctx.lineTo(-230, -12);
  ctx.lineTo(-230, 12);
  ctx.lineTo(-206, 12);
  ctx.lineTo(-206, 28);
  ctx.lineTo(-186, 28);
  ctx.lineTo(-186, 12);
  ctx.lineTo(-168, 12);
  ctx.lineTo(-168, 24);
  ctx.lineTo(-148, 24);
  ctx.lineTo(-148, 12);
  ctx.lineTo(-92, 12);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Brilho metálico na lâmina da chave
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.78)';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(-215, -4);
  ctx.lineTo(-110, -4);
  ctx.stroke();

  ctx.restore();
  ctx.restore();
}

/**
 * P35 — Maçaneta da porta da frente chacoalhando + miolo da fechadura VAZIO (trancada por dentro).
 */
export function drawLockedHandleInsert(ctx, width, height, t, opts = {}) {
  const rattle = Math.sin(t * 36) * 0.11;

  ctx.save();
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  // Madeira escura texturizada da porta principal
  ctx.fillStyle = '#4B372B';
  ctx.fillRect(0, 0, width, height);
  ctx.strokeStyle = 'rgba(22, 14, 10, 0.35)';
  ctx.lineWidth = 3;
  for (let x = 28; x < width; x += 58) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, height);
    ctx.stroke();
  }

  // Espelho metálico da fechadura
  const ex = 228;
  const ey = 320;
  ctx.fillStyle = '#C7B47F';
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 6;
  roundRectPath(ctx, ex, ey, 124, 380, 32);
  ctx.fill();
  ctx.stroke();

  // Miolo da fechadura VAZIO (sem chave!) — destaque visual claro
  ctx.fillStyle = '#151922';
  ctx.beginPath();
  ctx.arc(ex + 62, ey + 286, 22, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(ex + 54, ey + 296);
  ctx.lineTo(ex + 70, ey + 296);
  ctx.lineTo(ex + 76, ey + 340);
  ctx.lineTo(ex + 48, ey + 340);
  ctx.closePath();
  ctx.fill();

  // Maçaneta + mão desesperada de Tiago tentando girar
  ctx.save();
  ctx.translate(ex + 62, ey + 112);
  ctx.rotate(rattle);

  ctx.fillStyle = '#D7C591';
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 6;
  roundRectPath(ctx, -24, -24, 240, 48, 22);
  ctx.fill();
  ctx.stroke();

  // Mão agarrando a maçaneta + antebraço saindo pela borda direita
  ctx.fillStyle = '#E8B892';
  roundRectPath(ctx, 72, -48, 124, 96, 28);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#5B748C';
  roundRectPath(ctx, 188, -56, 360, 114, 26);
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  ctx.restore();
}

/**
 * P37 — Dedos calmos de Camila deslizando a chave da mesa pra dentro da palma.
 */
export function drawCamilaPullKeyInsert(ctx, width, height, t, opts = {}) {
  const { progress = 0.5 } = opts;
  const p = Math.max(0, Math.min(1, progress));

  ctx.save();
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  // Toalha xadrez sob spotlight cônico
  ctx.fillStyle = '#DFD5C5';
  ctx.fillRect(0, 0, width, height);
  ctx.fillStyle = 'rgba(170, 76, 66, 0.32)';
  for (let x = 0; x < width; x += 108) ctx.fillRect(x, 0, 54, height);
  ctx.fillStyle = 'rgba(170, 76, 66, 0.24)';
  for (let y = 0; y < height; y += 108) ctx.fillRect(0, y, width, 54);

  // Movimento suave da chave e mão deslizando da esquerda pra direita
  const pullX = p * 170;

  // Molho de chaves
  ctx.save();
  ctx.translate(250 + pullX, 580);
  ctx.rotate(0.12 - p * 0.15);
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 9;
  ctx.beginPath();
  ctx.arc(0, 0, 30, 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeStyle = '#DCE4EE';
  ctx.lineWidth = 4;
  ctx.stroke();
  ctx.fillStyle = '#D6DFE9';
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 4.5;
  roundRectPath(ctx, -120, -10, 96, 20, 6);
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  // Mão calma de Camila entrando pela borda direita e fechando sobre a chave
  ctx.save();
  ctx.translate(290 + pullX * 0.92, 540);
  ctx.fillStyle = '#DFAC85';
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 5;
  // Dedos curvando sobre o metal
  for (let i = 0; i < 3; i++) {
    roundRectPath(ctx, -48 + i * 24, -18 + i * 26, 98, 28, 14);
    ctx.fill();
    ctx.stroke();
  }
  roundRectPath(ctx, 22, -24, 126, 118, 36);
  ctx.fill();
  ctx.stroke();
  // Manga
  ctx.fillStyle = '#C48A7E';
  roundRectPath(ctx, 136, -34, 420, 138, 28);
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  ctx.restore();
}

/**
 * P40 — Dedo de Renato apertando o interruptor na parede de azulejo → BLACKOUT instantâneo.
 */
export function drawLightSwitchOffInsert(ctx, width, height, t, opts = {}) {
  const { isOff = false, progress = 0.5 } = opts;

  ctx.save();
  if (isOff) {
    ctx.fillStyle = '#05060A';
    ctx.fillRect(0, 0, width, height);
    ctx.restore();
    return;
  }

  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  // Parede de azulejo sob luz fraca amarelada
  ctx.fillStyle = '#8C9694';
  ctx.fillRect(0, 0, width, height);
  ctx.strokeStyle = 'rgba(38, 41, 48, 0.24)';
  ctx.lineWidth = 3;
  for (let x = 0; x <= width; x += 120) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, height);
    ctx.stroke();
  }
  for (let y = 0; y <= height; y += 120) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(width, y);
    ctx.stroke();
  }

  // Espelho do interruptor
  const sx = 248;
  const sy = 370;
  ctx.fillStyle = '#E6DFD2';
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 6;
  roundRectPath(ctx, sx, sy, 224, 340, 18);
  ctx.fill();
  ctx.stroke();

  // Tecla do interruptor
  ctx.fillStyle = '#CFC7B8';
  roundRectPath(ctx, sx + 74, sy + 96, 76, 148, 10);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#B5ADA0';
  ctx.fillRect(sx + 78, sy + 170, 68, 70);

  // Dedo de Renato avançando pela direita até clicar
  const push = Math.min(1, progress * 1.6);
  ctx.save();
  ctx.translate(sx + 168 - push * 52, sy + 188);
  ctx.fillStyle = '#E3B28A';
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 5.5;
  roundRectPath(ctx, -32, -24, 180, 52, 24);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#8B5A3C';
  roundRectPath(ctx, 138, -44, 340, 106, 26);
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  ctx.restore();
}
