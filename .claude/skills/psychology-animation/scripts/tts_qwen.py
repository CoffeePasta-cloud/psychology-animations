#!/usr/bin/env python3
"""Qwen3-TTS narrator (default voice engine): cheerful, clear, unhurried (~160 wpm).

Usage:
  python tts_qwen.py <projectDir> [--speaker aiden] [--instruct "..."] [--pause 0.45] [--only 3,7]

Reads   <projectDir>/script.txt   (one narration line per row)
Writes  <projectDir>/voice.wav    (processed narration, 48 kHz mono)
        <projectDir>/timings.json ([{text,start,end}] per line, in seconds)
Clips are cached in <projectDir>/.tts/ (gitignored): --only regenerates just those line numbers (1-based).
Model: Qwen/Qwen3-TTS-12Hz-1.7B-CustomVoice (fixed speaker = the same voice on every line;
`instruct` sets the delivery). English male speakers: aiden (sunny, clear), ryan (punchy, rhythmic).
"""
import argparse, json, os, subprocess
import numpy as np
import soundfile as sf

ap = argparse.ArgumentParser()
ap.add_argument('proj')
ap.add_argument('--speaker', default='aiden')
ap.add_argument('--instruct', default='Cheerful, energetic, happy-go-lucky young man telling a fun story. '
                'Speak clearly and a little slowly, pronounce every word, with a warm smile in the voice.')
ap.add_argument('--model', default='Qwen/Qwen3-TTS-12Hz-1.7B-CustomVoice')
ap.add_argument('--pause', type=float, default=0.45, help='silence between lines (s); respace.mjs adjusts scene changes')
ap.add_argument('--tempo', type=float, default=1.0)
ap.add_argument('--lead', type=float, default=0.1)
ap.add_argument('--seed', type=int, default=42)
ap.add_argument('--only', default='', help='comma-separated 1-based line numbers to regenerate')
a = ap.parse_args()

lines = [l.strip() for l in open(os.path.join(a.proj, 'script.txt')) if l.strip()]
cache = os.path.join(a.proj, '.tts'); os.makedirs(cache, exist_ok=True)
only = {int(x) for x in a.only.split(',') if x}
todo = [i for i in range(len(lines)) if (i + 1) in only or not os.path.exists(os.path.join(cache, f'{i:03d}.wav'))
        or open(os.path.join(cache, f'{i:03d}.txt')).read() != lines[i]]

if todo:
    import torch
    from qwen_tts import Qwen3TTSModel
    torch.set_num_threads(os.cpu_count())
    dev = 'cuda:0' if torch.cuda.is_available() else 'cpu'
    model = Qwen3TTSModel.from_pretrained(a.model, device_map=dev, dtype=torch.bfloat16 if dev != 'cpu' else torch.float32)
    for i in todo:
        torch.manual_seed(a.seed + i)
        w, sr = model.generate_custom_voice(text=lines[i], language='English', speaker=a.speaker, instruct=a.instruct)
        sf.write(os.path.join(cache, f'{i:03d}.wav'), w[0], sr)
        open(os.path.join(cache, f'{i:03d}.txt'), 'w').write(lines[i])
        print(f'[{i+1}/{len(lines)}] {lines[i]}', flush=True)

# light, clean voice chain: trim edges, mud cut, presence, de-ess, gentle compression (no pitch shift)
chain = ','.join([
    'silenceremove=start_periods=1:start_threshold=-50dB', 'areverse',
    'silenceremove=start_periods=1:start_threshold=-50dB', 'areverse',
    f'atempo={a.tempo}', 'highpass=f=70', 'equalizer=f=250:t=q:w=1.0:g=-2',
    'equalizer=f=3000:t=q:w=1.0:g=2', 'equalizer=f=6500:t=q:w=2:g=-2',
    'acompressor=threshold=-20dB:ratio=3:attack=5:release=120:makeup=3', 'aresample=48000',
])
sr = 48000
out, timings, t = [np.zeros(int(a.lead * sr), dtype=np.float32)], [], a.lead
gap = np.zeros(int(a.pause * sr), dtype=np.float32)
for i, line in enumerate(lines):
    p = os.path.join(cache, f'{i:03d}.proc.wav')
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', os.path.join(cache, f'{i:03d}.wav'), '-af', chain, '-ac', '1', p], check=True)
    x, _ = sf.read(p, dtype='float32')
    timings.append({'text': line, 'start': round(t, 3), 'end': round(t + len(x) / sr, 3)})
    out += [x, gap]
    t += len(x) / sr + a.pause
mix = os.path.join(cache, 'mix.wav')
sf.write(mix, np.concatenate(out), sr)
subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', mix, '-af', 'loudnorm=I=-16:TP=-1.5:LRA=7',
                '-ar', '48000', '-c:a', 'pcm_s16le', os.path.join(a.proj, 'voice.wav')], check=True)
json.dump(timings, open(os.path.join(a.proj, 'timings.json'), 'w'), indent=1)
words = sum(len(l.split()) for l in lines); speech = sum(x['end'] - x['start'] for x in timings)
print(f'voice.wav {t:.1f}s, {words / speech * 60:.0f} wpm')
