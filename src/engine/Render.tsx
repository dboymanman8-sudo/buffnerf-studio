import React from 'react';
import {AbsoluteFill, CalculateMetadataFunction, Sequence, interpolate, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {useThree} from '@react-three/fiber';
import {Character, Look, Mood} from '../rig/Character';
import {Chair} from '../set/Cafe';
import {useFonts} from '../brand/Brand';
import {SeriesCard, Mark} from '../brand/BuffNerf';
import {BN, SERIES} from '../brand/mark';
import {Caption, IntroCard, KWord, Location, NumberCard, Prompt, TitleCard} from '../overlays';
import {SETS} from './sets';
import {CamMove, TShot, Timeline, V3, atFrame, castPos, resolve, spineAt} from './resolve';
import type {CardShot, CastRef, Episode, SceneShot, Timing, Word} from './schema';

export const HERO: Look = {shirt: '#FFD23F', hoodie: true, pants: '#2b2f45', tuft: true, sparkle: true, chestLogo: true, shoes: '#FF5A5F'};
const NPC: Look[] = [
  {shirt: '#5b7cfa'}, {shirt: '#ff8a3d', buns: '#2a1a12'}, {shirt: '#9b59d0', cap: '#222222'}, {shirt: '#e84a3c'},
  {shirt: '#26b5a8', glasses: true}, {shirt: '#f2f2f2', cap: '#2f6fe4'}, {shirt: '#ffcf4a', buns: '#8a5a3c'}, {shirt: '#7a8794', glasses: true},
  {shirt: '#3fae6a', cap: '#e84a3c'}, {shirt: '#ff5c8a'}, {shirt: '#2b2f45', glasses: true}, {shirt: '#c9925f', buns: '#3b2416'},
];
const COLORS: Record<string, string> = {yellow: '#ffd23f', pink: '#ff4fa3', mint: '#47e1d0', coral: '#ff5a5f', white: '#ffffff', violet: '#a78bfa', orange: '#ff8a3d'};
const estWords = (text: string) => {
  const w = text.split(/\s+/).filter(Boolean);
  const d = Math.max(1.2, w.length / 2.6);
  return w.map((x, i) => ({w: x, s: (i / w.length) * d, e: ((i + 1) / w.length) * d}));
};
const hash = (s: string) => [...s].reduce((a, c) => (a * 31 + c.charCodeAt(0)) % 997, 7);
const lerp3 = (a: V3, b: V3, t: number) => a.map((v, i) => v + (b[i] - v) * t) as V3;

export type EpisodeProps = {episode: Episode; timing?: Timing};

export const calcMeta: CalculateMetadataFunction<EpisodeProps> = ({props}) => {
  const tl = resolve(props.episode, props.timing);
  return {durationInFrames: tl.total, width: tl.width, height: tl.height, fps: tl.fps};
};

const Cam: React.FC<{cam: CamMove; t: number; aspect: number}> = ({cam, t, aspect}) => {
  const {camera} = useThree() as any;
  const e = t * t * (3 - 2 * t);
  camera.fov = cam.fov;
  camera.aspect = aspect;
  camera.position.set(...lerp3(cam.from.pos, cam.to.pos, e));
  camera.lookAt(...lerp3(cam.from.target, cam.to.target, e));
  camera.updateProjectionMatrix();
  return null;
};

const Scene: React.FC<{ts: TShot; ep: Episode; tl: Timeline; timing?: Timing}> = ({ts, ep, tl, timing}) => {
  const f = useCurrentFrame();
  const {width, height} = useVideoConfig();
  const shot = ts.shot as SceneShot;
  const set = SETS[shot.set];
  const line = ep.lines[ts.lineIdx];
  const lf = ts.start - ts.lineStart + f; // frame within the line
  const g = ts.start + f;
  const tm = Math.min(1, f / Math.max(1, ts.dur));
  const camPos = lerp3(ts.cam!.from.pos, ts.cam!.to.pos, tm);
  const ws = timing?.lines?.[String(line.n)]?.words ?? estWords(line.text);
  const at = (a: any, d = 0) => atFrame(a, line, ws, ts.lineDur, d);
  const castWorld = (c: CastRef) => {
    let {x, z, face} = castPos(c, shot.set);
    if (c.walkTo) {
      const dest = typeof c.walkTo === 'string' ? set.marks[c.walkTo]?.pos ?? [x, z] : c.walkTo;
      const k = interpolate(f, [0, Math.max(10, ts.dur * 0.75)], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
      const nx = x + (dest[0] - x) * k;
      const nz = z + (dest[1] - z) * k;
      const walking = k > 0 && k < 1;
      const heading = Math.atan2(dest[0] - x, dest[1] - z);
      return {x: nx, z: nz, face: walking ? heading : face, walking};
    }
    return {x, z, face, walking: false};
  };
  const subj = shot.subject ? shot.cast.find((c) => c.id === shot.subject) : undefined;
  // Hide extras that would block the camera: too close to the lens, or standing on the line to what we're looking at.
  const look = lerp3(ts.cam!.from.target, ts.cam!.to.target, tm);
  const blocks = (x: number, z: number) => {
    const dc = Math.hypot(x - camPos[0], z - camPos[2]);
    if (dc < 2.6) return true;
    const vx = look[0] - camPos[0], vz = look[2] - camPos[2];
    const L2 = vx * vx + vz * vz || 1;
    const k = ((x - camPos[0]) * vx + (z - camPos[2]) * vz) / L2;
    if (k <= 0 || k >= 1) return false;
    const px = camPos[0] + vx * k, pz = camPos[2] + vz * k;
    return Math.hypot(x - px, z - pz) < 0.75;
  };
  const lookId = shot.crowd ? shot.crowd.lookAt : undefined;
  const lookTarget = lookId ? shot.cast.find((c) => c.id === lookId) : undefined;
  const lookPos = lookTarget ? castWorld(lookTarget) : undefined;
  return (
    <ThreeCanvas width={width} height={height} style={{background: set.bg}} gl={{antialias: true}}>
      <Cam cam={ts.cam!} t={tm} aspect={width / height} />
      <ambientLight intensity={1.25} />
      <hemisphereLight args={['#fff7ea', '#c9b49a', 0.7]} />
      <directionalLight position={[4, 8, 6]} intensity={1.6} />
      <set.Component />
      {shot.crowd !== false &&
        set.seats.map((s, i) => {
          if (blocks(s.pos[0], s.pos[1])) return null;
          const look = NPC[(i * 5 + hash(shot.set)) % NPC.length];
          const turn = lookPos ? interpolate(f, [4, 14], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}) : 0;
          const toHero = lookPos ? Math.atan2(lookPos.x - s.pos[0], lookPos.z - s.pos[1]) : s.face;
          const crowdMood: Mood = (shot.crowd && shot.crowd.mood) || (i % 3 === 0 ? 'happy' : 'neutral');
          return (
            <group key={i}>
              {s.chair && <Chair x={s.pos[0]} z={s.pos[1]} rotY={s.face + Math.PI} color={s.chair} />}
              <Character look={look} position={[s.pos[0], 0, s.pos[1]]} rotY={s.face + (toHero - s.face) * turn} pose="sit" mood={crowdMood} t={g / 30 + i} blink={(g + i * 17) % 130 < 4} />
            </group>
          );
        })}
      {shot.cast.map((c) => {
        const w = castWorld(c);
        let rotY = w.face;
        if (!w.walking && c.face !== undefined) {
          if (typeof c.face === 'number') rotY = c.face;
          else if (c.face === 'camera') rotY = Math.atan2(camPos[0] - w.x, camPos[2] - w.z);
          else {
            const o = shot.cast.find((x) => x.id === c.face);
            if (o) {
              const ow = castWorld(o);
              rotY = Math.atan2(ow.x - w.x, ow.z - w.z);
            }
          }
        }
        let mood: Mood = c.mood ?? 'neutral';
        for (const [a, m] of c.moods ?? []) if (lf >= at(a)) mood = m;
        const scale = c.scaleSpine ? spineAt(tl, c.scaleSpine, g).value / (c.scaleBase ?? 1) : 1;
        const look = c.id === 'you' ? HERO : ep.cast[c.id]?.look ?? NPC[hash(c.id) % NPC.length];
        return (
          <Character
            key={c.id}
            look={look}
            position={[w.x, 0, w.z]}
            rotY={rotY}
            pose={w.walking ? 'walk' : c.pose ?? 'stand'}
            mood={mood}
            gaze={c.gaze ?? [0, 0]}
            prop={c.prop ?? null}
            scale={scale}
            t={g / 30}
            blink={(g + hash(c.id) * 5) % 110 < 4 && mood !== 'shocked'}
          />
        );
      })}
    </ThreeCanvas>
  );
};

const ChapterCard: React.FC<{n: number; title: string; series: keyof typeof SERIES}> = ({n, title, series}) => {
  const f = useCurrentFrame();
  const {fps, width} = useVideoConfig();
  const a = spring({frame: f, fps, config: {damping: 12}});
  const b = spring({frame: f - 6, fps, config: {damping: 13}});
  const s = width / 1920;
  return (
    <AbsoluteFill style={{background: BN.navy, alignItems: 'center', justifyContent: 'center', fontFamily: 'Mont, sans-serif'}}>
      <div style={{fontWeight: 900, fontSize: Math.max(46, 54 * s), color: SERIES[series].color, letterSpacing: 6, transform: `scale(${a})`}}>CHAPTER {n}</div>
      <div style={{fontWeight: 900, fontSize: Math.max(84, 130 * s), color: '#fff', textAlign: 'center', padding: '0 60px', lineHeight: 1.02, transform: `translateY(${(1 - b) * 60}px)`, opacity: b, WebkitTextStroke: `10px ${BN.ink}`, paintOrder: 'stroke fill'}}>{title}</div>
    </AbsoluteFill>
  );
};

const StampCard: React.FC<{text: string; sub?: string; bg?: string}> = ({text, sub, bg}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const p = spring({frame: f - 6, fps, config: {damping: 8, stiffness: 220}});
  return (
    <AbsoluteFill style={{background: bg ?? BN.navy, alignItems: 'center', justifyContent: 'center', fontFamily: 'Mont, sans-serif'}}>
      <div style={{transform: `scale(${2 - p}) rotate(-6deg)`, opacity: p, border: `10px solid ${BN.coral}`, color: BN.coral, fontWeight: 900, fontSize: 120, padding: '10px 40px', borderRadius: 18, textAlign: 'center', maxWidth: '85%'}}>{text}</div>
      {sub && <div style={{marginTop: 40, fontWeight: 800, fontSize: 44, color: '#fff', textAlign: 'center', padding: '0 60px'}}>{sub}</div>}
    </AbsoluteFill>
  );
};

const ChoiceCard2: React.FC<{a: [string, string]; b: [string, string]; poll?: boolean; series: keyof typeof SERIES}> = ({a, b, poll, series}) => {
  const f = useCurrentFrame();
  const {fps, width, height} = useVideoConfig();
  const vertical = height > width;
  const p = (d: number) => spring({frame: f - d, fps, config: {damping: 12}});
  const opt = (letter: string, o: [string, string], color: string, d: number, tilt: number) => (
    <div style={{width: vertical ? 860 : 680, background: '#fff', border: `8px solid ${BN.ink}`, borderRadius: 26, padding: 32, transform: `scale(${p(d)}) rotate(${tilt}deg)`, boxShadow: `0 14px 0 ${color}`, display: 'flex', gap: 24, alignItems: 'center'}}>
      <div style={{flex: '0 0 auto', width: 110, height: 110, borderRadius: 24, background: color, border: `6px solid ${BN.ink}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 900, fontSize: 80, color: BN.ink}}>{letter}</div>
      <div>
        <div style={{fontWeight: 900, fontSize: 56, color: BN.ink, lineHeight: 1.05}}>{o[0]}</div>
        <div style={{fontWeight: 800, fontSize: 30, color: '#555', marginTop: 10}}>{o[1]}</div>
      </div>
    </div>
  );
  return (
    <AbsoluteFill style={{background: SERIES[series].color, alignItems: 'center', justifyContent: 'center', fontFamily: 'Mont, sans-serif'}}>
      <div style={{fontWeight: 900, fontSize: 90, color: '#fff', marginBottom: 50, transform: `scale(${p(0)})`, WebkitTextStroke: `10px ${BN.ink}`, paintOrder: 'stroke fill'}}>{poll ? 'YOU DECIDE' : 'THE CHOICE'}</div>
      <div style={{display: 'flex', flexDirection: vertical ? 'column' : 'row', gap: 40, alignItems: 'center'}}>
        {opt('A', a, BN.mint, 10, -2)}
        {opt('B', b, BN.coral, 22, 2)}
      </div>
      {poll && <div style={{marginTop: 60, transform: `scale(${p(34)})`, fontWeight: 900, fontSize: 64, color: BN.ink, background: BN.yellow, border: `7px solid ${BN.ink}`, borderRadius: 20, padding: '10px 36px'}}>COMMENT “A” OR “B” ↓</div>}
    </AbsoluteFill>
  );
};

const Card: React.FC<{shot: CardShot; ep: Episode}> = ({shot, ep}) => {
  switch (shot.kind) {
    case 'title':
      return <TitleCard lines={shot.lines} stamp={shot.stamp ?? ''} />;
    case 'number':
      return <NumberCard label={shot.label} from={shot.from} to={shot.to} unit={shot.unit ?? ''} sub={shot.sub} bg={shot.bg ?? '#1f4d3a'} />;
    case 'stamp':
      return <StampCard text={shot.text} sub={shot.sub} bg={shot.bg} />;
    case 'chapter':
      return <ChapterCard n={shot.n} title={shot.title} series={ep.series} />;
    case 'series':
      return <SeriesCard k={ep.series} title={ep.title.toUpperCase()} ep={ep.id.toUpperCase()} />;
    case 'choice':
      return <ChoiceCard2 a={shot.a} b={shot.b} poll={shot.poll} series={ep.series} />;
  }
};

const HUD: React.FC<{ep: Episode; tl: Timeline}> = ({ep, tl}) => {
  const g = useCurrentFrame();
  const {width, height} = useVideoConfig();
  const vertical = height > width;
  const top = vertical ? 150 : 30;
  const pills = (side: 'left' | 'right') =>
    ep.spine
      .filter((s) => s.side === side)
      .map((s) => {
        const {value, flash} = spineAt(tl, s.key, g);
        const warn = (s.warnBelow !== undefined && value < s.warnBelow) || (s.warnAbove !== undefined && value > s.warnAbove);
        const num = value.toLocaleString('en-US', {maximumFractionDigits: s.decimals ?? 0, minimumFractionDigits: s.decimals ?? 0});
        const shown = s.unit === '$' ? `$${num}` : `${num}${s.unit ? (s.unit === '%' ? '%' : ' ' + s.unit) : ''}`;
        return (
          <div key={s.key} style={{transform: `scale(${1 + flash * 0.25})`, transformOrigin: side === 'left' ? 'left top' : 'right top', fontFamily: 'Mont, sans-serif', fontWeight: 800, fontSize: vertical ? 34 : 28, color: '#fff', background: BN.ink, padding: '8px 18px', borderRadius: 10, marginBottom: 10, whiteSpace: 'nowrap'}}>
            {s.label} <span style={{color: warn ? '#ff4b4b' : BN.mint}}>{shown}</span>
          </div>
        );
      });
  return (
    <AbsoluteFill style={{pointerEvents: 'none'}}>
      <div style={{position: 'absolute', left: 36, top, display: 'flex', flexDirection: 'column', alignItems: 'flex-start'}}>{pills('left')}</div>
      <div style={{position: 'absolute', right: 36, top, display: 'flex', flexDirection: 'column', alignItems: 'flex-end'}}>{pills('right')}</div>
    </AbsoluteFill>
  );
};

const Bug: React.FC = () => {
  const {width, height} = useVideoConfig();
  if (height > width) return null;
  return (
    <div style={{position: 'absolute', right: 30, bottom: 26, opacity: 0.85, width: 70, height: 70, borderRadius: 35, background: BN.navy, border: `4px solid ${BN.ink}`, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
      <Mark size={46} />
    </div>
  );
};

const ShotOverlay: React.FC<{ts: TShot; ep: Episode; timing?: Timing}> = ({ts, ep, timing}) => {
  const shot = ts.shot as SceneShot;
  const line = ep.lines[ts.lineIdx];
  const ws = timing?.lines?.[String(line.n)]?.words ?? estWords(line.text);
  const off = ts.start - ts.lineStart; // words are timed from line start; this Sequence starts at the shot
  const {width, height} = useVideoConfig();
  const vertical = height > width;
  return (
    <>
      {shot.intro && <IntroCard f={8} {...shot.intro} />}
      {shot.location && <Location text={shot.location} top={vertical ? 270 : 92} />}
      {(shot.words ?? []).map((w: Word, i) => {
        const f = atFrame(w.at, line, ws, ts.lineDur) - off;
        return <KWord key={i} f={Math.max(0, f)} text={w.text} x={w.x ?? 70} y={w.y ?? 30} color={COLORS[w.color ?? 'yellow']} rot={w.rot ?? (i % 2 ? 5 : -5)} size={w.size} />;
      })}
      {shot.prompt && <Prompt text={shot.prompt} />}
    </>
  );
};

export const EpisodeVideo: React.FC<EpisodeProps> = ({episode, timing}) => {
  const ready = useFonts();
  const tl = React.useMemo(() => resolve(episode, timing), [episode, timing]);
  if (!ready) return null;
  return (
    <AbsoluteFill style={{background: '#000'}}>
      {tl.shots.map((ts, i) => (
        <Sequence key={i} from={ts.start} durationInFrames={ts.dur}>
          {ts.shot.kind === 'scene' ? (
            <AbsoluteFill>
              <Scene ts={ts} ep={episode} tl={tl} timing={timing} />
              <ShotOverlay ts={ts} ep={episode} timing={timing} />
            </AbsoluteFill>
          ) : (
            <Card shot={ts.shot} ep={episode} />
          )}
        </Sequence>
      ))}
      {episode.captions !== false &&
        tl.lines.map((l, i) => (
          <Sequence key={`c${i}`} from={l.start} durationInFrames={l.dur}>
            <Caption text={l.voice === 'narrator' ? l.text : `“${l.text}”`} />
          </Sequence>
        ))}
      <HUD ep={episode} tl={tl} />
      <Bug />
    </AbsoluteFill>
  );
};
