"""Mix voice lines, sound effects, room tone and music for an episode, timed from its timeline.

Usage: python3 pipeline/mix.py episodes/<id> [long|short]
Writes episodes/<id>/build/mix-<tag>.wav at about -14 LUFS.
"""
import json, os, subprocess, sys

ep_dir, tag = sys.argv[1], (sys.argv[2] if len(sys.argv) > 2 else 'long')
tl = json.load(open(os.path.join(ep_dir, 'build', f'timeline-{tag}.json')))
FPS = tl['fps']
total = tl['total'] / FPS
# SFX sit well under the voice: they are seasoning, never louder than the narrator
VOL = {'pop': 0.25, 'whoosh': 0.25, 'shrink': 0.45, 'nerf': 0.35, 'buff': 0.25, 'bump': 0.45, 'gasp': 0.3, 'tick': 0.18, 'stamp': 0.35, 'ding': 0.55, 'ding2': 0.55, 'ding3': 0.6}

inputs, filters, voice, sfx = [], [], [], []
def add(p):
    inputs.extend(['-i', p]); return len(inputs) // 2 - 1

for l in tl['lines']:
    if not l.get('file'):
        continue
    k = add(l['file']); ms = int(l['voiceStart'] / FPS * 1000)
    filters.append(f'[{k}]aresample=48000,adelay={ms}|{ms},apad[v{k}]'); voice.append(f'[v{k}]')
for e in tl['sfx']:
    f = f"assets/sfx/{e['tag']}.mp3"
    if not os.path.exists(f):
        continue
    k = add(f); ms = int(e['f'] / FPS * 1000)
    filters.append(f"[{k}]aresample=48000,volume={VOL.get(e['tag'], 0.5)},adelay={ms}|{ms},apad[s{k}]"); sfx.append(f'[s{k}]')

parts = []
if voice:
    filters.append(''.join(voice) + f'amix=inputs={len(voice)}:normalize=0,atrim=0:{total:.3f},' + ('asplit=3[voice][key][key2]' if sfx else 'asplit=2[voice][key]')); parts.append('[voice]')
if sfx:
    filters.append(''.join(sfx) + f'amix=inputs={len(sfx)}:normalize=0,atrim=0:{total:.3f}[sfxraw]')
    if voice:  # duck effects whenever someone is talking, so they never cover a word
        filters.append('[sfxraw][key2]sidechaincompress=threshold=0.02:ratio=8:attack=5:release=250[sfx]')
    else:
        filters.append('[sfxraw]anull[sfx]')
    parts.append('[sfx]')
if tl['scenes']:
    k = add('assets/sfx/ambience.mp3')
    on = '+'.join(f"between(t,{s['s']/FPS:.3f},{s['e']/FPS:.3f})" for s in tl['scenes'])
    filters.append(f"[{k}]aresample=48000,aloop=loop=-1:size=2e9,atrim=0:{total:.3f},volume=0.14,volume='if({on},1,0)':eval=frame[amb]"); parts.append('[amb]')
bed = (tl['music'][0]['bed'] if tl['music'] else 'quirky')
mf = f'assets/music/{bed}.mp3'
if os.path.exists(mf):
    k = add(mf)
    filters.append(f"[{k}]aresample=48000,aloop=loop=-1:size=2e9,atrim=0:{total:.3f},afade=t=out:st={max(0,total-2):.3f}:d=2,volume=0.3[mus]")
    if voice:
        filters.append('[mus][key]sidechaincompress=threshold=0.03:ratio=6:attack=20:release=350[mducked]'); parts.append('[mducked]')
    else:
        parts.append('[mus]')
filters.append(''.join(parts) + f'amix=inputs={len(parts)}:normalize=0,atrim=0:{total:.3f},loudnorm=I=-14:TP=-1.5:LRA=11[out]')

out = os.path.join(ep_dir, 'build', f'mix-{tag}.wav')
subprocess.run(['ffmpeg', '-v', 'error', '-y'] + inputs + ['-filter_complex', ';'.join(filters), '-map', '[out]', '-ar', '48000', '-ac', '2', out], check=True)
print('mixed', out, f'{total:.1f}s,', len(voice), 'voice lines,', len(sfx), 'sfx')
