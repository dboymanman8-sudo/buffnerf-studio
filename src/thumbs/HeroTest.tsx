// Model sheet for checking the hero's look: front, 3/4, back, close-up
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {useThree} from '@react-three/fiber';
import {Character} from '../rig/Character';
import {HERO} from '../engine/Render';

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
export const HeroTest: React.FC = () => (
  <AbsoluteFill style={{flexDirection: 'row', flexWrap: 'wrap'}}>
    <View rot={0} />
    <View rot={0.7} pose="flex" mood="smug" />
    <View rot={2.6} />
    <View rot={0.25} close mood="happy" />
    <View rot={-0.4} close mood="worried" />
    <View rot={0.4} pose="guard" mood="angry" look={{shirt: '#FF8A3D', pants: '#FF8A3D', skin: '#5a3a22', hair: 'curly', hairColor: '#111'}} />
  </AbsoluteFill>
);
