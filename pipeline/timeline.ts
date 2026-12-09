// Prints the resolved timeline (for the mixer) and writes the render props file.
// Usage: npx tsx pipeline/timeline.ts episodes/<id>/episode.json [short]
import fs from 'fs';
import path from 'path';
import {resolve} from '../src/engine/resolve';

const epPath = process.argv[2];
const dir = path.dirname(epPath);
const episode = JSON.parse(fs.readFileSync(epPath, 'utf8'));
if (process.argv[3] === 'short') episode.format = 'short';
const tPath = path.join(dir, 'timing.json');
const timing = fs.existsSync(tPath) ? JSON.parse(fs.readFileSync(tPath, 'utf8')) : undefined;
const tl = resolve(episode, timing);
fs.mkdirSync(path.join(dir, 'build'), {recursive: true});
const tag = episode.format === 'short' ? 'short' : 'long';
fs.writeFileSync(path.join(dir, 'build', `props-${tag}.json`), JSON.stringify({episode, timing}));
fs.writeFileSync(path.join(dir, 'build', `timeline-${tag}.json`), JSON.stringify({total: tl.total, fps: tl.fps, lines: tl.lines, sfx: tl.sfx, scenes: tl.scenes, music: tl.music}));
console.log(`${tag}: ${tl.total} frames (${(tl.total / tl.fps / 60).toFixed(2)} min), ${tl.shots.length} shots, ${tl.sfx.length} sfx`);
