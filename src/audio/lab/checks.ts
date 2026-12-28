/** Measurements in the browser, on the real sound engine. `lab` in the console of lab/index.html. */
import { STEP, type BossId, type GameEvent, type GameState } from "../../contract.ts";
import { JOINING } from "../../game/heroes.ts";
import { ENDING } from "../../scene/museum/ending-times.ts";
import { after, loss, museum, release, win } from "../music/pieces.ts";
import type { Mood, Score } from "../music/score.ts";
import { HEROES, type TeamSound } from "../heroes.ts";
import { BOSSES, WORLDS } from "../places.ts";
import type { Buf } from "../render/dsp.ts";
import { integrated, momentary, truePeak } from "../render/loudness.ts";
import { realLevel } from "./play.ts";
import { DEMOS } from "./everything.ts";
import { BOSS_OF, ready, record, RATE, type Place, type Tape } from "./record.ts";
import { bossAt, JAIL, OCTOPUS, ROBOT, SCRIBBLE, scene, still, wholeLevel, type Scene } from "./script.ts";

const r1 = (x: number) => Math.round(x * 10) / 10;
const part = (x: Float32Array, a: number, b: number) => x.slice(Math.round(a * RATE), Math.round(b * RATE));
/** A second-order filter at the rate of the output. */
function pass(x: Float32Array, kind: "band" | "high", f: number, q: number): Buf {
  const g = Math.tan((Math.PI * f) / RATE), k = 1 / q, c = 1 / (1 + g * (g + k)), o = new Float32Array(x.length); let a = 0, b = 0;
  for (let i = 0; i < x.length; i++) { const v3 = x[i] - b, v1 = c * a + g * c * v3, v2 = b + g * v1; a = 2 * v1 - a; b = 2 * v2 - b; o[i] = kind === "band" ? v1 * k : x[i] - k * v1 - v2; }
  return o;
}
const small = (x: Float32Array) => pass(pass(x, "high", 350, 0.707), "high", 350, 0.707);
const power = (x: Float32Array) => { let s = 0; for (const v of x) s += v * v; return 10 * Math.log10(s / x.length + 1e-12); };
const silence = (x: Float32Array, floor = 0.002) => { let best = 0, run = 0; for (let i = 0; i < x.length; i += 480) { let p = 0; for (let k = i; k < Math.min(x.length, i + 480); k++) p = Math.max(p, Math.abs(x[k])); run = p < floor ? run + 0.01 : 0; best = Math.max(best, run); } return best; };

export const work = async () => Object.fromEntries((await ready).map(([p, ms]) => [p, r1(ms)]));

const music = (where: Place): [string, Score, Partial<Mood>][] => {
  const w = WORLDS[where]!.music, b = BOSSES[BOSS_OF[where]!]!.music;
  return [
    ["title", museum, { rest: true }], ["gallery", museum, {}], ["intro", w, {}], ["wave 1", w, { wave: 1, crooks: 3 }], ["last crook", w, { wave: 1, crooks: 1 }], ["wave 2", w, { wave: 2, crooks: 5 }], ["wave 3, danger", w, { wave: 3, crooks: 7, danger: 1 }],
    ["release", release, {}], ["boss shows himself", b, { stage: -1 }], ["boss 1", b, { stage: 1 }], ["boss 2", b, { stage: 2 }], ["boss 3", b, { stage: 3 }], ["boss 3, open", b, { stage: 3, open: true }], ...[2, 3].flatMap((round): [string, Score, Partial<Mood>][] => (where === "felt" ? [[`round ${round}, intro`, w, { round }], [`round ${round}, wave 3`, w, { wave: 3, crooks: 7, danger: 1, round }], [`round ${round}, boss 1`, b, { stage: 1, round }], [`round ${round}, boss 3`, b, { stage: 3, round }]] : [])), ["win", win, {}], ["loss", loss, {}], ["after", after, {}],
  ];
};
/** Every state of the music for itself. */
export async function tunes(where: Place = "painting") {
  const rows = [];
  for (const [name, score, mood] of music(where)) {
    const s = score.once ? 6 : 40, t = await record(null, s, (d, at) => { if (at === 0) { Object.assign(d.player.mood, mood); d.player.change(score, "now"); } }, where), x = part(t.mix, 0.1, s);
    rows.push({ name, lufs: r1(integrated(x, RATE)), peak: r1(truePeak(x)), loss: r1(power(x) - power(small(x))), rest: r1(silence(part(t.mix, 1, s), 0.01)), voices: t.voices });
  }
  return rows;
}
const quiet = (s: GameState) => { s.units = s.units.filter((u) => u.side === "hero"); return s; };
/** One event in silence. The state is a wave without any bad guy who could talk. */
const one = (e: GameEvent[] | ((s: GameState) => GameEvent[]), prepare?: (s: GameState) => void, where: Place = "painting") => (): Scene => { const s = quiet(still("won", where)); s.units.push(...(["sneak", "shield", "dasher", "grabber"] as const).map((kind, i) => ({ ...s.units[0], id: 10 + i, side: "crook" as const, kind, act: "jailed" as const, look: i, pos: [i, 0, 0] as [number, number, number] }))); prepare?.(s); return scene(s, 4, [{ t: 0.5, do: (g) => (typeof e === "function" ? e(g) : e) }]); };
const near: [number, number, number] = [0, 0, 4], ghostOn = (act: string, solid = 0, stage = 1) => (s: GameState) => { s.boss = { ...bossAt("ghost", act, [], stage), pos: [0, 0, 0], solid }; };
/** A danger that the boss announces himself: his act, the shape, and the name under which he keeps it. */
const attack = (act: string, kind: "line" | "ring", dur = 1.6, mark = "mark", where: Place = "painting", part?: [number, string]) => one((s) => {
  const b = s.boss!; b.act = act; b.x[mark] = 5; if (part) b.parts![part[0]].act = part[1];
  s.warnings.push({ id: 5, pos: part ? [...b.parts![part[0]].pos] : [0, 0, 0], t: 0, dur, shape: kind === "ring" ? { kind, r: 4 } : { kind, to: [0, 0, 8], w: 1 } }); return [{ type: "warn", id: 5 }];
}, on[where], where);
const on: Record<string, (s: GameState) => void> = { ...Object.fromEntries(Object.entries(DEMOS).map(([w, d]) => [w, (s: GameState) => { s.boss = bossAt(d.boss, d.intro[2], d.parts); }])), painting: ghostOn("drift"), comic: (s) => { s.boss = bossAt("word", "march", ["b", "o", "s1", "s2"]); }, popup: (s) => { s.boss = bossAt("pitch", "drift", ["flag1", "flag2", "flag3", "flag4", "ball"]); }, tin: (s) => { s.boss = bossAt("robot", "stroll", ROBOT); }, felt: (s) => { s.boss = bossAt("sock", "look", ["spit", "thread"]); }, mosaic: (s) => { s.boss = bossAt("octopus", "guard", OCTOPUS); Object.assign(s.boss.x, { hits: 1, need: 1 }); }, chalk: (s) => { s.boss = bossAt("vacuum", "still", Array.from({ length: 12 }, () => "line")); Object.assign(s.boss.x, { tight: 0, show: 0 }); }, crayon: (s) => { s.boss = bossAt("scribble", "still", SCRIBBLE); Object.assign(s.boss.x, { left: 3, drawing: 0, drawn0: 0.5, drawn1: 0, rub: 0.5, fig: 1 }); }, origami: (s) => { s.boss = bossAt("dragon", "still"); } };
const flap = (lift: number) => () => { const s = attack("lift", lift === 4 ? "ring" : "line", 1.5, "m0", "origami")(); s.state.boss!.x.lift = lift; return s; };
const tells = (where: Place, what: string, change?: (s: GameState) => void) => one((s) => { change?.(s); return [{ type: "boss", what, pos: s.boss!.pos, stage: 1 }]; }, on[where], where);
/** The third trick in a row and so on. */
const trick = (row: number, route: "bounce" | "partner") => one((s) => { s.score.streak = row; return [{ type: "jailed", pos: JAIL, route, boss: false, left: 2, stars: Math.min(4, row + 1) }]; });
export const MOMENTS: Record<string, () => Scene> = {
  ...Object.fromEntries(Object.entries(DEMOS).flatMap(([w, d]) => Object.entries(d.moments).map(([name, make]) => [`${d.boss}, ${name}`, one(make, on[w], w as Place)]))),
  kick: one([{ type: "kick", unit: 0 }]), juggle: one([{ type: "juggle", unit: 0 }]), ballHit: one([{ type: "ballHit", unit: 10, pos: near, row: 0 }]), "ballHit, third in a row": one([{ type: "ballHit", unit: 10, pos: near, row: 2 }]), "ballBlocked shield": one([{ type: "ballBlocked", pos: near, why: "shield" }]), "lid crook rests": () => scene(quiet(still("won")), 4, [{ t: 0.5, do: (s) => { s.units.push({ ...s.units[0], id: 10, side: "crook", kind: "shield", act: "rest", t: 0, dur: 2.6, pos: near }); } }, { t: 2.46, do: (s) => { s.units.at(-1)!.t = 1.96; } }]), "ballBlocked ghost": one([{ type: "ballBlocked", pos: near, why: "ghost" }]), "ballBlocked wall": one([{ type: "ballBlocked", pos: near, why: "wall" }]),
  ballBounce: one([{ type: "ballBounce", pos: near }]), ballBack: one([{ type: "ballBack" }]), bombThrown: one([{ type: "bombThrown", unit: 1 }]), "bombBurst, none": one([{ type: "bombBurst", pos: near, caught: 0 }]), "bombBurst, two": one([{ type: "bombBurst", pos: near, caught: 2 }]),
  dizzy: one([{ type: "dizzy", unit: 10, pos: near }]), wokeUp: one([{ type: "wokeUp", unit: 10 }]), grab: one([{ type: "grab", unit: 0, victim: 10 }]), spinTurn: one([{ type: "spinTurn", turns: 1 }]), "lock jail": one([{ type: "lock", on: "jail" }]), "lock bounce": one([{ type: "lock", on: "bounce" }]), "lock partner": one([{ type: "lock", on: "partner" }]),
  dart: one((s) => { Object.assign(s.units[0], { act: "grab", t: 0 }); return []; }), "lock, another way": () => scene(quiet(still("won")), 4, [{ t: 0.1, do: (s) => { s.units[0].act = "spin"; s.aim = { heading: 0, power: 1, path: [], lock: "jail" }; return [{ type: "lock", on: "jail" }]; } }, { t: 1.6, do: () => [{ type: "lock", on: "bounce" }] }]),
  "first hit": () => scene(quiet(still("won")), 4, [{ t: 0, do: (s) => { s.units[0].hearts = 2; } }, { t: 0.5, do: (s) => { Object.assign(s.units[0], { hearts: 1, cracked: true }); return [{ type: "squashed", unit: 0, pos: near }]; } }]),
  "out of danger": () => scene(quiet(still("won")), 4, [{ t: 0, do: (s) => { s.units[0].hearts = 1; } }, { t: 0.5, do: (s) => { s.units[0].hearts = 2; return [{ type: "heart", unit: 0, pos: near, hearts: 2 }]; } }]),
  ...Object.fromEntries((Object.keys(HEROES) as BossId[]).flatMap((kind) => ([["power", (s) => { s.powers = [{ id: 1, by: 0, kind, act: HEROES[kind]!.land ?? "", pos: near, vel: [0, 0, 0], heading: 0, r: 1, t: 0, dur: 0.5 }]; return [{ type: "power", unit: 0, kind, what: "start", pos: near }, { type: "power", unit: 0, kind, what: "hit", pos: near, hits: 3 }]; }], ["comes", () => [{ type: "swap", from: 1, to: 0 }]], ["first hit", () => [{ type: "squashed", unit: 0, pos: near }]]] as [string, (s: GameState) => GameEvent[]][]).map(([name, act]) => [`hero ${kind}, ${name}`, one((s) => { s.units[0].kind = kind; return act(s); })]))),
  ...Object.fromEntries([true, false].map((comes) => [comes ? "win, the boss joins" : "win, nobody joins", () => { const ready = JOINING.ready; return scene(quiet(still("boss")), 6, [{ t: 0, do: (s) => { ghostOn("jailed")(s); } }, ...Array.from({ length: 330 }, (_, i) => ({ t: 0.5 + i * STEP, do: (s: GameState) => { s.phase = "won" as const; s.phaseT = i * STEP; if (!i) { JOINING.ready = comes ? ["ghost"] : []; return [{ type: "won" } as GameEvent]; } if (i > 9) JOINING.ready = ready; } }))]); }])),
  "power ready": () => scene(quiet(still("won")), 4, [{ t: 0, do: (s) => { s.powerBack = 0.5; } }, { t: 0.5, do: (s) => { s.powerBack = 1; } }]),
  "spin, whole": () => scene(quiet(still("won")), 4, [{ t: 0.5, do: (s) => { s.units[0].act = "spin"; s.aim = { heading: 0, power: 0, path: [], lock: null }; } }, { t: 2.2, do: (s) => { s.units[0].act = "move"; s.aim = null; } }]),
  "toss jail": one([{ type: "toss", unit: 0, victim: 10, route: "jail" }]), "toss miss": one([{ type: "toss", unit: 0, victim: 10, route: "miss" }]), "toss weak": one([{ type: "toss", unit: 0, victim: 10, route: "weak" }]), bounce: one([{ type: "bounce", pos: near }]), partnerCatch: one([{ type: "partnerCatch", unit: 1, pos: near }]),
  "jailed, straight": one([{ type: "jailed", pos: JAIL, route: "jail", boss: false, left: 2, stars: 1 }]), "jailed, bounce": trick(1, "bounce"), "jailed, partner": trick(1, "partner"), "jailed, 2nd trick in a row": trick(2, "bounce"), "jailed, 3rd": trick(3, "partner"), "jailed, 5th": trick(5, "bounce"), "jailed, boss": one([{ type: "jailed", pos: JAIL, route: "jail", boss: true, left: 0 }], ghostOn("drift", 0, 3)),
  plop: one([{ type: "plop", unit: 10, pos: near }]), swap: one([{ type: "swap", from: 0, to: 1 }]), "warn sack": one((s) => { s.units.find((u) => u.kind === "grabber")!.act = "windup"; s.warnings.push({ id: 5, pos: [3, 0, 0], t: 0, dur: 1.3, shape: { kind: "line", to: [0, 0, 6], w: 1 } }); return [{ type: "warn", id: 5 }]; }), "warn swoop": attack("aim", "line"), "warn boo": attack("draw", "ring", 2), "warn inhale": attack("inhale", "ring", 2.4),
  lunge: one([{ type: "lunge", unit: 13 }]), lungeMissed: one([{ type: "lungeMissed", unit: 13 }]), squashed: one([{ type: "squashed", unit: 0, pos: near }]), turned: one([{ type: "turned", unit: 0, pos: near }]), rescued: one([{ type: "rescued", unit: 0, pos: near }]), sorry: one([{ type: "sorry", unit: 10, pos: near }]), joined: one([{ type: "joined", unit: 2, total: 6 }]),
  wave: one([{ type: "wave", wave: 1 }]), waveDone: one([{ type: "waveDone", wave: 1 }]), propOn: one([{ type: "propOn", id: "lantern-1", pos: near }]), propOff: one([{ type: "propOff", id: "lantern-1", pos: near }]),
  "boss swoop": one((s) => { s.boss!.act = "swoop"; return []; }, ghostOn("drift")), "boss boo": one((s) => { s.boss!.act = "boo"; return []; }, ghostOn("drift")), "boss blow": one((s) => { s.boss!.act = "blow"; return []; }, ghostOn("drift")), "boss solid": one((s) => { s.boss!.solid = 1; return []; }, ghostOn("drift")), "boss dizzy": one((s) => { s.boss!.act = "dizzy"; return []; }, ghostOn("drift")), "boss slip": one((s) => { s.boss!.act = "slip"; return []; }, ghostOn("jailed")), "boss hurt": one((s) => { s.boss!.act = "hurt"; return [{ type: "ballHit", unit: -1, pos: near, row: 1 }]; }, ghostOn("drift")),
  ...Object.fromEntries((["ball", "bomb", "power", "nobody", "partner", "hands"] as const).map((why) => [`refused ${why}`, one([{ type: "refused", why }])])),
  ...Object.fromEntries((["comic", "popup", "tin", "felt"] as const).flatMap((where) => [["on", { type: "propOn", id: "1", pos: near }], ["off", { type: "propOff", id: "1", pos: near }], ["bounce", { type: "bounce", pos: near }]].map(([name, e]) => [`${where} ${{ comic: "door", popup: "stand", tin: "card", felt: "pepper" }[where]} ${name as string}`, one([e as GameEvent], undefined, where)]))),
  "popup tab hits": one((s) => { Object.assign(s.units.find((u) => u.side === "crook")!, { act: "dizzy", t: 0 }); return [{ type: "dizzy", unit: 10, pos: near }, { type: "propOff", id: "1", pos: near }]; }, undefined, "popup"),
  "tin card hits": one((s) => { Object.assign(s.units.find((u) => u.side === "crook")!, { act: "dizzy", t: 0 }); return [{ type: "dizzy", unit: 10, pos: near }, { type: "propOff", id: "1", pos: near }]; }, undefined, "tin"),
  "warn stamp": attack("lift", "ring", 1.65, "m0", "comic"), "warn drops": attack("shiver", "ring", 1.6, "m0", "comic"), "warn charge": attack("apart", "line", 1.5, "m1", "comic", [0, "puff"]), "warn whip": attack("apart", "line", 1.45, "m1", "comic", [2, "curl"]), "warn poke": attack("aim", "line", 1.4, "m1", "popup"), "warn shoot": attack("wind", "line", 1.68, "mb", "popup"), "warn lava": attack("aim", "line", 1.5, "m0", "tin"), "warn lid": attack("erupt", "ring", 2.29, "m1", "tin"), "warn shake": attack("shake", "ring", 1.4, "m1", "felt"), "warn bite": attack("aim", "line", 1.6, "m0", "felt"), "warn spit": attack("load", "line", 1.6, "m0", "felt"), "warn slap": attack("aim", "line", 1.5, "m0", "mosaic"), "warn ink": attack("puff", "ring", 1.6, "m0", "mosaic"),
  "warn float": () => { const s = attack("aim", "line", 1.5, "m0", "mosaic")(); s.state.boss!.x.flies = 1; return s; },
  ...Object.fromEntries(["rise", "sneeze", "stamp", "shake", "nose", "apart", "together", "charge", "crash", "skid", "turnback", "whip", "tangle", "stuck", "letter", "wrong", "spelled"].map((what) => [`word ${what}`, tells("comic", what, (s) => { s.boss!.x.lit = 3; })])),
  "word call": one((s) => { Object.assign(s.boss!, { act: "call", t: 0, dur: 2.2 }); return [{ type: "boss", what: "call", pos: s.boss!.pos, stage: 1 }]; }, on.comic, "comic"), "word belly": one([{ type: "ballBlocked", pos: near, why: "shield" }], on.comic, "comic"),
  ...Object.fromEntries(["rise", "poke", "stick", "tug", "pull", "fall", "open", "shoot", "back", "gulp", "clang", "burp", "getup", "full", "wake", "slip"].map((what) => [`pitch ${what}`, tells("popup", what)])), "pitch gulps and gets up": tells("popup", "gulp", (s) => { s.boss!.act = "getup"; }),
  ...Object.fromEntries(["rise", "load", "shoot", "rest", "stick", "cool", "burn", "back", "clang", "hurt", "belly", "full", "rock", "stuck", "wake", "slip"].map((what) => [`robot ${what}`, tells("tin", what)])),
  "felt pepper swings": one([{ type: "pepperSwing", id: "1", pos: near }], undefined, "felt"),
  ...Object.fromEntries(["rise", "show", "up", "bite", "spit", "hungry", "swallow", "burp", "sick", "pat", "yum", "down", "full", "wake", "slip", "thread", "dive", "miss"].map((what) => [`sock ${what}`, tells("felt", what)])),
  ...Object.fromEntries(["yum", "tied"].map((act) => [`sock stays ${act}`, () => scene(still("won", "felt"), 4, [{ t: 0, do: (s) => { s.units = s.units.filter((u) => u.side === "hero"); on.felt(s); } }, { t: 0.5, do: (s) => { Object.assign(s.boss!, { act, t: 0, dur: 5 }); } }])])),
  "sock tastes a pepper": () => scene(still("won", "felt"), 4, [{ t: 0, do: (s) => { s.units = s.units.filter((u) => u.side === "hero"); on.felt(s); } }, { t: 0.5, do: (s) => { Object.assign(s.boss!, { act: "swallow", x: { ate: 2, gulp: 0 } }); return [{ type: "boss", what: "taste", pos: s.boss!.pos, stage: 1 }]; } }, ...Array.from({ length: 11 }, (_, i) => ({ t: 0.6 + i * 0.1, do: (s: GameState) => { s.boss!.x.gulp = (i + 1) / 12; } })), { t: 1.7, do: (s) => { s.boss!.act = "sick"; } }]),
  "mosaic sponge": one([{ type: "bounce", pos: near }], undefined, "mosaic"),
  "mosaic, the first lid from behind": one((s) => { const u = s.units.find((x) => x.kind === "shield")!; Object.assign(s, { phase: "wave", wave: 1, left: 1 }); u.act = "dizzy"; return [{ type: "ballHit", unit: u.id, pos: near, row: 0 }]; }, undefined, "mosaic"),
  ...Object.fromEntries(["rise", "show", "demo", "slap", "throw", "ink", "peel", "catch", "baffled", "found", "glue", "yawn", "free", "full", "wake", "slip"].map((what) => [`octopus ${what}`, tells("mosaic", what)])),
  ...Object.fromEntries([1, 2, 3].flatMap((hits) => [true, false].map((ball) => [`octopus ${ball ? "ball" : "bomb"} in the gong, ${hits} of 3`, one((s) => { const b = s.boss!; b.act = "bong"; Object.assign(b.x, { hits, need: 3 }); const bong: GameEvent = { type: "boss", what: "bong", pos: b.pos, stage: 3 }; return ball ? [{ type: "ballHit", unit: -1, pos: b.pos, row: 1 }, bong] : [bong, { type: "bombBurst", pos: b.pos, caught: 1 }]; }, on.mosaic, "mosaic")]))),
  "octopus, now!": one((s) => { s.boss!.x.sure = 1; return []; }, on.mosaic, "mosaic"), "octopus stays baffled": () => scene(still("won", "mosaic"), 4, [{ t: 0, do: (s) => { s.units = s.units.filter((u) => u.side === "hero"); on.mosaic(s); } }, { t: 0.5, do: (s) => { Object.assign(s.boss!, { act: "baffled", t: 0, dur: 5 }); } }]),
  "warn suck": attack("swell", "line", 1.5, "m0", "chalk"), "chalk sponge": one([{ type: "bounce", pos: near }], undefined, "chalk"),
  "chalk, led round a peg": one((s) => { s.trail = []; return [{ type: "dizzy", unit: 10, pos: near }]; }, undefined, "chalk"),
  ...Object.fromEntries(["suck", "gulp", "spit", "wipe", "gone", "back", "nearly", "tight", "pop", "plug", "demo", "full", "slip"].map((what) => [`vacuum ${what}`, tells("chalk", what)])),
  ...Object.fromEntries([["draws himself", 0, 3], ["plugs in again", 1.65, 3], ["short entrance", 0, 1.8]].map(([name, t, dur]) => [`vacuum ${name}`, one((s) => { Object.assign(s.boss!, { act: "enter", t, dur }); return []; }, on.chalk, "chalk")])),
  ...Object.fromEntries([0.1, 0.5, 1].map((tight) => [`vacuum rolls, cord ${tight}`, () => scene(still("won", "chalk"), 4, [{ t: 0, do: (s) => { s.units = s.units.filter((u) => u.side === "hero"); on.chalk(s); } }, { t: 0.5, do: (s) => { Object.assign(s.boss!, { act: "follow", t: 0 }); s.boss!.x.tight = tight; } }])])),
  "warn flop": attack("still", "line", 1.42, "m0", "crayon"), "crayon eraser": one([{ type: "bounce", pos: near }], undefined, "crayon"),
  ...Object.fromEntries(["rise", "ready", "rub", "fooled", "done", "flop", "spoiled", "stamp", "tangle", "untangle", "pack", "full", "wake", "pat"].map((what) => [`scribble ${what}`, tells("crayon", what)])), ...Object.fromEntries([3, 0].map((left) => [`scribble snap, ${left} left`, tells("crayon", "snap", (s) => { s.boss!.x.left = left; })])),
  ...Object.fromEntries([[1, "lion"], [2, "rocket"], [3, "butterfly"], [5, "himself"]].map(([fig, name]) => [`scribble stands up, ${name}`, tells("crayon", "stand", (s) => { s.boss!.x.fig = fig as number; })])),
  ...Object.fromEntries(["draw", "tangled", "walk"].map((act) => [`scribble stays ${act}`, () => scene(still("won", "crayon"), 4, [{ t: 0, do: (s) => { s.units = s.units.filter((u) => u.side === "hero"); on.crayon(s); } }, { t: 0.5, do: (s) => { const b = s.boss!; if (act === "walk") b.parts!.at(-1)!.act = act; else Object.assign(b, { act, t: 0 }); } }])])),
  "warn gust": flap(1), "warn toot": flap(3), "warn tail": flap(4), "origami spring": one([{ type: "bounce", pos: near }], undefined, "origami"),
  ...Object.fromEntries(["enter", "gust", "blow", "sweep", "hang", "rustle", "unfold", "pack", "parcel", "feint", "glue", "wake", "slip"].map((what) => [`dragon ${what}`, tells("origami", what)])), ...Object.fromEntries([1, 2, 3, 4].map((n) => [`dragon fold, ${n} in`, tells("origami", "fold", (s) => { ["inL", "inR", "inF", "inT"].slice(0, n).forEach((k) => { s.boss!.x[k] = 1; }); })])),
  "robot sees it come": tells("tin", "back", (s) => { s.boss!.act = "show"; }), "robot, his own foot": tells("tin", "hurt", (s) => { s.boss!.act = "show"; }),
};
/** Each event alone, through the real mixer: loudness, peak, how long it is heard, and how many voices it takes. */
export async function events(names = Object.keys(MOMENTS)) {
  const rows = [], floors = new Map<string, Float32Array>();
  for (const name of names) {
    const s = MOMENTS[name](), where = s.state.setup.world as Place;
    if (!floors.has(where)) floors.set(where, (await record(one([], undefined, where)(), 4)).mix);
    const t = await record(s, 4), x = t.mix.map((v, i) => v - floors.get(where)![i]); // without the air of the place
    let last = 0; for (let i = 0; i < x.length; i++) if (Math.abs(x[i]) > 0.01) last = i;
    let first = 0; while (first < x.length && Math.abs(x[first]) < 0.008) first++;
    rows.push({ name, lufs: r1(momentary(x, RATE)), peak: r1(truePeak(t.mix)), starts: Math.round((first / RATE - 0.5) * 1000), seconds: r1(last / RATE - 0.5), voices: t.voices });
  }
  return rows;
}
/** The page of the team, over the music of the gallery. */
export async function team(sounds: TeamSound[]) {
  const rows = [];
  for (const name of sounds) { const t = await record(null, 6, (d, at) => { if (at === 0) d.place("gallery"); if (Math.abs(at - 2) < 0.001) d.ui(name); }), x = part(t.rest, 2, 6); let last = 0; for (let i = 0; i < x.length; i++) if (Math.abs(x[i]) > 0.01) last = i; rows.push({ name, lufs: r1(momentary(x, RATE)), over: r1(momentary(x, RATE) - momentary(part(t.music, 2.2, 4), RATE)), peak: r1(truePeak(t.mix)), seconds: r1(last / RATE), voices: t.voices }); }
  return rows;
}
/** The ending: loudness of each half second, and the same after a press at `press`. */
export async function ending(press = Infinity) {
  const ten = (Object.keys(HEROES) as BossId[]).slice(0, 10);
  const at = (t: number) => (t < 1 ? -1 : t - 1 > press ? t - 1 - press + ENDING.flash : t - 1), t = await record(null, 16, (d, s) => { if (s === 0) d.place("gallery"); const x = at(s); d.ending(x > ENDING.end ? -1 : x, ten); });
  return { lufs: r1(integrated(t.mix, RATE)), loudest: r1(momentary(t.mix, RATE)), peak: r1(truePeak(t.mix)), voices: t.voices, rows: Array.from({ length: 29 }, (_, i) => ({ second: i / 2, mix: r1(power(part(t.mix, 1 + i / 2, 1.5 + i / 2))), music: r1(power(part(t.music, 1 + i / 2, 1.5 + i / 2))) })) };
}
/** The seconds after a win, in half seconds: nobody joins, the boss joins, and his page comes at `page`. */
export async function winning(page = 3.2) {
  const tape = (name: string, ui: boolean) => record(MOMENTS[name](), 8, (d, t) => { if (ui && Math.abs(t - 0.5 - page) < STEP / 2) d.ui("join:ghost"); }), none = await tape("win, nobody joins", false), only = await tape("win, the boss joins", false), all = await tape("win, the boss joins", true);
  const rows = Array.from({ length: 12 }, (_, i) => { const a = 0.5 + i / 2, loud = (x: Float32Array) => r1(power(part(x, a, a + 0.5))); return { after: i / 2, nobody: loud(none.mix), joins: loud(only.mix), page: loud(all.mix), music: loud(all.music), rest: loud(all.rest) }; });
  // Each new sound alone is the difference of the two tapes (same dice, same frames). It is heard when it stands out in one band.
  const own = only.rest.map((v, i) => v - none.rest[i]), under = none.music.map((v, i) => v + none.rest[i]);
  const heard = ([["puff", 1.15, 0.3], ["whirl", 1.4, 0.6], ["land", 2.05, 0.25]] as const).map(([name, at, long]) => { const a = part(own, 0.5 + at, 0.5 + at + long), b = part(under, 0.5 + at, 0.5 + at + long), best = [500, 800, 1250, 2000, 3150].map((hz) => ({ hz, over: r1(power(pass(a, "band", hz, 1.6)) - power(pass(b, "band", hz, 1.6))) })).reduce((m, y) => (y.over > m.over ? y : m)); return { name, ...best, all: r1(power(a) - power(b)) }; });
  return { peaks: [none, only, all].map((t) => r1(truePeak(t.mix))).join(" "), loudest: [none, only, all].map((t) => r1(momentary(t.mix, RATE))).join(" "), voices: [none, only, all].map((t) => t.voices).join(" "), heard, rows };
}
/** Each danger sign against everything else at the same time, in its best band. The filling belly of the robot is a sign too. */
function signs(t: Tape) {
  const bed = t.music.map((v, i) => v + t.rest[i]), rows = [];
  for (const { t: at, e } of t.events) if (e.type === "warn" || (e.type === "boss" && e.what === "load")) {
    const end = e.type === "warn" ? Math.min(at + 1.2, t.ends.get(e.id) ?? at) : Math.min(at + 1.2, t.events.find((x) => x.t > at && x.e.type === "boss")?.t ?? at); if (end - at < 0.4) continue; // stopped by a kick before one could hear it
    const a = part(t.danger, at + 0.05, end), b = part(bed, at + 0.05, end), all = [500, 800, 1250, 2000, 3150].map((hz) => ({ hz, own: power(pass(a, "band", hz, 1.6)), over: power(pass(a, "band", hz, 1.6)) - power(pass(b, "band", hz, 1.6)) }));
    const best = all.reduce((x, y) => (y.over > x.over && y.own > -45 ? y : x)); rows.push({ at: r1(at), sign: e.type === "warn" ? "warning" : "belly", hz: best.hz, over: r1(best.over), long: r1(end - at),
      with: t.events.filter((x) => x.t > at - 0.4 && x.t < end && x.e !== e).map((x) => `${r1(x.t - at)} ${x.e.type}${x.e.type === "boss" ? ` ${x.e.what}` : ""}`).join(", ") }); // what else was heard
  }
  return rows;
}
/** Where the parts of a real level begin and end. */
const phases = (t: Tape, end: number): [string, number, number][] => { const cut = t.events.flatMap(({ t: at, e }) => (e.type === "wave" ? [[`wave ${e.wave}`, at]] : e.type === "waveDone" ? [["release", at]] : e.type === "boss" && e.what === "rise" ? [["boss", at]] : e.type === "won" || e.type === "lost" ? [[e.type, at]] : [])) as [string, number][]; return cut.map(([n, a], i) => [n, a, cut[i + 1]?.[1] ?? end] as [string, number, number]).filter(([, a, b]) => b - a > 1); };
let last: Tape | null = null;
/** `how` picks a player, a seed and a round for the real rules. Without it the scripted level runs. */
export async function session(how: Parameters<typeof realLevel> | null = null, where: Place = "painting") {
  const played = !!how, s = how ? realLevel(...how) : wholeLevel(where, DEMOS[where]), t = (last = await record(s, s.seconds)), mark: [string, number, number][] = played ? phases(t, s.seconds) : [["intro", 0, 3.2], ["wave 1", 3.2, 39.9], ["release 1", 39.9, 42], ["wave 2", 42, 90.9], ["release 2", 90.9, 93], ["wave 3", 93, 116], ["boss intro", 118.6, 123.4], ["boss 1", 123.4, 144.4], ["boss 2", 144.4, 165.4], ["boss 3", 165.4, 185], ["won", 186, 194]];
  let top = 0, over = 0; for (const v of t.mix) { const a = Math.abs(v); if (a > top) top = a; if (a > 0.815) over++; }
  const slams = t.events.filter(({ e }) => e.type === "jailed").map(({ t: at, e }) => ({ at: r1(at), route: e.type === "jailed" ? e.route : "", lufs: r1(momentary(part(t.mix, at, at + 0.9), RATE)) }));
  return { seconds: s.seconds, lufs: r1(integrated(t.mix, RATE)), truePeak: r1(truePeak(t.mix)), samplePeak: r1(20 * Math.log10(top)), atCeiling: over, loss: r1(power(t.mix) - power(small(t.mix))), voices: t.voices, worstMs: r1(t.worst), usualMs: r1(t.usual),
    parts: mark.map(([name, a, b]) => { const x = part(t.mix, a, b); return { name, lufs: r1(integrated(x, RATE)), loudest: r1(momentary(x, RATE)), music: r1(integrated(part(t.music, a, b), RATE)), silence: r1(silence(part(t.music, a, b))) }; }), slams, signs: signs(t) };
}
/** The last tape as 16 bit numbers, for tools on the desk. */
export const pcm = (which: "mix" | "music" = "mix") => { const x = last![which], o = new Int16Array(x.length); for (let i = 0; i < x.length; i++) o[i] = Math.max(-1, Math.min(1, x[i])) * 32767; return o; };
