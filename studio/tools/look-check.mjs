/**
 * tools/look-check.mjs
 * Gera folhas de contato visuais em alta legibilidade para revisão de direção de arte ANTES do render MP4:
 * - Padrão: 3 quadros por cena (Início ~15%, Meio ~50%, Clímax ~85%), organizados com 1 cena por linha
 *   em folhas numeradas (look_check_01.jpg, look_check_02.jpg, ...) com 4 cenas (12 quadros) por folha
 *   + 1 folha resumo look_check.jpg (quadro central de cada cena em grade 4xN).
 *
 * Também audita no terminal:
 * - Repetição de enquadramento (framing) em cenas consecutivas
 * - Cenas longas (> 4.8 s) que merecem revisão de sub-movimento
 *
 * Uso:
 *   node tools/look-check.mjs --project <slug> [--samples 3|2|1] [--scenes-per-sheet 4] [--width 360 --height 640]
 */

import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');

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
};

function parseArgs(argv) {
  const args = {
    project: '',
    samples: 3, // padrão 3 quadros por cena (15%, 50%, 85%) para inspecionar evolução e escala
    scenesPerSheet: 4, // 4 cenas por folha (4 linhas x 3 colunas = 12 quadros nítidos)
    width: 640,
    height: 360,
    fps: 30,
    out: '',
    prefix: '',
  };
  for (let i = 2; i < argv.length; i++) {
    const k = argv[i];
    const v = argv[i + 1];
    if (k === '--project' || k === '-p') { args.project = v; i++; }
    else if (k === '--prefix') { args.prefix = v || ''; i++; }
    else if (k === '--samples') {
      args.samples = v === 'auto' ? 3 : Math.max(1, Math.min(5, Number(v) || 3));
      i++;
    }
    else if (k === '--scenes-per-sheet') { args.scenesPerSheet = Math.max(1, Number(v) || 4); i++; }
    else if (k === '--width') { args.width = Math.max(120, Number(v)); i++; }
    else if (k === '--height') { args.height = Math.max(200, Number(v)); i++; }
    else if (k === '--fps') { args.fps = Math.max(1, Number(v)); i++; }
    else if (k === '--out' || k === '-o') { args.out = v; i++; }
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
      resolve({ server, port: server.address().port });
    });
  });
}

function runFfmpeg(args) {
  return new Promise((resolve, reject) => {
    const proc = spawn('ffmpeg', args, { stdio: ['ignore', 'ignore', 'pipe'] });
    let stderr = '';
    proc.stderr.on('data', (d) => { stderr += d.toString(); });
    proc.on('error', reject);
    proc.on('close', (code) => {
      if (code === 0) resolve();
      else reject(new Error(`[look-check] FFmpeg falhou (code ${code}):\n${stderr.slice(-1200)}`));
    });
  });
}

function getSampleOffsets(count) {
  if (count <= 1) return [{ pct: 0.50, tag: '50%' }];
  if (count === 2) return [{ pct: 0.25, tag: '25%' }, { pct: 0.78, tag: '78%' }];
  if (count === 3) return [{ pct: 0.15, tag: '15%' }, { pct: 0.50, tag: '50%' }, { pct: 0.85, tag: '85%' }];
  if (count === 4) {
    return [
      { pct: 0.12, tag: '12%' },
      { pct: 0.38, tag: '38%' },
      { pct: 0.65, tag: '65%' },
      { pct: 0.88, tag: '88%' },
    ];
  }
  return [
    { pct: 0.10, tag: '10%' },
    { pct: 0.30, tag: '30%' },
    { pct: 0.50, tag: '50%' },
    { pct: 0.72, tag: '72%' },
    { pct: 0.90, tag: '90%' },
  ];
}

function buildSamplePlan(meta, samplesPerScene) {
  const fps = meta.fps || 30;
  const maxFrame = Math.max(0, (meta.totalFrames || Math.round(meta.duration * fps)) - 1);
  const offsets = getSampleOffsets(samplesPerScene);
  const plan = [];

  if (Array.isArray(meta.scenes) && meta.scenes.length > 0) {
    for (let i = 0; i < meta.scenes.length; i++) {
      const sc = meta.scenes[i];
      const dur = Math.max(0.1, sc.end - sc.start);
      for (let j = 0; j < offsets.length; j++) {
        const off = offsets[j];
        const sec = Math.min(sc.end - 0.04, sc.start + dur * off.pct);
        const frame = Math.max(0, Math.min(maxFrame, Math.round(sec * fps)));
        const tag = sc.framing ? `${sc.id} [${sc.framing}]` : (sc.id || `cena_${i + 1}`);
        plan.push({
          sceneIndex: i,
          sampleIndex: j,
          isMid: j === Math.floor(offsets.length / 2),
          frame,
          timeSec: sec,
          caption: `${tag} (${off.tag}) • ${sec.toFixed(1)}s`,
        });
      }
    }
  } else {
    const totalPicks = 12;
    for (let i = 0; i < totalPicks; i++) {
      const sec = ((i + 0.5) / totalPicks) * meta.duration;
      const frame = Math.max(0, Math.min(maxFrame, Math.round(sec * fps)));
      plan.push({
        sceneIndex: i,
        sampleIndex: 0,
        isMid: true,
        frame,
        timeSec: sec,
        caption: `frame ${frame} • ${sec.toFixed(1)}s`,
      });
    }
  }
  return plan;
}

function auditDirection(meta) {
  const warnings = [];
  const scenes = meta.scenes || [];
  for (let i = 0; i < scenes.length; i++) {
    const sc = scenes[i];
    const dur = sc.end - sc.start;
    if (dur > 7.5) {
      warnings.push(`Cena longa (${dur.toFixed(1)}s): "${sc.id}" — confirme sub-ações ou mudança de câmera a cada 3–5s.`);
    }
    if (i > 0 && sc.framing && scenes[i - 1].framing && sc.framing === scenes[i - 1].framing) {
      warnings.push(`Enquadramento repetido ("${sc.framing}") em cenas seguidas: "${scenes[i - 1].id}" -> "${sc.id}".`);
    }
  }
  return warnings;
}

async function main() {
  const args = parseArgs(process.argv);
  if (!args.project) {
    console.error('Uso: node tools/look-check.mjs --project <slug> [--samples 3|2|1] [--scenes-per-sheet 4]');
    process.exit(1);
  }

  const projectDir = path.join(ROOT_DIR, 'projects', args.project);
  if (!fs.existsSync(path.join(projectDir, 'storyboard.js'))) {
    console.error(`[look-check] storyboard.js não encontrado em: ${projectDir}`);
    process.exit(1);
  }

  const overviewOutPath = args.out ? path.resolve(args.out) : path.join(projectDir, 'look_check.jpg');
  const tempDir = path.join(projectDir, `_tmp_lookcheck_${Date.now()}`);
  fs.mkdirSync(tempDir, { recursive: true });

  const { server, port } = await startStaticServer(ROOT_DIR);
  const query = new URLSearchParams({
    project: args.project,
    width: String(args.width),
    height: String(args.height),
    fps: String(args.fps),
  });
  const url = `http://127.0.0.1:${port}/engine/render/render-page.html?${query.toString()}`;
  const browser = await chromium.launch({ headless: true });

  try {
    const context = await browser.newContext({
      viewport: { width: args.width, height: args.height },
      deviceScaleFactor: 1,
    });
    const page = await context.newPage();
    await page.goto(url, { waitUntil: 'networkidle' });
    const meta = await page.evaluate(() => window.__readyPromise);

    const prefixes = args.prefix ? args.prefix.split(',').map((p) => p.trim()).filter(Boolean) : [];
    const filteredMeta = prefixes.length > 0 && Array.isArray(meta.scenes)
      ? { ...meta, scenes: meta.scenes.filter((s) => prefixes.some((p) => String(s.id || '').startsWith(p))) }
      : meta;
    const plan = buildSamplePlan(filteredMeta, args.samples);
    const warnings = auditDirection(filteredMeta);
    const totalScenes = Array.isArray(filteredMeta.scenes) && filteredMeta.scenes.length > 0 ? filteredMeta.scenes.length : plan.length;

    console.log(`[look-check] Capturando ${plan.length} quadros (${args.samples} por cena, ${totalScenes} cenas) de "${args.project}" (${args.width}x${args.height})...`);

    const capturedFiles = [];
    const midFiles = [];

    for (let i = 0; i < plan.length; i++) {
      const item = plan[i];
      const b64 = await page.evaluate(({ frameIdx, caption }) => {
        window.__renderFrame(frameIdx);
        const canvas = document.getElementById('render-canvas');
        const c = canvas.getContext('2d');
        c.save();
        c.setTransform(1, 0, 0, 1, 0, 0);
        c.fillStyle = 'rgba(12, 15, 22, 0.84)';
        c.fillRect(0, 0, canvas.width, 30);
        c.fillStyle = '#F5CC38';
        c.font = '700 12px system-ui, sans-serif';
        c.textAlign = 'left';
        c.textBaseline = 'middle';
        c.fillText(caption, 8, 15);
        c.restore();
        const urlData = canvas.toDataURL('image/jpeg', 0.92);
        return urlData.slice(urlData.indexOf(',') + 1);
      }, { frameIdx: item.frame, caption: item.caption });

      const frameFile = path.join(tempDir, `pick_${String(i + 1).padStart(3, '0')}.jpg`);
      fs.writeFileSync(frameFile, Buffer.from(b64, 'base64'));
      capturedFiles.push({ ...item, file: frameFile });
      if (item.isMid) midFiles.push(frameFile);
    }

    await page.close();
    await context.close();

    // 1. Limpa folhas numeradas antigas antes de gerar novas
    for (const f of fs.readdirSync(projectDir)) {
      if (/^look_check_\d+\.jpg$/i.test(f)) {
        fs.rmSync(path.join(projectDir, f), { force: true });
      }
    }

    // 2. Gera folhas detalhadas (1 cena por linha, args.samples colunas, args.scenesPerSheet linhas por folha)
    const sheetPaths = [];
    if (args.samples >= 2 && Array.isArray(meta.scenes) && meta.scenes.length > 0) {
      const perSheet = args.scenesPerSheet;
      const totalSheets = Math.ceil(totalScenes / perSheet);
      for (let s = 0; s < totalSheets; s++) {
        const startScene = s * perSheet;
        const endScene = Math.min(totalScenes, startScene + perSheet);
        const rows = endScene - startScene;
        const cols = args.samples;
        const sheetItems = capturedFiles.filter((it) => it.sceneIndex >= startScene && it.sceneIndex < endScene);

        const sheetDir = path.join(tempDir, `sheet_${s + 1}`);
        fs.mkdirSync(sheetDir, { recursive: true });
        sheetItems.forEach((it, idx) => {
          fs.copyFileSync(it.file, path.join(sheetDir, `tile_${String(idx + 1).padStart(3, '0')}.jpg`));
        });

        const sheetOut = path.join(projectDir, `look_check_${String(s + 1).padStart(2, '0')}.jpg`);
        await runFfmpeg([
          '-y', '-hide_banner', '-loglevel', 'error',
          '-i', path.join(sheetDir, 'tile_%03d.jpg'),
          '-vf', `tile=${cols}x${rows}:padding=8:margin=8:color=#10131A`,
          '-frames:v', '1',
          '-q:v', '3',
          sheetOut,
        ]);
        sheetPaths.push({ path: sheetOut, cols, rows, scenes: `${startScene + 1}-${endScene}` });
      }
    }

    // 3. Gera também a folha resumo look_check.jpg (quadro central 50% de cada cena em grade 4xN)
    const midDir = path.join(tempDir, 'mid');
    fs.mkdirSync(midDir, { recursive: true });
    midFiles.forEach((file, idx) => {
      fs.copyFileSync(file, path.join(midDir, `mid_${String(idx + 1).padStart(3, '0')}.jpg`));
    });
    const ovCols = Math.min(4, midFiles.length);
    const ovRows = Math.ceil(midFiles.length / ovCols);
    await runFfmpeg([
      '-y', '-hide_banner', '-loglevel', 'error',
      '-i', path.join(midDir, 'mid_%03d.jpg'),
      '-vf', `tile=${ovCols}x${ovRows}:padding=6:margin=6:color=#10131A`,
      '-frames:v', '1',
      '-q:v', '3',
      overviewOutPath,
    ]);

    console.log('────────────────────────────────────────────────────────');
    console.log(`[look-check] Resumo 50% -> ${overviewOutPath} (grade ${ovCols}x${ovRows}, ${midFiles.length} cenas)`);
    for (const sh of sheetPaths) {
      console.log(`[look-check] Detalhado (cenas ${sh.scenes}) -> ${sh.path} (grade ${sh.cols}x${sh.rows})`);
    }
    console.log(`[look-check] Compare com os benchmarks em: references/benchmarks/`);
    if (warnings.length > 0) {
      console.log('[look-check] Alertas de direção visual:');
      for (const w of warnings) console.log(`  ⚠ ${w}`);
    } else {
      console.log('[look-check] Direção visual: sem alertas de repetição ou cena estática longa.');
    }
    console.log('────────────────────────────────────────────────────────');
  } finally {
    await browser.close();
    server.close();
    fs.rmSync(tempDir, { recursive: true, force: true });
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
