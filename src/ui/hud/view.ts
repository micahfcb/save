/** Turns the state of the game into the display. It reads the state and never changes it. */
import { HERO_H, type Boss, type GameEvent, type GameState, type Hint, type PropSpec, type Unit, type V3, type WorldSpec } from "../../contract.ts";
import type { Controls } from "../../game/input.ts";
import { ownHint, signsOf } from "../bosses/index.ts";
import type { OwnHint } from "../bosses/types.ts";
import { fromButton, isShort, stageRow, stageSize, stageUnit } from "../size.ts";
import { onLost, portrait, powerPic, src } from "../pic.tsx";
import { hush, speak } from "../voice.ts";
import { DANGER_LINE, NEXT_LETTER, PICK_LINE, POWER_LINE, ROUND_LINE, TRICK_LINE, answered, hintKey, hintLine, hintNow, newsOf } from "../words.ts";
import { lampToLight } from "./lamp.ts";
import { createLines, fought, quiet } from "./lines.ts";
import { beside, besideMouth, captionSpot, clearSide, lowSpot, centerIn, offButtons, css, data, edgePoint, place, signSpot, text, toggle, touches, type Box, type Spot } from "./draw.ts";
import { DUCKS, NEARLY, ducks, lasting, openLines, stickOf, useless } from "./round.ts";
import { hidden } from "./sight.ts";
import { boxAt, keepOf } from "./keep.ts";
import { hitHim, lidNext } from "./lid.ts";
import { Calls, isNew, mayPick, powerNext, seeks } from "./power.ts";
import { plantForHim, plantToShow } from "./plant.ts";
import { LETTERS, createHold, goalsOf, type Goal, isDue, placesOf } from "./goal.ts";

export type HudParts = {
  root: HTMLElement;
  world(): WorldSpec;
  controls(): Controls | null;
  project(p: V3): { x: number; y: number; seen: boolean } | null;
  camera(): number;
  /** Where the camera stands. */
  eye(): V3 | null;
  onPause(): void;
  /** Has this player ever used the grab button, seen what a broken ring means, tapped a portrait? */
  knows?(what: Lesson): boolean;
  learned?(what: Lesson): void;
};
export type Lesson = "grab" | "danger" | "pick" | "power";
export type HudHandle = { frame(state: GameState, events: GameEvent[]): void; dispose(): void };

const MOODS = ["1", "2", "3", "dizzy"];
/** A wave begins with at most eight. One or two may join it later, and the row must not turn into a number then. */
const HOODS = 10, BEADS = 16;
/** Seconds of the small pictures that show a trick without a word: at the start of the fight, when the word falls apart for the first time, and at the first tab. The style sheet has the same numbers. */
const LESSON = { ghost: 4.6, word: 3.4, order: 3, stand: 3, card: 3, pitch: 4.6, robot: 6, sock: 5, candy: 7, thread: 7, octopus: 7, lid: 6, vacuum: 8, duck: 6, danger: 9, news: 6, /** The film of a later boss brings its own time. */ own: 0 } as const;
/** Where the arrows at the edge stand, and how far they may slide along it, in radians. */
const EDGE = (u: number) => ({ x: 13 * u, top: (25 + stageRow()) * u, bottom: 12.5 * u }), SLIDE = [0, 0.2, -0.2, 0.4, -0.4, 0.6, -0.6];
/** Metres to a turned friend who is worth a few steps before anything else. */
const REACH = 5;
/** Seconds without a crook in the picture until the arrow comes, and crooks who are nobody to chase. */
const ALONE = 2, /** So long he must be seen until the arrow goes, in seconds. A head that flits past a gap is not enough. */ GLIMPSE = 0.25, GONE = new Set(["jailed", "sorry", "carried", "flying"]);
/** The boss and his parts are not in `units`. The rules give them the ids -1, -2 and so on. */
const ofBoss = (id: number | null | undefined): id is number => typeof id === "number" && id < 0;
/** What the hand does for each hint, and on which control. All others are signs in the world. */
const HANDS: Record<string, { on: "stick" | "action" | "grab" | "swap"; move: "drag" | "tap" | "hold" | "lift" }> = {
  move: { on: "stick", move: "drag" }, dodge: { on: "stick", move: "drag" }, kick: { on: "action", move: "tap" }, grab: { on: "grab", move: "tap" },
  spin: { on: "grab", move: "hold" }, letGo: { on: "grab", move: "lift" }, swap: { on: "swap", move: "tap" }, round: { on: "stick", move: "drag" }, rub: { on: "stick", move: "drag" },
};
/** The same for a hint of his own. Null: the hand has nothing to do now. */
const HAND_OF = { stick: HANDS.move, action: HANDS.kick, grab: HANDS.grab, hold: HANDS.spin, lift: HANDS.letGo, swap: HANDS.swap };
const handOf = (own: OwnHint, s: GameState) => { const h = typeof own.hand === "function" ? own.hand(s) : own.hand; return h ? HAND_OF[h] : undefined; };
export const palFace = (look: number) => `pal-${(((look % 4) + 4) % 4) + 1}`;
/** The portrait of a hero of the team. */
const faceOf = (u: Pick<Unit, "kind" | "look">, turned = false) => (u.kind === "pal" && !turned ? palFace(u.look) : portrait(u.kind, turned));
/** Seconds that the attack button takes to turn over, and so long the rules must stay with another attack until it changes again. */
const FLIP = 0.9, STAYS = 0.4;
/** Seconds without another hint until the hand shows that a portrait can be tapped. */
const TRY = 2.5, /** So long it does, in each level. */ OFFER = 7;
/** Seconds that the sign waits for the next bit of the drawing. */
const BARE = 0.8;
const beads = (k: number) => String(Math.floor(Math.max(0, Math.min(1, k)) * BEADS + 1e-6) / BEADS);
/** The goalie looks at the played hero, and a switch counts. */
const WATCHES = new Set(["guard", "aim", "peel", "puff", "slap", "throw", "ink", "catch"]);
/** The place above a lantern where its sign stands. */
const LAMP = (p: PropSpec): V3 => [p.pos[0], 3.4, p.pos[2]];
/** Seconds of the story about a pepper that knocks down a crook. */
const /** The number of the fan in `x.lift` of the dragon. */ FAN = 3, FLING = 3.8, /** Signs that keep to one side of the boss. */ SIDED = new Set(["candy", "thread", "trick", "goal"]), /** The same for the thread, after he has stepped out of reach. */ HOLD = 0.6;
/** Hints with a large sign that plays a small story. `peg`: he holds his nose, and the kick was in vain. */
const SIGNS = new Set(["door", "nose", "wall", "tab", "pull", "mouth", "cover", "lump", "pepper", "candy", "goal", "round", "rub", "stick", "lure"]), /** Seconds that he lies folded up, and nobody grabs him. */ FOLDED = 2, /** Half the width and the height of his open mouth, in metres. */ MOUTH = 1.8, MOUTH_H = 2;
/** How high above the ground a sign points. A tab lies on it, and a stand behind it is worth to be seen. */
const SIGN_AT: Record<string, number> = { tab: 0.8, fall: 0.8, flop: 0.8, pop: 0.8, raise: 0.5, cover: 0.3, lift: 0.8, shelter: 0.8, wait: 2.5, close: 1.9, lump: 1.02, pepper: 1.9, fling: 1.9, pull: 2.6, mouth: 2.4, candy: 5.3, thread: 0.7, trick: 6.4, goal: 6.4, lid: 2.9, hit: 2.9, round: 3.3, rub: 0.1, stick: 2.9, bait: 3.4 };
/** Where the eyes of the Pitch are, in metres. */ const EYES = { up: 4.1, r: 1.5 }, /** From here on a pepper is close enough, in metres. */ CLOSE = 3.4;
const ofPitch = (s: GameState) => s.phase === "boss" && s.boss?.id === "pitch";
/** The partner shows the trick, or a flag waits in a stand. The rules have the same in hints.ts. */
const pays = (s: GameState) => s.phase === "boss" && !!s.boss && (s.boss.x.teach > 0 || (ofPitch(s) && (s.boss.parts ?? []).some((p) => p.act === "stuck" && ((p as { prop?: number }).prop ?? -1) >= 0)));
/** So near to the tab he is right behind the stand, and a little more until he has left it. */
const BEHIND = 1.35, LEFT = 0.4;
const flat = (a: V3, b: V3) => Math.hypot(a[0] - b[0], a[2] - b[2]);

function find(root: HTMLElement) {
  const q = <T extends HTMLElement = HTMLElement>(s: string) => root.querySelector<T>(s)!, all = (s: string) => [...root.querySelectorAll<HTMLElement>(s)];
  return {
    action: q(".action"), grab: q(".grip"), swap: q(".swap"), swapFace: q<HTMLImageElement>(".swap .face"), power: q<HTMLImageElement>(".power-pic"), friend: q<HTMLImageElement>(".to-friend"), faces: all(".hero .own-face") as HTMLImageElement[], masks: all(".hero .turned-face") as HTMLImageElement[], stick: q(".stick"), base: q(".stick .base"), knob: q(".knob"), partsOn: q(".action .part.on"), gripOn: q(".grip .part.on"), gripLock: q(".grip .part.lock"), sureOn: q(".swap .part.on"), pauseButton: q(".pause-button"),
    hoodRow: q(".crooks"), hoods: all(".hood"), hoodCount: q(".crooks b"), team: all(".hero"),
    rings: all(".hero .energy"), boss: q(".boss"), moods: all(".mood") as HTMLImageElement[], carried: q<HTMLImageElement>(".toss-boss"), marks: all(".stages i"), jailWay: q(".jail-way"), lampWay: q(".lamp-way"), crookWay: q(".crook-way"), goalWay: q(".goal-way"), goalFace: q<HTMLImageElement>(".goal-way .what"), letters: all(".letters span"), lesson: q(".lesson"), friendWay: q(".friend-way"), friendFace: q<HTMLImageElement>(".friend-way .what"),
    marker: q(".marker"), ownSigns: all(".marker .own"), mate: q(".marker.mate"), hint: q(".hint"), caption: q(".caption"), words: q(".caption span"), flying: q(".flying"),
  };
}

export class HudView implements HudHandle {
  private p: HudParts; private el: ReturnType<typeof find>;
  private game: GameState | null = null; private wave = 0; /** Shut in during this wave. */ private inside = 0; /** Seconds without a free crook in the picture. */ private alone = 0; private glimpse = 0; /** Where the hero is on the screen. */ private body: Box | null = null; /** Where the caption is, and how far it stepped aside. */ private said: Box | null = null; private aside = 0; private long = 0; private frames = 0; private lines = createLines(); private quiet = false; private bossFace = ""; private hands = ""; private last = 0; private friend = "";
  /** The dark lantern to point at. `wasFight`, `lesson`: the picture at the start of the fight. `vain`: seconds in which a kick that went through him counts as fresh. */
  private lamp: PropSpec | null = null; private wasFight = false; /** The line of the film about a later round, "" before it was shown. */ private news = ""; private lesson = 0; /** Where the film hangs below his goal, in pixels, or 0. */ private low = 0; private apart = false; /** He has seen how a stand works, or has done it. */ private folds = false; /** The same for the crook who teaches the switch. */ private lids = false; /** Seconds that are left of the film and the sign in the first wave of the chalk world. Below zero: not shown yet. */ private duck = -1; /** How far the goalie had settled a moment ago. */ private sure = 0; /** The same for the peppers of the waves, once. */ private flings = false; private fling = 0; /** Thread or pepper: what shows, and for how long the rules have asked for the other one. */ private asked: { hint: Hint; hintAt: V3 } | null = null; private asks = 0; /** Seconds that the sign of the thread stays. */ private tug = 0; /** The side of the sock where his sign stands. */ private side: boolean | null = null; /** So often he has pulled the thread of the sock. */ private pulls = 0; private plant: V3 | null = null; /** The pepper that would hit him now, while the hint is about a turned friend. */ private feed: V3 | null = null; private peg = 0; private vain = 0; /** So many seconds more the words are about the next letter. */ private spells = 0; private folded = 0; /** Who of the team was in danger a frame ago, and whose new ring still flies. */ private frail = new Map<number, boolean>(); private gift = -1; /** Seconds in which nothing else was asked for, and how long the hand has shown the portrait of a new hero. */ private idle = 0; /** How far the power of the played hero was a frame ago. */ private charge = { who: 0, at: 1 }; private offer = 0; /** The first hit ever: the film about the ring waits for its turn. */ private ouch = false; /** The spot of the sign with a story. */ private told: V3 | null = null; /** What may not be hidden now, and where the sign stood last. */ private keep: Box[] = []; private spot: Spot["mode"] | null = null; private beside = false; /** The sign would lie below a button. */ private covered = false; private rescue = false;
  /** The arrows keep to one crook, or one part of the boss. `unseen`: seconds out of sight for each part. */
  private shot: "kick" | "power" = "power"; private flipped = false; private flip = 0; private other = 0;
  private prey = createHold(); private goal = createHold(); private unseen = new Map<string, number>(); private goalPic = "";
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
    if (s !== this.game) { this.el.flying.replaceChildren(); this.game = s; this.wave = s.wave; this.inside = 0; this.alone = 0; this.lesson = 0; this.lamp = null; this.wasFight = this.apart = this.folds = this.flings = this.lids = false; this.duck = -1; this.fling = this.pulls = this.tug = 0; this.news = ""; this.peg = this.folded = this.spells = 0; this.unseen.clear(); this.frail.clear(); this.gift = -1; this.ouch = false; this.idle = this.offer = 0; this.last = s.time; }
    const dt = Math.min(0.1, Math.max(0, s.time - this.last)); this.last = s.time;
    if (s.wave !== this.wave) { this.wave = s.wave; this.inside = 0; }
    const hero = s.units.find((u) => u.id === s.active);
    for (const e of events) this.event(e, s);
    const calm = this.newPower(this.newButton(lidNext(this.steady(this.through(s, hero, dt), dt), hero)));
    this.waits = !!hero && ofPitch(calm) && calm.hint === "cover" && !!calm.hintAt && flat(calm.hintAt, hero.pos) < BEHIND + (this.waits ? LEFT : 0);
    this.trick(calm, hero, dt); this.buttons(s, hero, dt); this.row(s); this.ways(calm, hero, dt); this.help(calm, hero, dt);
    toggle(this.p.root, "watch", s.phase === "release"); if (this.frames < 3 && ++this.frames === 3) this.p.root.classList.remove("blank");
    toggle(this.p.root, "fought", fought(s)); toggle(this.p.root, "resting", s.phase === "won" || s.phase === "lost");
  }

  /** A boss who became a hero has a button with a new picture. Until it was used once, it pulses, and the hand taps it: as soon as the power would reach somebody, and else after a moment in which nothing else has to be said. */
  private newPower(s: GameState): GameState { const known = this.calls.known(this.game, this.p.knows?.("power")), next = powerNext(s, known); toggle(this.el.action, "first", isNew(s, known)); if (next !== s) this.calls.count(s.time); this.seeks = seeks(s, known, this.lesson > 0); return next; }
  /** The hand does not call for ever: a press with nobody in reach is no use of the power, so it teaches nothing. */
  private calls = new Calls(); /** Nobody is in reach of the new power: see `seeks`. */ private seeks = false;
  /** What the attack button shows. In a fight with a boss the power of a hero is a kick, so there the picture turns over to the ball: once for all to see, and later only when the rules have stayed with it for a moment. */
  private attack(s: GameState, hero: Unit | undefined, dt: number): "kick" | "bomb" | "power" {
    const own = hero?.kind === "sprinkle" ? "bomb" : !hero || hero.kind === "lamine" || hero.kind === "pal" ? "kick" : "power";
    if (s.phase !== "boss" && s.phase !== "won") { this.shot = "power"; this.flipped = false; this.flip = this.other = 0; return own; }
    if (own !== "power") return own;
    if (this.flip > 0) { this.flip -= dt; if (this.flip <= 0) this.shot = "kick"; return this.shot; }
    const now = s.button === "kick" || s.button === "power" ? s.button : this.shot;
    this.other = now === this.shot ? 0 : this.other + dt;
    if (now === "kick" && !this.flipped) {
      this.flipped = true; this.flip = FLIP / 2; const deg = (y: number, size: number) => `perspective(${stageUnit() * 90}px) rotateY(${y}deg) scale(${size})`;
      this.el.action.animate([{ transform: deg(0, 1), easing: "ease-in" }, { transform: deg(90, 1.22), offset: 0.5 }, { transform: deg(-90, 1.22), offset: 0.5001, easing: "ease-out" }, { transform: deg(0, 1.12), offset: 0.88 }, { transform: deg(0, 1) }], { duration: FLIP * 1000 });
    } else if (this.other >= STAYS) { this.shot = now; this.other = 0; }
    return this.shot;
  }
  /** Whoever has never used the grab button sees it once: the first time that somebody can be lifted, the hand taps it. Also the player who knows the game from when there was one button. */
  private newButton(s: GameState): GameState {
    if (s.grabs !== "grab" || typeof s.grabTarget !== "number" || (s.hint !== null && s.hint !== "kick" && s.hint !== "swap" && s.hint !== "move") || this.p.knows?.("grab") !== false) return s;
    return { ...s, hint: "grab", hintAt: null };
  }

  /** The trick of each boss, shown once, and the lantern to light. */
  private trick(s: GameState, hero: Unit | undefined, dt: number): void {
    const b = s.phase === "boss" ? s.boss : null, fight = b?.id === "ghost" || b?.id === "word" || b?.id === "pitch" || b?.id === "robot" || b?.id === "sock" || b?.id === "octopus" || b?.id === "vacuum" || (!!b && !!signsOf(s)), film = b && signsOf(s)?.film, apart = b?.id === "word" && b.act === "apart";
    this.lesson = (fight && !fought(s)) || s.phase === "wave" ? Math.max(0, this.lesson - dt) : 0; this.vain = Math.max(0, this.vain - dt); this.spells = Math.max(0, this.spells - dt); this.peg = Math.max(0, this.peg - dt);
    // Whoever lost to him has seen the film, and the page after the loss has shown it again. His entrance is short then, and the first danger comes soon.
    const again = !!s.brief && !this.wasFight;
    if (film && !this.wasFight && !again) { this.news = film.line; css(this.el.lesson, "--own", `${film.seconds}s`); this.teach("own", b!.pos, film.seconds); }
    else if (fight && !signsOf(s) && !this.wasFight && !again && s.setup.round === 1) { this.teach(b!.id as "ghost" | "word" | "pitch" | "robot" | "sock" | "octopus" | "vacuum", b!.pos); if (b!.id === "octopus") this.news = TRICK_LINE; if (b!.id === "vacuum") this.news = ROUND_LINE; }
    // Whoever is in a later round knows him. The film shows what he does more, when he begins with it.
    const news = b && !this.news ? newsOf(s) : null;
    if (news) { this.news = news.line; if (!again) { data(this.el.lesson, "sign", news.sign); this.teach(news.film ?? "news", b!.pos); } }
    // At the first crook behind a stand. Whoever never comes to a tab sees it in wave 2.
    const tab = s.phase === "wave" && s.setup.round === 1 && !this.folds && s.grabs !== "toss" && (s.hint === "tab" || (s.wave >= 2 && s.phaseT > 1.5)) ? this.p.world().props.find((p) => p.kind === "tab") : undefined;
    if (tab) { this.folds = true; this.teach(s.setup.world === "tin" ? "card" : "stand", s.hint === "tab" && s.hintAt ? s.hintAt : tab.pos); }
    // One crook with a lid begins the world of the goalie: he looks at whoever is played, so the other one hits him from behind.
    if (s.phase === "wave" && s.hint === "swap" && s.hintAt && s.setup.world === "mosaic" && !this.lids) { this.lids = true; this.teach("lid", s.hintAt); }
    // The chalk world begins with sneaks who toddle after the yellow line. After the film the sign stands over the nearest stick for a while.
    if (this.duck < 0 && ducks(s) && s.phaseT > 0.6) { this.duck = LESSON.duck + DUCKS; this.news = ROUND_LINE; this.teach("duck", hero?.pos ?? [0, 0, 0]); }
    // Once they are dizzy or he has one in his hands, he knows it, and the sign does not come back.
    else if (this.duck > 0) this.duck = ducks({ ...s, hint: null }) ? Math.max(0, this.duck - dt) : 0;
    // The first ripe pepper beside the hero with a crook in its way. It waits until nothing else has a hint.
    this.fling = s.phase === "wave" ? Math.max(0, this.fling - dt) : 0;
    const plant = hero && s.setup.world === "felt" && !this.flings && s.button === "kick" && !s.hint ? plantToShow(s, this.p.world(), hero.pos) : null;
    if (plant && hero && this.sees(plant.pos, hero, 1.2)) { this.flings = true; this.fling = FLING; this.plant = plant.pos; }
    this.feed = hero && s.hint === "rescue" && s.button === "kick" ? plantForHim(s, this.p.world())?.pos ?? null : null;
    // The first hit ever tells what the ring is for. It waits until no other film shows.
    if (this.news === DANGER_LINE && this.lesson <= 0) this.news = "";
    if (this.ouch && this.lesson <= 0 && (s.phase === "wave" || fight)) { this.ouch = false; this.p.learned?.("danger"); this.news = DANGER_LINE; this.teach("danger", hero?.pos ?? [0, 0, 0]); }
    if (apart && !this.apart) { this.apart = true; if ((b!.x.lit ?? 0) === 0 && b!.stage === 1 && s.setup.round === 1) this.teach("order", b!.pos); }
    // The picture never hides his open mouth. Then it is time to kick.
    if (s.hint === "mouth" || s.hint === "lump" || b?.act === "dizzy") this.lesson = 0;
    this.keep = keepOf(s, this.p.project); if (this.lesson > 0 && this.keep.length) this.clear(this.keep);
    // While he keeps his goal shut, the film may hang before a part of the net, but never before him. Once a half is open, the whole goal is free.
    if (b?.id === "octopus") { this.sure = b.x.sure ?? 0; if (s.hint === "goal") this.lesson = 0; const box = this.lesson > 0 ? this.goalBox(b, b.x.open ? 3.7 : 1.5) : null; if (box && !this.under(box, hero ? this.boxOf(hero) : null)) this.clear([box]); }
    // He follows the hero through the whole picture, so the film goes from corner to corner, and is away for as long as both are taken. It ends when his cord is wound up.
    if (this.lesson > 0 && (this.el.lesson.dataset.kind === "vacuum" || this.el.lesson.dataset.kind === "duck")) {
      if (b ? b.act === "tight" || b.act === "pop" : !ducks({ ...s, hint: null })) this.lesson = 0;
      this.aside2([b ? boxAt([b.pos[0], 1.7, b.pos[2]], 1.9, this.p.project) : null, hero ? this.boxOf(hero) : null].filter((x) => x !== null));
    }
    // Nor the hole that shakes, while the film of the sock still runs.
    if (this.lesson > 0 && b?.id === "sock") { const rings = s.warnings.flatMap((x) => (x.shape.kind === "ring" ? [boxAt(x.pos, x.shape.r, this.p.project)] : [])).filter((x) => x !== null); if (rings.length) this.clear(rings); }
    // A throw that missed does not start the count again.
    this.folded = b?.act === "dizzy" ? this.folded + dt : b && (b.act === "carried" || b.act === "flying") ? this.folded : 0;
    this.wasFight = fight;
    toggle(this.el.lesson, "on", this.lesson > 0);
    const friend = hero ? this.nearest(s.units.filter((u) => u.side === "hero" && u.act === "turned"), hero.pos) : null;
    // One thing at a time: a friend right beside goes first.
    this.rescue = !!friend && s.hint === "rescue" && flat(friend.pos, hero!.pos) < REACH * (this.rescue ? 1.6 : 1);
    this.lamp = this.rescue ? null : lampToLight(s, this.p.world().props, hero?.pos, this.lamp?.id ?? null);
  }

  /** The film goes to the other corner when something that counts is under it, and ends when both are taken. */
  private clear(keep: Box[]): void {
    const { w, h } = stageSize(), u = stageUnit(), at = (right: boolean): Box => right && isShort(h, u) && h < w ? { left: w - 59 * u, right: w, top: 0, bottom: 25 * u } : ({ left: right ? w - 59 * u : 0, right: right ? w : 59 * u, top: this.low ? this.low - 2 * u : (16 + stageRow()) * u, bottom: this.low ? this.low + 28 * u : (48 + stageRow()) * u }), free = (right: boolean) => !keep.some((k) => touches(k, at(right))), right = this.el.lesson.classList.contains("right");
    if (free(right)) return;
    if (free(!right) && !this.leftOnly(this.el.lesson.dataset.kind)) toggle(this.el.lesson, "right", !right); else this.lesson = 0;
  }
  /** Like `clear`, but the film comes back. */
  private aside2(keep: Box[]): void {
    const { w } = stageSize(), u = stageUnit(), el = this.el.lesson, at = (right: boolean): Box => ({ left: right ? w - 57 * u : 0, right: right ? w : 57 * u, top: (17 + stageRow()) * u, bottom: (47 + stageRow()) * u }), free = (right: boolean) => !keep.some((k) => touches(k, at(right))), right = el.classList.contains("right"), here = free(right);
    if (!here && free(!right)) toggle(el, "right", !right); toggle(el, "nowhere", !here && !free(!right));
  }
  /** On an upright screen the goal fills the width. The film goes below it, or below the hero, where it hides neither of them. */
  private under(box: Box, hero: Box | null): boolean {
    const { w, h } = stageSize(), u = stageUnit(), el = this.el.lesson; if (h < w) { if (this.low) { this.low = 0; toggle(el, "low", false); toggle(el, "nowhere", false); } return false; }
    const at = lowSpot(box, hero, this.low ? { top: this.low, right: el.classList.contains("right") } : null, w, h, u);
    toggle(el, "nowhere", !at); if (!at) return true; // for a moment, while somebody flies past
    this.low = at.top; css(el, "--low", `${at.top.toFixed(0)}px`); toggle(el, "low", true); toggle(el, "right", at.right); return true;
  }
  /** On a phone on its side the row of letters has the place of the films on the right. */
  private leftOnly(kind: string | undefined): boolean { const { w, h } = stageSize(); return (kind === "word" || kind === "order") && h < w && isShort(h, stageUnit()); }
  /** The picture goes to the side where he is not. */
  private teach(kind: keyof typeof LESSON, pos: V3, seconds: number = LESSON[kind]): void {
    this.lesson = seconds; this.low = 0; toggle(this.el.lesson, "low", false); toggle(this.el.lesson, "nowhere", false); const at = this.p.project(pos);
    data(this.el.lesson, "kind", kind); toggle(this.el.lesson, "right", !this.leftOnly(kind) && !!at?.seen && at.x < stageSize().w * 0.45);
  }

  private buttons(s: GameState, hero: Unit | undefined, dt: number): void {
    const c = this.p.controls(), a = this.el.action, b = this.el.grab, grabs = s.grabs ?? "none", spin = grabs === "toss" && hero?.act === "spin", lock = spin ? s.aim?.lock ?? null : null;
    if (c) {
      toggle(a, "down", c.action.down); toggle(b, "down", c.grab.down); toggle(this.el.swap, "down", c.swap.down); toggle(this.el.stick, "on", c.stick.on);
      if (c.stick.on) { place(this.el.base, c.stick.baseX, c.stick.baseY); place(this.el.knob, c.stick.x, c.stick.y); }
    }
    const partner = s.partner === null ? null : s.units.find((u) => u.id === s.partner) ?? null;
    // Attack: always the ball, the bomb or the power of the hero who is played, whatever stands before him. Against a boss his power is a kick, and needs the ball. Gold: it would hit somebody now.
    const icon = (s.phase === "boss" || s.phase === "bossIntro") && s.boss ? signsOf(s)?.actionIcon?.(s.boss) : undefined;
    const own = icon === "ball" ? "kick" : icon ? "power" : this.attack(s, hero, dt);
    const ready = icon && icon !== "ball" ? 1 : own === "bomb" ? s.bombBack : own === "power" && (s.button !== "kick" || this.flip > 0) ? s.powerBack ?? 1 : s.ball.state === "ready" ? 1 : Math.min(0.96, s.ball.back);
    data(a, "show", own); if (own === "power") this.face(this.el.power, icon ?? powerPic(hero!.kind)); if (own === "power" && ready >= 1 && this.charge.who === s.active && this.charge.at < 1) this.pop(a); this.charge = { who: s.active, at: ready }; css(this.el.partsOn, "--p", beads(ready)); toggle(a, "waits", ready < 1); toggle(a, "rests", s.button === "none" || useless(s));
    toggle(a, "aims", ready >= 1 && s.button !== "none" && !useless(s) && (s.target !== null || !!s.prop));
    // Grab: always the hand, and whoever is in it. Gold: there is somebody to take or to throw.
    const to = lock === "partner" && partner ? "to-friend" : lock === "bounce" ? "to-bounce" : lock ? "to-jail" : grabs !== "toss" ? "grab" : ofBoss(hero?.carries) ? "toss-boss" : "toss";
    data(b, "show", to); if (to === "to-friend") this.face(this.el.friend, faceOf(partner!)); toggle(b, "aims", grabs === "grab" || grabs === "toss"); toggle(b, "holds", grabs === "toss"); toggle(b, "spins", spin); toggle(b, "lit", !!lock);
    // Of the word he carries one letter. It is the letter that the button shows.
    if (ofBoss(hero?.carries) && s.boss) { const face = (s.boss.id === "word" && LETTERS[-2 - hero.carries]) || `${s.boss.id}-dizzy`; if (face !== this.hands) { this.hands = face; this.el.carried.src = src(face); this.el.carried.onerror = () => onLost(face, this.el.carried); } }
    css(this.el.gripOn, "--p", beads(spin ? s.aim?.power ?? 0 : 0)); css(this.el.gripLock, "--p", lock ? "1" : "0");
    toggle(this.el.swap, "off", !partner);
    // The goalie falls for a switch only when he has settled on the hero who is played. The beads show how far he is.
    const goalie = s.phase === "boss" && s.boss?.id === "octopus" && !!partner && WATCHES.has(s.boss.act);
    toggle(this.el.swap, "fills", goalie); if (goalie) css(this.el.sureOn, "--p", beads(s.boss!.x.sure ?? 0)); toggle(this.el.swap, "ready", !!partner && s.hint === "swap");
    if (partner) this.face(this.el.swapFace, faceOf(partner));
  }

  private row(s: GameState): void {
    // The five who can be played. When all of them wear a mask, the level is lost, so all of them are always in view.
    this.el.team.forEach((el, i) => {
      const u = this.member(s, i);
      toggle(el, "away", !u);
      if (!u) return;
      this.face(this.el.faces[i], faceOf(u)); if (u.act === "turned") this.face(this.el.masks[i], faceOf(u, true));
      toggle(el, "turned", u.act === "turned"); toggle(el, "played", u.id === s.active);
      const now = !!u.cracked && u.act !== "turned", was = this.frail.get(u.id) ?? now; this.frail.set(u.id, now);
      toggle(el, "danger", now);
      if (now && !was) this.breaks(this.el.rings[i]); else if (was && !now && u.act !== "turned") this.mends(this.el.rings[i], this.gift === u.id ? 0.75 : 0);
    });
    this.gift = -1;

    const fight = s.boss !== null && s.phase !== "won";
    toggle(this.el.boss, "on", fight); toggle(this.el.hoodRow, "on", !fight && s.phase === "wave");
    if (fight) {
      const b = s.boss!;
      if (b.id !== this.bossFace) { this.bossFace = b.id; for (const [i, m] of MOODS.entries()) { this.el.moods[i].src = src(`${b.id}-${m}`); this.el.moods[i].onerror = () => onLost(`${b.id}-${m}`, this.el.moods[i]); } }
      data(this.el.boss, "mood", b.act === "dizzy" || b.act === "carried" || b.act === "flying" ? "dizzy" : String(Math.min(3, Math.max(1, b.stage))));
      data(this.el.boss, "id", b.id); toggle(this.el.boss, "near", b.id === "vacuum" && ((b.x.turns ?? 0) >= NEARLY || b.act === "tight") && b.act !== "dizzy");
      // The word has a letter for each mark: who sits in the jail, and who comes next. A wrong one shakes his head here too. It is the order of the sign above the jail.
      if (b.id === "word") { const lit = b.x.lit ?? 0; placesOf(b).forEach((part, i) => { const el = this.el.letters[i], act = b.parts?.[part]?.act; toggle(el, "in", act === "jailed"); toggle(el, "next", act !== "jailed" && i === lit); toggle(el, "hot", act === "carried"); toggle(el, "wrong", act === "back" && !isDue(b, part)); }); }
      // The Scribble has four crayons, and each kick breaks one of them.
      const own = signsOf(s)?.marks, of = own?.of ?? (b.id === "scribble" ? 4 : 3), at = own ? own.at(b) : b.id === "scribble" ? 5 - (b.x.left ?? 4) : b.stage; toggle(this.el.boss, "four", of === 4);
      this.el.marks.forEach((m, i) => { toggle(m, "none", i >= of); toggle(m, "done", at > i + 1); toggle(m, "now", at === i + 1); });
      return;
    }
    // Somebody may still join a wave. Then the row grows, and a full cage stays full.
    const total = this.inside + s.left, many = total > HOODS;
    this.el.hoods.forEach((h, i) => { toggle(h, "there", many ? i === 0 : i < total); toggle(h, "caught", !many && i < this.inside); });
    css(this.el.hoodRow, "--n", String(many ? 3 : total));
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
      if (out) {
        [x, y] = edgePoint(way, w, h, EDGE(u));
        // It slides along the edge until it hides nothing that counts, and still turns to its goal.
        if (this.keep.length) {
          const spot = SLIDE.map((d) => edgePoint(way + d, w, h, EDGE(u))).map(([a, b]) => offButtons(a, b, 9, w, h, u)).find(([a, b]) => !this.keep.some((k) => touches(k, { left: a - 9 * u, right: a + 9 * u, top: b - 9 * u, bottom: b + 9 * u })));
          if (!spot) { toggle(el, "on", false); return; }
          [x, y] = spot;
        }
      }
      else { x = Math.max(13 * u, Math.min(w - 13 * u, at.x)); y = Math.max(EDGE(u).top, Math.min(h - 13 * u, at.y - 17 * u)); }
      // The corner of the buttons stays free.
      [x, y] = offButtons(x, y, 9, w, h, u); const side = y > h - 34 * u ? w - 56 * u : y > h - 58 * u ? w - 45 * u : w;
      x = beside(beside(x, y, 11 * u, this.body, side), y, 11 * u, this.said, side);
      // Nor does the step aside for the hero or the words push it under one.
      [x, y] = offButtons(x, y, 9, w, h, u);
      if (!out) way = Math.atan2(at.x - x, y - at.y);
      place(el, x, y); css(el, "--turn", `${Math.round((way * 180) / Math.PI - 90)}deg`);
    };
    const jail = this.p.world().jail, busy = s.phase === "wave" || s.phase === "boss";
    // From some places no throw reaches the jail. Then the arrow leads to the nearest place from which one does.
    const from = s.hint === "move" ? s.hintAt : null;
    point(this.el.jailWay, busy && s.grabs === "toss" ? (from ? [from[0], 1.2, from[2]] : [jail.pos[0], jail.h * 0.45, jail.pos[2]]) : null);
    point(this.el.lampWay, this.lamp && LAMP(this.lamp), this.covered);
    const friend = busy && hero ? this.nearest(s.units.filter((x) => x.side === "hero" && x.act === "turned"), hero.pos) : null;
    // While something else is asked for, a second arrow would only ask which one is meant.
    const signs = this.el.marker.classList.contains("on") && this.el.marker.classList.contains("lamp");
    point(this.el.friendWay, friend && s.grabs !== "toss" && !signs && (!s.hint || s.hint === "dodge" || (this.hid && !this.feed)) && !this.lamp ? [friend.pos[0], 1.2, friend.pos[2]] : null, this.hid);
    // "Where did they go?" Nobody to catch in the picture for a while: the nearest one shows his face.
    const free = s.phase === "wave" && hero ? s.units.filter((x) => x.side === "crook" && !GONE.has(x.act)) : [];
    const inView = free.some((x) => this.sees(x.pos, hero!));
    this.glimpse = inView ? this.glimpse + dt : 0;
    this.alone = !free.length || this.glimpse > GLIMPSE || (inView && this.alone < ALONE) ? 0 : this.alone + dt;
    const first = s.grabs === "toss" || (friend && flat(friend.pos, hero!.pos) < REACH), lost = (this.alone >= ALONE || this.seeks) && !first && !this.picks && s.hint !== "rescue" && s.hint !== "grab" && s.hint !== "move" && s.hint !== "swap" && !signs && !this.el.friendWay.classList.contains("on") ? free.map((x) => ({ key: `${x.id}`, far: flat(x.pos, hero!.pos), unit: x })).sort((x, y) => x.far - y.far) : [];
    const crook = this.prey(lost, dt)?.unit;
    if (crook) data(this.el.crookWay, "face", crook.kind);
    point(this.el.crookWay, crook ? [crook.pos[0], 0.9, crook.pos[2]] : null, true);
    // A part of the boss that attacks, or that waits to be grabbed, outside of the picture. While one that he can act on is in the picture, the others wait.
    const goals = hero ? goalsOf(s, hero.pos) : [], away: Goal[] = [];
    // The wall to pull up or to hide behind may lie outside of the picture. It goes before the robot himself.
    if (hero && s.phase === "boss" && s.boss?.id === "robot" && s.hintAt && (s.hint === "tab" || s.hint === "cover")) goals.unshift({ key: "wall", face: "card", at: s.hintAt, far: flat(s.hintAt, hero.pos), after: 0.3 });
    // What a later boss asks for.
    const own = ownHint(s, s.hint); if (hero && own?.arrow && s.hintAt && this.lesson <= 0) goals.unshift({ key: "wall", face: own.arrow, at: s.hintAt, far: flat(s.hintAt, hero.pos), after: 0.3, low: own.low });
    // The lantern that burns, as long as he is not in its light.
    if (hero && s.phase === "boss" && s.hint === "lure" && s.hintAt && !this.shines(s.hintAt, hero.pos)) goals.unshift({ key: "wall", face: "lantern-lit", at: s.hintAt, far: flat(s.hintAt, hero.pos), after: 0.3 });
    // The same for the paper stand against the Pitch.
    if (hero && s.hintAt && ofPitch(s) && ((s.hint === "cover" && !this.waits) || this.lies(s))) goals.unshift({ key: "wall", face: "stand", at: s.hintAt, far: flat(s.hintAt, hero.pos), after: 0.3 });
    // The same for the pepper that he should swallow.
    const stick = hero && s.hint === "round" ? stickOf(s, this.p.world().solids, hero.pos) : null, food = this.lesson <= 0 && s.hint === "pepper" ? s.hintAt : null;
    if (hero && food) goals.unshift({ key: "wall", face: "pepper", at: food, far: flat(food, hero.pos), after: 0.3 });
    // The line to run over, and the wing that hangs open.
    else if (hero && s.phase === "boss" && s.hintAt && (s.hint === "rub" || s.hint === "stick" || (s.hint === "kick" && s.boss?.id === "dragon"))) goals.unshift({ key: "wall", face: s.hint === "rub" ? "doodle" : "paper-wing", at: s.hintAt, far: flat(s.hintAt, hero.pos), after: 0.3, low: s.hint === "rub" });
    // On an upright screen the picture on the floor is wider than the view. When no open line is in it, an arrow shows the nearest one.
    else if (hero && !s.hint) { const all = openLines(s); if (all.length && !all.some((p) => this.sees(p, hero, 0.1))) { const p = this.nearest(all.map((pos) => ({ pos })), hero.pos)!.pos; goals.unshift({ key: "wall", face: "doodle", at: p, far: flat(p, hero.pos), after: 0.15, low: true }); } else if (all.length) this.unseen.delete("wall"); }
    // The stick that he has to fly round.
    else if (hero && stick) goals.unshift({ key: "wall", face: "chalk-stick", at: stick, far: flat(stick, hero.pos), after: 0.5 });
    // The crook who teaches the switch.
    else if (hero && s.phase === "wave" && s.hint === "swap" && s.hintAt) goals.unshift({ key: "wall", face: "crook-shield", at: s.hintAt, far: flat(s.hintAt, hero.pos), after: 0.3 });
    // The sock who waits for sprinkles, and the end of his thread.
    else if (hero && this.lesson <= 0 && s.hintAt && s.boss?.id === "sock" && (s.hint === "candy" || s.hint === "swap" || s.hint === "pull")) goals.unshift({ key: "wall", face: s.hint === "pull" ? "thread" : "sock-1", at: s.hintAt, far: flat(s.hintAt, hero.pos), after: 0.3 });
    // One sign says it. A second picture of the same thing would only ask which one is meant.
    let near = !!this.told && !!this.p.project(this.told)?.seen;
    // Where a sign with a story stands already, no arrow comes beside it.
    const told = this.told && this.p.project(this.told)?.seen ? this.told : null;
    for (const g of goals) { const seen = (told && flat(told, g.at) < 1) || (g.low ? this.fits(g.at, hero!) : this.sees(g.at, hero!, 1.2, 2.2)), t = seen ? 0 : (this.unseen.get(g.key) ?? 0) + dt; this.unseen.set(g.key, t); if (seen && !g.hot) near = true; else if (t >= g.after && (g.after < ALONE || !near)) away.push(g); }
    // The robot is nearly always in the picture. That does not help whoever looks for the wall.
    const signed = this.el.marker.classList.contains("on") && this.el.marker.classList.contains("lamp"), wall = away.filter((g) => g.key === "wall" && !signed), goal = this.goal(wall.length ? wall : away.filter((g) => g.key !== "wall" && (g.hot || !near)), dt);
    if (goal && goal.face !== this.goalPic) { this.goalPic = goal.face; this.el.goalFace.src = src(goal.face); }
    toggle(this.el.goalWay, "hot", !!goal?.hot); point(this.el.goalWay, goal && (goal.hot || !(this.lamp || this.el.friendWay.classList.contains("on"))) ? [goal.at[0], 1.2, goal.at[2]] : null, goal?.key !== "mouth" && s.boss?.id !== "robot");
    const face = friend ? faceOf(friend, true) : "";
    if (face && face !== this.friend) { this.friend = face; this.el.friendFace.src = src(face); }
  }
  /** Is he in the picture, not under the large buttons, and not behind something? */
  private sees(pos: V3, hero: Unit, up = 0.7, size = 1): boolean {
    const { w, h } = stageSize(), u = stageUnit(), at = this.p.project([pos[0], pos[1] + up, pos[2]]);
    if (!at?.seen || (["action", "grab", "swap"] as const).some((b) => fromButton(b, at.x, at.y, w, h, u) < -0.5)) return false;
    const eye = this.p.eye(); return !eye || !hidden(eye, pos, hero.pos, this.p.world(), size, (id) => (this.game?.props.find((p) => p.id === id)?.on ?? 0) > 0.5);
  }
  /** The place of somebody on the screen, with a little room around it. */
  private boxOf(x: Unit): Box | null {
    const a = this.p.project([x.pos[0], x.pos[1], x.pos[2]]), b = this.p.project([x.pos[0], x.pos[1] + HERO_H, x.pos[2]]); if (!a || !b) return null;
    const tall = Math.abs(a.y - b.y), wide = tall * 0.45 + stageUnit(); return { left: a.x - wide, right: a.x + wide, top: Math.min(a.y, b.y) - tall * 0.1, bottom: Math.max(a.y, b.y) + tall * 0.1 };
  }
  private nearest<T extends { pos: V3 }>(all: T[], to: V3): T | null { let best: T | null = null; for (const x of all) if (!best || flat(x.pos, to) < flat(best.pos, to)) best = x; return best; }

  /** One hint: a hand on the control, or a sign above the thing in the world. The line below it is also spoken. */
  /** With three heroes or more, whoever has never tapped a portrait sees it once in each level, from wave 2 on: the hand taps one whom the switch button does not reach. A new power is learned first. -1: not now. */
  private newHero(s: GameState, dt: number): number {
    if (this.p.knows?.("pick") !== false || this.offer > OFFER || !mayPick(s, this.calls.known(this.game, this.p.knows("power"))) || this.lesson > 0) return -1;
    this.idle += dt; if (this.idle < TRY) return -1;
    for (let i = 4; i >= 0; i--) { const u = this.member(s, i); if (u && u.id !== s.active && u.id !== s.partner && u.act !== "turned" && u.kind !== "pal") { this.offer += dt; return i; } }
    return -1;
  }
  private help(s: GameState, hero: Unit | undefined, dt: number): void {
    const pick = this.newHero(s, dt); this.picks = pick >= 0; this.el.team.forEach((el, i) => toggle(el, "calls", i === pick));
    // He lies there small, and nobody comes for him: that he can be grabbed now is not plain to see.
    const small = s.boss?.act === "dizzy" && s.grabs !== "toss" && (s.hint === "grab" || (s.hint === null && this.folded >= FOLDED)) ? s.boss : null;
    // The end of the thread is in his reach. The rules have no hint for this moment, and it is the one that counts.
    const end = this.threadNear(s, dt);
    if (end) this.lesson = 0;
    const lamp = this.lamp, rule = small ? "grab" : end ? "pull" : this.feed ? "pepper" : hintNow(s), free = rule === null || rule === "lantern" || rule === "lure" || rule === "kick" || rule === "rescue";
    // Only a ball lights a lantern. The hand taps when a kick would light it now.
    const hint: Hint | null = lamp && free ? (s.button === "bomb" && s.partner !== null ? "swap" : "lantern") : rule, own = hint === s.hint || (rule === "swap" && hint === "swap") ? ownHint(s, s.hint) : undefined, hand = own && hint === s.hint ? handOf(own, s) : (hint === "candy" && s.target === -1 && s.bombBack >= 1) || (hint === "stick" && ofBoss(s.target) && s.bombBack >= 1) || (hint === "goal" && s.target === -10 && (s.button === "bomb" ? s.bombBack >= 1 : s.button === "kick" && s.ball.state === "ready")) ? HANDS.kick : (hint === "pull" && s.grabs === "grab") || (hint === "tab" && s.grabProp) ? HANDS.grab : hint === "pepper" && s.button === "kick" ? (plantForHim(s, this.p.world()) ? (s.ball.state === "ready" ? HANDS.kick : undefined) : this.farOff(s) ? HANDS.move : undefined) : hint === "lantern" && lamp && s.prop === lamp.id && s.ball.state === "ready" ? HANDS.kick : (small && s.grabs !== "grab") || (hint === "kick" && s.hintAt && s.button === "bomb" && s.bombBack < 1) ? undefined : hint ? HANDS[hint] : undefined, shown = this.p.root.dataset;
    if (hand) {
      data(this.el.hint, "move", hand.move); toggle(this.el.hint, "above", hand.on === "swap" || hand.on === "grab");
      const { w, h } = stageSize(), [x, y] = hand.on === "stick" ? [w * 0.17, h * 0.66] : centerIn(this.el[hand.on], this.p.root);
      place(this.el.hint, x, y);
    }
    const { w, h } = stageSize(), u = stageUnit(), rest = { left: w * 0.17 - 9 * u, right: w * 0.17 + 16 * u, top: h * 0.66 - 2 * u, bottom: h * 0.66 + 20 * u };
    if (!hand && pick >= 0) { data(this.el.hint, "move", "tap"); toggle(this.el.hint, "above", false); const [x, y] = centerIn(this.el.team[pick], this.p.root); place(this.el.hint, x, y + 2 * stageUnit()); }
    toggle(this.el.hint, "on", (!hand && pick >= 0) || !!hand && !(hand.on === "stick" && (this.p.controls()?.stick.on || this.keep.some((k) => touches(k, rest)))));
    shown.hint = hint ?? "";

    // The story of the stand helps where the tab is, so its sign stays with it.
    const sock = s.phase === "boss" && s.boss?.id === "sock", feed = this.feed;
    const shownLesson = this.el.lesson.dataset.kind, sign = this.peg > 0 ? "peg" : lamp ? "lamp" : small ? "grab" : end ? "thread" : own ? (own.sign && s.hintAt ? "own" : "") : s.hint && (SIGNS.has(s.hint) || hitHim(s) || (s.hint === "swap" && !!s.hintAt && (sock || s.boss?.id === "octopus" || s.setup.world === "mosaic"))) ? this.signOf(s) : feed ? "pepper" : this.fling > 0 ? "fling" : this.duck > 0 && this.lesson <= 0 && ducks(s) ? "round" : "", stick = sign === "round" && hero ? stickOf(s, this.p.world().solids, hero.pos) : null, turns = s.boss?.id === "vacuum" ? s.boss.x.turns ?? 0 : 0;
    if (sign === "round") { css(this.el.marker, "--p", beads(turns)); css(this.el.marker, "--w", String(turns >= 0 && s.boss?.id === "vacuum" ? -(s.boss.x.way || 1) : 1)); } if (sign === "rub") css(this.el.marker, "--p", beads(s.boss?.x.rub ?? 0)); if (own?.part) css(this.el.marker, "--p", beads(own.part(s))); if (sign === "own") this.ownSign(own!.sign!); if (sign === "bait") css(this.el.marker, "--p", beads(this.burns(s))); toggle(this.el.marker, "near", turns >= NEARLY); toggle(this.el.marker, "winds", sign === "round" && turns > 0.1);
    const at = own?.markerAfter && s.boss && s.boss.t < own.markerAfter ? null : this.lesson > 0 && shownLesson !== "stand" && shownLesson !== "card" && shownLesson !== "lid" ? null : sign === "peg" ? [s.boss!.pos[0], 3.6, s.boss!.pos[2]] as V3 : lamp ? LAMP(lamp) : small ? [small.pos[0], small.pos[1] + 3.2 * small.size + 0.8, small.pos[2]] as V3 : stick ? [stick[0], SIGN_AT.round, stick[2]] as V3 : sign === "fling" ? [this.plant![0], SIGN_AT.fling, this.plant![2]] as V3 : end ? [end[0], SIGN_AT.thread, end[2]] as V3 : sign === "pepper" && feed ? [feed[0], SIGN_AT.pepper, feed[2]] as V3 : own && s.hintAt ? [s.hintAt[0], own.high ?? 3, s.hintAt[2]] as V3 : sign && s.hintAt ? [s.hintAt[0], SIGN_AT[sign] ?? 3.6, s.hintAt[2]] as V3 : hero ? this.signAt(s, hero) : null, seen = at && this.p.project(at);
    this.told = this.lesson > 0 || !sign || sign === "peg" ? null : small ? small.pos : lamp ? null : end ?? feed ?? s.hintAt ?? null;
    const mouth = sign === "mouth" && s.boss && hero ? this.mouthSign(s.boss, hero) : sign === "candy" && s.boss && hero ? this.headSign(s.boss, hero) ?? undefined : sign === "thread" && at && s.boss ? this.threadSign(at as V3, s.boss) : (sign === "trick" || sign === "goal") && s.boss ? this.goalSign(s.boss) : s.boss?.id === "dragon" && s.boss.x.lift === FAN && !small && hero && (s.hint === "stick" || s.hint === "kick") && s.grabs !== "toss" ? this.fanSign(s.boss, hero) : undefined; if (!SIDED.has(sign) && s.boss?.id !== "dragon") this.side = null; data(this.el.marker, "with", s.button);
    // For board puzzles and the robot the sign takes a place where it hides nothing that counts. When there is none, the words and the hand are enough.
    const calm = s.phase === "boss" && (s.boss?.id === "robot" || s.boss?.id === "rook") && !!sign && !!seen?.seen, stage = stageSize(), body = calm && hero ? this.p.project(hero.pos) : null;
    const lump = calm && sign === "lump" ? boxAt(s.hintAt!, 0.62, this.p.project) : null;
    const spot = calm ? signSpot(seen!, (lump ? (lump.right - lump.left) / 2 : 0) + 1.5 * stageUnit(), this.said ? [...this.keep, this.said] : this.keep, body?.x ?? stage.w / 2, stage.w, stage.h, stageUnit(), this.spot, stageRow()) : null; this.spot = spot?.mode ?? null;
    toggle(this.el.marker, "mouth-side", !!mouth || (!!spot && spot.mode !== "up"));
    toggle(this.el.marker, "on", calm ? !!spot : mouth === undefined ? !!seen?.seen : !!mouth && this.lesson <= 0); toggle(this.el.marker, "lamp", !!sign); if (sign) data(this.el.marker, "sign", sign);
    let covered = false;
    if (spot) { this.beside = spot.mode !== "up"; toggle(this.el.marker, "right", spot.mode === "right"); toggle(this.el.marker, "left", spot.mode === "left"); place(this.el.marker, spot.x, spot.y); }
    else if (mouth) { this.beside = true; toggle(this.el.marker, "right", mouth.right); toggle(this.el.marker, "left", !mouth.right); place(this.el.marker, mouth.x, mouth.y); }
    else if (seen?.seen && mouth === undefined && !calm) {
      const u = stageUnit(), y = Math.max(seen.y, ((sign ? 33 : 26) + stageRow()) * u); // below the row of heroes
      // The sign of a lantern is large. Near the top it stands beside the arrow, so the row of the boss stays free.
      // At the side of the picture it stands beside the arrow too, and the arrow stays whole.
      const rim = (this.beside ? 13 : 11) * u, x = sign ? Math.max(6.5 * u, Math.min(stage.w - 6.5 * u, seen.x)) : seen.x;
      if (sign) { this.beside = seen.y < ((this.beside ? 50 : 46) + stageRow()) * u || seen.x < rim || seen.x > stage.w - rim; const wish = !this.beside ? "up" : seen.x < stage.w * 0.7 ? "right" : "left", side = clearSide(x, y, this.offEyes(s, x, y, wish), stage.w, stage.h, u, this.covered); covered = !side; this.beside = !!side && side !== "up"; toggle(this.el.marker, "right", side === "right"); toggle(this.el.marker, "left", side === "left"); }
      place(this.el.marker, x, y);
    }
    // Below a button nobody sees the sign. Then the arrow with the picture shows the place.
    // The same for the plain arrow above a turned friend.
    const plain = !sign && !!seen?.seen && !this.free(seen.x, seen.y); this.hid = s.hint === "rescue" && !sign && (plain || !seen?.seen); if (plain) toggle(this.el.marker, "on", false);
    this.covered = covered; if (covered) { this.told = null; toggle(this.el.marker, "on", false); }

    // At the stick it is the place to fly to next.
    // In a lesson, and while a flag waits in a stand, the sign of the boss goes first. A turned friend keeps this small arrow.
    const friend = !!sign && hero && pays(s) && s.hint !== "rescue" && s.hint !== "dodge" && this.el.marker.classList.contains("on") ? this.nearest(s.units.filter((x) => x.side === "hero" && x.act === "turned"), hero.pos) : null, above = friend && this.p.project([friend.pos[0], 2.6, friend.pos[2]]);
    const mate = s.hint === "round" && s.hintAt ? [s.hintAt[0], 0.5, s.hintAt[2]] as V3 : friend && above?.seen && this.free(above.x, above.y) ? [friend.pos[0], 2.6, friend.pos[2]] as V3 : null, there = mate && this.p.project(mate);
    toggle(this.el.mate, "on", !!there?.seen); if (there?.seen) place(this.el.mate, there.x, Math.max(there.y, (26 + stageRow()) * u));

    const over = quiet(s.phase) || fought(s); if (over && !this.quiet) { this.lines.stop(); hush(); }
    this.quiet = over;
    const told = over ? null : this.spells > 0 && s.boss?.id === "word" ? NEXT_LETTER[s.boss.x.lit ?? 0] ?? null : this.news && this.lesson > 0 && hint !== "dodge" && hint !== "letGo" ? this.news : null;
    // Shoot now: whatever still says "switch" is wrong from this frame on, also when it has just begun.
    const near = hint === "round" && turns >= NEARLY, now = hint === "goal" || hitHim(s) || near || (s.boss?.id === "dragon" && !!s.hintAt && (hint === "kick" || hint === "stick")), line = this.lines.next(dt, told ?? (own && hint === s.hint && !this.quiet ? own.line : hint && !this.quiet ? hintLine(near ? "nearly" : this.waits ? "wait" : hint === "pepper" && this.farOff(s) ? "close" : hint === "cover" && ofPitch(s) ? "shelter" : hint === "tab" && this.lies(s) ? "lift" : hintKey(hint, s), s.button) : !hand && pick >= 0 ? PICK_LINE : null), hint === "letGo" || hint === "dodge" || this.spells > 0 || (this.vain > 0 && hint === "lantern"), now);
    if (line.text && line.begins) { text(this.el.words, line.text); this.long = 0; }
    else if (now && !line.text && this.el.caption.classList.contains("on")) hush();
    const written = line.text !== null && line.text !== POWER_LINE; toggle(this.el.caption, "on", written); this.stepAside(written);
    if (line.begins) speak(line.text!, undefined, now);
  }
  /** Only one of the stories of this boss shows. */
  private ownSign(name: string): void { for (const el of this.el.ownSigns) toggle(el, "shown", el.dataset.own === name); }
  /** Is there room for the sign of a line: in the picture, and not under a button? It stands where `help` would put it. */
  private fits(p: V3, hero: Unit): boolean {
    const { w, h } = stageSize(), u = stageUnit(), row = stageRow(), at = this.p.project([p[0], SIGN_AT.rub, p[2]]); if (!at || !this.sees(p, hero, 0.1)) return false;
    const rim = 13 * u, up = at.y >= (50 + row) * u && at.x >= rim && at.x <= w - rim;
    return clearSide(Math.max(6.5 * u, Math.min(w - 6.5 * u, at.x)), Math.max(at.y, (33 + row) * u), up ? "up" : at.x < w * 0.7 ? "right" : "left", w, h, u, true) !== null;
  }
  private before: { hint: Hint; at: V3 } | null = null; /** Seconds since the last open line was rubbed out, while he draws on. */ private bare = 0;
  /** A danger does not put an end to what he is doing: see `lasting`. Nor does the moment in which the pen has to draw the next bit. The sign stands over a line that is in the picture, when there is one. */
  private through(s: GameState, hero: Unit | undefined, dt: number): GameState {
    if (!hero) return s;
    const b = s.boss; this.bare = !s.hint && this.before?.hint === "rub" && b?.id === "scribble" && b.act === "draw" && !b.x.demo ? this.bare + dt : 0;
    let goes = this.bare > 0 && this.bare < BARE ? this.before : lasting(s, this.before, hero.pos) ?? (s.hint && s.hintAt ? { hint: s.hint, at: s.hintAt } : null);
    if (goes?.hint === "rub" && !this.fits(goes.at, hero)) { const near = this.nearest(openLines(s).filter((p) => this.fits(p, hero)).map((pos) => ({ pos })), hero.pos); if (near) goes = { hint: "rub", at: near.pos }; }
    this.before = goes; return goes && (goes.hint !== s.hint || goes.at !== s.hintAt) ? { ...s, hint: goes.hint, hintAt: goes.at } : s;
  }
  /** The rules ask for the thread, and for a pepper as soon as he could kick one. Whoever flies past a plant would see three signs in a second, so the one that shows stays until the other has lasted a moment. */
  private steady(s: GameState, dt: number): GameState {
    // While the Pitch falls, his stand lies flat because somebody has just pulled it. Nobody has to put it up now.
    if (ofPitch(s) && s.boss!.act === "fall" && (s.hint === "tab" || s.hint === "cover")) return { ...s, hint: null, hintAt: null };
    const out = s.boss?.id === "sock" && s.boss.parts?.[1]?.act === "out", now = s.hint === "pull" || s.hint === "pepper" ? s.hint : null;
    if (!out || !now || !s.hintAt) { this.asked = null; this.asks = 0; return s; }
    if (!this.asked || this.asked.hint === now || (this.asks += dt) >= HOLD) { this.asked = { hint: now, hintAt: s.hintAt }; this.asks = 0; return s; }
    return { ...s, ...this.asked };
  }
  /** The end of the thread while he can take it, and for a moment after a step out of reach, so that its sign does not flicker. A danger, or a pepper that he can kick, goes first at once. */
  private threadNear(s: GameState, dt: number): V3 | null {
    const b = s.boss, part = b?.id === "sock" ? b.parts?.[1] : undefined;
    if (part?.act !== "out" || this.pulls >= 2 || s.hint === "dodge" || s.prop || s.grabs === "toss") { this.tug = 0; return null; }
    this.tug = s.grabs === "grab" && s.grabTarget === -3 ? HOLD : Math.max(0, this.tug - dt);
    return this.tug > 0 ? part.pos : null;
  }
  /** He is right behind the stand, and has to wait there for a flag. */ private waits = false;
  /** The next pepper only counts from close by, and he is not there yet. */
  private farOff(s: GameState): boolean {
    const a = s.hint === "pepper" && s.hintAt && s.boss?.id === "sock" && s.button !== "bomb" && !s.prop ? s.units.find((x) => x.id === s.active) : undefined;
    return !!a && flat(a.pos, s.hintAt!) > CLOSE;
  }
  /** The sign of a stand never lies on the eyes of the Pitch: it goes to the side where it hides least of them. */
  private offEyes(s: GameState, x: number, y: number, wish: Spot["mode"]): Spot["mode"] {
    const b = ofPitch(s) ? s.boss : null, eyes = b && boxAt([b.pos[0], b.pos[1] + EYES.up * b.size, b.pos[2]], EYES.r * b.size, this.p.project); if (!eyes) return wish;
    const { w, h } = stageSize(), u = stageUnit(), hides = (m: Spot["mode"]): number => {
      const cx = x + (m === "up" ? 0 : m === "right" ? 13.5 : -13.5) * u, cy = y - (m === "up" ? 18.5 : 6.5) * u, r = 9 * u;
      if (cx - r < 0 || cx + r > w || cy - r < (17 + stageRow()) * u || (m !== wish && clearSide(x, y, m, w, h, u, true) !== m)) return m === wish ? 1e6 : 1e7;
      return Math.max(0, Math.min(cx + r, eyes.right) - Math.max(cx - r, eyes.left)) * Math.max(0, Math.min(cy + r, eyes.bottom) - Math.max(cy - r, eyes.top));
    };
    const before = this.eyed && hides(this.eyed) === 0 ? this.eyed : wish, all = [before, "up", "right", "left"] as const;
    return (this.eyed = all.reduce((best, m) => (hides(m) < hides(best) ? m : best), before));
  }
  private eyed: Spot["mode"] | null = null;
  private picks = false; /** The arrow above the turned friend to save is out of the picture or under a button. */ private hid = false;
  /** No button lies over an arrow that points at this place. */
  private free(x: number, y: number): boolean { const { w, h } = stageSize(), u = stageUnit(); return (["action", "grab", "swap"] as const).every((b) => fromButton(b, x, y, w, h, u) >= 3 && fromButton(b, x, y - 8 * u, w, h, u) >= 5.5); }
  /** Is he in the light of the lantern at this place? */
  private shines(at: V3, hero: V3): boolean { const l = this.p.world().props.find((p) => p.kind === "lantern" && flat(p.pos, at) < 0.5); return !!l && flat(l.pos, hero) < l.r; }
  /** How much light is left in the lantern of the hint, 0 to 1. */
  private burns(s: GameState): number { const l = this.p.world().props.find((p) => p.kind === "lantern" && !!s.hintAt && flat(p.pos, s.hintAt) < 0.5); return (l && s.props.find((p) => p.id === l.id)?.left) || 0; }
  /** A tab does something else in each world, so its story is another one. */
  private signOf(s: GameState): string {
    // Whoever holds the ball sees too what the other hero could do.
    if (s.boss?.id === "sock" && s.hint === "swap") return "candy";
    if (s.boss?.id === "sock" && s.hint === "pull") return "thread";
    if (s.hint === "swap") return s.phase === "boss" ? "trick" : "lid";
    if (hitHim(s)) return "hit";
    if (s.hint === "lure") return "bait";
    if (s.hint === "cover" && ofPitch(s)) return this.waits ? "wait" : "shelter";
    if (this.farOff(s)) return "close";
    if (s.hint !== "tab") return s.hint!;
    if (ofPitch(s)) return this.lies(s) ? "lift" : "fall";
    if (s.setup.world !== "tin") return "tab";
    if (s.phase === "boss") return "raise";
    return this.tabOn(s) > 0.5 ? "flop" : "pop";
  }
  /** Does the stand or the wall of the tab that the hint names stand up? 0 to 1. */
  private tabOn(s: GameState): number {
    const at = s.hintAt, p = at && this.p.world().props.find((x) => x.kind === "tab" && flat(x.pos, at) < 0.5);
    return (p && s.props.find((x) => x.id === p.id)?.on) || 0;
  }
  /** Against the Pitch a flat stand has to come up before anybody can hide behind it. */
  private lies(s: GameState): boolean { return s.hint === "tab" && ofPitch(s) && this.tabOn(s) < 0.5; }
  /** The sign of the open mouth stands beside it, away from the side of the hero, so the mouth and the way to it are free. Null: no room. */
  private mouthSign(b: Boss, hero: Unit): { x: number; y: number; right: boolean } | null {
    const { w, h } = stageSize(), u = stageUnit(), c = Math.cos(b.heading) * MOUTH, n = Math.sin(b.heading) * MOUTH;
    const all = [[c, 0, n], [-c, 0, -n], [c, MOUTH_H, n], [-c, MOUTH_H, -n]].map(([x, y, z]) => this.p.project([b.pos[0] + x, b.pos[1] + y, b.pos[2] + z])), body = this.p.project([hero.pos[0], hero.pos[1] + 1, hero.pos[2]]);
    if (!body || all.some((p) => !p?.seen)) return null;
    const xs = all.map((p) => p!.x), ys = all.map((p) => p!.y);
    return besideMouth({ left: Math.min(...xs), right: Math.max(...xs), top: Math.min(...ys), bottom: Math.max(...ys) }, body.x, w, h, u);
  }
  /** The same beside the head of the sock: an arrow above him would hide his eyes on a small screen. It stays on its side as long as it can. */
  private headSign(b: Boss, hero: Unit): { x: number; y: number; right: boolean } | null {
    const { w, h } = stageSize(), u = stageUnit(), low = this.p.project([b.pos[0], 2.2, b.pos[2]]), top = this.p.project([b.pos[0], 4.2, b.pos[2]]), body = this.p.project([hero.pos[0], hero.pos[1] + 1, hero.pos[2]]);
    if (!low?.seen || !top || !body) { this.side = null; return null; }
    const half = Math.abs(low.y - top.y) * 0.75, at = besideMouth({ left: low.x - half, right: low.x + half, top: top.y, bottom: low.y }, body.x, w, h, u, this.side);
    this.side = at?.right ?? null; return at && { ...at, y: Math.max(at.y, (29 + stageRow()) * u) };
  }
  /** The fan of the dragon stands behind his head, and an arrow from above would lie on his face. */
  private fanSign(b: Boss, hero: Unit): { x: number; y: number; right: boolean } | undefined {
    const { w, h } = stageSize(), low = this.p.project([b.pos[0], 1.9, b.pos[2]]), top = this.p.project([b.pos[0], 4.1, b.pos[2]]), body = this.p.project([hero.pos[0], hero.pos[1] + 1, hero.pos[2]]);
    if (!low?.seen || !top || !body) return undefined;
    const half = Math.abs(low.y - top.y) * 0.62, at = besideMouth({ left: low.x - half, right: low.x + half, top: top.y, bottom: low.y }, body.x, w, h, stageUnit(), this.side);
    this.side = at?.right ?? null; return at ?? undefined;
  }
  /** And beside the end of the thread, away from the sock, because above it is his open mouth. Without room there it stands above the thread as long as the mouth stays free. Null: neither. */
  private threadSign(end: V3, b: Boss): { x: number; y: number; right: boolean } | null | undefined {
    const { w, h } = stageSize(), u = stageUnit(), loop = boxAt(end, 0.5, this.p.project), him = this.p.project([b.pos[0], 2.7, b.pos[2]]); if (!loop || !him) return undefined;
    const at = besideMouth(loop, him.x, w, h, u, this.side); this.side = at?.right ?? null;
    if (at) return { ...at, y: Math.max(at.y, (29 + stageRow()) * u) };
    const mouth = boxAt([b.pos[0], 2.7, b.pos[2]], 1.3, this.p.project), x = (loop.left + loop.right) / 2, y = (loop.top + loop.bottom) / 2;
    return mouth && touches(mouth, { left: x - 9 * u, right: x + 9 * u, top: y - 28 * u, bottom: y }) ? null : undefined;
  }
  /** The goalie and his whole goal on the screen. */
  private goalBox(b: Boss, half = 3.7): Box | null {
    const c = Math.cos(b.heading) * half, n = Math.sin(b.heading) * half, all = [[c, 0, n], [-c, 0, -n], [c, 5.6, n], [-c, 5.6, -n]].map(([x, y, z]) => this.p.project([b.pos[0] + x, y, b.pos[2] + z])); if (all.some((p) => !p)) return null;
    const xs = all.map((p) => p!.x), ys = all.map((p) => p!.y); return { left: Math.min(...xs), right: Math.max(...xs), top: Math.min(...ys), bottom: Math.max(...ys) };
  }
  /** Beside his goal, on the side that opens. On an upright phone there is no room, but much of it above him. Null: neither, and then the hand and the words say it. */
  private goalSign(b: Boss): { x: number; y: number; right: boolean } | null | undefined {
    const { w, h } = stageSize(), u = stageUnit(), box = this.goalBox(b); if (!box || !this.p.project([b.pos[0], 2, b.pos[2]])?.seen) return null;
    const open = b.x.open ? b.x.open > 0 : (b.x.side ?? 0) <= 0, at = besideMouth(box, (box.left + box.right) / 2, w, h, u, this.side ?? open);
    if (at) { this.side = at.right; return { ...at, y: Math.max(at.y, (29 + stageRow()) * u) }; }
    return box.top > (31 + stageRow()) * u ? undefined : null;
  }
  /** The hero is never under the caption. When he flies toward the camera it moves to his side, and stays there until it is done. */
  private stepAside(on: boolean): void {
    if (!on) { this.said = null; return; }
    const el = this.el.caption, u = stageUnit(), { w } = stageSize();
    // Rotation or a resize can change the width while the same words are visible.
    const width = el.offsetWidth;
    if (this.long !== width) { this.long = width; this.aside = 0; }
    const half = this.long / 2, top = el.offsetTop, bottom = top + el.offsetHeight, home = el.offsetLeft, x = home + this.aside;
    const under = this.body && this.body.top < bottom + 2 * u && this.body.bottom > top - 2 * u ? { ...this.body, left: this.body.left - 2 * u, right: this.body.right + 2 * u } : null, free = captionSpot(x, half, under, 2 * u, w - 58 * u);
    this.aside += free - x; css(el, "--aside", `${this.aside.toFixed(0)}px`);
    // The lane of the robot runs on under the hero, just where the words stand. They are spoken too, so they step aside or go.
    const mine = (at: number): Box => ({ left: at - half, right: at + half, top, bottom }), lies = this.keep.filter((k) => k.top < bottom && k.bottom > top);
    if (lies.some((k) => touches(k, mine(free)))) {
      const left = Math.min(...lies.map((k) => k.left)) - half - 2 * u, right = Math.max(...lies.map((k) => k.right)) + half + 2 * u, to = left - half >= 2 * u ? left : right + half <= w - 58 * u ? right : null;
      if (to === null) { toggle(el, "on", false); this.said = null; return; }
      this.aside += to - free; css(el, "--aside", `${this.aside.toFixed(0)}px`); this.said = mine(to); return;
    }
    this.said = { left: free - half, right: free + half, top, bottom };
  }
  private signAt(s: GameState, hero: Unit): V3 | null {
    if (s.hint && s.hintAt) return [s.hintAt[0], s.hint === "lantern" ? 4.2 : s.hintAt[1] + 0.6, s.hintAt[2]];
    if (s.hint === "rescue") { const f = this.nearest(s.units.filter((u) => u.side === "hero" && u.act === "turned"), hero.pos); return f && [f.pos[0], 2.6, f.pos[2]]; }
    if (s.hint === "lantern") {
      const lamps = this.p.world().props.filter((x) => (s.props.find((q) => q.id === x.id)?.on ?? 0) <= 0.5), l = this.nearest(lamps, hero.pos);
      return l && [l.pos[0], 4.2, l.pos[2]];
    }
    if (s.hint !== "kick" && s.hint !== "grab") return null;
    const whom = s.hint === "grab" ? s.grabTarget : s.target;
    if (ofBoss(whom) && s.boss) { const p = whom === -1 ? s.boss.pos : s.boss.parts?.[-2 - whom]?.pos ?? s.boss.pos; return [p[0], p[1] + 3.2 * s.boss.size + 0.8, p[2]]; }
    const t = s.units.find((u) => u.id === whom);
    return t ? [t.pos[0], 2.4, t.pos[2]] : null;
  }

  /** Things that fly to their place in the display. */
  private event(e: GameEvent, s: GameState): void {
    if (e.type === "swap" && this.lines.cut(hintLine("swap", s.button)!)) hush();
    // He has waited long for a gong, so this line may come again at once.
    if (e.type === "boss" && e.what === "yawn") this.lines.again(hintLine("goal", s.button)!);
    // The vacuum has only swallowed it. Right now the player wonders what else would help.
    if (e.type === "boss" && e.what === "gulp") { this.lines.again(ROUND_LINE); this.shake(this.el.action); this.pop(this.el.marker); }
    // The Scribble has only laughed at it: the same.
    if (e.type === "boss" && e.what === "pat" && s.boss?.id === "scribble") { this.lines.again(hintLine("rub", s.button)!); this.shake(this.el.action); this.pop(this.el.marker); }
    // In his entrance the vacuum shows himself how it goes. The player has not done it yet, so the words still come.
    if (s.phase !== "bossIntro") for (const line of answered(e.type === "boss" ? e.what : e.type, s)) this.lines.done(line);
    if (!this.folds && (e.type === "propOn" || e.type === "propOff") && this.p.world().props.find((p) => p.id === e.id)?.kind === "tab") this.folds = true;
    if (e.type === "joined") { const u = s.units.find((x) => x.id === e.unit); if (u) { const at = s.team?.indexOf(u.id) ?? -1; this.fly(palFace(u.look), u.pos, at >= 0 ? this.el.team[at] : null); } }
    else if (e.type === "jailed") { for (let i = 0, n = e.stars ?? (e.route === "jail" ? 1 : 2); i < n; i++) this.fly("star-on", e.pos, null, i - (n - 1) / 2); if (!e.boss) { this.inside++; this.pop(this.el.hoodRow); } }
    else if (e.type === "ballBlocked" && e.why === "ghost") {
      // The kick went through him: right now the player wonders why.
      this.vain = 1.5; this.lines.again(hintLine("lantern", s.button)!);
      for (const el of [this.el.marker, this.el.lampWay]) this.swell(el, [1, 1.5, 0.9, 1.2, 1], 900);
    } else if (e.type === "propOff" && this.fling > 0 && s.phase === "wave") this.fling = Math.min(this.fling, 0.3); // He has done it, so the story has nothing more to say.
    else if (e.type === "boss" && e.what === "thread") this.pulls++;
    // The jail has kept this letter, or not. The voice says who comes next, and his place in the row jumps.
    else if (e.type === "boss" && (e.what === "wrong" || e.what === "letter")) { const lit = s.boss?.x.lit ?? 0, line = NEXT_LETTER[lit]; this.spells = line ? 3 : 0; if (line) { this.lines.again(line); this.pop(this.el.letters[lit]); } }
    else if (e.type === "boss" && e.what === "nose") { if ((s.boss?.x.nose ?? 0) < 0.5) this.peg = 1.7; }
    else if (e.type === "boss" && (e.what === "apart" || e.what === "together")) this.peg = 0;
    else if (e.type === "ballBack") this.pop(this.el.action);
    else if (e.type === "swap") {
      // Too early, and the goalie has not fallen for it.
      if (s.phase === "boss" && s.boss?.id === "octopus" && this.sure < 1 && WATCHES.has(s.boss.act)) this.shake(this.el.swap); else this.pop(this.el.swap);
      this.pop(this.el.action); if (this.el.lesson.dataset.kind === "lid") this.lesson = 0;
    }
    else if (e.type === "squashed" && s.team?.includes(e.unit) && this.p.knows?.("danger") === false) this.ouch = true;
    if (e.type === "squashed" || e.type === "turned" || e.type === "rescued") { const i = s.team?.indexOf(e.unit) ?? -1; if (i >= 0) this.pop(this.el.team[i]); }
    else if (e.type === "heart") { const i = s.team?.indexOf(e.unit) ?? -1; if (i >= 0) { this.gift = e.unit; this.fly("energy", e.pos, this.el.team[i], 0, false); } }
    else if (e.type === "refused") this.shake(this.tappedNow() ?? (e.why === "nobody" ? this.el.grab : e.why === "partner" || (e.why === "hands" && !this.p.controls()?.action.down) ? this.el.swap : this.el.action));
    if (e.type === "grab" && e.unit === s.active) this.p.learned?.("grab");
    if (e.type === "power" && e.what === "start") this.p.learned?.("power");
  }
  /** Changes a picture only when it shows somebody else. */
  private face(el: HTMLImageElement, name: string): void { if (el.dataset.name === name) return; el.dataset.name = name; el.onerror = () => onLost(name, el); el.src = src(name); }
  /** A tap on a portrait that cannot be played now: that one shakes. */
  private tappedNow(): HTMLElement | null { const t = this.p.controls()?.tapped; return t && performance.now() - t.at < 150 ? this.el.team[t.place] ?? null : null; }
  private pop(el: HTMLElement): void { this.swell(el, [1, 1.13, 0.97, 1], 260); }
  /** A sign and an arrow hang at a point far from their corner. If they grew themselves, they would fly away from it, so the pictures in them grow. */
  private swell(el: HTMLElement, sizes: number[], duration: number): void {
    for (const x of el === this.el.marker || el === this.el.lampWay ? Array.from(el.children) : [el]) { const own = parseFloat(getComputedStyle(x).scale) || 1; x.animate(sizes.map((k) => ({ scale: `${k * own}` })), { duration, easing: "ease-out" }); }
  }
  /** The upper half of the ring breaks off in two pieces. */
  private breaks(ring: HTMLElement): void {
    for (const side of [-1, 1]) {
      const bit = new Image(); bit.src = src("energy"); bit.draggable = false; bit.style.clipPath = side < 0 ? "inset(0 50% 45% 0)" : "inset(0 0 45% 50%)"; bit.style.opacity = "1"; ring.append(bit);
      bit.animate([{ transform: "scale(1.1)", opacity: 1 }, { transform: `translate(${side * 22}%, -10%) rotate(${side * 20}deg) scale(1.1)`, opacity: 1, offset: 0.4 }, { transform: `translate(${side * 60}%, 70%) rotate(${side * 90}deg)`, opacity: 0 }], { duration: 750, easing: "ease-out", fill: "both" });
      setTimeout(() => bit.remove(), 750);
    }
    ring.parentElement!.animate([{ scale: "1" }, { scale: "1.35", offset: 0.25 }, { scale: ".92", offset: 0.6 }, { scale: "1" }], { duration: 420, easing: "ease-out" });
  }
  private mends(ring: HTMLElement, wait: number): void { ring.querySelector(".whole")!.animate([{ transform: "scale(1.9)", opacity: 0 }, { transform: "scale(.9)", opacity: 1, offset: 0.6 }, { transform: "scale(1)", opacity: 1 }], { duration: 380, delay: wait * 1000, fill: "backwards", easing: "ease-out" }); }
  /** "Not now": the button shakes its head. */
  private shake(el: HTMLElement): void { el.animate([{ rotate: "0deg" }, { rotate: "-9deg", offset: 0.2 }, { rotate: "8deg", offset: 0.45 }, { rotate: "-5deg", offset: 0.7 }, { rotate: "0deg" }], { duration: 300, easing: "ease-in-out" }); }
  /** `to` null: a star that rises and is gone. `side`: its place in a row of stars. */
  private fly(name: string, from: V3, to: HTMLElement | null, side = 0, dish = true): void {
    const a = this.p.project([from[0], from[1] + 1.6, from[2]]);
    if (!a?.seen) return;
    const el = new Image(); el.src = src(name); if (to && dish) el.className = "dish"; el.draggable = false; this.el.flying.append(el);
    const [x, y] = to ? centerIn(to, this.p.root) : [a.x + side * 13 * stageUnit(), a.y - (16 - Math.abs(side) * 2) * stageUnit()], at = (px: number, py: number, k: number) => `translate(${px.toFixed(0)}px, ${py.toFixed(0)}px) translate(-50%, -50%) scale(${k})`;
    const run = el.animate(to ? [{ transform: at(a.x, a.y, 0.3) }, { transform: at(a.x, a.y - 30, 1.25), offset: 0.3 }, { transform: at(x, y, 0.5) }]
      : [{ transform: at(a.x, a.y, 0.2), opacity: 1 }, { transform: at(a.x, (a.y + y) / 2, 1.3), opacity: 1, offset: 0.35 }, { transform: at(x, y, 1.1), opacity: 1, offset: 0.75 }, { transform: at(x, y, 0.6), opacity: 0 }], { duration: to ? 800 : 1000, easing: "ease-in-out" });
    // A page that nobody looks at may never say that an animation is over, so a clock takes it away.
    run.oncancel = () => el.remove(); setTimeout(() => el.remove(), to ? 800 : 1000);
  }
}
