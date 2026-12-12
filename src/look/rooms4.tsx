// Episode-one rooms: the pier at golden hour, underwater beneath it, and the arena stage with its crowd.
// Each is dressed in every direction so any angle lands on something.
import React, {useLayoutEffect, useMemo, useRef} from 'react';
import * as THREE from 'three';
import {useCurrentFrame} from 'remotion';
import {Glow, KitBox as B} from './kit';
import {Sign} from '../set/Cafe';
import {Tree, Bench, TrashCan, LightPole} from './objects';

const M = ({c}: {c: string}) => <meshLambertMaterial color={c} />;
const gradTex = (stops: [number, string][], w = 4, h = 256) => {
  const cv = document.createElement('canvas');
  cv.width = w; cv.height = h;
  const x = cv.getContext('2d')!;
  const g = x.createLinearGradient(0, 0, 0, h);
  stops.forEach(([o, c]) => g.addColorStop(o, c));
  x.fillStyle = g; x.fillRect(0, 0, w, h);
  const t = new THREE.CanvasTexture(cv);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
};

/** Many copies of one mesh: crowds, posts, planks. */
const Instances: React.FC<{geo: THREE.BufferGeometry; color: string; items: {p: [number, number, number]; s?: [number, number, number]; r?: number}[]; basic?: boolean}> = ({geo, color, items, basic}) => {
  const ref = useRef<THREE.InstancedMesh>(null);
  useLayoutEffect(() => {
    const m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler();
    items.forEach((it, i) => {
      e.set(0, it.r ?? 0, 0); q.setFromEuler(e);
      m.compose(new THREE.Vector3(...it.p), q, new THREE.Vector3(...(it.s ?? [1, 1, 1])));
      ref.current!.setMatrixAt(i, m);
    });
    ref.current!.instanceMatrix.needsUpdate = true;
  }, [items]);
  return (
    <instancedMesh ref={ref} args={[geo, undefined as any, items.length]}>
      {basic ? <meshBasicMaterial color={color} toneMapped={false} /> : <meshLambertMaterial color={color} />}
    </instancedMesh>
  );
};

/** Phone lights held up by the crowd, swaying side to side in waves. */
const SwayLights: React.FC<{geo: THREE.BufferGeometry; items: {p: [number, number, number]}[]; frame: number}> = ({geo, items, frame}) => {
  const ref = useRef<THREE.InstancedMesh>(null);
  useLayoutEffect(() => {
    const m = new THREE.Matrix4();
    items.forEach((it, i) => {
      const ph = it.p[0] * 0.35 + it.p[2] * 0.2;
      m.makeTranslation(it.p[0] + Math.sin(frame / 14 + ph) * 0.22, it.p[1] + Math.abs(Math.cos(frame / 14 + ph)) * 0.05, it.p[2]);
      ref.current!.setMatrixAt(i, m);
    });
    ref.current!.instanceMatrix.needsUpdate = true;
  }, [items, frame]);
  return (
    <instancedMesh ref={ref} args={[geo, undefined as any, items.length]}>
      <meshBasicMaterial color="#fff6d8" toneMapped={false} />
    </instancedMesh>
  );
};

const rnd = (seed: number) => () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;

// ---------------------------------------------------------------- PIER AT GOLDEN HOUR
/** The deck is the floor (y 0); the sea sits 1.3 below. The pier runs from the shore (+z, behind the camera)
 *  out to the end (-z) where the sun is setting. */
export const PierSunset: React.FC = () => {
  const frame = useCurrentFrame();
  const sky = useMemo(() => gradTex([[0, '#3b3f7a'], [0.35, '#c4607a'], [0.62, '#f59a5c'], [0.8, '#ffd27a'], [1, '#ffe8b0']]), []);
  const planks = useMemo(() => Array.from({length: 60}, (_, i) => ({p: [0, -0.04, 6 - i * 0.25] as [number, number, number]})), []);
  const posts = useMemo(() => {
    const out: {p: [number, number, number]}[] = [];
    for (let z = 6; z >= -8.6; z -= 1.6) for (const x of [-1.45, 1.45]) out.push({p: [x, -0.9, z]});
    return out;
  }, []);
  const plankGeo = useMemo(() => new THREE.BoxGeometry(3.1, 0.08, 0.22), []);
  const postGeo = useMemo(() => new THREE.CylinderGeometry(0.11, 0.13, 1.9, 10), []);
  const sea = '#2d6f8c';
  return (
    <group>
      {/* sky dome and sun */}
      <mesh position={[0, 6, -40]}><planeGeometry args={[160, 40]} /><meshBasicMaterial map={sky} toneMapped={false} /></mesh>
      <mesh position={[0, 6, 40]} rotation={[0, Math.PI, 0]}><planeGeometry args={[160, 40]} /><meshBasicMaterial map={sky} toneMapped={false} /></mesh>
      {[-1, 1].map((sd) => <mesh key={sd} position={[sd * 50, 6, 0]} rotation={[0, -sd * Math.PI / 2, 0]}><planeGeometry args={[100, 40]} /><meshBasicMaterial map={sky} toneMapped={false} /></mesh>)}
      <mesh position={[1.5, 1.2, -39]}><circleGeometry args={[3.2, 48]} /><meshBasicMaterial color="#fff1c2" toneMapped={false} /></mesh>
      <Glow p={[1.5, 1.2, -38.5]} c="#ffcf7a" size={16} o={0.7} />
      {/* sea, with the sun's path on the water and foam lines */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -1.3, -10]}><planeGeometry args={[160, 100]} /><meshLambertMaterial color={sea} /></mesh>
      {Array.from({length: 14}, (_, i) => {
        const z = -6 - i * 2.4, w = 0.6 + i * 0.35;
        const o = Math.sin(frame / 18 + i) * 0.3;
        return <mesh key={i} rotation={[-Math.PI / 2, 0, 0]} position={[1.5 + o, -1.28, z]}><planeGeometry args={[w, 0.25]} /><meshBasicMaterial color="#ffd89a" transparent opacity={0.7 - i * 0.03} toneMapped={false} /></mesh>;
      })}
      {Array.from({length: 24}, (_, i) => {
        const r = rnd(i + 3);
        const x = (r() - 0.5) * 30, z = -2 - r() * 30;
        return <mesh key={'f' + i} rotation={[-Math.PI / 2, 0, 0]} position={[Math.abs(x) < 2 ? x + 4 : x, -1.285, z]}><planeGeometry args={[0.8 + r() * 1.4, 0.06]} /><meshBasicMaterial color="#cfe6ee" transparent opacity={0.55} /></mesh>;
      })}
      {/* the pier: planks, beams, posts, railings, lamps, a bench, a fisherman's bucket and rod, a life ring */}
      <Instances geo={plankGeo} color="#9a7350" items={planks} />
      {[-1.4, 1.4].map((x) => <B key={x} p={[x, -0.18, -2.75]} s={[0.12, 0.2, 17.5]} c="#6b4a30" />)}
      <Instances geo={postGeo} color="#5a3d28" items={posts} />
      {[-1.5, 1.5].map((x) => (
        <group key={x}>
          <B p={[x, 0.95, -2.2]} s={[0.08, 0.08, 16.4]} c="#e9dcc4" />
          <B p={[x, 0.5, -2.2]} s={[0.05, 0.05, 16.4]} c="#e9dcc4" />
          {Array.from({length: 12}, (_, i) => <B key={i} p={[x, 0.48, 6 - i * 1.45]} s={[0.09, 0.96, 0.09]} c="#e9dcc4" />)}
        </group>
      ))}
      {/* the end of the pier is open on the sea side (where you jump) with a short gate rail either side */}
      <B p={[-1.0, 0.95, -10.4]} s={[1.0, 0.08, 0.08]} c="#e9dcc4" />
      <B p={[1.0, 0.95, -10.4]} s={[1.0, 0.08, 0.08]} c="#e9dcc4" />
      <B p={[0, 0, -9.6]} s={[0.01, 0.01, 0.01]} c="#000" />
      {[-1.5, 1.5].map((x, i) => (
        <group key={'l' + x} position={[x, 0, i ? 0.5 : -7.2]}>
          <mesh position={[0, 1.4, 0]}><cylinderGeometry args={[0.04, 0.05, 2.8, 8]} /><M c="#2a2c36" /></mesh>
          <mesh position={[0, 2.85, 0]}><sphereGeometry args={[0.16, 14, 10]} /><meshBasicMaterial color="#fff1c9" toneMapped={false} /></mesh>
          <Glow p={[0, 2.85, 0]} c="#ffd27a" size={1.2} o={0.5} />
        </group>
      ))}
      <group position={[1.15, 0, 1.5]} rotation={[0, -Math.PI / 2, 0]}><Bench p={[0, 0, 0]} /></group>
      <group position={[-1.1, 0, -7.6]}>
        <mesh position={[0, 0.15, 0]}><cylinderGeometry args={[0.16, 0.13, 0.3, 14]} /><M c="#3b7dd8" /></mesh>
        <mesh position={[0.15, 0.9, -0.3]} rotation={[0.9, 0, -0.2]}><cylinderGeometry args={[0.012, 0.02, 2.0, 6]} /><M c="#2a2c36" /></mesh>
      </group>
      <group position={[1.47, 0.62, -6.5]} rotation={[0, -Math.PI / 2, 0]}>
        <mesh><torusGeometry args={[0.26, 0.08, 10, 24]} /><M c="#e0453f" /></mesh>
        {[0, 1, 2, 3].map((i) => <mesh key={i} rotation={[0, 0, (i * Math.PI) / 2]}><torusGeometry args={[0.26, 0.085, 10, 24, 0.35]} /><M c="#f4f1ea" /></mesh>)}
      </group>
      <Sign text={['NO DIVING']} w={0.8} h={0.32} bg="#e0453f" fg="#ffffff" size={70} position={[-1.52, 1.25, -9.0]} rotY={Math.PI / 2} />
      {/* Milo's cooler and a beach bag by the bench */}
      <group position={[0.8, 0, 0.6]}>
        <B p={[0, 0.2, 0]} s={[0.6, 0.4, 0.38]} c="#3b7dd8" />
        <B p={[0, 0.42, 0]} s={[0.64, 0.06, 0.42]} c="#f4f1ea" />
        <B p={[0, 0.5, 0]} s={[0.4, 0.04, 0.05]} c="#f4f1ea" />
      </group>
      {/* the shore behind the camera: sand, palms, umbrellas, a lifeguard tower, the boardwalk with shops */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -1.0, 16]}><planeGeometry args={[100, 20]} /><M c="#e8c98f" /></mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -1.02, 6.6]}><planeGeometry args={[100, 1.4]} /><M c="#c9a46a" /></mesh>
      {[[-6, 9, '#e0453f'], [-9, 11, '#3b7dd8'], [5, 10, '#FFD23F'], [9, 12, '#2fa37a']].map(([x, z, c], i) => (
        <group key={i} position={[x as number, -1.0, z as number]}>
          <mesh position={[0, 1.0, 0]}><cylinderGeometry args={[0.03, 0.03, 2.0, 6]} /><M c="#f4f1ea" /></mesh>
          <mesh position={[0, 1.95, 0]}><coneGeometry args={[1.1, 0.5, 12]} /><M c={c as string} /></mesh>
          <B p={[0.7, 0.02, 0.4]} s={[0.8, 0.02, 1.6]} c={i % 2 ? '#f4f1ea' : '#ff8a5c'} />
        </group>
      ))}
      {[[-4, 13], [-12, 14], [3, 15], [12, 13], [-16, 12], [17, 15]].map(([x, z], i) => (
        <group key={'p' + i} position={[x, -1.0, z]} rotation={[0, i, 0]}>
          {Array.from({length: 7}, (_, k) => <mesh key={k} position={[k * 0.06, 0.25 + k * 0.5, 0]} rotation={[0, 0, -0.06]}><cylinderGeometry args={[0.13 - k * 0.008, 0.15 - k * 0.008, 0.5, 8]} /><M c="#8a6a45" /></mesh>)}
          {Array.from({length: 7}, (_, k) => (
            <mesh key={'l' + k} position={[0.4, 3.6, 0]} rotation={[0, (k * Math.PI * 2) / 7, 0.9]}>
              <boxGeometry args={[0.18, 0.04, 1.8]} /><M c="#3f8f5a" />
            </mesh>
          ))}
        </group>
      ))}
      <group position={[7, -1.0, 8]} rotation={[0, -0.4, 0]}>
        {[[-0.5, -0.5], [0.5, -0.5], [-0.5, 0.5], [0.5, 0.5]].map(([x, z], i) => <B key={i} p={[x, 1.0, z]} s={[0.1, 2.0, 0.1]} c="#f4f1ea" />)}
        <B p={[0, 2.25, 0]} s={[1.4, 0.8, 1.4]} c="#e0453f" />
        <B p={[0, 2.8, 0]} s={[1.7, 0.1, 1.7]} c="#f4f1ea" />
        <Sign text={['LIFEGUARD']} w={1.0} h={0.3} bg="#ffffff" fg="#e0453f" size={70} position={[0, 2.3, 0.72]} />
      </group>
      <B p={[0, -0.4, 22]} s={[60, 1.2, 4]} c="#b98c5a" />
      {[[-10, '#c46f52', 'TACOS'], [-4, '#7a9ec4', 'SURF SHOP'], [2, '#e8b02a', 'ICE CREAM'], [8, '#3f8f5a', 'ARCADE']].map(([x, c, t], i) => (
        <group key={'s' + i} position={[x as number, 0.2, 23.5]} rotation={[0, Math.PI, 0]}>
          <B p={[0, 1.2, 0]} s={[4.6, 2.4, 2]} c={c as string} />
          <Sign text={[t as string]} w={2.4} h={0.5} bg="#ffffff" fg="#16181f" size={70} position={[0, 2.0, 1.02]} />
          <B p={[0, 0.9, 1.02]} s={[2.6, 1.2, 0.04]} c="#9fc8de" cast={false} />
        </group>
      ))}
      {/* out on the sea: a sailboat, buoys, rocks */}
      <group position={[-9, -1.3, -18]}>
        <mesh scale={[1, 0.4, 0.35]}><sphereGeometry args={[1.6, 16, 8, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2]} /><M c="#f4f1ea" /></mesh>
        <mesh position={[0, 1.6, 0]}><cylinderGeometry args={[0.04, 0.04, 3.2, 6]} /><M c="#c9c4b8" /></mesh>
        <mesh position={[0.6, 1.6, 0]} rotation={[0, Math.PI / 2, 0]}><planeGeometry args={[0.1, 2.8]} /><M c="#ffffff" /></mesh>
        <mesh position={[0.55, 1.7, 0]}><coneGeometry args={[0.9, 2.6, 3]} /><M c="#fff4e2" /></mesh>
      </group>
      {[[4, -8, '#e0453f'], [-5, -12, '#FFD23F'], [7, -15, '#e0453f']].map(([x, z, c], i) => <mesh key={'b' + i} position={[x as number, -1.2, z as number]}><sphereGeometry args={[0.22, 12, 8]} /><M c={c as string} /></mesh>)}
      {[[-4, -3], [5, -2], [-6, 2]].map(([x, z], i) => <mesh key={'r' + i} position={[x, -1.25, z]} scale={[1.4, 0.6, 1]}><dodecahedronGeometry args={[0.7, 0]} /><M c="#6e6a70" /></mesh>)}
    </group>
  );
};

// ---------------------------------------------------------------- UNDER THE PIER
/** Under water: sand floor, pier posts going up to a bright surface, light shafts, weed, rocks, fish, bubbles. */
export const Underwater: React.FC = () => {
  const frame = useCurrentFrame();
  const bubbles = useMemo(() => {
    const r = rnd(5);
    return Array.from({length: 40}, () => ({x: (r() - 0.5) * 3, z: (r() - 0.5) * 2, s: 0.03 + r() * 0.07, sp: 0.01 + r() * 0.02, o: r() * 4}));
  }, []);
  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow><planeGeometry args={[60, 60]} /><M c="#c9b98a" /></mesh>
      {/* the bright rippling surface above */}
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 5, 0]}><planeGeometry args={[60, 60]} /><meshBasicMaterial color="#8fd6e8" side={THREE.DoubleSide} toneMapped={false} /></mesh>
      {Array.from({length: 18}, (_, i) => {
        const r = rnd(i + 20);
        return <mesh key={i} rotation={[Math.PI / 2, 0, r() * 3]} position={[(r() - 0.5) * 14 + Math.sin(frame / 20 + i) * 0.2, 4.98, (r() - 0.5) * 14]}><planeGeometry args={[1.6, 0.12]} /><meshBasicMaterial color="#e6fbff" side={THREE.DoubleSide} toneMapped={false} /></mesh>;
      })}
      {/* light shafts */}
      {[[-1.5, -1], [1.2, -2.5], [2.8, 0.5], [-3, -3.5]].map(([x, z], i) => (
        <mesh key={'s' + i} position={[x, 2.5, z]} rotation={[0, 0, 0.12]}>
          <cylinderGeometry args={[0.25, 0.9, 5, 16, 1, true]} />
          <meshBasicMaterial color="#d9f6ff" transparent opacity={0.1 + 0.03 * Math.sin(frame / 25 + i)} side={THREE.DoubleSide} depthWrite={false} toneMapped={false} />
        </mesh>
      ))}
      {/* pier posts with barnacles */}
      {[[-1.45, -2.4], [1.45, -2.4], [-1.45, -4.0], [1.45, -4.0], [-1.45, -0.8], [1.45, -0.8]].map(([x, z], i) => (
        <group key={'p' + i} position={[x, 0, z]}>
          <mesh position={[0, 2.5, 0]}><cylinderGeometry args={[0.12, 0.14, 5, 10]} /><M c="#4a3a2c" /></mesh>
          {[0.3, 0.6, 1.0].map((y) => <mesh key={y} position={[0.1, y, 0.06]}><sphereGeometry args={[0.06, 8, 6]} /><M c="#d9d2c4" /></mesh>)}
        </group>
      ))}
      {/* weed, rocks, a starfish, shells */}
      {Array.from({length: 22}, (_, i) => {
        const r = rnd(i + 40);
        const x = (r() - 0.5) * 10, z = -1 - r() * 6;
        const sw = Math.sin(frame / 15 + i) * 0.15;
        return (
          <group key={'w' + i} position={[x, 0, z]} rotation={[sw, r() * 3, 0]}>
            <mesh position={[0, 0.4 + r() * 0.3, 0]}><boxGeometry args={[0.06, 0.9 + r() * 0.6, 0.02]} /><M c={i % 3 ? '#2f8f5a' : '#5aa86a'} /></mesh>
          </group>
        );
      })}
      {[[-2.5, -2.5, 0.7], [2.2, -3.2, 0.9], [0.5, -5, 1.2], [-3.5, -4.5, 1.0]].map(([x, z, s], i) => <mesh key={'r' + i} position={[x, 0.2, z]} scale={[s, s * 0.6, s]}><dodecahedronGeometry args={[0.5, 0]} /><M c="#7a7880" /></mesh>)}
      <mesh position={[0.9, 0.02, -1.0]} rotation={[-Math.PI / 2, 0, 0]}><circleGeometry args={[0.16, 5]} /><M c="#ff7a4a" /></mesh>
      {/* a few fish */}
      {[[-2, 2.2, -3, '#FFD23F'], [2.5, 3.0, -4, '#ff7a4a'], [-3.2, 3.4, -2, '#47E1D0']].map(([x, y, z, c], i) => (
        <group key={'f' + i} position={[(x as number) + Math.sin(frame / 40 + i) * 0.6, y as number, z as number]} rotation={[0, Math.cos(frame / 40 + i) > 0 ? 0 : Math.PI, 0]}>
          <mesh scale={[1, 0.6, 0.3]}><sphereGeometry args={[0.18, 12, 8]} /><M c={c as string} /></mesh>
          <mesh position={[-0.2, 0, 0]} rotation={[0, 0, Math.PI / 2]}><coneGeometry args={[0.1, 0.14, 3]} /><M c={c as string} /></mesh>
        </group>
      ))}
      {/* bubbles rising round the middle (where you are) */}
      {bubbles.map((b, i) => {
        const y = ((frame * b.sp + b.o) % 4.5) + 0.4;
        return <mesh key={'b' + i} position={[b.x + Math.sin(frame / 10 + i) * 0.05, y, b.z - 1.5]}><sphereGeometry args={[b.s, 10, 8]} /><meshBasicMaterial color="#e9fbff" transparent opacity={0.75} toneMapped={false} /></mesh>;
      })}
    </group>
  );
};

// ---------------------------------------------------------------- ARENA STAGE
/** Stage floor at y 0, front edge at z 1.6; the crowd pit drops to y -1.6 and runs out to the back of the arena,
 *  with tiers up the sides. Every fan is an instanced head and shoulders; about one in three holds a phone light. */
export const ArenaStage: React.FC<{lights?: boolean}> = () => {
  const frame = useCurrentFrame();
  const crowd = useMemo(() => {
    const r = rnd(9);
    const heads: {p: [number, number, number]}[] = [], bodies: {p: [number, number, number]}[] = [], phones: {p: [number, number, number]}[] = [];
    // floor
    for (let z = 2.6; z < 22; z += 0.55) for (let x = -11; x <= 11; x += 0.55) {
      const jx = x + (r() - 0.5) * 0.25, jz = z + (r() - 0.5) * 0.2;
      bodies.push({p: [jx, -1.6 + 0.55, jz]});
      heads.push({p: [jx, -1.6 + 1.25, jz]});
      if (r() < 0.38) phones.push({p: [jx + 0.18, -1.6 + 1.55 + r() * 0.25, jz - 0.05]});
    }
    // side tiers
    for (const sd of [-1, 1]) for (let row = 0; row < 9; row++) for (let z = 2; z < 22; z += 0.6) {
      const x = sd * (12.5 + row * 0.8), y = -1.0 + row * 0.6;
      bodies.push({p: [x, y + 0.5, z]});
      heads.push({p: [x, y + 1.15, z]});
      if (r() < 0.35) phones.push({p: [x - sd * 0.15, y + 1.45, z]});
    }
    // back tiers
    for (let row = 0; row < 10; row++) for (let x = -12; x <= 12; x += 0.6) {
      const z = 23 + row * 0.8, y = -1.0 + row * 0.6;
      bodies.push({p: [x, y + 0.5, z]});
      heads.push({p: [x, y + 1.15, z]});
      if (r() < 0.35) phones.push({p: [x, y + 1.45, z - 0.15]});
    }
    return {heads, bodies, phones};
  }, []);
  const headGeo = useMemo(() => new THREE.SphereGeometry(0.2, 10, 8), []);
  const bodyGeo = useMemo(() => new THREE.CylinderGeometry(0.17, 0.22, 0.75, 8), []);
  const phoneGeo = useMemo(() => new THREE.SphereGeometry(0.05, 6, 4), []);
  const beams = [-5, -2.5, 0, 2.5, 5];
  return (
    <group>
      {/* key spots on the two performers' marks */}
      {[-0.6, 0.6].map((x) => <spotLight key={'k' + x} position={[x, 6, 4]} target-position={[x, 1, 0.5]} angle={0.3} penumbra={0.6} intensity={30} distance={14} color="#fff1d6" />)}
      <pointLight position={[0, 2.4, 3.2]} intensity={2.2} distance={6} color="#ffe6c4" />
      {/* the stage */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, -2]} receiveShadow><planeGeometry args={[16, 7.2]} /><M c="#1b1c24" /></mesh>
      <B p={[0, -0.8, -2]} s={[16, 1.6, 7.2]} c="#121318" />
      <B p={[0, -0.02, 1.6]} s={[16, 0.06, 0.1]} c="#FFD23F" cast={false} />
      {/* the pit floor and barrier */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -1.6, 14]}><planeGeometry args={[60, 30]} /><M c="#14151c" /></mesh>
      <B p={[0, -1.0, 2.25]} s={[16, 1.2, 0.08]} c="#2a2c36" />
      {/* the crowd */}
      <Instances geo={bodyGeo} color="#30344f" items={crowd.bodies} />
      <Instances geo={headGeo} color="#15161e" items={crowd.heads} />
      <pointLight position={[0, 4, 9]} intensity={3} distance={18} color="#6f7cc8" />
      <SwayLights geo={phoneGeo} items={crowd.phones} frame={frame} />
      {/* arena walls and roof */}
      <mesh position={[0, 6, 32]} rotation={[0, Math.PI, 0]}><planeGeometry args={[80, 20]} /><M c="#0e0f16" /></mesh>
      {[-1, 1].map((sd) => <mesh key={sd} position={[sd * 22, 6, 10]} rotation={[0, -sd * Math.PI / 2, 0]}><planeGeometry args={[60, 20]} /><M c="#0e0f16" /></mesh>)}
      <mesh position={[0, 12, 10]} rotation={[Math.PI / 2, 0, 0]}><planeGeometry args={[80, 60]} /><M c="#08080d" /></mesh>
      {/* back wall: the giant screen */}
      <B p={[0, 3.5, -5.6]} s={[16, 7, 0.3]} c="#0b0c12" />
      <mesh position={[0, 3.3, -5.44]}><planeGeometry args={[9, 4.4]} /><meshBasicMaterial color="#1a1d3a" toneMapped={false} /></mesh>
      <Sign text={['THE GUY WHO', 'CAN DO ANYTHING']} w={8.4} h={3.0} bg="#1a1d3a" fg="#FFD23F" size={120} position={[0, 3.3, -5.42]} glow />
      {[-6.5, 6.5].map((x) => (
        <mesh key={x} position={[x, 3.3, -5.44]}><planeGeometry args={[2.4, 4.4]} /><meshBasicMaterial color={x < 0 ? '#47E1D0' : '#FF5A5F'} toneMapped={false} /></mesh>
      ))}
      {/* truss and moving heads with beams that sweep */}
      <B p={[0, 6.2, -1.5]} s={[15, 0.3, 0.3]} c="#3a3f4b" />
      <B p={[0, 6.2, 1.0]} s={[15, 0.3, 0.3]} c="#3a3f4b" />
      {[-7.4, 7.4].map((x) => <B key={x} p={[x, 3.1, -0.25]} s={[0.3, 6.2, 0.3]} c="#3a3f4b" />)}
      {beams.map((x, i) => {
        const sw = Math.sin(frame / 35 + i * 1.3) * 0.35;
        const c = i % 2 ? '#ffd27a' : '#9fd8ff';
        return (
          <group key={'b' + i} position={[x, 6.0, 1.0]} rotation={[0.35 + sw * 0.3, 0, sw]}>
            <mesh position={[0, 0, 0]}><cylinderGeometry args={[0.18, 0.22, 0.35, 12]} /><M c="#1b1b22" /></mesh>
            <mesh position={[0, -3.5, 0]}><coneGeometry args={[1.1, 7, 20, 1, true]} /><meshBasicMaterial color={c} transparent opacity={0.08} side={THREE.DoubleSide} depthWrite={false} toneMapped={false} /></mesh>
            <Glow p={[0, -0.2, 0]} c={c} size={0.7} o={0.8} />
          </group>
        );
      })}
      {/* backline: drum kit, amps, speaker stacks, monitor wedges, mic stands, a keyboard */}
      <group position={[0, 0, -3.8]}>
        <B p={[0, 0.25, 0]} s={[2.6, 0.5, 1.8]} c="#2a2c36" />
        <mesh position={[0, 0.85, 0.2]} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.45, 0.45, 0.5, 20]} /><M c="#e0453f" /></mesh>
        <mesh position={[0, 0.85, 0.46]} rotation={[Math.PI / 2, 0, 0]}><circleGeometry args={[0.43, 20]} /><M c="#f4f1ea" /></mesh>
        {[[-0.6, 1.0, 0.3], [0.6, 1.0, 0.3], [0.9, 0.8, -0.3]].map(([x, y, z], i) => <mesh key={i} position={[x, y, z]}><cylinderGeometry args={[0.24, 0.24, 0.25, 16]} /><M c="#e0453f" /></mesh>)}
        {[[-0.9, 1.35], [0.95, 1.5]].map(([x, y], i) => (
          <group key={'c' + i} position={[x, 0, -0.2]}>
            <mesh position={[0, y / 2 + 0.25, 0]}><cylinderGeometry args={[0.015, 0.015, y, 6]} /><M c="#c9ccd4" /></mesh>
            <mesh position={[0, y + 0.25, 0]} rotation={[0.2, 0, 0]}><cylinderGeometry args={[0.32, 0.32, 0.01, 20]} /><M c="#e6c35a" /></mesh>
          </group>
        ))}
      </group>
      {[-3.4, 3.4].map((x) => (
        <group key={'a' + x} position={[x, 0, -4.2]}>
          <B p={[0, 0.6, 0]} s={[1.0, 1.2, 0.6]} c="#1b1b22" />
          <B p={[0, 1.4, 0]} s={[1.0, 0.4, 0.6]} c="#2a2c36" />
          <B p={[0, 0.6, 0.31]} s={[0.85, 1.0, 0.01]} c="#3a3c48" cast={false} />
        </group>
      ))}
      {[-6.6, 6.6].map((x) => (
        <group key={'s' + x} position={[x, 0, 0.4]}>
          {[0.55, 1.65, 2.75].map((y) => (
            <group key={y}>
              <B p={[0, y, 0]} s={[1.2, 1.05, 0.9]} c="#16171d" />
              <mesh position={[0, y, 0.46]}><circleGeometry args={[0.32, 20]} /><M c="#2a2c36" /></mesh>
            </group>
          ))}
        </group>
      ))}
      {[-1.6, 1.6].map((x) => (
        <group key={'w' + x} position={[x, 0, 1.3]} rotation={[0, x < 0 ? 0.3 : -0.3, 0]}>
          <B p={[0, 0.17, 0]} s={[0.7, 0.34, 0.45]} c="#1b1b22" r={[-0.35, 0, 0]} />
        </group>
      ))}
      <group position={[3.0, 0, -2.4]} rotation={[0, -0.4, 0]}>
        <B p={[0, 0.85, 0]} s={[1.3, 0.12, 0.4]} c="#1b1b22" />
        <B p={[0, 0.92, 0.06]} s={[1.2, 0.02, 0.18]} c="#f4f1ea" cast={false} />
        {[-0.45, 0.45].map((x) => <B key={x} p={[x, 0.42, 0]} s={[0.05, 0.84, 0.05]} c="#3a3f4b" />)}
      </group>
      {/* cable runs */}
      {[[-2, -1], [1.5, -0.4], [-0.5, 0.6]].map(([x, z], i) => <mesh key={'k' + i} position={[x, 0.01, z]} rotation={[-Math.PI / 2, 0, i]}><torusGeometry args={[0.5, 0.02, 6, 30, 4]} /><M c="#0a0a0d" /></mesh>)}
    </group>
  );
};

export const _keep = [Tree, Bench, TrashCan, LightPole];
