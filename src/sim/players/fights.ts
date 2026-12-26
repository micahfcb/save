import type { Boss, BossId, GameState, Input, PropSpec, Unit, V3 } from "../../contract.ts";
import { OWN_FIGHTS } from "./fights/all.ts";
import type { Style } from "./hands.ts";

/** What the scripted players know about each boss. Stepping out of dangers, grabbing, throwing and rescue are in hands.ts. */
export type Kit = {
  style: Style;
  s: GameState;
  a: Unit;
  input: Input;
  props: PropSpec[];
  now: number;
  /** He has understood the trick. */
  knows: boolean;
  dist: (p: V3) => number;
  go: (x: number, z: number, speed?: number) => void;
  goTo: (p: V3, near: number) => void;
  press: () => void;
  noticed: (key: string, there: boolean, after?: number) => boolean;
  shootAt: (p: V3, ok: boolean, key: string, reach?: number) => void;
  /** Goes to a tab that would hit somebody. True while he does. */
  tab: () => boolean;
  swap: (to: "bomb" | "ball", wait?: number) => boolean;
  /** What he keeps in mind from step to step. */
  memo: Record<string, boolean>;
  /** When something was last so. */
  last: Record<string, number>;
};
/** What the scripted player does in one step of the fight. */
export type Fight = (k: Kit) => void;

function ghost(k: Kit): void {
  const { s, a, style, dist, goTo, go, press, noticed, shootAt } = k;
  const b = s.boss!;
  if (b.solid > 0.5 && k.swap("ball", 0.3)) return;
  if (b.solid > 0.5 && ["drift", "aim", "swoop", "rest", "draw", "boo", "inhale", "blow", "stuck", "startled"].includes(b.act)) {
    if (a.kind !== "sprinkle") shootAt(b.pos, s.target === -1, "solid");
    return;
  }
  noticed("solid", false);
  if (b.act === "dizzy") {
    if (noticed("bossDizzy", true, style.react * 0.5)) goTo(b.pos, 0.5);
    return;
  }
  noticed("bossDizzy", false);
  if (!k.knows) {
    shootAt(b.pos, dist(b.pos) < 10, "vain");
    return;
  }
  if (style.plan && dist(b.pos) < 6 && s.bombBack >= 1 && k.swap("bomb", 4)) return;
  if (a.kind === "sprinkle") {
    if (s.bombBack >= 1) shootAt(b.pos, s.target === -1, "bombBoss");
    else k.swap("ball");
    return;
  }
  const lamps = k.props.map((p, i) => ({ p, left: s.props[i].left, d: dist(p.pos) })).sort((p, q) => p.d - q.d);
  const lit = lamps.find((l) => l.left > 0.12);
  if (lit) {
    // Stand in the light, on the side away from him, and wait for the swoop.
    const x = lit.p.pos[0] - b.pos[0];
    const z = lit.p.pos[2] - b.pos[2];
    const d = Math.hypot(x, z) || 1;
    goTo([lit.p.pos[0] - (x / d) * 0.9, 0, lit.p.pos[2] - (z / d) * 0.9], 0.7);
    return;
  }
  const l = lamps[0];
  const marked = s.prop === l.p.id;
  if (l.d > 7 || !marked) goTo(l.p.pos, 1.5);
  if (noticed("lamp", marked && s.ball.state === "ready", style.react * 0.6)) press();
}

/** The sign above the jail wants this letter now. */
export const nextLetter = (b: Boss, i: number) => b.id !== "word" || (i >= 2 ? b.x.lit >= 2 : i === b.x.lit);

function word(k: Kit): void {
  const { s, a, style, dist, goTo, go, shootAt } = k;
  const b = s.boss!;
  if (b.act === "apart") {
    const free = b.parts!.map((p, i) => ({ p, id: -2 - i })).filter((l) => ["stroll", "puff", "skid", "roll", "wobble", "sway", "curl"].includes(l.p.act));
    if (!free.length) return;
    // Whoever has understood the sign takes the next one, the others whoever is near.
    const l = k.memo.order ? free.find((q) => nextLetter(b, -2 - q.id)) : free.sort((p, q) => dist(p.p.pos) - dist(q.p.pos))[0];
    if (!l) return;
    if (l.id === -2) {
      if (style.plan && dist(l.p.pos) < 6 && s.bombBack >= 1 && k.swap("bomb", 2)) return;
      if (a.kind === "sprinkle") {
        if (s.bombBack >= 1) shootAt(l.p.pos, s.target === l.id, "bombB");
        else k.swap("ball");
        return;
      }
      // He waits for the charge at a distance, and meanwhile shoots at another one who comes along.
      if (l.p.act === "skid") shootAt(l.p.pos, s.target === l.id, "skid");
      else if (s.target !== null && s.target !== -2) shootAt(b.parts![-2 - s.target].pos, true, "other");
      else if (dist(l.p.pos) < 6) go(a.pos[0] - l.p.pos[0], a.pos[2] - l.p.pos[2]);
      else if (dist(l.p.pos) > 8.5) goTo(l.p.pos, 7);
      return;
    }
    if (a.kind === "sprinkle" && k.swap("ball")) return;
    const pair = l.id <= -4 && b.parts![2].act !== "jailed" && b.parts![3].act !== "jailed";
    const close = Math.hypot(b.parts![2].pos[0] - b.parts![3].pos[0], b.parts![2].pos[2] - b.parts![3].pos[2]) < 2;
    if (pair && style.plan && !close) goTo(l.p.pos, 6);
    else shootAt(l.p.pos, s.target === l.id, "letter");
    return;
  }
  if (a.kind === "sprinkle" && k.swap("ball")) return;
  if (b.x.nose > 0.5 || !k.knows) shootAt(b.pos, s.target === -1 || (!k.knows && dist(b.pos) < 9), "nose");
  else if (dist(b.pos) < 6) go(a.pos[0] - b.pos[0], a.pos[2] - b.pos[2]);
}

function pitch(k: Kit): void {
  const { s, a, style, dist, goTo, go, shootAt, noticed } = k;
  const b = s.boss!;
  if (b.act === "dizzy") {
    if (noticed("bossDizzy", true, style.react * 0.5)) goTo(b.pos, 0.5);
    return;
  }
  noticed("bossDizzy", false);
  if (b.x.mouth > 0.5) {
    if (a.kind === "sprinkle" && k.swap("ball", 0.3)) return;
    shootAt(b.pos, s.target === -1, "mouth");
    return;
  }
  noticed("mouth", false);
  const ball = b.parts![4];
  if ((ball.act === "lies" || ball.act === "fly") && a.kind !== "sprinkle") {
    shootAt(ball.pos, s.target === -6, "big");
    return;
  }
  // From stage 2 on behind a stand, once he has seen the sign, and there he stays.
  k.memo.hide ||= noticed("cover", s.hint === "cover", style.react * (k.knows ? 1 : 2));
  if (!k.knows && !k.memo.hide) {
    shootAt(b.pos, dist(b.pos) < 10, "vain");
    return;
  }
  if (k.tab()) return;
  if (k.memo.hide && b.stage > 1) {
    const at = s.hint === "cover" ? s.hintAt : null;
    if (at) goTo(at, 0.6);
    return;
  }
  const tabs = k.props.filter((p) => p.kind === "tab").sort((p, q) => dist(p.pos) - dist(q.pos));
  if (style.plan && !b.x.wise && b.act === "drift" && tabs.length && dist(tabs[0].pos) < 10) {
    goTo(tabs[0].pos, 0.8);
    return;
  }
  // Sprinkles keep his mouth open.
  if (style.plan && dist(b.pos) < 6.5 && s.bombBack >= 1 && k.swap("bomb", 4)) return;
  if (a.kind === "sprinkle") {
    if (s.bombBack >= 1) shootAt(b.pos, s.target === -1, "bombPitch");
    else k.swap("ball");
    return;
  }
  // Wait for a poke at some distance.
  if (dist(b.pos) > 10) goTo(b.pos, 8);
  else if (dist(b.pos) < 6) go(a.pos[0] - b.pos[0], a.pos[2] - b.pos[2]);
}

function robot(k: Kit): void {
  const { s, a, style, dist, goTo, go, shootAt, noticed } = k;
  const b = s.boss!;
  if (b.act === "dizzy") {
    if (noticed("bossDizzy", true, style.react * 0.5)) goTo(b.pos, 0.5);
    return;
  }
  noticed("bossDizzy", false);
  const near = (list: { pos: V3 }[]) => list.sort((p, q) => dist(p.pos) - dist(q.pos))[0];
  const lumps = b.parts!.slice(4);
  const lump = near(lumps.filter((p) => p.act === "ready"));
  // A dark lump with a mark on it: that is easy to see.
  if (lump) {
    if (a.kind === "sprinkle" && k.swap("ball", 0.3)) return;
    if (a.kind !== "sprinkle") shootAt(lump.pos, s.target === -2 - b.parts!.indexOf(lump as never), "lump");
    return;
  }
  noticed("lump", false);
  const arrow = (s.hint === "tab" || s.hint === "cover") && s.hintAt !== null;
  if (!k.knows && !noticed("arrow", arrow, style.react * 2)) {
    shootAt(b.pos, dist(b.pos) < 10, "vain");
    return;
  }
  if (style.plan && dist(b.pos) < 6.5 && s.bombBack >= 1 && k.swap("bomb", 4)) return;
  // Behind a wall. The planner takes a clean one, the others stay where they are.
  const walls = k.props.map((p, i) => ({ pos: p.pos, i, up: s.props[i].on > 0.5, lava: s.props[i].lava ?? 0 }));
  const good = walls.filter((p) => p.lava !== 2 && !(style.plan && p.lava === 1));
  const wall = good.sort((p, q) => dist(p.pos) + (p.up ? 0 : 2) - dist(q.pos) - (q.up ? 0 : 2))[0];
  if (wall) goTo(wall.pos, 0.6);
  else if (dist(b.pos) < 6) go(a.pos[0] - b.pos[0], a.pos[2] - b.pos[2]);

}

function sock(k: Kit): void {
  const { s, a, style, dist, goTo, go, press, shootAt, noticed } = k;
  const b = s.boss!;
  if (b.act === "dizzy") {
    if (noticed("bossDizzy", true, style.react * 0.5)) goTo(b.pos, 0.5);
    return;
  }
  noticed("bossDizzy", false);
  const up = !["under", "shake", "down", "slip"].includes(b.act);
  const open = ["hungry", "yum", "tied", "swallow", "sick"].includes(b.act);
  // Round 2: sprinkles hold him up with his mouth open. The others learn it from the signs.
  if (style.plan && s.setup.round === 2 && up && !open && !b.x.sweet && s.bombBack >= 1 && k.swap("bomb", 3)) return;
  if (noticed("swapSign", s.hint === "swap", style.react * 1.5) && k.swap("bomb", 3)) return;
  if (a.kind === "sprinkle" && up && !open && !b.x.sweet && s.bombBack >= 1 && (style.plan || s.hint === "candy")) {
    shootAt(b.pos, s.target === -1, "candy");
    return;
  }
  if (a.kind === "sprinkle" && k.swap("ball", 0.3)) return;
  // Round 3: the thread. He goes there when he sees the sign, and the planner always. Grab does the rest.
  // Whoever has seen the sign goes on as long as the thread lies there, also when the sign has gone.
  const end = b.parts?.[1];
  const out = end?.act === "out";
  k.memo.thread = out && (k.memo.thread || s.hint === "pull");
  if (end && noticed("thread", out && (k.memo.thread || (style.plan && dist(end.pos) < 9)), style.react)) {
    goTo(end.pos, 0.8);
    return;
  }
  const arrow = s.hint === "pepper" && s.hintAt ? s.hintAt : null;
  // Until he has seen the arrow he tries the ball.
  if (!noticed("arrow", arrow !== null, k.knows ? 0 : style.react * 2)) {
    if (!k.knows && up) shootAt(b.pos, dist(b.pos) < 10, "vain");
    else if (dist(b.pos) < 5 && b.act !== "under") go(a.pos[0] - b.pos[0], a.pos[2] - b.pos[2]);
    return;
  }
  const marked = s.prop != null && s.button === "kick";
  if (!marked) goTo(arrow!, 1.2);
  if (noticed("pepper", marked && s.ball.state === "ready", style.react * 0.7)) press();
}

/** He follows the signs: switch when the picture asks for it, and shoot at the open half. Until he has understood he tries the ball. */
function octopus(k: Kit): void {
  const { s, a, style, dist, goTo, go, noticed, shootAt } = k;
  const b = s.boss!;
  if (b.act === "dizzy") {
    if (noticed("bossDizzy", true, style.react * 0.5)) goTo(b.pos, 0.5);
    return;
  }
  noticed("bossDizzy", false);
  if (s.hint === "move" && s.hintAt) {
    goTo(s.hintAt, 0.3);
    return;
  }
  // His finger was on the way already when the gap shut: he shoots all the same.
  if (s.hint === "goal") k.last.goal = k.now;
  else if (k.now - (k.last.goal ?? -9) < style.react && b.act === "guard" && (a.kind !== "sprinkle" || s.target === -1)) {
    shootAt(b.pos, dist(b.pos) < 13, "goal", 13);
    return;
  }
  if (s.hint === "goal" && s.hintAt) {
    if (noticed("open", true, style.react * 0.6)) shootAt(s.hintAt, s.target === -10, "goal", 13);
    return;
  }
  noticed("open", false);
  if (style.plan && a.kind === "sprinkle" && !b.x.glued && s.bombBack >= 1 && ["guard", "peel"].includes(b.act)) {
    shootAt(b.pos, s.target === -1, "glue");
    return;
  }
  if (noticed("swapSign", s.hint === "swap", k.knows ? style.react : style.react * 2)) {
    k.input.swap = true;
    noticed("swapSign", false);
    return;
  }
  if (!k.knows && a.kind !== "sprinkle") {
    shootAt(b.pos, dist(b.pos) < 11, "vain");
    return;
  }
  // Before the goal, on his own side.
  if (dist(b.pos) > 11) goTo(b.pos, 10);
  else if (dist(b.pos) < 4) go(a.pos[0] - b.pos[0], a.pos[2] - b.pos[2]);
}

/** He goes where the arrow points, round the peg. Until he has understood he tries the ball. Now and then he stops and looks back. */
function vacuum(k: Kit): void {
  const { s, style, dist, goTo, noticed, shootAt, now } = k;
  const b = s.boss!;
  if (b.act === "dizzy") {
    if (noticed("bossDizzy", true, style.react * 0.5)) goTo(b.pos, 0.5);
    return;
  }
  noticed("bossDizzy", false);
  const arrow = s.hint === "round" && s.hintAt ? s.hintAt : null;
  if (!noticed("arrow", arrow !== null, k.knows ? style.react * 0.5 : style.react * 2)) {
    if (!k.knows) shootAt(b.pos, dist(b.pos) < 10, "vain");
    return;
  }
  if (now % 7 < style.dawdle * 0.6) return;
  goTo(arrow!, 0.3);
}

/** He sees which flap is open and kicks it, or throws his sprinkles at it. Until he has understood he tries the ball anywhere. */
function dragon(k: Kit): void {
  const { s, a, style, dist, goTo, go, noticed, shootAt } = k;
  const b = s.boss!;
  if (b.act === "dizzy") {
    if (noticed("bossDizzy", true, style.react * 0.5)) goTo(b.pos, 0.5);
    return;
  }
  noticed("bossDizzy", false);
  const i = b.parts!.findIndex((p) => p.act === "open");
  if (noticed("openFlap", i >= 0, style.react * (k.knows ? 0.5 : 1))) {
    shootAt(b.parts![i].pos, s.target === -2 - i, "flap");
    return;
  }
  if (!k.knows && a.kind !== "sprinkle") {
    shootAt(b.pos, dist(b.pos) < 11, "vain");
    return;
  }
  if (dist(b.pos) > 10) goTo(b.pos, 8.5);
  else if (dist(b.pos) < 5.5) go(a.pos[0] - b.pos[0], a.pos[2] - b.pos[2]);
}

/** He runs over what is drawn, first where the sign is. Until he has understood he tries the ball. Of two pictures he takes the one with eyes, or he learns it from the laugh. */
function scribble(k: Kit): void {
  const { s, a, style, dist, goTo, noticed, shootAt, now, memo } = k;
  const b = s.boss!;
  if (b.act === "dizzy") {
    if (noticed("bossDizzy", true, style.react * 0.5)) goTo(b.pos, 0.5);
    return;
  }
  noticed("bossDizzy", false);
  const open = b.act === "tangled" || b.act === "tangle";
  if (noticed("tangled", open, style.react * (k.knows ? 0.5 : 1))) {
    if (a.kind === "sprinkle" && s.bombBack < 1) k.swap("ball", 0.3);
    else shootAt(b.pos, s.target === -1, "crayon");
    return;
  }
  const lines = b.act === "draw" || b.act === "admire";
  if (!lines) {
    memo.fooled = false;
    if (dist(b.pos) > 9) goTo(b.pos, 8);
    return;
  }
  // He needs the sign, or the partner who shows it, until he has understood.
  memo.rubs = memo.rubs || noticed("rub", s.hint === "rub", style.react * 2);
  if (!memo.rubs && !k.knows) {
    if (a.kind !== "sprinkle") shootAt(b.pos, dist(b.pos) < 10, "vain");
    return;
  }
  if (!noticed("lines", true, style.react)) return;
  if (style.dawdle && now % 6 < style.dawdle * 0.5) return;
  if (s.events.some((e) => e.type === "boss" && e.what === "fooled")) memo.fooled = true;
  const real = b.x.real;
  const eyes = style.plan || style.react < 0.6 || memo.fooled || b.x.vain > 0;
  const dots = b.parts!.filter((p) => {
    const q = p as typeof p & { slot: number; from: number };
    return p.act === "dot" && p.t === 0 && b.x[`drawn${q.slot}`] >= q.from && (!eyes || q.slot === real);
  });
  const dot = dots.sort((p, q) => dist(p.pos) - dist(q.pos))[0];
  if (dot) goTo(dot.pos, 0.2);
}

/** The first nine are above. Everybody after them has a file of his own: `fights/<boss>.ts`. */
const FIRST: Partial<Record<BossId, Fight>> = { ghost, word, pitch, robot, sock, octopus, vacuum, dragon, scribble };
export const fightOf = (boss: BossId): Fight | undefined => OWN_FIGHTS[boss] ?? FIRST[boss];
