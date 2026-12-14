/**
 * engine/core/subtitles.js (Studio 16:9 — Vídeos Longos)
 * Renderizador nativo de legendas limpas para vídeo longo 16:9:
 * - Padrão ('longform'): 1 a 2 linhas centralizadas na margem inferior (yRatio ~0.89),
 *   fonte menor e legível, texto branco nítido com tarja escura semitransparente discreta
 *   e zero pulo/pop ou destaque karaokê chamativo.
 * - Compatível também com modo 'karaoke' quando explicitamente solicitado.
 */

import { sampleCurve } from './easing.js';

export const DEFAULT_LONGFORM_SUBTITLE_STYLE = {
  mode: 'longform',
  fontFamily: '"Montserrat", "Segoe UI", system-ui, sans-serif',
  fontWeight: 700,
  fontSizeRatio: 0.0245, // ~31px em 1280w / ~47px em 1920w
  lineHeightRatio: 1.32,
  yRatio: 0.89,
  maxWidthRatio: 0.78,
  baseColor: '#F7F9FC',
  quoteBaseColor: '#F3EAD8',
  boxColor: 'rgba(10, 14, 22, 0.72)',
  boxPaddingXRatio: 0.58,
  boxPaddingYRatio: 0.30,
  boxRadius: 8,
  shadowColor: 'rgba(0, 0, 0, 0.55)',
  shadowBlurRatio: 0.12,
  shadowOffsetYRatio: 0.06,
  strokeColor: 'rgba(12, 16, 24, 0.65)',
  strokeWidthRatio: 0.06,
};

export const DEFAULT_SUBTITLE_STYLE = {
  ...DEFAULT_LONGFORM_SUBTITLE_STYLE,
  activeColor: '#F5CC38',
  quoteActiveColor: '#FF9EBB',
  wordSpacingRatio: 0.30,
  subtlePop: false,
};

/**
 * Quebra um array de palavras em até `maxLines` linhas equilibradas para exibição limpa em 16:9.
 */
function wrapWordsIntoLines(words, maxCharsPerLine = 52, maxLines = 2) {
  const fullText = words.map((w) => w.word).join(' ');
  if (fullText.length <= maxCharsPerLine || maxLines <= 1) {
    return [fullText];
  }
  const target = Math.ceil(fullText.length / 2);
  let bestSplit = -1;
  let bestDist = Infinity;
  let acc = 0;

  for (let i = 0; i < words.length - 1; i++) {
    acc += words[i].word.length + (i > 0 ? 1 : 0);
    const leftLen = acc;
    const rightLen = fullText.length - leftLen - 1;
    if (leftLen <= maxCharsPerLine && rightLen <= maxCharsPerLine) {
      // Prefere dividir logo após vírgula/ponto-e-vírgula se estiver próximo do meio
      const punctBonus = /[,;:—–]$/.test(words[i].word) ? -6 : 0;
      const dist = Math.abs(leftLen - target) + punctBonus;
      if (dist < bestDist) {
        bestDist = dist;
        bestSplit = i + 1;
      }
    }
  }

  if (bestSplit > 0) {
    return [
      words.slice(0, bestSplit).map((w) => w.word).join(' '),
      words.slice(bestSplit).map((w) => w.word).join(' '),
    ];
  }

  // Fallback guloso por linha
  const lines = [];
  let cur = '';
  for (const w of words) {
    const next = cur ? `${cur} ${w.word}` : w.word;
    if (cur && next.length > maxCharsPerLine && lines.length < maxLines - 1) {
      lines.push(cur);
      cur = w.word;
    } else {
      cur = next;
    }
  }
  if (cur) lines.push(cur);
  return lines;
}

/**
 * Agrupa timestamps de palavras [{ word, start, end }] em blocos limpos de legenda normal 16:9 (1–2 linhas).
 */
export function buildSubtitleCues(
  words,
  {
    maxCharsPerLine = 52,
    maxLines = 2,
    maxChars = 92,
    maxWords = 16,
    maxGap = 0.65,
    maxDuration = 5.2,
  } = {}
) {
  if (!words || words.length === 0) return [];
  const cues = [];
  let current = [];
  let charCount = 0;

  const flush = () => {
    if (current.length === 0) return;
    const lines = wrapWordsIntoLines(current, maxCharsPerLine, maxLines);
    cues.push({
      start: current[0].start,
      end: current[current.length - 1].end,
      text: lines.join('\n'),
      lines,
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
    const curDur = prev ? w.end - current[0].start : 0;
    const prevEndsSentence = prev && /[.!?…]$/.test(prev.word);
    const prevEndsClause = prev && /[,;:]$/.test(prev.word) && charCount >= 42;

    if (
      current.length > 0 &&
      (current.length >= maxWords ||
        nextChars > maxChars ||
        gap > maxGap ||
        curDur > maxDuration ||
        prevEndsSentence ||
        prevEndsClause)
    ) {
      flush();
    }

    current.push({ word: text, start: w.start, end: w.end });
    charCount += (current.length > 1 ? 1 : 0) + text.length;
  }
  flush();

  // Mantém a legenda estável em micro-pausas curtas (< 0.16s) sem piscar
  for (let i = 0; i < cues.length - 1; i++) {
    const gap = cues[i + 1].start - cues[i].end;
    if (gap > 0 && gap < 0.16) {
      cues[i].end = cues[i + 1].start;
    }
  }

  return cues;
}

function drawRoundedBox(ctx, x, y, w, h, r) {
  const rad = Math.min(r, w * 0.5, h * 0.5);
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.arcTo(x + w, y, x + w, y + h, rad);
  ctx.arcTo(x + w, y + h, x, y + h, rad);
  ctx.arcTo(x, y + h, x, y, rad);
  ctx.arcTo(x, y, x + w, y, rad);
  ctx.closePath();
}

/**
 * Renderiza legenda limpa de vídeo longo (16:9) ou karaokê (se styleOverrides.mode === 'karaoke').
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
  if (s.mode === 'karaoke') {
    renderKaraokeSubtitles(ctx, width, height, t, activeCue, s);
    return;
  }

  const fontSize = Math.round(width * s.fontSizeRatio);
  const lineHeight = Math.round(fontSize * s.lineHeightRatio);
  const lines =
    Array.isArray(activeCue.lines) && activeCue.lines.length > 0
      ? activeCue.lines
      : activeCue.text
        ? String(activeCue.text).split('\n')
        : wrapWordsIntoLines(activeCue.words || [], 52, 2);

  if (lines.length === 0) return;

  ctx.save();
  ctx.font = `${s.fontWeight} ${fontSize}px ${s.fontFamily}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  const lineWidths = lines.map((line) => ctx.measureText(line).width);
  const maxLineWidth = Math.max(...lineWidths, 1);
  const maxAllowed = width * s.maxWidthRatio;
  const fitScale = maxLineWidth > maxAllowed ? maxAllowed / maxLineWidth : 1;

  const effFontSize = fontSize * fitScale;
  const effLineHeight = lineHeight * fitScale;
  if (fitScale < 1) {
    ctx.font = `${s.fontWeight} ${effFontSize.toFixed(2)}px ${s.fontFamily}`;
  }

  const effMaxWidth = Math.min(maxLineWidth * fitScale, maxAllowed);
  const padX = effFontSize * s.boxPaddingXRatio;
  const padY = effFontSize * s.boxPaddingYRatio;
  const totalTextH = effLineHeight * lines.length;
  const boxW = effMaxWidth + padX * 2;
  const boxH = totalTextH + padY * 2;

  // Ancora a base da tarja perto de yRatio para que 1 ou 2 linhas cresçam suavemente para cima
  const bottomAnchorY = height * (s.yRatio + 0.035);
  const boxY = bottomAnchorY - boxH;
  const boxX = (width - boxW) * 0.5;

  // Fade ultraleve (70ms) na entrada/saída para suavidade cinematográfica sem pop
  const fadeDur = 0.07;
  const inAlpha = Math.min(1, Math.max(0, (t - activeCue.start) / fadeDur));
  const outAlpha = Math.min(1, Math.max(0, (activeCue.end - t) / fadeDur));
  ctx.globalAlpha = Math.min(inAlpha, outAlpha);

  if (s.boxColor && s.boxColor !== 'transparent') {
    ctx.fillStyle = s.boxColor;
    drawRoundedBox(ctx, boxX, boxY, boxW, boxH, s.boxRadius);
    ctx.fill();
  }

  const isQuotedCue = lines.some((l) => /["“”]/.test(l));
  const fillColor = isQuotedCue ? s.quoteBaseColor : s.baseColor;
  const strokeW = Math.max(1.2, effFontSize * s.strokeWidthRatio);

  for (let i = 0; i < lines.length; i++) {
    const ly = boxY + padY + effLineHeight * (i + 0.5);
    ctx.shadowColor = s.shadowColor;
    ctx.shadowBlur = effFontSize * s.shadowBlurRatio;
    ctx.shadowOffsetX = 0;
    ctx.shadowOffsetY = effFontSize * s.shadowOffsetYRatio;
    ctx.strokeStyle = s.strokeColor;
    ctx.lineWidth = strokeW;
    ctx.strokeText(lines[i], width * 0.5, ly);

    ctx.shadowColor = 'transparent';
    ctx.shadowBlur = 0;
    ctx.shadowOffsetY = 0;
    ctx.fillStyle = fillColor;
    ctx.fillText(lines[i], width * 0.5, ly);
  }

  ctx.restore();
}

function renderKaraokeSubtitles(ctx, width, height, t, activeCue, s) {
  const fontSize = Math.round(width * s.fontSizeRatio);
  const strokeWidth = Math.max(4, fontSize * (s.strokeWidthRatio || 0.22));
  const wordGap = fontSize * (s.wordSpacingRatio || 0.30);
  const centerY = height * s.yRatio;

  ctx.save();
  ctx.font = `${s.fontWeight} ${fontSize}px ${s.fontFamily}`;
  ctx.textBaseline = 'middle';
  ctx.textAlign = 'left';
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  const measurements = (activeCue.words || []).map((w) => ({
    ...w,
    width: ctx.measureText(w.word).width,
  }));
  const totalWidth =
    measurements.reduce((acc, m) => acc + m.width, 0) +
    wordGap * Math.max(0, measurements.length - 1);

  const maxAllowed = width * 0.88;
  const fitScale = totalWidth > maxAllowed ? maxAllowed / totalWidth : 1;

  ctx.translate(width * 0.5, centerY);
  if (fitScale < 1) ctx.scale(fitScale, fitScale);

  let cursorX = -totalWidth * 0.5;
  let activeIdx = -1;
  for (let i = 0; i < measurements.length; i++) {
    const w = measurements[i];
    if (t >= w.start && t <= w.end) {
      activeIdx = i;
      break;
    }
    if (t > w.end) activeIdx = i;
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
    ctx.strokeStyle = s.strokeColor;
    ctx.lineWidth = strokeWidth;
    ctx.strokeText(m.word, 0, 0);
    ctx.fillStyle = isActive ? s.activeColor : s.baseColor;
    ctx.fillText(m.word, 0, 0);
    ctx.restore();
    cursorX += m.width + wordGap;
  }

  ctx.restore();
}
