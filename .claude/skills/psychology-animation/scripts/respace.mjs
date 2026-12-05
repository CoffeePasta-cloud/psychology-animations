#!/usr/bin/env node
// Set the silence between narration lines so that every animation in a scene has finished before
// the scene fades or slides away (no extra hold). Rewrites voice.wav + timings.json in place
// (idempotent: run it again after editing scenes.js). Scenes must be sized with PA.lines().
// Usage: node respace.mjs <projectDir> [--hold 0] [--pause 0.45]
//   The engine reports when each scene's last non-ambient tween ends ("settle"). Gap before a scene change:
//   max(0, settle - end of the scene's narration) + hold + 0.2 + (fade/2 | slide/2 | 0 for a cut),
//   because the scene changes 0.2 s before the next line and the transition is centred on that point.
//   Lines inside one scene keep `pause`.
import { createRequire } from 'module';
import { execFileSync } from 'child_process';
import fs from 'fs';
import os from 'os';
import path from 'path';
import { fileURLToPath, pathToFileURL } from 'url';

const here = path.dirname(fileURLToPath(import.meta.url));
const args = process.argv.slice(2);
const proj = path.resolve(args[0] || '.');
const opt = (k, d) => { const i = args.indexOf('--' + k); return i >= 0 ? +args[i + 1] : d; };
const HOLD = opt('hold', 0), PAUSE = opt('pause', 0.45);

// build index.html and read the scene breaks
execFileSync('node', [path.join(here, 'render.mjs'), proj, '--duration', '0.04', '--out', path.join(os.tmpdir(), 'pa-respace.mp4')], { stdio: 'ignore' });
const { chromium } = createRequire(path.join(process.cwd(), 'noop.js'))('playwright');
const b = await chromium.launch();
const p = await b.newPage();
await p.goto(pathToFileURL(path.join(proj, 'index.html')).href);
await p.waitForFunction('window.READY === true');
const { breaks, slide, fade, last } = await p.evaluate(() => ({ breaks: window.BREAKS, slide: window.SLIDE, fade: window.FADE, last: window.LAST_SETTLE }));
await b.close();
if (breaks.some((x) => x.line == null)) throw new Error('every scene must be sized with PA.lines()');

// read 16-bit PCM wav
const wavPath = path.join(proj, 'voice.wav');
const buf = fs.readFileSync(wavPath);
let off = 12, fmt, data;
while (off < buf.length) {
  const id = buf.toString('ascii', off, off + 4), size = buf.readUInt32LE(off + 4);
  if (id === 'fmt ') fmt = { ch: buf.readUInt16LE(off + 10), sr: buf.readUInt32LE(off + 12), bits: buf.readUInt16LE(off + 22) };
  if (id === 'data') data = buf.subarray(off + 8, off + 8 + size);
  off += 8 + size + (size % 2);
}
if (fmt.bits !== 16) throw new Error('expected 16-bit PCM');
const bps = 2 * fmt.ch, sr = fmt.sr;
const at = (t) => Math.min(data.length, Math.max(0, Math.round(t * sr) * bps));

const tim = JSON.parse(fs.readFileSync(path.join(proj, 'timings.json')));
const gapBefore = tim.map((_, n) => {
  const br = breaks.find((x) => x.line === n);
  if (!br) return PAUSE;
  const overrun = Math.max(0, br.settle - tim[n - 1].end);   // animation still running after the narration
  return overrun + HOLD + 0.2 + ({ cut: 0, fade: fade / 2 }[br.kind] ?? slide / 2);
});
const lead = tim[0].start;
const parts = [data.subarray(0, at(lead))];
let t = lead;
const out = tim.map((l, n) => {
  if (n > 0) { const g = gapBefore[n]; parts.push(Buffer.alloc(Math.round(g * sr) * bps)); t += g; }
  const seg = data.subarray(at(l.start), at(l.end));
  parts.push(seg);
  const nl = { ...l, start: +t.toFixed(3), end: +(t + seg.length / bps / sr).toFixed(3) };
  t += seg.length / bps / sr;
  return nl;
});
parts.push(Buffer.alloc(Math.round(0.3 * sr) * bps));
const pcm = Buffer.concat(parts);
const hdr = Buffer.alloc(44);
hdr.write('RIFF', 0); hdr.writeUInt32LE(36 + pcm.length, 4); hdr.write('WAVE', 8);
hdr.write('fmt ', 12); hdr.writeUInt32LE(16, 16); hdr.writeUInt16LE(1, 20); hdr.writeUInt16LE(fmt.ch, 22);
hdr.writeUInt32LE(sr, 24); hdr.writeUInt32LE(sr * bps, 28); hdr.writeUInt16LE(bps, 32); hdr.writeUInt16LE(16, 34);
hdr.write('data', 36); hdr.writeUInt32LE(pcm.length, 40);
fs.writeFileSync(wavPath, Buffer.concat([hdr, pcm]));
fs.writeFileSync(path.join(proj, 'timings.json'), JSON.stringify(out, null, 1));
const late = breaks.map((br) => ({ line: br.line, over: br.settle - tim[br.line - 1].end, by: br.by })).filter((x) => x.over > 0.5);
late.forEach((x) => console.log(`warning: before line ${x.line} the scene keeps animating ${x.over.toFixed(2)} s after the narration (max 0.5): ${JSON.stringify(x.by)}; start it earlier, shorten it or mark it data:'ambient'`));
const lateEnd = last - tim.at(-1).end;
console.log(`respaced ${tim.length} lines, ${breaks.length} scene changes: ${tim.at(-1).end.toFixed(1)}s -> ${out.at(-1).end.toFixed(1)}s`);
if (lateEnd > 0) console.log(`note: the last scene animates until ${lateEnd.toFixed(2)} s after the narration; give PA.lines() a longer tail if needed`);
// rebuild index.html with the new timings so previews/checks don't read a stale page
execFileSync('node', [path.join(here, 'render.mjs'), proj, '--duration', '0.04', '--out', path.join(os.tmpdir(), 'pa-respace.mp4')], { stdio: 'ignore' });
