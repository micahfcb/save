import { drive, filter, hiss, loop, ring, room, tone, walls, type Buf, type Rng } from "../render/dsp.ts";
import type { Recipe } from "../render/recipe.ts";
import { boing, pat, squelch, whoosh, wood } from "../sounds/clay.ts";
import { trumpets, vibes } from "../sounds/comic.ts";
import { croon, harmonica, tumbler } from "../sounds/crayon.ts";
import { kazoo, thimble } from "../sounds/felt.ts";
import { fanfare } from "../sounds/heroes.ts";
import { prism } from "../sounds/mosaic.ts";
import { celesta, horn } from "../sounds/orchestra.ts";
import { reedpipe } from "../sounds/origami.ts";
import { bowlchime } from "./ramen/sounds-place.ts";
import { nebulahorn, planetbell } from "./quasar/sounds-place.ts";
import { bossLines, heroLines, throat } from "./kit.ts";
import { effectName, voiceName, warningName, waveName, type Effect, type Instrument, type ReactiveLevel } from "./reactive.ts";
import type { LateRecipes } from "./types.ts";

// Use the pitches already measured and played by the existing instruments.
const instruments: Record<Instrument, { make(m: number): Recipe; notes: number[] }> = {
  reedpipe: { make: reedpipe, notes: [72, 84] },
  bowlchime: { make: bowlchime, notes: [76, 89] },
  croon: { make: croon, notes: [50, 62, 74, 86] },
  celesta: { make: celesta, notes: [74, 88] },
  kazoo: { make: kazoo, notes: [62, 74, 86] },
  thimble: { make: thimble, notes: [78, 92] },
  horn: { make: horn, notes: [60, 70, 80] },
  prism: { make: prism, notes: [80, 94] },
  harmonica: { make: harmonica, notes: [50, 62, 74, 86] },
  tumbler: { make: tumbler, notes: [80, 93] },
  nebulahorn: { make: nebulahorn, notes: [56, 68, 80] },
  planetbell: { make: planetbell, notes: [76, 88] },
  trumpets: { make: trumpets, notes: [60, 70, 80] },
  vibes: { make: vibes, notes: [74, 87] },
};

/** The same motion through different materials: the surface determines the attack, overtones and texture. */
function touch(c: ReactiveLevel, o: Buf, r: Rng, at: number, rate: number, gain: number): void {
  const f = c.pitch * rate, bright = c.bright;
  switch (c.surface) {
    case "bamboo":
      wood(o, r, at, f, gain);
      ring(o, f * 1.7, [[1, 0.3 * gain, 0.17], [2.48, 0.14 * gain, 0.10]], 1, at);
      break;
    case "paint":
      squelch(o, r, at, 0.19, f, bright, gain * 0.55);
      pat(o, r, at, 0.55, gain);
      break;
    case "cloth":
      pat(o, r, at, 0.65, gain);
      hiss(o, r, { at, f: bright, q: 0.8, rise: 0.005, fall: 0.14, gain: gain * 0.40 });
      break;
    case "glass":
      ring(o, f, [[1, 0.83 * gain, 0.43], [2.32, 0.30 * gain, 0.20], [4.25, 0.09 * gain, 0.10]], 1, at);
      hiss(o, r, { at, f: bright, rise: 0.001, fall: 0.03, gain: gain * 0.24 });
      break;
    case "bakery":
      pat(o, r, at, 0.9, gain);
      wood(o, r, at + 0.002, f, gain * 0.7);
      break;
    case "spring":
      boing(o, at, f, 0.22, gain);
      ring(o, f * 2.3, [[1, 0.21 * gain, 0.24]], 1, at + 0.004);
      break;
    case "water":
      pat(o, r, at, 0.75, gain);
      tone(o, { at: at + 0.01, f: [[0, f * 0.76], [0.038, f * 1.65]], wave: "hollow", rise: 0.002, fall: 0.12, gain: gain * 0.65 });
      break;
  }
}

function rush(c: ReactiveLevel, o: Buf, r: Rng, at: number, length: number, up: boolean, gain = 1): void {
  const a = c.pitch * 0.86, b = c.bright;
  whoosh(o, r, at, length, up ? a : b, up ? b : a, 0.8, gain * 0.7);
  tone(o, { at, f: [[0, c.pitch * (up ? 0.68 : 1.65)], [length, c.pitch * (up ? 1.5 : 0.75)]],
    wave: c.surface === "glass" ? "sine" : "hollow", vib: [15, 0.025],
    amp: [[0, 0], [length * 0.24, gain * 0.36], [length * 0.76, gain * 0.31], [length, 0]],
  });
}

function feature(c: ReactiveLevel, o: Buf, r: Rng): void {
  switch (c.surface) {
    case "bamboo":
      // The steamer hisses, then a round bun squeaks through the lid.
      hiss(o, r, { f: [[0, 950], [0.42, 3400], [0.95, 1200]], q: 0.9, rise: 0.012, fall: 0.92, gain: 0.8 });
      tone(o, { at: 0.14, f: [[0, 485], [0.09, 745], [0.17, 560], [0.32, 945], [0.61, 710]], wave: "hollow", vib: [27, 0.07], rise: 0.006, fall: 0.64, gain: 0.75 });
      break;
    case "paint":
      // Four ribbons spread through the page, behind the close brush.
      pat(o, r, 0, 1.6, 1.3);
      for (let i = 0; i < 4; i++) squelch(o, r, 0.07 + i * 0.12, 1 - 0.09 * i, 210 + 74 * i, 1450 + i * 250, 0.7);
      rush(c, o, r, 0.11, 1.4, true, 0.72);
      break;
    case "cloth":
      // Horns disappear into the pillows, and a few feathers catch the air.
      pat(o, r, 0, 1.2, 1.42);
      for (let i = 0; i < 5; i++) hiss(o, r, { at: 0.05 + i * 0.068, f: 2250 + i * 99, q: 1.8, rise: 0.008, fall: 0.12, gain: 0.12 - 0.013 * i });
      rush(c, o, r, 0.14, 0.65, false, 0.68);
      break;
    case "glass":
      // A thrown ribbon of silk carries a spray of small glass reflections.
      rush(c, o, r, 0, 1.28, true, 0.85);
      for (let i = 0; i < 10; i++) {
        const f = 650 * (1 + 0.17 * i + r() * 0.2);
        ring(o, f, [[1, 0.55, 0.28], [2.32, 0.16, 0.16]], 1, 0.04 + 0.06 * i);
      }
      break;
    case "bakery":
      // Cardboard flaps fold, the ribbon draws tight, and the box pops.
      for (const at of [0, 0.12, 0.31]) touch(c, o, r, at, 0.91 + at, 0.8);
      hiss(o, r, { at: 0.10, f: [[0, 1150], [0.46, 2450]], q: 1.15, rise: 0.024, fall: 0.44, gain: 0.8 });
      boing(o, 0.44, 369, 0.42, 0.8);
      touch(c, o, r, 0.48, 1.12, 1);
      break;
    case "spring":
      // Gravity lifts away under the helmet. The higher overtones follow it up.
      touch(c, o, r, 0, 0.82, 0.63);
      for (const [f, gain] of [[245, 0.32], [379, 0.42], [583, 0.25], [874, 0.10]]) {
        tone(o, { at: 0.075, f: [[0, f], [1.4, f * 1.42]], wave: "sine", vib: [5.4, 0.012], amp: [[0, 0], [0.36, gain], [1.10, gain * 0.62], [1.45, 0]] });
      }
      break;
    case "water":
      // A brass nozzle opens with a thump, bubbles, and a wide moving spray.
      pat(o, r, 0, 1.55, 1.2);
      rush(c, o, r, 0.025, 1.05, true, 1.5);
      for (let i = 0; i < 7; i++) touch(c, o, r, 0.05 + i * 0.082, 0.58 + i * 0.13, 0.60 - i * 0.06);
      break;
  }
}

const effects: Record<Effect, { seconds: number; lufs: number; make(c: ReactiveLevel, o: Buf, r: Rng): void }> = {
  feature: { seconds: 1.72, lufs: -18.25, make: feature },
  tap: { seconds: 0.32, lufs: -22, make(c, o, r) { touch(c, o, r, 0, 1, 1); } },
  land: { seconds: 0.58, lufs: -19.5, make(c, o, r) { pat(o, r, 0, 1.5, 1.15); touch(c, o, r, 0.002, 0.8, 0.82); touch(c, o, r, 0.14, 0.95, 0.4); } },
  move: { seconds: 0.83, lufs: -21, make(c, o, r) { rush(c, o, r, 0, 0.68, true); touch(c, o, r, 0.075, 1.2, 0.5); } },
  turn: { seconds: 0.68, lufs: -21.5, make(c, o, r) { touch(c, o, r, 0, 0.94, 1); touch(c, o, r, 0.12, 1.18, 0.7); rush(c, o, r, 0.05, 0.40, true, 0.58); } },
  click: { seconds: 0.34, lufs: -21.5, make(c, o, r) { touch(c, o, r, 0, 1.37, 0.9); touch(c, o, r, 0.073, 1.08, 0.75); } },
  gleam: { seconds: 0.99, lufs: -19.5, make(c, o, r) { touch(c, o, r, 0, 1.2, 0.97); ring(o, c.pitch * 2.5, [[1, 0.45, 0.46], [2.32, 0.12, 0.24]], 1, 0.07); } },
  change: { seconds: 1.6, lufs: -18, make(c, o, r) { touch(c, o, r, 0, 1, 1.1); rush(c, o, r, 0.055, 1.3, true, 1.45); for (let i = 0; i < 4; i++) touch(c, o, r, 0.31 + i * 0.15, 1 + i * 0.24, 0.65); } },
  fail: { seconds: 0.77, lufs: -23, make(c, o, r) { touch(c, o, r, 0, 0.71, 0.9); rush(c, o, r, 0.09, 0.49, false, 0.72); } },
  impact: { seconds: 1.01, lufs: -17.5, make(c, o, r) { pat(o, r, 0, 1.7, 1.45); touch(c, o, r, 0, 0.95, 1.38); rush(c, o, r, 0.055, 0.66, false); touch(c, o, r, 0.24, 1.22, 0.62); } },
  drift: { seconds: 0.95, lufs: -21, make(c, o, r) { rush(c, o, r, 0, 0.82, false); } },
};
function effect(c: ReactiveLevel, key: Effect, name: string): Recipe {
  const { seconds, lufs, make } = effects[key];
  return { name, seconds, lufs, make(o, r) { make(c, o, r); filter(o, "high", 170, 0.72); drive(o, 1.5); walls(o, 0.16); } };
}

/** Each attack has a readable rhythm and a final sweep. The director fits it to the actual telegraph duration. */
function cues(c: ReactiveLevel): Recipe[] {
  return c.warnings.map((entry) => ({
    name: warningName(c, entry), seconds: entry.seconds + 0.14, lufs: -17.5,
    make(o, r) {
      if (entry.ring) {
        const end = entry.seconds, f = Math.max(1350, c.bright * 0.86), first = end * 0.48;
        touch(c, o, r, 0, 1.18, 0.70);
        hiss(o, r, { f: [[0, f * 0.7], [first, f], [end, f * 1.7]], q: 1.7,
          amp: [[0, 0], [0.035, 0.68], [0.16, 0.14], [first, 0.04], [end * 0.81, 0.9], [end, 0]],
        });
        tone(o, { at: first, f: [[0, f * (entry.down ? 0.81 : 0.46)], [end - first, f * (entry.down ? 0.43 : 0.92)]],
          wave: "sine", rise: 0.04, fall: end - first - 0.04, gain: 0.48 });
        return;
      }
      for (let i = 0; i < entry.steps; i++) {
        const q = i / entry.steps;
        touch(c, o, r, entry.seconds * 0.88 * (1 - (1 - q) ** 1.55), 0.7 + q * 0.75, 0.7 + q * 0.45);
      }
      rush(c, o, r, 0.06, entry.seconds - 0.06, !entry.down, 1.7);
      room(o, 0.11, 0.5, 3300, 0.8);
    },
  }));
}

function air(c: ReactiveLevel, home: boolean, where: "air" | "worldMove" | "bossMove"): Recipe {
  const length = home ? 5.4 : 1.32;
  return {
    name: `${c.id}.${where}`, seconds: length + 0.18, lufs: home ? -41 : -26, loop: true,
    make(o, r) {
      if (c.surface === "water" && !home) {
        hiss(o, r, { f: [[0, 980], [0.46, 1820], [0.85, 1300], [length, 980]], q: 0.72, rise: 0.025, hold: length, gain: 0.48 });
        for (let i = 0; i < 8; i++) {
          const at = 0.05 + i * 0.155, f = 410 + 350 * r();
          tone(o, { at, f: [[0, f * 0.60], [0.035, f]], wave: "hollow", rise: 0.001, fall: 0.065, gain: 0.25 });
        }
        return loop(o, length);
      }
      const f = c.bright * 0.28;
      hiss(o, r, { f: [[0, f], [length / 2, f * 1.2], [length, f]], q: 0.8, rise: 0.02, hold: length, gain: home ? 0.12 : 0.48 });
      const count = home ? 3 : 5;
      for (let i = 0; i < count; i++) touch(c, o, r, length * (i + 0.22) / count, 0.82 + 0.09 * i, home ? 0.028 : 0.30);
      return loop(o, length);
    },
  };
}

export function reactiveRecipes(c: ReactiveLevel): LateRecipes["packs"] {
  const [lead, bell] = c.instruments.map((i) => instruments[i].make);
  const voice = throat(c.voice);
  const finish = (o: Buf) => {
    filter(o, "high", 350, 0.68);
    drive(o, 1.5);
    walls(o, 0.16);
  };
  const tone = c.voice.pitch;
  const world = [
    ...c.instruments.flatMap((i) => instruments[i].notes.map((m) => ({ ...instruments[i].make(m), name: `${c.id}.${i}.${m}` }))),
    air(c, true, "air"), effect(c, "land", `${c.id}.bounce`),
    ...(c.worldBed ? [air(c, false, "worldMove")] : []),
  ];
  const names = (list: ReactiveLevel["events"]) => Object.values(list).flatMap((x) =>
    typeof x === "string" ? [x] : x.effect ? [x.effect] : []);
  const bossEffects = new Set<Effect>(["move", ...names(c.events)]);
  const boss = [
    ...Array.from(bossEffects, (key) => effect(c, key, effectName(c, key))),
    air(c, false, "bossMove"), ...cues(c),
    ...bossLines(voiceName(c), voice, tone, {
      finish,
      laugh: [[1.02, 0.10, "a"], [1.16, 0.12, "u"], [1.34, 0.26, "oa"]],
      chat: [[[0.94, 0.18, "m"], [1.2, 0.36, "ua"]], [[1.26, 0.23, "a"], [1.03, 0.38, "ou"]]],
      tada: (o, r) => { touch(c, o, r, 0, 1.2, 0.53); voice(o, r, { at: 0.15, f: [[0, tone], [0.24, tone * 1.38], [0.56, tone * 1.13]], say: "mua" }); },
    }),
  ];
  const near = (key: Effect, act: "start" | "hit" | "land"): Recipe => {
    const r = effect(c, key, `power.${c.id}.${act}`);
    return { ...r, seconds: Math.min(r.seconds, 0.92) };
  };
  const hero = [
    ...heroLines(c.id, voice, tone * 1.23, {
      finish,
      cheer: (o, r, n) => voice(o, r, { f: [[0, tone], [0.20, tone * 1.50], [0.73, tone * (1.25 + n * 0.1)]], say: "aeo" }),
      hi: (o, r) => voice(o, r, { f: [[0, tone], [0.23, tone * 1.26], [0.54, tone * 1.05]], say: "au" }),
    }),
    near(c.power?.start ?? "move", "start"),
    near(c.power?.hit ?? "gleam", "hit"),
    ...(c.power?.land === null ? [] : [near(c.power?.land ?? "change", "land")]),
    fanfare(c.id, lead, bell),
  ];
  // The world pack is ready before the boss pack, including the props in the waves.
  const usedInWaves = new Set(names(c.waves));
  for (const key of usedInWaves) world.push(effect(c, key, waveName(c, key)));
  return { world, boss, hero };
}
