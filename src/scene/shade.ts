/**
 * The one light that every material shares: the moon key, the soft fill, the lanterns, the rim, the haze, the grade and
 * the tone curve. There are no light objects in the scene. Everything is computed here, so that all tiers and all
 * materials agree.
 *
 * Two ways to use it:
 *  - Built-in material: make a MeshLambertMaterial (map, normalMap, vertexColors, skins and instances all work) and call
 *    `finish(material, { ... })` once.
 *  - Own shader: `uniforms: { ...look, mine }`, put `SHADE` at the top of the shader and `#define SHADE_FRAGMENT` before it
 *    in the fragment shader. Compute the light with `shadeLight(worldPos, worldNormal)`, then end with
 *        gl_FragColor = shadeBlend(vec4(premultipliedColour, alpha), worldPos);
 *        #include <tonemapping_fragment>
 *        #include <colorspace_fragment>
 *
 * Colours are linear light. 1.0 is a white wall in full moonlight, lantern glass goes to 4 and more.
 * Only the scene writes the values in `look`. Everybody else reads them.
 */
import { Color, ShaderChunk, Vector2, Vector3, Vector4, type Material, type MeshLambertMaterial } from "three";

/** Lanterns and other warm lights. Unused ones have `w` 0. */
export const SPOTS = 6;

export const look = {
  uTime: { value: 0 },
  /** Direction toward the moon, and its colour. */
  uKey: { value: new Vector3(-0.55, 0.55, -0.63).normalize() }, uKeyColor: { value: new Color(0.95, 1.1, 1.45) },
  /** Soft light from above and from the ground. */
  uFillUp: { value: new Color(0.42, 0.55, 0.95) }, uFillDown: { value: new Color(0.2, 0.22, 0.4) },
  /** A weak wide light that comes over the shoulder of the camera, so that a back in the moon's shade keeps its form. */
  uFront: { value: new Color(0.42, 0.4, 0.46) },
  uRimColor: { value: new Color(0.62, 0.85, 1.35) },
  /** In dark places: a light edge on crooks who are far away. rgb its colour, w how much brighter their clay gets. All 0: off. The world that sets it puts it back in its `dispose`. */
  uFarCrook: { value: new Vector4(0, 0, 0, 0) },
  /** xyz place, w how bright, 0 to 1. */
  uSpot: { value: Array.from({ length: SPOTS }, () => new Vector4(0, -99, 0, 0)) },
  /** rgb colour, w radius in metres of its round pool on the ground. */
  uSpotLook: { value: Array.from({ length: SPOTS }, () => new Vector4(2.6, 1.45, 0.42, 4.2)) },
  /** Haze: colour, colour toward the moon, and x density, y where it starts, z the most of it. */
  uHazeColor: { value: new Color(0.1, 0.2, 0.42) }, uHazeKey: { value: new Color(0.3, 0.42, 0.62) }, uHaze: { value: new Vector3(0.014, 14, 0.75) },
  /** The sky as shiny things see it. */
  uSkyLow: { value: new Color(0.42, 0.55, 0.75) }, uSkyHigh: { value: new Color(0.06, 0.1, 0.32) },
  /** Colour of shade and of light, then x saturation, y contrast, z vignette, w brightness. */
  uShadeTint: { value: new Color(0.94, 0.98, 1.1) }, uLightTint: { value: new Color(1.04, 1, 0.95) }, uGrade: { value: new Vector4(1.08, 1.05, 0.3, 1) },
  /** The shade below everybody (contact.ts): its colour, and w 1 for printed dots with hard edges, 0 for soft. */
  uShadeInk: { value: new Vector4(0.012, 0.018, 0.075, 0) },
  /** 1 / size of the drawing in pixels. */
  uPixel: { value: new Vector2(1 / 1280, 1 / 800) },
  /** What stands between the camera and this place opens in a round hole. w: radius of the hole, 0 is off. */
  uSee: { value: new Vector4(0, 0, 0, 0) },
  /** The same hole for the boss, or for the piece of him that the camera looks at. */
  uSeeBoss: { value: new Vector4(0, 0, 0, 0) },
};

/** Uniforms and functions for vertex and fragment shaders. Needs `look` in the uniforms. */
export const SHADE = /* glsl */ `
#ifndef SHADE_ONCE
#define SHADE_ONCE
uniform float uTime;
uniform vec3 uKey, uKeyColor, uFillUp, uFillDown, uFront, uRimColor;
uniform vec4 uSpot[${SPOTS}], uSpotLook[${SPOTS}];
uniform vec3 uHazeColor, uHazeKey, uHaze, uSkyLow, uSkyHigh, uShadeTint, uLightTint;
uniform vec4 uGrade, uSee, uSeeBoss; uniform vec2 uPixel;

/** Warm light of the lanterns on a surface. It wraps around, because the glass is large and near. */
vec3 spotLight(vec3 p, vec3 n) {
  vec3 sum = vec3(0.);
  for (int i = 0; i < ${SPOTS}; i++) {
    if (uSpot[i].w <= 0.) continue;
    vec3 v = uSpot[i].xyz - p; float d = length(v);
    sum += uSpotLook[i].rgb * (uSpot[i].w * max((dot(n, v) / d + .4) / 1.4, 0.) * (1. - smoothstep(0., uSpotLook[i].w * 1.55, d)));
  }
  return sum;
}
/** How deep a place on the ground lies inside a pool of lantern light, 0 to 1, with a clear edge. The edge is a rule of the game. */
float poolAt(vec2 xz) {
  float k = 0.;
  for (int i = 0; i < ${SPOTS}; i++) k = max(k, uSpot[i].w * (1. - smoothstep(uSpotLook[i].w - .06, uSpotLook[i].w + .06, distance(xz, uSpot[i].xz))));
  return k;
}
/** All light on a matte surface. Multiply it with the colour. n: normal in the world, unit length. */
vec3 shadeLight(vec3 p, vec3 n) {
  float up = n.y * .5 + .5;
  vec3 front = normalize(vec3(.5, .55, .7) * mat3(viewMatrix));
  return uKeyColor * max((dot(n, uKey) + .18) / 1.18, 0.) + mix(uFillDown, uFillUp, up * up * (3. - 2. * up)) + uFront * max(dot(n, front) * .75 + .25, 0.) + spotLight(p, n);
}
/** The sky seen in a mirror. blur: 0 sharp to 1 soft. */
vec3 skyMirror(vec3 d, float blur) {
  float h = smoothstep(-.25 - blur * .5, .75 + blur * .3, d.y), m = max(dot(d, uKey), 0.);
  vec3 c = mix(uSkyLow, uSkyHigh, h) * mix(1., smoothstep(-.7, .05, d.y) * .75 + .25, .8);
  return c + uKeyColor * pow(m, mix(220., 10., blur)) * mix(5., .7, blur);
}
float hazeAt(vec3 p) { return min(1. - exp(-max(distance(p, cameraPosition) - uHaze.y, 0.) * uHaze.x), uHaze.z); }
vec3 hazeColor(vec3 p) { float s = max(dot(normalize(p - cameraPosition), uKey), 0.); return mix(uHazeColor, uHazeKey, s * s * s); }
#ifdef SHADE_FRAGMENT
vec3 shadeGrade(vec3 c) {
  c *= uGrade.w;
  float l = dot(c, vec3(.25, .5, .25));
  c *= mix(uShadeTint, uLightTint, smoothstep(0., .5, l));
  c = max(mix(vec3(l), c, uGrade.x), 0.);
  c = .18 * pow(c / .18, vec3(uGrade.y));
  vec2 v = gl_FragCoord.xy * uPixel - .5;
  return c * (1. - uGrade.z * smoothstep(.12, .62, dot(v, v) * 1.25));
}
/** Haze and grade for a covering surface. */
vec3 shadeFinish(vec3 c, vec3 p) { return shadeGrade(mix(c, hazeColor(p), hazeAt(p))); }
/** The same for see-through things. Colour is premultiplied. Alpha 0 with colour is pure light. */
vec4 shadeBlend(vec4 c, vec3 p) { float h = hazeAt(p); return vec4(shadeGrade(c.rgb * (1. - h) + hazeColor(p) * h * c.a), c.a); }
/** A fixed fine pattern, 0 to 1, for soft holes without blending. */
float shadeGrain(vec2 p) { return fract(52.9829189 * fract(dot(p, vec2(.06711056, .00583715)))); }
/** How much stays of a thing that stands between the eye and a spot: 0 in the middle of a soft round hole. w: how wide, 0 no hole. */
float shadeHole(vec3 at, vec4 spot) {
  if (spot.w <= 0.) return 1.;
  vec3 to = spot.xyz - cameraPosition; float far = length(to), along = dot(at, to) / far;
  if (along > far - .55) return 1.;
  float off = length(at - to / far * along) / max(along / far, .08);
  return smoothstep(spot.w * .62, spot.w, off) + smoothstep(far - 1.05, far - .55, along);
}
/** Lets a big figure fade away right before the lens, so that it never fills a corner of the picture. Not in fixed views, where uSee is off. */
void shadeNear(vec3 p) { if (uSee.w > 0. && smoothstep(3.5, 5., distance(p, cameraPosition)) < shadeGrain(gl_FragCoord.xy) * .98 + .01) discard; }
/** Opens things that hide the hero or the boss. Things that are close to the eye fade away: SHADE_NEAR is where nothing and where all of them shows. */
#ifndef SHADE_NEAR
#define SHADE_NEAR 1.4, 2.8
#endif
void shadeSee(vec3 p) {
  if (uSee.w <= 0.) return;
  vec3 at = p - cameraPosition;
  if (min(smoothstep(SHADE_NEAR, length(at)), min(shadeHole(at, uSee), shadeHole(at, uSeeBoss))) < shadeGrain(gl_FragCoord.xy) * .98 + .01) discard;
}
#endif
#endif
`;

/** The tone curve. Used inside materials when they draw to the screen, and by the last pass when there is one. */
export const TONE = /* glsl */ `
vec3 filmCurve(vec3 c) {
  vec3 a = (c * (2.51 * c + .03)) / (c * (2.43 * c + .59) + .14);
  // A part of the brightness goes in one step for all channels, so that gold and pink keep their hue.
  float l = max(c.r, max(c.g, c.b)), t = (l * (2.51 * l + .03)) / (l * (2.43 * l + .59) + .14);
  return clamp(mix(a, c * (t / max(l, 1e-4)), .4), 0., 1.);
}`;
ShaderChunk.tonemapping_pars_fragment = ShaderChunk.tonemapping_pars_fragment.replace(
  "vec3 CustomToneMapping( vec3 color ) { return color; }", `${TONE}\nvec3 CustomToneMapping( vec3 color ) { return filmCurve(toneMappingExposure * color); }`);

export type Finish = {
  /** Moonlight on the edge. 1 hero, 0.6 crooks, 0.2 scenery. */
  rim?: number;
  /** Strength of the highlight, and how small it is: 6 is soft clay, 60 a glazed bead. */
  gloss?: number; tight?: number;
  /** The alpha of the map says how shiny a place is, 0 to 1. It scales `gloss`. */
  glossMap?: boolean;
  /** Light through thin parts, such as a cape. 0 to 1. */
  thin?: number;
  /** The model carries the attribute `aFlag` of the studio files: x metal, y glow, z glass, w free. */
  flags?: boolean;
  /** Opens a hole when it stands between the camera and the hero. For scenery only. */
  see?: boolean;
  /** More changes to the shader, after these. Give a `name`, or the wrong program is reused. In the fragment shader `vW` is the place in the world, `wN` the normal in the world, and `albedo`, `light`, `shine` can still be changed at `//@surface` and `//@lit`. */
  extra?: { name: string; change(shader: { uniforms: Record<string, { value: unknown }>; vertexShader: string; fragmentShader: string }): void };
};

/** Gives a MeshLambertMaterial the shared light, haze and grade. Call once per material. */
export function finish(material: MeshLambertMaterial, options: Finish = {}): MeshLambertMaterial {
  const { rim = 0, gloss = 0.12, tight = 8, thin = 0, glossMap = false, flags = false, see = false, extra } = options;
  material.dithering = true;
  (material as Material).customProgramCacheKey = () => `finish ${glossMap} ${flags} ${see} ${thin > 0} ${extra?.name ?? ""}`;
  material.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, look, { uFinish: { value: new Vector4(rim, gloss, tight, thin) } });
    const vary = `varying vec3 vW; ${flags ? "varying vec4 vFlag;" : ""}\nuniform vec4 uFinish;\n`;
    s.vertexShader = s.vertexShader
      .replace("void main() {", `${vary}${flags ? "attribute vec4 aFlag;" : ""}\n${SHADE}\nvoid main() {`)
      .replace("#include <project_vertex>", `#include <project_vertex>
        vec4 wp = vec4(transformed, 1.);
        #ifdef USE_BATCHING
          wp = batchingMatrix * wp;
        #endif
        #ifdef USE_INSTANCING
          wp = instanceMatrix * wp;
        #endif
        vW = (modelMatrix * wp).xyz; ${flags ? "vFlag = aFlag;" : ""}`);
    s.fragmentShader = s.fragmentShader
      .replace("void main() {", `#define SHADE_FRAGMENT\n${vary}${SHADE}\nvoid main() {${see ? "\nshadeSee(vW);" : ""}`)
      .replace("#include <lights_lambert_fragment>", "").replace("#include <lights_fragment_begin>", "").replace("#include <lights_fragment_maps>", "").replace("#include <lights_fragment_end>", "").replace("#include <aomap_fragment>", "")
      .replace("vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;", `
        vec3 wN = normalize((vec4(normal, 0.) * viewMatrix).xyz), view = normalize(cameraPosition - vW), albedo = diffuseColor.rgb;
        float shine = uFinish.y${glossMap ? " * diffuseColor.a * 2." : ""};
        //@surface
        vec3 light = shadeLight(vW, wN), halfway = normalize(uKey + view), warm = spotLight(vW, wN);
        //@lit
        vec3 outgoingLight = albedo * light + totalEmissiveRadiance;
        float spec = pow(max(dot(wN, halfway), 0.), uFinish.z), soft = pow(max(dot(wN, normalize(view + vec3(0., .7, 0.))), 0.), uFinish.z);
        outgoingLight += (uKeyColor * spec + (uFillUp * .55 + warm * .5) * soft) * shine;
        ${thin > 0 ? "outgoingLight += albedo * uKeyColor * uFinish.w * (.1 + pow(max(dot(-view, uKey), 0.), 3.));" : ""}
        ${flags ? "outgoingLight = mix(outgoingLight, albedo * (skyMirror(reflect(-view, wN), .55) * 1.5 + light * .35), vFlag.x); outgoingLight += albedo * vFlag.y * 3.2;" : ""}
        float edge = pow(1. - max(dot(wN, view), 0.), 3.);
        outgoingLight += uRimColor * (uFinish.x * edge * clamp(dot(wN, uKey) * .75 + .5, 0., 1.));`)
      .replace("#include <tonemapping_fragment>", "gl_FragColor.rgb = shadeFinish(gl_FragColor.rgb, vW);\n#include <tonemapping_fragment>");
    extra?.change(s as never);
  };
  return material;
}
