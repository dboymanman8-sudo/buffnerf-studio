import React from 'react';
import {AbsoluteFill} from 'remotion';
import {useFonts, HeroFace} from './Brand';
const F = 'Mont, sans-serif';
const ink = '#141414';
const st = (w: number, c = ink): React.CSSProperties => ({WebkitTextStroke: `${w}px ${c}`, paintOrder: 'stroke fill'});
const Cell: React.FC<{bg: string; n: number; children: React.ReactNode}> = ({bg, n, children}) => (
  <div style={{width: 960, height: 540, background: bg, position: 'relative', overflow: 'hidden', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: F}}>
    <div style={{position: 'absolute', left: 22, top: 18, fontWeight: 900, fontSize: 30, color: '#fff', background: ink, borderRadius: 10, padding: '2px 14px'}}>{n}</div>
    {children}
  </div>
);
export const NameBoard: React.FC = () => {
  if (!useFonts()) return null;
  return (
    <AbsoluteFill style={{flexDirection: 'row', flexWrap: 'wrap'}}>
      <Cell bg="#1b1f3b" n={1}>
        <div style={{display: 'flex', alignItems: 'center', gap: 28}}>
          <HeroFace size={190} />
          <div>
            <div style={{fontWeight: 900, fontSize: 132, lineHeight: 0.9, color: '#47E1D0', ...st(10)}}>BUFF<span style={{fontSize: 80}}>▲</span></div>
            <div style={{fontWeight: 900, fontSize: 132, lineHeight: 0.95, color: '#FF5A5F', ...st(10)}}>NERF<span style={{fontSize: 80}}>▼</span></div>
            <div style={{fontWeight: 800, fontSize: 30, color: '#fff', marginTop: 10, letterSpacing: 2}}>EVERY BUFF HAS A NERF.</div>
          </div>
        </div>
      </Cell>
      <Cell bg="#FFD23F" n={2}>
        <svg width="900" height="540" style={{position: 'absolute'}} viewBox="0 0 900 540">
          <polygon points="450,40 520,170 690,110 600,240 800,290 600,330 680,480 500,380 420,520 380,370 190,450 290,300 90,230 300,210 230,70 390,170" fill="#FF8A3D" stroke={ink} strokeWidth="10" strokeLinejoin="round" />
        </svg>
        <div style={{position: 'relative', textAlign: 'center'}}>
          <div style={{fontWeight: 900, fontSize: 140, color: '#fff', transform: 'rotate(-4deg)', ...st(16)}}>BACKFIRED</div>
          <div style={{display: 'inline-block', fontWeight: 900, fontSize: 30, color: '#fff', background: ink, borderRadius: 10, padding: '6px 18px', marginTop: 8}}>EVERY POWER BLOWS UP IN YOUR FACE.</div>
        </div>
      </Cell>
      <Cell bg="#F6E7CF" n={3}>
        <div style={{textAlign: 'left', position: 'relative'}}>
          <div style={{fontWeight: 900, fontSize: 150, color: ink, lineHeight: 0.9, letterSpacing: -2}}>FINE<br />PRINT<span style={{color: '#FF5A5F'}}>*</span></div>
          <div style={{fontWeight: 800, fontSize: 19, color: '#6b5a44', marginTop: 16, letterSpacing: 0.5}}>*EVERY POWER COMES WITH TERMS AND CONDITIONS. READ THEM.</div>
          <div style={{position: 'absolute', right: -40, top: -50, transform: 'rotate(-14deg)', border: '7px solid #E23B3B', color: '#E23B3B', fontWeight: 900, fontSize: 44, padding: '4px 16px', borderRadius: 10}}>VOID</div>
        </div>
      </Cell>
      <Cell bg="#0d0f14" n={4}>
        <div style={{display: 'flex', alignItems: 'center', gap: 30}}>
          <svg width="200" height="200" viewBox="0 0 200 200">
            <path d="M30 140 A75 75 0 0 1 170 140" fill="none" stroke="#2a2f3a" strokeWidth="22" strokeLinecap="round" />
            <path d="M30 140 A75 75 0 0 1 135 72" fill="none" stroke="#47E1D0" strokeWidth="22" strokeLinecap="round" />
            <path d="M135 72 A75 75 0 0 1 170 140" fill="none" stroke="#FF3B5C" strokeWidth="22" strokeLinecap="round" />
            <line x1="100" y1="140" x2="160" y2="95" stroke="#fff" strokeWidth="10" strokeLinecap="round" />
            <circle cx="100" cy="140" r="14" fill="#fff" />
          </svg>
          <div>
            <div style={{fontWeight: 900, fontSize: 104, color: '#fff', lineHeight: 0.9, textShadow: '0 0 24px #47E1D0'}}>OVER</div>
            <div style={{fontWeight: 900, fontSize: 104, color: '#47E1D0', lineHeight: 0.95, textShadow: '0 0 24px #47E1D0'}}>CLOCKED</div>
            <div style={{fontWeight: 800, fontSize: 28, color: '#FF3B5C', marginTop: 10, letterSpacing: 2}}>MAXED OUT. MELTING DOWN.</div>
          </div>
        </div>
      </Cell>
    </AbsoluteFill>
  );
};
