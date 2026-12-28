/** Block Town: a play mat on a wooden floor, with houses, gates and drums of painted blocks around it, in the light of the morning. Nothing is downloaded. */
import { BackSide, Group, Matrix4, Mesh, ShaderMaterial, SphereGeometry } from "three";
import type { GameEvent, GameState } from "../../../contract.ts";
import { createHome } from "../../home/index.ts";
import { loadHome } from "../../home/models.ts";
import { drawSectors } from "../../home/ring.ts";
import { SHADE, TIERS, look } from "../../kit.ts";
import { createAway } from "../away.ts";
import type { WorldModule } from "../types.ts";
import { createFloor, printMat } from "./floor.ts";
import { KEY, MORNING } from "./light.ts";
import { createStacks } from "./stacks.ts";
import { buildThings, buildToys } from "./things.ts";
import { wood } from "./wood.ts";

function createSky(low: boolean): { mesh: Mesh; dispose(): void } {
  const g = new SphereGeometry(140, 24, 14), m = new ShaderMaterial({ name: "morning", side: BackSide, depthWrite: false, defines: { ...(low && { PLAIN: 1 }) }, uniforms: { ...look }, vertexShader: "varying vec3 vP; void main() { vP = position; vec4 p = projectionMatrix * vec4(mat3(viewMatrix) * position, 1.); gl_Position = p.xyww; }", fragmentShader: `#define SHADE_FRAGMENT\n${SHADE}\n${MORNING}\nvarying vec3 vP;
    void main() { gl_FragColor = vec4(shadeGrade(morningAt(normalize(vP))), 1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }` }), mesh = new Mesh(g, m); mesh.name = "sky"; mesh.frustumCulled = false; mesh.renderOrder = -1; return { mesh, dispose() { g.dispose(); m.dispose(); } };
}
/** Side of the tower where the hero has to stand, as the rules say it (`PLACE`). */
const FAR = 3.1, STANDS = new Set(["still", "hop", "tip", "stand"]);

export const createWorld: WorldModule["createWorld"] = async ({ tier, spec, rest }) => {
  const root = new Group(), made: { dispose(): void }[] = [], keep = <T extends { dispose(): void }>(x: T): T => { made.push(x); return x; }, free = () => { for (const x of made) x.dispose(); };
  const low = tier === "low", loading = loadHome(tier); loading.catch(() => {});
  try {
    const print = keep(printMat(TIERS[tier].picture, spec)); print.anisotropy = tier === "high" ? 8 : low ? 2 : 4; await rest(0.35);
    const drums = spec.solids.filter((s) => s.bouncy), since = drums.map(() => 9), bones = Array.from({ length: drums.length + 1 }, () => new Matrix4()), a = new Matrix4();
    const material = keep(wood({ bones, see: true })), things = new Mesh(keep(buildThings(spec, !low)), material); things.name = "things"; await rest(0.55); const toys = new Mesh(keep(buildToys(!low)), material); toys.name = "toys"; toys.frustumCulled = false; things.frustumCulled = false; drawSectors(toys); drawSectors(things); await rest(0.75);
    const stacks = keep(createStacks()), floor = keep(createFloor(print)), sky = keep(createSky(low)); await rest(0.9);
    const homeModels = await loading, home = keep(createHome(homeModels, spec, 0.35)), { pos, turn, w, d, h } = spec.jail, prison = createAway([{ id: "jail", look: "jail", pos, turn, h, shape: { kind: "box", w, d } }], () => 0.9);
    root.add(sky.mesh, floor.mesh, things, toys, stacks.mesh, home.root);
    /** A drum is pressed flat and springs up again. */
    const swing = (dt: number, events: GameEvent[]) => { for (const e of events) if (e.type === "bounce" || e.type === "ballBounce") drums.forEach((s, i) => { if (Math.hypot(s.pos[0] - e.pos[0], s.pos[2] - e.pos[2]) < 2.4) since[i] = 0; }); since.forEach((t, i) => { if (t > 2) return; since[i] += dt; const k = t > 1.8 ? 0 : Math.exp(-t * 4) * Math.cos(t * 19) * Math.min(1, t * 14) * 0.14, { pos: p } = drums[i]; bones[i + 1].makeTranslation(p[0], 0, p[2]).multiply(a.makeScale(1 + k * 0.6, 1 - k, 1 + k * 0.6)).multiply(a.makeTranslation(-p[0], 0, -p[2])); }); };
    const ring = (dt: number, state: GameState) => {
      const b = state.boss?.id === "tower" ? state.boss : null, p = b && STANDS.has(b.act) && !b.x.demo ? b.parts?.find((q) => q.act === "loose") : undefined, to = floor.stand; to.w += ((p ? 1 : 0) - to.w) * Math.min(1, dt * 9);
      if (b && p) { to.x = b.pos[0] + Math.sin(p.heading) * FAR; to.y = b.pos[2] - Math.cos(p.heading) * FAR; to.z = p.heading; } if (!b) to.w = 0;
    };
    return {
      root, bytes: homeModels.bytes, glow: 0.08, opens: true, jailOpens: true,
      light() {
        look.uKey.value.set(...KEY); look.uKeyColor.value.setRGB(1.10, 0.96, 0.72); look.uFillUp.value.setRGB(0.34, 0.43, 0.60); look.uFillDown.value.setRGB(0.34, 0.31, 0.27); look.uFront.value.setRGB(0.22, 0.21, 0.22); look.uRimColor.value.setRGB(0.95, 0.95, 0.90);
        look.uHazeColor.value.setRGB(0.46, 0.62, 0.76); look.uHazeKey.value.setRGB(0.80, 0.78, 0.70); look.uHaze.value.set(0.006, 30, 0.22); look.uSkyLow.value.setRGB(0.72, 0.82, 0.90); look.uSkyHigh.value.setRGB(0.36, 0.58, 0.90);
        look.uShadeTint.value.setRGB(0.95, 0.98, 1.07); look.uLightTint.value.setRGB(1.02, 1, 0.97); look.uGrade.value.set(1.14, 1.08, 0.22, 1); look.uShadeInk.value.set(0.05, 0.08, 0.16, 0); look.uFarCrook.value.set(0, 0, 0, 0);
      },
      frame(dt, state, events, _alpha, time, eye) { prison.frame(dt, eye); home.hideJail(prison.gone[0]); home.frame(dt, state, events, time); swing(dt, events); stacks.show(state); ring(dt, state); },
      setTier() {}, dispose: free,
    };
  } catch (e) { await loading.catch(() => {}); free(); throw e; }
};
