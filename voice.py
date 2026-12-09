"""Generate per-shot voice lines with ElevenLabs (with timestamps) and write src/timing.json.

timing.json: {"shots": [{"dur": frames, "segments": [{"file", "startFrame"}], "cues": {name: frame}}]}
"""
import base64, json, os, re, subprocess, sys, urllib.request

KEY = os.environ.get('ELEVENLABS_API_KEY') or open(os.path.expanduser('~/.secrets/elevenlabs')).read().strip()
FPS = 30
NARR = 'JBFqnCBsd6RMkjVDRZzb'  # "George" premade voice
BEA = '21m00Tcm4TlvDq8ikWAM'   # "Rachel" premade voice
OUT = 'audio/vo'
os.makedirs(OUT, exist_ok=True)

# One entry per shot, in episode order. cues: name -> (segment index, word regex, nth match)
SCRIPT = [
    {'seg': [(NARR, 'You wake up with one new rule.')], 'min': 3.0},
    {'seg': [(NARR, 'Every time you say sorry... you lose ten percent of your height.')], 'min': 3.5},
    {'seg': [(NARR, "Easy. You'll just never say it.")], 'min': 2.8},
    {'seg': [(NARR, 'Then someone walks straight into you.')], 'min': 2.6, 'cues': {'bump': (0, r'into', 0)}},
    {'seg': [(NARR, 'Sorry!')], 'min': 2.6, 'lead': 0.5, 'cues': {'sorry0': (0, r'Sorry', 0)}, 'style': 0.8},
    {'seg': [(NARR, "It wasn't even your fault. And just like that, you're a hundred and fifty-eight centimeters.")], 'min': 3.0},
    {'seg': [(NARR, 'This is Bea. She has never spelled a name right in her life.')], 'min': 3.5},
    {'seg': [(BEA, 'Large oat latte for... Krevin?'), (NARR, 'You open your mouth to correct her...')], 'min': 3.0, 'cues': {'krevin': (0, r'Krevin', 0)}},
    {'seg': [(NARR, "Sorry, sorry, I think that's... sorry.")], 'min': 3.0, 'lead': 0.3, 'style': 0.7,
     'cues': {'sorry1': (0, r'[Ss]orry', 0), 'sorry2': (0, r'[Ss]orry', 1), 'sorry3': (0, r'[Ss]orry', 2)}},
    {'seg': [(NARR, 'Now the whole café is staring at you.')], 'min': 3.2},
    {'seg': [(NARR, 'So. Do you apologize to every single person in this room... or never say sorry again?')], 'min': 4.5},
    {'seg': [(NARR, 'What would you do? Tell me in the comments.')], 'min': 3.5, 'tail': 1.0},
]


def tts(voice, text, path, style=0.35):
    body = json.dumps({
        'text': text, 'model_id': 'eleven_multilingual_v2',
        'voice_settings': {'stability': 0.45, 'similarity_boost': 0.8, 'style': style, 'use_speaker_boost': True},
    }).encode()
    req = urllib.request.Request(f'https://api.elevenlabs.io/v1/text-to-speech/{voice}/with-timestamps', data=body,
                                 headers={'xi-api-key': KEY, 'Content-Type': 'application/json'})
    d = json.load(urllib.request.urlopen(req, timeout=120))
    open(path, 'wb').write(base64.b64decode(d['audio_base64']))
    json.dump(d['alignment'], open(path + '.json', 'w'))
    return d['alignment']


def word_time(al, text, pattern, nth):
    chars = ''.join(al['characters'])
    m = list(re.finditer(pattern, chars))[nth]
    return al['character_start_times_seconds'][m.start()]


def dur(path):
    return float(subprocess.check_output(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', path]))


shots = []
regen = '--regen' in sys.argv
for i, s in enumerate(SCRIPT):
    t = s.get('lead', 0.35)
    segs, aligns = [], []
    for j, (voice, text) in enumerate(s['seg']):
        path = f'{OUT}/s{i:02d}_{j}.mp3'
        if regen or not os.path.exists(path):
            al = tts(voice, text, path, s.get('style', 0.35))
        else:
            al = json.load(open(path + '.json'))
        d = dur(path)
        segs.append({'file': path, 'startFrame': round(t * FPS), 'text': text})
        aligns.append((t, al, text))
        t += al['character_end_times_seconds'][-1] + 0.25
    total = max(s['min'], t - 0.25 + s.get('tail', 0.55))
    cues = {}
    for name, (si, pat, nth) in s.get('cues', {}).items():
        st, al, text = aligns[si]
        cues[name] = round((st + word_time(al, text, pat, nth)) * FPS)
    shots.append({'dur': round(total * FPS), 'segments': segs, 'cues': cues})
    print(i, shots[-1]['dur'], cues, flush=True)

json.dump({'shots': shots}, open('src/timing.json', 'w'), indent=1)
print('total', sum(x['dur'] for x in shots) / FPS, 's')
