#!/usr/bin/env node
// Quick contact sheet without rendering the whole video.
// Usage: node preview.mjs <projectDir> [out.png] [t1,t2,...]
// Default times: 0.5 s before the end of every narration line (needs timings.json).
// Run render.mjs once first (or this script will build index.html the same way).
import { createRequire } from 'module';
import { execFileSync } from 'child_process';
import fs from 'fs';
import os from 'os';
import path from 'path';
import { fileURLToPath, pathToFileURL } from 'url';

const here = path.dirname(fileURLToPath(import.meta.url));
const [projArg, outArg, timesArg] = process.argv.slice(2);
const proj = path.resolve(projArg || '.');
const out = path.resolve(outArg || path.join(proj, 'preview.png'));
// build index.html via render.mjs (renders one frame only)
execFileSync('node', [path.join(here, 'render.mjs'), proj, '--duration', '0.04', '--out', path.join(os.tmpdir(), 'pa-preview.mp4')], { stdio: 'ignore' });

const req = createRequire(path.join(process.cwd(), 'noop.js'));
const { chromium } = req('playwright');
const tim = fs.existsSync(path.join(proj, 'timings.json')) ? JSON.parse(fs.readFileSync(path.join(proj, 'timings.json'))) : [];
const times = timesArg ? timesArg.split(',').map(Number) : tim.map((l) => Math.max(0, l.end - 0.5));
if (!times.length) times.push(0.5);

const fmtPath = path.join(proj, 'format.json');
const { width: VW = 1920, height: VH = 1080 } = fs.existsSync(fmtPath) ? JSON.parse(fs.readFileSync(fmtPath, 'utf8')) : {};
const b = await chromium.launch();
const p = await b.newPage({ viewport: { width: VW, height: VH } });
p.on('pageerror', (e) => console.error('PAGE ERROR', e.message));
await p.goto(pathToFileURL(path.join(proj, 'index.html')).href);
await p.waitForFunction('window.READY === true');
const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'pa-'));
for (let i = 0; i < times.length; i++) {
  await p.evaluate((t) => PA.seek(t), times[i]);
  await p.screenshot({ path: path.join(dir, `f_${String(i).padStart(3, '0')}.png`) });
}
await b.close();
const cols = Math.min(5, times.length), rows = Math.ceil(times.length / cols);
execFileSync('ffmpeg', ['-loglevel', 'error', '-y', '-pattern_type', 'glob', '-i', path.join(dir, 'f_*.png'), '-vf', `scale=${VW > VH ? 480 : 270}:-1,tile=${cols}x${rows}`, '-frames:v', '1', out]);
console.log(`wrote ${out} (${times.length} frames)`);
