/** World 4: a toy town of cardboard and printed tin, inside an open box on a work table. Everything is made while it loads, nothing is downloaded. */
import { BackSide, Group, Mesh, MirroredRepeatWrapping, ShaderMaterial, SphereGeometry } from "three";
import { createHome } from "../../home/index.ts";
import { loadHome } from "../../home/models.ts";
import { drawSectors } from "../../home/ring.ts";
import { SHADE, TIERS, look } from "../../kit.ts";
import type { V3 } from "../../../contract.ts";
import { createAway } from "../away.ts";
import type { WorldModule } from "../types.ts";
import { createCards } from "./cards.ts";
import { createGround, paintGround } from "./ground.ts";
import { createLava } from "./lava.ts";
import { printSheet } from "./prints.ts";
import { makeGrain, toy } from "./toy.ts";
import { buildRings, buildTown, tallOf } from "./town.ts";
import { WALL } from "./size.ts";

/** Toward the lamp on the table: from the left and a little from the front, low, so that the houses throw long shade across the street. */
const heading = 1.95, height = 0.48, KEY: V3 = [-Math.sin(heading) * Math.cos(height), Math.sin(height), -Math.cos(heading) * Math.cos(height)];

/** The room behind the box, far out of focus: a warm wall, a shelf, and a window with soft light. */
const ROOM = /* glsl */ `
#define SHADE_FRAGMENT
${SHADE}
varying vec3 vP; void main() { vec3 d = normalize(vP); float up = d.y, a = atan(d.x, -d.z); vec3 col = mix(vec3(.15, .10, .10), vec3(.06, .045, .075), smoothstep(0., .8, up));
  float pane = smoothstep(.62, .30, abs(a + .9)) * smoothstep(.05, .22, up) * (1. - smoothstep(.55, .75, up)); col += vec3(1.0, .86, .62) * pane * .7;
  for (int i = 0; i < 5; i++) { vec2 c = vec2(-.1 + float(i) * .62 - 1.2 * step(3.5, float(i)), .30 + .06 * sin(float(i) * 4.)); float r = length(vec2((a - c.x) * .9, up - c.y)); col += vec3(.9, .62, .38) * (1. - smoothstep(.055, .085, r)) * .30; }
  gl_FragColor = vec4(shadeGrade(col), 1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;

/** The light of the lava on everything beside it: place, color, how far, how strong. They take the first two lights of the lanterns, which this town does not have. */
const GLOW: { at: V3; color: V3; far: number; power: number }[] = [{ at: [11.5, 5, -21.5], color: [2.6, 0.62, 0.08], far: 9.5, power: 1 }, { at: [13.5, 11, -27], color: [2.4, 0.6, 0.08], far: 9, power: 0.9 }];

export const createWorld: WorldModule["createWorld"] = async ({ tier, spec, rest }) => {
  const root = new Group(), made: { dispose(): void }[] = [], keep = <T extends { dispose(): void }>(x: T): T => { made.push(x); return x; }, free = () => { for (const x of made) x.dispose(); };
  const low = tier === "low", side = TIERS[tier].picture, smooth = tier === "high" ? 8 : low ? 2 : 4, loading = loadHome(tier); loading.catch(() => {});
  // `rest` throws when the player has chosen another level in the meantime. Then everything that exists so far is freed.
  try {
    const print = keep(printSheet(side, smooth)); await rest(0.2); const grain = keep(makeGrain(smooth)); await rest(0.3);
    const floor = keep(paintGround(side, low ? 4 : 8, spec, KEY)); floor.wrapS = floor.wrapT = MirroredRepeatWrapping; await rest(0.5);
    const { shape, streams } = buildTown(spec); keep(shape); await rest(0.7); const homeModels = await loading, home = keep(createHome(homeModels, spec, 0.3));
    const tall = tallOf(spec), away = createAway(tall), still = keep(toy(print, grain)), town = new Mesh(shape, keep(toy(print, grain, { HOUSES: `${tall.length}` }, { uGone: { value: away.gone } }))); town.name = "town"; drawSectors(town);
    const ground = keep(createGround(floor, grain, WALL + 1)), lava = keep(createLava(streams, grain)), rings = new Mesh(keep(buildRings(spec)), still); rings.name = "rings";
    const cards = keep(createCards(spec, print, grain)); await rest(0.95);
    const dome = keep(new SphereGeometry(120, 24, 12)), room = new Mesh(dome, keep(new ShaderMaterial({ side: BackSide, depthWrite: false, uniforms: { ...look }, vertexShader: "varying vec3 vP; void main() { vP = position; vec4 p = projectionMatrix * vec4(mat3(viewMatrix) * position, 1.); gl_Position = p.xyww; }", fragmentShader: ROOM }))); room.name = "room"; room.frustumCulled = false; room.renderOrder = -1;
    root.add(room, ground.mesh, town, rings, lava.mesh, ...cards.meshes, home.root);
    const bytes = 2 * side * side * 4 * 4 / 3 + 256 * 256 * 4 * 4 / 3 + homeModels.bytes;
    return {
      root, bytes, glow: 0.11, opens: true,
      light() {
        GLOW.forEach((g, i) => { look.uSpot.value[i].set(...g.at, g.power); look.uSpotLook.value[i].set(...g.color, g.far); });
        look.uKey.value.set(...KEY); look.uKeyColor.value.setRGB(2.2, 1.5, 0.80); look.uFillUp.value.setRGB(0.18, 0.17, 0.34); look.uFillDown.value.setRGB(0.20, 0.12, 0.11); look.uFront.value.setRGB(0.14, 0.12, 0.16);
        look.uRimColor.value.setRGB(1.5, 1.1, 0.7); look.uHazeColor.value.setRGB(0.18, 0.13, 0.22); look.uHazeKey.value.setRGB(0.42, 0.27, 0.18); look.uHaze.value.set(0.005, 28, 0.25);
        look.uSkyLow.value.setRGB(0.62, 0.44, 0.34); look.uSkyHigh.value.setRGB(0.13, 0.10, 0.17); look.uGrade.value.set(1.06, 1.08, 0.34, 1); look.uShadeInk.value.set(0.035, 0.016, 0.045, 0);
      },
      frame(dt, state, events, _alpha, time, eye) { away.frame(dt, eye); cards.frame(dt, state, events); home.frame(dt, state, events, time); GLOW.forEach((g, i) => { look.uSpot.value[i].w = g.power * (1 + 0.10 * Math.sin(time * 1.3 + i * 2) + 0.05 * Math.sin(time * 3.1 + i)); }); },
      setTier() {}, dispose: free,
    };
  } catch (e) { await loading.catch(() => {}); free(); throw e; }
};
