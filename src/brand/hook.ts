// THE CATCH hook mark. Drawn in a 100x120 box centred on (cx, cy).
export const HOOK_PATH = 'M62 18 V74 A25 25 0 0 1 12 74 V44 M12 44 L25 60';
export const drawHook = (c: CanvasRenderingContext2D, cx: number, cy: number, scale: number, color: string) => {
  c.save();
  c.translate(cx - 50 * scale, cy - 60 * scale);
  c.scale(scale, scale);
  c.strokeStyle = color;
  c.lineWidth = 13;
  c.lineCap = 'round';
  c.lineJoin = 'round';
  c.stroke(new Path2D(HOOK_PATH));
  c.lineWidth = 9;
  c.beginPath();
  c.arc(62, 11, 8, 0, Math.PI * 2);
  c.stroke();
  c.restore();
};
