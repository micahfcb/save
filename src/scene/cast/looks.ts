/** Who has which body, colors and parts. */
import type { Act, BossId, Unit, WorldId } from "../../contract.ts";
import { PART, paint, type Colors, type Mouth } from "./rig.ts";
import { CROOK, DASHER, GRABBER, HERO, PAL, SHIELD, SPRINKLE } from "./moves/index.ts";
import type { Clip } from "./skeleton.ts";

/** A boss who joined the heroes has a body under his own name. */
export type BodyName = "lamine" | "sprinkle" | "sneak" | "shield" | "dasher" | "grabber" | BossId;
export const CROOKS = ["sneak", "shield", "dasher", "grabber"] as const;
export const BODIES: readonly BodyName[] = ["lamine", "sprinkle", ...CROOKS];

export type BodyInfo = {
  /** Height in metres, and how high the hands reach. */
  tall: number; top: number;
  /** Half the thickness, for lying down. */
  thick: number;
  /** Half the width of his shade on the ground. */
  wide?: number;
  /** One step with each foot, in metres, and how far the legs swing, in degrees. */
  stride: number; swing: number; bob: number;
  moves: Record<string, Clip>; crookMoves?: Record<string, Clip>;
};
export const BODY = {
  lamine: { tall: 1.62, top: 1.5, thick: 0.16, stride: 1.1, swing: 34, bob: 0.03, moves: HERO },
  sprinkle: { tall: 1.3, top: 1.1, thick: 0.2, stride: 0.8, swing: 28, bob: 0.03, moves: SPRINKLE },
  sneak: { tall: 1.1, top: 0.98, thick: 0.17, stride: 0.95, swing: 62, bob: 0.07, moves: PAL, crookMoves: CROOK },
  shield: { tall: 0.86, top: 0.72, thick: 0.25, stride: 0.42, swing: 40, bob: 0.03, moves: PAL, crookMoves: SHIELD },
  dasher: { tall: 0.78, top: 0.62, thick: 0.18, stride: 0.95, swing: 78, bob: 0.05, moves: PAL, crookMoves: DASHER },
  grabber: { tall: 1.38, top: 1.42, thick: 0.24, stride: 0.8, swing: 36, bob: 0.05, moves: PAL, crookMoves: GRABBER },
} as Record<BodyName, BodyInfo>;
export const isCrookBody = (b: BodyName) => b !== "lamine" && b !== "sprinkle";
/** Pals who come along from the start have no crook past in this level, so their number picks the body. */
export const bodyOf = (u: Unit): BodyName => (u.kind === "pal" ? CROOKS[u.look % 4] : u.kind);
/** Boss heroes of the team. Their files are loaded with the level (../heroes). */
const enlisted = new Map<BodyName, { colors: Float32Array; turned: Float32Array; faces: Partial<Record<string, Face>> }>();
export function enlist(id: BossId, body: BodyInfo, colors: Float32Array, turned: Float32Array, faces: Partial<Record<string, Face>> = {}): void { BODY[id] = body; enlisted.set(id, { colors, turned, faces }); }

const LAMINE: Colors = { skin: "#c98f63", hair: "#3a241a", main: "#c92a22", trim: "#f7bd18", second: "#1f3576", third: "#cf2a24", shoe: "#1fb5ad", white: "#f3ead8", dark: "#2c2036", mouth: "#3a1420", tongue: "#d9606a", eye: "#f6f1e6", cape: "#5c0d16" };
const SPRINKLED: Colors = { skin: "#d29a6e", hair: "#2e1b16", main: "#ef5f98", trim: "#f8c42c", second: "#ffc4d6", third: "#35b8b0", shoe: "#d3317a", white: "#f6ede0", dark: "#2c2036", mouth: "#3a1420", tongue: "#d9606a", eye: "#f6f1e6", metal: "#c4ccdc", accent: "#ffaccb", cape: "#cc1f30", lining: "#2750cf" };
const PLUM: Colors = { main: "#93709c", second: "#614a78", third: "#43335a", trim: "#6d5486", shoe: "#3b2d4d", dark: "#1d1428", accent: "#e8a53a", white: "#efe6d6", mouth: "#2a1024", tongue: "#c9566a", eye: "#f4efe2", metal: "#aab0ba", cape: "#d23b3b", lining: "#ead49c" };
/** Three clays for crooks: plum, dirty ochre, mulberry. No blue: it would drown in a night picture. The scarf or patch differs too. */
const CROOK_CLAY: Colors[] = [PLUM, { ...PLUM, main: "#a8935a", second: "#6a5a34", trim: "#7e6c40", accent: "#e0614a" }, { ...PLUM, main: "#a86a7c", second: "#74425a", trim: "#824c66", accent: "#5fb0a0" }];
/** Ochre is lost on yellow paper, so the second look is deep violet there. No piece of paper has that color. */
const VIOLET: Colors = { ...PLUM, main: "#5f4699", second: "#3a2967", trim: "#4b3782", accent: "#e0614a" };
const FRESH: Colors = { ...PLUM, white: "#fbf3e2", dark: "#2c2036", mouth: "#4a1a2c" };
const PAL_CLAY: Colors[] = [
  { ...FRESH, main: "#ec8f33", second: "#259a90", third: "#fbead0", trim: "#f3dfb0", shoe: "#c9493a", cape: "#cf3a48", lining: "#f0c440" },
  { ...FRESH, main: "#6cc9a6", second: "#e2664f", third: "#fbead0", trim: "#f6e3c4", shoe: "#a8433a", cape: "#c9414c", lining: "#fbe3c0" },
  { ...FRESH, main: "#ea829b", second: "#6fa552", third: "#fbead0", trim: "#f6ecc8", shoe: "#4d8a3c", cape: "#f0a63c", lining: "#fbe3a0" },
  { ...FRESH, main: "#a9bf45", second: "#c9527f", third: "#fbead0", trim: "#f4d9dc", shoe: "#9a3b68", cape: "#3f86a8", lining: "#cfe6ea" },
];
const same = (c: string): Colors => Object.fromEntries(["main", "second", "third", "trim", "shoe", "dark", "accent", "white", "mouth", "tongue", "eye", "metal", "cape", "lining", "skin", "hair"].map((k) => [k, c]));

/** Ready color rows. Made once, before the game starts. */
const dressed = (c: Colors): Colors => ({ ...c, skin: c.skin ?? c.main });
export const CLAY = {
  lamine: paint(LAMINE), sprinkle: paint(SPRINKLED), lamineTurned: paint(LAMINE, { color: "#5d4a80", amount: 0.66 }), sprinkleTurned: paint(SPRINKLED, { color: "#5d4a80", amount: 0.66 }),
  crooks: CROOK_CLAY.map((c) => paint(dressed(c))), pals: PAL_CLAY.map((c) => paint(dressed(c))), palsTurned: PAL_CLAY.map((c) => paint(dressed(c), { color: "#5d4a80", amount: 0.7 })),
  /** The part of a stuck crook that is full of sprinkles. */
  sticky: paint(same("#ff8fbb")),
};
const VIOLET_CLAY = paint(dressed(VIOLET)), OCHRE_CLAY = CLAY.crooks[1];
/** Picks the clays of the crooks for a world. Called before the first crook gets his colors. */
export function dressFor(world: WorldId): void { CLAY.crooks[1] = world === "popup" ? VIOLET_CLAY : OCHRE_CLAY; }
export type Side = "hero" | "turned" | "crook";
export function clayOf(body: BodyName, side: Side, look: number): Float32Array {
  if (body === "lamine") return side === "turned" ? CLAY.lamineTurned : CLAY.lamine;
  if (body === "sprinkle") return side === "turned" ? CLAY.sprinkleTurned : CLAY.sprinkle;
  const star = enlisted.get(body); if (star) return side === "turned" ? star.turned : star.colors;
  return side === "crook" ? CLAY.crooks[look % 3] : side === "turned" ? CLAY.palsTurned[look % 4] : CLAY.pals[look % 4];
}
const bit = (n: number) => 1 << n;
/** Bits of the parts that show, without the mouth. */
export function partsOf(body: BodyName, side: Side, look: number, cracked: boolean): number {
  let b = 1;
  if (side !== "hero") b |= bit(PART.mask);
  if (isCrookBody(body)) {
    b |= side === "crook" ? bit(PART.lookA + (look % 3)) : bit(PART.cape);
    if (side === "crook" && (body === "shield" || body === "grabber")) b |= bit(PART.prop);
  }
  return cracked ? b | bit(PART.crack) : b;
}
export const mouthBit = (m: Mouth) => bit(PART[m]);

/** lid: 0 wide open, 1 shut, below 0 the cheek pushes up. slant: above 0 worried, below 0 angry. brow: centimetres up, worry in degrees. */
export type Face = { mouth: Mouth; mouth2?: Mouth; lid: number; slant: number; pupil: number; brow: number; worry: number };
const face = (mouth: Mouth, lid = 0.12, slant = 0, pupil = 0.52, brow = 0, worry = 0, mouth2?: Mouth): Face => ({ mouth, mouth2, lid, slant, pupil, brow, worry });
const GLAD = face("smile", 0.1, 0, 0.56, 0.6, 2), KEEN = face("grin", 0.2, -0.14, 0.5, -0.5, -12);
const HERO_FACE: Partial<Record<Act, Face>> = {
  idle: GLAD, move: face("grin", 0.12, -0.06, 0.54, 0.3, -5), kick: face("shout", 0.16, -0.2, 0.44, -0.4, -16), throwBomb: face("shout", 0.1, -0.1, 0.5, 0.8, -6), grab: face("grit", 0.26, -0.24, 0.44, -0.8, -18), carry: face("grin", 0.18, -0.1, 0.5, 0, -8),
  spin: face("grin", 0.02, 0, 0.46, 1.6, 4, "shout"), toss: face("shout", 0.02, -0.1, 0.42, 0.6, -14), swapIn: face("shout", 0, 0, 0.56, 2, 0), catchAndSlam: face("grit", 0.24, -0.22, 0.42, -0.8, -20), cheer: face("shout", 0.34, 0.06, 0.58, 1.8, 6, "grin"), squashed: face("wobble", 0, 0.2, 0.3, 2.4, 22), turned: face("grin", 0.34, -0.42, 0.4, -1.2, -24),
};
const CROOK_FACE: Partial<Record<Act, Face>> = {
  idle: face("oh", 0.3, 0.2, 0.42, 0, 0, "wobble"), move: face("sad", 0.3, 0.3, 0.46), flee: face("shout", 0, 0.24, 0.3, 0, 0, "oh"), hide: face("wobble", 0.06, 0.34, 0.34), hunt: face("grin", 0.32, -0.3, 0.44), windup: face("grit", 0.24, -0.4, 0.34), lunge: face("shout", 0.1, -0.36, 0.3), flat: face("wobble", 0.42, 0.26, 0.4),
  dizzy: face("wobble", 0, 0, 0.5, 0, 0, "oh"), stuck: face("grit", 0.06, 0.32, 0.32, 0, 0, "oh"), carried: face("shout", 0, 0.3, 0.26, 0, 0, "wobble"), flying: face("shout", -0.02, 0.26, 0.2), plop: face("wobble", 0.7, 0.2, 0.4), jailed: face("sad", 0.36, 0.34, 0.5), sorry: face("sad", 0.2, 0.4, 0.62), rest: face("shout", 0.46, 0.36, 0.42, 0, 0, "oh"), cheer: face("shout", 0.3, 0, 0.56, 0, 0, "grin"),
};
/** The children in the group photo (photo.ts). */
export const SMILE: Partial<Record<BodyName, Face>> = { lamine: face("grin", 0.08, 0, 0.58, 1.2, 4), sprinkle: face("grin", 0.08, 0, 0.6, 1.2, 4) };
export function faceOf(body: BodyName, side: Side, act: Act, t: number, dur: number): Face {
  const own = enlisted.get(body)?.faces[side === "turned" ? "turned" : act]; if (own) return own;
  if (side === "turned" || act === "turned") return HERO_FACE.turned!;
  if (side === "hero") return HERO_FACE[act] ?? CROOK_FACE[act] ?? GLAD;
  if (act === "sorry" && t > dur * 0.7) return CROOK_FACE.cheer!;
  if (act === "rest" && dur - t < 0.65) return CROOK_FACE.stuck!;
  return CROOK_FACE[act] ?? KEEN;
}
