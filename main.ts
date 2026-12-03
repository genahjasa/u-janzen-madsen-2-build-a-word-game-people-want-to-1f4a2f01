// Blendsmith's hand-in program (Node 22, standard library only).
//
// It copies this repository's game/ and screenshots/ into /output (or
// $MAKEFUN_OUTPUT_DIR outside the grader) and writes
// /output/dossier.json with buildDossier from vendor/makefun-game.ts,
// the make.fun dossier library copied unchanged from the bounty kit.
// The program only ever writes inside the output directory: it never
// writes back into the repository, so it also works when the repo is
// mounted read-only.
//
// Run it locally with:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, writeFileSync } from "node:fs";
import { closeSync, lstatSync, openSync, readdirSync, readSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import {
  DOSSIER_MAX_BYTES,
  DOSSIER_MAX_IMAGES,
  DossierError,
  GAME_PATH_MAX_BYTES,
  INDEX_HTML_MAX_BYTES,
  buildDossier,
  type DossierCaps,
} from "./vendor/makefun-game.ts";

const repoRoot = fileURLToPath(new URL(".", import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";

mkdirSync(outputDir, { recursive: true });
cpSync(join(repoRoot, "game"), join(outputDir, "game"), { recursive: true });
mkdirSync(join(outputDir, "screenshots"), { recursive: true });
if (existsSync(join(repoRoot, "screenshots"))) {
  cpSync(join(repoRoot, "screenshots"), join(outputDir, "screenshots"), {
    recursive: true,
  });
}

// The gate's own caps: text_max_bytes bounds the dossier text; the
// rest refuse an entry the scorer would refuse (too many or too large
// screenshots, too many or too large game files, or a game path over
// 1000 bytes). game/ plus screenshots/ plus dossier.json share the
// platform's 1000-entry / 64 MiB output cap, so these leave room.
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

try {
  writeFileSync(join(outputDir, "dossier.json"), buildDossier(outputDir, caps));
} catch (err) {
  if (!(err instanceof DossierError)) throw err;
  // buildDossier stops at the first refusal it meets; list every one
  // found instead, each with the path and the cap it breaks, then exit 1.
  console.error(refusalReport(outputDir, caps, err));
  process.exitCode = 1;
}

// ---- refusal reporting (re-checks the output tree like the gate) ----

// Every refusal buildDossier would make of the handed-in tree, one
// line each. It only reads directory listings and each screenshot's
// first 8 bytes, so it is safe to run on a read-only repository copy.
function collectRefusals(dir: string, caps: DossierCaps): string[] {
  const found: string[] = [];
  const fmt = (v: number): string => v.toLocaleString("en-US");
  const isDir = (path: string): boolean => {
    try {
      return lstatSync(path).isDirectory();
    } catch {
      return false;
    }
  };
  const listDir = (path: string, shown: string) => {
    try {
      return readdirSync(path, { withFileTypes: true });
    } catch {
      found.push(`dossier: ${shown} cannot be read`);
      return [];
    }
  };

  // game/: every file, directory and link is an entry; files' sizes sum.
  const gameDir = join(dir, "game");
  if (!isDir(gameDir)) {
    found.push("dossier: game/ is missing or not a directory (static files, index.html at its root)");
  } else {
    const files: { path: string; bytes: number }[] = [];
    const dirs: string[] = [];
    const longPaths: string[] = [];
    const perTop = new Map<string, number>();
    let entries = 0;
    const stack = [""];
    while (stack.length > 0) {
      const rel = stack.pop()!;
      const shown = rel === "" ? "game/" : `game/${rel}/`;
      for (const entry of listDir(rel === "" ? gameDir : join(gameDir, rel), shown)) {
        const path = rel === "" ? entry.name : `${rel}/${entry.name}`;
        if (Buffer.byteLength(path) > (caps.game_path_max_bytes ?? GAME_PATH_MAX_BYTES)) {
          longPaths.push(
            `dossier cap: game/${path} is a path of ${fmt(Buffer.byteLength(path))} bytes (max ${fmt(caps.game_path_max_bytes ?? GAME_PATH_MAX_BYTES)})`,
          );
        }
        entries++;
        const top = path.split("/")[0]!;
        const stat = lstatSync(join(gameDir, path));
        if (stat.isDirectory()) {
          dirs.push(path);
          stack.push(path);
        } else if (stat.isFile()) {
          files.push({ path, bytes: stat.size });
        } else {
          found.push(`dossier: game/${path} is a symbolic link or special file (game/ holds plain files and directories only)`);
        }
        if (rel !== "") perTop.set(top, (perTop.get(top) ?? 0) + 1);
      }
    }
    found.push(...longPaths.slice(0, 5));
    if (longPaths.length > 5) {
      found.push(`dossier cap: ... and ${fmt(longPaths.length - 5)} more paths under game/ over ${fmt(caps.game_path_max_bytes ?? GAME_PATH_MAX_BYTES)} bytes`);
    }
    if (entries > (caps.game_max_files ?? Infinity)) {
      const biggest = [...perTop].sort((a, b) => b[1] - a[1]).slice(0, 3).map(([top, count]) => `game/${top}/ (${fmt(count)})`);
      found.push(`dossier cap: game/ has ${fmt(entries)} files and directories (max ${fmt(caps.game_max_files ?? 0)})${biggest.length > 0 ? `; the most in ${biggest.join(", ")}` : ""}`);
    }
    const total = files.reduce((sum, f) => sum + f.bytes, 0);
    if (total > (caps.game_max_bytes ?? Infinity)) {
      const largest = [...files].sort((a, b) => b.bytes - a.bytes).slice(0, 3).map((f) => `game/${f.path} (${fmt(f.bytes)} bytes)`);
      found.push(`dossier cap: game/'s files come to ${fmt(total)} bytes (max ${fmt(caps.game_max_bytes ?? 0)}); the largest: ${largest.join(", ")}`);
    }
    const index = files.find((f) => f.path === "index.html");
    if (dirs.includes("index.html")) found.push("dossier: game/index.html is a directory, not the page");
    else if (index === undefined) found.push("dossier: game/index.html is missing (the page a browser opens, at game/'s root)");
    else if (index.bytes > INDEX_HTML_MAX_BYTES) found.push(`dossier cap: game/index.html is ${fmt(index.bytes)} bytes (max ${fmt(INDEX_HTML_MAX_BYTES)})`);
  }

  // screenshots/: plain files whose names do not start with '.', in order.
  const shotsDir = join(dir, "screenshots");
  const maxShots = Math.min(caps.screenshots?.max ?? DOSSIER_MAX_IMAGES, DOSSIER_MAX_IMAGES);
  const maxShotBytes = Math.min(caps.screenshots?.max_bytes ?? DOSSIER_MAX_BYTES, DOSSIER_MAX_BYTES);
  if (!isDir(shotsDir)) {
    found.push("dossier: screenshots/ is missing or not a directory (it holds your PNG or JPEG screenshots, the first by name the cover)");
  } else {
    const shots = listDir(shotsDir, "screenshots/")
      .filter((e) => e.isFile() && !e.name.startsWith("."))
      .map((e) => e.name)
      .sort();
    if (shots.length === 0) found.push("dossier: screenshots/ holds no image (the first by name is the cover)");
    if (shots.length > maxShots) found.push(`dossier cap: screenshots/ has ${fmt(shots.length)} files (max ${fmt(maxShots)}): ${shots.join(", ")}`);
    const pngMagic = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
    for (const name of shots) {
      const path = join(shotsDir, name);
      if (!/^[A-Za-z0-9_][A-Za-z0-9._-]{0,127}$/.test(name)) {
        found.push(`dossier: screenshots/${name}: a name is letters, digits and . _ -, 1 to 128 characters, not starting with . or -`);
      }
      if (lstatSync(path).size > maxShotBytes) {
        found.push(`dossier cap: screenshots/${name} is ${fmt(lstatSync(path).size)} bytes (max ${fmt(maxShotBytes)})`);
      }
      const head = Buffer.alloc(8);
      const fd = openSync(path, "r");
      try {
        readSync(fd, head, 0, 8, 0);
      } finally {
        closeSync(fd);
      }
      const isPng = head.equals(pngMagic);
      const isJpeg = head[0] === 0xff && head[1] === 0xd8 && head[2] === 0xff;
      if (!isPng && !isJpeg) {
        found.push(`dossier: screenshots/${name} is neither a PNG nor a JPEG (screenshots/ holds only the images)`);
      }
    }
  }
  return found;
}

// What main.ts prints on stderr when buildDossier refuses: every
// refusal found above, then buildDossier's own words.
function refusalReport(dir: string, caps: DossierCaps, err: Error): string {
  let found: string[] = [];
  try {
    found = collectRefusals(dir, caps);
  } catch {
    // A file that went away mid-walk: buildDossier's own words below
    // still name what it refused.
  }
  if (found.length === 0) return `main.ts: no dossier.json written: ${err.message}`;
  return [
    `main.ts: no dossier.json written: buildDossier refuses this entry (${found.length === 1 ? "1 reason" : `${found.length} reasons`}):`,
    ...found.map((line) => `  ${line}`),
    `(buildDossier stopped at the first it met: ${err.message})`,
  ].join("\n");
}
