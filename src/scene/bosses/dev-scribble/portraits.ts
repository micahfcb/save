/** Pictures of the Scribble for the interface, as a boss and as a hero: `await go("portraits")`, and `await go("proof")` for all of them side by side. The game never loads this file. Run again after a change of his look. */
import type { Boss } from "../../../contract.ts";
import { outline } from "../../cast/dev/outline.ts";
import { studio } from "../../cast/dev/portraits.ts";
import { aim, fresh, renderer, runTo, send, shoot, state, tick, unit } from "../../cast/dev/stage.ts";
import { createScribble } from "../scribble.ts";

/** What he does, for how many seconds, how he is turned (degrees), the middle of the picture (aside, up), how high the picture is in meters, crayons in his box. */
type Face = [act: string, t: number, turn: number, x: number, y: number, high: number, left: number];
const FACES: Record<string, Face> = {
  "scribble-1": ["still", 0.8, 14, -0.1, 2.3, 5.3, 4], "scribble-2": ["admire", 0.7, 12, -0.12, 2.42, 5.7, 3], "scribble-3": ["stamp", 0.5, 12, -0.1, 2.45, 5.6, 1], "scribble-dizzy": ["dizzy", 1.1, 10, 0, 1.45, 4.2, 0],
  "hero-scribble": ["idle", 0.4, 20, -0.03, 0.85, 1.58, 0], "hero-scribble-turned": ["turned", 0.6, 20, 0, 0.86, 1.62, 0],
};
const SIDE = 768;
async function face(name: string, [act, t, turn, x, y, high, left]: Face): Promise<void> {
  const a = (turn * Math.PI) / 180, fov = 20, far = high / 2 / Math.tan((fov * Math.PI) / 360);
  if (name.startsWith("hero")) { await fresh(undefined, ["scribble"]); runTo(state([unit(3, "hero", "scribble", [0, 0, 0], Math.PI, act as "idle", { look: 0, dur: 0 })], { active: 99 }), t); aim([Math.sin(a) * far, y + far * 0.1, Math.cos(a) * far], [x, y, 0], fov); return; }
  await fresh(() => [createScribble()]); const b: Boss = { id: "scribble", pos: [0, 0, 0], vel: [0, 0, 0], heading: Math.PI - a, stage: 1, act: "still", t: 0, dur: 3, size: 1, solid: 0, x: { left, tx: 1, tz: 12 }, parts: [] };
  const s = state([unit(1, "hero", "lamine", [0, 0, 60], 0, "idle")], { boss: b, phase: "boss" }); for (let i = 0; i < 60; i++) { b.t += 1 / 60; tick(s); } b.act = act; b.t = 0; b.dur = 1.6; for (let i = 0; i < t * 60; i++) { b.t += 1 / 60; tick(s); }
  aim([x, y + far * 0.07, far], [x, y, 0], fov);
}
/** The wax writes its own coverage where a picture has its transparency. So: once on black, once on white, and the difference says how much is covered. */
function cut(): HTMLCanvasElement {
  const gl = renderer.getContext(), read = (ground: number) => { const set = renderer.setClearColor.bind(renderer), px = new Uint8Array(SIDE * SIDE * 4); renderer.setClearColor = () => set(ground, 1); shoot(SIDE, SIDE, true); gl.readPixels(0, 0, SIDE, SIDE, gl.RGBA, gl.UNSIGNED_BYTE, px); renderer.setClearColor = set; return px; };
  const dark = read(0x000000), light = read(0xffffff), c = document.createElement("canvas"), g = c.getContext("2d")!; c.width = c.height = SIDE; const out = g.createImageData(SIDE, SIDE);
  for (let y = 0; y < SIDE; y++) for (let x = 0; x < SIDE; x++) { const i = (y * SIDE + x) * 4, o = ((SIDE - 1 - y) * SIDE + x) * 4, cover = 1 - Math.max(0, Math.min(1, (light[i] - dark[i] + light[i + 1] - dark[i + 1] + light[i + 2] - dark[i + 2]) / 765)); if (cover < 0.004) continue; for (let k = 0; k < 3; k++) out.data[o + k] = Math.min(255, dark[i + k] / cover); out.data[o + 3] = cover * 255; }
  g.putImageData(out, 0, 0); return c;
}
/** Beside the octopus he is one more purple head. So he is drawn round with ink and then with a thick yellow crayon, in a hurry, and as a hero he stands before a whole patch of it. As a bad guy the yellow is dull. */
const edged = (name: string) => outline(cut(), [{ to: 4.5, color: [22, 12, 48], rough: 1.6 }, { to: name === "hero-scribble" ? 32 : 17, color: name.endsWith("turned") ? [176, 168, 128] : [255, 202, 20], rough: name === "hero-scribble" ? 7 : 3, grain: 0.6 }]);
const jobs: Record<string, (...a: never[]) => Promise<unknown>> = {
  async portraits(which = "") { const end = studio(), out: string[] = []; try { for (const [name, f] of Object.entries(FACES)) if (name.includes(which)) { await face(name, f); const from = edged(name), c = document.createElement("canvas"); c.width = c.height = 256; const g = c.getContext("2d")!; g.imageSmoothingQuality = "high"; g.drawImage(from, 0, 0, 256, 256); out.push(await send(c, `portrait/${name}.webp`, "image/webp", 0.9)); } return out; } finally { end(); } },
  /** On two grounds, large and as small as on a phone. */
  async proof() {
    const end = studio(), c = document.createElement("canvas"), g = c.getContext("2d")!, all = Object.entries(FACES); c.width = all.length * 260; c.height = 640; g.fillStyle = "#2b3150"; g.fillRect(0, 0, c.width, 260); g.fillStyle = "#e9dcc0"; g.fillRect(0, 260, c.width, 260); g.fillStyle = "#2b3150"; g.fillRect(0, 520, c.width, 120); g.imageSmoothingQuality = "high";
    try { for (const [i, [name, f]] of all.entries()) { await face(name, f); const from = edged(name); g.drawImage(from, i * 260, 0, 256, 256); g.drawImage(from, i * 260, 262, 256, 256); g.drawImage(from, i * 260 + 20, 550, 48, 48); g.drawImage(from, i * 260 + 100, 558, 32, 32); } } finally { end(); }
    return send(c, "scribble-faces.jpg", "image/jpeg", 0.92);
  },
};
const go = async (name: string, ...a: never[]) => { Object.assign(window, { done: null }); let done: unknown; try { done = await jobs[name](...a); } catch (e) { done = String(e instanceof Error ? e.stack : e); } Object.assign(window, { done: done ?? "ok" }); return done; };
Object.assign(window, { go, ready: true });
