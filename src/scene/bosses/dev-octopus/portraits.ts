/** Pictures of the octopus for the interface: `await go("portraits")`. The game never loads this file. Run again after a change of his look. */
import type { Boss } from "../../../contract.ts";
import { studio } from "../../cast/dev/portraits.ts";
import { aim, fresh, send, shoot, space, state, tick, unit } from "../../cast/dev/stage.ts";
import { type InstancedBufferGeometry, type Matrix4, type Mesh, type ShaderMaterial } from "three";
import { BONE } from "../octopus/shapes.ts";
import { createOctopus } from "../octopus.ts";

/** What he does, for how many seconds, where the hero is whom he watches, the middle of the picture (aside, up), the angle of the lens, its turn and how high it is, in degrees. */
type Face = [act: string, t: number, watched: number, x: number, y: number, fov: number, turn: number, high: number];
const FACES: Record<string, Face> = {
  "octopus-1": ["guard", 1, 1.0, 0, 4.95, 18.5, 10, 3], "octopus-2": ["baffled", 0.8, -3, 0, 5.1, 21.8, 6, 3], "octopus-3": ["aim", 0.8, 1.0, 0, 4.95, 18.5, 10, 3], "octopus-dizzy": ["dizzy", 0.8, 0, 0, 1.75, 18.5, 10, 5],
  "octopus-left": ["guard", 1, -3.6, 0, 4.95, 18.5, 0, 3], "octopus-right": ["guard", 1, 3.6, 0, 4.95, 18.5, 0, 3],
};
async function face([act, t, watched, x, y, fov, turn, high]: Face): Promise<void> {
  await fresh(() => [createOctopus()]); const b: Boss = { id: "octopus", pos: [0, 0, 0], vel: [0, 0, 0], heading: Math.PI, stage: 1, act: "guard", t: 0, dur: 9, size: 1, solid: 1, x: { watch: 1, side: 0, open: 0, tx: watched, tz: 9, flies: 0 }, parts: Array.from({ length: 10 }, (_, i) => ({ id: `p${i}`, act: "none", heading: 0, t: 0, dur: 0, pos: [((i % 4) - 1.5) * 1.05, i < 4 ? 0.8 : 2, 0.3] })) };
  const s = state([unit(1, "hero", "lamine", [watched, 0, 9], 0, "idle")], { boss: b, phase: "boss" }); for (let i = 0; i < 90; i++) tick(s); b.act = act; b.dur = act === "aim" ? 1.6 : 3; b.t = 0; for (let i = 0; i < t * 60; i++) { b.t += 1 / 60; tick(s); }
  space.traverse((o) => { if (o.name === "bits") o.visible = false; }); // Only his head: without the goal, the light and the arms. While he is baffled, the two gloves at his head stay.
  const [body, arms, light] = space.getObjectByName("octopus")!.children as Mesh[]; light.visible = false; ((body.material as ShaderMaterial).uniforms.uBone.value as Matrix4[])[BONE.goal].makeScale(0, 0, 0).setPosition(0, -99, 0);
  const g = arms.geometry as InstancedBufferGeometry; arms.visible = act === "baffled"; for (const k of ["aA", "aB", "aD", "aE", "aRef", "aHand"]) { const at = g.getAttribute(k), n = at.itemSize, l = at.array; for (const [to, from] of [[0, 4], [1, 7]]) for (let i = 0; i < n; i++) l[to * n + i] = l[from * n + i]; at.needsUpdate = true; } g.instanceCount = 2;
  const a = (turn * Math.PI) / 180, h = (high * Math.PI) / 180; aim([Math.sin(a) * 13 * Math.cos(h) + x, y + Math.sin(h) * 13, Math.cos(a) * 13 * Math.cos(h)], [x, y, 0], fov);
}
const jobs: Record<string, (...a: never[]) => Promise<unknown>> = {
  async portraits(only = "") { const end = studio(), out: string[] = []; try { for (const [name, f] of Object.entries(FACES)) if (name.includes(only)) { await face(f); const from = shoot(768, 768, true), c = document.createElement("canvas"); c.width = c.height = 256; const g = c.getContext("2d")!; g.imageSmoothingQuality = "high"; g.drawImage(from, 0, 0, 256, 256); out.push(await send(c, `${name}.png`, "image/png", 1));  } return out; } finally { end(); } },
  /** All of them side by side on two grounds, large and as small as on a phone. */
  async proof() {
    const end = studio(), c = document.createElement("canvas"), g = c.getContext("2d")!, all = Object.values(FACES); c.width = all.length * 260; c.height = 640; g.fillStyle = "#2b3150"; g.fillRect(0, 0, c.width, 260); g.fillStyle = "#e9dcc0"; g.fillRect(0, 260, c.width, 260); g.fillStyle = "#2b3150"; g.fillRect(0, 520, c.width, 120); g.imageSmoothingQuality = "high";
    try { for (const [i, f] of all.entries()) { await face(f); const from = shoot(768, 768, true); g.drawImage(from, i * 260, 0, 256, 256); g.drawImage(from, i * 260, 262, 256, 256); g.drawImage(from, i * 260 + 20, 550, 48, 48); g.drawImage(from, i * 260 + 100, 558, 32, 32); } } finally { end(); }
    return send(c, "octopus-faces.jpg", "image/jpeg", 0.92);
  },
};
const go = async (name: string, ...a: never[]) => { Object.assign(window, { done: null }); let done: unknown; try { done = await jobs[name](...a); } catch (e) { done = String(e instanceof Error ? e.stack : e); } Object.assign(window, { done: done ?? "ok" }); return done; };
Object.assign(window, { go, ready: true });
