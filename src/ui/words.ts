/** All words of the game. At most four short words on a line, and never without a picture beside them. */
import type { News, Sign } from "./Story.tsx";
import type { BossId, Button, GameState, Hint, StarKind, WorldId } from "../contract.ts";
import { BOSS_SIGNS, ownHint, signsOf } from "./bosses/index.ts";

export const WORLD_NAMES: Record<WorldId, string> = {
  painting: "Ghost Town", comic: "Comic City", popup: "Pop-Up Park", tin: "Toy Box", felt: "Sock Land",
  mosaic: "Glass Sea", chalk: "Chalk Board", origami: "Paper Land", stitch: "Pixel Palace", crayon: "Crayon Wall",
  bathroom: "Bubble Bath",
  storm: "Zap City",
  space: "Star Room",
  bedroom: "Night Bedroom",
  songland: "Laca Land",
  snowglobe: "Snow Globe",
  racetrack: "Race Track",
  court: "Hoop Court",
  noodlebar: "Noodle Street",
  clockwork: "Clock Tower",
  building: "Big Dig",
  tapestry: "Banner Castle",
  mirrors: "Mirror Fair",
  lunchbox: "Lunch Box",
  stage: "Rock Stage",
  blocks: "Block Town",
  snowbowl: "Snow Bowl",
  pool: "Splash Pool",
  playground: "Swing Park",
  orbits: "Planet Park",
  bang: "The Big Bang",
};
export const BOSS_NAMES: Record<BossId, string> = {
  ghost: "The Ghost", word: "The Boss Word", pitch: "The Soccer Field", robot: "The Lava Robot", sock: "The Sock Monster",
  octopus: "The Octopus", vacuum: "The Vacuum", dragon: "The Paper Dragon", glitch: "The Glitch King", scribble: "The Scribble",
  plop: "King Plop",
  zap: "Zap",
  blackhole: "The Black Hole",
  spider: "The Robo Spider",
  lacabaca: "Lacabaca",
  gift: "The Grumpy Gift",
  turbo: "Turbo",
  hoop: "Hoopzilla",
  ramen: "Slurp",
  clock: "Tick Tock",
  digger: "Digger Dan",
  crest: "King Stripes",
  copycat: "The Copycat",
  nugget: "Sir Nugget",
  rocker: "Loud Larry",
  tower: "The Block Boss",
  cheese: "The Big Cheese",
  splash: "Captain Splash",
  swinger: "The Swing King",
  quasar: "Quasar",
  bigbang: "The Big Bang",
};

/** The names of the heroes: said when a card is tapped, and written under it. */
export const HERO_NAMES: Record<StarKind, string> = {
  lamine: "Super Lamine", sprinkle: "Super Sprinkle", ghost: "Ghost", word: "Boss Word", pitch: "Soccer Field", robot: "Lava Robot", sock: "Sock Monster",
  octopus: "Octopus", vacuum: "Vacuum", dragon: "Paper Dragon", glitch: "Glitch King", scribble: "Scribble",
  plop: "King Plop",
  zap: "Zap",
  blackhole: "Black Hole",
  spider: "Robo Spider",
  lacabaca: "Lacabaca",
  gift: "Grumpy Gift",
  turbo: "Turbo",
  hoop: "Hoopzilla",
  ramen: "Slurp",
  clock: "Tick Tock",
  digger: "Digger Dan",
  crest: "King Stripes",
  copycat: "Copycat",
  nugget: "Sir Nugget",
  rocker: "Loud Larry",
  tower: "Block Boss",
  cheese: "Big Cheese",
  splash: "Captain Splash",
  swinger: "Swing King",
  quasar: "Quasar",
  bigbang: "Big Bang",
};
/** Under the group photo at the end of the hall. */
export const EVERYBODY = "All together!";
/** Said when a level has come since the last visit. */
export const NEW_PICTURE = "A new picture!";
/** Said about the hero in the first place of the team. */
export const JOINS = "He joins your team!", ALL_JOIN = "They join your team!";

const HINTS: Record<string, string> = {
  move: "Drag to fly!", kick: "Kick the ball!", grab: "Grab him!", spin: "Hold to spin!", letGo: "Let go now!", swap: "Switch heroes!",
  rescue: "Touch your friend!", lantern: "Kick a lantern!", lure: "Stand in the light!", dodge: "Fly away!", jump: "Now jump!",
  door: "Flip the door!", nose: "Kick his nose!", wall: "Stand by a wall!", pull: "Pull it out!", mouth: "Kick in his mouth!", tab: "Pull the tab!",
  ring: "Pull the ring!", raise: "Pull a wall up!", lift: "Pull the stand up!", shelter: "Hide behind the stand!", cover: "Hide behind the wall!", lump: "Kick the dark lump!", pepper: "Kick the red pepper!", close: "Fly to the pepper!",
  candy: "Throw sprinkles at him!", thread: "Pull the red thread!", goal: "Hit the gong!",
  round: "Fly around the chalk!", nearly: "Nearly!", rub: "Run over the lines!", stick: "Throw sprinkles at him!",
};
type Level = Partial<Pick<GameState, "setup">>;
/** Only a ball will do: he sticks in sprinkles, his mouth is open, his own ball lies there, or a pepper has to fly. Then whoever holds the bomb has to switch. */
const needsBall = (s: Pick<GameState, "hint" | "boss"> & Level): boolean => !!ownHint(s, s.hint)?.ball || s.hint === "nose" || s.hint === "mouth" || s.hint === "lump" || s.hint === "pepper" || ((s.hint === "kick" || s.hint === "rescue") && s.boss?.act === "stuck") || (s.hint === "kick" && s.boss?.id === "pitch");
export const POWER_LINE = "Use your power!", /** The first time that there are more heroes than the switch button shows. */ PICK_LINE = "Tap a hero!";
/** What to ask for now. */
export const hintNow = (s: Pick<GameState, "hint" | "button" | "boss" | "partner"> & Level): Hint | null => (s.button === "bomb" && s.partner !== null && needsBall(s) ? "swap" : s.hint);
/** The same hint has other words in the tin town: there it is a ring, and against the robot the wall is what counts. The sock has a thread and no flag. Whoever is the bait in the light has done right, so he is not sent away. */
export const hintKey = (hint: Hint, s: Pick<GameState, "phase" | "setup"> & { boss?: GameState["boss"] }): string => (hint === "dodge" && s.boss?.id === "ghost" && s.boss.x.lured && (s.boss.act === "aim" || s.boss.act === "swoop") ? "jump" : hint === "tab" && s.setup.world === "tin" ? (s.phase === "boss" ? "raise" : "ring") : hint === "pull" && s.setup.world === "felt" ? "thread" : hint);
export const hintLine = (hint: Hint, button: Button): string | null => (hint === "kick" && button === "bomb" ? "Throw the bomb!" : hint === "kick" && button === "power" ? POWER_LINE : HINTS[hint] ?? null);

/** What the player did, and the hints that it answers. Their line has nothing more to say then. */
const ANSWERS: Record<string, string[]> = { kick: ["kick", "lantern", "nose", "mouth"], bombThrown: ["kick"], grab: ["grab"], propOn: ["door", "tab", "ring", "raise", "lift", "lantern"], propOff: ["door", "tab", "ring", "pepper", "close"], stick: ["cover", "shelter"], back: ["lump"], taste: ["pepper", "close"], yum: ["candy"], thread: ["thread"], pull: ["pull", "tab"], gulp: ["mouth"], bong: ["goal"], nearly: ["round"], tight: ["round"], rub: ["rub"], glue: ["stick"], swap: ["swap"], rescued: ["rescue"], toss: ["spin", "letGo"] };
export const answered = (what: string, s?: Level): string[] => what === "power" ? [POWER_LINE] : [...Object.values((s && signsOf(s)?.hints) ?? {}).filter((h) => h.done?.includes(what)).map((h) => h.line), ...oldAnswers(what)];
const oldAnswers = (what: string): string[] => (ANSWERS[what] ?? []).map((h) => hintLine(h as Hint, what === "bombThrown" ? "bomb" : "kick")!);

export type Tip = { pic: string; line: string; /** A small story instead of the picture. */ sign?: Sign | (string & {}); /** The sign is in the art of this boss. */ boss?: BossId };
const LAMP: Tip = { pic: "lantern-lit", line: "Kick a lantern first!", sign: "lamp" }, BAIT: Tip = { pic: "lantern-lit", line: "Stand in the light!", sign: "bait" }, AWAY: Tip = { pic: "marker", line: "Leave the red ground!", sign: "away" }, BOMB: Tip = { pic: "bomb", line: "Bombs make them stick!" };
const NOSE: Tip = { pic: "nose", line: "Kick his nose!", sign: "nose" }, WALL: Tip = { pic: "letter-b", line: "Stand by a wall!", sign: "wall" };
const PULL: Tip = { pic: "flag", line: "Pull the flag out!", sign: "pull" }, BACK: Tip = { pic: "ball", line: "Kick the ball back!", sign: "back" };
const HIDE: Tip = { pic: "card", line: "Hide behind the wall!", sign: "cover" }, LUMP: Tip = { pic: "lump", line: "Kick the dark lump!", sign: "lump" };
const SHELTER: Tip = { pic: "stand", line: HINTS.shelter, sign: "shelter" };
const FEED: Tip = { pic: "pepper", line: "Kick him a pepper!", sign: "pepper" }, HOLE: Tip = { pic: "hole", line: "Leave the shaking hole!", sign: "hole" };
/** Two holes shake, and a ball of yarn lies at the one where he comes out. */
const YARN: Tip = { pic: "yarn", line: "Watch the yarn ball!", sign: "yarn" };
/** The first time that a hero of the team is hit. */
export const DANGER_LINE = "Careful! One more hit!";
/** After each letter in jail, also one that it did not keep: who comes next, by how many are in. */
export const NEXT_LETTER = ["B goes first!", "O is next!", "S is next!", "One more S!"];
/** The words of the film about the goalie, and of the tip after it. */
export const TRICK_LINE = "Switch, then shoot!";
const TRICK: Tip = { pic: "gong", line: TRICK_LINE, sign: "trick" };
/** The words of both films in the chalk world. */
export const ROUND_LINE = HINTS.round;
const ROUND: Tip = { pic: "chalk-stick", line: ROUND_LINE, sign: "round" };
const RUB: Tip = { pic: "doodle", line: "Run over the lines!", sign: "rub" };
/** What to try after each kind of defeat, by what turned the last hero. The next loss of the same kind shows the next one. */
const TIPS: Record<string, Tip[]> = {
  sack: [{ pic: "crook-grabber", line: "Dodge the big sack!" }, BOMB],
  mask: [{ pic: "lamine-turned", line: "Touch friends to help!" }],
  swoop: [LAMP, BAIT, AWAY], boo: [LAMP, AWAY],
  stamp: [AWAY, NOSE], ink: [NOSE, AWAY], charge: [WALL, AWAY], whip: [AWAY, WALL],
  poke: [AWAY, PULL], ball: [BACK, AWAY],
  lava: [HIDE, LUMP], rock: [AWAY, HIDE],
  bite: [AWAY, FEED], spit: [AWAY, FEED], pop: [HOLE, FEED],
  slap: [AWAY, TRICK], throw: [AWAY, TRICK],
  suck: [AWAY, ROUND], flop: [RUB, AWAY],
};
/** What is new in the later rounds of a boss: from which stage on, and what turned the hero who did not know it. `film`: it has a film of its own. */
export type Fresh = Tip & { sign: Sign; stage: number; by: string; film?: "candy" | "thread" };
export const NEWS: Record<News, Fresh> = {
  "ghost-2": { pic: "ghost-1", line: "He swoops two times!", sign: "ghost-2", stage: 2, by: "swoop" },
  "ghost-3": { pic: "lantern", line: "Boo! Lights go out!", sign: "ghost-3", stage: 2, by: "boo" },
  "word-2": { pic: "letter-b", line: "He stamps two times!", sign: "word-2", stage: 3, by: "stamp" },
  "word-3": { pic: "door", line: "His stamp flips doors!", sign: "word-3", stage: 1, by: "stamp" },
  "pitch-2": { pic: "ball", line: "Watch for big balls!", sign: "pitch-2", stage: 1, by: "ball" },
  "pitch-3": { pic: "stand", line: "Flags knock stands down!", sign: "pitch-3", stage: 1, by: "poke" },
  "robot-2": { pic: "lava", line: "Look up! Hot rocks!", sign: "robot-2", stage: 1, by: "rock" },
  "robot-3": { pic: "lava", line: "Two shots! Switch walls!", sign: "robot-3", stage: 1, by: "lava" },
  "sock-2": { pic: "candy", line: "Throw sprinkles at him!", sign: "candy", stage: 1, by: "bite spit", film: "candy" },
  "sock-3": { pic: "thread", line: "Pull the red thread!", sign: "thread", stage: 1, by: "bite spit", film: "thread" },
};
/** Null as long as the boss does nothing that he did not do in the round before. */
export const newsOf = (s: Pick<GameState, "setup" | "boss">): Fresh | null => { const n = s.boss ? NEWS[`${s.boss.id}-${s.setup.round}` as News] : undefined; return n && s.boss!.stage >= n.stage ? n : null; };
/** Whoever has never rung the gong of the goalie has not found out how it goes. Only a slap has a nearer lesson. */
const goalie = (by: string, s?: Pick<GameState, "setup" | "boss">): Tip[] | null => (s?.boss?.id !== "octopus" ? null : by !== "slap" && s.boss.stage === 1 && !s.boss.x?.hits ? [TRICK, AWAY] : by === "slap" || by === "throw" || by === "ink" ? [AWAY, TRICK] : null);
/** Nobody but the wind of the vacuum is as near a lesson as the way round the stick, as long as his plug was never out. */
const cleaner = (by: string, s?: Pick<GameState, "setup" | "boss">): Tip[] | null => (s?.boss?.id === "vacuum" && by !== "suck" && s.boss.stage === 1 ? [ROUND, ...(TIPS[by] ?? [AWAY])] : null);
/** From his second stage on a flag of the Pitch only holds in a stand, so to walk away is not enough any more. */
const pitch = (by: string, s?: Pick<GameState, "setup" | "boss">): Tip[] | null => (s?.boss?.id === "pitch" && by === "poke" && s.boss.stage > 1 ? [SHELTER, AWAY, PULL] : null);
/** A danger without a tip of its own is one to walk away from. Without a known cause the tip is one that is always true. */
export const tipFor = (by: string | null | undefined, times: number, s?: Pick<GameState, "setup" | "boss">): Tip => { const own = by && s?.boss ? BOSS_SIGNS[s.boss.id]?.tips?.[by] : undefined; if (own?.length) { const tip = own[Math.max(0, times) % own.length]; return { ...tip, boss: s!.boss!.id }; } const n = s && newsOf(s), old = by ? [...(by === "pop" && s?.boss?.stage === 3 && s.setup.round > 1 ? [YARN] : []), ...(pitch(by, s) ?? goalie(by, s) ?? cleaner(by, s) ?? TIPS[by] ?? [AWAY])] : [BOMB], all = n && by && n.by.split(" ").includes(by) ? [n, ...old] : old; return all[Math.max(0, times) % all.length]; };
export const ALL_TIPS: Tip[] = [...new Set([...Object.values(TIPS).flat(), ...Object.values(NEWS), ...Object.values(BOSS_SIGNS).flatMap((x) => Object.values(x.tips ?? {}).flat()), AWAY, BOMB, YARN, SHELTER])];
