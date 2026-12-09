import React from 'react';
import {AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {useThree} from '@react-three/fiber';
import {BN, DOWN, SERIES, SeriesKey, UP} from './mark';
import {HeroFace, useFonts} from './Brand';
import {Character, Mood, Pose} from '../rig/Character';
import {LOOKS} from '../episode';

const F = 'Mont, sans-serif';
const st = (w: number, c = BN.ink): React.CSSProperties => ({WebkitTextStroke: `${w}px ${c}`, paintOrder: 'stroke fill'});

export const Mark: React.FC<{size: number}> = ({size}) => (
  <svg width={size} height={size} viewBox="0 0 100 100">
    <g strokeLinejoin="round" stroke={BN.ink} strokeWidth={7}>
      <path d={UP} fill={BN.mint} />
      <path d={DOWN} fill={BN.coral} />
    </g>
  </svg>
);

export const WordStack: React.FC<{s?: number; tagline?: boolean; tagColor?: string}> = ({s = 1, tagline = true, tagColor = '#fff'}) => (
  <div style={{fontFamily: F, lineHeight: 0.9}}>
    <div style={{fontWeight: 900, fontSize: 170 * s, color: BN.mint, ...st(13 * s)}}>BUFF<span style={{fontSize: 100 * s, marginLeft: 6 * s}}>▲</span></div>
    <div style={{fontWeight: 900, fontSize: 170 * s, color: BN.coral, ...st(13 * s)}}>NERF<span style={{fontSize: 100 * s, marginLeft: 6 * s}}>▼</span></div>
    {tagline && <div style={{fontWeight: 800, fontSize: 38 * s, color: tagColor, marginTop: 16 * s, letterSpacing: 3 * s}}>EVERY BUFF HAS A NERF.</div>}
  </div>
);

export const WordWide: React.FC<{s?: number}> = ({s = 1}) => (
  <div style={{fontFamily: F, fontWeight: 900, fontSize: 150 * s, display: 'flex', alignItems: 'center', gap: 4 * s}}>
    <span style={{color: BN.mint, ...st(12 * s)}}>BUFF</span>
    <Mark size={130 * s} />
    <span style={{color: BN.coral, ...st(12 * s)}}>NERF</span>
  </div>
);

export const SeriesIcon: React.FC<{k: SeriesKey; size: number}> = ({k, size}) => {
  const c = SERIES[k].color;
  return (
    <svg width={size} height={size} viewBox="0 0 100 100">
      <rect x={4} y={4} width={92} height={92} rx={22} fill={c} stroke={BN.ink} strokeWidth={6} />
      {k === 'brain' && (
        <g>
          <path d="M50 24 C36 22 24 30 25 44 C17 48 18 62 28 66 C30 76 42 80 50 74 C58 80 70 76 72 66 C82 62 83 48 75 44 C76 30 64 22 50 24 Z" fill="#fff" stroke={BN.ink} strokeWidth={5} strokeLinejoin="round" />
          <path d="M50 26 V72 M36 40 C42 42 44 48 42 54 M64 40 C58 42 56 48 58 54" fill="none" stroke={BN.ink} strokeWidth={4} strokeLinecap="round" />
          <path d="M70 18 L80 30 H74 V40 H66 V30 H60 Z" fill={BN.mint} stroke={BN.ink} strokeWidth={3.5} strokeLinejoin="round" />
        </g>
      )}
      {k === 'social' && (
        <g>
          <path d="M12 50 C26 28 74 28 88 50 C74 72 26 72 12 50 Z" fill="#fff" stroke={BN.ink} strokeWidth={5} strokeLinejoin="round" />
          <circle cx={50} cy={50} r={15} fill={BN.ink} />
          <path d="M50 58 C42 52 40 47 44 44 C47 42 50 44 50 46 C50 44 53 42 56 44 C60 47 58 52 50 58 Z" fill={SERIES.social.color} />
        </g>
      )}
      {k === 'power' && (
        <g strokeLinejoin="round">
          <path d="M56 14 L28 56 H48 L42 86 L72 40 H52 Z" fill="#fff" stroke={BN.ink} strokeWidth={5} />
          <path d="M70 70 L84 84 M84 70 L70 84" stroke={BN.coral} strokeWidth={6} strokeLinecap="round" />
        </g>
      )}
      {k === 'era' && (
        <g strokeLinejoin="round">
          <path d="M30 18 H70 M30 82 H70" stroke={BN.ink} strokeWidth={7} strokeLinecap="round" />
          <path d="M34 20 C34 40 48 44 48 50 C48 56 34 60 34 80 H66 C66 60 52 56 52 50 C52 44 66 40 66 20 Z" fill="#fff" stroke={BN.ink} strokeWidth={5} />
          <rect x={41} y={62} width={18} height={16} rx={3} fill={BN.ink} />
          <rect x={44} y={65} width={12} height={9} rx={1.5} fill={BN.mint} />
          <path d="M40 28 H60 L50 40 Z" fill={SERIES.era.color} />
        </g>
      )}
    </svg>
  );
};

const pattern = (op: number) => (
  <svg width="100%" height="100%" style={{position: 'absolute', inset: 0}}>
    <defs>
      <pattern id="bn" width="200" height="200" patternUnits="userSpaceOnUse" patternTransform="rotate(-12)">
        <g transform="translate(30 30) scale(0.6)" opacity={op}>
          <path d={UP} fill={BN.mint} />
          <path d={DOWN} fill={BN.coral} transform="translate(60 80)" />
        </g>
      </pattern>
    </defs>
    <rect width="100%" height="100%" fill="url(#bn)" />
  </svg>
);

export const BNLogo: React.FC<{dark?: boolean}> = ({dark}) => {
  if (!useFonts()) return null;
  return (
    <AbsoluteFill style={{background: dark ? BN.navy : 'transparent', alignItems: 'center', justifyContent: 'center'}}>
      <WordStack s={1.6} tagColor={dark ? '#fff' : BN.ink} />
    </AbsoluteFill>
  );
};

export const BNWide: React.FC = () => {
  if (!useFonts()) return null;
  return (
    <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center'}}>
      <WordWide s={1.3} />
    </AbsoluteFill>
  );
};

export const BNAvatar: React.FC = () => {
  if (!useFonts()) return null;
  return (
    <AbsoluteFill style={{background: `linear-gradient(135deg, ${BN.mint} 0%, ${BN.mint} 50%, ${BN.coral} 50%, ${BN.coral} 100%)`, alignItems: 'center', justifyContent: 'center'}}>
      <div style={{marginTop: 60}}>
        <HeroFace size={620} />
      </div>
    </AbsoluteFill>
  );
};

export const BNWatermark: React.FC = () => (
  <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center'}}>
    <div style={{width: 140, height: 140, borderRadius: 70, background: BN.navy, border: `7px solid ${BN.ink}`, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
      <Mark size={96} />
    </div>
  </AbsoluteFill>
);

const SeriesPill: React.FC<{k: SeriesKey; s?: number}> = ({k, s = 1}) => (
  <div style={{display: 'flex', alignItems: 'center', gap: 12 * s, background: '#fff', border: `${5 * s}px solid ${BN.ink}`, borderRadius: 18 * s, padding: `${6 * s}px ${20 * s}px ${6 * s}px ${8 * s}px`, boxShadow: `0 ${7 * s}px 0 ${SERIES[k].color}`}}>
    <SeriesIcon k={k} size={64 * s} />
    <div style={{fontFamily: F, fontWeight: 900, fontSize: 34 * s, color: BN.ink, whiteSpace: 'nowrap'}}>{SERIES[k].name}</div>
  </div>
);

export const BNBanner: React.FC = () => {
  if (!useFonts()) return null;
  return (
    <AbsoluteFill style={{background: BN.navy}}>
      {pattern(0.09)}
      <div style={{position: 'absolute', left: 507, top: 508, width: 1546, height: 423, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 56}}>
        <HeroFace size={360} />
        <div>
          <div style={{display: 'flex', alignItems: 'flex-end', gap: 30}}>
            <WordWide s={0.95} />
          </div>
          <div style={{fontFamily: F, fontWeight: 800, fontSize: 36, color: '#fff', letterSpacing: 3, margin: '6px 0 20px 6px'}}>EVERY BUFF HAS A NERF.</div>
          <div style={{display: 'flex', gap: 22}}>
            <SeriesPill k="brain" />
            <SeriesPill k="social" />
            <SeriesPill k="era" />
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};

// Intro sting: BUFF rises, NERF drops, the mark snaps between them. 72 frames.
export const BNSting: React.FC = () => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  if (!useFonts()) return null;
  const up = spring({frame: f, fps, config: {damping: 10, stiffness: 160}});
  const dn = spring({frame: f - 8, fps, config: {damping: 10, stiffness: 160}});
  const mk = spring({frame: f - 18, fps, config: {damping: 7, stiffness: 220}});
  const tag = spring({frame: f - 30, fps, config: {damping: 14}});
  const out = interpolate(f, [60, 72], [1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  return (
    <AbsoluteFill style={{background: BN.navy, alignItems: 'center', justifyContent: 'center', opacity: out, fontFamily: F}}>
      {pattern(0.08)}
      <div style={{display: 'flex', alignItems: 'center', fontWeight: 900, fontSize: 250}}>
        <span style={{color: BN.mint, transform: `translateY(${(1 - up) * 600}px)`, ...st(18)}}>BUFF</span>
        <span style={{transform: `scale(${mk}) rotate(${(1 - mk) * 180}deg)`, display: 'inline-block'}}>
          <Mark size={220} />
        </span>
        <span style={{color: BN.coral, transform: `translateY(${(1 - dn) * -600}px)`, ...st(18)}}>NERF</span>
      </div>
      <div style={{position: 'absolute', bottom: 190, transform: `scale(${tag})`, fontWeight: 900, fontSize: 54, color: BN.ink, background: BN.yellow, border: `6px solid ${BN.ink}`, padding: '8px 30px', borderRadius: 16}}>EVERY BUFF HAS A NERF.</div>
    </AbsoluteFill>
  );
};

// Series title card used at the top of each episode (after the cold open). 60 frames.
export const SeriesCard: React.FC<{k: SeriesKey; title: string; ep: string}> = ({k, title, ep}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  if (!useFonts()) return null;
  const a = spring({frame: f, fps, config: {damping: 12, stiffness: 180}});
  const b = spring({frame: f - 8, fps, config: {damping: 13}});
  const S = SERIES[k];
  return (
    <AbsoluteFill style={{background: S.color, alignItems: 'center', justifyContent: 'center', fontFamily: F}}>
      {pattern(0.12)}
      <div style={{display: 'flex', alignItems: 'center', gap: 34, transform: `scale(${a})`}}>
        <SeriesIcon k={k} size={230} />
        <div>
          <div style={{fontWeight: 900, fontSize: 40, color: BN.ink, background: '#fff', display: 'inline-block', padding: '4px 18px', borderRadius: 10, letterSpacing: 2}}>{ep}</div>
          <div style={{fontWeight: 900, fontSize: 150, color: '#fff', lineHeight: 1, marginTop: 8, ...st(14)}}>{S.name}</div>
        </div>
      </div>
      <div style={{position: 'absolute', bottom: 170, transform: `translateY(${(1 - b) * 80}px)`, opacity: b, fontWeight: 900, fontSize: 64, color: BN.ink, background: BN.yellow, border: `6px solid ${BN.ink}`, borderRadius: 18, padding: '8px 34px'}}>{title}</div>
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

// Thumbnail template per series: series colour field, hero big, one number, three words, series badge, channel bug.
const THUMBS: Record<SeriesKey, {big: string; small: string; chip: string; mood: Mood; pose: Pose; prop: 'phone' | 'cup' | null}> = {
  brain: {big: '500 IQ', small: 'IN A CASINO', chip: 'IQ 500 ▲', mood: 'smug', pose: 'point', prop: null},
  social: {big: 'EVERYONE’S', small: 'RATING', chip: '3/10', mood: 'shocked', pose: 'armsUp', prop: null},
  era: {big: 'PHONE', small: 'IN 1985', chip: 'BATTERY 12%', mood: 'worried', pose: 'holdUp', prop: 'phone'},
  power: {big: 'LOSE = LEVEL UP', small: 'IN PRISON', chip: 'LVL 99 ▲', mood: 'smug', pose: 'flex', prop: null},
};
export const SeriesThumb: React.FC<{k: SeriesKey}> = ({k}) => {
  if (!useFonts()) return null;
  const S = SERIES[k];
  const T = THUMBS[k];
  return (
    <AbsoluteFill style={{background: `radial-gradient(circle at 30% 55%, #ffffff55 0%, ${S.color} 55%)`, fontFamily: F}}>
      {pattern(0.1)}
      <ThreeCanvas width={1280} height={720} style={{position: 'absolute', inset: 0}} gl={{alpha: true}}>
        <Cam pos={[0.9, 1.55, 3.3]} target={[0.35, 1.25, 0]} fov={42} aspect={1280 / 720} />
        <ambientLight intensity={1.3} />
        <hemisphereLight args={['#fff7ea', '#c9b49a', 0.7]} />
        <directionalLight position={[3, 6, 5]} intensity={1.6} />
        <Character look={LOOKS.you} position={[k === 'social' ? -0.55 : -0.25, 0, 0]} rotY={0.35} mood={T.mood} pose={T.pose} prop={T.prop} gaze={[0.6, 0.2]} />
      </ThreeCanvas>
      <div style={{position: 'absolute', right: 46, top: 80, textAlign: 'right'}}>
        <div style={{fontWeight: 900, fontSize: T.big.length > 7 ? 104 : 150, color: '#fff', lineHeight: 0.95, transform: 'rotate(-3deg)', ...st(16)}}>{T.big}</div>
        <div style={{fontWeight: 900, fontSize: 92, color: BN.yellow, lineHeight: 1, transform: 'rotate(-3deg)', ...st(13)}}>{T.small}</div>
        <div style={{display: 'inline-block', marginTop: 26, fontWeight: 900, fontSize: 64, color: '#fff', background: BN.coral, border: `7px solid ${BN.ink}`, borderRadius: 18, padding: '2px 24px', transform: 'rotate(3deg)'}}>{T.chip}</div>
      </div>
      <div style={{position: 'absolute', left: 24, top: 22, display: 'flex', alignItems: 'center', gap: 10, background: '#fff', border: `5px solid ${BN.ink}`, borderRadius: 16, padding: '4px 16px 4px 6px'}}>
        <SeriesIcon k={k} size={52} />
        <span style={{fontWeight: 900, fontSize: 30, color: BN.ink}}>{S.name}</span>
      </div>
      <div style={{position: 'absolute', left: 22, bottom: 20, width: 88, height: 88, borderRadius: 44, background: BN.navy, border: `5px solid ${BN.ink}`, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
        <Mark size={60} />
      </div>
    </AbsoluteFill>
  );
};

// One-page brand board
export const BrandBoard: React.FC = () => {
  if (!useFonts()) return null;
  const sw = [
    ['NAVY', BN.navy], ['BUFF MINT', BN.mint], ['NERF CORAL', BN.coral], ['HERO YELLOW', BN.yellow], ['INK', BN.ink], ['CREAM', BN.cream],
  ];
  return (
    <AbsoluteFill style={{background: BN.cream, fontFamily: F, padding: 60}}>
      <div style={{display: 'flex', gap: 60, alignItems: 'flex-start'}}>
        <div style={{background: BN.navy, borderRadius: 28, padding: '40px 50px', border: `6px solid ${BN.ink}`}}>
          <WordStack s={0.8} />
        </div>
        <div style={{flex: 1}}>
          <div style={{fontWeight: 900, fontSize: 30, color: '#6b5a44', letterSpacing: 3}}>PALETTE</div>
          <div style={{display: 'flex', gap: 14, marginTop: 12}}>
            {sw.map(([n, c]) => (
              <div key={n} style={{width: 150}}>
                <div style={{height: 90, borderRadius: 14, background: c, border: `4px solid ${BN.ink}`}} />
                <div style={{fontWeight: 900, fontSize: 18, color: BN.ink, marginTop: 6}}>{n}</div>
                <div style={{fontWeight: 800, fontSize: 16, color: '#6b5a44'}}>{c}</div>
              </div>
            ))}
          </div>
          <div style={{fontWeight: 900, fontSize: 30, color: '#6b5a44', letterSpacing: 3, marginTop: 30}}>TYPE</div>
          <div style={{fontWeight: 900, fontSize: 56, color: BN.ink}}>Montserrat Black — headlines</div>
          <div style={{fontWeight: 800, fontSize: 32, color: BN.ink}}>Montserrat ExtraBold — captions, HUD, labels</div>
        </div>
      </div>
      <div style={{fontWeight: 900, fontSize: 30, color: '#6b5a44', letterSpacing: 3, marginTop: 44}}>SERIES</div>
      <div style={{display: 'flex', gap: 30, marginTop: 14}}>
        {(Object.keys(SERIES) as SeriesKey[]).map((k) => (
          <div key={k} style={{flex: 1, background: '#fff', border: `6px solid ${BN.ink}`, borderRadius: 24, padding: 26, boxShadow: `0 10px 0 ${SERIES[k].color}`, display: 'flex', gap: 22, alignItems: 'center'}}>
            <SeriesIcon k={k} size={130} />
            <div>
              <div style={{fontWeight: 900, fontSize: 44, color: BN.ink}}>{SERIES[k].name}</div>
              <div style={{fontWeight: 800, fontSize: 24, color: '#444', marginTop: 4}}>{SERIES[k].line}</div>
              <div style={{display: 'inline-block', marginTop: 10, fontWeight: 900, fontSize: 20, color: '#fff', background: BN.ink, borderRadius: 8, padding: '3px 12px'}}>METER: {SERIES[k].meter}</div>
            </div>
          </div>
        ))}
      </div>
    </AbsoluteFill>
  );
};
