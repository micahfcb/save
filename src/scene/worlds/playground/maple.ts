/** One pressed specimen throughout the park. Five tapered lobes share a stalk.
 * The third component of mapleLobe is the distance from a midrib. The last is the distance from a vein. */
import type { Matrix4 } from "three";
import type { Forge } from "../racetrack/forge.ts";

export const MAPLE = 9, NUT = 10;
export const OCTOBER = ["#cb3921", "#ed7421", "#ffa71e", "#f8c348", "#8c2730", "#b44621", "#928341"];
export const MAPLE_INK = /* glsl */ `
vec4 mapleLobe(vec2 p, vec2 axis, float width) {
  vec2 q = vec2(dot(p, axis), dot(p, vec2(-axis.y,axis.x))) / dot(axis,axis);
  float x = q.x, y = abs(q.y), a = x - y * .76;
  float tooth = fract(a * 5. + .06);
  float edge = min(min(.94*x+.035, (1.-x)*.63), width * (.86+.32*tooth)) - y;
  return vec4(edge, q.y, y, abs(tooth-.5)*.2);
}
vec3 pressedLeaf(vec2 uv, vec3 ink) {
  vec2 p = vec2(abs(uv.x), uv.y+.43);
  vec4 blade = mapleLobe(p, vec2(0.,1.39),.18);
  vec4 high = mapleLobe(p, vec2(.74,.97),.205);
  vec4 low = mapleLobe(p, vec2(.96,.23),.25);
  if(high.x > blade.x) blade = high;
  if(low.x > blade.x) blade = low;
  float stem = min(.03 - abs(p.x),.1-p.y);
  float e = max(blade.x,stem), aa = clamp(length(fwidth(uv))*.46,.003,.034);
  if(e < 0.) discard;
  float spine = 1.-smoothstep(.01,.016+aa,blade.z);
  float vein = 1.-smoothstep(.002,.005+aa,blade.w);
  float border = 1.-smoothstep(.004,.022+aa,e);
  float fiber = sin(uv.x*43.+sin(uv.y*23.))*sin(uv.y*48.);
  vec3 c = ink * mix(.76,1.14,step(0.,blade.y)) * (1.+.18*uv.y+.08*fiber);
  c = mix(c,c*vec3(.42,.26,.12),border*.72);
  return mix(c,vec3(1.,.65,.21),max(max(spine,.33*vein),step(blade.x,stem))*.64);
}`;

/** UV is a unit square. The matrices set width, curl and direction. */
export function maple(f: Forge, at: Matrix4, c: string, b = 0): void {
  const style = { c, b, k: MAPLE };
  f.place(at).quad([-.5,-.5,0],[.5,-.5,0],[.5,.5,0],[-.5,.5,0],style);
  f.quad([.5,-.5,0],[-.5,-.5,0],[-.5,.5,0],[.5,.5,0],{...style,o:.88});
}

/** Dark polished chestnut shell with the pale hilum at the base. */
export function conker(f: Forge, at: Matrix4, b = 0, low = false): void {
  f.place(at).egg([0,0,0],[1,.9,.86],{c:"#843017",k:NUT,b}, low ? 7 : 12, low ? 5 : 8, .87)
    .egg([0,-.68,.16],[.72,.24,.63],{c:"#e2a257",k:NUT,b},low ? 6 : 10,low ? 3 : 5);
}
