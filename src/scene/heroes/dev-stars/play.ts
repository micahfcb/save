/** Boss heroes and their powers in the real scene, without the rules: they stand between the two children, and each power flies as in run/notes/powers.md. Address: ?tier=low&w=844&h=390 */
import type { BossId, GameState, LevelSetup, PowerShot, Tier, Unit, V3 } from "../../../contract.ts";
import { turnHero } from "../../../sim/caught.ts";
import { createGame, createWorld, step } from "../../../sim/index.ts";
import { addUnit, setAct } from "../../../sim/world.ts";
import { castStats } from "../../cast/index.ts";
import { bench, createScene } from "../../index.ts";

const q = new URLSearchParams(location.search), canvas = document.querySelector("canvas")!, W = Number(q.get("w") ?? 1280), H = Number(q.get("h") ?? 800), tier = (q.get("tier") ?? "high") as Tier; canvas.style.width = `${W}px`;
const scene = createScene(canvas, tier); scene.resize(W, H, Number(q.get("dpr") ?? 1)); let base: GameState;
const send = async (c: HTMLCanvasElement, name: string) => { const blob = await new Promise<Blob>((r) => c.toBlob((b) => r(b!), "image/jpeg", 0.92)); await fetch(`/__save/sheet/${name}.jpg`, { method: "POST", body: blob }); return `${name}.jpg`; };
const unit = (id: number, kind: Unit["kind"], x: number, z = 12): Unit => ({ id, side: "hero", kind, look: 0, vel: [0, 0, 0], heading: 0, act: "idle", t: 0, dur: 0, pos: [x, 0.9, z] });
const empty = (): GameState => { const s = structuredClone(base); Object.assign(s, { warnings: [], events: [], patches: [], bombs: [], target: null, aim: null, prop: undefined, boss: null, powers: [] }); s.ball.pos = [-3, 0.3, 14]; s.ball.state = "ready"; return s; };
/** Grid of cut-outs. */
function sheet(count: number, cols: number, w: number, h: number) {
  const real = canvas.width / W, k = Math.max(1, 360 / w), c = document.createElement("canvas"); c.width = cols * w * k; c.height = Math.ceil(count / cols) * h * k; const g = c.getContext("2d")!; g.fillStyle = "#fff"; g.font = "18px sans-serif"; let i = 0;
  return { c, take(at: V3, label: string) { const p = scene.project(at), x = Math.max(0, Math.min(W - w, p.x - w / 2)), y = Math.max(0, Math.min(H - h, p.y - h / 2)), px = (i % cols) * w * k, py = Math.floor(i / cols) * h * k; g.drawImage(canvas, x * real, y * real, w * real, h * real, px, py, w * k, h * k); g.fillText(label, px + 8, py + 22); i++; } };
}
/** The shots of a power at a moment, seconds after the button. */
function shots(id: BossId, by: number, at: V3, t: number, no: number): PowerShot[] {
  const make = (n: number, act: string, pos: V3, vel: V3, r: number, u: number, dur: number): PowerShot => ({ id: no + n, by, kind: id, act, pos, vel, heading: 0, r, t: u, dur }), [x, , z] = at;
  if (id === "word") return t < 0.62 ? [make(0, "roll", [x, 0, z - 13 * t], [0, 0, -13], 0.9, t, 1)] : t < 0.92 ? [make(0, "burst", [x, 0, z - 8], [0, 0, 0], 0.9, t - 0.62, 0.3)] : [];
  if (id === "pitch") return [-0.35, 0, 0.3].flatMap((a, n) => { const end = 0.3 + n * 0.08, vx = Math.sin(a) * 19, vz = -Math.cos(a) * 19, p = (u: number): V3 => [x + vx * u, 0.9, z + vz * u]; return t < end ? [make(n, "ball", p(t), [vx, 0, vz], 0.4, t, 0.6)] : t < end + 0.2 ? [make(n, "pop", p(end), [0, 0, 0], 0.4, t - end, 0.2)] : []; });
  if (id === "robot") { const k = t / 0.55, y = 1.3 + 9 * t * (1 - k) - 1.2 * k; return t < 0.55 ? [make(0, "lob", [x, y, z - 13 * t], [0, 9 - 18 * k - 2, -13], 2.6, t, 0.55)] : t < 1.15 ? [make(0, "splash", [x, 0, z - 7.15], [0, 0, 0], 2.6, t - 0.55, 0.6)] : []; }
  return [];
}
let serial = 8000;
const jobs: Record<string, (...a: never[]) => Promise<unknown>> = {
  async start(team: LevelSetup["team"], world: LevelSetup["world"] = "painting") { const setup: LevelSetup = { world, round: 1, seed: 3, pals: 3, losses: 0, help: 0, team }; await scene.prepareLevel(setup); await scene.later?.(); base = createGame(setup).state; return "started"; },
  /** list: [act, seconds in, length, turned, speed, holds a crook]. */
  async poses(name: string, id: BossId, list: [Unit["act"], number, number, number?, number?, boolean?, boolean?][], cols = 4, w = 420, h = 390, kids = false) {
    const out = sheet(list.length, cols, w, h); let no = (serial += 50);
    for (const [act, t, dur, turned = 0, speed = 0, holds = false, cracked = false] of list) {
      const s = empty(), u = unit(++no, id, 0); u.heading = turned; if (cracked) u.cracked = true; const friends = kids ? [unit(1900 + no, "lamine", -1.35), unit(2900 + no, "sprinkle", 1.3)] : []; s.units = [u, ...friends]; s.active = u.id; if (holds) { const c: Unit = { ...unit(3900 + no, "sneak", 0), side: "crook", act: "carried", carriedBy: u.id }; u.carries = c.id; s.units.push(c); }
      bench.follow!.cut(s); bench.follow!.still = !speed; for (let n = -30; n <= Math.round(t * 60); n++) { for (const x of [u, ...friends]) { x.act = n < 0 ? "idle" : act; x.dur = n < 0 ? 0 : dur; x.t = n < 0 ? 1 + n / 60 : n / 60; x.pos[2] -= speed / 60; } s.time += 1 / 60; scene.frame(1 / 60, s, [], 1); }
      out.take([u.pos[0], 1.6, u.pos[2]], `${act} ${t}`);
    }
    bench.follow!.still = false; return send(out.c, name);
  },
  /** The power, whole pictures. times: seconds after the button. crooks stand where it goes. */
  async power(name: string, id: BossId, times: number[], cols = 3, crooks = true) {
    const out = sheet(times.length, cols, W, H), s = empty(), u = unit(++serial, id, 0), foes: Unit[] = crooks ? ([[-2.4, 5.4, "sneak"], [0, 4.6, "shield"], [2.4, 3.8, "dasher"]] as const).map(([x, z, kind], i) => ({ ...unit(950 + i, "lamine", x, z), kind, side: "crook", heading: Math.PI, act: "hunt", pos: [x, 0, z] })) : []; s.units = [u, unit(-1, "lamine", -1.6, 13.4), unit(-2, "sprinkle", 1.6, 13.4), ...foes]; s.active = u.id; bench.follow!.cut(s); let next = 0; const stat = { calls: 0, triangles: 0 };
    for (let n = -40; next < times.length; n++) {
      const t = n / 60; u.act = n >= 0 && t < 0.35 ? "kick" : "idle"; u.t = n < 0 ? 1 : t < 0.35 ? t : t - 0.35; u.dur = u.act === "kick" ? 0.35 : 0; for (const f of foes) f.t += 1 / 60; s.powers = n < 0 ? [] : shots(id, u.id, [0, 0, 12], t, 5000); s.time += 1 / 60; scene.frame(1 / 60, s, [], 1); stat.calls = Math.max(stat.calls, castStats.calls); stat.triangles = Math.max(stat.triangles, castStats.triangles);
      if (n >= 0 && t >= times[next] - 1e-4) { out.take([0, 1, 10], `${t.toFixed(2)}`); next++; }
    }
    return [await send(out.c, name), stat];
  },
  /** The power by the real rules. o.crooks: [x, z, lid held up?], as if the hero stood at 0, 0 and looked to -z. at: where he stands. hurt: seconds after the button when he is hit. run: his speed. */
  async real(name: string, id: BossId, times: number[], o: { crooks?: [number, number, boolean?][]; at?: [number, number]; look?: number; hurt?: number; move?: [number, number]; cols?: number; team?: LevelSetup["team"]; world?: LevelSetup["world"]; no?: number; cut?: [number, number] } = {}) {
    const setup: LevelSetup = { world: o.world ?? "painting", round: 1, seed: 3, pals: 3, losses: 0, help: 0, team: o.team ?? [id, ...(base.setup.team ?? []).filter((k) => k !== id)] }, w = createWorld(setup), quiet = { move: [0, 0] as [number, number], action: false, swap: false, camera: 0 };
    await scene.prepareLevel(setup); await scene.later?.();
    while (w.state.phase !== "wave") step(w, quiet);
    for (const u of [...w.state.units]) if (u.side === "crook") { w.state.units.splice(w.state.units.indexOf(u), 1); w.byId.delete(u.id); }
    const [hx, hz] = o.at ?? [0, 12], u = w.byId.get(w.state.active)!, log: string[] = []; w.nextId = (serial += 100) + (4 - (serial % 4)) + (o.no ?? 0); for (const x of w.state.units) x.pos[1] = 0; u.pos[0] = hx; u.pos[2] = hz; u.heading = o.look ?? 0;
    w.state.units.filter((x) => x !== u && x.side === "hero").forEach((x, i) => { x.pos[0] = hx + (i % 2 ? 1.6 : -1.6) * (1 + (i >> 1)); x.pos[2] = hz + 1.2; });
    (o.crooks ?? [[-2.4, -6.6], [0, -7.4], [2.4, -8.2]]).forEach(([x, z, lid]) => { const c = addUnit(w, "crook", lid ? "shield" : "sneak", hx + x, 0, hz + z); setAct(c, lid ? "idle" : "hunt", 99); c.heading = Math.PI; }); w.nextId = serial + (4 - (serial % 4)) + 20 + (o.no ?? 0); w.state.left = 9;
    const [cw, ch] = o.cut ?? [W, H], out = sheet(times.length, o.cols ?? 3, cw, ch); let next = 0, stat = 0; bench.follow!.cut(w.state);
    const still = w.state.units.filter((x) => x.side === "crook").map((x) => ({ x, p: [...x.pos] }));
    for (let n = -90; next < times.length && n < 400; n++) {
      if (o.hurt !== undefined && n === Math.round(o.hurt * 60)) turnHero(w, u); step(w, { ...quiet, move: o.move ?? [0, 0], action: n >= 0 && n < 4 }); if (n < 0) for (const { x, p } of still) { x.pos[0] = p[0]; x.pos[2] = p[2]; x.heading = Math.PI; } const ev = w.state.events; for (const e of ev) if (n >= -1 && ["power", "ballBlocked", "refused", "kick", "heroTurned"].includes(e.type)) log.push(`${(n / 60).toFixed(2)} ${e.type} ${(e as { what?: string }).what ?? (e as { why?: string }).why ?? ""} ${(e as { hits?: number }).hits ?? ""}`);
      scene.frame(1 / 60, w.state, ev, 1); stat = Math.max(stat, castStats.triangles); if (n >= 0 && n / 60 >= times[next] - 1e-4) { const p = w.state.powers?.[0]; out.take([hx, 1, hz - 3], `${(n / 60).toFixed(2)} ${p ? `${p.act} ${p.t.toFixed(2)}` : ""}`); next++; }
    }
    return [await send(out.c, name), log, stat, u.pos.map((x) => +x.toFixed(2)), w.state.units.filter((x) => x.side === "hero").map((x) => +x.pos[1].toFixed(2))];
  },
  /** What he costs alone, by the counter of the renderer: the scene with and without him, then with his power. Textures and shapes on the graphics card before and after a use must be the same. */
  async cost(id: BossId) {
    const r = bench.picture!.renderer, run = (u: Unit | null, t: number) => { const s = empty(); s.units = u ? [unit(-1, "lamine", -1.6), u] : [unit(-1, "lamine", -1.6)]; s.active = -1; if (u && t >= 0) { u.act = "kick"; u.t = t; u.dur = 0.35; s.powers = shots(id, u.id, [0, 0, 12], t, 7000); } bench.follow!.cut(s); for (let i = 0; i < 3; i++) scene.frame(1 / 60, s, [], 1); return { calls: r.info.render.calls, triangles: r.info.render.triangles }; };
    const without = run(null, -1), before = { ...r.info.memory, programs: r.info.programs?.length }, body = run(unit(++serial, id, 0), -1), power = run(unit(++serial, id, 0), 0.1), late = run(unit(++serial, id, 0), 0.7), after = { ...r.info.memory, programs: r.info.programs?.length };
    return { body: [body.calls - without.calls, body.triangles - without.triangles], power: [power.calls - without.calls, power.triangles - without.triangles], late: [late.calls - without.calls, late.triangles - without.triangles], before, after };
  },
};
declare global { interface Window { go(job: string, ...a: unknown[]): Promise<unknown>; done: unknown; ready: boolean } }
window.go = async (job, ...a) => { window.done = null; try { return (window.done = await jobs[job](...(a as never[]))); } catch (e) { return (window.done = String((e as Error).stack ?? e)); } };
window.ready = true;
