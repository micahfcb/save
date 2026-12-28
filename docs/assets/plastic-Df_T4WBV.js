import{r}from"./shape-9HDSyhhr.js";var t=.72;function n(r,n,e){let i=e(`cheek`),a=e(`wound`);r.lathe([[.56,-.24],[.6,-.12],[.6,.12],[.56,.24]],n,a);for(let e of[1,-1])r.surface(n,2,(r,n)=>{let i=r*6.2832,a=.02+.7*n;return{p:[Math.sin(i)*a,e*.31,Math.cos(i)*a],m:[Math.sin(i)*a/t*1.02,-Math.cos(i)*a/t*1.02]}},i,[0,0,0]),r.surface(n,1,(r,n)=>{let i=r*6.2832;return{p:[Math.sin(i)*t,e*(.24+.07*n),Math.cos(i)*t],m:[2,2]}},i,[0,0,0])}var e=Math.hypot(-.5,.78,-.3),i=[-.5/e,.78/e,-.3/e],a=27.5,o=[`#2f7df2`,`#f2c22e`,`#ee4fa6`].map(r),s=`

float labHash(vec2 p) { vec3 q = fract(p.xyx * vec3(.1031, .1030, .0973)); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
float labNoise(vec2 p) { vec2 i = floor(p), f = p - i; f *= f * (3. - 2. * f); return mix(mix(labHash(i), labHash(i + vec2(1., 0.)), f.x), mix(labHash(i + vec2(0., 1.)), labHash(i + 1.), f.x), f.y); }
/** Round layers of this height. Bends the normal, and gives how much light the groove between two layers lets out. From far away nothing is left of it. */
float layersOn(inout vec3 n, float y, float high) {
  float a = y / high, far = 1. - smoothstep(.22, .55, fwidth(a)), side = 1. - abs(n.y); n = normalize(n + vec3(0., sin(a * 6.2832) * .50 * far * side, 0.)); return 1. - (.5 - .5 * cos(a * 6.2832 + 3.1416)) * .34 * far * side;
}
/** Light on plastic: it glows a little from inside, and shines. */
vec3 plasticLight(vec3 c, vec3 w, vec3 n, vec3 v, float gloss) {
  float face = max(dot(n, v), 0.), edge = pow(1. - face, 3.); vec3 mirror = skyMirror(reflect(-v, n), .55);
  return c * (shadeLight(w, n) * .86 + .10) + mirror * (.03 + .22 * edge) * gloss + uKeyColor * pow(max(dot(n, normalize(uKey + v)), 0.), 36.) * .35 * gloss;
}
/**
 * The inside of a print that is cut off at this height, as seen from above: walls in the color of the plastic and a honeycomb between them. w: a point on the back of its far wall.
 * The eye looks through the open top, so the place on the cut lies where the way to that point crosses it.
 */
vec3 insideAt(vec3 w, float top, vec3 c, float cell) {
  vec3 d = w - cameraPosition; float k = clamp((top - cameraPosition.y) / min(d.y, -1e-3), 0., 1.); vec2 q = (cameraPosition + d * k).xz / cell; vec2 s = vec2(1., 1.7320508), a = mod(q, s) - s * .5, b = mod(q - s * .5, s) - s * .5, g = dot(a, a) < dot(b, b) ? a : b; g = abs(g); float hex = max(dot(g, normalize(s)), g.x), px = max(fwidth(q.x), 1e-3) * 1.5;
  return c * mix(.36, 1.05, smoothstep(.40 - px, .44, hex) * (1. - smoothstep(.5, 1.6, px)) + .45 * smoothstep(.5, 1.6, px));
}
/** The sign of a color, in a field from -1 to 1: 1 on it. 0 a ring, 1 a star, 2 a triangle. */
float signAt(vec2 p, float kind) {
  float d; if (kind < .5) d = abs(length(p) - .52) - .22; else if (kind < 1.5) { float a = atan(p.x, p.y), k = 1.2566, b = mod(a + k * .5, k) - k * .5; d = length(p) * cos(b) - .80 * mix(.50, 1., 1. - smoothstep(0., .62, abs(b))) * cos(b); } else { vec2 q = vec2(abs(p.x), p.y); d = max(q.x * .866 + q.y * .5, -q.y) - .42; }
  float px = fwidth(d); return 1. - smoothstep(-px, px, d);
}`;export{n as a,a as i,i as n,s as r,o as t};