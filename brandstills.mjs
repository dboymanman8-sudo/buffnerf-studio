import {bundle} from '@remotion/bundler';
import {renderStill, selectComposition} from '@remotion/renderer';
import path from 'path';
const ids = process.argv.slice(2);
const serveUrl = await bundle({entryPoint: path.resolve('src/index.ts')});
for (const id of ids) {
  const opts = {serveUrl, id, browserExecutable: process.env.LOCAL_CHROME || null, chromiumOptions: {gl: 'swangle'}};
  const composition = await selectComposition(opts);
  const png = ['Logo', 'Watermark'].includes(id);
  await renderStill({...opts, composition, frame: id === 'Sting' ? 50 : id === 'BNSting' ? 50 : id.startsWith('Card') ? 40 : 0, output: `out/bn/${id}.${png ? 'png' : 'png'}`, imageFormat: 'png'});
  console.log('ok', id);
}
