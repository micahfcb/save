/** The characters of the picture. They only read the state of the rules. How it works and how to add somebody: README.md here. */
import { Group, Matrix4, type Camera, type ShaderMaterial, type Texture } from "three";
import { MAX_CROOKS, MAX_HEROES, STEP, type GameState, type PowerShot, type ScenePart, type Tier, type Unit, type V3 } from "../../contract.ts";
import { loadStars, newcomer, starsOf, type Star } from "../heroes/index.ts";
import { loadPicture } from "../kit.ts";
import { loadClay } from "./clay.ts";
import { Figure, makeKit, type Gaze, type Kit } from "./figure.ts";
import { holding, type Holder } from "./hold.ts";
import { BODIES, bodyOf, dressFor, type BodyName } from "./looks.ts";
import { loadModels, type Model } from "./pack.ts";
import { clayFigures, PART, PosePicture, Troop } from "./rig.ts";
import { Skeleton } from "./skeleton.ts";

const MOST = MAX_HEROES + MAX_CROOKS + 2;
/** How many of the crowd get the fine model, the largest on the screen first. A smaller figure than `from` (its height as a part of the picture) stays light. No more fine ones when all together would pass `room` triangles. */
const FINE: Record<Tier, { most: number; from: number; room: number }> = { low: { most: 8, from: 0.1, room: 54000 }, mid: { most: 12, from: 0.09, room: 80000 }, high: { most: 20, from: 0.06, room: 140000 } };

/** Far away, whoever wears the mask gets a light edge and a little more of his own color, in the worlds that ask for it (`uFarCrook` in shade.ts). */
const FAR_CROOK = {
  vertexHead: "varying float vCrook;", vertexMain: `vCrook = mod(floor(look2.w / ${2 ** PART.mask}.), 2.);`,
  fragmentHead: "uniform vec4 uFarCrook; varying float vCrook;",
  fragmentEnd: "float farCrook = vCrook * smoothstep(8., 16., distance(vWorld, cameraPosition)); col += farCrook * (uFarCrook.rgb * (1. - ndv) * (1. - ndv) + base * uFarCrook.w);",
};

type Files = { heroes: Map<string, Model>; crooks: Map<string, Model>; heroRelief: Texture; crookRelief: Texture };
let files: Promise<Files> | undefined;
/** Shapes and reliefs stay in memory between levels. */
const load = (): Promise<Files> => (files ??= Promise.all([loadModels("heroes"), loadModels("crooks"), loadPicture("models/cast/heroes.webp", "mid", false), loadPicture("models/cast/crooks.webp", "mid", false), loadClay()])
  .then(([heroes, crooks, heroRelief, crookRelief]) => ({ heroes, crooks, heroRelief, crookRelief })).catch((e) => { files = undefined; throw e; }));

/** For the test page: what the last frame drew. `light`: nobody gets the fine model. */
export const castStats = { light: false, figures: 0, fine: 0, triangles: 0, calls: 0 };

export function createCast(): ScenePart {
  const root = new Group(), troops = new Map<BodyName, Troop>(), kits = new Map<BodyName, Kit>(), live = new Map<number, Figure>(), spare: Figure[] = [], order: Figure[] = [], materials: ShaderMaterial[] = [];
  /** Boss heroes of the team and the one who will join, and the second pass of those who have one. */
  let stars: Star[] = []; const seconds = new Map<BodyName, Troop>(), shots: PowerShot[] = [];
  const gaze: Gaze = { x: 0, y: 0, z: 0, far: 99 };
  let picture: PosePicture | undefined, last = 0, mark = 0, tier: Tier = "high", spun = 0, spinner = -1, watched = false, zoom = 1;
  const eye = { x: 0, y: 0, z: 0 }, seen = new Matrix4(), inverse = new Matrix4();
  const watch = (camera: Camera) => { watched = true; const e = camera.matrixWorld.elements; eye.x = e[12]; eye.y = e[13]; eye.z = e[14]; zoom = camera.projectionMatrix.elements[5] / 2; seen.multiplyMatrices(camera.projectionMatrix, inverse.copy(camera.matrixWorld).invert()); };
  /** Is this place inside the picture of the last frame? With room for his body and for a turning camera. */
  const inView = (x: number, y: number, z: number) => { if (!watched) return true; const e = seen.elements, w = e[3] * x + e[7] * y + e[11] * z + e[15]; return w > -1.5 && Math.abs(e[0] * x + e[4] * y + e[8] * z + e[12]) < w * 1.12 + 2.4; };

  /** Chooses the fine or the light model for everybody in view, and fills the draw calls. */
  function dress(): void {
    for (const t of troops.values()) t.clear(); for (const t of seconds.values()) t.clear(); order.length = 0; castStats.figures = castStats.fine = castStats.triangles = castStats.calls = 0;
    for (const f of live.values()) {
      if (!inView(f.x, f.y + 0.6, f.z)) continue; f.size = (f.info.tall * zoom) / Math.max(0.5, Math.hypot(f.x - eye.x, f.y + 0.5 - eye.y, f.z - eye.z)) * (f.unit.act === "carried" || f.unit.act === "flying" ? 1.6 : 1);
      f.near = (f.kit.name === "lamine" || f.kit.name === "sprinkle") && (tier !== "low" || f.size > 0.17) || (!!f.moment && tier !== "low"); if (troops.has(f.kit.name)) order.push(f);
    }
    let sum = 0; for (const f of order) { const t = troops.get(f.kit.name)!; sum += (f.near ? t.near : t.far).triangles; }
    for (let n = 0; n < (castStats.light ? 0 : FINE[tier].most); n++) {
      let best: Figure | null = null, large = FINE[tier].from;
      for (const f of order) if (!f.near && !f.moment && f.size > large) { large = f.size; best = f; }
      if (!best) break; const t = troops.get(best.kit.name)!; sum += t.near.triangles - t.far.triangles; if (sum > FINE[tier].room) break; best.near = true;
    }
    // With nobody in view no draw call tells us about the camera. Then everybody is drawn once more.
    if (!order.length) { watched = false; for (const f of live.values()) if (troops.has(f.kit.name)) order.push(f); }
    for (const f of order) { const t = troops.get(f.kit.name)!, c = f.near ? t.near : t.far; c.add(f.row, f.root); castStats.figures++; castStats.triangles += c.triangles; if (f.near) castStats.fine++; const second = f.moment && seconds.get(f.kit.name); if (second) (f.near ? second.near : second.far).add(f.row, f.root); }
    for (const t of seconds.values()) t.done();
    for (const t of troops.values()) { t.done(); castStats.calls += (t.near.count ? 1 : 0) + (t.far.count ? 1 : 0); }
  }
  /** What somebody looks at: crooks at the played hero, heroes at the crook who matters, and at the end into the camera. */
  function lookFor(f: Figure, u: Unit, state: GameState, active: Unit | undefined): void {
    if (state.phase === "won" && u.side === "hero") { gaze.x = eye.x; gaze.y = eye.y; gaze.z = eye.z; gaze.far = Math.min(17, Math.hypot(eye.x - f.x, eye.z - f.z)); return; }
    let to: { pos: V3 } | undefined, high = 0.8; const boss = state.boss && state.boss.act !== "jailed" ? state.boss : undefined;
    if (u.side === "crook" || u.act === "turned") to = active;
    else if (u.id === state.active) { if (state.target !== null) for (const x of state.units) if (x.id === state.target) to = x; }
    else if (!boss) { let near = 9; for (const x of state.units) if (x.side === "crook" && x.act !== "jailed") { const d = Math.abs(x.pos[0] - u.pos[0]) + Math.abs(x.pos[2] - u.pos[2]); if (d < near) { near = d; to = x; } } to ??= active; }
    if (!to && boss) { to = boss; high = 1.8; }
    if (!to || to === u) { gaze.far = 99; return; }
    gaze.x = to.pos[0]; gaze.y = to.pos[1] + high; gaze.z = to.pos[2]; gaze.far = Math.hypot(gaze.x - f.x, gaze.z - f.z);
  }

  /** Every boss hero draws what belongs to him alone: an effect of his power, or his whole body. */
  function power(state: GameState, dt: number, time: number): void {
    for (const { id, look } of stars) {
      let own: Figure | undefined; for (const f of live.values()) if (f.kit.name === id) own = f;
      shots.length = 0; if (own) for (const p of state.powers ?? []) if (p.by === own.id) shots.push(p);
      look.part?.frame(own?.moment ?? null, shots, state, dt, time);
    }
  }

  return {
    root,
    async prepare(setup, world, t) {
      dressFor(world.id); tier = t; const ids = starsOf(setup), joins = newcomer(setup, world.boss); if (joins) ids.push(joins); const [{ heroes, crooks, heroRelief, crookRelief }, found] = await Promise.all([load(), loadStars(ids, t)]); stars = found;
      picture = new PosePicture(MOST); const named = clayFigures(picture.texture, heroRelief, { rim: 1, backCrack: true }), crowd = clayFigures(picture.texture, crookRelief, { rim: 1.5, backCrack: true, ...FAR_CROOK }); materials.push(named, crowd);
      for (const name of BODIES) {
        const hero = heroes.has(name), model = (hero ? heroes : crooks).get(name)!, troop = new Troop(model, hero ? named : crowd, hero ? 2 : MOST);
        troops.set(name, troop); kits.set(name, makeKit(name, new Skeleton(model))); root.add(troop.root); troop.near.mesh.onBeforeRender = troop.far.mesh.onBeforeRender = (_r, _s, camera) => watch(camera);
      }
      for (const { id, look } of stars) {
        kits.set(id, makeKit(id, new Skeleton(look.model), look)); if (look.part) { await look.part.prepare(t); root.add(look.part.root); }
        if (!("near" in look.model) || !look.materials) continue;
        const made = look.materials(picture.texture), passes = made.map((m) => new Troop(look.model as Model, m, 2)), main = passes.at(-1)!; materials.push(...made); troops.set(id, main); if (passes.length > 1) seconds.set(id, passes[0]);
        passes.forEach((x, i) => { root.add(x.root); if (passes.length > 1) x.near.mesh.renderOrder = x.far.mesh.renderOrder = 3 + i; }); main.near.mesh.onBeforeRender = main.far.mesh.onBeforeRender = (_r, _s, camera) => watch(camera);
      }
      while (spare.length < MOST) spare.push(new Figure());
      // One tiny copy of each below the ground, so that the hidden frame before play compiles and uploads everything.
      const tiny = new Float32Array([0.001, 0, 0, 0, 0, 0.001, 0, -9, 0, 0, 0.001, 0]); for (const x of [...troops.values(), ...seconds.values()]) { x.near.add(0, tiny); x.far.add(0, tiny); x.done(); }
    },
    frame(dt, state, events, alpha, time) {
      if (!picture) return; mark++; const steps = Math.max(0, Math.round((state.time - last) / STEP)); last = state.time; let drawn = false; const holders = holding.list; holding.n = 0;
      for (const e of events) if (e.type === "ballHit") live.get(e.unit)?.hit(0.07, 0.09); else if (e.type === "squashed") live.get(e.unit)?.hit(0.05, 0.06); else if (e.type === "partnerCatch") live.get(e.unit)?.hit(0.05, 0.04);
      const active = state.units.find((u) => u.id === state.active);
      // First those who hold somebody, then those who are held.
      for (let pass = 0; pass < 2; pass++) for (const u of state.units) {
        if ((u.carriedBy !== undefined) !== (pass === 1)) continue;
        let f = live.get(u.id); if (!f) { const kit = kits.get(bodyOf(u)); f = kit && spare.pop(); if (!f) continue; f.begin(u, kit!, picture.take(), picture); live.set(u.id, f); }
        let holder: Holder | null = null; if (pass) for (let i = 0; i < holding.n; i++) if (holders[i].unit.id === u.carriedBy) holder = holders[i];
        f.seen = mark; f.swinging = holder !== null && holder.unit.act === "spin"; lookFor(f, u, state, active); if (f.moment) f.moment.shot = state.powers?.find((p) => p.by === u.id) ?? null; if (f.update(dt, state, u, alpha, steps, time, holder, gaze, picture)) drawn = true;
        if ((u.carries !== undefined || f.moment?.grip) && holding.n < holders.length) {
          if (u.act !== "spin") { if (spinner === u.id) spinner = -1; } else if (spinner !== u.id) { spinner = u.id; spun = 0; } else spun += dt;
          const h = holders[holding.n++]; h.x = f.x; h.y = f.y; h.z = f.z; h.yaw = f.yaw; h.hand = f.hand; h.grip = f.moment?.grip?.() ?? null; h.body = f.kit.name; h.unit = u; h.spun = u.act === "spin" ? spun : -1;
        }
      }
      for (const [id, f] of live) if (f.seen !== mark) { live.delete(id); picture.give(f.row); spare.push(f); }
      if (drawn) picture.texture.needsUpdate = true; dress(); power(state, dt, time);
    },
    clear() {
      for (const t of [...troops.values(), ...seconds.values()]) { t.near.dispose(); t.far.dispose(); } for (const x of stars) x.look.part?.clear(); stars = []; seconds.clear(); for (const m of materials) m.dispose(); materials.length = 0;
      troops.clear(); kits.clear(); live.clear(); spare.length = 0; picture?.texture.dispose(); picture = undefined; root.clear(); last = 0; watched = false;
    },
  };
}
