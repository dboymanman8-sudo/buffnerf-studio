// Fact illustrations shown inside zoom bubbles. Flat, bright, one idea each. Add new ones here and reference them by id.
import React from 'react';
import {useCurrentFrame} from 'remotion';
import {Forearm} from './Forearm';

const BG: React.FC<{a?: string; b?: string}> = ({a = '#2e3560', b = '#171a30'}) => (
  <>
    <defs>
      <radialGradient id="artbg" cx="50%" cy="45%" r="65%"><stop offset="0" stopColor={a} /><stop offset="1" stopColor={b} /></radialGradient>
    </defs>
    <rect width="200" height="200" fill="url(#artbg)" />
  </>
);
const T: React.FC<{x: number; y: number; s?: number; c?: string; w?: number; children: React.ReactNode; a?: 'middle' | 'start'}> = ({x, y, s = 16, c = '#fff', w = 900, children, a = 'middle'}) => (
  <text x={x} y={y} fontFamily="Mont, sans-serif" fontWeight={w} fontSize={s} fill={c} textAnchor={a}>{children}</text>
);
const grow = (f: number, d = 0, len = 20) => Math.max(0, Math.min(1, (f - d) / len));

/** Brain with a red X turning into a green check: mistakes that get fixed for good. */
const Brain: React.FC = () => {
  const f = useCurrentFrame();
  const k = grow(f, 20, 14);
  return (
    <svg viewBox="0 0 200 200" width="100%" height="100%">
      <BG />
      <path d="M100 52 C70 40 44 58 46 84 C30 92 32 122 52 128 C54 150 80 160 100 148 C120 160 146 150 148 128 C168 122 170 92 154 84 C156 58 130 40 100 52 Z" fill="#ff9fb4" />
      <path d="M100 52 V148 M70 70 C80 80 70 92 82 100 M130 70 C120 80 130 92 118 100 M64 118 C76 112 86 122 94 116 M136 118 C124 112 114 122 106 116" stroke="#e0708a" strokeWidth={5} fill="none" strokeLinecap="round" />
      <circle cx="152" cy="52" r="24" fill={k < 0.5 ? '#ff5a5f' : '#3ddc84'} />
      {k < 0.5 ? <path d="M142 42 l20 20 M162 42 l-20 20" stroke="#fff" strokeWidth={7} strokeLinecap="round" /> : <path d="M140 53 l9 9 l17 -19" stroke="#fff" strokeWidth={7} strokeLinecap="round" fill="none" />}
    </svg>
  );
};

/** Two bars: learning from mistakes vs not (about +20%). */
const Study: React.FC = () => {
  const f = useCurrentFrame();
  const k = grow(f, 6, 24);
  return (
    <svg viewBox="0 0 200 200" width="100%" height="100%">
      <BG />
      <rect x="40" y={150 - 70 * k} width="44" height={70 * k} rx="6" fill="#8a93b8" />
      <rect x="116" y={150 - 84 * k} width="44" height={84 * k} rx="6" fill="#3ddc84" />
      <T x={62} y={170} s={13} c="#c9cde6">NORMAL</T>
      <T x={138} y={170} s={13} c="#c9cde6">MISTAKES</T>
      <T x={138} y={150 - 84 * k - 10} s={22} c="#3ddc84">+20%</T>
      <path d="M30 150 H170" stroke="#5b628a" strokeWidth={3} />
    </svg>
  );
};

/** Stopwatch comparing 0.25 s (average) with 0.10 s (fighter pilots). */
const Stopwatch: React.FC = () => {
  const f = useCurrentFrame();
  const a = -Math.PI / 2 + grow(f, 4, 30) * Math.PI * 2 * 0.25;
  return (
    <svg viewBox="0 0 200 200" width="100%" height="100%">
      <BG />
      <rect x="90" y="30" width="20" height="14" rx="3" fill="#cfd5f0" />
      <circle cx="100" cy="104" r="58" fill="#f6f3ea" stroke="#cfd5f0" strokeWidth={8} />
      <path d={`M100 104 L100 46 A58 58 0 0 1 ${100 + 58 * Math.cos(a)} ${104 + 58 * Math.sin(a)} Z`} fill="#47E1D0" opacity={0.55} />
      <line x1="100" y1="104" x2={100 + 50 * Math.cos(a)} y2={104 + 50 * Math.sin(a)} stroke="#16181f" strokeWidth={5} strokeLinecap="round" />
      <circle cx="100" cy="104" r="6" fill="#16181f" />
      <T x={100} y={185} s={17}>0.25s → 0.10s</T>
    </svg>
  );
};

/** Bone cross-section getting denser. */
const Bone: React.FC = () => {
  const f = useCurrentFrame();
  const k = grow(f, 6, 30);
  return (
    <svg viewBox="0 0 200 200" width="100%" height="100%">
      <BG a="#3a3360" />
      <path d="M40 70 C28 56 44 40 58 52 L142 132 C156 120 172 136 158 148 C166 162 146 170 140 156 L56 76 C44 88 26 74 40 70 Z" fill="#f4ecd8" />
      {Array.from({length: Math.round(6 + 22 * k)}, (_, i) => (
        <circle key={i} cx={62 + ((i * 37) % 76)} cy={74 + ((i * 53) % 60) + ((i * 37) % 76) * 0.55 - 20} r={2.4} fill="#c9b48e" />
      ))}
      <T x={100} y={186} s={17} c="#FFD23F">DENSER BONES</T>
    </svg>
  );
};

/** Lungs filling up. */
const Lungs: React.FC = () => {
  const f = useCurrentFrame();
  const k = 0.85 + 0.15 * Math.sin(f / 6);
  return (
    <svg viewBox="0 0 200 200" width="100%" height="100%">
      <BG a="#204a5a" b="#10202c" />
      <g transform={`translate(100 100) scale(${k}) translate(-100 -100)`}>
        <path d="M94 50 V86 M94 86 C84 92 78 96 72 104 M106 50 V86 M106 86 C116 92 122 96 128 104" stroke="#f6f3ea" strokeWidth={6} fill="none" strokeLinecap="round" />
        <path d="M88 76 C62 64 40 96 42 130 C44 156 70 160 86 148 C92 140 92 96 88 76 Z" fill="#ff8fa3" />
        <path d="M112 76 C138 64 160 96 158 130 C156 156 130 160 114 148 C108 140 108 96 112 76 Z" fill="#ff8fa3" />
      </g>
      <T x={100} y={186} s={18} c="#47E1D0">+20% OXYGEN</T>
    </svg>
  );
};

/** Pain tolerance gauge: same threshold, higher tolerance. */
const Pain: React.FC = () => {
  const f = useCurrentFrame();
  const a = Math.PI * (1 - 0.2 - 0.6 * grow(f, 6, 30));
  return (
    <svg viewBox="0 0 200 200" width="100%" height="100%">
      <BG a="#4a2a3a" b="#1e1018" />
      <path d="M30 130 A70 70 0 0 1 170 130" stroke="#3ddc84" strokeWidth={18} fill="none" />
      <path d="M118 64 A70 70 0 0 1 170 130" stroke="#ff5a5f" strokeWidth={18} fill="none" />
      <line x1="100" y1="130" x2={100 + 60 * Math.cos(a)} y2={130 - 60 * Math.sin(a)} stroke="#fff" strokeWidth={6} strokeLinecap="round" />
      <circle cx="100" cy="130" r="9" fill="#fff" />
      <T x={100} y={172} s={17}>PAIN TOLERANCE ▲</T>
    </svg>
  );
};

/** Chalkboard: teaching makes you learn it best. */
const Teach: React.FC = () => (
  <svg viewBox="0 0 200 200" width="100%" height="100%">
    <BG a="#2b4a3a" b="#14241c" />
    <rect x="26" y="40" width="148" height="96" rx="6" fill="#23443a" stroke="#8a5a3c" strokeWidth={8} />
    <T x={100} y={78} s={18} c="#f6f3ea" w={700}>HOW TO LOSE</T>
    <path d="M50 100 h40 M50 114 h60 M120 104 l10 10 l20 -22" stroke="#f6f3ea" strokeWidth={4} strokeLinecap="round" fill="none" />
    {[60, 100, 140].map((x, i) => (
      <g key={i}>
        <circle cx={x} cy={160} r={13} fill="#2a2b36" />
        <rect x={x - 12} y={172} width={24} height={20} rx={8} fill={['#FF8A3D', '#FF8A3D', '#FFD23F'][i]} />
      </g>
    ))}
  </svg>
);

/** Grip strength vs blood pressure: grip is the better predictor. */
const Grip: React.FC = () => (
  <svg viewBox="0 0 200 200" width="100%" height="100%">
    <BG />
    <T x={100} y={44} s={15} c="#c9cde6">BEST PREDICTOR?</T>
    <rect x="30" y="64" width="140" height="44" rx="10" fill="#3ddc84" />
    <T x={100} y={93} s={20} c="#10251a">GRIP STRENGTH</T>
    <rect x="30" y="120" width="140" height="44" rx="10" fill="#5b628a" />
    <T x={100} y={149} s={17} c="#e8ebff">BLOOD PRESSURE</T>
    <T x={186} y={93} s={22} c="#FFD23F">✓</T>
  </svg>
);

export const ART: Record<string, React.FC> = {forearm: Forearm, brain: Brain, study: Study, stopwatch: Stopwatch, bone: Bone, lungs: Lungs, pain: Pain, teach: Teach, grip: Grip};
