/**
 * The balance table: many seeds for each scripted player, in several processes at once.
 *   node tests/balance.ts [--seeds 100] [--world painting] [--round 1] [--who beginner,average] [--jobs 4] [--boss] [--losses 0] [--limit 600] [--trial '{"grabberGap":0.5}']
 * "reached": came to the boss on the first try. "in 3": won within three tries, each from where the last one ended.
 */
import { spawn } from "node:child_process";
import { fileURLToPath } from "node:url";
import type { LevelSetup, WorldId } from "../src/contract.ts";
import { again, run, type Run } from "../src/sim/players/run.ts";

const arg = (name: string, other: string) => {
  const i = process.argv.indexOf(`--${name}`);
  return i < 0 ? other : (process.argv[i + 1] ?? "");
};
const seeds = Number(arg("seeds", "100"));
const round = Number(arg("round", "1")) as 1 | 2 | 3;
const jobs = Number(arg("jobs", "4"));
const losses = Number(arg("losses", "0"));
const boss = process.argv.includes("--boss");
const world = arg("world", "painting") as WorldId;
/** As many as have joined by then: all worlds in round 1 come first. */
const pals = Number(arg("pals", String(round > 1 ? 42 : { painting: 3, comic: 18, popup: 33, tin: 42 }[world as "painting"] ?? 42)));
const who = arg("who", "none,masher,holder,tapper,circler,beginner,average,planner").split(",");
const trial = JSON.parse(arg("trial", "{}"));
const only = arg("part", "");

type Row = { who: string; tries: Run[] };
const LIMIT = Number(arg("limit", "600"));

if (only !== "") {
  const part = Number(only);
  for (const name of who) {
    for (let seed = 1; seed <= seeds; seed++) {
      if (seed % jobs !== part) continue;
      let setup: LevelSetup = { world, round, seed, pals, losses, help: 0, first: round === 1 && world === "painting", ...(boss ? { from: { wave: 3, bossStage: 1 } } : {}) };
      const tries: Run[] = [];
      for (let i = 0; i < 3; i++) {
        const r = run(setup, name, LIMIT, trial);
        tries.push(r);
        if (r.end !== "lost") break;
        setup = again(setup, r);
      }
      process.stdout.write(`${JSON.stringify({ who: name, tries } satisfies Row)}\n`);
    }
  }
} else {
  const rows: Row[] = [];
  const started = Date.now();
  await Promise.all(Array.from({ length: jobs }, (_, part) => new Promise<void>((done, fail) => {
    const child = spawn(process.execPath, [fileURLToPath(import.meta.url), ...process.argv.slice(2), "--part", String(part)], { stdio: ["ignore", "pipe", "inherit"] });
    let text = "";
    child.stdout.on("data", (d) => (text += d));
    child.on("close", (code) => {
      if (code) return fail(new Error(`part ${part} ended with ${code}`));
      for (const line of text.split("\n")) if (line) rows.push(JSON.parse(line));
      done();
    });
  })));
  const mean = (v: number[]) => (v.length ? v.reduce((a, b) => a + b, 0) / v.length : NaN);
  const pct = (v: number) => `${Math.round(v * 100)}%`;
  const sec = (v: number) => (Number.isNaN(v) ? "-" : v.toFixed(1));
  const table = who.map((name) => {
    const mine = rows.filter((r) => r.who === name);
    const first = mine.map((r) => r.tries[0]);
    const won = first.filter((r) => r.end === "won");
    const met = mine.filter((r) => r.tries.some((t) => t.bossStage > 0));
    const count = (e: string) => mean(first.map((r) => r.events[e] ?? 0));
    return {
      player: name,
      reached: pct(mean(first.map((r) => (r.bossStage > 0 ? 1 : 0)))),
      "won 1st": pct(won.length / first.length),
      "in 3": pct(mean(mine.map((r) => (r.tries.some((t) => t.end === "won") ? 1 : 0)))),
      "in 3 of met": met.length ? pct(mean(met.map((r) => (r.tries.some((t) => t.end === "won") ? 1 : 0)))) : "-",
      late: pct(mean(first.map((r) => (r.end === "late" ? 1 : 0)))),
      stars: sec(mean(won.map((r) => r.stars))),
      tricks: sec(mean(won.map((r) => r.tricks))),
      time: sec(mean(won.map((r) => r.time))),
      waves: [0, 1, 2].map((i) => sec(mean(first.filter((r) => r.waveTimes.length > i + 1 || r.bossStage > 0).map((r) => r.waveTimes[i] ?? NaN)))).join("/"),
      boss: sec(mean(won.map((r) => r.bossTime))),
      act: sec(mean(first.map((r) => r.firstAct))),
      jail: sec(mean(first.filter((r) => r.firstJail > 0).map((r) => r.firstJail))),
      empty: `${sec(mean(first.map((r) => r.empty)))}<${sec(Math.max(...first.map((r) => r.empty)))}`,
      hits: sec(count("squashed")),
      // How many of them there were on average in each wave and at the boss, over all who played it.
      turned: [0, 1, 2, 3].map((i) => {
        const there = first.filter((r) => (i < 3 ? r.waveTimes.length > i : r.bossTime > 0));
        return there.length ? sec(mean(there.map((r) => r.turned[i] ?? 0))) : "-";
      }).join("/"),
      me: sec(mean(first.map((r) => r.turnedMe))),
      "2 warn": pct(mean(first.map((r) => r.crowded / Math.max(1, r.play)))),
      kicks: pct(mean(first.filter((r) => r.marked > 0).map((r) => r.landed / r.marked))),
    };
  });
  console.table(table);
  console.log(`${rows.length} players in ${((Date.now() - started) / 1000).toFixed(0)} s, ${world}, round ${round}, pals ${pals}, losses ${losses}${boss ? ", boss only" : ""}`);
}
