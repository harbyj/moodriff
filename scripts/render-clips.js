/* Dev tool: renders the stand-in clips and full-chain films as MP4.
 * Needs: a web export served on :8088 (npx expo export -p web, then any
 * static server with SPA fallback), Chrome, ffmpeg, and playwright-core.
 *   node scripts/render-clips.js /path/to/chrome
 */
const { chromium } = require('playwright-core');
const { execFileSync } = require('child_process');
const fs = require('fs');
const path = require('path');

const FPS = 24;
const OUT = path.join(__dirname, '..', 'assets', 'clips');
const FILMS = path.join(__dirname, '..', 'assets', 'films');
const TMP = fs.mkdtempSync('/tmp/mr-render-');

const FILM_LIST = [
  { key: 'red-cup:noor,mateo,sam', title: 'Pass the red cup', links: ['rc-noor', 'rc-mateo', 'rc-sam'] },
  { key: 'red-cup:noor,mateo,ada,jonas', title: 'Pass the red cup', links: ['rc-noor', 'rc-mateo', 'rc-ada', 'rc-jonas'] },
  { key: 'red-cup:noor,mateo,sam,you', title: 'Pass the red cup', links: ['rc-noor', 'rc-mateo', 'rc-sam', 'you-standin'] },
  { key: 'red-cup:noor,mateo,sam,you,yuna', title: 'Pass the red cup', links: ['rc-noor', 'rc-mateo', 'rc-sam', 'you-standin', 'red-cup-later-yuna'] },
  { key: 'red-cup:noor,mateo,sam,you,yuna,lucas,amara,elif', title: 'Pass the red cup', links: ['rc-noor', 'rc-mateo', 'rc-sam', 'you-standin', 'red-cup-later-yuna', 'red-cup-later-lucas', 'red-cup-later-amara', 'red-cup-later-elif'] },
  { key: 'doorway:yuna,lucas,elif,kenji', title: 'Tiny dance in a doorway', links: ['dw-yuna', 'dw-lucas', 'dw-elif', 'dw-kenji'] },
  { key: 'window:elif,sofia,priya', title: 'Morning light, one window each', links: ['wn-elif', 'wn-sofia', 'wn-priya'] },
];
const AUTHOR = (id) => (id === 'you-standin' ? 'you' : id.replace(/^(rc|dw|wn)-/, '').replace(/^red-cup-later-/, ''));

(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  fs.mkdirSync(FILMS, { recursive: true });
  const b = await chromium.launch({ executablePath: process.argv[2] || '/usr/bin/google-chrome', args: ['--no-sandbox'] });
  const p = await (await b.newContext({ viewport: { width: 540, height: 960 }, deviceScaleFactor: 1 })).newPage();
  await p.goto('http://127.0.0.1:8088/render', { waitUntil: 'networkidle' });
  await p.waitForFunction(() => globalThis.__links);
  const ids = FILM_LIST.flatMap((f) => f.links).filter((v, i, a) => a.indexOf(v) === i);
  const durs = JSON.parse(process.env.DURS || '{}');
  for (const id of ids) {
    const d = durs[id];
    const dir = path.join(TMP, id);
    fs.mkdirSync(dir);
    const n = Math.round(d * FPS);
    for (let i = 0; i < n; i++) {
      await p.evaluate(([id, t]) => globalThis.__job({ kind: 'clip', linkId: id, t }), [id, i / (n - 1)]);
      await p.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
      await p.screenshot({ path: path.join(dir, `${String(i).padStart(4, '0')}.jpg`), type: 'jpeg', quality: 88 });
    }
    execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-framerate', String(FPS), '-i', path.join(dir, '%04d.jpg'), '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '27', '-preset', 'veryfast', '-movflags', '+faststart', path.join(OUT, `${id}.mp4`)]);
    console.log('clip', id, d);
  }
  for (const f of FILM_LIST) {
    const cardJpg = path.join(TMP, `${f.key.replace(/[:,]/g, '_')}.jpg`);
    await p.evaluate(([authors, title]) => globalThis.__job({ kind: 'credits', authors, title }), [f.links.map(AUTHOR), f.title]);
    await p.waitForTimeout(300);
    await p.screenshot({ path: cardJpg, type: 'jpeg', quality: 92 });
    const card = cardJpg.replace('.jpg', '.mp4');
    execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-loop', '1', '-framerate', String(FPS), '-t', '3', '-i', cardJpg, '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '27', '-preset', 'veryfast', card]);
    // Whip-pan between links (slideleft), then the credits card.
    const inputs = [...f.links.map((id) => path.join(OUT, `${id}.mp4`)), card];
    const lens = [...f.links.map((id) => durs[id]), 3];
    const X = 0.35;
    let filter = '';
    let prev = '[0:v]';
    let offset = 0;
    for (let i = 1; i < inputs.length; i++) {
      offset += lens[i - 1] - X;
      const outLbl = i === inputs.length - 1 ? '[v]' : `[x${i}]`;
      const tr = i === inputs.length - 1 ? 'fade' : 'slideleft';
      filter += `${prev}[${i}:v]xfade=transition=${tr}:duration=${X}:offset=${offset.toFixed(3)}${outLbl};`;
      prev = outLbl;
    }
    const args = ['-y', '-loglevel', 'error'];
    inputs.forEach((i) => args.push('-i', i));
    args.push('-filter_complex', filter.slice(0, -1), '-map', '[v]', '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '28', '-preset', 'veryfast', '-movflags', '+faststart', path.join(FILMS, `${f.key.replace(/[:,]/g, '_')}.mp4`));
    execFileSync('ffmpeg', args);
    console.log('film', f.key);
  }
  await b.close();
})();
