#!/usr/bin/env python3
"""Qwen3-TTS narrator (default voice engine): warm, older, cheerful storyteller, clear and unhurried.

Usage:
  python tts_qwen.py <projectDir> [--design "..."] [--pause 0.45] [--only 3,7] [--no-check]

Reads   <projectDir>/script.txt   (one narration line per row)
Writes  <projectDir>/voice.wav    (processed narration, 48 kHz mono)
        <projectDir>/timings.json ([{text,start,end}] per line, in seconds)

How the voice is made (all cached in <projectDir>/.tts/, gitignored):
  1. VoiceDesign (Qwen3-TTS-12Hz-1.7B-VoiceDesign) turns --design (a text description) into ref.wav, once.
     Delete .tts/ref.wav to design a new voice. A shared ref can be passed with --ref voice.wav (+ --ref-text).
  2. Base (Qwen3-TTS-12Hz-1.7B-Base) clones ref.wav for every line, so every line has the same voice.
  3. Check: faster-whisper transcribes each clip. A clip is redone (new seed, up to --tries) when a word is wrong,
     a word is unclear (probability < 0.45) or a short word is dragged out (> 0.45 s, e.g. "offf"). Needs
     `pip install faster-whisper`; skipped with --no-check.
Only new or edited lines are generated; --only 3,7 forces those lines (1-based).
"""
import argparse, json, os, re, subprocess, sys
import numpy as np
import soundfile as sf

ap = argparse.ArgumentParser()
ap.add_argument('proj')
ap.add_argument('--design', default='A warm, friendly man in his late fifties with a deep, mellow, slightly husky voice. '
                'A cheerful, wise storyteller: relaxed, kind and upbeat, with a smile in his voice. '
                'He speaks clearly and slowly, with even pacing, so every word is easy to understand.')
ap.add_argument('--ref-line', default='Hello, my friend. Today I want to tell you a little story about two people, '
                'and about the two kinds of smart that help us in life.')
ap.add_argument('--ref', default=None, help='use this reference clip instead of designing one')
ap.add_argument('--ref-text', default=None, help='transcript of --ref')
ap.add_argument('--pause', type=float, default=0.45)
ap.add_argument('--tempo', type=float, default=1.0)
ap.add_argument('--lead', type=float, default=0.1)
ap.add_argument('--seed', type=int, default=42)
ap.add_argument('--tries', type=int, default=4)
ap.add_argument('--only', default='')
ap.add_argument('--no-check', action='store_true')
ap.add_argument('--batch', type=int, default=6, help='lines per worker process (memory grows per line on CPU)')
ap.add_argument('--worker', action='store_true', help=argparse.SUPPRESS)
a = ap.parse_args()

lines = [l.strip() for l in open(os.path.join(a.proj, 'script.txt')) if l.strip()]
cache = os.path.join(a.proj, '.tts'); os.makedirs(cache, exist_ok=True)
clip = lambda i: os.path.join(cache, f'{i:03d}.wav')
txt = lambda i: os.path.join(cache, f'{i:03d}.txt')
only = {int(x) for x in a.only.split(',') if x}
todo = [i for i in range(len(lines)) if (i + 1) in only or not os.path.exists(clip(i)) or not os.path.exists(txt(i))
        or open(txt(i)).read() != lines[i]]

# Generate in small batches, each in a fresh worker process, so memory is released between batches.
if todo and not a.worker and len(todo) > a.batch:
    passthru = [x for x in sys.argv[1:] if not x.startswith('--only')]
    if '--only' in passthru: k = passthru.index('--only'); del passthru[k:k + 2]
    for k in range(0, len(todo), a.batch):
        chunk = ','.join(str(i + 1) for i in todo[k:k + a.batch])
        subprocess.run([sys.executable, '-u', os.path.abspath(__file__), *passthru, '--worker', '--only', chunk], check=True)
    todo = []
elif a.worker:
    pass

asr = None
def check(path, want):
    """-> (ok, reason)"""
    global asr
    if a.no_check: return True, ''
    try:
        if asr is None:
            from faster_whisper import WhisperModel
            asr = WhisperModel('small.en', device='cpu', compute_type='int8')
    except ImportError:
        a.no_check = True; print('faster-whisper not installed: skipping the clarity check'); return True, ''
    import librosa
    audio, _ = librosa.load(path, sr=16000)
    audio, _ = librosa.effects.trim(audio, top_db=40)   # leading silence would count as part of the first word
    segs, _ = asr.transcribe(audio, word_timestamps=True, language='en')
    words = [w for s in segs for w in s.words]
    NUM = {'0': 'zero', '1': 'one', '2': 'two', '3': 'three', '4': 'four', '5': 'five', '6': 'six', '7': 'seven', '8': 'eight',
           '9': 'nine', '10': 'ten', '30': 'thirty', '50': 'fifty', '85': 'eightyfive', '100': 'onehundred', '115': 'onehundredfifteen'}
    # compare letters only: "10"/"ten", "co-worker"/"coworker" and punctuation don't count as mistakes
    norm = lambda s: ''.join(NUM.get(t, t) for t in re.findall(r'[a-z]+|[0-9]+', s.lower().replace("'", '')))
    got = ' '.join(w.word.strip() for w in words)
    if norm(got) != norm(want): return False, f'heard "{got}"'
    for w in words:
        if w.probability < 0.45: return False, f'unclear "{w.word.strip()}" ({w.probability:.2f})'
        core = re.sub(r'[^a-z]', '', w.word.lower())
        # short words in the middle of a sentence only: words before . , ? ! are naturally longer
        acronym = re.sub(r'[^A-Za-z]', '', w.word).isupper()   # "IQ", "EQ" are spelled out, naturally longer
        if 0 < len(core) <= 3 and not acronym and not re.search(r'[.,?!:;]$', w.word.strip()) and w.end - w.start > 0.45: return False, f'dragged "{w.word.strip()}" ({w.end - w.start:.2f}s)'
    return True, ''

if todo:
    import torch
    from qwen_tts import Qwen3TTSModel
    torch.set_num_threads(os.cpu_count())
    dev = 'cuda:0' if torch.cuda.is_available() else 'cpu'
    dt = torch.bfloat16   # also on CPU: peak ~6 GB instead of 14+ GB in float32, same speed
    ref, ref_text = a.ref, a.ref_text
    if not ref:
        ref, ref_text = os.path.join(cache, 'ref.wav'), a.ref_line
        if not os.path.exists(ref):
            vd = Qwen3TTSModel.from_pretrained('Qwen/Qwen3-TTS-12Hz-1.7B-VoiceDesign', device_map=dev, dtype=dt)
            for k in range(a.tries):
                torch.manual_seed(a.seed + 1000 + k)
                w, sr = vd.generate_voice_design(text=ref_text, language='English', instruct=a.design)
                sf.write(ref, w[0], sr)
                ok, why = check(ref, ref_text)
                print(f'[ref] try {k + 1}: {"ok" if ok else why}', flush=True)
                if ok: break
            del vd
    base = Qwen3TTSModel.from_pretrained('Qwen/Qwen3-TTS-12Hz-1.7B-Base', device_map=dev, dtype=dt)
    prompt = base.create_voice_clone_prompt(ref_audio=ref, ref_text=ref_text)
    for i in todo:
        for k in range(a.tries):
            torch.manual_seed(a.seed + i + 100 * k)
            w, sr = base.generate_voice_clone(text=lines[i], language='English', voice_clone_prompt=prompt)
            sf.write(clip(i), w[0], sr)
            ok, why = check(clip(i), lines[i])
            if ok: break
            print(f'    line {i + 1} try {k + 1}: {why} -> retry', flush=True)
        open(txt(i), 'w').write(lines[i])
        import gc; gc.collect()
        print(f'[{i + 1}/{len(lines)}] {lines[i]}' + ('' if ok else f'   (still flagged: {why})'), flush=True)

if a.worker: sys.exit(0)

# clean voice chain: trim edges, mud cut, presence, de-ess, gentle compression
chain = ','.join([
    'silenceremove=start_periods=1:start_threshold=-50dB', 'areverse',
    'silenceremove=start_periods=1:start_threshold=-50dB', 'areverse',
    f'atempo={a.tempo}', 'highpass=f=60', 'equalizer=f=250:t=q:w=1.0:g=-1.5',
    'equalizer=f=3000:t=q:w=1.0:g=2', 'equalizer=f=6500:t=q:w=2:g=-2',
    'acompressor=threshold=-20dB:ratio=3:attack=5:release=120:makeup=3', 'aresample=48000',
])
sr = 48000
out, timings, t = [np.zeros(int(a.lead * sr), dtype=np.float32)], [], a.lead
gap = np.zeros(int(a.pause * sr), dtype=np.float32)
for i, line in enumerate(lines):
    p = os.path.join(cache, f'{i:03d}.proc.wav')
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', clip(i), '-af', chain, '-ac', '1', p], check=True)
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
