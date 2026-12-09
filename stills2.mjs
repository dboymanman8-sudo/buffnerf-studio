import {bundle} from '@remotion/bundler';
import {renderStill, selectComposition} from '@remotion/renderer';
import path from 'path';
const [id, ...frames] = process.argv.slice(2);
const serveUrl = await bundle({entryPoint: path.resolve('src/index.ts')});
import fs from 'fs';
const inputProps = process.env.PROPS ? JSON.parse(fs.readFileSync(process.env.PROPS, 'utf8')) : undefined;
const opts = {serveUrl, id, inputProps, browserExecutable: process.env.LOCAL_CHROME || null, chromiumOptions: {gl: 'swangle'}};
const composition = await selectComposition(opts);
console.log('duration', composition.durationInFrames);
for (const f of frames.map(Number)) {
  await renderStill({...opts, composition, frame: f, output: `out/t_${process.env.TAG || id}_${String(f).padStart(4, '0')}.jpg`, imageFormat: 'jpeg', scale: 0.5});
  console.log('ok', f);
}
