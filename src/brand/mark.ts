// BUFFNERF ▲▼ mark: a mint "buff" triangle up and a coral "nerf" triangle down, side by side.
export const BN = {
  ink: '#141414',
  navy: '#1B1F3B',
  mint: '#47E1D0', // buff
  coral: '#FF5A5F', // nerf
  yellow: '#FFD23F', // hero
  cream: '#F6E7CF',
  white: '#FFFFFF',
};

export const SERIES = {
  brain: {key: 'brain', name: 'BRAIN BUFF', line: 'Mind upgrades. Real-world limits.', color: '#8B5CF6', meter: 'IQ'},
  social: {key: 'social', name: 'SOCIAL X-RAY', line: 'See what people hide.', color: '#FF4FA3', meter: 'RATING'},
  era: {key: 'era', name: 'WRONG ERA', line: 'Modern item. Wrong century.', color: '#FF8A3D', meter: 'BATTERY'},
  power: {key: 'power', name: 'POWER TAX', line: 'Every power has a price.', color: '#3DDC84', meter: 'LEVEL'},
} as const;
export type SeriesKey = keyof typeof SERIES;

// Triangles in a 100x100 box
export const UP = 'M8 78 L30 22 L52 78 Z';
export const DOWN = 'M48 22 L92 22 L70 78 Z';

export const drawMark = (c: CanvasRenderingContext2D, cx: number, cy: number, scale: number) => {
  c.save();
  c.translate(cx - 50 * scale, cy - 50 * scale);
  c.scale(scale, scale);
  c.lineJoin = 'round';
  c.lineWidth = 7;
  c.strokeStyle = BN.ink;
  c.fillStyle = BN.mint;
  const u = new Path2D(UP);
  c.fill(u);
  c.stroke(u);
  c.fillStyle = BN.coral;
  const d = new Path2D(DOWN);
  c.fill(d);
  c.stroke(d);
  c.restore();
};
