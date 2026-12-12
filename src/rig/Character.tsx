import React, {useMemo} from 'react';
import * as THREE from 'three';
import {Ukulele} from '../look/objects';
import {drawMark} from '../brand/mark';

export type Mood = 'confident' | 'neutral' | 'happy' | 'smug' | 'worried' | 'sad' | 'angry' | 'shocked' | 'crying';
export type Pose = 'juggle' | 'stand' | 'walk' | 'holdUp' | 'armsUp' | 'shrug' | 'sit' | 'point' | 'punch' | 'guard' | 'flex' | 'down'
  | 'run' | 'hang' | 'pullup' | 'tired' | 'pushup' | 'wrestle' | 'wrestleLose' | 'bench' | 'benchFail' | 'hug' | 'clasp' | 'catch' | 'sing' | 'knit' | 'flick' | 'cheer' | 'chess' | 'teach' | 'strum';
export type Hair = 'short' | 'buzz' | 'long' | 'ponytail' | 'bun' | 'buns' | 'curly' | 'afro' | 'bald' | 'spiky' | 'side';

export type Look = {
  shirt: string;
  pants?: string;
  skin?: string; // omitted = the classic black ball head (the hero: "you" can be anyone)
  hair?: Hair;
  hairColor?: string;
  beard?: boolean;
  hoodie?: boolean;
  apron?: string;
  tie?: string;
  vest?: string;
  cap?: string;
  buns?: string; // legacy: hair buns colour
  glasses?: boolean;
  tuft?: boolean;
  sparkle?: boolean;
  chestLogo?: boolean;
  shoes?: string;
  old?: boolean; // hunched, wrinkles, droopy lids, cane
  build?: 'huge' | 'slim' | 'round';
  shades?: boolean; // sunglasses pushed up on the forehead
  chain?: boolean; // gold chain
  toothpick?: boolean;
  scar?: boolean;
  beanie?: string; // knit hat colour: a friend's signature piece
  mc?: boolean | 'quiff' | 'cowlick' | 'spikes'; // main-character kit: signature hair + headphones
  bandage?: boolean; // cheek bandage
  girl?: boolean; // only girls get hair in the soft style
  sunglasses?: boolean; // dark shades worn over the eyes (silver rims)
  bucket?: string; // bucket hat colour
  uke?: boolean; // ukulele: on the back, or played in the 'strum' pose
  tank?: string; // tank top colour: jumpsuit top tied round the waist, bare arms
};

export type CharProps = { face?: 'small' | 'big'; seat?: number; /** height of the seat surface for sitting poses (default 0.45) */
  look: Look;
  mood?: Mood;
  pose?: Pose;
  position?: [number, number, number];
  rotY?: number;
  scale?: number;
  gaze?: [number, number];
  prop?: 'cup' | 'phone' | null;
  t?: number;
  blink?: boolean;
  talk?: number; // 0..1 mouth openness while speaking
  gesture?: number; // 0..1 hand gesture while this character is the one talking
  k?: number; // 0..1 progress through the current shot (drives one-off actions like a lost arm wrestle)
};

export const SKIN = ['#f6d7bf', '#eeba94', '#d9a06f', '#c48552', '#a86b3c', '#8a5430', '#6e3f22', '#523019', '#e8b98a', '#c99a6e'];
export const HAIR = ['#1c1512', '#3b2416', '#6b3e26', '#a0662f', '#d9a441', '#8c8c8c', '#e8e0d0', '#7a2a1d'];

const INK = '#16121a';
const HERO_HEAD = '#2a2b36'; // the hero's head: dark charcoal, not pure ink, so the outline and shading still read

// Three-step cel shading shared by every character
let gradient: THREE.DataTexture | null = null;
const toonGrad = () => {
  if (!gradient) {
    gradient = new THREE.DataTexture(new Uint8Array([110, 110, 110, 255, 190, 190, 190, 255, 255, 255, 255, 255]), 3, 1, THREE.RGBAFormat);
    gradient.minFilter = gradient.magFilter = THREE.NearestFilter;
    gradient.needsUpdate = true;
  }
  return gradient;
};
/** Rig style. 'clean' = no ink outlines, slimmer limbs, soft shading (the look of the reference channel). Set per episode before rendering. */
export const RIG = {clean: false, soft: false, skinTones: false};
const shade = (c: string, k = 0.86) => new THREE.Color(c).multiplyScalar(k).getStyle();
const Toon = ({c}: {c: string}) => (RIG.soft ? <meshBasicMaterial color={c} toneMapped={false} /> : RIG.clean ? <meshStandardMaterial color={c} roughness={RIG.soft ? 1 : 0.85} metalness={0} /> : <meshToonMaterial color={c} gradientMap={toonGrad()} />);

/** A shaded part with an ink outline (inverted hull). r = the part's rough radius, so the line has an even width. */
const MCLine = React.createContext(false);
const Part: React.FC<{geo: React.ReactNode; c: string; r: number; p?: [number, number, number]; rot?: [number, number, number]; s?: [number, number, number]; line?: number; cast?: boolean}> = ({geo, c, r, p = [0, 0, 0], rot = [0, 0, 0], s = [1, 1, 1], line = 0.022, cast = true}) => {
  const k = 1 + line / r;
  const mc = React.useContext(MCLine);
  const km = 1 + 0.016 / r;
  return (
    <group position={p} rotation={rot}>
      <mesh scale={s} castShadow={cast}>
        {geo}
        <Toon c={c} />
      </mesh>
      {mc && line > 0 && (
        <mesh scale={[s[0] * km, s[1] * km, s[2] * km]}>
          {geo}
          <meshBasicMaterial color="#fff4d8" side={THREE.BackSide} toneMapped={false} />
        </mesh>
      )}
      {!RIG.clean && (
        <mesh scale={[s[0] * k, s[1] * k, s[2] * k]}>
          {geo}
          <meshBasicMaterial color={INK} side={THREE.BackSide} />
        </mesh>
      )}
    </group>
  );
};

const FACE: Record<Mood, {brow: number; browY: number; lid: number; mouth: null | 'smile' | 'frown' | 'o' | 'smirk' | 'line' | 'grin'; pupil: number}> = {
  neutral: {brow: 0, browY: 0, lid: 0.05, mouth: 'line', pupil: 1},
  happy: {brow: 0.12, browY: 0.02, lid: 0, mouth: 'grin', pupil: 1},
  smug: {brow: -0.12, browY: -0.03, lid: 0.45, mouth: 'smirk', pupil: 1},
  worried: {brow: 0.38, browY: 0.01, lid: 0, mouth: 'line', pupil: 0.85},
  sad: {brow: 0.42, browY: -0.01, lid: 0.2, mouth: 'frown', pupil: 1},
  angry: {brow: -0.45, browY: -0.05, lid: 0.12, mouth: 'frown', pupil: 0.9},
  shocked: {brow: 0.1, browY: 0.06, lid: 0, mouth: 'o', pupil: 0.6},
  confident: {brow: -0.1, browY: -0.02, lid: 0.3, mouth: 'smirk', pupil: 1},
  crying: {brow: 0.45, browY: -0.01, lid: 0.15, mouth: 'frown', pupil: 1},
};

const R = 0.42; // head radius
const surfZ = (x: number, y: number, off = 0) => Math.sqrt(Math.max(0.001, R * R - x * x - y * y)) + off;

const Eye: React.FC<{x: number; f: (typeof FACE)['neutral']; gaze: [number, number]; blink: boolean; sparkle?: boolean; lidColor: string; browColor: string; classic: boolean; big?: boolean; iris?: string}> = ({x, f, gaze, blink, sparkle, lidColor, browColor, classic, big, iris}) => {
  const ey = 0.07;
  const lid = blink ? 1 : f.lid;
  const side = Math.sign(x);
  const z = classic ? surfZ(x, ey, -0.03) : surfZ(x, ey, -0.012);
  const ew = RIG.soft ? (big ? 0.088 : 0.072) : classic ? 0.11 : 0.095;
  const eh = RIG.soft ? (big ? 0.112 : 0.092) : classic ? 0.15 : 0.12;
  // Classic black head: brows sit on the white of the eye. Skin heads: dark brows above the eye.
  const browY = classic ? 0.12 + f.browY : eh + 0.07 + f.browY;
  const browZ = classic ? z + 0.045 : surfZ(x, ey + browY, 0.012);
  if (RIG.soft && blink)
    // a blink is a quick thin closed-eye line, not a lid sliding over a box
    return (
      <group position={[x, ey, 0]}>
        <mesh position={[0, -eh * 0.15, z]} scale={[ew * 0.95, eh * 0.14, 0.06]}>
          <sphereGeometry args={[1, 24, 12]} />
          <meshBasicMaterial color={classic ? '#ffffff' : INK} />
        </mesh>
      </group>
    );
  return (
    <group position={[x, ey, 0]}>
      <mesh position={[0, 0, z]} scale={[ew, eh, 0.06]}>
        <sphereGeometry args={[1, 24, 16]} />
        <meshBasicMaterial color="#ffffff" />
      </mesh>
      {!classic && (
        <mesh position={[0, 0, z - 0.004]} scale={[ew + 0.012, eh + 0.012, 0.045]}>
          <sphereGeometry args={[1, 24, 16]} />
          <meshBasicMaterial color={INK} />
        </mesh>
      )}
      {lid < 0.98 && iris && (
        <mesh position={[gaze[0] * 0.02, gaze[1] * 0.025 - 0.01, z + 0.046]} scale={[0.062 * f.pupil, 0.072 * f.pupil, 0.02]}>
          <sphereGeometry args={[1, 18, 12]} />
          <meshBasicMaterial color={iris} />
        </mesh>
      )}
      {lid < 0.98 && (
        <mesh position={[gaze[0] * (RIG.soft ? 0.02 : 0.03), gaze[1] * 0.025 - 0.01, z + (RIG.soft ? 0.05 : 0.058)]} scale={RIG.soft ? [(big ? 0.046 : 0.034) * f.pupil, (big ? 0.056 : 0.042) * f.pupil, 0.02] : [0.05 * f.pupil, 0.06 * f.pupil, 0.02]}>
          <sphereGeometry args={[1, 16, 12]} />
          <meshBasicMaterial color={INK} />
        </mesh>
      )}
      {(sparkle || !classic) && !RIG.soft && lid < 0.5 && (
        <mesh position={[gaze[0] * 0.03 + 0.02, gaze[1] * 0.035 + 0.02, z + 0.07]}>
          <sphereGeometry args={[0.016, 10, 8]} />
          <meshBasicMaterial color="#ffffff" />
        </mesh>
      )}
      {lid > 0 &&
        (RIG.clean ? (
          // a lid shaped like the eye itself, sliding down over it: no boxy edges
          <mesh position={[0, eh * (1 - 2 * lid), z + 0.004]} scale={[ew * 1.1, Math.max(0.005, eh * 1.08 - eh * (1 - 2 * lid)), 0.064]}>
            <sphereGeometry args={[1, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2]} />
            {classic ? <meshBasicMaterial color="#0d0d12" /> : <Toon c={lidColor} />}
          </mesh>
        ) : (
          <mesh position={[0, eh - (lid * eh * 2) / 2, z + 0.064]}>
            <boxGeometry args={[ew * 2.3, lid * eh * 2 + 0.01, 0.02]} />
            <meshBasicMaterial color={lidColor} />
          </mesh>
        ))}
      {!RIG.soft && <mesh position={[0, browY, browZ]} rotation={[classic ? -0.3 : -0.45, side * 0.25, -side * f.brow]}>
        <boxGeometry args={[classic ? 0.16 : 0.17, classic ? (RIG.clean ? 0.028 : 0.05) : 0.042, RIG.clean && classic ? 0.008 : 0.025]} />
        <meshBasicMaterial color={browColor} />
      </mesh>}
    </group>
  );
};

const Mouth: React.FC<{kind: string | null; talk: number; classic: boolean}> = ({kind, talk, classic}) => {
  const col = classic ? '#ffffff' : '#3b1a16';
  const m = <meshBasicMaterial color={col} />;
  const y = -0.17;
  const z = surfZ(0, y, 0.004);
  if (talk > 0.08)
    return (
      <group position={[0, y - 0.01, z]}>
        <mesh scale={[0.065, 0.02 + talk * 0.06, 0.02]}>
          <sphereGeometry args={[1, 16, 12]} />
          <meshBasicMaterial color={classic ? '#ffffff' : '#3b1a16'} />
        </mesh>
        {!classic && (
          <mesh position={[0, -0.01 - talk * 0.02, 0.006]} scale={[0.04, 0.012 + talk * 0.02, 0.02]}>
            <sphereGeometry args={[1, 12, 10]} />
            <meshBasicMaterial color="#d9605a" />
          </mesh>
        )}
      </group>
    );
  if (!kind) return null;
  if (kind === 'smile') return <mesh position={[0, y + 0.02, z]} rotation={[0, 0, Math.PI]}><torusGeometry args={[0.07, 0.016, 8, 24, Math.PI]} />{m}</mesh>;
  if (kind === 'grin')
    return (
      <mesh position={[0, y + 0.01, z]} scale={[1, 0.8, 0.3]} rotation={[0, 0, Math.PI]}>
        <circleGeometry args={[0.075, 24, 0, Math.PI]} />
        {m}
      </mesh>
    );
  if (kind === 'frown') return <mesh position={[0, y - 0.04, z]}><torusGeometry args={[0.06, 0.016, 8, 24, Math.PI]} />{m}</mesh>;
  if (kind === 'smirk') return <mesh position={[0.05, y + 0.01, z]} rotation={[0, 0, Math.PI + 0.35]}><torusGeometry args={[0.055, 0.015, 8, 24, Math.PI * 0.8]} />{m}</mesh>;
  if (kind === 'line') return <mesh position={[0, y, z]}><boxGeometry args={[0.08, 0.018, 0.01]} />{m}</mesh>;
  if (kind === 'o')
    return (
      <mesh position={[0, y - 0.01, z]} scale={[0.045, 0.06, 0.02]}>
        <sphereGeometry args={[1, 16, 12]} />
        {m}
      </mesh>
    );
  return null;
};

/** Main-character hair styles. Head-local units (R = 0.42). Hair is one shade lighter than the head so its shape reads. */
type Spike = [number, number, number, number, number, number, number]; // x, y, z, rotX, rotZ, radius, height
const MC_STYLES: Record<string, Spike[]> = {
  // three big flat spikes swept up and to the right, front one tallest
  quiff: [
    [0.06, 0.4, 0.12, -0.15, -0.55, 0.2, 0.62],
    [-0.08, 0.42, -0.06, -0.45, -0.5, 0.19, 0.54],
    [-0.14, 0.34, -0.24, -0.85, -0.45, 0.17, 0.44],
  ],
  // one big curl up front + a small one behind (the old tuft, grown up)
  cowlick: [
    [0.04, 0.45, 0.06, -0.2, -0.38, 0.17, 0.72],
    [-0.11, 0.42, -0.07, -0.45, 0.5, 0.12, 0.4],
  ],
  // five tidy spikes all swept straight back
  spikes: [
    [0.0, 0.42, 0.08, -0.5, 0, 0.17, 0.5],
    [-0.2, 0.36, -0.02, -0.6, 0.45, 0.15, 0.44],
    [0.2, 0.36, -0.02, -0.6, -0.45, 0.15, 0.44],
    [-0.1, 0.3, -0.24, -1.05, 0.2, 0.15, 0.42],
    [0.11, 0.3, -0.24, -1.05, -0.2, 0.15, 0.42],
  ],
};
const curl = (pts: [number, number, number][], r0: number, r1: number, n = 16) => {
  const curve = new THREE.CatmullRomCurve3(pts.map((q) => new THREE.Vector3(...q)));
  return Array.from({length: n}, (_, i) => {
    const k = i / (n - 1);
    const q = curve.getPoint(k);
    return {p: [q.x, q.y, q.z] as [number, number, number], r: r0 + (r1 - r0) * k};
  });
};
const CURLS = {
  main: curl([[0.0, 0.34, 0.04], [0.04, 0.5, 0.08], [0.13, 0.6, 0.13], [0.23, 0.58, 0.17]], 0.11, 0.04, 14),
  small: curl([[-0.1, 0.36, -0.06], [-0.16, 0.47, -0.08], [-0.25, 0.5, -0.1]], 0.075, 0.03, 10),
};
const MCHair: React.FC<{style: string; c: string}> = ({style, c}) => style === 'cowlick' ? (
  <>
    <Part geo={<sphereGeometry args={[R, 32, 16, 0, Math.PI * 2, 0, 0.95]} />} c={c} r={R} p={[0, 0.0, -0.03]} rot={[-0.42, 0, 0]} s={[1.035, 1.035, 1.035]} cast={false} />
    {[...CURLS.main, ...CURLS.small].map((b, i) => (
      <Part key={i} geo={<sphereGeometry args={[b.r, 12, 10]} />} c={c} r={b.r} p={b.p} cast={false} line={0.012} />
    ))}
  </>
) : (
  <>
    <Part geo={<sphereGeometry args={[R, 32, 16, 0, Math.PI * 2, 0, 0.95]} />} c={c} r={R} p={[0, 0.0, -0.03]} rot={[-0.42, 0, 0]} s={[1.035, 1.035, 1.035]} cast={false} />
    {(MC_STYLES[style] ?? MC_STYLES.quiff).map(([x, y, z, rx, rz, r, h], i) => (
      <Part key={i} geo={<coneGeometry args={[r, h, 16]} />} c={c} r={r} p={[x, y, z]} rot={[rx, 0, rz]} s={[1, 1, 0.55]} cast={false} />
    ))}
  </>
);

const HairMesh: React.FC<{style: Hair; c: string}> = ({style, c}) => {
  if (style === 'bald') return null;
  const cap = (thetaLen: number, sc = 1.06, y = 0.02) => <Part geo={<sphereGeometry args={[R, 28, 16, 0, Math.PI * 2, 0, thetaLen]} />} c={c} r={R} p={[0, y, -0.02]} rot={[-0.35, 0, 0]} s={[sc, sc, sc]} cast={false} />;
  switch (style) {
    case 'buzz':
      return cap(1.15, 1.03);
    case 'short':
      return (
        <>
          {cap(1.35)}
          <Part geo={<sphereGeometry args={[0.16, 14, 10]} />} c={c} r={0.16} p={[0.12, 0.3, 0.26]} s={[1.3, 0.55, 0.7]} cast={false} />
        </>
      );
    case 'side':
      return (
        <>
          {cap(1.3)}
          <Part geo={<sphereGeometry args={[0.2, 14, 10]} />} c={c} r={0.2} p={[-0.18, 0.3, 0.2]} rot={[0, 0, 0.5]} s={[1.4, 0.6, 0.8]} cast={false} />
        </>
      );
    case 'spiky':
      return (
        <>
          {cap(1.25)}
          {[-0.18, 0, 0.18].map((x, i) => (
            <Part key={i} geo={<coneGeometry args={[0.09, 0.22, 10]} />} c={c} r={0.09} p={[x, 0.43, 0.02]} rot={[0.2, 0, -x * 1.6]} cast={false} />
          ))}
        </>
      );
    case 'long':
      return (
        <>
          {cap(1.5, 1.07)}
          <Part geo={<capsuleGeometry args={[0.3, 0.35, 8, 16]} />} c={c} r={0.3} p={[0, -0.2, -0.17]} s={[1.25, 1, 0.6]} cast={false} />
        </>
      );
    case 'ponytail':
      return (
        <>
          {cap(1.4)}
          <Part geo={<capsuleGeometry args={[0.09, 0.3, 6, 12]} />} c={c} r={0.09} p={[0, 0.08, -0.47]} rot={[0.5, 0, 0]} cast={false} />
        </>
      );
    case 'bun':
      return (
        <>
          {cap(1.35)}
          <Part geo={<sphereGeometry args={[0.15, 16, 12]} />} c={c} r={0.15} p={[0, 0.45, -0.12]} cast={false} />
        </>
      );
    case 'buns':
      return (
        <>
          {cap(1.35)}
          <Part geo={<sphereGeometry args={[0.14, 16, 12]} />} c={c} r={0.14} p={[-0.27, 0.35, -0.05]} cast={false} />
          <Part geo={<sphereGeometry args={[0.14, 16, 12]} />} c={c} r={0.14} p={[0.27, 0.35, -0.05]} cast={false} />
        </>
      );
    case 'curly':
    case 'afro': {
      const big = style === 'afro' ? 1.2 : 0.9;
      const pts: [number, number, number][] = [];
      for (let i = 0; i < 11; i++) {
        const a = (i / 11) * Math.PI * 2;
        pts.push([Math.sin(a) * 0.3 * big, 0.28 + Math.cos(a * 2) * 0.05, Math.cos(a) * 0.3 * big - 0.05]);
      }
      pts.push([0, 0.42 * (big > 1 ? 1.15 : 1), -0.03]);
      return (
        <>
          {cap(1.3, 1.05)}
          {pts.map((p, i) => (
            <Part key={i} geo={<sphereGeometry args={[0.15 * big, 12, 10]} />} c={c} r={0.15 * big} p={p} cast={false} line={0.015} />
          ))}
        </>
      );
    }
  }
  return null;
};

const Arm: React.FC<{side: 1 | -1; rx: number; rz: number; color: string; hand: string; prop?: React.ReactNode; cuff?: string; th?: number; sx?: number}> = ({side, rx, rz, color, hand, prop, cuff, th = 1, sx = 1}) => (
  <group position={[side * (RIG.soft ? 0.19 : RIG.clean ? 0.235 : 0.27) * sx, RIG.soft ? 1.15 : 1.17, 0]} rotation={[rx, 0, rz]} scale={[th, 1, th]}>
    <Part geo={<sphereGeometry args={[0.078, 14, 10]} />} c={color} r={0.078} p={[0, -0.02, 0]} s={RIG.soft ? [0.55, 0.55, 0.55] : RIG.clean ? [0.75, 0.75, 0.75] : [1, 1, 1]} cast={false} />
    <Part geo={<cylinderGeometry args={[0.072, 0.068, 0.4, 14]} />} c={color} r={0.072} p={[0, -0.24, 0]} s={RIG.soft ? [0.5, 1, 0.5] : RIG.clean ? [0.72, 1, 0.72] : [1, 1, 1]} />
    {cuff && !RIG.soft && <Part geo={<cylinderGeometry args={[0.074, 0.074, 0.06, 14]} />} c={cuff} r={0.074} p={[0, -0.41, 0]} line={0.012} />}
    <Part geo={<sphereGeometry args={[0.085, 16, 12]} />} c={RIG.soft ? color : hand} r={0.085} p={[0, RIG.soft ? -0.44 : -0.47, 0]} s={RIG.soft ? [0.48, 0.48, 0.48] : RIG.clean ? [0.72, 0.72, 0.72] : [1, 1, 1]} />
    {prop && <group position={[0, -0.5, 0.06]}>{prop}</group>}
  </group>
);

const Leg: React.FC<{side: 1 | -1; hip: number; knee: number; color: string; shoe?: string; kicks?: boolean; th?: number; sx?: number}> = ({side, hip, knee, color, shoe = '#f4f1ea', kicks, th = 1, sx = 1}) => (
  <group position={[side * (RIG.soft ? 0.07 : RIG.clean ? 0.085 : 0.11) * sx, 0.62, 0]} rotation={[hip, 0, 0]} scale={[th, 1, th]}>
    <Part geo={<cylinderGeometry args={[0.085, 0.08, 0.32, 12]} />} c={color} r={0.085} p={[0, -0.15, 0]} s={RIG.soft ? [0.45, 1, 0.45] : RIG.clean ? [0.68, 1, 0.68] : [1, 1, 1]} />
    <group position={[0, -0.3, 0]} rotation={[knee, 0, 0]}>
      <Part geo={<cylinderGeometry args={[0.08, 0.075, 0.3, 12]} />} c={color} r={0.08} p={[0, -0.14, 0]} s={RIG.soft ? [0.45, 1, 0.45] : RIG.clean ? [0.68, 1, 0.68] : [1, 1, 1]} />
      <Part geo={<sphereGeometry args={[0.1, 18, 12]} />} c={RIG.soft && !kicks ? color : shoe} r={0.1} p={[0, -0.29, 0.035]} s={RIG.soft ? (kicks ? [0.7, 0.55, 1.25] : [0.5, 0.42, 1.0]) : [0.82, 0.62, 1.4]} line={0.018} />
      {(!RIG.soft || kicks) && <Part geo={<cylinderGeometry args={[0.085, 0.085, 0.035, 18]} />} c="#f4f1ea" r={0.085} p={[0, -0.335, 0.05]} s={[1, 1, 1.62]} line={0.014} />}
    </group>
  </group>
);

const Cup = () => (
  <group rotation={[Math.PI / 2, 0, 0]}>
    <Part geo={<cylinderGeometry args={[0.07, 0.055, 0.2, 16]} />} c="#ffffff" r={0.06} />
    <mesh>
      <cylinderGeometry args={[0.073, 0.065, 0.08, 16]} />
      <Toon c="#b07a4a" />
    </mesh>
    <mesh position={[0, 0.11, 0]}>
      <cylinderGeometry args={[0.075, 0.075, 0.03, 16]} />
      <Toon c="#3b2a20" />
    </mesh>
  </group>
);

const Phone = () => (
  <group rotation={[0.3, 0, 0]}>
    <Part geo={<boxGeometry args={[0.12, 0.22, 0.02]} />} c="#222" r={0.05} line={0.012} />
    <mesh position={[0, 0, 0.012]}>
      <planeGeometry args={[0.1, 0.19]} />
      <meshBasicMaterial color="#6fc3ff" />
    </mesh>
  </group>
);

/** Small props held in the right hand. */
const HandProp: React.FC<{kind: string}> = ({kind}) => {
  if (kind === 'tray')
    return (
      <group rotation={[1.57, 0, 0]} position={[0, -0.02, 0.12]}>
        <mesh castShadow><boxGeometry args={[0.42, 0.025, 0.3]} /><Toon c="#b8c0cc" /></mesh>
        <mesh position={[-0.08, 0.05, 0]}><sphereGeometry args={[0.07, 12, 8]} /><Toon c="#b5773b" /></mesh>
        <mesh position={[0.1, 0.04, 0.05]}><sphereGeometry args={[0.05, 10, 8]} /><Toon c="#7fae4c" /></mesh>
      </group>
    );
  if (kind === 'clipboard')
    return (
      <group rotation={[0.3, 0.4, 0]} position={[0, 0.02, 0.06]}>
        <mesh><boxGeometry args={[0.24, 0.32, 0.015]} /><Toon c="#8a5a3c" /></mesh>
        <mesh position={[0, -0.01, 0.01]}><boxGeometry args={[0.2, 0.26, 0.004]} /><meshBasicMaterial color="#ffffff" /></mesh>
        <mesh position={[0, 0.15, 0.012]}><boxGeometry args={[0.1, 0.03, 0.01]} /><Toon c="#9aa1ab" /></mesh>
      </group>
    );
  if (kind === 'pan')
    return (
      <group rotation={[1.45, 0, 0]} position={[0, 0, 0.05]}>
        <mesh position={[0, 0, 0.28]}><cylinderGeometry args={[0.17, 0.15, 0.05, 24]} /><Toon c="#2a2c36" /></mesh>
        <mesh position={[0, 0, 0.08]} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.022, 0.022, 0.22, 8]} /><Toon c="#2a2c36" /></mesh>
        <mesh position={[0, 0.03, 0.28]} scale={[1, 0.25, 0.8]}><sphereGeometry args={[0.12, 16, 10]} /><Toon c="#ffd75e" /></mesh>
      </group>
    );
  if (kind === 'packet') return <mesh rotation={[0.3, 0, 0.4]}><boxGeometry args={[0.1, 0.07, 0.015]} /><meshBasicMaterial color="#e63a2e" /></mesh>;
  if (kind === 'ball') return <mesh position={[0, -0.05, 0.08]} castShadow><sphereGeometry args={[0.12, 16, 12]} /><Toon c="#e8742c" /></mesh>;
  if (kind === 'cash')
    return (
      <group rotation={[0.2, 0.3, 0]}>
        {[0, 1, 2].map((i) => <mesh key={i} position={[i * 0.02, i * 0.012, 0]} rotation={[0, 0, i * 0.15]}><boxGeometry args={[0.16, 0.008, 0.08]} /><Toon c="#3fae6a" /></mesh>)}
      </group>
    );
  if (kind === 'knit')
    return (
      <group position={[-0.1, -0.02, 0.1]}>
        <mesh rotation={[0, 0, 0.6]}><cylinderGeometry args={[0.008, 0.008, 0.36, 6]} /><Toon c="#e0d6c2" /></mesh>
        <mesh rotation={[0, 0, -0.6]}><cylinderGeometry args={[0.008, 0.008, 0.36, 6]} /><Toon c="#e0d6c2" /></mesh>
        <mesh position={[0, -0.12, 0]}><sphereGeometry args={[0.09, 12, 10]} /><Toon c="#e85d9a" /></mesh>
        <mesh position={[0, 0.02, 0]}><boxGeometry args={[0.16, 0.1, 0.02]} /><Toon c="#e85d9a" /></mesh>
      </group>
    );
  if (kind === 'chalk') return <mesh rotation={[0, 0, 0.5]}><cylinderGeometry args={[0.012, 0.012, 0.08, 6]} /><meshBasicMaterial color="#fff" /></mesh>;
  return null;
};

/** Barbell held above the chest when lying on a bench (lives in the body frame). */
const Barbell: React.FC<{rx: number}> = ({rx}) => (
  <group position={[0, 1.17 - 0.5 * Math.cos(rx), -0.5 * Math.sin(rx)]}>
    <mesh rotation={[0, 0, Math.PI / 2]} castShadow><cylinderGeometry args={[0.025, 0.025, 1.6, 10]} /><Toon c="#9aa1ab" /></mesh>
    {[-0.62, 0.62].map((x) => (
      <group key={x}>
        <mesh position={[x, 0, 0]} rotation={[0, 0, Math.PI / 2]} castShadow><cylinderGeometry args={[0.24, 0.24, 0.09, 22]} /><Toon c="#1b1b24" /></mesh>
        <mesh position={[x * 1.12, 0, 0]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.18, 0.18, 0.07, 20]} /><Toon c="#2a2d3d" /></mesh>
      </group>
    ))}
  </group>
);

const HookBadge = () => {
  const tex = useMemo(() => {
    const cv = document.createElement('canvas');
    cv.width = cv.height = 256;
    drawMark(cv.getContext('2d')!, 128, 128, 2.2);
    const t = new THREE.CanvasTexture(cv);
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  }, []);
  return (
    <mesh position={[0, 0.985, 0.242]} rotation={[0, 0, 0]}>
      <planeGeometry args={[0.13, 0.13]} />
      <meshBasicMaterial map={tex} transparent toneMapped={false} />
    </mesh>
  );
};

export const Character: React.FC<CharProps> = ({look, mood = 'neutral', pose = 'stand', position = [0, 0, 0], rotY = 0, scale = 1, gaze = [0, 0], prop = null, t = 0, blink = false, talk = 0, gesture = 0, k = 0, seat, face = 'small'}) => {
  const seatH = seat ?? 0.45;
  const f = look.old ? {...FACE[mood], lid: Math.max(FACE[mood].lid, 0.32)} : FACE[mood];
  const classic = RIG.soft || !look.skin;
  const toned = RIG.soft && RIG.skinTones && !!look.skin; // soft style, but a human skin tone instead of the black head
  const skin = toned ? look.skin! : RIG.soft ? '#0d0d12' : look.skin ?? HERO_HEAD;
  const face2d = classic && !toned;
  const hairC = RIG.soft ? (look.girl ? look.hairColor ?? '#5a3a26' : '#17161d') : look.hairColor ?? look.buns ?? '#2a1a12';
  const pants = look.pants ?? '#2b2f45';
  let lA = {rx: 0.05, rz: -0.18};
  let rA = {rx: 0.05, rz: 0.18};
  let lL = {hip: 0, knee: 0};
  let rL = {hip: 0, knee: 0};
  let bodyY = 0;
  let bob = Math.sin(t * 2.2) * 0.008;
  let sway = Math.sin(t * 1.3) * 0.012;
  if (pose === 'walk') {
    const s = Math.sin(t * 9);
    lL = {hip: s * 0.45, knee: Math.max(0, -s) * 0.6};
    rL = {hip: -s * 0.45, knee: Math.max(0, s) * 0.6};
    lA = {rx: -s * 0.45, rz: -0.15};
    rA = {rx: s * 0.45, rz: 0.15};
    bob = (1 - Math.cos(t * 18)) * 0.01; // soft step, no hop
    sway = 0;
  }
  if (pose === 'holdUp') rA = {rx: -1.25, rz: 0.1};
  if (pose === 'juggle') { // forearms forward, hands bobbing in turn with the balls (one cycle every 0.8s)
    lA = {rx: -1.15 + Math.sin(t * 7.85) * 0.28, rz: -0.25};
    rA = {rx: -1.15 + Math.sin(t * 7.85 + Math.PI) * 0.28, rz: 0.25};
  }
  if (pose === 'point') rA = {rx: -1.5, rz: -0.1};
  if (pose === 'armsUp') {
    lA = {rx: 0, rz: -2.5};
    rA = {rx: 0, rz: 2.5};
  }
  if (pose === 'shrug') {
    lA = {rx: -0.4, rz: -0.9};
    rA = {rx: -0.4, rz: 0.9};
  }
  if (pose === 'sit') {
    lL = {hip: -1.5, knee: 1.5};
    rL = {hip: -1.5, knee: 1.5};
    bodyY = -0.17 + (seatH - 0.45);
    lA = {rx: -0.6, rz: -0.1};
    rA = {rx: prop ? -1.1 : -0.6, rz: 0.1};
    sway *= 0.5;
  }
  let lean = 0;
  if (pose === 'guard') {
    lA = {rx: -1.15, rz: -0.55};
    rA = {rx: -1.15, rz: 0.55};
    lL = {hip: 0.25, knee: 0.3};
    rL = {hip: -0.2, knee: 0.15};
    bob = Math.abs(Math.sin(t * 5)) * 0.03;
  }
  if (pose === 'punch') {
    const jab = Math.max(0, Math.sin(t * 7));
    rA = {rx: -1.0 - jab * 0.6, rz: 0.05};
    lA = {rx: -1.15, rz: -0.55};
    lL = {hip: 0.3, knee: 0.3};
    rL = {hip: -0.25, knee: 0.1};
    lean = 0.12 * jab;
  }
  if (pose === 'flex') {
    lA = {rx: -0.35, rz: -2.15};
    rA = {rx: -0.35, rz: 2.15};
    bob = Math.abs(Math.sin(t * 3)) * 0.02;
  }
  let lift = 0; // extra height (hanging from a bar)
  let tilt = 0; // whole-body forward tilt (+) / back (-)
  let lie: 'back' | 'front' | null = null;
  const ease = (x: number) => x * x * (3 - 2 * x);
  if (pose === 'run') {
    const s2 = Math.sin(t * 14);
    // knees drive up in front, the trailing leg kicks back; arms pump close to the body, mostly forward
    lL = {hip: -0.5 + s2 * 0.8, knee: 0.3 + Math.max(0, s2) * 1.3};
    rL = {hip: -0.5 - s2 * 0.8, knee: 0.3 + Math.max(0, -s2) * 1.3};
    lA = {rx: -0.35 - s2 * 0.95, rz: 0.04};
    rA = {rx: -0.35 + s2 * 0.95, rz: -0.04};
    bob = Math.abs(Math.cos(t * 14)) * 0.07;
    lean = 0.3;
    sway = 0;
  }
  if (pose === 'hang' || pose === 'pullup') {
    // hands stay on a bar 2.1 above the mark; pulling up raises the body while the arms angle out
    const ph = pose === 'pullup' ? Math.abs(Math.sin(t * 3.2)) : 0.04 * (1 + Math.sin(t * 9));
    const rz = 2.95 - 0.95 * ph;
    lA = {rx: 0, rz: -rz};
    rA = {rx: 0, rz: rz};
    lL = {hip: 0.25, knee: 0.7};
    rL = {hip: 0.15, knee: 0.8};
    lift = 2.1 - (1.17 - 0.47 * Math.cos(rz));
    sway = pose === 'hang' ? Math.sin(t * 2) * 0.1 : 0;
    bob = 0;
  }
  if (pose === 'tired') {
    lA = {rx: -0.55, rz: -0.05};
    rA = {rx: -0.55, rz: 0.05};
    lL = {hip: -0.35, knee: 0.5};
    rL = {hip: -0.35, knee: 0.5};
    tilt = 0.55;
    bob = Math.abs(Math.sin(t * 7)) * 0.03; // heavy breathing
    bodyY = -0.1;
  }
  if (pose === 'pushup') {
    lie = 'front';
    lA = {rx: -1.57, rz: -0.25};
    rA = {rx: -1.57, rz: 0.25};
    lift = 0.12 + 0.12 * (0.5 + 0.5 * Math.sin(t * 5));
  }
  if (pose === 'wrestle' || pose === 'wrestleLose') {
    // elbow on the table, hands locked in the middle; the loser's arm gets slammed down over the shot
    const slam = pose === 'wrestleLose' ? ease(Math.min(1, Math.max(0, (k - 0.35) / 0.4))) : 0;
    const strain = Math.sin(t * 18) * 0.03;
    rA = {rx: -1.25 + strain + slam * 0.75, rz: -0.35 + slam * 1.1};
    lA = {rx: -0.5, rz: -0.25};
    lean = -0.05;
  }
  if (pose === 'bench' || pose === 'benchFail') {
    lie = 'back';
    const press = pose === 'bench' ? 0.5 + 0.5 * Math.sin(t * 2.4) : 0.15 + 0.08 * Math.sin(t * 14);
    lA = {rx: -1.57 + (1 - press) * 0.9, rz: -0.35};
    rA = {rx: -1.57 + (1 - press) * 0.9, rz: 0.35};
  }
  if (pose === 'hug') {
    lA = {rx: -1.35, rz: 0.4};
    rA = {rx: -1.35, rz: -0.4};
    lean = 0.0;
  }
  if (pose === 'clasp') {
    const shake = Math.sin(t * 20) * 0.05;
    lA = {rx: -1.15 + shake, rz: 0.5};
    rA = {rx: -1.15 - shake, rz: -0.5};
  }
  if (pose === 'catch') rA = {rx: -1.85, rz: 0.25};
  if (pose === 'sing') {
    lA = {rx: -0.6, rz: -1.4};
    rA = {rx: -0.6, rz: 1.4};
    tilt = -0.15;
  }
  if (pose === 'knit') {
    lA = {rx: -1.05, rz: 0.3 + Math.sin(t * 8) * 0.05};
    rA = {rx: -1.05, rz: -0.3 - Math.sin(t * 8 + 1) * 0.05};
  }
  if (pose === 'flick') {
    const snap = Math.max(0, Math.sin(t * 6));
    rA = {rx: -1.45 - snap * 0.2, rz: -0.05};
  }
  if (pose === 'cheer') {
    const pump = Math.abs(Math.sin(t * 6));
    lA = {rx: -0.2, rz: -2.2 - pump * 0.5};
    rA = {rx: -0.2, rz: 2.2 + pump * 0.5};
    bob = pump * 0.06;
  }
  if (pose === 'chess') {
    rA = {rx: -1.0 + Math.sin(t * 2) * 0.05, rz: -0.1};
    lA = {rx: -0.6, rz: -0.1};
  }
  if (pose === 'teach') {
    rA = {rx: -1.7, rz: 0.5};
    lA = {rx: -0.3, rz: -0.3};
  }
  if (((pose === 'sit' || pose === 'chess' || pose === 'knit' || pose === 'clasp') && pose !== 'sit') || (pose === 'strum' && seat !== undefined)) {
    lL = {hip: -1.5, knee: 1.5};
    rL = {hip: -1.5, knee: 1.5};
    bodyY = -0.17 + (seatH - 0.45);
  }
  // talking: a small nod on each syllable
  const nod = talk * 0.025;
  // talking gesture: a smooth, continuous hand movement for the whole line (never snaps per syllable)
  if (pose === 'strum') {
    lA = {rx: -1.05, rz: 0.12}; // fretting hand forward on the neck
    rA = {rx: -0.75 + Math.sin(t * 16) * 0.14, rz: 0.12}; // strumming hand on the body
  }
  const caned = look.old && (pose === 'stand' || pose === 'walk') && !prop;
  if (look.old && ['stand', 'walk', 'point', 'holdUp', 'shrug', 'flick'].includes(pose)) { lean += 0.38; lL = {hip: lL.hip - 0.3, knee: lL.knee + 0.25}; rL = {hip: rL.hip - 0.3, knee: rL.knee + 0.25}; }
  if (caned) lA = {rx: -0.42, rz: -0.1};
  if (look.mc && RIG.soft && pose === 'stand' && gesture < 0.05) { lA = {rx: -0.32, rz: 0.14}; rA = {rx: -0.32, rz: -0.14}; }
  if (gesture > 0 && pose === 'stand') rA = {rx: rA.rx + (-0.45 - 0.12 * Math.sin(t * 2.6) - rA.rx) * gesture, rz: rA.rz + (0.28 - rA.rz) * gesture};
  const propNode = prop === 'cup' ? <Cup /> : prop === 'phone' ? <Phone /> : prop ? <HandProp kind={prop} /> : null;
  const hand = skin;

  const B = look.build === 'huge' ? {t: [1.5, 1.04, 1.3], th: 1.7, sx: 1.42, lth: 1.45, lsx: 1.45} : look.build === 'round' ? {t: [1.3, 0.96, 1.4], th: 1.2, sx: 1.25, lth: 1.15, lsx: 1.2} : look.build === 'slim' ? {t: [0.86, 1.04, 0.86], th: 0.85, sx: 0.9, lth: 0.9, lsx: 0.9} : {t: [1, 1, 1], th: 1, sx: 1, lth: 1, lsx: 1};
  const cane = caned ? (
    <group rotation={[0.42 + lean, 0, 0.1]}>
      <mesh position={[0, -0.36, 0]}><cylinderGeometry args={[0.018, 0.018, 0.78, 8]} /><Toon c="#8a5a3c" /></mesh>
      <mesh position={[0.06, 0.03, 0]} rotation={[0, 0, Math.PI]}><torusGeometry args={[0.06, 0.018, 8, 16, Math.PI]} /><Toon c="#8a5a3c" /></mesh>
    </group>
  ) : undefined;
  return (
    <MCLine.Provider value={!!look.mc && RIG.soft}>
    <group position={position} rotation={[0, rotY, 0]} scale={scale}>
      <group
        position={pose === 'down' ? [0, 0.26, 0.15] : lie === 'back' ? [0, 0.62, 0.0] : lie === 'front' ? [0, 0.3 + lift, 0] : [0, lift, 0]}
        rotation={pose === 'down' ? [-1.5, 0, 0.1] : lie === 'back' ? [-1.57, 0, 0] : lie === 'front' ? [1.45, 0, 0] : [lean + tilt, 0, 0]}
      >
      <group position={[0, bodyY + bob, 0]} rotation={[0, 0, sway * 0.3]}>
        <Leg side={-1} hip={lL.hip} knee={lL.knee} color={RIG.soft ? '#1b1b22' : pants} shoe={look.shoes} kicks={!!look.mc} th={B.lth} sx={B.lsx} />
        <Leg side={1} hip={rL.hip} knee={rL.knee} color={RIG.soft ? '#1b1b22' : pants} shoe={look.shoes} kicks={!!look.mc} th={B.lth} sx={B.lsx} />
        <group scale={(RIG.soft ? [0.66 * B.t[0], 0.97 * B.t[1], 0.62 * B.t[2]] : RIG.clean ? [0.8, 1, 0.8] : [1, 1, 1]) as [number, number, number]}>
        <Part geo={<sphereGeometry args={[0.235, 20, 12]} />} c={pants} r={0.235} p={[0, 0.7, 0]} s={[1, 0.5, 0.95]} />
        <Part geo={<cylinderGeometry args={[0.24, 0.245, 0.42, 22, 1, true]} />} c={look.tank ?? look.shirt} r={0.24} p={[0, 0.89, 0]} />
        <Part geo={<sphereGeometry args={[0.24, 22, 12, 0, Math.PI * 2, 0, Math.PI / 2]} />} c={look.tank ?? look.shirt} r={0.24} p={[0, 1.1, 0]} s={[1, 0.72, 1]} />
        {look.tank && (
          <>
            {/* jumpsuit top tied round the waist: knot band + two hanging sleeves */}
            <Part geo={<torusGeometry args={[0.245, 0.06, 10, 28]} />} c={look.shirt} r={0.06} p={[0, 0.72, 0]} rot={[Math.PI / 2, 0, 0]} />
            <Part geo={<sphereGeometry args={[0.075, 12, 10]} />} c={shade(look.shirt)} r={0.075} p={[0.2, 0.72, 0.17]} />
            <Part geo={<boxGeometry args={[0.1, 0.3, 0.06]} />} c={look.shirt} r={0.05} p={[0.27, 0.58, 0.12]} rot={[0, 0.5, 0.12]} />
            <Part geo={<boxGeometry args={[0.1, 0.27, 0.06]} />} c={shade(look.shirt)} r={0.05} p={[-0.27, 0.6, 0.06]} rot={[0, -0.6, -0.1]} />
          </>
        )}
        {look.vest && <Part geo={<capsuleGeometry args={[0.245, 0.26, 8, 16, 1]} />} c={look.vest} r={0.245} p={[0, 0.95, 0.01]} s={[1.02, 1, 1.02]} line={0.012} />}
        {look.tie && (
          <mesh position={[0, 0.98, 0.247]}>
            <boxGeometry args={[0.07, 0.34, 0.02]} />
            <Toon c={look.tie} />
          </mesh>
        )}
        {look.hoodie && (
          <>
            {/* hood bunched behind the neck */}
            <Part geo={<sphereGeometry args={[0.2, 20, 14]} />} c={RIG.soft ? shade(look.shirt) : look.shirt} r={0.2} p={RIG.soft ? [0, 1.3, -0.2] : [0, 1.24, -0.17]} s={RIG.soft ? [1.25, 0.85, 0.95] : [1.15, 0.7, 0.75]} line={0.018} />
            {/* collar ring */}
            <Part geo={<torusGeometry args={[0.15, 0.05, 10, 24]} />} c={shade(look.shirt)} r={0.05} p={[0, 1.235, 0.0]} rot={[Math.PI / 2 - 0.15, 0, 0]} line={0.012} />
            {/* drawstrings */}
            {!RIG.clean && [-1, 1].map((sd) => (
              <group key={sd} position={[sd * 0.06, 1.12, 0.228]} rotation={[0.1, 0, sd * 0.1]}>
                <mesh position={[0, -0.06, 0]}>
                  <cylinderGeometry args={[0.012, 0.012, 0.14, 6]} />
                  <meshBasicMaterial color="#f6f3ea" />
                </mesh>
                <mesh position={[0, -0.13, 0]}>
                  <sphereGeometry args={[0.016, 8, 6]} />
                  <meshBasicMaterial color="#f6f3ea" />
                </mesh>
              </group>
            ))}
            {/* kangaroo pocket */}
            {!RIG.clean && (
              <mesh position={[0, 0.83, 0]}>
                <cylinderGeometry args={[0.249, 0.249, 0.15, 24, 1, true, -0.66, 1.32]} />
                <meshBasicMaterial color={INK} side={THREE.DoubleSide} />
              </mesh>
            )}
            <mesh position={[0, 0.83, 0]}>
              <cylinderGeometry args={[0.2505, 0.2505, 0.13, 24, 1, true, -0.62, 1.24]} />
              <Toon c={shade(look.shirt)} />
            </mesh>
            {/* ribbed waistband */}
            <Part geo={<cylinderGeometry args={[0.243, 0.243, 0.07, 24]} />} c={shade(look.shirt)} r={0.243} p={[0, 0.715, 0]} line={0.01} cast={false} />
          </>
        )}
        {look.chestLogo && <HookBadge />}
        {look.apron && <Part geo={<boxGeometry args={[0.36, 0.56, 0.02]} />} c={look.apron} r={0.1} p={[0, 0.86, 0.245]} line={0.01} />}
        </group>
        <Arm side={-1} rx={lA.rx} rz={lA.rz} color={look.tank ? skin : look.shirt} hand={hand} th={B.th} sx={B.sx} prop={cane} cuff={look.hoodie ? shade(look.shirt) : undefined} />
        <Arm side={1} rx={rA.rx} rz={rA.rz} color={look.tank ? skin : look.shirt} hand={hand} prop={propNode} th={B.th} sx={B.sx} cuff={look.hoodie ? shade(look.shirt) : undefined} />
        {(pose === 'bench' || pose === 'benchFail') && <Barbell rx={rA.rx} />}
        {look.mc && (
          <group position={[0, RIG.soft ? 1.23 : 1.3, 0.02]}>
            <mesh rotation={[Math.PI / 2 - 0.25, 0, 0]}>
              <torusGeometry args={[RIG.soft ? 0.15 : 0.19, 0.022, 8, 28, Math.PI * 1.15]} />
              <Toon c="#2a2d3a" />
            </mesh>
            {[-1, 1].map((sd) => (
              <group key={sd} position={[sd * (RIG.soft ? 0.14 : 0.18), -0.03, 0.08]} rotation={[0.2, sd * 0.5, 0]}>
                <mesh rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.075, 0.075, 0.05, 18]} /><Toon c="#47E1D0" /></mesh>
                <mesh position={[sd * 0.03, 0, 0]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.05, 0.05, 0.02, 14]} /><Toon c="#2a2d3a" /></mesh>
              </group>
            ))}
          </group>
        )}
        {look.uke && <Ukulele p={pose === 'strum' ? [0.02, 0.86, 0.26] : [0.05, 0.92, -0.2]} r={pose === 'strum' ? [0.1, 0, -0.95] : [0, Math.PI, 0.6]} />}
        {look.chain && (
          <group position={[0, RIG.soft ? 1.17 : 1.24, 0.03]} rotation={[Math.PI / 2 - 0.3, 0, 0]}>
            <mesh><torusGeometry args={[RIG.soft ? 0.13 : 0.17, 0.014, 8, 28]} /><meshBasicMaterial color="#FFC83D" /></mesh>
            <mesh position={[0, RIG.soft ? 0.14 : 0.18, 0.02]} rotation={[-Math.PI / 2 + 0.3, 0, 0]}><cylinderGeometry args={[0.04, 0.04, 0.012, 16]} /><meshBasicMaterial color="#FFC83D" /></mesh>
          </group>
        )}
        {/* neck + head */}
        {!classic && <Part geo={<cylinderGeometry args={[0.08, 0.09, 0.16, 12]} />} c={skin} r={0.08} p={[0, 1.31, 0]} />}
        <group position={[0, RIG.soft ? 1.47 : 1.58, 0]} scale={RIG.soft ? 0.6 : 1} rotation={[nod * Math.sin(t * 14) - (classic ? 0 : 0.04), 0, sway]}>
          <Part geo={<sphereGeometry args={[R, 36, 28]} />} c={skin} r={R} line={0.026} />
          {!classic && (
            <>
              <Part geo={<sphereGeometry args={[0.075, 12, 10]} />} c={skin} r={0.075} p={[-0.41, 0.0, 0]} s={[0.6, 1, 1]} line={0.014} />
              <Part geo={<sphereGeometry args={[0.075, 12, 10]} />} c={skin} r={0.075} p={[0.41, 0.0, 0]} s={[0.6, 1, 1]} line={0.014} />
              <mesh position={[0, -0.06, surfZ(0, -0.06, 0.005)]} scale={[0.045, 0.04, 0.04]}>
                <sphereGeometry args={[1, 12, 10]} />
                <Toon c={new THREE.Color(skin).multiplyScalar(0.86).getStyle()} />
              </mesh>
              {(mood === 'happy' || mood === 'crying') && (
                <>
                  <mesh position={[-0.21, -0.07, surfZ(0.21, -0.07, 0.003)]} scale={[0.05, 0.025, 0.01]}>
                    <sphereGeometry args={[1, 10, 8]} />
                    <meshBasicMaterial color="#ff8f8f" transparent opacity={0.55} />
                  </mesh>
                  <mesh position={[0.21, -0.07, surfZ(0.21, -0.07, 0.003)]} scale={[0.05, 0.025, 0.01]}>
                    <sphereGeometry args={[1, 10, 8]} />
                    <meshBasicMaterial color="#ff8f8f" transparent opacity={0.55} />
                  </mesh>
                </>
              )}
            </>
          )}
          <Eye big={face === 'big' || !!look.mc} iris={look.mc && RIG.soft ? '#2fbfb0' : undefined} x={RIG.soft ? -0.12 : -0.15} f={f} gaze={gaze} blink={blink} sparkle={look.sparkle} lidColor={skin} browColor={classic ? INK : hairC} classic={face2d} />
          <Eye big={face === 'big' || !!look.mc} iris={look.mc && RIG.soft ? '#2fbfb0' : undefined} x={RIG.soft ? 0.12 : 0.15} f={f} gaze={gaze} blink={blink} sparkle={look.sparkle} lidColor={skin} browColor={classic ? INK : hairC} classic={face2d} />
          <group scale={RIG.soft ? (face === 'big' ? 0.62 : 0.72) : 1} position={[0, RIG.soft ? (face === 'big' ? -0.075 : -0.05) : 0, RIG.soft ? (face === 'big' ? 0.16 : 0.12) : 0]}><Mouth kind={f.mouth} talk={talk} classic={face2d} /></group>
          {mood === 'crying' && (
            <>
              <mesh position={[-0.17, -0.12, 0.37]} scale={[0.035, 0.06, 0.03]}>
                <sphereGeometry args={[1, 12, 8]} />
                <meshBasicMaterial color="#7cc7ff" />
              </mesh>
              <mesh position={[0.17, -0.12, 0.37]} scale={[0.035, 0.06, 0.03]}>
                <sphereGeometry args={[1, 12, 8]} />
                <meshBasicMaterial color="#7cc7ff" />
              </mesh>
            </>
          )}
          {look.beard && <Part geo={<sphereGeometry args={[R * 1.025, 32, 16, Math.PI / 2 - 1.15, 2.3, Math.PI * 0.75, Math.PI * 0.25]} />} c={hairC} r={R} line={0.01} cast={false} />}
          {look.glasses && (
            <>
              {[-1, 1].map((sd) => (
                <mesh key={sd} position={[sd * (RIG.soft ? 0.12 : 0.15), 0.07, surfZ(RIG.soft ? 0.12 : 0.15, 0.07, RIG.soft ? 0.06 : 0.07)]}>
                  <torusGeometry args={[RIG.soft ? 0.098 : 0.125, RIG.soft ? 0.013 : 0.016, 8, 28]} />
                  <meshBasicMaterial color={face2d ? '#ffffff' : INK} />
                </mesh>
              ))}
              {RIG.soft && <mesh position={[0, 0.08, surfZ(0, 0.08, 0.06)]}><boxGeometry args={[0.05, 0.012, 0.01]} /><meshBasicMaterial color={face2d ? "#ffffff" : INK} /></mesh>}
            </>
          )}
          {look.old && RIG.soft && (
            <>
              {[0.24, 0.29, 0.34].map((y, i) => (
                <mesh key={i} position={[0, y - 0.05, surfZ(0, y, 0.004) - 0.03]} rotation={[-0.55 - i * 0.12, 0, 0]}>
                  <torusGeometry args={[0.15 - i * 0.02, 0.012, 6, 24, 1.7]} />
                  <meshBasicMaterial color={toned ? shade(skin) : "#b9b6c4"} />
                </mesh>
              ))}
              {[-1, 1].map((sd) => (
                <mesh key={'c' + sd} position={[sd * 0.25, -0.12, surfZ(0.25, -0.12, 0.003)]} rotation={[0, sd * 0.6, sd * 0.5]}>
                  <boxGeometry args={[0.012, 0.1, 0.004]} />
                  <meshBasicMaterial color={toned ? shade(skin) : "#b9b6c4"} />
                </mesh>
              ))}
            </>
          )}
          {look.sunglasses && (
            <group position={[0, 0.07, 0]}>
              {[-1, 1].map((sd) => (
                <group key={sd} position={[sd * 0.12, 0, surfZ(0.12, 0.07, 0.03)]}>
                  <mesh scale={[0.11, 0.085, 0.02]}><sphereGeometry args={[1, 18, 10]} /><meshBasicMaterial color="#c9d4e6" /></mesh>
                  <mesh position={[0, 0, 0.01]} scale={[0.095, 0.072, 0.02]}><sphereGeometry args={[1, 18, 10]} /><meshBasicMaterial color="#2f3b5a" /></mesh>
                  <mesh position={[0.03, 0.025, 0.025]} scale={[0.03, 0.012, 0.005]}><sphereGeometry args={[1, 8, 6]} /><meshBasicMaterial color="#ffffff" /></mesh>
                </group>
              ))}
              <mesh position={[0, 0.01, surfZ(0, 0.08, 0.04)]}><boxGeometry args={[0.07, 0.014, 0.012]} /><meshBasicMaterial color="#c9d4e6" /></mesh>
            </group>
          )}
          {look.shades && (
            <group position={[0, 0.26, surfZ(0, 0.26, 0.02)]} rotation={[-0.55, 0, 0]}>
              {[-1, 1].map((sd) => (
                <group key={sd} position={[sd * 0.11, 0, 0]}>
                  <mesh scale={[0.095, 0.06, 0.02]}><sphereGeometry args={[1, 16, 10]} /><meshBasicMaterial color="#FFD23F" /></mesh>
                  <mesh position={[0, 0, 0.012]} scale={[0.08, 0.048, 0.02]}><sphereGeometry args={[1, 16, 10]} /><meshBasicMaterial color="#3a3550" /></mesh>
                  <mesh position={[0.025, 0.015, 0.03]} scale={[0.018, 0.01, 0.005]}><sphereGeometry args={[1, 8, 6]} /><meshBasicMaterial color="#ffffff" /></mesh>
                </group>
              ))}
              <mesh><boxGeometry args={[0.06, 0.012, 0.012]} /><meshBasicMaterial color="#FFD23F" /></mesh>
            </group>
          )}
          {look.scar && (
            <mesh position={[-0.13, 0.08, surfZ(0.13, 0.08, 0.075)]} rotation={[0, -0.3, 0.6]}>
              <boxGeometry args={[0.022, 0.3, 0.01]} />
              <meshBasicMaterial color={toned ? shade(skin) : "#e9e4f5"} />
            </mesh>
          )}
          {look.toothpick && (
            <mesh position={[0.12, -0.17, surfZ(0.12, -0.17, 0.04)]} rotation={[0.3, 0.2, 1.2]}>
              <cylinderGeometry args={[0.009, 0.006, 0.17, 6]} />
              <meshBasicMaterial color="#f2d7a6" />
            </mesh>
          )}
          {(RIG.soft ? !!look.girl : !classic) && <HairMesh style={look.hair ?? 'long'} c={hairC} />}
          {classic && look.buns && <HairMesh style="buns" c={look.buns} />}
          {look.mc && <MCHair style={typeof look.mc === 'string' ? look.mc : 'quiff'} c={RIG.soft ? '#262633' : hairC} />}
          {look.bandage && (
            <group position={[0.22, -0.09, surfZ(0.22, -0.09, 0.006)]} rotation={[0.2, 0.55, 0.25]}>
              <mesh><planeGeometry args={[0.13, 0.05]} /><meshBasicMaterial color="#f6e7d2" /></mesh>
              <mesh position={[0, 0, 0.002]}><planeGeometry args={[0.04, 0.04]} /><meshBasicMaterial color="#e3c9a8" /></mesh>
            </group>
          )}
          {look.tuft && !look.mc && !RIG.soft && (
            <group position={[0.04, 0.39, 0.05]}>
              <Part geo={<coneGeometry args={[0.07, 0.24, 12]} />} c={INK} r={0.07} p={[0, 0.07, 0]} rot={[0.35, 0, -0.35]} cast={false} line={0} />
              <Part geo={<coneGeometry args={[0.05, 0.16, 12]} />} c={INK} r={0.05} p={[-0.09, 0.03, 0.02]} rot={[0.2, 0, 0.5]} cast={false} line={0} />
            </group>
          )}
          {look.beanie && (
            <>
              <Part geo={<sphereGeometry args={[R, 28, 14, 0, Math.PI * 2, 0, Math.PI / 2.15]} />} c={look.beanie} r={R} p={[0, 0.06, -0.01]} rot={[-0.18, 0, 0]} s={[1.07, 1.12, 1.07]} cast={false} />
              <Part geo={<torusGeometry args={[R * 1.02, 0.055, 10, 32]} />} c={shade(look.beanie)} r={0.055} p={[0, 0.17, 0.0]} rot={[Math.PI / 2 - 0.18, 0, 0]} cast={false} />
              <Part geo={<sphereGeometry args={[0.08, 12, 10]} />} c={look.beanie} r={0.08} p={[0, 0.56, -0.08]} cast={false} />
            </>
          )}
          {look.bucket && (
            <>
              <Part geo={<cylinderGeometry args={[0.36, 0.43, 0.3, 24]} />} c={look.bucket} r={0.4} p={[0, 0.38, -0.01]} rot={[-0.12, 0, 0]} cast={false} />
              <Part geo={<cylinderGeometry args={[0.6, 0.6, 0.03, 28]} />} c={shade(look.bucket)} r={0.05} p={[0, 0.25, 0.01]} rot={[-0.12, 0, 0]} line={0.01} cast={false} />
            </>
          )}
          {look.cap && (
            <>
              <Part geo={<sphereGeometry args={[0.435, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2.6]} />} c={look.cap} r={0.43} p={[0, 0.12, 0]} cast={false} />
              <Part geo={<boxGeometry args={[0.42, 0.03, 0.3]} />} c={look.cap} r={0.05} p={[0, 0.26, 0.38]} rot={[0.25, 0, 0]} line={0.01} cast={false} />
            </>
          )}
        </group>
      </group>
      </group>
    </group>
    </MCLine.Provider>
  );
};
