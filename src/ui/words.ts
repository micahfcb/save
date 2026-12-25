/** All words of the game. At most four short words on a line, and never without a picture beside them. */
import type { Sign } from "./Story.tsx";
import type { BossId, Button, GameState, Hint, WorldId } from "../contract.ts";

export const WORLD_NAMES: Record<WorldId, string> = {
  painting: "Ghost Town", comic: "Comic City", popup: "Pop-Up Park", tin: "Toy Box", felt: "Sock Land",
  mosaic: "Glass Sea", chalk: "Chalk Board", origami: "Paper Land", stitch: "Pixel Palace", crayon: "Crayon Wall",
};
export const BOSS_NAMES: Record<BossId, string> = {
  ghost: "The Ghost", word: "The Boss Word", pitch: "The Soccer Field", robot: "The Lava Robot", sock: "The Sock Monster",
  octopus: "The Octopus", vacuum: "The Vacuum", dragon: "The Paper Dragon", glitch: "The Glitch King", scribble: "The Scribble",
};

const HINTS: Record<string, string> = {
  move: "Drag to fly!", kick: "Kick the ball!", grab: "Grab him!", spin: "Hold to spin!", letGo: "Let go now!", swap: "Switch heroes!",
  rescue: "Touch your friend!", lantern: "Kick a lantern!", lure: "Stay near the light!", dodge: "Fly away!",
  door: "Flip the door!", nose: "Kick his nose!", wall: "Stand by a wall!", pull: "Pull it out!", mouth: "Kick in his mouth!", tab: "Pull the tab!",
};
/** Only a ball will do: he sticks in sprinkles, his mouth is open, or his own ball lies there. Then whoever holds the bomb has to switch. */
const needsBall = (s: Pick<GameState, "hint" | "boss">): boolean => s.hint === "mouth" || ((s.hint === "kick" || s.hint === "rescue") && s.boss?.act === "stuck") || (s.hint === "kick" && s.boss?.id === "pitch");
/** What to ask for now. */
export const hintNow = (s: Pick<GameState, "hint" | "button" | "boss" | "partner">): Hint | null => (s.button === "bomb" && s.partner !== null && needsBall(s) ? "swap" : s.hint);
export const hintLine = (hint: Hint, button: Button): string | null => (hint === "kick" && button === "bomb" ? "Throw the bomb!" : HINTS[hint] ?? null);

/** What the player did, and the hints that it answers. Their line has nothing more to say then. */
const ANSWERS: Record<string, string[]> = { kick: ["kick", "lantern", "nose", "mouth"], bombThrown: ["kick"], grab: ["grab"], propOn: ["door", "tab", "lantern"], propOff: ["door", "tab"], pull: ["pull", "tab"], gulp: ["mouth"], swap: ["swap"], rescued: ["rescue"], toss: ["spin", "letGo"] };
export const answered = (what: string): string[] => (ANSWERS[what] ?? []).map((h) => hintLine(h as Hint, what === "bombThrown" ? "bomb" : "kick")!);

export type Tip = { pic: string; line: string; /** A small story instead of the picture. */ sign?: Sign };
const LAMP: Tip = { pic: "lantern-lit", line: "Kick a lantern first!", sign: "lamp" }, AWAY: Tip = { pic: "marker", line: "Leave the red ground!", sign: "away" }, BOMB: Tip = { pic: "bomb", line: "Bombs make them stick!" };
const NOSE: Tip = { pic: "nose", line: "Kick his nose!", sign: "nose" }, WALL: Tip = { pic: "letter-b", line: "Stand by a wall!", sign: "wall" };
const PULL: Tip = { pic: "flag", line: "Pull the flag out!", sign: "pull" }, BACK: Tip = { pic: "ball", line: "Kick the ball back!", sign: "back" };
/** What to try after each kind of defeat, by what turned the last hero. The next loss of the same kind shows the next one. */
const TIPS: Record<string, Tip[]> = {
  sack: [{ pic: "crook-grabber", line: "Dodge the big sack!" }, BOMB],
  mask: [{ pic: "lamine-turned", line: "Touch friends to help!" }],
  swoop: [LAMP, AWAY], boo: [LAMP, AWAY],
  stamp: [AWAY, NOSE], ink: [NOSE, AWAY], charge: [WALL, AWAY], whip: [AWAY, WALL],
  poke: [AWAY, PULL], ball: [BACK, AWAY],
};
/** A danger without a tip of its own is one to walk away from. Without a known cause the tip is one that is always true. */
export const tipFor = (by: string | null | undefined, times: number): Tip => { const all = by ? TIPS[by] ?? [AWAY] : [BOMB]; return all[Math.max(0, times) % all.length]; };
export const ALL_TIPS: Tip[] = [...new Set([...Object.values(TIPS).flat(), AWAY, BOMB])];
