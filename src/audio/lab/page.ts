/** Every moment and every piece of music, one button each. */
import { STEP, type BossId } from "../../contract.ts";
import { HEROES } from "../heroes.ts";
import { createAudio } from "../index.ts";
import * as checks from "./checks.ts";
import { BOSS_OF, DEMOS, type Place } from "./everything.ts";
import { wholeLevel, type Scene } from "./script.ts";

const audio = createAudio(), main = document.querySelector("#main")!, now = document.querySelector("#now")!;
let run: { s: Scene; t: number; last: number } | null = null;
setInterval(() => {
  if (!run) return;
  const t = performance.now();
  for (let n = Math.min(20, Math.floor((t - run.last) / 1000 / STEP)); n > 0; n--) { run.last += STEP * 1000; run.t += STEP; audio.frame(STEP, run.s.state, run.s.step(run.t), 0); }
  if (run.t > run.s.seconds) { run = null; audio.frame(0, null, []); }
  now.textContent = `${run ? `${run.t.toFixed(0)} s, ${run.s.state.phase}` : "stopped"}, ${audio.director?.player.playing ?? "no music"}, ${audio.director?.voices.count() ?? 0} voices`;
}, 16);
function section(name: string, list: [string, () => void][]) {
  const h = document.createElement("h2"), row = document.createElement("div"); h.textContent = name; main.append(h, row);
  for (const [text, act] of list) { const b = document.createElement("button"); b.textContent = text; b.onclick = () => { audio.unlock(); act(); }; row.append(b); }
}
const play = (make: () => Scene) => () => { audio.frame(0, null, []); const s = make(); audio.place(s.state.setup.world); run = { s, t: 0, last: performance.now() }; };
section("Places", [["Title", () => { run = null; audio.place("title"); }], ["Gallery", () => { run = null; audio.place("gallery"); }], ...(Object.keys(BOSS_OF) as Place[]).map((w): [string, () => void] => [`Whole level, ${w}`, play(() => wholeLevel(w, DEMOS[w]))]), ["Stop", () => { run = null; audio.frame(0, null, []); audio.place(null); }]]);
section("Menus", (["tap", "back", "open", "locked", "star", "enter", "swipe"] as const).map((s) => [s, () => audio.ui(s)]));
section("Team", (Object.keys(HEROES) as BossId[]).flatMap((k) => (["join", "pick", "drop"] as const).map((w): [string, () => void] => [`${w} ${k}`, () => audio.ui(`${w}:${k}`)])));
section("Events", Object.entries(checks.MOMENTS).map(([name, make]) => [name, play(make)]));
Object.assign(window, { lab: checks, audio });
