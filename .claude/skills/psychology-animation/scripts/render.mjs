#!/usr/bin/env node
// Render a project folder (scenes.js [+ voice.wav]) to MP4, frame-exact.
// Usage: node render.mjs <projectDir> [--fps 30] [--out video.mp4] [--duration 5]
import { createRequire } from 'module';
import { spawn } from 'child_process';
import fs from 'fs';
import path from 'path';
import { fileURLToPath, pathToFileURL } from 'url';

const here = path.dirname(fileURLToPath(import.meta.url));
const args = process.argv.slice(2);
const proj = path.resolve(args[0] || '.');
const opt = (k, d) => { const i = args.indexOf('--' + k); return i >= 0 ? args[i + 1] : d; };
const fps = +opt('fps', 30);
const out = path.resolve(opt('out', path.join(proj, 'video.mp4')));

// optional <proj>/format.json: { "width": 1080, "height": 1920 } for a vertical (9:16) video
const fmtPath = path.join(proj, 'format.json');
const { width: VW = 1920, height: VH = 1080 } = fs.existsSync(fmtPath) ? JSON.parse(fs.readFileSync(fmtPath, 'utf8')) : {};

const req = createRequire(path.join(process.cwd(), 'noop.js'));
const url = (p) => pathToFileURL(p).href;
const { chromium } = req('playwright');

const html = fs.readFileSync(path.join(here, '../assets/template.html'), 'utf8')
  .replaceAll('{{W}}', String(VW)).replaceAll('{{H}}', String(VH))
  .replace('{{GSAP}}', url(req.resolve('gsap/dist/gsap.min.js')))
  .replace('{{FONT_ANTON}}', url(req.resolve('@fontsource/anton/files/anton-latin-400-normal.woff2')))
  .replace('{{FONT_ARCHIVO}}', url(req.resolve('@fontsource/archivo-black/files/archivo-black-latin-400-normal.woff2')))
  .replace('{{ENGINE}}', url(path.join(here, '../assets/engine.js')))
  .replace('{{PROPS}}', url(path.join(here, '../assets/props.js')))
  .replace('{{BACKDROPS}}', url(path.join(here, '../assets/backdrops.js')))
  .replace('{{SCENES}}', url(path.join(proj, 'scenes.js')))
  .replace('{{TIMINGS}}', fs.existsSync(path.join(proj, 'timings.json')) ? fs.readFileSync(path.join(proj, 'timings.json'), 'utf8') : 'null');
const page_ = path.join(proj, 'index.html');
fs.writeFileSync(page_, html);

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: VW, height: VH }, deviceScaleFactor: 1 });
page.on('pageerror', (e) => { console.error('PAGE ERROR', e); process.exit(1); });
await page.goto(url(page_));
await page.waitForFunction('window.READY === true');
const total = +opt('duration', await page.evaluate('window.TOTAL'));
const frames = Math.round(total * fps);

const audio = path.join(proj, 'voice.wav');
const ff = ['-y', '-f', 'image2pipe', '-framerate', String(fps), '-i', '-'];
if (fs.existsSync(audio)) ff.push('-i', audio, '-map', '0:v', '-map', '1:a', '-c:a', 'aac', '-b:a', '192k', '-af', 'apad', '-shortest');
ff.push('-c:v', 'libx264', '-preset', 'medium', '-crf', '16', '-pix_fmt', 'yuv420p', '-t', String(total), '-movflags', '+faststart', out);
const ffm = spawn('ffmpeg', ff, { stdio: ['pipe', 'ignore', 'inherit'] });

for (let f = 0; f < frames; f++) {
  await page.evaluate((t) => PA.seek(t), f / fps);
  const buf = await page.screenshot({ type: 'png' });
  if (!ffm.stdin.write(buf)) await new Promise((r) => ffm.stdin.once('drain', r));
  if (f % fps === 0) process.stdout.write(`\rframe ${f}/${frames}`);
}
ffm.stdin.end();
await new Promise((r) => ffm.on('close', r));
await browser.close();
console.log(`\nwrote ${out} (${total}s @ ${fps}fps)`);
