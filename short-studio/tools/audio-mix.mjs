/**
 * tools/audio-mix.mjs
 * Mixer profissional em 2 passos por stems separados via FFmpeg para Shorts/Reels/TikTok:
 *
 * PASSO 1 — Gera e mantém permanentemente em projects/<slug>/audio/stems/ 3 faixas WAV 24-bit
 *           sincronizadas com a duração exata da narração/manifesto:
 *   1. stems/01_voice.wav  -> Voz consolidada limpa (nunca re-temporizada) + cadeia mobile-first
 *                             (high-pass 80 Hz, presença +1.5 dB @ 3 kHz, compressão suave)
 *                             + efeitos opcionais por fatia (pitch-shift preservando duração + reverb paralelo)
 *   2. stems/02_music.wav  -> BGM/drone/beds com cortes secos (start/end da palavra), recorte interno
 *                             (sourceStart), loop com crossfade opcional, EQ pocket e sidechain ducking
 *   3. stems/03_sfx.wav    -> Todos os SFX individuais posicionados e recortados nos timestamps/palavras exatas
 *
 * PASSO 2 — Mede os níveis de cada stem (LUFS e True Peak), combina os 3 stems sem normalização
 *           destrutiva, masteriza em 2 passadas no alvo configurado (padrão -14.0 LUFS / -1.0 dBTP;
 *           suporta saída .m4a ou .wav 48 kHz, duração cravada com apad e silêncio limpo após palavra final)
 *           e imprime o relatório completo de Voz, Música, SFX e Mix Final no terminal.
 *
 * Uso CLI:
 *   node tools/audio-mix.mjs --project <slug> [--duration <seg>] [--out <caminho>]
 */

import fs from 'node:fs';
import path from 'node:path';
import { spawn, execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');

function probeDuration(filePath) {
  try {
    const out = execFileSync(
      'ffprobe',
      ['-v', 'error', '-show_entries', 'format=duration', '-of', 'default=noprint_wrappers=1:nokey=1', filePath],
      { encoding: 'utf-8' }
    ).trim();
    const val = Number(out);
    return Number.isFinite(val) ? val : 0;
  } catch {
    return 0;
  }
}

function normalizeToken(str) {
  return String(str || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '');
}

function resolveEdge(edgeValue, fallback = 'start') {
  return edgeValue === 'end' ? 'end' : fallback;
}

function resolveWordTimestamp(words, targetWord, occurrence = 0, edge = 'start') {
  if (!words || !targetWord) return null;
  const cleanTarget = normalizeToken(targetWord);
  if (!cleanTarget) return null;
  let hits = 0;
  for (const w of words) {
    if (normalizeToken(w.word) === cleanTarget) {
      if (hits === occurrence) {
        return Number(edge === 'end' ? (w.end ?? w.start ?? 0) : (w.start ?? 0));
      }
      hits++;
    }
  }
  return null;
}

function resolveTimePoint(words, explicitSec, wordKey, occurrence = 0, offset = 0, fallback = 0, edge = 'start') {
  if (typeof explicitSec === 'number' && Number.isFinite(explicitSec)) {
    return Math.max(0, explicitSec + offset);
  }
  if (wordKey) {
    const found = resolveWordTimestamp(words, wordKey, occurrence, edge);
    if (found !== null) {
      return Math.max(0, found + offset);
    }
  }
  return Math.max(0, fallback);
}

function findWithAltExtensions(candidatePath) {
  if (fs.existsSync(candidatePath)) return candidatePath;
  const parsed = path.parse(candidatePath);
  const altExts = ['.wav', '.mp3', '.m4a', '.ogg', '.flac'];
  for (const ext of altExts) {
    if (ext.toLowerCase() === parsed.ext.toLowerCase()) continue;
    const altPath = path.join(parsed.dir, `${parsed.name}${ext}`);
    if (fs.existsSync(altPath)) return altPath;
  }
  return '';
}

function resolveAudioFile(baseDir, relOrAbs) {
  if (!relOrAbs) return '';
  if (path.isAbsolute(relOrAbs)) {
    return findWithAltExtensions(relOrAbs) || relOrAbs;
  }
  const searchCandidates = [
    path.resolve(baseDir, relOrAbs),
    path.resolve(ROOT_DIR, 'library', 'audio', relOrAbs),
    path.resolve(ROOT_DIR, 'library', 'audio', 'sfx', relOrAbs),
    path.resolve(ROOT_DIR, 'library', 'audio', 'bgm', relOrAbs),
  ];
  for (const candidate of searchCandidates) {
    const found = findWithAltExtensions(candidate);
    if (found) return found;
  }
  return searchCandidates[0];
}

function buildAtempoChain(tempo) {
  const filters = [];
  let remaining = tempo;
  while (remaining < 0.5) {
    filters.push('atempo=0.5');
    remaining /= 0.5;
  }
  while (remaining > 2.0) {
    filters.push('atempo=2.0');
    remaining /= 2.0;
  }
  filters.push(`atempo=${remaining.toFixed(8)}`);
  return filters.join(',');
}

function runFfmpeg(args, { captureStderr = false } = {}) {
  return new Promise((resolve, reject) => {
    const proc = spawn('ffmpeg', args, { stdio: ['ignore', 'ignore', 'pipe'] });
    let stderr = '';
    proc.stderr.on('data', (d) => { stderr += d.toString(); });
    proc.on('error', reject);
    proc.on('close', (code) => {
      if (code === 0) resolve(captureStderr ? stderr : '');
      else reject(new Error(`[audio-mix] FFmpeg falhou (code ${code}):\n${stderr.slice(-1800)}`));
    });
  });
}

async function measureLoudness(filePath, { targetI = -14.0, targetTP = -1.0, targetLRA = 8.0 } = {}) {
  if (!filePath || !fs.existsSync(filePath)) return null;
  const stderr = await runFfmpeg(
    [
      '-hide_banner',
      '-i', filePath,
      '-af', `loudnorm=I=${targetI}:TP=${targetTP}:LRA=${targetLRA}:print_format=json`,
      '-f', 'null',
      '-',
    ],
    { captureStderr: true }
  );
  const matches = stderr.match(/\{[\s\S]*?"input_i"[\s\S]*?\}/g);
  if (!matches || matches.length === 0) return null;
  try {
    return JSON.parse(matches[matches.length - 1]);
  } catch {
    return null;
  }
}

function formatMeter(report) {
  if (!report) return 'silêncio / N/A';
  const iNum = Number(report.input_i);
  const tpNum = Number(report.input_tp);
  const lraNum = Number(report.input_lra);
  const iStr = Number.isFinite(iNum) ? `${iNum.toFixed(2)} LUFS` : '-inf LUFS (silêncio)';
  const tpStr = Number.isFinite(tpNum) ? `${tpNum.toFixed(2)} dBTP` : '-inf dBTP';
  const lraStr = Number.isFinite(lraNum) ? `${lraNum.toFixed(2)} LU` : '0.00 LU';
  return `${iStr} | True Peak: ${tpStr} | LRA: ${lraStr}`;
}

function addBedStemToGraph({
  cfg,
  filePath,
  labelPrefix,
  duration,
  words,
  sampleRate,
  voiceSidechainLabel,
  inputs,
  filters,
  mixInputs,
  nextInputIdx,
  defaultVolume,
  defaultDucking,
  defaultMidScoopDb,
}) {
  const startEdge = resolveEdge(cfg.startEdge || (cfg.startAt === 'end' ? 'end' : 'start'));
  const stopEdge = resolveEdge(cfg.stopEdge || (cfg.stopAt === 'end' ? 'end' : 'start'));
  const explicitStart = typeof cfg.startAt === 'number' ? cfg.startAt : null;
  const explicitStop = typeof cfg.stopAt === 'number' ? cfg.stopAt : null;

  const startSec = resolveTimePoint(
    words,
    explicitStart,
    cfg.startAtWord,
    cfg.startOccurrence || 0,
    cfg.startOffset || 0,
    0,
    startEdge
  );
  const stopSec = Math.min(
    duration,
    resolveTimePoint(
      words,
      explicitStop,
      cfg.stopAtWord,
      cfg.stopOccurrence || 0,
      cfg.stopOffset || 0,
      duration,
      stopEdge
    )
  );
  const segDur = Math.max(0.05, stopSec - startSec);

  const srcDur = probeDuration(filePath);
  const sourceStart = Math.max(0, Number(cfg.sourceStart ?? 0));
  const availableFromStart = srcDur > sourceStart ? srcDur - sourceStart : 0;
  const needsLoop = cfg.loop !== false && srcDur > 0 && segDur > availableFromStart;
  const xfSec = Math.max(0, Number(cfg.crossfadeLoopSec || 0));
  const useCrossfadeLoop =
    needsLoop &&
    sourceStart === 0 &&
    xfSec > 0.1 &&
    srcDur > xfSec * 2 + 1.0;

  let sourceLabel = '';
  let loopCopies = 1;

  if (useCrossfadeLoop) {
    const step = srcDur - xfSec;
    loopCopies = Math.ceil((segDur - xfSec) / step);
    if (loopCopies > 1 && loopCopies <= 12) {
      inputs.push('-i', filePath);
      const idx = nextInputIdx();
      const splitTags = Array.from({ length: loopCopies }, (_, i) => `[${labelPrefix}_lp${i}]`);
      filters.push(
        `[${idx}:a]aresample=${sampleRate},aformat=channel_layouts=stereo,asplit=${loopCopies}${splitTags.join('')}`
      );
      let prevTag = splitTags[0];
      for (let i = 1; i < loopCopies; i++) {
        const outTag = i === loopCopies - 1 ? `[${labelPrefix}_src]` : `[${labelPrefix}_xf${i}]`;
        filters.push(
          `${prevTag}${splitTags[i]}acrossfade=d=${xfSec.toFixed(3)}:c1=tri:c2=tri${outTag}`
        );
        prevTag = outTag;
      }
      sourceLabel = `[${labelPrefix}_src]`;
    }
  }

  if (!sourceLabel) {
    const inArgs = [];
    if (needsLoop) inArgs.push('-stream_loop', '-1');
    if (sourceStart > 0) inArgs.push('-ss', sourceStart.toFixed(3));
    inArgs.push('-t', segDur.toFixed(3), '-i', filePath);
    inputs.push(...inArgs);
    const idx = nextInputIdx();
    sourceLabel = `[${idx}:a]`;
  }

  const vol = cfg.volume ?? defaultVolume;
  const fadeIn = Math.max(0, cfg.fadeIn ?? 0.5);
  const fadeOut = Math.max(0, cfg.fadeOut ?? 0.25);
  const fadeOutStart = Math.max(0, segDur - fadeOut);
  const midScoopDb = cfg.midScoopDb ?? defaultMidScoopDb;
  const midScoopFreq = cfg.midScoopFreq ?? 2200;
  const midScoopQ = cfg.midScoopQ ?? 1.2;

  const chain = [
    `${sourceLabel}aresample=${sampleRate}`,
    `aformat=channel_layouts=stereo`,
    `atrim=0:${segDur.toFixed(3)}`,
    `asetpts=PTS-STARTPTS`,
  ];

  // Abre espaço na região de inteligibilidade da voz (1–3.5 kHz) para alto-falante de celular
  if (typeof midScoopDb === 'number' && Math.abs(midScoopDb) > 0.1) {
    chain.push(`equalizer=f=${midScoopFreq}:t=q:w=${midScoopQ}:g=${midScoopDb.toFixed(1)}`);
  }
  chain.push(`volume=${vol}`);
  if (fadeIn > 0) chain.push(`afade=t=in:st=0:d=${fadeIn.toFixed(3)}`);
  if (fadeOut > 0) chain.push(`afade=t=out:st=${fadeOutStart.toFixed(3)}:d=${fadeOut.toFixed(3)}`);
  if (startSec > 0) {
    const ms = Math.round(startSec * 1000);
    chain.push(`adelay=${ms}|${ms}`);
  }

  const useDuck = (cfg.ducking ?? defaultDucking) && Boolean(voiceSidechainLabel);
  if (useDuck) {
    const scThreshold = cfg.duckingThreshold ?? 0.022;
    const scRatio = cfg.duckingRatio ?? 5.5;
    const scAttack = cfg.duckingAttack ?? 35;
    const scRelease = cfg.duckingRelease ?? 320;
    filters.push(`${chain.join(',')}[${labelPrefix}_pre]`);
    filters.push(
      `[${labelPrefix}_pre]${voiceSidechainLabel}sidechaincompress=threshold=${scThreshold}:ratio=${scRatio}:attack=${scAttack}:release=${scRelease}:makeup=1[${labelPrefix}_duck]`
    );
    mixInputs.push(`[${labelPrefix}_duck]`);
  } else {
    filters.push(`${chain.join(',')}[${labelPrefix}_mix]`);
    mixInputs.push(`[${labelPrefix}_mix]`);
  }

  return {
    name: path.basename(filePath),
    startSec,
    stopSec,
    segDur,
    sourceStart,
    useDuck,
    crossfadeLoop: useCrossfadeLoop && loopCopies > 1,
  };
}

/**
 * PASSO 1A: Gera stem 01_voice.wav (duração exata, voz nunca re-temporizada,
 * com suporte opcional a pitch-shift + reverb paralelo em fatias de palavras).
 */
async function buildVoiceStem({
  outPath,
  narrationPath,
  narrationCfg,
  duration,
  words,
  sampleRate,
  silenceAfterSec,
  silenceFadeOut,
}) {
  const durStr = duration.toFixed(3);
  if (!narrationPath || !fs.existsSync(narrationPath)) {
    await runFfmpeg([
      '-y', '-hide_banner', '-loglevel', 'error',
      '-f', 'lavfi', '-t', durStr, '-i', `anullsrc=r=${sampleRate}:cl=stereo`,
      '-c:a', 'pcm_s24le', '-ar', String(sampleRate), '-ac', '2',
      outPath,
    ]);
    return { hasVoice: false, resolvedEffects: [] };
  }

  const vol = narrationCfg.volume ?? 1.0;
  const useMobile = narrationCfg.mobileVoiceChain !== false;
  const vChain = [
    `[1:a]aresample=${sampleRate}`,
    `aformat=channel_layouts=stereo`,
  ];
  if (useMobile) {
    vChain.push(`highpass=f=${narrationCfg.highpassHz ?? 80}`);
    vChain.push(`equalizer=f=3000:t=q:w=1.1:g=${(narrationCfg.presenceDb ?? 1.5).toFixed(1)}`);
    vChain.push(`acompressor=threshold=-22dB:ratio=2.4:attack=12:release=140:makeup=2.2`);
  }
  if (vol !== 1.0) {
    vChain.push(`volume=${vol}`);
  }

  const rawEffects = Array.isArray(narrationCfg.voiceEffects) ? narrationCfg.voiceEffects : [];
  const resolvedEffects = rawEffects
    .map((fx) => {
      const startEdge = resolveEdge(fx.startEdge || (fx.startAt === 'end' ? 'end' : 'start'));
      const endEdge = resolveEdge(fx.endEdge || (fx.endAt === 'end' ? 'end' : 'start'));
      const explicitStart = typeof fx.startAt === 'number' ? fx.startAt : null;
      const explicitEnd = typeof fx.endAt === 'number' ? fx.endAt : null;

      const startSec = resolveTimePoint(
        words,
        explicitStart,
        fx.startAtWord,
        fx.startOccurrence || 0,
        fx.startOffset || 0,
        -1,
        startEdge
      );
      const endSec = resolveTimePoint(
        words,
        explicitEnd,
        fx.endAtWord,
        fx.endOccurrence || 0,
        fx.endOffset || 0,
        -1,
        endEdge
      );
      const sliceDur = endSec - startSec;
      if (startSec < 0 || endSec <= startSec || sliceDur < 0.05) return null;

      return {
        label: fx.label || 'voice_fx',
        startSec,
        endSec,
        sliceDur,
        pitchSemitones: Number(fx.pitchSemitones ?? 0),
        dryGain: Number(fx.dryGain ?? 0.9),
        reverbWet: Number(fx.reverbWet ?? 0),
        reverbTailSec: Math.max(0.2, Number(fx.reverbTailSec ?? 1.0)),
      };
    })
    .filter(Boolean);

  const filters = [];
  const mixInputs = ['[0:a]'];

  if (resolvedEffects.length === 0) {
    filters.push(`${vChain.join(',')}[v_proc]`);
    mixInputs.push('[v_proc]');
  } else {
    const splitCount = 1 + resolvedEffects.length;
    const fxSrcTags = resolvedEffects.map((_, i) => `[v_fxsrc_${i}]`);
    filters.push(`${vChain.join(',')},asplit=${splitCount}[v_main]${fxSrcTags.join('')}`);

    const muteFilters = resolvedEffects.map(
      (fx) => `volume=enable='between(t,${fx.startSec.toFixed(3)},${fx.endSec.toFixed(3)})':volume=0`
    );
    filters.push(`[v_main]${muteFilters.join(',')}[v_main_muted]`);
    mixInputs.push('[v_main_muted]');

    resolvedEffects.forEach((fx, i) => {
      const delayMs = Math.round(fx.startSec * 1000);
      const factor = Math.pow(2, fx.pitchSemitones / 12);
      const invFactor = 1 / factor;
      const shiftedRate = (sampleRate * factor).toFixed(2);
      const fadeEdge = Math.min(0.012, fx.sliceDur / 4);
      const fadeOutStart = Math.max(0, fx.sliceDur - fadeEdge);

      const sliceChain = [
        `[v_fxsrc_${i}]atrim=start=${fx.startSec.toFixed(3)}:end=${fx.endSec.toFixed(3)}`,
        `asetpts=PTS-STARTPTS`,
      ];
      if (Math.abs(fx.pitchSemitones) > 0.01) {
        sliceChain.push(`asetrate=${shiftedRate}`);
        sliceChain.push(`aresample=${sampleRate}`);
        sliceChain.push(buildAtempoChain(invFactor));
      }
      sliceChain.push(`apad=whole_dur=${fx.sliceDur.toFixed(3)}`);
      sliceChain.push(`atrim=0:${fx.sliceDur.toFixed(3)}`);
      sliceChain.push(`asetpts=PTS-STARTPTS`);
      sliceChain.push(`afade=t=in:st=0:d=${fadeEdge.toFixed(3)}`);
      sliceChain.push(`afade=t=out:st=${fadeOutStart.toFixed(3)}:d=${fadeEdge.toFixed(3)}`);

      if (fx.reverbWet > 0.001) {
        filters.push(`${sliceChain.join(',')},asplit=2[v_fxdry_pre_${i}][v_fxrev_pre_${i}]`);

        const dryParts = [`[v_fxdry_pre_${i}]volume=${fx.dryGain}`];
        if (delayMs > 0) dryParts.push(`adelay=${delayMs}|${delayMs}`);
        filters.push(`${dryParts.join(',')}[v_fxdry_${i}]`);
        mixInputs.push(`[v_fxdry_${i}]`);

        const totalRevDur = fx.sliceDur + fx.reverbTailSec;
        const revFadeStart = Math.max(fx.sliceDur, totalRevDur - 0.25);
        const revParts = [
          `[v_fxrev_pre_${i}]apad=pad_dur=${fx.reverbTailSec.toFixed(3)}`,
          `aecho=0.75:0.72:32|58|89|134:0.38|0.27|0.19|0.12`,
          `highpass=f=240`,
          `lowpass=f=4800`,
          `volume=${fx.reverbWet}`,
          `afade=t=out:st=${revFadeStart.toFixed(3)}:d=${Math.max(0.05, totalRevDur - revFadeStart).toFixed(3)}`,
        ];
        if (delayMs > 0) revParts.push(`adelay=${delayMs}|${delayMs}`);
        filters.push(`${revParts.join(',')}[v_fxrev_${i}]`);
        mixInputs.push(`[v_fxrev_${i}]`);
      } else {
        const dryParts = [...sliceChain, `volume=${fx.dryGain}`];
        if (delayMs > 0) dryParts.push(`adelay=${delayMs}|${delayMs}`);
        filters.push(`${dryParts.join(',')}[v_fxdry_${i}]`);
        mixInputs.push(`[v_fxdry_${i}]`);
      }
    });
  }

  if (typeof silenceAfterSec === 'number' && silenceAfterSec > 0 && silenceAfterSec < duration) {
    const fadeSec = Math.max(0.005, silenceFadeOut ?? 0.02);
    const hardCut = Math.min(duration, silenceAfterSec + fadeSec);
    filters.push(
      `${mixInputs.join('')}amix=inputs=${mixInputs.length}:duration=first:dropout_transition=0:normalize=0[voice_sum]`
    );
    filters.push(
      `[voice_sum]afade=t=out:st=${silenceAfterSec.toFixed(3)}:d=${fadeSec.toFixed(3)},volume=enable='gte(t,${hardCut.toFixed(3)})':volume=0[voice_out]`
    );
  } else {
    filters.push(
      `${mixInputs.join('')}amix=inputs=${mixInputs.length}:duration=first:dropout_transition=0:normalize=0[voice_out]`
    );
  }

  await runFfmpeg([
    '-y', '-hide_banner', '-loglevel', 'error',
    '-f', 'lavfi', '-t', durStr, '-i', `anullsrc=r=${sampleRate}:cl=stereo`,
    '-i', narrationPath,
    '-filter_complex', filters.join(';'),
    '-map', '[voice_out]',
    '-t', durStr,
    '-c:a', 'pcm_s24le', '-ar', String(sampleRate), '-ac', '2',
    outPath,
  ]);
  return { hasVoice: true, resolvedEffects };
}

/**
 * PASSO 1B: Gera stem 02_music.wav (BGM, drone e/ou múltiplas beds com cortes secos, fades e ducking).
 */
async function buildMusicStem({
  outPath,
  voiceStemPath,
  hasVoice,
  bedEntries,
  duration,
  words,
  sampleRate,
}) {
  const durStr = duration.toFixed(3);
  if (!bedEntries || bedEntries.length === 0) {
    await runFfmpeg([
      '-y', '-hide_banner', '-loglevel', 'error',
      '-f', 'lavfi', '-t', durStr, '-i', `anullsrc=r=${sampleRate}:cl=stereo`,
      '-c:a', 'pcm_s24le', '-ar', String(sampleRate), '-ac', '2',
      outPath,
    ]);
    return [];
  }

  const inputs = [];
  const filters = [];
  const mixInputs = [];
  let inputIdx = 0;
  const nextInputIdx = () => inputIdx++;

  inputs.push('-f', 'lavfi', '-t', durStr, '-i', `anullsrc=r=${sampleRate}:cl=stereo`);
  const baseIdx = nextInputIdx();
  mixInputs.push(`[${baseIdx}:a]`);

  let sidechainNeeds = 0;
  for (const entry of bedEntries) {
    const wantsDuck = entry.cfg.ducking ?? entry.defaultDucking;
    if (hasVoice && wantsDuck) sidechainNeeds++;
  }

  const sidechainLabels = [];
  if (sidechainNeeds > 0 && voiceStemPath && fs.existsSync(voiceStemPath)) {
    inputs.push('-i', voiceStemPath);
    const scIdx = nextInputIdx();
    if (sidechainNeeds === 1) {
      filters.push(`[${scIdx}:a]aresample=${sampleRate},aformat=channel_layouts=stereo[voice_sc_0]`);
      sidechainLabels.push('[voice_sc_0]');
    } else {
      const tags = Array.from({ length: sidechainNeeds }, (_, i) => `[voice_sc_${i}]`);
      filters.push(
        `[${scIdx}:a]aresample=${sampleRate},aformat=channel_layouts=stereo,asplit=${sidechainNeeds}${tags.join('')}`
      );
      sidechainLabels.push(...tags);
    }
  }

  let scCursor = 0;
  const bedInfos = [];

  for (const entry of bedEntries) {
    const wantsDuck = entry.cfg.ducking ?? entry.defaultDucking;
    const scLabel = hasVoice && wantsDuck && sidechainLabels[scCursor]
      ? sidechainLabels[scCursor++]
      : '';
    const info = addBedStemToGraph({
      cfg: entry.cfg,
      filePath: entry.filePath,
      labelPrefix: entry.labelPrefix,
      duration,
      words,
      sampleRate,
      voiceSidechainLabel: scLabel,
      inputs,
      filters,
      mixInputs,
      nextInputIdx,
      defaultVolume: entry.defaultVolume,
      defaultDucking: entry.defaultDucking,
      defaultMidScoopDb: entry.defaultMidScoopDb,
    });
    bedInfos.push(info);
  }

  filters.push(
    `${mixInputs.join('')}amix=inputs=${mixInputs.length}:duration=first:dropout_transition=0:normalize=0[music_out]`
  );

  await runFfmpeg([
    '-y', '-hide_banner', '-loglevel', 'error',
    ...inputs,
    '-filter_complex', filters.join(';'),
    '-map', '[music_out]',
    '-t', durStr,
    '-c:a', 'pcm_s24le', '-ar', String(sampleRate), '-ac', '2',
    outPath,
  ]);

  return bedInfos;
}

/**
 * PASSO 1C: Gera stem 03_sfx.wav (todos os SFX posicionados e opcionalmente recortados por palavra).
 */
async function buildSfxStem({ outPath, sfxItems, duration, sampleRate }) {
  const durStr = duration.toFixed(3);
  if (!sfxItems || sfxItems.length === 0) {
    await runFfmpeg([
      '-y', '-hide_banner', '-loglevel', 'error',
      '-f', 'lavfi', '-t', durStr, '-i', `anullsrc=r=${sampleRate}:cl=stereo`,
      '-c:a', 'pcm_s24le', '-ar', String(sampleRate), '-ac', '2',
      outPath,
    ]);
    return 0;
  }

  const inputs = [];
  const filters = [];
  const mixInputs = [];
  let inputIdx = 0;
  const nextInputIdx = () => inputIdx++;

  inputs.push('-f', 'lavfi', '-t', durStr, '-i', `anullsrc=r=${sampleRate}:cl=stereo`);
  const baseIdx = nextInputIdx();
  mixInputs.push(`[${baseIdx}:a]`);

  sfxItems.forEach((sfx, idx) => {
    const rawDur = probeDuration(sfx.filePath);
    const needsLoop = sfx.loop === true && sfx.maxDur > 0 && rawDur > 0 && sfx.maxDur > rawDur;
    if (needsLoop) {
      inputs.push('-stream_loop', '-1', '-t', sfx.maxDur.toFixed(3), '-i', sfx.filePath);
    } else {
      inputs.push('-i', sfx.filePath);
    }
    const sIdx = nextInputIdx();
    const delayMs = Math.round(sfx.at * 1000);
    const label = `[sfx_${idx}]`;
    const parts = [
      `[${sIdx}:a]aresample=${sampleRate}`,
      `aformat=channel_layouts=stereo`,
    ];

    let effectiveDur = rawDur;
    if (sfx.maxDur > 0) {
      parts.push(`atrim=0:${sfx.maxDur.toFixed(3)}`);
      parts.push(`asetpts=PTS-STARTPTS`);
      effectiveDur = needsLoop ? sfx.maxDur : (rawDur > 0 ? Math.min(rawDur, sfx.maxDur) : sfx.maxDur);
    }

    if (sfx.highpassHz > 0) {
      parts.push(`highpass=f=${sfx.highpassHz}`);
    }
    if (sfx.lowpassHz > 0) {
      parts.push(`lowpass=f=${sfx.lowpassHz}`);
    }

    parts.push(`volume=${sfx.volume}`);

    if (sfx.fadeIn > 0) {
      parts.push(`afade=t=in:st=0:d=${sfx.fadeIn.toFixed(3)}`);
    }
    if (sfx.fadeOut > 0 && effectiveDur > sfx.fadeOut) {
      parts.push(`afade=t=out:st=${(effectiveDur - sfx.fadeOut).toFixed(3)}:d=${sfx.fadeOut.toFixed(3)}`);
    }
    if (Math.abs(sfx.pan) > 0.01) {
      const lGain = (1 - Math.max(0, sfx.pan)).toFixed(3);
      const rGain = (1 + Math.min(0, sfx.pan)).toFixed(3);
      parts.push(`pan=stereo|c0=${lGain}*c0|c1=${rGain}*c1`);
    }
    if (delayMs > 0) {
      parts.push(`adelay=${delayMs}|${delayMs}`);
    }
    filters.push(`${parts.join(',')}${label}`);
    mixInputs.push(label);
  });

  filters.push(
    `${mixInputs.join('')}amix=inputs=${mixInputs.length}:duration=first:dropout_transition=0:normalize=0[sfx_out]`
  );

  await runFfmpeg([
    '-y', '-hide_banner', '-loglevel', 'error',
    ...inputs,
    '-filter_complex', filters.join(';'),
    '-map', '[sfx_out]',
    '-t', durStr,
    '-c:a', 'pcm_s24le', '-ar', String(sampleRate), '-ac', '2',
    outPath,
  ]);

  return sfxItems.length;
}

/**
 * Pipeline completo de mixagem em 2 passos:
 *   Passo 1: Grava e mantém os 3 stems sincronizados em projects/<slug>/audio/stems/
 *   Passo 2: Combina e masteriza no alvo LUFS/dBTP configurado (final-mix.m4a ou mix.wav)
 */
export async function mixProjectAudio({ projectDir, outputPath = '', targetDuration = 0, quiet = false } = {}) {
  const audioDir = path.join(projectDir, 'audio');
  const stemsDir = path.join(audioDir, 'stems');
  const manifestPath = path.join(audioDir, 'audio-manifest.json');

  const manifest = fs.existsSync(manifestPath)
    ? JSON.parse(fs.readFileSync(manifestPath, 'utf-8'))
    : {};

  const defaultOutFile = manifest.master?.outputFile
    ? path.resolve(audioDir, manifest.master.outputFile)
    : path.join(audioDir, 'final-mix.m4a');
  const finalOut = outputPath || defaultOutFile;
  const sampleRate = Number(manifest.master?.sampleRate ?? 44100);

  const tsCandidates = [
    manifest.timestampsFile ? path.resolve(audioDir, manifest.timestampsFile) : '',
    path.join(audioDir, 'timestamps.json'),
    path.join(audioDir, 'words.json'),
  ].filter(Boolean);

  let words = [];
  for (const tsPath of tsCandidates) {
    if (fs.existsSync(tsPath)) {
      const tsJson = JSON.parse(fs.readFileSync(tsPath, 'utf-8'));
      words = Array.isArray(tsJson) ? tsJson : (tsJson.words || []);
      break;
    }
  }

  const narrationCfg = manifest.narration || { file: 'narration.mp3', volume: 1.0, mobileVoiceChain: true };
  const narrationPath = resolveAudioFile(audioDir, narrationCfg.file || 'narration.mp3');
  const hasNarration = Boolean(narrationPath && fs.existsSync(narrationPath));

  const bedEntries = [];
  const pushBedEntry = (cfg, labelPrefix, defaultVolume, defaultDucking, defaultMidScoopDb) => {
    if (!cfg || !cfg.file) return;
    const filePath = resolveAudioFile(audioDir, cfg.file);
    if (!filePath || !fs.existsSync(filePath)) {
      if (!quiet) console.warn(`[audio-mix] Aviso: trilha não encontrada (${cfg.file}) — ignorada.`);
      return;
    }
    bedEntries.push({ cfg, filePath, labelPrefix, defaultVolume, defaultDucking, defaultMidScoopDb });
  };

  if (Array.isArray(manifest.bgm)) {
    manifest.bgm.forEach((b, i) => pushBedEntry(b, `bgm_${i}`, 0.16, true, -2.5));
  } else if (manifest.bgm) {
    pushBedEntry(manifest.bgm, 'bgm', 0.16, true, -2.5);
  }
  if (manifest.drone) {
    pushBedEntry(manifest.drone, 'drone', 0.14, false, -3.0);
  }
  if (Array.isArray(manifest.beds)) {
    manifest.beds.forEach((b, i) => pushBedEntry(b, `bed_${i}`, 0.18, true, -3.5));
  }

  const narrDur = hasNarration ? probeDuration(narrationPath) : 0;
  const duration = Math.max(0.5, targetDuration || manifest.duration || narrDur || 10);

  const sfxItems = (manifest.sfx || [])
    .map((item) => {
      const filePath = resolveAudioFile(audioDir, item.file);
      if (!filePath || !fs.existsSync(filePath)) {
        if (!quiet) console.warn(`[audio-mix] Aviso: SFX não encontrado (${item.file}) — ignorado.`);
        return null;
      }
      const startEdge = resolveEdge(item.edge || item.startEdge || 'start');
      const at = resolveTimePoint(
        words,
        typeof item.at === 'number' ? item.at : null,
        item.atWord,
        item.occurrence || 0,
        item.offset || 0,
        0,
        startEdge
      );
      let maxDur = typeof item.maxDuration === 'number' ? item.maxDuration : 0;
      if (item.stopAt !== undefined || item.stopAtWord) {
        const stopEdge = resolveEdge(item.stopEdge || (item.stopAt === 'end' ? 'end' : 'start'));
        const explicitStop = typeof item.stopAt === 'number' ? item.stopAt : null;
        const stopSec = resolveTimePoint(
          words,
          explicitStop,
          item.stopAtWord,
          item.stopOccurrence || 0,
          item.stopOffset || 0,
          duration,
          stopEdge
        );
        maxDur = Math.max(0.05, stopSec - at);
      }
      return {
        file: item.file,
        filePath,
        at,
        maxDur,
        loop: Boolean(item.loop),
        volume: item.volume ?? 0.65,
        fadeIn: Math.max(0, item.fadeIn ?? 0),
        fadeOut: Math.max(0, item.fadeOut ?? 0),
        highpassHz: Number(item.highpassHz ?? 0),
        lowpassHz: Number(item.lowpassHz ?? 0),
        pan: typeof item.pan === 'number' ? Math.max(-1, Math.min(1, item.pan)) : 0,
      };
    })
    .filter(Boolean);

  if (!hasNarration && bedEntries.length === 0 && sfxItems.length === 0) {
    return null;
  }

  let silenceAfterSec = null;
  if (typeof manifest.master?.silenceAfter === 'number' || manifest.master?.silenceAfterWord) {
    const sEdge = resolveEdge(manifest.master?.silenceAfterEdge || 'end');
    silenceAfterSec = resolveTimePoint(
      words,
      typeof manifest.master?.silenceAfter === 'number' ? manifest.master.silenceAfter : null,
      manifest.master?.silenceAfterWord,
      manifest.master?.silenceAfterOccurrence || 0,
      manifest.master?.silenceAfterOffset || 0,
      duration,
      sEdge
    );
  }
  const silenceFadeOut = Math.max(0.005, Number(manifest.master?.silenceFadeOut ?? 0.02));

  const masterCfg = {
    targetI: manifest.master?.targetI ?? -14.0,
    targetTP: manifest.master?.targetTP ?? -1.0,
    targetLRA: manifest.master?.targetLRA ?? 8.0,
    twoPass: manifest.master?.twoPass !== false,
  };

  fs.mkdirSync(stemsDir, { recursive: true });
  const voiceStemPath = path.join(stemsDir, '01_voice.wav');
  const musicStemPath = path.join(stemsDir, '02_music.wav');
  const sfxStemPath = path.join(stemsDir, '03_sfx.wav');
  const premixPath = path.join(audioDir, `_tmp_premix_${Date.now()}.wav`);

  try {
    // =========================================================================
    // PASSO 1: GERAR OS 3 STEMS COMPLETOS SINCRONIZADOS EM audio/stems/
    // =========================================================================
    const { hasVoice: voiceOk, resolvedEffects } = await buildVoiceStem({
      outPath: voiceStemPath,
      narrationPath,
      narrationCfg,
      duration,
      words,
      sampleRate,
      silenceAfterSec,
      silenceFadeOut,
    });

    const bedInfos = await buildMusicStem({
      outPath: musicStemPath,
      voiceStemPath,
      hasVoice: voiceOk,
      bedEntries,
      duration,
      words,
      sampleRate,
    });

    const sfxCount = await buildSfxStem({
      outPath: sfxStemPath,
      sfxItems,
      duration,
      sampleRate,
    });

    // =========================================================================
    // PASSO 2: SOMAR OS 3 STEMS + MASTERIZAÇÃO TWO-PASS
    // =========================================================================
    await runFfmpeg([
      '-y', '-hide_banner', '-loglevel', 'error',
      '-i', voiceStemPath,
      '-i', musicStemPath,
      '-i', sfxStemPath,
      '-filter_complex', '[0:a][1:a][2:a]amix=inputs=3:duration=first:dropout_transition=0:normalize=0[premix_out]',
      '-map', '[premix_out]',
      '-t', duration.toFixed(3),
      '-c:a', 'pcm_s24le', '-ar', String(sampleRate), '-ac', '2',
      premixPath,
    ]);

    let masterChain = `loudnorm=I=${masterCfg.targetI}:TP=${masterCfg.targetTP}:LRA=${masterCfg.targetLRA}`;
    if (masterCfg.twoPass) {
      const measured = await measureLoudness(premixPath, masterCfg);
      const valid =
        measured &&
        Number.isFinite(Number(measured.input_i)) &&
        Number.isFinite(Number(measured.input_tp)) &&
        Number.isFinite(Number(measured.input_lra)) &&
        Number.isFinite(Number(measured.input_thresh));
      if (valid) {
        masterChain =
          `loudnorm=I=${masterCfg.targetI}:TP=${masterCfg.targetTP}:LRA=${masterCfg.targetLRA}` +
          `:measured_I=${measured.input_i}:measured_TP=${measured.input_tp}` +
          `:measured_LRA=${measured.input_lra}:measured_thresh=${measured.input_thresh}` +
          `:offset=${measured.target_offset}:linear=true`;
      }
    }

    // Peak limiter de segurança no True Peak alvo (padrão -1.0 dBTP -> 0.89125)
    const tpLinear = Math.pow(10, masterCfg.targetTP / 20).toFixed(5);
    const durStr = duration.toFixed(3);
    const finalFilters = [
      masterChain,
      `alimiter=limit=${tpLinear}:level=false:attack=5:release=50`,
      `aresample=${sampleRate}`,
      `apad=whole_dur=${durStr}`,
      `atrim=0:${durStr}`,
      `asetpts=PTS-STARTPTS`,
    ];
    if (typeof silenceAfterSec === 'number' && silenceAfterSec > 0 && silenceAfterSec < duration) {
      const hardCut = Math.min(duration, silenceAfterSec + silenceFadeOut);
      finalFilters.push(`afade=t=out:st=${silenceAfterSec.toFixed(3)}:d=${silenceFadeOut.toFixed(3)}`);
      finalFilters.push(`volume=enable='gte(t,${hardCut.toFixed(3)})':volume=0`);
    }

    const isWav = path.extname(finalOut).toLowerCase() === '.wav';
    const codecArgs = isWav
      ? ['-c:a', 'pcm_s16le', '-ar', String(sampleRate), '-ac', '2']
      : ['-c:a', 'aac', '-b:a', '192k', '-ar', String(sampleRate), '-ac', '2'];

    await runFfmpeg([
      '-y', '-hide_banner', '-loglevel', 'error',
      '-i', premixPath,
      '-af', finalFilters.join(','),
      '-t', durStr,
      ...codecArgs,
      finalOut,
    ]);

    // =========================================================================
    // RELATÓRIO DE NÍVEIS (VOZ, MÚSICA, SFX E MIX FINAL)
    // =========================================================================
    if (!quiet) {
      const [voiceMeter, musicMeter, sfxMeter, finalMeter] = await Promise.all([
        measureLoudness(voiceStemPath, masterCfg),
        measureLoudness(musicStemPath, masterCfg),
        measureLoudness(sfxStemPath, masterCfg),
        measureLoudness(finalOut, masterCfg),
      ]);
      const finalDur = probeDuration(finalOut);

      console.log('────────────────────────────────────────────────────────');
      console.log(`[audio-mix] Stems permanentes salvos em: ${stemsDir} (${duration.toFixed(2)}s @ ${sampleRate} Hz)`);
      console.log(`  1. 01_voice.wav -> ${formatMeter(voiceMeter)}`);
      if (resolvedEffects.length > 0) {
        for (const fx of resolvedEffects) {
          console.log(
            `     ↳ FX "${fx.label}": ${fx.startSec.toFixed(2)}s–${fx.endSec.toFixed(2)}s ` +
            `(duração preservada ${fx.sliceDur.toFixed(2)}s, pitch ${fx.pitchSemitones >= 0 ? '+' : ''}${fx.pitchSemitones} st, reverb ${fx.reverbWet})`
          );
        }
      }
      const bedSummary = bedInfos.length > 0
        ? bedInfos
            .map((b) => {
              const srcTag = b.sourceStart > 0 ? ` [src@${b.sourceStart.toFixed(1)}s]` : '';
              const lpTag = b.crossfadeLoop ? ' [xf-loop]' : '';
              return `${b.name}=${b.startSec.toFixed(2)}s–${b.stopSec.toFixed(2)}s${srcTag}${lpTag}`;
            })
            .join(' | ')
        : 'OFF';
      console.log(`  2. 02_music.wav -> ${formatMeter(musicMeter)} [${bedSummary}]`);
      console.log(`  3. 03_sfx.wav   -> ${formatMeter(sfxMeter)} [${sfxCount} eventos]`);
      console.log(`[audio-mix] Mix Final -> ${finalOut} (duração medida: ${finalDur.toFixed(3)}s)`);
      console.log(`  ★ MASTER FINAL  -> ${formatMeter(finalMeter)} (alvo ${masterCfg.targetI} LUFS / ${masterCfg.targetTP} dBTP)`);
      console.log('────────────────────────────────────────────────────────');
    }

    return finalOut;
  } finally {
    if (fs.existsSync(premixPath)) {
      fs.rmSync(premixPath, { force: true });
    }
  }
}

// Execução direta via CLI
const isCli = process.argv[1] && path.resolve(process.argv[1]) === __filename;
if (isCli) {
  let project = '';
  let duration = 0;
  let outputPath = '';
  for (let i = 2; i < process.argv.length; i++) {
    if (process.argv[i] === '--project' || process.argv[i] === '-p') { project = process.argv[++i]; }
    else if (process.argv[i] === '--duration') { duration = Number(process.argv[++i]); }
    else if (process.argv[i] === '--out' || process.argv[i] === '-o') { outputPath = process.argv[++i]; }
  }
  if (!project) {
    console.error('Uso: node tools/audio-mix.mjs --project <slug> [--duration <seg>] [--out <caminho>]');
    process.exit(1);
  }
  const projectDir = path.join(ROOT_DIR, 'projects', project);
  mixProjectAudio({ projectDir, outputPath, targetDuration: duration })
    .then((out) => {
      if (!out) console.log('[audio-mix] Nenhum áudio encontrado para mixar.');
    })
    .catch((err) => {
      console.error(err);
      process.exit(1);
    });
}