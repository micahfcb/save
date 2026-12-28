/** Carved basswood, stained and painted. The same offcuts make the drums,
 * the cow bus and the scenery. Leave the grain visible under the color. */
import { DataTexture, LinearFilter, LinearMipmapLinearFilter, RepeatWrapping, RGBAFormat, ShaderMaterial, type Texture } from "three";
import { SHADE, look } from "../../kit.ts";
import { KIND } from "./kiln.ts";

const SIDE = 256;
/** One seamlessly repeating block of wood. R broad annual rings,
 * G fine pores, B cut grooves and A paint density. Warp the growth lines
 * around a knot and cut them with long streaks of a dry brush. */
export function fireSurface(smooth: number): DataTexture {
  const data = new Uint8Array(SIDE * SIDE * 4);
  const tau = Math.PI*2;
  let seed = 77;
  const random = () => (seed = seed*16807 % 2147483647)/2147483647;
  const streaks = Array.from({ length: SIDE }, random);
  for (let y=0; y<SIDE; y++) for (let x=0; x<SIDE; x++) {
    const u=x/SIDE, v=y/SIDE, a=u*tau, b=v*tau;
    const knot = Math.exp(-((u-.39)**2*50+(v-.68)**2*167));
    const fiber = v+.010*Math.sin(a*2+b*3)+.009*Math.sin(a-b)+.004*Math.cos(a*3+b*6)+.128*knot;
    const wide = tau*(fiber*8 +.16*Math.sin(a+3*b)+.15*Math.cos(a*2-b));
    const fine = Math.sin(wide*3+.72*Math.sin(a*3));
    const f = (fiber*SIDE+SIDE)%SIDE, streak = streaks[Math.floor(f)]*(1-f%1)+streaks[(Math.floor(f)+1)%SIDE]*(f%1);
    const r=(y*SIDE+x)*4;
    data[r] = 122+61*Math.cos(wide)+28*fine+32*(streak-.5);
    data[r+1] = 225*Math.max(0,(streak-.63)*2.65)*(.63+.37*Math.sin(a*3+b*7));
    data[r+2] = Math.min(255,191*Math.max(0,-Math.cos(wide))**12+65*Math.max(0,fine)**8);
    data[r+3] = 108+52*Math.sin(a*2-b*3)+68*random();
  }
  const t = new DataTexture(data, SIDE, SIDE, RGBAFormat); t.wrapS = t.wrapT = RepeatWrapping; t.generateMipmaps = true; t.minFilter = LinearMipmapLinearFilter; t.magFilter = LinearFilter; t.anisotropy = smooth; t.needsUpdate = true; return t;
}

const VERTEX = /* glsl */ `
#include <common>
${SHADE}
attribute vec4 aGlaze, aOver, aHow; varying vec3 vW, vN, vR, vM; varying vec4 vGlaze; varying vec3 vOver; varying vec3 vHow; HEAD
void main() {
  vec3 p = position, n = normalize(normal); vR = position; vM = n; vGlaze = aGlaze; vOver = aOver.rgb; vHow = aHow.xyz; mat4 at = modelMatrix;
  #ifdef BONES
    at = at * uBone[int(aHow.x + .5)];
  #endif
  MAIN
  vec4 w = at * vec4(p, 1.); vW = w.xyz; vN = mat3(at) * n; AFTER
  gl_Position = projectionMatrix * viewMatrix * vec4(vW, 1.);
}`;
const FRAGMENT = /* glsl */ `
#define SHADE_FRAGMENT
${SHADE}
uniform sampler2D uSurface; varying vec3 vW, vN, vR, vM; varying vec4 vGlaze; varying vec3 vOver; varying vec3 vHow; HEAD
// Repeated hand-painted diamonds with a seed of cream at the heart.
// UV is in repeats and signed half-heights, with the middle at zero.
vec3 diamonds(vec2 uv, vec3 base, vec3 petal, float jitter) {
  float x = 2.*fract(uv.x)-1.;
  float d = abs(x)+abs(uv.y)+jitter;
  float aa = min(.28,.04+fwidth(d)*.56);
  vec3 c = mix(base,petal,1.-smoothstep(.69-aa,.69+aa,d));
  float dot1 = length(vec2(x,uv.y));
  float dot2 = length(vec2(abs(x)-.94,uv.y));
  return mix(c,vec3(1.,.79,.37),1.-smoothstep(.13-aa,.17+aa,min(dot1,dot2)));
}
void main() {
  #ifdef SEE
    shadeSee(vW);
  #endif
  vec3 n = normalize(vN), v = normalize(cameraPosition - vW), one = vGlaze.rgb * vGlaze.rgb, two = vOver * vOver, m = abs(vM), glow = vec3(0.); vec2 at = m.y > max(m.x, m.z) ? vR.xz : m.x > m.z ? vR.zy : vR.xy;
  vec4 s = texture2D(uSurface, at / TILE); float far = distance(cameraPosition, vW), near = 1. - smoothstep(9., 22., far), thin = vGlaze.a, metal = 0., wet = 1.; int kind = int(vHow.y + .5); vec3 col = one;
  if (kind == ${KIND.drip}) {
    float steps = atan(vM.x,vM.z)*3.81972;
    float y = vR.y/max(.02,vHow.z*.02);
    float j = (s.a-.53)*.16;
    float skirt = .69+.096*sqrt(max(0.,1.-pow(abs(fract(steps*.5)-.5)*2.,2.)))+j*.16;
    col = mix(two,one,smoothstep(skirt-.016,skirt+.016,y));
    col = mix(col,vec3(.84,.43,.064),1.-smoothstep(.012,.032,abs(y-skirt)));
    if (y>.82 && y<1.25) col = diamonds(vec2(steps,(y-1.)*4.8),one,two,j);
    if (y>1.24 && y<1.32) col = mix(one,two,.88);
  }
  else if (kind == ${KIND.diamond}) {
    col = diamonds(vec2(vR.z*2.6,(vR.y-1.1)*6.8),one,two,(s.a-.5)*.12);
  }
  else if (kind == ${KIND.cow}) { vec3 q = vR * 1.55 + vec3(1.7, .4, 2.2); float k = sin(q.x * 1.7 + sin(q.z * 1.3) * 1.4) + sin(q.y * 1.9 + sin(q.x * 1.1 + 2.) * 1.3) + sin(q.z * 1.6 + sin(q.y * 1.5) * 1.5), w = fwidth(k) + .02; col = mix(one, two, smoothstep(.62 - w, .62 + w, k + (s.r - .5) * .35)); }
  else if (kind == ${KIND.stripe}) { float k = abs(fract(vR.y * vHow.z * .05) - .5) * 2., w = fwidth(k) + .01; col = mix(one, two, smoothstep(.5 - w, .5 + w, k)); }
  else if (kind == ${KIND.gold}) { metal = 1.; } else if (kind == ${KIND.glass}) { wet = 2.4; }
  // Facets of the gouge across the grain, then a thin wash of color.
  // A rounded edge exposes the honey-colored undercoat.
  vec3 face = normalize(cross(dFdx(vW),dFdy(vW)));
  if (kind != ${KIND.eye} && kind != ${KIND.glass} && kind != ${KIND.glow}) {
    float marks = 1.-.78*metal;
    n = normalize(mix(n,face,.24*marks));
    col *= .81+.36*s.r+.11*s.a-marks*(.31*s.g*near+.21*s.b);
    col = mix(col,col*1.09+vec3(.22,.107,.026),thin*thin*.81);
    col *= 1.-.18*pow(1.-clamp(dot(v,n),0.,1.),2.);
    wet = .16;
  } else wet = kind == ${KIND.glass} ? 1.52 : .48;
  SURFACE
  vec3 light = shadeLight(vW, n), r = reflect(-v, n); float away = 1. - max(dot(n, v), 0.), edgeOn = away * away * away;
  vec3 mirror = skyMirror(r, .10 + .15 * s.a), out3 = col * light + mirror * (.055 + .42 * edgeOn) * wet + uKeyColor * (smoothstep(.955, .975, dot(r, uKey)) * .55 + pow(max(dot(r, uKey), 0.), 14.) * .10) * wet * (1. - metal); out3 = mix(out3, col * (skyMirror(r, .45) * 1.35 + light * .35) + uKeyColor * pow(max(dot(r, uKey), 0.), 60.) * .5, metal); out3 += glow; LIT
  gl_FragColor = vec4(shadeFinish(out3, vW), 1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;
export type GlazeHow = { name: string; bones?: number; see?: boolean; uniforms?: Record<string, { value: unknown }>; head?: string; /** In the vertex shader: `p` and `n` before the bone, and `vW`, `vN` after it. */ main?: string; after?: string; /** In the fragment shader: `col`, `n`, `glow`, `kind`, `wet` can be changed. */ surface?: string; lit?: string; headF?: string; tile?: number };
export function glaze(surface: Texture, how: GlazeHow): ShaderMaterial {
  const head = `${how.bones ? `uniform mat4 uBone[${how.bones}];` : ""} ${how.head ?? ""}`;
  return new ShaderMaterial({
    name: `painted wood ${how.name}`, defines: { ...(how.bones && { BONES: how.bones }), ...(how.see && { SEE: 1 }), TILE: (how.tile ?? 1.6).toFixed(2) }, uniforms: { ...look, uSurface: { value: surface }, ...how.uniforms },
    vertexShader: VERTEX.replace("HEAD", head).replace("MAIN", how.main ?? "").replace("AFTER", how.after ?? ""), fragmentShader: FRAGMENT.replace("HEAD", how.headF ?? "").replace("SURFACE", how.surface ?? "").replace("LIT", how.lit ?? ""),
  });
}
