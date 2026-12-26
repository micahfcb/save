/** A level that plays itself, for the tests of the sound: about three minutes, with every kind of event. It is no rule book, only something to listen to. */
import type { Act, Boss, CrookKind, GameEvent, GameState, HeroKind, Unit, V3, WorldId } from "../../contract.ts";
import { STEP } from "../../contract.ts";

const spot = (n: number): V3 => [9 * Math.sin(n * 2.4), 0, -2 + 8 * Math.cos(n * 1.7)];
export const JAIL: V3 = [0, 0, -14];
const unit = (id: number, side: Unit["side"], kind: HeroKind | CrookKind, act: Act): Unit => ({ id, side, kind, pos: side === "hero" ? [id - 2, 0, 6] : spot(id), vel: [0, 0, 0], heading: 0, act, t: 0, dur: 0, look: id });

export function still(phase: GameState["phase"] = "wave", world: WorldId = "painting"): GameState {
  return {
    setup: { world, round: 1, seed: 1, pals: 3, losses: 0, help: 0 }, phase, time: 0, phaseT: 0, wave: 0, waves: 3,
    units: [unit(0, "hero", "lamine", "move"), unit(1, "hero", "sprinkle", "move"), unit(2, "hero", "pal", "move"), unit(3, "hero", "pal", "move"), unit(4, "hero", "pal", "move")],
    active: 0, partner: 1, ball: { pos: [0, 0, 6], vel: [0, 0, 0], state: "ready", back: 1 }, bombs: [], patches: [], bombBack: 1, aim: null, button: "kick", target: null, warnings: [],
    props: [], boss: null, jail: { inside: 0, door: 0 }, left: 0, score: { stars: 0, tricks: 0, turned: 0, caught: 0 }, hint: null, events: [],
  };
}
export type Item = { t: number; do: (s: GameState) => GameEvent[] | void };
export type Scene = { state: GameState; seconds: number; step(t: number): GameEvent[] };
/** Runs a list of moments on the fixed steps of the game. */
export function scene(state: GameState, seconds: number, items: Item[]): Scene {
  const list = items.sort((a, b) => a.t - b.t); let i = 0;
  return { state, seconds, step(t) {
    const out: GameEvent[] = [];
    while (i < list.length && list[i].t <= t + 1e-6) out.push(...(list[i++].do(state) ?? []));
    state.time = t; state.phaseT += STEP;
    for (const w of state.warnings) w.t += STEP;
    if (state.boss) state.boss.t += STEP;
    state.warnings = state.warnings.filter((w) => w.t < w.dur);
    const u = state.units.find((x) => x.id === state.active);
    if (u?.act === "spin" && state.aim) state.aim.power = Math.min(1, state.aim.power + STEP / 0.8);
    return out;
  } };
}
const find = (s: GameState, id: number) => s.units.find((u) => u.id === id)!;
type Route = "jail" | "bounce" | "partner" | "miss" | "weak";
/** The door shuts, and tricks in a row pay more and more. */
function slam(s: GameState, route: "jail" | "bounce" | "partner", boss: boolean): GameEvent {
  s.score.streak = route === "jail" ? 0 : (s.score.streak ?? 0) + 1;
  return { type: "jailed", pos: JAIL, route, boss, left: s.left, stars: Math.min(4, 1 + s.score.streak) };
}
/** One catch from the kick to the slam, 5.2 s. */
export function catchOne(at: number, id: number, route: Route, withBomb = false, victim = id): Item[] {
  const own = victim < 0, set = (s: GameState, act: Act) => { if (own) s.boss!.act = act === "carried" ? "carried" : act === "flying" ? "flying" : s.boss!.act; else find(s, victim).act = act; }, pos = (s: GameState) => (own ? s.boss!.pos : find(s, victim).pos);
  const end = at + 4.1, list: Item[] = [
    { t: at, do: (s) => (withBomb ? [{ type: "bombThrown", unit: 1 }] : [{ type: "kick", unit: s.active }]) },
    { t: at + 0.42, do: (s) => { set(s, withBomb ? "stuck" : "dizzy"); return withBomb ? [{ type: "bombBurst", pos: pos(s), caught: 2 }] : [{ type: "ballHit", unit: victim, pos: pos(s), row: 0 }, { type: "dizzy", unit: victim, pos: pos(s) }]; } },
    { t: at + 1.5, do: () => [{ type: "ballBack" }] },
    { t: at + 1.8, do: (s) => { set(s, "carried"); find(s, s.active).act = "carry"; return [{ type: "grab", unit: s.active, victim }]; } },
    { t: at + 2.2, do: (s) => { find(s, s.active).act = "spin"; s.aim = { heading: 0, power: 0, path: [], lock: null }; } },
    { t: at + 3.4, do: (s) => { const lock = route === "jail" || route === "bounce" || route === "partner" ? route : null; s.aim!.lock = lock; return [{ type: "spinTurn", turns: 1 }, { type: "lock", on: lock }]; } },
    { t: at + 3.7, do: (s) => { set(s, "flying"); find(s, s.active).act = "toss"; s.aim = null; return [{ type: "toss", unit: s.active, victim, route }]; } },
    { t: at + 5, do: (s) => { find(s, s.active).act = "move"; } },
  ];
  if (route === "bounce") list.push({ t: end, do: () => [{ type: "bounce", pos: [8.5, 0, -13] }] });
  if (route === "partner") list.push({ t: end, do: () => [{ type: "partnerCatch", unit: 1, pos: [2, 0, -12] }] });
  const done = end + (route === "jail" ? 0.15 : 0.42);
  if (route === "miss" || route === "weak") list.push({ t: done, do: (s) => { set(s, "plop"); return [{ type: "plop", unit: victim, pos: [4, 0, 0] }]; } }, { t: done + 0.8, do: (s) => { set(s, "flee"); } });
  else list.push({ t: done, do: (s) => { if (own) s.boss!.act = "jailed"; else { find(s, victim).act = "jailed"; s.left--; } s.jail.inside++; return [slam(s, route, own)]; } });
  return list;
}
export const sack = (at: number, id: number, hit: "miss" | "squashed" | "turned", hero = 0): Item[] => [
  { t: at, do: (s) => { const u = find(s, id); u.act = "windup"; s.warnings.push({ id: 100 + at, shape: { kind: "line", to: [0, 0, 6], w: 1 }, pos: u.pos, t: 0, dur: 1.3 }); return [{ type: "warn", id: 100 + at }]; } },
  { t: at + 1.3, do: (s) => { find(s, id).act = "lunge"; return [{ type: "lunge", unit: id }]; } },
  { t: at + 1.62, do: (s) => { const u = find(s, id), h = find(s, hero); if (hit === "miss") { u.act = "flat"; return [{ type: "lungeMissed", unit: id }]; } u.act = "hunt"; h.cracked = true; if (hit === "turned") { h.act = "turned"; h.side = "crook"; } return [{ type: hit, unit: hero, pos: h.pos }]; } },
];
const crooks = (s: GameState, n: number, from: number, kinds: CrookKind[]) => { for (let i = 0; i < n; i++) s.units.push(unit(from + i, "crook", kinds[i % kinds.length], i % 3 ? "flee" : "hide")); s.left = n; };
const phase = (t: number, p: GameState["phase"], more?: Item["do"]): Item => ({ t, do: (s) => { s.phase = p; s.phaseT = 0; return more?.(s); } });
const free = (t: number, ids: number[]): Item[] => [
  { t, do: (s) => [{ type: "waveDone", wave: s.wave }] }, phase(t, "release"),
  ...ids.flatMap((id, i) => [
    { t: t + 1, do: (s: GameState): GameEvent[] => { find(s, id).act = "sorry"; return [{ type: "sorry", unit: id, pos: [0, 0, -12] }]; } },
    { t: t + 2.1, do: (s: GameState): GameEvent[] => { const u = find(s, id); u.side = "hero"; u.kind = "pal"; u.act = "cheer"; return [{ type: "joined", unit: id, total: 5 + i }]; } }]),
];
export const warn = (t: number, id: number, act: string, ring: boolean, dur: number, mark = "mark"): Item => ({ t, do: (s) => { s.boss!.act = act; s.boss!.x[mark] = id; s.warnings.push({ id, shape: ring ? { kind: "ring", r: 5 } : { kind: "line", to: [0, 0, 6], w: 2 }, pos: s.boss!.pos, t: 0, dur }); return [{ type: "warn", id }]; } });
export const act = (t: number, a: string, more: Partial<NonNullable<GameState["boss"]>> = {}, e: GameEvent[] = []): Item => ({ t, do: (s) => { Object.assign(s.boss!, more, { act: a }); return e; } });
const lamp = (t: number, on: boolean): Item => ({ t, do: () => [{ type: on ? "propOn" : "propOff", id: "lantern-1", pos: [-6.5, 0, -5] }] });

export const tells = (t: number, what: string, change?: (b: Boss) => void): Item => ({ t, do: (s) => { const b = s.boss!; change?.(b); return [{ type: "boss", what, pos: b.pos, stage: b.stage }]; } });
const lines = (t: number, id: number, part: number, act: string, mark: string, dur: number): Item => ({ t, do: (s) => { const p = s.boss!.parts![part]; p.act = act; s.boss!.x[mark] = id; s.warnings.push({ id, shape: { kind: "line", to: [0, 0, 8], w: 1.4 }, pos: [...p.pos], t: 0, dur }); return [{ type: "warn", id }]; } });
const part = (i: number, a: string) => (b: Boss) => { b.parts![i].act = a; };

/** One stage of each boss, 21 s: his dangers, the answer of the heroes, and the way to the jail. `last` ends the fight. */
const ghostStage = (t: number, n: number, last: boolean): Item[] => [
  warn(t + 0.75, 900 + n, "aim", false, 1.6), act(t + 2.35, "swoop"), act(t + 3.6, "drift"),
  { t: t + 3.8, do: () => [{ type: "kick", unit: 0 }] }, { t: t + 4.2, do: (g) => [{ type: "ballBlocked", pos: g.boss!.pos, why: "ghost" }] },
  ...(n > 1 ? [warn(t + 4.8, 910 + n, "draw", true, 1.4), act(t + 6.2, "boo"), act(t + 7, "drift")] : []),
  ...(n > 2 ? [warn(t + 7.1, 920 + n, "inhale", true, 1.7), act(t + 8.8, "blow"), lamp(t + 8.9, false), act(t + 9.6, "drift")] : []),
  { t: t + 9.8, do: () => [{ type: "kick", unit: 0 }] }, lamp(t + 10.1, true), act(t + 11.6, "drift", { solid: 1 }),
  { t: t + 13.2, do: () => [{ type: "kick", unit: 0 }] }, act(t + 13.6, "dizzy", { size: 0.3 }, [{ type: "ballHit", unit: -1, pos: [0, 0, -4], row: 0 }, { type: "dizzy", unit: -1, pos: [0, 0, -4] }]),
  ...catchOne(t + 14, -1, "jail", false, -1).filter((i) => i.t > t + 15.7),
  ...(last ? [] : [act(t + 19.4, "slip", { solid: 0, size: 1 }), act(t + 21.4, "drift", { stage: n + 1 })]),
];
const jailLetters = (t: number, letters: number[], right: boolean): Item => ({ t, do: (g) => {
  const b = g.boss!; for (const i of letters) { Object.assign(b.parts![i], { act: "jailed", pos: [...JAIL] }); b.x.last = i; b.x.free--; } if (right) b.x.lit += letters.length;
  const e: GameEvent[] = letters.map(() => slam(g, "jail", true)); e.push({ type: "boss", what: right ? "letter" : "wrong", pos: JAIL, stage: b.stage });
  if (b.x.free <= 0) { b.act = "jailed"; e.push({ type: "boss", what: "spelled", pos: JAIL, stage: b.stage }); } return e; } });
const wordStage = (t: number, n: number, last: boolean): Item[] => [
  act(t + 0.1, "march"), warn(t + 0.8, 900 + n, "lift", true, 1.7, "m0"), act(t + 2.5, "stamp"), tells(t + 2.9, "stamp", (b) => { b.act = "rest"; }),
  ...(n > 1 ? [warn(t + 3.6, 910 + n, "shiver", true, 1.6, "m0"), tells(t + 5.2, "shake", (b) => { b.act = "shake"; })] : [tells(t + 4, "nose")]), { t: t + 5.8, do: (g) => { g.boss!.act = "rest"; g.boss!.x.nose = 1; } },
  { t: t + 6, do: () => [{ type: "kick", unit: 0 }] }, { t: t + 6.4, do: (g) => { const b = g.boss!; b.act = "apart"; b.x.nose = 0; for (const p of b.parts!) if (p.act !== "jailed") p.act = "sway"; if (b.parts![1].act !== "jailed") b.parts![1].act = "roll"; return [{ type: "ballHit", unit: -1, pos: b.pos, row: 0 }]; } },
  lines(t + 8, 920 + n, n === 1 ? 0 : 2, n === 1 ? "puff" : "curl", "m1", 1.5), tells(t + 9.5, n === 1 ? "charge" : "whip"), ...(n === 1 ? [tells(t + 10.2, "crash", part(0, "wedged"))] : []), ...(n === 2 ? [tells(t + 8.6, "turnback")] : []),
  { t: t + 12, do: () => [{ type: "kick", unit: 0 }] }, { t: t + 12.4, do: (g) => { const b = g.boss!, i = [0, 1, 2][n - 1]; b.parts![i].act = n > 2 ? "tangled" : "dizzy"; const e: GameEvent[] = [{ type: "ballHit", unit: -2 - i, pos: [2, 0, -3], row: 0 }]; e.push(n > 2 ? { type: "boss", what: "tangle", pos: b.pos, stage: n } : { type: "dizzy", unit: -2 - i, pos: b.pos }); return e; } },
  { t: t + 14, do: () => [{ type: "grab", unit: 0, victim: -1 - n }] }, { t: t + 15.4, do: () => [{ type: "toss", unit: 0, victim: -1 - n, route: "jail" }] }, jailLetters(t + 16, n > 2 ? [2, 3] : [n - 1], true),
  ...(last ? [] : [act(t + 17.6, "call", { t: 0, dur: 2.2 }), tells(t + 19.8, "together", (b) => { b.act = "march"; b.stage++; })]),
];
const pitchStage = (t: number, n: number, last: boolean): Item[] => [
  warn(t + 0.8, 900 + n, "aim", false, 1.4, "m1"), warn(t + 0.8, 905 + n, "aim", false, 1.4, "m2"), act(t + 2.2, "poke"), tells(t + 2.4, "stick"), act(t + 2.5, "tug"),
  tells(t + 4.4, "pull"), tells(t + 4.9, "fall", (b) => { b.act = "fall"; }), tells(t + 5.6, "open", (b) => { b.act = "lying"; b.x.mouth = 1; }), { t: t + 6.4, do: () => [{ type: "kick", unit: 0 }] },
  ...(n > 1 ? [act(t + 6.8, "gulp"), act(t + 7.8, "getup"), act(t + 8.6, "drift", {}), warn(t + 9, 910 + n, "wind", false, 1.7, "mb"), act(t + 10.7, "shoot"), act(t + 11, "gape"), { t: t + 11.6, do: () => [{ type: "kick", unit: 0 }] } as Item, tells(t + 11.9, "back")] : []),
  ...(n > 2 ? [tells(t + 8, "clang")] : []),
  act(t + 12.6, "gulp"), tells(t + 13.2, "full", (b) => { b.act = "dizzy"; b.x.mouth = 0; }), ...catchOne(t + 14, -1, "jail", false, -1).filter((i) => i.t > t + 15.7),
  ...(last ? [] : [act(t + 19.4, "slip"), act(t + 21.4, "drift", { stage: n + 1 })]),
];
const robotStage = (t: number, n: number, last: boolean): Item[] => [
  act(t + 0.1, "load", { t: 0, dur: 1.9 }), ...[0.4, 0.8, 1.2, 1.6].map((s) => ({ t: t + s, do: (g: GameState) => { g.boss!.x.lava = s / 1.9; } })), warn(t + 2, 900 + n, "aim", false, 1.5, "m0"), act(t + 3.5, "shoot"), tells(t + 4.2, "stick", (b) => { b.x.lava = 0; }), act(t + 4.3, "rest"), tells(t + 5.5, "cool", part(4, "ready")),
  { t: t + 6, do: () => [{ type: "kick", unit: 0 }] }, { t: t + 6.4, do: (g) => { g.boss!.parts![4].act = "back"; return [{ type: "ballHit", unit: -6, pos: [0, 1, 0], row: 1 }, { type: "boss", what: "back", pos: [0, 1, 0], stage: n }]; } },
  ...(n > 1 ? [{ t: t + 6.9, do: (g: GameState): GameEvent[] => { g.boss!.act = "hurt"; return [{ type: "ballHit", unit: -1, pos: g.boss!.pos, row: 1 }, { type: "boss", what: "belly", pos: g.boss!.pos, stage: n }]; } }, act(t + 8.1, "stroll"), warn(t + 8.6, 910 + n, "erupt", true, 2.29, "m1"), ...[10.9, 11.1, 11.3].map((s) => tells(t + s, "rock"))] : [act(t + 8, "stroll"), tells(t + 9, "clang")]),
  { t: t + 13, do: (g) => { const b = g.boss!; b.act = "dizzy"; b.parts![4].act = "none"; return [{ type: "ballHit", unit: -1, pos: b.pos, row: 1 }, { type: "dizzy", unit: -1, pos: b.pos }, { type: "boss", what: "full", pos: b.pos, stage: n }]; } }, ...catchOne(t + 14, -1, "jail", false, -1).filter((i) => i.t > t + 15.7),
  ...(last ? [] : [act(t + 19.4, "slip"), act(t + 21.4, "stroll", { stage: n + 1 })]),
];
const sockStage = (t: number, n: number, last: boolean): Item[] => {
  const pepper = (at: number): Item[] => [
    { t: at, do: () => [{ type: "kick", unit: 0 }] }, { t: at + 0.3, do: () => [{ type: "propOff", id: "pepper-1", pos: [3, 0, 3] }] },
    { t: at + 0.9, do: (g) => { const b = g.boss!; b.act = "swallow"; b.t = b.x.gulp = 0; b.x.ate = 2; return [{ type: "ballHit", unit: -1, pos: b.pos, row: 1 }, { type: "boss", what: "taste", pos: b.pos, stage: n }]; } },
    ...[0.3, 0.6, 0.9, 1.1].map((s) => ({ t: at + 0.9 + s, do: (g: GameState) => { g.boss!.x.gulp = s / 1.2; } })), act(at + 2.1, "sick", { x: { ate: 0 } }),
  ];
  return [
    warn(t + 0.1, 900 + n, "shake", true, 1.4, "m1"), act(t + 1.5, "up"), act(t + 2.1, "look"), warn(t + 2.9, 910 + n, n === 2 ? "load" : "aim", false, 1.6, "m0"), act(t + 4.5, n === 2 ? "spit" : "bite"),
    act(t + 5, "hungry"), ...(n === 1 ? [act(t + 6, "swallow", { x: { ate: 1, gulp: 0 } }), act(t + 7.2, "burp"), act(t + 8.8, "down")] : [...pepper(t + 5.4), act(t + 8.8, "down")]), ...pepper(t + 10.4),
    { t: t + 13.7, do: (g) => { const b = g.boss!; b.act = "dizzy"; return [{ type: "dizzy", unit: -1, pos: b.pos }, { type: "boss", what: "full", pos: b.pos, stage: n }]; } }, ...catchOne(t + 14, -1, "jail", false, -1).filter((i) => i.t > t + 15.7),
    ...(last ? [] : [act(t + 19.4, "slip"), act(t + 20.9, "under", { stage: n + 1 })]),
  ];
};
const octopusStage = (t: number, n: number, last: boolean): Item[] => {
  const gong = (at: number, hits: number, bomb = false): Item[] => [
    { t: at - 0.4, do: () => [bomb ? { type: "bombThrown", unit: 1 } : { type: "kick", unit: 0 }] },
    { t: at, do: (g) => { const b = g.boss!; b.act = "bong"; b.x.hits = hits; b.x.sure = 0; const bong: GameEvent = { type: "boss", what: "bong", pos: b.pos, stage: n }; return bomb ? [bong, { type: "bombBurst", pos: b.pos, caught: 1 }] : [{ type: "ballHit", unit: -1, pos: b.pos, row: 1 }, bong]; } },
  ];
  const fooled = (at: number): Item[] => [{ t: at - 0.6, do: (g) => { g.boss!.x.sure = 1; } }, { t: at, do: (g) => { const b = g.boss!, to = g.active ? 0 : 1, from = g.active; g.active = to; Object.assign(b, { act: "baffled", t: 0, dur: 5 }); b.x.sure = 0; return [{ type: "swap", from, to }, { type: "boss", what: "baffled", pos: b.pos, stage: n }]; } }];
  return [
    { t: t + 0.1, do: (g) => { Object.assign(g.boss!.x, { need: n, hits: 0, flies: n === 2 ? 1 : 0, sure: 0 }); } }, warn(t + 0.8, 900 + n, n === 3 ? "puff" : "aim", n === 3, 1.6, "m0"), act(t + 2.4, ["slap", "throw", "ink"][n - 1]), act(t + 2.8, "peel"), act(t + 3.8, "guard"),
    { t: t + 4, do: () => [{ type: "kick", unit: 0 }] }, tells(t + 4.4, "catch", (b) => { b.act = "catch"; }), act(t + 5.6, "guard"),
    ...fooled(t + 7), ...(n > 2 ? gong(t + 8.2, n - 2, true) : []), ...(n > 2 ? [act(t + 9.4, "guard")] : []), ...(n > 1 ? [...fooled(t + 9.7), ...gong(t + 10.6, n - 1), act(t + 11.4, "guard"), ...fooled(t + 11.8)] : []), ...gong(t + 12.8, n),
    { t: t + 14, do: (g) => { const b = g.boss!; b.act = "dizzy"; g.active = 0; return [{ type: "dizzy", unit: -1, pos: b.pos }, { type: "boss", what: "full", pos: b.pos, stage: n }]; } }, ...catchOne(t + 14, -1, "jail", false, -1).filter((i) => i.t > t + 15.7),
    ...(last ? [] : [act(t + 19.4, "slip"), act(t + 20.7, "guard", { stage: n + 1 })]),
  ];
};
const vacuumStage = (t: number, n: number, last: boolean): Item[] => {
  const turn = (at: number, tight: number): Item => ({ t: at, do: (g) => { g.boss!.x.tight = tight; } });
  return [
    { t: t + 0.05, do: (g) => { Object.assign(g.boss!, { act: "follow", x: { ...g.boss!.x, show: 0, tight: 0 } }); } }, warn(t + 0.8, 900 + n, "swell", false, 1.5, "m0"), tells(t + 2.3, "suck", (b) => { b.act = "suck"; }), act(t + 3.5, "still"), act(t + 4, "follow"),
    { t: t + 4.4, do: () => [{ type: "kick", unit: 0 }] }, tells(t + 4.8, "gulp", (b) => { b.act = "gulp"; }), tells(t + 5.6, "spit", (b) => { b.act = "spit"; }), act(t + 6.2, "follow"),
    ...(n > 2 ? [tells(t + 6.6, "wipe", (b) => { b.act = "wipe"; }), tells(t + 8.6, "gone", (b) => { b.act = "follow"; })] : []),
    ...[0.1, 0.25, 0.4, 0.55].map((x, i) => turn(t + 8.7 + i * 0.6, x)), tells(t + 11, "nearly", (b) => { b.x.tight = 0.7; }), tells(t + 11.7, "tight", (b) => { b.act = "tight"; }), tells(t + 12.9, "plug", (b) => { b.act = "pop"; b.x.tight = 0; }),
    { t: t + 14, do: (g) => { const b = g.boss!; b.act = "dizzy"; return [{ type: "dizzy", unit: -1, pos: b.pos }, { type: "boss", what: "full", pos: b.pos, stage: n }]; } }, ...catchOne(t + 14, -1, "jail", false, -1).filter((i) => i.t > t + 15.7),
    ...(last ? [] : [act(t + 19.4, "slip"), { t: t + 20.9, do: (g: GameState) => { Object.assign(g.boss!, { act: "enter", t: 0, dur: 3, stage: n + 1 }); } }]),
  ];
};
const dragonStage = (t: number, n: number, last: boolean): Item[] => {
  const FLAPS = ["", "inL", "inR", "inF", "inT"], HITS = ["", "gust", "gust", "blow", "sweep"];
  const flap = (at: number, lift: number, wrong: boolean): Item[] => [
    { t: at - 0.02, do: (g) => { g.boss!.x.lift = lift; } }, warn(at, 900 + 10 * n + lift, "lift", lift === 4, 1.5, "m0"), act(at + 1.5, HITS[lift]), act(at + 3, "hang"),
    ...(wrong ? [act(at + 3.3, "rustle"), act(at + 3.9, "hang")] : []), { t: at + 4.1, do: () => [{ type: "kick", unit: 0 }] }, { t: at + 4.5, do: (g) => { const b = g.boss!; b.act = "fold"; b.x[FLAPS[lift]] = 1; return [{ type: "ballHit", unit: -1, pos: b.pos, row: 0 }]; } },
  ];
  return [
    act(t + 0.05, "still", {}), ...flap(t + 0.4, [1, 3, 4][n - 1], n === 1), act(t + 5.6, "still"), ...flap(t + 6.2, [2, 4, 3][n - 1], false), act(t + 11.4, "pack"),
    { t: t + 14, do: (g) => { const b = g.boss!; b.act = "dizzy"; return [{ type: "dizzy", unit: -1, pos: b.pos }, { type: "boss", what: "parcel", pos: b.pos, stage: n }]; } }, ...catchOne(t + 14, -1, "jail", false, -1).filter((i) => i.t > t + 15.7),
    ...(last ? [] : [{ t: t + 18.4, do: (g: GameState) => { Object.assign(g.boss!, { act: "slip", t: 0, dur: 3 }); } }, { t: t + 21.4, do: (g: GameState) => { const b = g.boss!; Object.assign(b, { act: "still", stage: n + 1 }); Object.assign(b.x, { inL: 0, inR: 0, inF: 0, inT: 0 }); } }]),
  ];
};
const scribbleStage = (t: number, n: number, last: boolean): Item[] => {
  const paper = (at: number, act: string): Item => ({ t: at, do: (g) => { g.boss!.parts!.at(-1)!.act = act; } });
  /** One picture, with so many crayons left after it. `flops`: nobody rubs it out in time. */
  const picture = (at: number, left: number, flops: boolean): Item[] => [
    act(at, "ready"), { t: at + 0.7, do: (g) => { Object.assign(g.boss!, { act: "draw", t: 0 }); Object.assign(g.boss!.x, { drawn0: 0, rub: 0, fig: 0 }); } }, ...Array.from({ length: 12 }, (_, i): Item => ({ t: at + 0.7 + i * 0.35, do: (g) => { g.boss!.x.drawn0 = (i + 1) / 12; } })),
    ...(flops ? [tells(at + 5, "done", (b) => { b.act = "admire"; }), tells(at + 5.7, "stand", (b) => { b.x.fig = n; b.parts!.at(-1)!.act = "rise"; }), paper(at + 6.9, "walk"), warn(at + 7.6, 900 + n, "still", false, 1.42, "m0"), tells(at + 9.05, "flop", (b) => { b.parts!.at(-1)!.act = "flop"; b.x.m0 = 0; })] : [
      ...[1, 2, 3, 4, 5, 6].map((i) => tells(at + 1.6 + i * 0.4, "rub", (b) => { b.x.rub = i / 6; })), tells(at + 4.1, "spoiled", (b) => { b.act = "stare"; }), act(at + 5.2, "stamp"), act(at + 6.4, "tangle"), act(at + 7.2, "tangled"), { t: at + 7.6, do: (): GameEvent[] => [{ type: "kick", unit: 0 }] },
      { t: at + 8, do: (g: GameState): GameEvent[] => { const b = g.boss!; b.act = "snap"; b.x.left = left; return [{ type: "ballHit", unit: -1, pos: b.pos, row: 0 }]; } }]),
  ];
  return [
    { t: t + 0.05, do: (g) => { Object.assign(g.boss!, { act: "still" }); g.boss!.x.left = 5 - n; } }, ...(last ? [...picture(t + 0.3, 1, false), ...picture(t + 9.4, 0, false), act(t + 18.4, "pack"), { t: t + 19.2, do: (g: GameState): GameEvent[] => { const b = g.boss!; b.act = "dizzy"; return [{ type: "dizzy", unit: -1, pos: b.pos }, { type: "boss", what: "full", pos: b.pos, stage: n }]; } }, ...catchOne(t + 19.2, -1, "jail", false, -1).filter((i) => i.t > t + 20.9)]
      : [...(n === 1 ? picture(t + 0.3, 3, true) : []), ...picture(t + (n === 1 ? 10.4 : 0.3), 4 - n, false), { t: t + 19.6, do: (g: GameState) => { Object.assign(g.boss!, { act: "still", stage: n + 1 }); } }]),
  ];
};
/** The parts of the octopus, the robot and the Scribble by the rules. */
export const SCRIBBLE = [...Array.from({ length: 24 }, () => "dot"), "figure"];
export const OCTOPUS = ["glove1", "glove2", "glove3", "glove4", "glove5", "glove6", "glove7", "glove8", "gong", "float"];
export const ROBOT = ["shot", "high1", "high2", "high3", "lump1", "lump2", "lump3", "lump4", "lump5"];
/** A boss as the sound sees him. */
export const bossAt = (id: Boss["id"], act: string, parts: readonly string[] = [], stage = 1): Boss => ({ id, pos: [0, 0, -6], vel: [0, 0, 0], heading: 0, stage, act, t: 0, dur: 0, size: 1, solid: 0, x: { lit: 0, free: 4, nose: 0, mouth: 0, lava: 0 }, parts: parts.map((p, i) => ({ id: p, pos: [-3 + 2 * i, 0, -6] as V3, heading: 0, act: "word", t: 0, dur: 0 })) });
/** The bosses of the worlds, and how they begin. */
const SHOWS = {
  painting: { boss: "ghost", stage: ghostStage, parts: [], intro: ["rise", "show", "startled"] }, comic: { boss: "word", stage: wordStage, parts: ["b", "o", "s1", "s2"], intro: ["rise", "sneeze", "march"] },
  popup: { boss: "pitch", stage: pitchStage, parts: ["flag1", "flag2", "flag3", "flag4", "ball"], intro: ["rise", "show", "drift"] }, tin: { boss: "robot", stage: robotStage, parts: ROBOT, intro: ["rise", "show", "stroll"] }, felt: { boss: "sock", stage: sockStage, parts: ["spit", "thread"], intro: ["rise", "show", "hungry"] },
  mosaic: { boss: "octopus", stage: octopusStage, parts: OCTOPUS, intro: ["rise", "show", "guard"] },
  chalk: { boss: "vacuum", stage: vacuumStage, parts: Array.from({ length: 12 }, () => "line"), intro: ["enter", "still", "follow"] },
  crayon: { boss: "scribble", stage: scribbleStage, parts: SCRIBBLE, intro: ["enter", "still", "still"] },
  origami: { boss: "dragon", stage: dragonStage, parts: [], intro: ["enter", "still", "still"] },
} as const;

/** The fight of a later level: three stages of 21 s each, as the sound hears them. It lies beside his sounds, in levels/<boss>/demo.ts. */
export type Demo = { boss: Boss["id"]; stage(t: number, n: number, last: boolean): Item[]; parts: readonly string[]; intro: readonly [string, string, string]; /** Single events for the desk and the tests: they change the state, and give back what the rules would tell. */ moments: Record<string, (s: GameState) => GameEvent[]>; /** Sounds that must answer in the same moment. */ contacts: readonly string[]; /** Acts and events that are silent on purpose. */ silent?: readonly string[] };
export function wholeLevel(world: WorldId = "painting", show: Omit<Demo, "moments" | "contacts" | "silent"> = SHOWS[world as keyof typeof SHOWS]): Scene {
  const s = still("intro", world);
  return scene(s, 194, [
    phase(3.2, "wave", (g) => { g.wave = 1; crooks(g, 3, 10, ["sneak", "shield", "dasher"]); return [{ type: "wave", wave: 1 }]; }),
    ...catchOne(6, 10, "miss"), ...catchOne(12, 10, "jail"), { t: 18.6, do: () => [{ type: "kick", unit: 0 }] }, { t: 19, do: (g) => [{ type: "ballBlocked", pos: g.units[6].pos, why: "shield" }] },
    { t: 20, do: (g) => { g.active = 1; return [{ type: "swap", from: 0, to: 1 }]; } }, ...catchOne(20.8, 11, "bounce", true), { t: 26.6, do: (g) => { g.active = 0; return [{ type: "swap", from: 1, to: 0 }]; } }, ...catchOne(27.4, 12, "partner"),
    ...free(39.9, [10, 11, 12]),
    phase(42, "wave", (g) => { g.wave = 2; crooks(g, 5, 20, ["grabber", "sneak", "dasher", "shield", "sneak"]); return [{ type: "wave", wave: 2 }]; }),
    ...sack(45, 20, "miss"), ...catchOne(47.4, 20, "jail").filter((i) => i.t > 49), ...catchOne(53, 21, "bounce"), { t: 58, do: () => [{ type: "kick", unit: 0 }] }, { t: 58.3, do: () => [{ type: "ballBounce", pos: [8, 0, -12] }] }, { t: 58.7, do: () => [{ type: "ballBlocked", pos: [4, 0, 2], why: "wall" }] },
    ...catchOne(60, 22, "partner"), ...catchOne(65.6, 23, "weak", true), ...catchOne(71, 23, "jail", true), { t: 77, do: (g) => { find(g, 24).act = "flee"; return [{ type: "wokeUp", unit: 24 }]; } }, ...catchOne(78, 24, "bounce"),
    ...free(90.9, [20, 21, 22, 23, 24].slice(0, 3)),
    phase(93, "wave", (g) => { g.wave = 3; crooks(g, 7, 30, ["grabber", "sneak", "grabber", "dasher", "shield", "sneak", "dasher"]); return [{ type: "wave", wave: 3 }]; }),
    ...sack(96, 30, "squashed"), ...sack(99, 32, "turned"), { t: 101.4, do: (g) => { g.active = 1; return [{ type: "swap", from: 0, to: 1 }]; } },
    { t: 103.4, do: (g) => { const h = find(g, 0); h.side = "hero"; h.act = "cheer"; h.cracked = false; return [{ type: "rescued", unit: 0, pos: h.pos }]; } },
    ...catchOne(105, 31, "jail", true), ...catchOne(110.4, 33, "partner", true), ...sack(110.8, 32, "miss", 1),
    { t: 116, do: (g) => { for (const u of g.units) if (u.side === "crook") u.act = "jailed"; g.left = 0; return [slam(g, "bounce", false), { type: "waveDone", wave: 3 }]; } },
    phase(118.6, "bossIntro", (g) => { g.boss = bossAt(show.boss, show.intro[0], show.parts); g.active = 0; }), act(120.4, show.intro[1]), act(122.8, show.intro[2]),
    phase(123.4, "boss"), ...show.stage(123.4, 1, false), ...show.stage(144.4, 2, false), ...show.stage(165.4, 3, true), phase(186, "won", () => [{ type: "won" }]),
  ]);
}
