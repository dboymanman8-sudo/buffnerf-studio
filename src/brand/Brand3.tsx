// BUFFNERF branding v3, "dark and edgy": near-black, one hot accent, the hero lit like a frame from a trailer.
import React, {useEffect, useState} from 'react';
import {AbsoluteFill, continueRender, delayRender, getInputProps} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {useThree} from '@react-three/fiber';
import anton from '@fontsource/anton/files/anton-latin-400-normal.woff2';
import mont800 from '@fontsource/montserrat/files/montserrat-latin-800-normal.woff2';
import {Character, Mood, Pose, RIG} from '../rig/Character';
import {HERO} from '../engine/Render';

const C = {bg: '#07080c', hot: '#FFB020', red: '#FF3B3B', white: '#F4F1EA', grey: '#8a8d99'};

const useDarkFonts = () => {
  const [ready, setReady] = useState(false);
  const [h] = useState(() => delayRender('fonts3'));
  useEffect(() => {
    Promise.all([new FontFace('Anton', `url(${anton})`).load(), new FontFace('Mont', `url(${mont800})`, {weight: '800'}).load()]).then((fs) => {
      fs.forEach((x) => (document.fonts as any).add(x));
      setReady(true);
      continueRender(h);
    });
  }, [h]);
  return ready;
};

const Cam: React.FC<{pos: [number, number, number]; target: [number, number, number]; fov?: number; aspect: number}> = ({pos, target, fov = 30, aspect}) => {
  const {camera} = useThree() as any;
  camera.fov = fov; camera.aspect = aspect; camera.position.set(...pos); camera.lookAt(...target); camera.updateProjectionMatrix();
  return null;
};

const Hero: React.FC<{w: number; h: number; mood?: Mood; pose?: Pose; cam: {pos: [number, number, number]; target: [number, number, number]; fov?: number}; gaze?: [number, number]; rotY?: number}> = ({w, h, mood = 'confident', pose = 'stand', cam, gaze, rotY = 0}) => {
  RIG.soft = true; RIG.clean = true;
  return (
    <ThreeCanvas width={w} height={h} gl={{antialias: true, alpha: true, preserveDrawingBuffer: true}} style={{background: 'transparent'}}>
      <Cam {...cam} aspect={w / h} />
      <ambientLight intensity={0.35} />
      <directionalLight position={[-3, 2, 2]} intensity={0.9} color="#9fb4ff" />
      <directionalLight position={[3, 1, -2]} intensity={2.2} color="#ffb347" />
      <Character look={{...HERO, tuft: false, shirt: '#E8B830'}} mood={mood} pose={pose} rotY={rotY} gaze={gaze} t={0.4} blink={false} />
    </ThreeCanvas>
  );
};

/** Jagged lightning bolts, deterministic so every render matches. */
const rnd = (seed: number) => () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
const Bolts: React.FC<{w: number; h: number; from: [number, number]; n?: number; len?: number; seed?: number; color?: string}> = ({w, h, from, n = 5, len = 260, seed = 7, color = C.hot}) => {
  const r = rnd(seed);
  const paths = Array.from({length: n}, () => {
    const a = r() * Math.PI * 2;
    let [x, y] = from;
    const pts = [[x, y]];
    const steps = 7;
    for (let i = 0; i < steps; i++) {
      const d = (len / steps) * (0.6 + r() * 0.8);
      const aa = a + (r() - 0.5) * 1.3;
      x += Math.cos(aa) * d; y += Math.sin(aa) * d;
      pts.push([x, y]);
    }
    return 'M' + pts.map((p) => p.map((v) => v.toFixed(1)).join(' ')).join(' L');
  });
  return (
    <svg width={w} height={h} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>
      <g fill="none" strokeLinecap="round" strokeLinejoin="round">
        {paths.map((d, i) => <path key={'g' + i} d={d} stroke={color} strokeWidth={14} opacity={0.25} style={{filter: 'blur(8px)'}} />)}
        {paths.map((d, i) => <path key={'c' + i} d={d} stroke="#fff6d8" strokeWidth={3.2} />)}
      </g>
    </svg>
  );
};

const Smoke: React.FC<{glow?: [number, number]; glowColor?: string}> = ({glow = [70, 45], glowColor = C.hot}) => (
  <AbsoluteFill style={{background: [
    `radial-gradient(circle at ${glow[0]}% ${glow[1]}%, ${glowColor}55 0%, ${glowColor}18 18%, transparent 42%)`,
    'radial-gradient(ellipse at 20% 80%, #1a1f33 0%, transparent 55%)',
    'radial-gradient(ellipse at 85% 10%, #191424 0%, transparent 50%)',
    C.bg,
  ].join(',')}}>
    {/* film grain + vignette */}
    <AbsoluteFill style={{opacity: 0.18, backgroundImage: 'url("data:image/svg+xml;utf8,<svg xmlns=%27http://www.w3.org/2000/svg%27 width=%27200%27 height=%27200%27><filter id=%27n%27><feTurbulence type=%27fractalNoise%27 baseFrequency=%270.9%27 numOctaves=%272%27/></filter><rect width=%27200%27 height=%27200%27 filter=%27url(%23n)%27/></svg>")'}} />
    <AbsoluteFill style={{background: 'radial-gradient(ellipse at center, transparent 45%, rgba(0,0,0,0.75) 100%)'}} />
  </AbsoluteFill>
);

/** The wordmark: condensed, white BUFF, red NERF, cut by a slash. */
export const Wordmark3: React.FC<{s?: number}> = ({s = 1}) => (
  <div style={{fontFamily: 'Anton', fontSize: 210 * s, lineHeight: 1, display: 'flex', alignItems: 'center', letterSpacing: 2 * s}}>
    <span style={{color: C.white}}>BUFF</span>
    <span style={{color: C.hot, fontSize: 230 * s, margin: `0 ${4 * s}px`, transform: 'skewX(-8deg)', textShadow: `0 0 ${30 * s}px ${C.hot}`}}>/</span>
    <span style={{color: C.red, textShadow: `${5 * s}px 0 0 rgba(80,200,255,0.35)`}}>NERF</span>
  </div>
);


/** The hero for branding: yellow hood up, face in shadow, only the eyes showing. Same hoodie, same black head,
 *  same white eyes as the episodes, drawn as a poster silhouette. viewBox 1000x1000, head centred at (500,400). */
export const HoodedHero: React.FC<{size: number; rim?: string; eyes?: 'mad' | 'calm'}> = ({size, rim = C.hot, eyes = 'mad'}) => (
  <svg width={size} height={size} viewBox="0 0 1000 1000" style={{display: 'block', overflow: 'visible'}}>
    <defs>
      <linearGradient id="hy" x1="0" x2="1" y1="0" y2="0">
        <stop offset="0" stopColor="#8a640e" /><stop offset="0.3" stopColor="#e8b02a" /><stop offset="0.58" stopColor="#ffd23f" /><stop offset="1" stopColor="#946a10" />
      </linearGradient>
      <linearGradient id="hv" x1="0" x2="0" y1="0" y2="1">
        <stop offset="0" stopColor="#000" stopOpacity="0" /><stop offset="1" stopColor="#000" stopOpacity="0.4" />
      </linearGradient>
      <radialGradient id="face" cx="0.5" cy="0.45" r="0.6"><stop offset="0" stopColor="#141519" /><stop offset="1" stopColor="#050507" /></radialGradient>
      <filter id="rim" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="22" /></filter>
      <filter id="eg" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="9" /></filter>
    </defs>
    {/* back-light rim */}
    <g filter="url(#rim)" opacity={0.9}>
      <path d="M500 95 C330 95 215 215 205 390 C200 470 215 540 245 600 C150 640 70 700 40 1000 H960 C930 700 850 640 755 600 C785 540 800 470 795 390 C785 215 670 95 500 95 Z" fill={rim} />
    </g>
    {/* shoulders and body */}
    <path d="M90 1000 C100 760 170 650 330 610 L670 610 C830 650 900 760 910 1000 Z" fill="url(#hy)" />
    <path d="M90 1000 C100 760 170 650 330 610 L670 610 C830 650 900 760 910 1000 Z" fill="url(#hv)" />
    {/* hood */}
    <path d="M500 115 C345 115 240 225 232 390 C226 500 255 590 320 650 L680 650 C745 590 774 500 768 390 C760 225 655 115 500 115 Z" fill="url(#hy)" />
    <path d="M500 115 C345 115 240 225 232 390 C226 500 255 590 320 650 L680 650 C745 590 774 500 768 390 C760 225 655 115 500 115 Z" fill="url(#hv)" />
    {/* hood opening and the face in shadow */}
    <path d="M500 185 C390 185 310 270 305 395 C300 500 340 580 400 615 L600 615 C660 580 700 500 695 395 C690 270 610 185 500 185 Z" fill="#3d2c06" />
    <path d="M500 200 C398 200 325 280 320 398 C316 495 352 568 405 600 L595 600 C648 568 684 495 680 398 C675 280 602 200 500 200 Z" fill="url(#face)" />
    {/* drawstrings */}
    <path d="M440 640 C436 700 430 760 428 810" stroke="#f4f1ea" strokeWidth="9" fill="none" strokeLinecap="round" />
    <path d="M560 640 C564 700 570 760 572 810" stroke="#f4f1ea" strokeWidth="9" fill="none" strokeLinecap="round" />
    <rect x="419" y="805" width="18" height="34" rx="6" fill="#c9c4b8" /><rect x="563" y="805" width="18" height="34" rx="6" fill="#c9c4b8" />
    {/* chest mark */}
    <g transform="translate(470 880)">
      <path d="M2 50 L18 12 L34 50 Z" fill="#47E1D0" stroke="#111" strokeWidth="5" strokeLinejoin="round" />
      <path d="M30 12 H62 L46 50 Z" fill="#FF5A5F" stroke="#111" strokeWidth="5" strokeLinejoin="round" />
    </g>
    {/* eyes: white with a hard angled lid */}
    <g>
      <g filter="url(#eg)" opacity={0.6}>
        <ellipse cx="438" cy="412" rx="50" ry="58" fill="#fff" /><ellipse cx="562" cy="412" rx="50" ry="58" fill="#fff" />
      </g>
      <clipPath id="lidL"><path d={eyes === 'mad' ? 'M370 372 L506 410 L506 485 L370 485 Z' : 'M370 360 H506 V485 H370 Z'} /></clipPath>
      <clipPath id="lidR"><path d={eyes === 'mad' ? 'M494 410 L630 372 L630 485 L494 485 Z' : 'M494 360 H630 V485 H494 Z'} /></clipPath>
      <ellipse cx="438" cy="418" rx="48" ry="57" fill="#F4F1EA" clipPath="url(#lidL)" />
      <ellipse cx="562" cy="418" rx="48" ry="57" fill="#F4F1EA" clipPath="url(#lidR)" />
      <ellipse cx="452" cy="432" rx="19" ry="23" fill="#050507" clipPath="url(#lidL)" />
      <ellipse cx="548" cy="432" rx="19" ry="23" fill="#050507" clipPath="url(#lidR)" />
    </g>
  </svg>
);

/** Profile picture: the hero's face out of the dark, glow behind the head, eyes do the work. */
export const Avatar3: React.FC = () => {
  if (!useDarkFonts()) return null;
  return (
    <AbsoluteFill>
      <Smoke glow={[50, 42]} />
      <div style={{position: 'absolute', left: 0, top: 0, width: 800, height: 800}}>
        <Bolts w={800} h={800} from={[400, 300]} n={7} len={460} seed={11} />
      </div>
      <div style={{position: 'absolute', left: -30, top: 40}}><HoodedHero size={860} /></div>
    </AbsoluteFill>
  );
};

/** Banner: logo and one line on the left, the hero powering up on the right. Nothing else. */
export const Banner3: React.FC = () => {
  if (!useDarkFonts()) return null;
  const sx = (2560 - 1546) / 2, sy = (1440 - 423) / 2;
  const hs = 760, hx = sx + 910, hy = sy + 215 - hs * 0.41; // eyes land in the middle of the phone strip
  return (
    <AbsoluteFill>
      <Smoke glow={[(hx + hs / 2) / 25.6, (hy + hs * 0.4) / 14.4]} />
      <div style={{position: 'absolute', left: hx - 200, top: hy - 150, width: hs + 400, height: hs + 300}}>
        <Bolts w={hs + 400} h={hs + 300} from={[(hs + 400) / 2, 150 + hs * 0.38]} n={7} len={520} seed={9} />
      </div>
      <div style={{position: 'absolute', left: hx, top: hy, WebkitMaskImage: 'linear-gradient(to bottom, #000 72%, transparent 98%)'}}><HoodedHero size={hs} /></div>
      <div style={{position: 'absolute', left: sx + 10, top: sy + 75}}>
        <Wordmark3 s={1.0} />
        <div style={{fontFamily: 'Mont', fontWeight: 800, fontSize: 32, color: '#b4b7c2', letterSpacing: 13, marginTop: 8}}>EVERY POWER HAS A PRICE.</div>
      </div>
    </AbsoluteFill>
  );
};

/** Watermark: the hero's eyes in a dark disc. */
export const Watermark3: React.FC = () => (
  <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center'}}>
    <div style={{width: 140, height: 140, borderRadius: 70, background: '#0c0d12', border: `5px solid ${C.hot}`, boxShadow: `0 0 18px ${C.hot}88`, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 16}}>
      {[0, 1].map((i) => (
        <div key={i} style={{width: 30, height: 40, borderRadius: '50%', background: C.white, position: 'relative'}}>
          <div style={{position: 'absolute', width: 13, height: 15, borderRadius: '50%', background: '#0c0d12', left: 10, top: 14}} />
        </div>
      ))}
    </div>
  </AbsoluteFill>
);

export const _unused = getInputProps;

export const PoseTest3: React.FC = () => {
  const combos: [Mood, Pose][] = [['angry', 'flex'], ['angry', 'punch'], ['confident', 'armsUp'], ['angry', 'stand'], ['smug', 'point'], ['angry', 'guard']];
  return (
    <AbsoluteFill style={{background: '#333', flexDirection: 'row', flexWrap: 'wrap'}}>
      {combos.map(([m, p], i) => (
        <div key={i} style={{width: 640, height: 540, position: 'relative'}}>
          <Hero w={640} h={540} mood={m} pose={p} cam={{pos: [0, 0.9, 3.0], target: [0, 1.05, 0], fov: 30}} />
          <div style={{position: 'absolute', left: 10, top: 10, color: '#fff', fontSize: 28}}>{m} / {p}</div>
        </div>
      ))}
    </AbsoluteFill>
  );
};
