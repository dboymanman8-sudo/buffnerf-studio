// Per-shot props: placed by a shot's `props` list so the picture can show exactly what the narrator says.
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {useCurrentFrame} from 'remotion';
import {Guitar as GuitarObj, Car as CarObj} from './objects';

const M: React.FC<{c: string}> = ({c}) => <meshStandardMaterial color={c} roughness={0.85} />;
const B: React.FC<{p: [number, number, number]; s: [number, number, number]; c: string; r?: [number, number, number]}> = ({p, s, c, r = [0, 0, 0]}) => (
  <mesh position={p} rotation={r} castShadow receiveShadow><boxGeometry args={s} /><M c={c} /></mesh>
);
const tex = (w: number, h: number, draw: (c: CanvasRenderingContext2D) => void) => {
  const cv = document.createElement('canvas'); cv.width = w; cv.height = h; draw(cv.getContext('2d')!);
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; return t;
};

export const Chessboard: React.FC = () => {
  const t = useMemo(() => tex(256, 256, (c) => { for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) { c.fillStyle = (i + j) % 2 ? '#3b2a20' : '#f0dcb4'; c.fillRect(i * 32, j * 32, 32, 32); } }), []);
  const pieces: [number, number, string][] = [[-0.12, -0.1, '#f6f3ea'], [0.05, -0.12, '#f6f3ea'], [0.14, 0.02, '#f6f3ea'], [-0.05, 0.1, '#1b1b24'], [0.1, 0.12, '#1b1b24'], [-0.15, 0.05, '#1b1b24']];
  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.012, 0]}><planeGeometry args={[0.42, 0.42]} /><meshStandardMaterial map={t} /></mesh>
      {pieces.map(([x, z, c], i) => (
        <group key={i} position={[x, 0.012, z]}>
          <mesh position={[0, 0.035, 0]} castShadow><cylinderGeometry args={[0.018, 0.026, 0.07, 10]} /><M c={c} /></mesh>
          <mesh position={[0, 0.08, 0]}><sphereGeometry args={[0.02, 8, 6]} /><M c={c} /></mesh>
        </group>
      ))}
    </group>
  );
};

/** Upturned crate used as an arm-wrestling table. */
export const Crate: React.FC = () => (
  <group>
    <B p={[0, 0.42, 0]} s={[0.62, 0.84, 0.5]} c="#9a7048" />
    {[-0.2, 0, 0.2].map((y) => <B key={y} p={[0, 0.42 + y * 1.6, 0.252]} s={[0.6, 0.06, 0.01]} c="#7d5a38" />)}
  </group>
);

/** Tally marks scratched on a wall: lots of losses. */
export const Tally: React.FC<{n?: number}> = ({n = 60}) => {
  const t = useMemo(() => tex(512, 256, (c) => {
    c.clearRect(0, 0, 512, 256); c.strokeStyle = 'rgba(40,40,50,0.9)'; c.lineWidth = 5; c.lineCap = 'round';
    for (let g = 0; g < Math.ceil(n / 5); g++) {
      const gx = 20 + (g % 8) * 60, gy = 20 + Math.floor(g / 8) * 70;
      for (let i = 0; i < 4; i++) { c.beginPath(); c.moveTo(gx + i * 10, gy); c.lineTo(gx + i * 10 + 2, gy + 50); c.stroke(); }
      c.beginPath(); c.moveTo(gx - 6, gy + 40); c.lineTo(gx + 42, gy + 8); c.stroke();
    }
  }), [n]);
  return <mesh><planeGeometry args={[1.6, 0.8]} /><meshStandardMaterial map={t} transparent /></mesh>;
};

export const Chalkboard: React.FC<{text?: string}> = ({text = 'HOW TO LOSE'}) => {
  const t = useMemo(() => tex(512, 320, (c) => {
    c.fillStyle = '#23443a'; c.fillRect(0, 0, 512, 320);
    c.fillStyle = '#f6f3ea'; c.font = '700 54px Mont, sans-serif'; c.textAlign = 'center'; c.fillText(text, 256, 90);
    c.strokeStyle = '#f6f3ea'; c.lineWidth = 6; c.lineCap = 'round';
    c.beginPath(); c.moveTo(70, 160); c.lineTo(300, 160); c.moveTo(70, 220); c.lineTo(250, 220); c.stroke();
    c.beginPath(); c.moveTo(360, 190); c.lineTo(390, 220); c.lineTo(450, 150); c.stroke();
  }), [text]);
  return (
    <group>
      <B p={[0, 1.35, 0]} s={[1.5, 1.0, 0.06]} c="#8a5a3c" />
      <mesh position={[0, 1.35, 0.035]}><planeGeometry args={[1.38, 0.88]} /><meshStandardMaterial map={t} /></mesh>
      <B p={[-0.6, 0.45, -0.1]} s={[0.06, 0.9, 0.06]} c="#6d4630" r={[0.12, 0, 0]} />
      <B p={[0.6, 0.45, -0.1]} s={[0.06, 0.9, 0.06]} c="#6d4630" r={[0.12, 0, 0]} />
    </group>
  );
};

export const Basketball: React.FC = () => (
  <mesh position={[0, 0.12, 0]} castShadow><sphereGeometry args={[0.12, 16, 12]} /><M c="#e8742c" /></mesh>
);

/** The police horse. pose: 'stand' | 'kick' (rear legs fly back). k = shot progress. */
export const Horse: React.FC<{pose?: string; t?: number; k?: number}> = ({pose = 'stand', t = 0, k = 0}) => {
  const coat = '#7a4a2a', dark = '#3b2416';
  const kick = pose === 'kick' ? Math.max(0, Math.sin(Math.min(1, k * 2.2) * Math.PI)) : 0;
  const blanket = useMemo(() => tex(256, 128, (c) => { c.fillStyle = '#1f3d8a'; c.fillRect(0, 0, 256, 128); c.fillStyle = '#fff'; c.font = '900 44px Mont, sans-serif'; c.textAlign = 'center'; c.fillText('POLICE', 128, 80); }), []);
  const leg = (x: number, z: number, rx: number) => (
    <group position={[x, 1.0, z]} rotation={[rx, 0, 0]}>
      <mesh position={[0, -0.48, 0]} castShadow><cylinderGeometry args={[0.07, 0.06, 0.96, 10]} /><M c={coat} /></mesh>
      <mesh position={[0, -0.97, 0]}><cylinderGeometry args={[0.075, 0.08, 0.08, 10]} /><M c={dark} /></mesh>
    </group>
  );
  return (
    <group rotation={[-kick * 0.25, 0, 0]} position={[0, kick * 0.05, 0]}>
      <mesh position={[0, 1.25, 0]} rotation={[Math.PI / 2, 0, 0]} castShadow><capsuleGeometry args={[0.34, 0.9, 8, 16]} /><M c={coat} /></mesh>
      <mesh position={[0, 1.42, 0.02]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[0.01, 0.01]} /><M c={coat} /></mesh>
      {[-1, 1].map((sd) => (
        <mesh key={sd} position={[sd * 0.345, 1.3, 0]} rotation={[0, sd * Math.PI / 2, 0]}><planeGeometry args={[0.7, 0.36]} /><meshStandardMaterial map={blanket} side={THREE.DoubleSide} /></mesh>
      ))}
      {/* neck + head (front = +z) */}
      <mesh position={[0, 1.7, 0.62]} rotation={[0.6, 0, 0]} castShadow><capsuleGeometry args={[0.16, 0.5, 6, 12]} /><M c={coat} /></mesh>
      <group position={[0, 2.02, 0.86]} rotation={[0.9 + Math.sin(t * 1.5) * 0.05, 0, 0]}>
        <mesh castShadow><capsuleGeometry args={[0.13, 0.36, 6, 12]} /><M c={coat} /></mesh>
        <mesh position={[0, -0.26, 0]}><sphereGeometry args={[0.12, 12, 10]} /><M c="#5a3520" /></mesh>
        {[-1, 1].map((sd) => <mesh key={sd} position={[sd * 0.12, 0.05, 0.08]}><sphereGeometry args={[0.035, 8, 6]} /><meshBasicMaterial color="#111" /></mesh>)}
        {[-1, 1].map((sd) => <mesh key={`e${sd}`} position={[sd * 0.08, 0.26, -0.02]}><coneGeometry args={[0.04, 0.12, 8]} /><M c={coat} /></mesh>)}
      </group>
      <mesh position={[0, 1.95, 0.45]} rotation={[0.6, 0, 0]}><boxGeometry args={[0.06, 0.5, 0.18]} /><M c={dark} /></mesh>
      {/* tail */}
      <mesh position={[0, 1.15, -0.78]} rotation={[-0.5 + Math.sin(t * 3) * 0.15, 0, 0]}><capsuleGeometry args={[0.06, 0.45, 6, 10]} /><M c={dark} /></mesh>
      {leg(-0.2, 0.45, 0)}
      {leg(0.2, 0.45, 0)}
      {leg(-0.2, -0.45, -kick * 1.1)}
      {leg(0.2, -0.45, -kick * 1.1)}
    </group>
  );
};

/** Burnt-toast smoke: grey puffs drifting up and swelling. */
const Smoke: React.FC<{k?: number}> = () => {
  const f = useCurrentFrame();
  return (
    <group>
      {Array.from({length: 7}, (_, i) => {
        const ph = ((f / 40 + i / 7) % 1);
        return (
          <mesh key={i} position={[Math.sin(i * 2.1 + f / 25) * 0.08, ph * 1.2, Math.cos(i * 1.3) * 0.05]} scale={0.08 + ph * 0.22}>
            <sphereGeometry args={[1, 12, 8]} />
            <meshBasicMaterial color="#6b6d78" transparent opacity={0.55 * (1 - ph)} depthWrite={false} />
          </mesh>
        );
      })}
    </group>
  );
};

/** Three balls in a juggling cascade, centred above the prop's position (place it at chest height in front of the hands). */
const Juggle: React.FC = () => {
  const f = useCurrentFrame();
  const cols = ['#e0453f', '#47E1D0', '#FFD23F'];
  return (
    <group>
      {cols.map((c, i) => {
        const ph = ((f / 24 + i / 3) % 1);
        const side = Math.floor(f / 24 + i / 3) % 2 ? 1 : -1;
        const x = side * (0.22 - ph * 0.44);
        const y = Math.sin(ph * Math.PI) * 0.36;
        return <mesh key={i} position={[x, y, 0]} castShadow><sphereGeometry args={[0.065, 14, 10]} /><M c={c} /></mesh>;
      })}
    </group>
  );
};

/** A held electric guitar (the detailed one), angled across the body. */
const HeldGuitar: React.FC = () => (
  <group rotation={[0.1, 0, -0.95]} scale={0.8}><GuitarObj p={[0, 0, 0]} c="#e0453f" /></group>
);

const CarProp: React.FC<{text?: string; pose?: string}> = ({text, pose}) => <CarObj c={pose ?? '#e0605a'} student={text === 'student'} />;

/** Confetti burst falling from above (place at the stage centre, y 0). */
const Confetti: React.FC = () => {
  const f = useCurrentFrame();
  const bits = useMemo(() => Array.from({length: 140}, (_, i) => {
    let s = i * 9301 + 49297; const r = () => ((s = (s * 233280 + 12345) % 2147483647) / 2147483647);
    return {x: (r() - 0.5) * 9, z: (r() - 0.5) * 4, y0: 6 + r() * 3, sp: 0.04 + r() * 0.04, c: ['#FFD23F', '#47E1D0', '#FF5A5F', '#ffffff', '#FF4FA3'][i % 5], ph: r() * 6};
  }), []);
  return (
    <group>
      {bits.map((b, i) => {
        const y = b.y0 - f * b.sp;
        if (y < 0) return null;
        return <mesh key={i} position={[b.x + Math.sin(f / 10 + b.ph) * 0.2, y, b.z]} rotation={[f / 8 + b.ph, f / 11, 0]}><planeGeometry args={[0.09, 0.05]} /><meshBasicMaterial color={b.c} side={THREE.DoubleSide} toneMapped={false} /></mesh>;
      })}
    </group>
  );
};

export const PROPS: Record<string, React.FC<any>> = {car: CarProp, confetti: Confetti, juggle: Juggle, guitar: HeldGuitar, smoke: Smoke, chess: Chessboard, crate: Crate, tally: Tally, chalkboard: Chalkboard, ball: Basketball, horse: Horse};
