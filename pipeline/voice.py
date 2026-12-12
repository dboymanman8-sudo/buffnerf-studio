"""Voice every line of an episode with ElevenLabs and write episodes/<id>/timing.json.

Usage: python3 pipeline/voice.py episodes/<id>/episode.json
Needs ELEVENLABS_API_KEY (env) — or ~/.secrets/elevenlabs when run by hand.

Lines are voiced in long continuous takes (a run of lines by the same voice, up to CHUNK characters),
then cut into one file per line at the pauses between sentences. One take per scene keeps the energy
and pacing natural; voicing line by line makes every line restart and sounds choppy.

"Ding" is never spoken: it is removed from the text, and a silent gap with a chime marker is cut into
the audio at that spot (the timeline plays the chime there).

A take is reused while its text and voice are unchanged, so re-runs only pay for edited scenes.
"""
import base64, hashlib, json, os, re, subprocess, sys, urllib.request
import numpy as np

ep_path = sys.argv[1]
ep_dir = os.path.dirname(ep_path)
ep = json.load(open(ep_path))
key = os.environ.get('ELEVENLABS_API_KEY') or open(os.path.expanduser('~/.secrets/elevenlabs')).read().strip()
audio_dir = os.path.join(ep_dir, 'audio')
take_dir = os.path.join(audio_dir, 'takes')
os.makedirs(take_dir, exist_ok=True)
timing_path = os.path.join(ep_dir, 'timing.json')

MODEL = ep.get('voiceModel', 'eleven_v3')
SPEED = float(ep.get('voiceSpeed', 1.0))
CHUNK = 1100  # characters per take
SR = 44100
DING = re.compile(r'(?<!\bno )\bding\b[.,!?]*', re.I)
DING_GAP = 0.8  # seconds of silence per chime
FADE = int(0.008 * SR)


def tts(voice_id, text):
    vs = {'stability': 0.5} if MODEL == 'eleven_v3' else {'stability': 0.45, 'similarity_boost': 0.8, 'style': 0.35, 'use_speaker_boost': True}
    body = json.dumps({'text': text, 'model_id': MODEL, 'voice_settings': vs}).encode()
    req = urllib.request.Request(f'https://api.elevenlabs.io/v1/text-to-speech/{voice_id}/with-timestamps?output_format=mp3_44100_128', data=body,
                                 headers={'xi-api-key': key, 'Content-Type': 'application/json'})
    return json.load(urllib.request.urlopen(req, timeout=300))


def decode(path, tempo=1.0):
    af = ['-af', f'atempo={tempo}'] if tempo != 1.0 else []
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', path] + af + ['-f', 's16le', '-ac', '1', '-ar', str(SR), '-'], capture_output=True, check=True).stdout
    return np.frombuffer(raw, dtype=np.int16).astype(np.float32) / 32768


def encode(x, path):
    pcm = (np.clip(x, -1, 1) * 32767).astype(np.int16).tobytes()
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 's16le', '-ac', '1', '-ar', str(SR), '-i', '-', '-b:a', '160k', path], input=pcm, check=True)


def faded(x):
    x = x.copy()
    n = min(FADE, len(x) // 2)
    if n:
        x[:n] *= np.linspace(0, 1, n)
        x[-n:] *= np.linspace(1, 0, n)
    return x


def spoken(text):
    """Text with every 'ding' removed, plus the character offsets (in the cleaned text) where each one was."""
    pieces = [re.sub(r'\s+', ' ', p).strip() for p in DING.split(text)]
    clean, marks = '', []
    for i, p in enumerate(pieces):
        if p:
            clean = (clean + ' ' + p) if clean else p
        if i < len(pieces) - 1:
            marks.append(len(clean))
    return clean, marks


# ---- group lines into takes ----
lines_in = [l for l in ep['lines'] if l['text'].strip()]
takes, cur, cur_len = [], [], 0
for line in lines_in:
    voice = line['voice'] if line['voice'] in ep['voices'] else 'narrator'
    clean, _ = spoken(line['text'])
    if cur and (cur[-1][1] != voice or cur_len + len(clean) > CHUNK):
        takes.append(cur)
        cur, cur_len = [], 0
    cur.append((line, voice))
    cur_len += len(clean) + 1
if cur:
    takes.append(cur)

old = json.load(open(timing_path)) if os.path.exists(timing_path) else {'lines': {}}
lines_out, billed = {}, 0
for take in takes:
    voice = take[0][1]
    vid = ep['voices'][voice]
    parts = [spoken(l['text']) for l, _ in take]
    text, spans = '', []
    for clean, _ in parts:
        if clean:
            if text:
                text += ' '
            spans.append((len(text), len(text) + len(clean)))
            text += clean
        else:
            spans.append((len(text), len(text)))
    sig = hashlib.sha1(f'{vid}|{MODEL}|{text}'.encode()).hexdigest()[:12]
    tpath = os.path.join(take_dir, f'{sig}.mp3')
    apath = os.path.join(take_dir, f'{sig}.json')
    if text and not (os.path.exists(tpath) and os.path.exists(apath)):
        d = tts(vid, text)
        open(tpath, 'wb').write(base64.b64decode(d['audio_base64']))
        json.dump(d['alignment'], open(apath, 'w'))
        billed += len(text)
        print(f'take {sig}: {len(take)} lines, {len(text)} chars', flush=True)
    if text:
        al = json.load(open(apath))
        # narration pace: the episode's voiceSpeed time-stretches each take (pitch kept) and its timings with it
        st = [x / SPEED for x in al['character_start_times_seconds']]
        en = [x / SPEED for x in al['character_end_times_seconds']]
        audio = decode(tpath, SPEED)
    # cut points: halfway through the pause between one line's last character and the next line's first
    def t_start(c):
        return st[min(c, len(st) - 1)]

    def t_end(c):
        return en[max(0, min(c, len(en) - 1))]

    cuts = []
    for i, (a, b) in enumerate(spans):
        if a == b:
            cuts.append(None)
            continue
        prv = next((s for s in reversed(spans[:i]) if s[0] != s[1]), None)
        nxt = next((s for s in spans[i + 1:] if s[0] != s[1]), None)
        s0 = (t_end(prv[1] - 1) + t_start(a)) / 2 if prv else 0.0
        s1 = (t_end(b - 1) + t_start(nxt[0])) / 2 if nxt else len(audio) / SR
        cuts.append((s0, s1))

    for (line, _), (clean, marks), span, cut in zip(take, parts, spans, cuts):
        n = str(line['n'])
        path = os.path.join(audio_dir, f'line_{int(n):03d}.mp3')
        lsig = hashlib.sha1(f"{sig}|{line['text']}|{SPEED}".encode()).hexdigest()[:12]
        prev = old['lines'].get(n)
        if prev and prev.get('sig') == lsig and os.path.exists(path):
            lines_out[n] = prev
            continue
        if cut is None:  # a line that is only dings
            k = len(marks)
            seg = np.zeros(int((DING_GAP + 0.45 * (k - 1)) * SR), dtype=np.float32)
            words = [{'w': 'Ding.', 's': round(0.05 + i * 0.45, 3), 'e': round(0.5 + i * 0.45, 3), 'sfx': 'ding'} for i in range(k)]
        else:
            s0, s1 = cut
            seg = faded(audio[int(s0 * SR):int(s1 * SR)])
            a, b = span
            # words of this line, timed from the start of the cut
            words, w, ws, we, wc = [], '', None, None, None
            for ci in range(a, b):
                ch = text[ci]
                if ch.isspace():
                    if w:
                        words.append({'w': w, 's': round(ws - s0, 3), 'e': round(we - s0, 3), 'c': wc - a})
                    w, ws = '', None
                    continue
                if ws is None:
                    ws, wc = st[ci], ci
                w += ch
                we = en[ci]
            if w:
                words.append({'w': w, 's': round(ws - s0, 3), 'e': round(we - s0, 3), 'c': wc - a})
            # cut a silent gap into the audio at each ding, latest first so earlier offsets stay valid
            same = {}
            for mk in marks:
                same[mk] = same.get(mk, 0) + 1
            done = {}
            for mk in sorted(marks, reverse=True):
                done[mk] = done.get(mk, 0) + 1
                gap = DING_GAP if done[mk] == same[mk] else 0.45
                if mk >= len(clean):
                    at = len(seg) / SR
                elif mk == 0:
                    at = 0.0
                else:
                    nxtw = next((x for x in words if x['c'] >= mk), None)
                    prvw = [x for x in words if x['c'] < mk]
                    at = ((prvw[-1]['e'] if prvw else 0) + (nxtw['s'] if nxtw else len(seg) / SR)) / 2
                i0 = int(at * SR)
                seg = np.concatenate([seg[:i0], np.zeros(int(gap * SR), dtype=np.float32), seg[i0:]])
                for x in words:
                    if x['s'] >= at:
                        x['s'] = round(x['s'] + gap, 3)
                        x['e'] = round(x['e'] + gap, 3)
                words.append({'w': 'Ding.', 's': round(at + 0.05, 3), 'e': round(at + 0.6, 3), 'sfx': 'ding', 'c': mk})
            words.sort(key=lambda x: x['s'])
            for x in words:
                x.pop('c', None)
        encode(seg, path)
        lines_out[n] = {'file': path, 'dur': round(len(seg) / SR, 3), 'words': words, 'sig': lsig}
        print(f"line {n}: {lines_out[n]['dur']:.2f}s  {line['text'][:60]}", flush=True)

json.dump({'lines': lines_out}, open(timing_path, 'w'), indent=1)
total = sum(l['dur'] for l in lines_out.values())
print(f'voiced {len(lines_out)} lines in {len(takes)} takes, {total/60:.1f} min of speech, {billed} characters billed this run')
