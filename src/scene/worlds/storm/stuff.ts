/** One material for everything that is built on the roof and around it: painted walls, brick, planks, sheet metal, rubber springs, lit windows. All of it is wet. */
import { DoubleSide, ShaderMaterial, Vector4 } from "three";
import type { Solid } from "../../../contract.ts";
import { SHADE, look } from "../../kit.ts";
import { CITY } from "./light.ts";

/** What a surface is made of. The place on the cloth is in meters. LAMP shines by itself. HOUSE: a tower with windows, `extra` is its number. For all others `extra` n above 0 is part of billboard n, and swings when somebody bounces off it. */
export const PAINT = 0, METAL = 1, BRICK = 2, WOOD = 3, GUM = 4, LAMP = 5, HOUSE = 6, ENAMEL = 7;

const VERTEX = /* glsl */ `
attribute vec2 aMeter, aKind; uniform vec4 uSwing[SWINGS]; attribute vec4 aTint; varying vec3 vW, vN; varying vec2 vM, vKind; varying vec4 vTint;
void main() {
  vW = position;
  // uSwing: see createSwing in ../mosaic/stuff.ts. A billboard nods on its springs.
  if (aKind.x < 5.5 && aKind.y > .5) { vec4 s = uSwing[int(aKind.y) - 1]; float k = s.z * smoothstep(.2, s.w, position.y); vW.x += k * .55 * sign(-s.x); vW.y -= abs(k) * .12; }
  vN = normal; vM = aMeter; vTint = aTint; vKind = aKind; gl_Position = projectionMatrix * viewMatrix * vec4(vW, 1.); }`;
const FRAGMENT = /* glsl */ `
#define SHADE_FRAGMENT
${SHADE}
${CITY}
uniform vec4 uPower; varying vec3 vW, vN; varying vec2 vM, vKind; varying vec4 vTint;
float lineAt(float x, float wide, float px) { return 1. - smoothstep(wide, wide + px, abs(fract(x + .5) - .5)); }
void main() {
  shadeSee(vW);
  vec3 n = normalize(vN), v = normalize(cameraPosition - vW), albedo = vTint.rgb, own = vec3(0.); if (dot(n, v) < 0.) n = -n; float gloss = .35, tight = 26., open = vTint.a; vec2 px = max(fwidth(vM), vec2(1e-4));
  if (vKind.x < .5) { float g = cityNoise(vM * 2.3) * .6 + cityNoise(vM * 9.) * .4; albedo *= .82 + .32 * g; albedo *= 1. - .22 * smoothstep(.55, .9, cityNoise(vec2(vM.x * 3.4, vM.y * .35))); }
  else if (vKind.x < 1.5) { albedo *= .86 + .24 * cityNoise(vec2(vM.x * 14., vM.y * .8)); gloss = 1.1; tight = 40.; }
  else if (vKind.x < 2.5) {
    vec2 b = vec2(vM.x / .62, vM.y / .27); b.x += step(1., mod(b.y, 2.)) * .5; vec2 id = floor(b); float far = smoothstep(.2, .8, max(px.x / .62, px.y / .27)), gap = max(lineAt(b.x, .035, px.x / .62), lineAt(b.y, .07, px.y / .27)) * (1. - far); albedo *= mix(.74 + .5 * cityHash(id), .95, far); albedo = mix(albedo, vec3(.10, .10, .16), gap * .8); n = normalize(n + vec3(0., -.25 * gap, 0.)); gloss = .25 * (1. - gap);
  } else if (vKind.x < 3.5) { float x = vM.x / .34, far = smoothstep(.25, .8, px.x / .34), gap = lineAt(x, .05, px.x / .34) * (1. - far), id = floor(x + .5); albedo *= (.78 + .4 * mix(cityHash(vec2(id, 3.)), .5, far)) * (.86 + .28 * cityNoise(vec2(vM.x * 16., vM.y * 1.2))); albedo = mix(albedo, vec3(.03, .025, .05), gap); }
  else if (vKind.x < 4.5) { gloss = .7; tight = 18.; }
  else if (vKind.x < 5.5) { own = vTint.rgb * 1.9; albedo *= .2; }
  else if(vKind.x>6.5) {
    vec4 group = vec4(1.) - step(vec4(.5),abs(vKind.y-vec4(0.,1.,2.,3.)));
    float power = dot(group,uPower);
    float r = length(vM);
    // A rolled chrome edge, then two printed rules inside the midnight enamel.
    float print = 1.-smoothstep(.005,.015+max(px.x,px.y),abs(r-.846));
    float steel = smoothstep(.959,.984,r);
    float lacquer = smoothstep(-.46,-.41,vM.y-.29*vM.x);
    albedo *= .37+.58*lacquer;
    own = mix(vec3(.028,.025,.115),vec3(.011,.112,.155),vM.y*.5+.5)
        * power * (.22+.73*pow(r,3.)+print*.48);
    albedo = mix(albedo,vec3(.17,.19,.31),steel);
    gloss = .12 + .45*steel; tight = 54.;
  } else {
    // A tower: floors and windows. Some are lit, each in its own color, and people sleep behind the others.
    vec2 cell = vM / vec2(1.55, 2.1), id = floor(cell), at = fract(cell) - .5; float far = smoothstep(.35, 1.1, max(px.x / 1.55, px.y / 2.1)), glass = step(abs(n.y), .5) * (1. - smoothstep(.27, .27 + px.x / 1.55, abs(at.x))) * (1. - smoothstep(.30, .30 + px.y / 2.1, abs(at.y))), s = cityHash(id + floor(vKind.y+.5) * 17.), t = cityHash(id + floor(vKind.y+.5) * 5. + 40.), on = smoothstep(.66, .73, s);
    vec3 lamp = t > .72 ? vec3(.12, .75, .95) : t > .50 ? vec3(.85, .24, .72) : t > .12 ? vec3(1.10, .70, .30) : vec3(.60, .66, .95); float blind = .55 + .45 * smoothstep(-.3, .3, at.y + (t - .5) * .5);
    float q = mod(floor(vKind.y + .5), 4.), mine = q < .5 ? uPower.x : q < 1.5 ? uPower.y : q < 2.5 ? uPower.z : uPower.w;
    own = mix(lamp * on * glass * blind, lamp * .17, far) * (.07 + .59 * mine); albedo *= mix(.48, .19, glass * (1. - far)); albedo *= .9 + .2 * cityHash(vec2(id.y, floor(vKind.y+.5))); own += cityGlow(normalize(vW - cameraPosition)) * (.073 + .13 * mine) * (1. - smoothstep(-6., 16., vW.y)); gloss = .2 + glass * .6;
  }
  vec3 back = reflect(-v, n), halfway = normalize(uKey + v); float edge = 1. - max(dot(n, v), 0.); edge *= edge; edge *= edge;
  // Wet things carry the light of the town on their edges.
  vec3 town = cityGlow(back) * (.35 + .65 * smoothstep(-.3, .2, back.y) * (1. - smoothstep(.3, .9, back.y)));
  vec3 col = albedo * shadeLight(vW, n) * open + town * (.05 + .55 * edge) * gloss * open + uKeyColor * pow(max(dot(n, halfway), 0.), tight) * gloss * .5 * open + own;
  gl_FragColor = vec4(shadeFinish(col, vW), 1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;
export const stuff = (signs: readonly Solid[], power: object) => new ShaderMaterial({ defines: { SWINGS: Math.max(1, signs.length) }, name: "wet roof things", vertexShader: VERTEX, fragmentShader: FRAGMENT, side: DoubleSide, uniforms: { ...look, uPower: { value: power }, uSwing: { value: signs.map((s) => new Vector4(s.pos[0], s.pos[2], 0, s.h)) } } });
