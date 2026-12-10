// New-look rooms built from the kit.
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {Glow, DeskLamp, StringLights, CityWindow, Photos, Books, KitBox as B} from './kit';

const Wall: React.FC<{p: [number, number, number]; r?: [number, number, number]; w: number}> = ({p, r = [0, 0, 0], w}) => (
  <group position={p} rotation={r}>
    <mesh position={[0, 0.55, 0]} receiveShadow><planeGeometry args={[w, 1.1]} /><meshStandardMaterial color="#4f7f86" roughness={0.95} /></mesh>
    <mesh position={[0, 1.12, 0.003]}><planeGeometry args={[w, 0.05]} /><meshStandardMaterial color="#e9e2cf" /></mesh>
    <mesh position={[0, 2.2, 0]} receiveShadow><planeGeometry args={[w, 2.2]} /><meshStandardMaterial color="#cfc6b2" roughness={0.95} /></mesh>
  </group>
);
export const CellNight: React.FC = () => (
  <group>
    <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow><planeGeometry args={[10, 8]} /><meshStandardMaterial color="#6f7488" roughness={1} /></mesh>
    <Wall p={[0, 0, -2.2]} w={6} />
    <Wall p={[-2.6, 0, 0]} r={[0, Math.PI / 2, 0]} w={6} />
    <CityWindow p={[0.7, 2.35, -2.18]} w={1.25} h={0.8} bars={4} />
    {/* bunk */}
    <B p={[-2.0, 0.32, -1.05]} s={[0.95, 0.08, 2.1]} c="#3b4054" />
    {[[-2.42, -2.05], [-1.58, -2.05], [-2.42, -0.05], [-1.58, -0.05]].map(([x, z], i) => <B key={i} p={[x, 0.16, z]} s={[0.06, 0.32, 0.06]} c="#3b4054" />)}
    <B p={[-2.0, 0.42, -1.05]} s={[0.88, 0.12, 2.0]} c="#ece6d6" />
    <B p={[-2.0, 0.5, -0.7]} s={[0.92, 0.06, 1.3]} c="#3f6f9f" />
    <B p={[-2.0, 0.53, -1.85]} s={[0.6, 0.12, 0.32]} c="#f4f0e6" />
    <Photos p={[-2.58, 1.75, -1.3]} rotY={Math.PI / 2} n={5} />
    <StringLights a={[-2.55, 2.55, -2.1]} b={[-2.55, 2.5, 0.2]} sag={0.18} n={12} />
    {/* desk corner */}
    <B p={[1.75, 0.74, -1.75]} s={[1.1, 0.05, 0.6]} c="#8a5a3c" />
    {[[1.25, -2.0], [2.25, -2.0], [1.25, -1.5], [2.25, -1.5]].map(([x, z], i) => <B key={i} p={[x, 0.37, z]} s={[0.05, 0.74, 0.05]} c="#6d4630" />)}
    <DeskLamp p={[2.05, 0.765, -1.85]} light={3.4} />
    <Books p={[1.45, 0.765, -1.8]} n={4} rotY={0.2} />
    <B p={[1.75, 0.83, -1.62]} s={[0.22, 0.13, 0.1]} c="#c0392b" />
    {/* cell bars on the right */}
    {Array.from({length: 9}, (_, i) => (
      <mesh key={i} position={[2.6, 1.6, -2.0 + i * 0.42]} castShadow>
        <cylinderGeometry args={[0.03, 0.03, 3.2, 8]} />
        <meshStandardMaterial color="#2a2d3d" />
      </mesh>
    ))}
    {/* bare bulb */}
    <mesh position={[0.2, 2.95, -0.6]}><cylinderGeometry args={[0.004, 0.004, 0.5, 4]} /><meshBasicMaterial color="#111" /></mesh>
    <mesh position={[0.2, 2.68, -0.6]}><sphereGeometry args={[0.05, 10, 8]} /><meshBasicMaterial color="#fff1c9" toneMapped={false} /></mesh>
    <Glow p={[0.2, 2.68, -0.58]} c="#ffd08a" size={1.0} o={0.55} />
    <pointLight position={[0.2, 2.6, -0.6]} intensity={2.2} distance={6} decay={1.5} color="#ffc777" />
  </group>
);


/** Sky dome swap for outdoor sets: night (stars) or dawn (orange) painted in front of the day sky. */
export const Sky: React.FC<{kind: 'night' | 'dawn'}> = ({kind}) => {
  const t = useMemo(() => {
    const cv = document.createElement('canvas');
    cv.width = 1024; cv.height = 512;
    const c = cv.getContext('2d')!;
    const g = c.createLinearGradient(0, 0, 0, 512);
    if (kind === 'night') { g.addColorStop(0, '#0c1033'); g.addColorStop(1, '#3a2f7a'); } else { g.addColorStop(0, '#5a6fb8'); g.addColorStop(0.55, '#ff9a6b'); g.addColorStop(1, '#ffd59a'); }
    c.fillStyle = g; c.fillRect(0, 0, 1024, 512);
    if (kind === 'night') { c.fillStyle = '#fff'; for (let i = 0; i < 120; i++) c.fillRect((i * 263) % 1024, (i * 97) % 300, 2, 2); }
    else { c.fillStyle = 'rgba(255,240,200,0.95)'; c.beginPath(); c.arc(760, 390, 46, 0, Math.PI * 2); c.fill(); }
    const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace; return tx;
  }, [kind]);
  return (
    <mesh position={[0, 6, -13.9]}>
      <planeGeometry args={[60, 16]} />
      <meshBasicMaterial map={t} toneMapped={false} fog={false} />
    </mesh>
  );
};

/** Floodlights on the yard towers + a warm spot on the weight pit. */
export const Floodlights: React.FC = () => (
  <group>
    {[-8, 8].map((x) => (
      <group key={x}>
        <mesh position={[x, 6.6, -7.95]}><planeGeometry args={[1.6, 0.5]} /><meshBasicMaterial color="#fffbe0" toneMapped={false} /></mesh>
        <Glow p={[x, 6.6, -7.8]} c="#fff2c4" size={4.5} o={0.55} />
        <pointLight position={[x * 0.7, 6.2, -6.5]} intensity={40} distance={26} decay={1.6} color="#fff1d0" />
      </group>
    ))}
    <pointLight position={[-4.2, 4.5, -1.2]} intensity={14} distance={10} decay={1.5} color="#ffe2b0" />
  </group>
);
