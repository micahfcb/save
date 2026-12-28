/** Dan’s construction site is cut from packing cases and cereal cartons. */
import { DoubleSide, ShaderMaterial, Vector4 } from "three";
import type { Solid } from "../../../contract.ts";
import { SHADE, look } from "../../kit.ts";
import { BOARD } from "./board.ts";
import { NOISE } from "./light.ts";

/** What a surface is made of. The place on the cloth is in meters. LAMP shines by itself. For all others `extra` n above 0 is part of mat n, and swings when somebody bounces off it. */
export const PAINT = 0, PLANK = 1, METAL = 2, BRICK = 3, HEAP = 4, GUM = 5, LAMP = 6, EDGE = 7, STRIPE = 8, UP = 9, DRY = 10, STICKER = 11, TAPE = 12;

/** Colors of what the surfaces are made of. Used by the crane too, so that it is of the same wood. */
export const SURFACE = /* glsl */ `
${NOISE}
${BOARD}
float jointAt(float x, float wide, float px) { return 1. - smoothstep(wide, wide + px, abs(fract(x + .5) - .5)); }
/** albedo and gloss of kind k at the place m of the cloth, w in the world. */
vec4 madeOf(float k, vec2 m, vec3 dyed, vec3 w, inout vec3 n) {
  vec3 c=dyed;
  float gloss=.055;
  if (k<.5) c=fibre(dyed,m*.62);
  else if(k<1.5) c=fibre(dyed,vec2(m.y*1.03,m.x*.68));
  else if(k<2.5) {
    // The iron of the puzzle still catches a bright glint.
    c*=.88+.21*siteNoise(vec2(m.x*1.1,m.y*16.));
    gloss=.78;
  } else if(k<3.5) {
    vec2 p=m*vec2(.57,1.28);
    p.x+=step(1.,mod(p.y,2.))*.5;
    float line=max(jointAt(p.x,.015,fwidth(p.x)),jointAt(p.y,.038,fwidth(p.y)));
    c=mix(fibre(dyed,m*.85),cutInk,.59*line);
  } else if(k<4.5) {
    c=fibre(dyed,m*2.);
    c*=.65+.35*smoothstep(.05,.36,fract(w.y*2.9));
  } else if(k<5.5) c=fibre(dyed,m*.54);
  else if(k<7.5) c=cutEdge(m);
  else if(k<8.5) c=foldedStripe(m*vec2(.87,.76),fibre(dyed,m));
  else if(k<11.5) c=parcelInk(m,k-9.,dyed);
  else {
    c=fibre(dyed,m*1.7)*(.89+.12*step(.15,m.x));
    gloss=.32;
  }
  return vec4(c, gloss);
}`;
const VERTEX = /* glsl */ `
attribute vec2 aMeter, aKind; uniform vec4 uSwing[SWINGS]; attribute vec4 aTint; varying vec3 vW, vN; varying vec2 vM, vKind; varying vec4 vTint;
void main() {
  vW = position;
  // uSwing: see createSwing in ../mosaic/stuff.ts. A mat nods on its springs.
  if (aKind.y > .5) { vec4 s = uSwing[int(aKind.y) - 1]; float k = s.z * smoothstep(.2, s.w, position.y); vW.x += k * .55 * sign(-s.x); vW.y -= abs(k) * .12; }
  vN = normal; vM = aMeter; vTint = aTint; vKind = aKind; gl_Position = projectionMatrix * viewMatrix * vec4(vW, 1.); }`;
const FRAGMENT = /* glsl */ `
#define SHADE_FRAGMENT
${SHADE}
${SURFACE}
varying vec3 vW, vN; varying vec2 vM, vKind; varying vec4 vTint;
void main() {
  shadeSee(vW);
  vec3 n = normalize(vN), v = normalize(cameraPosition - vW), own = vec3(0.); if (dot(n, v) < 0.) n = -n; float open = vTint.a; vec4 s = vec4(vTint.rgb * .3, .3);
  if (vKind.x > 5.5 && vKind.x < 6.5) own = vTint.rgb * 1.5; else s = madeOf(vKind.x, vM, vTint.rgb, vW, n);
  float edge = 1. - max(dot(n, v), 0.); edge *= edge; edge *= edge;
  vec3 col = s.rgb * shadeLight(vW, n) * open + uKeyColor * pow(max(dot(n, normalize(uKey + v)), 0.), 30.) * s.a * .35 * open + uSkyLow * edge * s.a * .4 * open + own;
  gl_FragColor = vec4(shadeFinish(col, vW), 1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;
export const stuff = (mats: readonly Solid[]) => new ShaderMaterial({ defines: { SWINGS: Math.max(1, mats.length) }, name: "building site", vertexShader: VERTEX, fragmentShader: FRAGMENT, side: DoubleSide, uniforms: { ...look, uSwing: { value: mats.map((s) => new Vector4(s.pos[0], s.pos[2], 0, s.h)) } } });
