"""Mix voice, SFX, ambience and music into one track timed to the episode."""
import json, subprocess

FPS = 30
ev = json.load(open('out/events.json'))
timing = json.load(open('src/timing.json'))
total = ev['total'] / FPS
starts = ev['starts']
VOL = {'pop': 0.45, 'whoosh': 0.5, 'shrink': 0.9, 'bump': 0.9, 'gasp': 0.55, 'tick': 0.3, 'stamp': 0.7}

inputs, filters, voice_labels, sfx_labels = [], [], [], []
n = 0
def add(path):
    global n
    inputs.extend(['-i', path]); n += 1; return n - 1

for i, sh in enumerate(timing['shots']):
    for seg in sh['segments']:
        k = add(seg['file'])
        ms = int((starts[i] + seg['startFrame']) / FPS * 1000)
        filters.append(f'[{k}]aresample=48000,adelay={ms}|{ms},apad[v{k}]')
        voice_labels.append(f'[v{k}]')
for e in ev['ev']:
    k = add(f"audio/sfx/{e['t']}.mp3")
    ms = int(e['f'] / FPS * 1000)
    filters.append(f"[{k}]aresample=48000,volume={VOL[e['t']]},adelay={ms}|{ms},apad[s{k}]")
    sfx_labels.append(f'[s{k}]')

# ambience only under 3D scene shots
amb = add('audio/sfx/ambience.mp3')
on = '+'.join(f"between(t,{c['s']/FPS:.3f},{c['e']/FPS:.3f})" for c in ev['cafe'] if c['scene'])
filters.append(f"[{amb}]aresample=48000,aloop=loop=-1:size=2e9,atrim=0:{total:.3f},volume=0.16,volume='if({on},1,0)':eval=frame[amb]")
mus = add('audio/music.mp3')
filters.append(f"[{mus}]aresample=48000,atrim=0:{total:.3f},afade=t=out:st={total-2:.3f}:d=2,volume=0.32[mus]")

nv = len(voice_labels)
filters.append(''.join(voice_labels) + f'amix=inputs={nv}:normalize=0,atrim=0:{total:.3f},asplit=2[voice][key]')
filters.append('[mus][key]sidechaincompress=threshold=0.03:ratio=6:attack=20:release=350[mducked]')
filters.append(''.join(sfx_labels) + f'amix=inputs={len(sfx_labels)}:normalize=0,atrim=0:{total:.3f}[sfx]')
filters.append(f'[voice][sfx][amb][mducked]amix=inputs=4:normalize=0,atrim=0:{total:.3f},loudnorm=I=-14:TP=-1.5:LRA=11[out]')

cmd = ['ffmpeg', '-v', 'error', '-y'] + inputs + ['-filter_complex', ';'.join(filters), '-map', '[out]', '-ar', '48000', '-ac', '2', 'out/mix.wav']
subprocess.run(cmd, check=True)
print('mixed', round(total, 2), 's,', nv, 'voice clips,', len(sfx_labels), 'sfx')
