// The Cartographer's Study — escape room entry point (Node 22+, no dependencies).
//
//   node main.ts              hand the entry in: copy game/ and screenshots/ to
//                             /output (MAKEFUN_OUTPUT_DIR overrides it locally)
//                             and write dossier.json with the vendored make.fun
//                             library, as the bounty scorer expects
//   node main.ts --serve      serve the game at http://localhost:8080
//   PORT=3000 node main.ts --serve
//   node main.ts --selftest   verify the bundled game files are intact
//
// The game itself is fully static (game/index.html, inline CSS/JS/SVG,
// WebAudio-synthesised sound) and needs no network access to play.
// You can also just open game/index.html directly in a desktop browser.

import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { cpSync, existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, normalize } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDossier, type DossierCaps } from "./vendor/makefun-game.ts";

const root: string = dirname(fileURLToPath(import.meta.url));
const gameDir: string = join(root, "game");

const MIME: Record<string, string> = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".png": "image/png",
  ".svg": "image/svg+xml",
  ".json": "application/json",
};

function selftest(): void {
  const indexPath = join(gameDir, "index.html");
  if (!existsSync(indexPath)) {
    console.error("FAIL: game/index.html is missing");
    process.exit(1);
  }
  const html = readFileSync(indexPath, "utf8");
  const checks: Array<[string, boolean]> = [
    ["single-file game present", html.length > 20000],
    ["keypad lock wired", html.includes("KEYPAD_CODE")],
    ["dial safe wired", html.includes("DIAL_CODE")],
    ["inventory present", html.includes("renderInventory")],
    ["no external resources", !/(src|href)\s*=\s*"https?:\/\//.test(html)],
    ["screenshots bundled", existsSync(join(root, "screenshots"))],
  ];
  let ok = true;
  for (const [name, pass] of checks) {
    console.log(`${pass ? "PASS" : "FAIL"}  ${name}`);
    ok = ok && pass;
  }
  process.exit(ok ? 0 : 1);
}

function handIn(): void {
  const out = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
  mkdirSync(out, { recursive: true });
  cpSync(gameDir, join(out, "game"), { recursive: true });
  mkdirSync(join(out, "screenshots"), { recursive: true });
  if (existsSync(join(root, "screenshots"))) {
    cpSync(join(root, "screenshots"), join(out, "screenshots"), { recursive: true });
  }
  // The scorer's own caps: only text_max_bytes shapes the dossier bytes; the
  // others refuse an entry the scorer would refuse.
  const caps: DossierCaps = {
    text_max_bytes: 163840,
    screenshots: { max: 4, max_bytes: 262144 },
    game_max_files: 993,
    game_max_bytes: 50331648,
    game_path_max_bytes: 1000,
  };
  writeFileSync(join(out, "dossier.json"), buildDossier(out, caps));
  console.log(`Handed in: game/, screenshots/ and dossier.json written to ${out}`);
}

function serve(): void {
  const port: number = Number(process.env.PORT ?? 8080);
  const server = createServer(async (req, res) => {
    try {
      const url = new URL(req.url ?? "/", "http://localhost");
      const rel = url.pathname === "/" ? "index.html" : url.pathname.slice(1);
      const filePath = normalize(join(gameDir, rel));
      if (!filePath.startsWith(gameDir)) {
        res.writeHead(403).end("Forbidden");
        return;
      }
      const data = await readFile(filePath);
      const ext = filePath.slice(filePath.lastIndexOf("."));
      res.writeHead(200, { "Content-Type": MIME[ext] ?? "application/octet-stream" });
      res.end(data);
    } catch {
      res.writeHead(404, { "Content-Type": "text/plain" }).end("Not found");
    }
  });
  server.listen(port, () => {
    console.log(`The Cartographer's Study — http://localhost:${port}`);
  });
}

if (process.argv.includes("--selftest")) {
  selftest();
} else if (process.argv.includes("--serve")) {
  serve();
} else {
  handIn();
}
