import type { BossId, GameState, Input, Unit, V3 } from "../../contract.ts";
import { out, wayOut } from "../danger.ts";
import { DEG, headingOf, wrap } from "../math.ts";
import { createField, type Field } from "../field.ts";
import { cast, createGround, pose, type Ground } from "../ground.ts";
import { createRnd } from "../rng.ts";
import { POWERS } from "../powers/index.ts";
import { fightOf, nextLetter } from "./fights.ts";
import { WORLDS } from "../../worlds/all.ts";

/** A scripted player. He sees only the state that the picture shows, and moves the same stick and buttons as a child. */
export type Player = (s: GameState, camera: number) => Input;

export type Style = {
  /** Seconds from seeing something to answering it. */
  react: number;
  /** Error of the way he walks, in radians to each side. */
  wobble: number;
  /** Seconds that he lets go too late after he wants to: from, to. */
  late: [number, number];
  /** How often he taps the throw instead of holding it. */
  early: number;
  /** He kicks although nobody is marked, when the crook is in reach. 0: never. Else the chance each time he thinks of it. */
  wild: number;
  /** Seconds that he stands and looks after each thing he has done: up to this. */
  dawdle: number;
  /** How often he notices a sign in time to step aside. */
  dodge: number;
  /** Seconds until he helps a turned hero, and how near that one must be. */
  rescue: number;
  rescueNear: number;
  /** Seconds until he understands the lantern. */
  learn: number;
  /** Uses the partner and the walls, swaps for the right hero, and does the best thing first. */
  plan: boolean;
  /** Now and then he puts the tablet down for 10 to 20 s, and after that he flies about and looks around. */
  breaks?: boolean;
};

const DT = 1 / 60;
/** Somebody, or something of a boss, that can be grabbed. */
const LIES = new Set(["dizzy", "stuck", "flat", "glued", "wedged", "tangled"]);

export function hands(style: Style, seed: number): Player {
  const rnd = createRnd(seed * 7 + 3);
  /** When something was first seen. A thing that goes away is forgotten. */
  const seen = new Map<string, number>();
  let now = 0;
  let down = false;
  let since = 0;
  /** The other finger, on the grab button. */
  let grip = false;
  let gripped = 0;
  let wobble = 0;
  let wobbleAt = 0;
  let stuck = 0;
  let aside = 0;
  let side = 1;
  let letGo = -1;
  let spun = 0;
  let bossTime = 0;
  let swapped = -9;
  let look = 0;
  let tap = false;
  let wish = -1;
  let wishAt = 0;
  let breakAt = style.breaks ? rnd.range(8, 30) : Infinity;
  let backAt = 0;
  let roamTo = 0;
  const roam: V3 = [0, 0, 0];
  let ground!: Ground;
  let field!: Field;
  const dodges = new Map<number, boolean>();
  const memo: Record<string, boolean> = {};
  const last: Record<string, number> = {};

  const noticed = (key: string, there: boolean, after = style.react) => {
    if (!there) {
      seen.delete(key);
      return false;
    }
    if (!seen.has(key)) seen.set(key, now + after * rnd.range(0.8, 1.25));
    return now >= seen.get(key)!;
  };

  return (s, camera) => {
    now += DT;
    since += DT;
    gripped += DT;
    const a = s.units.find((u) => u.id === s.active)!;
    const spec = WORLDS[s.setup.world]!;
    ground ??= createGround(spec);
    field ??= createField(ground);
    const jail = spec.jail.pos;
    const input: Input = { move: [0, 0], action: false, grab: false, swap: false, camera };
    if (now > wobbleAt) {
      wobbleAt = now + rnd.range(0.4, 0.9);
      wobble = rnd.range(-1, 1) * style.wobble;
    }
    const go = (x: number, z: number, speed = 1) => {
      // He sees the walls and goes round them.
      for (const b of ground.blocks) {
        const solid = b.prop < 0 ? undefined : spec.props[b.prop].solid;
        const at = solid && (s.props[b.prop].on > 0.5 ? solid.on : solid.off);
        if (!solid || (at === null ? b.off : !b.off && b.x === at!.pos[0] && b.z === at!.pos[2])) continue;
        pose(b, at!);
        field.changed();
      }
      field.fill(a.pos[0] + x, a.pos[2] + z);
      const d = Math.hypot(x, z) || 1;
      const clear = d < 1.5 || cast(ground, a.pos[0], a.pos[2], x / d, z / d, d, 0.55, "walk") >= d - 0.7;
      const way = !clear && field.way(a.pos[0], a.pos[2]) ? field.out : { x, z };
      let h = headingOf(way.x, way.z) - camera + wobble;
      // A wall in the way: slide along it for a moment.
      if (Math.hypot(a.vel[0], a.vel[2]) < 1.2 && a.act !== "squashed") stuck += DT;
      else stuck = 0;
      if (stuck > 0.35) {
        aside = 0.7;
        side = -side;
        stuck = 0;
      }
      if (aside > 0) {
        aside -= DT;
        h += 1.3 * side;
      }
      input.move = [Math.sin(h) * speed, Math.cos(h) * speed];
    };
    const goTo = (p: V3, near: number) => {
      const x = p[0] - a.pos[0];
      const z = p[2] - a.pos[2];
      if (Math.hypot(x, z) > near) go(x, z);
    };
    const press = () => {
      // A finger needs a moment between two presses.
      if (!down && since > 0.18) {
        down = true;
        since = 0;
      }
    };
    const take = () => {
      if (!grip && gripped > 0.18) {
        grip = true;
        gripped = 0;
      }
    };
    const dist = (p: V3) => Math.hypot(p[0] - a.pos[0], p[2] - a.pos[2]);

    // The fingers come up again by themselves, except while he spins.
    if (down && since > 0.12) {
      down = false;
      since = 0;
    }
    // The sock may have put somebody in his hands while the finger was down for another one: then he presses anew.
    if (grip && gripped > 0.12 && a.act !== "spin" && (a.act !== "carry" || (a.kind === "sock" && gripped > 0.5))) {
      grip = false;
      gripped = 0;
    }

    if (s.events.some((e) => (e.type === "toss" || e.type === "ballBack" || e.type === "bombBurst" || e.type === "swap") && style.dawdle > 0)) look = now + rnd() * style.dawdle;

    if (now > breakAt) {
      backAt = now + rnd.range(10, 20);
      roamTo = backAt + rnd.range(3, 9);
      breakAt = roamTo + rnd.range(12, 35);
      roam[0] = rnd.range(-12, 12);
      roam[2] = rnd.range(-8, 14);
    }
    if (now < backAt) {
      down = grip = false;
      return input;
    }
    if (now < roamTo && s.grabs !== "toss") {
      goTo(roam, 1);
      return input;
    }

    const threat = wayOut(s.warnings, a.pos[0], a.pos[2]);
    if (threat && !dodges.has(out.id)) dodges.set(out.id, rnd() < style.dodge);
    if (noticed("threat", threat) && dodges.get(out.id)) {
      go(out.x, out.z);
      if (a.act === "spin") {
        // He keeps spinning and steps away as well as he can.
        input.grab = grip;
        return input;
      }
      return input;
    }

    if (s.grabs === "toss") {
      if (a.act !== "spin") {
        letGo = -1;
        spun = 0;
        const door = Math.hypot(a.pos[0] - jail[0], a.pos[2] - (jail[2] + spec.jail.d / 2));
        const badPlace = a.pos[2] < jail[2] + spec.jail.d / 2 + 2.5 || door > 26 || Math.abs(a.pos[0]) > 14;
        // The arrow shows from where a throw goes.
        if (s.hint === "move" && s.hintAt) goTo(s.hintAt, 0.4);
        else if (badPlace) goTo([a.pos[0] * 0.3, 0, jail[2] + 14], 1);
        else if (noticed("carry", true, style.react * 0.6)) {
          if (!grip) tap = rnd() < style.early;
          take();
        }
        input.grab = grip;
        return input;
      }
      seen.delete("carry");
      spun += DT;
      const lock = s.aim!.lock;
      // No goal from here: he walks to the middle while he spins. The planner holds the stick to the partner, for the trick.
      const mate = style.plan && spun < 2.5 ? s.units.find((u) => u.id === s.partner) : undefined;
      if (lock === null && spun > 3.5) go(-a.pos[0], 2 - a.pos[2]);
      else if (mate) go(mate.pos[0] - a.pos[0], mate.pos[2] - a.pos[2]);
      const wanted = lock !== null && (!mate || lock !== "jail");
      if (letGo < 0 && tap && spun > 0.25) letGo = now;
      if (letGo < 0 && wanted) letGo = now + rnd.range(style.late[0], style.late[1]);
      if (letGo >= 0 && now >= letGo) {
        grip = false;
        gripped = 0;
        letGo = -1;
      }
      input.grab = grip;
      return input;
    }

    // A wrong letter came out of the jail again. The planner reads the sign before, the slow one needs to see it twice.
    if (s.events.some((e) => e.type === "boss" && e.what === "wrong")) last.wrong = (last.wrong ?? 0) + 1;
    memo.order = style.plan || (last.wrong ?? 0) >= (style.react > 0.8 ? 2 : 1);
    const wrong = memo.order && (s.grabTarget ?? 0) < -1 && !!s.boss && !nextLetter(s.boss, -2 - s.grabTarget!);
    // A rod uses the same button without a target. Its fight controls the hold.
    const lift = s.grabTarget != null || s.grabProp != null;
    if (noticed("grab", s.grabs === "grab" && lift && !wrong, style.react * 0.5)) {
      take();
      input.grab = grip;
      return input;
    }

    input.grab = grip;
    if (now < look) {
      input.action = down;
      return input;
    }

    const turned = s.units.filter((u) => u.side === "hero" && u.act === "turned").sort((p, q) => dist(p.pos) - dist(q.pos))[0];
    // Nobody else is left: then a friend is worth any way.
    const near = turned !== undefined && (dist(turned.pos) < style.rescueNear || s.partner === null);
    if (noticed("turned", near, style.rescue)) {
      goTo(turned.pos, 0.3);
      return input;
    }

    const lies = (u: { act: string }) => LIES.has(u.act);
    const loose = [...s.units.filter(lies), ...(s.boss?.parts ?? []).filter((p, i) => lies(p) && (!memo.order || nextLetter(s.boss!, i)))].sort((p, q) => dist(p.pos) - dist(q.pos))[0];
    if (loose && dist(loose.pos) < 16 && noticed("loose", true, style.react * 0.5)) {
      goTo(loose.pos, 0.6);
      return input;
    }
    if (!loose) seen.delete("loose");

    if (s.phase === "boss" || s.phase === "bossIntro") {
      bossTime += DT;
      fightOf(spec.boss)?.({ style, s, a, input, props: spec.props, now, knows: bossTime > style.learn, dist, go, goTo, press, noticed, shootAt, swap, memo, last, tab: () => tab(s) });
    }
    else if (s.phase === "wave") wave(s, a);
    input.action = down;
    return input;

    /** The other hero, when he is the right one for this. True while that is under way. */
    function swap(to: "bomb" | "ball", wait = 0.6): boolean {
      const other = s.units.find((u) => u.id === s.partner);
      if (!other || (a.kind === "sprinkle") === (to === "bomb") || (other.kind === "sprinkle") !== (to === "bomb") || now - swapped < wait) return false;
      input.swap = true;
      swapped = now;
      return true;
    }
    function shootAt(p: V3, ok: boolean, key: string, far?: number): void {
      const ready = s.button === "kick" ? s.ball.state === "ready" : s.button === "power" ? s.powerBack! >= 1 : s.bombBack >= 1;
      const reach = s.button === "power" ? POWERS[a.kind as BossId]!.reach.range : s.button === "bomb" ? (far ?? 5) : a.kind === "pal" ? 8.5 : 11;
      // He does not turn to anybody. The kick does.
      if (dist(p) > reach || !ok) goTo(p, 1.5);
      if (noticed(key, (ok || (style.wild > 0 && dist(p) < reach)) && ready, style.react * 0.7) && (ok || rnd() < style.wild)) press();
    }

    /** The planner sees by himself when a tab pays. The others go where the hint points. The button does the rest. */
    function tab(s: GameState): boolean {
      const hinted = s.hint === "tab" && s.hintAt ? s.hintAt : null;
      const p = noticed("tab", hinted !== null, style.react * 2) ? hinted : style.plan ? pays(s) : null;
      if (p) goTo(p, 0.8);
      return p !== null;
    }
    function pays(s: GameState): V3 | null {
      for (const p of spec.props) {
        const on = p.kind === "tab" ? p.solid!.on : null;
        if (!on || dist(p.pos) > 7) continue;
        const x = on.pos[0] - p.pos[0];
        const z = on.pos[2] - p.pos[2];
        const d = Math.hypot(x, z);
        const mid = [on.pos[0] + (x / d) * 2, on.pos[2] + (z / d) * 2];
        if (s.units.some((u) => u.side === "crook" && ["idle", "hide", "hunt", "cheer", "rest"].includes(u.act) && Math.hypot(u.pos[0] - mid[0], u.pos[2] - mid[1]) < 1.8)) return p.pos;
      }
      return null;
    }

    function wave(s: GameState, a: Unit): void {
      if (tab(s)) return;
      const awake = s.units.filter((u) => u.side === "crook" && ["idle", "flee", "hide", "hunt", "windup", "cheer", "rest"].includes(u.act));
      if (!awake.length) return;
      const value = (u: Unit) => dist(u.pos) + (u.kind === "shield" ? (style.plan ? 3 : 5) : 0) - (style.plan && u.kind === "grabber" ? 3 : 0);
      awake.sort((p, q) => value(p) - value(q));
      let c = awake[0];
      if (style.dawdle > 0) {
        // He runs after one for a while, then after another. It is not always the nearest.
        if (now > wishAt || !awake.some((u) => u.id === wish)) {
          wish = awake[Math.floor(rnd() * Math.min(3, awake.length))].id;
          wishAt = now + rnd.range(3, 7);
        }
        c = awake.find((u) => u.id === wish)!;
      }
      // The picture of the swap button came up: he tries it.
      if ((!style.plan || (a.kind !== "sprinkle" && !s.units.some((u) => u.id === s.partner && u.kind === "sprinkle"))) && noticed("swapHint", s.hint === "swap", style.react * 3) && now - swapped > 3) {
        input.swap = true;
        swapped = now;
        return;
      }
      // The right hero for this crook.
      if (style.plan && s.partner !== null && now - swapped > 2.5) {
        const other = s.units.find((u) => u.id === s.partner)!;
        const wantBomb = c.kind === "shield" || (awake.filter((u) => Math.hypot(u.pos[0] - c.pos[0], u.pos[2] - c.pos[2]) < 2.4).length > 1 && dist(c.pos) < 7);
        if ((wantBomb && a.kind !== "sprinkle" && other.kind === "sprinkle") || (!wantBomb && a.kind === "sprinkle" && other.kind !== "sprinkle")) {
          input.swap = true;
          swapped = now;
          return;
        }
      }
      if (c.kind === "shield" && (s.button === "kick" || s.button === "power") && style.react < 0.6) {
        // Round him. He turns slowly.
        const x = a.pos[0] - c.pos[0];
        const z = a.pos[2] - c.pos[2];
        const d = Math.hypot(x, z) || 1;
        const facing = Math.abs(wrap(headingOf(x, z) - c.heading));
        if (facing < 85 * DEG && d < 7) go(-z / d - (x / d) * (d - 3) * 0.4, x / d - (z / d) * (d - 3) * 0.4);
        else goTo(c.pos, 0.5);
        if (noticed("shield", facing > 85 * DEG && s.target === c.id && (s.button === "kick" ? s.ball.state === "ready" : s.powerBack! >= 1), 0.1)) press();
        return;
      }
      shootAt(c.pos, s.target !== null, "target");
    }
  };
}
