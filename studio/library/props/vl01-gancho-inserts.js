/**
 * library/props/vl01-gancho-inserts.js
 * Personagem editorial adulto e insertos dedicados em 16:9 (1280x720 lógico) para o Bloco 0 (Gancho) do VL-01:
 * - drawEditorialSubject: voluntário editorial 2D (sentado 3/4, perfil inquieto ou close-up rosto+ombros)
 * - drawShockButtonConsoleInsert: inserto do console metálico + botão vermelho-sinal #E0483E + cabo + faísca
 * - drawHandPressingButtonClose: mão anatômica entrando além da borda, comprimindo o botão (G03 e G10 190x)
 * - drawConfiscatedTrayTopDown: vista aérea da bandeja com celular, relógio, livro e fone sendo retirados
 * - drawElectrodeTestInsert: medidor analógico com agulha viva + eletrodo no pulso + contração
 * - drawConsentFormScene: prancheta papel creme #E9E4D8 + caneta + voluntário recusando novo choque
 *
 * Todas as cenas/insertos suportam `layer: 'all' | 'bg' | 'mid' | 'fg'` e `t` contínuo.
 */

import { roundRectPath } from '../../engine/postfx/masks-and-lights.js';
import { blinkAmount, idleBreath } from '../../engine/core/easing.js';
import { VL01_PALETTE, drawElectricArcs } from '../environments/vl01-experiment-room.js';

/**
 * Personagem editorial adulto (traço limpo, proporções maduras de ensaio psicológico — zero cara infantil).
 * Modos: 'seatedSide' (sentado na cadeira olhando direita), 'closeup' (rosto+ombros 3/4), 'silhouetteSeated'.
 */
export function drawEditorialSubject(ctx, opts = {}) {
  const {
    x = 470,
    y = 526,
    scale = 1.0,
    t = 0,
    mode = 'seatedSide', // 'seatedSide' | 'closeup' | 'silhouetteSeated'
    expression = 'uneasy', // 'neutral' | 'uneasy' | 'tense' | 'reflective'
    reachProgress = 0, // 0..1 braço avançando para a mesa/botão
    fidgetFoot = 0, // 0..1 pé batendo sutilmente
    eyeTarget = 0, // -1..+1 direção horizontal do olhar
    redEyeGlint = 0, // 0..1 reflexo sutil do botão vermelho na pupila/rosto (G11)
    headTilt = 0,
    turnProgress = 0, // 0..1 giro sutil da cabeça/olhar em G11 (15% -> 85%)
  } = opts;

  const breath = idleBreath(t, 3.4);
  const breathY = (breath - 0.5) * 3.2;
  const blink = blinkAmount(t, { seed: 7 });
  const eyeOpen = Math.max(0.05, 1 - blink);

  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  if (mode === 'silhouetteSeated') {
    // Silhueta limpa em contraluz (G12)
    ctx.fillStyle = '#101520';
    // Pernas sentadas
    ctx.beginPath();
    ctx.moveTo(-12, -96);
    ctx.lineTo(54, -96);
    ctx.lineTo(64, -8);
    ctx.lineTo(84, -2);
    ctx.lineTo(84, 6);
    ctx.lineTo(44, 6);
    ctx.lineTo(36, -74);
    ctx.lineTo(-14, -74);
    ctx.closePath();
    ctx.fill();
    // Tronco inclinado sutilmente
    ctx.beginPath();
    ctx.moveTo(-36, -94);
    ctx.quadraticCurveTo(-40, -162 + breathY, -16, -214 + breathY);
    ctx.lineTo(24, -206 + breathY);
    ctx.quadraticCurveTo(34, -156 + breathY, 22, -94);
    ctx.closePath();
    ctx.fill();
    // Cabeça em perfil 3/4
    ctx.beginPath();
    ctx.ellipse(2, -252 + breathY * 1.2, 34, 38, 0.08, 0, Math.PI * 2);
    ctx.fill();
    // Rim-light frio fino na borda esquerda/topo (contraluz)
    ctx.strokeStyle = 'rgba(186, 214, 246, 0.42)';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.arc(2, -252 + breathY * 1.2, 35, Math.PI * 0.9, Math.PI * 1.65);
    ctx.stroke();
    ctx.restore();
    return;
  }

  if (mode === 'closeup') {
    // Close-up editorial cinematográfico em semi-perfil limpo (olhando para a direita, direção do botão fora de quadro)
    // Anatomia madura de documentário 2D: sem nariz protuberante, sem 2º olho espremido, sem riscos de rim-light soltos.
    const lw = 3.2;
    const turn = Math.max(0, Math.min(1, turnProgress));
    const headShiftX = turn * 10;
    const redPulse = redEyeGlint * (0.76 + 0.24 * Math.sin(t * 2.8));

    // 1. OMBROS E TRONCO ESTRUTURADOS (caimento real de casaco/suéter em 3/4, nunca domo redondo)
    const traceTorso = () => {
      ctx.beginPath();
      ctx.moveTo(-250, 290);
      ctx.lineTo(-218, 178 + breathY * 1.2); // braço esquerdo descendo fora da tela
      ctx.quadraticCurveTo(-206, 134 + breathY, -148, 118 + breathY); // ombro esquerdo estruturado
      ctx.lineTo(-56, 98 + breathY); // trapézio esquerdo
      ctx.lineTo(38, 102 + breathY); // trapézio direito (recuado em 3/4)
      ctx.quadraticCurveTo(108, 118 + breathY, 134, 152 + breathY * 1.2); // ombro direito mais estreito em perspectiva
      ctx.lineTo(166, 290);
      ctx.closePath();
    };
    traceTorso();
    const coatGrad = ctx.createLinearGradient(-210, 120, 145, 220);
    coatGrad.addColorStop(0, '#161C28');
    coatGrad.addColorStop(0.52, '#242E40');
    coatGrad.addColorStop(0.86, '#323F56');
    coatGrad.addColorStop(1, '#3E4B63');
    ctx.fillStyle = coatGrad;
    ctx.fill();

    // Iluminação e dobra da manga clipadas dentro do tronco
    ctx.save();
    ctx.clip();
    // Banho sutil de luz fria no trapézio superior + bounce suave do botão vermelho na frente do peito (direita)
    const chestRed = ctx.createRadialGradient(135, 168, 12, 110, 175, 130);
    chestRed.addColorStop(0, `rgba(${VL01_PALETTE.signalRedGlow}, ${(0.24 * redPulse).toFixed(3)})`);
    chestRed.addColorStop(1, `rgba(${VL01_PALETTE.signalRedGlow}, 0)`);
    ctx.fillStyle = chestRed;
    ctx.fillRect(-20, 90, 210, 210);

    // Costura estrutural da manga esquerda e dobra de tecido (dá volume real ao ombro)
    ctx.strokeStyle = 'rgba(13, 17, 25, 0.55)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-132, 124 + breathY);
    ctx.quadraticCurveTo(-116, 195 + breathY, -126, 290);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(182, 208, 240, 0.14)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-128, 126 + breathY);
    ctx.quadraticCurveTo(-112, 195 + breathY, -122, 290);
    ctx.stroke();
    ctx.restore();

    traceTorso();
    ctx.strokeStyle = VL01_PALETTE.outline;
    ctx.lineWidth = lw;
    ctx.stroke();

    // Gola careca bem assentada no pescoço
    ctx.beginPath();
    ctx.moveTo(-58, 97 + breathY);
    ctx.quadraticCurveTo(-4, 136 + breathY, 44, 102 + breathY);
    ctx.lineTo(36, 90 + breathY);
    ctx.quadraticCurveTo(-4, 118 + breathY, -48, 88 + breathY);
    ctx.closePath();
    ctx.fillStyle = '#B8B3A8';
    ctx.fill();
    ctx.strokeStyle = VL01_PALETTE.outline;
    ctx.lineWidth = 2.8;
    ctx.stroke();

    // 2. PESCOÇO ANATÔMICO (com sombra da mandíbula clipada)
    const traceNeck = () => {
      ctx.beginPath();
      ctx.moveTo(-44, 26 + breathY);
      ctx.lineTo(18, 42 + breathY);
      ctx.lineTo(24, 106 + breathY);
      ctx.quadraticCurveTo(-6, 116 + breathY, -42, 98 + breathY);
      ctx.closePath();
    };
    traceNeck();
    ctx.fillStyle = '#BD9074';
    ctx.fill();
    ctx.save();
    ctx.clip();
    // Sombra projetada da cabeça sobre o pescoço
    ctx.fillStyle = 'rgba(16, 22, 34, 0.45)';
    ctx.beginPath();
    ctx.ellipse(-8, 44 + breathY, 42, 28, 0.15, 0, Math.PI * 2);
    ctx.fill();
    // Luz sutil vermelha na frente do pescoço
    if (redPulse > 0.05) {
      const nRed = ctx.createLinearGradient(2, 60, 28, 80);
      nRed.addColorStop(0, `rgba(${VL01_PALETTE.signalRedGlow}, 0)`);
      nRed.addColorStop(1, `rgba(${VL01_PALETTE.signalRedGlow}, ${(0.28 * redPulse).toFixed(3)})`);
      ctx.fillStyle = nRed;
      ctx.fillRect(0, 35, 36, 80);
    }
    ctx.restore();
    traceNeck();
    ctx.strokeStyle = VL01_PALETTE.outline;
    ctx.lineWidth = lw;
    ctx.stroke();

    // 3. CABEÇA EM SEMI-PERFIL EDITORIAL LIMPO (virada ~70° para a direita)
    ctx.save();
    ctx.translate(headShiftX, breathY * 1.2);
    ctx.rotate(headTilt + turn * 0.04 + Math.sin(t * 1.0) * 0.01);

    // Silhueta facial de perfil/semi-perfil refinada: testa reta -> recuo nasal -> nariz reto limpo -> lábios discretos -> queixo firme
    const traceProfileHead = () => {
      ctx.beginPath();
      ctx.moveTo(-88, -22); // base da nuca
      ctx.bezierCurveTo(-92, -118, 22, -132, 66, -78); // crânio -> topo da testa
      ctx.lineTo(74, -36); // testa limpa
      ctx.lineTo(70, -20); // leve recuo na ponte do nariz (altura dos olhos)
      ctx.lineTo(90, 12); // dorso reto e limpo do nariz (editorial!)
      ctx.quadraticCurveTo(92, 19, 82, 21); // ponta e base do nariz
      ctx.lineTo(76, 23); // filtro labial
      ctx.quadraticCurveTo(81, 32, 76, 38); // lábio superior contido
      ctx.quadraticCurveTo(80, 46, 73, 52); // lábio inferior
      ctx.quadraticCurveTo(73, 76, 52, 82); // queixo firme
      ctx.lineTo(-4, 80); // linha reta limpa da mandíbula
      ctx.quadraticCurveTo(-66, 62, -88, -22); // curva até a nuca
      ctx.closePath();
    };

    traceProfileHead();
    const skinGrad = ctx.createLinearGradient(-88, -30, 92, 10);
    skinGrad.addColorStop(0, '#745B54');
    skinGrad.addColorStop(0.45, '#B4886E');
    skinGrad.addColorStop(0.80, '#D9A88A');
    skinGrad.addColorStop(1, '#E6B99D');
    ctx.fillStyle = skinGrad;
    ctx.fill();

    // Iluminação direcional 100% clipada dentro do rosto (sombra fria atrás + bounce vermelho-sinal na borda frontal)
    ctx.save();
    ctx.clip();
    const backShade = ctx.createLinearGradient(-95, -10, 26, 15);
    backShade.addColorStop(0, 'rgba(13, 20, 34, 0.62)');
    backShade.addColorStop(0.62, 'rgba(18, 27, 44, 0.28)');
    backShade.addColorStop(1, 'rgba(18, 27, 44, 0)');
    ctx.fillStyle = backShade;
    ctx.fillRect(-105, -135, 145, 235);

    // Bounce vermelho-sinal elegante colado na aresta frontal (testa, nariz, bochecha, queixo)
    if (redPulse > 0.04) {
      const redEdge = ctx.createLinearGradient(42, 0, 96, 8);
      redEdge.addColorStop(0, `rgba(${VL01_PALETTE.signalRedGlow}, 0)`);
      redEdge.addColorStop(0.65, `rgba(${VL01_PALETTE.signalRedGlow}, ${(0.22 * redPulse).toFixed(3)})`);
      redEdge.addColorStop(1, `rgba(255, 138, 128, ${(0.42 * redPulse).toFixed(3)})`);
      ctx.fillStyle = redEdge;
      ctx.fillRect(34, -90, 72, 185);
    }
    ctx.restore();

    traceProfileHead();
    ctx.strokeStyle = VL01_PALETTE.outline;
    ctx.lineWidth = lw;
    ctx.stroke();

    // 4. CABELO EDITORIAL COM VOLUME E MECHAS NATURAIS (sem parecer capacete e sem linha solta!)
    const traceHair = () => {
      ctx.beginPath();
      ctx.moveTo(-88, 12); // nuca baixa
      ctx.bezierCurveTo(-112, -48, -88, -136, -6, -138); // volume traseiro + topo
      ctx.bezierCurveTo(46, -140, 82, -112, 82, -80); // franja frontal superior
      ctx.quadraticCurveTo(64, -64, 48, -72); // leve mecha na testa
      ctx.quadraticCurveTo(22, -74, 2, -56); // têmpora
      ctx.lineTo(-10, -24); // costeleta fina à frente da orelha
      ctx.lineTo(-22, -24);
      ctx.quadraticCurveTo(-24, -46, -42, -42); // arco acima da orelha
      ctx.quadraticCurveTo(-60, -34, -64, -2); // trás da orelha
      ctx.quadraticCurveTo(-72, 22, -88, 12);
      ctx.closePath();
    };
    traceHair();
    const hairGrad = ctx.createLinearGradient(-105, -138, 82, -40);
    hairGrad.addColorStop(0, '#171A23');
    hairGrad.addColorStop(0.55, '#262730');
    hairGrad.addColorStop(1, '#36343D');
    ctx.fillStyle = hairGrad;
    ctx.fill();

    // Rim-light real clipado colado na borda superior-esquerda do cabelo (suave, nunca um traço solto no meio!)
    ctx.save();
    ctx.clip();
    const hairRim = ctx.createRadialGradient(-24, -148, 8, -12, -132, 92);
    hairRim.addColorStop(0, 'rgba(205, 228, 255, 0.30)');
    hairRim.addColorStop(0.55, 'rgba(170, 202, 240, 0.08)');
    hairRim.addColorStop(1, 'rgba(170, 202, 240, 0)');
    ctx.fillStyle = hairRim;
    ctx.fillRect(-115, -150, 210, 95);
    ctx.restore();

    traceHair();
    ctx.strokeStyle = VL01_PALETTE.outline;
    ctx.lineWidth = lw;
    ctx.stroke();

    // 5. ORELHA EDITORIAL LIMPA (encaixada na linha da mandíbula)
    ctx.beginPath();
    ctx.ellipse(-36, 4, 13, 21, -0.14, 0, Math.PI * 2);
    ctx.fillStyle = '#A67D66';
    ctx.fill();
    ctx.strokeStyle = VL01_PALETTE.outline;
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.strokeStyle = '#6E4F40';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(-35, 4, 6.5, -0.8, 1.4);
    ctx.stroke();

    // 6. OLHO ÚNICO EM SEMI-PERFIL (olhando firme para a direita — limpo, expressivo e sem 2º olho espremido!)
    const ex = 46;
    const ey = -14;
    const rx = 15.5;
    const ry = 10.5;
    const gx = 4.2 + eyeTarget * 2.4 + turn * 2.0;

    ctx.save();
    ctx.translate(ex, ey);
    // Leve vinco inferior de concentração
    ctx.strokeStyle = 'rgba(66, 48, 44, 0.28)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, 4, rx * 0.86, 0.22 * Math.PI, 0.78 * Math.PI);
    ctx.stroke();

    // Esclera em formato amêndoa (semi-perfil)
    const traceEye = () => {
      ctx.beginPath();
      ctx.moveTo(-rx, 1);
      ctx.quadraticCurveTo(0, -ry * 1.15 * eyeOpen, rx, -1);
      ctx.quadraticCurveTo(0, ry * 0.95 * eyeOpen, -rx, 1);
      ctx.closePath();
    };
    traceEye();
    ctx.fillStyle = '#EDF2F9';
    ctx.fill();

    ctx.save();
    ctx.clip();
    // Íris azul-ardósia escura
    ctx.fillStyle = '#3C5169';
    ctx.beginPath();
    ctx.ellipse(gx, 0, ry * 0.72, ry * 0.86, 0, 0, Math.PI * 2);
    ctx.fill();
    // Pupila nítida
    ctx.fillStyle = '#111520';
    ctx.beginPath();
    ctx.ellipse(gx + 1.0, 0, ry * 0.42, ry * 0.52, 0, 0, Math.PI * 2);
    ctx.fill();
    // Brilho frio principal da sala (topo)
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.arc(gx - 1.8, -3.2, 2.2, 0, Math.PI * 2);
    ctx.fill();
    // Micro-reflexo especular do botão vermelho-sinal na borda frontal da íris (limpo e sutil)
    if (redPulse > 0.05) {
      ctx.fillStyle = `rgba(255, 118, 108, ${(0.88 * redPulse).toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(gx + 3.2, 2.0, 2.0, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();

    // Contorno superior firme da pálpebra + cílio sutil
    ctx.strokeStyle = VL01_PALETTE.outline;
    ctx.lineWidth = 3.0;
    ctx.beginPath();
    ctx.moveTo(-rx - 1, 1);
    ctx.quadraticCurveTo(0, -ry * 1.15 * eyeOpen, rx + 1, -1);
    ctx.stroke();
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(-rx + 1, 1.5);
    ctx.quadraticCurveTo(0, ry * 0.95 * eyeOpen, rx, -0.5);
    ctx.stroke();
    ctx.restore();

    // Sobrancelha expressiva em semi-perfil (franzindo levemente conforme turn)
    ctx.strokeStyle = '#1D1B22';
    ctx.lineWidth = 5.0;
    ctx.beginPath();
    ctx.moveTo(25, -31);
    ctx.quadraticCurveTo(46, -37 - turn * 2.5, 68, -29 + turn * 1.5);
    ctx.stroke();

    // Linha discreta da boca (fechada, reflexiva)
    ctx.strokeStyle = '#533830';
    ctx.lineWidth = 2.8;
    ctx.beginPath();
    ctx.moveTo(56, 44);
    ctx.quadraticCurveTo(66, 43, 75, 42);
    ctx.stroke();

    ctx.restore(); // Fim cabeça
    ctx.restore();
    return;
  }

  // ==================== MODO SEATED SIDE (SENTADO NA CADEIRA EM 3/4) ====================
  const lw = 3.2;
  const footTap = fidgetFoot > 0 ? Math.abs(Math.sin(t * 7.8)) * 8 * fidgetFoot : 0;

  // Perna traseira (calça grafite escura)
  ctx.fillStyle = '#1E2534';
  ctx.strokeStyle = VL01_PALETTE.outline;
  ctx.lineWidth = lw;
  ctx.beginPath();
  ctx.moveTo(-20, -104);
  ctx.lineTo(44, -104);
  ctx.lineTo(54, -10);
  ctx.lineTo(32, -10);
  ctx.lineTo(24, -84);
  ctx.lineTo(-22, -84);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Perna dianteira + sapato (com micro-batida nervosa opcional)
  ctx.fillStyle = '#2B3548';
  ctx.beginPath();
  ctx.moveTo(-14, -102);
  ctx.lineTo(56, -100);
  ctx.lineTo(66, -12 - footTap);
  ctx.lineTo(42, -12 - footTap);
  ctx.lineTo(34, -80);
  ctx.lineTo(-16, -80);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Sapatos escuros
  for (const [sx, sy] of [[46, -6], [58, -6 - footTap]]) {
    ctx.beginPath();
    ctx.ellipse(sx + 10, sy, 22, 9, -0.06, 0, Math.PI * 2);
    ctx.fillStyle = '#191E2A';
    ctx.fill();
    ctx.stroke();
  }

  // Braço esquerdo (atrás do tronco, apoiado no joelho)
  ctx.strokeStyle = VL01_PALETTE.outline;
  ctx.lineWidth = 22;
  ctx.beginPath();
  ctx.moveTo(8, -184 + breathY);
  ctx.quadraticCurveTo(36, -142 + breathY, 54, -108);
  ctx.stroke();
  ctx.strokeStyle = '#242D3F';
  ctx.lineWidth = 16;
  ctx.stroke();

  // Tronco (suéter azul-ardósia sóbrio, inclinação anatômica real para frente conforme reachProgress)
  const lean = reachProgress * 0.36;
  ctx.save();
  ctx.translate(-8, -100);
  ctx.rotate(lean);

  const traceTorso = () => {
    ctx.beginPath();
    ctx.moveTo(-30, 0);
    ctx.quadraticCurveTo(-36, -54 + breathY, -18, -108 + breathY);
    ctx.quadraticCurveTo(4, -118 + breathY, 26, -102 + breathY);
    ctx.quadraticCurveTo(34, -52 + breathY, 22, 0);
    ctx.closePath();
  };
  traceTorso();
  const tGrad = ctx.createLinearGradient(-34, -110, 32, 0);
  tGrad.addColorStop(0, '#3C4A63');
  tGrad.addColorStop(0.6, '#2B3548');
  tGrad.addColorStop(1, '#1E2534');
  ctx.fillStyle = tGrad;
  ctx.fill();
  ctx.strokeStyle = VL01_PALETTE.outline;
  ctx.lineWidth = lw;
  ctx.stroke();

  // Gola clara discreta
  ctx.fillStyle = '#C8C3B8';
  ctx.beginPath();
  ctx.ellipse(4, -106 + breathY, 14, 6, 0.1, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Pescoço + Cabeça 3/4 voltada para a direita (olhando para a mesa/botão)
  ctx.save();
  ctx.translate(6, -148 + breathY * 1.15);
  ctx.rotate(headTilt + reachProgress * 0.08 + Math.sin(t * 1.2) * 0.02);

  // Pescoço
  ctx.fillStyle = '#C89B7C';
  ctx.fillRect(-10, 22, 20, 22);
  ctx.strokeRect(-10, 22, 20, 22);

  // Cabeça
  ctx.beginPath();
  ctx.ellipse(0, 0, 31, 35, 0.04, 0, Math.PI * 2);
  const hGrad = ctx.createLinearGradient(-30, -30, 30, 30);
  hGrad.addColorStop(0, '#E1BA9C');
  hGrad.addColorStop(0.65, '#CFA283');
  hGrad.addColorStop(1, '#A4785E');
  ctx.fillStyle = hGrad;
  ctx.fill();
  ctx.strokeStyle = VL01_PALETTE.outline;
  ctx.lineWidth = lw;
  ctx.stroke();

  // Cabelo
  ctx.beginPath();
  ctx.moveTo(-31, -4);
  ctx.bezierCurveTo(-36, -34, -12, -44, 14, -38);
  ctx.bezierCurveTo(32, -34, 34, -18, 28, -10);
  ctx.quadraticCurveTo(10, -22, -12, -16);
  ctx.quadraticCurveTo(-22, -10, -24, 6);
  ctx.closePath();
  ctx.fillStyle = '#292529';
  ctx.fill();
  ctx.stroke();

  // Orelha esquerda
  ctx.beginPath();
  ctx.arc(-26, 4, 7, 0, Math.PI * 2);
  ctx.fillStyle = '#CFA283';
  ctx.fill();
  ctx.stroke();

  // Olho em 3/4 direcionado ao botão
  ctx.fillStyle = '#F2F5FA';
  ctx.beginPath();
  ctx.ellipse(14, -2, 6.5, 5.2 * eyeOpen, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#181E2C';
  ctx.beginPath();
  ctx.arc(16.2 + eyeTarget * 1.5, -1.5, 2.8 * Math.min(1, eyeOpen + 0.2), 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = VL01_PALETTE.outline;
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(7, -10);
  ctx.lineTo(22, -8);
  ctx.stroke();

  // Nariz + boca contida
  ctx.strokeStyle = '#6E4F3D';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(26, -2);
  ctx.lineTo(32, 8);
  ctx.lineTo(25, 11);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(14, 20);
  ctx.lineTo(24, 20);
  ctx.stroke();

  ctx.restore(); // Fim cabeça

  // Braço direito anatomicamente proporcional (com o tronco inclinado para frente, alcança o botão sem esticar!)
  const handX = 48 + reachProgress * 66;
  const handY = -12 - reachProgress * 82;
  const elbowX = 18 + reachProgress * 30;
  const elbowY = -36 - reachProgress * 22;

  ctx.beginPath();
  ctx.moveTo(0, -84 + breathY);
  ctx.quadraticCurveTo(elbowX, elbowY, handX, handY);
  ctx.strokeStyle = VL01_PALETTE.outline;
  ctx.lineWidth = 23;
  ctx.stroke();
  ctx.strokeStyle = '#36435A';
  ctx.lineWidth = 17;
  ctx.stroke();

  // Mão direita
  ctx.beginPath();
  ctx.ellipse(handX + 8, handY, 13, 8.5, -0.1, 0, Math.PI * 2);
  ctx.fillStyle = '#D9AF91';
  ctx.fill();
  ctx.strokeStyle = VL01_PALETTE.outline;
  ctx.lineWidth = 2.6;
  ctx.stroke();

  ctx.restore(); // Fim tronco
  ctx.restore();
}

/**
 * G02: Inserto dedicado do console metálico + botão vermelho-sinal (#E0483E) sob cone de luz fria.
 */
export function drawShockButtonConsoleInsert(ctx, w, h, t, { layer = 'all', pressed = 0, spark = 0, counterText = '' } = {}) {
  const drawBg = layer === 'all' || layer === 'bg';
  const drawMid = layer === 'all' || layer === 'mid';
  const drawFg = layer === 'all' || layer === 'fg';

  const tableY = h * 0.61;

  if (drawBg) {
    ctx.save();
    // Fundo escuro desfocado da sala de experimento
    const bgGrad = ctx.createLinearGradient(0, 0, 0, h);
    bgGrad.addColorStop(0, '#0E121B');
    bgGrad.addColorStop(0.55, '#171E2C');
    bgGrad.addColorStop(1, '#0C1018');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(-100, -80, w + 200, h + 160);

    // Linhas desfocadas do vidro de observação ao fundo
    ctx.fillStyle = 'rgba(180, 206, 240, 0.04)';
    ctx.fillRect(w * 0.14, h * 0.08, w * 0.72, h * 0.36);
    ctx.strokeStyle = 'rgba(10, 14, 22, 0.55)';
    ctx.lineWidth = 10;
    ctx.strokeRect(w * 0.14, h * 0.08, w * 0.72, h * 0.36);

    // Tampo da mesa em close (aço escovado escuro com textura horizontal sutil)
    const tblGrad = ctx.createLinearGradient(0, tableY, 0, h + 80);
    tblGrad.addColorStop(0, '#2B3446');
    tblGrad.addColorStop(0.22, '#222A39');
    tblGrad.addColorStop(1, '#131823');
    ctx.fillStyle = tblGrad;
    ctx.fillRect(-120, tableY, w + 240, h - tableY + 120);

    // Brilho metálico na quina traseira da mesa
    ctx.strokeStyle = 'rgba(180, 208, 242, 0.18)';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(-120, tableY);
    ctx.lineTo(w + 240, tableY);
    ctx.stroke();

    // Micro-linhas de aço escovado na mesa
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.024)';
    ctx.lineWidth = 1.2;
    for (let y = tableY + 14; y < h + 40; y += 14) {
      ctx.beginPath();
      ctx.moveTo(-80, y);
      ctx.lineTo(w + 80, y);
      ctx.stroke();
    }
    ctx.restore();
  }

  if (drawMid) {
    ctx.save();
    const cx = w * 0.52;
    const cy = h * 0.54;

    // Halo vermelho-sinal refletido na mesa de aço
    const pulse = 0.78 + 0.22 * Math.sin(t * 3.4);
    const tblGlow = ctx.createRadialGradient(cx, cy - 28, 12, cx, cy + 20, 340);
    tblGlow.addColorStop(0, `rgba(${VL01_PALETTE.signalRedGlow}, ${(0.34 * pulse + spark * 0.28).toFixed(3)})`);
    tblGlow.addColorStop(0.5, `rgba(${VL01_PALETTE.signalRedGlow}, ${(0.11 * pulse).toFixed(3)})`);
    tblGlow.addColorStop(1, `rgba(${VL01_PALETTE.signalRedGlow}, 0)`);
    ctx.fillStyle = tblGlow;
    ctx.fillRect(cx - 360, tableY - 40, 720, 320);

    // Cabo preto espiralado saindo do lado direito até fora da tela
    ctx.strokeStyle = '#0F131C';
    ctx.lineWidth = 15;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(cx + 150, cy + 12);
    ctx.bezierCurveTo(cx + 270, cy - 6, cx + 340, cy + 54, w + 110, cy + 28);
    ctx.stroke();
    ctx.strokeStyle = '#2B3345';
    ctx.lineWidth = 8.5;
    ctx.stroke();

    // Sombra projetada da caixa metálica
    ctx.fillStyle = 'rgba(6, 9, 15, 0.65)';
    ctx.beginPath();
    ctx.ellipse(cx + 8, cy + 88, 220, 34, 0, 0, Math.PI * 2);
    ctx.fill();

    // Corpo principal do console (caixa trapezoidal de aço escovado)
    const traceDeck = () => {
      ctx.beginPath();
      ctx.moveTo(cx - 196, cy + 52);
      ctx.lineTo(cx - 162, cy - 42);
      ctx.lineTo(cx + 162, cy - 42);
      ctx.lineTo(cx + 196, cy + 52);
      ctx.closePath();
    };
    traceDeck();
    const deckGrad = ctx.createLinearGradient(cx - 190, cy - 45, cx + 190, cy + 55);
    deckGrad.addColorStop(0, '#5E6B82');
    deckGrad.addColorStop(0.45, '#465166');
    deckGrad.addColorStop(1, '#2B3344');
    ctx.fillStyle = deckGrad;
    ctx.fill();
    ctx.strokeStyle = VL01_PALETTE.outline;
    ctx.lineWidth = 4;
    ctx.stroke();

    // Frente vertical do console
    roundRectPath(ctx, cx - 196, cy + 48, 392, 42, 6);
    const frontGrad = ctx.createLinearGradient(cx - 196, cy + 48, cx + 196, cy + 90);
    frontGrad.addColorStop(0, '#2A3242');
    frontGrad.addColorStop(1, '#1A202D');
    ctx.fillStyle = frontGrad;
    ctx.fill();
    ctx.strokeStyle = VL01_PALETTE.outline;
    ctx.lineWidth = 4;
    ctx.stroke();

    // 4 parafusos nos cantos do deck
    ctx.fillStyle = '#202736';
    for (const [px, py] of [
      [cx - 144, cy - 28],
      [cx + 144, cy - 28],
      [cx - 170, cy + 36],
      [cx + 170, cy + 36],
    ]) {
      ctx.beginPath();
      ctx.arc(px, py, 6, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#6E7C94';
      ctx.lineWidth = 1.6;
      ctx.stroke();
    }

    // Placa gravada frontal (ou contador mecânico em G10!)
    if (counterText) {
      roundRectPath(ctx, cx - 82, cy + 54, 164, 30, 4);
      ctx.fillStyle = '#0B0F17';
      ctx.fill();
      ctx.strokeStyle = '#4B5770';
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.fillStyle = '#E9E4D8';
      ctx.font = '800 20px "Montserrat", monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(counterText, cx, cy + 70);
    } else {
      roundRectPath(ctx, cx - 64, cy + 57, 128, 24, 3);
      ctx.fillStyle = '#181E2B';
      ctx.fill();
      ctx.strokeStyle = '#48546B';
      ctx.lineWidth = 1.6;
      ctx.stroke();
      ctx.fillStyle = '#99A8C0';
      ctx.font = '700 12px "Montserrat", monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('ESTÍMULO · 10', cx, cy + 70);
    }

    // Dois terminais metálicos de eletrodo no canto superior direito do deck
    for (const tx of [cx + 98, cx + 124]) {
      ctx.beginPath();
      ctx.arc(tx, cy - 18, 9, 0, Math.PI * 2);
      ctx.fillStyle = '#8593AC';
      ctx.fill();
      ctx.strokeStyle = VL01_PALETTE.outline;
      ctx.lineWidth = 2.4;
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(tx, cy - 18, 3.5, 0, Math.PI * 2);
      ctx.fillStyle = '#161B26';
      ctx.fill();
    }

    // Base circular chanfrada do botão
    ctx.beginPath();
    ctx.ellipse(cx, cy + 2, 92, 38, 0, 0, Math.PI * 2);
    ctx.fillStyle = '#202634';
    ctx.fill();
    ctx.strokeStyle = VL01_PALETTE.outline;
    ctx.lineWidth = 3.8;
    ctx.stroke();

    ctx.beginPath();
    ctx.ellipse(cx, cy - 2, 80, 32, 0, 0, Math.PI * 2);
    ctx.fillStyle = '#151A24';
    ctx.fill();

    // Cúpula cilíndrica VERMELHO-SINAL (#E0483E)
    const pOff = pressed * 22;
    const capY = cy - 42 + pOff;

    const traceCap = () => {
      ctx.beginPath();
      ctx.ellipse(cx, cy - 8 + pOff * 0.5, 68, 27, 0, 0, Math.PI);
      ctx.lineTo(cx - 68, capY);
      ctx.ellipse(cx, capY, 68, 27, 0, Math.PI, Math.PI * 2);
      ctx.closePath();
    };
    traceCap();
    const sideGrad = ctx.createLinearGradient(cx - 68, capY, cx + 68, cy);
    sideGrad.addColorStop(0, '#B52D25');
    sideGrad.addColorStop(0.35, VL01_PALETTE.signalRed);
    sideGrad.addColorStop(0.85, '#A12620');
    sideGrad.addColorStop(1, '#6E1814');
    ctx.fillStyle = sideGrad;
    ctx.fill();
    ctx.strokeStyle = VL01_PALETTE.outline;
    ctx.lineWidth = 3.8;
    ctx.stroke();

    // Face superior luminosa do botão vermelho
    ctx.beginPath();
    ctx.ellipse(cx, capY, 68, 27, 0, 0, Math.PI * 2);
    const topBtnGrad = ctx.createRadialGradient(cx - 18, capY - 8, 6, cx, capY, 72);
    topBtnGrad.addColorStop(0, '#FF8B80');
    topBtnGrad.addColorStop(0.45, VL01_PALETTE.signalRed);
    topBtnGrad.addColorStop(1, '#B32B24');
    ctx.fillStyle = topBtnGrad;
    ctx.fill();
    ctx.strokeStyle = VL01_PALETTE.outline;
    ctx.lineWidth = 3.5;
    ctx.stroke();

    // Brilho especular limpo
    ctx.fillStyle = 'rgba(255, 232, 228, 0.42)';
    ctx.beginPath();
    ctx.ellipse(cx - 20, capY - 8, 24, 7.5, -0.14, 0, Math.PI * 2);
    ctx.fill();

    // Estalo elétrico nos terminais/cúpula quando spark > 0
    if (spark > 0.04) {
      drawElectricArcs(ctx, cx + 111, cy - 18, 72 * spark, t, spark);
      drawElectricArcs(ctx, cx, capY, 95 * spark, t + 0.3, spark * 0.85);
    }

    ctx.restore();
  }

  if (drawFg) {
    ctx.save();
    // Cone de luz fria descendo do topo sobre o botão
    const cone = ctx.createLinearGradient(w * 0.52, -40, w * 0.52, h * 0.78);
    cone.addColorStop(0, 'rgba(210, 228, 250, 0.22)');
    cone.addColorStop(0.65, 'rgba(182, 208, 240, 0.07)');
    cone.addColorStop(1, 'rgba(182, 208, 240, 0)');
    ctx.fillStyle = cone;
    ctx.beginPath();
    ctx.moveTo(w * 0.34, -40);
    ctx.lineTo(w * 0.70, -40);
    ctx.lineTo(w * 0.86, h * 0.82);
    ctx.lineTo(w * 0.18, h * 0.82);
    ctx.closePath();
    ctx.fill();

    // Vinheta
    const vig = ctx.createRadialGradient(w * 0.52, h * 0.48, w * 0.22, w * 0.52, h * 0.5, w * 0.7);
    vig.addColorStop(0, 'rgba(8, 11, 18, 0)');
    vig.addColorStop(1, 'rgba(8, 11, 18, 0.65)');
    ctx.fillStyle = vig;
    ctx.fillRect(-100, -80, w + 200, h + 160);
    ctx.restore();
  }
}

/**
 * Desenha mão editorial anatômica entrando pela borda esquerda-topo e pressionando o botão em (targetX, targetY).
 * Usada em G03 ("Eles apertaram.") e G10 ("190 vezes.").
 */
export function drawPressingHandOverlay(ctx, targetX, targetY, pressAmount, { hoverHeight = 96 } = {}) {
  ctx.save();
  // Posição da ponta do dedo indicador sobre a cúpula do botão
  const tipX = targetX - 6;
  const tipY = targetY - hoverHeight * (1 - pressAmount);

  // Manga + antebraço saindo além da borda esquerda (-180 px, NUNCA cortado no meio!)
  const wristX = tipX - 185;
  const wristY = tipY - 78;
  const offLeftX = -220;
  const offLeftY = wristY - 120;

  // Sombra da mão projetada sobre o botão
  const shScale = 0.72 + 0.32 * pressAmount;
  ctx.fillStyle = `rgba(8, 11, 18, ${(0.20 + 0.34 * pressAmount).toFixed(3)})`;
  ctx.beginPath();
  ctx.ellipse(targetX - 18, targetY + 12, 68 * shScale, 20 * shScale, -0.05, 0, Math.PI * 2);
  ctx.fill();

  // Manga do suéter escuro
  ctx.beginPath();
  ctx.moveTo(offLeftX, offLeftY - 56);
  ctx.lineTo(wristX - 10, wristY - 40);
  ctx.lineTo(wristX - 38, wristY + 38);
  ctx.lineTo(offLeftX, offLeftY + 46);
  ctx.closePath();
  const sleeveGrad = ctx.createLinearGradient(offLeftX, offLeftY, wristX, wristY);
  sleeveGrad.addColorStop(0, '#1D2536');
  sleeveGrad.addColorStop(1, '#313E55');
  ctx.fillStyle = sleeveGrad;
  ctx.fill();
  ctx.strokeStyle = VL01_PALETTE.outline;
  ctx.lineWidth = 4;
  ctx.stroke();

  // Punho + dorso da mão + dedos dobrados + indicador estendido pressionando
  ctx.beginPath();
  ctx.moveTo(wristX - 12, wristY - 30);
  ctx.quadraticCurveTo(wristX + 74, wristY - 34, tipX - 58, tipY - 26); // dorso da mão
  ctx.quadraticCurveTo(tipX - 10, tipY - 20, tipX + 12, tipY - 6); // topo indicador
  ctx.quadraticCurveTo(tipX + 20, tipY + 6, tipX + 2, tipY + 14); // ponta indicador apoiada
  ctx.lineTo(tipX - 52, tipY + 10); // base indicador
  // Dedos médio/anelar recolhidos sob a palma
  ctx.quadraticCurveTo(tipX - 42, tipY + 34, tipX - 66, tipY + 38);
  ctx.quadraticCurveTo(tipX - 96, tipY + 46, tipX - 128, tipY + 36);
  ctx.quadraticCurveTo(wristX + 24, wristY + 42, wristX - 28, wristY + 28);
  ctx.closePath();
  const handGrad = ctx.createLinearGradient(wristX, wristY - 30, tipX, tipY + 30);
  handGrad.addColorStop(0, '#C89B7C');
  handGrad.addColorStop(0.55, '#E2BA9C');
  handGrad.addColorStop(1, '#CFA182');
  ctx.fillStyle = handGrad;
  ctx.fill();
  ctx.strokeStyle = VL01_PALETTE.outline;
  ctx.lineWidth = 3.8;
  ctx.stroke();

  // Detalhe da unha + dobra da articulação do indicador
  ctx.fillStyle = '#F2D6C2';
  ctx.beginPath();
  ctx.ellipse(tipX + 4, tipY - 1, 9, 4.5, 0.25, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#9C735B';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(tipX - 30, tipY - 12);
  ctx.lineTo(tipX - 27, tipY + 2);
  ctx.moveTo(tipX - 72, tipY + 8);
  ctx.quadraticCurveTo(tipX - 66, tipY + 24, tipX - 88, tipY + 32);
  ctx.stroke();

  ctx.restore();
}

/**
 * G04: Vista aérea editorial da bandeja de recolhimento (Sem celular, sem relógio, sem livro, sem música).
 * Cada um dos 4 itens desliza/apaga sob sombra no instante exato da narração.
 */
export function drawConfiscatedTrayTopDown(ctx, w, h, t, { layer = 'all', itemFade = [0, 0, 0, 0] } = {}) {
  const drawBg = layer === 'all' || layer === 'bg';
  const drawMid = layer === 'all' || layer === 'mid';
  const drawFg = layer === 'all' || layer === 'fg';

  const trayX = w * 0.14;
  const trayY = h * 0.13;
  const trayW = w * 0.72;
  const trayH = h * 0.64;

  if (drawBg) {
    ctx.save();
    // Superfície da mesa de laboratório vista de cima
    const bgGrad = ctx.createRadialGradient(w * 0.5, h * 0.45, 60, w * 0.5, h * 0.45, w * 0.65);
    bgGrad.addColorStop(0, '#232B3C');
    bgGrad.addColorStop(1, '#111621');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(-100, -80, w + 200, h + 160);

    // Grade sutil de bancada
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.025)';
    ctx.lineWidth = 1.2;
    for (let gx = 0; gx < w; gx += 64) {
      ctx.beginPath();
      ctx.moveTo(gx, -80);
      ctx.lineTo(gx, h + 80);
      ctx.stroke();
    }
    for (let gy = 0; gy < h; gy += 64) {
      ctx.beginPath();
      ctx.moveTo(-80, gy);
      ctx.lineTo(w + 80, gy);
      ctx.stroke();
    }

    // Bandeja de aço escuro com 4 nichos de feltro
    ctx.fillStyle = 'rgba(5, 8, 14, 0.55)';
    roundRectPath(ctx, trayX + 10, trayY + 14, trayW, trayH, 16);
    ctx.fill();

    roundRectPath(ctx, trayX, trayY, trayW, trayH, 16);
    const trayGrad = ctx.createLinearGradient(trayX, trayY, trayX + trayW, trayY + trayH);
    trayGrad.addColorStop(0, '#2C3548');
    trayGrad.addColorStop(1, '#1C2230');
    ctx.fillStyle = trayGrad;
    ctx.fill();
    ctx.strokeStyle = VL01_PALETTE.outline;
    ctx.lineWidth = 4;
    ctx.stroke();

    // 4 compartimentos internos
    const pad = 26;
    const gap = 22;
    const cw = (trayW - pad * 2 - gap * 3) / 4;
    const ch = trayH - pad * 2;
    for (let i = 0; i < 4; i++) {
      const cx = trayX + pad + i * (cw + gap);
      const cy = trayY + pad;
      roundRectPath(ctx, cx, cy, cw, ch, 10);
      ctx.fillStyle = '#151B27';
      ctx.fill();
      ctx.strokeStyle = '#313C52';
      ctx.lineWidth = 2;
      ctx.stroke();
    }
    ctx.restore();
  }

  if (drawMid) {
    ctx.save();
    const pad = 26;
    const gap = 22;
    const cw = (trayW - pad * 2 - gap * 3) / 4;
    const ch = trayH - pad * 2;
    const labels = ['CELULAR', 'RELÓGIO', 'LIVRO', 'MÚSICA'];

    for (let i = 0; i < 4; i++) {
      const cx = trayX + pad + i * (cw + gap) + cw * 0.5;
      const cy = trayY + pad + ch * 0.46;
      const f = Math.max(0, Math.min(1, itemFade[i] || 0));

      // Rótulo gravado no fundo do nicho (fica visível quando objeto sai)
      ctx.fillStyle = `rgba(130, 148, 178, ${(0.35 + 0.35 * f).toFixed(3)})`;
      ctx.font = '700 13px "Montserrat", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(labels[i], cx, trayY + pad + ch - 26);

      ctx.save();
      ctx.translate(cx, cy - f * 18);
      ctx.scale(1 - f * 0.08, 1 - f * 0.08);
      ctx.globalAlpha = 1 - f * 0.56;

      if (i === 0) {
        // Smartphone editorial realista (tela acesa fria -> apagada)
        roundRectPath(ctx, -44, -84, 88, 168, 14);
        ctx.fillStyle = '#364157';
        ctx.fill();
        ctx.strokeStyle = VL01_PALETTE.outline;
        ctx.lineWidth = 3.2;
        ctx.stroke();
        roundRectPath(ctx, -37, -72, 74, 144, 6);
        ctx.fillStyle = f < 0.35 ? '#3D567D' : '#1A2334';
        ctx.fill();
        // Barra de notificação + reflexo diagonal na tela (mantém leitura de celular mesmo esmaecido)
        ctx.fillStyle = 'rgba(210, 230, 255, 0.24)';
        roundRectPath(ctx, -26, -54, 52, 12, 4);
        ctx.fill();
        ctx.fillStyle = 'rgba(210, 230, 255, 0.14)';
        ctx.beginPath();
        ctx.moveTo(-34, -68);
        ctx.lineTo(14, -68);
        ctx.lineTo(-34, 18);
        ctx.closePath();
        ctx.fill();
        // Câmera frontal
        ctx.fillStyle = '#0D121B';
        ctx.beginPath();
        ctx.arc(0, -64, 3, 0, Math.PI * 2);
        ctx.fill();
      } else if (i === 1) {
        // Relógio de pulso com pulseira de couro escura e ponteiros parando
        roundRectPath(ctx, -18, -98, 36, 196, 8);
        ctx.fillStyle = '#3A3230';
        ctx.fill();
        ctx.strokeStyle = VL01_PALETTE.outline;
        ctx.lineWidth = 3;
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(0, 0, 44, 0, Math.PI * 2);
        ctx.fillStyle = '#758299';
        ctx.fill();
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(0, 0, 36, 0, Math.PI * 2);
        ctx.fillStyle = VL01_PALETTE.creamPaper;
        ctx.fill();
        ctx.stroke();
        // Ponteiros
        const secAngle = (1 - f) * t * 1.8 - Math.PI * 0.5;
        ctx.strokeStyle = '#1C2230';
        ctx.lineWidth = 3.2;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(Math.cos(secAngle) * 24, Math.sin(secAngle) * 24);
        ctx.moveTo(0, 0);
        ctx.lineTo(-14, -10);
        ctx.stroke();
      } else if (i === 2) {
        // Livro de capa dura editorial com marcador
        roundRectPath(ctx, -56, -78, 112, 156, 6);
        ctx.fillStyle = '#4B5E78';
        ctx.fill();
        ctx.strokeStyle = VL01_PALETTE.outline;
        ctx.lineWidth = 3.2;
        ctx.stroke();
        // Lombada esquerda
        ctx.fillStyle = '#334257';
        ctx.fillRect(-56, -78, 18, 156);
        ctx.strokeRect(-56, -78, 18, 156);
        // Faixa creme da capa
        ctx.fillStyle = VL01_PALETTE.creamPaper;
        ctx.fillRect(-26, -42, 66, 36);
        ctx.fillStyle = '#313E52';
        ctx.fillRect(-16, -28, 46, 5);
        ctx.fillRect(-16, -18, 32, 4);
      } else {
        // Fone de ouvido over-ear com alto contraste editorial (brilho equiparado ao relógio/livro antes de 12.1s)
        ctx.strokeStyle = '#8FA1BD';
        ctx.lineWidth = 15;
        ctx.beginPath();
        ctx.arc(0, -10, 58, Math.PI * 0.95, Math.PI * 2.05);
        ctx.stroke();
        // Almofada superior creme no arco
        ctx.strokeStyle = VL01_PALETTE.creamPaper;
        ctx.lineWidth = 6;
        ctx.beginPath();
        ctx.arc(0, -10, 54, Math.PI * 1.24, Math.PI * 1.76);
        ctx.stroke();
        ctx.strokeStyle = VL01_PALETTE.outline;
        ctx.lineWidth = 3.2;
        ctx.beginPath();
        ctx.arc(0, -10, 65, Math.PI * 0.95, Math.PI * 2.05);
        ctx.stroke();
        // Conchas almofadadas com anel claro nítido
        for (const sx of [-54, 54]) {
          roundRectPath(ctx, sx - 17, -14, 34, 66, 14);
          ctx.fillStyle = '#536582';
          ctx.fill();
          ctx.strokeStyle = VL01_PALETTE.outline;
          ctx.lineWidth = 3.2;
          ctx.stroke();
          // Detalhe lateral claro metálico/creme
          roundRectPath(ctx, sx - 9, -2, 18, 42, 7);
          ctx.fillStyle = VL01_PALETTE.creamPaper;
          ctx.fill();
        }
      }

      // Traço diagonal fino de "retirado/indisponível" quando f > 0.25 (em cinza-frio, NUNCA vermelho!)
      if (f > 0.25) {
        const lineP = Math.min(1, (f - 0.25) / 0.55);
        ctx.globalAlpha = 0.72 * lineP;
        ctx.strokeStyle = '#8EA3C2';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(-58, -76);
        ctx.lineTo(-58 + 116 * lineP, -76 + 152 * lineP);
        ctx.stroke();
      }

      ctx.restore();
    }
    ctx.restore();
  }

  if (drawFg) {
    ctx.save();
    // Sombra suave da luminária passando diagonalmente sobre a bandeja
    const shGrad = ctx.createLinearGradient(0, 0, w, h);
    shGrad.addColorStop(0, 'rgba(215, 232, 255, 0.08)');
    shGrad.addColorStop(0.5, 'rgba(12, 16, 26, 0)');
    shGrad.addColorStop(1, 'rgba(6, 9, 15, 0.45)');
    ctx.fillStyle = shGrad;
    ctx.fillRect(-100, -80, w + 200, h + 160);
    ctx.restore();
  }
}

/**
 * G06: Inserto do teste prévio do aparelho (medidor analógico com agulha + eletrodo no pulso/braço).
 */
export function drawElectrodeTestInsert(ctx, w, h, t, { layer = 'all', needleLevel = 0.2, spark = 0, flinch = 0 } = {}) {
  const drawBg = layer === 'all' || layer === 'bg';
  const drawMid = layer === 'all' || layer === 'mid';
  const drawFg = layer === 'all' || layer === 'fg';

  if (drawBg) {
    ctx.save();
    const bgGrad = ctx.createLinearGradient(0, 0, 0, h);
    bgGrad.addColorStop(0, '#141925');
    bgGrad.addColorStop(1, '#1C2434');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(-100, -80, w + 200, h + 160);
    // Bancada técnica
    ctx.fillStyle = '#222A3A';
    ctx.fillRect(-100, h * 0.56, w + 200, h * 0.5);
    ctx.strokeStyle = 'rgba(200, 222, 250, 0.14)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-100, h * 0.56);
    ctx.lineTo(w + 200, h * 0.56);
    ctx.stroke();
    ctx.restore();
  }

  if (drawMid) {
    ctx.save();
    // 1. Aparelho medidor analógico à esquerda
    const mx = w * 0.28;
    const my = h * 0.41;
    roundRectPath(ctx, mx - 175, my - 135, 350, 250, 12);
    const mGrad = ctx.createLinearGradient(mx - 175, my - 135, mx + 175, my + 115);
    mGrad.addColorStop(0, '#49556C');
    mGrad.addColorStop(1, '#293244');
    ctx.fillStyle = mGrad;
    ctx.fill();
    ctx.strokeStyle = VL01_PALETTE.outline;
    ctx.lineWidth = 4;
    ctx.stroke();

    // Mostrador creme analógico (papel/marfim)
    roundRectPath(ctx, mx - 140, my - 102, 280, 126, 8);
    ctx.fillStyle = VL01_PALETTE.creamPaper;
    ctx.fill();
    ctx.strokeStyle = VL01_PALETTE.outline;
    ctx.lineWidth = 3;
    ctx.stroke();

    // Escala de ticks do mostrador
    const pivotX = mx;
    const pivotY = my + 12;
    for (let k = 0; k <= 10; k++) {
      const ang = -Math.PI * 0.82 + (k / 10) * Math.PI * 0.64;
      const r1 = 78;
      const r2 = k % 2 === 0 ? 94 : 87;
      ctx.strokeStyle = k >= 8 ? '#6E3632' : '#262E3D';
      ctx.lineWidth = k % 2 === 0 ? 3 : 1.8;
      ctx.beginPath();
      ctx.moveTo(pivotX + Math.cos(ang) * r1, pivotY + Math.sin(ang) * r1);
      ctx.lineTo(pivotX + Math.cos(ang) * r2, pivotY + Math.sin(ang) * r2);
      ctx.stroke();
    }

    // Agulha analógica viva
    const nAng = -Math.PI * 0.80 + Math.min(1, Math.max(0, needleLevel)) * Math.PI * 0.60 + Math.sin(t * 22) * 0.015 * spark;
    ctx.strokeStyle = '#181E2B';
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.moveTo(pivotX, pivotY);
    ctx.lineTo(pivotX + Math.cos(nAng) * 86, pivotY + Math.sin(nAng) * 86);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(pivotX, pivotY, 9, 0, Math.PI * 2);
    ctx.fillStyle = '#252D3D';
    ctx.fill();

    // Botão giratório de voltagem + rótulo
    ctx.beginPath();
    ctx.arc(mx - 76, my + 66, 26, 0, Math.PI * 2);
    ctx.fillStyle = '#1C2331';
    ctx.fill();
    ctx.strokeStyle = VL01_PALETTE.outline;
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.strokeStyle = '#9AA9C2';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(mx - 76, my + 66);
    ctx.lineTo(mx - 62, my + 52);
    ctx.stroke();

    ctx.fillStyle = '#A6B4CC';
    ctx.font = '700 13px "Montserrat", monospace';
    ctx.textAlign = 'left';
    ctx.fillText('TESTE PRÉVIO · mA', mx - 24, my + 70);

    // 2. Cabo conectando o medidor ao eletrodo no antebraço à direita
    const armShiftY = -flinch * 22;
    const armShiftX = flinch * 16;
    const padX = w * 0.69 + armShiftX;
    const padY = h * 0.49 + armShiftY;

    ctx.strokeStyle = '#111621';
    ctx.lineWidth = 9;
    ctx.beginPath();
    ctx.moveTo(mx + 175, my + 48);
    ctx.bezierCurveTo(mx + 270, my + 125, padX - 135, padY + 90, padX - 16, padY + 6);
    ctx.stroke();

    // 3. Antebraço + mão anatômica (dedos + polegar contraindo no choque) entrando pela borda direita!
    ctx.save();
    ctx.translate(armShiftX, armShiftY);

    // Antebraço vindo da borda direita
    ctx.beginPath();
    ctx.moveTo(w + 120, h * 0.38);
    ctx.lineTo(w * 0.65, h * 0.44);
    ctx.lineTo(w * 0.65, h * 0.565);
    ctx.lineTo(w + 120, h * 0.56);
    ctx.closePath();
    const armGrad = ctx.createLinearGradient(w * 0.60, h * 0.42, w * 0.90, h * 0.58);
    armGrad.addColorStop(0, '#E1BA9C');
    armGrad.addColorStop(1, '#BF9274');
    ctx.fillStyle = armGrad;
    ctx.fill();
    ctx.strokeStyle = VL01_PALETTE.outline;
    ctx.lineWidth = 3.8;
    ctx.stroke();

    // Palma e dorso da mão + dedos articulados (fechando levemente quando flinch > 0)
    const curl = 0.25 + flinch * 0.75;
    const hx = w * 0.65;
    const hy = h * 0.50;
    // Dedos dobrados (indicador, médio, anelar, mínimo)
    const fingerSpecs = [
      { dy: -32, len: 56 - curl * 14, r: 10 },
      { dy: -12, len: 62 - curl * 16, r: 10.5 },
      { dy: 8, len: 56 - curl * 15, r: 10 },
      { dy: 26, len: 44 - curl * 12, r: 9 },
    ];
    for (const fg of fingerSpecs) {
      roundRectPath(ctx, hx - fg.len - 28, hy + fg.dy - fg.r, fg.len + 26, fg.r * 2, fg.r);
      ctx.fillStyle = '#D9AF91';
      ctx.fill();
      ctx.strokeStyle = VL01_PALETTE.outline;
      ctx.lineWidth = 3.2;
      ctx.stroke();
      // Falange / dobra
      ctx.strokeStyle = '#9C735B';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(hx - fg.len * 0.5 - 16, hy + fg.dy - fg.r * 0.55);
      ctx.lineTo(hx - fg.len * 0.5 - 16, hy + fg.dy + fg.r * 0.55);
      ctx.stroke();
    }

    // Palma principal cobrindo a junção dos dedos
    ctx.beginPath();
    ctx.moveTo(hx + 6, hy - 44);
    ctx.quadraticCurveTo(hx - 48, hy - 46, hx - 54, hy - 22);
    ctx.lineTo(hx - 54, hy + 26);
    ctx.quadraticCurveTo(hx - 44, hy + 48, hx + 6, hy + 46);
    ctx.closePath();
    ctx.fillStyle = '#E1BA9C';
    ctx.fill();
    ctx.strokeStyle = VL01_PALETTE.outline;
    ctx.lineWidth = 3.6;
    ctx.stroke();

    // Polegar anatômico superior
    ctx.beginPath();
    ctx.moveTo(hx - 8, hy - 38);
    ctx.quadraticCurveTo(hx - 34, hy - 74 + curl * 10, hx - 66, hy - 58 + curl * 14);
    ctx.quadraticCurveTo(hx - 76, hy - 44 + curl * 12, hx - 52, hy - 32 + curl * 8);
    ctx.lineTo(hx - 14, hy - 22);
    ctx.closePath();
    ctx.fillStyle = '#E3BC9E';
    ctx.fill();
    ctx.strokeStyle = VL01_PALETTE.outline;
    ctx.lineWidth = 3.4;
    ctx.stroke();

    // Manga dobrada entrando pela direita
    ctx.fillStyle = '#2F3A4F';
    ctx.fillRect(w * 0.84, h * 0.35, w * 0.28, h * 0.24);
    ctx.strokeRect(w * 0.84, h * 0.35, w * 0.28, h * 0.24);

    // Eletrodo metálico com fita médica creme no pulso
    roundRectPath(ctx, w * 0.69, h * 0.43, 56, 100, 6);
    ctx.fillStyle = VL01_PALETTE.creamPaper;
    ctx.fill();
    ctx.strokeStyle = VL01_PALETTE.outline;
    ctx.lineWidth = 2.8;
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(w * 0.718, h * 0.495, 16, 0, Math.PI * 2);
    ctx.fillStyle = '#7E8CA4';
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    if (spark > 0.04) {
      drawElectricArcs(ctx, padX, padY, 68 * spark, t, spark);
    }

    ctx.restore();
  }

  if (drawFg) {
    ctx.save();
    const vig = ctx.createRadialGradient(w * 0.5, h * 0.45, w * 0.25, w * 0.5, h * 0.5, w * 0.72);
    vig.addColorStop(0, 'rgba(8, 11, 18, 0)');
    vig.addColorStop(1, 'rgba(8, 11, 18, 0.58)');
    ctx.fillStyle = vig;
    ctx.fillRect(-100, -80, w + 200, h + 160);
    ctx.restore();
  }
}

/**
 * G07: Ficha de protocolo em papel creme (#E9E4D8) + caneta marcando recusa + nota simbólica ($5).
 */
export function drawConsentFormScene(ctx, w, h, t, { layer = 'all', checkProgress = 0, billSlide = 0 } = {}) {
  const drawBg = layer === 'all' || layer === 'bg';
  const drawMid = layer === 'all' || layer === 'mid';
  const drawFg = layer === 'all' || layer === 'fg';

  if (drawBg) {
    ctx.save();
    // Escrivaninha de madeira-grafite vista em ângulo levemente inclinado
    const bgGrad = ctx.createLinearGradient(0, 0, w, h);
    bgGrad.addColorStop(0, '#1B2230');
    bgGrad.addColorStop(1, '#111622');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(-100, -80, w + 200, h + 160);

    // Linhas sutis da escrivaninha
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.028)';
    ctx.lineWidth = 2;
    for (let y = 40; y < h; y += 54) {
      ctx.beginPath();
      ctx.moveTo(-80, y);
      ctx.lineTo(w + 80, y);
      ctx.stroke();
    }
    ctx.restore();
  }

  if (drawMid) {
    ctx.save();
    // Prancheta + ficha papel creme (#E9E4D8) central-esquerda
    ctx.save();
    ctx.translate(w * 0.44, h * 0.46);
    ctx.rotate(-0.035);

    // Base da prancheta
    ctx.fillStyle = 'rgba(5, 8, 14, 0.55)';
    roundRectPath(ctx, -238, -248, 492, 512, 16);
    ctx.fill();

    roundRectPath(ctx, -246, -256, 492, 512, 14);
    ctx.fillStyle = '#2E3749';
    ctx.fill();
    ctx.strokeStyle = VL01_PALETTE.outline;
    ctx.lineWidth = 4;
    ctx.stroke();

    // Folha papel creme editorial (#E9E4D8)
    roundRectPath(ctx, -218, -220, 436, 452, 4);
    ctx.fillStyle = VL01_PALETTE.creamPaper;
    ctx.fill();
    ctx.strokeStyle = '#B8B1A2';
    ctx.lineWidth = 2;
    ctx.stroke();

    // Prendedor metálico no topo
    roundRectPath(ctx, -68, -246, 136, 36, 6);
    ctx.fillStyle = '#6A778E';
    ctx.fill();
    ctx.strokeStyle = VL01_PALETTE.outline;
    ctx.lineWidth = 3;
    ctx.stroke();

    // Cabeçalho editorial do protocolo
    ctx.fillStyle = '#1E2534';
    ctx.font = '800 17px "Montserrat", sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('PROTOCOLO · ESTUDO 10', -182, -166);
    ctx.strokeStyle = '#313B4F';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-182, -150);
    ctx.lineTo(182, -150);
    ctx.stroke();

    // Linhas tipográficas editoriais
    ctx.fillStyle = '#4B5568';
    for (let r = 0; r < 3; r++) {
      ctx.fillRect(-182, -124 + r * 24, 340 - r * 42, 7);
    }

    // Caixa de seleção: "PAGARIA PARA EVITAR NOVO CHOQUE"
    ctx.strokeStyle = '#1F2636';
    ctx.lineWidth = 3.5;
    ctx.strokeRect(-182, -10, 36, 36);
    ctx.fillStyle = '#1B2230';
    ctx.font = '800 16px "Montserrat", sans-serif';
    ctx.fillText('PAGARIA PARA EVITAR', -132, 6);
    ctx.fillStyle = '#4E586B';
    ctx.font = '700 14px "Montserrat", sans-serif';
    ctx.fillText('OUTRO CHOQUE IGUAL', -132, 26);

    // Visto desenhado progressivamente em tinta grafite escura
    if (checkProgress > 0.01) {
      const p1 = Math.min(1, checkProgress * 2.2);
      const p2 = Math.max(0, Math.min(1, (checkProgress - 0.42) / 0.58));
      ctx.strokeStyle = '#1B2A44';
      ctx.lineWidth = 6;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.beginPath();
      ctx.moveTo(-175, 8);
      ctx.lineTo(-175 + 12 * p1, 8 + 14 * p1);
      if (p2 > 0) {
        ctx.lineTo(-163 + 28 * p2, 22 - 32 * p2);
      }
      ctx.stroke();
    }

    // Segunda opção desmarcada
    ctx.strokeStyle = '#8C877B';
    ctx.lineWidth = 2.5;
    ctx.strokeRect(-182, 64, 36, 36);
    ctx.fillStyle = '#7E7A70';
    ctx.font = '700 15px "Montserrat", sans-serif';
    ctx.fillText('NÃO PAGARIA', -132, 86);

    // Linha de assinatura no rodapé da ficha
    ctx.strokeStyle = '#7D776A';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(-182, 168);
    ctx.lineTo(140, 168);
    ctx.stroke();
    ctx.fillStyle = '#6A655B';
    ctx.font = '700 11px "Montserrat", sans-serif';
    ctx.fillText('VOLUNTÁRIO #19', -182, 186);

    ctx.restore();

    // Nota simbólica de $5 deslizando sobre a mesa à direita (sombra + corpo 100% vinculados a billSlide!)
    if (billSlide > 0.01) {
      const bx = w * 0.78 + (1 - billSlide) * 160;
      const by = h * 0.44 + (1 - billSlide) * 18;
      ctx.save();
      ctx.translate(bx, by);
      ctx.rotate(0.11 + (1 - billSlide) * 0.08);
      ctx.globalAlpha = billSlide;

      ctx.fillStyle = 'rgba(5, 8, 14, 0.48)';
      roundRectPath(ctx, -110, -54, 232, 118, 6);
      ctx.fill();

      roundRectPath(ctx, -116, -60, 232, 118, 6);
      ctx.fillStyle = '#7B8F7E';
      ctx.fill();
      ctx.strokeStyle = VL01_PALETTE.outline;
      ctx.lineWidth = 3.2;
      ctx.stroke();

      roundRectPath(ctx, -102, -48, 204, 94, 4);
      ctx.strokeStyle = '#334538';
      ctx.lineWidth = 2;
      ctx.stroke();

      ctx.fillStyle = '#253529';
      ctx.font = '800 36px "Montserrat", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('$5', 0, 2);
      ctx.restore();
    }

    // Caneta esferográfica apoiada no canto direito-inferior entrando pela borda
    const penDrift = Math.sin(t * 2.2) * 3;
    ctx.save();
    ctx.translate(w * 0.56 + checkProgress * 22, h * 0.48 - checkProgress * 18 + penDrift);
    ctx.rotate(-0.58);
    roundRectPath(ctx, 0, -9, 280, 18, 8);
    ctx.fillStyle = '#283246';
    ctx.fill();
    ctx.strokeStyle = VL01_PALETTE.outline;
    ctx.lineWidth = 3;
    ctx.stroke();
    // Ponta metálica
    ctx.beginPath();
    ctx.moveTo(0, -8);
    ctx.lineTo(-28, 0);
    ctx.lineTo(0, 8);
    ctx.closePath();
    ctx.fillStyle = '#9BA9C0';
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    ctx.restore();
  }

  if (drawFg) {
    ctx.save();
    const cone = ctx.createRadialGradient(w * 0.46, h * 0.42, 40, w * 0.48, h * 0.46, w * 0.62);
    cone.addColorStop(0, 'rgba(220, 234, 252, 0.08)');
    cone.addColorStop(0.65, 'rgba(10, 14, 22, 0)');
    cone.addColorStop(1, 'rgba(8, 11, 18, 0.62)');
    ctx.fillStyle = cone;
    ctx.fillRect(-100, -80, w + 200, h + 160);
    ctx.restore();
  }
}
