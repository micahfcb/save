/** The test page of the sock, without the rules: made-up states on a plain floor. The game never loads this file. `?tier=low` for the light one. */
import type { Boss, GameState } from "../../../contract.ts";
import { aim, fresh, renderer, send, sheet, shoot, space, state, tick, unit } from "../../cast/dev/stage.ts";
import { keep, studio } from "../../cast/dev/portraits.ts";
import { createCast } from "../../cast/index.ts";
import { look } from "../../kit.ts";
import { createSock, sockStats } from "../sock.ts";

/** A neutral lamp from the upper left, so that the colors can be judged. */
look.uKey.value.set(-0.45, 0.72, 0.53).normalize(); look.uKeyColor.value.setRGB(1.25, 1.15, 1.0); look.uFillUp.value.setRGB(0.42, 0.45, 0.52); look.uFillDown.value.setRGB(0.26, 0.21, 0.17); look.uFront.value.setRGB(0.16, 0.16, 0.17); look.uRimColor.value.setRGB(0.6, 0.62, 0.66);
look.uSkyLow.value.setRGB(0.95, 0.86, 0.72); look.uSkyHigh.value.setRGB(0.5, 0.58, 0.68); look.uShadeTint.value.setRGB(1, 1, 1); look.uLightTint.value.setRGB(1, 1, 1);
type Shot = [act: string, t: number, dur: number];
/** How far a bite goes. */
let reach = 8;
const sock = (stage: number): Boss => ({ id: "sock", pos: [0, 0, 0], vel: [0, 0, 0], heading: Math.PI, stage, act: "still", t: 0, dur: 2, size: 1, solid: 1, x: { tx: 0, tz: reach } });
const make = (b: Boss): GameState => state([unit(1, "hero", "lamine", [1.6, 0, 3.4], 0, "idle")], { boss: b, phase: "boss" });
function play(s: GameState, [act, t, dur]: Shot): void { const b = s.boss!; for (let n = -30; n <= Math.round(t * 60); n++) { b.act = n < 0 ? "still" : act; b.t = n < 0 ? 0.5 + n / 60 : n / 60; b.dur = dur; tick(s); } }
/** turn 0 looks at his face. */
function eye(turn: number, high = 14, far = 13, y = 1.95, fov = 24): void { const a = (turn * Math.PI) / 180, h = (high * Math.PI) / 180; aim([Math.sin(a) * far * Math.cos(h), y + Math.sin(h) * far, Math.cos(a) * far * Math.cos(h)], [0, y, 0], fov); }

/** A face for the interface: what he does, stage, middle of the picture (aside, up), angle of the lens, turn, how high the lens is in degrees, and how far a pepper has opened the mouth. */
type Face = [shot: Shot, stage: number, x: number, y: number, fov: number, turn: number, high: number, mouth?: number];
/** sock-1 and sock-dizzy follow each other in the film, so eyes and mouth are at the same place in both. */
const FACES: Record<string, Face> = { "sock-1": [["aim", 0.7, 1.6], 1, 0.08, 2.96, 14.5, 12, 8, 1], "sock-2": [["aim", 1.3, 1.6], 2, -0.1, 2.6, 13.5, 18, 5], "sock-3": [["aim", 0.7, 1.6], 3, -0.02, 3.0, 13, 16, 5], "sock-dizzy": [["sick", 1.18, 1.2], 1, 0, 2.78, 14.5, 12, 12] };
async function face([shot, stage, x, y, fov, turn, high, mouth = 0]: Face): Promise<void> { await fresh(() => [createSock()]); const g = make(sock(stage)); g.units = []; g.boss!.x.mouth = mouth; play(g, shot); space.traverse((o) => { if (o.name === "bits") o.visible = false; }); const a = (turn * Math.PI) / 180, h = (high * Math.PI) / 180, sx = Math.cos(a) * x, sz = -Math.sin(a) * x; aim([Math.sin(a) * 13 * Math.cos(h) + sx, y + Math.sin(h) * 13, Math.cos(a) * 13 * Math.cos(h) + sz], [sx, y, sz], fov); }

const jobs: Record<string, (...a: never[]) => Promise<unknown>> = {
  /** Pictures of [shot, turn, distance, height, stage]. */
  async views(name: string, list: [Shot, number, number?, number?, number?, number?][], cols = 4, w = 480, h = 520, hero = false) {
    const s = sheet(cols, w, h); for (const [shot, turn, far = 13, y = 1.95, stage = 1, high = 14] of list) { await fresh(() => (hero ? [createCast(), createSock()] : [createSock()])); play(make(sock(stage)), shot); eye(turn, high, far, y); s.add(`${shot[0]} ${shot[1]}`); } return s.send(name);
  },
  /** From the camera of the game, 844 x 390, with a hero for the size. */
  async game(name: string, shots: Shot[], cols = 2) { const s = sheet(cols, 844, 390); for (const x of shots) { await fresh(() => [createCast(), createSock()]); const g = make(sock(1)); g.units[0].pos = [1.6, 0, 5.2]; play(g, x); const a = (18 * Math.PI) / 180; aim([0, 1.6 + 15 * Math.sin(a), 15 * Math.cos(a)], [0, 1.6, 0], 40); s.add(x[0]); } return s.send(name); },
  /** Bites of these lengths, seen from the side, from the front and from the camera of the game. */
  async bite(name: string, list: number[], t = 0.17) { const s = sheet(3, 640, 360); for (const far of list) for (const how of [0, 1, 2]) { reach = far; await fresh(() => [createCast(), createSock()]); const g = make(sock(3)); g.units[0].pos = [1.5, 0, far + 0.4]; play(g, ["bite", t, 0.35]); if (how === 0) aim([13, 3.4, 4.2], [0, 1.5, 4.2], 36); else if (how === 1) aim([5.5, 3.2, 12.5], [0, 1.3, 3.8], 36); else aim([-1.5, 6.6, 16.5], [0, 1.4, 3], 40); s.add(`${far} m, ${t} s`); } return s.send(name); },
  /** Tries faces: each large, and below it as small as in the row of the boss. */
  async faces(name: string, list: Face[]) { const end = studio(), c = document.createElement("canvas"), g = c.getContext("2d")!; c.width = list.length * 256; c.height = 310; g.fillStyle = "#f4e9d2"; g.fillRect(0, 0, c.width, c.height); g.imageSmoothingQuality = "high"; try { for (const [i, f] of list.entries()) { await face(f); const from = shoot(768, 768, true); g.drawImage(from, i * 256, 0, 256, 256); g.drawImage(from, i * 256 + 108, 262, 40, 40); } } finally { end(); } return send(c, `sheet/${name}.jpg`, "image/jpeg", 0.95); },
  /** The pictures for the interface: stage 1 to 3 and dizzy. */
  async portraits(only = "") { const end = studio(), out: string[] = []; try { for (const [name, f] of Object.entries(FACES)) if (name.includes(only)) { await face(f); out.push(await keep(name)); } return out; } finally { end(); } },
  async stats() { await fresh(() => [createSock()]); play(make(sock(3)), ["hungry", 0.3, 1]); eye(20); shoot(400, 400, true); return { sockStats, calls: renderer.info.render.calls, triangles: renderer.info.render.triangles }; },
};
const go = async (name: string, ...a: never[]) => { Object.assign(window, { done: null }); let done: unknown; try { done = await jobs[name](...a); } catch (e) { done = String(e instanceof Error ? e.stack : e); } Object.assign(window, { done: done ?? "ok" }); return done; };
Object.assign(window, { go, ready: true });
