// Model sheet for checking the hero's look: front, 3/4, back, close-up
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {useThree} from '@react-three/fiber';
import {Character} from '../rig/Character';
import {HERO} from '../engine/Render';
import {RIG} from '../rig/Character';
const TANK = {shirt: '#FF8A3D', pants: '#FF8A3D', skin: '#6b4226', hair: 'buzz', hairColor: '#1a1a1a', beard: true};
const DEX = {shirt: '#FF8A3D', pants: '#FF8A3D', skin: '#5a3a22', hair: 'curly', hairColor: '#111111'};

const Cam: React.FC<{pos: [number, number, number]; tgt: [number, number, number]; fov: number}> = ({pos, tgt, fov}) => {
  const {camera} = useThree() as any;
  camera.fov = fov; camera.aspect = 1; camera.position.set(...pos); camera.lookAt(...tgt); camera.updateProjectionMatrix();
  return null;
};
const View: React.FC<{rot: number; close?: boolean; mood?: any; pose?: any; look?: any}> = ({rot, close, mood = 'happy', pose = 'stand', look = HERO}) => (
  <div style={{width: 640, height: 640, position: 'relative'}}>
    <ThreeCanvas width={640} height={640} style={{background: '#e9e4d8'}}>
      <Cam pos={close ? [0, 1.5, 2.1] : [0, 1.1, 4.6]} tgt={close ? [0, 1.35, 0] : [0, 0.95, 0]} fov={close ? 30 : 30} />
      <ambientLight intensity={1.0} />
      <hemisphereLight args={['#fff7ea', '#c9b49a', 0.7]} />
      <directionalLight position={[3, 6, 5]} intensity={1.6} />
      <Character look={look} position={[0, 0, 0]} rotY={rot} mood={mood} pose={pose} />
    </ThreeCanvas>
  </div>
);
export const HeroTest: React.FC = () => { RIG.clean = true; return (
  <AbsoluteFill style={{flexDirection: 'row', flexWrap: 'wrap'}}>
    <View rot={0} close look={TANK} mood="angry" />
    <View rot={0.6} close look={TANK} mood="smug" />
    <View rot={-0.3} close look={TANK} mood="worried" />
    <View rot={0.25} close look={DEX} mood="happy" />
    <View rot={-0.4} close mood="worried" />
    <View rot={0.4} pose="guard" mood="angry" look={{shirt: '#FF8A3D', pants: '#FF8A3D', skin: '#5a3a22', hair: 'curly', hairColor: '#111'}} />
  </AbsoluteFill>
); };
