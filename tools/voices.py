#!/usr/bin/env python3
"""Makes the spoken lines, offline and free, with Kokoro-82M (Apache 2.0) through kokoro-onnx (MIT).

  python3 -m venv v && v/bin/pip install kokoro-onnx soundfile numpy
  get kokoro-v1.0.onnx and voices-v1.0.bin from github.com/thewh1teagle/kokoro-onnx/releases
  v/bin/python tools/voices.py path/to/kokoro [id pattern]

The words come from src/data/opening.js, story.js, ending.js, chapter-*.js and src/sound/voices.js, so change them there and run this again.
Needs node and ffmpeg. The voices here are Kokoro's stock voices, alone or blended. Nobody real is imitated."""
import json, os, re, subprocess, sys, tempfile
import numpy as np, soundfile as sf
from kokoro_onnx import Kokoro
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); KIT, ONLY = sys.argv[1], sys.argv[2] if len(sys.argv) > 2 else ''
OUT = os.path.join(ROOT, 'assets/audio/voice'); os.makedirs(OUT, exist_ok=True)
WORDS = json.loads(subprocess.check_output(['node', '--input-type=module', '-e', f"""
const o = await import('{ROOT}/src/data/opening.js'), s = await import('{ROOT}/src/data/story.js'), v = await import('{ROOT}/src/sound/voices.js'), e = await import('{ROOT}/src/data/ending.js');
const more = await Promise.all(['three', 'four', 'five'].map(n => import('{ROOT}/src/data/chapter-' + n + '.js')));
console.log(JSON.stringify([...o.CUES, ...s.CUES, ...e.CUES].map(c => [c.id, c.voice, c.text]).concat(Object.entries(Object.assign({{}}, v.SPOKEN, ...more.map(m => m.SPOKEN))).map(([t, id]) => [id, id === 'me-01' ? 'Young Vinay' : 'Raghava', t]))));"""]))
k = Kokoro(f'{KIT}/kokoro-v1.0.onnx', f'{KIT}/voices-v1.0.bin')
mix = lambda **w: sum(k.get_voice_style(n) * x for n, x in w.items()).astype(np.float32)
ROOM = 'aecho=0.9:0.5:23|37|53:0.16|0.12|0.08'
# blend of voices, speed, pitch in semitones, treatment
CAST = {
    'Vinay': (mix(hm_omega=.6, am_michael=.4), .9, 0, 'highpass=90,lowpass=7800,' + ROOM),
    'Raghava': (mix(am_onyx=1), .8, 0, None), # one naturally deep voice, left exactly as it is: no pitch change, no echo, no filters
    'Young Vinay': (mix(hf_beta=.5, af_bella=.5), .96, 3.2, 'highpass=160,lowpass=8200,' + ROOM),
    'Conductor': (mix(hm_omega=.3, am_fenrir=.7), 1.08, .6, 'highpass=300,lowpass=4200,aecho=0.8:0.5:60:0.2'),
    'Lakshmi Amma': (mix(hf_alpha=.65, bf_emma=.35), .86, -1.1, 'highpass=100,lowpass=8200,' + ROOM),
    'Kavya': (mix(af_bella=.6, hf_beta=.4), 1.02, .4, 'highpass=140,lowpass=8200,' + ROOM),
    'Chinna': (mix(hf_beta=.4, af_bella=.6), 1.1, 3.6, 'highpass=180,lowpass=8400,' + ROOM),
    'The woman in the water': (mix(hf_beta=.4, bf_isabella=.6), .8, 0, 'highpass=110,lowpass=8400,aecho=0.9:0.7:110|230|410:0.22|0.17|0.11'),
}
SAY = {'Velaneri': 'Vela-neri', 'Aadhirai': 'Aadhi-rye', 'Vinay': 'Vinnay', 'Thatha': 'Tahtha', 'And then?': 'And... then?', '’': "'", '“': '', '”': ''}
for id, voice, text in WORDS:
    if ONLY and not re.match(ONLY, id): continue
    who = 'The woman in the water' if id == 'st-08' else voice.replace(' (narration)', ''); style, speed, semis, treat = CAST[who]; f = 2 ** (semis / 12)
    for a, b in SAY.items(): text = text.replace(a, b)
    a, sr = k.create(text, voice=style, speed=speed / f, lang='en-us' if who in ('Young Vinay', 'Raghava') else 'en-gb')
    loud = np.nonzero(np.abs(a) > .01)[0]; a = a[max(0, loud[0] - int(.04 * sr)):loud[-1] + int(.12 * sr)]
    with tempfile.NamedTemporaryFile(suffix='.wav') as t:
        sf.write(t.name, a, sr)
        if treat is None: # only made as loud as the others, by one steady amount
            m = subprocess.run(['ffmpeg', '-i', t.name, '-af', 'loudnorm=I=-18:TP=-2:print_format=json', '-f', 'null', '-'], capture_output=True, text=True).stderr; m = json.loads(m[m.rindex('{'):])
            gain = min(-18 - float(m['input_i']), -1.5 - float(m['input_tp']))
            subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', t.name, '-af', f'volume={gain}dB,apad=pad_dur=0.3', '-ar', '24000', '-ac', '1', '-b:a', '64k', '-map_metadata', '-1', f'{OUT}/{id}.mp3'], check=True)
            print(id, who, round(len(a) / sr, 2), text); continue
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', t.name, '-af', f'asetrate={int(sr * f)},aresample=24000,apad=pad_dur={1.4 if id == "st-08" else .3},{treat},loudnorm=I=-18:TP=-2:LRA=7', '-ar', '24000', '-ac', '1', '-b:a', '32k', '-map_metadata', '-1', f'{OUT}/{id}.mp3'], check=True)
    print(id, who, round(len(a) / sr / f, 2), text)
