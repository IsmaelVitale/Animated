/**
 * library/props/cinematic-inserts.js
 * Cenas e insertos cinematográficos dedicados em 2D (desenhados sob medida —
 * NUNCA "zoom 400% no boneco inteiro"):
 * - drawSideStepShoeInsert: close baixo lateral no chão com sapato de perfil cruzando sol/sombra
 * - drawSeatedAntonioInChair: encenação real 3/4 sentado na cadeira de praia em escala real
 * - drawTremblingHandsOnArmrest: close dramático nas mãos enrugadas apertando o alumínio
 * - drawWatchDiagonalInsert: braço entrando naturalmente da diagonal inferior-esquerda com relógio
 * - drawRealClockTower: torre arquitetônica completa de alvenaria com telhado e mostrador clássico
 * - drawUltrasoundDropClose: mão em escala real soltando o ultrassom sobre o assento listrado
 * - drawTopDownMotionTrails: rastros longos de farol/lanterna de carros e pedestres em timelapse
 */

import { resolveEntityTime } from '../../engine/core/timeline.js';
import { sampleCurve, idleBreath, blinkAmount } from '../../engine/core/easing.js';
import { roundRectPath } from '../../engine/postfx/masks-and-lights.js';
import { drawUltrasoundPhoto } from './story-props.js';
import { drawClockSpeedBlur } from './timelapse-fx.js';

const OUTLINE = '#262930';

/**
 * Close baixo lateral no chão/calçada com sapato de perfil cruzando a linha azul -> amarelo.
 * Usado em 08_split_weeks (deslizando 1 cm na sombra) e 11_step_out (dando o passo pro sol!).
 */
export function drawSideStepShoeInsert(ctx, W, H, opts = {}) {
  const {
    splitX = W * 0.52,
    fullShadow = false,
    stepProgress = 0, // 0 = parado na sombra, 0..1 = ergue o calcanhar e pisa no sol amarelo!
    slidePx = 0, // usado no split-screen (deslizando 1 cm)
    impactWave = 0, // 0..1 onda dourada no chão após pisar no sol
    pantColor = '#5B6475',
    shoeColor = '#3A3E4A',
    soleColor = '#23262F',
  } = opts;

  const groundY = H * 0.72;
  ctx.save();
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  // ---- 1. CALÇADA EM PERSPECTIVA BAIXA + MEIO-FIO + ASFALTO ----
  // Parede/fachada desfocada ao fundo superior
  const wallGrad = ctx.createLinearGradient(0, 0, 0, groundY - 120);
  wallGrad.addColorStop(0, fullShadow ? '#222F4E' : '#8FA6BD');
  wallGrad.addColorStop(1, fullShadow ? '#324264' : '#CFD6DE');
  ctx.fillStyle = wallGrad;
  ctx.fillRect(-120, -120, W + 240, groundY);

  // Calçada em perspectiva
  const sideGrad = ctx.createLinearGradient(0, groundY - 110, 0, groundY + 120);
  sideGrad.addColorStop(0, '#D8CFC0');
  sideGrad.addColorStop(1, '#EFE8DA');
  ctx.fillStyle = sideGrad;
  ctx.fillRect(-120, groundY - 110, W + 240, 220);

  // Juntas de concreto em perspectiva diagonal
  ctx.strokeStyle = 'rgba(38, 41, 48, 0.24)';
  ctx.lineWidth = 3;
  for (let gx = -120; gx < W + 240; gx += 150) {
    ctx.beginPath();
    ctx.moveTo(gx + 36, groundY - 110);
    ctx.lineTo(gx - 48, groundY + 110);
    ctx.stroke();
  }

  // Meio-fio + asfalto em primeiro plano inferior
  ctx.fillStyle = '#B8B1A4';
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 4;
  ctx.fillRect(-120, groundY + 108, W + 240, 26);
  ctx.strokeRect(-120, groundY + 108, W + 240, 26);

  ctx.fillStyle = '#4A5160';
  ctx.fillRect(-120, groundY + 134, W + 240, H - groundY + 120);

  // Pequenas pedrinhas/texturas no concreto
  ctx.fillStyle = 'rgba(38, 41, 48, 0.16)';
  for (const [px, py, pr] of [[110, groundY + 24, 4], [250, groundY + 62, 3], [460, groundY + 18, 4.5], [590, groundY + 55, 3.5]]) {
    ctx.beginPath();
    ctx.arc(px, py, pr, 0, Math.PI * 2);
    ctx.fill();
  }

  // ---- 2. PÉ DE TRÁS (ancorado na sombra) ----
  if (!fullShadow) {
    drawProfileLegAndShoe(ctx, W * 0.20, groundY + 16, 1.0, 0, { pantColor, shoeColor, soleColor, dim: true });
  }

  // ---- 3. PÉ PRINCIPAL DE PERFIL (deslizando ou cruzando a linha!) ----
  const liftY = Math.sin(stepProgress * Math.PI) * 58;
  const tilt = Math.sin(stepProgress * Math.PI) * -0.18;
  const shoeX = fullShadow
    ? W * 0.44 + slidePx
    : W * 0.34 + stepProgress * (W * 0.32);

  // Sombra projetada do sapato no concreto
  ctx.fillStyle = 'rgba(15, 22, 38, 0.28)';
  ctx.beginPath();
  ctx.ellipse(shoeX + 26, groundY + 42, 82 - liftY * 0.25, 16, 0, 0, Math.PI * 2);
  ctx.fill();

  drawProfileLegAndShoe(ctx, shoeX, groundY + 34 - liftY, 1.24, tilt, { pantColor, shoeColor, soleColor });

  // ---- 4. DIVISÃO RÍGIDA SOMBRA AZUL VS. SOL AMARELO ----
  if (fullShadow) {
    ctx.fillStyle = 'rgba(16, 38, 92, 0.56)';
    ctx.fillRect(-120, -120, W + 240, H + 240);
  } else {
    // Sombra azul à esquerda
    ctx.fillStyle = 'rgba(16, 38, 92, 0.54)';
    ctx.fillRect(-120, -120, splitX + 120, H + 240);
    // Banho solar dourado à direita
    ctx.fillStyle = 'rgba(255, 224, 102, 0.18)';
    ctx.fillRect(splitX, -120, W + 120 - splitX, H + 240);
    // Borda rígida luminosa cortando o concreto
    ctx.strokeStyle = 'rgba(255, 246, 198, 0.72)';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(splitX, -120);
    ctx.lineTo(splitX, H + 120);
    ctx.stroke();
  }

  // Onda dourada + poeira no impacto do passo no sol
  if (impactWave > 0.01 && impactWave < 1) {
    ctx.save();
    ctx.strokeStyle = `rgba(255, 232, 128, ${(1 - impactWave).toFixed(2)})`;
    ctx.lineWidth = 6 * (1 - impactWave);
    ctx.beginPath();
    ctx.ellipse(shoeX + 34, groundY + 42, 30 + impactWave * 150, 10 + impactWave * 38, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  ctx.restore();
}

function drawProfileLegAndShoe(ctx, x, footY, scale, tilt, { pantColor, shoeColor, soleColor, dim = false }) {
  ctx.save();
  ctx.translate(x, footY);
  ctx.rotate(tilt);
  ctx.scale(scale, scale);
  if (dim) ctx.globalAlpha = 0.72;

  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 4;

  // Perna / barra da calça descendo limpa além da borda superior do quadro
  ctx.fillStyle = pantColor;
  ctx.beginPath();
  ctx.moveTo(-42, -980);
  ctx.lineTo(36, -980);
  ctx.lineTo(30, -56);
  ctx.lineTo(-46, -56);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Dobra da barra da calça
  roundRectPath(ctx, -50, -70, 84, 22, 6);
  ctx.fillStyle = '#4B5364';
  ctx.fill();
  ctx.stroke();

  // Meia discreta no tornozelo
  ctx.fillStyle = '#D5D2CA';
  ctx.fillRect(-34, -50, 56, 22);
  ctx.strokeRect(-34, -50, 56, 22);

  // Sapato de couro de perfil (calcanhar + peito do pé + bico arredondado)
  ctx.beginPath();
  ctx.moveTo(-48, -36);
  ctx.lineTo(-50, 4);
  ctx.lineTo(106, 4);
  ctx.quadraticCurveTo(118, -18, 92, -28);
  ctx.quadraticCurveTo(56, -34, 30, -44);
  ctx.lineTo(-42, -44);
  ctx.closePath();
  ctx.fillStyle = shoeColor;
  ctx.fill();
  ctx.stroke();

  // Sola + salto
  ctx.fillStyle = soleColor;
  roundRectPath(ctx, -52, 0, 160, 13, 4);
  ctx.fill();
  ctx.stroke();

  // Cadarço + brilho suave no bico
  ctx.strokeStyle = 'rgba(255,255,255,0.22)';
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.moveTo(64, -22);
  ctx.quadraticCurveTo(86, -20, 96, -10);
  ctx.stroke();

  ctx.strokeStyle = '#1B1E26';
  ctx.lineWidth = 3;
  for (const lx of [16, 28, 40]) {
    ctx.beginPath();
    ctx.moveTo(lx, -40);
    ctx.lineTo(lx + 6, -30);
    ctx.stroke();
  }

  ctx.restore();
}

/**
 * Seu Antônio REALMENTE SENTADO em perfil 3/4 dentro da cadeira de praia em escala real!
 * Suporta effortLean (0..1: inclinando o tronco pra frente apertando os braços de alumínio),
 * holdingUltrasound e timeScale.
 */
export function drawSeatedAntonioInChair(ctx, x, groundY, scale, t, opts = {}) {
  const {
    timeScale = 0.08,
    facing = -1, // -1 = olhando para esquerda (sol), +1 = olhando para direita
    effortLean = 0, // 0 = recostado, 1 = inclinando para frente fazendo força nos braços!
    expression = 'worried', // 'worried' | 'shocked' | 'effort' | 'calm'
    holdingUltrasound = false,
    showSweat = false,
    seed = 7,
  } = opts;

  const { localTime } = resolveEntityTime(t, timeScale);
  const breath = (idleBreath(localTime, 3.0) - 0.5) * 3;
  const blink = blinkAmount(localTime, { seed });

  ctx.save();
  ctx.translate(x, groundY);
  ctx.scale(scale * facing, scale);
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  const lw = 3.6;
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = lw;

  // Sombra realista no chão
  ctx.fillStyle = 'rgba(12, 18, 32, 0.28)';
  ctx.beginPath();
  ctx.ellipse(6, 4, 96, 15, 0, 0, Math.PI * 2);
  ctx.fill();

  // ---- 1. CADEIRA DE PRAIA EM ESCALA REAL (ESTRUTURA TRASEIRA + ENCOSTO) ----
  // Pernas de alumínio traseira e dianteira em X largo (altura do assento = -78 px)
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 12;
  ctx.beginPath();
  ctx.moveTo(-66, 0); ctx.lineTo(44, -84);
  ctx.moveTo(58, 0); ctx.lineTo(-48, -84);
  ctx.stroke();
  ctx.strokeStyle = '#C8D2DE';
  ctx.lineWidth = 6;
  ctx.stroke();

  // Encosto listrado alto (sustenta as costas inteiras do Seu Antônio!)
  ctx.save();
  ctx.translate(-52, -78);
  ctx.rotate(-0.24);
  roundRectPath(ctx, -16, -138, 34, 144, 11);
  ctx.fillStyle = '#3E7EC7';
  ctx.fill();
  ctx.save();
  ctx.clip();
  ctx.fillStyle = '#F5F7FA';
  for (let sy = -126; sy < 0; sy += 26) {
    ctx.fillRect(-18, sy, 38, 12);
  }
  ctx.restore();
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = lw;
  roundRectPath(ctx, -16, -138, 34, 144, 11);
  ctx.stroke();
  ctx.restore();

  // Assento listrado largo
  roundRectPath(ctx, -56, -86, 114, 24, 10);
  ctx.fillStyle = '#3E7EC7';
  ctx.fill();
  ctx.save();
  ctx.clip();
  ctx.fillStyle = '#F5F7FA';
  for (let sx = -44; sx < 56; sx += 24) {
    ctx.fillRect(sx, -88, 11, 28);
  }
  ctx.restore();
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = lw;
  roundRectPath(ctx, -56, -86, 114, 24, 10);
  ctx.stroke();

  // ---- 2. PERNAS DOBRADAS SENTADAS (COXAS HORIZONTAIS -> JOELHOS -> PÉS NO CHÃO) ----
  // Perna de trás
  ctx.fillStyle = '#4B5364';
  roundRectPath(ctx, -28, -94, 96, 26, 12);
  ctx.fill(); ctx.stroke();
  roundRectPath(ctx, 48, -84, 26, 82, 10);
  ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#2E323D';
  ctx.beginPath(); ctx.ellipse(72, -4, 22, 11, 0, Math.PI, 0); ctx.closePath(); ctx.fill(); ctx.stroke();

  // Perna da frente
  ctx.fillStyle = '#5B6475';
  roundRectPath(ctx, -34, -90, 96, 28, 12);
  ctx.fill(); ctx.stroke();
  roundRectPath(ctx, 40, -80, 28, 78, 10);
  ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#3A3E4A';
  ctx.beginPath(); ctx.ellipse(64, -2, 24, 12, 0, Math.PI, 0); ctx.closePath(); ctx.fill(); ctx.stroke();

  // ---- 3. TRONCO E CABEÇA INCLINÁVEIS (effortLean empurra o corpo pra frente!) ----
  ctx.save();
  ctx.translate(-22, -84 + breath);
  ctx.rotate(-0.18 + effortLean * 0.42);

  // Tronco (suéter bege)
  roundRectPath(ctx, -38, -116, 84, 118, 28);
  ctx.fillStyle = '#EDE7DA';
  ctx.fill();
  ctx.stroke();

  // Cabeça em 3/4 olhando para frente
  ctx.save();
  ctx.translate(10, -158);
  ctx.rotate(effortLean * 0.12);

  // Orelha traseira
  ctx.beginPath();
  ctx.arc(-44, 4, 11, 0, Math.PI * 2);
  ctx.fillStyle = '#EBC29E';
  ctx.fill(); ctx.stroke();

  // Cabeça oval
  ctx.beginPath();
  ctx.ellipse(0, 0, 50, 46, 0, 0, Math.PI * 2);
  ctx.fillStyle = '#EBC29E';
  ctx.fill(); ctx.stroke();

  // Cabelo branco lateral
  ctx.beginPath();
  ctx.ellipse(-40, -10, 14, 18, 0.25, 0, Math.PI * 2);
  ctx.fillStyle = '#E5E9F0';
  ctx.fill(); ctx.stroke();

  // Rosto 3/4 voltado para +X
  ctx.save();
  ctx.translate(14, 0);
  // Blush
  ctx.fillStyle = 'rgba(226, 108, 102, 0.36)';
  ctx.beginPath();
  ctx.ellipse(-20, 16, 10, 5.5, 0, 0, Math.PI * 2);
  ctx.ellipse(24, 16, 9, 5, 0, 0, Math.PI * 2);
  ctx.fill();

  // Olhos
  const open = expression === 'calm' ? 0.1 : (1 - blink);
  for (const [ex, er] of [[-14, 15], [20, 13.5]]) {
    ctx.save();
    ctx.translate(ex, -2);
    if (open <= 0.15) {
      ctx.beginPath(); ctx.arc(0, 2, er * 0.7, 0.15 * Math.PI, 0.85 * Math.PI);
      ctx.strokeStyle = OUTLINE; ctx.lineWidth = 3.2; ctx.stroke();
    } else {
      ctx.beginPath(); ctx.arc(0, 0, er, 0, Math.PI * 2);
      ctx.fillStyle = '#FFFFFF'; ctx.fill(); ctx.strokeStyle = OUTLINE; ctx.lineWidth = 3; ctx.stroke();
      ctx.beginPath(); ctx.arc(3.5, 1, er * 0.56, 0, Math.PI * 2);
      ctx.fillStyle = '#4A6E94'; ctx.fill();
      ctx.beginPath(); ctx.arc(3.5, 1, er * 0.28, 0, Math.PI * 2);
      ctx.fillStyle = '#1B202B'; ctx.fill();
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath(); ctx.arc(1, -3, er * 0.22, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
  }

  // Sobrancelhas
  ctx.strokeStyle = '#9BA4B5';
  ctx.lineWidth = 4.6;
  if (expression === 'effort') {
    ctx.beginPath(); ctx.moveTo(-26, -22); ctx.lineTo(-4, -17); ctx.moveTo(8, -17); ctx.lineTo(30, -23); ctx.stroke();
  } else if (expression === 'shocked') {
    ctx.beginPath(); ctx.moveTo(-26, -24); ctx.quadraticCurveTo(-14, -32, -4, -24); ctx.moveTo(8, -24); ctx.quadraticCurveTo(18, -32, 28, -24); ctx.stroke();
  } else {
    ctx.beginPath(); ctx.moveTo(-26, -20); ctx.quadraticCurveTo(-14, -26, -4, -22); ctx.moveTo(8, -22); ctx.quadraticCurveTo(18, -26, 28, -20); ctx.stroke();
  }

  // Nariz + boca
  ctx.strokeStyle = '#9C7354';
  ctx.lineWidth = 2.8;
  ctx.beginPath(); ctx.arc(5, 12, 4.5, 0.2 * Math.PI, 0.8 * Math.PI); ctx.stroke();

  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 3;
  if (expression === 'shocked') {
    ctx.beginPath(); ctx.ellipse(2, 26, 7.5, 10.5, 0, 0, Math.PI * 2);
    ctx.fillStyle = '#6D1D24'; ctx.fill(); ctx.stroke();
  } else if (expression === 'effort') {
    ctx.beginPath(); ctx.moveTo(-10, 26); ctx.lineTo(14, 24); ctx.stroke();
  } else {
    ctx.beginPath(); ctx.moveTo(-10, 26); ctx.quadraticCurveTo(-3, 21, 4, 26); ctx.quadraticCurveTo(10, 30, 15, 25); ctx.stroke();
  }
  ctx.restore(); // rosto

  if (showSweat) {
    ctx.fillStyle = '#A8D8F8';
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(-18, -24);
    ctx.quadraticCurveTo(-11, -12, -18, -6);
    ctx.quadraticCurveTo(-25, -12, -18, -24);
    ctx.fill(); ctx.stroke();
  }
  ctx.restore(); // cabeça

  // Braço da frente apoiado com força no apoio de braço da cadeira!
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 28;
  ctx.beginPath();
  ctx.moveTo(4, -90);
  ctx.quadraticCurveTo(22, -46, 56, -34 + effortLean * 10);
  ctx.stroke();
  ctx.strokeStyle = '#EDE7DA';
  ctx.lineWidth = 20;
  ctx.stroke();

  // Mão segurando o apoio de alumínio (ou segurando o ultrassom!)
  ctx.beginPath();
  ctx.arc(58, -32 + effortLean * 10, 14, 0, Math.PI * 2);
  ctx.fillStyle = '#EBC29E';
  ctx.fill();
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = lw;
  ctx.stroke();

  if (holdingUltrasound) {
    drawUltrasoundPhoto(ctx, 74, -22, 0.28, 0.25);
  }

  ctx.restore(); // tronco

  // ---- 4. APOIO DE BRAÇO DE ALUMÍNIO EM PRIMEIRO PLANO ----
  roundRectPath(ctx, -58, -114, 118, 15, 7);
  ctx.fillStyle = '#E4ECF5';
  ctx.fill();
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = lw;
  ctx.stroke();

  ctx.restore();
}

/**
 * Close dramático nas mãos enrugadas apertando o apoio de alumínio da cadeira
 * ("Mas o corpo dele parecia feito de chumbo.").
 */
export function drawTremblingHandsOnArmrest(ctx, W, H, localT) {
  const tremorX = Math.sin(localT * 34) * 3.2;
  const tremorY = Math.cos(localT * 41) * 2.8;

  ctx.save();
  ctx.translate(tremorX, tremorY);
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  // Tubo/apoio de alumínio horizontal em perspectiva forte no primeiro plano
  const armY = H * 0.62;
  ctx.fillStyle = '#DCE5F0';
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 5;
  roundRectPath(ctx, -40, armY, W + 80, 56, 22);
  ctx.fill();
  ctx.stroke();

  // Brilho metálico no topo do alumínio
  ctx.fillStyle = 'rgba(255, 255, 255, 0.52)';
  ctx.fillRect(-40, armY + 7, W + 80, 12);

  // Tecido listrado da cadeira visível abaixo do apoio
  ctx.save();
  ctx.beginPath();
  ctx.rect(-40, armY + 56, W + 80, H - armY);
  ctx.clip();
  ctx.fillStyle = '#3E7EC7';
  ctx.fillRect(-40, armY + 56, W + 80, H - armY);
  ctx.fillStyle = '#E8EFF7';
  for (let sx = -20; sx < W + 80; sx += 92) {
    ctx.fillRect(sx, armY + 56, 40, H - armY);
  }
  ctx.fillStyle = 'rgba(14, 34, 86, 0.45)';
  ctx.fillRect(-40, armY + 56, W + 80, H - armY);
  ctx.restore();

  // Manga do suéter bege descendo do canto superior esquerdo
  ctx.fillStyle = '#EDE7DA';
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(40, -40);
  ctx.lineTo(240, -40);
  ctx.lineTo(310, armY - 40);
  ctx.lineTo(130, armY - 10);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Mão enrugada agarrando com força o apoio de alumínio (dedos curvados sobre a barra!)
  ctx.save();
  ctx.translate(W * 0.48, armY + 8);
  // Dorso da mão
  roundRectPath(ctx, -108, -68, 210, 96, 38);
  ctx.fillStyle = '#EBC29E';
  ctx.fill();
  ctx.stroke();

  // 4 dedos curvados abraçando a barra de alumínio
  for (let i = 0; i < 4; i++) {
    const fx = -74 + i * 48;
    roundRectPath(ctx, fx, 6, 40, 62, 18);
    ctx.fillStyle = '#E3B48D';
    ctx.fill();
    ctx.stroke();
    // Linhas de articulação / idade nos dedos
    ctx.strokeStyle = '#AE7E5C';
    ctx.lineWidth = 2.8;
    ctx.beginPath();
    ctx.moveTo(fx + 10, 26); ctx.lineTo(fx + 30, 26);
    ctx.moveTo(fx + 12, 42); ctx.lineTo(fx + 28, 42);
    ctx.stroke();
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 5;
  }

  // Rugas sutis no dorso da mão + linhas de tremor HQ
  ctx.strokeStyle = '#B58562';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(-64, -34); ctx.quadraticCurveTo(-20, -42, 24, -32);
  ctx.moveTo(-52, -16); ctx.quadraticCurveTo(-8, -22, 34, -14);
  ctx.stroke();

  ctx.strokeStyle = 'rgba(215, 232, 255, 0.55)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(-128, -14, 24, Math.PI * 0.7, Math.PI * 1.3);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(124, -10, 24, -Math.PI * 0.3, Math.PI * 0.3);
  ctx.stroke();
  ctx.restore();

  // Foto do ultrassom presa frouxamente perto dos dedos (preparando Cena 9!)
  drawUltrasoundPhoto(ctx, W * 0.78, armY + 18, 0.52, 0.24);

  ctx.restore();
}

/**
 * Inserto natural de relógio de pulso entrando pela diagonal inferior-esquerda
 * (NUNCA braço flutuando solto no meio do céu!).
 */
export function drawWatchDiagonalInsert(ctx, W, H, localT, freezeMoment) {
  const { localTime } = resolveEntityTime(localT, [
    { t: 0, scale: 0.48 },
    { t: Math.max(0.4, freezeMoment), scale: 0.015 },
  ]);

  ctx.save();
  ctx.translate(W * 0.48, H * 0.56);
  ctx.rotate(-0.36); // entra naturalmente da diagonal inferior-esquerda!
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 5;

  // Manga bege entrando da borda inferior esquerda
  roundRectPath(ctx, -540, -86, 360, 172, 24);
  ctx.fillStyle = '#EDE7DA';
  ctx.fill();
  ctx.stroke();

  // Antebraço e mão seguindo para a direita
  roundRectPath(ctx, -200, -72, 460, 144, 62);
  ctx.fillStyle = '#EBC29E';
  ctx.fill();
  ctx.stroke();

  // Pulseira de couro
  roundRectPath(ctx, -64, -88, 128, 176, 18);
  ctx.fillStyle = '#5E4230';
  ctx.fill();
  ctx.stroke();

  // Caixa dourada + coroa
  roundRectPath(ctx, 96, -16, 20, 32, 6);
  ctx.fillStyle = '#D9B65A';
  ctx.fill(); ctx.stroke();

  ctx.beginPath();
  ctx.arc(0, 0, 108, 0, Math.PI * 2);
  ctx.fillStyle = '#D9B65A';
  ctx.fill(); ctx.stroke();

  // Mostrador clássico
  ctx.beginPath();
  ctx.arc(0, 0, 92, 0, Math.PI * 2);
  ctx.fillStyle = '#FCFBF6';
  ctx.fill(); ctx.stroke();

  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2 - Math.PI / 2;
    const maj = i % 3 === 0;
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = maj ? 5 : 2.8;
    ctx.beginPath();
    ctx.moveTo(Math.cos(a) * (maj ? 68 : 75), Math.sin(a) * (maj ? 68 : 75));
    ctx.lineTo(Math.cos(a) * 84, Math.sin(a) * 84);
    ctx.stroke();
  }

  // 18:00 exatas + ponteiro dos segundos desacelerando
  const hourAngle = Math.PI * 0.5;
  const minAngle = -Math.PI * 0.5;
  const secAngle = ((localTime % 60) / 60) * Math.PI * 2 - Math.PI / 2;

  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 7.5;
  ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(hourAngle) * 48, Math.sin(hourAngle) * 48); ctx.stroke();
  ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(minAngle) * 68, Math.sin(minAngle) * 68); ctx.stroke();
  ctx.strokeStyle = '#DF4436';
  ctx.lineWidth = 3.6;
  ctx.beginPath();
  ctx.moveTo(-Math.cos(secAngle) * 16, -Math.sin(secAngle) * 16);
  ctx.lineTo(Math.cos(secAngle) * 78, Math.sin(secAngle) * 78);
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(0, 0, 8, 0, Math.PI * 2);
  ctx.fillStyle = '#DF4436';
  ctx.fill(); ctx.strokeStyle = OUTLINE; ctx.lineWidth = 2.8; ctx.stroke();

  ctx.restore();

  // Véu azul da sombra sobre a cena + selo discreto 0.0001x após travar
  ctx.fillStyle = 'rgba(14, 34, 86, 0.24)';
  ctx.fillRect(-120, -120, W + 240, H + 240);

  if (localT >= freezeMoment) {
    const pop = sampleCurve('popSubtle', Math.min(1, (localT - freezeMoment) / 0.28)).value;
    ctx.save();
    ctx.translate(W * 0.74, H * 0.34);
    ctx.scale(pop, pop);
    roundRectPath(ctx, -74, -24, 148, 48, 24);
    ctx.fillStyle = '#142244';
    ctx.fill();
    ctx.strokeStyle = '#9BC2F5';
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.fillStyle = '#FFFFFF';
    ctx.font = '800 22px "Montserrat", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('0.0001x', 0, 1);
    ctx.restore();
  }
}

/**
 * Torre arquitetônica REAL do relógio da praça (apoiada no chão com alvenaria,
 * telhado inclinado, arco de sino e mostrador clássico — NUNCA flutuando no ar!).
 */
export function drawRealClockTower(ctx, centerX, groundY, scale, spinT, { darkFactor = 0.5 } = {}) {
  ctx.save();
  ctx.translate(centerX, groundY);
  ctx.scale(scale, scale);
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  const bodyW = 240;
  const bodyH = 470;
  const brick = darkFactor > 0.5 ? '#3C4763' : '#968E84';
  const trim = darkFactor > 0.5 ? '#2B344C' : '#7A736A';
  const roof = darkFactor > 0.5 ? '#202940' : '#4E5B73';

  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 4.5;

  // Base larga da torre apoiada no chão da praça
  ctx.fillStyle = trim;
  ctx.fillRect(-bodyW * 0.58, -80, bodyW * 1.16, 80);
  ctx.strokeRect(-bodyW * 0.58, -80, bodyW * 1.16, 80);

  // Corpo principal de pedra/alvenaria
  ctx.fillStyle = brick;
  ctx.fillRect(-bodyW * 0.5, -bodyH, bodyW, bodyH - 76);
  ctx.strokeRect(-bodyW * 0.5, -bodyH, bodyW, bodyH - 76);

  // Frisos horizontais de alvenaria
  ctx.strokeStyle = 'rgba(38,41,48,0.18)';
  ctx.lineWidth = 2.6;
  for (let y = -bodyH + 34; y < -82; y += 34) {
    ctx.beginPath();
    ctx.moveTo(-bodyW * 0.5, y);
    ctx.lineTo(bodyW * 0.5, y);
    ctx.stroke();
  }

  // Janela em arco no meio da torre
  ctx.fillStyle = darkFactor > 0.5 ? '#F4D574' : '#B9DCF0';
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 3.8;
  ctx.beginPath();
  ctx.arc(0, -180, 26, Math.PI, 0);
  ctx.lineTo(26, -120);
  ctx.lineTo(-26, -120);
  ctx.closePath();
  ctx.fill(); ctx.stroke();

  // Cornija superior + telhado pontudo + pináculo
  ctx.fillStyle = trim;
  ctx.fillRect(-bodyW * 0.56, -bodyH - 18, bodyW * 1.12, 22);
  ctx.strokeRect(-bodyW * 0.56, -bodyH - 18, bodyW * 1.12, 22);

  ctx.fillStyle = roof;
  ctx.beginPath();
  ctx.moveTo(-bodyW * 0.54, -bodyH - 18);
  ctx.lineTo(0, -bodyH - 148);
  ctx.lineTo(bodyW * 0.54, -bodyH - 18);
  ctx.closePath();
  ctx.fill(); ctx.stroke();

  // Pináculo no topo
  ctx.beginPath();
  ctx.moveTo(0, -bodyH - 148);
  ctx.lineTo(0, -bodyH - 184);
  ctx.stroke();

  // Mostrador grande clássico do relógio da praça (em y = -335)
  const dialY = -335;
  ctx.beginPath();
  ctx.arc(0, dialY, 96, 0, Math.PI * 2);
  ctx.fillStyle = '#2A303E';
  ctx.fill(); ctx.stroke();

  ctx.beginPath();
  ctx.arc(0, dialY, 84, 0, Math.PI * 2);
  ctx.fillStyle = '#F6F4EC';
  ctx.fill(); ctx.stroke();

  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2 - Math.PI / 2;
    const maj = i % 3 === 0;
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = maj ? 4.5 : 2.5;
    ctx.beginPath();
    ctx.moveTo(Math.cos(a) * (maj ? 64 : 70), dialY + Math.sin(a) * (maj ? 64 : 70));
    ctx.lineTo(Math.cos(a) * 78, dialY + Math.sin(a) * 78);
    ctx.stroke();
  }

  // Ponteiros girando em alta velocidade com borrão circular!
  drawClockSpeedBlur(ctx, 0, dialY, 76, spinT);

  ctx.beginPath();
  ctx.arc(0, dialY, 7, 0, Math.PI * 2);
  ctx.fillStyle = '#DF4436';
  ctx.fill(); ctx.strokeStyle = OUTLINE; ctx.lineWidth = 2.5; ctx.stroke();

  ctx.restore();
}

/**
 * Inserto dedicado da foto do ultrassom escapando dos dedos do Seu Antônio
 * e pousando no assento listrado da cadeira em escala realista!
 */
export function drawUltrasoundDropClose(ctx, W, H, dropU) {
  ctx.save();
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  // ---- 1. ASSENTO LISTRADO DA CADEIRA EM PRIMEIRO PLANO INFERIOR (ESCALA REAL) ----
  const seatTop = H * 0.68;
  ctx.save();
  // Moldura de alumínio inclinada da cadeira
  ctx.fillStyle = '#CED8E4';
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(W * 0.06, seatTop + 26);
  ctx.lineTo(W * 0.96, seatTop - 16);
  ctx.lineTo(W * 1.06, H + 60);
  ctx.lineTo(-W * 0.04, H + 60);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Lona listrada azul e branca em perspectiva
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(W * 0.11, seatTop + 42);
  ctx.lineTo(W * 0.91, seatTop + 6);
  ctx.lineTo(W * 0.99, H + 40);
  ctx.lineTo(W * 0.03, H + 40);
  ctx.closePath();
  ctx.clip();

  ctx.fillStyle = '#366EB4';
  ctx.fillRect(0, seatTop, W, H - seatTop + 60);
  ctx.fillStyle = '#DCE6F2';
  for (let sx = 40; sx < W; sx += 108) {
    ctx.beginPath();
    ctx.moveTo(sx, seatTop);
    ctx.lineTo(sx + 48, seatTop);
    ctx.lineTo(sx + 24, H + 50);
    ctx.lineTo(sx - 24, H + 50);
    ctx.closePath();
    ctx.fill();
  }
  // Sombra fria sobre a lona
  ctx.fillStyle = 'rgba(14, 34, 86, 0.36)';
  ctx.fillRect(0, seatTop, W, H - seatTop + 60);
  ctx.restore();

  // Contorno interno da lona
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(W * 0.11, seatTop + 42);
  ctx.lineTo(W * 0.91, seatTop + 6);
  ctx.stroke();
  ctx.restore();

  // ---- 2. MÃO ABERTA DO SEU ANTÔNIO NO CANTO SUPERIOR-ESQUERDO SOLTANDO O PAPEL ----
  ctx.save();
  ctx.translate(W * 0.24, H * 0.25);
  ctx.rotate(0.24);
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 5;
  // Manga bege entrando da esquerda
  roundRectPath(ctx, -340, -48, 250, 96, 20);
  ctx.fillStyle = '#EDE7DA';
  ctx.fill(); ctx.stroke();
  // Palma + dedos relaxados abrindo
  roundRectPath(ctx, -108, -42, 118, 84, 34);
  ctx.fillStyle = '#EBC29E';
  ctx.fill(); ctx.stroke();
  // Polegar + indicador abrindo
  roundRectPath(ctx, -18, 12, 68, 28, 14);
  ctx.fill(); ctx.stroke();
  roundRectPath(ctx, -12, -32, 74, 26, 13);
  ctx.fill(); ctx.stroke();
  ctx.restore();

  // ---- 3. FOTO DO ULTRASSOM FLUTUANDO E POUSANDO NO ASSENTO ----
  const sway = Math.sin(dropU * Math.PI * 2) * 28 * (1 - dropU);
  const px = W * 0.38 + dropU * (W * 0.16) + sway;
  const py = H * 0.32 + dropU * (H * 0.45);
  const rot = -0.26 + dropU * 0.18 + Math.sin(dropU * Math.PI * 2) * 0.14 * (1 - dropU);

  // Sombra da foto aproximando-se da lona conforme ela cai
  ctx.fillStyle = `rgba(10, 18, 36, ${(0.12 + 0.28 * dropU).toFixed(2)})`;
  ctx.beginPath();
  ctx.ellipse(W * 0.54, H * 0.80, 74 * (0.65 + 0.35 * dropU), 20 * (0.65 + 0.35 * dropU), -0.06, 0, Math.PI * 2);
  ctx.fill();

  drawUltrasoundPhoto(ctx, px, py, 0.92, rot);
  ctx.restore();
}

/**
 * Rastros longos de farol (branco/dourado) e lanterna (vermelho) + pedestres borrados
 * em vista aérea Top-Down para parecer TIMELAPSE REAL (Cena 5)!
 */
export function drawTopDownMotionTrails(ctx, W, H, localT, { roadX = W * 0.31, roadW = W * 0.38 } = {}) {
  ctx.save();

  // Rastros luminosos de carros descendo (faixa esquerda, farol branco/amarelo) e subindo (faixa direita, vermelho)
  const lanes = [
    { x: roadX + roadW * 0.24, dir: 1, speed: 1250, color: '255, 244, 188', tail: '235, 76, 60' },
    { x: roadX + roadW * 0.24, dir: 1, speed: 1480, color: '255, 224, 128', tail: '240, 100, 70', offset: 640 },
    { x: roadX + roadW * 0.72, dir: -1, speed: 1320, color: '235, 68, 62', tail: '255, 232, 168', offset: 310 },
  ];

  for (const l of lanes) {
    const span = H + 760;
    const base = (((l.offset || 0) + l.dir * localT * l.speed) % span + span) % span - 380;
    const trailLen = 360;
    const y0 = l.dir > 0 ? base - trailLen : base + trailLen;
    const grad = ctx.createLinearGradient(0, y0, 0, base);
    grad.addColorStop(0, `rgba(${l.color}, 0)`);
    grad.addColorStop(0.65, `rgba(${l.color}, 0.55)`);
    grad.addColorStop(1, `rgba(${l.color}, 0.92)`);

    // Dois feixes paralelos (faróis esquerdo e direito do carro!)
    ctx.strokeStyle = grad;
    ctx.lineWidth = 8;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(l.x - 14, y0); ctx.lineTo(l.x - 14, base);
    ctx.moveTo(l.x + 14, y0); ctx.lineTo(l.x + 14, base);
    ctx.stroke();

    // Corpo borrado semi-transparente do carro na ponta do rastro
    ctx.fillStyle = `rgba(${l.tail}, 0.34)`;
    roundRectPath(ctx, l.x - 24, base - 42, 48, 84, 14);
    ctx.fill();
  }

  // Rastros verticais coloridos de pedestres correndo na calçada esquerda ensolarada
  const sidewalkX = W * 0.16;
  const pedColors = ['226, 76, 59', '76, 138, 214', '245, 204, 56', '155, 91, 192', '88, 184, 126'];
  for (let i = 0; i < 7; i++) {
    const px = sidewalkX + 18 + (i % 3) * 28;
    const dir = i % 2 === 0 ? 1 : -1;
    const speed = 520 + i * 95;
    const span = H + 340;
    const py = (((i * 190 + dir * localT * speed) % span) + span) % span - 170;
    const len = 140 + (i % 3) * 45;
    const yStart = dir > 0 ? py - len : py + len;
    const col = pedColors[i % pedColors.length];
    const g = ctx.createLinearGradient(0, yStart, 0, py);
    g.addColorStop(0, `rgba(${col}, 0)`);
    g.addColorStop(0.7, `rgba(${col}, 0.58)`);
    g.addColorStop(1, `rgba(${col}, 0.85)`);
    ctx.strokeStyle = g;
    ctx.lineWidth = 18;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(px, yStart);
    ctx.lineTo(px, py);
    ctx.stroke();
  }

  ctx.restore();
}

/**
 * Encenação progressiva de Seu Antônio SE LEVANTANDO DA CADEIRA em perfil 3/4 (Cena 10):
 * - standU 0.0 -> 0.45: saindo do assento com joelhos dobrados e tronco inclinado empurrando os braços da cadeira
 * - standU 0.45 -> 0.80: erguendo o corpo e dando passo firme para frente (cadeira fica vazia com ultrassom atrás!)
 * - standU 0.80 -> 1.00: totalmente de pé em perfil 3/4 diante da linha solar dourada!
 */
export function drawStandingUpAntonioSequence(ctx, chairX, groundY, scale, standU, t, opts = {}) {
  const { timeScale = 0.25, showSweat = true, stood = false } = opts;
  const u = Math.max(0, Math.min(1, standU));
  const { localTime } = resolveEntityTime(t, timeScale);
  const breath = (idleBreath(localTime, 2.4) - 0.5) * 3;
  const blink = blinkAmount(localTime, { seed: 10 });

  ctx.save();
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  // ---- 1. CADEIRA DE PRAIA EM ESCALA REAL (MESMA ESCALA DAS CENAS 01/02/07) ----
  ctx.save();
  ctx.translate(chairX, groundY);
  ctx.scale(scale, scale);
  const lw = 3.6;

  ctx.fillStyle = 'rgba(12, 18, 32, 0.28)';
  ctx.beginPath();
  ctx.ellipse(6, 4, 96, 15, 0, 0, Math.PI * 2);
  ctx.fill();

  // Pernas de alumínio em X
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 12;
  ctx.beginPath();
  ctx.moveTo(-66, 0); ctx.lineTo(44, -84);
  ctx.moveTo(58, 0); ctx.lineTo(-48, -84);
  ctx.stroke();
  ctx.strokeStyle = '#C8D2DE';
  ctx.lineWidth = 6;
  ctx.stroke();

  // Encosto listrado
  ctx.save();
  ctx.translate(-52, -78);
  ctx.rotate(-0.24);
  roundRectPath(ctx, -16, -138, 34, 144, 11);
  ctx.fillStyle = '#3E7EC7';
  ctx.fill();
  ctx.save();
  ctx.clip();
  ctx.fillStyle = '#F5F7FA';
  for (let sy = -126; sy < 0; sy += 26) ctx.fillRect(-18, sy, 38, 12);
  ctx.restore();
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = lw;
  roundRectPath(ctx, -16, -138, 34, 144, 11);
  ctx.stroke();
  ctx.restore();

  // Assento listrado
  roundRectPath(ctx, -56, -86, 114, 24, 10);
  ctx.fillStyle = '#3E7EC7';
  ctx.fill();
  ctx.save();
  ctx.clip();
  ctx.fillStyle = '#F5F7FA';
  for (let sx = -44; sx < 56; sx += 24) ctx.fillRect(sx, -88, 11, 28);
  ctx.restore();
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = lw;
  roundRectPath(ctx, -56, -86, 114, 24, 10);
  ctx.stroke();

  // Foto do ultrassom repousando sobre o assento (conforme ele se afasta, fica bem visível!)
  drawUltrasoundPhoto(ctx, -6, -98, 0.34, -0.10);

  // Apoio de braço de alumínio
  roundRectPath(ctx, -58, -114, 118, 15, 7);
  ctx.fillStyle = '#E4ECF5';
  ctx.fill();
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = lw;
  ctx.stroke();
  ctx.restore();

  // ---- 2. SEU ANTÔNIO EM PERFIL 3/4 SE ERGUENDO E AVANÇANDO ATÉ A LINHA DO SOL ----
  const advanceX = u * 165 * scale;
  const hipRise = 92 + u * 26; // sobe do nível do assento (92) para ereto (118)
  const kneeBend = Math.max(0, 1 - u * 1.45); // 1 = agachado saindo da cadeira, 0 = pernas retas
  const torsoTilt = (1 - u) * 0.44; // inclinado pra frente fazendo força -> ereto!

  ctx.save();
  ctx.translate(chairX + advanceX, groundY);
  ctx.scale(scale, scale);
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 3.6;

  // Sombra no chão sob os pés dele
  ctx.fillStyle = 'rgba(12, 18, 32, 0.24)';
  ctx.beginPath();
  ctx.ellipse(24, 4, 52, 11, 0, 0, Math.PI * 2);
  ctx.fill();

  // Pernas articuladas (quadril -> joelho -> tornozelo -> sapato de perfil apontando para a direita!)
  const hipX = -10;
  const hipY = -hipRise;
  const backKneeX = 8 + kneeBend * 22;
  const backKneeY = hipY * 0.52;
  const frontKneeX = 24 + kneeBend * 28;
  const frontKneeY = hipY * 0.50;

  // Perna traseira
  drawArticulatedLeg(ctx, hipX - 4, hipY, backKneeX, backKneeY, 4, -8, '#4A5263', '#2F333E');
  // Perna dianteira (dando passo em direção à luz!)
  drawArticulatedLeg(ctx, hipX + 6, hipY, frontKneeX, frontKneeY, 34 + u * 14, -6, '#5B6475', '#3A3E4A');

  // Tronco inclinado -> ereto
  ctx.save();
  ctx.translate(hipX + 4, hipY + breath);
  ctx.rotate(torsoTilt);

  // Braço traseiro (enquanto u < 0.45, ainda empurrando para trás em direção ao apoio da cadeira!)
  const pushBack = Math.max(0, 1 - u * 2.0);
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 26;
  ctx.beginPath();
  ctx.moveTo(0, -88);
  ctx.quadraticCurveTo(-18 - pushBack * 18, -42, -8 - pushBack * 42, -10 + pushBack * 18);
  ctx.stroke();
  ctx.strokeStyle = '#DDD6C8';
  ctx.lineWidth = 18;
  ctx.stroke();

  // Corpo em perfil 3/4 (mais estreito que frente)
  roundRectPath(ctx, -34, -112, 72, 114, 26);
  ctx.fillStyle = '#EDE7DA';
  ctx.fill();
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 3.6;
  ctx.stroke();

  // Cabeça em perfil 3/4 olhando para a direita (para o sol!)
  ctx.save();
  ctx.translate(10, -154);
  ctx.rotate(-torsoTilt * 0.55); // mantém o olhar erguido na linha do sol!
  drawAntonioProfileHead(ctx, {
    blink,
    expression: stood ? 'determined' : 'effort',
    showSweat,
    tears: false,
  });
  ctx.restore();

  // Braço dianteiro (empurrando o joelho/cadeira -> solto ofegante ao ficar de pé)
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 26;
  ctx.beginPath();
  ctx.moveTo(10, -86);
  ctx.quadraticCurveTo(28, -46, 18 + pushBack * 26, -12 + pushBack * 24);
  ctx.stroke();
  ctx.strokeStyle = '#EDE7DA';
  ctx.lineWidth = 18;
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(18 + pushBack * 26, -10 + pushBack * 24, 13, 0, Math.PI * 2);
  ctx.fillStyle = '#EBC29E';
  ctx.fill();
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 3.6;
  ctx.stroke();

  ctx.restore(); // tronco
  ctx.restore(); // personagem
  ctx.restore();
}

function drawArticulatedLeg(ctx, hx, hy, kx, ky, fx, fy, pantColor, shoeColor) {
  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  // Contorno externo
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 30;
  ctx.beginPath();
  ctx.moveTo(hx, hy);
  ctx.lineTo(kx, ky);
  ctx.lineTo(fx, fy);
  ctx.stroke();
  // Preenchimento da calça
  ctx.strokeStyle = pantColor;
  ctx.lineWidth = 22;
  ctx.stroke();
  // Sapato de perfil apontando para +X
  ctx.fillStyle = shoeColor;
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 3.6;
  ctx.beginPath();
  ctx.moveTo(fx - 14, fy - 10);
  ctx.lineTo(fx - 14, fy + 8);
  ctx.lineTo(fx + 36, fy + 8);
  ctx.quadraticCurveTo(fx + 40, fy - 4, fx + 24, fy - 8);
  ctx.lineTo(fx + 10, fy - 12);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}

function drawAntonioProfileHead(ctx, { blink = 0, expression = 'tender', showSweat = false, tears = false } = {}) {
  const lw = 3.6;
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = lw;

  // Orelha traseira (esquerda)
  ctx.beginPath();
  ctx.arc(-44, 4, 11, 0, Math.PI * 2);
  ctx.fillStyle = '#EBC29E';
  ctx.fill(); ctx.stroke();

  // Cabeça oval em perfil 3/4 voltada para +X
  ctx.beginPath();
  ctx.ellipse(0, 0, 48, 45, 0, 0, Math.PI * 2);
  ctx.fillStyle = '#EBC29E';
  ctx.fill(); ctx.stroke();

  // Cabelo branco lateral/nuca
  ctx.beginPath();
  ctx.ellipse(-40, -10, 14, 19, 0.22, 0, Math.PI * 2);
  ctx.fillStyle = '#E5E9F0';
  ctx.fill(); ctx.stroke();

  // Rosto deslocado para +X (perfil 3/4 real!)
  ctx.save();
  ctx.translate(15, 0);

  // Blush suave
  ctx.fillStyle = 'rgba(226, 108, 102, 0.36)';
  ctx.beginPath();
  ctx.ellipse(-18, 15, 9.5, 5.5, 0, 0, Math.PI * 2);
  ctx.ellipse(22, 15, 8.5, 5, 0, 0, Math.PI * 2);
  ctx.fill();

  // Olhos voltados para +X
  const open = 1 - blink;
  for (const [ex, er] of [[-13, 14.5], [19, 13]]) {
    ctx.save();
    ctx.translate(ex, -2);
    if (open <= 0.15) {
      ctx.beginPath(); ctx.arc(0, 2, er * 0.7, 0.15 * Math.PI, 0.85 * Math.PI);
      ctx.strokeStyle = OUTLINE; ctx.lineWidth = 3.2; ctx.stroke();
    } else {
      ctx.beginPath(); ctx.arc(0, 0, er, 0, Math.PI * 2);
      ctx.fillStyle = '#FFFFFF'; ctx.fill(); ctx.strokeStyle = OUTLINE; ctx.lineWidth = 3; ctx.stroke();
      ctx.beginPath(); ctx.arc(4.2, 1, er * 0.56, 0, Math.PI * 2);
      ctx.fillStyle = '#4A6E94'; ctx.fill();
      ctx.beginPath(); ctx.arc(4.2, 1, er * 0.28, 0, Math.PI * 2);
      ctx.fillStyle = '#1B202B'; ctx.fill();
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath(); ctx.arc(1.8, -3, er * 0.22, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
  }

  // Lágrimas marejadas opcionais
  if (tears) {
    ctx.fillStyle = 'rgba(182, 228, 255, 0.92)';
    ctx.beginPath();
    ctx.ellipse(-16, 10, 6, 3, 0.2, 0, Math.PI * 2);
    ctx.ellipse(18, 10, 5.5, 2.8, -0.2, 0, Math.PI * 2);
    ctx.fill();
  }

  // Sobrancelhas
  ctx.strokeStyle = '#9BA4B5';
  ctx.lineWidth = 4.4;
  if (expression === 'effort') {
    ctx.beginPath(); ctx.moveTo(-24, -22); ctx.lineTo(-4, -17); ctx.moveTo(8, -17); ctx.lineTo(28, -23); ctx.stroke();
  } else if (expression === 'determined') {
    ctx.beginPath(); ctx.moveTo(-24, -20); ctx.quadraticCurveTo(-13, -25, -3, -20); ctx.moveTo(8, -20); ctx.quadraticCurveTo(18, -25, 28, -20); ctx.stroke();
  } else {
    // tender
    ctx.beginPath(); ctx.moveTo(-24, -18); ctx.quadraticCurveTo(-12, -26, -3, -22); ctx.moveTo(9, -22); ctx.quadraticCurveTo(18, -26, 28, -18); ctx.stroke();
  }

  // Nariz de perfil apontando para +X
  ctx.strokeStyle = '#9C7354';
  ctx.lineWidth = 2.8;
  ctx.beginPath();
  ctx.moveTo(6, 5);
  ctx.quadraticCurveTo(13, 11, 6, 15);
  ctx.stroke();

  // Boca
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 3;
  if (expression === 'effort') {
    ctx.beginPath(); ctx.moveTo(-8, 25); ctx.lineTo(14, 24); ctx.stroke();
  } else if (expression === 'determined') {
    ctx.beginPath(); ctx.moveTo(-8, 25); ctx.quadraticCurveTo(4, 22, 15, 25); ctx.stroke();
  } else {
    // sorriso emocionado gentil
    ctx.beginPath(); ctx.arc(4, 20, 10, 0.16 * Math.PI, 0.84 * Math.PI); ctx.stroke();
  }

  ctx.restore();

  if (showSweat) {
    ctx.fillStyle = '#A8D8F8';
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(-22, -24);
    ctx.quadraticCurveTo(-15, -12, -22, -6);
    ctx.quadraticCurveTo(-29, -12, -22, -24);
    ctx.fill(); ctx.stroke();
  }
}

/**
 * Seu Antônio de pé em PERFIL/3/4 REAL voltado para a direita (+X),
 * levando a mão ao peito emocionado, olhando nos olhos da neta (Cena 16)!
 */
export function drawProfileEncounterAntonio(ctx, x, groundY, scale, t) {
  const breath = (idleBreath(t, 2.8) - 0.5) * 3;
  const blink = blinkAmount(t, { seed: 16 });

  ctx.save();
  ctx.translate(x, groundY);
  ctx.scale(scale, scale);
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 3.6;

  // Sombra no chão
  ctx.fillStyle = 'rgba(15, 22, 36, 0.24)';
  ctx.beginPath();
  ctx.ellipse(6, 4, 48, 10, 0, 0, Math.PI * 2);
  ctx.fill();

  // Pernas de perfil apontando para a direita (neta!)
  drawArticulatedLeg(ctx, -6, -110, -4, -56, -8, -8, '#4A5263', '#2E323D');
  drawArticulatedLeg(ctx, 6, -110, 12, -56, 16, -6, '#5B6475', '#3A3E4A');

  // Tronco em perfil 3/4 levemente inclinado em emoção para a direita
  ctx.save();
  ctx.translate(0, -108 + breath);
  ctx.rotate(0.05);

  // Braço traseiro relaxado
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 24;
  ctx.beginPath(); ctx.moveTo(-12, -88); ctx.lineTo(-22, -16); ctx.stroke();
  ctx.strokeStyle = '#DDD6C8';
  ctx.lineWidth = 17;
  ctx.stroke();

  // Corpo (suéter bege em perfil)
  roundRectPath(ctx, -34, -112, 72, 114, 26);
  ctx.fillStyle = '#EDE7DA';
  ctx.fill();
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 3.6;
  ctx.stroke();

  // Cabeça em perfil 3/4 olhando diretamente nos olhos dela à direita!
  ctx.save();
  ctx.translate(8, -154);
  drawAntonioProfileHead(ctx, { blink, expression: 'tender', tears: true });
  ctx.restore();

  // Braço dianteiro dobrado levando a MÃO AO PEITO emocionado!
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 25;
  ctx.beginPath();
  ctx.moveTo(-6, -84);
  ctx.quadraticCurveTo(-18, -42, 20, -64);
  ctx.stroke();
  ctx.strokeStyle = '#EDE7DA';
  ctx.lineWidth = 17;
  ctx.stroke();

  // Mão no coração/peito
  ctx.beginPath();
  ctx.ellipse(26, -66, 14, 11, -0.25, 0, Math.PI * 2);
  ctx.fillStyle = '#EBC29E';
  ctx.fill();
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 3.4;
  ctx.stroke();

  ctx.restore();
  ctx.restore();
}

/**
 * Neta adulta de pé em PERFIL/3/4 REAL voltada para a esquerda (-X),
 * segurando o bebê nos braços voltado para o avô e olhando nos olhos dele (Cena 16)!
 */
export function drawProfileEncounterGranddaughter(ctx, x, groundY, scale, t) {
  const breath = (idleBreath(t, 2.9) - 0.5) * 3;
  const blink = blinkAmount(t, { seed: 24 });

  ctx.save();
  ctx.translate(x, groundY);
  // Espelha horizontalmente para encarar a esquerda (-X = olhando para Seu Antônio!)
  ctx.scale(-scale, scale);
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 3.6;

  // Sombra no chão
  ctx.fillStyle = 'rgba(15, 22, 36, 0.24)';
  ctx.beginPath();
  ctx.ellipse(6, 4, 48, 10, 0, 0, Math.PI * 2);
  ctx.fill();

  // Pernas em perfil apontando na direção do avô
  drawArticulatedLeg(ctx, -6, -106, -4, -54, -8, -8, '#3B567D', '#E8E4DC');
  drawArticulatedLeg(ctx, 6, -106, 12, -54, 16, -6, '#4A6996', '#F4F2EE');

  // Tronco + cabelo comprido caindo atrás das costas
  ctx.save();
  ctx.translate(0, -104 + breath);
  ctx.rotate(0.03);

  // Cabelo castanho comprido caindo atrás das costas (à esquerda no espaço local = lado de fora direito na tela!)
  ctx.beginPath();
  ctx.moveTo(-4, -185);
  ctx.quadraticCurveTo(-56, -160, -56, -64);
  ctx.quadraticCurveTo(-48, -32, -26, -34);
  ctx.quadraticCurveTo(-18, -96, -8, -140);
  ctx.closePath();
  ctx.fillStyle = '#5E3D2A';
  ctx.fill();
  ctx.stroke();

  // Blusa coral/terracota em perfil 3/4
  roundRectPath(ctx, -32, -108, 68, 110, 26);
  ctx.fillStyle = '#D97B6C';
  ctx.fill();
  ctx.stroke();

  // Cabeça em perfil 3/4 olhando diretamente nos olhos do avô!
  ctx.save();
  ctx.translate(6, -150);

  // Orelha traseira
  ctx.beginPath();
  ctx.arc(-40, 4, 10, 0, Math.PI * 2);
  ctx.fillStyle = '#F0C5A2';
  ctx.fill(); ctx.stroke();

  // Rosto oval
  ctx.beginPath();
  ctx.ellipse(0, 0, 46, 44, 0, 0, Math.PI * 2);
  ctx.fillStyle = '#F0C5A2';
  ctx.fill(); ctx.stroke();

  // Topo do cabelo + franja lateral feminina delicada
  ctx.beginPath();
  ctx.arc(0, -6, 48, Math.PI * 0.92, Math.PI * 2.04);
  ctx.quadraticCurveTo(22, -26, -16, -24);
  ctx.quadraticCurveTo(-36, -14, -46, 8);
  ctx.closePath();
  ctx.fillStyle = '#5E3D2A';
  ctx.fill(); ctx.stroke();

  // Traços faciais em perfil 3/4 voltados para +X (direção do avô!)
  ctx.save();
  ctx.translate(14, 0);

  ctx.fillStyle = 'rgba(232, 116, 112, 0.36)';
  ctx.beginPath();
  ctx.ellipse(-16, 15, 9, 5, 0, 0, Math.PI * 2);
  ctx.ellipse(20, 15, 8, 4.8, 0, 0, Math.PI * 2);
  ctx.fill();

  const open = 1 - blink;
  for (const [ex, er] of [[-12, 14], [18, 12.5]]) {
    ctx.save();
    ctx.translate(ex, -2);
    if (open <= 0.15) {
      ctx.beginPath(); ctx.arc(0, 2, er * 0.7, 0.15 * Math.PI, 0.85 * Math.PI);
      ctx.strokeStyle = OUTLINE; ctx.lineWidth = 3; ctx.stroke();
    } else {
      ctx.beginPath(); ctx.arc(0, 0, er, 0, Math.PI * 2);
      ctx.fillStyle = '#FFFFFF'; ctx.fill(); ctx.strokeStyle = OUTLINE; ctx.lineWidth = 2.8; ctx.stroke();
      ctx.beginPath(); ctx.arc(4, 1, er * 0.56, 0, Math.PI * 2);
      ctx.fillStyle = '#4B6F9C'; ctx.fill();
      ctx.beginPath(); ctx.arc(4, 1, er * 0.28, 0, Math.PI * 2);
      ctx.fillStyle = '#1B202B'; ctx.fill();
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath(); ctx.arc(1.5, -3, er * 0.22, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
  }

  // Lágrimas marejadas
  ctx.fillStyle = 'rgba(182, 228, 255, 0.92)';
  ctx.beginPath();
  ctx.ellipse(-15, 10, 5.5, 2.8, 0.2, 0, Math.PI * 2);
  ctx.ellipse(17, 10, 5, 2.5, -0.2, 0, Math.PI * 2);
  ctx.fill();

  // Sobrancelhas suaves + nariz delicado + sorriso emocionado
  ctx.strokeStyle = '#5E3D2A';
  ctx.lineWidth = 3.8;
  ctx.beginPath();
  ctx.moveTo(-22, -18); ctx.quadraticCurveTo(-12, -25, -2, -21);
  ctx.moveTo(8, -21); ctx.quadraticCurveTo(17, -25, 26, -18);
  ctx.stroke();

  ctx.strokeStyle = '#9C7354';
  ctx.lineWidth = 2.6;
  ctx.beginPath(); ctx.moveTo(5, 5); ctx.quadraticCurveTo(11, 10, 5, 14); ctx.stroke();

  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 2.8;
  ctx.beginPath(); ctx.arc(4, 20, 9, 0.16 * Math.PI, 0.84 * Math.PI); ctx.stroke();

  ctx.restore(); // traços
  ctx.restore(); // cabeça

  // ---- BEBÊ NO COLO EMBALADO DE PERFIL (VOLTADO NA DIREÇÃO DO AVÔ!) ----
  ctx.save();
  ctx.translate(34, -56);
  ctx.rotate(-0.18);
  // Mantinha creme
  roundRectPath(ctx, -34, -18, 68, 38, 18);
  ctx.fillStyle = '#FFF3DC';
  ctx.fill();
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 3.4;
  ctx.stroke();
  // Cabeça do bebê com touquinha azul-bebê
  ctx.beginPath();
  ctx.arc(20, -4, 17, 0, Math.PI * 2);
  ctx.fillStyle = '#F2C59B';
  ctx.fill(); ctx.stroke();
  ctx.beginPath();
  ctx.arc(20, -8, 17, Math.PI * 0.92, Math.PI * 2.08);
  ctx.fillStyle = '#8CC8EE';
  ctx.fill(); ctx.stroke();
  // Olhinho sereno dormindo
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.arc(25, -3, 3.5, 0.1 * Math.PI, 0.9 * Math.PI);
  ctx.stroke();
  ctx.restore();

  // Braço dianteiro embalando o bebê com carinho
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 22;
  ctx.beginPath();
  ctx.moveTo(-2, -82);
  ctx.quadraticCurveTo(2, -46, 32, -48);
  ctx.stroke();
  ctx.strokeStyle = '#D97B6C';
  ctx.lineWidth = 15;
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(36, -48, 11, 0, Math.PI * 2);
  ctx.fillStyle = '#F0C5A2';
  ctx.fill();
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 3.2;
  ctx.stroke();

  ctx.restore();
  ctx.restore();
}
