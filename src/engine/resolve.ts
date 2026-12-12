// Turns an Episode + voice Timing into a frame-exact Timeline. Pure functions: used by the renderer and by the mixer.
import type {At, CamPreset, CastRef, Episode, Line, SceneShot, Shot, Timing} from './schema';
import {SETS} from './sets';

export const FPS = 30;
const LEAD = 3; // frames of picture before the voice starts in each line
const TAIL = 5; // frames after the voice ends

export type V3 = [number, number, number];
export type CamMove = {from: {pos: V3; target: V3}; to: {pos: V3; target: V3}; fov: number};

export type TShot = {start: number; dur: number; lineIdx: number; lineStart: number; lineDur: number; shot: Shot; cam?: CamMove};
export type Timeline = {
  fps: number;
  total: number;
  width: number;
  height: number;
  shots: TShot[];
  lines: {start: number; dur: number; voiceStart: number; file?: string; text: string; voice: string}[];
  spine: {f: number; key: string; value: number}[];
  sfx: {f: number; tag: string}[];
  scenes: {s: number; e: number; ambience: string}[];
  music: {f: number; bed: string}[];
};

const norm = (w: string) => w.toLowerCase().replace(/[^a-z0-9']/g, '');

const lineWords = (line: Line, timing?: Timing) => {
  const t = timing?.lines[String(line.n)];
  if (t) return {dur: t.dur, words: t.words, file: t.file};
  // Fallback before the voice exists: estimate 2.6 words per second
  const ws = line.text.split(/\s+/).filter(Boolean);
  const dur = Math.max(1.2, ws.length / 2.6);
  return {dur, words: ws.map((w, i) => ({w, s: (i / ws.length) * dur, e: ((i + 1) / ws.length) * dur})), file: undefined};
};

export const atFrame = (at: At | undefined, line: Line, words: {w: string; s: number}[], lineDur: number, dflt = 0): number => {
  if (at === undefined) return dflt;
  if (at === 'start') return 0;
  if (at === 'end') return lineDur - 1;
  if (typeof at === 'number') return at;
  const c = line.cues?.[at.cue];
  if (!c) return dflt;
  const target = norm(c.word);
  const hits = words.filter((w) => norm(w.w).startsWith(target));
  const hit = hits[c.nth ?? 0] ?? hits[0];
  return hit ? Math.round(LEAD + hit.s * FPS) + (at.offset ?? 0) : dflt;
};

// ---------- cast positions ----------
export const castPos = (c: CastRef, setKey: string): {x: number; z: number; face: number; y: number} => {
  const set = SETS[setKey];
  const m = c.mark ? set?.marks[c.mark] : undefined;
  const [x, z] = c.pos ?? m?.pos ?? [0, 0];
  return {x, z, face: m?.face ?? 0, y: m?.y ?? 0};
};

const faceAngle = (c: CastRef, shot: SceneShot, x: number, z: number, dflt: number, camPos?: V3) => {
  if (c.face === undefined) return dflt;
  if (typeof c.face === 'number') return c.face;
  if (c.face === 'camera') return camPos ? Math.atan2(camPos[0] - x, camPos[2] - z) : 0.4;
  const other = shot.cast.find((o) => o.id === c.face);
  if (!other) return dflt;
  const p = castPos(other, shot.set);
  return Math.atan2(p.x - x, p.z - z);
};

// ---------- camera presets ----------
const rot = (a: number, d: number): [number, number] => [Math.sin(a) * d, Math.cos(a) * d];

let SOFT = false;
export const presetCam = (shot: SceneShot, preset: CamPreset, vertical: boolean, scaleOf: (id: string) => number): CamMove => {
  const set = SETS[shot.set];
  const fov = vertical ? 52 : 38;
  if (preset === 'wide' || !shot.subject) {
    const w = set.wide;
    const pull = (k: number): V3 => [w.target[0] + (w.pos[0] - w.target[0]) * k, w.target[1] + (w.pos[1] - w.target[1]) * k, w.target[2] + (w.pos[2] - w.target[2]) * k];
    return {from: {pos: pull(vertical ? 1.25 : 1.06), target: w.target}, to: {pos: pull(vertical ? 1.18 : 1.0), target: w.target}, fov: vertical ? 58 : 42};
  }
  const subj = shot.cast.find((c) => c.id === shot.subject)!;
  const p = castPos(subj, shot.set);
  const s = scaleOf(subj.id);
  const head = (SOFT ? 1.47 : 1.58) * s + p.y;
  // Camera sits in front of the subject's face (subject is turned toward it by the renderer when face === 'camera')
  // Subject facing another character → 3/4 view of their face; facing 'camera' → camera picks a flattering angle off the mark.
  const towardOther = typeof subj.face === 'string' && subj.face !== 'camera' ? faceAngle(subj, shot, p.x, p.z, p.face) : undefined;
  const baseFace = typeof subj.face === 'number' ? subj.face : towardOther !== undefined ? towardOther + 0.75 : Math.abs(p.face) > 2.5 ? 0.5 : p.face + 0.35;
  if (preset === 'ots' && shot.over) {
    const o = shot.cast.find((c) => c.id === shot.over)!;
    const op = castPos(o, shot.set);
    const toSubj = Math.atan2(p.x - op.x, p.z - op.z);
    const [bx, bz] = rot(toSubj, -1.7);
    const [sx, sz] = rot(toSubj + Math.PI / 2, 0.85);
    const oh = 1.62 * scaleOf(o.id);
    const pos: V3 = [op.x + bx + sx, oh + 0.35, op.z + bz + sz];
    const tgt: V3 = [p.x, head - 0.1, p.z];
    const pos2: V3 = [pos[0] + (tgt[0] - pos[0]) * 0.06, pos[1], pos[2] + (tgt[2] - pos[2]) * 0.06];
    return {from: {pos, target: tgt}, to: {pos: pos2, target: tgt}, fov};
  }
  if (['down', 'bench', 'benchFail', 'pushup'].includes(subj.pose ?? '') && preset !== 'high') preset = 'high'; // lying down: look down at them
  const spec = {close: SOFT ? {d: 2.1, y: head + 0.02, ty: head - 0.22} : {d: 2.7, y: head + 0.05, ty: head - 0.12}, medium: {d: 4.2, y: 1.6, ty: 1.0 * s + 0.15}, low: {d: 2.7, y: 0.55, ty: head}, high: {d: 3.0, y: 3.3, ty: 0.9 * s}}[preset as 'close' | 'medium' | 'low' | 'high'];
  const d = (vertical ? spec.d * 1.25 : spec.d) * Math.max(0.75, s);
  const [dx, dz] = rot(baseFace, d);
  const [dx2, dz2] = rot(baseFace, d * 0.84); // a steady push-in keeps every shot alive
  return {
    from: {pos: [p.x + dx, spec.y + (preset === 'close' ? 0 : p.y), p.z + dz], target: [p.x, spec.ty + (preset === 'close' ? 0 : p.y), p.z]},
    to: {pos: [p.x + dx2, spec.y + (preset === 'close' ? 0 : p.y), p.z + dz2], target: [p.x, spec.ty + (preset === 'close' ? 0 : p.y), p.z]},
    fov,
  };
};

// ---------- main ----------
export const resolve = (ep: Episode, timing?: Timing): Timeline => {
  const vertical = ep.format === 'short';
  SOFT = ep.style === 'soft';
  const tl: Timeline = {fps: FPS, total: 0, width: vertical ? 1080 : 1920, height: vertical ? 1920 : 1080, shots: [], lines: [], spine: [], sfx: [], scenes: [], music: []};
  const spineNow: Record<string, number> = Object.fromEntries(ep.spine.map((s) => [s.key, s.start]));
  ep.spine.forEach((s) => tl.spine.push({f: 0, key: s.key, value: s.start}));
  if (ep.music) tl.music.push({f: 0, bed: ep.music});
  let t = 0;
  ep.lines.forEach((line, li) => {
    const {dur, words, file} = lineWords(line, timing);
    const lineDur = Math.max(Math.round((line.minSeconds ?? 0) * FPS), LEAD + Math.ceil(dur * FPS) + TAIL);
    tl.lines.push({start: t, dur: lineDur, voiceStart: t + LEAD, file, text: line.text, voice: line.voice});
    if (line.music) tl.music.push({f: t, bed: line.music});
    // spine changes
    for (const [key, v] of Object.entries(line.spine ?? {})) {
      const value = typeof v === 'number' ? v : v.value;
      const at = typeof v === 'number' ? 0 : atFrame(v.at, line, words, lineDur);
      const prev = spineNow[key];
      spineNow[key] = value;
      tl.spine.push({f: t + at, key, value});
      if (prev !== undefined && prev !== value) tl.sfx.push({f: t + at, tag: value < prev ? 'nerf' : 'buff'});
    }
    // shots
    const n = line.shots.length;
    const starts = line.shots.map((s, i) => atFrame(s.at, line, words, lineDur, Math.round((i * lineDur) / n)));
    line.shots.forEach((shot, i) => {
      const s0 = starts[i];
      const s1 = i + 1 < n ? starts[i + 1] : lineDur;
      // Coverage: a scene held longer than ~4.5s is cut into ~3s pieces at word starts, alternating framings, so the
      // picture never sits still for long. Overlays keep their original timing (they don't re-pop on each cut).
      if (shot.kind === 'scene' && !(shot as any).hold && s1 - s0 > 135 && shot.cast.length && !shot.cast.some((c) => c.walkTo || c.act) && !(shot.props ?? []).some((p) => p.move)) {
        const cuts: number[] = [s0];
        const wordStarts = words.map((w) => Math.round(LEAD + w.s * FPS)).filter((x) => x > s0 + 60 && x < s1 - 60);
        let last = s0;
        for (const ws of wordStarts) if (ws - last >= 84) { cuts.push(ws); last = ws; }
        if (cuts.length > 1) {
          const fix = (o: any) => (o && o.at === undefined ? {...o, at: s0} : o);
          const subjId = shot.subject ?? line.talker ?? (shot.cast.find((c) => c.id.startsWith('you')) ?? shot.cast[0]).id;
          const orig = typeof shot.cam === 'string' ? shot.cam : 'wide';
          const cycle: any[] = orig === 'close' ? ['medium', 'close'] : orig === 'medium' ? ['close', 'medium'] : ['medium', 'close'];
          cuts.forEach((c0, k) => {
            const c1 = k + 1 < cuts.length ? cuts[k + 1] : s1;
            const piece: any = k === 0 ? shot : {
              ...shot, cam: cycle[(k - 1) % cycle.length], subject: subjId, location: undefined, intro: undefined, prompt: undefined,
              phone: fix(shot.phone), grid: fix(shot.grid), wheel: fix((shot as any).wheel), zoom: fix(shot.zoom), bubble: fix(shot.bubble), stamp: fix(shot.stamp),
              tags: shot.tags?.map(fix), words: shot.words?.map(fix),
            };
            const pts: TShot = {start: t + c0, dur: Math.max(1, c1 - c0), lineIdx: li, lineStart: t, lineDur, shot: piece};
            const scaleOf = (id: string) => (ep.cast[id]?.scale ?? 1);
            pts.cam = typeof piece.cam === 'string' ? presetCam(piece, piece.cam, vertical, scaleOf) : {from: piece.cam.from, to: piece.cam.to ?? piece.cam.from, fov: piece.cam.fov ?? (vertical ? 52 : 40)};
            tl.scenes.push({s: pts.start, e: pts.start + pts.dur, ambience: SETS[shot.set]?.ambience ?? 'ambience'});
            if (k === 0) (shot.words ?? []).forEach((w) => tl.sfx.push({f: t + atFrame(w.at, line, words, lineDur), tag: 'pop'}));
            tl.shots.push(pts);
          });
          return;
        }
      }
      const ts: TShot = {start: t + s0, dur: Math.max(1, s1 - s0), lineIdx: li, lineStart: t, lineDur, shot};
      if (shot.kind === 'scene') {
        const scaleOf = (id: string) => {
          const c = shot.cast.find((x) => x.id === id);
          return (c?.scaleSpine ? (spineNow[c.scaleSpine] ?? c.scaleBase ?? 1) / (c.scaleBase ?? 1) : 1) * (ep.cast[id]?.scale ?? 1);
        };
        ts.cam = typeof shot.cam === 'string' ? presetCam(shot, shot.cam, vertical, scaleOf) : {from: shot.cam.from, to: shot.cam.to ?? shot.cam.from, fov: shot.cam.fov ?? (vertical ? 52 : 40)};
        tl.scenes.push({s: ts.start, e: ts.start + ts.dur, ambience: SETS[shot.set]?.ambience ?? 'ambience'});
        (shot.words ?? []).forEach((w) => tl.sfx.push({f: t + atFrame(w.at, line, words, lineDur), tag: 'pop'}));
        if (shot.intro) tl.sfx.push({f: ts.start + 10, tag: 'whoosh'});
        if (shot.prompt) tl.sfx.push({f: ts.start + 20, tag: 'pop'});
        if (shot.crowd && shot.crowd.lookAt) tl.sfx.push({f: ts.start + 4, tag: 'gasp'});
      } else {
        tl.sfx.push({f: ts.start, tag: 'whoosh'});
        if (shot.kind === 'title' && shot.stamp) tl.sfx.push({f: ts.start + 40, tag: 'stamp'});
        if (shot.kind === 'number') for (let k = 20; k <= 50; k += 3) tl.sfx.push({f: ts.start + k, tag: 'tick'});
        if (shot.kind === 'choice') [14, 36].forEach((k) => tl.sfx.push({f: ts.start + k, tag: 'pop'}));
        if (shot.kind === 'stamp') tl.sfx.push({f: ts.start + 8, tag: 'stamp'});
      }
      tl.shots.push(ts);
    });
    (line.sfx ?? []).forEach((x) => tl.sfx.push({f: t + atFrame(x.at, line, words, lineDur), tag: x.tag}));
    // chimes left in the narration by the voice step ("ding" is never spoken)
    (words as {w: string; s: number; sfx?: string}[]).forEach((w) => w.sfx && tl.sfx.push({f: t + Math.round(LEAD + w.s * FPS), tag: w.sfx}));
    t += lineDur;
  });
  tl.total = t;
  // a quick run of chimes climbs in pitch: ding, ding2, ding3
  const run = tl.sfx.filter((x) => x.tag === 'ding').sort((a, b) => a.f - b.f);
  run.forEach((x, i) => { if (i && x.f - run[i - 1].f < 30) { const k = Math.min(3, (run[i - 1].tag === 'ding' ? 1 : +run[i - 1].tag.slice(4)) + 1); x.tag = 'ding' + k; } });
  const dings = run.map((x) => x.f);
  tl.sfx = tl.sfx.filter((x) => !(x.tag === 'buff' && dings.some((d) => Math.abs(d - x.f) < 8)));
  tl.sfx.sort((a, b) => a.f - b.f);
  return tl;
};

/** Value of a spine key at a global frame, with a short animated transition and a flash amount 0..1 */
export const spineAt = (tl: Timeline, key: string, g: number) => {
  const ev = tl.spine.filter((e) => e.key === key);
  let i = 0;
  while (i + 1 < ev.length && ev[i + 1].f <= g) i++;
  const cur = ev[i];
  const prev = ev[Math.max(0, i - 1)];
  if (!cur) return {value: 0, flash: 0};
  const k = Math.min(1, Math.max(0, (g - cur.f) / 12));
  const ease = 1 + 2.2 * Math.pow(k - 1, 3) + 1.2 * Math.pow(k - 1, 2);
  const value = i === 0 ? cur.value : prev.value + (cur.value - prev.value) * ease;
  return {value, flash: i === 0 ? 0 : Math.max(0, 1 - (g - cur.f) / 12)};
};
