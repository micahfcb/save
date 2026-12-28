import type { Boss, BossId, GameState, V3, WorldId } from "../../contract.ts";
import type { BossSound, Desk } from "../kinds.ts";
import { HERO, HERO_CHORDS, HERO_SLOW, HERO_SLOW_CHORDS } from "../music/motif.ts";
import { drum, figure, ground, sing, type Band, type Score } from "../music/score.ts";
import { inCrowd } from "../worlds/moment.ts";
import type { LateSound } from "./types.ts";

export type Surface = "bamboo" | "paint" | "cloth" | "glass" | "bakery" | "spring" | "water";
export type Instrument = "reedpipe" | "bowlchime" | "croon" | "celesta" | "kazoo" | "thimble" | "horn" | "prism" | "harmonica" | "tumbler" | "nebulahorn" | "planetbell" | "trumpets" | "vibes";
export type Effect = "tap" | "land" | "move" | "turn" | "click" | "gleam" | "change" | "fail" | "impact" | "drift" | "feature";
type Voice = "tada" | "chat" | "haha" | "what" | "ohno" | "uhoh" | "woozy" | "aha";
type Group = Parameters<Desk["say"]>[1];
type EventCue = Effect | {
  effect?: Effect;
  voice?: Voice;
  group?: Group;
  gain?: number;
  gap?: number;
  pitch?: number | ((b: Boss | undefined, s?: GameState) => number);
  notes?: number[] | ((b: Boss | undefined, s?: GameState) => number[]);
  hush?: number;
};
type Bed = number | { gain: number; pos?: V3; rate?: number };
type WarningCue = { name: string; marks: string[]; seconds: number; ring?: boolean; steps: number; down?: boolean };
type DemoCue = { what: string; act?: string; warning?: string };

export type ReactiveLevel = {
  id: BossId;
  world: WorldId;
  surface: Surface;
  /** Contact resonance in Hz, brightness, and voice pitch. */
  pitch: number;
  bright: number;
  voice: { pitch: number; size: number; breath: number; rough: number };
  instruments: readonly [Instrument, Instrument];
  meter?: number;
  key: number;
  bpm: number;
  swing?: number;
  beat: string;
  events: Record<string, EventCue>;
  waves: Record<string, EventCue>;
  warnings: WarningCue[];
  open: string[];
  motion?: string[];
  power?: { start?: Effect; hit?: Effect; land?: Effect | null };
  worldBed?(s: GameState): Bed;
  bossBed?(b: Boss): Bed;
  demo: { brief: string; sequence: DemoCue[]; silent?: string[] };
};

export const effectName = (c: ReactiveLevel, effect: Effect): string => `${c.id}.${effect}`;
export const waveName = (c: ReactiveLevel, effect: Effect): string => `${c.id}.wave.${effect}`;
export const warningName = (c: ReactiveLevel, w: WarningCue): string => `warn.${c.id}.${w.name}`;
export const voiceName = (c: ReactiveLevel): string => `${c.id}Voice`;
export const bandFor = (c: ReactiveLevel): Band => {
  const [brass, bell] = c.instruments.map((i) => `${c.id}.${i}`);
  return { brass, bell, lead: bell, bass: "pizz", low: "pizz", pad: "pizz" };
};

/** The game motif comes back in each place, in its own meter and on its own instruments. */
function score(c: ReactiveLevel, boss: boolean): Score {
  const band = bandFor(c), beats = c.meter ?? 4;
  const fit = (notes: typeof HERO) => beats === 4 ? notes : notes.map((n) => ({ ...n, beat: n.beat * beats / 4, len: n.len * beats / 4 }));
  return {
    id: boss ? c.id : c.world, beats, key: c.key, minor: false, swing: c.swing ?? 0.56,
    bpm: (m) => c.bpm + (boss ? 4 * Math.max(0, m.stage) + (m.open ? 5 : 0) : 0),
    phrases: [
      { bars: 4, chords: HERO_CHORDS, tunes: { lead: fit(HERO) } },
      { bars: 4, chords: HERO_SLOW_CHORDS, tunes: { lead: fit(HERO_SLOW) } },
      { bars: 4, chords: ["F", "C", "G", "C"] },
      { bars: 2, chords: ["C", "G"], rest: true },
    ],
    opening: boss ? [1, 2, 0, 3] : [2, 0, 1, 3],
    layers: [
      { inst: boss ? [band.brass, band.bell] : [band.bell, band.brass], gain: 0.8, lead: true, play: sing("lead") },
      { inst: band.bell, gain: 0.5, on: (m) => Number(boss ? m.stage >= 3 : m.wave >= 2 && m.crooks >= 4), play: figure(beats === 3 ? "0.1.2." : "0..121..", 78, 0.2) },
      { inst: band.bass, gain: 0.78, rest: true, play: ground(beats === 3 ? "0...5." : "0...5.0.", 0.38, 43) },
      { inst: "brush", gain: 0.61, drum: true, on: (m) => boss ? Number(m.stage > 0) : Number(m.wave > 0), play: drum(c.beat) },
      { inst: band.brass, gain: 0.34, on: (m) => Number(boss ? m.stage >= 2 : m.crooks >= 3), play: figure("..0.", 72, 0.35) },
      { inst: band.bell, gain: 0.32, on: (m) => Number(boss ? m.open : m.wave >= 3 && m.crooks >= 6), play: figure("..1..2", 81, 0.17) },
    ],
  };
}

const important = new Set<Effect>(["gleam", "change", "impact", "feature"]);
function play(c: ReactiveLevel, cue: EventCue | undefined, d: Desk, at: V3, boss?: Boss, state?: GameState): boolean {
  if (!cue) return false;
  const info = typeof cue === "string" ? { effect: cue } : cue;
  const tag = info.effect ?? info.voice ?? "";
  if (info.gap && !d.seldom(`${c.id}.${tag}`, info.gap)) return true;
  if (info.effect) {
    const rate = typeof info.pitch === "function" ? info.pitch(boss, state) : info.pitch;
    d.say(state ? waveName(c, info.effect) : effectName(c, info.effect), info.group ?? (important.has(info.effect) ? "reward" : "action"), { from: at, rate, gain: info.gain });
  }
  if (info.voice) d.say(`${voiceName(c)}.${info.voice}`, "voice", { from: boss?.pos ?? at, delay: info.effect ? 0.12 : 0 });
  if (info.notes) {
    const notes = typeof info.notes === "function" ? info.notes(boss, state) : info.notes;
    d.notes(bandFor(c).bell, notes, 0.06, { gain: 0.75, delay: 0.06, length: 0.35 });
  }
  if (info.hush) d.hush(info.hush, 1);
  return true;
}

function setBed(d: Desk, name: string, v: Bed, from?: V3): void {
  if (typeof v === "number") d.bed(name, v, from);
  else d.bed(name, v.gain, v.pos ?? from, v.rate);
}

export function reactiveSound(c: ReactiveLevel): LateSound {
  const band = bandFor(c);
  const warningFor: BossSound["warn"] = (b, w) => {
    const entry = c.warnings.find(({ marks, ring }) =>
      marks.some((mark) => b.x[mark] === w.id) && (ring === undefined || ring === (w.shape.kind === "ring")));
    return entry ? warningName(c, entry) : null;
  };
  return {
    world: {
      pack: `world.${c.world}`, band, music: score(c, false),
      air(d, s) {
        d.bed(`${c.id}.air`, 1);
        if (c.worldBed) setBed(d, `${c.id}.worldMove`, c.worldBed(s));
      },
      tell(d, e, s) {
        if (inCrowd(e, s)) return true;
        if (e.type === "boss" && (e.stage === 0 || s.phase === "wave")) return play(c, c.waves[e.what], d, e.pos, undefined, s);
        if (e.type === "boss" && e.what === "giggle" && s.boss) return play(c, c.events.giggle, d, e.pos, s.boss);
        if (e.type !== "bounce") return false;
        d.say(`${c.id}.bounce`, "reward", { from: e.pos });
        d.notes(band.bell, [76, 79], 0.08, { gain: 0.65 });
        return true;
      },
    },
    boss: {
      pack: `boss.${c.id}`, music: score(c, true),
      cues: Object.fromEntries(c.warnings.map((w) => [warningName(c, w), w.seconds])),
      warn: warningFor,
      air(d, b) {
        const movement = c.bossBed?.(b) ?? (c.motion?.includes(b.act) ? 0.55 : 0);
        setBed(d, `${c.id}.bossMove`, movement, b.pos);
      },
      act(d, what, b, at) {
        const voice = voiceName(c);
        if (what === "chat") {
          if (!c.open.includes(b.act) && d.seldom(`${c.id}.chat`, 3)) d.say(`${voice}.chat`, "voice", { from: at, gain: 0.65 });
        } else if (what === "enter" || (what === "rise" && (!c.events.rise || b.act === "enter"))) {
          if (d.seldom(`${c.id}.arrival`, 2)) play(c, c.events.enter ?? { effect: "move", voice: "tada" }, d, at, b);
        } else play(c, c.events[what], d, at, b);
      },
      voice(d, why, _id, b, at) {
        if (why !== "hurt") d.say(`${voiceName(c)}.${why === "fly" ? "fly" : "small"}`, "voice", { from: at, delay: why === "fly" ? 0.06 : 0.42, rate: b.stage >= 3 ? 1.14 : 1 });
      },
      open: (b) => c.open.includes(b.act) || b.act === "carried" || b.act === "dizzy",
      over: () => true,
    },
  };
}

