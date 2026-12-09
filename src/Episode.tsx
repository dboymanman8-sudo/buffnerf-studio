import React, {useEffect, useState} from 'react';
import {AbsoluteFill, Sequence, continueRender, delayRender, interpolate, useCurrentFrame} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {useThree} from '@react-three/fiber';
import font900 from '@fontsource/montserrat/files/montserrat-latin-900-normal.woff2';
import font800 from '@fontsource/montserrat/files/montserrat-latin-800-normal.woff2';
import {Character, Mood} from './rig/Character';
import {Cafe, Chair, TABLES} from './set/Cafe';
import {CROWD, LOOKS, SHOTS, SPINE, STARTS, SceneShot, Shot, CastEntry, Cam as CamT} from './episode';
import {Caption, ChoiceCard, HUD, IntroCard, KWord, Location, NumberCard, Prompt, TitleCard} from './overlays';

const W = 1920;
const H = 1080;

// ---------- number spine ----------
const easeOutBack = (t: number) => 1 + 2.2 * Math.pow(t - 1, 3) + 1.2 * Math.pow(t - 1, 2);
export const spineAt = (g: number) => {
  let i = 0;
  while (i + 1 < SPINE.length && SPINE[i + 1].f <= g) i++;
  const cur = SPINE[i];
  const prev = SPINE[Math.max(0, i - 1)];
  const k = Math.min(1, Math.max(0, (g - cur.f) / 10));
  const height = i === 0 ? cur.height : prev.height + (cur.height - prev.height) * easeOutBack(k);
  const flash = i === 0 ? 0 : Math.max(0, 1 - (g - cur.f) / 10);
  return {height, sorries: cur.sorries, flash};
};

// ---------- camera ----------
const lerp3 = (a: number[], b: number[], t: number) => a.map((v, i) => v + (b[i] - v) * t) as [number, number, number];
const Cam: React.FC<{from: CamT; to: CamT; t: number; fov: number}> = ({from, to, t, fov}) => {
  const {camera} = useThree() as any;
  const e = t * t * (3 - 2 * t);
  const p = lerp3(from.pos, to.pos, e);
  const tg = lerp3(from.target, to.target, e);
  camera.fov = fov;
  camera.aspect = W / H;
  camera.position.set(...p);
  camera.lookAt(...tg);
  camera.updateProjectionMatrix();
  return null;
};

// ---------- cast resolution ----------
const hash = (s: string) => [...s].reduce((a, c) => (a * 31 + c.charCodeAt(0)) % 997, 7);
const moodAt = (c: CastEntry, f: number): Mood => {
  let m = c.mood ?? 'neutral';
  for (const [at, mood] of c.moods ?? []) if (f >= at) m = mood;
  return m;
};
const resolve = (c: CastEntry, f: number) => {
  let [x, z] = c.pos;
  let rotY = c.rotY ?? 0;
  let pose = c.pose ?? 'stand';
  if (c.to && c.walk) {
    const k = interpolate(f, c.walk, [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
    x = c.pos[0] + (c.to[0] - c.pos[0]) * k;
    z = c.pos[1] + (c.to[1] - c.pos[1]) * k;
    const dir = Math.atan2(c.to[0] - c.pos[0], c.to[1] - c.pos[1]);
    if (f >= c.walk[1]) {
      pose = pose === 'walk' ? 'stand' : pose;
      // after arriving, turn smoothly toward camera-ish rotY if given, else keep heading
      const turn = interpolate(f, [c.walk[1], c.walk[1] + 10], [0, 1], {extrapolateRight: 'clamp'});
      rotY = c.rotY !== undefined ? dir + (c.rotY - dir) * turn : dir + (0.5 - dir) * turn;
    } else rotY = dir;
  }
  return {x, z, rotY, pose};
};

const Scene3D: React.FC<{shot: SceneShot; start: number}> = ({shot, start}) => {
  const f = useCurrentFrame();
  const g = start + f;
  const {height} = spineAt(g);
  const heroScale = height / 175;
  const heroCast = shot.cast.find((c) => c.hero);
  const heroPos = heroCast ? resolve(heroCast, f) : {x: -2.6, z: -2.85};
  const t = Math.min(1, f / shot.dur);

  return (
    <ThreeCanvas width={W} height={H} style={{background: '#f6e7cf'}} gl={{antialias: true}}>
      <Cam from={shot.cam.from} to={shot.cam.to} t={t} fov={shot.cam.fov ?? 40} />
      <ambientLight intensity={1.25} />
      <hemisphereLight args={['#fff7ea', '#c9b49a', 0.7]} />
      <directionalLight position={[4, 8, 6]} intensity={1.6} />
      <Cafe />
      {CROWD.map((p) => {
        const [tx, tz] = TABLES[p.table];
        const sx = tx + Math.sin(p.angle) * 0.85;
        const sz = tz + Math.cos(p.angle) * 0.85;
        const faceTable = Math.atan2(tx - sx, tz - sz);
        const faceHero = Math.atan2(heroPos.x - sx, heroPos.z - sz);
        const k = shot.crowdLooksAtHero ? interpolate(f, [4, 14], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}) : 0;
        const headTurn = faceTable + (faceHero - faceTable) * k;
        return (
          <group key={p.id}>
            <Chair x={sx} z={sz} rotY={faceTable + Math.PI} color={p.table % 2 ? '#2fbfae' : '#ffcf4a'} />
            <Character
              look={LOOKS[p.id]}
              position={[sx, 0, sz]}
              rotY={headTurn}
              pose="sit"
              mood={shot.crowdMood ?? (hash(p.id) % 3 === 0 ? 'happy' : 'neutral')}
              prop={p.prop ?? null}
              t={g / 30 + hash(p.id)}
              blink={(g + hash(p.id) * 3) % 130 < 4}
            />
          </group>
        );
      })}
      {shot.cast.map((c) => {
        const r = resolve(c, f);
        return (
          <Character
            key={c.id}
            look={LOOKS[c.id]}
            position={[r.x, 0, r.z]}
            rotY={r.rotY}
            pose={r.pose}
            mood={moodAt(c, f)}
            gaze={c.gaze ?? [0, 0]}
            prop={c.prop ?? null}
            scale={c.hero ? heroScale : 1}
            t={g / 30}
            blink={(g + hash(c.id) * 5) % 110 < 4 && moodAt(c, f) !== 'shocked'}
          />
        );
      })}
    </ThreeCanvas>
  );
};

const ShotView: React.FC<{shot: Shot; start: number}> = ({shot, start}) => {
  if (shot.kind === 'title') return <TitleCard lines={shot.lines} stamp={shot.stamp} />;
  if (shot.kind === 'number') return <NumberCard {...shot} />;
  if (shot.kind === 'choice') return <ChoiceCard a={shot.a} b={shot.b} />;
  return (
    <AbsoluteFill>
      <Scene3D shot={shot} start={start} />
      {shot.intro && <IntroCard {...shot.intro} />}
      {shot.location && <Location text={shot.location} />}
      {(shot.words ?? []).map((w, i) => (
        <KWord key={i} {...w} />
      ))}
      {shot.prompt && <Prompt text={shot.prompt} />}
    </AbsoluteFill>
  );
};

const GlobalHUD: React.FC = () => {
  const g = useCurrentFrame();
  if (g < STARTS[1]) return null;
  const s = spineAt(g);
  return <HUD height={s.height} sorries={s.sorries} flash={s.flash} />;
};

export const Episode: React.FC<{captions?: boolean}> = ({captions = true}) => {
  const [ready, setReady] = useState(false);
  const [handle] = useState(() => delayRender('fonts'));
  useEffect(() => {
    Promise.all([new FontFace('Mont', `url(${font900})`, {weight: '900'}).load(), new FontFace('Mont', `url(${font800})`, {weight: '800'}).load()]).then((fs) => {
      fs.forEach((x) => (document.fonts as any).add(x));
      setReady(true);
      continueRender(handle);
    });
  }, [handle]);
  if (!ready) return null;
  return (
    <AbsoluteFill style={{background: '#000'}}>
      {SHOTS.map((s, i) => (
        <Sequence key={i} from={STARTS[i]} durationInFrames={s.dur}>
          <ShotView shot={s} start={STARTS[i]} />
          {captions && <Caption text={s.caption} />}
        </Sequence>
      ))}
      <GlobalHUD />
    </AbsoluteFill>
  );
};
