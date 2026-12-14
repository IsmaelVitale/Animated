/**
 * library/environments/backyard-gate.js
 * Mundo Novo 3 — Quintal & Portão dos Fundos em Azul-Frio (Planos P29–P32)
 * - 3 camadas reais (`layer: 'all' | 'bg' | 'mid' | 'fg'`) + `t` contínuo
 * - `fg` opcional com moldura/vidro da janela da cozinha para encenação de quem olha de dentro
 */

const OUTLINE = '#262930';

function drawBackyardBg(ctx, width, height, t) {
  const horizonY = height * 0.44;
  ctx.save();
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  // Céu frio azul-acinzentado de manhã nublada/tensa
  const sky = ctx.createLinearGradient(0, 0, 0, horizonY);
  sky.addColorStop(0, '#1D2940');
  sky.addColorStop(0.55, '#344663');
  sky.addColorStop(1, '#556780');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, width, horizonY);

  // Nuvens sombrias deslizando
  const drift = Math.sin(t * 0.35) * 22;
  ctx.fillStyle = 'rgba(32, 44, 66, 0.55)';
  ctx.beginPath();
  ctx.ellipse(210 + drift, 150, 145, 36, 0, 0, Math.PI * 2);
  ctx.ellipse(540 - drift * 0.8, 210, 160, 42, 0, 0, Math.PI * 2);
  ctx.fill();

  // Silhueta de telhados vizinhos e copa orgânica balançando ao vento
  ctx.fillStyle = '#253145';
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.moveTo(0, horizonY);
  ctx.lineTo(0, horizonY - 95);
  ctx.lineTo(190, horizonY - 142);
  ctx.lineTo(355, horizonY - 90);
  ctx.lineTo(355, horizonY);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  const sway = Math.sin(t * 1.8) * 7;
  ctx.fillStyle = '#243538';
  ctx.beginPath();
  ctx.moveTo(390, horizonY);
  ctx.quadraticCurveTo(430 + sway, horizonY - 165, 540 + sway * 0.8, horizonY - 178);
  ctx.quadraticCurveTo(645 + sway, horizonY - 160, width + 20, horizonY - 110);
  ctx.lineTo(width + 20, horizonY);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Muro de fundo da casa vizinha (com manchas de umidade e juntas)
  ctx.fillStyle = '#4A5568';
  ctx.fillRect(0, horizonY, width, height * 0.24);
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.moveTo(0, horizonY);
  ctx.lineTo(width, horizonY);
  ctx.stroke();

  // Topo de pingadeira do muro
  ctx.fillStyle = '#384152';
  ctx.fillRect(0, horizonY - 10, width, 16);
  ctx.strokeRect(0, horizonY - 10, width, 16);

  ctx.restore();
}

function drawBackyardMid(ctx, width, height, t, opts) {
  const { gateOpen = 0.4 } = opts;
  const floorY = height * 0.66;

  ctx.save();
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  // Piso de cimento do corredor do quintal em perspectiva
  const floorGrad = ctx.createLinearGradient(0, floorY, 0, height);
  floorGrad.addColorStop(0, '#3D4757');
  floorGrad.addColorStop(1, '#232A36');
  ctx.fillStyle = floorGrad;
  ctx.fillRect(0, floorY, width, height - floorY);

  // Juntas de lajota em perspectiva
  ctx.strokeStyle = 'rgba(16, 20, 30, 0.38)';
  ctx.lineWidth = 2.5;
  for (let i = 1; i <= 5; i++) {
    const jy = floorY + i * 76;
    ctx.beginPath();
    ctx.moveTo(0, jy);
    ctx.lineTo(width, jy);
    ctx.stroke();
  }
  ctx.beginPath();
  ctx.moveTo(width * 0.36, floorY);
  ctx.lineTo(width * 0.14, height);
  ctx.moveTo(width * 0.64, floorY);
  ctx.lineTo(width * 0.86, height);
  ctx.stroke();

  // Paredes laterais em perspectiva fechando o corredor do quintal
  ctx.fillStyle = '#556072';
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 3.5;
  // Muro esquerdo
  ctx.beginPath();
  ctx.moveTo(0, height * 0.34);
  ctx.lineTo(155, height * 0.44);
  ctx.lineTo(155, floorY);
  ctx.lineTo(0, height * 0.84);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Muro direito
  ctx.beginPath();
  ctx.moveTo(width, height * 0.34);
  ctx.lineTo(width - 155, height * 0.44);
  ctx.lineTo(width - 155, floorY);
  ctx.lineTo(width, height * 0.84);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // ---- PORTÃO METÁLICO DOS FUNDOS (abre lentamente via gateOpen 0..1) ----
  const gx = 240;
  const gy = height * 0.41;
  const gw = 240;
  const gh = floorY - gy;

  // Vão escuro atrás do portão
  ctx.fillStyle = '#151E2E';
  ctx.fillRect(gx, gy, gw, gh);

  // Folha do portão girando pra dentro (largura aparente encolhe com abertura)
  const gOpen = Math.max(0, Math.min(1, gateOpen));
  const leafW = Math.max(46, gw * (1 - gOpen * 0.68));
  const skewY = gOpen * 26;

  ctx.fillStyle = '#2E394A';
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(gx, gy);
  ctx.lineTo(gx + leafW, gy + skewY);
  ctx.lineTo(gx + leafW, gy + gh + skewY * 0.7);
  ctx.lineTo(gx, gy + gh);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Grades verticais do portão
  ctx.strokeStyle = '#1B222E';
  ctx.lineWidth = 3;
  for (let i = 1; i <= 5; i++) {
    const u = i / 6;
    const lx = gx + leafW * u;
    ctx.beginPath();
    ctx.moveTo(lx, gy + skewY * u);
    ctx.lineTo(lx, gy + gh + skewY * 0.7 * u);
    ctx.stroke();
  }

  // Moldura externa do portão
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 4;
  ctx.strokeRect(gx, gy, gw, gh);

  // Folhas secas voando lentamente pelo quintal
  ctx.fillStyle = '#4B5748';
  for (let i = 0; i < 4; i++) {
    const lx = ((t * 48 + i * 190) % (width + 80)) - 40;
    const ly = floorY + 25 + Math.sin(t * 2.4 + i * 1.7) * 32 + i * 28;
    ctx.save();
    ctx.translate(lx, ly);
    ctx.rotate(t * 2.2 + i);
    ctx.beginPath();
    ctx.ellipse(0, 0, 9, 4, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  ctx.restore();
}

function drawBackyardFg(ctx, width, height, t, opts) {
  const { showWindowFrame = true } = opts;
  if (!showWindowFrame) return;

  ctx.save();
  // Reflexo diagonal muito sutil no vidro da janela da cozinha
  ctx.fillStyle = 'rgba(205, 224, 246, 0.07)';
  ctx.beginPath();
  ctx.moveTo(80, 0);
  ctx.lineTo(220, 0);
  ctx.lineTo(40, height);
  ctx.lineTo(-100, height);
  ctx.closePath();
  ctx.fill();

  // Moldura de janela em primeiro plano (paralaxe real de quem olha de dentro!)
  ctx.fillStyle = '#242A34';
  ctx.strokeStyle = '#141820';
  ctx.lineWidth = 4;
  // Bordas externas
  ctx.fillRect(0, 0, width, 74);
  ctx.fillRect(0, height - 120, width, 120);
  ctx.fillRect(0, 0, 38, height);
  ctx.fillRect(width - 38, 0, 38, height);

  // Travessa horizontal fina da janela (acima da linha do olhar)
  ctx.fillStyle = '#2F3642';
  ctx.fillRect(38, height * 0.24, width - 76, 18);
  ctx.strokeRect(38, height * 0.24, width - 76, 18);

  // Borda interna da moldura
  ctx.strokeRect(38, 74, width - 76, height - 194);
  ctx.restore();
}

export function drawBackyardGate(ctx, width, height, t, opts = {}) {
  const { layer = 'all' } = opts;
  if (layer === 'all' || layer === 'bg') drawBackyardBg(ctx, width, height, t, opts);
  if (layer === 'all' || layer === 'mid') drawBackyardMid(ctx, width, height, t, opts);
  if (layer === 'all' || layer === 'fg') drawBackyardFg(ctx, width, height, t, opts);
}
