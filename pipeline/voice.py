"""Voice every line of an episode with ElevenLabs and write episodes/<id>/timing.json.

Usage: python3 pipeline/voice.py episodes/<id>/episode.json
Needs ELEVENLABS_API_KEY (env) — or ~/.secrets/elevenlabs when run by hand.
Lines whose text and voice are unchanged since the last run are reused, so re-runs only pay for edits.
"""
import base64, hashlib, json, os, re, subprocess, sys, tempfile, urllib.request

ep_path = sys.argv[1]
ep_dir = os.path.dirname(ep_path)
ep = json.load(open(ep_path))
key = os.environ.get('ELEVENLABS_API_KEY') or open(os.path.expanduser('~/.secrets/elevenlabs')).read().strip()
audio_dir = os.path.join(ep_dir, 'audio')
os.makedirs(audio_dir, exist_ok=True)
timing_path = os.path.join(ep_dir, 'timing.json')
old = json.load(open(timing_path)) if os.path.exists(timing_path) else {'lines': {}}

MODEL = ep.get('voiceModel', 'eleven_v3')  # v3 acts the lines (pauses, chuckles); v2 kept for old episodes
STYLE = {'narrator': 0.35}
SPEED = {}
DING = re.compile(r'\bding\b[.,!?]*\s*', re.I)  # the narrator never says "ding": a chime plays in a gap instead
DING_GAP = 0.8  # seconds of silence left for each chime


def tts(voice_id, text, style):
    vs = {'stability': 0.5} if MODEL == 'eleven_v3' else {'stability': 0.45, 'similarity_boost': 0.8, 'style': style, 'use_speaker_boost': True, 'speed': SPEED.get(voice_id, 1.0)}
    body = json.dumps({'text': text, 'model_id': MODEL, 'voice_settings': vs}).encode()
    req = urllib.request.Request(f'https://api.elevenlabs.io/v1/text-to-speech/{voice_id}/with-timestamps', data=body,
                                 headers={'xi-api-key': key, 'Content-Type': 'application/json'})
    return json.load(urllib.request.urlopen(req, timeout=180))


def words_from(al):
    chars, st, en = al['characters'], al['character_start_times_seconds'], al['character_end_times_seconds']
    out, cur, s0 = [], '', None
    for c, s, e in zip(chars, st, en):
        if c.isspace():
            if cur:
                out.append({'w': cur, 's': round(s0, 3), 'e': round(prev_e, 3)})
            cur, s0 = '', None
            continue
        if s0 is None:
            s0 = s
        cur += c
        prev_e = e
    if cur:
        out.append({'w': cur, 's': round(s0, 3), 'e': round(prev_e, 3)})
    return out


lines = {}
chars_billed = 0
for line in ep['lines']:
    if not line['text'].strip():  # silent lines (e.g. chapter stings) have no audio
        continue
    n = str(line['n'])
    voice = line['voice'] if line['voice'] in ep['voices'] else 'narrator'
    vid = ep['voices'][voice]
    sig = hashlib.sha1(f"{vid}|{MODEL}|{line['text']}".encode()).hexdigest()[:12]
    path = os.path.join(audio_dir, f'line_{int(n):03d}.mp3')
    prev = old['lines'].get(n)
    if prev and prev.get('sig') == sig and os.path.exists(path):
        lines[n] = prev
        continue
    # split around every "ding": voice the pieces, leave a gap with a chime marker between them
    parts = DING.split(line['text'])
    ndings = len(parts) - 1
    tmp = tempfile.mkdtemp()
    pieces, words, t = [], [], 0.0
    for k, part in enumerate(parts):
        part = part.strip()
        if part:
            d = tts(vid, part, STYLE.get(voice, 0.45))
            seg = os.path.join(tmp, f'p{k}.mp3')
            open(seg, 'wb').write(base64.b64decode(d['audio_base64']))
            al = d['alignment']
            dur = al['character_end_times_seconds'][-1]
            words += [{**w, 's': round(w['s'] + t, 3), 'e': round(w['e'] + t, 3)} for w in words_from(al)]
            pieces.append(seg)
            t += dur
            chars_billed += len(part)
        if k < ndings:
            sil = os.path.join(tmp, f's{k}.mp3')
            subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'lavfi', '-i', 'anullsrc=r=44100:cl=mono', '-t', str(DING_GAP), '-q:a', '4', sil], check=True)
            words.append({'w': 'Ding.', 's': round(t + 0.05, 3), 'e': round(t + 0.6, 3), 'sfx': 'ding'})
            pieces.append(sil)
            t += DING_GAP
    if len(pieces) == 1:
        os.replace(pieces[0], path)
    else:
        lst = os.path.join(tmp, 'list.txt')
        open(lst, 'w').write(''.join(f"file '{q}'\n" for q in pieces))
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', lst, '-ar', '44100', '-ac', '1', '-b:a', '128k', path], check=True)
    lines[n] = {'file': path, 'dur': round(t, 3), 'words': words, 'sig': sig}
    print(f"line {n}: {lines[n]['dur']:.2f}s  {line['text'][:60]}", flush=True)

json.dump({'lines': lines}, open(timing_path, 'w'), indent=1)
total = sum(l['dur'] for l in lines.values())
print(f'voiced {len(lines)} lines, {total/60:.1f} min of speech, {chars_billed} characters billed this run')
