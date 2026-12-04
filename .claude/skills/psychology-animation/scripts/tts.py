#!/usr/bin/env python3
"""Chatterbox TTS -> wise-old-man ASMR narration + lip-sync envelope.

Usage:
  python tts.py <projectDir> [--ref wise_man.wav] [--pause 0.35] [--pitch -3]

Reads   <projectDir>/script.txt   (one narration line per row; one line ~ one scene)
Writes  <projectDir>/voice.wav    (final processed narration, 48 kHz)
        <projectDir>/mouth.json   (0..1 mouth openness, 60 values / second)
        <projectDir>/timings.json ([{text,start,end}] per line, in seconds)
"""
import argparse, json, os, subprocess, tempfile
import numpy as np
import soundfile as sf

ap = argparse.ArgumentParser()
ap.add_argument('proj')
ap.add_argument('--ref', default=None, help='reference clip of a calm, deep, older male voice (5-15 s) for cloning')
ap.add_argument('--pause', type=float, default=0.35, help='silence between lines (s)')
ap.add_argument('--pitch', type=float, default=-3.0, help='semitones to shift (negative = deeper/older)')
ap.add_argument('--tempo', type=float, default=0.94, help='<1 = slower, calmer delivery')
ap.add_argument('--exaggeration', type=float, default=0.3)
ap.add_argument('--cfg', type=float, default=0.3)
ap.add_argument('--temperature', type=float, default=0.7)
ap.add_argument('--seed', type=int, default=42)
ap.add_argument('--lead', type=float, default=0.1, help='silence before the first line (s)')
a = ap.parse_args()

import torch, torchaudio as ta
from chatterbox.tts import ChatterboxTTS

torch.manual_seed(a.seed)
dev = 'cuda' if torch.cuda.is_available() else ('mps' if torch.backends.mps.is_available() else 'cpu')
model = ChatterboxTTS.from_pretrained(device=dev)
lines = [l.strip() for l in open(os.path.join(a.proj, 'script.txt')) if l.strip()]

tmp = tempfile.mkdtemp()
clips = []
for i, line in enumerate(lines):
    wav = model.generate(line, audio_prompt_path=a.ref, exaggeration=a.exaggeration,
                         cfg_weight=a.cfg, temperature=a.temperature)
    raw = os.path.join(tmp, f'raw{i}.wav')
    ta.save(raw, wav, model.sr)
    clips.append(raw)
    print(f'[{i+1}/{len(lines)}] {line}')

# --- Wise man + ASMR chain (ffmpeg) ---
# deeper/older: pitch down, keep tempo, then slow slightly
# ASMR: close-mic proximity warmth, soft air/breath shelf, gentle de-ess, smooth compression, tiny room
r = 2 ** (a.pitch / 12)
chain = ','.join([
    'silenceremove=start_periods=1:start_threshold=-50dB:stop_periods=-1:stop_threshold=-50dB:stop_duration=0.25',
    f'asetrate={model.sr}*{r:.5f}', f'aresample={model.sr}', f'atempo={(1 / r) * a.tempo:.5f}',
    'highpass=f=55', 'equalizer=f=140:t=q:w=1.0:g=4',           # proximity / chest warmth
    'equalizer=f=3200:t=q:w=1.2:g=-2',                          # soften harshness
    'equalizer=f=7000:t=q:w=2:g=-3',                            # de-ess
    'treble=g=3:f=11000',                                       # breathy ASMR air
    'acompressor=threshold=-24dB:ratio=3:attack=8:release=180:makeup=4',
    'aecho=0.8:0.5:28|46:0.10|0.06',                            # very small, intimate room
    'aresample=48000',
])
proc = []
for i, c in enumerate(clips):
    o = os.path.join(tmp, f'p{i}.wav')
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', c, '-af', chain, '-ac', '1', o], check=True)
    proc.append(o)

sr = 48000
gap = np.zeros(int(a.pause * sr), dtype=np.float32)
out, timings, t = [np.zeros(int(a.lead * sr), dtype=np.float32)], [], a.lead
for line, p in zip(lines, proc):
    x, _ = sf.read(p, dtype='float32')
    timings.append({'text': line, 'start': round(t, 3), 'end': round(t + len(x) / sr, 3)})
    out += [x, gap]
    t += len(x) / sr + a.pause
y = np.concatenate(out)
mix = os.path.join(tmp, 'mix.wav')
sf.write(mix, y, sr)
dst = os.path.join(a.proj, 'voice.wav')
subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', mix, '-af', 'loudnorm=I=-16:TP=-1.5:LRA=7', '-ar', '48000', dst], check=True)

# --- mouth envelope for lip sync (60 fps) ---
y, _ = sf.read(dst, dtype='float32')
hop = sr // 60
rms = np.array([np.sqrt(np.mean(y[i:i + hop] ** 2)) for i in range(0, len(y), hop)])
ref = np.percentile(rms[rms > 1e-4], 95) if np.any(rms > 1e-4) else 1
env = np.clip(rms / ref, 0, 1)
env[env < 0.12] = 0
env = np.convolve(env, np.ones(3) / 3, mode='same')        # smooth jitter
json.dump([round(float(v), 3) for v in env], open(os.path.join(a.proj, 'mouth.json'), 'w'))
json.dump(timings, open(os.path.join(a.proj, 'timings.json'), 'w'), indent=1)
print('voice.wav', round(len(y) / sr, 2), 's', timings)
