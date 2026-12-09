// Set registry. Each set is built from code and declares named marks (where people stand), seats (extras) and a wide camera.
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {Cafe, Chair, L, Lamp, Plant, Sign, TABLES, Table, canvasTex} from '../set/Cafe';

export type Mark = {pos: [number, number]; face: number}; // face: radians, 0 = toward camera side (+z)
export type Seat = {pos: [number, number]; face: number; chair?: string};
export type SetDef = {
  name: string;
  Component: React.FC;
  marks: Record<string, Mark>;
  seats: Seat[];
  wide: {pos: [number, number, number]; target: [number, number, number]};
  bg: string;
  ambience: string; // sfx tag for room tone
};

const seatsAround = (tables: [number, number][], angles: number[][]): Seat[] =>
  tables.flatMap(([tx, tz], i) =>
    (angles[i] ?? []).map((a) => {
      const sx = tx + Math.sin(a) * 0.85;
      const sz = tz + Math.cos(a) * 0.85;
      return {pos: [sx, sz] as [number, number], face: Math.atan2(tx - sx, tz - sz), chair: i % 2 ? '#2fbfae' : '#ffcf4a'};
    })
  );

// ---------- generic room shell ----------
const Room: React.FC<{floorA: string; floorB: string; wall: string; side: string; stripe: string; tile?: number; floorTex?: 'checker' | 'plain' | 'carpet' | 'wood'}> = ({floorA, floorB, wall, side, stripe, tile = 10, floorTex = 'checker'}) => {
  const floor = useMemo(
    () =>
      canvasTex(256, 256, (c) => {
        c.fillStyle = floorA;
        c.fillRect(0, 0, 256, 256);
        c.fillStyle = floorB;
        if (floorTex === 'checker') {
          c.fillRect(0, 0, 128, 128);
          c.fillRect(128, 128, 128, 128);
        } else if (floorTex === 'carpet') {
          for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) if ((i + j) % 3 === 0) c.fillRect(i * 32 + 10, j * 32 + 10, 12, 12);
        } else if (floorTex === 'wood') {
          for (let i = 0; i < 8; i++) c.fillRect(0, i * 32, 256, 3);
          for (let i = 0; i < 8; i++) c.fillRect(((i * 97) % 256), i * 32, 3, 32);
        }
      }, [tile, tile * 0.8]),
    [floorA, floorB, floorTex, tile]
  );
  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, -0.5]}>
        <planeGeometry args={[20, 16]} />
        <meshLambertMaterial map={floor} />
      </mesh>
      <mesh position={[0, 2.5, -5]}>
        <planeGeometry args={[20, 5]} />
        <L c={wall} />
      </mesh>
      <mesh position={[-8, 2.5, -0.5]} rotation={[0, Math.PI / 2, 0]}>
        <planeGeometry args={[16, 5]} />
        <L c={side} />
      </mesh>
      <mesh position={[0, 1.25, -4.98]}>
        <planeGeometry args={[20, 0.18]} />
        <L c={stripe} />
      </mesh>
      <mesh position={[-7.98, 1.25, -0.5]} rotation={[0, Math.PI / 2, 0]}>
        <planeGeometry args={[16, 0.18]} />
        <L c={stripe} />
      </mesh>
    </group>
  );
};

const Box: React.FC<{p: [number, number, number]; s: [number, number, number]; c: string; r?: number}> = ({p, s, c, r = 0}) => (
  <group position={p} rotation={[0, r, 0]}>
    <mesh castShadow receiveShadow>
      <boxGeometry args={s} />
      <L c={c} />
    </mesh>
    <mesh>
      <boxGeometry args={[s[0] + 0.04, s[1] + 0.04, s[2] + 0.04]} />
      <meshBasicMaterial color="#16121a" side={THREE.BackSide} />
    </mesh>
  </group>
);
const Window: React.FC<{z: number; x?: number}> = ({z}) => (
  <group position={[-7.97, 2.4, z]} rotation={[0, Math.PI / 2, 0]}>
    <mesh>
      <planeGeometry args={[2.4, 1.7]} />
      <meshBasicMaterial color="#bfe4ff" />
    </mesh>
    <mesh position={[0, 0, 0.01]}>
      <planeGeometry args={[0.07, 1.7]} />
      <L c="#ffffff" />
    </mesh>
  </group>
);

// ---------- CASINO ----------
const CARD_TABLES: [number, number][] = [[-3.2, -2.2], [1.2, -2.0], [4.6, 0.4]];
const CardTable: React.FC<{x: number; z: number}> = ({x, z}) => (
  <group position={[x, 0, z]}>
    <mesh position={[0, 0.78, 0]} scale={[1.5, 1, 1]}>
      <cylinderGeometry args={[0.75, 0.75, 0.08, 40]} />
      <L c="#1f8a4c" />
    </mesh>
    <mesh position={[0, 0.74, 0]} scale={[1.5, 1, 1]}>
      <cylinderGeometry args={[0.82, 0.82, 0.06, 40]} />
      <L c="#6b3a1e" />
    </mesh>
    <mesh position={[0, 0.37, 0]}>
      <cylinderGeometry args={[0.12, 0.2, 0.74, 12]} />
      <L c="#3a2416" />
    </mesh>
    {[-0.5, -0.2, 0.15].map((cx, i) => (
      <mesh key={i} position={[cx, 0.85, 0.25]}>
        <cylinderGeometry args={[0.07, 0.07, 0.06 + i * 0.04, 16]} />
        <L c={['#e84a3c', '#2f6fe4', '#111111'][i]} />
      </mesh>
    ))}
  </group>
);
const Slot: React.FC<{x: number; z: number; r?: number; hue: string}> = ({x, z, r = 0, hue}) => (
  <group position={[x, 0, z]} rotation={[0, r, 0]}>
    <Box p={[0, 0.8, 0]} s={[0.8, 1.6, 0.7]} c={hue} />
    <mesh position={[0, 1.15, 0.36]}>
      <planeGeometry args={[0.6, 0.45]} />
      <meshBasicMaterial color="#fff6c2" />
    </mesh>
    <Box p={[0, 1.7, 0]} s={[0.84, 0.2, 0.74]} c="#ffd23f" />
  </group>
);
const Casino: React.FC = () => (
  <group>
    <Room floorA="#7a1f2b" floorB="#9a2a38" wall="#123b3a" side="#0f3332" stripe="#ffd23f" floorTex="carpet" tile={6} />
    <Sign text={['CASINO']} w={4} h={1} bg="transparent" fg="#ffd23f" glow size={150} position={[-1, 3.7, -4.96]} />
    <Sign text={['CASHIER']} w={2.2} h={0.6} bg="#111" fg="#47E1D0" glow size={90} position={[5.5, 3.0, -4.96]} />
    <Sign text={['BLACKJACK']} w={2.4} h={0.55} bg="transparent" fg="#ff4fa3" glow size={90} position={[-7.96, 3.4, -2.2]} rotY={Math.PI / 2} />
    {CARD_TABLES.map(([x, z]) => (
      <CardTable key={`${x}`} x={x} z={z} />
    ))}
    {[-6.6, -5.7, -4.8].map((x, i) => (
      <Slot key={x} x={x} z={-4.3} hue={['#8B5CF6', '#FF4FA3', '#2f6fe4'][i]} />
    ))}
    {[1.8, 2.7, 3.6].map((x, i) => (
      <Slot key={x} x={x} z={-4.3} hue={['#2f6fe4', '#8B5CF6', '#FF4FA3'][i]} />
    ))}
    {/* cashier cage */}
    <Box p={[5.6, 0.6, -4.3]} s={[2.6, 1.2, 0.8]} c="#6b3a1e" />
    <mesh position={[5.6, 1.9, -3.9]}>
      <planeGeometry args={[2.6, 1.3]} />
      <meshLambertMaterial color="#d9b44a" transparent opacity={0.35} side={THREE.DoubleSide} />
    </mesh>
    {[-3.2, 1.2].map((x) => (
      <group key={x} position={[x, 0, -2.1]}>
        <mesh position={[0, 3.7, 0]}>
          <cylinderGeometry args={[0.01, 0.01, 1.2, 4]} />
          <L c="#333" />
        </mesh>
        <mesh position={[0, 3.1, 0]}>
          <sphereGeometry args={[0.35, 12, 8]} />
          <meshBasicMaterial color="#ffe9a8" />
        </mesh>
      </group>
    ))}
    <Plant x={7.2} z={-4.3} s={1.2} />
  </group>
);

// ---------- OFFICE ----------
const Desk: React.FC<{x: number; z: number; r?: number}> = ({x, z, r = 0}) => (
  <group position={[x, 0, z]} rotation={[0, r, 0]}>
    <Box p={[0, 0.74, 0]} s={[1.6, 0.06, 0.8]} c="#e9e4da" />
    <Box p={[-0.72, 0.37, 0]} s={[0.06, 0.74, 0.7]} c="#9aa0a6" />
    <Box p={[0.72, 0.37, 0]} s={[0.06, 0.74, 0.7]} c="#9aa0a6" />
    <Box p={[0, 1.05, -0.25]} s={[0.7, 0.42, 0.04]} c="#222" />
    <mesh position={[0, 1.05, -0.225]}>
      <planeGeometry args={[0.62, 0.34]} />
      <meshBasicMaterial color="#9fd8ff" />
    </mesh>
    <Box p={[0, 0.8, -0.25]} s={[0.08, 0.14, 0.04]} c="#222" />
  </group>
);
const OFFICE_DESKS: [number, number][] = [[-4.5, -2.6], [-1.6, -2.6], [1.3, -2.6], [-4.5, 0.4], [-1.6, 0.4], [1.3, 0.4]];
const Office: React.FC = () => (
  <group>
    <Room floorA="#c7ccd6" floorB="#bcc2cd" wall="#f2f2ee" side="#e8e8e3" stripe="#47E1D0" floorTex="checker" tile={14} />
    <Window z={-2.8} />
    <Window z={0.6} />
    <mesh position={[4.6, 2.4, -4.97]}>
      <planeGeometry args={[3.2, 1.7]} />
      <meshBasicMaterial color="#ffffff" />
    </mesh>
    <Sign text={['Q3 GOALS', '↑ 300%']} w={3.0} h={1.5} bg="#ffffff" fg="#1B1F3B" size={70} position={[4.6, 2.4, -4.96]} />
    <Sign text={['OFFICE']} w={2.2} h={0.5} bg="#1B1F3B" fg="#ffffff" size={80} position={[-3.6, 3.6, -4.96]} />
    {OFFICE_DESKS.map(([x, z]) => (
      <Desk key={`${x}${z}`} x={x} z={z} />
    ))}
    {/* water cooler */}
    <Box p={[6.6, 0.5, -4.4]} s={[0.5, 1.0, 0.5]} c="#dfe7ef" />
    <mesh position={[6.6, 1.25, -4.4]}>
      <cylinderGeometry args={[0.2, 0.2, 0.5, 16]} />
      <meshLambertMaterial color="#7cc7ff" transparent opacity={0.7} />
    </mesh>
    <Plant x={-7.2} z={-4.3} />
    <Plant x={7.2} z={1.8} s={0.9} />
  </group>
);

// ---------- HOME (living room) ----------
const Home: React.FC = () => (
  <group>
    <Room floorA="#c99a6b" floorB="#b88859" wall="#e9dfcf" side="#e2d5c1" stripe="#8B5CF6" floorTex="wood" tile={8} />
    <Window z={-1.5} />
    {/* rug */}
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, -1.2]}>
      <circleGeometry args={[2.4, 40]} />
      <L c="#47E1D0" />
    </mesh>
    {/* sofa */}
    <Box p={[0, 0.3, -3.6]} s={[3.6, 0.6, 1.0]} c="#ff5a5f" />
    <Box p={[0, 0.85, -4.05]} s={[3.6, 0.9, 0.3]} c="#ff5a5f" />
    <Box p={[-1.9, 0.55, -3.6]} s={[0.3, 0.6, 1.0]} c="#e84a50" />
    <Box p={[1.9, 0.55, -3.6]} s={[0.3, 0.6, 1.0]} c="#e84a50" />
    {/* coffee table + TV */}
    <Box p={[0, 0.25, -1.6]} s={[1.6, 0.06, 0.8]} c="#6b3a1e" />
    <Box p={[0, 0.12, -1.6]} s={[1.4, 0.24, 0.6]} c="#5a3018" />
    <Box p={[-6.2, 0.4, -1.2]} s={[0.6, 0.8, 2.4]} c="#3a2416" />
    <mesh position={[-6.1, 1.5, -1.2]} rotation={[0, Math.PI / 2, 0]}>
      <planeGeometry args={[2.2, 1.25]} />
      <meshBasicMaterial color="#1b2238" />
    </mesh>
    {/* kitchen counter + dining table */}
    <Box p={[5.2, 0.5, -4.3]} s={[3.2, 1.0, 0.8]} c="#f6f2ea" />
    <Box p={[5.2, 1.03, -4.3]} s={[3.3, 0.06, 0.9]} c="#3a3f4b" />
    <Table x={4.8} z={-1.4} />
    <Chair x={4.0} z={-1.4} rotY={-Math.PI / 2} color="#ffcf4a" />
    <Chair x={5.6} z={-1.4} rotY={Math.PI / 2} color="#ffcf4a" />
    <Lamp x={4.8} z={-1.4} />
    <Plant x={-7.2} z={-4.3} />
    <Sign text={['HOME SWEET HOME']} w={2.4} h={0.45} bg="#fff8ec" fg="#8B5CF6" size={60} position={[0, 2.6, -4.96]} />
  </group>
);

// ---------- CLASSROOM ----------
const CLASS_DESKS: [number, number][] = [];
for (const z of [-1.4, 0.4, 2.2]) for (const x of [-4.4, -2.2, 0, 2.2]) CLASS_DESKS.push([x, z]);
const Classroom: React.FC = () => (
  <group>
    <Room floorA="#d8d2c4" floorB="#cfc8b8" wall="#f3ead4" side="#ece2ca" stripe="#2f6fe4" floorTex="checker" tile={16} />
    <Window z={-1.8} />
    <Window z={1.6} />
    <Box p={[-0.5, 2.3, -4.95]} s={[6.4, 2.0, 0.06]} c="#24413a" />
    <Sign text={['E = mc²   ·   QUIZ FRIDAY']} w={6.0} h={1.6} bg="#24413a" fg="#f6f2ea" size={70} position={[-0.5, 2.3, -4.9]} />
    <Box p={[4.6, 0.4, -3.6]} s={[1.8, 0.8, 0.8]} c="#8a5a3c" />
    {CLASS_DESKS.map(([x, z]) => (
      <group key={`${x}${z}`}>
        <Box p={[x, 0.7, z]} s={[1.1, 0.05, 0.6]} c="#c9925f" />
        <Box p={[x, 0.35, z]} s={[0.08, 0.7, 0.08]} c="#9aa0a6" />
      </group>
    ))}
    <Plant x={7.2} z={-4.3} />
  </group>
);

export const SETS: Record<string, SetDef> = {
  cafe: {
    name: 'CORNER CAFÉ',
    Component: Cafe,
    marks: {
      counter: {pos: [-2.6, -2.85], face: Math.PI},
      counter_side: {pos: [-1.8, -2.4], face: 0.4},
      behind_counter: {pos: [-3.5, -4.5], face: 0.2},
      door: {pos: [3.6, 2.2], face: -2.4},
      center: {pos: [0.2, -1.0], face: 0},
      table: {pos: [2.2, 1.25], face: Math.PI},
    },
    seats: seatsAround(TABLES, [[0.6, -2.2], [1.9], [0.3, 2.8], [-0.6, 2.4], [1.2]]),
    wide: {pos: [6.8, 3.7, 7.2], target: [-1, 1, -2]},
    bg: '#f6e7cf',
    ambience: 'ambience',
  },
  casino: {
    name: 'CASINO FLOOR',
    Component: Casino,
    marks: {
      player: {pos: [-3.2, -1.05], face: Math.PI},
      dealer: {pos: [-3.2, -3.35], face: 0},
      player2: {pos: [1.2, -0.85], face: Math.PI},
      dealer2: {pos: [1.2, -3.15], face: 0},
      slots: {pos: [-5.7, -3.4], face: Math.PI},
      cashier: {pos: [5.6, -3.3], face: Math.PI},
      cashier_staff: {pos: [5.6, -4.8], face: 0},
      door: {pos: [6.5, 3.0], face: -2.4},
      center: {pos: [0.5, 0.8], face: 0},
    },
    seats: seatsAround(CARD_TABLES, [[-0.9, 0.9], [-1.0, 1.0], [0, -2.6, 2.4]]),
    wide: {pos: [6.5, 4.0, 6.8], target: [-1, 0.8, -2]},
    bg: '#123b3a',
    ambience: 'ambience',
  },
  office: {
    name: 'OFFICE',
    Component: Office,
    marks: {
      desk: {pos: [-1.6, -1.95], face: Math.PI},
      desk_neighbor: {pos: [1.3, -1.95], face: Math.PI},
      boss: {pos: [4.6, -3.6], face: 0},
      cooler: {pos: [6.0, -3.6], face: -0.6},
      aisle: {pos: [0, -0.9], face: 0},
      door: {pos: [6.4, 2.6], face: -2.4},
    },
    seats: OFFICE_DESKS.map(([x, z]) => ({pos: [x, z + 0.65] as [number, number], face: Math.PI, chair: '#3a3f4b'})).slice(1),
    wide: {pos: [6.4, 3.8, 6.8], target: [-1, 0.9, -2]},
    bg: '#f2f2ee',
    ambience: 'ambience',
  },
  home: {
    name: 'HOME',
    Component: Home,
    marks: {
      sofa: {pos: [0, -3.2], face: 0},
      sofa_left: {pos: [-1.0, -3.2], face: 0.2},
      sofa_right: {pos: [1.0, -3.2], face: -0.2},
      rug: {pos: [0, -1.0], face: 0},
      kitchen: {pos: [5.2, -3.4], face: 0},
      dining: {pos: [4.8, -0.6], face: Math.PI},
      door: {pos: [6.2, 2.4], face: -2.4},
    },
    seats: [],
    wide: {pos: [5.8, 3.4, 6.0], target: [-0.5, 0.8, -2]},
    bg: '#e9dfcf',
    ambience: 'ambience',
  },
  classroom: {
    name: 'CLASSROOM',
    Component: Classroom,
    marks: {
      desk: {pos: [-2.2, -0.8], face: Math.PI},
      front: {pos: [2.2, -3.6], face: 0},
      teacher: {pos: [4.6, -2.8], face: 0},
      board: {pos: [-0.5, -4.0], face: 0},
      door: {pos: [6.5, 2.0], face: -2.4},
    },
    seats: CLASS_DESKS.slice(1).map(([x, z]) => ({pos: [x, z + 0.55] as [number, number], face: Math.PI, chair: '#2f6fe4'})),
    wide: {pos: [6.2, 3.8, 6.8], target: [-1, 0.8, -1.5]},
    bg: '#f3ead4',
    ambience: 'ambience',
  },
};
