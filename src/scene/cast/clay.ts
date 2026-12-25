/**
 * The one clay of the game: heroes, crooks, ghost, effects, jail and museum.
 *
 * Clay is matte with a wide soft highlight. Pressed places shine more, light bleeds a little into the shade,
 * and corners take the color of the clay instead of black. The color runs through it, so a model needs no color picture:
 * give one color, colors per point, or a color picture when there is no other way.
 *
 *   await loadClay();                                   // once, before the first compile
 *   const m = clay({ color: "#8d8a92", grain: "box" }); // a wall of the jail
 *
 * Light, haze and grade come from `look` in ../shade.ts, like everywhere else. Colors are linear.
 */
import {
  Color, DataTexture, LinearFilter, LinearMipmapLinearFilter, NoColorSpace, RepeatWrapping, ShaderMaterial, Texture,
  type ColorRepresentation, type IUniform, type Side,
} from "three";
import { loadPicture, look, SHADE } from "../kit.ts";

/** Relief that repeats: red and green tilt the surface, blue is how smooth a finger left it. */
const grain: IUniform<Texture> = { value: flat() };
function flat(): Texture { const t = new DataTexture(new Uint8Array([128, 128, 90, 255]), 1, 1); t.needsUpdate = true; return t; }

let loading: Promise<void> | undefined;
export function loadClay(): Promise<void> {
  return loading ??= loadPicture("models/cast/clay.webp", "mid", false).then((t) => {
    t.wrapS = t.wrapT = RepeatWrapping; t.colorSpace = NoColorSpace; t.minFilter = LinearMipmapLinearFilter; t.magFilter = LinearFilter;
    grain.value = t;
  }, () => { loading = undefined; });
}

export type ClayOptions = {
  color?: ColorRepresentation;
  /** Uses the `color` attribute, linear, multiplied with `color`. */
  vertexColors?: boolean;
  /** sRGB color picture, multiplied with `color`. */
  map?: Texture | null;
  /** Baked relief of one model: red and green tilt, blue is the soft shade of corners. */
  relief?: Texture | null;
  /** Where the grain sits: on the texture layout, or on the three planes of the model for walls and floors. */
  grain?: "uv" | "box";
  /** Repeats of the grain per metre ("box") or over the whole layout ("uv"). */
  grainScale?: number;
  grainDepth?: number;
  /** 0 to 1. Glazed things are near 1. */
  gloss?: number;
  /** Moonlight on the outline: 1 hero, 0.6 crooks, 0.2 walls. */
  rim?: number;
  /** Light that comes out of the thing itself. */
  glow?: ColorRepresentation;
  side?: Side;
  defines?: Record<string, string | number>;
  uniforms?: Record<string, IUniform>;
  /** Extra shader code, see cast/rig.ts. */
  vertexHead?: string; vertexMain?: string; fragmentHead?: string; fragmentSurface?: string; fragmentColor?: string; fragmentEnd?: string;
};

export function clay(o: ClayOptions = {}): ShaderMaterial {
  const defines: Record<string, string | number> = { ...o.defines };
  if (o.vertexColors) defines.TINT = 1;
  if (o.map) defines.MAP = 1;
  if (o.relief) defines.RELIEF = 1;
  if ((o.grain ?? "box") === "box") defines.BOX = 1;
  return new ShaderMaterial({
    name: "clay", defines, ...(o.side !== undefined && { side: o.side }),
    uniforms: {
      ...look, uGrain: grain,
      uColor: { value: new Color(o.color ?? "#ffffff") }, uMap: { value: o.map ?? null }, uRelief: { value: o.relief ?? null },
      uGrainScale: { value: o.grainScale ?? 1.1 }, uGrainDepth: { value: o.grainDepth ?? 1 }, uGloss: { value: o.gloss ?? 0.3 },
      uRimPower: { value: o.rim ?? 0.2 }, uGlow: { value: new Color(o.glow ?? "#000000") }, ...o.uniforms,
    },
    vertexShader: VERTEX.replace("//HEAD", o.vertexHead ?? "").replace("//MAIN", o.vertexMain ?? ""),
    fragmentShader: FRAGMENT.replace("//HEAD", o.fragmentHead ?? "").replace("//SURFACE", o.fragmentSurface ?? "").replace("//COLOR", o.fragmentColor ?? "").replace("//END", o.fragmentEnd ?? ""),
  });
}

/** Works for plain, instanced and rigged models. `vertexMain` may change p, n (world space), tint, gloss and glow. */
const VERTEX = /* glsl */ `
uniform float uGloss;
varying vec2 vUv; varying vec3 vN, vWorld, vTint, vWarm; varying vec2 vShine;
#ifdef BOX
varying vec3 vBox, vBoxN;
#endif
${SHADE}
//HEAD
void main() {
  vUv = uv; vec3 tint = vec3(1.); float gloss = uGloss, glow = 0.;
  #ifdef TINT
  tint = color;
  #endif
  #ifdef BOX
  vBox = position; vBoxN = normal;
  #endif
  #ifdef RIG
  vec3 p, n;
  #else
  mat4 m = modelMatrix;
  #ifdef USE_INSTANCING
  m = m * instanceMatrix;
  #endif
  #ifdef USE_INSTANCING_COLOR
  tint *= instanceColor;
  #endif
  vec3 p = (m * vec4(position, 1.)).xyz, n = normalize(mat3(m) * normal);
  #endif
  //MAIN
  vWorld = p; vN = n; vTint = tint; vShine = vec2(gloss, glow);
  // Lanterns are large and near, so one value per point is enough.
  vWarm = spotLight(p, n);
  gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.);
}`;

const FRAGMENT = /* glsl */ `
#define SHADE_FRAGMENT
uniform vec3 uColor, uGlow; uniform float uRimPower, uGrainScale, uGrainDepth; uniform sampler2D uGrain, uMap, uRelief;
varying vec2 vUv; varying vec3 vN, vWorld, vTint, vWarm; varying vec2 vShine;
#ifdef BOX
varying vec3 vBox, vBoxN;
#endif
${SHADE}
//HEAD
void main() {
  vec3 n = normalize(vN); if (!gl_FrontFacing) n = -n;
  vec3 v = normalize(cameraPosition - vWorld);
  #ifdef BOX
  vec3 a = abs(vBoxN); vec2 g = (a.y > a.x && a.y > a.z ? vBox.xz : a.x > a.z ? vBox.zy : vBox.xy) * uGrainScale, st = g;
  #else
  vec2 g = vUv * uGrainScale, st = vUv;
  #endif
  vec4 grain = texture2D(uGrain, g);
  // The frame of the surface comes from the screen, so models need no tangents.
  vec3 dx = dFdx(vWorld), dy = dFdy(vWorld); vec2 sx = dFdx(st), sy = dFdy(st);
  vec3 px = cross(dy, n), py = cross(n, dx), T = px * sx.x + py * sy.x, B = px * sx.y + py * sy.y;
  float k = inversesqrt(max(max(dot(T, T), dot(B, B)), 1e-20));
  vec2 tilt = (grain.rg * 2. - 1.) * uGrainDepth; float shade = 1.;
  #ifdef RELIEF
  vec3 relief = texture2D(uRelief, vUv).rgb; tilt = tilt * .6 + (relief.rg * 2. - 1.) * 1.25; shade = relief.b;
  #endif
  //SURFACE
  vec3 nn = normalize(n + (T * tilt.x + B * tilt.y) * k);

  vec3 base = uColor * vTint; float gloss = vShine.x, glow = vShine.y;
  #ifdef MAP
  base *= texture2D(uMap, vUv).rgb;
  #endif
  base *= .93 + .14 * grain.b;
  //COLOR
  // Main light: it bends around the form, and its edge takes the color of the clay.
  float wrap = dot(nn, uKey), lit = max((wrap + .22) / 1.22, 0.);
  float bleed = smoothstep(-.45, .05, wrap) * (1. - smoothstep(.0, .55, wrap));
  float up = nn.y * .5 + .5; vec3 around = mix(uFillDown, uFillUp, up * up * (3. - 2. * up));
  vec3 front = normalize(vec3(.5, .55, .7) * mat3(viewMatrix));
  // Light bounces inside corners, so they keep their color.
  vec3 corner = shade + (1. - shade) * base * .7 * shade;
  vec3 light = uKeyColor * (lit * mix(1., shade, .45) + base * bleed * .3 * shade)
    + around * corner + uFront * max(dot(nn, front) * .75 + .25, 0.) * mix(1., shade, .8) + vWarm * mix(1., shade, .6);
  vec3 col = base * light;
  // A wide soft highlight, stronger where a finger pressed the clay smooth.
  float ndv = max(dot(nn, v), 0.), press = gloss * (.45 + 1.1 * grain.b), power = mix(6., 240., press * press), strength = mix(.05, 1.6, press * press);
  col += (uKeyColor * pow(max(dot(nn, normalize(uKey + v)), 0.), power) + (uFront + vWarm * .4) * pow(max(dot(nn, normalize(front + v)), 0.), power)) * strength * shade;
  col += (around * .3 + vWarm * .15) * pow(1. - ndv, 4.) * shade * (.6 + press);
  // The moon catches the outline.
  col += uRimColor * uRimPower * pow(1. - ndv, 3.) * clamp(dot(nn, uKey) * .75 + .5, 0., 1.) * (.4 + .6 * base) * shade;
  col += uGlow * glow + base * glow;
  float alpha = 1.;
  //END
  gl_FragColor = vec4(shadeFinish(col, vWorld), alpha);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;
