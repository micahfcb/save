/** World 5: felt and yarn, sewn on a quilt that is stretched in an embroidery hoop. The sun stands behind the hills, and every loose fiber catches it. Dyes, light and time of day of each round: looks.ts. Nothing is downloaded. */
import { BackSide, Group, Mesh, ShaderMaterial, SphereGeometry, Vector3, Vector4 } from "three";
import { createHome } from "../../home/index.ts";
import { loadHome } from "../../home/models.ts";
import { SHADE, TIERS, look } from "../../kit.ts";
import type { V3 } from "../../../contract.ts";
import { drawSectors } from "../../home/ring.ts";
import { createAway } from "../away.ts";
import { createBits } from "../popup/bits.ts";
import type { WorldModule } from "../types.ts";
import { createCushions } from "./cushions.ts";
import { createGround, paintQuilt } from "./ground.ts";
import { buildHills } from "./hills.ts";
import { lookOf } from "./looks.ts";
import { createPeppers } from "./peppers.ts";
import { createRims } from "./rims.ts";
import { buildThings } from "./things.ts";
import { makeFibers, wool } from "./wool.ts";

/** The sky is one more sheet of felt, pale and out of reach. */
const SKY = /* glsl */ `
#define SHADE_FRAGMENT
${SHADE}
uniform sampler2D uFibers; uniform vec3 uSun, uLow, uHigh, uGlow, uThread; varying vec3 vP;
void main() {
  vec3 d = normalize(vP); float a = atan(d.x, -d.z); vec4 f = texture2D(uFibers, vec2(a * 2.2, d.y * 2.6)); 
  vec3 col = mix(uLow, uHigh, smoothstep(-.02, .16, d.y)); float glow = max(dot(d, uSun), 0.); col = mix(col, uGlow, .85 * pow(glow, 30.));
  // Long rays are sewn on it with a running stitch, all from the sun.
  vec2 at = vec2(a - atan(uSun.x, -uSun.z), d.y - uSun.y); float r = length(at), turn = atan(at.y, at.x) / 6.2832 * 28., side = abs(fract(turn) - .5) / 28. * 6.2832 * r, px = max(length(fwidth(at)), 5e-4), dash = abs(fract(r * 13. + .5 * mod(floor(turn), 2.)) - .5);
  float sewn = (1. - smoothstep(.0024 - px, .0024 + px, side)) * (1. - smoothstep(.30, .30 + px * 13., dash)) * smoothstep(.15, .17, r) * (1. - smoothstep(.9, 1.5, r)); col *= .86 + .26 * f.b + .16 * (f.a - .5);
  #ifdef STARS
  // Instead of rays: stars of two or three crossed stitches, never two in one patch of the sky.
  vec2 q = vec2(a * 9., d.y * 11.), c = floor(q), k = fract(sin(vec2(dot(c, vec2(12.99, 78.2)), dot(c, vec2(39.3, 11.1)))) * 43758.5); float big = .07 + .11 * k.x * k.y, wide = length(fwidth(d)) * 11. / big; q = (fract(q) - .25 - k * .5) / big; float arm = min(abs(q.x), abs(q.y)), slant = min(abs(q.x + q.y), abs(q.x - q.y)) * .707, away = length(q);
  sewn = step(.45, fract(k.x * 7. + k.y * 3.)) * max((1. - smoothstep(.10, .10 + wide, arm)) * (1. - smoothstep(1., 1. + wide, away)), (1. - smoothstep(.08, .08 + wide, slant)) * (1. - smoothstep(.55, .55 + wide, away))) * (.7 + .3 * sin(uTime * (1. + k.x) + k.y * 6.));
  #endif
  col = mix(col, uThread, sewn * .85);
  gl_FragColor = vec4(shadeGrade(col), 1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;

export const createWorld: WorldModule["createWorld"] = async ({ tier, spec, setup, rest }) => {
  const root = new Group(), made: { dispose(): void }[] = [], keep = <T extends { dispose(): void }>(x: T): T => { made.push(x); return x; }, free = () => { for (const x of made) x.dispose(); };
  const style = lookOf(setup.round), [heading, height] = style.key, /** Toward the sun, high enough that things throw short shade toward the player. */ key: V3 = [Math.sin(heading) * Math.cos(height), Math.sin(height), -Math.cos(heading) * Math.cos(height)];
  keep({ dispose() { look.uFarCrook.value.set(0, 0, 0, 0); } });
  const low = tier === "low", side = TIERS[tier].picture, smooth = tier === "high" ? 8 : low ? 2 : 4, rich: Record<string, string> = low ? {} : { RICH: "1" }, loading = loadHome(tier); loading.catch(() => {});
  // `rest` throws when the player has chosen another level in the meantime. Then everything that exists so far is freed.
  try {
    const fibers = keep(makeFibers(smooth)); await rest(0.2); const quilt = keep(paintQuilt(side, smooth, spec, key, style.quilt)); await rest(0.45);
    const tall = spec.solids.filter((s) => s.h > 3.2), away = createAway(tall), { pos, turn, w, d, h } = spec.jail,
      // The camera may stand in the jail: with the hero before it, the open mouth of the sock would leave the picture if it climbed.
      prison = createAway([{ id: "jail", look: "jail", pos, turn, h, shape: { kind: "box", w, d } }], () => 0.9), gone = tall.map((s) => new Vector4(s.pos[0], s.pos[2], (s.shape.kind === "box" ? s.shape.w / 2 : s.shape.r) + 0.3, 0));
    const cloth = keep(wool(fibers, { ...rich, TALL: `${tall.length}` })); cloth.uniforms.uGone.value = gone;
    const things = new Mesh(keep(buildThings(spec, !low)), cloth); things.name = "things"; await rest(0.65); const hills = new Mesh(keep(buildHills(!low, style)), cloth); hills.name = "hills"; drawSectors(hills); await rest(0.8);
    const ground = keep(createGround(quilt, fibers, rich)), homeModels = await loading, home = keep(createHome(homeModels, spec, 0.34));
    const peppers = keep(createPeppers(spec, cloth, !low)), cushions = createCushions(spec, cloth), rims = createRims(cloth);
    const sky = new Mesh(keep(new SphereGeometry(120, 24, 12)), keep(new ShaderMaterial({ side: BackSide, depthWrite: false, defines: style.sky.stars ? { STARS: "1" } : {}, uniforms: { ...look, uFibers: { value: fibers }, uSun: { value: new Vector3(...style.sun.at).normalize() }, uLow: { value: style.sky.low }, uHigh: { value: style.sky.high }, uGlow: { value: style.sky.glow }, uThread: { value: style.sky.thread } }, vertexShader: "varying vec3 vP; void main() { vP = position; vec4 p = projectionMatrix * vec4(mat3(viewMatrix) * position, 1.); gl_Position = p.xyww; }", fragmentShader: SKY }))); sky.name = "sky"; sky.frustumCulled = false; sky.renderOrder = -1;
    const bits = style.bits ? keep(createBits(style.bits, low)) : null, still = new Vector4(); if (bits) root.add(bits.mesh);
    root.add(sky, ground.mesh, things, hills, ...peppers.meshes, home.root);
    return {
      root, bytes: (side * side + 512 * 512) * 4 * 4 / 3 + homeModels.bytes, glow: 0.07, opens: true, jailOpens: true,
      light() { look.uKey.value.set(...key); style.light(); },
      frame(dt, state, events, _alpha, time, eye) {
        away.frame(dt, eye); gone.forEach((g, i) => { g.w = away.gone[i]; });
        prison.frame(dt, eye); home.hideJail(prison.gone[0]); home.frame(dt, state, events, time);
        peppers.frame(dt, state, events, time, eye); cushions.frame(dt, events); rims.frame(state); bits?.frame(eye, state, still);
      },
      setTier() {}, dispose: free,
    };
  } catch (e) { await loading.catch(() => {}); free(); throw e; }
};
