/** Pictures of the interface. All are photographs of clay: src `art/ui`, and portraits of the real models in `pictures/cast`. */
import { useSyncExternalStore, type CSSProperties } from "react";
import type { WorldId } from "../contract.ts";
import { asset } from "../asset.ts";

/** Pieces that exist only in one of the two folders. A name of the cast falls back to the piece of the workshop. */
const CAST: Record<string, string> = {
  ball: "ball", bomb: "bomb", hand: "hand-open", jail: "jail",
  lamine: "ball", sprinkle: "bomb", "pal-1": "cape", "pal-2": "cape", "pal-3": "cape", "pal-4": "cape",
  "crook-sneak": "hood-free", "crook-shield": "hood-free", "crook-dasher": "hood-free", "crook-grabber": "hood-free",
  "lamine-turned": "hood-free", "sprinkle-turned": "hood-free", "pal-turned": "hood-free",
  ...Object.fromEntries(["ghost", "word", "pitch", "robot", "sock", "octopus"].flatMap((boss) => ["1", "2", "3", "dizzy"].map((m) => [`${boss}-${m}`, `ghost-${m}`]))),
  "octopus-left": "ghost-1", "octopus-right": "ghost-1",
};
/** The four faces of a boss: his three stages, and dizzy. */
export const facesOf = (boss: string): string[] => ["1", "2", "3", "dizzy"].map((m) => `${boss}-${m}`);
const missing = new Set<string>();
const piece = (name: string) => asset(`pictures/ui/${name}.webp`);
export const src = (name: string): string => (name in CAST && !missing.has(name) ? asset(`pictures/cast/${name}.webp`) : piece(CAST[name] ?? name));

/** A portrait that is not there yet is replaced by its stand-in, and nobody asks for it again. */
export function onLost(name: string, img: HTMLImageElement): void {
  if (!(name in CAST) || missing.has(name)) return;
  missing.add(name); img.src = src(name);
}
export function Pic({ name, className, style }: { name: string; className?: string; style?: CSSProperties }) {
  const here = useSyncExternalStore(listen, () => (LATE.has(name) ? open : !(name in ONLY) || worlds.has(ONLY[name])));
  return <img src={here ? src(name) : undefined} className={className} style={style} alt="" draggable={false} decoding="sync" onError={(e) => onLost(name, e.currentTarget)} />;
}

/** Decoding may wait for the next drawn frame, and a covered tab draws none. So nobody waits longer than this for it, in milliseconds. */
const DECODE = 400;
/** Downloads and decodes pictures before they are needed, so nothing pops in during play. It always ends, also without a picture. */
export function preload(names: string[]): Promise<unknown> {
  return Promise.all(names.map((n) => new Promise<void>((done) => {
    const img = new Image(); kept.push(img);
    img.onload = () => { setTimeout(done, DECODE); img.decode().then(() => done(), () => done()); };
    img.onerror = () => { if (n in CAST && !missing.has(n)) { missing.add(n); img.src = src(n); } else done(); };
    img.src = src(n);
  })));
}
const kept: HTMLImageElement[] = [];

export const MENU = ["go-play", "b-pause", "b-settings", "plate"];
export const PLAY = ["ball", "bomb", "hand", "lamine", "sprinkle", "crook-sneak", "pal-1", "pal-2", "pal-3", "pal-4", "bed", "bed-gold", "beads-on", "beads-off", "stick-base", "stick-knob", "pointer", "marker", "hand-point", "hood-free"];
/** A first play begins without these. They come during wave 1, or at once when a page needs them. Everybody else has them from the start. */
const LATE = new Set(["jail", "crook-shield", "beads-lock", "hood-in", "pal-turned", "lamine-turned", "sprinkle-turned", "crook-dasher", "crook-grabber", ...facesOf("ghost"), "lantern", "lantern-lit",
  "go-again", "go-next", "b-back", "b-left", "b-right", "b-again", "b-gallery", "b-lock", "b-erase", "shelf", "star-on", "star-off", "cape"]);
/** Pictures of one world. Nobody loads them before that world is played. */
const OF_WORLD: Partial<Record<WorldId, string[]>> = { comic: ["letter-b", "letter-o", "letter-s", "nose", "peg", "door", "door-post"], popup: ["flag", "stand", "tab", "field", "pitch-1", "pitch-dizzy"], tin: ["card", "can-ring", "lava", "lump", "robot-1", "robot-dizzy"], felt: ["pepper", "hole", "sock-1", "sock-2", "sock-dizzy", "candy", "thread", "tie", "yarn"], mosaic: ["gong", "gloves", "goal", "halo", "octopus-1", "octopus-2", "octopus-left", "octopus-dizzy"] };
const ONLY: Record<string, string> = Object.fromEntries(Object.entries(OF_WORLD).flatMap(([w, all]) => all.map((n) => [n, w])));
export const picturesOf = (world: WorldId): string[] => OF_WORLD[world] ?? [];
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
