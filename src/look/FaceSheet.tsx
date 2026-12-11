// Face options for the hero + the friend's signature look next to background extras.
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {useThree} from '@react-three/fiber';
import {Character, RIG, Look, Mood} from '../rig/Character';
import {HERO} from '../engine/Render';
import {useFonts} from '../brand/Brand';

const Cam: React.FC<{y: number; z: number; ty: number; fov?: number}> = ({y, z, ty, fov = 30}) => {
  const {camera} = useThree() as any;
  camera.fov = fov; camera.aspect = 1920 / 340;
  camera.position.set(0, y, z); camera.lookAt(0, ty, 0); camera.updateProjectionMatrix();
  return null;
};
const MOODS: Mood[] = ['neutral', 'happy', 'smug', 'worried', 'angry', 'shocked'];
const Row: React.FC<{face: 'small' | 'big'}> = ({face}) => (
  <ThreeCanvas width={1920} height={340} gl={{antialias: true}}>
    <Cam y={1.45} z={7.5} ty={1.38} fov={10.5} />
    <ambientLight intensity={1} />
    {MOODS.map((m, i) => (
      <Character key={m} look={HERO} face={face} position={[(i - 2.5) * 1.05, 0, 0]} mood={m} pose="stand" />
    ))}
  </ThreeCanvas>
);
export const DEX: Look = {shirt: '#FF8A3D', pants: '#FF8A3D', skin: '#5a3a22', hair: 'bald', beanie: '#47E1D0', tank: '#f4f1ea'};
const EXTRA = (hair: any): Look => ({shirt: '#FF8A3D', pants: '#FF8A3D', skin: '#c68642', hair});
const L: React.CSSProperties = {position: 'absolute', left: 30, fontFamily: 'Mont, sans-serif', fontWeight: 800, fontSize: 30, color: '#16181f'};
export const FaceSheet: React.FC = () => {
  RIG.soft = true; RIG.clean = true;
  if (!useFonts()) return null;
  return (
    <AbsoluteFill style={{background: 'linear-gradient(180deg,#fdf3e1,#efdcc0)'}}>
      <div style={{position: 'absolute', top: 40, width: 1920}}><Row face="small" /></div>
      <div style={{position: 'absolute', top: 400, width: 1920}}><Row face="big" /></div>
      <div style={{position: 'absolute', top: 740, width: 1920, height: 340}}>
        <ThreeCanvas width={1920} height={340} gl={{antialias: true}}>
          <Cam y={1.2} z={12} ty={1.05} fov={11.5} />
          <ambientLight intensity={1} />
          <Character look={EXTRA('short')} position={[-2.6, 0, 0]} mood="neutral" />
          <Character look={EXTRA('curly')} position={[-1.3, 0, 0]} mood="neutral" />
          <Character look={DEX} face="big" position={[0, 0, 0]} mood="happy" />
          <Character look={EXTRA('buzz')} position={[1.3, 0, 0]} mood="neutral" />
          <Character look={EXTRA('spiky')} position={[2.6, 0, 0]} mood="neutral" />
        </ThreeCanvas>
      </div>
      <div style={{...L, top: 30}}>A · current face</div>
      <div style={{...L, top: 390}}>B · bigger eyes, highlight, smaller mouth</div>
      <div style={{...L, top: 730}}>Friend (Dex) among background extras</div>
      {MOODS.map((m, i) => (
        <div key={m} style={{position: 'absolute', top: 352, left: 960 + (i - 2.5) * 265 - 60, width: 120, textAlign: 'center', fontFamily: 'Mont, sans-serif', fontWeight: 700, fontSize: 20, color: '#5a5060'}}>{m}</div>
      ))}
    </AbsoluteFill>
  );
};
