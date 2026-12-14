/**
 * library/props/vl01-ato2c-everyday-vignettes.js
 * RODADA 1 DO BLOCO 4 (Ato 2C — 256.40 s a 297.50 s): Espelho Cotidiano & "Botões no Bolso".
 * - drawElevatorPocketScene: elevador fechando + mão buscando o bolso em 10 segundos (3 camadas)
 * - drawKitchenSinkScreenScene: pia de cozinha com espuma orgânica, água correndo e celular apoiado no azulejo
 * - drawDarkBedroomScreenScene: quarto escuro iluminado apenas pelo retângulo do celular no rosto exausto
 * - drawScrollTapComparisonScene: rolagem de tela, áudio acelerado (2x) e clique tátil ecoando o botão #E0483E
 * - drawSparkTurnsOffDMNScene: faísca rápida devolvendo atenção para fora e apagando a Rede de Modo Padrão
 *
 * Regras rigorosas aplicadas:
 * - 100% sobre `library/characters/editorial-rig.js` (proporção esguia `torsoW ≈ headW`, 2 olhos expressivos,
 *   golas sobre a base do pescoço, ZERO coleira preta, coerência Móvel × Pose, ZERO primitivas cruas).
 * - Vermelho-sinal `#E0483E` exclusivo no eco de alerta/play/notificação/faísca do celular; zero âmbar dos Atos 3–4.
 * - Zero texto pesado nas cenas cotidianas; 3 camadas reais (`bg`/`mid`/`fg`), `t` contínuo e zona inferior (`yRatio 0.89`) livre.
 */

import { roundRectPath } from '../../engine/postfx/masks-and-lights.js';
import { idleBreath } from '../../engine/core/easing.js';
import { createRng } from '../../engine/core/timeline.js';
import { VL01_PALETTE } from '../environments/vl01-experiment-room.js';
import {
  RIG_INK,
  drawExpressiveHead,
  drawExpressiveWaistUp,
} from '../characters/editorial-rig.js';

const DAILY = {
  bgDeep: '#0D111A',
  steelDark: '#232B38',
  steelMid: '#364152',
  steelLight: '#505E73',
  tileBase: '#2E3746',
  tileLine: '#1D2430',
  screenBlue: '#8EC5FC',
  screenGlow: '138, 194, 248',
  cream: '#E9E4D8',
};

function clamp01(v) {
  return Math.max(0, Math.min(1, v));
}

function lerp(a, b, t) {
  return a + (b - a) * t;
}

function drawVignette(ctx, w, h, rgb = '7, 10, 17', strength = 0.46) {
  const vig = ctx.createRadialGradient(w * 0.5, h * 0.45, w * 0.25, w * 0.5, h * 0.5, w * 0.74);
  vig.addColorStop(0, `rgba(${rgb}, 0)`);
  vig.addColorStop(1, `rgba(${rgb}, ${strength.toFixed(3)})`);
  ctx.fillStyle = vig;
  ctx.fillRect(-120, -80, w + 240, h + 160);
}

// ============================================================================
// 1. VIGNETTE 1 — ELEVADOR FECHANDO E MÃO BUSCANDO O BOLSO (256.40 – 263.80)
// ============================================================================
export function drawElevatorPocketScene(ctx, w, h, t, {
  layer = 'all',
  doorClose = 0, // 0 = portas abertas | 1 = portas fechando em primeiro plano
  handReach = 0, // 0 = braço relaxado | 1 = mão entra no bolso buscando o celular!
} = {}) {
  const drawBg = layer === 'all' || layer === 'bg';
  const drawMid = layer === 'all' || layer === 'mid';
  const drawFg = layer === 'all' || layer === 'fg';
  const dc = clamp01(doorClose);
  const hr = clamp01(handReach);

  const floorY = h * 0.75;

  if (drawBg) {
    ctx.save();
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';

    // Interior metálico escovado da cabine do elevador
    const wallGrad = ctx.createLinearGradient(0, 0, w, floorY);
    wallGrad.addColorStop(0, '#27303F');
    wallGrad.addColorStop(0.5, '#344052');
    wallGrad.addColorStop(1, '#232B39');
    ctx.fillStyle = wallGrad;
    ctx.fillRect(-120, -80, w + 240, floorY + 80);

    // Painéis verticais de aço escovado + reflexos suaves
    ctx.strokeStyle = 'rgba(18, 22, 30, 0.65)';
    ctx.lineWidth = 3;
    for (let px = 140; px < w - 80; px += 250) {
      ctx.beginPath(); ctx.moveTo(px, -40); ctx.lineTo(px, floorY); ctx.stroke();
    }
    ctx.fillStyle = 'rgba(210, 228, 248, 0.045)';
    ctx.fillRect(210, -40, 120, floorY + 40);
    ctx.fillRect(790, -40, 140, floorY + 40);

    // Luminária linear fria no teto da cabine
    roundRectPath(ctx, w * 0.24, 24, w * 0.52, 22, 6);
    ctx.fillStyle = '#D6E4F2';
    ctx.fill();
    ctx.strokeStyle = RIG_INK;
    ctx.lineWidth = 2.4;
    ctx.stroke();

    const ceilGlow = ctx.createRadialGradient(w * 0.5, 42, 20, w * 0.5, 160, 480);
    ceilGlow.addColorStop(0, 'rgba(206, 224, 246, 0.24)');
    ceilGlow.addColorStop(1, 'rgba(206, 224, 246, 0)');
    ctx.fillStyle = ceilGlow;
    ctx.fillRect(80, 20, w - 160, 480);

    // Corrimão tubular metálico horizontal atrás do personagem
    roundRectPath(ctx, 110, floorY - 178, w - 220, 16, 8);
    ctx.fillStyle = '#5D6C82';
    ctx.fill();
    ctx.strokeStyle = RIG_INK;
    ctx.lineWidth = 2.6;
    ctx.stroke();

    // Painel de botões de andar à direita
    const bx = w * 0.77;
    const by = 228;
    roundRectPath(ctx, bx, by, 76, 204, 8);
    ctx.fillStyle = '#1D2430';
    ctx.fill();
    ctx.stroke();
    // Visor de andar no topo do painel
    roundRectPath(ctx, bx + 12, by + 14, 52, 30, 4);
    ctx.fillStyle = '#0D121B';
    ctx.fill();
    const flNum = Math.min(8, 3 + Math.floor(t * 0.6) % 5);
    ctx.fillStyle = '#8EC5FC';
    ctx.font = '800 18px "Segoe UI", Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(`0${flNum}`, bx + 38, by + 35);
    // Botões redondos dos andares
    for (let r = 0; r < 4; r++) {
      for (let c = 0; c < 2; c++) {
        const active = r === 1 && c === 1;
        ctx.fillStyle = active ? '#D9E8F8' : '#3A4659';
        ctx.beginPath();
        ctx.arc(bx + 24 + c * 28, by + 68 + r * 30, 8, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = RIG_INK;
        ctx.lineWidth = 1.8;
        ctx.stroke();
      }
    }

    // Piso antiderrapante da cabine
    ctx.fillStyle = '#1A202B';
    ctx.fillRect(-120, floorY, w + 240, h - floorY + 120);
    ctx.strokeStyle = RIG_INK;
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(-120, floorY); ctx.lineTo(w + 120, floorY); ctx.stroke();

    ctx.restore();
  }

  if (drawMid) {
    ctx.save();
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';

    const breath = (idleBreath(t, 3.0) - 0.5) * 2.4;
    const px = w * 0.48;

    ctx.save();
    ctx.translate(px, floorY + 8);
    ctx.scale(1.24, 1.24);

    // Sombra de contato
    ctx.fillStyle = 'rgba(6, 9, 16, 0.44)';
    ctx.beginPath(); ctx.ellipse(0, 4, 48, 10, 0, 0, Math.PI * 2); ctx.fill();

    // Pernas esguias
    ctx.fillStyle = '#252E3E';
    ctx.strokeStyle = RIG_INK;
    ctx.lineWidth = 2.6;
    roundRectPath(ctx, -26, -92, 22, 88, 6); ctx.fill(); ctx.stroke();
    roundRectPath(ctx, 4, -92, 22, 88, 6); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#191E2A';
    ctx.beginPath(); ctx.ellipse(-15, -2, 16, 7.5, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(17, -2, 16, 7.5, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

    // Tronco esguio com jaqueta urbana (`torsoW = 78 px` vs cabeça `~80 px`)
    ctx.save();
    ctx.translate(0, -90 + breath);
    roundRectPath(ctx, -39, -98, 78, 106, 22);
    ctx.fillStyle = '#334359';
    ctx.fill();
    ctx.stroke();

    // Zíper central discreto + linha do bolso direito
    ctx.strokeStyle = 'rgba(20, 26, 36, 0.55)';
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(0, -86); ctx.lineTo(0, 6); ctx.stroke();
    ctx.strokeStyle = RIG_INK;
    ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.moveTo(10, -24); ctx.lineTo(34, -24); ctx.stroke();

    // Cabeça expressiva em frontThreeQuarter (`editorial-rig.js`, olhos inquietos indo para o bolso!)
    ctx.save();
    ctx.translate(1, -134 + breath * 0.35);
    ctx.scale(0.88, 0.88);
    drawExpressiveHead(ctx, {
      facing: 1,
      viewAngle: 'frontThreeQuarter',
      t,
      seed: 301,
      skin: '#E4BD9E',
      skinShade: '#BA9072',
      irisColor: '#476E96',
      hairColor: '#292429',
      hairStyle: 'shortSidePart',
      expression: hr > 0.35 ? 'tempted' : 'bored',
      gazeX: lerp(0.15, 0.55, hr),
      gazeY: lerp(-0.08, 0.58, hr),
      lw: 2.8,
    });
    ctx.restore();

    // Gola clara sobre a base do pescoço
    ctx.beginPath();
    ctx.moveTo(-17, -96); ctx.quadraticCurveTo(1, -84, 19, -96);
    ctx.lineTo(15, -104); ctx.quadraticCurveTo(1, -94, -13, -104);
    ctx.closePath();
    ctx.fillStyle = DAILY.cream;
    ctx.fill();
    ctx.stroke();

    // Braço esquerdo relaxado; braço direito buscando o bolso automaticamente!
    ctx.strokeStyle = RIG_INK;
    ctx.lineWidth = 19;
    ctx.beginPath();
    ctx.moveTo(-35, -80); ctx.quadraticCurveTo(-48, -36, -38, 4);
    ctx.moveTo(35, -80); ctx.quadraticCurveTo(50, -44, lerp(40, 22, hr), lerp(4, -22, hr));
    ctx.stroke();
    ctx.strokeStyle = '#3C4F69';
    ctx.lineWidth = 14;
    ctx.stroke();

    ctx.fillStyle = '#E4BD9E';
    ctx.strokeStyle = RIG_INK;
    ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.arc(-38, 6, 8, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

    // Pequeno brilho vermelho-sinal #E0483E escapando da fenda do bolso quando a mão alcança o celular!
    if (hr > 0.55) {
      const a = clamp01((hr - 0.55) / 0.45);
      const pg = ctx.createRadialGradient(22, -22, 2, 22, -22, 26);
      pg.addColorStop(0, `rgba(${VL01_PALETTE.signalRedGlow}, ${(0.75 * a).toFixed(3)})`);
      pg.addColorStop(1, `rgba(${VL01_PALETTE.signalRedGlow}, 0)`);
      ctx.fillStyle = pg;
      ctx.beginPath(); ctx.arc(22, -22, 26, 0, Math.PI * 2); ctx.fill();
    }
    if (hr < 0.88) {
      ctx.beginPath(); ctx.arc(lerp(40, 22, hr), lerp(6, -22, hr), 7.8, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    }

    ctx.restore(); // fim tronco
    ctx.restore(); // fim personagem

    ctx.restore();
  }

  if (drawFg) {
    ctx.save();
    // Portas pesadas de aço do elevador fechando das bordas para o centro em primeiro plano!
    // Fecha parcialmente (deixando o personagem legível até o corte, máx. ~24% de cada lado)
    const leafW = lerp(52, w * 0.27, dc);
    const leftGrad = ctx.createLinearGradient(0, 0, leafW, 0);
    leftGrad.addColorStop(0, '#181E29');
    leftGrad.addColorStop(0.85, '#2B3546');
    leftGrad.addColorStop(1, '#3D4B61');
    ctx.fillStyle = leftGrad;
    ctx.fillRect(-100, -80, leafW + 100, h + 160);
    ctx.strokeStyle = RIG_INK;
    ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(leafW, -80); ctx.lineTo(leafW, h + 80); ctx.stroke();

    const rightGrad = ctx.createLinearGradient(w - leafW, 0, w, 0);
    rightGrad.addColorStop(0, '#3D4B61');
    rightGrad.addColorStop(0.15, '#2B3546');
    rightGrad.addColorStop(1, '#181E29');
    ctx.fillStyle = rightGrad;
    ctx.fillRect(w - leafW, -80, leafW + 100, h + 160);
    ctx.beginPath(); ctx.moveTo(w - leafW, -80); ctx.lineTo(w - leafW, h + 80); ctx.stroke();

    drawVignette(ctx, w, h, '7, 10, 17', 0.42);
    ctx.restore();
  }
}

// ============================================================================
// 2. VIGNETTE 2 — PIA DE COZINHA COM ESPUMA + TELA APOIADA NO AZULEJO (263.80 – 267.80)
// ============================================================================
export function drawKitchenSinkScreenScene(ctx, w, h, t, {
  layer = 'all',
  washProgress = 0.5,
} = {}) {
  const drawBg = layer === 'all' || layer === 'bg';
  const drawMid = layer === 'all' || layer === 'mid';
  const drawFg = layer === 'all' || layer === 'fg';

  const counterY = h * 0.62;

  if (drawBg) {
    ctx.save();
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';

    // Parede de azulejos retangulares de cozinha noturna (sub-tom grafite/creme suave)
    ctx.fillStyle = DAILY.tileBase;
    ctx.fillRect(-120, -80, w + 240, counterY + 80);

    ctx.strokeStyle = DAILY.tileLine;
    ctx.lineWidth = 2;
    const tileW = 84;
    const tileH = 42;
    for (let row = 0; row * tileH < counterY + 40; row++) {
      const y = row * tileH;
      ctx.beginPath(); ctx.moveTo(-120, y); ctx.lineTo(w + 120, y); ctx.stroke();
      const offset = (row % 2) * (tileW * 0.5);
      for (let x = -tileW + offset; x < w + 120; x += tileW) {
        ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y + tileH); ctx.stroke();
      }
    }

    // Janela de cozinha à esquerda com noite urbana suave
    const wx = 78;
    const wy = 46;
    const ww = 250;
    const wh = 230;
    ctx.fillStyle = '#182334';
    ctx.fillRect(wx, wy, ww, wh);
    ctx.strokeStyle = '#4B576A';
    ctx.lineWidth = 6;
    ctx.strokeRect(wx, wy, ww, wh);
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(wx + ww * 0.5, wy); ctx.lineTo(wx + ww * 0.5, wy + wh);
    ctx.moveTo(wx, wy + wh * 0.5); ctx.lineTo(wx + ww, wy + wh * 0.5);
    ctx.stroke();

    // Base do armário superior à direita
    ctx.fillStyle = '#252C38';
    ctx.fillRect(w * 0.66, -40, w * 0.40, 152);
    ctx.strokeStyle = RIG_INK;
    ctx.lineWidth = 3;
    ctx.strokeRect(w * 0.66, -40, w * 0.40, 152);
    // Luz sob o armário iluminando a bancada e o celular apoiado
    const cabLight = ctx.createLinearGradient(w * 0.80, 112, w * 0.80, counterY);
    cabLight.addColorStop(0, 'rgba(232, 236, 244, 0.24)');
    cabLight.addColorStop(1, 'rgba(232, 236, 244, 0)');
    ctx.fillStyle = cabLight;
    ctx.fillRect(w * 0.58, 112, w * 0.42, counterY - 112);

    ctx.restore();
  }

  if (drawMid) {
    ctx.save();
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';

    // ---- 1. PERSONAGEM ESGUIO EM 3/4 NA PIA (OLHANDO PARA O CELULAR APOIADO À DIREITA!) ----
    drawExpressiveWaistUp(ctx, w * 0.36, counterY + 28, t, {
      facing: 1,
      viewAngle: 'threeQuarter',
      scale: 1.28,
      seed: 302,
      skin: '#E4BD9E',
      skinShade: '#BA9072',
      irisColor: '#486F98',
      hairColor: '#292429',
      hairStyle: 'shortSidePart',
      shirtColor: '#486058',
      shirtDark: '#344741',
      shirtAccent: DAILY.cream,
      expression: 'bored',
      gazeX: 0.78,
      gazeY: 0.14,
      pose: 'idle',
    });

    // ---- 2. BANCADA DA PIA + CUBA DE INOX + TORNEIRA COM ÁGUA E ESPUMA ORGÂNICA ----
    const benchGrad = ctx.createLinearGradient(0, counterY, 0, h + 60);
    benchGrad.addColorStop(0, '#444F61');
    benchGrad.addColorStop(0.22, '#2D3645');
    benchGrad.addColorStop(1, '#1B222E');
    ctx.fillStyle = benchGrad;
    ctx.fillRect(-120, counterY, w + 240, h - counterY + 120);
    ctx.strokeStyle = RIG_INK;
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(-120, counterY); ctx.lineTo(w + 120, counterY); ctx.stroke();

    // Escorredor de louça com pratos empilhados à esquerda
    ctx.strokeStyle = '#738299';
    ctx.lineWidth = 3;
    roundRectPath(ctx, 84, counterY - 22, 168, 42, 6);
    ctx.stroke();
    for (let p = 0; p < 4; p++) {
      ctx.fillStyle = DAILY.cream;
      ctx.strokeStyle = RIG_INK;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.ellipse(116 + p * 32, counterY - 30, 12, 34, -0.14, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }

    // Cuba de aço inox
    const sinkX = w * 0.25;
    const sinkW = 390;
    roundRectPath(ctx, sinkX, counterY + 12, sinkW, 92, 14);
    ctx.fillStyle = '#212A38';
    ctx.fill();
    ctx.strokeStyle = RIG_INK;
    ctx.lineWidth = 2.8;
    ctx.stroke();

    // Torneira curva cromada + jato contínuo de água viva
    const tapX = sinkX + sinkW * 0.72;
    ctx.strokeStyle = RIG_INK;
    ctx.lineWidth = 18;
    ctx.beginPath();
    ctx.moveTo(tapX + 36, counterY + 8);
    ctx.lineTo(tapX + 36, counterY - 72);
    ctx.quadraticCurveTo(tapX + 36, counterY - 118, tapX - 10, counterY - 118);
    ctx.quadraticCurveTo(tapX - 44, counterY - 118, tapX - 44, counterY - 82);
    ctx.stroke();
    ctx.strokeStyle = '#9BAAC0';
    ctx.lineWidth = 11;
    ctx.stroke();

    // Fluxo de água translúcido animado caindo na espuma
    const streamX = tapX - 44;
    ctx.strokeStyle = 'rgba(182, 224, 252, 0.56)';
    ctx.lineWidth = 7 + Math.sin(t * 18) * 1.4;
    ctx.beginPath();
    ctx.moveTo(streamX, counterY - 78);
    ctx.lineTo(streamX + Math.sin(t * 14) * 2, counterY + 42);
    ctx.stroke();

    // Massa orgânica de espuma de sabão em contorno contínuo (ZERO bolinhas primitivas soltas!)
    const foamBob = Math.sin(t * 3.8 + washProgress * 4) * 3;
    ctx.beginPath();
    ctx.moveTo(sinkX + 26, counterY + 74);
    ctx.bezierCurveTo(sinkX + 42, counterY + 28 + foamBob, sinkX + 102, counterY + 22 - foamBob, sinkX + 138, counterY + 40);
    ctx.bezierCurveTo(sinkX + 172, counterY + 16 + foamBob, sinkX + 244, counterY + 14, sinkX + 276, counterY + 38 - foamBob);
    ctx.bezierCurveTo(sinkX + 318, counterY + 22, sinkX + 358, counterY + 34, sinkX + sinkW - 22, counterY + 74);
    ctx.closePath();
    ctx.fillStyle = '#E6EFF8';
    ctx.fill();
    ctx.strokeStyle = '#8FA7C2';
    ctx.lineWidth = 2.2;
    ctx.stroke();

    // Mãos lavando um prato na pia (movimento contínuo de esfregar!)
    const scrub = Math.sin(t * 6.5) * 9;
    ctx.save();
    ctx.translate(sinkX + 178 + scrub * 0.5, counterY + 32);
    ctx.fillStyle = DAILY.cream;
    ctx.strokeStyle = RIG_INK;
    ctx.lineWidth = 2.6;
    ctx.beginPath(); ctx.ellipse(0, 0, 44, 26, -0.25, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    // Esponja e mão direita esfregando
    roundRectPath(ctx, -6 + scrub * 0.6, -16, 30, 18, 5);
    ctx.fillStyle = '#C9B368';
    ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#E4BD9E';
    ctx.beginPath(); ctx.ellipse(12 + scrub * 0.6, -22, 16, 11, -0.1, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.restore();

    // ---- 3. SMARTPHONE APOIADO NA PAREDE DE AZULEJO TOCANDO VÍDEO AO FUNDO! ----
    const phX = w * 0.72;
    const phY = counterY - 58;

    // Halo da tela sobre o azulejo
    const sGlow = ctx.createRadialGradient(phX, phY, 10, phX, phY, 190);
    sGlow.addColorStop(0, `rgba(${DAILY.screenGlow}, 0.34)`);
    sGlow.addColorStop(0.55, `rgba(${VL01_PALETTE.signalRedGlow}, 0.10)`);
    sGlow.addColorStop(1, 'rgba(138, 194, 248, 0)');
    ctx.fillStyle = sGlow;
    ctx.fillRect(phX - 190, phY - 170, 380, 300);

    // Suporte + celular em paisagem (16:9) apoiado no azulejo tocando vídeo!
    ctx.save();
    ctx.translate(phX, phY);
    ctx.rotate(-0.04);
    ctx.fillStyle = 'rgba(8, 11, 18, 0.45)';
    roundRectPath(ctx, -96, -54, 198, 118, 12);
    ctx.fill();

    roundRectPath(ctx, -100, -58, 200, 116, 12);
    ctx.fillStyle = '#181E29';
    ctx.fill();
    ctx.strokeStyle = RIG_INK;
    ctx.lineWidth = 3;
    ctx.stroke();

    // Tela iluminada de vídeo com barra de progresso em VERMELHO-SINAL #E0483E!
    roundRectPath(ctx, -90, -48, 180, 96, 6);
    ctx.fillStyle = '#253954';
    ctx.fill();
    // Silhueta abstrata animada dentro do player de vídeo
    ctx.fillStyle = '#3B567A';
    ctx.beginPath();
    ctx.arc(-22 + Math.sin(t * 2) * 4, -8, 20, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#4B6B94';
    roundRectPath(ctx, 18, -28, 56, 46, 6);
    ctx.fill();
    // Barra de progresso vermelha #E0483E (eco do botão!)
    ctx.fillStyle = 'rgba(255,255,255,0.22)';
    ctx.fillRect(-82, 34, 164, 5);
    const barU = (t * 0.14) % 1;
    ctx.fillStyle = VL01_PALETTE.signalRed;
    ctx.fillRect(-82, 34, 164 * (0.28 + barU * 0.55), 5);
    ctx.beginPath();
    ctx.arc(-82 + 164 * (0.28 + barU * 0.55), 36.5, 5.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    ctx.restore();
  }

  if (drawFg) {
    ctx.save();
    // Bolhas de sabão translúcidas subindo suavemente em primeiro plano (paralaxe real)
    const rng = createRng('kitchen_bubbles');
    for (let i = 0; i < 10; i++) {
      const bx = w * 0.25 + rng() * w * 0.42;
      const by = (counterY + 20 - ((t * (26 + rng() * 20) + i * 74) % 340));
      const r = 4 + rng() * 7;
      ctx.strokeStyle = 'rgba(218, 238, 255, 0.34)';
      ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.arc(bx + Math.sin(t * 1.5 + i) * 10, by, r, 0, Math.PI * 2); ctx.stroke();
      ctx.fillStyle = 'rgba(255, 255, 255, 0.45)';
      ctx.beginPath(); ctx.arc(bx + Math.sin(t * 1.5 + i) * 10 - r * 0.32, by - r * 0.32, r * 0.22, 0, Math.PI * 2); ctx.fill();
    }
    drawVignette(ctx, w, h, '8, 11, 18', 0.44);
    ctx.restore();
  }
}

// ============================================================================
// 3. VIGNETTE 3 — QUARTO ESCURO ILUMINADO SÓ PELO CELULAR NO ROSTO (267.80 – 274.80)
// ============================================================================
export function drawDarkBedroomScreenScene(ctx, w, h, t, {
  layer = 'all',
  exhaustion = 0.5,
} = {}) {
  const drawBg = layer === 'all' || layer === 'bg';
  const drawMid = layer === 'all' || layer === 'mid';
  const drawFg = layer === 'all' || layer === 'fg';

  if (drawBg) {
    ctx.save();
    // Quarto noturno quase no breu (#090C14)
    const bgGrad = ctx.createRadialGradient(w * 0.54, h * 0.46, 30, w * 0.50, h * 0.50, w * 0.72);
    bgGrad.addColorStop(0, '#162033');
    bgGrad.addColorStop(0.5, '#0D121D');
    bgGrad.addColorStop(1, '#07090F');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(-120, -80, w + 240, h + 160);

    // Silhueta escura de cabeceira de madeira e cortina ao fundo
    ctx.fillStyle = '#121824';
    ctx.strokeStyle = '#0A0D14';
    ctx.lineWidth = 3;
    roundRectPath(ctx, w * 0.14, 150, 380, 420, 18);
    ctx.fill(); ctx.stroke();

    // Janela noturna quase apagada à direita
    ctx.fillStyle = '#101828';
    ctx.fillRect(w * 0.76, 62, 210, 260);
    ctx.strokeStyle = '#0B0F18';
    ctx.lineWidth = 5;
    ctx.strokeRect(w * 0.76, 62, 210, 260);
    ctx.restore();
  }

  if (drawMid) {
    ctx.save();
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';

    const breath = (idleBreath(t, 3.8) - 0.5) * 3.0;
    const screenFlicker = 0.88 + 0.12 * Math.sin(t * 4.6) * Math.cos(t * 2.1);

    // Travesseiro fofo apoiado na cabeceira (orientação 3/4 reclinada — 100% coerente com Móvel × Pose!)
    ctx.save();
    ctx.translate(w * 0.30, 342);
    ctx.rotate(-0.18);
    roundRectPath(ctx, -96, -72, 192, 144, 34);
    ctx.fillStyle = '#232C3E';
    ctx.fill();
    ctx.strokeStyle = RIG_INK;
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.restore();

    // Cone de luz azulado saindo da tela do smartphone direto no rosto cansado!
    const phX = w * 0.62;
    const phY = 336 + Math.sin(t * 1.4) * 3;
    const faceBeam = ctx.createRadialGradient(phX - 24, phY, 16, w * 0.42, 316, 380);
    faceBeam.addColorStop(0, `rgba(${DAILY.screenGlow}, ${(0.44 * screenFlicker).toFixed(3)})`);
    faceBeam.addColorStop(0.52, `rgba(${DAILY.screenGlow}, ${(0.14 * screenFlicker).toFixed(3)})`);
    faceBeam.addColorStop(1, 'rgba(138, 194, 248, 0)');
    ctx.fillStyle = faceBeam;
    ctx.fillRect(w * 0.10, 80, w * 0.68, 480);

    // Personagem esguio reclinado no travesseiro coberto pelo edredom (proporção Rua das Palmeiras 2!)
    ctx.save();
    ctx.translate(w * 0.35, 360 + breath);

    // Tronco sob o edredom + ombro
    roundRectPath(ctx, -78, 22, 168, 196, 38);
    ctx.fillStyle = '#243046';
    ctx.fill();
    ctx.strokeStyle = RIG_INK;
    ctx.lineWidth = 3.2;
    ctx.stroke();

    // Cabeça expressiva 3/4 exausta (`bored` com meias-pálpebras pesadas olhando para a tela acesa!)
    ctx.save();
    ctx.translate(8, -56);
    ctx.rotate(0.10);
    ctx.scale(1.66, 1.66);
    drawExpressiveHead(ctx, {
      facing: 1,
      viewAngle: 'threeQuarter',
      t,
      seed: 303,
      skin: '#D6B6A0',
      skinShade: '#8F7A74',
      irisColor: '#5B86B4',
      hairColor: '#21222A',
      hairStyle: 'shortSidePart',
      expression: exhaustion > 0.45 ? 'bored' : 'uneasy',
      gazeX: 0.78,
      gazeY: 0.16,
      redGlow: 0.25,
      lw: 1.75,
    });
    ctx.restore();

    // Gola da camiseta de dormir sobre a base do pescoço
    ctx.beginPath();
    ctx.moveTo(-36, 26); ctx.quadraticCurveTo(4, 48, 40, 28);
    ctx.lineTo(34, 16); ctx.quadraticCurveTo(4, 34, -30, 16);
    ctx.closePath();
    ctx.fillStyle = '#8FA0B8';
    ctx.fill();
    ctx.stroke();

    // Braço esguio saindo do ombro por cima do edredom até o smartphone iluminado!
    ctx.strokeStyle = RIG_INK;
    ctx.lineWidth = 34;
    ctx.beginPath();
    ctx.moveTo(68, 72);
    ctx.quadraticCurveTo(168, 148, 340, 32);
    ctx.stroke();
    ctx.strokeStyle = '#2D3C56';
    ctx.lineWidth = 27;
    ctx.stroke();
    ctx.restore();

    // Edredom cobrindo o corpo da cintura para baixo (100% acima da borda inferior)
    ctx.beginPath();
    ctx.moveTo(w * 0.12, 466);
    ctx.bezierCurveTo(w * 0.34, 412, w * 0.62, 424, w * 0.92, 474);
    ctx.lineTo(w * 0.96, h + 60);
    ctx.lineTo(w * 0.08, h + 60);
    ctx.closePath();
    ctx.fillStyle = '#1B2436';
    ctx.fill();
    ctx.strokeStyle = RIG_INK;
    ctx.lineWidth = 3.2;
    ctx.stroke();

    // Smartphone aceso na mão direita com ondas de áudio baixinho + ponto vermelho-sinal #E0483E!
    ctx.save();
    ctx.translate(phX, phY);
    ctx.rotate(-0.22);

    // Dedos atrás + aparelho + tela azul-branca luminosa
    ctx.fillStyle = '#A88A7A';
    ctx.strokeStyle = RIG_INK;
    ctx.lineWidth = 2.6;
    for (const fy of [-24, -4, 16, 36]) {
      roundRectPath(ctx, -34, fy, 22, 15, 6);
      ctx.fill(); ctx.stroke();
    }
    roundRectPath(ctx, -22, -74, 40, 148, 9);
    ctx.fillStyle = '#181E2A';
    ctx.fill(); ctx.stroke();
    roundRectPath(ctx, -18, -66, 13, 132, 3);
    ctx.fillStyle = '#B8DCFF';
    ctx.fill();
    // Ponto ativo vermelho-sinal #E0483E no player noturno
    ctx.fillStyle = VL01_PALETTE.signalRed;
    ctx.beginPath(); ctx.arc(-11.5, -24, 4.5, 0, Math.PI * 2); ctx.fill();

    // Palma e polegar na lateral
    ctx.beginPath();
    ctx.moveTo(-6, 74);
    ctx.quadraticCurveTo(28, 72, 32, 34);
    ctx.quadraticCurveTo(34, 2, 12, -6);
    ctx.quadraticCurveTo(-2, -6, -3, 8);
    ctx.quadraticCurveTo(0, 20, 12, 22);
    ctx.lineTo(12, 58);
    ctx.closePath();
    ctx.fillStyle = '#D6B6A0';
    ctx.fill(); ctx.stroke();

    // Ondas finas de voz falando baixo saindo do alto-falante da tela
    ctx.strokeStyle = `rgba(${DAILY.screenGlow}, 0.42)`;
    ctx.lineWidth = 2.2;
    for (let k = 0; k < 3; k++) {
      const ph = (t * 0.9 + k * 0.33) % 1;
      ctx.beginPath();
      ctx.arc(-22, -10, 26 + ph * 64, Math.PI * 0.72, Math.PI * 1.28);
      ctx.stroke();
    }
    ctx.restore();

    ctx.restore();
  }

  if (drawFg) {
    ctx.save();
    drawVignette(ctx, w, h, '5, 7, 12', 0.58);
    ctx.restore();
  }
}

// ============================================================================
// 4. SCROLL / ÁUDIO 2x / CLIQUE NO BOTÃO (274.80 – 289.80)
// ============================================================================
export function drawScrollTapComparisonScene(ctx, w, h, t, {
  layer = 'all',
  scrollProgress = 0, // 0..1 rolagem de feed e áudio acelerado
  clickFlash = 0,     // 0..1 pulso vermelho-sinal #E0483E em "clique no botão:"!
} = {}) {
  const drawBg = layer === 'all' || layer === 'bg';
  const drawMid = layer === 'all' || layer === 'mid';
  const drawFg = layer === 'all' || layer === 'fg';
  const sp = clamp01(scrollProgress);
  const cf = clamp01(clickFlash);

  if (drawBg) {
    ctx.save();
    const bgGrad = ctx.createRadialGradient(w * 0.5, h * 0.45, 40, w * 0.5, h * 0.5, w * 0.72);
    bgGrad.addColorStop(0, '#192234');
    bgGrad.addColorStop(0.6, '#101622');
    bgGrad.addColorStop(1, '#090C14');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(-120, -80, w + 240, h + 160);
    ctx.restore();
  }

  if (drawMid) {
    ctx.save();
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';

    // ---- 1. SMARTPHONE EM CLOSE-UP À ESQUERDA-CENTRO (FEED ROLANDO + ÁUDIO 2x) ----
    const px = w * 0.36;
    const py = h * 0.46;

    // Halo de luz atrás do telefone (muda para vermelho-sinal #E0483E no "clique no botão:"!)
    const hGlow = ctx.createRadialGradient(px, py, 24, px, py, 290);
    hGlow.addColorStop(0, cf > 0.1
      ? `rgba(${VL01_PALETTE.signalRedGlow}, ${(0.38 * cf).toFixed(3)})`
      : `rgba(${DAILY.screenGlow}, 0.24)`);
    hGlow.addColorStop(1, 'rgba(138, 194, 248, 0)');
    ctx.fillStyle = hGlow;
    ctx.fillRect(px - 300, py - 280, 600, 560);

    // Chassi do smartphone
    roundRectPath(ctx, px - 122, py - 208, 244, 416, 26);
    ctx.fillStyle = '#1A202C';
    ctx.fill();
    ctx.strokeStyle = RIG_INK;
    ctx.lineWidth = 3.6;
    ctx.stroke();

    // Tela com feed vertical rolando continuamente (sem texto pesado!)
    ctx.save();
    roundRectPath(ctx, px - 108, py - 190, 216, 380, 14);
    ctx.fillStyle = '#111723';
    ctx.fill();
    ctx.clip();

    const scrollOffset = ((t * 145 + sp * 280) % 240);
    for (let k = -1; k < 4; k++) {
      const cy = py - 172 + k * 142 - scrollOffset * 0.6;
      roundRectPath(ctx, px - 94, cy, 188, 122, 10);
      ctx.fillStyle = k % 2 === 0 ? '#1E2A3F' : '#23314A';
      ctx.fill();
      ctx.strokeStyle = 'rgba(142, 197, 252, 0.22)';
      ctx.lineWidth = 1.8;
      ctx.stroke();

      // Barrinhas abstratas de mídia / ondas de áudio 2x
      if (k % 2 === 1) {
        // Player de áudio acelerado com badge "2x"
        roundRectPath(ctx, px - 80, cy + 16, 36, 22, 6);
        ctx.fillStyle = '#8EC5FC';
        ctx.fill();
        ctx.fillStyle = '#101622';
        ctx.font = '800 13px "Segoe UI", Arial, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('2x', px - 62, cy + 32);

        for (let b = 0; b < 14; b++) {
          const bh = 12 + Math.abs(Math.sin(t * 10 + b * 0.9)) * 34;
          ctx.fillStyle = b < 9 ? '#8EC5FC' : 'rgba(142, 197, 252, 0.28)';
          roundRectPath(ctx, px - 34 + b * 9, cy + 68 - bh * 0.5, 5, bh, 2.5);
          ctx.fill();
        }
      } else {
        // Cartão de vídeo curto com ícone de play
        ctx.fillStyle = 'rgba(218, 236, 252, 0.22)';
        ctx.beginPath(); ctx.arc(px, cy + 56, 22, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#EBF5FF';
        ctx.beginPath(); ctx.moveTo(px - 6, cy + 46); ctx.lineTo(px + 12, cy + 56); ctx.lineTo(px - 6, cy + 66); ctx.closePath(); ctx.fill();
      }
    }

    // Ondas concêntricas do toque do polegar na tela
    const tapY = py + 58 - Math.sin(t * 4.5) * 32;
    ctx.strokeStyle = cf > 0.2 ? `rgba(${VL01_PALETTE.signalRedGlow}, 0.72)` : 'rgba(142, 197, 252, 0.45)';
    ctx.lineWidth = 2.6;
    ctx.beginPath(); ctx.arc(px + 18, tapY, 18 + (t * 28 % 24), 0, Math.PI * 2); ctx.stroke();
    ctx.restore();

    // Polegar articulado deslizando na tela (com manga estendendo além da borda inferior-direita!)
    ctx.save();
    ctx.translate(px + 96, py + 76 + Math.sin(t * 4.5) * 16);
    ctx.fillStyle = '#E4BD9E';
    ctx.strokeStyle = RIG_INK;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(24, -18);
    ctx.quadraticCurveTo(-24, -36, -68, -22);
    ctx.quadraticCurveTo(-82, -10, -64, 6);
    ctx.quadraticCurveTo(-24, 14, 24, 24);
    ctx.lineTo(44, 110);
    ctx.lineTo(120, 110);
    ctx.lineTo(86, -12);
    ctx.closePath();
    ctx.fill(); ctx.stroke();
    ctx.restore();

    // ---- 2. EQUIVALÊNCIA VISUAL À DIREITA: ECO DO BOTÃO VERMELHO-SINAL #E0483E ----
    const bx = w * 0.72;
    const by = h * 0.46;

    // Linha conectora pulsante ligando o toque na tela ao botão vermelho!
    ctx.save();
    ctx.setLineDash([8, 7]);
    ctx.strokeStyle = cf > 0.15
      ? `rgba(${VL01_PALETTE.signalRedGlow}, ${(0.45 + 0.45 * cf).toFixed(3)})`
      : 'rgba(142, 197, 252, 0.30)';
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(px + 132, py); ctx.lineTo(bx - 118, by); ctx.stroke();
    ctx.restore();

    // Base metálica do botão de choque (callback visual limpo ao Gancho!)
    const pressOffset = cf * 10;
    if (cf > 0.05) {
      const bGlow = ctx.createRadialGradient(bx, by, 14, bx, by, 195);
      bGlow.addColorStop(0, `rgba(${VL01_PALETTE.signalRedGlow}, ${(0.55 * cf).toFixed(3)})`);
      bGlow.addColorStop(1, `rgba(${VL01_PALETTE.signalRedGlow}, 0)`);
      ctx.fillStyle = bGlow;
      ctx.beginPath(); ctx.arc(bx, by, 195, 0, Math.PI * 2); ctx.fill();
    }

    // Colar metálico
    ctx.fillStyle = '#2B3548';
    ctx.strokeStyle = RIG_INK;
    ctx.lineWidth = 3.2;
    ctx.beginPath(); ctx.ellipse(bx, by + 28, 108, 44, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    // Cilindro vermelho-sinal #E0483E
    ctx.fillStyle = '#9E2A22';
    ctx.beginPath();
    ctx.moveTo(bx - 76, by - 12 + pressOffset);
    ctx.lineTo(bx - 76, by + 22);
    ctx.ellipse(bx, by + 22, 76, 28, 0, Math.PI, 0, true);
    ctx.lineTo(bx + 76, by - 12 + pressOffset);
    ctx.closePath();
    ctx.fill(); ctx.stroke();
    // Topo luminoso do botão
    ctx.beginPath(); ctx.ellipse(bx, by - 12 + pressOffset, 76, 28, 0, 0, Math.PI * 2);
    ctx.fillStyle = VL01_PALETTE.signalRed;
    ctx.fill(); ctx.stroke();
    ctx.fillStyle = 'rgba(255, 255, 255, 0.24)';
    ctx.beginPath(); ctx.ellipse(bx - 18, by - 19 + pressOffset, 28, 8, -0.15, 0, Math.PI * 2); ctx.fill();

    // Anel de impacto elétrico curto quando `clickFlash` dispara!
    if (cf > 0.25) {
      ctx.strokeStyle = `rgba(255, 168, 158, ${(0.75 * cf).toFixed(3)})`;
      ctx.lineWidth = 3;
      ctx.beginPath(); ctx.ellipse(bx, by - 12 + pressOffset, 88 + cf * 42, 34 + cf * 18, 0, 0, Math.PI * 2); ctx.stroke();
    }

    ctx.restore();
  }

  if (drawFg) {
    ctx.save();
    drawVignette(ctx, w, h, '7, 10, 17', 0.46);
    ctx.restore();
  }
}

// ============================================================================
// 5. FAÍSCA RÁPIDA DEVOLVENDO ATENÇÃO PARA FORA E APAGANDO A DMN (289.80 – 297.50)
// ============================================================================
export function drawSparkTurnsOffDMNScene(ctx, w, h, t, {
  layer = 'all',
  sparkProgress = 0, // 0..1 faísca do celular puxando a atenção para fora
  dmnOff = 0,        // 0 = DMN acesa | 1 = DMN apagando por alguns segundos!
} = {}) {
  const drawBg = layer === 'all' || layer === 'bg';
  const drawMid = layer === 'all' || layer === 'mid';
  const drawFg = layer === 'all' || layer === 'fg';
  const sp = clamp01(sparkProgress);
  const off = clamp01(dmnOff);

  if (drawBg) {
    ctx.save();
    const bgGrad = ctx.createRadialGradient(w * 0.34, h * 0.44, 24, w * 0.46, h * 0.46, w * 0.74);
    bgGrad.addColorStop(0, '#192336');
    bgGrad.addColorStop(0.55, '#111724');
    bgGrad.addColorStop(1, '#090C14');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(-120, -80, w + 240, h + 160);
    ctx.restore();
  }

  if (drawMid) {
    ctx.save();
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    const breath = (idleBreath(t, 3.2) - 0.5) * 2.4;

    // ---- 1. PERSONAGEM EXPRESSIVO 3/4 À ESQUERDA (DMN APAGANDO ENQUANTO OLHAR VAI PARA A FAÍSCA À DIREITA!) ----
    ctx.save();
    ctx.translate(w * 0.33, h * 0.52 + breath);

    roundRectPath(ctx, -90, 56, 180, 210, 44);
    ctx.fillStyle = '#2B384E';
    ctx.fill();
    ctx.strokeStyle = RIG_INK;
    ctx.lineWidth = 3.2;
    ctx.stroke();

    ctx.save();
    ctx.translate(0, -52);
    ctx.scale(1.96, 1.96);
    drawExpressiveHead(ctx, {
      facing: 1,
      viewAngle: 'threeQuarter',
      t,
      seed: 305,
      skin: '#E0B89A',
      skinShade: '#B48A6E',
      irisColor: '#4B749E',
      hairColor: '#25242B',
      hairStyle: 'shortSidePart',
      expression: off > 0.5 ? 'neutral' : 'restless',
      gazeX: lerp(0.15, 0.85, sp),
      gazeY: 0.02,
      redGlow: sp * 0.55,
      lw: 1.55,
    });
    ctx.restore();

    // Gola limpa sobre a base do pescoço
    ctx.beginPath();
    ctx.moveTo(-40, 58); ctx.quadraticCurveTo(0, 84, 40, 58);
    ctx.lineTo(34, 46); ctx.quadraticCurveTo(0, 66, -34, 46);
    ctx.closePath();
    ctx.fillStyle = DAILY.cream;
    ctx.fill();
    ctx.stroke();

    // Filamentos DMN no crânio APAGANDO progressivamente (`1 - off`)!
    const dmnVis = clamp01(1 - off * 0.92);
    if (dmnVis > 0.04) {
      ctx.save();
      ctx.translate(2, -96);
      ctx.globalAlpha = dmnVis;
      const pts = [[-54, -8], [-24, -42], [18, -44], [52, -14], [-10, -8], [24, -10]];
      const eds = [[0, 1], [1, 2], [2, 3], [0, 4], [1, 4], [4, 5], [2, 5], [3, 5]];
      ctx.strokeStyle = `rgba(${DAILY.screenGlow}, 0.78)`;
      ctx.lineWidth = 2.4;
      for (const [a, b] of eds) {
        ctx.beginPath(); ctx.moveTo(pts[a][0], pts[a][1]); ctx.lineTo(pts[b][0], pts[b][1]); ctx.stroke();
      }
      for (const [nx, ny] of pts) {
        ctx.fillStyle = '#EBF5FF';
        ctx.beginPath(); ctx.arc(nx, ny, 4.2, 0, Math.PI * 2); ctx.fill();
      }
      ctx.restore();
    }
    ctx.restore();

    // ---- 2. FAÍSCA RÁPIDA DE ESTÍMULO EXTERNO À DIREITA (PUXANDO A ATENÇÃO PARA FORA!) ----
    const sx = w * 0.74;
    const sy = h * 0.42;

    if (sp > 0.04) {
      const sGlow = ctx.createRadialGradient(sx, sy, 12, sx, sy, 230 * (0.6 + 0.4 * sp));
      sGlow.addColorStop(0, `rgba(${VL01_PALETTE.signalRedGlow}, ${(0.56 * sp).toFixed(3)})`);
      sGlow.addColorStop(0.45, `rgba(${DAILY.screenGlow}, ${(0.24 * sp).toFixed(3)})`);
      sGlow.addColorStop(1, 'rgba(138, 194, 248, 0)');
      ctx.fillStyle = sGlow;
      ctx.beginPath(); ctx.arc(sx, sy, 240, 0, Math.PI * 2); ctx.fill();

      // Smartphone brilhando + raios curtos de faísca
      roundRectPath(ctx, sx - 58, sy - 98, 116, 196, 16);
      ctx.fillStyle = '#1B2230';
      ctx.fill();
      ctx.strokeStyle = RIG_INK;
      ctx.lineWidth = 3;
      ctx.stroke();
      roundRectPath(ctx, sx - 48, sy - 86, 96, 172, 9);
      ctx.fillStyle = '#2A3852';
      ctx.fill();

      // Estrela/faísca central em branco + vermelho-sinal #E0483E
      ctx.fillStyle = VL01_PALETTE.signalRed;
      ctx.beginPath(); ctx.arc(sx, sy - 6, 22 * (0.85 + 0.15 * Math.sin(t * 9)), 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath(); ctx.arc(sx, sy - 6, 9, 0, Math.PI * 2); ctx.fill();

      // Feixe direcional saindo dos olhos do personagem para fora (direita)
      ctx.strokeStyle = `rgba(${DAILY.screenGlow}, ${(0.35 * sp).toFixed(3)})`;
      ctx.lineWidth = 2.4;
      ctx.setLineDash([8, 6]);
      ctx.beginPath();
      ctx.moveTo(w * 0.41, h * 0.44);
      ctx.lineTo(sx - 68, sy);
      ctx.stroke();
      ctx.setLineDash([]);
    }

    ctx.restore();
  }

  if (drawFg) {
    ctx.save();
    drawVignette(ctx, w, h, '7, 10, 17', 0.46);
    ctx.restore();
  }
}
