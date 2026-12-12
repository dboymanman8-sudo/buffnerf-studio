// 2D overlays in the reference style: one counter panel, small pinned tags, speech bubbles, zoom bubbles.
import React from 'react';
import {spring, useCurrentFrame, useVideoConfig} from 'remotion';

const F = 'Mont, sans-serif';
const pop = (f: number, fps: number, d = 0) => spring({frame: f - d, fps, config: {damping: 13, stiffness: 180}});

/** The one number the whole episode counts toward. */
export const CounterPanel: React.FC<{label: string; value: string; label2?: string; value2?: string; progress: number; icon?: string; accent?: string}> = ({label, value, label2, value2, progress, icon = '▲', accent = '#47E1D0'}) => (
  <div style={{position: 'absolute', right: 34, top: 28, background: 'rgba(16,18,34,0.78)', border: '1.5px solid rgba(255,255,255,0.14)', borderRadius: 14, padding: '10px 16px 12px', fontFamily: F, color: '#fff', minWidth: 250, boxShadow: '0 6px 20px rgba(0,0,0,0.25)'}}>
    <div style={{display: 'flex', alignItems: 'center', gap: 14}}>
      <div style={{width: 34, height: 34, borderRadius: 17, background: accent, color: '#101222', fontWeight: 900, fontSize: 18, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>{icon}</div>
      <div>
        <div style={{fontSize: 12, fontWeight: 700, letterSpacing: 2, opacity: 0.7}}>{label}</div>
        <div style={{fontSize: 34, fontWeight: 900, lineHeight: 1}}>{value}</div>
      </div>
      {label2 && (
        <>
          <div style={{width: 1.5, height: 38, background: 'rgba(255,255,255,0.18)'}} />
          <div>
            <div style={{fontSize: 12, fontWeight: 700, letterSpacing: 2, opacity: 0.7}}>{label2}</div>
            <div style={{fontSize: 26, fontWeight: 800, lineHeight: 1.1, color: accent}}>{value2}</div>
          </div>
        </>
      )}
    </div>
    <div style={{marginTop: 10, height: 6, borderRadius: 3, background: 'rgba(255,255,255,0.12)'}}>
      <div style={{width: `${Math.max(2, Math.min(100, progress * 100))}%`, height: '100%', borderRadius: 3, background: accent}} />
    </div>
  </div>
);

/** A small label pinned to something in the scene (x, y in % of the frame). */
export const Tag: React.FC<{x: number; y: number; text: string; color?: string; f0?: number}> = ({x, y, text, color = '#47E1D0', f0 = 0}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const p = pop(f, fps, f0);
  return (
    <div style={{position: 'absolute', left: `${x}%`, top: `${y}%`, transform: `translate(-6px, -50%) scale(${p})`, transformOrigin: 'left center', display: 'flex', alignItems: 'center', gap: 8, background: '#fff', borderRadius: 999, padding: '6px 16px 6px 10px', fontFamily: F, fontWeight: 800, fontSize: 24, color: '#16181f', boxShadow: '0 3px 10px rgba(0,0,0,0.18)', whiteSpace: 'nowrap'}}>
      <span style={{width: 12, height: 12, borderRadius: 6, background: color}} />
      {text}
    </div>
  );
};

/** Speech or thought bubble near a character (x, y = where the tail points). */
export const Bubble: React.FC<{x: number; y: number; text: string; thought?: boolean; f0?: number; side?: 'left' | 'right'}> = ({x, y, text, thought, f0 = 0, side = 'right'}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const p = pop(f, fps, f0);
  const dx = side === 'right' ? 18 : -18;
  return (
    <div style={{position: 'absolute', left: `${x}%`, top: `${y}%`, transform: `translate(${side === 'right' ? '0' : '-100%'}, -100%) translate(${dx}px, -14px) scale(${p})`, transformOrigin: side === 'right' ? 'left bottom' : 'right bottom'}}>
      <div style={{background: '#fff', borderRadius: thought ? 40 : 16, padding: '10px 18px', fontFamily: F, fontWeight: 700, fontSize: 24, color: '#16181f', boxShadow: '0 4px 14px rgba(0,0,0,0.2)', maxWidth: 360}}>{text}</div>
      {thought ? (
        <>
          <div style={{position: 'absolute', [side === 'right' ? 'left' : 'right']: 6, bottom: -14, width: 12, height: 12, borderRadius: 6, background: '#fff'}} />
          <div style={{position: 'absolute', [side === 'right' ? 'left' : 'right']: -4, bottom: -26, width: 7, height: 7, borderRadius: 4, background: '#fff'}} />
        </>
      ) : (
        <div style={{position: 'absolute', [side === 'right' ? 'left' : 'right']: 14, bottom: -12, width: 0, height: 0, borderLeft: '10px solid transparent', borderRight: '10px solid transparent', borderTop: '14px solid #fff'}} />
      )}
    </div>
  );
};

/** A magnifier bubble that zooms into something (an illustration), with a line back to where it comes from. */
export const ZoomBubble: React.FC<{x: number; y: number; r: number; from: [number, number]; label?: string; children: React.ReactNode; f0?: number; ring?: string}> = ({x, y, r, from, label, children, f0 = 0, ring = '#ffffff'}) => {
  const f = useCurrentFrame();
  const {fps, width, height} = useVideoConfig();
  const p = pop(f, fps, f0);
  const cx = (x / 100) * width, cy = (y / 100) * height;
  const fx = (from[0] / 100) * width, fy = (from[1] / 100) * height;
  return (
    <>
      <svg width={width} height={height} style={{position: 'absolute', inset: 0}}>
        <line x1={fx} y1={fy} x2={fx + (cx - fx) * p} y2={fy + (cy - fy) * p} stroke="#fff" strokeWidth={3} strokeDasharray="8 7" opacity={0.9} />
        <circle cx={fx} cy={fy} r={7} fill="#fff" />
      </svg>
      <div style={{position: 'absolute', left: cx - r, top: cy - r, width: r * 2, height: r * 2, borderRadius: r, overflow: 'hidden', border: `7px solid ${ring}`, boxShadow: '0 10px 30px rgba(0,0,0,0.35)', transform: `scale(${p})`, background: '#1c2033'}}>{children}</div>
      {label && (
        <div style={{position: 'absolute', left: cx, top: cy - r - 18, transform: `translate(-50%, -100%) scale(${p})`, background: '#fff', borderRadius: 999, padding: '4px 14px', fontFamily: F, fontWeight: 800, fontSize: 18, color: '#16181f', whiteSpace: 'nowrap'}}>{label}</div>
      )}
    </>
  );
};

/** A phone sliding up with an app notification (the Skill Store style gadget). */
export const PhoneCard: React.FC<{title: string; body: string; button?: string; app?: string; x?: number; f0?: number; press?: number; typing?: boolean}> = ({title, body, button, app = 'SKILL STORE', x = 74, f0 = 0, press, typing}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const k = pop(f, fps, f0);
  const pressed = press !== undefined && f >= f0 + press;
  const pk = press !== undefined ? spring({frame: f - f0 - press, fps, config: {damping: 10, stiffness: 300}}) : 0;
  return (
    <div style={{position: 'absolute', left: `${x}%`, top: '50%', transform: `translate(-50%, ${-50 + (1 - k) * 80}%) rotate(${(1 - k) * 6 - 2}deg)`, opacity: Math.min(1, k * 1.5)}}>
      <div style={{width: 320, height: 600, borderRadius: 46, background: '#16182a', padding: 14, boxShadow: '0 20px 50px rgba(0,0,0,0.35)'}}>
        <div style={{width: '100%', height: '100%', borderRadius: 34, background: 'linear-gradient(180deg,#2b2f6b,#1b1d3d)', position: 'relative', overflow: 'hidden', fontFamily: F}}>
          <div style={{position: 'absolute', top: 12, left: '50%', transform: 'translateX(-50%)', width: 90, height: 24, borderRadius: 12, background: '#0c0d18'}} />
          <div style={{position: 'absolute', top: 70, left: 0, right: 0, textAlign: 'center', color: '#fff', fontSize: 58, fontWeight: 800, opacity: 0.9}}>11:58</div>
          <div style={{position: 'absolute', top: 210, left: 14, right: 14, background: 'rgba(255,255,255,0.95)', borderRadius: 22, padding: '16px 16px 18px', color: '#16181f'}}>
            <div style={{display: 'flex', alignItems: 'center', gap: 10, marginBottom: 10}}>
              <div style={{width: 36, height: 36, borderRadius: 10, background: '#3DDC84', color: '#fff', fontWeight: 900, fontSize: 22, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>▲</div>
              <div style={{fontSize: 14, fontWeight: 800, letterSpacing: 1.5, opacity: 0.6}}>{app}</div>
            </div>
            <div style={{fontSize: 22, fontWeight: 900, lineHeight: 1.15}}>{title}</div>
            <div style={{fontSize: typing ? 26 : 17, fontWeight: typing ? 900 : 600, lineHeight: 1.3, marginTop: 6, opacity: typing ? 1 : 0.75, letterSpacing: typing ? 2 : 0}}>
              {typing ? body.slice(0, Math.max(0, Math.min(body.length, Math.floor((f - f0 - 8) / 4)))) : body}
              {typing && (f - f0) % 16 < 8 && <span style={{opacity: 0.6}}>|</span>}
            </div>
            {button && (
              <div style={{marginTop: 14, background: pressed ? '#2bb86b' : '#3DDC84', color: '#fff', borderRadius: 14, padding: '10px 0', textAlign: 'center', fontSize: 20, fontWeight: 900, transform: `scale(${pressed ? 1 - 0.08 * (1 - pk) : 1})`}}>{button}</div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export type Slot = {label: string; state: 'have' | 'new' | 'gone' | 'locked'};
/** The app's skill grid: learned skills light up green, deleted ones grey out with a red flash. */
export const SkillGrid: React.FC<{slots: Slot[]; x?: number; y?: number; f0?: number; title?: string}> = ({slots, x = 76, y = 56, f0 = 0, title = 'YOUR SKILLS'}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const k = pop(f, fps, f0);
  const ev = f - f0 - 10; // the change lands 10 frames after the panel arrives
  return (
    <div style={{position: 'absolute', left: `${x}%`, top: `${y}%`, transform: `translate(-50%,-50%) scale(${0.6 + 0.4 * k})`, opacity: Math.min(1, k * 1.5), fontFamily: F}}>
      <div style={{background: 'rgba(16,18,34,0.86)', borderRadius: 20, padding: '14px 16px 16px', border: '1.5px solid rgba(255,255,255,0.14)', boxShadow: '0 10px 30px rgba(0,0,0,0.3)'}}>
        <div style={{display: 'flex', alignItems: 'center', gap: 8, color: '#fff', fontSize: 14, fontWeight: 800, letterSpacing: 2, marginBottom: 10}}>
          <div style={{width: 20, height: 20, borderRadius: 6, background: '#3DDC84', fontSize: 12, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>▲</div>
          SKILL STORE · {title}
        </div>
        <div style={{display: 'grid', gridTemplateColumns: 'repeat(3, 150px)', gap: 8}}>
          {slots.map((s, i) => {
            const live = ev >= 0;
            const nk = s.state === 'new' && live ? spring({frame: ev, fps, config: {damping: 9, stiffness: 220}}) : 0;
            const gone = s.state === 'gone' && live;
            const flash = gone ? Math.max(0, 1 - ev / 12) : 0;
            const bg = s.state === 'new' && live ? '#3DDC84' : gone ? `rgba(255,90,95,${0.15 + flash * 0.7})` : s.state === 'locked' ? 'rgba(255,255,255,0.06)' : 'rgba(255,255,255,0.14)';
            return (
              <div key={i} style={{height: 46, borderRadius: 12, background: bg, color: gone ? 'rgba(255,255,255,0.35)' : s.state === 'locked' ? 'rgba(255,255,255,0.35)' : s.state === 'new' && live ? '#0f2a1b' : '#fff', fontSize: 15, fontWeight: 800, display: 'flex', alignItems: 'center', justifyContent: 'center', textDecoration: gone ? 'line-through' : 'none', transform: `scale(${1 + 0.12 * nk * (1 - Math.min(1, ev / 20))})`, boxShadow: s.state === 'new' && live ? '0 0 18px rgba(61,220,132,0.6)' : 'none'}}>
                {s.state === 'locked' ? '???' : s.label}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

/** The app's wheel: spins through what you have left and lands on `stop`. With `vanish`, it glitches and disappears
 *  after landing (the app deleting itself). */
export const SkillWheel: React.FC<{items: string[]; stop?: number; x?: number; y?: number; f0?: number; spin?: number; vanish?: boolean; title?: string}> = ({items, stop, x = 74, y = 52, f0 = 0, spin = 75, vanish, title = 'NEXT TO GO'}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const k = pop(f, fps, f0);
  const n = items.length, seg = 360 / n;
  const t = Math.max(0, f - f0 - 6);
  // angle: fast spin easing out; if no stop, it keeps spinning
  const target = stop === undefined ? 0 : 360 * 5 - stop * seg;
  const p = stop === undefined ? 0 : Math.min(1, t / spin);
  const ease = 1 - Math.pow(1 - p, 3);
  const ang = stop === undefined ? t * 14 : target * ease;
  const landed = stop !== undefined && p >= 1;
  const after = landed ? t - spin : 0;
  const gl = vanish && landed && after > 25 ? Math.min(1, (after - 25) / 20) : 0;
  const jit = gl > 0 ? Math.sin(f * 7.3) * 14 * gl : 0;
  const R = 230;
  const colors = ['#2a2f55', '#1f2444'];
  return (
    <div style={{position: 'absolute', left: `${x}%`, top: `${y}%`, transform: `translate(-50%,-50%) translateX(${jit}px) scale(${(0.6 + 0.4 * k) * (1 - gl * 0.3)})`, opacity: Math.min(1, k * 1.5) * (1 - gl), fontFamily: F, filter: gl > 0 ? `drop-shadow(${6 * gl}px 0 0 #FF5A5F) drop-shadow(${-6 * gl}px 0 0 #47E1D0)` : undefined}}>
      <div style={{color: '#fff', fontSize: 16, fontWeight: 900, letterSpacing: 3, textAlign: 'center', marginBottom: 10, textShadow: '0 2px 8px rgba(0,0,0,0.6)'}}>SKILL STORE · {title}</div>
      <div style={{position: 'relative', width: R * 2, height: R * 2}}>
        <svg width={R * 2} height={R * 2} viewBox={`${-R} ${-R} ${R * 2} ${R * 2}`} style={{transform: `rotate(${ang}deg)`, filter: 'drop-shadow(0 10px 24px rgba(0,0,0,0.45))'}}>
          <circle r={R - 2} fill="#141831" stroke="#fff" strokeOpacity={0.25} strokeWidth={3} />
          {items.map((it, i) => {
            const a0 = ((i * seg - 90 - seg / 2) * Math.PI) / 180, a1 = (((i + 1) * seg - 90 - seg / 2) * Math.PI) / 180;
            const hit = landed && i === stop;
            return (
              <g key={i}>
                <path d={`M0 0 L${Math.cos(a0) * (R - 6)} ${Math.sin(a0) * (R - 6)} A${R - 6} ${R - 6} 0 0 1 ${Math.cos(a1) * (R - 6)} ${Math.sin(a1) * (R - 6)} Z`} fill={hit ? '#FF5A5F' : colors[i % 2]} />
                <g transform={`rotate(${i * seg})`}>
                  <text x={0} y={-R * 0.58} fill="#fff" fontSize={n > 8 ? 17 : 20} fontWeight={900} textAnchor="middle" fontFamily="Mont, sans-serif">{it}</text>
                </g>
              </g>
            );
          })}
          <circle r={26} fill="#FFD23F" stroke="#141414" strokeWidth={5} />
        </svg>
        {landed && stop !== undefined && (
          <div style={{position: 'absolute', left: '50%', top: R * 2 + 14, transform: `translateX(-50%) scale(${spring({frame: after, fps, config: {damping: 10, stiffness: 200}})})`, background: '#FF5A5F', color: '#fff', fontSize: 26, fontWeight: 900, padding: '8px 20px', borderRadius: 14, whiteSpace: 'nowrap', border: '4px solid #141414'}}>− {items[stop]}</div>
        )}
        <svg width={40} height={40} style={{position: 'absolute', left: R - 20, top: -18}} viewBox="0 0 40 40"><path d="M20 38 L6 6 H34 Z" fill="#FF5A5F" stroke="#141414" strokeWidth={4} strokeLinejoin="round" /></svg>
      </div>
    </div>
  );
};
