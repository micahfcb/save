/** World 5: felt and yarn, sewn on a quilt that is stretched in an embroidery hoop. Bright spring morning: the sun stands behind the hills, and every loose fiber catches it. Nothing is downloaded. */
import { BackSide, Group, Mesh, ShaderMaterial, SphereGeometry } from "three";
import { createHome } from "../../home/index.ts";
import { loadHome } from "../../home/models.ts";
import { SHADE, TIERS, look } from "../../kit.ts";
import type { V3 } from "../../../contract.ts";
import type { WorldModule } from "../types.ts";
import { createCushions } from "./cushions.ts";
import { createGround, paintQuilt } from "./ground.ts";
import { buildHills } from "./hills.ts";
import { createPeppers } from "./peppers.ts";
import { buildThings } from "./things.ts";
import { makeFibers, wool } from "./wool.ts";

/** Toward the sun: behind the hills, right of the jail, high enough that things throw short shade toward the player. */
const heading = 0.62, height = 0.72, KEY: V3 = [Math.sin(heading) * Math.cos(height), Math.sin(height), -Math.cos(heading) * Math.cos(height)];

/** The sky is one more sheet of felt, pale and out of reach. */
const SKY = /* glsl */ `
#define SHADE_FRAGMENT
${SHADE}
uniform sampler2D uFibers; varying vec3 vP;
void main() {
  vec3 d = normalize(vP); float a = atan(d.x, -d.z); vec4 f = texture2D(uFibers, vec2(a * 2.2, d.y * 2.6)); vec3 sun = normalize(vec3(.29, .10, -.95));
  vec3 col = mix(vec3(.86, 1.02, .92), vec3(.20, .58, .74), smoothstep(-.02, .16, d.y)); float glow = max(dot(d, sun), 0.); col = mix(col, vec3(1.30, 1.10, .74), .85 * pow(glow, 30.));
  // Long rays are sewn on it with a running stitch, all from the sun.
  vec2 at = vec2(a - .296, d.y - .100); float r = length(at), turn = atan(at.y, at.x) / 6.2832 * 28., side = abs(fract(turn) - .5) / 28. * 6.2832 * r, px = max(length(fwidth(at)), 5e-4), dash = abs(fract(r * 13. + .5 * mod(floor(turn), 2.)) - .5);
  float sewn = (1. - smoothstep(.0024 - px, .0024 + px, side)) * (1. - smoothstep(.30, .30 + px * 13., dash)) * smoothstep(.15, .17, r) * (1. - smoothstep(.9, 1.5, r)); col *= .86 + .26 * f.b + .16 * (f.a - .5); col = mix(col, vec3(1.7, 1.30, .72), sewn * .85);
  gl_FragColor = vec4(shadeGrade(col), 1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;

export const createWorld: WorldModule["createWorld"] = async ({ tier, spec, rest }) => {
  const root = new Group(), made: { dispose(): void }[] = [], keep = <T extends { dispose(): void }>(x: T): T => { made.push(x); return x; }, free = () => { for (const x of made) x.dispose(); };
  const low = tier === "low", side = TIERS[tier].picture, smooth = tier === "high" ? 8 : low ? 2 : 4, rich: Record<string, string> = low ? {} : { RICH: "1" }, loading = loadHome(tier); loading.catch(() => {});
  // `rest` throws when the player has chosen another level in the meantime. Then everything that exists so far is freed.
  try {
    const fibers = keep(makeFibers(smooth)); await rest(0.2); const quilt = keep(paintQuilt(side, smooth, spec, KEY)); await rest(0.45);
    const cloth = keep(wool(fibers, rich)), things = new Mesh(keep(buildThings(spec, !low)), cloth); things.name = "things"; await rest(0.65); const hills = new Mesh(keep(buildHills(!low)), cloth); hills.name = "hills"; await rest(0.8);
    const ground = keep(createGround(quilt, fibers, rich)), homeModels = await loading, home = keep(createHome(homeModels, spec, 0.34));
    const peppers = keep(createPeppers(spec, cloth, !low)), cushions = createCushions(spec, cloth);
    const sky = new Mesh(keep(new SphereGeometry(120, 24, 12)), keep(new ShaderMaterial({ side: BackSide, depthWrite: false, uniforms: { ...look, uFibers: { value: fibers } }, vertexShader: "varying vec3 vP; void main() { vP = position; vec4 p = projectionMatrix * vec4(mat3(viewMatrix) * position, 1.); gl_Position = p.xyww; }", fragmentShader: SKY }))); sky.name = "sky"; sky.frustumCulled = false; sky.renderOrder = -1;
    root.add(sky, ground.mesh, things, hills, ...peppers.meshes, home.root);
    return {
      root, bytes: (side * side + 512 * 512) * 4 * 4 / 3 + homeModels.bytes, glow: 0.07,
      light() {
        look.uKey.value.set(...KEY); look.uKeyColor.value.setRGB(1.72, 1.40, 0.96); look.uFillUp.value.setRGB(0.34, 0.46, 0.52); look.uFillDown.value.setRGB(0.26, 0.26, 0.22); look.uFront.value.setRGB(0.40, 0.35, 0.32);
        look.uRimColor.value.setRGB(1.5, 1.3, 1.0); look.uHazeColor.value.setRGB(0.46, 0.68, 0.70); look.uHazeKey.value.setRGB(0.95, 0.82, 0.62); look.uHaze.value.set(0.010, 26, 0.28);
        look.uSkyLow.value.setRGB(0.85, 0.80, 0.70); look.uSkyHigh.value.setRGB(0.45, 0.66, 0.74); look.uGrade.value.set(1.20, 1.20, 0.22, 0.82); look.uShadeInk.value.set(0.05, 0.11, 0.14, 0);
      },
      frame(dt, state, events, _alpha, time) {
        home.frame(dt, state, events, time);
        peppers.frame(dt, state, time); cushions.frame(dt, events);
      },
      setTier() {}, dispose: free,
    };
  } catch (e) { await loading.catch(() => {}); free(); throw e; }
};
