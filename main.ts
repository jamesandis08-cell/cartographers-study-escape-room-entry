import * as fs from 'node:fs';
import * as path from 'node:path';
import * as http from 'node:http';
import { buildDossier, type DossierCaps } from './vendor/makefun-game.ts';

const GAME_DIR = path.resolve(process.cwd(), 'game');
const SCREENSHOTS_DIR = path.resolve(process.cwd(), 'screenshots');
const OUT_DIR = process.env.MAKEFUN_OUTPUT_DIR || '/output';

const CAPS: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

function ensureDir(dir: string) {
  fs.mkdirSync(dir, { recursive: true });
}

function copyDir(src: string, dest: string) {
  if (!fs.existsSync(src)) return;
  ensureDir(dest);
  for (const entry of fs.readdirSync(src, { withFileTypes: true })) {
    const s = path.join(src, entry.name);
    const d = path.join(dest, entry.name);
    if (entry.isDirectory()) copyDir(s, d);
    else fs.copyFileSync(s, d);
  }
}

function defaultRun() {
  ensureDir(OUT_DIR);
  copyDir(GAME_DIR, path.join(OUT_DIR, 'game'));
  copyDir(SCREENSHOTS_DIR, path.join(OUT_DIR, 'screenshots'));

  const result = buildDossier(OUT_DIR, CAPS);
  const dossier = result && typeof (result as Promise<unknown>).then === 'function'
    ? (result as Promise<unknown>)
    : Promise.resolve(result);

  dossier.then((d: unknown) => {
    fs.writeFileSync(path.join(OUT_DIR, 'dossier.json'), JSON.stringify(d, null, 2));
    console.log('Dossier written to', path.join(OUT_DIR, 'dossier.json'));
  }).catch((err: unknown) => {
    console.error('buildDossier failed:', err);
    process.exit(1);
  });
}

const MIME: Record<string, string> = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript',
  '.css': 'text/css',
  '.svg': 'image/svg+xml',
  '.json': 'application/json',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.ico': 'image/x-icon',
  '.txt': 'text/plain',
};

function serve() {
  const root = process.cwd();
  const server = http.createServer((req, res) => {
    const raw = req.url === '/' || !req.url ? '/game/index.html' : req.url;
    const normalized = path.normalize(raw);
    if (normalized.startsWith('..') || path.isAbsolute(normalized) || normalized.includes('..')) {
      res.statusCode = 403;
      res.end('Forbidden');
      return;
    }
    const filePath = path.resolve(root, normalized);
    if (!filePath.startsWith(root + path.sep) && filePath !== root) {
      res.statusCode = 403;
      res.end('Forbidden');
      return;
    }
    try {
      if (!fs.existsSync(filePath) || !fs.statSync(filePath).isFile()) {
        res.statusCode = 404;
        res.end('Not found');
        return;
      }
      const ext = path.extname(filePath).toLowerCase();
      res.setHeader('Content-Type', MIME[ext] || 'application/octet-stream');
      fs.createReadStream(filePath).pipe(res);
    } catch {
      res.statusCode = 500;
      res.end('Server error');
    }
  });
  server.listen(8080, () => console.log('Static server on http://localhost:8080 (serving game/index.html)'));
}

function selftest() {
  const gamePath = path.join(GAME_DIR, 'index.html');
  let ok = true;

  function check(name: string, needle: string) {
    if (fs.existsSync(gamePath)) {
      const src = fs.readFileSync(gamePath, 'utf8');
      if (src.includes(needle)) {
        console.log(`PASS: ${name}`);
      } else {
        console.log(`FAIL: ${name} (missing '${needle}')`);
        ok = false;
      }
    } else {
      console.log(`FAIL: ${name} (game/index.html missing)`);
      ok = false;
    }
  }

  if (!fs.existsSync(gamePath)) {
    console.log('FAIL: game/index.html missing');
    process.exit(1);
  }

  check('Lock 1 code 0725', '0725');
  check('Lock 2 combo 8-5-3', '8-5-3');
  check('Lock 2 digits 853', '853');
  check('Win logic showWin', 'showWin');
  check('Iron key item', 'iron key');
  check('Win screen', 'Escape!');
  check('Hint system', 'showHint');
  check('Lamp toggle', 'toggleLamp');
  check('Keypad handler', 'openKeypad');
  check('Safe handler', 'openSafeModal');

  if (ok) {
    console.log('SELFTEST PASS');
    process.exit(0);
  } else {
    console.log('SELFTEST FAIL');
    process.exit(1);
  }
}

const args = process.argv.slice(2);
if (args.includes('--serve')) serve();
else if (args.includes('--selftest')) selftest();
else defaultRun();