import React from 'react';
import {AbsoluteFill, CalculateMetadataFunction, Sequence, interpolate, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {useThree} from '@react-three/fiber';
import {RIG, Character, HAIR, Hair, Look, Mood, SKIN} from '../rig/Character';
import {Chair} from '../set/Cafe';
import {useFonts} from '../brand/Brand';
import {SeriesCard, Mark} from '../brand/BuffNerf';
import {BN, SERIES} from '../brand/mark';
import {Caption, IntroCard, KWord, Location, NumberCard, Prompt, TitleCard} from '../overlays';
import {MoodLights} from '../look/kit';
import {CounterPanel, Tag, Bubble, ZoomBubble, PhoneCard, SkillGrid, SkillWheel} from '../look/ui';
import {ART} from '../look/art';
import {PROPS} from '../look/props';
import {SETS} from './sets';
import {CamMove, TShot, Timeline, V3, atFrame, castPos, resolve, spineAt} from './resolve';
import type {CardShot, CastRef, Episode, SceneShot, Timing, Word} from './schema';

export const HERO: Look = {shirt: '#FFD23F', hoodie: true, pants: '#34406a', tuft: true, sparkle: true, chestLogo: true, shoes: '#FF5A5F'};
// Background extras: a deterministic, varied crowd (skin tone, hair, clothes, accessories)
const SHIRTS = ['#5b7cfa', '#ff8a3d', '#9b59d0', '#e84a3c', '#26b5a8', '#f2f2f2', '#3fae6a', '#ff5c8a', '#2b2f45', '#c9925f', '#2f6fe4', '#7a8794', '#ffcf4a', '#1f8a4c'];
const STYLES: Hair[] = ['short', 'long', 'curly', 'buzz', 'ponytail', 'afro', 'bun', 'side', 'bald', 'buns', 'spiky', 'long'];
export const npcLook = (i: number): Look => {
  const r = (k: number) => ((i + 1) * 2654435761 * (k + 3)) % 9973;
  const hair = STYLES[r(1) % STYLES.length];
  return {
    shirt: SHIRTS[r(2) % SHIRTS.length],
    pants: ['#2b2f45', '#46506b', '#3a3f4b', '#5a3018', '#1b1b24'][r(3) % 5],
    skin: SKIN[r(4) % SKIN.length],
    hair,
    hairColor: HAIR[r(5) % (hair === 'bald' ? 1 : 6)],
    glasses: r(6) % 5 === 0,
    beard: hair !== 'long' && hair !== 'ponytail' && hair !== 'buns' && r(7) % 6 === 0,
    cap: r(8) % 9 === 0 ? SHIRTS[r(9) % SHIRTS.length] : undefined,
  };
};
const NPC: Look[] = Array.from({length: 24}, (_, i) => npcLook(i));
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
  const ease = (k: number) => (k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2);
  const moveK = (m: {at?: any; dur?: number} | undefined) => {
    if (!m) return 0;
    const a0 = m.at !== undefined ? at(m.at) - (ts.start - ts.lineStart) : 0;
    return ease(interpolate(f, [a0, a0 + (m.dur ?? Math.max(12, ts.dur - a0 - 6))], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}));
  };
  const propXZ = (pr: any): [number, number, number] => {
    const k = moveK(pr.move);
    const to = pr.move?.to ?? pr.pos;
    return [pr.pos[0] + (to[0] - pr.pos[0]) * k, pr.y ?? 0, pr.pos[1] + (to[1] - pr.pos[1]) * k];
  };
  const propFace = (pr: any) => {
    const k = moveK(pr.move);
    const f0 = pr.face ?? 0;
    return pr.move?.face !== undefined ? f0 + (pr.move.face - f0) * k : f0;
  };
  /** Body actions: returns world offset, extra lift, pitch (rx) and roll for a cast member at this frame. */
  const actState = (c: CastRef) => {
    const a = c.act;
    const out = {dx: 0, dy: c.y ?? 0, dz: 0, rx: 0, rz: 0, pose: undefined as undefined | string};
    if (!a) return out;
    const a0 = a.at !== undefined ? at(a.at) - (ts.start - ts.lineStart) : 0;
    const rel = f - a0;
    if (a.type === 'backflip' || a.type === 'hop') {
      const d = a.dur ?? (a.type === 'backflip' ? 24 : 14);
      const k = Math.min(1, Math.max(0, rel / d));
      if (rel >= 0 && rel <= d) {
        out.dy += Math.sin(k * Math.PI) * (a.type === 'backflip' ? 1.0 : 0.3);
        if (a.type === 'backflip') { out.rx = -Math.PI * 2 * ease(k); out.pose = 'armsUp'; }
      }
      if (rel < 0 && rel > -6 && a.type === 'backflip') out.dy -= Math.sin(((rel + 6) / 6) * Math.PI) * 0.12; // crouch before the jump
    } else if (a.type === 'sink') {
      const d = a.dur ?? Math.max(20, ts.dur - a0);
      const k = Math.min(1, Math.max(0, rel / d));
      out.dy = (a.y0 ?? 2.6) + ((a.y1 ?? 0.35) - (a.y0 ?? 2.6)) * (1 - Math.pow(1 - k, 2));
      out.rx = Math.sin(f / 9) * 0.12; out.rz = Math.sin(f / 13) * 0.15; out.pose = 'armsUp';
    } else if (a.type === 'swimIn' && a.from) {
      const d = a.dur ?? Math.max(16, (ts.dur - a0) * 0.7);
      const k = ease(Math.min(1, Math.max(0, rel / d)));
      const p = castPos(c, shot.set);
      out.dx = (a.from[0] - p.x) * (1 - k); out.dy = (c.y ?? 0) + a.from[1] * (1 - k); out.dz = (a.from[2] - p.z) * (1 - k);
      out.rx = k < 1 ? 1.2 * (1 - k * k) : 0; out.pose = k < 1 ? 'armsUp' : undefined;
    } else if (a.type === 'shake') {
      if (rel >= 0) { out.dx = Math.sin(f * 2.9) * 0.012; out.rz = Math.sin(f * 3.7) * 0.03; }
    } else if (a.type === 'slide' && a.to) {
      const k = moveK({at: a.at, dur: a.dur});
      const p = castPos(c, shot.set);
      out.dx = (a.to[0] - p.x) * k; out.dz = (a.to[1] - p.z) * k;
    }
    return out;
  };
  const subj = shot.subject ? shot.cast.find((c) => c.id === shot.subject) : undefined;
  // Hide extras that would block the camera: too close to the lens, or standing on the line to what we're looking at.
  const look = lerp3(ts.cam!.from.target, ts.cam!.to.target, tm);
  // Decided once per shot from the camera's start AND end positions, so an extra never pops in or out mid-shot.
  const blocksFrom = (cp: V3, lk: V3, x: number, z: number) => {
    const dc = Math.hypot(x - cp[0], z - cp[2]);
    if (dc < 2.6) return true;
    const vx = lk[0] - cp[0], vz = lk[2] - cp[2];
    const L2 = vx * vx + vz * vz || 1;
    const k = ((x - cp[0]) * vx + (z - cp[2]) * vz) / L2;
    if (k <= 0 || k >= 1) return false;
    const px = cp[0] + vx * k, pz = cp[2] + vz * k;
    return Math.hypot(x - px, z - pz) < 0.75;
  };
  const blocks = (x: number, z: number) => blocksFrom(ts.cam!.from.pos, ts.cam!.from.target, x, z) || blocksFrom(ts.cam!.to.pos, ts.cam!.to.target, x, z);
  const lookId = shot.crowd ? shot.crowd.lookAt : undefined;
  const lookTarget = lookId ? shot.cast.find((c) => c.id === lookId) : undefined;
  const lookPos = lookTarget ? castWorld(lookTarget) : undefined;
  return (
    <ThreeCanvas width={width} height={height} style={{background: set.bg, filter: RIG.soft ? 'saturate(0.9) contrast(0.9) brightness(1.05)' : 'saturate(1.08) contrast(1.05)'}} gl={{antialias: true}} shadows>
      <Cam cam={ts.cam!} t={tm} aspect={width / height} />
      {set.mood ? (
        <>
          <MoodLights mood={set.mood} sun={set.sun} />
          {RIG.soft && <ambientLight intensity={set.mood === 'night' ? 0.45 : 0.55} color={set.mood === 'night' ? '#8a8fd8' : '#fff4e8'} />}
          {set.fog && <fog attach="fog" args={set.fog} />}
        </>
      ) : (
        <>
          <ambientLight intensity={0.55} />
          <hemisphereLight args={['#e6eeff', '#c7a27e', 1.15]} />
          <directionalLight position={[5, 10, 7]} intensity={2.3} color="#fff1dc" castShadow shadow-mapSize-width={2048} shadow-mapSize-height={2048} shadow-camera-left={-11} shadow-camera-right={11} shadow-camera-top={11} shadow-camera-bottom={-11} shadow-bias={-0.0004} shadow-radius={4} />
          <directionalLight position={[-6, 4, 3]} intensity={0.45} color="#bcd4ff" />
        </>
      )}
      <set.Component />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.006, -0.5]} receiveShadow>
        <planeGeometry args={[22, 18]} />
        <shadowMaterial opacity={RIG.soft ? (set.mood === 'night' ? 0.2 : 0.13) : set.mood === 'night' ? 0.35 : 0.22} />
      </mesh>
      {shot.crowd !== false &&
        set.seats.map((s, i) => {
          if (blocks(s.pos[0], s.pos[1])) return null;
          if (shot.cast.some((c) => { const w = castPos(c, shot.set); return Math.hypot(w.x - s.pos[0], w.z - s.pos[1]) < 1.45; })) return null; // never crowd a cast member
          const base = NPC[(i * 5 + hash(shot.set)) % NPC.length];
          const look = set.uniform ? {...base, shirt: set.uniform, pants: set.uniform, cap: undefined} : base;
          const turn = lookPos ? interpolate(f, [4, 14], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}) : 0;
          const toHero = lookPos ? Math.atan2(lookPos.x - s.pos[0], lookPos.z - s.pos[1]) : s.face;
          const crowdMood: Mood = (shot.crowd && shot.crowd.mood) || (i % 3 === 0 ? 'happy' : 'neutral');
          return (
            <group key={i}>
              {s.chair && <Chair x={s.pos[0]} z={s.pos[1]} rotY={s.face + Math.PI} color={s.chair} />}
              <Character look={look} position={[s.pos[0], 0, s.pos[1]]} rotY={s.face + (toHero - s.face) * turn} pose={s.stand ? 'stand' : 'sit'} mood={crowdMood} t={g / 30 + i} blink={(g + i * 17) % 130 < 4} />
            </group>
          );
        })}
      {(shot.props ?? []).map((pr, i) => {
        const P = PROPS[pr.kind];
        if (!P) return null;
        return (
          <group key={`p${i}`} position={propXZ(pr)} rotation={[0, propFace(pr), 0]} scale={pr.scale ?? 1}>
            <P pose={pr.pose} text={pr.text} t={g / 30} k={tm} />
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
        if (c.walkTo && !w.walking) {
          // ease from the walking heading into the final facing over ~10 frames instead of snapping
          const arrive = Math.max(10, ts.dur * 0.75);
          const k2 = interpolate(f, [arrive, arrive + 10], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
          const p0 = castPos(c, shot.set);
          const dest = typeof c.walkTo === 'string' ? set.marks[c.walkTo]?.pos ?? [p0.x, p0.z] : c.walkTo;
          const heading = Math.atan2(dest[0] - p0.x, dest[1] - p0.z);
          let d = rotY - heading;
          d = Math.atan2(Math.sin(d), Math.cos(d));
          rotY = heading + d * k2;
        }
        let mood: Mood = c.mood ?? 'neutral';
        for (const [a, m] of c.moods ?? []) if (lf >= at(a)) mood = m;
        const scale = (c.scaleSpine ? spineAt(tl, c.scaleSpine, g).value / (c.scaleBase ?? 1) : 1) * (ep.cast[c.id]?.scale ?? 1);
        const look = c.id === 'you' ? HERO : ep.cast[c.id]?.look ?? NPC[hash(c.id) % NPC.length];
        // Mouth flaps while this character's line is being spoken
        let talk = 0;
        if (line.voice === c.id || line.talker === c.id) {
          const w = ws.find((x: any) => lf >= 3 + x.s * 30 && lf <= 3 + x.e * 30);
          if (w) talk = 0.35 + 0.65 * Math.abs(Math.sin(lf * 0.95));
        }
        const A = actState(c);
        return (
          <group key={c.id} position={[w.x + A.dx, castPos(c, shot.set).y + A.dy, w.z + A.dz]} rotation={[0, rotY, 0]}>
          <group position={[0, 0.9, 0]} rotation={[A.rx, 0, A.rz]}><group position={[0, -0.9, 0]}>
          <Character
            look={look}
            position={[0, 0, 0]}
            rotY={0}
            pose={(A.pose as any) ?? (w.walking ? (c.pose === 'run' ? 'run' : 'walk') : c.pose === 'run' ? 'stand' : c.pose ?? 'stand')}
            mood={mood}
            gaze={c.gaze ?? [0, 0]}
            prop={c.prop ?? null}
            scale={scale}
            t={g / 30}
            blink={(g + hash(c.id) * 5) % 110 < 4 && mood !== 'shocked'}
            talk={talk}
            k={tm}
            seat={SETS[shot.set]?.marks[(w as any).mark ?? c.mark]?.seat ?? SETS[shot.set]?.marks[c.mark]?.seat}
            gesture={line.voice === c.id || line.talker === c.id ? interpolate(lf, [0, 10, ts.lineDur - 10, ts.lineDur], [0, 1, 1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}) : 0}
          />
          </group></group>
          </group>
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
  const {width, height} = useVideoConfig();
  const dark = !bg || ['#1b1f3b', '#1d2a5c', '#141414'].includes(bg.toLowerCase());
  const ink = dark ? BN.coral : '#ffffff'; // coral on a bright card disappears, so bright cards get white
  return (
    <AbsoluteFill style={{background: bg ?? BN.navy, alignItems: 'center', justifyContent: 'center', fontFamily: 'Mont, sans-serif'}}>
      <div style={{transform: `scale(${2 - p}) rotate(-6deg)`, opacity: p, border: `10px solid ${ink}`, color: ink, ...(dark ? {} : {WebkitTextStroke: `6px ${BN.ink}`, paintOrder: 'stroke fill'}), fontWeight: 900, fontSize: height > width ? 104 : 120, padding: '10px 40px', borderRadius: 18, textAlign: 'center', maxWidth: '85%'}}>{text}</div>
      {sub && <div style={{marginTop: 40, fontWeight: 800, fontSize: 44, color: '#fff', textAlign: 'center', padding: '0 60px'}}>{sub}</div>}
    </AbsoluteFill>
  );
};

// A stamp that slams onto the live scene: the story keeps moving behind it.
const StampOver: React.FC<{f0: number; text: string; sub?: string; color?: string}> = ({f0, text, sub, color = BN.coral}) => {
  const f = useCurrentFrame() - f0;
  const {fps, width, height} = useVideoConfig();
  if (f < 0) return null;
  const p = spring({frame: f, fps, config: {damping: 9, stiffness: 240}});
  const vertical = height > width;
  return (
    <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center', pointerEvents: 'none', background: `rgba(10,10,24,${0.28 * Math.min(1, f / 4)})`}}>
      <div style={{transform: `scale(${2.2 - 1.2 * p}) rotate(-6deg)`, opacity: Math.min(1, p * 1.4), background: '#fff', border: `10px solid ${BN.ink}`, boxShadow: `10px 10px 0 ${BN.ink}`, borderRadius: 18, padding: vertical ? '14px 34px' : '12px 44px', textAlign: 'center', fontFamily: 'Mont, sans-serif', maxWidth: vertical ? 900 : 1500}}>
        <div style={{fontWeight: 900, fontSize: vertical ? 92 : 104, lineHeight: 1.02, color}}>{text}</div>
        {sub && <div style={{fontWeight: 800, fontSize: vertical ? 40 : 38, color: BN.ink, marginTop: 6, letterSpacing: 2}}>{sub}</div>}
      </div>
    </AbsoluteFill>
  );
};

// Ending question: pick one of three moments from the story (no sequel bait).
const PickCard: React.FC<{title: string; options: [string, string][]}> = ({title, options}) => {
  const f = useCurrentFrame();
  const {fps, width, height} = useVideoConfig();
  const vertical = height > width;
  const cols = [BN.mint, BN.yellow, BN.coral];
  return (
    <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 40%, #2a2f6a 0%, #12142e 75%)', alignItems: 'center', justifyContent: 'center', fontFamily: 'Mont, sans-serif'}}>
      <div style={{fontWeight: 900, fontSize: vertical ? 64 : 60, color: '#fff', marginBottom: 46, textAlign: 'center', padding: '0 40px'}}>{title}</div>
      <div style={{display: 'flex', flexDirection: vertical ? 'column' : 'row', gap: 34}}>
        {options.map(([big, small], i) => {
          const p = spring({frame: f - 6 - i * 6, fps, config: {damping: 12}});
          return (
            <div key={i} style={{transform: `translateY(${(1 - p) * 60}px)`, opacity: p, width: vertical ? 760 : 400, background: '#fff', borderRadius: 22, padding: '30px 26px', textAlign: 'center', boxShadow: `0 10px 0 ${cols[i]}`}}>
              <div style={{width: 62, height: 62, borderRadius: 31, background: cols[i], margin: '0 auto 14px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 900, fontSize: 30, color: BN.ink}}>{i + 1}</div>
              <div style={{fontWeight: 900, fontSize: 40, color: BN.ink}}>{big}</div>
              <div style={{fontWeight: 700, fontSize: 24, color: '#555b70', marginTop: 6}}>{small}</div>
            </div>
          );
        })}
      </div>
      <div style={{marginTop: 50, fontWeight: 800, fontSize: 30, color: '#c9cde6'}}>TELL ME IN THE COMMENTS ↓</div>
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
      return <NumberCard label={shot.label} from={shot.from} to={shot.to} unit={shot.unit ?? ''} sub={shot.sub} bg={shot.bg ?? '#1f4d3a'} source={shot.source} />;
    case 'pick':
      return <PickCard title={shot.title} options={shot.options} />;
    case 'stamp':
      return <StampCard text={shot.text} sub={shot.sub} bg={shot.bg} />;
    case 'chapter':
      return <ChapterCard n={shot.n} title={shot.title} series={ep.series} />;
    case 'series':
      return <SeriesCard k={ep.series} title={ep.title.toUpperCase()} ep={`EPISODE ${Number((ep.id.match(/^ep(\d+)/i) ?? [0, 1])[1])}`} />;
    case 'choice':
      return <ChoiceCard2 a={shot.a} b={shot.b} poll={shot.poll} series={ep.series} />;
  }
};

const Counter: React.FC<{ep: Episode; tl: Timeline}> = ({ep, tl}) => {
  const g = useCurrentFrame();
  const c = ep.counter!;
  const v = spineAt(tl, c.key, g).value;
  const v2 = c.key2 ? spineAt(tl, c.key2, g).value : undefined;
  return <CounterPanel label={c.label} value={String(Math.round(v))} label2={c.label2} value2={v2 !== undefined ? String(Math.round(v2)) : undefined} progress={v / c.max} icon={c.icon} />;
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

// Word-by-word captions: short phrases, the spoken word lights up.
const Karaoke: React.FC<{words: {w: string; s: number; e: number}[]; speaker?: string}> = ({words, speaker}) => {
  const f = useCurrentFrame();
  const {width, height, fps} = useVideoConfig();
  const vertical = height > width;
  const t = (f - 3) / fps; // = LEAD in resolve.ts
  if (!words.length || t < -0.1) return null;
  // phrase chunks: break at punctuation or every 5 words
  const chunks: number[][] = [];
  let cur: number[] = [];
  words.forEach((w, i) => {
    cur.push(i);
    if (/[.,!?;:…—]$/.test(w.w) || cur.length >= (vertical ? 3 : 5)) {
      chunks.push(cur);
      cur = [];
    }
  });
  if (cur.length) chunks.push(cur);
  let ci = chunks.findIndex((c) => t < words[c[c.length - 1]].e + 0.15);
  if (ci < 0) ci = chunks.length - 1;
  const chunk = chunks[ci];
  const startF = 8 + words[chunk[0]].s * fps;
  const pop = spring({frame: f - startF, fps, config: {damping: 14, stiffness: 220}});
  return (
    <div style={{position: 'absolute', left: 0, right: 0, bottom: vertical ? 560 : 70, display: 'flex', flexDirection: 'column', alignItems: 'center', fontFamily: 'Mont, sans-serif'}}>
      {speaker && <div style={{fontWeight: 900, fontSize: vertical ? 34 : 28, color: BN.ink, background: BN.yellow, padding: '2px 14px', borderRadius: 8, marginBottom: 8, textTransform: 'uppercase'}}>{speaker}</div>}
      <div style={{transform: `scale(${0.85 + pop * 0.15})`, maxWidth: vertical ? 950 : 1500, display: 'flex', flexWrap: 'wrap', justifyContent: 'center', columnGap: vertical ? 22 : 18, rowGap: 4, fontWeight: 900, fontSize: vertical ? 72 : 58, lineHeight: 1.15, letterSpacing: 0.5}}>
        {chunk.map((wi) => {
          const w = words[wi];
          const on = t >= w.s - 0.03 && t <= w.e + 0.08;
          const said = t > w.e;
          return (
            <span key={wi} style={{color: on ? BN.yellow : said ? '#ffffff' : 'rgba(255,255,255,0.92)', WebkitTextStroke: `${vertical ? 12 : 10}px ${BN.ink}`, paintOrder: 'stroke fill', display: 'inline-block', marginLeft: '0.22em', marginRight: '0.22em', transform: on ? 'scale(1.12) translateY(-3px)' : 'none'}}>
              {w.w.replace(/^["“]|["”]$/g, '')}
            </span>
          );
        })}
      </div>
    </div>
  );
};

let GRAIN = '';
const grain = () => {
  if (GRAIN) return GRAIN;
  const c = document.createElement('canvas');
  c.width = c.height = 256;
  const x = c.getContext('2d')!;
  const d = x.createImageData(256, 256);
  let seed = 7;
  for (let i = 0; i < d.data.length; i += 4) {
    seed = (seed * 16807) % 2147483647;
    const v = seed % 256;
    d.data[i] = d.data[i + 1] = d.data[i + 2] = v;
    d.data[i + 3] = 255;
  }
  x.putImageData(d, 0, 0);
  GRAIN = c.toDataURL();
  return GRAIN;
};
/** The soft-style finish: dark vignette, faint warm grade and moving film grain. */
export const FilmLook: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{pointerEvents: 'none'}}>
      <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 48%, rgba(0,0,0,0) 55%, rgba(10,8,20,0.42) 100%)'}} />
      <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(255,236,210,0.05), rgba(40,30,80,0.06))', mixBlendMode: 'soft-light'}} />
      <AbsoluteFill style={{backgroundImage: `url(${grain()})`, backgroundPosition: `${(f * 73) % 256}px ${(f * 151) % 256}px`, opacity: 0.06, mixBlendMode: 'overlay'}} />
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
      {(shot.tags ?? []).map((tg, i) => <Tag key={`t${i}`} x={tg.x} y={tg.y} text={tg.text} color={tg.color} f0={tg.at !== undefined ? atFrame(tg.at, line, ws, ts.lineDur) - off : 6 + i * 6} />)}
      {shot.bubble && <Bubble x={shot.bubble.x} y={shot.bubble.y} text={shot.bubble.text} thought={shot.bubble.thought} side={shot.bubble.side} f0={shot.bubble.at !== undefined ? atFrame(shot.bubble.at, line, ws, ts.lineDur) - off : 4} />}
      {shot.zoom && (
        <ZoomBubble x={shot.zoom.x} y={shot.zoom.y} r={shot.zoom.r} from={shot.zoom.from} label={shot.zoom.label} f0={shot.zoom.at !== undefined ? atFrame(shot.zoom.at, line, ws, ts.lineDur) - off : 6}>
          {React.createElement(ART[shot.zoom.art] ?? ART.forearm)}
        </ZoomBubble>
      )}
      {shot.phone && <PhoneCard title={shot.phone.title} body={shot.phone.body} button={shot.phone.button} x={shot.phone.x} press={shot.phone.press} typing={shot.phone.typing} f0={shot.phone.at !== undefined ? atFrame(shot.phone.at, line, ws, ts.lineDur) - off : 4} />}
      {shot.wheel && <SkillWheel items={shot.wheel.items} stop={shot.wheel.stop} spin={shot.wheel.spin} vanish={shot.wheel.vanish} title={shot.wheel.title} x={shot.wheel.x} y={shot.wheel.y} f0={shot.wheel.at !== undefined ? atFrame(shot.wheel.at, line, ws, ts.lineDur) - off : 4} />}
      {shot.grid && <SkillGrid slots={shot.grid.slots} title={shot.grid.title} x={shot.grid.x} y={shot.grid.y} f0={shot.grid.at !== undefined ? atFrame(shot.grid.at, line, ws, ts.lineDur) - off : 4} />}
      {shot.stamp && <StampOver f0={shot.stamp.at !== undefined ? atFrame(shot.stamp.at, line, ws, ts.lineDur) - off : 3} text={shot.stamp.text} sub={shot.stamp.sub} color={shot.stamp.color} />}
    </>
  );
};

export const EpisodeVideo: React.FC<EpisodeProps> = ({episode, timing}) => {
  RIG.soft = episode.style === 'soft';
  RIG.clean = episode.style === 'clean' || RIG.soft;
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
              {RIG.soft && <FilmLook />}
              <ShotOverlay ts={ts} ep={episode} timing={timing} />
            </AbsoluteFill>
          ) : (
            <Card shot={ts.shot} ep={episode} />
          )}
        </Sequence>
      ))}
      <AbsoluteFill style={{pointerEvents: 'none', background: 'radial-gradient(ellipse at center, rgba(0,0,0,0) 58%, rgba(10,8,20,0.38) 100%)'}} />
      {episode.captions !== false &&
        tl.lines.map((l, i) => (
          <Sequence key={`c${i}`} from={l.start} durationInFrames={l.dur}>
            <Karaoke words={(timing?.lines?.[String(episode.lines[i].n)]?.words ?? estWords(l.text)).filter((w: any) => !w.sfx)} speaker={l.voice === 'narrator' ? undefined : episode.cast[l.voice]?.name ?? l.voice} />
          </Sequence>
        ))}
      {episode.counter ? <Counter ep={episode} tl={tl} /> : <HUD ep={episode} tl={tl} />}
      <Bug />
    </AbsoluteFill>
  );
};
