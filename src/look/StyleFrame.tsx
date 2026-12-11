// Template test frame: the soft style in a fully dressed room, with the template's overlays.
import React, {useMemo} from 'react';
import {AbsoluteFill} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {useThree} from '@react-three/fiber';
import * as THREE from 'three';
import {Character, RIG} from '../rig/Character';
import {HERO, FilmLook} from '../engine/Render';
import {useFonts} from '../brand/Brand';
import {Glow, StringLights, CityWindow, Books, KitBox as B} from './kit';
import {Plant, canvasTex} from '../set/Cafe';
import {CounterPanel, Tag, ZoomBubble} from './ui';
import {Forearm} from './art/Forearm';
import {DEX} from './FaceSheet';

import {Photos} from './kit';

const M = ({c}: {c: string}) => <meshLambertMaterial color={c} />;

const Poster: React.FC<{p: [number, number, number]; w: number; h: number; draw: (c: CanvasRenderingContext2D, W: number, H: number) => void; rotY?: number}> = ({p, w, h, draw, rotY = 0}) => {
  const t = useMemo(() => canvasTex(Math.round(w * 300), Math.round(h * 300), (c) => draw(c, c.canvas.width, c.canvas.height)), [w, h]);
  return (
    <mesh position={p} rotation={[0, rotY, 0]}>
      <planeGeometry args={[w, h]} />
      <meshBasicMaterial map={t} toneMapped={false} />
    </mesh>
  );
};

/** Bedroom at night: the template's home location. Back wall z = -3, left wall x = -3.4. */
export const BedroomNight: React.FC<{clock?: string}> = ({clock = '23:58'}) => {
  const floor = useMemo(
    () =>
      canvasTex(1024, 1024, (c) => {
        for (let i = 0; i < 16; i++) {
          c.fillStyle = ['#a8693f', '#9c6039', '#b07246', '#a26540'][i % 4];
          c.fillRect(0, i * 64, 1024, 64);
          c.fillStyle = 'rgba(60,30,15,0.35)';
          c.fillRect(0, i * 64, 1024, 3);
          c.fillRect(((i * 397) % 900) + 60, i * 64, 3, 64);
        }
      }, [2, 2]),
    []
  );
  return (
    <group>
      {/* shell */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[12, 12]} />
        <meshLambertMaterial map={floor} />
      </mesh>
      <mesh position={[0, 2, -3]} receiveShadow>
        <planeGeometry args={[12, 4]} />
        <M c="#3d3780" />
      </mesh>
      <mesh position={[-3.4, 2, 0]} rotation={[0, Math.PI / 2, 0]} receiveShadow>
        <planeGeometry args={[12, 4]} />
        <M c="#332e6e" />
      </mesh>
      <B p={[0, 0.06, -2.97]} s={[12, 0.12, 0.04]} c="#2a2560" cast={false} />
      <B p={[-3.37, 0.06, 0]} s={[0.04, 0.12, 12]} c="#26215a" cast={false} />

      {/* window, curtains, string lights */}
      <CityWindow p={[0.9, 1.9, -2.98]} w={1.9} h={1.35} night />
      <B p={[0.9, 1.2, -2.9]} s={[2.2, 0.06, 0.18]} c="#e9e4f5" />
      <B p={[-0.35, 1.75, -2.92]} s={[0.36, 2.3, 0.06]} c="#e0605a" />
      <B p={[2.15, 1.75, -2.92]} s={[0.36, 2.3, 0.06]} c="#e0605a" />
      <StringLights a={[-3.35, 3.0, -2.93]} b={[3.2, 3.0, -2.93]} n={18} sag={0.22} />
      <StringLights a={[-3.36, 3.0, -2.9]} b={[-3.36, 3.0, 1.5]} n={12} sag={0.2} />

      {/* moon poster + DNA-style chart poster */}
      <Poster
        p={[-1.45, 2.3, -2.98]}
        w={0.75}
        h={0.95}
        draw={(c, W, H) => {
          c.fillStyle = '#f2c94c'; c.fillRect(0, 0, W, H);
          c.fillStyle = '#2b2766'; c.beginPath(); c.arc(W * 0.48, H * 0.45, W * 0.3, 0, Math.PI * 2); c.fill();
          c.fillStyle = '#f2c94c'; c.beginPath(); c.arc(W * 0.6, H * 0.38, W * 0.27, 0, Math.PI * 2); c.fill();
        }}
      />
      <Poster
        p={[-3.38, 2.15, -1.6]}
        rotY={Math.PI / 2}
        w={0.6}
        h={0.85}
        draw={(c, W, H) => {
          c.fillStyle = '#1f2453'; c.fillRect(0, 0, W, H);
          c.fillStyle = '#47E1D0';
          for (let i = 0; i < 6; i++) c.fillRect(W * 0.2, H * (0.18 + i * 0.1), W * (0.25 + ((i * 37) % 40) / 100), H * 0.03);
          c.fillStyle = '#FFD23F'; c.font = `900 ${Math.round(W * 0.16)}px Mont`; c.textAlign = 'center'; c.fillText('LV', W / 2, H * 0.88);
        }}
      />

      {/* bookshelf on the back wall */}
      <B p={[-1.45, 1.5, -2.86]} s={[1.3, 0.05, 0.26]} c="#8a5a3c" />
      <group position={[-1.95, 1.525, -2.86]}>
        {['#e2574c', '#3b7dd8', '#f2c94c', '#2fa37a', '#9b59b6', '#f08a4b', '#47E1D0', '#e2574c', '#3b7dd8', '#f2c94c'].map((col, i) => (
          <B key={i} p={[i * 0.1, 0.13 + ((i * 7) % 3) * 0.02, 0]} s={[0.075, 0.24 + ((i * 7) % 3) * 0.04, 0.2]} c={col} />
        ))}
      </group>

      {/* bed against the left wall */}
      <B p={[-2.35, 0.22, -1.6]} s={[1.9, 0.3, 2.4]} c="#7a4a32" />
      <B p={[-2.35, 0.46, -1.6]} s={[1.8, 0.2, 2.3]} c="#f2f0f8" />
      <B p={[-2.35, 0.6, -1.25]} s={[1.85, 0.12, 1.65]} c="#5566e0" />
      <B p={[-2.35, 0.66, -2.45]} s={[1.0, 0.16, 0.42]} c="#ffffff" />
      <B p={[-3.25, 0.75, -1.6]} s={[0.1, 1.0, 2.4]} c="#6b3f2a" />

      {/* nightstand + digital clock */}
      <B p={[-1.05, 0.3, -2.6]} s={[0.55, 0.6, 0.5]} c="#8a5a3c" />
      <B p={[-1.05, 0.68, -2.6]} s={[0.34, 0.16, 0.14]} c="#14141c" />
      <Poster
        p={[-1.05, 0.68, -2.525]}
        w={0.3}
        h={0.12}
        draw={(c, W, H) => {
          c.fillStyle = '#14141c'; c.fillRect(0, 0, W, H);
          c.fillStyle = '#ff4d4d'; c.shadowColor = '#ff4d4d'; c.shadowBlur = 10;
          c.font = `800 ${Math.round(H * 0.72)}px monospace`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(clock, W / 2, H * 0.55);
        }}
      />
      <Glow p={[-1.05, 0.7, -2.45]} c="#ff4d4d" size={0.35} o={0.4} />

      {/* rug, floor lamp, plant */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0.2, 0.012, -0.6]} receiveShadow>
        <circleGeometry args={[1.25, 48]} />
        <M c="#8f7ad8" />
      </mesh>
      <group position={[2.6, 0, -2.3]}>
        <mesh position={[0, 0.03, 0]}>
          <cylinderGeometry args={[0.2, 0.22, 0.05, 20]} />
          <M c="#2c2a3a" />
        </mesh>
        <mesh position={[0, 0.85, 0]}>
          <cylinderGeometry args={[0.018, 0.018, 1.7, 8]} />
          <M c="#2c2a3a" />
        </mesh>
        <mesh position={[0, 1.78, 0]}>
          <coneGeometry args={[0.32, 0.36, 24, 1, true]} />
          <meshBasicMaterial color="#f6c77a" side={THREE.DoubleSide} toneMapped={false} />
        </mesh>
        <Glow p={[0, 1.62, 0.1]} c="#ffcf7a" size={2.2} o={0.55} />
        <pointLight position={[0, 1.55, 0.2]} intensity={5} distance={6} decay={1.4} color="#ffb766" castShadow={false} />
      </group>
      <Plant x={2.05} z={-2.45} s={0.55} />
      <Books p={[-1.05, 0.6, -2.6]} n={0} />
    </group>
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

const Cam: React.FC = () => {
  const {camera} = useThree() as any;
  camera.fov = 40;
  camera.aspect = 16 / 9;
  camera.position.set(1.35, 1.45, 3.6);
  camera.lookAt(-0.35, 1.05, -1.2);
  camera.updateProjectionMatrix();
  return null;
};

/** Thought cloud with a picture inside (the template's thought device). */
const ThoughtPic: React.FC<{x: number; y: number}> = ({x, y}) => (
  <div style={{position: 'absolute', left: `${x}%`, top: `${y}%`, transform: 'translate(-50%,-100%)'}}>
    <svg width="260" height="210" viewBox="0 0 260 210">
      <g fill="#fff">
        <circle cx="80" cy="90" r="55" />
        <circle cx="140" cy="62" r="60" />
        <circle cx="195" cy="98" r="50" />
        <circle cx="130" cy="120" r="55" />
        <circle cx="62" cy="168" r="12" />
        <circle cx="40" cy="196" r="7" />
      </g>
      <rect x="92" y="52" width="86" height="86" rx="18" fill="#3DDC84" />
      <path d="M135 66 L160 98 L145 98 L145 124 L125 124 L125 98 L110 98 Z" fill="#fff" />
    </svg>
  </div>
);

export const StyleFrame: React.FC = () => {
  RIG.soft = true;
  RIG.clean = true;
  if (!useFonts()) return null;
  return (
    <AbsoluteFill style={{background: '#1d1a45'}}>
      <ThreeCanvas width={1920} height={1080} shadows gl={{antialias: true}} style={{filter: 'saturate(0.95) contrast(0.92) brightness(1.04)'}}>
        <Cam />
        <ambientLight intensity={0.75} color="#9a95e6" />
        <hemisphereLight args={['#6f73d8', '#3a2a40', 0.8]} />
        <directionalLight position={[1.5, 4, 3]} intensity={0.7} color="#c9d0ff" castShadow shadow-mapSize-width={2048} shadow-mapSize-height={2048} shadow-camera-left={-6} shadow-camera-right={6} shadow-camera-top={6} shadow-camera-bottom={-6} shadow-radius={8} />
        <pointLight position={[0.9, 1.9, -2.4]} intensity={1.6} distance={5} color="#8fa2ff" />
        <BedroomNight />
        <Character look={HERO} position={[0.15, 0, -0.55]} rotY={0.28} mood="shocked" pose="stand" gaze={[0.3, 0.1]} />
      </ThreeCanvas>
      <FilmLook />
      <CounterPanel label="LEVEL" value="7" label2="LOSSES" value2="6" progress={0.07} />
      <Tag x={63} y={41} text="+ REFLEXES" color="#3DDC84" f0={-30} />
      <Tag x={63} y={48} text="− 2 HOURS OF SLEEP" color="#FF5A5F" f0={-30} />
      <ThoughtPic x={36} y={30} />
      <div style={{position: 'absolute', bottom: 64, width: '100%', textAlign: 'center', fontFamily: 'Mont, sans-serif', fontWeight: 800, fontSize: 40, color: '#fff', textShadow: '0 3px 0 rgba(0,0,0,0.55), 0 0 14px rgba(0,0,0,0.5)'}}>
        And then you hear it. <span style={{color: '#FFD23F'}}>Ding.</span>
      </div>
    </AbsoluteFill>
  );
};

const CamCell: React.FC = () => {
  const {camera} = useThree() as any;
  camera.fov = 40;
  camera.aspect = 16 / 9;
  camera.position.set(1.45, 1.4, 3.3);
  camera.lookAt(-0.45, 1.0, -1.1);
  camera.updateProjectionMatrix();
  return null;
};

/** EP01 in the template look: the morning after the first loss. */
export const StyleFrameEp01: React.FC = () => {
  RIG.soft = true;
  RIG.clean = true;
  if (!useFonts()) return null;
  const dex = {shirt: '#FF8A3D', pants: '#FF8A3D', skin: '#5a3a22', hair: 'curly' as const, hairColor: '#111111'};
  return (
    <AbsoluteFill style={{background: '#efdfc2'}}>
      <ThreeCanvas width={1920} height={1080} shadows gl={{antialias: true}} style={{filter: 'saturate(0.95) contrast(0.92) brightness(1.03)'}}>
        <CamCell />
        <ambientLight intensity={0.7} color="#ffe9cf" />
        <hemisphereLight args={['#fff1dc', '#6d6a80', 0.75]} />
        <directionalLight position={[0.8, 4.5, -5]} intensity={1.6} color="#ffc98a" castShadow shadow-mapSize-width={2048} shadow-mapSize-height={2048} shadow-camera-left={-6} shadow-camera-right={6} shadow-camera-top={6} shadow-camera-bottom={-6} shadow-radius={8} />
        <directionalLight position={[3, 3, 4]} intensity={0.45} color="#cfd8ff" />
        <CellMorning />
        <Character look={DEX} face="big" position={[-1.78, 0, -0.75]} rotY={1.35} mood="happy" pose="sit" seat={0.47} gaze={[0.2, 0.1]} />
        <Character look={{...HERO, bandage: true}} position={[0.2, 0, -0.45]} rotY={0.25} mood="happy" face="big" pose="holdUp" prop={"packet" as any} gaze={[0.5, 0.2]} />
      </ThreeCanvas>
      <FilmLook />
      <CounterPanel label="LEVEL" value="2" label2="LOSSES" value2="1" progress={0.02} />
      <Tag x={62} y={33} text="+ GRIP STRENGTH" color="#3DDC84" f0={-30} />
      <Tag x={62} y={40} text="− BREAKFAST (PIP ATE IT)" color="#FF5A5F" f0={-30} />
      <ZoomBubble x={80} y={64} r={150} from={[58, 49]} label="+12% GRIP" f0={-30}>
        <Forearm />
      </ZoomBubble>
      <div style={{position: 'absolute', left: 40, top: 40, background: '#fff', borderRadius: 999, padding: '6px 16px', fontFamily: 'Mont, sans-serif', fontWeight: 800, fontSize: 22, color: '#16181f'}}>DAY 2 · 7:05 AM</div>
      <div style={{position: 'absolute', bottom: 64, width: '100%', textAlign: 'center', fontFamily: 'Mont, sans-serif', fontWeight: 800, fontSize: 40, color: '#fff', textShadow: '0 3px 0 rgba(0,0,0,0.55), 0 0 14px rgba(0,0,0,0.5)'}}>
        You grab a ketchup packet, and it just <span style={{color: '#FFD23F'}}>opens.</span>
      </div>
    </AbsoluteFill>
  );
};
