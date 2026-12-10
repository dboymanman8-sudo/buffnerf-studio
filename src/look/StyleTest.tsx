// Test frame for the new look: a prison cell at night, clean rig, mood lighting, reference-style overlays.
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {useThree} from '@react-three/fiber';
import * as THREE from 'three';
import {Character, RIG} from '../rig/Character';
import {HERO} from '../engine/Render';
import {useFonts} from '../brand/Brand';
import {MoodLights} from './kit';
import {CellNight} from './rooms';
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
