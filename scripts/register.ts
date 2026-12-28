/**
 * Writes the registers: which worlds, bosses, powers and so on exist. A file of a level that has the name of its world or its boss, in one of these folders,
 * is found here. Run `npm run register` after adding or removing one. The files `all.ts` are written by this script: never edit them, and never put them into a patch.
 */
import { spawnSync } from "node:child_process";
import { existsSync, readdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { NAMES } from "../src/names.ts";

const root = join(import.meta.dirname, "..");
const ids = { WorldId: NAMES.map((n): string => n[0]), BossId: NAMES.map((n): string => n[1]) };
const HEAD = "/** Written by scripts/register.ts from the files in this folder. Do not edit it: run `npm run register`. */\n";

type Table = { dir: string; by: keyof typeof ids; name: string; /** Type of an entry, and the file that has it. */ type: string; from: string; /** Large: the built game loads each one with its level (`rulesLater` in vite.config.ts), through a function of this name. */ later?: string };
const TABLES: Table[] = [
  { dir: "src/worlds", by: "WorldId", name: "WORLDS", type: "WorldSpec", from: "../contract.ts" },
  { dir: "src/sim/bosses", by: "BossId", name: "BOSSES", type: "BossRules", from: "./boss.ts", later: "loadRules" },
  { dir: "src/sim/levels", by: "WorldId", name: "LEVEL_TABLES", type: "LevelTable[]", from: "./index.ts", later: "loadWaves" },
  { dir: "src/sim/powers", by: "BossId", name: "POWERS", type: "Power", from: "./shared.ts", later: "loadPower" },
  { dir: "src/sim/players/fights", by: "BossId", name: "OWN_FIGHTS", type: "Fight", from: "../fights.ts" },
  { dir: "src/ui/bosses", by: "BossId", name: "BOSS_SIGNS", type: "BossSigns", from: "./types.ts" },
  { dir: "src/audio/levels", by: "BossId", name: "LEVEL_SOUNDS", type: "LevelSound", from: "./types.ts" },
];
/** Names of files only, for what is loaded later or lies in `public`. */
const LISTS: { file: string; by: keyof typeof ids; name: string; there(id: string): boolean; about: string }[] = [
  { file: "src/game/all.ts", by: "BossId", name: "HEROES_READY", there: (id) => existsSync(join(root, `src/scene/heroes/${id}.ts`)) && existsSync(join(root, `src/sim/powers/${id}.ts`)), about: "Bosses with a power and a figure as a hero" },
  { file: "src/scene/museum/all.ts", by: "WorldId", name: "BIN_FRAMES", there: (id) => existsSync(join(root, `public/models/world/art-${id}.bin`)), about: "Worlds with a frame in public/models/world/art-<world>.bin" },
];

export function registers(): Record<string, string> {
  const out: Record<string, string> = {};
  for (const t of TABLES) {
    const files = existsSync(join(root, t.dir)) ? readdirSync(join(root, t.dir)) : [], here = ids[t.by].filter((id) => files.includes(`${id}.ts`)), up = "../".repeat(t.dir.split("/").length - 1), type = t.type.replace("[]", "");
    const types = t.from.endsWith("contract.ts") ? `import type { ${t.by}, ${type} } from "${t.from}";\n` : `import type { ${t.by} } from "${up}contract.ts";\nimport type { ${type} } from "${t.from}";\n`;
    out[`${t.dir}/all.ts`] = `${HEAD}${types}${here.map((id) => `import { ${id} } from "./${id}.ts";\n`).join("")}\nexport const ${t.name}: Partial<Record<${t.by}, ${t.type}>> = {\n${here.map((id) => `  ${id},\n`).join("")}};\n`;
    if (t.later) out[`${t.dir}/all.ts`] += `/** Here everything is there already. In the built game this gets the file of one of them. */\nexport const ${t.later} = async (_id: ${t.by}): Promise<void> => {};\n`;
  }
  for (const l of LISTS) { const depth = l.file.split("/").length - 2; out[l.file] = `/** Written by scripts/register.ts. Do not edit it: run \`npm run register\`. ${l.about}. */\nimport type { ${l.by} } from "${"../".repeat(depth)}contract.ts";\n\nexport const ${l.name}: ${l.by}[] = [\n${ids[l.by].filter(l.there).map((id) => `  "${id}",\n`).join("")}];\n`; }
  return out;
}
/** The picture of each world once more, tiny, for the map of the museum: public/models/world/small-<world>.webp, about 5 KB. Those that are missing or older than their picture. */
const PICTURES = join(root, "public/models/world"), small = (world: string): string => join(PICTURES, `small-${world}.webp`);
export const smallMissing = (): string[] => readdirSync(PICTURES).flatMap((f) => { const world = /^view-([a-z]+)\.webp$/.exec(f)?.[1]; return world && !existsSync(small(world)) ? [world] : []; });
function drawSmall(): void {
  for (const f of readdirSync(PICTURES)) {
    const world = /^view-([a-z]+)\.webp$/.exec(f)?.[1], from = join(PICTURES, f); if (!world || (existsSync(small(world)) && statSync(small(world)).mtimeMs >= statSync(from).mtimeMs)) continue;
    const done = spawnSync("cwebp", ["-quiet", "-m", "6", "-sharp_yuv", "-q", "72", "-resize", "192", "120", from, "-o", small(world)]);
    if (done.status !== 0) { console.error(`No small picture of ${world}: this needs the program cwebp`); process.exitCode = 1; return; } console.log(`wrote small-${world}.webp`);
  }
}
if (process.argv[1] === import.meta.filename) drawSmall();
if (process.argv[1] === import.meta.filename) for (const [file, text] of Object.entries(registers())) {
  const path = join(root, file); if (existsSync(path) && readFileSync(path, "utf8") === text) continue;
  writeFileSync(path, text); console.log(`wrote ${file}`);
}
