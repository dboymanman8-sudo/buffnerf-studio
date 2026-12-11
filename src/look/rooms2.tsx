// Library rooms in the template look. Every room is laid out like a real place: walls meet,
// doors and windows sit in walls, furniture is at real heights (counters 0.9, tables 0.75, seats 0.45).
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {Glow, StringLights, CityWindow, KitBox as B} from './kit';
import {Plant, Sign, canvasTex} from '../set/Cafe';
import {Poster} from './cellMorning';
import {TrashCan} from './objects';

const M = ({c}: {c: string}) => <meshLambertMaterial color={c} />;

const Planks: React.FC<{w: number; d: number; tones: string[]; x?: number; z?: number}> = ({w, d, tones, x = 0, z = 0}) => {
  const t = useMemo(
    () =>
      canvasTex(1024, 1024, (c) => {
        for (let i = 0; i < 16; i++) {
          c.fillStyle = tones[i % tones.length];
          c.fillRect(0, i * 64, 1024, 64);
          c.fillStyle = 'rgba(60,30,15,0.3)';
          c.fillRect(0, i * 64, 1024, 3);
          c.fillRect(((i * 397) % 900) + 60, i * 64, 3, 64);
        }
      }, [w / 5, d / 5]),
    []
  );
  return (
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[x, 0, z]} receiveShadow>
      <planeGeometry args={[w, d]} />
      <meshLambertMaterial map={t} />
    </mesh>
  );
};

/** Two walls (back at z = backZ, left at x = leftX) meeting in a corner, with a baseboard. */
const Corner: React.FC<{backZ: number; leftX: number; back: string; left: string; base: string; h?: number}> = ({backZ, leftX, back, left, base, h = 3.4}) => (
  <group>
    <mesh position={[0, h / 2, backZ]} receiveShadow><planeGeometry args={[14, h]} /><M c={back} /></mesh>
    <mesh position={[leftX, h / 2, 0]} rotation={[0, Math.PI / 2, 0]} receiveShadow><planeGeometry args={[14, h]} /><M c={left} /></mesh>
    <B p={[0, 0.06, backZ + 0.02]} s={[14, 0.12, 0.04]} c={base} cast={false} />
    <B p={[leftX + 0.02, 0.06, 0]} s={[0.04, 0.12, 14]} c={base} cast={false} />
  </group>
);

/** Closes the open sides of a room (right wall and the wall behind the camera) so any reverse or side angle lands on
 *  a finished wall, never on the background colour. */
const Shell: React.FC<{rightX: number; frontZ: number; right: string; front: string; base: string; h?: number}> = ({rightX, frontZ, right, front, base, h = 3.4}) => (
  <group>
    <mesh position={[rightX, h / 2, 0]} rotation={[0, -Math.PI / 2, 0]} receiveShadow><planeGeometry args={[14, h]} /><M c={right} /></mesh>
    <mesh position={[0, h / 2, frontZ]} rotation={[0, Math.PI, 0]} receiveShadow><planeGeometry args={[14, h]} /><M c={front} /></mesh>
    <B p={[rightX - 0.02, 0.06, 0]} s={[0.04, 0.12, 14]} c={base} cast={false} />
    <B p={[0, 0.06, frontZ - 0.02]} s={[14, 0.12, 0.04]} c={base} cast={false} />
  </group>
);

/** A plain interior door with frame and handle, placed against a wall (rotY turns it to face into the room). */
const Door: React.FC<{p: [number, number, number]; rotY?: number; c?: string; glass?: boolean}> = ({p, rotY = 0, c = '#8a5a3c', glass}) => (
  <group position={p} rotation={[0, rotY, 0]}>
    <B p={[0, 1.05, 0]} s={[1.0, 2.15, 0.06]} c="#f4f1ea" cast={false} />
    <B p={[0, 1.02, 0.03]} s={[0.86, 2.04, 0.04]} c={glass ? '#9fc8de' : c} cast={false} />
    {glass && <B p={[0, 1.02, 0.05]} s={[0.06, 2.04, 0.02]} c="#3a3f4b" cast={false} />}
    <mesh position={[0.33, 1.0, 0.07]}><sphereGeometry args={[0.035, 10, 8]} /><M c="#e6c35a" /></mesh>
  </group>
);

const WallClock: React.FC<{p: [number, number, number]; time: string; rotY?: number}> = ({p, time, rotY = 0}) => (
  <group position={p} rotation={[0, rotY, 0]}>
    <mesh rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.22, 0.22, 0.04, 28]} /><M c="#2a2c36" /></mesh>
    <Poster p={[0, 0, 0.025]} w={0.34} h={0.34} draw={(c, W, H) => {
      c.fillStyle = '#fbf6ea'; c.beginPath(); c.arc(W / 2, H / 2, W / 2, 0, Math.PI * 2); c.fill();
      const [hh, mm] = time.split(':').map(Number);
      const hand = (a: number, l: number, w: number) => { c.strokeStyle = '#1b1d2a'; c.lineWidth = w; c.lineCap = 'round'; c.beginPath(); c.moveTo(W / 2, H / 2); c.lineTo(W / 2 + Math.sin(a) * l, H / 2 - Math.cos(a) * l); c.stroke(); };
      hand(((hh % 12) + mm / 60) / 12 * Math.PI * 2, W * 0.22, W * 0.05);
      hand(mm / 60 * Math.PI * 2, W * 0.34, W * 0.03);
    }} />
  </group>
);

const Pendant: React.FC<{p: [number, number, number]; c?: string}> = ({p, c = '#ffcf7a'}) => (
  <group position={p}>
    <mesh position={[0, 0.5, 0]}><cylinderGeometry args={[0.008, 0.008, 1.0, 6]} /><M c="#2a2c36" /></mesh>
    <mesh><coneGeometry args={[0.2, 0.22, 20, 1, true]} /><meshBasicMaterial color="#2f3344" side={THREE.DoubleSide} /></mesh>
    <mesh position={[0, -0.08, 0]}><sphereGeometry args={[0.07, 12, 8]} /><meshBasicMaterial color="#fff3c9" toneMapped={false} /></mesh>
    <Glow p={[0, -0.15, 0]} c={c} size={1.3} o={0.45} />
  </group>
);

const Chair: React.FC<{p: [number, number, number]; rotY?: number; c: string}> = ({p, rotY = 0, c}) => (
  <group position={p} rotation={[0, rotY, 0]}>
    <B p={[0, 0.45, 0]} s={[0.42, 0.05, 0.42]} c={c} />
    <B p={[0, 0.72, -0.19]} s={[0.42, 0.5, 0.04]} c={c} />
    {[[-0.18, -0.18], [0.18, -0.18], [-0.18, 0.18], [0.18, 0.18]].map(([x, z], i) => <B key={i} p={[x, 0.22, z]} s={[0.035, 0.44, 0.035]} c="#3a3f4b" />)}
  </group>
);

const sky = (c: CanvasRenderingContext2D, W: number, H: number) => {
  const g = c.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, '#8fd0f5'); g.addColorStop(1, '#d9f0fb');
  c.fillStyle = g; c.fillRect(0, 0, W, H);
  c.fillStyle = '#ffffff';
  [[0.25, 0.3], [0.7, 0.22]].forEach(([x, y]) => { c.beginPath(); c.arc(W * x, H * y, H * 0.08, 0, 7); c.arc(W * x + H * 0.08, H * y, H * 0.1, 0, 7); c.arc(W * x + H * 0.18, H * y, H * 0.07, 0, 7); c.fill(); });
  c.fillStyle = '#b9c6d6';
  for (let i = 0; i < 7; i++) c.fillRect(i * W * 0.15, H * (0.55 + ((i * 37) % 20) / 100), W * 0.12, H);
};

/** Window set into a wall: frame, sill, sky with buildings. */
const DayWindow: React.FC<{p: [number, number, number]; w: number; h: number; rotY?: number}> = ({p, w, h, rotY = 0}) => (
  <group position={p} rotation={[0, rotY, 0]}>
    <Poster p={[0, 0, 0.01]} w={w} h={h} draw={sky} />
    <B p={[0, 0, -0.005]} s={[w + 0.14, h + 0.14, 0.02]} c="#ffffff" cast={false} />
    <B p={[0, 0, 0.03]} s={[0.04, h, 0.03]} c="#ffffff" cast={false} />
    <B p={[0, -h / 2 - 0.06, 0.08]} s={[w + 0.24, 0.05, 0.16]} c="#ffffff" />
  </group>
);

/** Apartment kitchen + living corner, morning. Island with the stove faces the camera; couch on the right. */
export const KitchenAM: React.FC<{clock?: string}> = ({clock = '7:42'}) => (
  <group>
    <Planks w={14} d={12} tones={['#c48a5a', '#b97f50', '#cc9364', '#be8555']} />
    <Corner backZ={-3} leftX={-4} back="#f4e6c8" left="#ecdcbc" base="#d8c7a4" />
    {/* tile backsplash band behind the counter */}
    <mesh position={[-1.6, 1.2, -2.99]}><planeGeometry args={[3.6, 0.6]} /><M c="#8fd3c7" /></mesh>
    {/* back counter: base cabinets, top, sink under the window, toaster, upper cabinets */}
    <B p={[-1.6, 0.45, -2.7]} s={[3.6, 0.9, 0.6]} c="#4f9a94" />
    <B p={[-1.6, 0.92, -2.7]} s={[3.7, 0.05, 0.64]} c="#efebe2" />
    <B p={[-1.6, 0.93, -2.7]} s={[0.7, 0.03, 0.4]} c="#b9c0cc" cast={false} />
    <DayWindow p={[-1.6, 1.9, -2.98]} w={1.3} h={0.9} />
    <B p={[-2.15, 1.05, -2.72]} s={[0.36, 0.22, 0.22]} c="#e0605a" />
    {[-3.0, -0.2].map((x) => <B key={x} p={[x, 2.25, -2.82]} s={[1.0, 0.7, 0.34]} c="#4f9a94" />)}
    {/* fridge with magnets */}
    <B p={[1.0, 1.0, -2.65]} s={[0.85, 2.0, 0.7]} c="#f2f2f2" />
    <B p={[1.37, 1.25, -2.29]} s={[0.04, 0.5, 0.04]} c="#b9c0cc" />
    {['#FFD23F', '#47E1D0', '#FF5A5F'].map((c, i) => <B key={c} p={[0.8 + i * 0.16, 1.5 - i * 0.1, -2.295]} s={[0.1, 0.1, 0.02]} c={c} cast={false} />)}
    {/* island with the stove: you cook facing the camera */}
    <B p={[-0.6, 0.45, -1.0]} s={[1.8, 0.9, 0.8]} c="#2f6f6b" />
    <B p={[-0.6, 0.92, -1.0]} s={[1.9, 0.05, 0.9]} c="#efebe2" />
    <B p={[-0.6, 0.95, -1.0]} s={[0.7, 0.02, 0.5]} c="#1c1d24" cast={false} />
    {[[-0.75, -1.1], [-0.45, -1.1], [-0.75, -0.88], [-0.45, -0.88]].map(([x, z], i) => (
      <mesh key={i} position={[x, 0.965, z]} rotation={[-Math.PI / 2, 0, 0]}><ringGeometry args={[0.05, 0.075, 20]} /><meshBasicMaterial color="#5a5d6b" /></mesh>
    ))}
    {/* living corner: couch, side lamp, rug, plant, front door on the left wall */}
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[2.5, 0.012, -0.6]} receiveShadow><circleGeometry args={[1.3, 40]} /><M c="#e9a24b" /></mesh>
    <group position={[2.9, 0, -1.4]} rotation={[0, -0.6, 0]}>
      <B p={[0, 0.25, 0]} s={[1.9, 0.4, 0.85]} c="#5566e0" />
      <B p={[0, 0.6, -0.36]} s={[1.9, 0.6, 0.18]} c="#4b5ad0" />
      {[-0.92, 0.92].map((x) => <B key={x} p={[x, 0.4, 0]} s={[0.18, 0.55, 0.85]} c="#4b5ad0" />)}
    </group>
    <Plant x={-3.5} z={-2.0} s={0.6} />
    <B p={[-3.98, 1.05, 0.4]} s={[0.04, 2.1, 0.95]} c="#8a5a3c" cast={false} />
    <mesh position={[-3.95, 1.05, 0.75]}><sphereGeometry args={[0.035, 8, 6]} /><meshBasicMaterial color="#e6c35a" /></mesh>
    {/* counter clutter: kettle, fruit bowl, knife block, dish rack, cutting board */}
    <mesh position={[-0.9, 1.04, -2.72]}><cylinderGeometry args={[0.09, 0.11, 0.2, 16]} /><M c="#f2f2f2" /></mesh>
    <mesh position={[-0.9, 1.16, -2.72]}><sphereGeometry args={[0.05, 10, 8]} /><M c="#2a2c36" /></mesh>
    <mesh position={[-0.15, 0.98, -2.7]} scale={[1, 0.45, 1]}><sphereGeometry args={[0.16, 16, 10]} /><M c="#e9dcc4" /></mesh>
    {[['#ff7a2e', -0.2, 0.0], ['#e0453f', -0.1, 0.04], ['#f2c94c', -0.15, -0.06]].map(([c, x, z], i) => <mesh key={i} position={[x as number, 1.05, -2.7 + (z as number)]}><sphereGeometry args={[0.05, 12, 8]} /><M c={c as string} /></mesh>)}
    <B p={[-3.25, 1.06, -2.78]} s={[0.14, 0.22, 0.16]} c="#6b4430" />
    {[0, 1, 2].map((i) => <B key={i} p={[-3.29 + i * 0.04, 1.22, -2.78]} s={[0.015, 0.1, 0.03]} c="#2a2c36" />)}
    <B p={[-1.05, 0.955, -2.6]} s={[0.4, 0.02, 0.28]} c="#c98a4b" />
    {/* bar stools at both ends of the island */}
    {[-1.75, 0.55].map((x) => (
      <group key={x} position={[x, 0, -0.75]}>
        <mesh position={[0, 0.7, 0]}><cylinderGeometry args={[0.18, 0.18, 0.06, 18]} /><M c="#FFD23F" /></mesh>
        <mesh position={[0, 0.35, 0]}><cylinderGeometry args={[0.025, 0.025, 0.7, 8]} /><M c="#2a2c36" /></mesh>
        <mesh position={[0, 0.25, 0]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[0.12, 0.012, 6, 20]} /><M c="#2a2c36" /></mesh>
        <mesh position={[0, 0.02, 0]}><cylinderGeometry args={[0.16, 0.16, 0.03, 18]} /><M c="#2a2c36" /></mesh>
      </group>
    ))}
    {/* living corner: coffee table, TV on a stand facing the couch, bookshelf by the door */}
    <B p={[2.15, 0.36, -0.4]} s={[0.9, 0.06, 0.5]} c="#8a5a3c" />
    {[[1.75, -0.6], [2.55, -0.6], [1.75, -0.2], [2.55, -0.2]].map(([x, z], i) => <B key={i} p={[x, 0.17, z]} s={[0.05, 0.34, 0.05]} c="#5a3a26" />)}
    <mesh position={[2.0, 0.42, -0.35]}><cylinderGeometry args={[0.05, 0.04, 0.1, 12]} /><M c="#47E1D0" /></mesh>
    <Shell rightX={4.0} frontZ={5.9} right="#ecdcbc" front="#f0e1c2" base="#d8c7a4" />
    {/* wall behind the camera: TV unit facing the couch, framed photos, coat rack, plant, light switch */}
    <group position={[2.4, 0, 5.6]} rotation={[0, Math.PI, 0]}>
      <B p={[0, 0.25, 0]} s={[1.8, 0.5, 0.4]} c="#3a3f4b" />
      <B p={[0, 1.15, 0.12]} s={[1.4, 0.8, 0.05]} c="#16181f" />
      <B p={[0, 1.15, 0.15]} s={[1.32, 0.72, 0.01]} c="#2a3050" cast={false} />
      <B p={[-0.55, 0.6, 0]} s={[0.3, 0.2, 0.25]} c="#e9dcc4" />
    </group>
    <group position={[-1.0, 1.7, 5.86]} rotation={[0, Math.PI, 0]}>
      {[[-0.4, 0, '#e0605a'], [0.15, 0.15, '#47E1D0'], [0.6, -0.1, '#FFD23F']].map(([x, y, c], i) => (
        <group key={i} position={[x as number, y as number, 0]}>
          <B p={[0, 0, 0]} s={[0.42, 0.34, 0.03]} c="#2a2c36" cast={false} />
          <B p={[0, 0, 0.02]} s={[0.34, 0.26, 0.01]} c={c as string} cast={false} />
        </group>
      ))}
    </group>
    <group position={[-3.4, 0, 5.4]}>
      <mesh position={[0, 0.9, 0]}><cylinderGeometry args={[0.025, 0.025, 1.8, 8]} /><M c="#5a3a26" /></mesh>
      <mesh position={[0, 0.02, 0]}><cylinderGeometry args={[0.22, 0.22, 0.03, 16]} /><M c="#5a3a26" /></mesh>
      <B p={[0.05, 1.4, 0.05]} s={[0.42, 0.55, 0.14]} c="#FFD23F" />
      <mesh position={[-0.1, 1.72, 0]}><sphereGeometry args={[0.13, 12, 8]} /><M c="#3f8f5a" /></mesh>
    </group>
    <Plant x={3.5} z={5.4} s={0.75} />
    <B p={[0.6, 1.3, 5.88]} s={[0.08, 0.12, 0.02]} c="#f4f1ea" cast={false} />
    <group position={[-3.8, 0, -0.9]}>
      <B p={[0, 0.9, 0]} s={[0.35, 1.8, 0.9]} c="#8a5a3c" />
      {[0.35, 0.8, 1.25].map((y, j) => Array.from({length: 7}, (_, i) => (
        <B key={`${j}${i}`} p={[0.08, y + 0.12, -0.35 + i * 0.11]} s={[0.2, 0.24 + ((i * 5 + j) % 3) * 0.03, 0.08]} c={['#e2574c', '#3b7dd8', '#f2c94c', '#2fa37a', '#9b59b6'][(i + j) % 5]} />
      )))}
    </group>
    <TrashCan p={[0.5, 0, -2.75]} />
    <WallClock p={[0.2, 2.3, -2.98]} time={clock} />
    <Pendant p={[-0.6, 2.4, -1.0]} />
    <Poster p={[2.4, 2.0, -2.98]} w={0.7} h={0.9} draw={(c, W, H) => {
      c.fillStyle = '#FF5A5F'; c.fillRect(0, 0, W, H);
      c.fillStyle = '#FFD23F'; c.beginPath(); c.arc(W / 2, H * 0.42, W * 0.28, 0, 7); c.fill();
      c.fillStyle = '#fff'; c.font = `900 ${Math.round(W * 0.14)}px Mont`; c.textAlign = 'center'; c.fillText('GOOD VIBES', W / 2, H * 0.86);
    }} />
  </group>
);

/** Coffee shop, daytime. Counter runs left-right; barista behind it faces the camera, customers in front. */
export const CoffeeShop: React.FC = () => {
  const brick = useMemo(
    () =>
      canvasTex(512, 512, (c) => {
        c.fillStyle = '#e9d2b6'; c.fillRect(0, 0, 512, 512);
        for (let r = 0; r < 16; r++)
          for (let k = -1; k < 9; k++) {
            c.fillStyle = ['#b9654a', '#c46f52', '#ad5c43'][(r + k) % 3];
            c.fillRect(k * 64 + (r % 2) * 32 + 3, r * 32 + 3, 58, 26);
          }
      }, [6, 2]),
    []
  );
  return (
    <group>
      <Planks w={14} d={12} tones={['#7a5238', '#6f4a32', '#83583c', '#744e35']} />
      <mesh position={[0, 1.7, -3.2]} receiveShadow><planeGeometry args={[14, 3.4]} /><meshLambertMaterial map={brick} /></mesh>
      <mesh position={[-4, 1.7, 0]} rotation={[0, Math.PI / 2, 0]} receiveShadow><planeGeometry args={[14, 3.4]} /><M c="#e9dcc4" /></mesh>
      {/* menu boards */}
      {[-1.5, 0.3].map((x, i) => (
        <Poster key={x} p={[x, 2.45, -3.18]} w={1.4} h={0.85} draw={(c, W, H) => {
          c.fillStyle = '#23262f'; c.fillRect(0, 0, W, H);
          c.strokeStyle = '#c9a36b'; c.lineWidth = W * 0.02; c.strokeRect(W * 0.02, H * 0.03, W * 0.96, H * 0.94);
          c.fillStyle = '#ffffff'; c.font = `800 ${Math.round(H * 0.13)}px Mont`; c.textAlign = 'left';
          (i ? [['LATTE', '4.50'], ['MOCHA', '5.00'], ['CHAI', '4.25']] : [['ESPRESSO', '3.00'], ['FLAT WHITE', '4.25'], ['COLD BREW', '4.75']]).forEach(([n, pr], j) => {
            c.fillText(n, W * 0.08, H * (0.32 + j * 0.24));
            c.textAlign = 'right'; c.fillText(pr, W * 0.92, H * (0.32 + j * 0.24)); c.textAlign = 'left';
          });
        }} />
      ))}
      <Sign text={['THE DAILY GRIND']} w={2.2} h={0.38} bg="#2f6f6b" fg="#ffffff" size={70} position={[2.6, 2.6, -3.15]} />
      {/* back shelf with cups, espresso machine, grinder */}
      <B p={[-0.6, 1.5, -3.05]} s={[3.6, 0.05, 0.26]} c="#8a5a3c" />
      {Array.from({length: 9}, (_, i) => <mesh key={i} position={[-2.1 + i * 0.36, 1.6, -3.05]}><cylinderGeometry args={[0.06, 0.05, 0.14, 12]} /><M c={['#ffffff', '#47E1D0', '#FFD23F'][i % 3]} /></mesh>)}
      <B p={[-0.6, 0.45, -2.85]} s={[4.2, 0.9, 0.5]} c="#6b4430" />
      <B p={[-0.6, 0.92, -2.85]} s={[4.3, 0.05, 0.55]} c="#e8e2d6" />
      <B p={[-1.4, 1.17, -2.85]} s={[0.7, 0.45, 0.42]} c="#c9ced8" />
      <mesh position={[-1.25, 1.25, -2.63]}><sphereGeometry args={[0.03, 8, 6]} /><meshBasicMaterial color="#ff4d4d" /></mesh>
      <B p={[0.2, 1.12, -2.85]} s={[0.22, 0.36, 0.22]} c="#2a2c36" />
      {/* front counter: barista stands between it and the back counter */}
      <B p={[-0.6, 0.5, -1.55]} s={[4.2, 1.0, 0.6]} c="#2f6f6b" />
      <B p={[-0.6, 1.02, -1.55]} s={[4.3, 0.05, 0.7]} c="#e8e2d6" />
      {Array.from({length: 10}, (_, i) => <B key={i} p={[-2.5 + i * 0.42, 0.5, -1.24]} s={[0.04, 0.9, 0.02]} c="#286160" cast={false} />)}
      {/* pastry case + register on the counter */}
      <group position={[1.35, 1.05, -1.55]}>
        <mesh position={[0, 0.2, 0]}><boxGeometry args={[0.9, 0.4, 0.5]} /><meshLambertMaterial color="#dff3f7" transparent opacity={0.35} /></mesh>
        {[['#e8a64b', -0.25], ['#c46f52', 0], ['#f2c94c', 0.25]].map(([c, x]) => <mesh key={c as string} position={[x as number, 0.1, 0]} scale={[1, 0.6, 1]}><sphereGeometry args={[0.09, 12, 8]} /><M c={c as string} /></mesh>)}
      </group>
      <B p={[-2.3, 1.15, -1.55]} s={[0.36, 0.22, 0.3]} c="#2a2c36" />
      {/* seating on the right, big street window on the left wall */}
      {[[2.4, -0.2], [3.4, 0.9]].map(([x, z], i) => (
        <group key={i}>
          <mesh position={[x, 0.73, z]}><cylinderGeometry args={[0.38, 0.38, 0.04, 24]} /><M c="#e8e2d6" /></mesh>
          <mesh position={[x, 0.36, z]}><cylinderGeometry args={[0.04, 0.04, 0.72, 8]} /><M c="#2a2c36" /></mesh>
          <Chair p={[x - 0.55, 0, z]} rotY={Math.PI / 2} c="#e0605a" />
          <Chair p={[x + 0.55, 0, z]} rotY={-Math.PI / 2} c="#e0605a" />
        </group>
      ))}
      <DayWindow p={[-3.98, 1.7, 0.3]} w={2.4} h={1.5} rotY={Math.PI / 2} />
      {/* window bar with stools, a chalkboard A-frame, a condiment station */}
      <B p={[-3.7, 1.0, 0.3]} s={[0.4, 0.05, 2.6]} c="#c98a4b" />
      {[-0.6, 0.3, 1.2].map((z) => (
        <group key={z} position={[-3.2, 0, z]}>
          <mesh position={[0, 0.72, 0]}><cylinderGeometry args={[0.17, 0.17, 0.05, 16]} /><M c="#2a2c36" /></mesh>
          <mesh position={[0, 0.36, 0]}><cylinderGeometry args={[0.025, 0.025, 0.72, 8]} /><M c="#2a2c36" /></mesh>
          <mesh position={[0, 0.02, 0]}><cylinderGeometry args={[0.15, 0.15, 0.03, 16]} /><M c="#2a2c36" /></mesh>
        </group>
      ))}
      <group position={[-2.6, 0, 3.4]} rotation={[0, Math.PI + 0.4, 0]}>
        <B p={[0, 0.5, 0.12]} s={[0.55, 0.9, 0.04]} c="#23262f" r={[0.25, 0, 0]} />
        <B p={[0, 0.5, -0.12]} s={[0.55, 0.9, 0.04]} c="#23262f" r={[-0.25, 0, 0]} />
        <Poster p={[0, 0.55, 0.16]} w={0.45} h={0.6} draw={(c, W, H) => {
          c.fillStyle = '#23262f'; c.fillRect(0, 0, W, H);
          c.fillStyle = '#FFD23F'; c.font = `900 ${Math.round(H * 0.11)}px Mont`; c.textAlign = 'center'; c.fillText('TODAY', W / 2, H * 0.2);
          c.fillStyle = '#ffffff'; c.font = `700 ${Math.round(H * 0.08)}px Mont`; c.fillText('Pumpkin Latte', W / 2, H * 0.42); c.fillText('2-for-1 Muffins', W / 2, H * 0.58);
        }} />
      </group>
      <B p={[3.7, 0.45, -1.6]} s={[0.5, 0.9, 1.2]} c="#6b4430" />
      <B p={[3.7, 0.92, -1.6]} s={[0.55, 0.05, 1.25]} c="#e8e2d6" />
      {[-1.9, -1.6, -1.3].map((z) => <mesh key={z} position={[3.7, 1.02, z]}><cylinderGeometry args={[0.05, 0.05, 0.16, 12]} /><M c={z === -1.6 ? '#f2f2f2' : '#c98a4b'} /></mesh>)}
      <TrashCan p={[3.65, 0, -0.7]} />
      <mesh position={[4.2, 1.7, 0]} rotation={[0, -Math.PI / 2, 0]} receiveShadow><planeGeometry args={[14, 3.4]} /><M c="#e9dcc4" /></mesh>
      <mesh position={[0, 1.7, 4.8]} rotation={[0, Math.PI, 0]} receiveShadow><planeGeometry args={[14, 3.4]} /><M c="#e9dcc4" /></mesh>
      {/* entrance wall behind the camera: glass door with OPEN sign, street window, coat hooks, plant, notice board */}
      <Door p={[-1.6, 0, 4.76]} rotY={Math.PI} glass />
      <Sign text={['OPEN']} w={0.42} h={0.18} bg="#e0453f" fg="#ffffff" size={70} position={[-1.6, 1.55, 4.7]} rotY={Math.PI} glow />
      <DayWindow p={[1.4, 1.7, 4.78]} w={2.4} h={1.5} rotY={Math.PI} />
      <B p={[1.4, 0.95, 4.65]} s={[2.6, 0.05, 0.3]} c="#c98a4b" />
      {[-3.2, -2.9, -2.6].map((x, i) => (
        <group key={x}>
          <mesh position={[x, 1.75, 4.74]} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.02, 0.02, 0.1, 8]} /><M c="#2a2c36" /></mesh>
          {i !== 1 && <B p={[x, 1.45, 4.68]} s={[0.26, 0.55, 0.08]} c={i ? '#5566e0' : '#3f8f5a'} />}
        </group>
      ))}
      <Poster p={[3.2, 1.7, 4.77]} rotY={Math.PI} w={0.8} h={0.6} draw={(c, W, H) => {
        c.fillStyle = '#c98a4b'; c.fillRect(0, 0, W, H);
        [['#ffffff', 0.1, 0.12], ['#FFD23F', 0.55, 0.1], ['#9fe0d8', 0.2, 0.55], ['#ffb3b3', 0.6, 0.55]].forEach(([cl, x, y]) => { c.fillStyle = cl as string; c.fillRect(W * (x as number), H * (y as number), W * 0.32, H * 0.36); });
      }} />
      {[-2.2, -0.6, 1.0].map((x) => <Pendant key={x} p={[x, 2.55, -1.55]} />)}
      <Plant x={-3.5} z={-2.4} s={0.7} />
      <Plant x={3.6} z={-2.6} s={0.75} />
      <StringLights a={[1.6, 3.2, -3.15]} b={[3.9, 3.2, -3.15]} n={8} sag={0.15} />
    </group>
  );
};

/** Your bedroom at night (the template's home room). Back wall z = -3, left wall x = -3.4. */
export const BedroomNight: React.FC<{clock?: string}> = ({clock = '23:58'}) => (
  <group>
    <Planks w={12} d={12} tones={['#a8693f', '#9c6039', '#b07246', '#a26540']} />
    <Corner backZ={-3} leftX={-3.4} back="#3d3780" left="#332e6e" base="#2a2560" h={4} />
    <CityWindow p={[0.9, 1.9, -2.98]} w={1.9} h={1.35} night />
    <B p={[0.9, 1.2, -2.9]} s={[2.2, 0.06, 0.18]} c="#e9e4f5" />
    <B p={[-0.35, 1.75, -2.92]} s={[0.36, 2.3, 0.06]} c="#e0605a" />
    <B p={[2.15, 1.75, -2.92]} s={[0.36, 2.3, 0.06]} c="#e0605a" />
    <StringLights a={[-3.35, 3.0, -2.93]} b={[3.2, 3.0, -2.93]} n={18} sag={0.22} />
    <Poster p={[-1.45, 2.3, -2.98]} w={0.75} h={0.95} draw={(c, W, H) => {
      c.fillStyle = '#f2c94c'; c.fillRect(0, 0, W, H);
      c.fillStyle = '#2b2766'; c.beginPath(); c.arc(W * 0.48, H * 0.45, W * 0.3, 0, Math.PI * 2); c.fill();
      c.fillStyle = '#f2c94c'; c.beginPath(); c.arc(W * 0.6, H * 0.38, W * 0.27, 0, Math.PI * 2); c.fill();
    }} />
    <B p={[-1.45, 1.5, -2.86]} s={[1.3, 0.05, 0.26]} c="#8a5a3c" />
    <group position={[-1.95, 1.525, -2.86]}>
      {['#e2574c', '#3b7dd8', '#f2c94c', '#2fa37a', '#9b59b6', '#f08a4b', '#47E1D0', '#e2574c', '#3b7dd8', '#f2c94c'].map((col, i) => (
        <B key={i} p={[i * 0.1, 0.13 + ((i * 7) % 3) * 0.02, 0]} s={[0.075, 0.24 + ((i * 7) % 3) * 0.04, 0.2]} c={col} />
      ))}
    </group>
    {/* bed against the left wall; mattress top at 0.56, duvet at 0.6 */}
    <B p={[-2.35, 0.22, -1.6]} s={[1.9, 0.3, 2.4]} c="#7a4a32" />
    <B p={[-2.35, 0.46, -1.6]} s={[1.8, 0.2, 2.3]} c="#f2f0f8" />
    <B p={[-2.35, 0.59, -1.25]} s={[1.85, 0.06, 1.65]} c="#5566e0" />
    <B p={[-2.35, 0.64, -2.45]} s={[1.0, 0.14, 0.42]} c="#ffffff" />
    <B p={[-3.3, 0.75, -1.6]} s={[0.1, 1.0, 2.4]} c="#6b3f2a" />
    {/* nightstand with a glowing clock */}
    <B p={[-1.05, 0.3, -2.6]} s={[0.55, 0.6, 0.5]} c="#8a5a3c" />
    <B p={[-1.05, 0.68, -2.6]} s={[0.34, 0.16, 0.14]} c="#14141c" />
    <Poster p={[-1.05, 0.68, -2.525]} w={0.3} h={0.12} draw={(c, W, H) => {
      c.fillStyle = '#14141c'; c.fillRect(0, 0, W, H);
      c.fillStyle = '#ff4d4d'; c.font = `800 ${Math.round(H * 0.72)}px monospace`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(clock, W / 2, H * 0.55);
    }} />
    <Glow p={[-1.05, 0.7, -2.45]} c="#ff4d4d" size={0.35} o={0.4} />
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0.2, 0.012, -0.6]} receiveShadow><circleGeometry args={[1.25, 48]} /><M c="#8f7ad8" /></mesh>
    {/* floor lamp in the corner, desk with a laptop on the right */}
    <group position={[2.8, 0, -2.4]}>
      <mesh position={[0, 0.85, 0]}><cylinderGeometry args={[0.018, 0.018, 1.7, 8]} /><M c="#2c2a3a" /></mesh>
      <mesh position={[0, 1.78, 0]}><coneGeometry args={[0.32, 0.36, 24, 1, true]} /><meshBasicMaterial color="#f6c77a" side={THREE.DoubleSide} toneMapped={false} /></mesh>
      <Glow p={[0, 1.62, 0.1]} c="#ffcf7a" size={2.2} o={0.55} />
      <pointLight position={[0, 1.55, 0.2]} intensity={4} distance={6} decay={1.4} color="#ffb766" />
    </group>
    <B p={[2.4, 0.74, -1.0]} s={[1.2, 0.05, 0.6]} c="#8a5a3c" />
    {[[1.85, -1.25], [2.95, -1.25], [1.85, -0.75], [2.95, -0.75]].map(([x, z], i) => <B key={i} p={[x, 0.36, z]} s={[0.05, 0.72, 0.05]} c="#5a3a26" />)}
    <B p={[2.4, 0.78, -1.05]} s={[0.42, 0.02, 0.3]} c="#c9ced8" />
    <B p={[2.4, 0.92, -1.2]} s={[0.42, 0.28, 0.02]} c="#2a2c36" />
    <Plant x={2.05} z={-2.45} s={0.55} />
    {/* desk chair, dresser with a mirror, laundry basket, backpack, posters on the side wall */}
    <group position={[3.0, 0, -0.95]} rotation={[0, Math.PI - 0.6, 0]}>
      <B p={[0, 0.45, 0]} s={[0.45, 0.06, 0.45]} c="#2a2c36" />
      <B p={[0, 0.78, -0.2]} s={[0.45, 0.55, 0.06]} c="#2a2c36" />
      <mesh position={[0, 0.22, 0]}><cylinderGeometry args={[0.03, 0.03, 0.44, 8]} /><M c="#5a5d6b" /></mesh>
      <mesh position={[0, 0.03, 0]}><cylinderGeometry args={[0.25, 0.25, 0.04, 5]} /><M c="#5a5d6b" /></mesh>
    </group>
    <group position={[-3.15, 0, 0.9]} rotation={[0, Math.PI / 2, 0]}>
      <B p={[0, 0.5, 0]} s={[1.1, 1.0, 0.45]} c="#8a5a3c" />
      {[0.25, 0.55, 0.85].map((y) => <B key={y} p={[0, y, 0.23]} s={[1.0, 0.02, 0.01]} c="#5a3a26" cast={false} />)}
      {[0.25, 0.55, 0.85].map((y) => <mesh key={'k' + y} position={[0, y + 0.1, 0.24]}><sphereGeometry args={[0.025, 8, 6]} /><M c="#e6c35a" /></mesh>)}
      <mesh position={[0, 1.55, -0.18]}><planeGeometry args={[0.7, 0.9]} /><meshBasicMaterial color="#9fb0d6" /></mesh>
    </group>
    <group position={[-0.6, 0, 0.7]}>
      <mesh position={[0, 0.22, 0]}><cylinderGeometry args={[0.24, 0.2, 0.44, 16, 1, true]} /><meshLambertMaterial color="#e9dcc4" side={THREE.DoubleSide} /></mesh>
      {[['#e0605a', 0.05, 0], ['#5566e0', -0.06, 0.05], ['#f4f1ea', 0, -0.07]].map(([c, x, z], i) => <mesh key={i} position={[x as number, 0.42, z as number]} scale={[1, 0.5, 1]}><sphereGeometry args={[0.12, 10, 8]} /><M c={c as string} /></mesh>)}
    </group>
    <group position={[1.6, 0, -2.2]} rotation={[0, 0.4, 0]}>
      <mesh position={[0, 0.22, 0]} scale={[1, 1.3, 0.6]}><sphereGeometry args={[0.18, 14, 10]} /><M c="#2f6f6b" /></mesh>
      <B p={[0, 0.16, 0.1]} s={[0.2, 0.14, 0.04]} c="#245854" />
    </group>
    {[[-0.6, '#47E1D0'], [0.15, '#FF5A5F']].map(([z, c], i) => (
      <Poster key={i} p={[-3.38, 2.2, z as number]} rotY={Math.PI / 2} w={0.6} h={0.8} draw={(cx, W, H) => {
        cx.fillStyle = c as string; cx.fillRect(0, 0, W, H);
        cx.fillStyle = '#16181f'; cx.beginPath(); cx.arc(W / 2, H * 0.45, W * 0.25, 0, 7); cx.fill();
        cx.fillStyle = '#ffffff'; cx.font = `900 ${Math.round(W * 0.12)}px Mont`; cx.textAlign = 'center'; cx.fillText(i ? 'LEVEL UP' : 'GAME ON', W / 2, H * 0.88);
      }} />
    ))}
    <Shell rightX={3.6} frontZ={4.6} right="#332e6e" front="#2f2a66" base="#2a2560" h={4} />
    {/* wall behind the camera: bedroom door, closet with sliding doors, a hoodie on a hook, light switch, bin */}
    <Door p={[-2.2, 0, 4.56]} rotY={Math.PI} c="#6b4430" />
    <group position={[1.2, 0, 4.4]} rotation={[0, Math.PI, 0]}>
      <B p={[0, 1.1, 0]} s={[2.2, 2.2, 0.3]} c="#f4f1ea" />
      <B p={[0, 1.1, 0.16]} s={[0.03, 2.1, 0.02]} c="#c9c4b8" cast={false} />
      {[-0.15, 0.15].map((x) => <B key={x} p={[x, 1.1, 0.17]} s={[0.03, 0.3, 0.02]} c="#8a8f99" cast={false} />)}
    </group>
    <group position={[-0.9, 1.8, 4.55]}>
      <mesh rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.02, 0.02, 0.08, 8]} /><M c="#c9ccd4" /></mesh>
      <B p={[0, -0.32, -0.05]} s={[0.42, 0.6, 0.12]} c="#FFD23F" />
    </group>
    <B p={[-1.5, 1.3, 4.58]} s={[0.08, 0.12, 0.02]} c="#f4f1ea" cast={false} />
    <TrashCan p={[2.9, 0, 4.2]} />
  </group>
);
