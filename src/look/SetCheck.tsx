// Set check: one set filmed from four sides in a 2x2 grid, to catch empty areas and unreadable objects before a render.
import React from 'react';
import {AbsoluteFill, getInputProps} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {useThree} from '@react-three/fiber';
import {SETS} from '../engine/sets';
import {RIG} from '../rig/Character';
import {MoodLights} from './kit';
import {useFonts} from '../brand/Brand';

const Cam: React.FC<{pos: [number, number, number]; target: [number, number, number]}> = ({pos, target}) => {
  const {camera} = useThree() as any;
  camera.fov = 50; camera.aspect = 16 / 9; camera.position.set(...pos); camera.lookAt(...target); camera.updateProjectionMatrix();
  return null;
};
export const SetCheck: React.FC = () => {
  RIG.soft = true; RIG.clean = true;
  const {set = 'kitchen_am'} = getInputProps() as any;
  if (!useFonts()) return null;
  const S = SETS[set];
  const w = S.wide;
  const views: [[number, number, number], [number, number, number], string][] = [
    [w.pos, w.target, 'WIDE (episode camera)'],
    [[w.target[0] - (w.pos[0] - w.target[0]) * 0.3, 1.6, w.target[2] + 0.2], [w.pos[0], 1.1, w.pos[2]], 'REVERSE (looking back at the camera side)'],
    [[w.target[0] + 3.2, 1.6, w.target[2] + 1.0], [w.target[0] - 3, 1.0, w.target[2] - 0.5], 'LOOKING LEFT'],
    [[w.target[0] - 2.6, 1.6, w.target[2] + 1.2], [w.target[0] + 3.5, 1.0, w.target[2] - 0.5], 'LOOKING RIGHT'],
  ];
  return (
    <AbsoluteFill style={{background: '#111'}}>
      {views.map(([pos, target, name], i) => (
        <div key={i} style={{position: 'absolute', left: (i % 2) * 960, top: Math.floor(i / 2) * 540, width: 960, height: 540}}>
          <ThreeCanvas width={960} height={540} shadows gl={{antialias: true}} style={{background: S.bg}}>
            <Cam pos={pos} target={target} />
            <MoodLights mood={S.mood} sun={S.sun} />
            <ambientLight intensity={0.5} />
            <S.Component />
          </ThreeCanvas>
          <div style={{position: 'absolute', left: 12, top: 10, background: 'rgba(0,0,0,0.6)', color: '#fff', fontFamily: 'Mont, sans-serif', fontWeight: 800, fontSize: 18, padding: '4px 10px', borderRadius: 8}}>{set.toUpperCase()} · {name}</div>
        </div>
      ))}
    </AbsoluteFill>
  );
};
