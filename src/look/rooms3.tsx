// More library rooms: arena backstage (night) and the DMV driving-test lot (day).
import React from 'react';
import * as THREE from 'three';
import {Glow, KitBox as B} from './kit';
import {Sign} from '../set/Cafe';
import {Poster} from './cellMorning';
import {Car, Cone, LightPole, StopSign, Bench, TrashCan, Bush, Tree, FlagPole, TrafficLight, Sidewalk, Crosswalk, RoadArrow, Storefront, Guitar, GuitarStand} from './objects';

const M = ({c}: {c: string}) => <meshLambertMaterial color={c} />;

/** DMV test lot: building with entrance, flag and planters; marked stalls with parked cars; the cone course and the
 *  student car; a side street with a crosswalk, lights and shops behind. Dressed in every direction. */
export const TestLot: React.FC<{noCar?: boolean}> = ({noCar}) => (
  <group>
    <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow><planeGeometry args={[40, 30]} /><M c="#6f7480" /></mesh>
    {/* grass verge along the front of the lot */}
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.005, 4.6]}><planeGeometry args={[40, 3]} /><M c="#7bb067" /></mesh>
    <B p={[0, 0.08, 3.1]} s={[40, 0.16, 0.14]} c="#b5b1a6" cast={false} />
    {/* parking stalls with parked cars */}
    {[-6.5, -4.5, -2.5, 4.5, 6.5, 8.5].map((x) => <mesh key={x} rotation={[-Math.PI / 2, 0, 0]} position={[x, 0.01, -1.8]}><planeGeometry args={[0.08, 2.6]} /><meshBasicMaterial color="#f5f1e6" /></mesh>)}
    <Car p={[-5.5, 0, -1.9]} rotY={Math.PI / 2} c="#5566e0" />
    <Car p={[5.5, 0, -1.9]} rotY={Math.PI / 2} c="#f2f2f2" />
    <Car p={[7.5, 0, -1.9]} rotY={-Math.PI / 2} c="#3f8f5a" />
    {/* lane markings and arrows */}
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0.5, 0.01, 0.9]}><planeGeometry args={[18, 0.08]} /><meshBasicMaterial color="#f2c94c" /></mesh>
    <RoadArrow p={[2.6, 0.012, 0.3]} rotY={-Math.PI / 2} />
    <RoadArrow p={[-1.0, 0.012, 2.2]} rotY={-Math.PI / 2} />
    {/* the building: wall, entrance with glass doors and awning, windows, sign, roofline */}
    <B p={[0, 1.8, -4.4]} s={[16, 3.6, 0.5]} c="#d8d2c4" />
    <B p={[0, 3.66, -4.4]} s={[16.2, 0.14, 0.7]} c="#b9b2a2" />
    <B p={[-2.2, 1.15, -4.13]} s={[1.8, 2.3, 0.04]} c="#9fc8de" cast={false} />
    <B p={[-2.2, 1.15, -4.1]} s={[0.05, 2.3, 0.04]} c="#5a5f74" cast={false} />
    <B p={[-2.2, 2.45, -3.75]} s={[2.6, 0.1, 0.9]} c="#2f4a7a" />
    {[1.2, 3.4, 5.6, -5.0, -6.9].map((x) => <B key={x} p={[x, 1.7, -4.13]} s={[1.5, 1.0, 0.04]} c="#9fc8de" cast={false} />)}
    {[1.2, 3.4, 5.6, -5.0, -6.9].map((x) => <B key={'s' + x} p={[x, 1.15, -4.08]} s={[1.6, 0.06, 0.12]} c="#f4f1ea" cast={false} />)}
    <Sign text={['DMV TEST CENTER']} w={3.4} h={0.5} bg="#2f4a7a" fg="#ffffff" size={80} position={[2.2, 2.95, -4.12]} />
    <Sign text={['ROAD TEST', 'START HERE']} w={1.0} h={0.7} bg="#ffffff" fg="#2f4a7a" size={70} position={[-0.6, 1.4, -4.12]} />
    <Sidewalk z={-3.4} w={16} d={1.4} />
    {[-4.2, -0.2].map((x) => (
      <group key={x}>
        <B p={[x, 0.3, -3.4]} s={[1.2, 0.4, 0.6]} c="#a59c8a" />
        <Bush p={[x, 0.45, -3.4]} s={0.7} />
      </group>
    ))}
    <Bench p={[1.4, 0.12, -3.5]} />
    <TrashCan p={[2.6, 0.12, -3.4]} />
    <FlagPole p={[-7.6, 0, -3.4]} />
    {/* side street on the left with a crosswalk, lights and shops */}
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[-11, 0.004, 0]}><planeGeometry args={[4, 30]} /><M c="#55595f" /></mesh>
    <Crosswalk p={[-11, 0, 2.0]} rotY={Math.PI / 2} />
    <TrafficLight p={[-8.9, 0, 3.0]} rotY={-Math.PI / 2} on="red" />
    <StopSign p={[-8.9, 0, -0.5]} rotY={-Math.PI / 2} />
    <Storefront p={[-14, 0, -2]} rotY={Math.PI / 2} w={3.4} c="#c46f52" awning="#e0605a" sign="DINER" />
    <Storefront p={[-14, 0, 2]} rotY={Math.PI / 2} w={3.4} c="#7a9ec4" awning="#FFD23F" sign="BOOKS" />
    {[-9.2, 9.6].map((x) => [-3, 2.2].map((z) => <LightPole key={`${x}${z}`} p={[x, 0, z]} rotY={x < 0 ? 0 : Math.PI} />))}
    {/* trees and skyline behind the building */}
    <mesh position={[0, 7, -16]}><planeGeometry args={[80, 16]} /><meshBasicMaterial color="#9fd3f5" /></mesh>
    {[-12, -8, -3, 2, 7, 11].map((x, i) => <Tree key={x} p={[x, 0, -6.5 - (i % 2) * 1.2]} s={1.1 + (i % 3) * 0.15} />)}
    {[[-15, 6, '#b9c6d6'], [-6, 8, '#c9d4e2'], [4, 7, '#b0bfd2'], [13, 9, '#c2cede']].map(([x, h, c], i) => <B key={i} p={[x as number, (h as number) / 2, -12]} s={[4, h as number, 2]} c={c as string} cast={false} />)}
    {/* behind the camera: sidewalk, a street, and houses with fences and trees, so a reverse shot is never empty */}
    <Sidewalk z={6.6} w={40} d={1.2} />
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.004, 8.8]}><planeGeometry args={[40, 3.2]} /><M c="#55595f" /></mesh>
    {Array.from({length: 8}, (_, i) => <mesh key={i} rotation={[-Math.PI / 2, 0, 0]} position={[-14 + i * 4, 0.01, 8.8]}><planeGeometry args={[1.6, 0.1]} /><meshBasicMaterial color="#f2c94c" /></mesh>)}
    {[[-9, '#e8d7b5', '#b5523b'], [-4, '#bcd3e6', '#3f4a66'], [1, '#f2e2c6', '#6b4430'], [6, '#d6e6c8', '#8a3b3b'], [11, '#efd0c4', '#3f4a66']].map(([x, wall, roof], i) => (
      <group key={i} position={[x as number, 0, 13]} rotation={[0, Math.PI, 0]}>
        <B p={[0, 1.2, 0]} s={[3.4, 2.4, 2.6]} c={wall as string} />
        <mesh position={[0, 2.95, 0]} rotation={[0, Math.PI / 4, 0]}><coneGeometry args={[2.6, 1.3, 4]} /><M c={roof as string} /></mesh>
        <B p={[0, 0.75, 1.31]} s={[0.7, 1.5, 0.04]} c="#6b4430" cast={false} />
        {[-1.05, 1.05].map((wx) => <B key={wx} p={[wx, 1.45, 1.31]} s={[0.8, 0.7, 0.04]} c="#9fc8de" cast={false} />)}
        {Array.from({length: 9}, (_, k) => <B key={'f' + k} p={[-1.7 + k * 0.42, 0.35, 2.6]} s={[0.08, 0.7, 0.05]} c="#f4f1ea" />)}
        <B p={[0, 0.55, 2.6]} s={[3.5, 0.06, 0.04]} c="#f4f1ea" />
        <Bush p={[1.4, 0.3, 1.8]} s={0.6} />
      </group>
    ))}
    {[-11.5, -6.5, -1.5, 3.5, 8.5].map((x) => <Tree key={'t' + x} p={[x, 0, 11.4]} s={1.0} />)}
    {[-6, 6].map((x) => <LightPole key={'lp' + x} p={[x, 0, 7.3]} rotY={Math.PI} />)}
    <Car p={[-3, 0, 9.4]} rotY={Math.PI / 2} c="#f2c94c" />
    {/* the cone course: a row of cones, one knocked over, and the student car */}
    {[-0.8, 0.2, 1.2, 2.2, 3.2].map((x, i) => <Cone key={x} p={[x, 0, 1.6]} down={i === 2} />)}
    {!noCar && <Car p={[-2.6, 0, 0.2]} rotY={0.25} student />}
  </group>
);

/** The lot with the student car taken out, for shots where the car drives. */
export const TestLotEmpty: React.FC = () => <TestLot noCar />;

/** Arena backstage: curtain with stage light spilling through, road cases, a lit mirror, guitar on a stand, STAGE sign. */
export const ArenaBackstage: React.FC = () => (
  <group>
    <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow><planeGeometry args={[20, 14]} /><M c="#2a2c3a" /></mesh>
    <mesh position={[0, 2, -3.2]}><planeGeometry args={[20, 4]} /><M c="#33364d" /></mesh>
    <mesh position={[-4, 2, 0]} rotation={[0, Math.PI / 2, 0]}><planeGeometry args={[14, 4]} /><M c="#3a3d56" /></mesh>
    <mesh position={[5, 2, 0]} rotation={[0, -Math.PI / 2, 0]}><planeGeometry args={[14, 4]} /><M c="#3a3d56" /></mesh>
    <mesh position={[0, 2, 4.5]} rotation={[0, Math.PI, 0]}><planeGeometry args={[20, 4]} /><M c="#33364d" /></mesh>
    {/* caged work lights along the ceiling so the room reads */}
    {[-2.5, 0.5, 3.0].map((x) => (
      <group key={x}>
        <mesh position={[x, 3.7, 1.0]}><boxGeometry args={[0.9, 0.06, 0.18]} /><meshBasicMaterial color="#fff3d6" toneMapped={false} /></mesh>
        <pointLight position={[x, 3.4, 1.0]} intensity={1.6} distance={6} color="#ffeccc" />
      </group>
    ))}
    {/* lounge side behind the camera: couch, lockers, catering table, coat rack, framed tour posters */}
    <group position={[-1.5, 0, 3.9]} rotation={[0, Math.PI, 0]}>
      <B p={[0, 0.25, 0]} s={[2.0, 0.5, 0.8]} c="#5a3a6b" />
      <B p={[0, 0.65, -0.32]} s={[2.0, 0.6, 0.18]} c="#5a3a6b" />
      {[-0.95, 0.95].map((x) => <B key={x} p={[x, 0.45, 0]} s={[0.15, 0.4, 0.8]} c="#4a2f59" />)}
      {[-0.5, 0.5].map((x) => <B key={'c' + x} p={[x, 0.55, 0.02]} s={[0.85, 0.12, 0.65]} c="#6b4880" />)}
    </group>
    {[1.2, 1.75, 2.3].map((x) => (
      <group key={x} position={[x, 0, 4.25]}>
        <B p={[0, 1.0, 0]} s={[0.52, 2.0, 0.45]} c="#5b6d86" />
        <B p={[0, 1.0, -0.23]} s={[0.01, 1.9, 0.01]} c="#3a4558" cast={false} />
        {[1.7, 1.6, 1.5].map((y) => <B key={y} p={[0, y, -0.235]} s={[0.3, 0.02, 0.005]} c="#3a4558" cast={false} />)}
        <B p={[0.18, 1.05, -0.24]} s={[0.03, 0.12, 0.02]} c="#c9ccd4" cast={false} />
      </group>
    ))}
    <group position={[3.9, 0, 2.6]}>
      <B p={[0, 0.75, 0]} s={[0.7, 0.05, 1.8]} c="#e8e2d6" />
      {[[-0.3, -0.8], [0.3, -0.8], [-0.3, 0.8], [0.3, 0.8]].map(([x, z], i) => <B key={i} p={[x, 0.37, z]} s={[0.04, 0.74, 0.04]} c="#2a2c36" />)}
      <mesh position={[0, 0.82, -0.4]} scale={[1, 0.35, 1]}><sphereGeometry args={[0.22, 16, 10]} /><M c="#f2c94c" /></mesh>
      <B p={[0, 0.8, 0.3]} s={[0.4, 0.06, 0.5]} c="#c98a4b" />
      {[0.05, 0.15, 0.25].map((d) => <mesh key={d} position={[0.1 - d, 0.9, 0.7]}><cylinderGeometry args={[0.04, 0.04, 0.22, 10]} /><M c={d === 0.15 ? '#e0453f' : '#47E1D0'} /></mesh>)}
    </group>
    <group position={[4.5, 0, -0.4]}>
      <mesh position={[0, 0.9, 0]}><cylinderGeometry args={[0.025, 0.025, 1.8, 8]} /><M c="#2a2c36" /></mesh>
      <mesh position={[0, 0.02, 0]}><cylinderGeometry args={[0.22, 0.22, 0.03, 16]} /><M c="#2a2c36" /></mesh>
      <B p={[0.05, 1.35, 0.05]} s={[0.4, 0.6, 0.12]} c="#e0453f" />
      <B p={[-0.05, 1.45, -0.04]} s={[0.36, 0.5, 0.1]} c="#1f2a44" />
    </group>
    {[[-0.6, '#e0453f', 'WORLD TOUR'], [3.0, '#47E1D0', 'LIVE']].map(([x, c, t], i) => (
      <Poster key={i} p={[x as number, 2.1, 4.45]} rotY={Math.PI} w={0.7} h={0.95} draw={(cx, W, H) => {
        cx.fillStyle = '#16181f'; cx.fillRect(0, 0, W, H);
        cx.fillStyle = c as string; cx.beginPath(); cx.arc(W / 2, H * 0.42, W * 0.3, 0, 7); cx.fill();
        cx.fillStyle = '#ffffff'; cx.font = `900 ${Math.round(W * 0.13)}px Mont`; cx.textAlign = 'center'; cx.fillText(t as string, W / 2, H * 0.86);
      }} />
    ))}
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
    {/* guitar on its stand under a work light, so it reads from across the room */}
    <GuitarStand p={[-0.4, 0, -2.2]} rotY={0.3} />
    <Guitar p={[-0.4, 0.1, -2.17]} r={[-0.12, 0.3, 0]} c="#e0453f" />
    <Glow p={[-0.4, 1.0, -1.9]} c="#fff1c9" size={1.6} o={0.45} />
    <pointLight position={[-0.2, 1.8, -1.4]} intensity={2.5} distance={3.5} color="#fff1c9" />
    {/* more backstage clutter: mic stand, monitor wedge, water crate, truss, exit door, set list */}
    <group position={[1.2, 0, -2.4]}>
      <mesh position={[0, 0.02, 0]}><cylinderGeometry args={[0.18, 0.18, 0.03, 18]} /><M c="#1b1b22" /></mesh>
      <mesh position={[0, 0.75, 0]}><cylinderGeometry args={[0.015, 0.015, 1.5, 8]} /><M c="#2a2c36" /></mesh>
      <mesh position={[0.08, 1.52, 0.04]} rotation={[0.6, 0, -0.3]}><cylinderGeometry args={[0.035, 0.02, 0.16, 12]} /><M c="#2a2c36" /></mesh>
      <mesh position={[0.12, 1.58, 0.1]}><sphereGeometry args={[0.04, 12, 8]} /><M c="#8a8f99" /></mesh>
    </group>
    <group position={[-2.7, 0, -1.2]} rotation={[0, 0.6, 0]}>
      <B p={[0, 0.22, 0]} s={[0.6, 0.44, 0.45]} c="#1b1b22" />
      <B p={[0, 0.25, 0.23]} s={[0.5, 0.3, 0.02]} c="#3a3c48" cast={false} />
    </group>
    <group position={[-3.2, 0, 0.6]}>
      <B p={[0, 0.15, 0]} s={[0.5, 0.3, 0.35]} c="#2f4a7a" />
      {Array.from({length: 6}, (_, i) => <mesh key={i} position={[-0.17 + (i % 3) * 0.17, 0.42, -0.08 + Math.floor(i / 3) * 0.16]}><cylinderGeometry args={[0.04, 0.04, 0.24, 10]} /><meshLambertMaterial color="#bfe3f5" transparent opacity={0.8} /></mesh>)}
    </group>
    <B p={[0, 3.5, -1.0]} s={[8, 0.12, 0.12]} c="#3a3f4b" />
    <B p={[0, 3.5, -1.4]} s={[8, 0.12, 0.12]} c="#3a3f4b" />
    {[-2.4, -0.8, 0.8].map((x) => (
      <group key={x} position={[x, 3.35, -1.2]}>
        <mesh rotation={[0.4, 0, 0]}><cylinderGeometry args={[0.1, 0.13, 0.25, 14]} /><M c="#1b1b22" /></mesh>
      </group>
    ))}
    <B p={[-3.97, 1.05, 1.8]} s={[0.04, 2.1, 0.95]} c="#4a4f5c" cast={false} />
    <Sign text={['EXIT']} w={0.5} h={0.2} bg="#2fa36b" fg="#ffffff" size={70} position={[-3.95, 2.35, 1.8]} rotY={Math.PI / 2} glow />
    <Poster p={[-0.9, 1.35, -3.17]} w={0.42} h={0.56} draw={(c, W, H) => {
      c.fillStyle = '#ffffff'; c.fillRect(0, 0, W, H);
      c.fillStyle = '#16181f'; c.font = `900 ${Math.round(H * 0.09)}px Mont`; c.textAlign = 'left'; c.fillText('SET LIST', W * 0.1, H * 0.14);
      c.font = `700 ${Math.round(H * 0.06)}px Mont`;
      ['1. Opener', '2. The Fast One', '3. Juggle Bit', '4. GUITAR SOLO', '5. Encore'].forEach((t, i) => { c.fillStyle = i === 3 ? '#e0453f' : '#16181f'; c.fillText(t, W * 0.1, H * (0.3 + i * 0.13)); });
    }} />
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0.4, 0.01, -1.2]}><torusGeometry args={[0.5, 0.02, 6, 30, 4.5]} /><meshBasicMaterial color="#111216" /></mesh>
    <Poster p={[-2.0, 2.0, -3.18]} w={1.0} h={0.7} draw={(c, W, H) => {
      c.fillStyle = '#FFD23F'; c.fillRect(0, 0, W, H);
      c.fillStyle = '#16181f'; c.font = `900 ${Math.round(H * 0.2)}px Mont`; c.textAlign = 'center';
      c.fillText('WORLD TOUR', W / 2, H * 0.4); c.font = `800 ${Math.round(H * 0.13)}px Mont`; c.fillText('SOLD OUT', W / 2, H * 0.68);
    }} />
  </group>
);
