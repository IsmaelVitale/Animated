/**
 * engine/core/subtitles.js
 * Renderizador nativo de legendas dinâmicas estilo karaokê (fiel a ex 1, ex 2 e ex 3):
 * - 1 linha horizontal centralizada no terço inferior (~80% da altura)
 * - 2 a 3 palavras por bloco
 * - Texto branco com palavra ativa em amarelo-ouro (#F5CC38)
 * - Contorno espesso grafite escuro com cantos arredondados + sombra suave
 */

import { sampleCurve } from './easing.js';

export const DEFAULT_SUBTITLE_STYLE = {
  fontFamily: '"Montserrat", "Fredoka", "Arial Rounded MT Bold", sans-serif',
  fontWeight: 800,
  fontSizeRatio: 0.064, // ~46px em 720w / ~69px em 1080w
  yRatio: 0.80,
  baseColor: '#FFFFFF',
  activeColor: '#F5CC38',
  quoteBaseColor: '#FFF0F5',
  quoteActiveColor: '#FF9EBB',
  strokeColor: '#1E2128',
  strokeWidthRatio: 0.22,
  shadowColor: 'rgba(0, 0, 0, 0.45)',
  shadowBlurRatio: 0.14,
  shadowOffsetYRatio: 0.07,
  wordSpacingRatio: 0.30,
  subtlePop: false, // 100% estável por padrão; ative para leve pop 1.0 -> 1.05
};

/**
 * Agrupa timestamps de palavras [{ word, start, end }] em blocos curtos de 1 linha (2–3 palavras).
 */
export function buildSubtitleCues(words, { maxWords = 3, maxChars = 21, maxGap = 0.45 } = {}) {
  if (!words || words.length === 0) return [];
  const cues = [];
  let current = [];
  let charCount = 0;

  const flush = () => {
    if (current.length === 0) return;
    cues.push({
      start: current[0].start,
      end: current[current.length - 1].end,
      words: current,
    });
    current = [];
    charCount = 0;
  };

  for (let i = 0; i < words.length; i++) {
    const w = words[i];
    const text = String(w.word || '').trim();
    if (!text) continue;

    const prev = current[current.length - 1];
    const gap = prev ? w.start - prev.end : 0;
    const nextChars = charCount + (current.length > 0 ? 1 : 0) + text.length;
    const prevEndsSentence = prev && /[.!?…]$/.test(prev.word);

    if (
      current.length > 0 &&
      (current.length >= maxWords || nextChars > maxChars || gap > maxGap || prevEndsSentence)
    ) {
      flush();
    }

    current.push({ word: text, start: w.start, end: w.end });
    charCount += (current.length > 1 ? 1 : 0) + text.length;
  }
  flush();

  // Mantém a legenda visível durante micro-pausas (< 0.18s) entre blocos consecutivos
  for (let i = 0; i < cues.length - 1; i++) {
    const gap = cues[i + 1].start - cues[i].end;
    if (gap > 0 && gap < 0.18) {
      cues[i].end = cues[i + 1].start;
    }
  }

  return cues;
}

/**
 * Renderiza a legenda karaokê ativa no instante t diretamente no Canvas 2D.
 */
export function renderSubtitles(ctx, width, height, t, cues, styleOverrides = {}) {
  if (!cues || cues.length === 0) return;

  let activeCue = null;
  for (let i = 0; i < cues.length; i++) {
    if (t >= cues[i].start && t <= cues[i].end) {
      activeCue = cues[i];
      break;
    }
  }
  if (!activeCue) return;

  const s = { ...DEFAULT_SUBTITLE_STYLE, ...styleOverrides };
  const fontSize = Math.round(width * s.fontSizeRatio);
  const strokeWidth = Math.max(4, fontSize * s.strokeWidthRatio);
  const wordGap = fontSize * s.wordSpacingRatio;
  const centerY = height * s.yRatio;

  ctx.save();
  ctx.font = `${s.fontWeight} ${fontSize}px ${s.fontFamily}`;
  ctx.textBaseline = 'middle';
  ctx.textAlign = 'left';
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  // Mede cada palavra para centralizar o bloco inteiro com precisão subpixel
  const measurements = activeCue.words.map((w) => ({
    ...w,
    width: ctx.measureText(w.word).width,
  }));
  const totalWidth =
    measurements.reduce((acc, m) => acc + m.width, 0) +
    wordGap * Math.max(0, measurements.length - 1);

  // Reduz levemente a fonte se um bloco ultrapassar 88% da largura útil
  const maxAllowed = width * 0.88;
  const fitScale = totalWidth > maxAllowed ? maxAllowed / totalWidth : 1;

  ctx.translate(width * 0.5, centerY);
  if (fitScale < 1) ctx.scale(fitScale, fitScale);

  let cursorX = -totalWidth * 0.5;

  // Determina índice da palavra ativa (se estiver num micro-intervalo entre palavras, destaca a última falada)
  let activeIdx = -1;
  for (let i = 0; i < measurements.length; i++) {
    const w = measurements[i];
    if (t >= w.start && t <= w.end) {
      activeIdx = i;
      break;
    }
    if (t > w.end) {
      activeIdx = i;
    }
  }

  for (let i = 0; i < measurements.length; i++) {
    const m = measurements[i];
    const isActive = i === activeIdx;
    let popScale = 1;
    if (isActive && s.subtlePop) {
      const localU = Math.min(1, Math.max(0, (t - m.start) / 0.08));
      const e = sampleCurve('easeOutQuad', localU).value;
      popScale = 1 + 0.05 * Math.sin(e * Math.PI);
    }

    const wx = cursorX + m.width * 0.5;
    ctx.save();
    ctx.translate(wx, 0);
    if (popScale !== 1) ctx.scale(popScale, popScale);
    ctx.translate(-m.width * 0.5, 0);

    // 1. Sombra + contorno escuro grosso
    ctx.shadowColor = s.shadowColor;
    ctx.shadowBlur = fontSize * s.shadowBlurRatio;
    ctx.shadowOffsetX = 0;
    ctx.shadowOffsetY = fontSize * s.shadowOffsetYRatio;
    ctx.strokeStyle = s.strokeColor;
    ctx.lineWidth = strokeWidth;
    ctx.strokeText(m.word, 0, 0);

    // 2. Preenchimento limpo sem sombra dupla (diferencia sutilmente falas entre aspas)
    const isQuotedCue = activeCue.words.some((w) => /["“”]/.test(w.word));
    ctx.shadowColor = 'transparent';
    ctx.shadowBlur = 0;
    ctx.shadowOffsetY = 0;
    if (isQuotedCue) {
      ctx.fillStyle = isActive ? s.quoteActiveColor : s.quoteBaseColor;
    } else {
      ctx.fillStyle = isActive ? s.activeColor : s.baseColor;
    }
    ctx.fillText(m.word, 0, 0);

    ctx.restore();
    cursorX += m.width + wordGap;
  }

  ctx.restore();
}
