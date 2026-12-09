import {bundle} from '@remotion/bundler';
import {renderStill, selectComposition} from '@remotion/renderer';
import path from 'path';
const frames = process.argv.slice(2).map(Number);
const serveUrl = await bundle({entryPoint: path.resolve('src/index.ts')});
const opts = {serveUrl, id: 'Pilot', browserExecutable: process.env.LOCAL_CHROME || null, chromiumOptions: {gl: 'swangle'}};
const composition = await selectComposition(opts);
for (const f of frames) {
  await renderStill({...opts, composition, frame: f, output: `out/s_${String(f).padStart(4,'0')}.jpg`, imageFormat: 'jpeg', scale: 0.5});
  console.log('ok', f);
}
