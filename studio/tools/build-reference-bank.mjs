/**
 * tools/build-reference-bank.mjs
 * Extrai um banco de referência visual denso diretamente dos 3 vídeos-raiz em C:\Animated\Exemplos\:
 *   - ex 1.mp4, ex 2.mp4, ex 3.mp4
 *
 * Para cada vídeo-raiz:
 *   1. Coleta metadados reais via ffprobe (resolução, fps, duração).
 *   2. Extrai cortes reais de cena via select='eq(n,0)+gt(scene,0.15)' + timestamps reais (showinfo).
 *   3. Extrai amostragem densa contínua a fps=2 (capturando cada movimento de câmera, expressão e beat).
 *   4. Monta folhas de contato nítidas em blocos curtos em references/source_frames/sheets/:
 *      - ex<N>_sheet_<NN>.jpg       -> folhas dos cortes reais (grade 4x3 = 12 cortes por folha)
 *      - ex<N>_dense_sheet_<NN>.jpg -> folhas da amostragem densa 2 fps (grade 5x4 = 20 frames = 10s/folha)
 *   5. Gera references/source_frames/manifest.json e manifest.js (para visual-library.html offline).
 *
 * Uso:
 *   node tools/build-reference-bank.mjs [--source "C:\Animated\Exemplos"] [--fps 2] [--scene 0.15]
 */

import fs from 'node:fs';
import path from 'node:path';
import { spawn, execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');

const DEFAULT_VIDEOS = [
  { id: 'ex1', title: 'Exemplo 1 — Cidade da Chuva / Sol', filename: 'ex 1.mp4' },
  { id: 'ex2', title: 'Exemplo 2 — Vizinhos / Nuvem HQ', filename: 'ex 2.mp4' },
  { id: 'ex3', title: 'Exemplo 3 — Torre / Lanterna / Contraluz', filename: 'ex 3.mp4' },
];

function parseArgs(argv) {
  const args = {
    sourceDir: 'C:\\Animated\\Exemplos',
    denseFps: 2,
    sceneThreshold: 0.15,
    frameWidth: 360,
  };
  for (let i = 2; i < argv.length; i++) {
    const k = argv[i];
    const v = argv[i + 1];
    if (k === '--source') { args.sourceDir = v; i++; }
    else if (k === '--fps') { args.denseFps = Math.max(0.5, Number(v) || 2); i++; }
    else if (k === '--scene') { args.sceneThreshold = Math.max(0.05, Number(v) || 0.15); i++; }
    else if (k === '--width') { args.frameWidth = Math.max(180, Number(v) || 360); i++; }
  }
  return args;
}

function probeVideo(filePath) {
  const out = execFileSync(
    'ffprobe',
    [
      '-v', 'error',
      '-select_streams', 'v:0',
      '-show_entries', 'stream=width,height,r_frame_rate,nb_frames:format=duration',
      '-of', 'json',
      filePath,
    ],
    { encoding: 'utf-8' }
  );
  const parsed = JSON.parse(out);
  const stream = (parsed.streams && parsed.streams[0]) || {};
  const format = parsed.format || {};
  const rateParts = String(stream.r_frame_rate || '30/1').split('/');
  const fps = rateParts.length === 2 ? Number(rateParts[0]) / Math.max(1, Number(rateParts[1])) : Number(rateParts[0]) || 30;
  return {
    width: Number(stream.width || 0),
    height: Number(stream.height || 0),
    fps: Number(fps.toFixed(2)),
    duration: Number(Number(format.duration || 0).toFixed(2)),
    nbFrames: Number(stream.nb_frames || 0),
  };
}

function runFfmpeg(args, { captureStderr = false } = {}) {
  return new Promise((resolve, reject) => {
    const proc = spawn('ffmpeg', args, { stdio: ['ignore', 'ignore', 'pipe'] });
    let stderr = '';
    proc.stderr.on('data', (d) => { stderr += d.toString(); });
    proc.on('error', reject);
    proc.on('close', (code) => {
      if (code === 0) resolve(captureStderr ? stderr : '');
      else reject(new Error(`[ref-bank] FFmpeg falhou (code ${code}):\n${stderr.slice(-1500)}`));
    });
  });
}

function parseShowinfoTimestamps(stderr) {
  const times = [];
  const regex = /pts_time:([0-9.]+)/g;
  let m;
  while ((m = regex.exec(stderr)) !== null) {
    times.push(Number(Number(m[1]).toFixed(2)));
  }
  return times;
}

async function buildContactSheets({ frameFiles, outDir, prefix, cols, rows, tileWidth = 300 }) {
  const perSheet = cols * rows;
  const totalSheets = Math.ceil(frameFiles.length / perSheet);
  const generated = [];

  for (let s = 0; s < totalSheets; s++) {
    const chunk = frameFiles.slice(s * perSheet, (s + 1) * perSheet);
    if (chunk.length === 0) continue;

    const tmpDir = path.join(outDir, `_tmp_${prefix}_${s + 1}`);
    fs.rmSync(tmpDir, { recursive: true, force: true });
    fs.mkdirSync(tmpDir, { recursive: true });

    chunk.forEach((f, idx) => {
      fs.copyFileSync(f, path.join(tmpDir, `t_${String(idx + 1).padStart(4, '0')}.jpg`));
    });

    const actualRows = Math.ceil(chunk.length / cols);
    const actualCols = Math.min(cols, chunk.length);
    const sheetName = `${prefix}_${String(s + 1).padStart(2, '0')}.jpg`;
    const sheetPath = path.join(outDir, sheetName);

    await runFfmpeg([
      '-y', '-hide_banner', '-loglevel', 'error',
      '-i', path.join(tmpDir, 't_%04d.jpg'),
      '-vf', `scale=${tileWidth}:-2,tile=${actualCols}x${actualRows}:padding=6:margin=6:color=#10131A`,
      '-frames:v', '1',
      '-q:v', '3',
      sheetPath,
    ]);

    fs.rmSync(tmpDir, { recursive: true, force: true });
    generated.push({
      file: `source_frames/sheets/${sheetName}`,
      name: sheetName,
      framesInSheet: chunk.length,
      cols: actualCols,
      rows: actualRows,
    });
  }

  return generated;
}

async function main() {
  const args = parseArgs(process.argv);
  const outRoot = path.join(ROOT_DIR, 'references', 'source_frames');
  const sheetsDir = path.join(outRoot, 'sheets');

  // Limpa banco anterior para evitar arquivos órfãos
  fs.rmSync(outRoot, { recursive: true, force: true });
  fs.mkdirSync(sheetsDir, { recursive: true });

  const manifest = {
    generatedAt: new Date().toISOString(),
    sourceDir: args.sourceDir,
    settings: {
      denseFps: args.denseFps,
      sceneThreshold: args.sceneThreshold,
      frameWidth: args.frameWidth,
    },
    videos: [],
  };

  for (const v of DEFAULT_VIDEOS) {
    const videoPath = path.join(args.sourceDir, v.filename);
    if (!fs.existsSync(videoPath)) {
      console.warn(`[ref-bank] AVISO: vídeo não encontrado: ${videoPath}`);
      continue;
    }

    console.log(`\n[ref-bank] Processando ${v.id} (${videoPath})...`);
    const meta = probeVideo(videoPath);
    const cutsDir = path.join(outRoot, v.id, 'cuts');
    const denseDir = path.join(outRoot, v.id, 'dense');
    fs.mkdirSync(cutsDir, { recursive: true });
    fs.mkdirSync(denseDir, { recursive: true });

    // 1. Cortes reais de cena (gt(scene, threshold))
    const cutsStderr = await runFfmpeg(
      [
        '-y', '-hide_banner',
        '-i', videoPath,
        '-vf', `select='eq(n,0)+gt(scene,${args.sceneThreshold})',showinfo,scale=${args.frameWidth}:-2`,
        '-fps_mode', 'vfr',
        '-q:v', '3',
        path.join(cutsDir, 'cut_%03d.jpg'),
      ],
      { captureStderr: true }
    );
    const cutTimestamps = parseShowinfoTimestamps(cutsStderr);
    const cutFiles = fs.readdirSync(cutsDir)
      .filter((f) => f.endsWith('.jpg'))
      .sort()
      .map((f) => path.join(cutsDir, f));

    // 2. Amostragem densa contínua a fps=2
    await runFfmpeg([
      '-y', '-hide_banner', '-loglevel', 'error',
      '-i', videoPath,
      '-vf', `fps=${args.denseFps},scale=${args.frameWidth}:-2`,
      '-q:v', '4',
      path.join(denseDir, 'frame_%04d.jpg'),
    ]);
    const denseFiles = fs.readdirSync(denseDir)
      .filter((f) => f.endsWith('.jpg'))
      .sort()
      .map((f) => path.join(denseDir, f));

    // 3. Folhas de contato nítidas em blocos curtos
    const cutSheets = await buildContactSheets({
      frameFiles: cutFiles,
      outDir: sheetsDir,
      prefix: `${v.id}_sheet`,
      cols: 4,
      rows: 3,
      tileWidth: 320,
    });

    const denseSheets = await buildContactSheets({
      frameFiles: denseFiles,
      outDir: sheetsDir,
      prefix: `${v.id}_dense_sheet`,
      cols: 5,
      rows: 4,
      tileWidth: 260,
    });

    // Estatísticas reais de ritmo de cortes
    const intervals = [];
    for (let i = 1; i < cutTimestamps.length; i++) {
      const dt = Number((cutTimestamps[i] - cutTimestamps[i - 1]).toFixed(2));
      if (dt > 0.08) intervals.push(dt);
    }
    const avgCutSec = intervals.length > 0
      ? Number((intervals.reduce((a, b) => a + b, 0) / intervals.length).toFixed(2))
      : meta.duration;

    const cutEntries = cutFiles.map((f, idx) => ({
      index: idx + 1,
      timeSec: cutTimestamps[idx] ?? 0,
      file: `source_frames/${v.id}/cuts/${path.basename(f)}`,
    }));

    const denseEntries = denseFiles.map((f, idx) => ({
      index: idx + 1,
      timeSec: Number((idx / args.denseFps).toFixed(2)),
      file: `source_frames/${v.id}/dense/${path.basename(f)}`,
    }));

    manifest.videos.push({
      id: v.id,
      title: v.title,
      filename: v.filename,
      meta,
      stats: {
        cutsCount: cutEntries.length,
        denseCount: denseEntries.length,
        avgCutSec,
      },
      cutSheets,
      denseSheets,
      cuts: cutEntries,
      dense: denseEntries,
    });

    console.log(
      `  ✔ ${v.id}: ${meta.duration}s (${meta.width}x${meta.height} @ ${meta.fps}fps) | ` +
      `${cutEntries.length} cortes (média ${avgCutSec}s) -> ${cutSheets.length} folhas | ` +
      `${denseEntries.length} frames @ ${args.denseFps}fps -> ${denseSheets.length} folhas densas`
    );
  }

  const manifestJsonPath = path.join(outRoot, 'manifest.json');
  const manifestJsPath = path.join(outRoot, 'manifest.js');
  const jsonStr = JSON.stringify(manifest, null, 2);
  fs.writeFileSync(manifestJsonPath, jsonStr, 'utf-8');
  fs.writeFileSync(manifestJsPath, `window.__SHORT_STUDIO_REF_MANIFEST__ = ${jsonStr};\n`, 'utf-8');

  console.log('\n────────────────────────────────────────────────────────');
  console.log(`[ref-bank] Banco de referências pronto em: ${outRoot}`);
  console.log(`[ref-bank] Manifesto JSON/JS: ${manifestJsonPath}`);
  console.log('────────────────────────────────────────────────────────');
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
