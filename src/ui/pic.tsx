/** Pictures of the interface. All are photographs of clay: src `art/ui`, and portraits of the real models in `pictures/cast`. */
import { useSyncExternalStore, type CSSProperties } from "react";
import type { BossId, WorldId } from "../contract.ts";
import { asset } from "../asset.ts";
import { WORLDS } from "../worlds/index.ts";
import { BOSS_SIGNS } from "./bosses/index.ts";

/** Pieces that exist only in one of the two folders. A name of the cast falls back to the piece of the workshop. */
const CAST: Record<string, string> = {
  ball: "ball", bomb: "bomb", hand: "hand-open", jail: "jail",
  lamine: "ball", sprinkle: "bomb", "pal-1": "cape", "pal-2": "cape", "pal-3": "cape", "pal-4": "cape",
  "crook-sneak": "hood-free", "crook-shield": "hood-free", "crook-dasher": "hood-free", "crook-grabber": "hood-free",
  "lamine-turned": "hood-free", "sprinkle-turned": "hood-free", "pal-turned": "hood-free",
  ...Object.fromEntries(Object.values(WORLDS).map((w) => w.boss).flatMap((boss) => ["1", "2", "3", "dizzy"].map((m) => [`${boss}-${m}`, `ghost-${m}`]))),
  "octopus-left": "ghost-1", "octopus-right": "ghost-1", "vacuum-left": "ghost-1", "vacuum-right": "ghost-1",
};
/** A hero with a name has two portraits: his face, and the one with the mask. Until those of a boss hero are there, he shows the face he had as a boss. */
export const portrait = (who: string, turned = false): string => (who === "lamine" || who === "sprinkle" || who.startsWith("pal") ? (turned ? `${who.startsWith("pal") ? "pal" : who}-turned` : who) : `hero-${who}${turned ? "-turned" : ""}`);
/** What his attack button shows: his own move. */
const POWER: Record<string, string> = { lamine: "ball", sprinkle: "bomb", ghost: "boo", word: "roll-b", pitch: "balls", robot: "splat", sock: "gobble", octopus: "fist", vacuum: "nozzle", dragon: "blower", scribble: "crayon-loop" };
export const powerPic = (who: string): string => POWER[who] ?? BOSS_SIGNS[who as BossId]?.power ?? "star-on";
/** All pictures of a team, for the level and for the page where it is chosen. */
export const teamPictures = (team: string[]): string[] => team.flatMap((k) => [portrait(k), portrait(k, true), powerPic(k)]);
/** The same, and what the films of their powers need. */
export const filmPictures = (team: string[]): string[] => [...teamPictures(team), "card", "candy", ...team.flatMap((k) => BOSS_SIGNS[k as BossId]?.powerFilm ?? [])];
/** The four faces of a boss: his three stages, and dizzy. */
export const facesOf = (boss: string): string[] => ["1", "2", "3", "dizzy"].map((m) => `${boss}-${m}`);
const missing = new Set<string>(), HERO = /^hero-([a-z]+?)(-turned)?$/;
const piece = (name: string) => asset(`pictures/ui/${name}.webp`);
const known = (name: string) => name in CAST || HERO.test(name);
export const src = (name: string): string => { const h = HERO.exec(name); return h ? (missing.has(name) ? src(`${h[1]}-${h[2] ? "dizzy" : "1"}`) : asset(`pictures/cast/${name}.webp`)) : (name in CAST && !missing.has(name) ? asset(`pictures/cast/${name}.webp`) : piece(CAST[name] ?? name)); };

/** A portrait that is not there yet is replaced by its stand-in, and nobody asks for it again. */
export function onLost(name: string, img: HTMLImageElement): void {
  if (!known(name)) return;
  missing.add(name); const next = src(name); if (img.getAttribute("src") !== next) img.src = next;
}
export function Pic({ name, className, style, now }: { name: string; /** Shows at once, also a picture of a world that is not open. For pages that have loaded it. */ now?: boolean; className?: string; style?: CSSProperties }) {
  const here = useSyncExternalStore(listen, () => now || (LATE.has(name) ? open : !(name in ONLY) || ONLY[name].some((w) => worlds.has(w))));
  return <img src={here ? src(name) : undefined} className={className} style={style} alt="" draggable={false} decoding="sync" onError={(e) => onLost(name, e.currentTarget)} />;
}

/** Decoding may wait for the next drawn frame, and a covered tab draws none. So nobody waits longer than this for it, in milliseconds. */
const DECODE = 400;
/** Downloads and decodes pictures before they are needed, so nothing pops in during play. It always ends, also without a picture. */
export function preload(names: string[]): Promise<unknown> {
  return Promise.all(names.map((n) => new Promise<void>((done) => {
    const img = new Image(); kept.push(img);
    img.onload = () => { setTimeout(done, DECODE); img.decode().then(() => done(), () => done()); };
    img.onerror = () => { if (known(n) && !missing.has(n)) { missing.add(n); img.src = src(n); } else done(); };
    img.src = src(n);
  })));
}
const kept: HTMLImageElement[] = [];

export const MENU = ["go-play", "b-pause", "b-settings", "plate"];
export const PLAY = ["ball", "bomb", "hand", "lamine", "sprinkle", "crook-sneak", "pal-1", "pal-2", "pal-3", "pal-4", "bed", "bed-gold", "beads-on", "beads-off", "stick-base", "stick-knob", "pointer", "marker", "hand-point", "hood-free", "energy"];
/** A first play begins without these. They come during wave 1, or at once when a page needs them. Everybody else has them from the start. */
const LATE = new Set(["jail", "energy-low", "alert", "crook-shield", "beads-lock", "hood-in", "pal-turned", "lamine-turned", "sprinkle-turned", "crook-dasher", "crook-grabber", ...facesOf("ghost"), "lantern", "lantern-lit",
  "go-again", "go-next", "b-back", "b-left", "b-right", "b-again", "b-gallery", "b-lock", "b-erase", "shelf", "star-on", "star-off", "cape"]);
/** Pictures of one world. Nobody loads them before that world is played. */
const OF_WORLD: Partial<Record<WorldId, string[]>> = { comic: ["letter-b", "letter-o", "letter-s", "nose", "peg", "door", "door-post"], popup: ["flag", "stand", "tab", "field", "pitch-1", "pitch-dizzy"], tin: ["card", "can-ring", "lava", "lump", "robot-1", "robot-dizzy"], felt: ["pepper", "hole", "sock-1", "sock-2", "sock-dizzy", "candy", "thread", "tie", "yarn"], mosaic: ["gong", "gloves", "goal", "halo", "octopus-1", "octopus-2", "octopus-left", "octopus-dizzy"], crayon: ["doodle", ...facesOf("scribble")], origami: ["paper-wing", "candy"], chalk: ["chalk-stick", "chalk-plug", "vacuum-1", "vacuum-left", "vacuum-right", "vacuum-dizzy"] };
const ONLY: Record<string, string[]> = {};
for (const [w, all] of Object.entries(OF_WORLD)) for (const n of all) (ONLY[n] ??= []).push(w);
export const picturesOf = (world: WorldId): string[] => OF_WORLD[world] ?? BOSS_SIGNS[WORLDS[world]?.boss as BossId]?.pictures ?? [];
const worlds = new Set<string>();
/** After their preload the pictures of a world may show. */
export function showWorld(world: WorldId): void { if (!worlds.has(world)) { worlds.add(world); for (const f of waiting) f(); } }
let open = false;
const waiting = new Set<() => void>(), listen = (f: () => void) => { waiting.add(f); return () => { waiting.delete(f); }; };
/** From now on every picture shows. `calmly`: first when all of them are here, so that nothing pops in. */
export async function showLate(calmly: boolean): Promise<void> {
  const all = open ? null : preload([...LATE]);
  if (calmly) await all;
  if (!open) { open = true; for (const f of waiting) f(); }
}
