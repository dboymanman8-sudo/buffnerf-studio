// Shared object library: props detailed enough to read as the real thing at a glance.
// Add new objects here (not inline in rooms) so every episode gets the same quality.
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';

type V3 = [number, number, number];
const L = ({c}: {c: string}) => <meshLambertMaterial color={c} />;
const Basic = ({c}: {c: string}) => <meshBasicMaterial color={c} toneMapped={false} />;
const Box: React.FC<{p: V3; s: V3; c: string; r?: V3; cast?: boolean}> = ({p, s, c, r = [0, 0, 0], cast = true}) => (
  <mesh position={p} rotation={r} castShadow={cast} receiveShadow><boxGeometry args={s} /><L c={c} /></mesh>
);
const RBox: React.FC<{p: V3; s: V3; c: string; rad?: number; r?: V3}> = ({p, s, c, rad = 0.06, r = [0, 0, 0]}) => {
  const g = useMemo(() => new RoundedBoxGeometry(s[0], s[1], s[2], 3, Math.min(rad, Math.min(...s) / 2 - 0.001)), [s[0], s[1], s[2], rad]);
  return <mesh geometry={g} position={p} rotation={r} castShadow receiveShadow><L c={c} /></mesh>;
};
const Cyl: React.FC<{p: V3; r: number; h: number; c: string; rot?: V3; seg?: number; r2?: number}> = ({p, r, h, c, rot = [0, 0, 0], seg = 16, r2}) => (
  <mesh position={p} rotation={rot} castShadow><cylinderGeometry args={[r2 ?? r, r, h, seg]} /><L c={c} /></mesh>
);

/** Extruded flat shape (for guitar bodies, pickguards, signs). */
const Flat: React.FC<{shape: THREE.Shape; depth: number; c: string; p?: V3; r?: V3}> = ({shape, depth, c, p = [0, 0, 0], r = [0, 0, 0]}) => {
  const g = useMemo(() => new THREE.ExtrudeGeometry(shape, {depth, bevelEnabled: true, bevelThickness: depth * 0.25, bevelSize: 0.006, bevelSegments: 2, curveSegments: 24}), [shape, depth]);
  return <mesh geometry={g} position={p} rotation={r} castShadow><L c={c} /></mesh>;
};

// ---------- instruments ----------
const guitarBody = () => {
  // double-cutaway solid body, about 0.46 tall, 0.34 wide; origin at the body centre
  const s = new THREE.Shape();
  s.moveTo(0, -0.235);
  s.bezierCurveTo(0.12, -0.235, 0.18, -0.17, 0.17, -0.07);
  s.bezierCurveTo(0.165, -0.01, 0.11, 0.02, 0.115, 0.07);
  s.bezierCurveTo(0.12, 0.12, 0.16, 0.16, 0.15, 0.215); // right horn
  s.bezierCurveTo(0.14, 0.25, 0.1, 0.24, 0.085, 0.2);
  s.bezierCurveTo(0.07, 0.16, 0.05, 0.15, 0.03, 0.15);
  s.lineTo(-0.03, 0.15);
  s.bezierCurveTo(-0.06, 0.15, -0.08, 0.18, -0.1, 0.235);
  s.bezierCurveTo(-0.115, 0.275, -0.165, 0.27, -0.165, 0.22); // left horn (longer)
  s.bezierCurveTo(-0.165, 0.15, -0.12, 0.11, -0.12, 0.06);
  s.bezierCurveTo(-0.12, 0.01, -0.175, -0.02, -0.175, -0.08);
  s.bezierCurveTo(-0.18, -0.18, -0.11, -0.235, 0, -0.235);
  return s;
};
const pickguard = () => {
  const s = new THREE.Shape();
  s.moveTo(-0.03, 0.14);
  s.lineTo(0.035, 0.14);
  s.bezierCurveTo(0.08, 0.1, 0.1, 0.02, 0.09, -0.06);
  s.bezierCurveTo(0.08, -0.14, 0.02, -0.17, -0.04, -0.15);
  s.bezierCurveTo(-0.12, -0.12, -0.14, -0.04, -0.12, 0.03);
  s.bezierCurveTo(-0.1, 0.1, -0.06, 0.14, -0.03, 0.14);
  return s;
};

/** Electric guitar standing upright, back of the body at z = 0, strings facing +z. Origin = bottom of the body. */
export const Guitar: React.FC<{p?: V3; r?: V3; c?: string; scale?: number}> = ({p = [0, 0, 0], r = [0, 0, 0], c = '#e0453f', scale = 1}) => {
  const body = useMemo(guitarBody, []);
  const guard = useMemo(pickguard, []);
  const D = 0.045;
  const neckX = 0.0;
  return (
    <group position={p} rotation={r} scale={scale}>
      <group position={[0, 0.235, 0]}>
        <Flat shape={body} depth={D} c={c} />
        <Flat shape={guard} depth={0.004} c="#f4f1ea" p={[0, 0, D + 0.008]} />
        {/* pickups, bridge, knobs, jack */}
        {[0.06, -0.01].map((y) => (
          <group key={y}>
            <Box p={[neckX, y, D + 0.016]} s={[0.075, 0.022, 0.008]} c="#1b1b22" cast={false} />
            {Array.from({length: 6}, (_, i) => <mesh key={i} position={[neckX - 0.025 + i * 0.01, y, D + 0.021]}><sphereGeometry args={[0.003, 6, 4]} /><Basic c="#c9ced8" /></mesh>)}
          </group>
        ))}
        <Box p={[neckX, -0.1, D + 0.014]} s={[0.07, 0.03, 0.01]} c="#c9ced8" cast={false} />
        {[[0.075, -0.1], [0.095, -0.05], [0.06, -0.15]].map(([x, y], i) => <Cyl key={i} p={[x, y, D + 0.018]} r={0.012} h={0.016} c="#f4f1ea" rot={[Math.PI / 2, 0, 0]} />)}
        {/* strings over the body */}
        {Array.from({length: 6}, (_, i) => (
          <mesh key={i} position={[neckX - 0.0175 + i * 0.007, 0.1, D + 0.024]}><boxGeometry args={[0.0015, 0.42, 0.0015]} /><Basic c="#e6e8ee" /></mesh>
        ))}
      </group>
      {/* neck + fretboard + frets + dot inlays */}
      <group position={[neckX, 0.62, D * 0.6]}>
        <Box p={[0, 0, 0]} s={[0.052, 0.52, 0.026]} c="#e2b47a" />
        <Box p={[0, 0, 0.016]} s={[0.05, 0.52, 0.007]} c="#3b2416" cast={false} />
        {Array.from({length: 14}, (_, i) => <Box key={i} p={[0, 0.25 - i * 0.032 * Math.pow(0.97, i), 0.0205]} s={[0.05, 0.003, 0.003]} c="#d7dbe3" cast={false} />)}
        {[2, 4, 6, 8, 11].map((i) => <mesh key={i} position={[0, 0.235 - i * 0.031 * Math.pow(0.97, i), 0.021]}><circleGeometry args={[0.006, 10]} /><Basic c="#f4f1ea" /></mesh>)}
        {Array.from({length: 6}, (_, i) => <mesh key={i} position={[-0.0175 + i * 0.007, 0, 0.0225]}><boxGeometry args={[0.0013, 0.52, 0.0013]} /><Basic c="#e6e8ee" /></mesh>)}
      </group>
      {/* headstock with six tuners on one side */}
      <group position={[neckX + 0.012, 0.95, D * 0.6]} rotation={[-0.12, 0, 0]}>
        <RBox p={[0, 0, 0]} s={[0.075, 0.17, 0.02]} c="#e2b47a" rad={0.02} />
        {Array.from({length: 6}, (_, i) => (
          <group key={i} position={[-0.048, -0.065 + i * 0.026, 0]}>
            <Cyl p={[0, 0, 0]} r={0.006} h={0.025} c="#c9ced8" rot={[0, 0, Math.PI / 2]} />
            <Box p={[-0.018, 0, 0]} s={[0.012, 0.016, 0.006]} c="#c9ced8" />
          </group>
        ))}
        <Box p={[0, -0.09, 0.012]} s={[0.05, 0.006, 0.006]} c="#f4f1ea" />
      </group>
    </group>
  );
};

/** A-frame guitar stand; place the guitar at the same position with p.y = 0.1. */
export const GuitarStand: React.FC<{p?: V3; rotY?: number}> = ({p = [0, 0, 0], rotY = 0}) => (
  <group position={p} rotation={[0, rotY, 0]}>
    {[-0.13, 0.13].map((x) => <Box key={x} p={[x, 0.03, 0.12]} s={[0.03, 0.03, 0.2]} c="#2a2c36" />)}
    <Box p={[0, 0.1, 0.12]} s={[0.3, 0.03, 0.06]} c="#2a2c36" />
    <Box p={[0, 0.45, -0.04]} s={[0.025, 0.9, 0.025]} c="#2a2c36" r={[-0.12, 0, 0]} />
    <Box p={[0, 0.06, -0.12]} s={[0.025, 0.12, 0.2]} c="#2a2c36" r={[0.5, 0, 0]} />
    <Box p={[0, 0.88, 0.02]} s={[0.09, 0.02, 0.06]} c="#2a2c36" />
  </group>
);

/** Ukulele, origin at the body centre, strings facing +z. Body about 0.3 tall. */
export const Ukulele: React.FC<{p?: V3; r?: V3}> = ({p = [0, 0, 0], r = [0, 0, 0]}) => {
  const body = useMemo(() => {
    const s = new THREE.Shape();
    s.moveTo(0, -0.15);
    s.bezierCurveTo(0.1, -0.15, 0.11, -0.04, 0.075, 0.0);
    s.bezierCurveTo(0.06, 0.02, 0.085, 0.06, 0.08, 0.1);
    s.bezierCurveTo(0.07, 0.15, -0.07, 0.15, -0.08, 0.1);
    s.bezierCurveTo(-0.085, 0.06, -0.06, 0.02, -0.075, 0.0);
    s.bezierCurveTo(-0.11, -0.04, -0.1, -0.15, 0, -0.15);
    return s;
  }, []);
  const D = 0.05;
  return (
    <group position={p} rotation={r}>
      <Flat shape={body} depth={D} c="#c98a4b" p={[0, 0, -D / 2]} />
      <mesh position={[0, 0.035, D / 2 + 0.012]}><circleGeometry args={[0.03, 20]} /><Basic c="#2a1810" /></mesh>
      <Box p={[0, -0.085, D / 2 + 0.014]} s={[0.07, 0.016, 0.01]} c="#3b2416" cast={false} />
      <group position={[0, 0.27, 0.0]}>
        <Box p={[0, 0, 0]} s={[0.034, 0.26, 0.02]} c="#6b4226" />
        <Box p={[0, 0, 0.012]} s={[0.032, 0.26, 0.005]} c="#2a1810" cast={false} />
        {Array.from({length: 9}, (_, i) => <Box key={i} p={[0, 0.12 - i * 0.028, 0.0155]} s={[0.032, 0.0025, 0.0025]} c="#d7dbe3" cast={false} />)}
      </group>
      <group position={[0, 0.44, -0.005]} rotation={[-0.1, 0, 0]}>
        <RBox p={[0, 0, 0]} s={[0.055, 0.08, 0.018]} c="#4a2d1a" rad={0.012} />
        {[[-1, 0.02], [1, 0.02], [-1, -0.015], [1, -0.015]].map(([sd, y], i) => <Cyl key={i} p={[sd * 0.034, y, 0]} r={0.005} h={0.02} c="#c9ced8" rot={[0, 0, Math.PI / 2]} />)}
      </group>
      {Array.from({length: 4}, (_, i) => <mesh key={i} position={[-0.0105 + i * 0.007, 0.15, D / 2 + 0.02]}><boxGeometry args={[0.0013, 0.5, 0.0013]} /><Basic c="#f2efe6" /></mesh>)}
    </group>
  );
};

// ---------- vehicles ----------
/** Compact hatchback, nose toward +x, wheels on the ground. Rounded panels, real windows, lights, mirrors. */
export const Car: React.FC<{p?: V3; rotY?: number; c?: string; student?: boolean}> = ({p = [0, 0, 0], rotY = 0, c = '#e0605a', student}) => {
  const trim = '#22232b';
  const glass = '#a9d4ec';
  return (
    <group position={p} rotation={[0, rotY, 0]}>
      <RBox p={[0, 0.5, 0]} s={[2.3, 0.5, 1.15]} c={c} rad={0.12} />
      <RBox p={[-0.18, 0.92, 0]} s={[1.35, 0.48, 1.05]} c={c} rad={0.14} />
      {/* windows: windscreen, rear, two side windows each side split by a pillar */}
      <Box p={[0.5, 0.94, 0]} s={[0.03, 0.36, 0.92]} c={glass} r={[0, 0, 0.45]} cast={false} />
      <Box p={[-0.86, 0.94, 0]} s={[0.03, 0.34, 0.9]} c={glass} r={[0, 0, -0.3]} cast={false} />
      {[-1, 1].map((sd) => (
        <group key={sd}>
          <Box p={[0.08, 0.95, sd * 0.53]} s={[0.55, 0.3, 0.01]} c={glass} cast={false} />
          <Box p={[-0.5, 0.95, sd * 0.53]} s={[0.5, 0.3, 0.01]} c={glass} cast={false} />
          <Box p={[-0.21, 0.95, sd * 0.535]} s={[0.05, 0.32, 0.01]} c={trim} cast={false} />
          {/* door seams and handles */}
          <Box p={[-0.2, 0.52, sd * 0.578]} s={[0.012, 0.42, 0.005]} c="#00000033" cast={false} />
          <Box p={[0.45, 0.52, sd * 0.578]} s={[0.012, 0.42, 0.005]} c="#00000033" cast={false} />
          {[0.25, -0.38].map((x) => <Box key={x} p={[x, 0.66, sd * 0.585]} s={[0.12, 0.025, 0.02]} c={trim} cast={false} />)}
          {/* side mirror */}
          <RBox p={[0.55, 0.8, sd * 0.66]} s={[0.1, 0.08, 0.12]} c={c} rad={0.03} />
        </group>
      ))}
      {/* bumpers, grille, lights */}
      <RBox p={[1.15, 0.33, 0]} s={[0.1, 0.16, 1.18]} c={trim} rad={0.05} />
      <RBox p={[-1.15, 0.33, 0]} s={[0.1, 0.16, 1.18]} c={trim} rad={0.05} />
      <Box p={[1.16, 0.52, 0]} s={[0.02, 0.1, 0.5]} c={trim} cast={false} />
      {[-0.4, 0.4].map((z) => (
        <group key={z}>
          <mesh position={[1.16, 0.6, z]} rotation={[0, Math.PI / 2, 0]}><circleGeometry args={[0.075, 20]} /><Basic c="#fff6c2" /></mesh>
          <Box p={[-1.16, 0.62, z]} s={[0.02, 0.1, 0.16]} c="#ff3b3b" cast={false} />
        </group>
      ))}
      {/* wheels with tyres, hubcaps and arches */}
      {[[0.72, 0.56], [-0.72, 0.56], [0.72, -0.56], [-0.72, -0.56]].map(([x, z], i) => (
        <group key={i} position={[x, 0.26, z]}>
          <Cyl p={[0, 0, 0]} r={0.26} h={0.2} c="#1b1c22" rot={[Math.PI / 2, 0, 0]} seg={24} />
          <Cyl p={[0, 0, Math.sign(z) * 0.105]} r={0.15} h={0.02} c="#c9ced8" rot={[Math.PI / 2, 0, 0]} seg={20} />
          <Cyl p={[0, 0, Math.sign(z) * 0.118]} r={0.04} h={0.01} c="#8a8f99" rot={[Math.PI / 2, 0, 0]} seg={12} />
        </group>
      ))}
      {student && (
        <group position={[-0.18, 1.2, 0]}>
          <Box p={[0, 0.09, 0]} s={[0.7, 0.16, 0.06]} c="#FFD23F" />
          <mesh position={[0, 0.09, 0.032]}><planeGeometry args={[0.66, 0.12]} /><meshBasicMaterial map={label('STUDENT DRIVER', '#FFD23F', '#16181f')} toneMapped={false} /></mesh>
          <mesh position={[0, 0.09, -0.032]} rotation={[0, Math.PI, 0]}><planeGeometry args={[0.66, 0.12]} /><meshBasicMaterial map={label('STUDENT DRIVER', '#FFD23F', '#16181f')} toneMapped={false} /></mesh>
        </group>
      )}
    </group>
  );
};

const labelCache: Record<string, THREE.Texture> = {};
const label = (text: string, bg: string, fg: string) => {
  const k = text + bg + fg;
  if (labelCache[k]) return labelCache[k];
  const cv = document.createElement('canvas');
  cv.width = 512; cv.height = 96;
  const x = cv.getContext('2d')!;
  x.fillStyle = bg; x.fillRect(0, 0, 512, 96);
  x.fillStyle = fg; x.font = '900 58px Mont, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle';
  x.fillText(text, 256, 52);
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace;
  labelCache[k] = t;
  return t;
};

// ---------- street furniture ----------
export const LightPole: React.FC<{p: V3; rotY?: number}> = ({p, rotY = 0}) => (
  <group position={p} rotation={[0, rotY, 0]}>
    <Cyl p={[0, 0.1, 0]} r={0.12} h={0.2} c="#5a5f6b" />
    <Cyl p={[0, 2.2, 0]} r={0.05} h={4.2} c="#5a5f6b" r2={0.04} />
    <Box p={[0.35, 4.25, 0]} s={[0.75, 0.06, 0.06]} c="#5a5f6b" />
    <RBox p={[0.7, 4.18, 0]} s={[0.4, 0.1, 0.22]} c="#3a3f4b" rad={0.04} />
    <mesh position={[0.7, 4.12, 0]} rotation={[Math.PI / 2, 0, 0]}><planeGeometry args={[0.34, 0.16]} /><Basic c="#fff8dd" /></mesh>
  </group>
);

export const StopSign: React.FC<{p: V3; rotY?: number}> = ({p, rotY = 0}) => {
  const tex = useMemo(() => {
    const cv = document.createElement('canvas'); cv.width = cv.height = 256;
    const x = cv.getContext('2d')!;
    x.fillStyle = '#d62f2f'; x.beginPath();
    for (let i = 0; i < 8; i++) { const a = Math.PI / 8 + (i * Math.PI) / 4; x.lineTo(128 + Math.cos(a) * 124, 128 + Math.sin(a) * 124); }
    x.fill(); x.strokeStyle = '#fff'; x.lineWidth = 10; x.stroke();
    x.fillStyle = '#fff'; x.font = '900 78px Mont, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('STOP', 128, 134);
    const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; return t;
  }, []);
  return (
    <group position={p} rotation={[0, rotY, 0]}>
      <Cyl p={[0, 1.1, 0]} r={0.03} h={2.2} c="#9aa1ab" />
      <mesh position={[0, 2.1, 0.035]}><planeGeometry args={[0.6, 0.6]} /><meshBasicMaterial map={tex} transparent toneMapped={false} /></mesh>
    </group>
  );
};

export const Bench: React.FC<{p: V3; rotY?: number; c?: string}> = ({p, rotY = 0, c = '#8a5a3c'}) => (
  <group position={p} rotation={[0, rotY, 0]}>
    {[0, 1, 2].map((i) => <Box key={i} p={[0, 0.44, -0.12 + i * 0.12]} s={[1.5, 0.04, 0.1]} c={c} />)}
    {[0, 1].map((i) => <Box key={'b' + i} p={[0, 0.66 + i * 0.13, -0.24]} s={[1.5, 0.08, 0.04]} c={c} />)}
    {[-0.65, 0.65].map((x) => <Box key={x} p={[x, 0.3, 0]} s={[0.05, 0.6, 0.5]} c="#2a2c36" />)}
  </group>
);

export const TrashCan: React.FC<{p: V3}> = ({p}) => (
  <group position={p}>
    <Cyl p={[0, 0.42, 0]} r={0.24} h={0.84} c="#2f6f6b" r2={0.26} seg={20} />
    <Cyl p={[0, 0.86, 0]} r={0.27} h={0.05} c="#245854" seg={20} />
    <Box p={[0, 0.5, 0.24]} s={[0.2, 0.2, 0.02]} c="#f4f1ea" cast={false} />
  </group>
);

export const Bush: React.FC<{p: V3; s?: number; c?: string}> = ({p, s = 1, c = '#4f9a5a'}) => (
  <group position={p} scale={s}>
    {[[0, 0.3, 0, 0.38], [0.3, 0.25, 0.05, 0.3], [-0.28, 0.24, -0.04, 0.3], [0.05, 0.5, -0.05, 0.28]].map(([x, y, z, r], i) => (
      <mesh key={i} position={[x, y, z]} castShadow><sphereGeometry args={[r, 14, 10]} /><L c={i % 2 ? '#468d50' : c} /></mesh>
    ))}
  </group>
);

export const Tree: React.FC<{p: V3; s?: number}> = ({p, s = 1}) => (
  <group position={p} scale={s}>
    <Cyl p={[0, 1.1, 0]} r={0.12} h={2.2} c="#6b4a2b" r2={0.09} />
    {[[0, 2.6, 0, 0.95], [0.5, 2.3, 0.2, 0.65], [-0.5, 2.35, -0.1, 0.7], [0.1, 3.1, -0.1, 0.65]].map(([x, y, z, r], i) => (
      <mesh key={i} position={[x, y, z]} castShadow><sphereGeometry args={[r, 16, 12]} /><L c={i % 2 ? '#3f8a4c' : '#4f9a5a'} /></mesh>
    ))}
  </group>
);

export const FlagPole: React.FC<{p: V3}> = ({p}) => (
  <group position={p}>
    <Cyl p={[0, 2.5, 0]} r={0.04} h={5} c="#c9ced8" r2={0.03} />
    <mesh position={[0, 5.03, 0]}><sphereGeometry args={[0.07, 10, 8]} /><L c="#e6c35a" /></mesh>
    <group position={[0.42, 4.6, 0]}>
      {Array.from({length: 7}, (_, i) => <Box key={i} p={[0, 0.27 - i * 0.09, 0]} s={[0.8, 0.09, 0.01]} c={i % 2 ? '#ffffff' : '#d62f2f'} cast={false} />)}
      <Box p={[-0.22, 0.18, 0.006]} s={[0.36, 0.27, 0.01]} c="#2f4a7a" cast={false} />
    </group>
  </group>
);

export const TrafficLight: React.FC<{p: V3; rotY?: number; on?: 'red' | 'yellow' | 'green'}> = ({p, rotY = 0, on = 'green'}) => (
  <group position={p} rotation={[0, rotY, 0]}>
    <Cyl p={[0, 1.5, 0]} r={0.05} h={3} c="#3a3f4b" />
    <RBox p={[0, 3.25, 0]} s={[0.3, 0.8, 0.22]} c="#2a2c36" rad={0.05} />
    {(['red', 'yellow', 'green'] as const).map((k, i) => (
      <mesh key={k} position={[0, 3.5 - i * 0.25, 0.115]}><circleGeometry args={[0.08, 16]} /><Basic c={k === on ? ({red: '#ff4040', yellow: '#ffcf40', green: '#3ddc84'} as const)[k] : '#3a3c48'} /></mesh>
    ))}
  </group>
);

/** Sidewalk strip with a kerb, running along x at depth z. */
export const Sidewalk: React.FC<{z: number; w?: number; d?: number}> = ({z, w = 30, d = 1.6}) => (
  <group>
    <Box p={[0, 0.06, z]} s={[w, 0.12, d]} c="#c9c6bd" cast={false} />
    <Box p={[0, 0.08, z + d / 2]} s={[w, 0.16, 0.12]} c="#b5b1a6" cast={false} />
    {Array.from({length: Math.floor(w / 1.5)}, (_, i) => <Box key={i} p={[-w / 2 + i * 1.5, 0.121, z]} s={[0.02, 0.002, d]} c="#aaa69b" cast={false} />)}
  </group>
);

export const Crosswalk: React.FC<{p: V3; rotY?: number; n?: number}> = ({p, rotY = 0, n = 7}) => (
  <group position={p} rotation={[0, rotY, 0]}>
    {Array.from({length: n}, (_, i) => <mesh key={i} rotation={[-Math.PI / 2, 0, 0]} position={[-((n - 1) * 0.5) / 2 + i * 0.5, 0.012, 0]}><planeGeometry args={[0.3, 2.4]} /><Basic c="#f2efe6" /></mesh>)}
  </group>
);

/** Floor arrow painted on asphalt. */
export const RoadArrow: React.FC<{p: V3; rotY?: number}> = ({p, rotY = 0}) => {
  const shape = useMemo(() => {
    const s = new THREE.Shape();
    s.moveTo(-0.08, -0.5); s.lineTo(0.08, -0.5); s.lineTo(0.08, 0.1); s.lineTo(0.22, 0.1); s.lineTo(0, 0.5); s.lineTo(-0.22, 0.1); s.lineTo(-0.08, 0.1); s.closePath();
    return s;
  }, []);
  return (
    <mesh position={p} rotation={[-Math.PI / 2, 0, rotY]}><shapeGeometry args={[shape]} /><Basic c="#f2efe6" /></mesh>
  );
};

export const Cone: React.FC<{p: V3; down?: boolean}> = ({p, down}) => (
  <group position={p} rotation={down ? [0, 0.6, Math.PI / 2 - 0.15] : [0, 0, 0]}>
    <Cyl p={[0, 0.28, 0]} r={0.15} h={0.52} c="#ff7a2e" r2={0.02} seg={18} />
    <Cyl p={[0, 0.28, 0]} r={0.09} h={0.09} c="#ffffff" r2={0.075} seg={18} />
    <Cyl p={[0, 0.42, 0]} r={0.055} h={0.06} c="#ffffff" r2={0.045} seg={18} />
    <Box p={[0, 0.02, 0]} s={[0.36, 0.04, 0.36]} c="#ff7a2e" />
  </group>
);

/** Small building facade for street backgrounds: storefront with windows, awning and a sign. */
export const Storefront: React.FC<{p: V3; w?: number; h?: number; c?: string; awning?: string; sign?: string; rotY?: number}> = ({p, w = 3, h = 3.6, c = '#d9a46b', awning = '#2f6f6b', sign, rotY = 0}) => (
  <group position={p} rotation={[0, rotY, 0]}>
    <Box p={[0, h / 2, 0]} s={[w, h, 0.5]} c={c} />
    <Box p={[0, h + 0.08, 0]} s={[w + 0.1, 0.16, 0.6]} c="#00000022" />
    <Box p={[-w * 0.18, 0.95, 0.26]} s={[w * 0.5, 1.3, 0.03]} c="#9fc8de" cast={false} />
    <Box p={[w * 0.3, 0.9, 0.26]} s={[0.6, 1.8, 0.03]} c="#5a3a26" cast={false} />
    <Box p={[0, 1.8, 0.45]} s={[w, 0.08, 0.5]} c={awning} r={[0.35, 0, 0]} />
    {[0.3, 0.7].map((k) => <Box key={k} p={[(k - 0.5) * w, h - 0.8, 0.26]} s={[0.55, 0.7, 0.03]} c="#bcd9e8" cast={false} />)}
    {sign && (
      <mesh position={[0, 2.3, 0.27]}><planeGeometry args={[w * 0.6, 0.32]} /><meshBasicMaterial map={label(sign, '#16181f', '#ffffff')} toneMapped={false} /></mesh>
    )}
  </group>
);
