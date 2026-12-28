/** The wet roof over a city of neon, at night. The town has only as much light as Zap leaves it, and each bulb that burns gives a quarter of it back. Nothing is downloaded. */
import { BackSide, Color, Group, Mesh, ShaderMaterial, SphereGeometry } from "three";
import { createHome } from "../../home/index.ts";
import { loadHome } from "../../home/models.ts";
import { drawSectors } from "../../home/ring.ts";
import { SHADE, TIERS, look } from "../../kit.ts";
import { createAway } from "../away.ts";
import { createSwing } from "../mosaic/stuff.ts";
import type { WorldModule } from "../types.ts";
import { createBulbs } from "./bulbs.ts";
import { SHINES, createFloor, paintPlan } from "./floor.ts";
import { CITY, KEY } from "./light.ts";
import { createNeon } from "./neon.ts";
import { createRain } from "./rain.ts";
import { stuff } from "./stuff.ts";
import { buildThings, buildTown, railOf, signsOf } from "./things.ts";

function createSky(low: boolean): { mesh: Mesh; dispose(): void } {
  const g = new SphereGeometry(140, 24, 14), m = new ShaderMaterial({ name: "night sky", side: BackSide, depthWrite: false, defines: { ...(low && { PLAIN: 1 }) }, uniforms: { ...look }, vertexShader: "varying vec3 vP; void main() { vP = position; vec4 p = projectionMatrix * vec4(mat3(viewMatrix) * position, 1.); gl_Position = p.xyww; }", fragmentShader: `#define SHADE_FRAGMENT\n${SHADE}\n${CITY}\nvarying vec3 vP;
    void main() { gl_FragColor = vec4(shadeGrade(cityAt(normalize(vP), 0.)), 1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }` }), mesh = new Mesh(g, m); mesh.name = "sky"; mesh.frustumCulled = false; mesh.renderOrder = -1; return { mesh, dispose() { g.dispose(); m.dispose(); } };
}
/** So much light stays in a dark quarter while Zap has the rest. */
const LEFT = 0.16;

export const createWorld: WorldModule["createWorld"] = async ({ tier, spec, rest }) => {
  const root = new Group(), made: { dispose(): void }[] = [], keep = <T extends { dispose(): void }>(x: T): T => { made.push(x); return x; }, free = () => { for (const x of made) x.dispose(); };
  const low = tier === "low", loading = loadHome(tier); loading.catch(() => {});
  try {
    const plan = keep(paintPlan(TIERS[tier].picture, spec)); plan.anisotropy = tier === "high" ? 8 : low ? 2 : 4; await rest(0.3);
    const boards = spec.solids.filter((s) => s.bouncy), signs = signsOf(spec), power = { x: 1, y: 1, z: 1, w: 1 }, material = keep(stuff(boards, power)), swing = createSwing(material);
    const things = new Mesh(keep(buildThings(spec, low)), material); things.name = "things"; await rest(0.5); const town = new Mesh(keep(buildTown(signs, low)), material); town.name = "town"; drawSectors(town); drawSectors(things); await rest(0.65);
    const neon = keep(createNeon([...signs, ...railOf()], plan, power, low)); await rest(0.8);
    const colors = Array.from({ length: SHINES }, (_, i) => (i < SHINES - 1 ? new Color(1.6, 1.08, 0.22) : new Color(0.25, 0.95, 1.4))), floor = keep(createFloor(plan, tier, colors)), sky = keep(createSky(low)), bulbs = keep(createBulbs(low)), rain = keep(createRain(low ? 70 : tier === "mid" ? 160 : 260)); await rest(0.9);
    const homeModels = await loading, home = keep(createHome(homeModels, spec, 0.5)), { pos, turn, w, d, h } = spec.jail, prison = createAway([{ id: "jail", look: "jail", pos, turn, h, shape: { kind: "box", w, d } }], () => 0.9);
    root.add(sky.mesh, floor.mesh, things, town, ...neon.meshes, ...bulbs.meshes, rain.mesh, home.root);
    return {
      root, bytes: homeModels.bytes, glow: 0.094, opens: true, jailOpens: true,
      light() {
        look.uKey.value.set(...KEY); look.uKeyColor.value.setRGB(0.78, 0.98, 1.38); look.uFillUp.value.setRGB(0.42, 0.40, 0.78); look.uFillDown.value.setRGB(0.40, 0.20, 0.46); look.uFront.value.setRGB(0.52, 0.48, 0.56); look.uRimColor.value.setRGB(0.55, 1.15, 1.6);
        look.uHazeColor.value.setRGB(0.047, 0.029, 0.136); look.uHazeKey.value.setRGB(0.05, 0.12, 0.28); look.uHaze.value.set(0.007, 26, 0.4); look.uSkyLow.value.setRGB(0.42, 0.34, 0.72); look.uSkyHigh.value.setRGB(0.05, 0.06, 0.20);
        look.uShadeTint.value.setRGB(0.98, 0.98, 1.08); look.uLightTint.value.setRGB(1.02, 1, 0.98); look.uGrade.value.set(1.115, 1.13, 0.27, 1.08); look.uShadeInk.value.set(0.010, 0.010, 0.045, 0); look.uFarCrook.value.set(0.35, 0.9, 1.2, 0.35);
      },
      frame(dt, state, events, _alpha, time, eye) {
        prison.frame(dt, eye); home.hideJail(prison.gone[0]); home.frame(dt, state, events, time); swing(dt, events); bulbs.frame(dt, state, events, time, eye);
        // At the boss the town is as dark as he is bright. Everything is bright again when he sits in the jail.
        const boss = state.boss, stolen = !!boss && state.phase !== "won" && boss.act !== "jailed", all = state.spark?.bulbs ?? [], none = all.filter((b) => b.used).length, share = all.filter((b) => b.used).reduce((sum, b) => sum + b.on, 0) / Math.max(1, none);
        (["x", "y", "z", "w"] as const).forEach((k, i) => { const goal = !stolen ? 1 : LEFT + (1 - LEFT) * (i < none ? all[i].on : share); power[k] += (goal - power[k]) * Math.min(1, dt * 3.5); });
        const all4 = (power.x + power.y + power.z + power.w) / 4; floor.town.value = 0.35 + 0.65 * all4; look.uGrade.value.w = 0.80 + 0.28 * all4;
        for (let i = 0; i < SHINES - 1; i++) { const s = bulbs.shine(i); floor.shines[i].at.set(s.at[0], s.at[1], s.at[2], s.on); look.uSpot.value[i].set(s.at[0], s.at[1], s.at[2], s.on * 0.85); look.uSpotLook.value[i].set(1.9, 1.3, 0.22, 4.2); }
        const z = boss && boss.act !== "jailed" ? 1 - 0.8 * (boss.x.dim ?? 0) : 0; floor.shines[SHINES - 1].at.set(boss?.pos[0] ?? 0, (boss?.pos[1] ?? 0) + 1.2, boss?.pos[2] ?? 0, z * 0.8); look.uSpot.value[4].set(boss?.pos[0] ?? 0, 1.4, boss?.pos[2] ?? 0, z * 0.7); look.uSpotLook.value[4].set(0.25, 1.1, 1.6, 3.6);
      },
      setTier() {}, dispose() { look.uFarCrook.value.set(0, 0, 0, 0); free(); },
    };
  } catch (e) { await loading.catch(() => {}); free(); throw e; }
};
