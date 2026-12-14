/**
 * tools/format-subtitles.mjs
 * Utilitário leve para reformatar, reagrupar ou aplicar offset de sincronia
 * em um timestamps.json já gerado (sem precisar rodar o Whisper novamente).
 *
 * Uso:
 *   node tools/format-subtitles.mjs --input projects/<slug>/audio/timestamps.json --max-words 3 --max-chars 21 --offset 0.0
 */

import fs from 'node:fs';
import path from 'node:path';
import { buildSubtitleCues } from '../engine/core/subtitles.js';

function parseArgs(argv) {
  const args = {
    input: '',
    output: '',
    maxWords: 3,
    maxChars: 21,
    maxGap: 0.45,
    offset: 0,
  };
  for (let i = 2; i < argv.length; i++) {
    const k = argv[i];
    const v = argv[i + 1];
    if (k === '--input' || k === '-i') { args.input = v; i++; }
    else if (k === '--output' || k === '-o') { args.output = v; i++; }
    else if (k === '--max-words') { args.maxWords = Number(v); i++; }
    else if (k === '--max-chars') { args.maxChars = Number(v); i++; }
    else if (k === '--max-gap') { args.maxGap = Number(v); i++; }
    else if (k === '--offset') { args.offset = Number(v); i++; }
  }
  return args;
}

const args = parseArgs(process.argv);
if (!args.input) {
  console.error('Uso: node tools/format-subtitles.mjs --input <timestamps.json> [--output <out.json>] [--max-words 3] [--max-chars 21] [--offset 0]');
  process.exit(1);
}

const inputPath = path.resolve(args.input);
const outputPath = path.resolve(args.output || args.input);
const raw = JSON.parse(fs.readFileSync(inputPath, 'utf-8'));

const words = (Array.isArray(raw) ? raw : raw.words || []).map((w) => {
  const start = Math.max(0, Number((w.start + args.offset).toFixed(3)));
  const end = Math.max(start + 0.04, Number((w.end + args.offset).toFixed(3)));
  return { word: String(w.word || '').trim(), start, end };
}).filter((w) => w.word.length > 0);

const cues = buildSubtitleCues(words, {
  maxWords: args.maxWords,
  maxChars: args.maxChars,
  maxGap: args.maxGap,
});

const duration = raw.duration
  ? Number(raw.duration)
  : (words.length > 0 ? words[words.length - 1].end : 0);

const updated = {
  ...(Array.isArray(raw) ? {} : raw),
  duration,
  words,
  cues,
};

fs.writeFileSync(outputPath, JSON.stringify(updated, null, 2), 'utf-8');
console.log(`[format-subtitles] OK: ${words.length} palavras -> ${cues.length} blocos em ${outputPath}`);
