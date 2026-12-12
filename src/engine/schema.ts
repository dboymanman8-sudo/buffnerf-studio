// Episode schema v2. An episode is pure data written by the script writer; the engine turns it into a video.
import type {Look, Mood, Pose} from '../rig/Character';
import type {SeriesKey} from '../brand/mark';

export type Format = 'long' | 'short';

/** A number the viewer watches (HUD pill). */
export type SpineDef = {
  key: string; // e.g. "IQ", "BATTERY"
  label: string; // shown in the HUD
  unit?: string; // "%", "CM", "$" (a "$" unit is shown before the number)
  side: 'left' | 'right';
  start: number;
  warnBelow?: number; // value turns red below this
  warnAbove?: number; // value turns red above this
  decimals?: number;
};

/** Where a word pops, when a spine changes, when a shot cuts: a cue is a word in the line's audio. */
export type At = 'start' | 'end' | number | {cue: string; offset?: number}; // number = frames after line start

export type CastRef = {
  id: string;
  mark?: string; // named spot in the set
  pos?: [number, number]; // or explicit x,z
  face?: 'camera' | string | number; // toward the camera side, toward another cast id, or an angle in radians
  pose?: Pose;
  mood?: Mood;
  moods?: [At, Mood][];
  gaze?: [number, number];
  prop?: 'cup' | 'phone' | null;
  walkTo?: string | [number, number]; // walks from mark/pos to here during the shot
  scaleSpine?: string; // scale this character by a spine value (e.g. HEIGHT)
  scaleBase?: number;
  y?: number; // lift off the floor (e.g. floating underwater)
  // a body action timed to the narration: backflip (jump + full flip), sink (drift down through water), swimIn (swim in
  // from `from` to the mark), shake (trembling), slide (glide to `to` without walking), hop (small jump)
  act?: {type: 'backflip' | 'sink' | 'swimIn' | 'shake' | 'slide' | 'hop'; at?: At; dur?: number; to?: [number, number]; from?: [number, number, number]; y0?: number; y1?: number};
};

export type Word = {at: At; text: string; color?: 'yellow' | 'pink' | 'mint' | 'coral' | 'white' | 'violet' | 'orange'; x?: number; y?: number; rot?: number; size?: number};

export type CamPreset = 'wide' | 'medium' | 'close' | 'ots' | 'low' | 'high';
export type SceneShot = {
  kind: 'scene';
  at?: At; // when this shot starts within its line (default: lines split evenly between shots)
  set: string;
  cam: CamPreset | {from: {pos: [number, number, number]; target: [number, number, number]}; to?: {pos: [number, number, number]; target: [number, number, number]}; fov?: number};
  subject?: string; // cast id the camera frames
  over?: string; // for "ots": whose shoulder
  cast: CastRef[];
  crowd?: false | {mood?: Mood; lookAt?: string}; // seated extras from the set's seats
  words?: Word[];
  intro?: {name: string; role: string; trait: string; stat: string; score: number};
  location?: string;
  prompt?: string;
  stamp?: {text: string; sub?: string; color?: string; at?: At}; // a stamp that slams onto the live scene (no cut-away)
  tags?: {text: string; x: number; y: number; color?: string; at?: At}[]; // small labels pinned to the scene (x, y in %)
  bubble?: {text: string; x: number; y: number; thought?: boolean; side?: 'left' | 'right'; at?: At};
  props?: {kind: string; pos: [number, number]; y?: number; face?: number; scale?: number; pose?: string; text?: string; move?: {to: [number, number]; face?: number; at?: At; dur?: number}}[]; // extra props for this shot
  phone?: {title: string; body: string; button?: string; x?: number; press?: number; at?: At; typing?: boolean}; // phone with an app notification
  grid?: {slots: {label: string; state: 'have' | 'new' | 'gone' | 'locked'}[]; x?: number; y?: number; at?: At; title?: string};
  wheel?: {items: string[]; stop?: number; x?: number; y?: number; at?: At; spin?: number; vanish?: boolean; title?: string}; // the app's wheel // the app's skill grid
  zoom?: {art: string; label?: string; x: number; y: number; r: number; from: [number, number]; at?: At}; // magnifier bubble with an illustration
};
export type CardShot =
  | {kind: 'title'; at?: At; lines: [string, string]; stamp?: string}
  | {kind: 'number'; at?: At; label: string; from: number; to: number; unit?: string; sub: string; source?: string; bg?: string}
  | {kind: 'stamp'; at?: At; text: string; sub?: string; bg?: string}
  | {kind: 'pick'; at?: At; title: string; options: [string, string][]}
  | {kind: 'chapter'; at?: At; n: number; title: string}
  | {kind: 'series'; at?: At}
  | {kind: 'choice'; at?: At; a: [string, string]; b: [string, string]; poll?: boolean};
export type Shot = SceneShot | CardShot;

export type Line = {
  n: number;
  voice: string; // "narrator" or a cast id
  text: string;
  cues?: Record<string, {word: string; nth?: number}>; // named word positions for sync
  spine?: Record<string, number | {value: number; at: At}>; // new spine values, applied at line start unless `at` is given
  shots: Shot[];
  minSeconds?: number;
  sfx?: {at: At; tag: string}[];
  music?: string; // switch music bed at this line
  talker?: string; // cast id whose mouth moves while the narrator quotes them
};

export type CastDef = {name?: string; look: Look; voice?: string; scale?: number};

export type Episode = {
  id: string;
  series: SeriesKey;
  title: string;
  format: Format;
  captions?: boolean;
  topicId?: string;
  sources?: {claim: string; url: string}[];
  spine: SpineDef[];
  cast: Record<string, CastDef>;
  voices: Record<string, string>; // voice name -> ElevenLabs voice id
  lines: Line[];
  music?: string;
  style?: 'ink' | 'clean' | 'soft'; // clean = the reference look (no outlines, slimmer rig)
  counter?: {key: string; label: string; key2?: string; label2?: string; max: number; icon?: string}; // one panel replaces the HUD pills
};

/** Written by voice.py */
export type Timing = {lines: Record<string, {file: string; dur: number; words: {w: string; s: number; e: number}[]}>};
