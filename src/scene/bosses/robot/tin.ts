/**
 * Printed tin and lava. The color comes from a picture (art/cast/robot.py), the wear from the alpha of the relief:
 * where it is above `uWorn`, the print is gone and the bare sheet shines through. Tin mirrors the sky of the place where it stands.
 */
import { Color, DataTexture, type ShaderMaterial, type Texture } from "three";
import { clayFigures } from "../../cast/rig.ts";
import { clay } from "../../cast/clay.ts";

/** Lava for children: warm goo with dark skin that breaks open. It moves in steps, like everything here that is animated by hand. */
const LAVA = /* glsl */ `
vec4 lavaAt(vec3 p) {
  float t = floor(uTime * 12.) / 12.; p *= 4.2; p.y += t * .5;
  p += 1.1 * sin(p.yzx * 1.3 + vec3(t * .9, 0., 1.7)); p += .5 * sin(p.zxy * 2.7 + vec3(0., 2.1, t * 1.1));
  float n = .5 + .5 * sin(p.x + sin(p.y)) * sin(p.z * 1.1 + 1.3 * sin(p.x * .7)), skin = 1. - smoothstep(.16, .26, n), hot = smoothstep(.45, .95, n);
  vec3 c = mix(vec3(.95, .17, .012), vec3(1., .55, .05), hot); return vec4(mix(c, vec3(.30, .035, .012), skin * .85), (1. - skin) * (.55 + .75 * hot));
}`;

const COLOR = /* glsl */ `
  float sheet = 0.;
  if (vTin.w < .5) {
    float wear = texture2D(uRelief, vUv).a, w = fwidth(wear) + .015; sheet = smoothstep(uWorn - w, uWorn + w, wear);
    float lip = 1. - smoothstep(0., .045 + w, abs(wear - uWorn + .03));
    vec3 ink = vSticky > .5 ? vTint : texture2D(uPrint, vUv).rgb; base = mix(ink * (1. - .45 * lip), mix(vec3(.46, .49, .53), ink * 1.25, vMetal), sheet); sheet = max(sheet, vMetal);
    gloss = mix(.72, .82, sheet);
  } else if (vTin.w < 1.5) { vec4 l = lavaAt(vTin.xyz); base = l.rgb; glow = l.a * (1. + uHeat); gloss = .75; }
  else if (vTin.w < 2.5) {
    // The stove window: how much lava is left. Three marks at the side count the shots.
    vec2 e = vUv * 2. - 1.; float t = floor(uTime * 12.) / 12., high = uLava * 1.9 - .95 + (.05 + .07 * uHeat) * sin(e.x * 5. + t * 5.) + .025 * sin(e.x * 13. - t * 9.), under = 1. - smoothstep(high - .03, high + .03, e.y);
    vec4 l = lavaAt(vTin.xyz * 1.4); float crest = smoothstep(high - .22, high, e.y) * under; vec3 dark = vec3(.05, .02, .025) + vec3(.55, .13, .02) * (.15 + uLava) * smoothstep(1.3, .0, e.y - high);
    base = mix(dark, mix(l.rgb, vec3(1., .72, .16), crest * .8), under); glow = mix(.35, max(l.a, crest * 1.2) * (1. + uHeat), under);
    float mark = step(.60, e.x) * step(e.x, .84) * step(abs(abs(e.y) - .0 - step(.3, abs(e.y)) * .55), .045); base = mix(base, vec3(.96, .90, .76), mark); glow = mix(glow, .2, mark); gloss = .95;
  }`;

/** `sheet` 1 is bare metal: it has little color of its own, and mostly shows its surroundings. */
const SHINE = /* glsl */ `
  if (vTin.w < .5 || vTin.w > 1.5) {
    vec3 r = reflect(-v, nn); vec3 sky = skyMirror(r, .12); float ground = smoothstep(-.12, .02, r.y), side = smoothstep(.62, .80, dot(r, front)) * (1. - .55 * smoothstep(.0, .08, abs(fract(r.y * 1.6 + .1) - .5) - .40));
    sky = mix(uFillDown * 1.1 + uFront * .25, sky * .95, ground) * mix(1., .55, smoothstep(.10, .0, abs(r.y - .02))) + (uFront * 2.2 + uKeyColor * .35) * side;
    vec3 tone = mix(vec3(1.), base * 1.35, .85); float skin = .045 + .40 * pow(1. - ndv, 4.);
    col = mix(col + sky * skin * mix(.5, 1., shade), col * .30 + sky * tone * mix(.35, 1., shade), sheet * (1. - step(1.5, vTin.w)));
  }`;

export type TinUniforms = { uPrint: { value: Texture }; uWorn: { value: number }; uLava: { value: number }; uHeat: { value: number } };
/** Shared by all visits, so that no level leaves one behind. */
let flat: DataTexture | undefined;
const plain = () => { if (!flat) { flat = new DataTexture(new Uint8Array([128, 128, 128, 255]), 1, 1); flat.needsUpdate = true; } return flat; };

export function tinFigure(pose: Texture, relief: Texture, u: TinUniforms): ShaderMaterial {
  const m = clayFigures(pose, relief, {
    rim: 1.1, iris: "#2b5f73", uniforms: u,
    vertexHead: "varying vec4 vTin; varying float vSticky, vMetal;",
    vertexMain: "float s_ = aPart.x; vTin = vec4(position, s_ > 13.5 || abs(s_ - 9.) < .5 ? 1. : abs(s_ - 10.) < .5 ? 2. : abs(s_ - 11.) < .5 ? 3. : 0.); vMetal = abs(s_ - 12.5) < .6 ? 1. : 0.; vSticky = wiped ? 1. : 0.;".replace("s_ > 13.5", "abs(s_ - 14.) < .5"),
    fragmentHead: `varying vec4 vTin; varying float vSticky, vMetal; uniform sampler2D uPrint; uniform float uWorn, uLava, uHeat;${LAVA}`, fragmentColor: COLOR, fragmentEnd: SHINE,
  });
  // The grain is for fingers. Pressed sheet has none.
  m.uniforms.uGrain = { value: plain() }; m.uniforms.uGrainDepth.value = 0; return m;
}

/** Lava outside of him: balls, drops and puddles. aCool: x 0 hot to 1 dark, y its own number, so that no two look the same. */
export function lavaMaterial(uHeat: { value: number }): ShaderMaterial {
  return clay({
    grain: "box", grainScale: 0.6, grainDepth: 0.3, gloss: 0.75, rim: 0.6, color: new Color("#ffffff"), uniforms: { uHeat },
    vertexHead: "attribute vec2 aCool; varying vec4 vRest;", vertexMain: "vRest = vec4(position + aCool.y, aCool.x);",
    fragmentHead: `varying vec4 vRest; uniform float uHeat;${LAVA}`,
    fragmentColor: /* glsl */ `
  vec4 l = lavaAt(vRest.xyz * .8); base = l.rgb; glow = l.a * (1. + uHeat);
  // A crust grows from many places at once. In the end only thin cracks are warm, and they breathe.
  vec3 q = vRest.xyz * 2.6; q += .9 * sin(q.yzx * 1.4 + vec3(.3, 1.9, 4.)); float cell = abs(sin(q.x + .7 * sin(q.z)) + sin(q.y * 1.1) + sin(q.z * .9 + .8 * sin(q.x))) / 3.;
  float cool = vRest.w, wide = mix(1.05, .045, pow(cool, .55)), crust = smoothstep(wide - .035, wide + .035, cell) * smoothstep(0., .08, cool); vec3 rock = mix(vec3(.075, .060, .075), vec3(.020, .017, .026), smoothstep(.0, .5, cell)) * (.7 + .7 * grain.b);
  float warm = mix(1., .62 + .30 * sin(uTime * 3.), cool); base = mix(mix(base, vec3(1., .36, .03), cool * .8), rock, crust); glow = mix(glow * warm + cool * .6, 0., crust); gloss = mix(gloss, .42, crust);`,
  });
}
