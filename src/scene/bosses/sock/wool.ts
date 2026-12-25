/**
 * Knitted wool, felt and buttons. The stitches are in the relief, their colors in the picture (art/cast/sock.py).
 * This adds what makes them soft: fine fibers, a pale fuzz at the outline, and no highlight. Buttons keep theirs.
 */
import { DataTexture, LinearFilter, LinearMipmapLinearFilter, RepeatWrapping, RGBAFormat, type ShaderMaterial, type Texture } from "three";
import { clayFigures } from "../../cast/rig.ts";

/** Short hairs that lie in all directions. Red and green tilt the surface, blue makes some hairs lighter. Also for the sock as a hero. */
export function fibers(): DataTexture {
  const n = 128, high = new Float32Array(n * n); let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 1500; i++) { let x = rnd() * n, y = rnd() * n, a = rnd() * 6.283; const bend = (rnd() - 0.5) * 0.16, long = 12 + rnd() * 20; for (let j = 0; j < long; j++) { const k = (Math.floor(y + n) % n) * n + (Math.floor(x + n) % n); high[k] = Math.min(1.6, high[k] + 0.5 * Math.sin((j / long) * Math.PI)); x += Math.cos(a); y += Math.sin(a); a += bend; } }
  const data = new Uint8Array(n * n * 4), at = (x: number, y: number) => high[((y + n) % n) * n + ((x + n) % n)];
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const i = (y * n + x) * 4; data[i] = 128 + 60 * (at(x - 1, y) - at(x + 1, y)); data[i + 1] = 128 + 60 * (at(x, y - 1) - at(x, y + 1)); data[i + 2] = 70 + 90 * Math.min(1.6, at(x, y)); data[i + 3] = 255; }
  const t = new DataTexture(data, n, n, RGBAFormat); t.wrapS = t.wrapT = RepeatWrapping; t.minFilter = LinearMipmapLinearFilter; t.magFilter = LinearFilter; t.generateMipmaps = true; t.needsUpdate = true; return t;
}
let hairs: DataTexture | undefined;

export type WoolUniforms = { uDye: { value: Texture }; /** 0 to 1: how green he is. */ uSick: { value: number }; /** Lump in the sock: height, how thick, how long. */ uGulp: { value: { x: number; y: number; z: number } }; /** Metres that the leg gets thinner while he is long. */ uThin: { value: number }; /** 0 to 1: the lump glows red. */ uHot: { value: number }; /** 0 to 1: sprinkles stick to his lips and his tongue. */ uCandy: { value: number }; /** Dark wool turns green less than light wool does. This makes up for it. */ uLift: { value: number } };

export function woolFigure(pose: Texture, relief: Texture, u: WoolUniforms): ShaderMaterial {
  const m = clayFigures(pose, relief, {
    rim: 0.35, uniforms: u, vertexHead: "varying vec3 vWool; varying float vLump, vCandy; uniform vec3 uGulp; uniform float uThin;",
    // What he has swallowed moves down the sock as a lump. It pushes each stitch outward.
    shape: "vLump = 0.; if (uGulp.y > 0. && (abs(aPart.x - 2.) < .5 || abs(aPart.x - 5.) < .5)) { float d_ = (position.y - uGulp.x) / uGulp.z; if (position.y < 3.2) vLump = exp(-d_ * d_); if (position.z < .9 || position.y < 2.6) q.xyz += normal * vec3(1., .35, 1.) * uGulp.y * exp(-d_ * d_); } if (uThin != 0. && (abs(aPart.x - 2.) < .5 || abs(aPart.x - 5.) < .5)) q.xz -= normal.xz * uThin * smoothstep(.45, 1.1, position.y) * (1. - smoothstep(2.2, 3.1, position.y));",
    vertexMain: "float s_ = aPart.x; vCandy = (abs(s_ - 2.) < .5 ? 1. : abs(s_ - 10.) < .5 ? 1.3 : 0.) * smoothstep(.55, 1.05, dot(position - vec3(0., 3.36, 0.), vec3(0., .559, .829))); vWool = vec3(abs(s_ - 13.) < .5 || abs(s_ - 12.) < .5 || abs(s_ - 7.) < .5 ? 0. : 1., wiped ? 1. : 0., abs(s_ - 3.) < 1.5 && s_ != 3. ? 1. : 0.);",
    fragmentHead: "varying vec3 vWool; uniform sampler2D uDye; uniform float uSick, uHot, uCandy, uLift; varying float vLump, vCandy;",
    fragmentColor: `
  vec3 dye = vWool.y > .5 ? vTint * (.6 + .4 * shade) : texture2D(uDye, vUv).rgb;
  float gray = dot(dye, vec3(.3, .55, .15)); dye = mix(dye, mix(vec3(gray), vec3(.42, .72, .16) * (gray + uLift) * 1.7, .92), uSick * vWool.z * .85);
  base = dye * mix(1., .80 + .42 * grain.b, vWool.x); gloss = mix(.80, .05, vWool.x);
  // A pepper shines through the stitches on its way down.
  float hot = uHot * vLump * vLump * vWool.x; base = mix(base, vec3(1., .10, .03), hot * .7); glow = hot * .8;
  // Sprinkles: one short stick in most squares of a fine net, each with its own place, direction and color.
  if (uCandy * vCandy > .02) {
    vec2 g_ = vUv * 34., c_ = floor(g_); vec3 h_ = fract(sin(vec3(dot(c_, vec2(127.1, 311.7)), dot(c_, vec2(269.5, 183.3)), dot(c_, vec2(419.2, 371.9)))) * 43758.5453); vec2 d_ = vec2(cos(h_.x * 6.283), sin(h_.x * 6.283)), q_ = g_ - c_ - .5 - (h_.yz - .5) * .3; q_ -= d_ * clamp(dot(q_, d_), -.24, .24);
    float on_ = (1. - smoothstep(.10, .14, length(q_))) * step(fract(h_.x * 7. + h_.y), uCandy * vCandy); float k_ = fract(h_.z * 5.3) * 4.;
    base = mix(base, k_ < 1. ? vec3(.95, .08, .30) : k_ < 2. ? vec3(.10, .55, .95) : k_ < 3. ? vec3(1., .72, .05) : vec3(.98, .95, .92), on_); gloss = mix(gloss, .6, on_);
  }`,
    fragmentEnd: `
  if (vWool.x > .5) { float edge = pow(1. - ndv, 2.2); col += (base * .75 + .10) * (around + uFront * .6 + vWarm * .4) * edge * (.55 + .7 * grain.b) * (.35 + .65 * shade); }`,
  });
  m.uniforms.uGrain = { value: hairs ??= fibers() }; m.uniforms.uGrainScale.value = 26; m.uniforms.uGrainDepth.value = 0.35; return m;
}
