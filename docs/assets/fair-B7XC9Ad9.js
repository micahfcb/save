import{At as e,Pt as t,R as n,_t as r,z as i}from"./scene-kDvF3WS1.js";var a=Math.hypot(.42,.8,.42),o=[-.42/a,.8/a,.42/a],s={r:24,many:18,half:.5,wide:1.75,high:4.5},c={many:18,top:15,edge:8.4},l={x:0,y:13.6,z:-39,r:12.4},u=e=>e.toFixed(4),d=`
float fairDot(float d, float r, float blur) { float s = r * (.35 + 2.4 * blur); return (1. - smoothstep(r - s * .5, r + s, d)) / (1. + 2.2 * blur); }
vec3 nightAt(vec3 d, float blur) {
  float h = max(d.y, 0.), a = atan(d.x, -d.z); vec3 c = mix(vec3(.125, .034, .115), vec3(.010, .008, .046), smoothstep(0., .5, h)); c += vec3(.34, .115, .040) * exp(-h * 9.) * (.75 + .25 * cos(a * 3.)); return c;
}
vec3 fairAt(vec3 p, vec3 d, float blur) {
  vec3 c = nightAt(d, blur); float A = max(dot(d.xz, d.xz), 1e-4), B = dot(p.xz, d.xz), C = dot(p.xz, p.xz) - ${u(s.r*s.r)}, q = max(B * B - A * C, 0.), t = (-B + sqrt(q)) / A; vec3 w = p + d * t; float soft_ = .06 + blur * .7;
  if (d.y > .05) {
    // The strings of the roof meet in the middle, as the bones of an umbrella.
    vec2 o = p.xz + d.xz * ((11.5 - p.y) / d.y); float r = length(o), s = fract(atan(o.x, -o.y) * ${u(c.many/6.28319)}) - .5, off = s * r * ${u(6.28319/c.many)}, k = fract(r / 1.55) - .5; c += vec3(1.7, .85, .27) * max(fairDot(length(vec2(off, k * 1.55)), .20, blur), .10 * (1. - smoothstep(.02, .16, abs(off)))) * smoothstep(1.5, 4., r) * (1. - smoothstep(23., 25., r));
  }
  if (w.y > -.5 && w.y < 9.) {
    float s = atan(w.x, -w.z) * ${u(s.many/6.28319)} + ${u(s.half)}, i = floor(s), x = (s - i - .5) * ${u(6.28319*s.r/s.many)}, y = w.y, e = y < ${u(s.high)} ? abs(x) : length(vec2(x, y - ${u(s.high)}));
    // A tall mirror with a round top in a frame of gold, and lamps on the frame.
    float in_ = 1. - smoothstep(${u(s.wide)} - soft_, ${u(s.wide)} + soft_, e), frame = (1. - smoothstep(${u(s.wide+.42)} - soft_, ${u(s.wide+.42)} + soft_, e)) * (1. - in_); vec3 glass = mix(vec3(.075, .040, .130), vec3(.20, .145, .30), smoothstep(-1.2, 1.4, x * .5 + (y - 2.4) * .45 + .5 * sin(i * 2.4))); glass += vec3(.9, .5, .2) * .35 * exp(-pow((y - 1.) * .8, 2.));
    c = mix(c, glass, in_ * .92); c = mix(c, vec3(.78, .42, .10), frame); float along = y < ${u(s.high)} ? y : ${u(s.high)} + atan(y - ${u(s.high)}, abs(x)) * ${u(s.wide+.2)}; c += vec3(2.6, 1.4, .5) * fairDot(length(vec2(e - ${u(s.wide+.21)}, (fract(along / .8) - .5) * .8)), .13, blur);
    // Between two mirrors: a curtain of lamps.
    float g = (abs(x) - ${u(Math.PI*s.r/s.many)}) / ${u(Math.PI*s.r/s.many)}, line = 5.4 - 1.5 * (1. - g * g); c += vec3(2.4, 1.0, .40) * fairDot(length(vec2((fract(x / .9) - .5) * .9, y - line)), .14, blur) * (1. - in_);
  }
  if (d.y < 0.) { float down = -p.y / d.y; if (p.y > .02 && down < t) { vec2 o = p.xz + d.xz * down; float r = length(o); c = mix(vec3(.030, .012, .044), vec3(.115, .048, .115), smoothstep(-.35 - blur, .35 + blur, sin(atan(o.x, -o.y) * 18.) * sin(log(max(r, .4) / 3.) * 18.))) + vec3(.07, .032, .016); } }
  return c;
}`,f=`
float cell(vec2 p) { vec3 q = fract(p.xyx * vec3(.1031, .1030, .0973)); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
vec3 skyAt(vec3 d) {
  vec3 c = nightAt(d, 0.); float a = atan(d.x, -d.z), h = d.y;
  // Stars: a few large ones, and dust.
  vec2 g = vec2(a * 14., h * 17.), i = floor(g); float s = cell(i), r = length(fract(g) - .5 - (vec2(s, fract(s * 13.)) - .5) * .7); c += vec3(.85, .82, 1.2) * step(.55, s) * (1. - smoothstep(.01, .10 * s, r)) * smoothstep(.12, .4, h) * (.6 + .4 * sin(uTime * (1. + s) + s * 60.));
  // The moon.
  vec3 m = normalize(vec3(.62, .40, -.80)); float q = distance(d, m); c += vec3(.75, .62, .85) * .22 * exp(-q * 7.); c = mix(c, vec3(1.35, 1.18, .92) * (.86 + .14 * sin(d.x * 60.) * sin(d.y * 47.)), (1. - smoothstep(.070, .074, q)) * smoothstep(.070, .076, distance(d, normalize(m + vec3(.045, .025, 0.)))));
  // Tents far away, with lamps along their ridges, and the hills behind them.
  float hill = .05 + .025 * sin(a * 3. + 1.) + .012 * sin(a * 9.); c = mix(c, vec3(.022, .010, .040), 1. - smoothstep(hill - .004, hill + .004, h));
  float u = a * 5.4, k = floor(u), x = fract(u) - .5, n = cell(vec2(k, 3.)), top = .075 + .075 * n, w = .40, roof = top - abs(x) / w * (top - .035) * (1. - .25 * (1. - abs(x) / w)); if (abs(x) < w && n > .22) { float in_ = 1. - smoothstep(roof - .003, roof + .003, h), band = step(.5, fract((x / max(.12, (top + .02 - h) / top)) * 5.)); vec3 cloth = mix(vec3(.15, .080, .10), n > .6 ? vec3(.12, .024, .08) : vec3(.040, .030, .11), band) * (.55 + 1.3 * exp(-h * 26.)); c = mix(c, cloth, in_); c += vec3(2., 1., .35) * (1. - smoothstep(.003, .010, length(vec2((fract(x * 15.) - .5) / 15. * 1.1, h - roof)))); }
  return c;
}`;function p(){let a=new t(120,32,16),o=new e({name:`night fair`,side:1,depthWrite:!1,uniforms:{...i},vertexShader:`varying vec3 vP; void main() { vP = position; vec4 p = projectionMatrix * vec4(mat3(viewMatrix) * position, 1.); gl_Position = p.xyww; }`,fragmentShader:`#define SHADE_FRAGMENT
    ${n}
    ${d}
    ${f}
    varying vec3 vP;
    void main() { gl_FragColor = vec4(shadeGrade(skyAt(normalize(vP))), 1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`}),s=new r(a,o);return s.name=`sky`,s.frustumCulled=!1,s.renderOrder=-1,{mesh:s,dispose(){a.dispose(),o.dispose()}}}export{c as a,o as i,p as n,l as o,s as r,d as t};