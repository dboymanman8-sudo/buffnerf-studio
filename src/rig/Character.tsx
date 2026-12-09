import React, {useMemo} from 'react';
import * as THREE from 'three';
import {drawMark} from '../brand/mark';

export type Mood = 'neutral' | 'happy' | 'smug' | 'worried' | 'sad' | 'angry' | 'shocked' | 'crying';
export type Pose = 'stand' | 'walk' | 'holdUp' | 'armsUp' | 'shrug' | 'sit' | 'point';

export type Look = {
  shirt: string;
  pants?: string;
  hoodie?: boolean;
  apron?: string;
  cap?: string;
  buns?: string;
  glasses?: boolean;
  tuft?: boolean; // hero only: signature hair tuft
  sparkle?: boolean; // hero only: catchlights in the eyes
  chestLogo?: boolean; // hero only: hook logo on the hoodie
  shoes?: string;
};

export type CharProps = {
  look: Look;
  mood?: Mood;
  pose?: Pose;
  position?: [number, number, number];
  rotY?: number;
  scale?: number; // 1 = 175 cm
  gaze?: [number, number]; // pupil offset, -1..1
  prop?: 'cup' | 'phone' | null;
  t?: number; // seconds, for walk cycles and idle motion
  blink?: boolean;
};

const BLACK = '#141414';
const M = ({c}: {c: string}) => <meshLambertMaterial color={c} />;

// Eyebrow angle (radians, left brow; right is mirrored), lid cover 0..1, mouth kind
const FACE: Record<Mood, {brow: number; browY: number; lid: number; mouth: null | 'smile' | 'frown' | 'o' | 'smirk' | 'line'; pupil: number}> = {
  neutral: {brow: 0, browY: 0.12, lid: 0, mouth: null, pupil: 1},
  happy: {brow: 0.12, browY: 0.15, lid: 0, mouth: 'smile', pupil: 1},
  smug: {brow: -0.12, browY: 0.08, lid: 0.45, mouth: 'smirk', pupil: 1},
  worried: {brow: 0.38, browY: 0.13, lid: 0, mouth: 'line', pupil: 0.85},
  sad: {brow: 0.42, browY: 0.11, lid: 0.2, mouth: 'frown', pupil: 1},
  angry: {brow: -0.45, browY: 0.08, lid: 0.1, mouth: 'frown', pupil: 0.9},
  shocked: {brow: 0.1, browY: 0.2, lid: 0, mouth: 'o', pupil: 0.6},
  crying: {brow: 0.45, browY: 0.11, lid: 0.15, mouth: 'frown', pupil: 1},
};

const Eye: React.FC<{x: number; brow: number; browY: number; lid: number; pupil: number; gaze: [number, number]; blink: boolean; sparkle?: boolean}> = ({x, brow, browY, lid, pupil, gaze, blink, sparkle}) => {
  const eyeY = 0.07;
  const lidCover = blink ? 1 : lid;
  const side = Math.sign(x);
  return (
    <group position={[x, eyeY, 0]}>
      <mesh position={[0, 0, 0.37]} scale={[0.11, 0.15, 0.06]}>
        <sphereGeometry args={[1, 24, 16]} />
        <meshBasicMaterial color="#ffffff" />
      </mesh>
      {lidCover < 0.98 && (
        <mesh position={[gaze[0] * 0.035, gaze[1] * 0.04 - 0.01, 0.43]} scale={[0.055 * pupil, 0.065 * pupil, 0.02]}>
          <sphereGeometry args={[1, 16, 12]} />
          <meshBasicMaterial color={BLACK} />
        </mesh>
      )}
      {sparkle && lidCover < 0.5 && (
        <mesh position={[gaze[0] * 0.035 + 0.022, gaze[1] * 0.04 + 0.022, 0.445]}>
          <sphereGeometry args={[0.019, 10, 8]} />
          <meshBasicMaterial color="#ffffff" />
        </mesh>
      )}
      {lidCover > 0 && (
        <mesh position={[0, 0.15 - (lidCover * 0.3) / 2, 0.44]}>
          <boxGeometry args={[0.25, lidCover * 0.3 + 0.01, 0.02]} />
          <meshBasicMaterial color={BLACK} />
        </mesh>
      )}
      <mesh position={[0, browY, 0.445]} rotation={[0, 0, -side * brow]}>
        <boxGeometry args={[0.19, 0.05, 0.02]} />
        <meshBasicMaterial color={BLACK} />
      </mesh>
    </group>
  );
};

const Mouth: React.FC<{kind: string | null}> = ({kind}) => {
  if (!kind) return null;
  const white = <meshBasicMaterial color="#ffffff" />;
  const z = 0.395;
  if (kind === 'smile') return <mesh position={[0, -0.15, z]} rotation={[0, 0, Math.PI]}><torusGeometry args={[0.07, 0.016, 8, 24, Math.PI]} />{white}</mesh>;
  if (kind === 'frown') return <mesh position={[0, -0.21, z]}><torusGeometry args={[0.06, 0.016, 8, 24, Math.PI]} />{white}</mesh>;
  if (kind === 'smirk') return <mesh position={[0.05, -0.16, z]} rotation={[0, 0, Math.PI + 0.35]}><torusGeometry args={[0.055, 0.015, 8, 24, Math.PI * 0.8]} />{white}</mesh>;
  if (kind === 'line') return <mesh position={[0, -0.17, z]}><boxGeometry args={[0.09, 0.022, 0.01]} />{white}</mesh>;
  if (kind === 'o') return <mesh position={[0, -0.18, z - 0.01]}><torusGeometry args={[0.045, 0.016, 8, 24]} />{white}</mesh>;
  return null;
};

const Arm: React.FC<{side: 1 | -1; rx: number; rz: number; color: string; prop?: React.ReactNode}> = ({side, rx, rz, color, prop}) => (
  <group position={[side * 0.27, 1.17, 0]} rotation={[rx, 0, rz]}>
    <mesh position={[0, -0.22, 0]}>
      <cylinderGeometry args={[0.07, 0.065, 0.44, 12]} />
      <M c={color} />
    </mesh>
    <mesh position={[0, -0.48, 0]}>
      <sphereGeometry args={[0.085, 16, 12]} />
      <M c={BLACK} />
    </mesh>
    {prop && <group position={[0, -0.5, 0.06]}>{prop}</group>}
  </group>
);

const Leg: React.FC<{side: 1 | -1; hip: number; knee: number; color: string; shoe?: string}> = ({side, hip, knee, color, shoe = '#f4f1ea'}) => {
  return (
    <group position={[side * 0.11, 0.62, 0]} rotation={[hip, 0, 0]}>
      <mesh position={[0, -0.15, 0]}>
        <cylinderGeometry args={[0.085, 0.08, 0.32, 12]} />
        <M c={color} />
      </mesh>
      <group position={[0, -0.3, 0]} rotation={[knee, 0, 0]}>
        <mesh position={[0, -0.14, 0]}>
          <cylinderGeometry args={[0.08, 0.075, 0.3, 12]} />
          <M c={color} />
        </mesh>
        <mesh position={[0, -0.3, 0.05]}>
          <boxGeometry args={[0.15, 0.08, 0.26]} />
          <M c={shoe} />
        </mesh>
      </group>
    </group>
  );
};

const HookBadge = () => {
  const tex = useMemo(() => {
    const cv = document.createElement('canvas');
    cv.width = cv.height = 256;
    const c = cv.getContext('2d')!;
    drawMark(c, 128, 128, 2.2);
    const t = new THREE.CanvasTexture(cv);
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  }, []);
  return (
    <mesh position={[0.11, 1.07, 0.232]} rotation={[-0.12, 0.42, 0]}>
      <planeGeometry args={[0.15, 0.15]} />
      <meshBasicMaterial map={tex} transparent toneMapped={false} />
    </mesh>
  );
};

const Cup = () => (
  <group rotation={[Math.PI / 2, 0, 0]}>
    <mesh position={[0, 0, 0]}>
      <cylinderGeometry args={[0.07, 0.055, 0.2, 16]} />
      <meshLambertMaterial color="#ffffff" />
    </mesh>
    <mesh position={[0, 0.0, 0]}>
      <cylinderGeometry args={[0.073, 0.065, 0.08, 16]} />
      <meshLambertMaterial color="#b07a4a" />
    </mesh>
    <mesh position={[0, 0.11, 0]}>
      <cylinderGeometry args={[0.075, 0.075, 0.03, 16]} />
      <meshLambertMaterial color="#3b2a20" />
    </mesh>
  </group>
);

const Phone = () => (
  <mesh rotation={[0.3, 0, 0]}>
    <boxGeometry args={[0.12, 0.22, 0.02]} />
    <meshLambertMaterial color="#222" emissive="#3fa9ff" emissiveIntensity={0.25} />
  </mesh>
);

export const Character: React.FC<CharProps> = ({look, mood = 'neutral', pose = 'stand', position = [0, 0, 0], rotY = 0, scale = 1, gaze = [0, 0], prop = null, t = 0, blink = false}) => {
  const f = FACE[mood];
  const pants = look.pants ?? '#2b2f45';
  // Pose -> joint angles
  let lA = {rx: 0.05, rz: -0.18};
  let rA = {rx: 0.05, rz: 0.18};
  let lL = {hip: 0, knee: 0};
  let rL = {hip: 0, knee: 0};
  let bodyY = 0;
  let bob = Math.sin(t * 2.2) * 0.008; // breathing
  if (pose === 'walk') {
    const s = Math.sin(t * 9);
    lL = {hip: s * 0.45, knee: Math.max(0, -s) * 0.6};
    rL = {hip: -s * 0.45, knee: Math.max(0, s) * 0.6};
    lA = {rx: -s * 0.45, rz: -0.15};
    rA = {rx: s * 0.45, rz: 0.15};
    bob = Math.abs(Math.cos(t * 9)) * 0.04;
  }
  if (pose === 'holdUp') rA = {rx: -1.25, rz: 0.1};
  if (pose === 'point') rA = {rx: -1.5, rz: -0.1};
  if (pose === 'armsUp') { lA = {rx: 0, rz: -2.5}; rA = {rx: 0, rz: 2.5}; }
  if (pose === 'shrug') { lA = {rx: -0.4, rz: -0.9}; rA = {rx: -0.4, rz: 0.9}; }
  if (pose === 'sit') {
    lL = {hip: -1.5, knee: 1.5};
    rL = {hip: -1.5, knee: 1.5};
    bodyY = -0.17;
    lA = {rx: -0.6, rz: -0.1};
    rA = {rx: prop ? -1.1 : -0.6, rz: 0.1};
  }
  const propNode = prop === 'cup' ? <Cup /> : prop === 'phone' ? <Phone /> : null;

  return (
    <group position={position} rotation={[0, rotY, 0]} scale={scale}>
      {/* blob shadow */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.012, 0]}>
        <circleGeometry args={[0.42, 32]} />
        <meshBasicMaterial color="#000" transparent opacity={0.16} />
      </mesh>
      <group position={[0, bodyY + bob, 0]}>
        <Leg side={-1} hip={lL.hip} knee={lL.knee} color={pants} shoe={look.shoes} />
        <Leg side={1} hip={rL.hip} knee={rL.knee} color={pants} shoe={look.shoes} />
        {/* torso */}
        <mesh position={[0, 0.93, 0]}>
          <capsuleGeometry args={[0.24, 0.34, 8, 16]} />
          <M c={look.shirt} />
        </mesh>
        {look.hoodie && (
          <>
            <mesh position={[0, 1.24, -0.12]} rotation={[0.4, 0, 0]}>
              <torusGeometry args={[0.2, 0.07, 10, 20]} />
              <M c={look.shirt} />
            </mesh>
            <mesh position={[-0.06, 1.08, 0.235]}><boxGeometry args={[0.025, 0.2, 0.02]} /><meshBasicMaterial color="#fff" /></mesh>
            <mesh position={[0.06, 1.08, 0.235]}><boxGeometry args={[0.025, 0.2, 0.02]} /><meshBasicMaterial color="#fff" /></mesh>
            <mesh position={[0, 0.78, 0.22]}><boxGeometry args={[0.3, 0.13, 0.04]} /><meshLambertMaterial color={look.shirt} emissive="#000" /></mesh>
          </>
        )}
        {look.chestLogo && <HookBadge />}
        {look.apron && (
          <mesh position={[0, 0.86, 0.245]}>
            <boxGeometry args={[0.36, 0.56, 0.02]} />
            <M c={look.apron} />
          </mesh>
        )}
        <Arm side={-1} rx={lA.rx} rz={lA.rz} color={look.shirt} />
        <Arm side={1} rx={rA.rx} rz={rA.rz} color={look.shirt} prop={propNode} />
        {/* head */}
        <group position={[0, 1.58, 0]}>
          <mesh>
            <sphereGeometry args={[0.42, 32, 24]} />
            <meshLambertMaterial color={BLACK} />
          </mesh>
          <Eye x={-0.15} brow={f.brow} browY={f.browY} lid={f.lid} pupil={f.pupil} gaze={gaze} blink={blink} sparkle={look.sparkle} />
          <Eye x={0.15} brow={f.brow} browY={f.browY} lid={f.lid} pupil={f.pupil} gaze={gaze} blink={blink} sparkle={look.sparkle} />
          <Mouth kind={f.mouth} />
          {mood === 'crying' && (
            <>
              <mesh position={[-0.17, -0.12, 0.37]} scale={[0.035, 0.06, 0.03]}><sphereGeometry args={[1, 12, 8]} /><meshBasicMaterial color="#7cc7ff" /></mesh>
              <mesh position={[0.17, -0.12, 0.37]} scale={[0.035, 0.06, 0.03]}><sphereGeometry args={[1, 12, 8]} /><meshBasicMaterial color="#7cc7ff" /></mesh>
            </>
          )}
          {look.tuft && (
            <group position={[0.04, 0.39, 0.05]}>
              <mesh rotation={[0.35, 0, -0.35]} position={[0, 0.07, 0]}>
                <coneGeometry args={[0.07, 0.24, 12]} />
                <M c={BLACK} />
              </mesh>
              <mesh rotation={[0.2, 0, 0.5]} position={[-0.09, 0.03, 0.02]}>
                <coneGeometry args={[0.05, 0.16, 12]} />
                <M c={BLACK} />
              </mesh>
            </group>
          )}
          {look.glasses && (
            <>
              <mesh position={[-0.15, 0.06, 0.45]}><torusGeometry args={[0.135, 0.018, 8, 28]} /><meshBasicMaterial color="#ffffff" /></mesh>
              <mesh position={[0.15, 0.06, 0.45]}><torusGeometry args={[0.135, 0.018, 8, 28]} /><meshBasicMaterial color="#ffffff" /></mesh>
            </>
          )}
          {look.buns && (
            <>
              <mesh position={[-0.27, 0.33, -0.05]}><sphereGeometry args={[0.15, 16, 12]} /><M c={look.buns} /></mesh>
              <mesh position={[0.27, 0.33, -0.05]}><sphereGeometry args={[0.15, 16, 12]} /><M c={look.buns} /></mesh>
            </>
          )}
          {look.cap && (
            <>
              <mesh position={[0, 0.12, 0]}><sphereGeometry args={[0.435, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2.6]} /><M c={look.cap} /></mesh>
              <mesh position={[0, 0.26, 0.38]} rotation={[0.25, 0, 0]}><boxGeometry args={[0.42, 0.03, 0.3]} /><M c={look.cap} /></mesh>
            </>
          )}
        </group>
      </group>
    </group>
  );
};
