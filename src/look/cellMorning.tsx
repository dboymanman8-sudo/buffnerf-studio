// The EP01 home location in the template look: prison cell at sunrise.
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {Glow, StringLights, Books, Photos, KitBox as B} from './kit';
import {canvasTex} from '../set/Cafe';

const M = ({c}: {c: string}) => <meshLambertMaterial color={c} />;

export const Poster: React.FC<{p: [number, number, number]; w: number; h: number; draw: (c: CanvasRenderingContext2D, W: number, H: number) => void; rotY?: number}> = ({p, w, h, draw, rotY = 0}) => {
  const t = useMemo(() => canvasTex(Math.round(w * 300), Math.round(h * 300), (c) => draw(c, c.canvas.width, c.canvas.height)), [w, h]);
  return (
    <mesh position={p} rotation={[0, rotY, 0]}>
      <planeGeometry args={[w, h]} />
      <meshBasicMaterial map={t} toneMapped={false} />
    </mesh>
  );
};

/** Prison cell at sunrise: the EP01 home location in the template look. Back wall z = -2.4, left wall x = -2.8, bars at x = 2.7. */
export const CellMorning: React.FC = () => {
  const sky = (c: CanvasRenderingContext2D, W: number, H: number) => {
    const g = c.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, '#ffb36b'); g.addColorStop(0.6, '#ffd9a0'); g.addColorStop(1, '#fff1d6');
    c.fillStyle = g; c.fillRect(0, 0, W, H);
    c.fillStyle = '#fff6df'; c.beginPath(); c.arc(W * 0.62, H * 0.62, H * 0.2, 0, Math.PI * 2); c.fill();
    c.fillStyle = '#c98a6a'; c.fillRect(0, H * 0.78, W, H * 0.22);
    c.fillStyle = '#b07658'; for (let i = 0; i < 6; i++) c.fillRect(i * W * 0.18, H * 0.7, W * 0.04, H * 0.3);
  };
  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[12, 10]} />
        <M c="#8b8fa6" />
      </mesh>
      {/* two-tone walls */}
      {[
        {p: [0, 0, -2.4] as [number, number, number], r: 0},
        {p: [-2.8, 0, 0] as [number, number, number], r: Math.PI / 2},
      ].map((w, i) => (
        <group key={i} position={w.p} rotation={[0, w.r, 0]}>
          <mesh position={[0, 0.6, 0]} receiveShadow><planeGeometry args={[12, 1.2]} /><M c={i ? '#3d7a80' : '#448890'} /></mesh>
          <mesh position={[0, 1.22, 0.004]}><planeGeometry args={[12, 0.06]} /><M c="#f2e6cc" /></mesh>
          <mesh position={[0, 2.4, 0]} receiveShadow><planeGeometry args={[12, 2.4]} /><M c={i ? '#e4d2b4' : '#efdfc2'} /></mesh>
        </group>
      ))}
      {/* barred window with sunrise + light beam */}
      <Poster p={[0.6, 2.45, -2.355]} w={1.2} h={0.75} draw={sky} />
      <B p={[0.6, 2.45, -2.385]} s={[1.36, 0.91, 0.02]} c="#5a5f74" cast={false} />
      {Array.from({length: 4}, (_, i) => (
        <mesh key={i} position={[0.6 - 0.45 + i * 0.3, 2.45, -2.32]}>
          <cylinderGeometry args={[0.022, 0.022, 0.75, 8]} />
          <M c="#2f3344" />
        </mesh>
      ))}
      <mesh position={[0.45, 1.3, -1.2]} rotation={[-0.75, 0.05, 0]}>
        <planeGeometry args={[1.2, 3.0]} />
        <meshBasicMaterial color="#ffd38a" transparent opacity={0.13} depthWrite={false} blending={THREE.AdditiveBlending} toneMapped={false} />
      </mesh>
      <Glow p={[0.6, 2.45, -2.3]} c="#ffcf8a" size={2.0} o={0.5} />
      {/* bunk bed */}
      {[0.25, 1.7].map((y, i) => (
        <group key={i}>
          <B p={[-2.15, y, -1.2]} s={[1.0, 0.07, 2.1]} c="#3b4258" />
          <B p={[-2.15, y + 0.09, -1.2]} s={[0.92, 0.12, 2.0]} c="#f1ebdd" />
          <B p={[-2.15, y + 0.17, -0.85]} s={[0.96, 0.06, 1.35]} c={i ? '#e0605a' : '#4f62d6'} />
          <B p={[-2.15, y + 0.2, -2.0]} s={[0.62, 0.12, 0.32]} c="#ffffff" />
        </group>
      ))}
      {[[-2.62, -2.22], [-1.68, -2.22], [-2.62, -0.18], [-1.68, -0.18]].map(([x, z], i) => <B key={i} p={[x, 1.05, z]} s={[0.06, 2.1, 0.06]} c="#3b4258" />)}
      {/* tally marks, photos, string lights on the left wall */}

      <Photos p={[-2.77, 2.3, -1.35]} rotY={Math.PI / 2} n={4} />
      <StringLights a={[-2.75, 3.1, -2.35]} b={[-2.75, 3.05, 0.4]} n={12} sag={0.18} />
      <StringLights a={[-2.7, 3.15, -2.36]} b={[1.6, 3.15, -2.36]} n={12} sag={0.16} />
      {/* steel sink, shelf with books and a radio */}
      <B p={[1.85, 0.8, -2.15]} s={[0.6, 0.12, 0.45]} c="#c9ced8" />
      <B p={[1.85, 0.4, -2.25]} s={[0.12, 0.8, 0.12]} c="#a9afbd" />
      <B p={[1.85, 1.75, -2.3]} s={[0.9, 0.04, 0.2]} c="#8a5a3c" />
      <Books p={[1.62, 1.77, -2.3]} n={3} rotY={0.1} />
      <B p={[2.08, 1.86, -2.3]} s={[0.28, 0.16, 0.1]} c="#e0605a" />
      {/* towel mat and cell bars */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0.2, 0.012, -0.5]} receiveShadow>
        <planeGeometry args={[1.6, 1.0]} />
        <M c="#6a8fd6" />
      </mesh>
      {Array.from({length: 8}, (_, i) => (
        <mesh key={i} position={[2.7, 1.7, -2.2 + i * 0.42]} castShadow>
          <cylinderGeometry args={[0.032, 0.032, 3.4, 8]} />
          <M c="#2f3344" />
        </mesh>
      ))}
    </group>
  );
};

