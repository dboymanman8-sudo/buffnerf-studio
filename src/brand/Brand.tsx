import React, {useEffect, useState} from 'react';
import {AbsoluteFill, continueRender, delayRender, interpolate, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {useThree} from '@react-three/fiber';
import font900 from '@fontsource/montserrat/files/montserrat-latin-900-normal.woff2';
import font800 from '@fontsource/montserrat/files/montserrat-latin-800-normal.woff2';
import {HOOK_PATH} from './hook';
import {Character} from '../rig/Character';
import {Cafe} from '../set/Cafe';
import {LOOKS} from '../episode';

export const BRAND = {
  name: 'THE CATCH',
  tagline: 'EVERY UPGRADE HAS A CATCH.',
  ink: '#141414',
  yellow: '#FFD23F',
  coral: '#FF5A5F',
  mint: '#47E1D0',
  navy: '#1D2A5C',
  plum: '#4A2350',
  cream: '#F6E7CF',
};
const font = 'Mont, sans-serif';

export const useFonts = () => {
  const [ready, setReady] = useState(false);
  const [h] = useState(() => delayRender('fonts'));
  useEffect(() => {
    Promise.all([new FontFace('Mont', `url(${font900})`, {weight: '900'}).load(), new FontFace('Mont', `url(${font800})`, {weight: '800'}).load()]).then((fs) => {
      fs.forEach((x) => (document.fonts as any).add(x));
      setReady(true);
      continueRender(h);
    });
  }, [h]);
  return ready;
};

export const HookMark: React.FC<{size: number; color?: string; stroke?: string; style?: React.CSSProperties}> = ({size, color = BRAND.ink, stroke, style}) => (
  <svg width={size} height={size * 1.2} viewBox="-6 -6 112 132" style={style}>
    {stroke && (
      <g fill="none" stroke={stroke} strokeLinecap="round" strokeLinejoin="round">
        <path d={HOOK_PATH} strokeWidth={25} />
        <circle cx={62} cy={11} r={8} strokeWidth={21} />
      </g>
    )}
    <g fill="none" stroke={color} strokeLinecap="round" strokeLinejoin="round">
      <path d={HOOK_PATH} strokeWidth={13} />
      <circle cx={62} cy={11} r={8} strokeWidth={9} />
    </g>
  </svg>
);

// 2D hero face for avatar and banner (matches the 3D rig: black ball, white eyes, brows, tuft, catchlights)
export const HeroFace: React.FC<{size: number; mood?: 'smug' | 'shocked'}> = ({size, mood = 'smug'}) => {
  const smug = mood === 'smug';
  return (
    <svg width={size} height={size} viewBox="0 0 400 400">
      <path d="M205 72 L250 8 L232 82 Z" fill={BRAND.ink} />
      <path d="M190 78 L160 28 L222 76 Z" fill={BRAND.ink} />
      <circle cx={200} cy={225} r={165} fill={BRAND.ink} />
      {[-1, 1].map((s) => (
        <g key={s} transform={`translate(${200 + s * 62} 200)`}>
          <ellipse rx={44} ry={60} fill="#fff" />
          <ellipse cx={8} cy={smug ? 10 : 4} rx={smug ? 22 : 15} ry={smug ? 26 : 18} fill={BRAND.ink} />
          <circle cx={17} cy={smug ? 0 : -4} r={7} fill="#fff" />
          {smug && <rect x={-50} y={-66} width={100} height={52} fill={BRAND.ink} transform={`rotate(${s * -8})`} />}
          {!smug && <rect x={-36} y={-72} width={72} height={16} rx={4} fill={BRAND.ink} transform={`rotate(${s * 6})`} />}
        </g>
      ))}
      {smug ? <path d="M175 300 Q215 325 245 290" stroke="#fff" strokeWidth={13} fill="none" strokeLinecap="round" /> : <circle cx={200} cy={305} r={20} stroke="#fff" strokeWidth={11} fill="none" />}
    </svg>
  );
};

export const Wordmark: React.FC<{scale?: number; color?: string; strokeColor?: string}> = ({scale = 1, color = BRAND.ink, strokeColor}) => {
  const st: React.CSSProperties = strokeColor ? {WebkitTextStroke: `${10 * scale}px ${strokeColor}`, paintOrder: 'stroke fill'} : {};
  return (
    <div style={{display: 'flex', alignItems: 'center', gap: 22 * scale, fontFamily: font}}>
      <HookMark size={150 * scale} color={color} stroke={strokeColor} />
      <div style={{lineHeight: 0.86}}>
        <div style={{fontWeight: 900, fontSize: 70 * scale, color, letterSpacing: 14 * scale, ...st}}>THE</div>
        <div style={{fontWeight: 900, fontSize: 200 * scale, color, letterSpacing: 4 * scale, ...st}}>CATCH</div>
      </div>
    </div>
  );
};

const pattern = (opacity: number) => (
  <svg width="100%" height="100%" style={{position: 'absolute', inset: 0}}>
    <defs>
      <pattern id="hooks" width="180" height="180" patternUnits="userSpaceOnUse" patternTransform="rotate(-14)">
        <g transform="translate(40 30) scale(0.55)" fill="none" stroke={BRAND.ink} strokeOpacity={opacity} strokeWidth={13} strokeLinecap="round">
          <path d={HOOK_PATH} />
          <circle cx={62} cy={11} r={8} strokeWidth={9} />
        </g>
      </pattern>
    </defs>
    <rect width="100%" height="100%" fill="url(#hooks)" />
  </svg>
);

export const Avatar: React.FC = () => {
  if (!useFonts()) return null;
  return (
    <AbsoluteFill style={{background: BRAND.yellow, alignItems: 'center', justifyContent: 'center'}}>
      {pattern(0.07)}
      <div style={{marginTop: 70}}>
        <HeroFace size={640} />
      </div>
    </AbsoluteFill>
  );
};

export const Logo: React.FC<{dark?: boolean}> = ({dark}) => {
  if (!useFonts()) return null;
  return (
    <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center', background: dark ? BRAND.navy : 'transparent'}}>
      <Wordmark scale={1.6} color={dark ? BRAND.yellow : BRAND.ink} strokeColor={dark ? BRAND.ink : undefined} />
    </AbsoluteFill>
  );
};

export const Watermark: React.FC = () => (
  <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center'}}>
    <div style={{width: 140, height: 140, borderRadius: 70, background: BRAND.yellow, border: `7px solid ${BRAND.ink}`, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
      <HookMark size={70} />
    </div>
  </AbsoluteFill>
);

export const Banner: React.FC = () => {
  if (!useFonts()) return null;
  return (
    <AbsoluteFill style={{background: BRAND.yellow}}>
      {pattern(0.08)}
      {/* safe area for all devices: 1546x423 centred */}
      <div style={{position: 'absolute', left: 507, top: 508, width: 1546, height: 423, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 60, fontFamily: font}}>
        <HeroFace size={380} />
        <div>
          <Wordmark scale={0.95} />
          <div style={{display: 'flex', gap: 18, marginTop: 18, marginLeft: 6}}>
            <div style={{fontWeight: 900, fontSize: 34, color: '#fff', background: BRAND.ink, padding: '10px 22px', borderRadius: 12, whiteSpace: 'nowrap'}}>{BRAND.tagline}</div>
            <div style={{fontWeight: 900, fontSize: 34, color: BRAND.ink, background: BRAND.coral, padding: '10px 22px', borderRadius: 12, border: `5px solid ${BRAND.ink}`, whiteSpace: 'nowrap'}}>NEW EPISODE EVERY WEEK</div>
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};

// Intro sting: hook drops and swings, wordmark slams in. 75 frames.
export const Sting: React.FC = () => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const ready = useFonts();
  if (!ready) return null;
  const drop = spring({frame: f, fps, config: {damping: 9, stiffness: 140}});
  const swing = Math.sin(f / 4) * 18 * Math.exp(-f / 14);
  const word = spring({frame: f - 12, fps, config: {damping: 11, stiffness: 200}});
  const tag = spring({frame: f - 30, fps, config: {damping: 14}});
  const out = interpolate(f, [62, 75], [1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  return (
    <AbsoluteFill style={{background: BRAND.yellow, alignItems: 'center', justifyContent: 'center', opacity: out, fontFamily: font}}>
      {pattern(0.07)}
      <div style={{display: 'flex', alignItems: 'center', gap: 40}}>
        <div style={{transform: `translateY(${(1 - drop) * -700}px) rotate(${swing}deg)`, transformOrigin: '60% 0%'}}>
          <HookMark size={260} />
        </div>
        <div style={{transform: `scale(${word})`, lineHeight: 0.86}}>
          <div style={{fontWeight: 900, fontSize: 120, color: BRAND.ink, letterSpacing: 22}}>THE</div>
          <div style={{fontWeight: 900, fontSize: 340, color: BRAND.ink, letterSpacing: 6}}>CATCH</div>
        </div>
      </div>
      <div style={{position: 'absolute', bottom: 150, transform: `scale(${tag})`, fontWeight: 900, fontSize: 52, color: '#fff', background: BRAND.ink, padding: '12px 30px', borderRadius: 14}}>{BRAND.tagline}</div>
    </AbsoluteFill>
  );
};

const Cam: React.FC<{pos: [number, number, number]; target: [number, number, number]; fov: number; aspect: number}> = ({pos, target, fov, aspect}) => {
  const {camera} = useThree() as any;
  camera.fov = fov;
  camera.aspect = aspect;
  camera.position.set(...pos);
  camera.lookAt(...target);
  camera.updateProjectionMatrix();
  return null;
};

// Character sheet: the hero from three angles + expressions
export const HeroSheet: React.FC = () => {
  if (!useFonts()) return null;
  const moods = ['smug', 'shocked', 'worried', 'happy'] as const;
  return (
    <AbsoluteFill style={{background: BRAND.cream}}>
      <ThreeCanvas width={1920} height={1080} style={{background: BRAND.cream}}>
        <Cam pos={[0, 1.4, 9]} target={[0, 1.0, 0]} fov={30} aspect={1920 / 1080} />
        <ambientLight intensity={1.3} />
        <hemisphereLight args={['#fff7ea', '#c9b49a', 0.7]} />
        <directionalLight position={[4, 8, 6]} intensity={1.5} />
        <Character look={LOOKS.you} position={[-2.6, 0, 0]} rotY={0.5} mood="smug" />
        <Character look={LOOKS.you} position={[-0.9, 0, 0]} rotY={0} mood="happy" pose="holdUp" prop="phone" />
        <Character look={LOOKS.you} position={[0.8, 0, 0]} rotY={-0.6} mood="shocked" pose="armsUp" />
        <Character look={LOOKS.you} position={[2.6, 0, 0]} rotY={Math.PI} mood="neutral" />
      </ThreeCanvas>
      <div style={{position: 'absolute', left: 60, top: 50, fontFamily: font}}>
        <Wordmark scale={0.45} />
      </div>
      <div style={{position: 'absolute', right: 60, top: 70, fontFamily: font, fontWeight: 900, fontSize: 44, color: BRAND.ink, textAlign: 'right'}}>
        HERO: “YOU”
        <div style={{fontWeight: 800, fontSize: 26, color: '#555', marginTop: 6}}>BRAND-YELLOW HOODIE · HOOK BADGE · TUFT · CATCHLIGHTS · CORAL SNEAKERS</div>
      </div>
      {moods && null}
    </AbsoluteFill>
  );
};

// Thumbnail for the pilot: one face, one number, three words.
export const Thumb: React.FC = () => {
  if (!useFonts()) return null;
  return (
    <AbsoluteFill style={{background: BRAND.cream}}>
      <ThreeCanvas width={1280} height={720} style={{background: BRAND.cream}}>
        <Cam pos={[-1.2, 1.55, -0.2]} target={[-2.3, 1.2, -3.0]} fov={44} aspect={1280 / 720} />
        <ambientLight intensity={1.25} />
        <hemisphereLight args={['#fff7ea', '#c9b49a', 0.7]} />
        <directionalLight position={[4, 8, 6]} intensity={1.6} />
        <Cafe />
        <Character look={LOOKS.bea} position={[-3.3, 0, -4.4]} rotY={0.5} mood="shocked" pose="holdUp" prop="cup" />
        <Character look={LOOKS.you} position={[-2.1, 0, -2.6]} rotY={0.45} mood="shocked" pose="armsUp" scale={0.62} gaze={[0.4, 0.3]} />
      </ThreeCanvas>
      <AbsoluteFill style={{background: 'linear-gradient(90deg, rgba(0,0,0,0) 45%, rgba(29,42,92,0.55) 100%)'}} />
      <div style={{position: 'absolute', right: 40, top: 70, fontFamily: font, textAlign: 'right'}}>
        <div style={{fontWeight: 900, fontSize: 92, color: BRAND.yellow, lineHeight: 1, WebkitTextStroke: `12px ${BRAND.ink}`, paintOrder: 'stroke fill', transform: 'rotate(-3deg)'}}>EVERY</div>
        <div style={{fontWeight: 900, fontSize: 132, color: '#fff', lineHeight: 1, WebkitTextStroke: `14px ${BRAND.ink}`, paintOrder: 'stroke fill', transform: 'rotate(-3deg)'}}>“SORRY”</div>
        <div style={{display: 'inline-block', marginTop: 18, fontWeight: 900, fontSize: 120, color: '#fff', background: BRAND.coral, border: `8px solid ${BRAND.ink}`, borderRadius: 20, padding: '0 26px', transform: 'rotate(3deg)'}}>−10%</div>
      </div>
      <div style={{position: 'absolute', left: 26, bottom: 22, width: 92, height: 92, borderRadius: 46, background: BRAND.yellow, border: `6px solid ${BRAND.ink}`, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
        <HookMark size={46} />
      </div>
    </AbsoluteFill>
  );
};
