import React from 'react';
import {AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig} from 'remotion';

export const INK = '#141414';
const font = 'Mont, sans-serif';
const stroke = (w: number): React.CSSProperties => ({WebkitTextStroke: `${w}px ${INK}`, paintOrder: 'stroke fill'});

const usePop = (start: number, damping = 11) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  return spring({frame: f - start, fps, config: {damping, stiffness: 180, mass: 0.6}});
};

export const Pill: React.FC<{children: React.ReactNode; color?: string; bg?: string; style?: React.CSSProperties}> = ({children, color = '#fff', bg = INK, style}) => (
  <div style={{fontFamily: font, fontWeight: 800, fontSize: 28, letterSpacing: 1, color, background: bg, padding: '8px 18px', borderRadius: 10, ...style}}>{children}</div>
);

export const HUD: React.FC<{height: number; sorries: number; flash: number}> = ({height, sorries, flash}) => {
  const red = height < 150;
  const s = 1 + flash * 0.25;
  return (
    <AbsoluteFill style={{pointerEvents: 'none'}}>
      <div style={{position: 'absolute', left: 36, top: 30, transform: `scale(${s})`, transformOrigin: 'left top'}}>
        <Pill>
          HEIGHT <span style={{color: red ? '#ff4b4b' : '#7dffb0'}}>{Math.round(height)} CM</span>
        </Pill>
      </div>
      <div style={{position: 'absolute', right: 36, top: 30, transform: `scale(${s})`, transformOrigin: 'right top'}}>
        <Pill>
          SORRIES <span style={{color: '#ffd23f'}}>{sorries}</span>
        </Pill>
      </div>
    </AbsoluteFill>
  );
};

export const Location: React.FC<{text: string; top?: number}> = ({text, top = 92}) => {
  const p = usePop(6, 16);
  return (
    <div style={{position: 'absolute', left: 36, top, opacity: p, transform: `translateX(${(1 - p) * -30}px)`}}>
      <Pill bg="#ffffff" color={INK} style={{fontSize: 24}}>{text}</Pill>
    </div>
  );
};

export const Caption: React.FC<{text: string}> = ({text}) => (
  <div style={{position: 'absolute', left: 0, right: 0, bottom: 64, display: 'flex', justifyContent: 'center'}}>
    <div style={{maxWidth: 1500, textAlign: 'center', fontFamily: font, fontWeight: 800, fontSize: 50, lineHeight: 1.2, letterSpacing: 1, color: '#fff', ...stroke(8)}}>{text}</div>
  </div>
);

export const KWord: React.FC<{f: number; text: string; x: number; y: number; color: string; rot?: number; size?: number}> = ({f, text, x, y, color, rot = 0, size = 120}) => {
  const frame = useCurrentFrame();
  const p = usePop(f, 9);
  if (frame < f) return null;
  const wobble = Math.sin((frame - f) / 6) * 1.5;
  return (
    <div
      style={{
        position: 'absolute', left: `${x}%`, top: `${y}%`,
        transform: `translate(-50%, -50%) scale(${p}) rotate(${rot + wobble}deg)`,
        fontFamily: font, fontWeight: 900, fontSize: size, color, letterSpacing: 2, whiteSpace: 'nowrap', ...stroke(14),
        filter: 'drop-shadow(0 8px 0 rgba(0,0,0,0.25))',
      }}
    >
      {text}
    </div>
  );
};

export const IntroCard: React.FC<{f: number; name: string; role: string; trait: string; stat: string; score: number}> = ({f, name, role, trait, stat, score}) => {
  const frame = useCurrentFrame();
  if (frame < f) return null;
  const p = (d: number) => spring({frame: frame - f - d, fps: 30, config: {damping: 14, stiffness: 160}});
  const bar = interpolate(frame - f - 16, [0, 20], [0, score / 10], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const row = (d: number): React.CSSProperties => ({opacity: p(d), transform: `translateX(${(1 - p(d)) * -60}px)`});
  return (
    <AbsoluteFill style={{background: 'linear-gradient(90deg, rgba(20,20,40,0.72) 0%, rgba(20,20,40,0.35) 38%, rgba(0,0,0,0) 55%)'}}>
      <div style={{position: 'absolute', left: 90, top: 250, fontFamily: font}}>
        <div style={{...row(0), fontWeight: 900, fontSize: 190, color: '#fff', lineHeight: 1, ...stroke(16)}}>{name}</div>
        <div style={{...row(4), fontWeight: 900, fontSize: 64, color: '#ffd23f', marginTop: 10, ...stroke(10)}}>{role}</div>
        <div style={{...row(8), fontWeight: 800, fontSize: 46, color: '#fff', marginTop: 6, ...stroke(9)}}>{trait}</div>
        <div style={{...row(12), marginTop: 30, display: 'flex', alignItems: 'center', gap: 18}}>
          <span style={{fontWeight: 800, fontSize: 32, color: '#fff', ...stroke(7)}}>{stat}</span>
          <div style={{width: 300, height: 24, borderRadius: 12, background: 'rgba(255,255,255,0.3)', border: `4px solid ${INK}`, overflow: 'hidden'}}>
            <div style={{width: `${bar * 100}%`, height: '100%', background: '#47e1d0'}} />
          </div>
          <span style={{fontWeight: 900, fontSize: 36, color: '#47e1d0', ...stroke(7)}}>{score}/10</span>
        </div>
      </div>
    </AbsoluteFill>
  );
};

export const TitleCard: React.FC<{lines: [string, string]; stamp: string}> = ({lines, stamp}) => {
  const a = usePop(4, 13);
  const b = usePop(14, 13);
  const s = usePop(40, 8);
  const {width, height} = useVideoConfig();
  const vert = height > width;
  const fs = vert ? 104 : 118;
  return (
    <AbsoluteFill style={{background: '#1d2a5c', alignItems: 'center', justifyContent: 'center', fontFamily: font, textAlign: 'center', padding: vert ? '0 50px' : 0}}>
      <div style={{fontWeight: 900, fontSize: fs, lineHeight: 1.02, color: '#47e1d0', transform: `scale(${a})`, ...stroke(6)}}>{lines[0]}</div>
      <div style={{fontWeight: 900, fontSize: fs, lineHeight: 1.02, color: '#ffd23f', marginTop: 8, transform: `scale(${b})`, ...stroke(6)}}>{lines[1]}</div>
      <div style={{position: 'absolute', right: vert ? 150 : 300, bottom: vert ? 520 : 250, transform: `scale(${s * 1.0}) rotate(-8deg)`, opacity: Math.min(1, s * 2), border: '6px solid #ff4b6e', color: '#ff4b6e', fontWeight: 900, fontSize: 52, padding: '6px 22px', borderRadius: 8, background: 'rgba(0,0,0,0.25)'}}>{stamp}</div>
    </AbsoluteFill>
  );
};

export const NumberCard: React.FC<{label: string; from: number; to: number; unit: string; sub: string; bg: string; source?: string}> = ({label, from, to, unit, sub, bg, source}) => {
  const frame = useCurrentFrame();
  const box = usePop(2, 14);
  const v = interpolate(frame, [20, 50], [from, to], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: (t) => 1 - Math.pow(1 - t, 3)});
  const done = frame > 50;
  return (
    <AbsoluteFill style={{background: bg, alignItems: 'center', justifyContent: 'center', fontFamily: font}}>
      <Pill style={{fontSize: 34, marginBottom: 34, border: '3px solid #f4c542'}}>{label}</Pill>
      <div style={{transform: `scale(${box})`, background: INK, border: '6px solid #f4c542', borderRadius: 18, padding: '26px 70px', textAlign: 'center'}}>
        <div style={{fontWeight: 900, fontSize: 210, color: done ? '#ff6b6b' : '#ffffff', lineHeight: 1}}>
          {Math.round(v)}<span style={{fontSize: 90, marginLeft: 16}}>{unit}</span>
        </div>
        <div style={{fontWeight: 800, fontSize: 36, color: '#f4c542', marginTop: 10, letterSpacing: 4}}>{sub}</div>
      </div>
      {source && <div style={{marginTop: 28, fontWeight: 700, fontSize: 28, color: 'rgba(255,255,255,0.75)'}}>SOURCE: {source}</div>}
    </AbsoluteFill>
  );
};

export const ChoiceCard: React.FC<{a: [string, string]; b: [string, string]}> = ({a, b}) => {
  const t = usePop(2, 14);
  const pa = usePop(14, 12);
  const or = usePop(28, 8);
  const pb = usePop(36, 12);
  const opt = (o: [string, string], color: string, p: number, tilt: number) => (
    <div style={{width: 640, minHeight: 330, background: '#ffffff', border: `8px solid ${INK}`, borderRadius: 24, padding: 36, transform: `scale(${p}) rotate(${tilt}deg)`, boxShadow: `0 14px 0 ${color}`, display: 'flex', flexDirection: 'column', justifyContent: 'center'}}>
      <div style={{fontWeight: 900, fontSize: 64, color: INK, lineHeight: 1.08}}>{o[0]}</div>
      <div style={{fontWeight: 800, fontSize: 32, color, marginTop: 20, letterSpacing: 1}}>{o[1]}</div>
    </div>
  );
  return (
    <AbsoluteFill style={{background: '#4a2350', alignItems: 'center', justifyContent: 'center', fontFamily: font}}>
      <div style={{position: 'absolute', top: 120, fontWeight: 900, fontSize: 84, color: '#ffd23f', transform: `scale(${t})`, ...stroke(6)}}>THE CHOICE</div>
      <div style={{display: 'flex', alignItems: 'center', gap: 50, marginTop: 80}}>
        {opt(a, '#2fbfae', pa, -2)}
        <div style={{fontWeight: 900, fontSize: 90, color: '#fff', transform: `scale(${or})`, ...stroke(8)}}>OR</div>
        {opt(b, '#ff4f8b', pb, 2)}
      </div>
    </AbsoluteFill>
  );
};

export const Prompt: React.FC<{text: string}> = ({text}) => {
  const p = usePop(20, 10);
  return (
    <div style={{position: 'absolute', left: 0, right: 0, top: 110, display: 'flex', justifyContent: 'center'}}>
      <div style={{transform: `scale(${p}) rotate(-2deg)`, fontFamily: font, fontWeight: 900, fontSize: 64, color: INK, background: '#ffd23f', border: `6px solid ${INK}`, borderRadius: 18, padding: '14px 36px'}}>{text}</div>
    </div>
  );
};
