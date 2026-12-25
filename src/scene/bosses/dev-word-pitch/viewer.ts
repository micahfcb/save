/**
 * The test page of the Word and the Pitch, without the rules: made-up states on a plain floor. The game never loads this file.
 * In the console: `await go("word", "name", [["march", 0.4, 2]], 1)`. The real rules in the real page: play.html.
 */
import type { Group } from "three";
import type { Boss, GameState } from "../../../contract.ts";
import { aim, fresh, send, sheet, shoot, state, tick, unit } from "../../cast/dev/stage.ts";
import { keep, studio } from "../../cast/dev/portraits.ts";
import { createCast } from "../../cast/index.ts";
import { createPitch, pitchStats } from "../pitch.ts";
import { createWord, wordStats } from "../word.ts";
import { HERO, pitch, play, step, word, type Shot } from "./states.ts";

function make(b: Boss): GameState { return state([unit(1, "hero", "lamine", [...HERO], 0, "idle")], { boss: b, phase: "boss" }); }

/** The camera of the game: 15 m behind, 18 degrees down. */
function eye(close = 1, side = 0, y = 1.6): void { const d = 15 * close, a = (18 * Math.PI) / 180; aim([Math.sin(side) * d * Math.cos(a), y + d * Math.sin(a), Math.cos(side) * d * Math.cos(a)], [0, y, 0], 50 * (close < 1 ? 0.8 : 1)); }

const jobs: Record<string, (...a: never[]) => Promise<unknown>> = {
  async list(who: "word" | "pitch", name: string, shots: Shot[], stage = 1, cols = 4, w = 480, h = 380, close = 0.75, side = 0) {
    const s = sheet(cols, w, h); for (const x of shots) { await fresh(() => [createCast(), who === "word" ? createWord() : createPitch()]); const g = make(who === "word" ? word(stage) : pitch(stage)); play(g, x, tick); eye(close, side, who === "word" ? 1.6 : 2.6); s.add(`${x[0]} ${x[1]}`); } return s.send(name);
  },
  /** Pictures of one act, `every` steps apart. */
  async film(who: "word" | "pitch", name: string, shot: Shot, count = 8, every = 5, stage = 1, cols = 4, w = 480, h = 380, close = 0.75, side = 0) {
    const s = sheet(cols, w, h); await fresh(() => [createCast(), who === "word" ? createWord() : createPitch()]); const g = make(who === "word" ? word(stage) : pitch(stage)); eye(close, side, who === "word" ? 1.6 : 2.6); for (let n = -24; n <= count * every; n++) { step(g, shot, n, tick); if (n >= 0 && n % every === 0 && n / every < count) s.add(`${shot[0]} ${(n / 60).toFixed(2)}`); } return s.send(name);
  },
  /** Both side by side as the player sees them. */
  async first() {
    const c = document.createElement("canvas"); c.width = 1600; c.height = 700; const x = c.getContext("2d")!;
    for (const [i, who] of (["word", "pitch"] as const).entries()) { await fresh(() => [createCast(), who === "word" ? createWord() : createPitch()]); const g = make(who === "word" ? word(1) : pitch(1)); play(g, [who === "word" ? "march" : "drift", 0.5, 2], tick); eye(1, 0.2 * (i ? -1 : 1), 2); x.drawImage(shoot(800, 700), i * 800, 0); }
    return send(c, "sheet/first.jpg", "image/jpeg", 0.92);
  },
  /** The pictures for the interface. The four letters stand on each other, two and two, so that they fill a square. */
  async portraits(only = "") {
    const back = studio(), out: string[] = [];
    try {
      for (const [i, [act, t]] of ([["march", 0.4], ["lift", 1.1], ["lift", 1.25], ["dizzy", 0.3]] as const).entries()) {
        const name = `word-${i < 3 ? i + 1 : "dizzy"}`; if (!name.includes(only)) continue; let part!: ReturnType<typeof createWord>; await fresh(() => [(part = createWord())]); (part.root as Group).children[4].layers.set(5); const b = word(i < 3 ? i + 1 : 1), g = make(b); g.units = [];
        b.act = i < 3 ? act : "march"; b.pos[1] = 2.4; b.x.nose = 1; b.dur = 1.5; b.parts!.forEach((p, k) => { p.pos = [(k % 2 ? 1 : -1) * 0.62, k < 2 ? 2.62 : 0, k < 2 ? 0 : 0.05]; p.act = i < 3 ? "word" : "dizzy"; p.dur = 4; });
        for (let n = 0; n <= 18 + t * 60; n++) { const at = Math.max(0, n / 60 - 0.3); b.t = at; for (const p of b.parts!) p.t = at; tick(g); } aim([3.4, 4.6, 15], [0, [3.1, 3.35, 3.35, 2.95][i], 0], 26.5); out.push(await keep(name));
      }
      for (const [i, shot] of ([["drift", 0.4, 2], ["aim", 1.0, 1.4], ["wind", 1.1, 1.3], ["dizzy", 1.9, 4]] as Shot[]).entries()) {
        const name = `pitch-${i < 3 ? i + 1 : "dizzy"}`; if (!name.includes(only)) continue; await fresh(() => [createPitch()]); const g = make(pitch(i < 3 ? i + 1 : 1)); g.units = []; play(g, shot, tick); if (i < 3) aim([7, 5.4, 22], [0, 3.05, 0], 28); else aim([2, 1.9, 8], [0, 0.85, 0], 16.5); out.push(await keep(name));
      }
      return out;
    } finally { back(); }
  },
  async stats() { return { wordStats, pitchStats }; },
};
const go = async (name: string, ...a: never[]) => { Object.assign(window, { done: null }); let done: unknown; try { done = await jobs[name](...a); } catch (e) { done = String(e instanceof Error ? e.stack : e); } Object.assign(window, { done: done ?? "ok" }); return done; };
Object.assign(window, { go, ready: true });
