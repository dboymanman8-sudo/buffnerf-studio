import React, {useMemo} from 'react';
import * as THREE from 'three';

export const canvasTex = (w: number, h: number, draw: (c: CanvasRenderingContext2D) => void, repeat?: [number, number]) => {
  const cv = document.createElement('canvas');
  cv.width = w;
  cv.height = h;
  draw(cv.getContext('2d')!);
  const t = new THREE.CanvasTexture(cv);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  if (repeat) {
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(repeat[0], repeat[1]);
  }
  return t;
};

export const Sign: React.FC<{text: string[]; w: number; h: number; bg: string; fg: string; position: [number, number, number]; rotY?: number; glow?: boolean; size?: number}> = ({text, w, h, bg, fg, position, rotY = 0, glow, size = 120}) => {
  const tex = useMemo(
    () =>
      canvasTex(Math.round(w * 200), Math.round(h * 200), (c) => {
        c.fillStyle = bg;
        c.fillRect(0, 0, c.canvas.width, c.canvas.height);
        c.fillStyle = fg;
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        c.font = `900 ${size}px Mont`;
        if (glow) {
          c.shadowColor = fg;
          c.shadowBlur = 24;
        }
        const lh = c.canvas.height / (text.length + 0.4);
        text.forEach((l, i) => c.fillText(l, c.canvas.width / 2, lh * (i + 0.7)));
      }),
    [text.join('|'), w, h, bg, fg]
  );
  return (
    <mesh position={position} rotation={[0, rotY, 0]}>
      <planeGeometry args={[w, h]} />
      <meshBasicMaterial map={tex} transparent={bg === 'transparent'} toneMapped={false} />
    </mesh>
  );
};

export const L = ({c}: {c: string}) => <meshLambertMaterial color={c} />;

export const TABLES: [number, number][] = [
  [1.6, -2.6],
  [4.4, -2.2],
  [2.2, 0.4],
  [5.0, 0.8],
  [-5.2, 0.6],
];

export const Table: React.FC<{x: number; z: number}> = ({x, z}) => (
  <group position={[x, 0, z]}>
    <mesh position={[0, 0.74, 0]}>
      <cylinderGeometry args={[0.55, 0.55, 0.06, 32]} />
      <L c="#ffffff" />
    </mesh>
    <mesh position={[0, 0.37, 0]}>
      <cylinderGeometry args={[0.05, 0.05, 0.74, 8]} />
      <L c="#9aa0a6" />
    </mesh>
    <mesh position={[0, 0.02, 0]}>
      <cylinderGeometry args={[0.28, 0.28, 0.04, 16]} />
      <L c="#9aa0a6" />
    </mesh>
  </group>
);

export const Chair: React.FC<{x: number; z: number; rotY: number; color: string}> = ({x, z, rotY, color}) => (
  <group position={[x, 0, z]} rotation={[0, rotY, 0]}>
    <mesh position={[0, 0.45, 0]}>
      <boxGeometry args={[0.46, 0.06, 0.46]} />
      <L c={color} />
    </mesh>
    <mesh position={[0, 0.75, -0.21]}>
      <boxGeometry args={[0.46, 0.55, 0.05]} />
      <L c={color} />
    </mesh>
    {[[-0.19, -0.19], [0.19, -0.19], [-0.19, 0.19], [0.19, 0.19]].map(([a, b], i) => (
      <mesh key={i} position={[a, 0.22, b]}>
        <boxGeometry args={[0.05, 0.44, 0.05]} />
        <L c={color} />
      </mesh>
    ))}
  </group>
);

export const Plant: React.FC<{x: number; z: number; s?: number}> = ({x, z, s = 1}) => (
  <group position={[x, 0, z]} scale={s}>
    <mesh position={[0, 0.25, 0]}>
      <cylinderGeometry args={[0.28, 0.22, 0.5, 16]} />
      <L c="#e07a4f" />
    </mesh>
    <mesh position={[0, 0.85, 0]}>
      <sphereGeometry args={[0.45, 16, 12]} />
      <L c="#3fae6a" />
    </mesh>
    <mesh position={[0.2, 1.15, 0.1]}>
      <sphereGeometry args={[0.28, 16, 12]} />
      <L c="#4cc27a" />
    </mesh>
  </group>
);

export const Lamp: React.FC<{x: number; z: number}> = ({x, z}) => (
  <group position={[x, 0, z]}>
    <mesh position={[0, 3.9, 0]}>
      <cylinderGeometry args={[0.01, 0.01, 1.2, 4]} />
      <L c="#333" />
    </mesh>
    <mesh position={[0, 3.25, 0]}>
      <coneGeometry args={[0.28, 0.3, 20, 1, true]} />
      <meshLambertMaterial color="#ffcf4a" side={THREE.DoubleSide} />
    </mesh>
    <mesh position={[0, 3.12, 0]}>
      <sphereGeometry args={[0.1, 12, 8]} />
      <meshBasicMaterial color="#fff6d8" />
    </mesh>
  </group>
);

export const Cafe: React.FC = () => {
  const floor = useMemo(
    () =>
      canvasTex(256, 256, (c) => {
        c.fillStyle = '#fbf6ee';
        c.fillRect(0, 0, 256, 256);
        c.fillStyle = '#bfe6d6';
        c.fillRect(0, 0, 128, 128);
        c.fillRect(128, 128, 128, 128);
      }, [10, 8]),
    []
  );
  return (
    <group>
      {/* floor */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, -0.5]}>
        <planeGeometry args={[20, 16]} />
        <meshLambertMaterial map={floor} />
      </mesh>
      {/* walls */}
      <mesh position={[0, 2.5, -5]}>
        <planeGeometry args={[20, 5]} />
        <L c="#f6e7cf" />
      </mesh>
      <mesh position={[-8, 2.5, -0.5]} rotation={[0, Math.PI / 2, 0]}>
        <planeGeometry args={[16, 5]} />
        <L c="#f1dfc3" />
      </mesh>
      {/* stripes */}
      <mesh position={[0, 1.25, -4.98]}>
        <planeGeometry args={[20, 0.18]} />
        <L c="#ff6f61" />
      </mesh>
      <mesh position={[-7.98, 1.25, -0.5]} rotation={[0, Math.PI / 2, 0]}>
        <planeGeometry args={[16, 0.18]} />
        <L c="#ff6f61" />
      </mesh>
      {/* windows on left wall */}
      {[-2.8, 0.6].map((z) => (
        <group key={z} position={[-7.97, 2.4, z]} rotation={[0, Math.PI / 2, 0]}>
          <mesh>
            <planeGeometry args={[2.4, 1.7]} />
            <meshBasicMaterial color="#bfe4ff" />
          </mesh>
          <mesh position={[0, 0, 0.01]}>
            <planeGeometry args={[0.07, 1.7]} />
            <L c="#ffffff" />
          </mesh>
        </group>
      ))}
      {/* counter */}
      <group position={[-3.6, 0, -3.8]}>
        <mesh position={[0, 0.52, 0]}>
          <boxGeometry args={[5.2, 1.04, 0.9]} />
          <L c="#ff8a7a" />
        </mesh>
        <mesh position={[0, 1.07, 0]}>
          <boxGeometry args={[5.4, 0.07, 1.05]} />
          <L c="#c9925f" />
        </mesh>
        {/* pastry case */}
        <mesh position={[2.2, 1.35, 0]}>
          <boxGeometry args={[1.3, 0.5, 0.75]} />
          <meshLambertMaterial color="#dff4ff" transparent opacity={0.55} />
        </mesh>
        {[1.8, 2.1, 2.4, 2.65].map((x, i) => (
          <mesh key={x} position={[x, 1.18, 0]}>
            <sphereGeometry args={[0.11, 12, 8]} />
            <L c={i % 2 ? '#e8b04a' : '#8a5a3c'} />
          </mesh>
        ))}
        {/* espresso machine */}
        <mesh position={[-1.6, 1.45, -0.1]}>
          <boxGeometry args={[0.9, 0.7, 0.55]} />
          <L c="#c7cdd3" />
        </mesh>
        <mesh position={[-1.6, 1.85, -0.1]}>
          <boxGeometry args={[0.95, 0.08, 0.6]} />
          <L c="#4a4f57" />
        </mesh>
      </group>
      {/* menu board + neon */}
      <Sign text={['ESPRESSO  $3', 'LATTE  $4', 'MUFFIN  $2']} w={3.2} h={1.5} bg="#24413a" fg="#fdf3d8" size={62} position={[-3.6, 3.55, -4.97]} />
      <Sign text={['CORNER CAFÉ']} w={3.4} h={0.8} bg="transparent" fg="#ff4fa3" glow size={120} position={[2.8, 3.7, -4.96]} />
      <Sign text={['OPEN']} w={1.1} h={0.5} bg="#2c2c3a" fg="#5ff0c8" glow size={70} position={[-7.96, 3.6, 0.6]} rotY={Math.PI / 2} />
      {/* furniture */}
      {TABLES.map(([x, z]) => (
        <Table key={`${x}${z}`} x={x} z={z} />
      ))}
      <Plant x={-7.2} z={-4.3} />
      <Plant x={7.2} z={-4.3} s={1.2} />
      <Plant x={-7.2} z={2.4} s={0.9} />
      <Lamp x={-5} z={-3.8} />
      <Lamp x={-3.6} z={-3.8} />
      <Lamp x={-2.2} z={-3.8} />
    </group>
  );
};
