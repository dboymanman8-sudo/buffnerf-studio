// Thumbnail: EP01 "Leveled up every time you lost... in prison"
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {useThree} from '@react-three/fiber';
import {BN, SERIES} from '../brand/mark';
import {useFonts} from '../brand/Brand';
import {Mark, SeriesIcon} from '../brand/BuffNerf';
import {Character} from '../rig/Character';
import {HERO} from '../engine/Render';

const F = 'Mont, sans-serif';
const st = (w: number): React.CSSProperties => ({WebkitTextStroke: `${w}px ${BN.ink}`, paintOrder: 'stroke fill'});
const Cam: React.FC = () => {
  const {camera} = useThree() as any;
  camera.fov = 40;
  camera.aspect = 1280 / 720;
  camera.position.set(0.6, 1.5, 4.4);
  camera.lookAt(0.1, 1.35, 0);
  camera.updateProjectionMatrix();
  return null;
};
const TANK = {shirt: '#FF8A3D', pants: '#FF8A3D', skin: '#6b4226', hair: 'buzz' as const, hairColor: '#1a1a1a', beard: true};

export const ThumbEp01: React.FC = () => {
  if (!useFonts()) return null;
  return (
    <AbsoluteFill style={{background: `radial-gradient(circle at 35% 50%, #b6ffd2 0%, ${SERIES.power.color} 45%, #1f7a4a 100%)`, fontFamily: F}}>
      {/* prison bars */}
      {Array.from({length: 14}, (_, i) => (
        <div key={i} style={{position: 'absolute', top: 0, bottom: 0, left: i * 96 + 20, width: 14, background: '#1B1F3B', opacity: 0.18}} />
      ))}
      <ThreeCanvas width={1280} height={720} style={{position: 'absolute', inset: 0}} gl={{alpha: true}}>
        <Cam />
        <ambientLight intensity={1.2} />
        <hemisphereLight args={['#fff7ea', '#c9b49a', 0.7]} />
        <directionalLight position={[3, 6, 5]} intensity={1.7} />
        <Character look={TANK} position={[-2.15, 0, -1.2]} rotY={0.7} scale={1.5} mood="shocked" pose="guard" />
        <Character look={HERO} position={[-0.15, 0, 0.5]} rotY={0.2} mood="smug" pose="flex" gaze={[0.5, 0.2]} />
      </ThreeCanvas>
      <div style={{position: 'absolute', right: 44, top: 96, textAlign: 'right'}}>
        <div style={{fontWeight: 900, fontSize: 118, color: '#fff', lineHeight: 0.95, transform: 'rotate(-3deg)', ...st(16)}}>LOSE =</div>
        <div style={{fontWeight: 900, fontSize: 118, color: BN.yellow, lineHeight: 1, transform: 'rotate(-3deg)', ...st(16)}}>LEVEL UP</div>
        <div style={{display: 'inline-block', marginTop: 30, fontWeight: 900, fontSize: 60, color: '#fff', background: BN.coral, border: `7px solid ${BN.ink}`, borderRadius: 18, padding: '2px 24px', transform: 'rotate(3deg)'}}>IN PRISON</div>
      </div>
      <div style={{position: 'absolute', left: 400, top: 110, fontWeight: 900, fontSize: 54, color: BN.mint, transform: 'rotate(-8deg)', ...st(10)}}>LVL 34 ▲</div>
      <div style={{position: 'absolute', left: 24, top: 22, display: 'flex', alignItems: 'center', gap: 10, background: '#fff', border: `5px solid ${BN.ink}`, borderRadius: 16, padding: '4px 16px 4px 6px'}}>
        <SeriesIcon k="power" size={52} />
        <span style={{fontWeight: 900, fontSize: 30, color: BN.ink}}>{SERIES.power.name}</span>
      </div>
      <div style={{position: 'absolute', left: 22, bottom: 20, width: 88, height: 88, borderRadius: 44, background: BN.navy, border: `5px solid ${BN.ink}`, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
        <Mark size={60} />
      </div>
    </AbsoluteFill>
  );
};
