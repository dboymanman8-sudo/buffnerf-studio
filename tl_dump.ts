import {resolve} from './src/engine/resolve';
import fs from 'fs';
const ep = JSON.parse(fs.readFileSync(process.argv[2], 'utf8'));
if (process.argv[3] === 'short') ep.format = 'short';
const timing = fs.existsSync(process.argv[4] ?? '') ? JSON.parse(fs.readFileSync(process.argv[4], 'utf8')) : undefined;
const tl = resolve(ep, timing);
console.log(JSON.stringify({total: tl.total, shots: tl.shots.map((s) => [s.start, s.dur, s.shot.kind, (s.shot as any).cam ?? ''])}));
