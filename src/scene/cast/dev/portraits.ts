/** Pictures of the cast for the interface: head and shoulders, clear background, light from the upper left. Run again after every change of a model. */
import { Color, Vector3 } from "three";
import type { Act, Unit } from "../../../contract.ts";
import { WORLDS } from "../../../worlds/index.ts";
import { createGhost } from "../../bosses/ghost.ts";
import { Bits, type Shape } from "../../fx/bits.ts";
import { createHome } from "../../home/index.ts";
import { loadHome } from "../../home/models.ts";
import { look } from "../../kit.ts";
import { BODY, bodyOf } from "../looks.ts";
import { aim, fresh, runTo, send, shoot, space, state, tick, unit } from "./stage.ts";

const SIZE = 256, BIG = SIZE * 3;
type Shot = { side: Unit["side"]; kind: Unit["kind"]; look: number; act: Act; t: number; dur?: number; turn?: number; /** Middle of the picture and its height, as shares of the figure. */ mid: number; high: number; before?: number };
const SHOTS: Record<string, Shot> = {
  lamine: { side: "hero", kind: "lamine", look: 0, act: "idle", t: 0.4, mid: 0.83, high: 0.5 }, sprinkle: { side: "hero", kind: "sprinkle", look: 0, act: "idle", t: 0.4, mid: 0.8, high: 0.58 },
  "pal-1": { side: "hero", kind: "pal", look: 0, act: "idle", t: 0.5, mid: 0.75, high: 0.74 }, "pal-2": { side: "hero", kind: "pal", look: 1, act: "idle", t: 0.5, mid: 0.62, high: 0.95 }, "pal-3": { side: "hero", kind: "pal", look: 2, act: "idle", t: 0.5, mid: 0.64, high: 0.95 }, "pal-4": { side: "hero", kind: "pal", look: 3, act: "idle", t: 0.5, mid: 0.7, high: 0.66 },
  "crook-sneak": { side: "crook", kind: "sneak", look: 0, act: "hunt", t: 0.5, mid: 0.74, high: 0.76 }, "crook-shield": { side: "crook", kind: "shield", look: 1, act: "idle", t: 0.4, mid: 0.6, high: 1.02 }, "crook-dasher": { side: "crook", kind: "dasher", look: 2, act: "hunt", t: 0.5, mid: 0.62, high: 1 }, "crook-grabber": { side: "crook", kind: "grabber", look: 0, act: "hunt", t: 0.5, mid: 0.7, high: 0.68 },
  "hero-ghost": { side: "hero", kind: "ghost", look: 0, act: "idle", t: 0.4, mid: 0.8, high: 0.84 }, "hero-ghost-turned": { side: "hero", kind: "ghost", look: 0, act: "turned", t: 0.6, mid: 0.76, high: 0.86 },
  "hero-sock": { side: "hero", kind: "sock", look: 0, act: "idle", t: 0.4, mid: 0.7, high: 0.82 }, "hero-sock-turned": { side: "hero", kind: "sock", look: 0, act: "turned", t: 0.6, mid: 0.68, high: 0.84 },
  "lamine-turned": { side: "hero", kind: "lamine", look: 0, act: "turned", t: 0.6, mid: 0.72, high: 0.56 }, "sprinkle-turned": { side: "hero", kind: "sprinkle", look: 0, act: "turned", t: 0.6, mid: 0.7, high: 0.64 }, "pal-turned": { side: "hero", kind: "pal", look: 0, act: "turned", t: 0.6, mid: 0.72, high: 0.7 },
};
/** Act, stage and seconds of the four faces of the ghost. */
const GHOSTS: Record<string, [string, number, number]> = { "ghost-1": ["show", 1, 0.2], "ghost-2": ["aim", 2, 0.12], "ghost-3": ["boo", 3, 0.16], "ghost-dizzy": ["dizzy", 1, 0.32] };
/** Turn, lean, tip and size of the small things, and how high their middle is. */
const THINGS: { name: string; shape: Shape; clay: "own" | "gold"; yaw: number; lean: number; tip: number; size: number; mid: number }[] = [
  { name: "ball", shape: "ball", clay: "own", yaw: 0.5, lean: 0.3, tip: 0.2, size: 2.15, mid: 0 }, { name: "bomb", shape: "bomb", clay: "own", yaw: 0.4, lean: 0.2, tip: -0.15, size: 2, mid: 0.06 },
  { name: "star", shape: "star", clay: "gold", yaw: 0.25, lean: 0, tip: 0.12, size: 0.92, mid: 0 }, { name: "hand", shape: "hand", clay: "own", yaw: 0.2, lean: 0, tip: 0.12, size: 1.5, mid: 0 },
];
/** Studio light: no haze, no dark corners, key from the upper left of the camera. */
export function studio(): () => void {
  const key = look.uKey.value.clone(), color = look.uKeyColor.value.clone(), up = look.uFillUp.value.clone(), grade = look.uGrade.value.clone(), front = look.uFront.value.clone(), down = look.uFillDown.value.clone();
  look.uKey.value.copy(new Vector3(-0.62, 0.62, 0.55).normalize()); look.uKeyColor.value.copy(new Color(1.42, 1.3, 1.14)); look.uFillUp.value.set(0.42, 0.46, 0.62); look.uFillDown.value.set(0.34, 0.28, 0.36); look.uFront.value.set(0.3, 0.3, 0.34); look.uGrade.value.set(1.1, 1.05, 0, 1);
  return () => { look.uKey.value.copy(key); look.uKeyColor.value.copy(color); look.uFillUp.value.copy(up); look.uGrade.value.copy(grade); look.uFront.value.copy(front); look.uFillDown.value.copy(down); };
}
/** Draws large and makes it small in one good step, so that edges are clean. */
export async function keep(name: string): Promise<string> {
  const from = shoot(BIG, BIG, true), c = document.createElement("canvas"); c.width = c.height = SIZE; const g = c.getContext("2d")!; g.imageSmoothingQuality = "high"; g.drawImage(from, 0, 0, SIZE, SIZE); return send(c, `portrait/${name}.webp`, "image/webp", 0.9);
}
export const jobs = {
  async portraits(only = "") {
    const back = studio(), out: string[] = [];
    try {
      for (const [name, p] of Object.entries(SHOTS)) {
        if (only && !name.includes(only)) continue; await fresh(undefined, p.kind === "ghost" || p.kind === "sock" ? [p.kind] : undefined); const u = unit(3, p.side, p.kind, [0, 0, 0], Math.PI, p.act, { look: p.look, dur: p.dur ?? 0 }), tall = BODY[bodyOf(u)].tall; runTo(state([u], { active: 99 }), p.t);
        const fov = 20, high = tall * p.high, far = high / 2 / Math.tan((fov * Math.PI) / 360), a = p.turn ?? 0.5; aim([Math.sin(a) * far, tall * p.mid + far * 0.1, Math.cos(a) * far], [0, tall * p.mid, 0], fov); out.push(await keep(name));
      }
      for (const [name, [act, stage, t]] of Object.entries(GHOSTS)) {
        if (only && !name.includes(only)) continue; const ghost = createGhost(); await fresh(() => [ghost]); await ghost.late?.(); const s = state([]); s.boss = { id: "ghost", pos: [0, 0, 0], vel: [0, 0, 0], heading: Math.PI, stage, act: "drift", t: 0, dur: 1, size: 1, solid: 1, x: { giggle: 0, glue: 0 } };
        for (let i = 0; i < 40; i++) tick(s); s.boss.act = act; for (let i = 0; i <= t * 60; i++) { s.boss.t = i / 60; tick(s); } aim([3.6, 2.6, 8.6], [0, act === "boo" ? 2.3 : 1.95, 0], act === "boo" ? 15 : 12.5); out.push(await keep(name));
      }
      return out;
    } finally { back(); }
  },
  /** Pictures for the buttons: ball, bomb, star, hand, jail. */
  async buttons(only = "") {
    const back = studio(), out: string[] = [], bits = new Bits(); await fresh(() => []); await bits.prepare("high"); space.add(bits.root);
    try {
      for (const p of THINGS) { if (only && p.name !== only) continue; bits.clear(); bits.put(p.shape, p.clay, 0, 0, 0, p.yaw, p.lean, p.tip, p.size); bits.done(); aim([0, 0.2 + p.mid, 5], [0, p.mid, 0], 11.5); out.push(await keep(p.name)); }
      if (!only || only === "jail") {
        bits.clear(); bits.done(); const spec = WORLDS.painting!, home = createHome(await loadHome("high"), spec), glows = home.root.getObjectByName("glows")!; space.add(home.root); home.frame(1 / 60, state([]), [], 0); glows.visible = false;
        for (const n of ["lanterns", "glass"]) home.root.getObjectByName(n)!.visible = false;
        const [x, , z] = spec.jail.pos, h = spec.jail.turn + 0.42; aim([x + Math.sin(h) * 30, 6.5, z - Math.cos(h) * 30], [x, 2.95, z], 18.5); out.push(await keep("jail")); space.remove(home.root); home.dispose();
      }
      return out;
    } finally { back(); space.remove(bits.root); bits.dispose(); }
  },
};
