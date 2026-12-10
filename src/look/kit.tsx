// Look kit for the "reference" style: mood lighting, glows, and reusable room props.
import React, {useMemo} from 'react';
import * as THREE from 'three';

export type Mood = 'day' | 'night' | 'golden';

const tex = (w: number, h: number, draw: (c: CanvasRenderingContext2D) => void) => {
  const cv = document.createElement('canvas');
  cv.width = w; cv.height = h;
  draw(cv.getContext('2d')!);
  const t = new THREE.CanvasTexture(cv);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
};

/** Scene lights for a mood. Practical lights (lamps) are added by the props themselves. */
export const MoodLights: React.FC<{mood: Mood; sun?: [number, number, number]}> = ({mood, sun = [5, 10, 7]}) => {
  if (mood === 'night')
    return (
      <>
        <ambientLight intensity={0.35} color="#6c78c8" />
        <hemisphereLight args={['#4a5aa8', '#1c1830', 0.7]} />
        <directionalLight position={sun} intensity={0.9} color="#a9bcff" castShadow shadow-mapSize-width={2048} shadow-mapSize-height={2048} shadow-camera-left={-8} shadow-camera-right={8} shadow-camera-top={8} shadow-camera-bottom={-8} shadow-bias={-0.0004} shadow-radius={6} />
      </>
    );
  if (mood === 'golden')
    return (
      <>
        <ambientLight intensity={0.45} color="#ffd9b0" />
        <hemisphereLight args={['#ffe2c0', '#8a6a55', 0.9]} />
        <directionalLight position={sun} intensity={2.4} color="#ffc98a" castShadow shadow-mapSize-width={2048} shadow-mapSize-height={2048} shadow-camera-left={-10} shadow-camera-right={10} shadow-camera-top={10} shadow-camera-bottom={-10} shadow-bias={-0.0004} shadow-radius={6} />
      </>
    );
  return (
    <>
      <ambientLight intensity={0.6} />
      <hemisphereLight args={['#eef3ff', '#c7a27e', 1.0]} />
      <directionalLight position={sun} intensity={2.1} color="#fff3e2" castShadow shadow-mapSize-width={2048} shadow-mapSize-height={2048} shadow-camera-left={-10} shadow-camera-right={10} shadow-camera-top={10} shadow-camera-bottom={-10} shadow-bias={-0.0004} shadow-radius={6} />
    </>
  );
};

/** A soft additive halo: the cheap stand-in for bloom around lamps, bulbs and string lights. */
export const Glow: React.FC<{p: [number, number, number]; c: string; size?: number; o?: number}> = ({p, c, size = 0.6, o = 0.75}) => {
  const t = useMemo(
    () =>
      tex(128, 128, (x) => {
        const g = x.createRadialGradient(64, 64, 0, 64, 64, 64);
        g.addColorStop(0, 'rgba(255,255,255,1)');
        g.addColorStop(0.25, 'rgba(255,255,255,0.45)');
        g.addColorStop(1, 'rgba(255,255,255,0)');
        x.fillStyle = g;
        x.fillRect(0, 0, 128, 128);
      }),
    []
  );
  return (
    <sprite position={p} scale={[size, size, size]}>
      <spriteMaterial map={t} color={c} transparent opacity={o} blending={THREE.AdditiveBlending} depthWrite={false} toneMapped={false} />
    </sprite>
  );
};

const M: React.FC<{c: string}> = ({c}) => <meshStandardMaterial color={c} roughness={0.9} />;
const B: React.FC<{p: [number, number, number]; s: [number, number, number]; c: string; r?: [number, number, number]; cast?: boolean}> = ({p, s, c, r = [0, 0, 0], cast = true}) => (
  <mesh position={p} rotation={r} castShadow={cast} receiveShadow>
    <boxGeometry args={s} />
    <M c={c} />
  </mesh>
);

/** Desk lamp with a warm practical light. */
export const DeskLamp: React.FC<{p: [number, number, number]; c?: string; light?: number}> = ({p, c = '#2f3a5c', light = 3.2}) => (
  <group position={p}>
    <B p={[0, 0.02, 0]} s={[0.22, 0.04, 0.16]} c={c} />
    <mesh position={[0, 0.22, 0]} rotation={[0, 0, 0.25]}>
      <cylinderGeometry args={[0.012, 0.012, 0.42, 8]} />
      <M c={c} />
    </mesh>
    <mesh position={[0.07, 0.42, 0]} rotation={[0, 0, -0.9]}>
      <coneGeometry args={[0.11, 0.16, 18, 1, true]} />
      <meshStandardMaterial color={c} side={THREE.DoubleSide} />
    </mesh>
    <mesh position={[0.1, 0.38, 0]}>
      <sphereGeometry args={[0.035, 10, 8]} />
      <meshBasicMaterial color="#fff4cf" toneMapped={false} />
    </mesh>
    <Glow p={[0.12, 0.34, 0.02]} c="#ffcf7a" size={0.9} o={0.6} />
    <pointLight position={[0.14, 0.3, 0.05]} intensity={light} distance={4.5} decay={1.6} color="#ffbf6b" />
  </group>
);

/** A string of fairy lights hung in a sag between two points. */
export const StringLights: React.FC<{a: [number, number, number]; b: [number, number, number]; n?: number; sag?: number; colors?: string[]}> = ({a, b, n = 14, sag = 0.25, colors = ['#ffcf6b', '#ff8fa3', '#7fe3ff', '#b6ff8f', '#ffd9a0']}) => {
  const pts = Array.from({length: n}, (_, i) => {
    const k = i / (n - 1);
    return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k - Math.sin(k * Math.PI) * sag, a[2] + (b[2] - a[2]) * k] as [number, number, number];
  });
  const curve = useMemo(() => new THREE.CatmullRomCurve3(pts.map((q) => new THREE.Vector3(...q))), [a.join(), b.join(), n, sag]);
  return (
    <group>
      <mesh>
        <tubeGeometry args={[curve, 40, 0.006, 4, false]} />
        <meshBasicMaterial color="#222" />
      </mesh>
      {pts.map((q, i) => (
        <group key={i}>
          <mesh position={[q[0], q[1] - 0.04, q[2]]}>
            <sphereGeometry args={[0.028, 8, 6]} />
            <meshBasicMaterial color={colors[i % colors.length]} toneMapped={false} />
          </mesh>
          <Glow p={[q[0], q[1] - 0.04, q[2] + 0.01]} c={colors[i % colors.length]} size={0.28} o={0.7} />
        </group>
      ))}
    </group>
  );
};

/** Window onto a night (or day) city: sky gradient, moon, skyline with lit windows, optional bars. */
export const CityWindow: React.FC<{p: [number, number, number]; w: number; h: number; rotY?: number; night?: boolean; bars?: number}> = ({p, w, h, rotY = 0, night = true, bars = 0}) => {
  const t = useMemo(
    () =>
      tex(512, Math.round((512 * h) / w), (c) => {
        const H = c.canvas.height;
        const g = c.createLinearGradient(0, 0, 0, H);
        if (night) { g.addColorStop(0, '#141a45'); g.addColorStop(1, '#4b3f8f'); } else { g.addColorStop(0, '#8fd0ff'); g.addColorStop(1, '#dff2ff'); }
        c.fillStyle = g; c.fillRect(0, 0, 512, H);
        if (night) {
          c.fillStyle = '#fff'; for (let i = 0; i < 40; i++) c.fillRect((i * 137) % 512, (i * 71) % (H * 0.5), 2, 2);
          c.fillStyle = '#fff6d8'; c.beginPath(); c.arc(400, H * 0.22, 26, 0, Math.PI * 2); c.fill();
        }
        // skyline
        let x = 0, k = 0;
        while (x < 512) {
          const bw = 34 + ((k * 53) % 40), bh = H * (0.25 + ((k * 37) % 30) / 100);
          c.fillStyle = night ? ['#1e2250', '#262b62', '#2d2a6a'][k % 3] : ['#9fb3c8', '#8aa0b8', '#b3c2d4'][k % 3];
          c.fillRect(x, H - bh, bw, bh);
          if (night) {
            for (let yy = H - bh + 8; yy < H - 6; yy += 14) for (let xx = x + 5; xx < x + bw - 6; xx += 10) if ((xx * 7 + yy * 3 + k) % 5 < 2) { c.fillStyle = (xx + yy) % 3 ? '#ffd27a' : '#ffe9b8'; c.fillRect(xx, yy, 5, 7); }
          }
          x += bw + 4; k++;
        }
      }),
    [w, h, night]
  );
  return (
    <group position={p} rotation={[0, rotY, 0]}>
      <mesh position={[0, 0, -0.01]}>
        <planeGeometry args={[w + 0.16, h + 0.16]} />
        <M c="#3a3f55" />
      </mesh>
      <mesh>
        <planeGeometry args={[w, h]} />
        <meshBasicMaterial map={t} toneMapped={false} />
      </mesh>
      {Array.from({length: bars}, (_, i) => (
        <mesh key={i} position={[-w / 2 + ((i + 1) * w) / (bars + 1), 0, 0.03]} castShadow>
          <cylinderGeometry args={[0.022, 0.022, h, 8]} />
          <M c="#2a2d3d" />
        </mesh>
      ))}
      {night && <Glow p={[w * 0.28, h * 0.28, 0.05]} c="#cfd8ff" size={0.6} o={0.35} />}
    </group>
  );
};

/** Photos / drawings taped to a wall. */
export const Photos: React.FC<{p: [number, number, number]; rotY?: number; n?: number}> = ({p, rotY = 0, n = 4}) => {
  const cols = ['#ffd2a6', '#a6e3ff', '#ffb3c7', '#c8ffb0', '#fff1a6', '#d7c2ff'];
  return (
    <group position={p} rotation={[0, rotY, 0]}>
      {Array.from({length: n}, (_, i) => (
        <group key={i} position={[(i % 3) * 0.3 - 0.3, Math.floor(i / 3) * -0.36, 0.005 * i]} rotation={[0, 0, ((i * 37) % 11 - 5) * 0.03]}>
          <mesh>
            <planeGeometry args={[0.24, 0.3]} />
            <meshStandardMaterial color="#f7f2e8" />
          </mesh>
          <mesh position={[0, 0.03, 0.002]}>
            <planeGeometry args={[0.19, 0.19]} />
            <meshStandardMaterial color={cols[i % cols.length]} />
          </mesh>
          <mesh position={[0, 0.15, 0.004]}>
            <planeGeometry args={[0.08, 0.03]} />
            <meshStandardMaterial color="#e8dcb5" transparent opacity={0.85} />
          </mesh>
        </group>
      ))}
    </group>
  );
};

/** A short stack of books. */
export const Books: React.FC<{p: [number, number, number]; n?: number; rotY?: number}> = ({p, n = 4, rotY = 0}) => {
  const cols = ['#e2574c', '#3b7dd8', '#f2c94c', '#2fa37a', '#9b59b6', '#f08a4b'];
  return (
    <group position={p} rotation={[0, rotY, 0]}>
      {Array.from({length: n}, (_, i) => (
        <B key={i} p={[((i * 13) % 5 - 2) * 0.01, 0.025 + i * 0.05, 0]} s={[0.3 - (i % 3) * 0.03, 0.045, 0.21]} c={cols[i % cols.length]} r={[0, ((i * 29) % 7 - 3) * 0.06, 0]} />
      ))}
    </group>
  );
};

export {B as KitBox};
