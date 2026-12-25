/** Everybody who has a mouth. No words, except a clumsy "sorry". Higher and faster is smaller; the director adds a little for each one's look. */
import { between, hiss, tone, voice, walls, type Buf, type Path, type Rng, type Vowel } from "../render/dsp.ts";
import type { Recipe } from "../render/recipe.ts";

type Style = { size: number; breath?: number; rough?: number; vib?: readonly [number, number] };
/** One call. `f` in Hz over the call, `say` spreads the vowels evenly over it. */
export function call(o: Buf, r: Rng, at: number, len: number, f: readonly number[], say: string, st: Style, gain = 1) {
  const spread = <T>(list: readonly T[]) => list.map((v, i) => [(len * i) / Math.max(1, list.length - 1), v] as const);
  voice(o, r, { at, f: spread(f) as Path, amp: [[0, 0], [0.02, 0.8 * gain], [len * 0.35, gain], [len * 0.7, 0.75 * gain], [len, 0]], say: spread([...say] as Vowel[]), ...st });
}
const huff = (o: Buf, r: Rng, at: number, f = 1500, gain = 0.4, fall = 0.05) => hiss(o, r, { at, f, q: 1.2, rise: 0.012, fall, gain });
/** ha-ha-ha. Each laugh is a little lower or higher than the last one. */
export function laugh(o: Buf, r: Rng, at: number, n: number, f: number, step: number, gap: number, say: string, st: Style, gain = 1) {
  for (let i = 0; i < n; i++) { const p = f * step ** i * between(r, 0.97, 1.04); huff(o, r, at + i * gap, p * 4, 0.25 * gain, 0.03); call(o, r, at + i * gap + 0.012, gap * 0.72, [p * 1.12, p, p * 0.86], say, st, gain * (1 - (0.35 * i) / n)); }
}
const boy: Style = { size: 1.24, breath: 0.1 }, girl: Style = { size: 1.4, breath: 0.12 }, pal: Style = { size: 1.55, breath: 0.1, vib: [7, 0.02] };
const sneak: Style = { size: 1.36, breath: 0.2, rough: 0.12 }, shield: Style = { size: 0.86, breath: 0.12, rough: 0.35 }, dasher: Style = { size: 1.62, breath: 0.15 }, grabber: Style = { size: 0.74, breath: 0.14, rough: 0.5 };
const say = (name: string, seconds: number, lufs: number, takes: number, make: Recipe["make"]): Recipe => ({ name, seconds, lufs, takes, make: (o, r, n) => { make(o, r, n); walls(o, 0.16); } });
const by = <T>(n: number, ...list: T[]) => list[n % list.length];

export const throats: Recipe[] = [
  // Heroes: short and proud at work, wide open when it worked.
  say("lamine.hup", 0.26, -26, 2, (o, r, n) => { huff(o, r, 0, 1700); call(o, r, 0.015, by(n, 0.13, 0.15, 0.12), by(n, [300, 350, 290], [330, 380, 340], [290, 330, 260]), by(n, "au", "a", "eu"), boy); }),
  say("lamine.ha", 0.46, -21, 2, (o, r, n) => { huff(o, r, 0, 1500, 0.55, 0.07); call(o, r, 0.02, by(n, 0.32, 0.36, 0.3), by(n, [330, 460, 420, 320], [380, 520, 400], [350, 420, 500, 380]), by(n, "aao", "eaa", "iaa"), boy); }),
  say("lamine.cheer", 0.95, -19, 3, (o, r, n) => by(n,
    () => { call(o, r, 0, 0.16, [360, 400], "ie", boy, 0.85); call(o, r, 0.19, 0.6, [430, 560, 540, 420], "eaaa", boy); }, // yeh-YAAA
    () => { call(o, r, 0, 0.7, [340, 620, 580, 440], "uuau", boy); }, // wuuuhu
    () => { for (const i of [0, 1, 2]) call(o, r, i * 0.2, i === 2 ? 0.42 : 0.15, i === 2 ? [560, 600, 430] : [400 + i * 60, 420 + i * 60], i === 2 ? "eaa" : "oe", boy, 0.8 + i * 0.1); })()),
  say("lamine.oof", 0.4, -22, 1, (o, r, n) => { call(o, r, 0, 0.26, by(n, [380, 300, 190], [330, 360, 200]), by(n, "auu", "ouu"), { ...boy, rough: 0.15 }); huff(o, r, 0.2, 900, 0.3, 0.1); }),
  say("lamine.uhoh", 0.6, -21, 1, (o, r) => { call(o, r, 0, 0.13, [350, 340], "a", boy); call(o, r, 0.21, 0.27, [272, 262, 235], "ou", boy); }), // the two notes that every child knows, a third down
  say("sprinkle.hup", 0.28, -26, 2, (o, r, n) => { huff(o, r, 0, 2200, 0.35); call(o, r, 0.015, 0.15, by(n, [470, 560, 520], [520, 480, 590], [440, 540, 460]), by(n, "ia", "ei", "ia"), girl); }),
  say("sprinkle.ha", 0.46, -21, 2, (o, r, n) => { huff(o, r, 0, 2100, 0.5, 0.06); call(o, r, 0.02, 0.33, by(n, [520, 690, 640, 500], [560, 720, 560], [480, 640, 760, 600]), by(n, "iaa", "eaa", "iaii"), girl); }),
  say("sprinkle.cheer", 0.95, -19, 3, (o, r, n) => by(n,
    () => { call(o, r, 0, 0.75, [560, 860, 820, 640], "iiaa", girl); }, // yiiiaa
    () => { laugh(o, r, 0, 3, 620, 1.08, 0.13, "ie", girl, 0.8); call(o, r, 0.42, 0.4, [700, 860, 660], "iei", girl); },
    () => { call(o, r, 0, 0.18, [600, 660], "uu", girl, 0.8); call(o, r, 0.2, 0.55, [660, 880, 700], "uiu", girl); })()),
  say("sprinkle.oof", 0.4, -22, 1, (o, r, n) => { call(o, r, 0, 0.27, by(n, [640, 500, 340], [560, 600, 330]), by(n, "iou", "auu"), girl); huff(o, r, 0.2, 1300, 0.25, 0.1); }),
  say("sprinkle.uhoh", 0.6, -21, 1, (o, r) => { call(o, r, 0, 0.12, [560, 545], "a", girl); call(o, r, 0.2, 0.27, [440, 425, 385], "ou", girl); }),
  say("pal.hup", 0.24, -27, 2, (o, r, n) => call(o, r, 0, 0.14, by(n, [500, 640], [620, 540], [560, 690, 600]), by(n, "ui", "o", "iu"), pal)),
  say("pal.ha", 0.4, -22, 2, (o, r, n) => { huff(o, r, 0, 2300, 0.4, 0.05); call(o, r, 0.02, 0.28, by(n, [620, 820, 740, 580], [680, 840, 640]), by(n, "uaa", "iaa"), pal); }),
  say("pal.cheer", 0.6, -22, 3, (o, r, n) => by(n,
    () => call(o, r, 0, 0.5, [560, 840, 660], "uia", pal), () => laugh(o, r, 0, 4, 640, 1.06, 0.12, "i", pal),
    () => { call(o, r, 0, 0.14, [600, 700], "e", pal); call(o, r, 0.17, 0.36, [740, 880, 600], "eaa", pal); },
    () => call(o, r, 0, 0.55, [480, 700, 620, 800], "ouiu", pal))()),
  say("pal.uhoh", 0.5, -23, 1, (o, r) => { call(o, r, 0, 0.1, [670, 650], "u", pal); call(o, r, 0.17, 0.22, [530, 515, 460], "ou", pal); }),
  say("pal.oof", 0.36, -24, 1, (o, r, n) => call(o, r, 0, 0.26, by(n, [700, 520, 380], [600, 660, 400]), "iou", pal)),

  // Crooks. Each kind has its own body, its own laugh and its own way to be surprised.
  say("sneak.giggle", 0.6, -25, 3, (o, r, n) => laugh(o, r, 0, by(n, 4, 3, 5, 4), by(n, 470, 540, 500, 580), by(n, 0.94, 1.07, 0.97, 0.92), 0.105, by(n, "ie", "ei", "e"), sneak)),
  say("shield.giggle", 0.65, -25, 2, (o, r, n) => laugh(o, r, 0, by(n, 3, 2, 3), by(n, 215, 240, 200), by(n, 0.93, 1.05, 1.02), 0.19, by(n, "ou", "o", "uo"), shield)),
  say("dasher.giggle", 0.52, -25, 2, (o, r, n) => laugh(o, r, 0, by(n, 6, 5, 7, 6), by(n, 720, 800, 690, 860), by(n, 1.04, 0.95, 1.03, 0.97), 0.068, "ie", dasher)),
  say("grabber.giggle", 0.8, -24, 2, (o, r, n) => laugh(o, r, 0, by(n, 3, 4, 3), by(n, 175, 190, 165), by(n, 0.95, 0.96, 1.04), 0.2, by(n, "a", "ua", "oa"), grabber)),
  // He makes faces: na, na-na, naa-na. Sung by a nose.
  ...([["sneak", 430, sneak], ["shield", 215, shield], ["dasher", 640, dasher], ["grabber", 170, grabber]] as const).map(([who, f, st]) => say(`${who}.tease`, 1.3, -22, 1, (o, r) => { for (const [t, len, up] of [[0, 0.24, 7], [0.27, 0.24, 4], [0.54, 0.12, 9], [0.67, 0.15, 7], [0.85, 0.34, 4]] as const) { const p = f * 2 ** (up / 12); call(o, r, t, len, [p * 0.96, p, p], "eaa", { ...st, size: st.size * 1.05 }); } })),
  say("sneak.ouch", 0.36, -23, 2, (o, r, n) => call(o, r, 0, 0.27, by(n, [520, 760, 430], [700, 640, 380], [560, 820, 600]), by(n, "auu", "iau", "ouo"), sneak)),
  // His arms are tired: pfff, hff, hff. Then he strains to get the lid up again: hnnngh!
  say("shield.puff", 1.55, -23.5, 2, (o, r, n) => { for (const [t, len] of [[0, 0.3], [0.5, 0.26], [1, 0.24]] as const) { hiss(o, r, { at: t, f: [[0, 1700 + 90 * n], [len, 750]], q: 1, amp: [[0, 0], [0.04, 0.9], [len, 0]] }); call(o, r, t + 0.01, len, [235 - 40 * t, 175 - 30 * t], n ? "ou" : "au", { ...shield, breath: 0.5, rough: 0.15 }, 0.6); } }),
  say("shield.strain", 0.7, -23.5, 1, (o, r) => { voice(o, r, { ...shield, rough: 0.6, f: [[0, 205], [0.45, 320], [0.58, 250]], amp: [[0, 0], [0.05, 0.5], [0.45, 1], [0.5, 0.7], [0.6, 0]], say: [[0, "u"], [0.15, "e"], [0.45, "e"], [0.6, "a"]], vib: [19, 0.03] }); huff(o, r, 0.5, 1300, 0.4, 0.08); }),
  say("shield.ouch", 0.45, -23, 2, (o, r, n) => call(o, r, 0, 0.32, by(n, [260, 330, 180], [300, 260, 170]), by(n, "oau", "uou"), shield)),
  say("dasher.ouch", 0.34, -23, 2, (o, r, n) => call(o, r, 0, 0.24, by(n, [820, 1050, 640], [980, 860, 560], [760, 1000, 820]), by(n, "iai", "aiu", "ei"), dasher)),
  say("grabber.ouch", 0.5, -23, 2, (o, r, n) => call(o, r, 0, 0.36, by(n, [260, 330, 180], [300, 250, 170]), by(n, "aea", "oae"), grabber)),
  // In the air: waaaaa. A cartoon fall that turns up at the end, so that nobody is hurt.
  say("sneak.fly", 0.85, -24, 1, (o, r, n) => call(o, r, 0, 0.78, by(n, [560, 820, 700, 760], [640, 760, 860, 720]), "uaaoa", { ...sneak, vib: [9, 0.05] })),
  say("shield.fly", 0.85, -24, 1, (o, r) => call(o, r, 0, 0.78, [260, 380, 330, 350], "oaaoa", { ...shield, vib: [7, 0.05] })),
  say("dasher.fly", 0.8, -24, 1, (o, r, n) => call(o, r, 0, 0.72, by(n, [820, 1180, 980, 1100], [900, 1050, 1240, 1000]), "iaiai", { ...dasher, vib: [12, 0.05] })),
  say("grabber.fly", 0.9, -24, 1, (o, r) => call(o, r, 0, 0.82, [210, 320, 270, 300], "uaooa", { ...grabber, vib: [6, 0.05] })),
  // The sack goes up. He enjoys it far too much: one long growl that climbs, so it can never be taken for a laugh.
  say("grabber.growl", 1.3, -21, 1, (o, r) => voice(o, r, { f: [[0, 120], [0.5, 150], [1.2, 300]], amp: [[0, 0], [0.12, 0.55], [0.8, 0.8], [1.2, 1], [1.28, 0]], say: [[0, "m"], [0.35, "u"], [0.8, "o"], [1.25, "a"]], size: 0.8, rough: 0.8, breath: 0.2 })),
  say("grabber.lunge", 0.5, -20, 1, (o, r, n) => { huff(o, r, 0, 1100, 0.5, 0.08); call(o, r, 0.01, 0.38, by(n, [280, 360, 210], [310, 340, 230]), "aao", { ...grabber, rough: 0.7 }); }),

  // "Sorry": s, o, r, i. Nobody can stay angry.
  ...([["sorry.low", 1.05, 290, shield], ["sorry.mid", 1.3, 430, sneak], ["sorry.high", 1.55, 640, dasher]] as const).map(([name, size, f, st]) => say(name, 0.9, -21, 2, (o, r, n) => {
    hiss(o, r, { f: 5200, q: 1.4, amp: [[0, 0], [0.05, 0.5], [0.1, 0.45], [0.14, 0]] });
    voice(o, r, { ...st, rough: 0, size, at: 0.12, f: n ? [[0, f], [0.2, f * 1.08], [0.32, f * 0.92], [0.6, f * 0.74]] : [[0, f * 0.95], [0.18, f * 1.2], [0.34, f * 1.02], [0.62, f * 0.8]], amp: [[0, 0], [0.03, 0.9], [0.18, 1], [0.27, 0.55], [0.36, 0.9], [0.5, 0.6], [0.68, 0]], say: [[0, "o"], [0.17, "o"], [0.27, "u"], [0.36, "i"], [0.68, "i"]] });
  })),
  // Dizzy: the head goes round.
  say("crook.woozy", 1, -26, 2, (o, r, n) => { const f = by(n, 420, 520, 340); voice(o, r, { f: [[0, f], [0.14, f * 1.35], [0.3, f * 0.95], [0.46, f * 1.25], [0.62, f * 0.85], [0.8, f * 1.05], [0.95, f * 0.7]], amp: [[0, 0], [0.05, 0.8], [0.6, 0.6], [0.95, 0]], say: [[0, "u"], [0.15, "o"], [0.3, "u"], [0.46, "o"], [0.62, "u"], [0.95, "m"]], size: 1.25, breath: 0.15 }); }),
];

/** The ghost: thin and hollow, half voice and half draft. He finds himself very funny. */
export const air: Style = { size: 1.12, breath: 0.34, vib: [6.5, 0.045] };
export const ghostThroats: Recipe[] = [
  say("ghost.giggle", 0.95, -20, 3, (o, r, n) => { laugh(o, r, 0, by(n, 5, 6, 4, 5), by(n, 640, 700, 590, 760), by(n, 1.07, 0.95, 1.1, 0.93), 0.12, by(n, "u", "i", "iu", "ui"), air); tone(o, { f: [[0, 1200], [0.6, 1700]], vib: [8, 0.03], amp: [[0, 0], [0.1, 0.05], [0.7, 0]] }); }),
  say("ghost.ouch", 0.75, -18, 2, (o, r, n) => call(o, r, 0, 0.6, by(n, [620, 980, 700, 420], [900, 760, 1040, 500], [700, 1100, 640]), by(n, "uaou", "iauu", "oiu"), { ...air, breath: 0.2 })),
  say("ghost.woo", 1.5, -21, 2, (o, r, n) => voice(o, r, { ...air, f: by(n, [[0, 330], [0.5, 560], [0.9, 500], [1.4, 360]], [[0, 420], [0.4, 380], [0.8, 640], [1.4, 460]]), amp: [[0, 0], [0.2, 0.8], [0.9, 0.9], [1.45, 0]], say: [[0, "u"], [0.6, "o"], [1.4, "u"]] })),
  say("ghost.tiny", 0.7, -20, 2, (o, r, n) => call(o, r, 0, 0.55, by(n, [900, 1300, 1000, 1200], [1100, 1000, 1350, 900]), "iuiu", { ...air, size: 1.6, vib: [11, 0.07] })),
];
