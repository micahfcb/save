import{Pt as e,R as t,Tt as n,z as r}from"./scene-B_iV5ukn.js";var i=`
#define ROW .22
#define LEN .27
struct Stone { vec2 mid; vec2 off; vec2 size; vec2 along; float id; float row; };
float roll(vec2 q) { q = fract(q * vec2(.1031, .1130)); q += dot(q, q.yx + 33.33); return fract((q.x + q.y) * q.x * 7.13); }
/** One stone of a row. u: place along the row in stones, n: how many until the row is closed, long: length of one in meters. Gives the place in the stone (x), half its length (y), its middle in stones (z), its number (w). */
vec4 stoneIn(float row, float u, float n, float across) {
  u += (roll(vec2(row, 7.)) - .5) * across * .35; float j = floor(u), f = u - j;
  float a = (roll(vec2(row, mod(j, n))) - .5) * .68, b = 1. + (roll(vec2(row, mod(j + 1., n))) - .5) * .68;
  if (f < a) { j -= 1.; b = 1. + a; f += 1.; a = (roll(vec2(row, mod(j, n))) - .5) * .68; }
  else if (f > b) { j += 1.; a = b - 1.; f -= 1.; b = 1. + (roll(vec2(row, mod(j + 1., n))) - .5) * .68; }
  float mid = (a + b) * .5; return vec4(f - mid, (b - a) * .5, j + mid, roll(vec2(row * 1.7 + 3., mod(j, n) + .5)));
}
/** Rows in rings around c. They waver, as a hand lays them. */
Stone ringStone(vec2 p, vec2 c, float seed) {
  vec2 d = p - c; float r = length(d), a = atan(d.y, d.x), waver = (sin(a * 5. + seed) * .10 + sin(a * 13. + seed * 2.) * .045) * smoothstep(.5, 3., r);
  float v = max(r + waver, 0.) / ROW, k = floor(v), y = v - k - .5, mid = (k + .5) * ROW, n = max(floor(6.28319 * mid / LEN + .5), 4.), one = 6.28319 * mid / n;
  vec4 s = stoneIn(k + seed * 31., (a / 6.28319 + .5) * n, n, y); float turn = (s.z / n - .5) * 6.28319; vec2 out2 = vec2(cos(turn), sin(turn));
  return Stone(c + out2 * (mid - waver), vec2(s.x * one, y * ROW), vec2(s.y * one, ROW * .5), vec2(-d.y, d.x) / max(r, 1e-3), s.w, roll(vec2(k, seed * 9.1 + 2.)));
}
/** Straight rows, for walls and columns. m in meters. */
Stone wallStone(vec2 m, float seed) {
  float v = m.y / ROW + sin(m.x * 1.7 + seed) * .12, k = floor(v), y = v - k - .5; vec4 s = stoneIn(k + seed * 17., m.x / LEN, 4096., y);
  return Stone(vec2(s.z * LEN, (k + .5) * ROW), vec2(s.x * LEN, y * ROW), vec2(s.y * LEN, ROW * .5), vec2(1., 0.), s.w, roll(vec2(k, seed + 2.)));
}
/** How much of the pixel is stone and not joint. px: size of the pixel along the stone and across it. */
float stoneCover(Stone s, vec2 px) {
  vec2 gap = vec2(.014 + .016 * s.id, .013 + .018 * fract(s.id * 7.3)), half2 = s.size - gap, q = abs(s.off) - half2 + .022;
  float d = length(max(q, 0.)) + min(max(q.x, q.y), 0.) - .022; vec2 c = clamp((half2 - abs(s.off)) / px + .5, 0., 1.);
  float near = 1. - smoothstep(-.5, .5, d / max(min(px.x, px.y), 1e-4)), mean = (half2.x / s.size.x) * (half2.y / s.size.y);
  return mix(min(near, c.x * c.y), mean, smoothstep(.35, 1., max(px.x / LEN, px.y / ROW)));
}
/** How a stone leans, and its round shoulders. x along the row, y across it. */
vec2 stoneLean(Stone s) { vec2 e = s.off / s.size; return (vec2(fract(s.id * 13.7), fract(s.id * 29.3)) - .5) * .26 + e * e * e * .85; }
/** Streaks in the glass of one stone, each its own way. */
float streaks(Stone s) { float a = s.id * 40.; vec2 d = vec2(cos(a), sin(a)); float x = dot(s.off, d) * 46. + sin(dot(s.off, d.yx) * 23. + a) * 1.2; return sin(x) * .5 + sin(x * 2.3 + a) * .3; }
`,a=`
float waterNet(vec2 p) {
  vec2 q = p * 1.25; float t = uTime * .5;
  q += .55 * sin(q.yx * 1.3 + vec2(t, t * 1.3)); q += .32 * sin(q.yx * 2.6 - vec2(t * .8, t)); float a = 1. - min(abs(sin(q.x) + sin(q.y + 1.)) * .85, 1.);
  a *= a; return a * a * a * 1.9 + a * .18;
}`,o=`
attribute vec2 aMeter, aKind; uniform vec4 uSwing[SPONGES]; attribute vec4 aTint; varying vec3 vW, vN; varying vec2 vM; varying vec4 vTint; varying vec2 vKind;
void main() {
  vW = position;
  // uSwing: middle of a sponge (x, z), how much it is pressed now, and its height. It gets flat and wide, and swings back.
  if (aKind.x < .5 && aKind.y > .5) { vec4 s = uSwing[int(aKind.y) - 1]; vW.y *= 1. - .22 * s.z; vW.xz = s.xy + (vW.xz - s.xy) * (1. + .16 * s.z * smoothstep(0., s.w, position.y)); }
  vN = normal; vM = aMeter; vTint = aTint; vKind = aKind; gl_Position = projectionMatrix * viewMatrix * vec4(vW, 1.); }`,s=`
#define SHADE_FRAGMENT
${t}
${i}
${a}
uniform sampler2D uGlass; varying vec3 vW, vN; varying vec2 vM; varying vec4 vTint; varying vec2 vKind;
void main() {
  shadeSee(vW);
  vec3 n = normalize(vN), v = normalize(cameraPosition - vW), col; if (dot(n, v) < 0.) n = -n;
  if (vKind.x > .5) {
    vec4 pane = texture2D(uGlass, vM); if (pane.a < .5) discard; float lead = 1. - smoothstep(.02, .10, max(pane.r, max(pane.g, pane.b))), net = waterNet(vW.xy * .8 + vW.z * .6);
    vec3 glass = pane.rgb * vTint.rgb; float against = .55 + .45 * max(dot(-v, uKey), 0.);
    col = glass * (uFillUp * .5 + uFront * .15 + uKeyColor * against * (.42 + .75 * net) + vKind.y * .12); col = mix(col, vec3(.05, .07, .12) * shadeLight(vW, n), lead) + skyMirror(reflect(-v, n), .35) * mix(.03, .10, lead);
  } else {
    vec2 dx = dFdx(vM), dy = dFdy(vM), px = max(abs(dx) + abs(dy), vec2(1e-4)); Stone s = wallStone(vM, floor(vTint.b * 40.)); float far = smoothstep(.3, 1., max(px.x / LEN, px.y / ROW)), stone = stoneCover(s, px), a = s.id;
    vec3 own = vTint.rgb * (.76 + .48 * fract(a * 57.3)) * mix(vec3(.92, 1.02, 1.06), vec3(1.07, 1., .9), fract(a * 91.7)); own *= 1. + .12 * streaks(s); own = mix(own, vec3(.80, .93, .88), step(.92, a) * .5); own = mix(own, vTint.rgb, far);
    vec3 t = normalize(cross(vec3(0., 1., .001), n)), u = cross(n, t); vec2 lean = stoneLean(s) * (1. - far) * stone * 1.6; n = normalize(n - t * lean.x - u * lean.y);
    col = mix(vec3(.30, .36, .38), own, stone) * (shadeLight(vW, n) + uKeyColor * waterNet(vW.xz + vW.y * .5) * .22 * max(n.y + .3, 0.)) + stone * skyMirror(reflect(-v, n), .3) * .08;
  }
  // The great window is the lamp of this world: no haze lies over it.
  col *= vTint.a; gl_FragColor = vec4(vKind.y > .5 ? shadeGrade(col) : shadeFinish(col, vW), 1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`,c=(t,i)=>new n({name:`glass and stones`,defines:{SPONGES:Math.max(1,i.length)},vertexShader:o,fragmentShader:s,side:2,uniforms:{...r,uGlass:{value:t},uSwing:{value:i.map(t=>new e(t.pos[0],t.pos[2],0,t.h))}}});function l(e){let t=e.uniforms.uSwing.value,n=t.map(()=>9);return(e,r)=>{for(let e of r)if(e.type===`bounce`||e.type===`ballBounce`){let r=t.reduce((n,r,i)=>Math.hypot(r.x-e.pos[0],r.y-e.pos[2])<Math.hypot(t[n].x-e.pos[0],t[n].y-e.pos[2])?i:n,0);Math.hypot(t[r].x-e.pos[0],t[r].y-e.pos[2])<3&&(n[r]=0)}t.forEach((t,r)=>{n[r]+=e,t.z=Math.exp(-n[r]*4)*Math.cos(n[r]*19)*Math.min(1,n[r]*14)})}}export{a as i,c as n,i as r,l as t};