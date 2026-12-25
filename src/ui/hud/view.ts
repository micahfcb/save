/** Turns the state of the game into the display. It reads the state and never changes it. */
import { HERO_H, type GameEvent, type GameState, type HeroKind, type Hint, type PropSpec, type Unit, type V3, type WorldSpec } from "../../contract.ts";
import type { Controls } from "../../game/input.ts";
import { stageSize, stageUnit } from "../size.ts";
import { onLost, src } from "../pic.tsx";
import { speak } from "../voice.ts";
import { hintLine, hintNow } from "../words.ts";
import { lampToLight } from "./lamp.ts";
import { createLines } from "./lines.ts";
import { beside, centerIn, css, data, edgePoint, place, text, toggle, type Box } from "./draw.ts";
import { hidden } from "./sight.ts";

export type HudParts = {
  root: HTMLElement;
  world(): WorldSpec;
  controls(): Controls | null;
  project(p: V3): { x: number; y: number; seen: boolean } | null;
  camera(): number;
  /** Where the camera stands. */
  eye(): V3 | null;
  onPause(): void;
};
export type HudHandle = { frame(state: GameState, events: GameEvent[]): void; dispose(): void };

const MOODS = ["1", "2", "3", "dizzy"];
const HOODS = 8, BEADS = 16;
/** Seconds of the picture at the start of the fight with the ghost. The style sheet has the same number. */
const LESSON = 2;
/** Metres to a turned friend who is worth a few steps before anything else. */
const REACH = 5;
/** Seconds without a crook in the picture until the arrow comes, and crooks who are nobody to chase. */
const ALONE = 2, /** So long he must be seen until the arrow goes, in seconds. A head that flits past a gap is not enough. */ GLIMPSE = 0.25, GONE = new Set(["jailed", "sorry", "carried", "flying"]);
/** The boss and his parts are not in `units`. The rules give them the ids -1, -2 and so on. */
const ofBoss = (id: number | null | undefined): id is number => typeof id === "number" && id < 0;
/** What the hand does for each hint, and on which control. All others are signs in the world. */
const HANDS: Record<string, { on: "stick" | "action" | "swap"; move: "drag" | "tap" | "hold" | "lift" }> = {
  move: { on: "stick", move: "drag" }, dodge: { on: "stick", move: "drag" }, kick: { on: "action", move: "tap" }, grab: { on: "action", move: "tap" },
  spin: { on: "action", move: "hold" }, letGo: { on: "action", move: "lift" }, swap: { on: "swap", move: "tap" },
};
export const palFace = (look: number) => `pal-${(((look % 4) + 4) % 4) + 1}`;
const faceOf = (kind: HeroKind, look: number) => (kind === "pal" ? palFace(look) : kind);
const beads = (k: number) => String(Math.floor(Math.max(0, Math.min(1, k)) * BEADS + 1e-6) / BEADS);
/** The place above a lantern where its sign stands. */
const LAMP = (p: PropSpec): V3 => [p.pos[0], 3.4, p.pos[2]];
const flat = (a: V3, b: V3) => Math.hypot(a[0] - b[0], a[2] - b[2]);

function find(root: HTMLElement) {
  const q = <T extends HTMLElement = HTMLElement>(s: string) => root.querySelector<T>(s)!, all = (s: string) => [...root.querySelectorAll<HTMLElement>(s)];
  return {
    action: q(".action"), swap: q(".swap"), stick: q(".stick"), base: q(".stick .base"), knob: q(".knob"), partsOn: q(".part.on"), partsLock: q(".part.lock"), pauseButton: q(".pause-button"),
    hoodRow: q(".crooks"), hoods: all(".hood"), hoodCount: q(".crooks b"), team: all(".hero"),
    boss: q(".boss"), moods: all(".mood") as HTMLImageElement[], carried: q<HTMLImageElement>(".toss-boss"), marks: all(".stages i"), jailWay: q(".jail-way"), lampWay: q(".lamp-way"), crookWay: q(".crook-way"), lesson: q(".lesson"), friendWay: q(".friend-way"), friendFace: q<HTMLImageElement>(".friend-way .what"),
    marker: q(".marker"), hint: q(".hint"), caption: q(".caption"), words: q(".caption span"), flying: q(".flying"),
  };
}

export class HudView implements HudHandle {
  private p: HudParts; private el: ReturnType<typeof find>;
  private game: GameState | null = null; private wave = 0; /** Shut in during this wave. */ private inside = 0; /** Seconds without a free crook in the picture. */ private alone = 0; private glimpse = 0; /** Where the hero is on the screen. */ private body: Box | null = null; /** Where the caption is, and how far it stepped aside. */ private said: Box | null = null; private aside = 0; private long = 0; private frames = 0; private lines = createLines(); private bossFace = ""; private last = 0; private friend = "";
  /** The dark lantern to point at. `wasFight`, `lesson`: the picture at the start of the fight. `vain`: seconds in which a kick that went through him counts as fresh. */
  private lamp: PropSpec | null = null; private wasFight = false; private lesson = 0; private vain = 0; private beside = false; private rescue = false;
  private end = new AbortController();

  constructor(p: HudParts) {
    this.p = p; this.el = find(p.root);
    // Pause works on touch, like all controls of play. The keyboard has its own key, and a focused button works too.
    const tap = (e: Event) => { e.preventDefault(); p.onPause(); }, { signal } = this.end;
    this.el.pauseButton.addEventListener("pointerdown", (e) => { if (e.button <= 0) tap(e); }, { signal });
    this.el.pauseButton.addEventListener("click", (e) => { if (e.detail === 0) tap(e); }, { signal });
  }
  dispose(): void { this.end.abort(); }

  frame(s: GameState, events: GameEvent[]): void {
    // A new try has a new state, and may begin with the same wave.
    if (s !== this.game) { this.game = s; this.wave = s.wave; this.inside = 0; this.alone = 0; this.lesson = 0; this.lamp = null; this.wasFight = false; this.last = s.time; }
    const dt = Math.min(0.1, Math.max(0, s.time - this.last)); this.last = s.time;
    if (s.wave !== this.wave) { this.wave = s.wave; this.inside = 0; }
    const hero = s.units.find((u) => u.id === s.active);
    for (const e of events) this.event(e, s);
    this.trick(s, hero, dt); this.buttons(s, hero); this.row(s); this.ways(s, hero, dt); this.help(s, hero, dt);
    toggle(this.p.root, "watch", s.phase === "release"); if (this.frames < 3 && ++this.frames === 3) this.p.root.classList.remove("blank");
    toggle(this.p.root, "resting", s.phase === "won" || s.phase === "lost");
  }

  /** The ghost is solid only in the light. This shows it once, and finds the lantern to light. */
  private trick(s: GameState, hero: Unit | undefined, dt: number): void {
    const fight = s.phase === "boss" && s.boss?.id === "ghost";
    if (fight && !this.wasFight) {
      // The picture goes to the side where he is not.
      this.lesson = LESSON; const at = this.p.project(s.boss!.pos); toggle(this.el.lesson, "right", !!at?.seen && at.x < stageSize().w * 0.45);
    }
    this.wasFight = fight; this.lesson = fight ? Math.max(0, this.lesson - dt) : 0; this.vain = Math.max(0, this.vain - dt);
    toggle(this.el.lesson, "on", this.lesson > 0);
    const friend = hero ? this.nearest(s.units.filter((u) => u.side === "hero" && u.act === "turned"), hero.pos) : null;
    // One thing at a time: a friend right beside goes first.
    this.rescue = !!friend && s.hint === "rescue" && flat(friend.pos, hero!.pos) < REACH * (this.rescue ? 1.6 : 1);
    this.lamp = this.rescue ? null : lampToLight(s, this.p.world().props, hero?.pos, this.lamp?.id ?? null);
  }

  private buttons(s: GameState, hero?: Unit): void {
    const c = this.p.controls(), a = this.el.action, spin = s.button === "toss" && hero?.act === "spin", lock = spin ? s.aim?.lock ?? null : null;
    if (c) {
      toggle(a, "down", c.action.down); toggle(this.el.swap, "down", c.swap.down); toggle(this.el.stick, "on", c.stick.on);
      if (c.stick.on) { place(this.el.base, c.stick.baseX, c.stick.baseY); place(this.el.knob, c.stick.x, c.stick.y); }
    }
    const partner = s.partner === null ? null : s.units.find((u) => u.id === s.partner) ?? null;
    const to = lock === "partner" && partner ? (partner.kind === "pal" ? "to-pal" : `to-${partner.kind}`) : lock ? "to-jail" : s.button === "toss" && ofBoss(hero?.carries) ? "toss-boss" : s.button;
    data(a, "show", to);
    const ready = s.button === "kick" ? (s.ball.state === "ready" ? 1 : Math.min(0.96, s.ball.back)) : s.button === "bomb" ? s.bombBack : s.button === "toss" ? (spin ? s.aim?.power ?? 0 : 0) : 1;
    css(this.el.partsOn, "--p", beads(ready)); toggle(a, "waits", s.button !== "toss" && ready < 1); toggle(a, "lit", !!lock); toggle(a, "spins", spin);
    toggle(a, "aims", s.button === "grab" || (ready >= 1 && (s.button === "kick" || s.button === "bomb") && (s.target !== null || !!s.prop))); toggle(a, "none", s.button === "none");
    css(this.el.partsLock, "--p", lock ? "1" : "0");
    toggle(this.el.swap, "off", !partner);
    if (partner) data(this.el.swap, "face", faceOf(partner.kind as HeroKind, partner.look));
  }

  private row(s: GameState): void {
    // The five who can be played. When all of them wear a mask, the level is lost, so all of them are always in view.
    this.el.team.forEach((el, i) => {
      const u = this.member(s, i);
      toggle(el, "away", !u);
      if (!u) return;
      if (u.kind === "pal") data(el, "face", palFace(u.look));
      toggle(el, "turned", u.act === "turned"); toggle(el, "cracked", !!u.cracked && u.act !== "turned"); toggle(el, "played", u.id === s.active);
    });

    const fight = s.boss !== null && s.phase !== "won";
    toggle(this.el.boss, "on", fight); toggle(this.el.hoodRow, "on", !fight && s.phase === "wave");
    if (fight) {
      const b = s.boss!;
      if (b.id !== this.bossFace) { this.bossFace = b.id; for (const [i, m] of MOODS.entries()) { this.el.moods[i].src = src(`${b.id}-${m}`); this.el.moods[i].onerror = () => onLost(`${b.id}-${m}`, this.el.moods[i]); } this.el.carried.src = src(`${b.id}-dizzy`); }
      data(this.el.boss, "mood", b.act === "dizzy" || b.act === "carried" || b.act === "flying" ? "dizzy" : String(Math.min(3, Math.max(1, b.stage))));
      this.el.marks.forEach((m, i) => { toggle(m, "done", b.stage > i + 1); toggle(m, "now", b.stage === i + 1); });
      return;
    }
    // Somebody may still join a wave. Then the row grows, and a full cage stays full.
    const total = this.inside + s.left, many = total > HOODS;
    this.el.hoods.forEach((h, i) => { toggle(h, "there", many ? i === 0 : i < total); toggle(h, "caught", !many && i < this.inside); });
    text(this.el.hoodCount, many ? String(s.left) : "");
  }

  private member(s: GameState, i: number): Unit | undefined { const id = s.team?.[i]; return s.units.find((u) => u.id === id); }

  /** Arrows at the edge to what lies outside of the picture. */
  private ways(s: GameState, hero: Unit | undefined, dt: number): void {
    const { w, h } = stageSize(), u = stageUnit();
    this.body = hero ? this.boxOf(hero) : null;
    /** `behind`: he may be on the screen, but something hides him. Then the arrow hangs over the place. */
    const point = (el: HTMLElement, to: V3 | null, behind = false): void => {
      const at = to && hero ? this.p.project(to) : null, out = !!at && !(at.seen && at.x > 4 * u && at.x < w - 4 * u && at.y > 4 * u && at.y < h - 4 * u);
      toggle(el, "on", out || (behind && !!at));
      if (!at || !to || !hero || (!out && !behind)) return;
      let way = Math.atan2(to[0] - hero.pos[0], -(to[2] - hero.pos[2])) - this.p.camera(), x: number, y: number;
      if (out) [x, y] = edgePoint(way, w, h, { x: 13 * u, top: 25 * u, bottom: 12.5 * u });
      else { x = Math.max(13 * u, Math.min(w - 13 * u, at.x)); y = Math.max(25 * u, Math.min(h - 13 * u, at.y - 17 * u)); }
      // The corner of the buttons stays free, so there the arrow sits above them.
      if (x > w - 66 * u) y = Math.min(y, Math.max(25 * u, h - 49 * u));
      x = beside(beside(x, y, 11 * u, this.body, w), y, 11 * u, this.said, w);
      if (!out) way = Math.atan2(at.x - x, y - at.y);
      place(el, x, y); css(el, "--turn", `${Math.round((way * 180) / Math.PI - 90)}deg`);
    };
    const jail = this.p.world().jail, busy = s.phase === "wave" || s.phase === "boss";
    point(this.el.jailWay, busy && s.button === "toss" ? [jail.pos[0], jail.h * 0.45, jail.pos[2]] : null);
    point(this.el.lampWay, this.lamp && LAMP(this.lamp));
    const friend = busy && hero ? this.nearest(s.units.filter((x) => x.side === "hero" && x.act === "turned"), hero.pos) : null;
    point(this.el.friendWay, friend ? [friend.pos[0], 1.2, friend.pos[2]] : null);
    // "Where did they go?" Nobody to catch in the picture for a while: the nearest one shows his face.
    const free = s.phase === "wave" && hero ? s.units.filter((x) => x.side === "crook" && !GONE.has(x.act)) : [];
    const inView = free.some((x) => this.sees(x, hero!));
    this.glimpse = inView ? this.glimpse + dt : 0;
    this.alone = !free.length || this.glimpse > GLIMPSE || (inView && this.alone < ALONE) ? 0 : this.alone + dt;
    const first = s.button === "toss" || (friend && flat(friend.pos, hero!.pos) < REACH), crook = this.alone >= ALONE && !first ? this.nearest(free, hero!.pos) : null;
    if (crook) data(this.el.crookWay, "face", crook.kind);
    point(this.el.crookWay, crook && [crook.pos[0], 0.9, crook.pos[2]], true);
    const face = friend ? `${friend.kind}-turned` : "";
    if (face && face !== this.friend) { this.friend = face; this.el.friendFace.src = src(face); }
  }
  /** Is he in the picture, not under the large buttons, and not behind something? */
  private sees(x: Unit, hero: Unit): boolean {
    const { w, h } = stageSize(), u = stageUnit(), at = this.p.project([x.pos[0], x.pos[1] + 0.7, x.pos[2]]);
    if (!at?.seen || Math.hypot(at.x - (w - 20.5 * u), at.y - (h - 20.5 * u)) < 12 * u || Math.hypot(at.x - (w - 45 * u), at.y - (h - 12.5 * u)) < 7 * u) return false;
    const eye = this.p.eye(); return !eye || !hidden(eye, x.pos, hero.pos, this.p.world());
  }
  /** The place of somebody on the screen, with a little room around it. */
  private boxOf(x: Unit): Box | null {
    const a = this.p.project([x.pos[0], x.pos[1], x.pos[2]]), b = this.p.project([x.pos[0], x.pos[1] + HERO_H, x.pos[2]]); if (!a || !b) return null;
    const tall = Math.abs(a.y - b.y), wide = tall * 0.45 + stageUnit(); return { left: a.x - wide, right: a.x + wide, top: Math.min(a.y, b.y) - tall * 0.1, bottom: Math.max(a.y, b.y) + tall * 0.1 };
  }
  private nearest<T extends { pos: V3 }>(all: T[], to: V3): T | null { let best: T | null = null; for (const x of all) if (!best || flat(x.pos, to) < flat(best.pos, to)) best = x; return best; }

  /** One hint: a hand on the control, or a sign above the thing in the world. The line below it is also spoken. */
  private help(s: GameState, hero: Unit | undefined, dt: number): void {
    const lamp = this.lamp, rule = hintNow(s), free = rule === null || rule === "lantern" || rule === "lure" || rule === "kick" || rule === "rescue";
    // Only a ball lights a lantern. The hand taps when a kick would light it now.
    const hint: Hint | null = lamp && free ? (s.button === "bomb" && s.partner !== null ? "swap" : "lantern") : rule, hand = hint === "lantern" && lamp && s.prop === lamp.id && s.ball.state === "ready" ? HANDS.kick : hint ? HANDS[hint] : undefined, shown = this.p.root.dataset;
    if (hand) {
      data(this.el.hint, "move", hand.move); toggle(this.el.hint, "above", hand.on === "swap");
      const { w, h } = stageSize(), [x, y] = hand.on === "stick" ? [w * 0.17, h * 0.66] : centerIn(hand.on === "swap" ? this.el.swap : this.el.action, this.p.root);
      place(this.el.hint, x, y);
    }
    toggle(this.el.hint, "on", !!hand && !(hand.on === "stick" && this.p.controls()?.stick.on));
    shown.hint = hint ?? "";

    const at = this.lesson > 0 ? null : lamp ? LAMP(lamp) : hero ? this.signAt(s, hero) : null, seen = at && this.p.project(at);
    toggle(this.el.marker, "on", !!seen?.seen); toggle(this.el.marker, "lamp", !!lamp);
    if (seen?.seen) {
      const u = stageUnit();
      // The sign of a lantern is large. Near the top it stands beside the arrow, so the row of the boss stays free.
      if (lamp) { this.beside = seen.y < (this.beside ? 50 : 46) * u; toggle(this.el.marker, "right", this.beside && seen.x < stageSize().w * 0.7); toggle(this.el.marker, "left", this.beside && seen.x >= stageSize().w * 0.7); }
      place(this.el.marker, seen.x, Math.max(seen.y, (lamp ? 33 : 26) * u)); // below the row of heroes
    }

    const line = this.lines.next(dt, hint ? hintLine(hint, s.button) : null, hint === "letGo" || hint === "dodge" || (this.vain > 0 && hint === "lantern"));
    if (line.text && line.begins) { text(this.el.words, line.text); this.long = 0; }
    toggle(this.el.caption, "on", line.text !== null); this.stepAside(line.text !== null);
    if (line.begins) speak(line.text!);
  }
  /** The hero is never under the caption. When he flies toward the camera it moves to his side, and stays there until it is done. */
  private stepAside(on: boolean): void {
    if (!on) { this.said = null; return; }
    const el = this.el.caption, u = stageUnit(), { w } = stageSize();
    if (!this.long) { this.long = el.offsetWidth; this.aside = 0; }
    const half = this.long / 2, top = el.offsetTop, bottom = top + el.offsetHeight, home = el.offsetLeft, x = home + this.aside;
    const free = beside(x, (top + bottom) / 2, half + 2 * u, this.body, w - 54 * u);
    this.aside += free - x; css(el, "--aside", `${this.aside.toFixed(0)}px`);
    this.said = { left: free - half, right: free + half, top, bottom };
  }
  private signAt(s: GameState, hero: Unit): V3 | null {
    if (s.hint && s.hintAt) return [s.hintAt[0], s.hintAt[1] + 0.6, s.hintAt[2]];
    if (s.hint === "rescue") { const f = this.nearest(s.units.filter((u) => u.side === "hero" && u.act === "turned"), hero.pos); return f && [f.pos[0], 2.6, f.pos[2]]; }
    if (s.hint === "lantern" || s.hint === "lure") {
      const lit = s.hint === "lure" ? 1 : 0, lamps = this.p.world().props.filter((x) => (s.props.find((q) => q.id === x.id)?.on ?? 0) > 0.5 === !!lit), l = this.nearest(lamps, hero.pos);
      return l && [l.pos[0], 4.2, l.pos[2]];
    }
    if (s.hint !== "kick" && s.hint !== "grab") return null;
    if (ofBoss(s.target) && s.boss) { const p = s.target === -1 ? s.boss.pos : s.boss.parts?.[-2 - s.target]?.pos ?? s.boss.pos; return [p[0], p[1] + 3.2 * s.boss.size + 0.8, p[2]]; }
    const t = s.units.find((u) => u.id === s.target);
    return t ? [t.pos[0], 2.4, t.pos[2]] : null;
  }

  /** Things that fly to their place in the display. */
  private event(e: GameEvent, s: GameState): void {
    if (e.type === "joined") { const u = s.units.find((x) => x.id === e.unit); if (u) this.fly(palFace(u.look), u.pos, this.el.team[2 + (u.id % 3)]); }
    else if (e.type === "jailed") { for (let i = 0, n = e.stars ?? (e.route === "jail" ? 1 : 2); i < n; i++) this.fly("star-on", e.pos, null, i - (n - 1) / 2); if (!e.boss) { this.inside++; this.pop(this.el.hoodRow); } }
    else if (e.type === "ballBlocked" && e.why === "ghost") {
      // The kick went through him: right now the player wonders why.
      this.vain = 1.5; this.lines.again(hintLine("lantern", s.button)!);
      for (const el of [this.el.marker, this.el.lampWay]) el.animate([{ scale: "1" }, { scale: "2", offset: 0.25 }, { scale: ".9", offset: 0.6 }, { scale: "1.25", offset: 0.8 }, { scale: "1" }], { duration: 900, easing: "ease-out" });
    } else if (e.type === "ballBack") this.pop(this.el.action);
    else if (e.type === "swap") { this.pop(this.el.swap); this.pop(this.el.action); }
    else if (e.type === "squashed" || e.type === "turned" || e.type === "rescued") { const i = s.team?.indexOf(e.unit) ?? -1; if (i >= 0) this.pop(this.el.team[i]); }
    else if (e.type === "refused") this.shake(e.why === "ball" || e.why === "bomb" ? this.el.action : this.el.swap);
  }
  private pop(el: HTMLElement): void { el.animate([{ scale: "1" }, { scale: "1.13", offset: 0.35 }, { scale: ".97", offset: 0.7 }, { scale: "1" }], { duration: 260, easing: "ease-out" }); }
  /** "Not now": the button shakes its head. */
  private shake(el: HTMLElement): void { el.animate([{ rotate: "0deg" }, { rotate: "-9deg", offset: 0.2 }, { rotate: "8deg", offset: 0.45 }, { rotate: "-5deg", offset: 0.7 }, { rotate: "0deg" }], { duration: 300, easing: "ease-in-out" }); }
  /** `to` null: a star that rises and is gone. `side`: its place in a row of stars. */
  private fly(name: string, from: V3, to: HTMLElement | null, side = 0): void {
    const a = this.p.project([from[0], from[1] + 1.6, from[2]]);
    if (!a?.seen) return;
    const el = new Image(); el.src = src(name); if (to) el.className = "dish"; el.draggable = false; this.el.flying.append(el);
    const [x, y] = to ? centerIn(to, this.p.root) : [a.x + side * 13 * stageUnit(), a.y - (16 - Math.abs(side) * 2) * stageUnit()], at = (px: number, py: number, k: number) => `translate(${px.toFixed(0)}px, ${py.toFixed(0)}px) translate(-50%, -50%) scale(${k})`;
    const run = el.animate(to ? [{ transform: at(a.x, a.y, 0.3) }, { transform: at(a.x, a.y - 30, 1.25), offset: 0.3 }, { transform: at(x, y, 0.5) }]
      : [{ transform: at(a.x, a.y, 0.2), opacity: 1 }, { transform: at(a.x, (a.y + y) / 2, 1.3), opacity: 1, offset: 0.35 }, { transform: at(x, y, 1.1), opacity: 1, offset: 0.75 }, { transform: at(x, y, 0.6), opacity: 0 }], { duration: to ? 800 : 1000, easing: "ease-in-out" });
    run.onfinish = run.oncancel = () => el.remove();
  }
}
