// Set registry. Each set is built from code and declares named marks (where people stand), seats (extras) and a wide camera.
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {Cafe, Chair, L, Lamp, Plant, Sign, TABLES, Table, canvasTex} from '../set/Cafe';
import {CellNight, Sky, Floodlights} from '../look/rooms';
import {RIG} from '../rig/Character';
import {CellMorning} from '../look/cellMorning';
import {KitchenAM, CoffeeShop, BedroomNight} from '../look/rooms2';
import {TestLot, TestLotEmpty, ArenaBackstage} from '../look/rooms3';
import {PierSunset, Underwater, ArenaStage} from '../look/rooms4';

export type Mark = {pos: [number, number]; face: number; y?: number; seat?: number}; // seat: height of the seat surface for sitters // y: standing height (stairs, platforms) // face: radians, 0 = toward camera side (+z)
export type Seat = {pos: [number, number]; face: number; chair?: string; stand?: boolean};
export type SetDef = {
  name: string;
  Component: React.FC;
  marks: Record<string, Mark>;
  seats: Seat[];
  wide: {pos: [number, number, number]; target: [number, number, number]};
  bg: string;
  ambience: string; // sfx tag for room tone
  uniform?: string; // extras all wear this color (e.g. prison jumpsuits)
  mood?: 'day' | 'night' | 'golden'; // new-look lighting (omit = classic flat lighting)
  sun?: [number, number, number];
  fog?: [string, number, number];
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
    {!RIG.soft && (
      <mesh>
        <boxGeometry args={[s[0] + 0.04, s[1] + 0.04, s[2] + 0.04]} />
        <meshBasicMaterial color="#16121a" side={THREE.BackSide} />
      </mesh>
    )}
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

// ---------- 1969 MISSION CONTROL ----------
const MC_ROWS = [-2.6, -1.0, 0.6, 2.2]; // console rows, front (near screens) to back
const MC_COLS = [-4.8, -2.4, 0, 2.4, 4.8];
const Console: React.FC<{x: number; z: number}> = ({x, z}) => (
  <group position={[x, 0, z]}>
    <Box p={[0, 0.45, 0]} s={[2.2, 0.9, 0.7]} c="#8d949c" />
    <Box p={[0, 1.08, -0.18]} s={[2.2, 0.4, 0.35]} c="#6f767e" r={0} />
    {[-0.65, 0, 0.65].map((dx) => (
      <group key={dx}>
        <mesh position={[x * 0 + dx, 1.1, 0.0]} rotation={[-0.45, 0, 0]}>
          <planeGeometry args={[0.46, 0.3]} />
          <meshBasicMaterial color="#1d2a24" />
        </mesh>
        <mesh position={[dx, 1.1, 0.006]} rotation={[-0.45, 0, 0]}>
          <planeGeometry args={[0.38, 0.22]} />
          <meshBasicMaterial color={dx === 0 ? '#9dffb0' : '#5fdc8a'} transparent opacity={0.85} />
        </mesh>
      </group>
    ))}
    {[-0.9, -0.75, 0.75, 0.9].map((dx, i) => (
      <mesh key={i} position={[dx, 0.92, 0.33]}>
        <sphereGeometry args={[0.03, 8, 6]} />
        <meshBasicMaterial color={['#ff5a5f', '#ffd23f', '#47E1D0', '#ffd23f'][i]} />
      </mesh>
    ))}
  </group>
);
const MissionControl: React.FC = () => {
  const screen = useMemo(
    () =>
      canvasTex(1024, 512, (c) => {
        c.fillStyle = '#0d1b2e';
        c.fillRect(0, 0, 1024, 512);
        c.strokeStyle = '#2f6fe4';
        c.lineWidth = 2;
        for (let i = 0; i < 1024; i += 64) {
          c.beginPath(); c.moveTo(i, 0); c.lineTo(i, 512); c.stroke();
        }
        for (let j = 0; j < 512; j += 64) {
          c.beginPath(); c.moveTo(0, j); c.lineTo(1024, j); c.stroke();
        }
        c.strokeStyle = '#ffd23f';
        c.lineWidth = 6;
        c.beginPath();
        for (let x = 0; x <= 1024; x += 8) c.lineTo(x, 380 - Math.sin(x / 160) * 120 - x * 0.12);
        c.stroke();
        c.fillStyle = '#ffffff';
        c.font = '900 44px Mont, sans-serif';
        c.fillText('LUNAR DESCENT · EAGLE', 30, 60);
      }),
    []
  );
  const clock = useMemo(
    () =>
      canvasTex(1024, 192, (c) => {
        c.fillStyle = '#101010';
        c.fillRect(0, 0, 1024, 192);
        c.fillStyle = '#ff5a3c';
        c.font = '900 110px Mont, monospace';
        c.textAlign = 'center';
        c.fillText('102:45:40', 512, 140);
      }),
    []
  );
  return (
    <group>
      <Room floorA="#3a4152" floorB="#343a4a" wall="#2b3140" side="#262b38" stripe="#47E1D0" floorTex="carpet" tile={12} />
      {/* screen wall */}
      <mesh position={[0, 2.7, -4.96]}>
        <planeGeometry args={[7.2, 3.0]} />
        <meshBasicMaterial map={screen} toneMapped={false} />
      </mesh>
      {[-5.6, 5.6].map((x) => (
        <group key={x}>
          <mesh position={[x, 2.7, -4.96]}>
            <planeGeometry args={[3.2, 2.2]} />
            <meshBasicMaterial color="#10263a" />
          </mesh>
          <Sign text={[x < 0 ? 'ALT 33,500 FT' : 'VEL 5,560 FT/S', x < 0 ? 'RANGE 192 NM' : 'GO / NO-GO']} w={3.0} h={1.6} bg="#10263a" fg="#9dffb0" size={70} position={[x, 2.7, -4.95]} />
        </group>
      ))}
      <mesh position={[0, 4.45, -4.95]}>
        <planeGeometry args={[3.6, 0.68]} />
        <meshBasicMaterial map={clock} toneMapped={false} />
      </mesh>
      {/* tiered console rows */}
      {MC_ROWS.map((z, r) => (
        <group key={z}>
          {MC_COLS.map((x) => (
            <Console key={x} x={x} z={z} />
          ))}
        </group>
      ))}
      <Plant x={-7.3} z={3.6} s={0.9} />
    </group>
  );
};
const MC_SEATS: Seat[] = [];
MC_ROWS.forEach((z, r) =>
  MC_COLS.forEach((x, c) => {
    if ((r === 1 && c === 2) || (r === 0 && c === 3) || (r === 2 && c === 2)) return; // keep hero/cast spots free
    MC_SEATS.push({pos: [x + (c % 2 ? 0.45 : -0.45), z + 0.75] as [number, number], face: Math.PI, chair: '#2b2f45'});
  })
);

// ---------- PRISON: MESS HALL ----------
const MESS_TABLES: [number, number][] = [[-3.8, -1.6], [1.0, -1.6], [-3.8, 1.4], [1.0, 1.4]];
const MessTable: React.FC<{x: number; z: number}> = ({x, z}) => (
  <group position={[x, 0, z]}>
    <Box p={[0, 0.74, 0]} s={[3.0, 0.08, 0.9]} c="#b8bec6" />
    <Box p={[0, 0.37, 0]} s={[0.12, 0.74, 0.12]} c="#6b7280" />
    <Box p={[0, 0.42, 0.78]} s={[3.0, 0.07, 0.34]} c="#9aa1ab" />
    <Box p={[0, 0.42, -0.78]} s={[3.0, 0.07, 0.34]} c="#9aa1ab" />
    {[-0.9, 0.2, 1.1].map((tx, i) => (
      <group key={i} position={[tx, 0.8, i % 2 ? -0.22 : 0.22]}>
        <Box p={[0, 0, 0]} s={[0.46, 0.03, 0.32]} c="#e7d9b8" />
        <mesh position={[-0.08, 0.04, 0]}>
          <sphereGeometry args={[0.07, 10, 8]} />
          <L c={['#b5773b', '#7fae4c', '#e0c35a'][i]} />
        </mesh>
      </group>
    ))}
  </group>
);
const MessHall: React.FC = () => (
  <group>
    <Room floorA="#a9a59a" floorB="#9f9b90" wall="#d9d4c3" side="#cfc9b6" stripe="#FF8A3D" floorTex="checker" tile={18} />
    {/* serving line */}
    <Box p={[4.4, 0.5, -4.3]} s={[5.0, 1.0, 0.9]} c="#c4c9d0" />
    <Box p={[4.4, 1.04, -4.3]} s={[5.1, 0.08, 1.0]} c="#8d949c" />
    {[2.6, 3.8, 5.0, 6.2].map((x, i) => (
      <mesh key={x} position={[x, 1.1, -4.3]}>
        <boxGeometry args={[0.9, 0.06, 0.6]} />
        <L c={['#c98b4f', '#8fbf5a', '#e8d27a', '#b8553f'][i]} />
      </mesh>
    ))}
    <Box p={[4.4, 2.0, -4.6]} s={[5.0, 0.08, 0.5]} c="#8d949c" />
    <group position={[-7.55, 0, 2.4]} rotation={[0, Math.PI / 2, 0]}>
      <Box p={[0, 1.0, 0]} s={[1.0, 2.0, 0.8]} c="#c0392b" />
      <mesh position={[-0.12, 1.15, 0.41]}><planeGeometry args={[0.6, 1.2]} /><meshBasicMaterial color="#cfe9ff" /></mesh>
      {Array.from({length: 12}, (_, i) => <mesh key={i} position={[-0.32 + (i % 4) * 0.14, 1.55 - Math.floor(i / 4) * 0.35, 0.42]}><boxGeometry args={[0.08, 0.14, 0.04]} /><L c={['#ffd23f', '#47E1D0', '#ff8fa3', '#7fd67f'][i % 4]} /></mesh>)}
      <Box p={[0.32, 1.25, 0.41]} s={[0.18, 0.5, 0.04]} c="#2b2f45" />
    </group>
    <Sign text={['MESS HALL']} w={3.2} h={0.6} bg="#1B1F3B" fg="#FF8A3D" size={90} position={[-2.0, 3.7, -4.96]} />
    <Sign text={['NO TRADING FOOD', 'NO FIGHTING']} w={2.8} h={1.0} bg="#fff8e6" fg="#c0392b" size={46} position={[-5.4, 2.4, -4.96]} />
    <Sign text={['MENU: MYSTERY LOAF']} w={3.4} h={0.5} bg="#fff8e6" fg="#1B1F3B" size={50} position={[4.4, 2.7, -4.96]} />
    {MESS_TABLES.map(([x, z]) => (
      <MessTable key={`${x}${z}`} x={x} z={z} />
    ))}
    {/* high barred windows */}
    {[-3.0, 1.2].map((z) => (
      <group key={z} position={[-7.97, 3.4, z]} rotation={[0, Math.PI / 2, 0]}>
        <mesh>
          <planeGeometry args={[1.8, 0.8]} />
          <meshBasicMaterial color="#cfe9ff" />
        </mesh>
        {[-0.6, -0.2, 0.2, 0.6].map((bx) => (
          <mesh key={bx} position={[bx, 0, 0.02]}>
            <planeGeometry args={[0.05, 0.8]} />
            <meshBasicMaterial color="#2b2f45" />
          </mesh>
        ))}
      </group>
    ))}
    {/* clock */}
    <mesh position={[1.6, 3.6, -4.96]}>
      <circleGeometry args={[0.35, 32]} />
      <meshBasicMaterial color="#ffffff" />
    </mesh>
    <mesh position={[1.6, 3.6, -4.955]}>
      <ringGeometry args={[0.33, 0.38, 32]} />
      <meshBasicMaterial color="#1B1F3B" />
    </mesh>
  </group>
);
const MESS_SEATS: Seat[] = [];
MESS_TABLES.forEach(([x, z], ti) =>
  [-1.1, 0, 1.1].forEach((dx, k) => {
    if (ti === 0 && k === 1) return; // hero's spot
    if (ti === 1 && k === 0) return; // cast spot
    MESS_SEATS.push({pos: [x + dx, z + 0.78], face: Math.PI});
    if ((k + ti) % 2 === 0) MESS_SEATS.push({pos: [x + dx, z - 0.78], face: 0});
  })
);

// ---------- PRISON: YARD ----------
const Yard: React.FC = () => {
  const fence = useMemo(
    () =>
      canvasTex(256, 256, (c) => {
        c.clearRect(0, 0, 256, 256);
        c.strokeStyle = '#9aa3ad';
        c.lineWidth = 6;
        for (let i = -256; i < 512; i += 32) {
          c.beginPath(); c.moveTo(i, 0); c.lineTo(i + 256, 256); c.stroke();
          c.beginPath(); c.moveTo(i + 256, 0); c.lineTo(i, 256); c.stroke();
        }
      }, [10, 2]),
    []
  );
  const ground = useMemo(
    () =>
      canvasTex(256, 256, (c) => {
        c.fillStyle = '#b9a98c';
        c.fillRect(0, 0, 256, 256);
        c.fillStyle = '#ab9b7e';
        for (let i = 0; i < 60; i++) c.fillRect((i * 73) % 256, (i * 151) % 256, 10, 6);
      }, [8, 6]),
    []
  );
  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, -1]}>
        <planeGeometry args={[30, 20]} />
        <meshLambertMaterial map={ground} />
      </mesh>
      {/* basketball court slab */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[3.6, 0.01, -1.8]}>
        <planeGeometry args={[6, 5]} />
        <L c="#8d949c" />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[3.6, 0.02, -1.8]}>
        <ringGeometry args={[1.1, 1.18, 40]} />
        <meshBasicMaterial color="#f6e7cf" />
      </mesh>
      {/* sky + far wall + towers */}
      <mesh position={[0, 6, -14]}>
        <planeGeometry args={[60, 16]} />
        <meshBasicMaterial color="#9fd3f5" />
      </mesh>
      <Box p={[0, 1.6, -9]} s={[30, 3.2, 0.6]} c="#c9c2b0" />
      {[-8, 8].map((x) => (
        <group key={x}>
          <Box p={[x, 3.2, -9]} s={[1.4, 6.4, 1.4]} c="#b5ad99" />
          <Box p={[x, 6.6, -9]} s={[2.0, 0.9, 2.0]} c="#3a3f4b" />
          <mesh position={[x, 6.6, -7.98]}>
            <planeGeometry args={[1.6, 0.5]} />
            <meshBasicMaterial color="#fff6c2" />
          </mesh>
        </group>
      ))}
      {/* chain-link fence */}
      <mesh position={[0, 1.6, -5]}>
        <planeGeometry args={[30, 3.2]} />
        <meshBasicMaterial map={fence} transparent side={THREE.DoubleSide} />
      </mesh>
      {[-12, -8, -4, 0, 4, 8, 12].map((x) => (
        <mesh key={x} position={[x, 1.6, -5]}>
          <cylinderGeometry args={[0.05, 0.05, 3.2, 8]} />
          <L c="#6b7280" />
        </mesh>
      ))}
      {/* hoop */}
      <Box p={[3.6, 1.5, -4.4]} s={[0.12, 3.0, 0.12]} c="#3a3f4b" />
      <Box p={[3.6, 3.1, -4.15]} s={[1.2, 0.8, 0.06]} c="#ffffff" />
      <mesh position={[3.6, 2.85, -3.85]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.2, 0.025, 8, 20]} />
        <meshBasicMaterial color="#FF5A5F" />
      </mesh>
      {/* weight pit */}
      <Box p={[-4.2, 0.35, -2.6]} s={[1.6, 0.12, 0.5]} c="#2b2f45" />
      <Box p={[-4.2, 0.17, -2.6]} s={[0.16, 0.34, 0.4]} c="#6b7280" />
      {[-5.0, -3.4].map((x) => (
        <Box key={x} p={[x, 0.5, -3.1]} s={[0.1, 1.0, 0.1]} c="#6b7280" />
      ))}
      <mesh position={[-4.2, 1.0, -3.1]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.03, 0.03, 2.0, 8]} />
        <L c="#9aa1ab" />
      </mesh>
      {[-5.05, -3.35].map((x) => (
        <mesh key={x} position={[x, 1.0, -3.1]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.28, 0.28, 0.12, 20]} />
          <L c="#1b1b24" />
        </mesh>
      ))}
      {/* pull-up bar */}
      {[-2.75, -1.65].map((x) => <Box key={x} p={[x, 1.1, -3.6]} s={[0.1, 2.2, 0.1]} c="#4a4f5c" />)}
      <mesh position={[-2.2, 2.1, -3.6]} rotation={[0, 0, Math.PI / 2]} castShadow><cylinderGeometry args={[0.035, 0.035, 1.25, 10]} /><L c="#9aa1ab" /></mesh>
      {/* stairs up to the guard walkway */}
      {Array.from({length: 8}, (_, i) => <Box key={i} p={[5.8, 0.1 + i * 0.2, 0.3 - i * 0.375]} s={[1.0, 0.2, 0.38]} c="#7d8592" />)}
      <Box p={[5.8, 1.55, -3.4]} s={[1.6, 0.1, 1.4]} c="#7d8592" />
      {/* the stairs lead somewhere: a raised guard post with a door facing them */}
      {[[5.08, -2.78], [6.52, -2.78], [5.08, -4.02], [6.52, -4.02]].map(([x, z]) => <Box key={`${x}${z}`} p={[x, 0.75, z]} s={[0.12, 1.5, 0.12]} c="#4a4f5c" />)}
      <Box p={[5.8, 2.25, -3.7]} s={[1.4, 1.3, 1.0]} c="#d4cdbb" />
      <Box p={[5.8, 2.1, -3.19]} s={[0.55, 1.0, 0.03]} c="#3a3f4b" />
      <mesh position={[6.0, 2.1, -3.165]}><sphereGeometry args={[0.03, 8, 6]} /><meshBasicMaterial color="#d9d9d9" /></mesh>
      {[-1, 1].map((sd) => (
        <mesh key={sd} position={[5.8 + sd * 0.705, 2.45, -3.7]} rotation={[0, sd * Math.PI / 2, 0]}><planeGeometry args={[0.7, 0.35]} /><meshBasicMaterial color="#fff2c4" /></mesh>
      ))}
      <Box p={[5.8, 2.95, -3.65]} s={[1.7, 0.1, 1.3]} c="#3a3f4b" />
      <Sign text={['GUARD POST']} w={1.0} h={0.2} bg="#1B1F3B" fg="#ffffff" size={28} position={[5.8, 2.75, -3.18]} />
      {[5.28, 6.32].map((x) => <mesh key={x} position={[x, 1.25, -1.0]} rotation={[0.49, 0, 0]}><boxGeometry args={[0.05, 0.05, 3.6]} /><L c="#4a4f5c" /></mesh>)}
      {/* bleachers */}
      {[0, 1, 2].map((r) => (
        <Box key={r} p={[-6.4, 0.25 + r * 0.35, 0.4 - r * 0.5]} s={[3.0, 0.12, 0.45]} c="#8a6a45" />
      ))}
    </group>
  );
};
const YARD_SEATS: Seat[] = [-7.4, -6.6, -5.6].flatMap((x, i) => [{pos: [x, 0.4 - (i % 3) * 0.5] as [number, number], face: 0}]);

// ---------- PRISON: CELL BLOCK ----------
const CELL_X = [-5.6, -2.8, 0, 2.8, 5.6];
const CellBlock: React.FC = () => (
  <group>
    <Room floorA="#9ea3a8" floorB="#959a9f" wall="#cfd3d6" side="#c3c8cc" stripe="#FF8A3D" floorTex="plain" tile={10} />
    {CELL_X.map((x, i) => (
      <group key={x}>
        {/* side walls of each cell */}
        <Box p={[x - 1.4, 1.6, -3.75]} s={[0.15, 3.2, 2.5]} c="#bfc4c8" />
        {i === CELL_X.length - 1 && <Box p={[x + 1.4, 1.6, -3.75]} s={[0.15, 3.2, 2.5]} c="#bfc4c8" />}
        {/* bunk */}
        <Box p={[x - 0.7, 0.45, -4.3]} s={[1.2, 0.14, 0.8]} c="#7f8a93" />
        <Box p={[x - 0.7, 0.55, -4.3]} s={[1.1, 0.08, 0.7]} c={i % 2 ? '#e8e2d2' : '#cfd9e6'} />
        <Box p={[x - 0.7, 1.45, -4.3]} s={[1.2, 0.14, 0.8]} c="#7f8a93" />
        <Box p={[x + 0.85, 0.3, -4.6]} s={[0.4, 0.6, 0.4]} c="#d8dde2" />
        {/* bars */}
        {Array.from({length: 13}, (_, b) => (
          <mesh key={b} position={[x - 1.3 + b * 0.217, 1.6, -2.5]}>
            <cylinderGeometry args={[0.025, 0.025, 3.2, 6]} />
            <L c="#3a3f4b" />
          </mesh>
        ))}
        <Box p={[x, 3.15, -2.5]} s={[2.8, 0.1, 0.1]} c="#3a3f4b" />
        <Box p={[x, 1.1, -2.5]} s={[2.8, 0.06, 0.06]} c="#3a3f4b" />
        <Sign text={[`C-${12 + i}`]} w={0.6} h={0.28} bg="#1B1F3B" fg="#ffffff" size={60} position={[x, 3.35, -2.45]} />
      </group>
    ))}
    <Sign text={['BLOCK C']} w={2.4} h={0.55} bg="#FF8A3D" fg="#1B1F3B" size={90} position={[-7.96, 3.4, 0]} rotY={Math.PI / 2} />
    {/* overhead lamps */}
    {[-4, 0, 4].map((x) => (
      <mesh key={x} position={[x, 4.4, 0]}>
        <boxGeometry args={[1.4, 0.08, 0.3]} />
        <meshBasicMaterial color="#fffbe6" />
      </mesh>
    ))}
  </group>
);

export const SETS: Record<string, SetDef> = {
  mess: {
    name: 'MESS HALL',
    uniform: '#FF8A3D',
    Component: MessHall,
    marks: {
      seat: {pos: [-3.8, -0.82], face: Math.PI},
      across: {pos: [0, -2.38], face: 0},
      table2: {pos: [1.0, -0.82], face: Math.PI},
      line: {pos: [3.2, -3.3], face: Math.PI},
      line2: {pos: [4.6, -3.3], face: Math.PI},
      aisle: {pos: [-1.4, 0], face: Math.PI / 2},
      center: {pos: [-1.4, -0.2], face: 0},
      door: {pos: [6.5, 2.2], face: -2.4},
      floor: {pos: [-1.2, 0.3], face: 0},
      vending: {pos: [-6.4, 2.4], face: -Math.PI / 2},
    },
    seats: MESS_SEATS,
    wide: {pos: [6.0, 4.0, 6.6], target: [-1, 0.6, -1.5]},
    bg: '#d9d4c3',
    ambience: 'ambience',
  },
  yard: {
    name: 'THE YARD',
    uniform: '#FF8A3D',
    Component: Yard,
    marks: {
      bench: {pos: [-4.2, -2.0], face: 0},
      pit: {pos: [-3.0, -1.6], face: -0.8},
      court: {pos: [3.6, -1.2], face: 0},
      court2: {pos: [2.0, -0.6], face: 1.2},
      center: {pos: [0, 0.6], face: 0},
      fight_a: {pos: [-0.9, 0.2], face: Math.PI / 2},
      fight_b: {pos: [0.9, 0.2], face: -Math.PI / 2},
      pullbar: {pos: [-2.2, -3.6], face: 0},
      stairs_low: {pos: [5.8, 1.3], face: Math.PI},
      stairs_top: {pos: [5.8, -3.1], face: 0, y: 1.6},
      benchlie: {pos: [-3.45, -2.6], face: Math.PI / 2},
      board: {pos: [1.6, -2.6], face: 0.3},
      fence: {pos: [0.5, -4.2], face: 0},
      gate: {pos: [6.5, 2.2], face: -2.4},
      floor: {pos: [-0.9, 0.6], face: 0},
    },
    seats: YARD_SEATS,
    wide: {pos: [6.5, 4.2, 7.8], target: [-0.5, 0.8, -2.0]},
    bg: '#9fd3f5',
    ambience: 'ambience',
  },
  cell: {
    name: 'CELL BLOCK C',
    uniform: '#FF8A3D',
    Component: CellBlock,
    marks: {
      bunk: {pos: [-0.7, -3.6], face: 0},
      cellmate: {pos: [0.6, -3.7], face: -0.6},
      bars: {pos: [0.11, -2.9], face: 0},
      hall: {pos: [0, -1.4], face: Math.PI},
      hall_l: {pos: [-2.6, -1.4], face: Math.PI / 2},
      hall_r: {pos: [2.6, -1.4], face: -Math.PI / 2},
      guard: {pos: [3.4, -0.6], face: -2.2},
      door: {pos: [6.5, 2.0], face: -2.4},
    },
    seats: [],
    wide: {pos: [4.2, 3.0, 4.4], target: [-0.6, 1.1, -2.6]},
    bg: '#cfd3d6',
    ambience: 'ambience',
  },
  mission: {
    name: 'MISSION CONTROL · HOUSTON · 1969',
    Component: MissionControl,
    marks: {
      guidance: {pos: [2.4, -1.85], face: Math.PI}, // the "trench" row, standing at a console
      flight: {pos: [0, 1.35], face: Math.PI},
      back: {pos: [0, 3.4], face: Math.PI},
      door: {pos: [6.6, 3.6], face: -2.4},
      aisle: {pos: [-6.5, 0.2], face: Math.PI / 2},
      aisle_front: {pos: [-6.5, -2.0], face: Math.PI / 2},
      hide: {pos: [0, -0.25], face: Math.PI}, // crouched behind row 2
      screen: {pos: [0, -3.9], face: 0},
      lab: {pos: [-3.0, 3.4], face: 0.5},
    },
    seats: MC_SEATS,
    wide: {pos: [6.5, 4.6, 7.2], target: [-0.5, 1.2, -2.2]},
    bg: '#2b3140',
    ambience: 'ambience',
  },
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

// ---------- NEW LOOK: prison sets with mood lighting ----------
const YardNight: React.FC = () => (<group><Yard /><Sky kind="night" /><Floodlights /></group>);
const YardDawn: React.FC = () => (<group><Yard /><Sky kind="dawn" /></group>);
// a ring of standing inmates around the weight bench (the climax crowd), open toward the camera
const RING: Seat[] = Array.from({length: 22}, (_, i) => {
  const a = -Math.PI * 0.95 + (i / 21) * Math.PI * 1.25;
  const r = 2.6 + (i % 2) * 0.9;
  const x = -4.2 + Math.sin(a) * r, z = -2.2 - Math.cos(a) * r * 0.75;
  return {pos: [x, z] as [number, number], face: Math.atan2(-4.2 - x, -2.2 - z), stand: true};
});
// inmates standing around the sparring spot in the daytime yard
const FIGHT_RING: Seat[] = Array.from({length: 9}, (_, i) => {
  const a = -Math.PI * 0.75 + (i / 8) * Math.PI * 1.5;
  const x = Math.sin(a) * 2.7, z = 0.2 - Math.cos(a) * 2.2;
  return {pos: [x, z] as [number, number], face: Math.atan2(-x, 0.2 - z), stand: true};
});
Object.assign(SETS, {
  cell_n: {
    name: 'CELL C-14 · NIGHT', Component: CellNight, uniform: '#FF8A3D', mood: 'night', sun: [1.0, 4.5, -5.5], fog: ['#1a1d3a', 6, 14],
    marks: {aw_a: {pos: [-0.98, -0.35], face: Math.PI / 2}, aw_b: {pos: [0.18, -0.35], face: -Math.PI / 2}, bunk: {pos: [-1.45, -0.85], face: 0.65}, dex: {pos: [0.45, -0.35], face: -0.9}, center: {pos: [-0.2, 0.3], face: 0.2}, bars: {pos: [2.05, -0.3], face: -1.57}, desk: {pos: [1.3, -1.15], face: 2.8}, floor: {pos: [-0.4, -0.2], face: 0}},
    seats: [], wide: {pos: [1.15, 1.5, 3.0], target: [-0.75, 0.95, -1.0]}, bg: '#1a1d3a', ambience: 'ambience',
  },
  cell_am: {
    name: 'CELL C-14 · MORNING', Component: CellMorning, uniform: '#FF8A3D', mood: 'golden', sun: [0.8, 4.5, -5],
    marks: {you: {pos: [0.2, -0.45], face: 0.25}, dexbunk: {pos: [-1.78, -0.75], face: 1.35}, center: {pos: [0.2, -0.45], face: 0.25}},
    seats: [], wide: {pos: [1.45, 1.4, 3.3], target: [-0.45, 1.0, -1.1]}, bg: '#efdfc2', ambience: 'ambience',
  },
  testlot: {
    name: 'DMV TEST CENTER', Component: TestLot, uniform: '#FFD23F', mood: 'day', sun: [-4, 6, 4],
    marks: {you: {pos: [-1.5, 1.1], face: 0.3}, dana: {pos: [-0.4, 1.0], face: -1.2}, center: {pos: [-1.5, 1.1], face: 0.3}},
    seats: [], wide: {pos: [1.8, 1.6, 5.4], target: [-1.0, 0.9, 0.4]}, bg: '#9fd3f5', ambience: 'ambience',
  },
  backstage: {
    name: 'BACKSTAGE · 8:55 PM', Component: ArenaBackstage, uniform: '#FFD23F', mood: 'night', sun: [2, 4, 3],
    marks: {you: {pos: [0.4, -1.3], face: 0.25}, center: {pos: [0.4, -1.3], face: 0.25}},
    seats: [], wide: {pos: [1.0, 1.5, 3.4], target: [0.0, 1.1, -1.8]}, bg: '#1b1d2a', ambience: 'ambience',
  },
  kitchen_am: {
    name: 'YOUR APARTMENT · 7:42 AM', Component: KitchenAM, uniform: '#FFD23F', mood: 'day', sun: [-3, 5, 4],
    marks: {stove: {pos: [-0.6, -1.75], face: 0}, toast: {pos: [-2.45, -2.0], face: 0.35}, couch: {pos: [2.72, -1.22], face: -0.6, seat: 0.45}, center: {pos: [0.6, -0.2], face: 0}, door: {pos: [-3.3, 0.6], face: Math.PI / 2}},
    seats: [], wide: {pos: [1.2, 1.7, 4.6], target: [-0.2, 1.0, -1.2]}, bg: '#f4e6c8', ambience: 'ambience',
  },
  cafe_day: {
    name: 'THE DAILY GRIND · 8:15 AM', Component: CoffeeShop, uniform: '#FFD23F', mood: 'day', sun: [-6, 5, 3],
    marks: {jess: {pos: [0.0, -2.2], face: 0}, customer: {pos: [0.0, -0.75], face: Math.PI}, center: {pos: [0.0, -0.75], face: Math.PI}, table: {pos: [2.4, 0.4], face: Math.PI}, chessA: {pos: [1.85, -0.2], face: Math.PI / 2, seat: 0.45}, chessB: {pos: [2.95, -0.2], face: -Math.PI / 2, seat: 0.45}},
    seats: [], wide: {pos: [2.4, 1.6, 3.6], target: [-0.6, 1.1, -1.8]}, bg: '#e9d2b6', ambience: 'ambience',
  },
  bedroom_n: {
    name: 'YOUR ROOM · 11:58 PM', Component: BedroomNight, uniform: '#FFD23F', mood: 'night', sun: [1.5, 4, 3],
    marks: {bed: {pos: [-1.5, -1.1], face: Math.PI / 2, seat: 0.6}, center: {pos: [0.2, -0.6], face: 0}, desk: {pos: [2.4, -0.4], face: Math.PI}},
    seats: [], wide: {pos: [1.35, 1.45, 3.6], target: [-0.35, 1.05, -1.2]}, bg: '#1d1a45', ambience: 'ambience',
  },
  testlot_park: {
    name: 'DMV TEST CENTER', Component: TestLotEmpty, uniform: '#FFD23F', mood: 'day', sun: [-4, 6, 4],
    marks: {you: {pos: [-1.5, 1.1], face: 0.3}, dana: {pos: [-0.4, 1.0], face: -1.2}, center: {pos: [-1.5, 1.1], face: 0.3}},
    seats: [], wide: {pos: [1.8, 1.6, 5.4], target: [-1.0, 0.9, 0.4]}, bg: '#9fd3f5', ambience: 'ambience',
  },
  pier: {
    name: 'THE PIER · SUNSET', Component: PierSunset, uniform: '#FFD23F', mood: 'golden', sun: [1.5, 3, -8],
    marks: {you: {pos: [0.0, -8.6], face: Math.PI}, jess: {pos: [-0.6, -7.4], face: 2.6}, milo: {pos: [0.9, 0.2], face: 2.8}, center: {pos: [0, -3], face: 0}, edge: {pos: [0.0, -9.9], face: Math.PI}},
    seats: [], wide: {pos: [1.0, 1.6, -3.2], target: [0.0, 0.9, -9.0]}, bg: '#f59a5c', ambience: 'ambience',
  },
  underwater: {
    name: 'UNDER THE PIER', Component: Underwater, uniform: '#FFD23F', mood: 'day', sun: [0, 8, 0], fog: ['#2e7f9a', 3, 14],
    marks: {you: {pos: [0, -1.5], face: 0}, milo: {pos: [0.9, -1.1], face: -0.8}, center: {pos: [0, -1.5], face: 0}},
    seats: [], wide: {pos: [0.6, 1.4, 2.8], target: [0, 1.1, -1.5]}, bg: '#2e7f9a', ambience: 'ambience',
  },
  stage: {
    name: 'ARENA · 9:00 PM', Component: ArenaStage, uniform: '#FFD23F', mood: 'night', sun: [0, 6, 4],
    marks: {you: {pos: [-0.6, 0.5], face: 0.1}, milo: {pos: [0.6, 0.5], face: -0.1}, center: {pos: [0, 0.5], face: 0}},
    seats: [], wide: {pos: [0, 1.4, 9.5], target: [0, 1.4, -1]}, bg: '#08080d', ambience: 'ambience',
  },
  mess_am: {...SETS.mess, marks: {...SETS.mess.marks, me: {pos: [-3.8, -2.38], face: 0}, opp: {pos: [-3.8, -0.82], face: Math.PI}, me2: {pos: [1.0, -2.38], face: 0}, opp2: {pos: [1.0, -0.82], face: Math.PI}}, name: 'MESS HALL · MORNING', mood: 'golden', sun: [-9, 5, 3], fog: ['#f3dcc0', 14, 30]},
  yard_day: {...SETS.yard, marks: {...SETS.yard.marks, race_a1: {pos: [-2.6, 1.0], face: Math.PI / 2}, race_a2: {pos: [5.2, 1.0], face: Math.PI / 2}, race_b1: {pos: [-3.0, 1.7], face: Math.PI / 2}, race_b2: {pos: [3.4, 1.7], face: Math.PI / 2}}, seats: [...SETS.yard.seats, ...FIGHT_RING], name: 'THE YARD', mood: 'day', sun: [6, 10, 6], wide: {pos: [4.4, 3.1, 5.4], target: [-0.6, 0.9, -1.3]}},
  yard_night: {...SETS.yard, name: 'THE YARD · NIGHT', Component: YardNight, mood: 'night', sun: [-3, 8, 4], fog: ['#1c1a40', 10, 30], seats: RING, bg: '#0c1033', wide: {pos: [1.2, 3.3, 4.2], target: [-4.0, 0.8, -2.4]},
    marks: {...SETS.yard.marks, bsit_a: {pos: [-4.55, -2.3], face: 0}, bsit_b: {pos: [-3.85, -2.3], face: 0}, bench: {pos: [-4.2, -2.0], face: 0}, tank: {pos: [-2.9, -2.6], face: -1.2}, dex: {pos: [-1.4, -0.6], face: -2.0}}},
  yard_dawn: {...SETS.yard, marks: {...SETS.yard.marks, hug_a: {pos: [5.8, 1.9], face: -Math.PI / 2}, hug_b: {pos: [4.9, 1.9], face: Math.PI / 2}, gate2: {pos: [6.4, 2.4], face: -2.6}}, wide: {pos: [4.4, 3.1, 5.4], target: [-0.6, 0.9, -1.3]}, name: 'THE GATE · SUNRISE', Component: YardDawn, mood: 'golden', sun: [9, 3, -8], fog: ['#ffcf9a', 12, 30]},
} as Record<string, SetDef>);
