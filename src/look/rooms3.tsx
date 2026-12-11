// More library rooms: arena backstage (night) and the DMV driving-test lot (day).
import React from 'react';
import * as THREE from 'three';
import {Glow, KitBox as B} from './kit';
import {Sign} from '../set/Cafe';
import {Poster} from './cellMorning';

const M = ({c}: {c: string}) => <meshLambertMaterial color={c} />;

/** A small boxy hatchback, nose toward +x. */
export const Car: React.FC<{p: [number, number, number]; rotY?: number; c?: string}> = ({p, rotY = 0, c = '#e0605a'}) => (
  <group position={p} rotation={[0, rotY, 0]}>
    <B p={[0, 0.48, 0]} s={[2.2, 0.5, 1.1]} c={c} />
    <B p={[-0.15, 0.95, 0]} s={[1.3, 0.48, 1.0]} c={c} />
    <B p={[-0.15, 0.97, 0]} s={[1.32, 0.38, 0.9]} c="#bfe3f5" cast={false} />
    <B p={[0.52, 0.97, 0]} s={[0.04, 0.4, 0.94]} c="#bfe3f5" cast={false} />
    {[[0.7, 0.56], [-0.7, 0.56], [0.7, -0.56], [-0.7, -0.56]].map(([x, z], i) => (
      <mesh key={i} position={[x, 0.24, z]} rotation={[Math.PI / 2, 0, 0]} castShadow><cylinderGeometry args={[0.24, 0.24, 0.16, 18]} /><M c="#22232b" /></mesh>
    ))}
    {[-0.36, 0.36].map((z) => <mesh key={z} position={[1.11, 0.55, z]}><boxGeometry args={[0.02, 0.1, 0.18]} /><meshBasicMaterial color="#fff6c2" /></mesh>)}
    <B p={[0.2, 0.62, 0.56]} s={[0.5, 0.36, 0.02]} c="#ffffff" cast={false} />
    <Poster p={[0.2, 0.62, 0.572]} w={0.46} h={0.32} draw={(cx, W, H) => {
      cx.fillStyle = '#ffffff'; cx.fillRect(0, 0, W, H);
      cx.fillStyle = '#e0605a'; cx.font = `900 ${Math.round(H * 0.7)}px Mont`; cx.textAlign = 'center'; cx.textBaseline = 'middle'; cx.fillText('L', W / 2, H / 2);
    }} />
  </group>
);

const Cone: React.FC<{p: [number, number, number]; down?: boolean}> = ({p, down}) => (
  <group position={p} rotation={down ? [0, 0, Math.PI / 2] : [0, 0, 0]}>
    <mesh position={[0, 0.25, 0]} castShadow><coneGeometry args={[0.13, 0.5, 16]} /><M c="#ff7a2e" /></mesh>
    <mesh position={[0, 0.27, 0]}><cylinderGeometry args={[0.078, 0.095, 0.08, 16]} /><meshBasicMaterial color="#ffffff" /></mesh>
    <B p={[0, 0.02, 0]} s={[0.32, 0.04, 0.32]} c="#ff7a2e" />
  </group>
);

/** DMV test lot: a building with a sign at the back, lines and cones on the asphalt, the test car. */
export const TestLot: React.FC = () => (
  <group>
    <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow><planeGeometry args={[30, 20]} /><M c="#6f7480" /></mesh>
    {[-3, -1, 1, 3, 5].map((x) => <mesh key={x} rotation={[-Math.PI / 2, 0, 0]} position={[x, 0.01, -1.6]}><planeGeometry args={[0.08, 2.2]} /><meshBasicMaterial color="#f5f1e6" /></mesh>)}
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0.5, 0.01, 1.0]}><planeGeometry args={[12, 0.08]} /><meshBasicMaterial color="#f2c94c" /></mesh>
    {/* the building: wall, glass doors, sign, awning */}
    <B p={[0, 1.6, -4.2]} s={[14, 3.2, 0.4]} c="#d8d2c4" />
    <B p={[-2.2, 1.1, -3.98]} s={[1.6, 2.2, 0.04]} c="#9fc8de" cast={false} />
    <B p={[-2.2, 1.1, -3.95]} s={[0.04, 2.2, 0.04]} c="#5a5f74" cast={false} />
    <B p={[-2.2, 2.35, -3.6]} s={[2.4, 0.08, 0.8]} c="#2f4a7a" />
    {[1.4, 3.6].map((x) => <B key={x} p={[x, 1.6, -3.98]} s={[1.4, 0.9, 0.04]} c="#9fc8de" cast={false} />)}
    <Sign text={['DMV TEST CENTER']} w={3.4} h={0.5} bg="#2f4a7a" fg="#ffffff" size={80} position={[1.2, 2.75, -3.97]} />
    <mesh position={[0, 6, -10]}><planeGeometry args={[60, 14]} /><meshBasicMaterial color="#9fd3f5" /></mesh>
    {[-6, -4.2, 5.5].map((x, i) => (
      <group key={x} position={[x, 0, -5.5 - i * 0.4]}>
        <mesh position={[0, 1.2, 0]}><cylinderGeometry args={[0.1, 0.12, 2.4, 8]} /><M c="#6b4a2b" /></mesh>
        <mesh position={[0, 2.7, 0]}><sphereGeometry args={[0.9, 14, 10]} /><M c="#4f9a5a" /></mesh>
      </group>
    ))}
    {/* the course: a row of cones, one knocked over */}
    {[-0.8, 0.2, 1.2, 2.2].map((x, i) => <Cone key={x} p={[x, 0, 1.6]} down={i === 2} />)}
    <Car p={[-2.6, 0, 0.2]} rotY={0.25} />
  </group>
);

/** Arena backstage: curtain with stage light spilling through, road cases, a lit mirror, guitar on a stand, STAGE sign. */
export const ArenaBackstage: React.FC = () => (
  <group>
    <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow><planeGeometry args={[20, 14]} /><M c="#2a2c3a" /></mesh>
    <mesh position={[0, 2, -3.2]}><planeGeometry args={[20, 4]} /><M c="#24263a" /></mesh>
    <mesh position={[-4, 2, 0]} rotation={[0, Math.PI / 2, 0]}><planeGeometry args={[14, 4]} /><M c="#2c2e44" /></mesh>
    {/* stage curtain on the right with light spilling through the gap */}
    {Array.from({length: 9}, (_, i) => (
      <mesh key={i} position={[1.4 + i * 0.32, 1.9, -3.1 + (i % 2) * 0.06]}><cylinderGeometry args={[0.17, 0.17, 3.8, 10]} /><M c="#7a1f2c" /></mesh>
    ))}
    <mesh position={[2.6, 1.9, -3.18]}><planeGeometry args={[0.2, 3.8]} /><meshBasicMaterial color="#fff2c4" toneMapped={false} /></mesh>
    <Glow p={[2.6, 1.6, -2.9]} c="#ffd78a" size={3.2} o={0.55} />
    <Glow p={[2.6, 0.2, -2.6]} c="#9fb4ff" size={2.2} o={0.35} />
    <pointLight position={[2.6, 1.8, -2.4]} intensity={6} distance={7} color="#ffd9a0" />
    <Sign text={['STAGE  →']} w={1.1} h={0.32} bg="#1b1d2a" fg="#3DDC84" size={70} position={[0.8, 2.7, -3.15]} glow />
    {/* road cases with stickers */}
    {[[-2.6, -2.5, '#1b1d2a'], [-1.6, -2.6, '#22253a']].map(([x, z, c], i) => (
      <group key={i} position={[x as number, 0, z as number]}>
        <B p={[0, 0.45, 0]} s={[0.9, 0.9, 0.7]} c={c as string} />
        <B p={[0, 0.45, 0.36]} s={[0.92, 0.06, 0.02]} c="#9aa1ab" cast={false} />
        <B p={[0.2, 0.65, 0.36]} s={[0.22, 0.14, 0.01]} c={i ? '#FFD23F' : '#47E1D0'} cast={false} />
      </group>
    ))}
    {/* dressing mirror with bulbs on the left wall */}
    <group position={[-3.96, 1.6, -0.8]} rotation={[0, Math.PI / 2, 0]}>
      <mesh><planeGeometry args={[1.2, 0.9]} /><meshBasicMaterial color="#c9d4e6" /></mesh>
      {Array.from({length: 10}, (_, i) => {
        const a = (i / 10) * Math.PI * 2;
        return <mesh key={i} position={[Math.cos(a) * 0.68, Math.sin(a) * 0.53, 0.02]}><sphereGeometry args={[0.045, 10, 8]} /><meshBasicMaterial color="#fff3c9" toneMapped={false} /></mesh>;
      })}
      <Glow p={[0, 0, 0.2]} c="#ffe2a8" size={1.8} o={0.35} />
    </group>
    {/* guitar on a stand, cables on the floor */}
    <group position={[-0.4, 0, -2.2]} rotation={[0, 0.3, 0]}>
      <mesh position={[0, 0.25, 0]} rotation={[0, 0, 0]}><cylinderGeometry args={[0.02, 0.02, 0.5, 6]} /><M c="#2a2c36" /></mesh>
      <group position={[0, 0.62, 0.05]} rotation={[-0.15, 0, 0]}>
        <mesh scale={[1, 1.25, 0.3]}><sphereGeometry args={[0.2, 18, 12]} /><M c="#FF5A5F" /></mesh>
        <mesh position={[0, 0.16, 0]} scale={[0.85, 0.9, 0.3]}><sphereGeometry args={[0.16, 16, 10]} /><M c="#FF5A5F" /></mesh>
        <mesh position={[0, 0.62, 0]}><boxGeometry args={[0.06, 0.62, 0.04]} /><M c="#3b2416" /></mesh>
        <mesh position={[0, 0.98, 0]}><boxGeometry args={[0.1, 0.14, 0.04]} /><M c="#1b1d2a" /></mesh>
      </group>
    </group>
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0.4, 0.01, -1.2]}><torusGeometry args={[0.5, 0.02, 6, 30, 4.5]} /><meshBasicMaterial color="#111216" /></mesh>
    <Poster p={[-2.0, 2.0, -3.18]} w={1.0} h={0.7} draw={(c, W, H) => {
      c.fillStyle = '#FFD23F'; c.fillRect(0, 0, W, H);
      c.fillStyle = '#16181f'; c.font = `900 ${Math.round(H * 0.2)}px Mont`; c.textAlign = 'center';
      c.fillText('WORLD TOUR', W / 2, H * 0.4); c.font = `800 ${Math.round(H * 0.13)}px Mont`; c.fillText('SOLD OUT', W / 2, H * 0.68);
    }} />
  </group>
);
