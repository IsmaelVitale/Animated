/**
 * tools/audio-mix.mjs
 * Mixer profissional em 2 passos por stems separados via FFmpeg para Shorts/Reels/TikTok:
 *
 * PASSO 1 — Gera e mantém permanentemente em projects/<slug>/audio/stems/ 3 faixas WAV 24-bit
 *           sincronizadas com a duração exata da narração/manifesto:
 *   1. stems/01_voice.wav  -> Voz consolidada limpa (nunca re-temporizada) + cadeia mobile-first
 *                             (high-pass 80 Hz, presença +1.5 dB @ 3 kHz, compressão suave)
 *   2. stems/02_music.wav  -> BGM + drone opcional já com cortes secos (stopAt / stopAtWord),
 *                             fades, mid-scoop (-2.5 dB @ 2.2 kHz) e sidechain ducking sob a voz
 *   3. stems/03_sfx.wav    -> Todos os SFX individuais posicionados nos timestamps/palavras exatas
 *
 * PASSO 2 — Mede os níveis de cada stem (LUFS e True Peak), combina os 3 stems sem normalização
 *           destrutiva, masteriza em 2 passadas no alvo -14.0 LUFS / -1.0 dBTP (final-mix.m4a)
 *           e imprime o relatório completo de Voz, Música, SFX e Mix Final no terminal.
 *
 * Uso CLI:
 *   node tools/audio-mix.mjs --project <slug> [--duration <seg>]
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

function resolveAudioFile(baseDir, relOrAbs) {
  if (!relOrAbs) return '';
  if (path.isAbsolute(relOrAbs)) return relOrAbs;
  const fromAudioDir = path.resolve(baseDir, relOrAbs);
  if (fs.existsSync(fromAudioDir)) return fromAudioDir;
  const fromLibrary = path.resolve(ROOT_DIR, 'library', 'audio', relOrAbs);
  if (fs.existsSync(fromLibrary)) return fromLibrary;
  const fromLibrarySfx = path.resolve(ROOT_DIR, 'library', 'audio', 'sfx', relOrAbs);
  if (fs.existsSync(fromLibrarySfx)) return fromLibrarySfx;
  const fromLibraryBgm = path.resolve(ROOT_DIR, 'library', 'audio', 'bgm', relOrAbs);
  if (fs.existsSync(fromLibraryBgm)) return fromLibraryBgm;
  return fromAudioDir;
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
  voiceSidechainLabel,
  inputs,
  filters,
  mixInputs,
  nextInputIdx,
  defaultVolume,
  defaultDucking,
  defaultMidScoopDb,
}) {
  const startSec = resolveTimePoint(
    words,
    cfg.startAt,
    cfg.startAtWord,
    cfg.startOccurrence || 0,
    cfg.startOffset || 0,
    0,
    'start'
  );
  const stopSec = Math.min(
    duration,
    resolveTimePoint(
      words,
      cfg.stopAt,
      cfg.stopAtWord,
      cfg.stopOccurrence || 0,
      cfg.stopOffset || 0,
      duration,
      'start'
    )
  );
  const segDur = Math.max(0.05, stopSec - startSec);
  const loopFlag = cfg.loop !== false ? ['-stream_loop', '-1'] : [];
  inputs.push(...loopFlag, '-t', segDur.toFixed(3), '-i', filePath);
  const idx = nextInputIdx();

  const vol = cfg.volume ?? defaultVolume;
  const fadeIn = Math.max(0, cfg.fadeIn ?? 0.5);
  const fadeOut = Math.max(0, cfg.fadeOut ?? 0.25);
  const fadeOutStart = Math.max(0, segDur - fadeOut);
  const midScoopDb = cfg.midScoopDb ?? defaultMidScoopDb;

  const chain = [
    `[${idx}:a]aresample=44100`,
    `aformat=channel_layouts=stereo`,
    `atrim=0:${segDur.toFixed(3)}`,
    `asetpts=PTS-STARTPTS`,
  ];

  // Abre espaço na região de inteligibilidade da voz (2.2 kHz) para alto-falante de celular
  if (typeof midScoopDb === 'number' && Math.abs(midScoopDb) > 0.1) {
    chain.push(`equalizer=f=2200:t=q:w=1.2:g=${midScoopDb.toFixed(1)}`);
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
    filters.push(`${chain.join(',')}[${labelPrefix}_pre]`);
    filters.push(
      `[${labelPrefix}_pre]${voiceSidechainLabel}sidechaincompress=threshold=0.022:ratio=5.5:attack=35:release=320:makeup=1[${labelPrefix}_duck]`
    );
    mixInputs.push(`[${labelPrefix}_duck]`);
  } else {
    filters.push(`${chain.join(',')}[${labelPrefix}_mix]`);
    mixInputs.push(`[${labelPrefix}_mix]`);
  }

  return { startSec, stopSec, segDur, useDuck };
}

/**
 * PASSO 1A: Gera stem 01_voice.wav (duração exata, voz nunca re-temporizada).
 */
async function buildVoiceStem({ outPath, narrationPath, narrationCfg, duration }) {
  const durStr = duration.toFixed(3);
  if (!narrationPath || !fs.existsSync(narrationPath)) {
    await runFfmpeg([
      '-y', '-hide_banner', '-loglevel', 'error',
      '-f', 'lavfi', '-t', durStr, '-i', 'anullsrc=r=44100:cl=stereo',
      '-c:a', 'pcm_s24le', '-ar', '44100', '-ac', '2',
      outPath,
    ]);
    return false;
  }

  const vol = narrationCfg.volume ?? 1.0;
  const useMobile = narrationCfg.mobileVoiceChain !== false;
  const vChain = [
    `[1:a]aresample=44100`,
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

  const filterComplex = [
    `${vChain.join(',')}[v_proc]`,
    `[0:a][v_proc]amix=inputs=2:duration=first:dropout_transition=0:normalize=0[voice_out]`,
  ].join(';');

  await runFfmpeg([
    '-y', '-hide_banner', '-loglevel', 'error',
    '-f', 'lavfi', '-t', durStr, '-i', 'anullsrc=r=44100:cl=stereo',
    '-i', narrationPath,
    '-filter_complex', filterComplex,
    '-map', '[voice_out]',
    '-t', durStr,
    '-c:a', 'pcm_s24le', '-ar', '44100', '-ac', '2',
    outPath,
  ]);
  return true;
}

/**
 * PASSO 1B: Gera stem 02_music.wav (BGM + drone opcional já com cortes secos, fades e ducking).
 */
async function buildMusicStem({
  outPath,
  voiceStemPath,
  hasVoice,
  bgmCfg,
  bgmPath,
  droneCfg,
  dronePath,
  duration,
  words,
}) {
  const durStr = duration.toFixed(3);
  const hasBgm = Boolean(bgmPath && fs.existsSync(bgmPath));
  const hasDrone = Boolean(dronePath && fs.existsSync(dronePath));

  if (!hasBgm && !hasDrone) {
    await runFfmpeg([
      '-y', '-hide_banner', '-loglevel', 'error',
      '-f', 'lavfi', '-t', durStr, '-i', 'anullsrc=r=44100:cl=stereo',
      '-c:a', 'pcm_s24le', '-ar', '44100', '-ac', '2',
      outPath,
    ]);
    return { bgmInfo: null, droneInfo: null };
  }

  const inputs = [];
  const filters = [];
  const mixInputs = [];
  let inputIdx = 0;
  const nextInputIdx = () => inputIdx++;

  // Base silenciosa na duração exata
  inputs.push('-f', 'lavfi', '-t', durStr, '-i', 'anullsrc=r=44100:cl=stereo');
  const baseIdx = nextInputIdx();
  mixInputs.push(`[${baseIdx}:a]`);

  let sidechainNeeds = 0;
  if (hasVoice && hasBgm && bgmCfg.ducking !== false) sidechainNeeds++;
  if (hasVoice && hasDrone && droneCfg.ducking === true) sidechainNeeds++;

  const sidechainLabels = [];
  if (sidechainNeeds > 0 && voiceStemPath && fs.existsSync(voiceStemPath)) {
    inputs.push('-i', voiceStemPath);
    const scIdx = nextInputIdx();
    if (sidechainNeeds === 1) {
      filters.push(`[${scIdx}:a]aresample=44100,aformat=channel_layouts=stereo[voice_sc_0]`);
      sidechainLabels.push('[voice_sc_0]');
    } else {
      const tags = Array.from({ length: sidechainNeeds }, (_, i) => `[voice_sc_${i}]`);
      filters.push(`[${scIdx}:a]aresample=44100,aformat=channel_layouts=stereo,asplit=${sidechainNeeds}${tags.join('')}`);
      sidechainLabels.push(...tags);
    }
  }

  let scCursor = 0;
  let bgmInfo = null;
  let droneInfo = null;

  if (hasBgm) {
    const scLabel = hasVoice && bgmCfg.ducking !== false && sidechainLabels[scCursor]
      ? sidechainLabels[scCursor++]
      : '';
    bgmInfo = addBedStemToGraph({
      cfg: bgmCfg,
      filePath: bgmPath,
      labelPrefix: 'bgm',
      duration,
      words,
      voiceSidechainLabel: scLabel,
      inputs,
      filters,
      mixInputs,
      nextInputIdx,
      defaultVolume: 0.16,
      defaultDucking: true,
      defaultMidScoopDb: -2.5,
    });
  }

  if (hasDrone) {
    const scLabel = hasVoice && droneCfg.ducking === true && sidechainLabels[scCursor]
      ? sidechainLabels[scCursor++]
      : '';
    droneInfo = addBedStemToGraph({
      cfg: droneCfg,
      filePath: dronePath,
      labelPrefix: 'drone',
      duration,
      words,
      voiceSidechainLabel: scLabel,
      inputs,
      filters,
      mixInputs,
      nextInputIdx,
      defaultVolume: 0.14,
      defaultDucking: false,
      defaultMidScoopDb: -3.0,
    });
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
    '-c:a', 'pcm_s24le', '-ar', '44100', '-ac', '2',
    outPath,
  ]);

  return { bgmInfo, droneInfo };
}

/**
 * PASSO 1C: Gera stem 03_sfx.wav (todos os SFX posicionados nos timestamps/palavras exatas).
 */
async function buildSfxStem({ outPath, sfxItems, duration }) {
  const durStr = duration.toFixed(3);
  if (!sfxItems || sfxItems.length === 0) {
    await runFfmpeg([
      '-y', '-hide_banner', '-loglevel', 'error',
      '-f', 'lavfi', '-t', durStr, '-i', 'anullsrc=r=44100:cl=stereo',
      '-c:a', 'pcm_s24le', '-ar', '44100', '-ac', '2',
      outPath,
    ]);
    return 0;
  }

  const inputs = [];
  const filters = [];
  const mixInputs = [];
  let inputIdx = 0;
  const nextInputIdx = () => inputIdx++;

  inputs.push('-f', 'lavfi', '-t', durStr, '-i', 'anullsrc=r=44100:cl=stereo');
  const baseIdx = nextInputIdx();
  mixInputs.push(`[${baseIdx}:a]`);

  sfxItems.forEach((sfx, idx) => {
    inputs.push('-i', sfx.filePath);
    const sIdx = nextInputIdx();
    const delayMs = Math.round(sfx.at * 1000);
    const label = `[sfx_${idx}]`;
    const parts = [
      `[${sIdx}:a]aresample=44100`,
      `aformat=channel_layouts=stereo`,
      `volume=${sfx.volume}`,
    ];
    if (sfx.fadeIn > 0) {
      parts.push(`afade=t=in:st=0:d=${sfx.fadeIn.toFixed(3)}`);
    }
    if (sfx.fadeOut > 0) {
      const sfxDur = probeDuration(sfx.filePath);
      if (sfxDur > sfx.fadeOut) {
        parts.push(`afade=t=out:st=${(sfxDur - sfx.fadeOut).toFixed(3)}:d=${sfx.fadeOut.toFixed(3)}`);
      }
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
    '-c:a', 'pcm_s24le', '-ar', '44100', '-ac', '2',
    outPath,
  ]);

  return sfxItems.length;
}

/**
 * Pipeline completo de mixagem em 2 passos:
 *   Passo 1: Grava e mantém os 3 stems sincronizados em projects/<slug>/audio/stems/
 *   Passo 2: Combina e masteriza em -14 LUFS / -1 dBTP (audio/final-mix.m4a)
 */
export async function mixProjectAudio({ projectDir, outputPath = '', targetDuration = 0, quiet = false } = {}) {
  const audioDir = path.join(projectDir, 'audio');
  const stemsDir = path.join(audioDir, 'stems');
  const manifestPath = path.join(audioDir, 'audio-manifest.json');
  const timestampsPath = path.join(audioDir, 'timestamps.json');
  const finalOut = outputPath || path.join(audioDir, 'final-mix.m4a');

  const manifest = fs.existsSync(manifestPath)
    ? JSON.parse(fs.readFileSync(manifestPath, 'utf-8'))
    : {};

  let words = [];
  if (fs.existsSync(timestampsPath)) {
    const tsJson = JSON.parse(fs.readFileSync(timestampsPath, 'utf-8'));
    words = Array.isArray(tsJson) ? tsJson : (tsJson.words || []);
  }

  const narrationCfg = manifest.narration || { file: 'narration.mp3', volume: 1.0, mobileVoiceChain: true };
  const narrationPath = resolveAudioFile(audioDir, narrationCfg.file || 'narration.mp3');
  const hasNarration = Boolean(narrationPath && fs.existsSync(narrationPath));

  const bgmCfg = manifest.bgm || null;
  const bgmPath = bgmCfg?.file ? resolveAudioFile(audioDir, bgmCfg.file) : '';
  const hasBgm = Boolean(bgmPath && fs.existsSync(bgmPath));

  const droneCfg = manifest.drone || null;
  const dronePath = droneCfg?.file ? resolveAudioFile(audioDir, droneCfg.file) : '';
  const hasDrone = Boolean(dronePath && fs.existsSync(dronePath));

  const sfxItems = (manifest.sfx || [])
    .map((item) => {
      const filePath = resolveAudioFile(audioDir, item.file);
      const at = resolveTimePoint(
        words,
        item.at,
        item.atWord,
        item.occurrence || 0,
        item.offset || 0,
        0,
        item.edge || 'start'
      );
      return {
        file: item.file,
        filePath,
        at,
        volume: item.volume ?? 0.65,
        fadeIn: Math.max(0, item.fadeIn ?? 0),
        fadeOut: Math.max(0, item.fadeOut ?? 0),
        pan: typeof item.pan === 'number' ? Math.max(-1, Math.min(1, item.pan)) : 0,
      };
    })
    .filter((item) => item.filePath && fs.existsSync(item.filePath));

  if (!hasNarration && !hasBgm && !hasDrone && sfxItems.length === 0) {
    return null;
  }

  const narrDur = hasNarration ? probeDuration(narrationPath) : 0;
  const duration = Math.max(0.5, targetDuration || manifest.duration || narrDur || 10);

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
    const voiceOk = await buildVoiceStem({
      outPath: voiceStemPath,
      narrationPath,
      narrationCfg,
      duration,
    });

    const { bgmInfo, droneInfo } = await buildMusicStem({
      outPath: musicStemPath,
      voiceStemPath,
      hasVoice: voiceOk,
      bgmCfg,
      bgmPath,
      droneCfg,
      dronePath,
      duration,
      words,
    });

    const sfxCount = await buildSfxStem({
      outPath: sfxStemPath,
      sfxItems,
      duration,
    });

    // =========================================================================
    // PASSO 2: SOMAR OS 3 STEMS + MASTERIZAÇÃO TWO-PASS (-14 LUFS / -1 dBTP)
    // =========================================================================
    await runFfmpeg([
      '-y', '-hide_banner', '-loglevel', 'error',
      '-i', voiceStemPath,
      '-i', musicStemPath,
      '-i', sfxStemPath,
      '-filter_complex', '[0:a][1:a][2:a]amix=inputs=3:duration=first:dropout_transition=0:normalize=0[premix_out]',
      '-map', '[premix_out]',
      '-t', duration.toFixed(3),
      '-c:a', 'pcm_s24le', '-ar', '44100', '-ac', '2',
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

    // Peak limiter de segurança com margem para inter-sample peaks do AAC (<= -1.0 dBTP garantido)
    const finalFilter = `${masterChain},alimiter=limit=0.855:level=false:attack=5:release=50,aresample=44100`;

    await runFfmpeg([
      '-y', '-hide_banner', '-loglevel', 'error',
      '-i', premixPath,
      '-af', finalFilter,
      '-c:a', 'aac', '-b:a', '192k', '-ar', '44100', '-ac', '2',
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

      console.log('────────────────────────────────────────────────────────');
      console.log(`[audio-mix] Stems permanentes salvos em: ${stemsDir} (duração ${duration.toFixed(2)}s)`);
      console.log(`  1. 01_voice.wav -> ${formatMeter(voiceMeter)}`);
      console.log(
        `  2. 02_music.wav -> ${formatMeter(musicMeter)} ` +
        `[bgm=${bgmInfo ? `${bgmInfo.startSec.toFixed(2)}s–${bgmInfo.stopSec.toFixed(2)}s, duck=${bgmInfo.useDuck}` : 'OFF'}` +
        `${droneInfo ? `, drone=${droneInfo.startSec.toFixed(2)}s–${droneInfo.stopSec.toFixed(2)}s` : ''}]`
      );
      console.log(`  3. 03_sfx.wav   -> ${formatMeter(sfxMeter)} [${sfxCount} eventos]`);
      console.log(`[audio-mix] Mix Final -> ${finalOut}`);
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
  for (let i = 2; i < process.argv.length; i++) {
    if (process.argv[i] === '--project' || process.argv[i] === '-p') { project = process.argv[++i]; }
    else if (process.argv[i] === '--duration') { duration = Number(process.argv[++i]); }
  }
  if (!project) {
    console.error('Uso: node tools/audio-mix.mjs --project <slug> [--duration <seg>]');
    process.exit(1);
  }
  const projectDir = path.join(ROOT_DIR, 'projects', project);
  mixProjectAudio({ projectDir, targetDuration: duration })
    .then((out) => {
      if (!out) console.log('[audio-mix] Nenhum áudio encontrado para mixar.');
    })
    .catch((err) => {
      console.error(err);
      process.exit(1);
    });
}
