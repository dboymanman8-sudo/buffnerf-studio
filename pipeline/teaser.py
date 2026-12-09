"""Cut a vertical teaser Short out of a long episode, reusing its voiced lines.

Usage: python3 pipeline/teaser.py episodes/<long-id> <tag> <first_line> <last_line> ["Hook title line 1|line 2"]

Writes episodes/<long-id>-<tag>/episode.json (+ timing.json and audio copied from the long episode).
The teaser opens on a title card, plays the chosen lines, and ends on a "FULL EPISODE" card with
one new voiced line pointing to the full video. Only that last line is billed when voice.py runs.
"""
import json, os, shutil, sys, hashlib

src, tag, a, b = sys.argv[1].rstrip('/'), sys.argv[2], int(sys.argv[3]), int(sys.argv[4])
hook = sys.argv[5].split('|') if len(sys.argv) > 5 else None
ep = json.load(open(os.path.join(src, 'episode.json')))
timing = json.load(open(os.path.join(src, 'timing.json')))
dst = f'{src}-{tag}'
os.makedirs(os.path.join(dst, 'audio'), exist_ok=True)

picked = [l for l in ep['lines'] if a <= l['n'] <= b and not any(s['kind'] in ('chapter', 'series') for s in l['shots'])]
lines, tlines = [], {}
for l in picked:
    n = len(lines) + 1
    nl = json.loads(json.dumps(l))
    nl['n'] = n
    if hook and n == 1:  # put the hook title over the first line
        nl['shots'] = [{'kind': 'title', 'lines': hook, 'stamp': 'IN PRISON'}] + nl['shots']
        nl['shots'][1]['at'] = {'cue': nl['text'].split()[min(7, len(nl['text'].split()) - 1)].strip('.,?!').lower()}
        nl.setdefault('cues', {})[nl['shots'][1]['at']['cue']] = {'word': nl['shots'][1]['at']['cue']}
    lines.append(nl)
    old = timing['lines'][str(l['n'])]
    path = os.path.join(dst, 'audio', f'line_{n:03d}.mp3')
    shutil.copy(old['file'], path)
    tlines[str(n)] = {**old, 'file': path}

end = {'n': len(lines) + 1, 'voice': 'narrator', 'text': 'Want to see how it ends? Full episode. Tap the link below.',
       'shots': [{'kind': 'stamp', 'text': 'FULL EPISODE ↓', 'sub': 'TAP THE LINK BELOW', 'bg': '#1B1F3B'}]}
lines.append(end)

# carry the HUD meters over: start each meter where the long episode had it when the teaser begins
spine = json.loads(json.dumps(ep['spine']))
for l in ep['lines']:
    if l['n'] >= a: break
    for k, v in (l.get('spine') or {}).items():
        for sd in spine:
            if sd['key'] == k: sd['start'] = v['value'] if isinstance(v, dict) else v
# keep an already-voiced end line so re-runs don't pay for it again
old_t = os.path.join(dst, 'timing.json')
if os.path.exists(old_t):
    prev = json.load(open(old_t))['lines'].get(str(end['n']))
    if prev and os.path.exists(prev['file']) and prev.get('sig') == hashlib.sha1(f"{ep['voices']['narrator']}|{end['text']}".encode()).hexdigest()[:12]:
        tlines[str(end['n'])] = prev
short = {**ep, 'id': os.path.basename(dst), 'format': 'short', 'lines': lines, 'teaserOf': ep['id'], 'spine': spine}
json.dump(short, open(os.path.join(dst, 'episode.json'), 'w'), indent=1)
json.dump({'lines': tlines}, open(os.path.join(dst, 'timing.json'), 'w'), indent=1)
print(f'{dst}: {len(lines)} lines ({len(picked)} reused + 1 new)')
