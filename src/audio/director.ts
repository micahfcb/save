/**
 * Turns events and states of the game into sound and music. It knows any kind of sound clock, so a test can run it faster than time.
 *
 * Who is loud: danger, then success, then what the player does, then all others. An attempt is quiet and dry.
 */
import { HEARTS, type Audio, type Boss, type CrookKind, type GameEvent, type GameState, type Unit, type UiSound, type V3, type BossId } from "../contract.ts";
import { HEROES, isTeam, JOIN_AT, joins, type TeamSound } from "./heroes.ts";
import { Show, type Stage } from "./ending.ts";
import { Delivery } from "./news.ts";
import type { BossSound, Desk, WorldSound } from "./kinds.ts";
import { Mixer, type Group } from "./mixer.ts";
import { after, loss, museum, release, win } from "./music/pieces.ts";
import { Player } from "./music/player.ts";
import { ears, place, type Ears } from "./space.ts";
import { CUES } from "./sounds/cues.ts";
import type { Store } from "./store.ts";
import { Voices, type Play, type Voice } from "./voices.ts";

type Of<T extends GameEvent["type"]> = Extract<GameEvent, { type: T }>;
/** The boss himself, and his parts, have negative ids. */
const isBoss = (id: number) => id < 0;
const CROOKS: readonly string[] = ["sneak", "shield", "dasher", "grabber"];

export class Director {
  readonly mixer: Mixer;
  readonly voices: Voices;
  readonly player: Player;
  private site: WorldSound | null = null;
  boss: BossSound | null = null;
  /** True between two frames of a level. */
  private inLevel = false;
  private menus = false;
  private seen = -1;
  private phase: GameState["phase"] | null = null;
  private wave = -1;
  private jump = "";
  private solid = false;
  /** What was true for the boss in the last frame, see `turns`. */
  private readonly was = new Map<string, boolean>();
  private wound = -1;
  /** This spin has shown a way already. */
  private aimed = false;
  /** Seconds of the grip of the played hero in the last frame, or infinite. */
  private reach = Infinity;
  private lockAt = -1;
  private chatAt = 0;
  /** The hits that each hero could take in the last frame, and when the next heartbeat is due. */
  private readonly had = new Map<number, number>();
  private beatAt = 0;
  /** The last shot of a power that arrived, whom each use has reached so far, and the clock of the played hero. */
  private landed = -1;
  private readonly reached = new Map<number, number>();
  private back = { who: -1, at: 1 };
  /** Seconds since the win in the last frame, and what sounds of the boss who joins. After the first tap or page it is over. */
  private wonFor = -1;
  private joining: Voice[] | null = null;
  /** Shut in by one throw, after the first of them. */
  private inRow = 0;
  /** Cues that sound now, each with the warnings that it speaks for. */
  private readonly cues: { name: string; voice: Voice; ids: number[] }[] = [];
  /** The last line of each mouth. */
  private readonly lines = new Map<number, Voice>();
  /** How many did the same in this moment. */
  private readonly crowds = new Map<string, { at: number; n: number }>();
  /** Who makes faces now. */
  private teaser = -1;
  /** Crooks with a lid who sit and pant, and if they already lift it again. */
  private readonly tired = new Map<number, boolean>();
  private prop: string | null = null;
  private readonly lately = new Map<string, number>();
  private stars = 0;
  private starUntil = 0;
  /** When the quiet music after a result begins. */
  private dropsAt = Infinity;
  private readonly here: Ears = { pos: [0, 0, 0], camera: 0 };
  private readonly ctx: BaseAudioContext;
  private readonly desk: Desk;
  private readonly show: Show;
  private readonly delivery: Delivery;

  constructor(ctx: BaseAudioContext, store: Store, to?: AudioNode) {
    this.ctx = ctx;
    this.mixer = new Mixer(ctx, to);
    this.voices = new Voices(ctx, this.mixer, store);
    this.player = new Player(ctx, this.voices, this.mixer);
    const mood = this.player.mood;
    this.desk = {
      get round() { return mood.round; },
      say: (name, group, more) => this.say(name, group, more), notes: (inst, near, gap, more) => this.notes(inst, near, gap, more),
      seldom: (what, gap) => this.seldom(what, gap), hush: (db, s) => this.hush(db, s), aside: (db) => { for (const g of ["reward", "action", "crook", "voice"] as const) this.mixer.duck(g, db, 0.06); },
      bed: (name, level, from, rate = 1, group = "world", inStep = false) => { const w = from && place(this.here, from); this.voices.bed(name, group, level * (w?.gain ?? 1), rate, 12000, name, w?.pan ?? 0, inStep); },
    };
    const step: Stage["step"] = (inst, n, gain, delay = 0, length = 0.8) => this.player.note(inst, this.player.step(n), this.ctx.currentTime + delay, length, gain, 5, this.mixer.out.screen);
    this.delivery = new Delivery({ desk: this.desk, step });
    this.show = new Show({
      desk: this.desk, step,
      stop: () => { for (const v of [...this.voices.list]) if (v.end < Infinity) this.voices.stop(v, 0.06); }, music: (on) => this.player.change(on ? museum : null, "now", 0.4),
    });
  }

  /** The ending in the museum, see ending.ts. `t` is its second, below 0 when it does not run. */
  ending(t: number, heroes: readonly BossId[]) { this.show.frame(t, heroes); }
  /** The paper plane with new pictures, see news.ts. */
  news(t: number, age: number, many: number, space: number) { this.delivery.frame(t, age, many, space); }

  get world() { return this.site; }
  /** With the world comes its band. On a slow net it may come when the level has begun, and then the band falls in. */
  set world(w: WorldSound | null) {
    const late = w && !this.site && this.inLevel; this.site = w; this.player.band = w?.band ?? {};
    if (late && (this.phase === "intro" || this.phase === "wave") && !this.player.wanted) this.player.change(w.music, "now");
  }

  // ---------------------------------------------------------- ways to sound

  /** Every play is a little different: another take, up to 0.7 semitones, up to 1 dB. Only what is asked for by its `note` has exactly this height. */
  private say(name: string, group: Group, { from, delay = 0, ...p }: Partial<Play> & { from?: V3; delay?: number } = {}) {
    const w = from ? place(this.here, from) : null;
    return this.voices.play(name, { group, ...p, at: delay ? this.ctx.currentTime + delay : p.at, rate: (p.rate ?? 1) * (p.note === undefined ? 2 ** ((Math.random() * 1.4 - 0.7) / 12) : 1), gain: (p.gain ?? 1) * (w?.gain ?? 1) * (0.89 + Math.random() * 0.22), pan: p.pan ?? w?.pan, cut: p.cut ?? w?.cut });
  }
  /** Notes of the chord of this moment. That is why nothing that is won ever clashes with the music. */
  private notes(inst: string, near: number[], gap: number, { gain = 1, delay = 0, length = 1, group = "reward" as Group } = {}) {
    near.forEach((m, i) => this.player.note(inst, this.player.tone(m), this.ctx.currentTime + delay + i * gap, length, gain * (0.9 + (0.1 * i) / near.length), 5, this.mixer.out[group]));
  }
  private step(inst: string, n: number, gain: number, delay = 0, length = 0.8) { this.player.note(inst, this.player.step(n), this.ctx.currentTime + delay, length, gain, 5, this.mixer.out.reward); }
  private hush(db: number, seconds: number) { this.mixer.duck("music", db, seconds); this.mixer.duck("world", db, seconds); this.mixer.duck("crook", db * 0.6, seconds); this.mixer.update(); }
  /** Each pal and crook keeps an own voice for life: a little higher or lower by its look. Whoever has a name has his own already. */
  private speak(u: Unit | undefined, what: string, more: Partial<Play> & { delay?: number } = {}) {
    if (!u) return;
    const line = this.say(`${u.kind}.${what}`, "voice", { from: u.pos, ...more, rate: (more.rate ?? 1) * (u.kind !== "pal" && !CROOKS.includes(u.kind) ? 1 : 0.9 + 0.045 * (Math.abs(u.look) % 6)) }), old = this.lines.get(u.id);
    if (line) this.lines.set(u.id, old ? this.voices.oneByOne(old, line) : line);
  }
  private warn(name: string, seconds: number, from: V3, id: number) {
    // The rhythm of a cue is its message, so two at almost the same time would say nothing.
    if (!this.seldom(name, 0.35)) { this.cues.filter((c) => c.name === name).pop()?.ids.push(id); return; }
    const w = place(this.here, from);
    for (const [g, db] of [["music", 13], ["world", 12], ["reward", 12], ["action", 12], ["crook", 12], ["voice", 12], ["slam", 11]] as const) this.mixer.duck(g, db, seconds);
    this.mixer.update();
    // A danger is never far away for the ear. It is the only sound without chance: a child learns it by heart.
    const voice = this.voices.play(name, { group: "danger", take: 0, rate: Math.max(0.75, Math.min(1.35, (this.boss?.cues?.[name] ?? CUES[name] ?? 1.3) / seconds)), gain: 0.6 + 0.4 * w.gain, pan: w.pan });
    if (voice) this.cues.push({ name, voice, ids: [id] });
  }

  /** A danger that was stopped falls silent at once. That is a reward, and a cue that goes on would be a lie. */
  private calm(s: GameState) {
    for (let i = this.cues.length - 1; i >= 0; i--) {
      const { voice, ids } = this.cues[i];
      if (ids.some((id) => s.warnings.some((w) => w.id === id))) continue;
      this.cues.splice(i, 1); if (voice.end - this.ctx.currentTime > 0.2) this.voices.stop(voice, 0.09);
    }
  }

  // ---------------------------------------------------------- time

  /** Runs on a timer of its own, 40 times per second. `ahead` is how far the music is planned. */
  tick(ahead?: number) {
    const t = this.ctx.currentTime;
    if (this.menus && !this.inLevel && !this.player.wanted && !this.show.runs) this.player.change(museum, "now", 0.15);
    if (t > this.dropsAt) { this.dropsAt = Infinity; if (!this.player.wanted && this.phase !== null) this.player.change(after, "now"); }
    this.player.tick(ahead);
    this.mixer.update(); this.voices.sweep();
    if (this.inLevel && t - this.seen > 0.3) this.voices.hush(); // nobody draws the game now
  }
  place(where: Parameters<Audio["place"]>[0]) {
    this.menus = where === "title" || where === "gallery";
    this.player.mood.rest = where === "title";
    if (this.menus) { this.leave(); this.stars = 0; if (this.player.wanted !== museum.id) this.player.change(museum, "beat", 0.4); }
    else if (!this.inLevel) this.player.change(null, "beat");
  }
  private leave() { if (this.inLevel) { this.inLevel = false; this.phase = null; this.voices.cut(true); this.voices.hush(); } }

  frame(s: GameState | null, events: GameEvent[], camera?: number) {
    if (!s) { if (this.inLevel) { this.leave(); if (!this.menus) this.player.change(null, "bar"); } return; }
    if (!this.inLevel) { this.inLevel = true; this.menus = false; this.jump = ""; this.solid = false; this.was.clear(); this.wound = -1; this.wave = -1; this.teaser = -1; this.lines.clear(); this.tired.clear(); this.had.clear(); this.landed = -1; this.reached.clear(); this.back = { who: -1, at: 1 }; }
    this.seen = this.ctx.currentTime;
    ears(s, camera, this.here);
    this.feel(s);
    if (s.phase !== this.phase) this.enter(s);
    for (const e of events) if (!this.world?.tell?.(this.desk, e, s)) this.tell(e, s);
    this.calm(s);
    this.dart(s, events);
    this.energy(s, events);
    this.power(s);
    this.join(s);
    this.spin(s);
    if (s.boss) this.watch(s);
    this.pant(s);
    this.chatter(s);
    if ((s.prop ?? null) !== this.prop) { this.prop = s.prop ?? null; if (this.prop && this.seldom("prop", 2.5)) this.world?.ready?.(this.desk); }
    this.world?.air(this.desk, s);
  }

  /** What the music has to know. */
  private feel(s: GameState) {
    const m = this.player.mood;
    let crooks = 0, danger = 0;
    for (const u of s.units) {
      if (u.act === "windup" || (u.id === s.active && u.cracked)) danger = 1;
      if (u.side === "crook" && u.act !== "jailed" && u.act !== "sorry") crooks++;
    }
    m.wave = s.phase === "intro" ? 0 : Math.max(1, s.wave || 1, Math.min(3, Math.floor(crooks / 6) + 1)); m.crooks = crooks; m.danger = danger;
    m.stage = s.phase === "bossIntro" ? -1 : s.phase === "boss" ? s.boss?.stage ?? 1 : 0;
    m.open = !!s.boss && !!this.boss?.open(s.boss);
    m.round = s.setup.round;
    m.rest = s.phase === "won" || s.phase === "lost";
  }

  /** A new part of the level. Between two parts there is always a real silence. */
  private enter(s: GameState) {
    const p = this.player, was = this.phase;
    this.phase = s.phase; this.dropsAt = Infinity;
    if (was === "release") this.voices.cut(true); // a press ends the view at any time, and then nothing of it may be heard any more
    if (s.phase === "intro") p.change(this.world?.music ?? null, "now", 0.5);
    if (s.phase === "wave" && p.wanted !== this.world?.music.id) p.change(this.world?.music ?? null, was === null ? "now" : "beat", 1.1);
    if (s.phase === "release") p.change(release, "now", 0.27);
    if (s.phase === "bossIntro") { p.change(this.boss?.music ?? null, "now", 1.6); this.say("swell", "music", { gain: 0.7, delay: 0.1 }); }
    if (s.phase === "boss" && p.wanted !== this.boss?.music.id) p.change(this.boss?.music ?? null, "now", 0.4);
  }

  /** The longer he spins, the higher it sings: air all the time, and a plucked string that climbs with the power like a ratchet. */
  private spin(s: GameState) {
    const u = s.units.find((x) => x.id === s.active), on = u?.act === "spin", power = on ? s.aim?.power ?? 0 : 0;
    this.voices.bed("spinBed", "action", on ? 0.55 + 0.45 * power : 0, 0.72 + 0.88 * power, 2200 + 6000 * power);
    if (!on) { this.wound = -1; this.aimed = false; return; }
    const k = Math.floor(power * 5.999);
    if (k > this.wound) { this.wound = k; this.say("windTick", "action", { rate: 1 + k * 0.06, gain: 1 + k * 0.08 }); this.step("pizz", k, 0.55 + k * 0.05, 0, 0.3); }
  }

  /**
   * The first hit breaks the ring of energy, and he says "uh-oh" when he stands again. The second hit has the mask, see "turned".
   * While the played hero is in danger his heart beats. It is silent during any warning: that one is more important, and nothing may sound like its rhythm.
   */
  private energy(s: GameState, events: GameEvent[]) {
    const t = this.ctx.currentTime, me = s.units.find((u) => u.id === s.active); let whole = false;
    for (const u of s.units) {
      if (u.hearts === undefined) continue;
      const n = u.hearts, was = this.had.get(u.id) ?? n; this.had.set(u.id, n);
      if (n < was && n > 0 && this.seldom("ring.break", 0.15)) { const gain = u === me ? 1 : 0.6; this.say("ring.break", "reward", { from: u.pos, delay: 0.12, gain }); this.speak(u, "uhoh", { delay: 0.95, gain }); }
      if (u === me && n < was) this.beatAt = t + 2;
      if (n > was && n >= HEARTS) whole = true;
    }
    if (whole && this.seldom("ring.whole", 0.5)) { // after the slam, or after the cheer of whoever was freed
      const delay = events.some((e) => e.type === "heart") ? 0.6 : events.some((e) => e.type === "rescued") ? 0.75 : 0.2;
      this.say("ring.whole", "reward", { delay }); this.notes("kalimba", [67, 72, 76], 0.08, { gain: 0.8, delay: delay + 0.02 });
    }
    if (!me?.cracked || me.act === "squashed" || me.act === "turned" || (s.phase !== "wave" && s.phase !== "boss") || s.warnings.length) this.beatAt = Math.max(this.beatAt, t + 0.4);
    else if (t >= this.beatAt) { this.beatAt = t + 1.3; this.say("ring.beat", "world"); }
  }

  /** The power of a boss hero: his shot arrives, and later he is ready again. */
  private power(s: GameState) {
    for (const p of s.powers ?? []) if (p.act === HEROES[p.kind]?.land && p.id !== this.landed) { this.landed = p.id; this.say(`power.${p.kind}.land`, "action", { from: p.pos }); }
    const now = s.powerBack ?? 1, before = this.back; this.back = { who: s.active, at: now };
    if (before.who === s.active && before.at < 1 && now >= 1 && !s.warnings.length) { this.say("power.ready", "action"); this.notes("kalimba", [76, 79], 0.07, { gain: 0.5, delay: 0.16 }); } // after a switch it is another clock
  }

  /** The boss becomes a hero in the picture. Each sound begins in its own frame, never ahead: a press may bring the page at any time. */
  private join(s: GameState) {
    const t = s.phaseT, was = this.wonFor;
    if (s.phase !== "won") { this.wonFor = -1; this.joining = null; return; }
    if (was < 0) this.joining = joins(s) ? [] : null;
    this.wonFor = t;
    if (!this.joining) return;
    for (const [what, name] of [["puff", "join.puff"], ["leap", "join.whirl"], ["land", "join.land"]] as const) if (was < JOIN_AT[what] && t >= JOIN_AT[what]) {
      const v = this.say(name, "reward"); if (v) this.joining.push(v);
      if (what === "land") this.notes("kalimba", [72, 79], 0.05, { gain: 0.6 });
    }
  }

  /** He runs to the dizzy one by himself. The rules send no event for it: the grip has begun, and nothing is in the hands yet. An empty grab begins in the same way, but it says so. */
  private dart(s: GameState, events: GameEvent[]) {
    const u = s.units.find((x) => x.id === s.active), t = u?.act === "grab" ? u.t : Infinity, began = t < this.reach;
    this.reach = t;
    if (u && began && !events.some((e) => e.type === "grab" || e.type === "refused" || e.type === "propOn" || e.type === "propOff" || e.type === "boss")) this.say("dart", "action", { from: u.pos });
  }

  /** Too many balls at the lid: it falls, he pants, and two notes say "now!". Just before he is ready again one hears him strain. */
  private pant(s: GameState) {
    for (const u of s.units) {
      if (u.act !== "rest") { this.tired.delete(u.id); continue; }
      const up = u.dur - u.t < 0.65;
      if (!this.tired.has(u.id)) { this.say("lidDrop", "crook", { from: u.pos, delay: 0.16 }); this.speak(u, "puff", { delay: 0.45 }); this.notes("bell", [79, 84], 0.09, { gain: 0.6, delay: 0.3 }); }
      else if (up && !this.tired.get(u.id)) this.speak(u, "strain");
      this.tired.set(u.id, up);
    }
  }

  /** Bad guys who hide cannot keep quiet. It is a hint: the sound comes from where they are. */
  private chatter(s: GameState) {
    const t = this.ctx.currentTime;
    if (s.phase !== "wave" && s.phase !== "boss") { this.chatAt = t + 2; return; }
    if (this.tired.size) { this.chatAt = Math.max(this.chatAt, t + 0.8); return; } // nobody laughs while the way is open
    const tease = s.phase === "wave" ? s.units.find((u) => u.side === "crook" && u.act === "cheer") : undefined;
    if (tease && tease.id !== this.teaser) { this.speak(tease, "tease"); this.chatAt = t + 3.5; } // he came out by himself, and makes faces: here I am!
    this.teaser = tease?.id ?? -1;
    if (t < this.chatAt) return;
    this.chatAt = t + 3.5 + Math.random() * 4;
    if (s.phase === "boss") { if (s.boss) this.boss?.act(this.desk, "chat", s.boss, s.boss.pos); return; }
    const free = s.units.filter((u) => u.side === "crook" && ["flee", "hide", "hunt", "idle", "move"].includes(u.act));
    if (free.length) this.speak(free[Math.floor(Math.random() * free.length)], "giggle", { gain: 0.7, rank: 1 });
  }

  /** The boss shows what he does through his state. The rules need no sound event for it. */
  private watch(s: GameState) {
    const b = s.boss!, solid = b.solid > 0.5;
    this.boss?.air?.(this.desk, b);
    if (solid !== this.solid) { this.solid = solid; if (b.act !== "jailed" && b.act !== "slip" && b.act !== "carried" && b.act !== "flying") this.boss?.solid?.(this.desk, solid, b); }
    for (const [name, is] of Object.entries(this.boss?.turns ?? {})) {
      const on = is(b);
      if (on && this.was.get(name) === false && this.seldom(name, 2.5)) this.boss!.act(this.desk, name, b, b.pos);
      this.was.set(name, on);
    }
    if (b.act === this.jump) return;
    this.jump = b.act;
    this.boss?.act(this.desk, b.act, b, b.pos);
  }

  // ---------------------------------------------------------- events

  private tell(e: GameEvent, s: GameState) {
    const unit = (id: number) => s.units.find((u) => u.id === id), hero = unit(s.active), b = s.boss;
    switch (e.type) {
      case "kick": { const u = unit(e.unit); this.say("kick", "action", { from: u?.pos }); if (Math.random() < 0.45) this.speak(u, "hup"); break; }
      case "juggle": this.say("kick", "action", { from: unit(e.unit)?.pos, gain: 0.45, rate: 1.25 }); break; // nobody to kick, or nobody for the power: a small tap on the foot
      case "ballHit": { // in a row, each one lifts the note
        this.say("ballHit", "reward", { from: e.pos, rate: 1 + 0.05 * e.row }); this.step("kalimba", 2 + Math.min(8, e.row * 2), 0.9, 0.03);
        if (isBoss(e.unit)) { if (b) this.boss?.voice(this.desk, "hurt", e.unit, b, e.pos); } else this.speak(unit(e.unit), "ouch", { delay: 0.05 });
        break; }
      case "ballBlocked":
        if (e.why === "shield") { this.say("lid", "crook", { from: e.pos }); const u = this.near(s, e.pos, "shield"); if (u?.act !== "rest") this.speak(u, "giggle", { delay: 0.32 }); }
        else if (e.why === "ghost") { this.say("through", "crook", { from: e.pos }); this.say("ghost.giggle", "voice", { from: e.pos, delay: 0.22 }); }
        else this.say("ballWall", "action", { from: e.pos });
        break;
      case "ballBounce": this.say("ballBounce", "action", { from: e.pos }); break;
      case "ballBack": this.say("ballBack", "action"); break;
      case "bombThrown": this.say("bombThrow", "action", { from: unit(e.unit)?.pos }); if (Math.random() < 0.5) this.speak(unit(e.unit), "hup"); break;
      case "bombBurst": // sugar for the attempt, bells for each one who sticks
        this.say("bombBurst", e.caught ? "reward" : "action", { from: e.pos, gain: e.caught ? 1 : 0.6 });
        if (e.caught) { this.say("stick", "crook", { from: e.pos, delay: 0.12 }); this.notes("bell", [79, 84, 88, 91].slice(0, Math.min(4, 1 + e.caught)), 0.06, { gain: 0.8, delay: 0.06 }); this.speak(this.near(s, e.pos), "ouch", { delay: 0.16 }); }
        break;
      case "dizzy": this.say("dizzy", "crook", { from: e.pos, delay: 0.14 }); if (!isBoss(e.unit)) this.say("crook.woozy", "voice", { from: e.pos, delay: 0.4, gain: 0.8, rate: e.unit % 2 ? 1.12 : 0.95 }); break;
      case "wokeUp": { const u = unit(e.unit); this.say("wokeUp", "crook", { from: u?.pos ?? b?.pos }); this.speak(u, "giggle", { delay: 0.18, gain: 0.8 }); break; }
      case "grab": this.say("grab", "action", { from: unit(e.unit)?.pos }); this.step("pizz", 0, 0.7, 0.18, 0.3); this.speak(unit(e.victim), "ouch", { delay: 0.12, rate: 1.12, gain: 0.7 }); break;
      case "spinTurn": this.say("spinTurn", "action", { rate: 0.95 + 0.4 * (s.aim?.power ?? 1) }); break;
      case "lock": this.lock(e.on); break;
      case "toss": this.toss(e, unit(e.unit), unit(e.victim), b); break;
      case "bounce": this.say("awning", "reward", { from: e.pos }); this.notes("bell", [76, 79, 84], 0.05, { gain: 0.9 }); break;
      case "partnerCatch": this.say("catch", "reward", { from: e.pos }); this.speak(unit(e.unit), "ha", { delay: 0.05 }); this.notes("brass", [60, 64], 0.05, { gain: 0.7, length: 0.3 }); break;
      case "jailed": this.slam(e, s); break;
      case "plop": this.say("plop", "crook", { from: e.pos }); if (!isBoss(e.unit)) this.speak(unit(e.unit), "giggle", { delay: 0.42 }); break;
      case "swap": { this.say("swap", "action"); this.notes("pizz", [67, 74], 0.09, { gain: 0.8, length: 0.3 }); const to = unit(e.to), boss = !!to && !!HEROES[to.kind as BossId]; this.speak(to, boss ? "hi" : "hup", { delay: 0.1, gain: boss ? 0.8 : 1.3 }); break; }
      case "power": { // the sound of the shot itself comes from the state, see `power`
        const u = unit(e.unit), gain = u === hero ? 1 : 0.6;
        if (e.what === "start") { this.reached.set(e.unit, 0); this.say(`power.${e.kind}.start`, "action", { from: e.pos, gain }); this.speak(u, "ha", { gain: 0.8 * gain, delay: 0.03 }); }
        if (e.what === "hit") { // each one who is reached is a step up
          const had = this.reached.get(e.unit) ?? 0, all = Math.max(had + 1, e.hits ?? 0); this.reached.set(e.unit, all);
          if (HEROES[e.kind]?.hit) this.say(`power.${e.kind}.hit`, "reward", { from: e.pos, gain });
          for (let n = had; n < Math.min(all, had + 4); n++) this.step("kalimba", 2 + Math.min(8, n * 2), 0.9 * gain, 0.03 + 0.06 * (n - had));
          this.speak(this.near(s, e.pos), "ouch", { delay: 0.1 });
        }
        break; }
      case "refused": this.refuse(e.why, hero); break;
      case "warn": this.danger(e, s); break;
      case "lunge": this.say("lunge", "crook", { from: unit(e.unit)?.pos }); this.say("grabber.lunge", "voice", { from: unit(e.unit)?.pos }); break;
      case "lungeMissed": { const u = unit(e.unit); this.say("flat", "reward", { from: u?.pos }); if (u && CROOKS.includes(u.kind)) this.speak(u, "ouch", { delay: 0.1 }); this.notes("low", [55, 50], 0.16, { gain: 0.6, delay: 0.25, length: 0.2 }); break; }
      case "squashed": this.hush(6, 0.9); this.say("squash", "reward", { from: e.pos }); this.speak(unit(e.unit), "oof", { delay: 0.04 }); this.say("crack", "reward", { from: e.pos, delay: 0.86 }); if (!s.boss) this.say("grabber.giggle", "voice", { from: e.pos, delay: 0.5 }); break;
      case "turned": if (!this.seldom("turned", 0.15)) break; this.hush(9, 1.5); this.say("squash", "reward", { from: e.pos, gain: 0.7, length: 0.4, fadeOut: 0.1 }); this.say("mask", "reward", { from: e.pos, delay: 0.12, cut: 12000 }); this.speak(unit(e.unit), "oof", { rate: 0.85 }); if (!s.boss) this.say("grabber.giggle", "voice", { from: e.pos, delay: 1.05 }); break;
      case "rescued": if (!this.seldom("rescued", 0.15)) break; this.hush(5, 0.8); this.say("rescue", "reward", { from: e.pos }); this.speak(unit(e.unit), "cheer", { delay: 0.3 }); this.notes("bell", [72, 76, 79, 84], 0.07, { gain: 0.9, delay: 0.26 }); this.notes("brass", [64, 67], 0.1, { gain: 0.6, delay: 0.28, length: 0.5 }); break;
      case "sorry": { // all in the same moment: three mouths are a crowd
        const n = this.together("sorry"); if (n > 2) break; if (!n) this.mixer.duck("music", 6, 1);
        this.say(this.sorry(unit(e.unit)), "voice", { from: e.pos, delay: n * 0.05, gain: 1 - 0.15 * n, rate: 0.97 + 0.03 * (e.unit % 5) }); break; }
      case "joined": { // one hand wipes the color on all of them, and each one is a step up
        const n = this.together("joined"), from = unit(e.unit)?.pos; if (!n) this.say("wipe", "reward", { from });
        if (n < 6) this.step("kalimba", n + 2, 0.9 - 0.08 * n, 0.12 + 0.07 * n); if (n < 2) this.say("pal.cheer", "voice", { from, delay: 0.14 + 0.13 * n, rate: 0.9 + 0.045 * (e.unit % 6) }); break; }
      case "wave": this.call(e.wave); break;
      case "waveDone": if (s.phase === "wave") this.player.change(null, "now"); this.say("doorOpen", "action", { delay: 0.3, gain: 0.8, from: [0, 0, -14] }); this.notes("bell", [72, 76, 79, 84], 0.06, { gain: 0.7, delay: 0.34 }); break; // the last slam was the fanfare. Now the bolt, and out they run
      case "boss": if (b && e.what !== b.act && e.what !== "giggle") this.boss?.act(this.desk, e.what, b, e.pos); break; // acts are heard from the state
      case "propOn": case "propOff": break; // props belong to their world
      case "won": this.hush(12, 0.7); this.player.change(win, "now", 0.7); this.speak(hero, "cheer", { delay: 0.04 }); this.say("pal.cheer", "voice", { delay: 0.16, pan: -0.4 }); this.speak(s.units.find((u) => u.side === "hero" && u.kind !== "pal" && u !== hero), "cheer", { delay: 0.28 }); this.say("pal.cheer", "voice", { delay: 0.4, pan: 0.5, rate: 0.88 }); this.after(6.8); break; // they shout first, then the band. Its big chord comes at 2.8 s, just before the page
      case "lost": this.player.change(loss, "now", 0.8); this.after(6.6); break;
    }
  }
  /** After a result comes a real silence, and then only a few drops. */
  private after(seconds: number) { this.dropsAt = this.ctx.currentTime + seconds; }

  /** Ten who say sorry at once are a crowd, not ten sounds. */
  private seldom(what: string, gap: number) { const t = this.ctx.currentTime; if (t - (this.lately.get(what) ?? -9) < gap) return false; this.lately.set(what, t); return true; }

  /** Counts those who do the same in one moment: 0 for the first. */
  private together(what: string) { const t = this.ctx.currentTime, c = this.crowds.get(what); if (!c || t - c.at > 0.5) { this.crowds.set(what, { at: t, n: 0 }); return 0; } return ++c.n; }

  private near(s: GameState, p: V3, kind?: CrookKind): Unit | undefined {
    let best: Unit | undefined, d = 6;
    for (const u of s.units) if (u.side === "crook" && (!kind || u.kind === kind)) { const x = Math.hypot(u.pos[0] - p[0], u.pos[2] - p[2]); if (x < d) { d = x; best = u; } }
    return best;
  }
  private sorry(u: Unit | undefined) { return u?.kind === "dasher" ? "sorry.high" : u?.kind === "grabber" || u?.kind === "shield" ? "sorry.low" : "sorry.mid"; }

  /** "Let go now": the landing note of the hero tune. With a wall or a partner it gets company. The throw finds its way by itself, so another way in the same spin is only a small turn of the bells. */
  private lock(on: Of<"lock">["on"]) {
    const t = this.ctx.currentTime;
    if (!on || t - this.lockAt < (this.aimed ? 0.4 : 0.2)) return;
    this.lockAt = t;
    this.notes("bell", on === "jail" ? [79] : on === "bounce" ? [79, 86] : [79, 76], 0.07, { gain: this.aimed ? 0.6 : 0.95 });
    if (this.aimed) return;
    this.aimed = true;
    this.say("tray", "action", { gain: 1.3 });
    this.notes("ocarina", [79], 0, { gain: 0.4, length: 0.25 });
  }
  private toss(e: Of<"toss">, u: Unit | undefined, v: Unit | undefined, b: Boss | null) {
    if (e.route === "weak") { this.say("tossWeak", "action", { from: u?.pos }); return; }
    this.say("toss", "action", { from: u?.pos, gain: e.route === "miss" ? 0.7 : 1 });
    this.speak(u, "ha", { gain: e.route === "miss" ? 0.7 : 1 });
    if (isBoss(e.victim)) { if (b && u) this.boss?.voice(this.desk, "fly", e.victim, b, u.pos); } else this.speak(v, "fly", { delay: 0.12 });
  }

  /**
   * "Not now", and why. Soft and friendly, never a buzzer: nothing was wrong. Each reason has its own small gesture.
   * A child who hammers the button hears it twice per second at most.
   */
  private refuse(why: Of<"refused">["why"], hero: Unit | undefined) {
    if (!this.seldom("refused", 0.5)) return;
    this.say(`no.${why}`, "action");
    if (why === "hands") this.speak(hero, "hup", { delay: 0.06, gain: 0.4, rate: 0.82 });
  }

  /**
   * The biggest moment. The straight way is iron and brass. A trick plays the leap of the hero tune, and each further trick in a row
   * plays it one step higher and brings somebody new: the brass, then a drum, then cymbal and crowd.
   */
  private slam(e: Of<"jailed">, s: GameState) {
    const b = s.boss, last = e.boss && !!b && (this.boss?.over(b) ?? true), hero = s.units.find((u) => u.id === s.active);
    if (!this.seldom("slam", 0.15)) { this.inRow++; this.step("bell", 4 + this.inRow, 1, 0.12 + 0.07 * this.inRow); return; } // a whole row in one throw: one door, and a bell for each
    this.inRow = 0;
    this.hush(last ? 16 : 9, last ? 1.6 : 0.55); this.mixer.duck("action", 6, 0.4);
    if (e.boss && b) this.boss?.voice(this.desk, "jailed", b.parts ? -2 - (b.x.last ?? -1) : -1, b, e.pos);
    if (last) { this.player.change(null, "now"); this.say("slamBoss", "slam"); this.notes("brass", [55, 60, 64, 67], 0, { gain: 0.9, delay: 0.06, length: 1.4 }); this.say("cymbal", "reward", { delay: 0.05 }); this.speak(hero, "cheer", { delay: 0.7 }); return; }
    const w = place(this.here, e.pos), stars = e.stars ?? (e.route === "jail" ? 1 : 2), up = stars > 1 ? Math.min(5, Math.max(1, s.score.streak ?? 1) - 1) : 0;
    this.say("slam", "slam", { pan: w.pan, gain: 0.8 + 0.2 * w.gain }); // near or far, it is the slam. Only a danger at the same time makes it smaller, see warn()
    this.notes("brass", [60, 64, 67].map((m) => m + 2 * up), 0.012, { gain: 0.72, delay: 0.05, length: 0.45 });
    if (stars < 2) this.notes("bell", [79, 84], 0.07, { gain: 0.8, delay: 0.1 });
    else [0, 1, 2, 1, 4].forEach((n, i) => { this.step("bell", n + up, i === 4 ? 1.1 : 0.85, 0.1 + i * 0.068); if (stars > 2 && i > 2) this.step("brass", n + up, 0.7, 0.1 + i * 0.068, i === 4 ? 0.6 : 0.07); });
    if (e.route === "bounce") this.say("triangle", "reward", { delay: 0.38 });
    if (e.route === "partner") this.notes("brass", [64, 67, 72], 0.012, { gain: 0.8, delay: 0.37, length: 0.55 });
    if (e.route === "partner" || stars > 2) this.say("bigPot", "reward", { delay: 0.37 });
    if (stars > 3) { this.say("cymbal", "reward", { delay: 0.37, gain: 0.8 }); this.say("pal.cheer", "voice", { delay: 0.5, pan: -0.4 }); this.say("pal.cheer", "voice", { delay: 0.58, pan: 0.45, rate: 0.9 }); }
    this.speak(hero, "cheer", { delay: 0.32, gain: stars > 1 ? 1 : 0.8 });
  }

  private danger(e: Of<"warn">, s: GameState) {
    const w = s.warnings.find((x) => x.id === e.id);
    if (!w) return;
    const left = Math.max(0.6, w.dur - w.t), own = s.boss && this.boss?.warn(s.boss, w);
    if (own) { this.warn(own, left, w.pos, w.id); return; }
    // Grabbers jump, and heroes who play for the bad guys do it too, without the growl. The line begins between the feet.
    this.warn("warn.sack", left, w.pos, w.id);
    const growls = s.units.some((u) => u.act === "windup" && Math.hypot(u.pos[0] - w.pos[0], u.pos[2] - w.pos[2]) < 0.5);
    if (this.mixer.voices && growls && this.seldom("growl", 0.35)) this.say("grabber.growl", "danger", { from: w.pos, gain: 0.7, rate: Math.max(0.8, Math.min(1.3, CUES["warn.sack"] / left)) });
  }

  /** The brass calls the first notes of the hero tune, and the band falls in. */
  private call(wave: number) {
    if (wave === this.wave) return;
    this.wave = wave;
    const at = [0, 0.42, 0.56, 0.7, 0.84], near = [72, 67, 72, 76, 79];
    near.forEach((m, i) => this.notes("brass", [m], 0, { delay: 0.1 + at[i], gain: i === 4 ? 0.8 : 0.65, length: i === 4 ? 0.9 : 0.22 }));
    this.say("bigPot", "reward", { delay: 0.1 }); this.say("bigPot", "reward", { delay: 0.94 });
  }

  // ---------------------------------------------------------- menus

  /** Joining is a great moment: the band of his world plays his call in the key of now, and he shouts. Choosing him is a tap, and his "here I am". */
  private team(sound: TeamSound) {
    const [what, kind] = sound.split(":"), t = this.ctx.currentTime, boss = !!HEROES[kind as BossId], line = (name: string, delay: number, gain = 1) => this.voices.play(`${kind}.${name}`, { group: "screen", at: t + delay, gain });
    if (what === "join") {
      this.mixer.duck("music", 14, 2.4); this.mixer.update();
      if (boss) this.voices.play(`${kind}.fanfare`, { group: "screen", rate: 2 ** ((this.player.step(0) - 72) / 12) });
      line(boss ? "hi" : "hup", 0.75); line("cheer", 1.5); return;
    }
    this.ui(what === "pick" ? "tap" : "back");
    if (what === "pick") line(boss ? "hi" : "hup", 0.08, 0.8);
  }

  ui(sound: UiSound | TeamSound) {
    if (this.joining) { for (const v of this.joining) this.voices.stop(v, 0.06); this.joining = null; } // the page is there, and his fanfare has the word
    if (isTeam(sound)) { this.team(sound); return; }
    const t = this.ctx.currentTime, p = this.player;
    if (this.phase === "won" || this.phase === "lost") this.voices.cut(false); // the page is there, also when somebody skipped the view
    this.say(`ui.${sound}`, "screen");
    const one = (inst: string, midi: number, gain: number, delay = 0) => p.note(inst, p.tone(midi), t + delay, 0.7, gain, 3, this.mixer.out.screen);
    if (sound === "tap") one("kalimba", 72, 0.6);
    if (sound === "back") one("kalimba", 64, 0.55);
    if (sound === "open") { one("kalimba", 67, 0.55, 0.2); one("kalimba", 76, 0.55, 0.28); }
    if (sound === "star") { this.stars = t < this.starUntil ? this.stars + 1 : 0; this.starUntil = t + 2.5; const n = 2 + this.stars * 2; for (const [k, d] of [[n, 0], [n + 2, 0.07]] as const) p.note("kalimba", p.step(Math.min(10, k)), t + d, 1, 1, 3, this.mixer.out.screen); }
    if (sound === "enter") { this.menus = false; p.change(null, "now"); this.notes("kalimba", [60, 64, 67, 72, 76, 79], 0.085, { gain: 0.8, delay: 0.12 }); this.notes("kalimba", [84, 88, 91], 0.09, { gain: 0.6, delay: 0.95 }); }
  }
}
