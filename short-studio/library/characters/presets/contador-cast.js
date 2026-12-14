/**
 * library/characters/presets/contador-cast.js
 * Elenco de "O Contador de Encontros" sobre o rig-base.js (padrão ex 1/2/3/5 + Rua das Palmeiras 2)
 * + Helper `drawCounterTag` para os números flutuantes acima das cabeças.
 */

const OUTLINE = '#262930';

export const CONTADOR_CAST = {
  tiago: {
    bodyType: 'adult',
    skinColor: '#E8B892',
    hairColor: '#3A2C24',
    hairStyle: 'short',
    eyeColor: '#4A3B2F',
    shirtColor: '#5B748C',
    shirtPattern: 'solid',
    pantsColor: '#363E4D',
    shoeColor: '#2B303A',
    hasPocket: true,
    hasBelt: true,
    seed: 101,
  },
  camila: {
    bodyType: 'adult',
    skinColor: '#DFAC85',
    hairColor: '#3D281D',
    hairStyle: 'ponytail',
    eyeColor: '#5B402D',
    shirtColor: '#C48A7E',
    shirtPattern: 'solid',
    pantsColor: '#3D4858',
    shoeColor: '#473B35',
    hasPocket: false,
    seed: 202,
  },
  renato: {
    bodyType: 'adult',
    skinColor: '#E3B28A',
    hairColor: '#2B2522',
    hairStyle: 'short',
    eyeColor: '#3E362E',
    shirtColor: '#8B5A3C',
    shirtPattern: 'stripes',
    patternColor: '#5E3A26',
    pantsColor: '#323A46',
    shoeColor: '#282B33',
    hasMustache: true,
    hasBelt: true,
    seed: 303,
  },
  maeTiago: {
    bodyType: 'adult',
    skinColor: '#E6BC98',
    hairColor: '#D6D9DF',
    hairStyle: 'bun',
    eyeColor: '#4D3D31',
    shirtColor: '#8E7D9E',
    shirtPattern: 'solid',
    pantsColor: '#494754',
    shoeColor: '#3B363C',
    hasPocket: false,
    seed: 404,
  },
  pedestreA: {
    bodyType: 'adult',
    skinColor: '#C8926C',
    hairColor: '#262220',
    hairStyle: 'short',
    eyeColor: '#3A2E26',
    shirtColor: '#6D7E6E',
    pantsColor: '#39414E',
    shoeColor: '#2E333C',
    seed: 505,
  },
  pedestreB: {
    bodyType: 'adult',
    skinColor: '#EBC2A0',
    hairColor: '#5D402C',
    hairStyle: 'longWavy',
    eyeColor: '#475A6E',
    shirtColor: '#B59B6B',
    pantsColor: '#3F495A',
    shoeColor: '#3B3430',
    seed: 606,
  },
};

/**
 * Desenha o contador flutuante acima da cabeça de um personagem.
 * - state: 'normal' (pálido limpo) | 'danger' (vermelho-sangue pulsante) | 'zero' (azul-gelo frio)
 */
export function drawCounterTag(ctx, x, y, text, opts = {}) {
  const {
    t = 0,
    state = 'normal',
    scale = 1.0,
    alpha = 1.0,
    pulse = true,
  } = opts;

  if (alpha <= 0.01) return;

  const bob = Math.sin(t * 2.6 + x * 0.02) * 3.5;
  const pScale = pulse && state === 'danger' ? 1 + Math.sin(t * 6.5) * 0.055 : 1.0;

  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.translate(x, y + bob);
  ctx.scale(scale * pScale, scale * pScale);

  const fontSize = state === 'danger' || state === 'zero' ? 54 : 36;
  ctx.font = `800 ${fontSize}px "Montserrat", "Fredoka", system-ui, sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  // Halo radial nítido atrás do número (garante legibilidade em celular)
  if (state === 'danger') {
    const rg = ctx.createRadialGradient(0, 0, 4, 0, 0, 72);
    rg.addColorStop(0, 'rgba(235, 52, 62, 0.58)');
    rg.addColorStop(0.55, 'rgba(210, 32, 42, 0.22)');
    rg.addColorStop(1, 'rgba(180, 15, 25, 0)');
    ctx.fillStyle = rg;
    ctx.beginPath();
    ctx.arc(0, 0, 72, 0, Math.PI * 2);
    ctx.fill();
  } else if (state === 'zero') {
    const rg = ctx.createRadialGradient(0, 0, 4, 0, 0, 68);
    rg.addColorStop(0, 'rgba(165, 206, 250, 0.55)');
    rg.addColorStop(0.55, 'rgba(110, 158, 220, 0.20)');
    rg.addColorStop(1, 'rgba(80, 120, 180, 0)');
    ctx.fillStyle = rg;
    ctx.beginPath();
    ctx.arc(0, 0, 68, 0, Math.PI * 2);
    ctx.fill();
  } else {
    // Pílula muito sutil translúcida para leitura sobre qualquer céu/parede
    const w = Math.max(76, ctx.measureText(String(text)).width + 26);
    ctx.fillStyle = 'rgba(20, 25, 34, 0.52)';
    ctx.beginPath();
    ctx.roundRect(-w * 0.5, -24, w, 48, 12);
    ctx.fill();
  }

  // Contorno grafite/escuro + preenchimento nítido
  ctx.lineJoin = 'round';
  ctx.lineWidth = state === 'danger' || state === 'zero' ? 8 : 6;
  ctx.strokeStyle = state === 'danger' ? '#2A080C' : state === 'zero' ? '#0F1A2C' : OUTLINE;
  ctx.strokeText(String(text), 0, 2);

  ctx.fillStyle = state === 'danger' ? '#FF4754' : state === 'zero' ? '#D6ECFF' : '#F4F1E8';
  ctx.fillText(String(text), 0, 2);
  ctx.restore();
}
