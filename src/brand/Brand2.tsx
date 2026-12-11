// BUFFNERF channel branding, v2: built from the same hero and UI the videos use, so the channel page,
// the thumbnails and the episodes all look like one thing.
import React from 'react';
import {AbsoluteFill, getInputProps} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {useThree} from '@react-three/fiber';
import {BN} from './mark';
import {useFonts} from './Brand';
import {Character, Mood, Pose, RIG} from '../rig/Character';
import {HERO} from '../engine/Render';

const F = 'Mont, sans-serif';
const st = (w: number, c = BN.ink): React.CSSProperties => ({WebkitTextStroke: `${w}px ${c}`, paintOrder: 'stroke fill'});

const Tri: React.FC<{size: number; up?: boolean; stroke?: number}> = ({size, up = true, stroke = 7}) => (
  <svg width={size} height={size} viewBox="0 0 100 100" style={{display: 'block'}}>
    <path d={up ? 'M50 10 L92 88 H8 Z' : 'M8 12 H92 L50 90 Z'} fill={up ? BN.mint : BN.coral} stroke={BN.ink} strokeWidth={stroke} strokeLinejoin="round" />
  </svg>
);

const Cam: React.FC<{pos: [number, number, number]; target: [number, number, number]; fov?: number; aspect: number}> = ({pos, target, fov = 30, aspect}) => {
  const {camera} = useThree() as any;
  camera.fov = fov; camera.aspect = aspect; camera.position.set(...pos); camera.lookAt(...target); camera.updateProjectionMatrix();
  return null;
};

/** The hero, rendered exactly as in the episodes, on a transparent background. */
const Hero: React.FC<{w: number; h: number; mood?: Mood; pose?: Pose; cam: {pos: [number, number, number]; target: [number, number, number]; fov?: number}; gaze?: [number, number]; rotY?: number}> = ({w, h, mood = 'smug', pose = 'stand', cam, gaze, rotY = 0.25}) => {
  RIG.soft = true; RIG.clean = true;
  return (
    <ThreeCanvas width={w} height={h} gl={{antialias: true, alpha: true, preserveDrawingBuffer: true}} style={{background: 'transparent'}}>
      <Cam {...cam} aspect={w / h} />
      <ambientLight intensity={1.2} />
      <directionalLight position={[2, 4, 3]} intensity={1.4} />
      <Character look={{...HERO, tuft: false}} mood={mood} pose={pose} rotY={rotY} gaze={gaze} t={0.4} blink={false} />
    </ThreeCanvas>
  );
};

/** A power card in the same style as the in-video tags: green for the buff, red for the nerf. */
const Card: React.FC<{buff?: boolean; label: string; s?: number; rot?: number; style?: React.CSSProperties}> = ({buff = true, label, s = 1, rot = 0, style}) => (
  <div style={{display: 'flex', alignItems: 'center', gap: 14 * s, background: '#fff', border: `${6 * s}px solid ${BN.ink}`, borderRadius: 22 * s, padding: `${10 * s}px ${26 * s}px ${10 * s}px ${12 * s}px`, boxShadow: `0 ${9 * s}px 0 ${buff ? BN.mint : BN.coral}`, transform: `rotate(${rot}deg)`, whiteSpace: 'nowrap', ...style}}>
    <Tri size={56 * s} up={buff} />
    <div style={{fontFamily: F, fontWeight: 900, fontSize: 40 * s, color: BN.ink}}>{label}</div>
  </div>
);

const Word: React.FC<{s?: number}> = ({s = 1}) => (
  <div style={{fontFamily: F, fontWeight: 900, fontSize: 190 * s, display: 'flex', alignItems: 'center', gap: 8 * s, lineHeight: 1}}>
    <span style={{color: BN.mint, ...st(15 * s)}}>BUFF</span>
    <div style={{display: 'flex', gap: 2 * s, margin: `0 ${6 * s}px`}}><Tri size={78 * s} up stroke={9} /><Tri size={78 * s} up={false} stroke={9} /></div>
    <span style={{color: BN.coral, ...st(15 * s)}}>NERF</span>
  </div>
);

const Dots: React.FC<{o?: number}> = ({o = 0.08}) => (
  <AbsoluteFill style={{backgroundImage: `radial-gradient(rgba(255,255,255,${o}) 3px, transparent 3.5px)`, backgroundSize: '46px 46px'}} />
);

/** Profile picture, 800x800. YouTube crops it to a circle and shows it tiny, so: one face, one colour, huge contrast. */
export const Avatar2: React.FC = () => {
  const {bg = 'split'} = getInputProps() as any;
  if (!useFonts()) return null;
  const back = bg === 'yellow' ? BN.yellow : bg === 'navy' ? BN.navy : `linear-gradient(135deg, ${BN.mint} 0 50%, ${BN.coral} 50% 100%)`;
  return (
    <AbsoluteFill style={{background: back}}>
      {bg === 'navy' && <Dots o={0.07} />}
      <AbsoluteFill>
        <Hero w={800} h={800} mood="happy" cam={{pos: [0.25, 1.45, 1.5], target: [0, 1.36, 0], fov: 30}} gaze={[0.15, 0]} rotY={0.12} />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/** Channel banner, 2560x1440. Everything that matters sits in the 1546x423 centre strip that shows on phones. */
export const Banner2: React.FC = () => {
  if (!useFonts()) return null;
  const sx = (2560 - 1546) / 2, sy = (1440 - 423) / 2;
  return (
    <AbsoluteFill style={{background: `radial-gradient(ellipse at 50% 50%, #2a3160 0%, ${BN.navy} 60%, #12152b 100%)`}}>
      <Dots />
      {/* TV-only extras outside the safe strip */}
      <Card label="SUPER SPEED" s={1.1} rot={-8} style={{position: 'absolute', left: 180, top: 260}} />
      <Card buff={false} label="AGE 10× FASTER" s={1.1} rot={6} style={{position: 'absolute', left: 230, top: 1060}} />
      <Card label="READ MINDS" s={1.1} rot={7} style={{position: 'absolute', right: 200, top: 250}} />
      <Card buff={false} label="CAN'T TURN IT OFF" s={1.1} rot={-6} style={{position: 'absolute', right: 90, top: 1200}} />
      {/* safe strip: wordmark and promise on the left, buff/nerf cards in the middle, the hero on the right */}
      <div style={{position: 'absolute', left: sx, top: sy, width: 1546, height: 423}}>
        <div style={{position: 'absolute', left: 10, top: 40}}>
          <Word s={0.72} />
          <div style={{fontFamily: F, fontWeight: 900, fontSize: 36, color: '#fff', marginTop: 16}}>
            WHAT IF YOU HAD THE POWER… <span style={{color: BN.coral}}>AND THE CATCH?</span>
          </div>
          <div style={{display: 'inline-block', marginTop: 20, background: BN.yellow, border: `5px solid ${BN.ink}`, borderRadius: 40, padding: '6px 26px', fontFamily: F, fontWeight: 900, fontSize: 30, color: BN.ink}}>
            NEW WHAT-IF EVERY WEEK
          </div>
        </div>
        <Card label="INVINCIBLE" s={0.85} rot={-5} style={{position: 'absolute', left: 975, top: 60}} />
        <Card buff={false} label="FEEL ALL PAIN" s={0.85} rot={4} style={{position: 'absolute', left: 965, top: 255}} />
      </div>
      {/* the hero: head and chest inside the phone strip, the whole body on TVs */}
      <div style={{position: 'absolute', left: sx + 1160, top: sy - 110, width: 560, height: 900}}>
        <Hero w={560} h={900} mood="happy" pose="flex" cam={{pos: [0.2, 1.0, 4.0], target: [0, 0.95, 0], fov: 30}} rotY={-0.25} gaze={[-0.2, 0]} />
      </div>
    </AbsoluteFill>
  );
};

/** Watermark / subscribe button, 150x150. */
export const Watermark2: React.FC = () => (
  <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center'}}>
    <div style={{width: 140, height: 140, borderRadius: 70, background: BN.yellow, border: `7px solid ${BN.ink}`, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 2}}>
      <Tri size={52} up stroke={9} /><Tri size={52} up={false} stroke={9} />
    </div>
  </AbsoluteFill>
);
