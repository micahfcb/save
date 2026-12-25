/**
 * The octopus as a hero in made-up moments. The game never loads this file. Address: ?tier=low. Server: src/scene/dev/vite.config.ts.
 * `await go("sheet", name, shots, cols, size)`; a shot: [text, act, seconds, eye from him, more].
 */
import { InstancedBufferGeometry, Mesh, type Object3D } from "three";
import type { PowerShot, Unit, V3 } from "../../../contract.ts";
import { createCast } from "../../cast/index.ts";
import { aim, fresh, runTo, shoot, space, state, tick, unit } from "../../cast/dev/stage.ts";

type More = { unit?: Partial<Unit>; shots?: boolean; carries?: boolean; fov?: number; at?: V3; friends?: boolean };
type Shot = [text: string, act: Unit["act"], t: number, eye: V3, more?: More];
const withOctopus = () => { const c = createCast(), p = c.prepare; c.prepare = (s, w, t) => p({ ...s, team: ["lamine", "sprinkle", "octopus"] }, w, t); return c; };
/** Four crooks around him, and the gloves on their way as the rules send them. */
const CROOKS: V3[] = [[-2.4, 0, 2.6], [1.2, 0, 4.2], [3.6, 0, 0.6], [-3.2, 0, -1.6]];
async function moment([, act, t, eye, o = {}]: Shot): Promise<void> {
  await fresh(() => [withOctopus()]); const u = unit(1, "hero", "octopus", [0, 0.9, 0], Math.PI, "idle", o.unit), units = [u];
  if (o.friends) units.push(unit(2, "hero", "lamine", [-1.9, 0.9, 0], Math.PI, "idle"), unit(3, "hero", "sprinkle", [1.8, 0.9, 0], Math.PI, "idle"), unit(4, "hero", "pal", [3.3, 0.9, 0], Math.PI, "idle"));
  if (o.carries) { u.carries = 9; units.push(unit(9, "crook", "sneak", [0, 0.9, 0], 0, "carried", { carriedBy: 1 })); }
  if (o.shots) CROOKS.forEach((p, i) => units.push(unit(20 + i, "crook", "sneak", p, 0, "dizzy")));
  const s = state(units, { target: o.shots ? 21 : null }), v = [...u.vel] as V3; u.vel = [0, 0, 0]; for (let i = 0; i < 60; i++) tick(s); u.vel = v; u.act = act;
  if (o.shots) { const k = Math.min(1, t / 0.22); s.powers = CROOKS.map((p, i): PowerShot => ({ id: i, by: 1, kind: "octopus", act: "glove", pos: [p[0] * k, 0.9, p[2] * k], vel: [0, 0, 0], heading: 0, r: 0.5, t, dur: 0.22, units: [20 + i] })); }
  runTo(s, t); const a = o.at ?? [0, 0.75, 0]; aim([u.pos[0] + eye[0], u.pos[1] + eye[1], u.pos[2] + eye[2]], [u.pos[0] + a[0], u.pos[1] + a[1], u.pos[2] + a[2]], o.fov ?? 26);
}
async function send(c: HTMLCanvasElement, name: string, type = "image/jpeg"): Promise<string> { const blob = await new Promise<Blob>((r) => c.toBlob((b) => r(b!), type, 0.9)); await fetch(`/__save/${name}`, { method: "POST", body: blob }); return name; }
const jobs: Record<string, (...a: never[]) => Promise<unknown>> = {
  async sheet(name: string, shots: Shot[], cols = 4, size = 420) {
    const c = document.createElement("canvas"), g = c.getContext("2d")!; c.width = cols * size; c.height = Math.ceil(shots.length / cols) * size; g.font = "bold 15px sans-serif"; g.fillStyle = "#fff";
    for (const [i, x] of shots.entries()) { await moment(x); g.drawImage(shoot(size, size), (i % cols) * size, Math.floor(i / cols) * size); g.fillText(x[0], (i % cols) * size + 8, Math.floor(i / cols) * size + size - 8); }
    return send(c, `${name}.jpg`);
  },
  /** `hero-octopus` and `hero-octopus-turned` for the interface, 256 pixels, drawn three times as large. Use ?tier=high. */
  async portraits() {
    const out: string[] = [];
    // Turned he looks straight at us, or a glove would cover the mask.
    for (const [name, act, aside] of [["hero-octopus", "idle", 1.4], ["hero-octopus-turned", "turned", 0]] as const) {
      await moment([name, act, 0.9, [aside, 1.0, 5.2], { fov: 16.5, at: [0, 0.93, 0] }]); const c = document.createElement("canvas"), g = c.getContext("2d")!; c.width = c.height = 256; g.imageSmoothingQuality = "high"; g.drawImage(shoot(768, 768, true), 0, 0, 256, 256); out.push(await send(c, `${name}.webp`, "image/webp"));
    }
    return out;
  },
  /** Draw calls and triangles of him alone. */
  async cost() {
    await moment(["", "idle", 0.1, [0, 1, 6]]); let calls = 0, triangles = 0;
    (space.getObjectByName("octopus hero") as Object3D).traverse((o) => { if (o instanceof Mesh) { calls++; triangles += (o.geometry.index!.count / 3) * (o.geometry instanceof InstancedBufferGeometry ? o.geometry.instanceCount : 1); } }); return JSON.stringify({ calls, triangles });
  },
};
const go = async (name: string, ...a: never[]) => { Object.assign(window, { done: null }); let done: unknown; try { done = await jobs[name](...a); } catch (e) { done = String(e instanceof Error ? e.stack : e); } Object.assign(window, { done: done ?? "ok" }); return done; };
Object.assign(window, { go, ready: true });
