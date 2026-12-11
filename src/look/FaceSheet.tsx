// Face options for the hero + the friend's signature look next to background extras.
import {getInputProps} from 'remotion';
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
  RIG.soft = true; RIG.clean = true; RIG.skinTones = (getInputProps() as any).skin === true;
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
  RIG.soft = true; RIG.clean = true; RIG.skinTones = (getInputProps() as any).skin === true;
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
  RIG.soft = true; RIG.clean = true; RIG.skinTones = (getInputProps() as any).skin === true;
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
  RIG.soft = true; RIG.clean = true; RIG.skinTones = (getInputProps() as any).skin === true;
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

export const CAST: Record<string, Look> = {
  dex: DEX,
  pip: {shirt: '#FF8A3D', pants: '#FF8A3D', skin: '#e8b48f', old: true, glasses: true},
  tank: {shirt: '#FF8A3D', pants: '#FF8A3D', skin: '#6b4226', build: 'huge', scar: true, tank: '#FF8A3D'},
  slick: {shirt: '#FF8A3D', pants: '#FF8A3D', skin: '#f1c9a5', build: 'slim', shades: true, chain: true, toothpick: true},
  reyes: {shirt: '#2f4a7a', pants: '#1b1f3b', skin: '#8d5524', girl: true, hair: 'bun', cap: '#1b1f3b'},
  hammer: {shirt: '#FF8A3D', pants: '#FF8A3D', skin: '#d9a77c', build: 'round', glasses: true},
};
const CamCast: React.FC = () => {
  const {camera} = useThree() as any;
  camera.fov = 12; camera.aspect = 1920 / 1080; camera.position.set(0, 1.5, 21); camera.lookAt(0, 1.05, 0); camera.updateProjectionMatrix();
  return null;
};
export const CastSheet: React.FC = () => {
  RIG.soft = true; RIG.clean = true; RIG.skinTones = (getInputProps() as any).skin === true;
  if (!useFonts()) return null;
  const row: [string, Look, number, any, Mood][] = [
    ['YOU', HERO, 1, 'stand', 'happy'],
    ['DEX', CAST.dex, 1, 'stand', 'happy'],
    ['PIP · 81', CAST.pip, 0.88, 'stand', 'smug'],
    ['TANK', CAST.tank, 1.2, 'guard', 'angry'],
    ['SLICK', CAST.slick, 1.04, 'stand', 'smug'],
    ['OFFICER REYES', CAST.reyes, 1, 'stand', 'neutral'],
    ['HAMMER', CAST.hammer, 1.05, 'knit', 'happy'],
  ];
  const X = (i: number) => (i - 3) * 1.18;
  return (
    <AbsoluteFill style={{background: 'linear-gradient(180deg,#efe2c8,#d6c3a1)'}}>
      <ThreeCanvas width={1920} height={1080} gl={{antialias: true}}>
        <CamCast />
        <ambientLight intensity={1} />
        {row.map(([, lk, sc, pose, mood], i) => <Character key={i} look={lk} position={[X(i), 0, 0]} scale={sc} pose={pose} mood={mood} t={0.6} rotY={-0.15} />)}
      </ThreeCanvas>
      {row.map(([n], i) => (
        <div key={n} style={{position: 'absolute', top: 905, left: 960 + X(i) * 238 - 120, width: 240, textAlign: 'center', fontFamily: 'Mont, sans-serif', fontWeight: 800, fontSize: 24, color: '#16181f'}}>{n}</div>
      ))}
    </AbsoluteFill>
  );
};
const CamRun: React.FC = () => {
  const {camera} = useThree() as any;
  camera.fov = 14; camera.aspect = 1920 / 1080; camera.position.set(0, 1.2, 14); camera.lookAt(0, 0.95, 0); camera.updateProjectionMatrix();
  return null;
};
export const RunSheet: React.FC = () => {
  RIG.soft = true; RIG.clean = true; RIG.skinTones = (getInputProps() as any).skin === true;
  if (!useFonts()) return null;
  return (
    <AbsoluteFill style={{background: 'linear-gradient(180deg,#efe2c8,#d6c3a1)'}}>
      <ThreeCanvas width={1920} height={1080} gl={{antialias: true}}>
        <CamRun />
        <ambientLight intensity={1} />
        {[0, 0.06, 0.12, 0.18, 0.24, 0.3].map((tt, i) => <Character key={i} look={HERO} position={[(i - 2.5) * 1.15, 0, 0]} pose="run" mood="happy" t={tt} rotY={Math.PI / 2} />)}
      </ThreeCanvas>
    </AbsoluteFill>
  );
};
