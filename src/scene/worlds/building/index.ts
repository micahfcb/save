/** A building site on a sand table, in the evening. A crane holds a big magnet over the middle, and two pedals drop it. Nothing is downloaded. */
import { BackSide, Group, Mesh, ShaderMaterial, SphereGeometry } from "three";
import { createHome } from "../../home/index.ts";
import { loadHome } from "../../home/models.ts";
import { drawSectors } from "../../home/ring.ts";
import { SHADE, TIERS, look } from "../../kit.ts";
import { createAway } from "../away.ts";
import { createSwing } from "../mosaic/stuff.ts";
import type { WorldModule } from "../types.ts";
import { createCrane } from "./crane.ts";
import { createFloor, paintPlan } from "./floor.ts";
import { EVENING, KEY } from "./light.ts";
import { stuff } from "./stuff.ts";
import { buildThings, buildTown } from "./things.ts";

function createSky(low: boolean): { mesh: Mesh; dispose(): void } {
  const g = new SphereGeometry(140, 24, 14), m = new ShaderMaterial({ name: "evening sky", side: BackSide, depthWrite: false, defines: { ...(low && { PLAIN: 1 }) }, uniforms: { ...look }, vertexShader: "varying vec3 vP; void main() { vP = position; vec4 p = projectionMatrix * vec4(mat3(viewMatrix) * position, 1.); gl_Position = p.xyww; }", fragmentShader: `#define SHADE_FRAGMENT\n${SHADE}\n${EVENING}\nvarying vec3 vP;
    void main() { gl_FragColor = vec4(shadeGrade(eveningAt(normalize(vP))), 1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }` }), mesh = new Mesh(g, m); mesh.name = "sky"; mesh.frustumCulled = false; mesh.renderOrder = -1; return { mesh, dispose() { g.dispose(); m.dispose(); } };
}

export const createWorld: WorldModule["createWorld"] = async ({ tier, spec, rest }) => {
  const root = new Group(), made: { dispose(): void }[] = [], keep = <T extends { dispose(): void }>(x: T): T => { made.push(x); return x; }, free = () => { for (const x of made) x.dispose(); };
  const low = tier === "low", loading = loadHome(tier); loading.catch(() => {});
  try {
    const side = TIERS[tier].picture, plan = keep(paintPlan(side, spec)); plan.anisotropy = tier === "high" ? 8 : low ? 2 : 4; await rest(0.35);
    const material = keep(stuff(spec.solids.filter((s) => s.bouncy))), swing = createSwing(material);
    const things = new Mesh(keep(buildThings(spec, low)), material); things.name = "things"; await rest(0.55); const town = new Mesh(keep(buildTown(low)), material); town.name = "town"; drawSectors(town); drawSectors(things); await rest(0.75);
    const crane = keep(createCrane(spec, low)), floor = keep(createFloor(plan, tier, side)), sky = keep(createSky(low)); await rest(0.9);
    const homeModels = await loading, home = keep(createHome(homeModels, spec, 0.5)), { pos, turn, w, d, h } = spec.jail, prison = createAway([{ id: "jail", look: "jail", pos, turn, h, shape: { kind: "box", w, d } }], () => 0.9);
    root.add(sky.mesh, floor.mesh, things, town, crane.mesh, home.root);
    return {
      root, bytes: homeModels.bytes, glow: 0.10, opens: true, jailOpens: true,
      light() {
        look.uKey.value.set(...KEY); look.uKeyColor.value.setRGB(1.62, 0.98, 0.46); look.uFillUp.value.setRGB(0.27, 0.27, 0.52); look.uFillDown.value.setRGB(0.36, 0.22, 0.17); look.uFront.value.setRGB(0.34, 0.29, 0.33); look.uRimColor.value.setRGB(1.25, 0.80, 0.52);
        look.uHazeColor.value.setRGB(0.36, 0.22, 0.32); look.uHazeKey.value.setRGB(0.74, 0.42, 0.28); look.uHaze.value.set(0.010, 24, 0.55); look.uSkyLow.value.setRGB(0.70, 0.44, 0.36); look.uSkyHigh.value.setRGB(0.22, 0.24, 0.52);
        look.uShadeTint.value.setRGB(0.96, 0.96, 1.08); look.uLightTint.value.setRGB(1.03, 1, 0.96); look.uGrade.value.set(1.12, 1.08, 0.28, 1); look.uShadeInk.value.set(0.10, 0.06, 0.09, 0); look.uFarCrook.value.set(0, 0, 0, 0);
      },
      frame(dt, state, events, _alpha, time, eye) {
        prison.frame(dt, eye); home.hideJail(prison.gone[0]); home.frame(dt, state, events, time); swing(dt, events); crane.frame(dt, state, time); floor.magnet.copy(crane.now);
      },
      setTier() {}, dispose: free,
    };
  } catch (e) { await loading.catch(() => {}); free(); throw e; }
};
