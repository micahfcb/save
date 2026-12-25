/** Pictures of the chalk vacuum for the interface: `await go("portraits")`. The game never loads this file. Run again after a change of his look. */
import { type BufferGeometry, Mesh, Vector4 } from "three";
import type { Boss, WorldSpec } from "../../../contract.ts";
import { WORLDS } from "../../../worlds/index.ts";
import { outline } from "../../cast/dev/outline.ts";
import { studio } from "../../cast/dev/portraits.ts";
import { aim, fresh, renderer, runTo, send, shoot, space, state, tick, unit } from "../../cast/dev/stage.ts";
import { drawBoards } from "../../worlds/chalk/drawings.ts";
import { drawGrain } from "../../worlds/chalk/grain.ts";
import { stuff } from "../../worlds/chalk/stuff.ts";
import { buildThings, pegsOf, spongesOf } from "../../worlds/chalk/things.ts";
import { BONE, LINE } from "../vacuum/shapes.ts";
import { createVacuum } from "../vacuum.ts";

/** What he does, for how many seconds, how he is turned (degrees), where the hero is whom he watches (aside), the middle of the picture (aside, up), and how high the picture is in meters. */
type Face = [act: string, t: number, turn: number, watched: number, x: number, y: number, high: number];
const FACES: Record<string, Face> = {
  "vacuum-1": ["still", 1, 12, 1, 0.6, 2.7, 6], "vacuum-2": ["suck", 0.35, 12, 1, 0.6, 2.7, 6.4], "vacuum-3": ["wipe", 0.75, 12, 1, 1.1, 2.65, 6.7], "vacuum-dizzy": ["dizzy", 1.2, 12, 0, 0.75, 2.3, 6.4],
  "vacuum-left": ["follow", 1, -68, 0, 0, 2.5, 6], "vacuum-right": ["follow", 1, 68, 0, 0, 2.5, 6], "vacuum-plug": ["still", 1, 0, 0, 0, 0, 1.3], "vacuum-peg": ["peg", 0, 0, 0, 0, 1.6, 3.7],
  "hero-vacuum": ["idle", 0.4, 24, 0, 0, 1.10, 1.24], "hero-vacuum-turned": ["turned", 0.6, 24, 0, 0, 1.10, 1.24],
};
/** Plug and peg are signs of the interface and come from the workshop (`art/ui`). Here they are only in the proof. */
const THINGS = ["vacuum-plug", "vacuum-peg"], SIDE = 768, GONE: number[] = [BONE.plug, BONE.socket];
/** Leaves only the triangles that are wanted. */
function only(g: BufferGeometry, want: (i: number) => boolean): void { const from = g.index!.array, to: number[] = []; for (let i = 0; i < from.length; i += 3) if (want(from[i])) to.push(from[i], from[i + 1], from[i + 2]); g.setIndex(to); }
let peg: Mesh | null = null;
function thePeg(): Mesh { if (peg) return peg; const spec = WORLDS.chalk!, one = { ...spec, solids: [{ ...pegsOf(spec)[0], pos: [0, 0, 0] }] } as WorldSpec; const s = one.solids[0]; peg = new Mesh(buildThings(one), stuff(drawBoards(4), drawGrain(4), spongesOf(spec), [new Vector4(0, 0, 0, s.h)])); peg.frustumCulled = false; return peg; }
async function face(name: string, [act, t, turn, watched, x, y, high]: Face): Promise<void> {
  if (peg) space.remove(peg); if (name.startsWith("hero")) { await fresh(undefined, ["vacuum"]); runTo(state([unit(3, "hero", "vacuum", [0, 0, 0], Math.PI, act as "idle", { look: 0, dur: 0 })], { active: 99 }), t); const a = (turn * Math.PI) / 180, far = high / 2 / Math.tan((20 * Math.PI) / 360); aim([Math.sin(a) * far, y + far * 0.1, Math.cos(a) * far], [x, y, 0], 20); return; }
  await fresh(() => (act === "peg" ? [] : [createVacuum()])); const look: [number, number, number] = [x, y, 0], fov = (Math.atan(high / 2 / 14) * 360) / Math.PI, up = name === "vacuum-peg" || name === "vacuum-plug" ? 2.6 : 1.1;
  if (act === "peg") { space.add(thePeg()); aim([x, y + up, 14], look, fov); return; }
  const a = (turn * Math.PI) / 180, plug = name === "vacuum-plug", b: Boss = { id: "vacuum", pos: [0, 0, 0], vel: [0, 0, 0], heading: Math.PI - a, stage: 1, act: "still", t: 0, dur: 3, size: 1, solid: 0, x: { sx: -6, sz: 0, n: 0, long: 20, tight: 0, tx: Math.sin(a) * 9 + watched, tz: Math.cos(a) * 9, far: 9, wide: 3 }, parts: [] };
  const s = state([unit(1, "hero", "lamine", [b.x.tx, 0, b.x.tz], 0, "idle")], { boss: b, phase: "boss" }); for (let i = 0; i < 60; i++) { b.t += 1 / 60; tick(s); } if (act === "dizzy") { b.act = "pop"; b.t = 0; b.dur = 1.1; for (let i = 0; i < 66; i++) { b.t += 1 / 60; tick(s); } }
  b.act = act; b.dur = act === "suck" ? 1.2 : act === "wipe" ? 2 : 3; b.t = 0; for (let i = 0; i < t * 60; i++) { b.t += 1 / 60; if (act === "follow") b.vel = [Math.sin(a) * 3, 0, Math.cos(a) * 3]; tick(s); }
  const [fill, lines] = space.getObjectByName("vacuum")!.children as Mesh[], part = fill.geometry.getAttribute("aPart"), line = lines.geometry.getAttribute("aS");
  if (plug) { only(fill.geometry, (i) => Math.round(part.getX(i)) === BONE.plug); only(lines.geometry, (i) => Math.round(line.getX(i)) === BONE.plug && line.getY(i) < LINE.cord - 0.5); }
  else { only(fill.geometry, (i) => !GONE.includes(Math.round(part.getX(i)))); only(lines.geometry, (i) => line.getY(i) < LINE.cord - 0.5 && !GONE.includes(Math.round(line.getX(i)))); }
  if (plug) aim([-6 + x - 3, 0.5 + up * 3.6, 9], [-6 + x, 0.5 + y, 0], fov); else aim([x, y + up, 14], look, fov);
}
/** The chalk writes its own coverage where a picture has its transparency. So: once on black, once on white, and the difference says how much is covered. */
function cut(): HTMLCanvasElement {
  const gl = renderer.getContext(), read = (ground: number) => { const set = renderer.setClearColor.bind(renderer), px = new Uint8Array(SIDE * SIDE * 4); renderer.setClearColor = () => set(ground, 1); shoot(SIDE, SIDE, true); gl.readPixels(0, 0, SIDE, SIDE, gl.RGBA, gl.UNSIGNED_BYTE, px); renderer.setClearColor = set; return px; };
  const dark = read(0x000000), light = read(0xffffff), c = document.createElement("canvas"), g = c.getContext("2d")!; c.width = c.height = SIDE; const out = g.createImageData(SIDE, SIDE);
  for (let y = 0; y < SIDE; y++) for (let x = 0; x < SIDE; x++) { const i = (y * SIDE + x) * 4, o = ((SIDE - 1 - y) * SIDE + x) * 4, cover = 1 - Math.max(0, Math.min(1, (light[i] - dark[i] + light[i + 1] - dark[i + 1] + light[i + 2] - dark[i + 2]) / 765)); if (cover < 0.004) continue; for (let k = 0; k < 3; k++) out.data[o + k] = Math.min(255, dark[i + k] / cover); out.data[o + 3] = cover * 255; }
  g.putImageData(out, 0, 0); return c;
}
/** White chalk is lost on a pale button. So a piece of the dark board stays around him. */
const edged = (name: string) => THINGS.includes(name) ? cut() : outline(cut(), [{ to: 9, color: [24, 38, 46], rough: 1.6 }]);
const jobs: Record<string, (...a: never[]) => Promise<unknown>> = {
  async portraits(which = "") { const end = studio(), out: string[] = []; try { for (const [name, f] of Object.entries(FACES)) if (name.includes(which) && !THINGS.includes(name)) { await face(name, f); const from = edged(name), c = document.createElement("canvas"); c.width = c.height = 256; const g = c.getContext("2d")!; g.imageSmoothingQuality = "high"; g.drawImage(from, 0, 0, 256, 256); out.push(await send(c, `portrait/${name}.webp`, "image/webp", 0.9)); } return out; } finally { end(); } },
  /** All of them side by side on two grounds, large and as small as on a phone. */
  async proof() {
    const end = studio(), c = document.createElement("canvas"), g = c.getContext("2d")!, all = Object.entries(FACES); c.width = all.length * 260; c.height = 640; g.fillStyle = "#2b3150"; g.fillRect(0, 0, c.width, 260); g.fillStyle = "#e9dcc0"; g.fillRect(0, 260, c.width, 260); g.fillStyle = "#2b3150"; g.fillRect(0, 520, c.width, 120); g.imageSmoothingQuality = "high";
    try { for (const [i, [name, f]] of all.entries()) { await face(name, f); const from = edged(name); g.drawImage(from, i * 260, 0, 256, 256); g.drawImage(from, i * 260, 262, 256, 256); g.drawImage(from, i * 260 + 20, 550, 48, 48); g.drawImage(from, i * 260 + 100, 558, 32, 32); } } finally { end(); }
    return send(c, "vacuum-faces.jpg", "image/jpeg", 0.92);
  },
};
const go = async (name: string, ...a: never[]) => { Object.assign(window, { done: null }); let done: unknown; try { done = await jobs[name](...a); } catch (e) { done = String(e instanceof Error ? e.stack : e); } Object.assign(window, { done: done ?? "ok" }); return done; };
Object.assign(window, { go, ready: true });
