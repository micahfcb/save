/** Everything that happens in every world. The order follows a catch: kick, dizzy, grab, spin, let go, SLAM. */
import { between, drive, filter, hiss, loop, ring, room, tone, walls } from "../render/dsp.ts";
import type { Recipe } from "../render/recipe.ts";
import { boing, iron, pat, plop, sprinkles, squelch, tin, whoosh, wood } from "./clay.ts";

export const game: Recipe[] = [
  // ------------------------------------------------ attempts: quiet and dry
  { name: "kick", seconds: 0.26, lufs: -24, takes: 4, make(o, r, n) { pat(o, r, 0.012, 0.8 + 0.06 * n, 1); hiss(o, r, { f: 1900 + 120 * n, q: 1.5, rise: 0.001, fall: 0.02, gain: 0.9 }); whoosh(o, r, 0.02, 0.2, 500, 1500, 0.3); } },
  { name: "ballBack", seconds: 0.3, lufs: -30, takes: 2, make(o, r, n) { pat(o, r, 0, 0.55, 0.8); wood(o, r, 0.055, 660 + 25 * n, 0.4); } },
  { name: "ballBounce", seconds: 0.3, lufs: -28, takes: 3, make(o, r, n) { pat(o, r, 0, 0.7, 0.8); tone(o, { f: [[0, 330 + 18 * n], [0.03, 470], [0.16, 350]], rise: 0.002, fall: 0.16, gain: 0.5 }); } },
  { name: "bombThrow", seconds: 0.4, lufs: -26, takes: 2, make(o, r, n) { whoosh(o, r, 0, 0.3, 700, 2400 + 200 * n, 0.8, 0.3); sprinkles(o, r, 0.03, 0.26, 9, 0.35); plop(o, r, 0, 420, 0.4); } },
  { name: "swap", seconds: 0.42, lufs: -26, takes: 2, make(o, r, n) { whoosh(o, r, 0, 0.2, 800, 2600, 0.6, 0.4); whoosh(o, r, 0.12, 0.24, 1500, 3200, 0.4, 0.3); plop(o, r, 0.02, 380 + 20 * n, 0.55); plop(o, r, 0.13, 560 + 25 * n, 0.65); } },

  // Not now: a small gesture for each reason, far softer than a kick, and never a buzzer.
  { name: "no.ball", seconds: 0.4, lufs: -29, takes: 2, make(o, r, n) { hiss(o, r, { f: [[0, 700], [0.1, 1500]], q: 1.4, amp: [[0, 0], [0.05, 0.6], [0.12, 0]] }); pat(o, r, 0.12, 0.6, 0.6); pat(o, r, 0.24, 0.5, 0.4 + 0.05 * n); } }, // a foot that scuffs and taps: where is my ball?
  { name: "no.bomb", seconds: 0.45, lufs: -29, takes: 2, make(o, r, n) { for (const at of [0, 0.17]) { wood(o, r, at, 1150 + 60 * n, 0.35); sprinkles(o, r, at + 0.015, 0.07, 4, 0.8); } } }, // shake, shake: only a few sprinkles in the bag
  { name: "power.ready", seconds: 0.4, lufs: -25, make(o, r) { [0, 0.05, 0.1].forEach((t, i) => wood(o, r, t, 560 * 1.12 ** i, 0.35)); whoosh(o, r, 0.06, 0.24, 900, 2300, 0.4, 0.7); plop(o, r, 0.16, 520, 0.8); } }, // wound up again
  { name: "no.power", seconds: 0.42, lufs: -29, takes: 2, make(o, r, n) { [0, 0.09, 0.18].forEach((t, i) => wood(o, r, t, (620 + 25 * n) * 1.12 ** i, 0.35)); tone(o, { at: 0.24, f: [[0, 520], [0.13, 390]], amp: [[0, 0], [0.02, 0.5], [0.14, 0]] }); } }, // three teeth of a spring, and it slips back: not wound up yet
  { name: "no.nobody", seconds: 0.4, lufs: -28, takes: 2, make(o, r, n) { whoosh(o, r, 0, 0.16, 900, 1900 + 100 * n, 0.5, 0.6); pat(o, r, 0.15, 0.45, 0.8); pat(o, r, 0.25, 0.35, 0.5); } }, // two hands close around nothing, and dust themselves off
  { name: "no.partner", seconds: 0.5, lufs: -28, takes: 2, make(o, r, n) { const f = 494 + 12 * n; tone(o, { f: [[0, f], [0.09, f * 1.06]], amp: [[0, 0], [0.02, 0.7], [0.11, 0]] }); tone(o, { at: 0.17, f: [[0, f * 0.94], [0.18, f * 0.84]], amp: [[0, 0], [0.02, 0.8], [0.2, 0]] }); hiss(o, r, { f, q: 5, amp: [[0, 0], [0.03, 0.4], [0.11, 0], [0.17, 0], [0.2, 0.4], [0.36, 0]] }); walls(o, 0.16); } }, // mm-mm, hummed into a clay flute
  { name: "no.hands", seconds: 0.4, lufs: -28, takes: 2, make(o, r, n) { squelch(o, r, 0, 0.2, 300, 850, 0.8); plop(o, r, 0.21, 250 + 15 * n, 0.7); } }, // the arms are full of clay

  // ------------------------------------------------ contacts
  { name: "ballHit", seconds: 0.42, lufs: -18, takes: 4, make(o, r, n) { pat(o, r, 0, 1.15, 1.2); hiss(o, r, { f: 2600 + 180 * n, kind: "high", rise: 0.0005, fall: 0.03, gain: 0.8 }); hiss(o, r, { at: 0.004, f: [[0, 1500], [0.1, 600]], q: 1.6, fall: 0.13, gain: 1.1 }); squelch(o, r, 0.05, 0.16, 380, 1300, 0.4); plop(o, r, 0.19, between(r, 500, 700), 0.25); drive(o, 1.9); } },
  { name: "lid", seconds: 0.7, lufs: -20, takes: 2, make(o, r, n) { tin(o, r, 0, 640 + 30 * n, 1, 1.6); tin(o, r, 0.075, 720 + 40 * n, 0.4, 1); tin(o, r, 0.135, 700, 0.2, 0.8); pat(o, r, 0, 0.7, 0.5); } },
  { name: "lidDrop", seconds: 1, lufs: -22.5, make(o, r) { pat(o, r, 0, 0.8, 0.6); for (let i = 0, t = 0; i < 9; i++) { tin(o, r, t, i % 2 ? 690 : 610, 0.9 * 0.8 ** i, 1 - 0.07 * i); t += 0.17 * 0.8 ** i; } walls(o, 0.16); } }, // it falls, and turns on its edge until it lies flat
  { name: "ballWall", seconds: 0.26, lufs: -27, takes: 2, make(o, r) { pat(o, r, 0, 0.85, 1); wood(o, r, 0.002, 350, 0.25); } },
  { name: "through", seconds: 0.75, lufs: -22, takes: 2, make(o, r, n) { // the ball goes in, comes out, and nothing was there
    whoosh(o, r, 0, 0.55, 700, 2100 + 150 * n, 0.7, 0.35);
    for (let i = 0; i < 6; i++) tone(o, { at: 0.04 + i * 0.062, f: [[0, 520 * 1.13 ** i], [0.09, 620 * 1.13 ** i]], vib: [18, 0.05], amp: [[0, 0], [0.015, 0.45], [0.1, 0]], gain: 1 - i * 0.12 });
    room(o, 0.25, 0.6, 5000); } },
  { name: "bombBurst", seconds: 0.95, lufs: -18, takes: 2, make(o, r, n) { plop(o, r, 0, 330 + 25 * n, 1.2); hiss(o, r, { f: [[0, 3400], [0.18, 1100]], q: 0.7, rise: 0.002, fall: 0.24, gain: 1 }); pat(o, r, 0, 1, 0.7); sprinkles(o, r, 0.03, 0.62, 46, 0.75); walls(o, 0.18); drive(o, 1.7); } },
  { name: "stick", seconds: 0.5, lufs: -24, takes: 2, make(o, r) { squelch(o, r, 0, 0.38, 320, 1500, 1); } },
  { name: "dizzy", seconds: 0.95, lufs: -25, takes: 2, make(o, r, n) { // stars that go round his head, on a small wooden plate
    for (let i = 0; i < 7; i++) wood(o, r, i * 0.115 + between(r, 0, 0.01), [840, 1060, 940, 1120][(i + n) % 4], 0.55 * (1 - i * 0.1));
    tone(o, { f: [[0, 700], [0.2, 980], [0.4, 640], [0.6, 860], [0.9, 500]], amp: [[0, 0], [0.05, 0.32], [0.9, 0]] }); walls(o, 0.18); } },
  { name: "wokeUp", seconds: 0.4, lufs: -24, takes: 2, make(o, r, n) { for (let i = 0; i < 5; i++) pat(o, r, i * 0.045, 0.45, 0.6); tone(o, { at: 0.16, f: [[0, 420], [0.14, 980 + 60 * n]], rise: 0.01, fall: 0.16, gain: 0.7, drive: 1.4 }); } },

  // ------------------------------------------------ grab, spin, let go
  { name: "grab", seconds: 0.45, lufs: -19, takes: 3, make(o, r, n) { pat(o, r, 0, 0.8, 0.8); squelch(o, r, 0.01, 0.2, 260, 1000, 1); plop(o, r, 0.2, 340 + 30 * n, 1); hiss(o, r, { at: 0.2, f: 2600, kind: "high", fall: 0.015, gain: 0.35 }); } },
  { name: "dart", seconds: 0.32, lufs: -23, takes: 2, make(o, r, n) { whoosh(o, r, 0, 0.28, 650, 2300 + 150 * n, 1, 0.55); [0, 0.07, 0.13].forEach((t, i) => pat(o, r, t, 0.45, 0.6 - 0.1 * i)); } }, // three quick steps and a slide: he runs to the dizzy one by himself. The grip comes with "grab"
  // The boss becomes a hero after the win. Small and without words: the win music has the melody, and his fanfare comes a second later on the page.
  { name: "join.puff", seconds: 0.55, lufs: -20, make(o, r) { plop(o, r, 0, 380, 1); hiss(o, r, { f: [[0, 700], [0.1, 2100], [0.4, 900]], q: 0.7, amp: [[0, 0], [0.008, 1], [0.12, 0.6], [0.42, 0]] }); pat(o, r, 0, 1.1, 0.8); for (let i = 0; i < 5; i++) ring(o, 1500 * 1.16 ** i, [[1, 0.3, 0.07], [2.7, 0.1, 0.03]], 0.5, 0.06 + i * 0.045); drive(o, 1.4); } }, // foff, and a bit of glitter
  { name: "join.whirl", seconds: 0.68, lufs: -19.5, make(o, r) { whoosh(o, r, 0, 0.62, 500, 2200, 1, 0.5); [0.1, 0.22, 0.33, 0.45].forEach((t, i) => whoosh(o, r, t, 0.13, 900, i === 1 || i === 2 ? 2700 : 2000, 0.6, 0.5)); } }, // once round in the air, and the cape flaps
  { name: "join.land", seconds: 0.35, lufs: -20, make(o, r) { pat(o, r, 0, 1.3, 1); pat(o, r, 0.045, 0.9, 0.6); plop(o, r, 0.05, 330, 0.5); hiss(o, r, { at: 0.02, f: [[0, 1500], [0.2, 600]], q: 0.8, rise: 0.003, fall: 0.16, gain: 0.4 }); drive(o, 1.5); } }, // two feet of clay
  // The group photo of the ending.
  { name: "photo.shine", seconds: 0.65, lufs: -26, takes: 2, make(o, r, n) { hiss(o, r, { f: [[0, 900], [0.25, 2600]], q: 1.4, amp: [[0, 0], [0.2, 0.7], [0.5, 0]] }); for (let i = 0; i < 4; i++) ring(o, (1180 + 60 * n) * 1.2 ** i, [[1, 0.3, 0.12], [2.7, 0.1, 0.04]], 0.7, 0.03 + i * 0.045); } }, // a lamp goes on behind the canvas
  { name: "photo.squeeze", seconds: 0.6, lufs: -22, make(o, r) { squelch(o, r, 0, 0.42, 320, 1100, 1); boing(o, 0.05, 360, 0.3, 0.4); pat(o, r, 0, 1, 0.7); pat(o, r, 0.36, 1.2, 0.9); drive(o, 1.4); } }, // eleven friends of clay, very close
  { name: "photo.click", seconds: 0.6, lufs: -17.5, make(o, r) { wood(o, r, 0, 1150, 1); tin(o, r, 0.004, 1700, 0.4, 0.3); wood(o, r, 0.075, 820, 0.9); hiss(o, r, { at: 0.01, f: [[0, 3200], [0.35, 700]], q: 0.6, rise: 0.002, fall: 0.3, gain: 1 }); plop(o, r, 0.01, 300, 0.7); tone(o, { at: 0.12, f: [[0, 1900], [0.4, 3300]], amp: [[0, 0], [0.05, 0.1], [0.4, 0]] }); drive(o, 1.6); walls(o, 0.15); } }, // ka-tchik, foomp, and the lamp whistles
  { name: "windTick", seconds: 0.09, lufs: -32, takes: 2, make(o, r, n) { wood(o, r, 0, 980 + 40 * n, 0.8); pat(o, r, 0, 0.35, 0.3); } },
  { name: "spinTurn", seconds: 0.4, lufs: -25, takes: 2, make(o, r, n) { whoosh(o, r, 0, 0.38, 420, 1500 + 90 * n, 1, 0.45); } },
  { name: "spinBed", seconds: 2.2, lufs: -28, loop: true, make(o, r) { // two arms go round: each turn of the recording has two breaths of air
    hiss(o, r, { f: 900, q: 1, rise: 0.001, hold: 9, gain: 0.8 }); hiss(o, r, { f: 520, q: 5, rise: 0.001, hold: 9, gain: 1.2 }); tone(o, { f: 311, wave: "hollow", vib: [4, 0.012], rise: 0.001, hold: 9, gain: 0.12 });
    const x = loop(o, 2); for (let i = 0; i < x.length; i++) x[i] *= 0.42 + 0.58 * Math.sin((Math.PI * 4 * i) / x.length) ** 2; return x; } },
  { name: "toss", seconds: 0.6, lufs: -21.5, takes: 2, make(o, r, n) { whoosh(o, r, 0, 0.5, 500, 2300 + 200 * n, 1.2, 0.22); tone(o, { f: [[0, 340], [0.09, 760], [0.3, 520]], rise: 0.004, fall: 0.26, gain: 0.5, drive: 1.6 }); squelch(o, r, 0, 0.09, 400, 1200, 0.6); } },
  { name: "tossWeak", seconds: 0.3, lufs: -25, takes: 2, make(o, r) { hiss(o, r, { f: [[0, 1200], [0.2, 500]], q: 1, rise: 0.01, fall: 0.18, gain: 0.7 }); plop(o, r, 0.02, 300, 0.4); } },
  { name: "awning", seconds: 0.85, lufs: -17, takes: 2, make(o, r, n) { pat(o, r, 0, 1.1, 0.8); boing(o, 0.004, 300 + 22 * n, 0.72, 1.2); hiss(o, r, { f: [[0, 2200], [0.1, 900]], q: 0.8, fall: 0.1, gain: 0.6 }); drive(o, 1.4); walls(o, 0.18); } },
  { name: "catch", seconds: 0.4, lufs: -17, takes: 2, make(o, r, n) { hiss(o, r, { f: 1700 + 150 * n, q: 0.9, rise: 0.0008, fall: 0.05, gain: 1.4 }); hiss(o, r, { at: 0.012, f: 2300, q: 1, fall: 0.07, gain: 0.7 }); pat(o, r, 0, 1, 0.9); squelch(o, r, 0.03, 0.14, 380, 1200, 0.5); drive(o, 2.4); } },
  { name: "plop", seconds: 0.6, lufs: -21, takes: 3, make(o, r, n) { pat(o, r, 0, 1.3, 1); squelch(o, r, 0.01, 0.16, 220, 800, 0.8); plop(o, r, 0.17, 300 + 25 * n, 0.6); pat(o, r, 0.27, 0.5, 0.35); pat(o, r, 0.36, 0.4, 0.2); } },

  // ------------------------------------------------ the jail
  // The biggest sound of the game: a clack, clay against the back wall, the door, its bars that sing on, and the bolt.
  { name: "slam", seconds: 1.5, lufs: -12, takes: 2, make(o, r, n) {
    hiss(o, r, { f: 2500, kind: "high", rise: 0.0005, fall: 0.03, gain: 1.6 });
    tone(o, { f: [[0, 560], [0.1, 205]], rise: 0.0015, fall: 0.36, drive: 3.4, gain: 1.3 });
    tone(o, { f: [[0, 300], [0.12, 140]], rise: 0.002, fall: 0.4, drive: 2.5, gain: 0.7 });
    hiss(o, r, { f: [[0, 1500], [0.2, 600]], q: 0.8, rise: 0.001, fall: 0.26, gain: 1.8 });
    iron(o, r, 0.004, 388 + 9 * n, 1.05, 1.5); iron(o, r, 0.05, 446 - 7 * n, 0.5, 1.2);
    squelch(o, r, 0.03, 0.2, 260, 900, 0.5);
    iron(o, r, 0.185, 760, 0.4, 0.22); wood(o, r, 0.185, 430, 0.8); iron(o, r, 0.265, 990, 0.3, 0.16); wood(o, r, 0.265, 560, 0.6); // the bolt: cla-clack
    for (let i = 0; i < 5; i++) pat(o, r, 0.36 + i * between(r, 0.07, 0.1), 0.35, 0.22 * (1 - i * 0.15)); // crumbs of clay
    room(o, 0.22, 0.9, 3600, 1.3); drive(o, 3); } },
  { name: "slamBoss", seconds: 2.4, lufs: -10, make(o, r) {
    hiss(o, r, { f: 2200, kind: "high", rise: 0.0005, fall: 0.05, gain: 1.8 });
    for (const [at, g] of [[0, 1.4], [0.13, 0.7]] as const) { tone(o, { at, f: [[0, 600], [0.13, 190]], rise: 0.0015, fall: 0.55, drive: 4, gain: g }); hiss(o, r, { at, f: [[0, 1400], [0.3, 420]], q: 0.7, fall: 0.45, gain: 2 * g }); }
    iron(o, r, 0.004, 311, 0.8, 2); iron(o, r, 0.13, 349, 0.5, 1.6); iron(o, r, 0.02, 196, 0.5, 2);
    for (const [at, f] of [[0.42, 700], [0.52, 820], [0.62, 990]] as const) { iron(o, r, at, f, 0.4, 0.22); wood(o, r, at, f * 0.55, 0.9); } // three bolts
    for (let i = 0; i < 9; i++) pat(o, r, 0.75 + i * between(r, 0.06, 0.1), 0.4, 0.2 * (1 - i * 0.08));
    room(o, 0.3, 1.5, 3200, 1.5); drive(o, 1.7); } },
  { name: "doorOpen", seconds: 1.3, lufs: -20, make(o, r) { iron(o, r, 0, 820, 0.4, 0.25); wood(o, r, 0, 420, 0.8); // the bolt, then a hinge that asks for oil
    for (let i = 0; i < 26; i++) { const t = 0.16 + i * 0.027 * (1 + 0.012 * i), f = 520 + 200 * Math.sin(i * 0.24); ring(o, f * between(r, 0.99, 1.01), [[1, 0.35, 0.05], [2.02, 0.4, 0.04], [3.1, 0.25, 0.03]], 0.32 * Math.sin((Math.PI * (i + 1)) / 28), t); }
    iron(o, r, 1.0, 420, 0.35, 0.5); room(o, 0.2, 0.7, 3600, 1.2); drive(o, 2); } },

  // ------------------------------------------------ being caught, and coming back
  { name: "lunge", seconds: 0.45, lufs: -18, takes: 2, make(o, r, n) { whoosh(o, r, 0, 0.4, 300, 1300 + 200 * n, 1.3, 0.3); pat(o, r, 0, 0.9, 0.6); } },
  { name: "flat", seconds: 0.9, lufs: -20, make(o, r, n) { // face first, a slide, and a last pat of the hand
    pat(o, r, 0, 1.6, 1.2); hiss(o, r, { f: 1500, q: 0.8, fall: 0.07, gain: 1 }); hiss(o, r, { at: 0.06, f: [[0, 1300], [0.35, 500]], q: 2, amp: [[0, 0], [0.05, 0.5], [0.4, 0]] }); tone(o, { at: 0.08, f: [[0, 760], [0.34, 330 + 30 * n]], amp: [[0, 0], [0.03, 0.4], [0.36, 0]] }); pat(o, r, 0.56, 0.5, 0.4); } },
  { name: "squash", seconds: 1.1, lufs: -16, takes: 2, make(o, r, n) { // flat as a pancake, and at 0.8 s back into shape
    pat(o, r, 0, 1.7, 1.3); squelch(o, r, 0.01, 0.3, 220, 900, 1.1); tone(o, { at: 0.02, f: [[0, 720], [0.24, 250]], rise: 0.01, fall: 0.26, gain: 0.5, drive: 1.6 });
    tone(o, { at: 0.72, f: [[0, 280], [0.1, 640 + 40 * n]], rise: 0.02, fall: 0.09, gain: 0.35 }); plop(o, r, 0.81, 460, 0.75); drive(o, 1.8); } },
  { name: "mask", seconds: 1.3, lufs: -16, make(o, r) { // three steps down on a muted reed, then the mask sits
    for (const [i, f] of [587, 554, 440].entries()) tone(o, { at: i * 0.2, f: i < 2 ? f : [[0, f], [0.5, f * 0.86]], wave: "hollow", vib: [6, i < 2 ? 0.006 : 0.03], rise: 0.012, hold: i < 2 ? 0.07 : 0.22, fall: i < 2 ? 0.12 : 0.4, gain: 0.55 });
    filter(o, "low", 2400, 0.8); squelch(o, r, 0.3, 0.42, 260, 900, 0.7); pat(o, r, 0.72, 0.9, 0.7); room(o, 0.18, 0.7, 3200); } },
  { name: "rescue", seconds: 0.85, lufs: -16, make(o, r) { squelch(o, r, 0, 0.2, 380, 1500, 0.8); tone(o, { at: 0.05, f: [[0, 300], [0.2, 900]], rise: 0.05, fall: 0.12, gain: 0.5, drive: 1.5 }); plop(o, r, 0.25, 520, 1.2); hiss(o, r, { at: 0.25, f: 3000, kind: "high", fall: 0.04, gain: 0.6 }); wood(o, r, 0.42, 480, 0.5); walls(o, 0.18); drive(o, 1.7); } }, // the mask falls to the ground
  { name: "wipe", seconds: 0.55, lufs: -21, takes: 2, make(o, r, n) { hiss(o, r, { f: [[0, 700], [0.22, 2400], [0.34, 1500]], q: 1.8, amp: [[0, 0], [0.08, 0.7], [0.24, 0.9], [0.34, 0]] }); squelch(o, r, 0.02, 0.26, 420, 1500, 0.4); plop(o, r, 0.33, 500 + 40 * n, 0.9); } }, // a hand wipes the color on
  { name: "crack", seconds: 0.3, lufs: -23, takes: 2, make(o, r) { for (let i = 0; i < 4; i++) ring(o, between(r, 900, 2100), [[1, 1, 0.03], [2.3, 0.6, 0.015]], 0.7, i * between(r, 0.018, 0.034)); hiss(o, r, { f: 2600, fall: 0.03, gain: 0.6 }); } },

  // ------------------------------------------------ the sack
  // It is lifted in taps that come faster and climb. The rhythm is the message: when the taps meet, he jumps.
  { name: "warn.sack", seconds: 1.3, lufs: -13.5, make(o, r) {
    for (const [i, t] of [0, 0.32, 0.58, 0.79, 0.95, 1.07, 1.16, 1.23].entries()) { const f = 620 * 1.075 ** i; wood(o, r, t, f, 0.75 + 0.05 * i); pat(o, r, t, 0.6, 0.5 + 0.04 * i); ring(o, f * 1.49, [[1, 0.35, 0.09]], 0.6, t); } drive(o, 2.2);
    hiss(o, r, { f: [[0, 600], [1.25, 1900]], q: 2.4, amp: [[0, 0], [0.3, 0.18], [1.2, 0.5], [1.28, 0]] }); walls(o, 0.18); } },
];

/** The menus. Every screen is made of clay, wood and brass. */
export const screens: Recipe[] = [
  { name: "ui.tap", seconds: 0.18, lufs: -25, takes: 4, make(o, r, n) { pat(o, r, 0, 0.55, 0.8); wood(o, r, 0.002, 700 + 18 * n, 0.45); } },
  { name: "ui.back", seconds: 0.26, lufs: -26, takes: 3, make(o, r) { pat(o, r, 0, 0.75, 0.9); wood(o, r, 0.004, 500, 0.4); plop(o, r, 0.06, 260, 0.35); } },
  { name: "ui.open", seconds: 0.5, lufs: -25, takes: 2, make(o, r) { whoosh(o, r, 0, 0.3, 500, 1500, 0.6, 0.6); pat(o, r, 0.22, 0.8, 0.7); wood(o, r, 0.222, 420, 0.5); walls(o, 0.18); } }, // a wooden board on a table
  { name: "ui.locked", seconds: 0.5, lufs: -24, takes: 2, make(o, r) { wood(o, r, 0, 330, 0.8); wood(o, r, 0.11, 300, 0.6); hiss(o, r, { at: 0.02, f: [[0, 900], [0.36, 500]], q: 0.9, amp: [[0, 0], [0.08, 0.5], [0.4, 0]] }); } }, // knock-knock under the cloth
  { name: "ui.star", seconds: 0.5, lufs: -21, takes: 2, make(o, r) { plop(o, r, 0, 620, 0.9); ring(o, 1240, [[1, 0.3, 0.2], [2.76, 0.4, 0.3], [5.4, 0.15, 0.12]], 1, 0.03); sprinkles(o, r, 0.04, 0.3, 10, 0.3); walls(o, 0.18); } },
  { name: "ui.swipe", seconds: 0.36, lufs: -29, takes: 3, make(o, r, n) { hiss(o, r, { f: [[0, 1500], [0.14, 2900 + 200 * n], [0.32, 1700]], q: 0.8, amp: [[0, 0], [0.08, 0.7], [0.18, 0.5], [0.34, 0]] }); } }, // a dry brush
  { name: "ui.enter", seconds: 1.75, lufs: -16, make(o, r) { // a run-up, the canvas gives, and wet paint all round
    whoosh(o, r, 0, 0.62, 350, 1700, 0.8, 0.85); pat(o, r, 0.6, 1.8, 1.4); boing(o, 0.605, 233, 0.6, 0.5); hiss(o, r, { at: 0.6, f: [[0, 2600], [0.25, 700]], q: 0.7, fall: 0.3, gain: 1.1 });
    squelch(o, r, 0.68, 0.7, 260, 1500, 0.8); hiss(o, r, { at: 0.7, f: [[0, 700], [0.35, 2200], [0.9, 600]], q: 1.8, amp: [[0, 0], [0.3, 0.6], [0.95, 0]] }); room(o, 0.25, 1, 3800, 1.4); } },
];

/** A little of the workshop lies under every piece of music: pots, a tray, a brush. */
export const clayDrums: Recipe[] = [
  { name: "pot", seconds: 0.34, lufs: -22, takes: 3, make(o, r, n) { tone(o, { f: [[0, 300 + 8 * n], [0.05, 262 + 6 * n]], rise: 0.0015, fall: 0.26, gain: 0.8, drive: 3 }); ring(o, 710, [[1, 0.25, 0.09], [1.9, 0.15, 0.05]]); hiss(o, r, { f: 1500, fall: 0.015, gain: 0.5 }); } },
  { name: "potHigh", seconds: 0.2, lufs: -25, takes: 3, make(o, r, n) { tone(o, { f: [[0, 560 + 14 * n], [0.03, 500]], rise: 0.001, fall: 0.12, gain: 0.8 }); hiss(o, r, { f: 2600, fall: 0.012, gain: 0.7 }); } },
  { name: "tray", seconds: 0.1, lufs: -29, takes: 3, make(o, r, n) { wood(o, r, 0, 1250 + 50 * n, 0.9); } },
  { name: "brush", seconds: 0.14, lufs: -31, takes: 3, make(o, r, n) { hiss(o, r, { f: 4300 + 300 * n, q: 0.8, rise: 0.02, fall: 0.09, gain: 1 }); } },
  { name: "bigPot", seconds: 0.7, lufs: -19, takes: 2, make(o, r, n) { tone(o, { f: [[0, 470], [0.07, 196 + 6 * n]], rise: 0.0015, fall: 0.5, gain: 1, drive: 3 }); hiss(o, r, { f: [[0, 1100], [0.1, 500]], fall: 0.12, gain: 1 }); hiss(o, r, { f: 2300, kind: "high", fall: 0.012, gain: 0.5 }); room(o, 0.18, 0.7, 2800, 1.3); } },
  { name: "snare", seconds: 0.26, lufs: -25, takes: 3, make(o, r) { hiss(o, r, { f: 2300, kind: "high", rise: 0.001, fall: 0.16, gain: 0.5 }); ring(o, 330, [[1, 0.6, 0.09], [1.6, 0.4, 0.06]]); } },
  { name: "cymbal", seconds: 1.4, lufs: -23, make(o, r) { hiss(o, r, { f: [[0, 3000], [1.3, 6500]], kind: "high", rise: 0.002, fall: 1.5, gain: 0.7 }); ring(o, 1130, [[1, 0.1, 0.8], [1.41, 0.12, 0.9], [2.09, 0.12, 0.9], [2.77, 0.1, 0.7], [3.9, 0.1, 0.6]], 0.6); } },
  { name: "swell", seconds: 1.5, lufs: -22, make(o, r) { hiss(o, r, { f: [[0, 1500], [1.45, 6000]], q: 0.7, amp: [[0, 0], [0.9, 0.2], [1.44, 1], [1.5, 0]] }); } },
  { name: "triangle", seconds: 1.2, lufs: -29, make(o) { ring(o, 2637, [[1, 0.5, 1], [1.49, 0.35, 0.8], [2.31, 0.3, 0.6], [3.2, 0.2, 0.4]]); } },
];
