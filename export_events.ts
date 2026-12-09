import {SHOTS, STARTS, SPINE, TOTAL} from './src/episode';
const ev: {t: string; f: number}[] = [];
SHOTS.forEach((s, i) => {
  const g = STARTS[i];
  if (s.kind !== 'scene') ev.push({t: 'whoosh', f: g});
  if (s.kind === 'title') ev.push({t: 'stamp', f: g + 40});
  if (s.kind === 'number') for (let f = 20; f <= 50; f += 3) ev.push({t: 'tick', f: g + f});
  if (s.kind === 'choice') [14, 36].forEach((f) => ev.push({t: 'pop', f: g + f}));
  if (s.kind === 'scene') {
    (s.words ?? []).forEach((w) => ev.push({t: 'pop', f: g + w.f}));
    if (s.intro) ev.push({t: 'whoosh', f: g + s.intro.f});
    if (s.location) ev.push({t: 'pop', f: g + 6});
    if (s.prompt) ev.push({t: 'pop', f: g + 20});
    if (s.crowdLooksAtHero) ev.push({t: 'gasp', f: g + 4});
  }
});
const bump = STARTS[3] + (SHOTS[3] as any).words[0].f;
ev.push({t: 'bump', f: bump});
SPINE.slice(1).forEach((e) => ev.push({t: 'shrink', f: e.f}));
const cafe = SHOTS.map((s, i) => ({s: STARTS[i], e: STARTS[i] + s.dur, scene: s.kind === 'scene'}));
console.log(JSON.stringify({total: TOTAL, starts: STARTS, ev, cafe}));
