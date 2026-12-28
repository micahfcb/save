import type { BossId, WorldId } from "./names.ts";

/**
 * The one interface between the rules (src/sim), the picture (src/scene), the sound (src/audio)
 * and the screens (src/ui, src/game). Only types and tiny constants live here.
 *
 * Units: metres, seconds, radians. Right-handed, y up. The arena's middle is the origin and the ground is y = 0.
 * The jail stands at the far end (negative z) and its door faces the middle. The hero starts at positive z.
 * Heading 0 looks along -z, and it grows clockwise seen from above: direction = (sin h, 0, -cos h).
 * The rules run in fixed steps of STEP. The picture may run at any rate and never changes the rules.
 */
export const STEP = 1 / 60;
export const HERO_H = 1.6;
export const HOVER = 0.9;
/** Hits that a hero of the team can take: after the first he is in danger, the second turns him. */
export const HEARTS = 2;
export const MAX_HEROES = 44;
export const MAX_CROOKS = 34;

export type V3 = [number, number, number];
export type Tier = "low" | "mid" | "high";

export type { BossId, WorldId };

/** The layout of a world. Rules, picture and map read the same one. */
export type Solid = {
  id: string;
  /** Names the model, such as "house-tall". The picture decides how it looks. */
  look: string;
  pos: V3;
  /** Turn around y, as a heading. */
  turn: number;
  shape: { kind: "round"; r: number } | { kind: "box"; w: number; d: number };
  h: number;
  /** A thrown crook or a ball bounces off cleanly. These are visibly springy. */
  bouncy?: boolean;
};
/** Something in the world that can change, such as a lantern. */
export type Pose = { pos: V3; turn: number };
export type PropSpec = {
  id: string;
  /** "lantern": a kick lights it. "door": a kick flips it. "tab": Grab pulls it (button "grab", see GameState.prop). "pepper": a kick picks it. */
  kind: string;
  pos: V3;
  r: number;
  /** A wall that this thing moves. `off` and `on` are its two places, null where it lies flat and stops nobody. */
  solid?: { look: string; w: number; d: number; h: number; bouncy?: boolean; off: Pose | null; on: Pose | null };
  /** It begins as on. */
  start?: boolean;
};
export type WorldSpec = {
  id: WorldId;
  boss: BossId;
  radius: number;
  jail: { pos: V3; turn: number; w: number; d: number; h: number; doorW: number };
  solids: Solid[];
  props: PropSpec[];
  heroStart: V3;
  crookStarts: V3[];
  bossStart: V3;
  /** World 6: the partner waits on the other side, behind a crook with a lid and before the goal of the octopus. */
  across?: boolean;
  /** The photo of this world for the museum: where the camera stands, and where it looks. Only the test page of the picture reads it. */
  photo?: [V3, V3];
  /** World 7: the played hero draws a line of chalk. In the first wave the sneaks follow it, see GameState.trail. */
  trail?: boolean;
};

export type LevelSetup = {
  world: WorldId;
  /** 1 to 3. The same world comes back harder. */
  round: 1 | 2 | 3;
  seed: number;
  /** Pals who joined in earlier levels. At least 3. */
  pals: number;
  /** Losses in a row here. The rules help quietly. */
  losses: number;
  /** -1 gentler, 0 normal, 1 harder. */
  help: number;
  /** Start at this wave, or at the boss, after a loss. */
  from?: { wave: number; bossStage?: number };
  /** The very first level: hints show one control after the other. */
  first?: boolean;
  /**
   * The heroes who fly along, 2 to 5, the first two begin as the played one and the partner. Without it: Super Lamine and Super Sprinkle.
   * Free places up to five are filled with pals. With five heroes no pal follows: they all cheer at the edge.
   */
  team?: StarKind[];
  /** Bosses who joined before this level began, in the team or not. The boss of this level joins at its end only when he is not among them. */
  joined?: BossId[];
  /** How strong the power of a boss hero is: the rounds of his level that were won, 1 to 3. */
  power?: Partial<Record<BossId, number>>;
};

/** Move is relative to the camera: x right, y away from the camera, length 0 to 1. The rules find the edges of the buttons. */
export type Input = {
  move: [number, number];
  /** The attack button: kick, bomb or power, never anything else. */
  action: boolean;
  /** The grab button: lift, pull, and while somebody is carried hold to spin and let go to throw. */
  grab?: boolean;
  swap: boolean;
  /** A tap on a portrait: the unit of the team who should be played now. Only in the step of the tap. */
  pick?: number | null;
  /** Heading of the camera. */
  camera: number;
};

/** Heroes with a name: the two, and every boss who was beaten and joined. */
export type StarKind = "lamine" | "sprinkle" | BossId;
export type HeroKind = StarKind | "pal";
/** What the power of a boss hero has in the world now, for picture and sound. `kind` says whose. Documented in src/sim/powers/. */
export type PowerShot = { id: number; by: number; kind: BossId; act: string; pos: V3; vel: V3; heading: number; r: number; t: number; dur: number; /** Whom it holds or pulls. */ units?: number[]; /** Visible length of a growing path in metres, limited by walls. */ span?: number };
export type CrookKind = "sneak" | "shield" | "dasher" | "grabber";
export type Act =
  | "idle" | "move" | "kick" | "throwBomb" | "grab" | "carry" | "spin" | "toss" | "swapIn"
  | "catchAndSlam" | "cheer" | "squashed" | "turned"
  | "flee" | "hide" | "hunt" | "windup" | "lunge" | "flat" | "dizzy" | "stuck" | "carried" | "flying" | "bounce" | "plop"
  /** A crook with a lid whose arms are tired: until `t` reaches `dur` a kick from the front gets him too. */
  | "rest"
  | "jailed" | "sorry" | "boss";

export type Unit = {
  id: number;
  side: "hero" | "crook";
  kind: HeroKind | CrookKind;
  pos: V3;
  vel: V3;
  heading: number;
  act: Act;
  /** Seconds in this act, and its whole length (0 when open-ended). */
  t: number;
  dur: number;
  /** Unit that this one holds overhead, or that holds it. */
  carries?: number;
  carriedBy?: number;
  /** The team only: hits that are left, HEARTS when he is well. A hit takes one. With the last one he is turned, and whoever is freed is well again. */
  hearts?: number;
  /** In danger: he turns at the next hit. */
  cracked?: boolean;
  /** Fixed for a unit's life. Picks color, size and voice. */
  look: number;
  /** Pals only. At most 6 helpers fly with the hero and fight. The cheerers stand at the edge beside the jail, out of the lanes, and act "cheer" when somebody is jailed. */
  role?: "helper" | "cheerer";
};

export type Ball = { pos: V3; vel: V3; state: "ready" | "flying" | "returning"; /** 0 to 1 until it is ready. */ back: number };
export type Bomb = { id: number; pos: V3; vel: V3 };
export type Patch = { id: number; pos: V3; r: number; t: number; dur: number };

/** Where a carried crook would go now. */
export type Aim = {
  heading: number;
  /** 0 to 1. Below 1 he only plops down. */
  power: number;
  /** Corners of the path on the ground, from the hero on. */
  path: V3[];
  lock: "jail" | "bounce" | "partner" | null;
};

/** A danger that is announced. It hurts only after t reaches dur. */
export type Warning = { id: number; shape: { kind: "line"; to: V3; w: number } | { kind: "ring"; r: number }; pos: V3; t: number; dur: number };

export type Boss = {
  id: BossId;
  pos: V3;
  vel: V3;
  heading: number;
  /** 1 to 3. */
  stage: number;
  /** Named by each boss, such as "drift", "swoop", "boo", "inhale", "dizzy", "carried", "flying", "slip", "jailed". */
  act: string;
  t: number;
  dur: number;
  /** 1 full size. Small enough to carry near 0.3. */
  size: number;
  /** 0 a ball flies through, 1 a kick counts. */
  solid: number;
  /** Extra numbers and parts of one boss. Each boss file documents its own. */
  x: Record<string, number>;
  parts?: { id: string; pos: V3; heading: number; act: string; t: number; dur: number }[];
};

/** World 7: one dot of the yellow line of chalk on the floor. `t` its age, `dur` its whole life. */
export type TrailDot = NonNullable<Boss["parts"]>[number];

export type PropState = { id: string; /** Lantern: 0 dark, 1 lit. Door and tab: 0 the place `off`, 1 the place `on`, and between them for 0.25 s. Pepper: 1 ripe, 0 picked. */ on: number; /** Seconds left, 0 to 1. Pepper: how far the new one has grown. */ left: number; /** A wall of card in world 4: 1 a lump of cooled lava sticks in it, 2 it is burned and stops nothing. */ lava?: number; /** 0 to 1: the lump has just landed and glows, or it is dark and can be kicked. */ cool?: number };

export type Phase = "intro" | "wave" | "release" | "bossIntro" | "boss" | "won" | "lost";
/** `state.button` is the attack button ("kick", "bomb", "power", "none"), `state.grabs` the grab button ("grab", "toss", "none"). */
export type Button = "kick" | "bomb" | "power" | "grab" | "toss" | "none";
export type Hint = "move" | "kick" | "grab" | "spin" | "letGo" | "swap" | "rescue" | "lantern" | "lure" | "dodge"
  /** World 2: flip a door, kick the nose, make B run into a wall. World 3: pull a tab or a flag, kick into the mouth. */
  | "door" | "nose" | "wall" | "pull" | "tab" | "mouth" | string;

export type GameState = {
  setup: LevelSetup;
  phase: Phase;
  time: number;
  phaseT: number;
  wave: number;
  waves: number;
  units: Unit[];
  /**
   * Ids of the five who can be played: both heroes and three pals. Only they can be turned, and the level is lost when
   * all five wear a mask. Everybody else in the crowd is squashed flat for a moment and pops back.
   */
  team?: number[];
  /** The played hero, and who comes with swap (null when nobody can). */
  active: number;
  partner: number | null;
  ball: Ball;
  bombs: Bomb[];
  patches: Patch[];
  /** 0 to 1 until the next bomb. */
  bombBack: number;
  aim: Aim | null;
  button: Button;
  /** The crook that the attack would hit now. It is the nearest one, wherever the hero looks. */
  target: number | null;
  /** What the grab button does now, and whom or what it would take: a unit, the boss (-1 and below), or a tab. */
  grabs?: Button;
  grabTarget?: number | null;
  grabProp?: string | null;
  /** 0 to 1 until the played hero's power is ready again, and all powers in the world. */
  powerBack?: number;
  powers?: PowerShot[];
  /** The door that Kick would flip now, the lantern that it would light, or the tab that Grab would pull. `target` is null then. */
  prop?: string | null;
  warnings: Warning[];
  props: PropState[];
  boss: Boss | null;
  /** This boss has won here before: his entrance is only `rise`, without the show, and then the fight begins. Never at the ghost. */
  brief?: boolean;
  /** World 5: peppers in the air, at most 3, in the waves too. `id` is the plant that it came from, `pos` its middle. */
  peppers?: { id: string; pos: V3; heading: number }[];
  /** In the waves: the small things of the idea of this level (src/sim/levels/idea.ts), such as a chain to pull. `target` and `grabTarget` name them as -2 for `parts[0]`, -3 for `parts[1]` ... */
  idea?: { x: Record<string, number>; parts: NonNullable<Boss["parts"]> } | null;
  /**
   * World `storm`: the spark that one hero carries (`unit`, null nobody), and how much of it is left, 1 to 0. bulbs: `used`: it is needed now.
   * `lit`: it burns, `on` 0 to 1 the same, eased, and `t` seconds since that changed. plugs: `ready` 1, and it fills up again after it gave a spark.
   */
  spark?: { unit: number | null; left: number; /** Seconds that he has it, and that a whole one lasts. */ t: number; dur: number; /** The clock of the bulb on the wire. */ glide: number; bulbs: { id: string; pos: V3; used: boolean; lit: boolean; on: number; t: number }[]; plugs: { pos: V3; ready: number }[] };
  /** World 7, first wave of round 1: the line of chalk, oldest dot first, and the last one is the played hero. At the boss it is in `boss.parts` (id "line"). At most 24. */
  trail?: TrailDot[];
  jail: { inside: number; /** 0 shut, 1 open. */ door: number };
  /**
   * The end of a wave (phase "release", about 2 s): the last one is shut in, then all run out of the door together (act "move"), stand in rows and say sorry (act "sorry"), and join.
   * Nobody can be hurt, the stick does nothing, and a press of any button ends it. `at` is the middle of the rows on the ground,
   * `heading` is where they look, `w` is how wide they stand. null in every other phase.
   */
  sorry?: { at: V3; heading: number; w: number; t: number; dur: number; units: number[] } | null;
  /**
   * What turned the last hero, for the tip after a loss: "sack" (a grabber), "mask" (a turned hero), and from the bosses
   * "swoop", "boo" (ghost), "stamp", "ink", "charge", "whip" (word), "poke", "ball" (pitch), "lava", "rock" (robot), "bite", "spit", "pop" (sock), "suck" (vacuum). null while nobody was turned.
   */
  turnedBy?: string | null;
  /** Crooks still free in this wave. */
  left: number;
  score: { stars: number; tricks: number; turned: number; caught: number; /** Trick throws in a row. Each pays one star more than the last, up to 4. */ streak?: number };
  hint: Hint | null;
  /** The place in the world that the hint is about, when it is about one. */
  hintAt?: V3 | null;
  /** 0 to 1: the crooks dare more, because the player only hammers the button or is away. For a picture or a sound, such as giggling. */
  cheeky?: number;
  /** What happened in the last step. */
  events: GameEvent[];
};

export type GameEvent =
  /** `juggle`: nobody is in reach, so he keeps the ball and bounces it once on his foot (0.45 s, `ball.pos` goes up and down). The ball stays ready. */
  | { type: "kick"; unit: number } | { type: "juggle"; unit: number } | { type: "ballHit"; unit: number; pos: V3; row: number }
  | { type: "ballBlocked"; pos: V3; why: "shield" | "ghost" | "wall" } | { type: "ballBounce"; pos: V3 } | { type: "ballBack" }
  | { type: "bombThrown"; unit: number } | { type: "bombBurst"; pos: V3; caught: number }
  | { type: "dizzy"; unit: number; pos: V3 } | { type: "wokeUp"; unit: number }
  | { type: "grab"; unit: number; victim: number } | { type: "spinTurn"; turns: number } | { type: "lock"; on: Aim["lock"] }
  | { type: "toss"; unit: number; victim: number; route: "jail" | "bounce" | "partner" | "miss" | "weak" }
  | { type: "bounce"; pos: V3 } | { type: "partnerCatch"; unit: number; pos: V3 }
  | { type: "jailed"; pos: V3; route: "jail" | "bounce" | "partner"; boss: boolean; left: number; /** What it paid. */ stars?: number }
  | { type: "plop"; unit: number; pos: V3 }
  | { type: "swap"; from: number; to: number } | { type: "warn"; id: number }
  | { type: "lunge"; unit: number } | { type: "lungeMissed"; unit: number }
  | { type: "squashed"; unit: number; pos: V3 } | { type: "turned"; unit: number; pos: V3 } | { type: "rescued"; unit: number; pos: V3 }
  /** He is out of danger, because he put somebody in jail. */
  | { type: "heart"; unit: number; pos: V3; hearts: number }
  | { type: "sorry"; unit: number; pos: V3 } | { type: "joined"; unit: number; total: number }
  | { type: "wave"; wave: number } | { type: "waveDone"; wave: number }
  | { type: "propOn"; id: string; pos: V3 } | { type: "propOff"; id: string; pos: V3 }
  /** A kick at a pepper that could not reach the boss now. */
  | { type: "pepperSwing"; id: string; pos: V3 }
  | { type: "boss"; what: string; pos: V3; stage: number }
  /** `storm`. on: a hero has a spark now. lit: a bulb burns. pass: it jumped to the partner at a switch, `from` is where it was. spray: a kick has cost some of it. fizz: it is gone. dark: a bulb has gone out. */
  | { type: "spark"; what: "on" | "lit" | "pass" | "spray" | "fizz" | "dark"; pos: V3; from?: V3 }
  /** A button did nothing, and why: the ball or the bomb is away, nobody can swap in, or the hands are full. */
  | { type: "refused"; why: "ball" | "bomb" | "power" | "nobody" | "partner" | "hands" }
  /** A boss hero uses his power. `hits` counts whom it reached, when it lands (what "hit"). */
  | { type: "power"; unit: number; kind: BossId; what: "start" | "hit" | "end"; pos: V3; hits?: number }
  | { type: "won" } | { type: "lost" };

export type Game = { state: GameState; step(input: Input): void };
/** src/sim/index.ts */
export type CreateGame = (setup: LevelSetup) => Game;

export type MuseumView = { /** A place along the wall (src/worlds/slots.ts). */ selected: number; unlocked: number; /** For each level: can it be played. Without it, the first `unlocked` ones can. */ open?: boolean[]; stars: number[]; pals: number; /** The photos of the parties: first the one of the nine, then one for each room. null: there is none. */ photos?: readonly (string | null)[] };

/** src/scene/index.ts. Everything is loaded and compiled in prepare, nothing while playing. */
export type Scene = {
  resize(w: number, h: number, dpr: number): void;
  setTier(t: Tier): void;
  /** The museum: title and choosing an artwork. */
  showMuseum(v: MuseumView, mode: "title" | "gallery"): void;
  prepareMuseum(progress?: (p: number) => void): Promise<void>;
  prepareLevel(setup: LevelSetup, progress?: (p: number) => void): Promise<void>;
  /** Loads what prepareMuseum and prepareLevel left out because the first seconds do not need it: the boss, and other artworks. It may run during play. */
  later?(/** false: only for this level. The other artworks can wait until its boss. */ museum?: boolean): Promise<void>;
  /** The jump through the canvas, about 1.6 s. Resolves at its end. A tap skips it. */
  enter(): Promise<void>;
  skip(): void;
  /** Loads the heroes for the party of a room (from 0 on), whose ten pictures are won. It closes the level. */
  prepareEnding?(room: number, progress?: (p: number) => void, finale?: boolean): Promise<void>;
  /** The party of a room in the museum, about 11 s. `photo` gets the group photo in the moment of the flash: keep it, and give it to showMuseum. Resolves at the end. After the first second `skip` goes to the flash. */
  playEnding?(photo: (file: string) => void): Promise<void>;
  /** New pictures come on a paper plane, about 7 s. `places`: where they hang (src/worlds/slots.ts), the first one is in the middle. The view has to be there already. `on` is called when the number of them may be seen, and when the parcels open.
   * Resolves when everything is over. `skip` goes on to the next of these moments. */
  playNews?(places: number[], on: (what: "sign" | "open") => void): Promise<void>;
  /** The second of the plane and the seconds since the parcels opened, each below 0 when it is not so far, and the meters from picture to picture. */
  news?(): { t: number; age: number; space: number };
  /** Second of the ending, below 0 when it does not run. The times are in src/scene/museum/ending-times.ts. */
  ending?(): number;
  /** One frame. In a level `state` is given. `events` has everything since the last frame. alpha blends the last two steps. */
  frame(dt: number, state: GameState | null, events: GameEvent[], alpha: number): void;
  /** Heading of the camera, for Input. */
  camera(): number;
  /** Where the camera stands, so the interface knows who is hidden behind a wall. */
  eye?(): V3;
  /** Where a point is on the screen, in CSS pixels, and if it is in view. */
  project(p: V3): { x: number; y: number; seen: boolean };
  dispose(): void;
};
export type CreateScene = (canvas: HTMLCanvasElement, tier: Tier) => Scene;

/** A part of the picture with its own files: src/scene/cast, src/scene/fx, src/scene/bosses/<id>. The scene mounts it. */
export type ScenePart = {
  /** A THREE.Object3D. */
  root: unknown;
  prepare(setup: LevelSetup, world: WorldSpec, tier: Tier): Promise<void>;
  /** Brings large files that prepare() left out. prepare() has then drawn an empty shape with the same materials, so nothing is compiled in play. */
  late?(): Promise<void>;
  frame(dt: number, state: GameState, events: GameEvent[], alpha: number, time: number): void;
  clear(): void;
};

export type Volumes = { music: boolean; effects: boolean; voice: boolean };
export type UiSound = "tap" | "back" | "open" | "locked" | "star" | "enter" | "swipe";
/** src/audio/index.ts */
export type Audio = {
  unlock(): void;
  setVolumes(v: Volumes): void;
  place(where: "title" | "gallery" | WorldId | null): void;
  /** `camera` is Scene.camera(), so that left and right are right. */
  frame(dt: number, state: GameState | null, events: GameEvent[], camera?: number): void;
  /** `join` when a boss becomes a hero (2.3 s), `pick` when he is tapped for the team. `drop` is not used now: a tap never throws anybody out. */
  ui(s: UiSound | `${"join" | "pick" | "drop"}:${StarKind}`): void;
  pause(on: boolean): void;
  /** In every frame of the museum: `Scene.ending()`, and the room of the party. Below 0 it is silent, and at 0 it makes the voices of its heroes ready. */
  ending?(t: number, room: number): void;
  /** In every frame of the museum: `Scene.news()`, and how many new pictures there are. */
  news?(t: number, age: number, many: number, space: number): void;
};
export type CreateAudio = () => Audio;
