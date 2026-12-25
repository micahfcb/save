/** Pictures of the dragon as a boss for the interface: `await go("portraits")`, and `await go("proof")` for all of them side by side. The game never loads this file. Run again after a change of his look. */
import type { Boss } from "../../../contract.ts";
import { studio } from "../../cast/dev/portraits.ts";
import { aim, fresh, renderer, send, shoot, state, tick, unit } from "../../cast/dev/stage.ts";
import { createDragon } from "../dragon.ts";

/** What he does, for how many seconds of how many, his numbers, how he is turned (degrees), the middle of the picture (aside, up), and how high the picture is in meters. Every stage has another flap, so that also a very small picture is another one. */
type Face = [act: string, t: number, dur: number, x: Record<string, number>, turn: number, aside: number, up: number, high: number];
const FACES: Record<string, Face> = {
  "dragon-1": ["hang", 1.2, 5.5, { lift: 3 }, 12, 0, 3.05, 3.1],
  "dragon-2": ["lift", 1.6, 2.6, { lift: 1 }, 8, 0.5, 3.0, 3.6],
  "dragon-3": ["lift", 1.6, 2.6, { lift: 4, inR: 1, inF: 1 }, 8, 0.5, 3.0, 3.8],
  "dragon-dizzy": ["dizzy", 1.1, 5, { inL: 1, inR: 1, inF: 1, inT: 1 }, 8, 0, 1.85, 3.5],
};
const SIDE = 768;
async function face([act, t, dur, x, turn, aside, up, high]: Face): Promise<void> {
  const fov = 20, far = high / 2 / Math.tan((fov * Math.PI) / 360); await fresh(() => [createDragon()]);
  const b = { id: "dragon", pos: [0, 0, 0], vel: [0, 0, 0], heading: Math.PI - (turn * Math.PI) / 180, stage: 1, act: "still", t: 0, dur: 3, size: 1, solid: 0, x: { tx: 1, tz: 12, ...x, lift: 0 }, parts: [] } as Boss;
  const s = state([unit(1, "hero", "lamine", [0, 0, 60], 0, "idle")], { boss: b, phase: "boss" }), run = (seconds: number) => { for (let i = 0; i < seconds * 60; i++) { b.t += 1 / 60; tick(s); } };
  run(1); Object.assign(b, { act, t: 0, dur, x: { ...b.x, ...x } }); run(t); aim([aside, up + far * 0.05, far], [aside, up, 0], fov);
}
/** Once on black and once on white: the difference says how much is covered. */
function cut(): HTMLCanvasElement {
  const gl = renderer.getContext(), read = (ground: number) => { const set = renderer.setClearColor.bind(renderer), px = new Uint8Array(SIDE * SIDE * 4); renderer.setClearColor = () => set(ground, 1); shoot(SIDE, SIDE, true); gl.readPixels(0, 0, SIDE, SIDE, gl.RGBA, gl.UNSIGNED_BYTE, px); renderer.setClearColor = set; return px; };
  const dark = read(0x000000), light = read(0xffffff), c = document.createElement("canvas"), g = c.getContext("2d")!; c.width = c.height = SIDE; const out = g.createImageData(SIDE, SIDE);
  for (let y = 0; y < SIDE; y++) for (let x = 0; x < SIDE; x++) { const i = (y * SIDE + x) * 4, o = ((SIDE - 1 - y) * SIDE + x) * 4, cover = 1 - Math.max(0, Math.min(1, (light[i] - dark[i] + light[i + 1] - dark[i + 1] + light[i + 2] - dark[i + 2]) / 765)); if (cover < 0.004) continue; for (let k = 0; k < 3; k++) out.data[o + k] = Math.min(255, dark[i + k] / cover); out.data[o + 3] = cover * 255; }
  g.putImageData(out, 0, 0); return c;
}
const jobs: Record<string, () => Promise<unknown>> = {
  async portraits() { const end = studio(), out: string[] = []; try { for (const [name, f] of Object.entries(FACES)) { await face(f); const c = document.createElement("canvas"); c.width = c.height = 256; const g = c.getContext("2d")!; g.imageSmoothingQuality = "high"; g.drawImage(cut(), 0, 0, 256, 256); out.push(await send(c, `${name}.webp`, "image/webp", 0.9)); } return out.join(" "); } finally { end(); } },
  /** On two grounds, large and as small as on a phone. */
  async proof() {
    const end = studio(), c = document.createElement("canvas"), g = c.getContext("2d")!, all = Object.values(FACES); c.width = all.length * 260; c.height = 640; g.fillStyle = "#2b3150"; g.fillRect(0, 0, c.width, 260); g.fillStyle = "#e9dcc0"; g.fillRect(0, 260, c.width, 260); g.fillStyle = "#2b3150"; g.fillRect(0, 520, c.width, 120); g.imageSmoothingQuality = "high";
    try { for (const [i, f] of all.entries()) { await face(f); const from = cut(); g.drawImage(from, i * 260, 0, 256, 256); g.drawImage(from, i * 260, 262, 256, 256); g.drawImage(from, i * 260 + 20, 550, 48, 48); g.drawImage(from, i * 260 + 100, 558, 32, 32); } } finally { end(); }
    return send(c, "dragon-faces.jpg", "image/jpeg", 0.92);
  },
};
Object.assign(window, { go: (name: string) => jobs[name](), ready: true });
