// Re-render a list of frames at full size (used to patch bad frames in a finished render).
import {bundle} from '@remotion/bundler';
import {renderStill, selectComposition} from '@remotion/renderer';
import path from 'path';
import fs from 'fs';
const [id, listFile, outDir] = process.argv.slice(2);
const frames = JSON.parse(fs.readFileSync(listFile, 'utf8')).bad;
fs.mkdirSync(outDir, {recursive: true});
const serveUrl = await bundle({entryPoint: path.resolve('src/index.ts')});
const inputProps = JSON.parse(fs.readFileSync(process.env.PROPS, 'utf8'));
const opts = {serveUrl, id, inputProps, browserExecutable: process.env.LOCAL_CHROME || null, chromiumOptions: {gl: 'swangle'}};
const composition = await selectComposition(opts);
let k = 0;
for (const f of frames) {
  const out = `${outDir}/f_${String(f).padStart(5, '0')}.png`;
  if (!fs.existsSync(out)) await renderStill({...opts, composition, frame: f, output: out, imageFormat: 'png'});
  if (++k % 50 === 0) console.log('fixed', k, '/', frames.length);
}
console.log('all done', frames.length);
