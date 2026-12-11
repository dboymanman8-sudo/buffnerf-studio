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

const MC: Look = {...HERO, bandage: true};
const OLD: Look = {...HERO, mc: false};
const MOODS2: Mood[] = ['confident', 'happy', 'smug', 'angry', 'worried', 'shocked'];
export const MCSheet: React.FC = () => {
  RIG.soft = true; RIG.clean = true;
  if (!useFonts()) return null;
  return (
    <AbsoluteFill style={{background: 'linear-gradient(180deg,#fdf3e1,#efdcc0)'}}>
      <div style={{position: 'absolute', top: 40, width: 1920}}>
        <ThreeCanvas width={1920} height={560} gl={{antialias: true}}>
          <CamWide />
          <ambientLight intensity={1} />
          <Character look={OLD} face="big" position={[-3.3, 0, 0]} mood="neutral" />
          <Character look={MC} face="big" position={[-1.1, 0, 0]} mood="confident" />
          <Character look={MC} face="big" position={[0.7, 0, 0]} rotY={-0.7} mood="confident" />
          <Character look={MC} face="big" position={[2.5, 0, 0]} rotY={-1.57} mood="confident" />
          <Character look={MC} face="big" position={[4.1, 0, 0]} rotY={Math.PI} mood="confident" />
        </ThreeCanvas>
      </div>
      <div style={{position: 'absolute', top: 640, width: 1920}}>
        <ThreeCanvas width={1920} height={400} gl={{antialias: true}}>
          <CamRow />
          <ambientLight intensity={1} />
          {MOODS2.map((m, i) => <Character key={m} look={MC} face="big" position={[(i - 2.5) * 1.05, 0, 0]} mood={m} />)}
        </ThreeCanvas>
      </div>
      <div style={{...L, top: 30}}>Before · New MC (front, 3/4, side, back)</div>
      <div style={{...L, top: 620}}>Expressions (confident is his default)</div>
    </AbsoluteFill>
  );
};
const CamWide: React.FC = () => {
  const {camera} = useThree() as any;
  camera.fov = 13; camera.aspect = 1920 / 560; camera.position.set(0.4, 1.3, 13); camera.lookAt(0.4, 1.0, 0); camera.updateProjectionMatrix();
  return null;
};
const CamRow: React.FC = () => {
  const {camera} = useThree() as any;
  camera.fov = 11; camera.aspect = 1920 / 400; camera.position.set(0, 1.45, 7.6); camera.lookAt(0, 1.4, 0); camera.updateProjectionMatrix();
  return null;
};

const CamHeads: React.FC = () => {
  const {camera} = useThree() as any;
  camera.fov = 10; camera.aspect = 1920 / 1000; camera.position.set(0, 1.35, 15.5); camera.lookAt(0, 1.05, 0); camera.updateProjectionMatrix();
  return null;
};
export const HairSheet: React.FC = () => {
  RIG.soft = true; RIG.clean = true;
  if (!useFonts()) return null;
  const opts: [string, Look][] = [
    ['Old', {...HERO, mc: false}],
    ['A · Quiff', {...HERO, mc: 'quiff'}],
    ['B · Cowlick', {...HERO, mc: 'cowlick'}],
    ['C · Swept spikes', {...HERO, mc: 'spikes'}],
  ];
  return (
    <AbsoluteFill style={{background: 'linear-gradient(180deg,#fdf3e1,#efdcc0)'}}>
      <ThreeCanvas width={1920} height={1000} gl={{antialias: true}} style={{position: 'absolute', top: 60}}>
        <CamHeads />
        <ambientLight intensity={1} />
        {opts.map(([, lk], i) => (
          <React.Fragment key={i}>
            <Character look={lk} face="big" position={[(i - 1.5) * 1.3 - 0.3, 0, 0]} mood="confident" />
            <Character look={lk} face="big" position={[(i - 1.5) * 1.3 + 0.28, 0, -0.4]} rotY={-1.2} mood="confident" />
          </React.Fragment>
        ))}
      </ThreeCanvas>
      {opts.map(([n], i) => (
        <div key={n} style={{position: 'absolute', top: 40, left: 960 + (i - 1.5) * 452 - 150, width: 300, textAlign: 'center', fontFamily: 'Mont, sans-serif', fontWeight: 800, fontSize: 32, color: '#16181f'}}>{n}</div>
      ))}
    </AbsoluteFill>
  );
};

const CamLine: React.FC = () => {
  const {camera} = useThree() as any;
  camera.fov = 14; camera.aspect = 1920 / 1080; camera.position.set(0, 1.4, 13.5); camera.lookAt(0, 1.0, 0); camera.updateProjectionMatrix();
  return null;
};
const CamClose: React.FC = () => {
  const {camera} = useThree() as any;
  camera.fov = 10; camera.aspect = 1; camera.position.set(0.2, 1.55, 9); camera.lookAt(0.2, 1.25, 0); camera.updateProjectionMatrix();
  return null;
};
export const MCLineup: React.FC = () => {
  RIG.soft = true; RIG.clean = true;
  if (!useFonts()) return null;
  return (
    <AbsoluteFill style={{background: 'linear-gradient(180deg,#e8d9bf,#cdbb9c)'}}>
      <ThreeCanvas width={1920} height={1080} gl={{antialias: true}}>
        <CamLine />
        <ambientLight intensity={1} />
        <Character look={EXTRA('short')} position={[-2.7, 0, -0.6]} mood="neutral" rotY={0.3} />
        <Character look={{shirt: '#FF8A3D', pants: '#FF8A3D', skin: '#c68642', girl: true, hair: 'long'}} position={[-1.5, 0, -1.0]} mood="neutral" rotY={0.2} />
        <Character look={DEX} position={[-1.1, 0, 0.3]} mood="happy" rotY={0.35} />
        <Character look={HERO} position={[0.35, 0, 0.5]} mood="happy" rotY={-0.15} />
        <Character look={EXTRA('buzz')} position={[1.6, 0, -0.8]} mood="neutral" rotY={-0.3} />
        <Character look={EXTRA('spiky')} position={[2.7, 0, -0.3]} mood="neutral" rotY={-0.4} />
      </ThreeCanvas>
      <div style={{position: 'absolute', right: 30, top: 30, width: 420, height: 420, borderRadius: 24, overflow: 'hidden', background: '#f5ead6', boxShadow: '0 6px 20px rgba(0,0,0,0.2)'}}>
        <ThreeCanvas width={420} height={420} gl={{antialias: true}}>
          <CamClose />
          <ambientLight intensity={1} />
          <Character look={HERO} position={[0.2, 0, 0]} mood="happy" rotY={-0.25} />
        </ThreeCanvas>
      </div>
    </AbsoluteFill>
  );
};
