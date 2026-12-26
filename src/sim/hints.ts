import { hyp } from "./math.ts";
import { STEP, type GameEvent, type Hint, type V3 } from "../contract.ts";
import { placeToThrow } from "./aim.ts";
import { aimWorld } from "./carry.ts";
import { canKick, shielded } from "./ball.ts";
import { lesson, rests, teacher } from "./crooks/shield.ts";
import { covers } from "./danger.ts";
import { cast, isFree } from "./ground.ts";
import { tabPays } from "./props.ts";
import { BALL, BOMB } from "./tuning.ts";
import { BOSS, active, flatDist, isAwake, isLoose, isTurned, partnerOf, units, type Body, type Skill, type World } from "./world.ts";

/**
 * One hint at a time. A hint shows a control until the player has used it, and comes back only after trouble with it.
 * On the first level all hints can show. Later only those about the boss, a rescue, and trouble.
 */
const TEACH = new Set(["move", "kick", "grab", "spin", "letGo", "swap"]);
/** So often the player does it before the hint is gone. */
const ENOUGH: Record<string, number> = { move: 1, kick: 1, grab: 1, spin: 1, letGo: 2, swap: 1, rescue: 2, dodge: 2, lantern: 2, lure: 2, door: 2, pull: 2, tab: 3, nose: 2, wall: 2, mouth: 2, candy: 2 };
/** So much trouble brings it back. */
const TROUBLE = 3;

export function createHints(first: boolean): Record<string, Skill> {
  const all: Record<string, Skill> = {};
  for (const h of Object.keys(ENOUGH)) all[h] = { done: !first && TEACH.has(h) ? ENOUGH[h] : 0, trouble: 0, last: 0 };
  return all;
}
const done = (w: World, h: string) => {
  w.hints[h].done++;
  w.hints[h].trouble = 0;
};
const trouble = (w: World, h: string, n = 1) => {
  const s = w.hints[h];
  s.trouble += n;
  if (s.trouble >= TROUBLE) {
    s.trouble = 0;
    s.done = Math.min(s.done, ENOUGH[h] - 1);
  }
};

function learn(w: World, e: GameEvent): void {
  switch (e.type) {
    case "ballHit": done(w, "kick"); if (e.unit < 0) done(w, "lure"); break;
    case "ballBack": if (!w.kick.hit) trouble(w, "kick"); break;
    case "grab": if (e.unit === w.state.active) done(w, "grab"); break;
    case "wokeUp": trouble(w, "grab"); break;
    case "lock": if (e.on) done(w, "spin"); break;
    case "toss":
      if (e.route === "weak") trouble(w, "spin", 1.5);
      else if (e.route === "miss") trouble(w, "letGo", 1.5);
      else done(w, "letGo");
      break;
    case "ballBlocked": if (e.why === "shield") trouble(w, "swap", 1.5); break;
    case "swap": done(w, "swap"); break;
    case "rescued": done(w, "rescue"); break;
    case "lungeMissed": done(w, "dodge"); break;
    case "squashed": trouble(w, "dodge", TROUBLE); break;
    case "propOn": case "propOff": {
      const kind = w.spec.props.find((p) => p.id === e.id)!.kind;
      if (kind === "door") done(w, "door");
      else if (kind === "tab" && w.pulls === 0) done(w, "tab");
      else if (e.type === "propOn" && w.state.phase === "boss") done(w, "lantern");
      break;
    }
    case "boss":
      if (e.what === "giggle") trouble(w, "lantern");
      else if (e.what === "nose") trouble(w, "nose");
      else if (e.what === "apart") done(w, "nose");
      else if (e.what === "crash") done(w, "wall");
      else if (e.what === "clang" || e.what === "burp") trouble(w, "mouth");
      else if (e.what === "gulp") done(w, "mouth");
      else if (e.what === "pull" || e.what === "thread") done(w, "pull");
      else if (e.what === "yum") done(w, "candy");
      break;
  }
}

/** What only a ball can do. A hero who throws bombs, with a kicker at his side, always sees it: the picture makes the switch of it. */
const BALL_ONLY = new Set(["nose", "mouth", "lump", "pepper"]);
function needsKicker(w: World, h: string): boolean {
  const p = partnerOf(w);
  return BALL_ONLY.has(h) && !!p && !canKick(active(w)) && canKick(p);
}

/** A sign about the boss that he has learned comes back when he gets no further for so long, and stays until he does. */
const STALE = 40;
/** Getting on: a hit that counts, a letter in jail, a flag pulled out, a lump or a pepper on its way, the boss in somebody's hands. */
const PROGRESS = new Set(["apart", "letter", "pull", "gulp", "back", "hurt", "taste", "yum", "thread", "bong"]);
function stepStale(w: World): void {
  const s = w.state;
  const on = s.events.some((e) => (e.type === "ballHit" && e.unit === BOSS) || (e.type === "grab" && e.victim === BOSS) || (e.type === "jailed" && e.boss) || (e.type === "boss" && (PROGRESS.has(e.what) || !!w.boss?.progress?.includes(e.what))));
  w.stale = s.phase !== "boss" || on ? 0 : w.stale + STEP;
}

/** The partner shows the trick now. Or it has worked: a flag sits in a stand and waits to be pulled, or after a lesson the ghost is solid in the light. */
const pays = (w: World): boolean => {
  const b = w.state.boss;
  return !!b && (b.x.teach > 0 || (b.id === "ghost" && b.x.shows > 0 && b.act === "rest" && b.solid > 0.5) || (b.id === "pitch" && (b.parts ?? []).some((p) => p.act === "stuck" && ((p as { prop?: number }).prop ?? -1) >= 0)));
};
const open = (w: World, h: string) => w.hints[h].done < ENOUGH[h];

/** Does something solid stand between these two places? What he lies on or in does not count. */
function walled(w: World, from: V3, to: V3): boolean {
  if (!isFree(w.ground, to[0], to[2], 0.3)) return false;
  const d = flatDist(from, to) || 1;
  return cast(w.ground, from[0], from[2], (to[0] - from[0]) / d, (to[2] - from[2]) / d, d, 0.3, "walk") < d - 0.3;
}

/** World 6: a crook holds his lid to the played hero, and the partner stands behind him and can reach him. */
function lidWatches(w: World, a: { pos: V3 }): boolean {
  const p = partnerOf(w);
  if (!p) return false;
  const far = canKick(p) ? 8 : BOMB.reach;
  return units(w).some((c) => c.kind === "shield" && isAwake(c) && flatDist(c.pos, a.pos) < (lesson(w) ? 18 : 9) && flatDist(c.pos, p.pos) < far && !shielded(c, c.pos[0] - p.pos[0], c.pos[2] - p.pos[2]) && shielded(c, c.pos[0] - a.pos[0], c.pos[2] - a.pos[2]));
}

function choose(w: World): Hint | null {
  const s = w.state;
  const a = active(w);
  if (s.phase !== "wave" && s.phase !== "boss") return null;
  if (s.grabs === "toss") {
    // From here no throw reaches the jail: the arrow shows the nearest place from which one does.
    if (w.lead.at) {
      s.hintAt = w.lead.at;
      return "move";
    }
    if (a.act !== "spin") return open(w, "spin") || open(w, "letGo") ? "spin" : null;
    return s.aim?.lock && open(w, "letGo") ? "letGo" : open(w, "spin") ? "spin" : null;
  }
  const lies = s.phase === "boss" ? w.boss?.hint(w) : null;
  const idea = s.phase === "wave" ? w.level.idea?.hint?.(w) : null;
  if (idea?.first) {
    s.hintAt = idea.at;
    return idea.hint;
  }
  if (lies?.first) {
    s.hintAt = lies.at;
    return lies.hint;
  }
  // The lesson: switch when the partner has arrived behind him, and then hit him from there.
  const lid = s.grabs === "grab" ? undefined : teacher(w);
  if (lid) {
    const p = partnerOf(w);
    const ready = p && hyp(p.mind.gx - p.pos[0], p.mind.gz - p.pos[2]) < 1 && lidWatches(w, a);
    const free = !shielded(lid, lid.pos[0] - a.pos[0], lid.pos[2] - a.pos[2]);
    if (ready || free) {
      s.hintAt = lid.pos;
      return ready ? "swap" : s.target === lid.id ? "kick" : "move";
    }
  }
  if (open(w, "dodge") && s.warnings.some((d) => covers(d, a.pos[0], a.pos[2], 0.5))) return "dodge";
  // That moment is short, and it is what the child has waited for. A turned friend waits, and gets a small arrow from the display.
  if (lies && pays(w)) {
    s.hintAt = lies.at;
    return lies.hint;
  }
  // A boss who can be lifted, and nobody comes: the hint returns after a moment, however often he has done it. At once when a wall stands before him.
  w.lies = lies?.hint === "grab" ? w.lies + STEP : 0;
  if (w.lies > 0 && w.lies <= 2 && walled(w, a.pos, lies!.at!)) w.lies = 3;
  if (w.lies > 2) {
    s.hintAt = lies!.at;
    return "grab";
  }
  const tab = s.grabProp ? w.spec.props.findIndex((p) => p.id === s.grabProp) : -1;
  if (tab >= 0 && open(w, "tab") && tabPays(w, tab)) {
    s.hintAt = w.spec.props[tab].pos;
    return "tab";
  }
  if (s.grabs === "grab" && open(w, "grab")) return "grab";
  // A lid is down, for a moment: the plain kick, and not another hero.
  const tired = s.button === "kick" ? units(w).find((u) => rests(u) && flatDist(u.pos, a.pos) < BALL.palRange) : undefined;
  if (tired) {
    s.hintAt = tired.pos;
    return "kick";
  }
  if (open(w, "rescue") && units(w).some((u) => u.side === "hero" && isTurned(u) && flatDist(u.pos, a.pos) < 14)) return "rescue";
  if (s.phase === "boss" && w.boss) {
    const b = lies;
    if (!b) return null;
    const h = b.hint;
    s.hintAt = b.at;
    // What to do now, for whoever has tried in vain or meets this boss for the first time.
    return w.hints[h] === undefined || open(w, h) || h === "kick" || h === "swap" || needsKicker(w, h) || w.stale > STALE ? h : null;
  }
  if (open(w, "move") && w.walked < 3) return "move";
  if (open(w, "swap") && s.partner !== null && s.wave >= 2 && s.phaseT > 5 && a.kind !== "sprinkle") return "swap";
  if (open(w, "kick") && s.button === "kick" && s.ball.state === "ready") return s.target !== null ? "kick" : "move";
  if (idea) {
    s.hintAt = idea.at;
    return idea.hint;
  }
  // The trick of a world, when somebody stands before it for the first times.
  if (s.prop && s.setup.round === 1) {
    const p = w.spec.props.find((q) => q.id === s.prop)!;
    if (p.kind === "door" && open(w, "door")) {
      s.hintAt = p.pos;
      return "door";
    }
  }
  // A crook behind a stand, and its tab is near.
  if (open(w, "tab")) {
    const i = w.spec.props.findIndex((p, k) => p.kind === "tab" && hyp(p.pos[0] - a.pos[0], p.pos[2] - a.pos[2]) < (s.hint === "tab" ? 9 : 5) && tabPays(w, k));
    if (i >= 0) {
      s.hintAt = w.spec.props[i].pos;
      return "tab";
    }
  }
  if (w.spec.across && !lesson(w) && lidWatches(w, a)) return "swap";
  // Somebody lies there, and he is too far away for the button: the stick, and the way to him.
  if (open(w, "grab")) {
    let near: Body | undefined;
    for (const u of units(w)) if (isLoose(u) && (!near || flatDist(u.pos, a.pos) < flatDist(near.pos, a.pos))) near = u;
    if (near) {
      s.hintAt = near.pos;
      return "move";
    }
  }
  return null;
}

/** Asked four times a second, and kept until he has a goal, so the arrow does not jump. `t`: so long he has had none. */
const LEAD = { every: 0.25, after: 0.5 };
function stepLead(w: World): void {
  const l = w.lead;
  const a = active(w);
  if (w.state.grabs !== "toss") {
    l.at = null;
    l.t = 0;
    return;
  }
  l.t += STEP;
  l.next -= STEP;
  if (l.next > 0) return;
  l.next = LEAD.every;
  const to = placeToThrow(aimWorld(w), a.pos[0], a.pos[2]);
  if (!to) {
    l.at = null;
    l.t = 0;
  } else if (l.t >= LEAD.after && (!l.at || hyp(l.at[0] - a.pos[0], l.at[2] - a.pos[2]) < 1)) l.at = to;
}

export function stepHints(w: World): void {
  const s = w.state;
  const a = active(w);
  w.walked += hyp(a.vel[0], a.vel[2]) * STEP;
  if (w.walked >= 3 && w.hints.move.done === 0) w.hints.move.done = 1;
  for (const e of s.events) learn(w, e);
  s.hintAt = null;
  stepLead(w);
  stepStale(w);
  s.hint = choose(w);
  if (s.hint === null) s.hintAt = null;
}
