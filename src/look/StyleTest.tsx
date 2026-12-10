// Test frame for the new look: a prison cell at night, clean rig, mood lighting, reference-style overlays.
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {useThree} from '@react-three/fiber';
import * as THREE from 'three';
import {Character, RIG} from '../rig/Character';
import {HERO} from '../engine/Render';
import {useFonts} from '../brand/Brand';
import {MoodLights, Glow, DeskLamp, StringLights, CityWindow, Photos, Books, KitBox as B} from './kit';
import {CounterPanel, Tag, Bubble, ZoomBubble} from './ui';
import {Forearm} from './art/Forearm';

const Cam: React.FC = () => {
  const {camera, scene} = useThree() as any;
  camera.fov = 38; camera.aspect = 16 / 9;
  camera.position.set(1.15, 1.5, 3.0);
  camera.lookAt(-0.75, 0.95, -1.0);
  camera.updateProjectionMatrix();
  scene.fog = new THREE.Fog('#1a1d3a', 6, 14);
  return null;
};
const Wall: React.FC<{p: [number, number, number]; r?: [number, number, number]; w: number}> = ({p, r = [0, 0, 0], w}) => (
  <group position={p} rotation={r}>
    <mesh position={[0, 0.55, 0]} receiveShadow><planeGeometry args={[w, 1.1]} /><meshStandardMaterial color="#4f7f86" roughness={0.95} /></mesh>
    <mesh position={[0, 1.12, 0.003]}><planeGeometry args={[w, 0.05]} /><meshStandardMaterial color="#e9e2cf" /></mesh>
    <mesh position={[0, 2.2, 0]} receiveShadow><planeGeometry args={[w, 2.2]} /><meshStandardMaterial color="#cfc6b2" roughness={0.95} /></mesh>
  </group>
);
export const CellNight: React.FC = () => (
  <group>
    <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow><planeGeometry args={[10, 8]} /><meshStandardMaterial color="#6f7488" roughness={1} /></mesh>
    <Wall p={[0, 0, -2.2]} w={6} />
    <Wall p={[-2.6, 0, 0]} r={[0, Math.PI / 2, 0]} w={6} />
    <CityWindow p={[0.7, 2.35, -2.18]} w={1.25} h={0.8} bars={4} />
    {/* bunk */}
    <B p={[-2.0, 0.32, -1.05]} s={[0.95, 0.08, 2.1]} c="#3b4054" />
    {[[-2.42, -2.05], [-1.58, -2.05], [-2.42, -0.05], [-1.58, -0.05]].map(([x, z], i) => <B key={i} p={[x, 0.16, z]} s={[0.06, 0.32, 0.06]} c="#3b4054" />)}
    <B p={[-2.0, 0.42, -1.05]} s={[0.88, 0.12, 2.0]} c="#ece6d6" />
    <B p={[-2.0, 0.5, -0.7]} s={[0.92, 0.06, 1.3]} c="#3f6f9f" />
    <B p={[-2.0, 0.53, -1.85]} s={[0.6, 0.12, 0.32]} c="#f4f0e6" />
    <Photos p={[-2.58, 1.75, -1.3]} rotY={Math.PI / 2} n={5} />
    <StringLights a={[-2.55, 2.55, -2.1]} b={[-2.55, 2.5, 0.2]} sag={0.18} n={12} />
    {/* desk corner */}
    <B p={[1.75, 0.74, -1.75]} s={[1.1, 0.05, 0.6]} c="#8a5a3c" />
    {[[1.25, -2.0], [2.25, -2.0], [1.25, -1.5], [2.25, -1.5]].map(([x, z], i) => <B key={i} p={[x, 0.37, z]} s={[0.05, 0.74, 0.05]} c="#6d4630" />)}
    <DeskLamp p={[2.05, 0.765, -1.85]} light={3.4} />
    <Books p={[1.45, 0.765, -1.8]} n={4} rotY={0.2} />
    <B p={[1.75, 0.83, -1.62]} s={[0.22, 0.13, 0.1]} c="#c0392b" />
    {/* cell bars on the right */}
    {Array.from({length: 9}, (_, i) => (
      <mesh key={i} position={[2.6, 1.6, -2.0 + i * 0.42]} castShadow>
        <cylinderGeometry args={[0.03, 0.03, 3.2, 8]} />
        <meshStandardMaterial color="#2a2d3d" />
      </mesh>
    ))}
    {/* bare bulb */}
    <mesh position={[0.2, 2.95, -0.6]}><cylinderGeometry args={[0.004, 0.004, 0.5, 4]} /><meshBasicMaterial color="#111" /></mesh>
    <mesh position={[0.2, 2.68, -0.6]}><sphereGeometry args={[0.05, 10, 8]} /><meshBasicMaterial color="#fff1c9" toneMapped={false} /></mesh>
    <Glow p={[0.2, 2.68, -0.58]} c="#ffd08a" size={1.0} o={0.55} />
    <pointLight position={[0.2, 2.6, -0.6]} intensity={2.2} distance={6} decay={1.5} color="#ffc777" />
  </group>
);

export const StyleTest: React.FC = () => {
  RIG.clean = true;
  if (!useFonts()) return null;
  return (
    <AbsoluteFill style={{background: '#1a1d3a'}}>
      <ThreeCanvas width={1920} height={1080} shadows gl={{antialias: true}} style={{filter: 'saturate(1.12) contrast(1.04)'}}>
        <Cam />
        <MoodLights mood="night" sun={[1.0, 4.5, -5.5]} />
        <CellNight />
        <Character look={HERO} position={[-1.45, 0, -0.85]} rotY={0.65} mood="shocked" pose="sit" gaze={[0.6, -0.3]} />
      </ThreeCanvas>
      {/* vignette + soft grain-free glow */}
      <AbsoluteFill style={{background: 'radial-gradient(ellipse at 45% 50%, rgba(0,0,0,0) 55%, rgba(8,6,24,0.55) 100%)'}} />
      <CounterPanel label="LEVEL" value="7" label2="LOSSES" value2="6" progress={0.07} />
      <Tag x={40} y={70} text="GRIP STRENGTH" color="#ff6b6b" f0={-30} />
      <ZoomBubble x={72} y={50} r={175} from={[43, 61]} label="+12% GRIP" f0={-30}>
        <Forearm />
      </ZoomBubble>
      <Bubble x={33} y={28} text="Wait… I'm STRONGER?" thought side="left" f0={-30} />
      <div style={{position: 'absolute', bottom: 64, width: '100%', textAlign: 'center', fontFamily: 'Mont, sans-serif', fontWeight: 800, fontSize: 40, color: '#fff', textShadow: '0 3px 0 rgba(0,0,0,0.55), 0 0 14px rgba(0,0,0,0.5)'}}>
        Your grip just got <span style={{color: '#FFD23F'}}>stronger.</span>
      </div>
    </AbsoluteFill>
  );
};
