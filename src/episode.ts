// Pilot episode, written as data. The renderer never changes per episode; only this file does.
import type {Look, Mood, Pose} from './rig/Character';
import timing from './timing.json';

export const FPS = 30;

export const LOOKS: Record<string, Look> = {
  you: {shirt: '#FFD23F', hoodie: true, pants: '#2b2f45', tuft: true, sparkle: true, chestLogo: true, shoes: '#FF5A5F'},
  bea: {shirt: '#ffffff', apron: '#ff5c8a', buns: '#6b3e26', glasses: true, pants: '#2f2f3a'},
  bumper: {shirt: '#3fae6a', cap: '#e84a3c', pants: '#46506b'},
  c1: {shirt: '#5b7cfa', pants: '#2b2f45'},
  c2: {shirt: '#ff8a3d', buns: '#2a1a12', pants: '#2b2f45'},
  c3: {shirt: '#9b59d0', cap: '#222222', pants: '#2b2f45'},
  c4: {shirt: '#e84a3c', pants: '#2b2f45'},
  c5: {shirt: '#26b5a8', glasses: true, pants: '#2b2f45'},
  c6: {shirt: '#f2f2f2', cap: '#2f6fe4', pants: '#2b2f45'},
  c7: {shirt: '#ffcf4a', buns: '#8a5a3c', pants: '#2b2f45'},
  c8: {shirt: '#7a8794', glasses: true, pants: '#2b2f45'},
};

// Customers seated around the tables: [tableIndex, angle around table]
export const CROWD: {id: string; table: number; angle: number; prop?: 'cup' | 'phone'}[] = [
  {id: 'c1', table: 0, angle: 0.6},
  {id: 'c2', table: 0, angle: -2.2},
  {id: 'c3', table: 1, angle: 1.9, prop: 'phone'},
  {id: 'c4', table: 2, angle: 0.3, prop: 'cup'},
  {id: 'c5', table: 2, angle: 2.8},
  {id: 'c6', table: 3, angle: -0.6},
  {id: 'c7', table: 3, angle: 2.4, prop: 'cup'},
  {id: 'c8', table: 4, angle: 1.2},
];

export type Cam = {pos: [number, number, number]; target: [number, number, number]};
export type CastEntry = {
  id: string;
  pos: [number, number];
  to?: [number, number]; // walk from pos to `to` over [walk[0], walk[1]] frames
  walk?: [number, number];
  rotY?: number; // omitted while walking = faces the walk direction
  pose?: Pose;
  mood?: Mood;
  moods?: [number, Mood][]; // mood changes at shot-local frames
  gaze?: [number, number];
  prop?: 'cup' | 'phone' | null;
  hero?: boolean; // scaled by the HEIGHT spine
};
export type Word = {f: number; text: string; x: number; y: number; color: string; rot?: number; size?: number};

export type SceneShot = {
  kind: 'scene';
  dur: number;
  caption: string;
  cam: {from: Cam; to: Cam; fov?: number};
  cast: CastEntry[];
  crowdMood?: Mood;
  crowdLooksAtHero?: boolean;
  words?: Word[];
  intro?: {f: number; name: string; role: string; trait: string; stat: string; score: number};
  location?: string;
  prompt?: string;
};
export type CardShot =
  | {kind: 'title'; dur: number; caption: string; lines: [string, string]; stamp: string}
  | {kind: 'number'; dur: number; caption: string; label: string; from: number; to: number; unit: string; sub: string; bg: string}
  | {kind: 'choice'; dur: number; caption: string; a: [string, string]; b: [string, string]};
export type Shot = SceneShot | CardShot;

const HERO_SPOT: [number, number] = [-1.8, -2.4];
const COUNTER_SPOT: [number, number] = [-2.6, -2.85];

export const SHOTS: Shot[] = [
  {kind: 'title', dur: 105, caption: 'You wake up with one new rule.', lines: ['WHAT IF EVERY “SORRY”', 'MADE YOU 10% SHORTER?'], stamp: 'NO TAKE-BACKS'},
  {
    kind: 'scene', dur: 120, caption: 'Every time you say sorry… you lose ten percent of your height.',
    location: 'CORNER CAFÉ · 8:02 AM',
    cam: {from: {pos: [6.8, 3.7, 7.2], target: [-1, 1, -2]}, to: {pos: [6.0, 3.4, 6.3], target: [-1.2, 1, -2.2]}},
    cast: [
      {id: 'you', hero: true, pos: [3.6, 2.2], to: HERO_SPOT, walk: [0, 100], pose: 'walk', mood: 'happy', moods: [[100, 'smug']]},
      {id: 'bea', pos: [-3.5, -4.5], rotY: 0.3, pose: 'stand', mood: 'happy'},
    ],
    words: [{f: 40, text: 'NEW RULE.', x: 30, y: 62, color: '#ffd23f', rot: -6}],
  },
  {
    kind: 'scene', dur: 95, caption: 'Easy. You’ll just never say it.',
    cam: {from: {pos: [-0.55, 1.7, 0.15], target: [-1.8, 1.45, -2.4]}, to: {pos: [-0.75, 1.7, -0.25], target: [-1.8, 1.48, -2.4]}, fov: 36},
    cast: [{id: 'you', hero: true, pos: HERO_SPOT, rotY: 0.45, pose: 'stand', mood: 'smug', gaze: [0.5, 0]}],
    words: [{f: 35, text: 'EASY.', x: 72, y: 30, color: '#47e1d0', rot: 5}],
  },
  {
    kind: 'scene', dur: 100, caption: 'Then someone walks straight into you.',
    cam: {from: {pos: [-1.2, 1.8, 2.2], target: [-1.3, 1.1, -2.4]}, to: {pos: [-1.25, 1.75, 1.7], target: [-1.35, 1.1, -2.4]}, fov: 40},
    cast: [
      {id: 'you', hero: true, pos: HERO_SPOT, rotY: 0.2, pose: 'stand', mood: 'smug', moods: [[58, 'shocked']]},
      {id: 'bumper', pos: [2.6, -2.7], to: [-0.95, -2.5], walk: [0, 58], pose: 'walk', mood: 'neutral', moods: [[58, 'shocked']], prop: 'phone'},
    ],
    words: [{f: 58, text: 'BUMP.', x: 62, y: 30, color: '#ff4fa3', rot: -8}],
  },
  {
    kind: 'scene', dur: 90, caption: '“Sorry!”',
    cam: {from: {pos: [-1.05, 1.72, -0.55], target: [-1.8, 1.55, -2.4]}, to: {pos: [-1.1, 1.7, -0.7], target: [-1.8, 1.5, -2.4]}, fov: 34},
    cast: [{id: 'you', hero: true, pos: HERO_SPOT, rotY: 0.35, pose: 'armsUp', mood: 'shocked', moods: [[46, 'worried']], gaze: [0.3, 0.2]}],
    words: [
      {f: 24, text: 'SORRY!', x: 68, y: 28, color: '#ffd23f', rot: -5, size: 150},
      {f: 44, text: '−10%', x: 26, y: 70, color: '#ff4b4b', rot: 6},
    ],
  },
  {kind: 'number', dur: 105, caption: 'It wasn’t even your fault. And just like that, you’re 158 cm.', label: 'ONE SORRY LATER', from: 175, to: 158, unit: 'CM', sub: 'YOUR HEIGHT', bg: '#1f4d3a'},
  {
    kind: 'scene', dur: 130, caption: 'This is Bea. She has never spelled a name right in her life.',
    cam: {from: {pos: [-4.2, 2.15, -0.9], target: [-3.75, 1.45, -4.5]}, to: {pos: [-4.15, 2.1, -1.3], target: [-3.75, 1.5, -4.5]}, fov: 38},
    cast: [{id: 'bea', pos: [-3.5, -4.5], rotY: 0.1, pose: 'holdUp', mood: 'happy', prop: 'cup', gaze: [0.2, -0.2]}],
    intro: {f: 12, name: 'BEA', role: 'BARISTA', trait: 'SPELLS NAMES WRONG', stat: 'FOAM ART', score: 10},
  },
  {
    kind: 'scene', dur: 110, caption: '“Large oat latte for… Krevin?” You open your mouth to correct her…',
    cam: {from: {pos: [0.25, 1.75, -0.9], target: [-3.3, 1.4, -4.5]}, to: {pos: [0.05, 1.72, -1.25], target: [-3.3, 1.42, -4.5]}, fov: 38},
    cast: [
      {id: 'you', hero: true, pos: COUNTER_SPOT, rotY: Math.PI + 0.15, pose: 'stand', mood: 'worried'},
      {id: 'bea', pos: [-3.5, -4.5], rotY: 0.2, pose: 'holdUp', mood: 'happy', prop: 'cup', gaze: [0.3, -0.5]},
    ],
    words: [{f: 30, text: 'KREVIN?', x: 28, y: 24, color: '#47e1d0', rot: -6}],
  },
  {
    kind: 'scene', dur: 120, caption: '“Sorry, sorry, I think that’s… sorry.”',
    cam: {from: {pos: [-0.55, 1.45, -1.3], target: [-2.6, 1.0, -3.3]}, to: {pos: [-0.75, 1.35, -1.6], target: [-2.6, 0.95, -3.3]}, fov: 40},
    cast: [
      {id: 'you', hero: true, pos: COUNTER_SPOT, rotY: -2.5, pose: 'shrug', mood: 'worried', moods: [[75, 'shocked']]},
      {id: 'bea', pos: [-3.5, -4.5], rotY: 0.35, pose: 'holdUp', mood: 'happy', prop: 'cup', moods: [[45, 'shocked']], gaze: [0.4, -0.6]},
    ],
    words: [
      {f: 18, text: 'SORRY.', x: 72, y: 22, color: '#ffd23f', rot: -6},
      {f: 43, text: 'SORRY.', x: 76, y: 42, color: '#ff4fa3', rot: 5},
      {f: 68, text: 'SORRY.', x: 70, y: 62, color: '#47e1d0', rot: -4},
    ],
  },
  {
    kind: 'scene', dur: 110, caption: 'Now the whole café is staring at you.',
    cam: {from: {pos: [2.2, 4.6, 2.6], target: [-2.4, 0.6, -2.9]}, to: {pos: [1.8, 4.3, 2.1], target: [-2.4, 0.6, -2.9]}, fov: 42},
    crowdMood: 'shocked', crowdLooksAtHero: true,
    cast: [
      {id: 'you', hero: true, pos: COUNTER_SPOT, rotY: 0.9, pose: 'stand', mood: 'worried', gaze: [0.6, 0]},
      {id: 'bea', pos: [-3.5, -4.5], rotY: 0.6, pose: 'holdUp', mood: 'shocked', prop: 'cup'},
      {id: 'bumper', pos: [0.2, -1.2], rotY: -2.0, pose: 'stand', mood: 'shocked', prop: 'phone'},
    ],
    words: [{f: 14, text: 'WHAT?!', x: 64, y: 30, color: '#ffd23f', rot: 6, size: 140}],
  },
  {kind: 'choice', dur: 150, caption: 'So. Do you apologize to every single person in this room… or never say sorry again?', a: ['APOLOGIZE TO THE WHOLE CAFÉ', '10 PEOPLE · 10% EACH'], b: ['NEVER SAY SORRY AGAIN', 'NOT ONCE. EVER.']},
  {
    kind: 'scene', dur: 120, caption: 'What would you do? Tell me in the comments.',
    cam: {from: {pos: [-1.95, 2.05, -1.1], target: [-2.6, 0.75, -2.9]}, to: {pos: [-2.05, 1.95, -1.35], target: [-2.6, 0.78, -2.9]}, fov: 38},
    cast: [{id: 'you', hero: true, pos: COUNTER_SPOT, rotY: 0.4, pose: 'stand', mood: 'worried', gaze: [0.2, 0.9]}],
    prompt: 'WHAT WOULD YOU DO? COMMENT ↓',
  },
];


// ---- Retime to the voice: shot lengths and cue frames come from timing.json ----
const T = (timing as any).shots as {dur: number; cues: Record<string, number>}[];
SHOTS.forEach((s, i) => { if (T[i]) s.dur = T[i].dur; });
const cue = (i: number, k: string) => T[i].cues[k];
{
  const s3 = SHOTS[3] as SceneShot, b = cue(3, 'bump');
  s3.cast[0].moods = [[b, 'shocked']];
  s3.cast[1].walk = [0, b]; s3.cast[1].moods = [[b, 'shocked']];
  s3.words![0].f = b;
  const s4 = SHOTS[4] as SceneShot, s0 = cue(4, 'sorry0');
  s4.words![0].f = s0; s4.words![1].f = s0 + 20; s4.cast[0].moods = [[s0 + 22, 'worried']];
  (SHOTS[7] as SceneShot).words![0].f = cue(7, 'krevin');
  const s8 = SHOTS[8] as SceneShot;
  ['sorry1', 'sorry2', 'sorry3'].forEach((k, j) => (s8.words![j].f = cue(8, k)));
  s8.cast[0].moods = [[cue(8, 'sorry3') + 8, 'shocked']];
  s8.cast[1].moods = [[cue(8, 'sorry2'), 'shocked']];
}

// Shot start frames
export const STARTS = SHOTS.reduce<number[]>((a, s, i) => (a.push(i === 0 ? 0 : a[i - 1] + SHOTS[i - 1].dur), a), []);
export const TOTAL = STARTS[STARTS.length - 1] + SHOTS[SHOTS.length - 1].dur;

// The number spine: global frame -> HEIGHT (cm) and SORRIES count. Events are pinned to the "sorry" words.
const at = (shot: number, f: number) => STARTS[shot] + f;
export const SPINE: {f: number; height: number; sorries: number}[] = [
  {f: 0, height: 175, sorries: 0},
  {f: at(4, cue(4, 'sorry0')), height: 158, sorries: 1},
  {f: at(8, cue(8, 'sorry1')), height: 142, sorries: 2},
  {f: at(8, cue(8, 'sorry2')), height: 128, sorries: 3},
  {f: at(8, cue(8, 'sorry3')), height: 115, sorries: 4},
];
