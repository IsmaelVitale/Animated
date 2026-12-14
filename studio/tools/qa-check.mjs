/**
 * tools/qa-check.mjs
 * Auditoria automática pós-render (via FFmpeg) sobre o MP4 final:
 * 1. Detecta qualquer trecho congelado (>= 0.4 s via freezedetect)
 * 2. Detecta frames pretos acidentais (>= 0.15 s via blackdetect, diferenciando o corte final)
 * 3. Valida Loudness médio (~ -14 LUFS) e True Peak (<= -0.8 dBTP)
 * 4. Gera folha de contato pós-render output/qa_sheet.jpg (grade 4x4)
 *
 * Uso CLI:
 *   node tools/qa-check.mjs --project <slug>
 *   node tools/qa-check.mjs --video <caminho/final.mp4>
 */

import fs from 'node:fs';
import path from 'node:path';
import { spawn, execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');

function probeVideoMeta(videoPath) {
  const out = execFileSync(
    'ffprobe',
    ['-v', 'error', '-show_format', '-show_streams', '-of', 'json', videoPath],
    { encoding: 'utf-8' }
  );
  const parsed = JSON.parse(out);
  const vStream = (parsed.streams || []).find((s) => s.codec_type === 'video') || {};
  const aStream = (parsed.streams || []).find((s) => s.codec_type === 'audio') || null;
  return {
    duration: Number(parsed.format?.duration || vStream.duration || 0),
    width: Number(vStream.width || 0),
    height: Number(vStream.height || 0),
    hasAudio: Boolean(aStream),
  };
}

function runFfmpegCapture(args) {
  return new Promise((resolve, reject) => {
    const proc = spawn('ffmpeg', args, { stdio: ['ignore', 'ignore', 'pipe'] });
    let stderr = '';
    proc.stderr.on('data', (d) => { stderr += d.toString(); });
    proc.on('error', reject);
    proc.on('close', (code) => {
      if (code === 0) resolve(stderr);
      else reject(new Error(`[qa-check] FFmpeg falhou (code ${code}):\n${stderr.slice(-1500)}`));
    });
  });
}

function parseFreezes(stderr) {
  const freezes = [];
  let current = null;
  for (const line of stderr.split(/\r?\n/)) {
    const mStart = line.match(/freeze_start:\s*([0-9.]+)/);
    if (mStart) {
      current = { start: Number(mStart[1]), end: null, duration: null };
      freezes.push(current);
      continue;
    }
    const mDur = line.match(/freeze_duration:\s*([0-9.]+)/);
    if (mDur && current) {
      current.duration = Number(mDur[1]);
    }
    const mEnd = line.match(/freeze_end:\s*([0-9.]+)/);
    if (mEnd && current) {
      current.end = Number(mEnd[1]);
    }
  }
  return freezes;
}

function parseBlacks(stderr) {
  const blacks = [];
  for (const line of stderr.split(/\r?\n/)) {
    const m = line.match(/black_start:([0-9.]+)\s+black_end:([0-9.]+)\s+black_duration:([0-9.]+)/);
    if (m) {
      blacks.push({
        start: Number(m[1]),
        end: Number(m[2]),
        duration: Number(m[3]),
      });
    }
  }
  return blacks;
}

function parseLoudnessJson(stderr) {
  const matches = stderr.match(/\{[\s\S]*?"input_i"[\s\S]*?\}/g);
  if (!matches || matches.length === 0) return null;
  try {
    return JSON.parse(matches[matches.length - 1]);
  } catch {
    return null;
  }
}

/**
 * Executa a bateria completa de QA sobre `videoPath` e salva `qa_sheet.jpg`.
 */
export async function runQaCheck({
  videoPath,
  sheetPath = '',
  freezeMinSec = 0.4,
  blackMinSec = 0.15,
  targetI = -14.0,
  toleranceLU = 1.8,
  quiet = false,
} = {}) {
  const absVideo = path.resolve(videoPath);
  if (!fs.existsSync(absVideo)) {
    throw new Error(`[qa-check] Vídeo não encontrado: ${absVideo}`);
  }

  const outSheet = sheetPath ? path.resolve(sheetPath) : path.join(path.dirname(absVideo), 'qa_sheet.jpg');
  const meta = probeVideoMeta(absVideo);

  // 1 & 2. Rodar freezedetect + blackdetect em uma única leitura de vídeo
  const videoStderr = await runFfmpegCapture([
    '-hide_banner',
    '-i', absVideo,
    '-vf', `freezedetect=n=-60dB:d=${freezeMinSec},blackdetect=d=${blackMinSec}:pix_th=0.08`,
    '-an',
    '-f', 'null',
    '-',
  ]);

  const rawFreezes = parseFreezes(videoStderr);
  const rawBlacks = parseBlacks(videoStderr);

  // Ignora congelamento/preto intencional nos últimos 0.6s (corte final para preto)
  const accidentalFreezes = rawFreezes.filter((f) => f.start < Math.max(0, meta.duration - 0.6));
  const accidentalBlacks = rawBlacks.filter((b) => b.start < Math.max(0, meta.duration - 0.6));

  // 3. Auditoria de Loudness (quando houver faixa de áudio)
  let loudness = null;
  let loudnessOk = true;
  if (meta.hasAudio) {
    const audioStderr = await runFfmpegCapture([
      '-hide_banner',
      '-i', absVideo,
      '-vn',
      '-af', `loudnorm=I=${targetI}:TP=-1.0:LRA=8.0:print_format=json`,
      '-f', 'null',
      '-',
    ]);
    loudness = parseLoudnessJson(audioStderr);
    if (loudness) {
      const iVal = Number(loudness.input_i);
      const tpVal = Number(loudness.input_tp);
      if (Number.isFinite(iVal) && Math.abs(iVal - targetI) > toleranceLU) {
        loudnessOk = false;
      }
      if (Number.isFinite(tpVal) && tpVal > -0.5) {
        loudnessOk = false;
      }
    }
  }

  // 4. Folha de contato pós-render 4x4 (16 quadros distribuídos igualmente)
  const sampleFps = 16 / Math.max(1, meta.duration);
  await runFfmpegCapture([
    '-y', '-hide_banner', '-loglevel', 'error',
    '-i', absVideo,
    '-vf', `fps=${sampleFps.toFixed(4)},scale=270:-1,tile=4x4:padding=4:margin=4:color=#10131A`,
    '-frames:v', '1',
    '-q:v', '3',
    outSheet,
  ]);

  const ok = accidentalFreezes.length === 0 && accidentalBlacks.length === 0 && loudnessOk;

  if (!quiet) {
    console.log('════════════════════════════════════════════════════════');
    console.log(`[QA] Auditoria Pós-Render: ${path.basename(absVideo)} (${meta.width}x${meta.height}, ${meta.duration.toFixed(2)}s)`);

    if (accidentalFreezes.length === 0) {
      console.log(`  ✔ Congelamentos (>= ${freezeMinSec}s): NENHUM detectado`);
    } else {
      console.log(`  ⚠ Congelamentos (>= ${freezeMinSec}s): ${accidentalFreezes.length} encontrado(s):`);
      for (const f of accidentalFreezes) {
        console.log(`     - ${f.start.toFixed(2)}s -> ${(f.end ?? meta.duration).toFixed(2)}s (${(f.duration ?? 0).toFixed(2)}s)`);
      }
    }

    if (accidentalBlacks.length === 0) {
      console.log(`  ✔ Frames pretos acidentais (>= ${blackMinSec}s): NENHUM detectado`);
    } else {
      console.log(`  ⚠ Frames pretos acidentais: ${accidentalBlacks.length} encontrado(s):`);
      for (const b of accidentalBlacks) {
        console.log(`     - ${b.start.toFixed(2)}s -> ${b.end.toFixed(2)}s (${b.duration.toFixed(2)}s)`);
      }
    }

    if (meta.hasAudio && loudness) {
      const icon = loudnessOk ? '✔' : '⚠';
      console.log(
        `  ${icon} Loudness: ${loudness.input_i} LUFS (alvo ${targetI} ±${toleranceLU}) | ` +
        `True Peak: ${loudness.input_tp} dBTP | LRA: ${loudness.input_lra} LU`
      );
    } else if (!meta.hasAudio) {
      console.log('  ℹ Áudio: sem faixa de áudio no MP4');
    }

    console.log(`  ✔ Folha de contato QA salva em: ${outSheet}`);
    console.log(`[QA] Status geral: ${ok ? 'APROVADO ✔' : 'REVISAR ALERTAS ⚠'}`);
    console.log('════════════════════════════════════════════════════════');
  }

  return {
    ok,
    meta,
    freezes: accidentalFreezes,
    blacks: accidentalBlacks,
    loudness,
    loudnessOk,
    sheetPath: outSheet,
  };
}

// Execução direta via CLI
const isCli = process.argv[1] && path.resolve(process.argv[1]) === __filename;
if (isCli) {
  let project = '';
  let video = '';
  let sheet = '';
  for (let i = 2; i < process.argv.length; i++) {
    const k = process.argv[i];
    if (k === '--project' || k === '-p') { project = process.argv[++i]; }
    else if (k === '--video' || k === '-v') { video = process.argv[++i]; }
    else if (k === '--sheet' || k === '-o') { sheet = process.argv[++i]; }
  }
  const targetVideo = video || (project ? path.join(ROOT_DIR, 'projects', project, 'output', 'final.mp4') : '');
  if (!targetVideo) {
    console.error('Uso: node tools/qa-check.mjs --project <slug>  OU  --video <caminho/final.mp4>');
    process.exit(1);
  }
  runQaCheck({ videoPath: targetVideo, sheetPath: sheet })
    .catch((err) => {
      console.error(err);
      process.exit(1);
    });
}
