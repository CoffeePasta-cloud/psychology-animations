#!/usr/bin/env python3
"""Chatterbox TTS -> energetic, happy-go-lucky narrator voice.

Usage:
  python tts.py <projectDir> [--ref upbeat_voice.wav] [--pause 0.25] [--pitch 1] [--tempo 1.06]

Reads   <projectDir>/script.txt   (one narration line per row; one line ~ one scene)
Writes  <projectDir>/voice.wav    (final processed narration, 48 kHz)
        <projectDir>/timings.json ([{text,start,end}] per line, in seconds)
"""
import argparse, json, os, subprocess, tempfile
import numpy as np
import soundfile as sf

ap = argparse.ArgumentParser()
ap.add_argument('proj')
ap.add_argument('--ref', default=None, help='reference clip of a bright, upbeat male voice (5-15 s) for cloning')
ap.add_argument('--pause', type=float, default=0.25, help='silence between lines (s)')
ap.add_argument('--pitch', type=float, default=1.0, help='semitones to shift (positive = brighter/younger)')
ap.add_argument('--tempo', type=float, default=0.95, help='>1 = faster delivery (exaggeration already speeds it up)')
ap.add_argument('--exaggeration', type=float, default=0.8)
ap.add_argument('--cfg', type=float, default=0.3)
ap.add_argument('--temperature', type=float, default=0.85)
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

# --- Energetic, happy-go-lucky chain (ffmpeg) ---
# slightly brighter pitch + faster tempo, clean presence/air, punchy compression, no reverb
r = 2 ** (a.pitch / 12)
chain = ','.join([
    # trim only leading/trailing silence; keep the natural pauses inside a line
    'silenceremove=start_periods=1:start_threshold=-50dB', 'areverse',
    'silenceremove=start_periods=1:start_threshold=-50dB', 'areverse',
    f'asetrate={model.sr}*{r:.5f}', f'aresample={model.sr}', f'atempo={(1 / r) * a.tempo:.5f}',
    'highpass=f=80', 'equalizer=f=250:t=q:w=1.0:g=-2',            # less mud
    'equalizer=f=3000:t=q:w=1.0:g=3',                            # presence = energy, clarity
    'equalizer=f=6500:t=q:w=2:g=-2',                             # tame sibilance
    'treble=g=2:f=10000',                                        # sparkle
    'acompressor=threshold=-20dB:ratio=4:attack=5:release=120:makeup=5',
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

json.dump(timings, open(os.path.join(a.proj, 'timings.json'), 'w'), indent=1)
print('voice.wav', round(len(y) / sr, 2), 's', timings)
