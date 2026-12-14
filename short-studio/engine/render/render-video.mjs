/**
 * engine/render/render-video.mjs
 * Renderizador multi-worker determinístico (Playwright Chromium padrão + FFmpeg pipe).
 *
 * Recursos:
 * - Servidor HTTP estático temporário automático (porta livre efêmera)
 * - N workers paralelos (padrão 4) dividindo faixas contíguas de frames
 * - Pipe direto de frames JPEG (qualidade 96) ou PNG para FFmpeg (sem gravar milhares de PNGs no disco)
 * - Concatenação lossless (-c copy) + mixagem automática via tools/audio-mix.mjs + mux MP4 (+faststart)
 *
 * Uso:
 *   node engine/render/render-video.mjs --project piloto --width 1080 --height 1920 --fps 30 --workers 4
 */

import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';
import { mixProjectAudio } from '../../tools/audio-mix.mjs';
import { runQaCheck } from '../../tools/qa-check.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..', '..');

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.ttf': 'font/ttf',
  '.otf': 'font/otf',
  '.woff2': 'font/woff2',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.svg': 'image/svg+xml',
  '.mp3': 'audio/mpeg',
  '.wav': 'audio/wav',
  '.m4a': 'audio/mp4',
  '.mp4': 'video/mp4',
};

function parseArgs(argv) {
  const args = {
    project: '',
    module: '',
    width: 1080,
    height: 1920,
    fps: 30,
    workers: 4,
    format: 'jpeg', // 'jpeg' | 'png'
    quality: 96,
    crf: 18,
    preset: 'medium',
    duration: 0,
    out: '',
    skipAudio: false,
    skipQa: false,
    keepTemp: false,
  };

  for (let i = 2; i < argv.length; i++) {
    const k = argv[i];
    const v = argv[i + 1];
    if (k === '--project' || k === '-p') { args.project = v; i++; }
    else if (k === '--module') { args.module = v; i++; }
    else if (k === '--width') { args.width = Number(v); i++; }
    else if (k === '--height') { args.height = Number(v); i++; }
    else if (k === '--fps') { args.fps = Number(v); i++; }
    else if (k === '--workers' || k === '-w') { args.workers = Math.max(1, Number(v)); i++; }
    else if (k === '--format') { args.format = v === 'png' ? 'png' : 'jpeg'; i++; }
    else if (k === '--quality') { args.quality = Number(v); i++; }
    else if (k === '--crf') { args.crf = Number(v); i++; }
    else if (k === '--preset') { args.preset = v; i++; }
    else if (k === '--duration') { args.duration = Number(v); i++; }
    else if (k === '--out' || k === '-o') { args.out = v; i++; }
    else if (k === '--skip-audio') { args.skipAudio = true; }
    else if (k === '--skip-qa') { args.skipQa = true; }
    else if (k === '--keep-temp') { args.keepTemp = true; }
  }
  return args;
}

function startStaticServer(rootDir) {
  return new Promise((resolve, reject) => {
    const server = http.createServer((req, res) => {
      const urlPath = decodeURIComponent((req.url || '/').split('?')[0]);
      const safeRel = path.normalize(urlPath).replace(/^(\.\.(\/|\\|$))+/, '');
      const fullPath = path.join(rootDir, safeRel);
      if (!fullPath.startsWith(rootDir)) {
        res.writeHead(403);
        res.end('Forbidden');
        return;
      }
      fs.stat(fullPath, (err, stat) => {
        if (err || !stat.isFile()) {
          res.writeHead(404);
          res.end('Not found');
          return;
        }
        const ext = path.extname(fullPath).toLowerCase();
        res.writeHead(200, {
          'Content-Type': MIME_TYPES[ext] || 'application/octet-stream',
          'Cache-Control': 'no-store',
        });
        fs.createReadStream(fullPath).pipe(res);
      });
    });

    server.on('error', reject);
    server.listen(0, '127.0.0.1', () => {
      const addr = server.address();
      resolve({ server, port: addr.port });
    });
  });
}

function runFfmpeg(ffmpegArgs, label = 'ffmpeg') {
  return new Promise((resolve, reject) => {
    const proc = spawn('ffmpeg', ffmpegArgs, { stdio: ['ignore', 'ignore', 'pipe'] });
    let stderr = '';
    proc.stderr.on('data', (chunk) => { stderr += chunk.toString(); });
    proc.on('error', reject);
    proc.on('close', (code) => {
      if (code === 0) resolve();
      else reject(new Error(`[${label}] FFmpeg encerrou com código ${code}:\n${stderr.slice(-1200)}`));
    });
  });
}

async function renderSegment({
  browser,
  url,
  workerId,
  startFrame,
  endFrame,
  width,
  height,
  fps,
  format,
  quality,
  crf,
  preset,
  segmentPath,
  onFrameDone,
}) {
  const context = await browser.newContext({
    viewport: { width, height },
    deviceScaleFactor: 1,
  });
  const page = await context.newPage();

  const pageErrors = [];
  page.on('pageerror', (err) => pageErrors.push(err.message));

  await page.goto(url, { waitUntil: 'networkidle' });
  await page.evaluate(() => window.__readyPromise);

  const vcodecIn = format === 'png' ? 'png' : 'mjpeg';
  const ffmpegArgs = [
    '-y',
    '-hide_banner',
    '-loglevel', 'error',
    '-f', 'image2pipe',
    '-vcodec', vcodecIn,
    '-framerate', String(fps),
    '-i', 'pipe:0',
    '-c:v', 'libx264',
    '-pix_fmt', 'yuv420p',
    '-crf', String(crf),
    '-preset', preset,
    '-g', String(fps),
    '-movflags', '+faststart',
    segmentPath,
  ];

  const ff = spawn('ffmpeg', ffmpegArgs, { stdio: ['pipe', 'ignore', 'pipe'] });
  let ffErr = '';
  ff.stderr.on('data', (d) => { ffErr += d.toString(); });
  const ffDone = new Promise((resolve, reject) => {
    ff.on('error', reject);
    ff.on('close', (code) => {
      if (code === 0) resolve();
      else reject(new Error(`[worker-${workerId}] FFmpeg falhou (code ${code}):\n${ffErr}`));
    });
  });

  const mime = format === 'png' ? 'image/png' : 'image/jpeg';
  const qNorm = Math.min(1, Math.max(0.1, quality / 100));

  try {
    for (let f = startFrame; f <= endFrame; f++) {
      const b64 = await page.evaluate(
        ({ idx, mimeType, q }) => {
          window.__renderFrame(idx);
          const canvas = document.getElementById('render-canvas');
          const dataUrl = mimeType === 'image/png'
            ? canvas.toDataURL('image/png')
            : canvas.toDataURL('image/jpeg', q);
          return dataUrl.slice(dataUrl.indexOf(',') + 1);
        },
        { idx: f, mimeType: mime, q: qNorm }
      );
      const buf = Buffer.from(b64, 'base64');
      if (ff.stdin.destroyed) {
        throw new Error(`[worker-${workerId}] FFmpeg stdin encerrado prematuramente no frame ${f}`);
      }
      if (!ff.stdin.write(buf)) {
        await once(ff.stdin, 'drain');
      }
      onFrameDone();
    }
  } finally {
    if (!ff.stdin.destroyed) ff.stdin.end();
    await page.close();
    await context.close();
  }

  await ffDone;
  if (pageErrors.length > 0) {
    throw new Error(`[worker-${workerId}] Erros JS na cena:\n${pageErrors.join('\n')}`);
  }
}

async function main() {
  const args = parseArgs(process.argv);
  if (!args.project && !args.module) {
    console.error('Uso: node engine/render/render-video.mjs --project <slug> [--width 1080 --height 1920 --fps 30 --workers 4]');
    process.exit(1);
  }

  const projectDir = args.project
    ? path.join(ROOT_DIR, 'projects', args.project)
    : path.dirname(path.resolve(ROOT_DIR, args.module));
  const outPath = args.out
    ? path.resolve(args.out)
    : path.join(projectDir, 'output', 'final.mp4');
  const tempDir = path.join(path.dirname(outPath), `_tmp_render_${Date.now()}`);

  fs.mkdirSync(path.dirname(outPath), { recursive: true });
  fs.mkdirSync(tempDir, { recursive: true });

  const tStart = performance.now();
  const { server, port } = await startStaticServer(ROOT_DIR);
  const query = new URLSearchParams({
    width: String(args.width),
    height: String(args.height),
    fps: String(args.fps),
  });
  if (args.project) query.set('project', args.project);
  if (args.module) query.set('module', args.module);

  const pageUrl = `http://127.0.0.1:${port}/engine/render/render-page.html?${query.toString()}`;
  const browser = await chromium.launch({ headless: true });

  try {
    // 1. Probe inicial para descobrir duração e totalFrames exatos
    const probeCtx = await browser.newContext({ viewport: { width: args.width, height: args.height } });
    const probePage = await probeCtx.newPage();
    await probePage.goto(pageUrl, { waitUntil: 'networkidle' });
    const meta = await probePage.evaluate(() => window.__readyPromise);
    await probePage.close();
    await probeCtx.close();

    const duration = args.duration > 0 ? args.duration : meta.duration;
    const fps = meta.fps || args.fps;
    const totalFrames = Math.max(1, Math.round(duration * fps));
    const workerCount = Math.min(args.workers, totalFrames);

    console.log(
      `[render] Projeto: ${args.project || args.module} | ${args.width}x${args.height} @ ${fps}fps | ` +
      `${duration.toFixed(2)}s (${totalFrames} frames) | ${workerCount} workers (${args.format})`
    );

    // 2. Divide em faixas contíguas de frames para concatenação sem reencode
    const chunkSize = Math.ceil(totalFrames / workerCount);
    const segments = [];
    for (let i = 0; i < workerCount; i++) {
      const startFrame = i * chunkSize;
      const endFrame = Math.min(totalFrames - 1, startFrame + chunkSize - 1);
      if (startFrame <= endFrame) {
        segments.push({
          workerId: i,
          startFrame,
          endFrame,
          segmentPath: path.join(tempDir, `part_${String(i).padStart(2, '0')}.mp4`),
        });
      }
    }

    let doneFrames = 0;
    let lastLogPct = -1;
    const onFrameDone = () => {
      doneFrames++;
      const pct = Math.floor((doneFrames / totalFrames) * 100);
      if (pct >= lastLogPct + 10 || doneFrames === totalFrames) {
        lastLogPct = pct;
        const elapsed = (performance.now() - tStart) / 1000;
        const rate = doneFrames / Math.max(elapsed, 0.01);
        console.log(`[render] ${pct}% (${doneFrames}/${totalFrames} frames | ${rate.toFixed(1)} fps efetivos)`);
      }
    };

    // 3. Renderização paralela
    await Promise.all(
      segments.map((seg) =>
        renderSegment({
          browser,
          url: pageUrl,
          workerId: seg.workerId,
          startFrame: seg.startFrame,
          endFrame: seg.endFrame,
          width: args.width,
          height: args.height,
          fps,
          format: args.format,
          quality: args.quality,
          crf: args.crf,
          preset: args.preset,
          segmentPath: seg.segmentPath,
          onFrameDone,
        })
      )
    );

    // 4. Concatenação lossless dos segmentos
    const videoOnlyPath = path.join(tempDir, 'video_only.mp4');
    if (segments.length === 1) {
      fs.copyFileSync(segments[0].segmentPath, videoOnlyPath);
    } else {
      const concatListPath = path.join(tempDir, 'concat.txt');
      const listContent = segments
        .map((s) => `file '${s.segmentPath.replace(/\\/g, '/')}'`)
        .join('\n');
      fs.writeFileSync(concatListPath, listContent, 'utf-8');
      await runFfmpeg([
        '-y', '-hide_banner', '-loglevel', 'error',
        '-f', 'concat', '-safe', '0',
        '-i', concatListPath,
        '-c', 'copy',
        videoOnlyPath,
      ], 'concat');
    }

    // 5. Mixagem de áudio (se houver narration.mp3 ou audio-manifest.json)
    let mixedAudioPath = null;
    if (!args.skipAudio && args.project) {
      const audioDir = path.join(projectDir, 'audio');
      const hasNarration = fs.existsSync(path.join(audioDir, 'narration.mp3'));
      const hasManifest = fs.existsSync(path.join(audioDir, 'audio-manifest.json'));
      if (hasNarration || hasManifest) {
        console.log('[render] Mixando áudio final (voz + BGM/SFX)...');
        mixedAudioPath = await mixProjectAudio({
          projectDir,
          targetDuration: duration,
        });
      }
    }

    // 6. Mux final MP4 (+faststart)
    if (mixedAudioPath && fs.existsSync(mixedAudioPath)) {
      await runFfmpeg([
        '-y', '-hide_banner', '-loglevel', 'error',
        '-i', videoOnlyPath,
        '-i', mixedAudioPath,
        '-map', '0:v:0',
        '-map', '1:a:0',
        '-c:v', 'copy',
        '-c:a', 'aac',
        '-b:a', '192k',
        '-shortest',
        '-movflags', '+faststart',
        outPath,
      ], 'mux');
    } else {
      await runFfmpeg([
        '-y', '-hide_banner', '-loglevel', 'error',
        '-i', videoOnlyPath,
        '-c', 'copy',
        '-movflags', '+faststart',
        outPath,
      ], 'copy-final');
    }

    const totalSec = ((performance.now() - tStart) / 1000).toFixed(1);
    const sizeMB = (fs.statSync(outPath).size / (1024 * 1024)).toFixed(2);
    console.log(`[OK] Vídeo renderizado em ${totalSec}s -> ${outPath} (${sizeMB} MB)`);

    // 7. Auditoria automática pós-render (freezedetect + blackdetect + loudness + qa_sheet.jpg)
    if (!args.skipQa) {
      await runQaCheck({
        videoPath: outPath,
        sheetPath: path.join(path.dirname(outPath), 'qa_sheet.jpg'),
      });
    }
  } finally {
    await browser.close();
    server.close();
    if (!args.keepTemp) {
      fs.rmSync(tempDir, { recursive: true, force: true });
    }
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
