/**
 * Looks at a level in the real app, step by step, also in a hidden tab. Only on the development server: `lab` in the console. The game never loads this file.
 *   await lab.open("crayon", { boss: 1 })        opens it at the boss, or { wave: 2 }, { boss: 2, team: ["lamine", "sprinkle", "dragon"] }, { losses: 1 }. It also opens a world that is not in the order yet.
 *   await lab.play(4, "average")                 so many seconds by a scripted player (sim/players), or "none". The clock stands still between two calls, so take the screenshot then.
 *   await lab.until((s) => s.boss?.act === "draw", 60, "planner")   plays until this is true, at most so many seconds.
 *   await lab.whole("average")                   the whole level: its end, the most draw calls and triangles, and every hint without words.
 *   lab.see()                                    what is asked for now, and the cost of the last picture.
 */
import type { Game, GameState, StarKind, WorldId } from "../contract.ts";
import { keyOf, type Progress } from "../game/progress.ts";
import type { Loop } from "../game/loop.ts";
import type { Controls } from "../game/input.ts";
import { bench } from "../scene/index.ts";
import { PLAYERS } from "../sim/players/index.ts";
import { ownHint } from "../ui/bosses/index.ts";
import { hintLine } from "../ui/words.ts";
import { COMING, LEVELS, WORLDS } from "../worlds/index.ts";

type App = { g: { game: Game | null; loop: Loop | null; controls: Controls | null; whole: boolean }; now: { current: Progress }; start(index: number): Promise<void>; view(): { at: string } };
type Where = { wave?: number; boss?: number; team?: StarKind[]; pals?: number; losses?: number };
const app = (): App => (window as unknown as { __save: App }).__save, wait = (ms: number) => new Promise((r) => setTimeout(r, ms)), DT = 1 / 30;
const state = (): GameState => app().g.game!.state;
let most = { calls: 0, triangles: 0, at: "", trianglePeak: "" }, dumb = new Set<string>(), seed = 5;

function see() {
  const s = state(), info = bench.picture!.renderer.info;
  return { phase: s.phase, wave: s.wave, time: +s.time.toFixed(1), boss: s.boss && `${s.boss.act} ${s.boss.t.toFixed(2)}, stage ${s.boss.stage}`, hint: s.hint, hintAt: s.hintAt, button: s.button, grabs: s.grabs, team: s.units.filter((u) => s.team?.includes(u.id)).map((u) => `${u.kind} ${u.act}`), calls: info.render.calls, triangles: info.render.triangles, page: app().view().at };
}
async function until(done: (s: GameState) => boolean, seconds: number, who = "none"): Promise<string> {
  const { g } = app(), s = state(), hand = PLAYERS[who](seed), controls = g.controls!, read = controls.read; controls.read = (camera) => hand(s, camera);
  try {
    for (let i = 0; i < seconds / DT; i++) {
      if (done(s) || s.phase === "won" || s.phase === "lost") break; g.loop!.frame(DT);
      const { calls, triangles } = bench.picture!.renderer.info.render; if (calls > most.calls) most = { ...most, calls, at: `${s.phase} ${s.boss?.act ?? s.wave}` }; if (triangles > most.triangles) {
        most.triangles = triangles;
        most.trianglePeak = `${s.phase} ${s.boss?.act ?? s.wave} at ${s.time.toFixed(1)}s`;
      }
      if (s.hint && !ownHint(s, s.hint) && !hintLine(s.hint, s.button)) dumb.add(s.hint);
      if (i % 30 === 29) await wait(0);
    }
  } finally { controls.read = read; controls.release(); }
  g.loop?.frame(0); return JSON.stringify(see());
}
export const lab = {
  see, until,
  async open(world: WorldId, at: Where = {}): Promise<string> {
    const { now, start, g } = app(); if (!WORLDS[world]) return `No rules for ${world}: is src/worlds/${world}.ts there, and did you run npm run register?`;
    if (!LEVELS.some((l) => l.world === world)) { LEVELS.push({ world, round: 1 }); if (COMING.includes(world)) COMING.splice(COMING.indexOf(world), 1); }
    const index = LEVELS.findIndex((l) => l.world === world), key = keyOf(LEVELS[index]), levels = Object.fromEntries(LEVELS.slice(0, index).map((l) => [keyOf(l), [true, true, true]])) as Progress["levels"];
    now.current = { ...now.current, levels, pals: at.pals ?? 42, losses: at.losses ? { [key]: at.losses } : {}, met: Object.values(WORLDS).map((w) => w.boss), team: at.team, power: true, pick: true, grab: true, danger: true, begun: at.boss || at.wave ? { key, wave: at.wave ?? 3, bossStage: at.boss, tricks: 0, turned: 0 } : undefined } as Progress;
    most = { calls: 0, triangles: 0, at: "", trianglePeak: "" }; dumb = new Set(); void start(index); for (let i = 0; i < 600; i++) { await wait(100); const page = app().view().at; if (g.game && g.loop && (page === "play" || page === "pause")) { g.loop.run(false); return JSON.stringify(see()); } if (page === "broken") return "broken: see the console"; } return "It did not open in 60 s";
  },
  play: (seconds: number, who = "average") => until(() => false, seconds, who),
  async whole(who = "average", limit = 600): Promise<string> { const last = await until(() => false, limit, who); return `${last}\nmost ${JSON.stringify(most)}, hints without words: ${[...dumb].join() || "none"}`; },
};
Object.assign(window, { lab });
