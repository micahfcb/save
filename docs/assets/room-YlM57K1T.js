import{B as e,R as t,St as n,Wt as r,zt as i}from"./scene-0nP_afjM.js";var a=`
float ruleLine(float x) {
  float fw=max(.001,fwidth(x));
  return (1.-smoothstep(.008,.027+fw*.65,abs(fract(x+.5)-.5)))*(1.-smoothstep(.19,.55,fw));
}
float crossPaper(vec2 p) { return max(ruleLine(p.x),ruleLine(p.y)); }
vec3 blueprint(vec3 base,vec2 p,float facing) {
  float level=dot(base,vec3(.26,.60,.14));
  vec3 ink=mix(vec3(.008,.025,.135),vec3(.04,.24,.55),min(1.,.08+level*1.26));
  float construction=max(.25*crossPaper(p),.046*crossPaper(p*5.));
  float edge=1.-smoothstep(.07,.28,facing);
  return mix(ink,vec3(.66,.94,1.07),max(construction,edge));
}
`,o=`
float softRect(vec2 p, vec2 size, float soft) { vec2 d = 1. - smoothstep(size - soft, size + soft, abs(p)); return d.x * d.y; }
float roomHash(vec2 p) { return fract(sin(dot(p, vec2(12.99, 78.23))) * 437.55); }
vec3 roomAt(vec3 d, float blur) {
  float flat_ = max(length(d.xz), .2), h = d.y / flat_, a = atan(d.x, -d.z), s = .012 + blur * .14;
  // Wallpaper: deep blue, brighter where the moon and the open door reach it.
  vec3 c = mix(vec3(.052, .070, .170), vec3(.026, .034, .100), smoothstep(.0, 1.3, h));
  c += vec3(.050, .085, .180) * exp((cos(a + 1.72) - 1.) * 2.4) + vec3(.16, .080, .030) * exp((cos(a - 1.62) - 1.) * 5.);
  if (blur < .5) { vec2 q = vec2(a * 9.5, h * 9.5), id = floor(q); q = fract(q) - .5; float k = roomHash(id), m = (1. - smoothstep(.13, .16, length(q))) * smoothstep(.12, .15, length(q - vec2(.075, .05))); c += vec3(.05, .06, .11) * m * step(.45, k) * step(h, 1.2); }
  // The window: the moon behind slats.
  vec2 w = vec2(a + 1.72, h - .60); float glass = softRect(w, vec2(.44, .42), s); vec2 mo = w - vec2(.12, .10); float moon = 1. - smoothstep(.115 - s, .125 + s, length(mo));
  vec3 night = mix(vec3(.10, .20, .52), vec3(.05, .10, .34), smoothstep(-.4, .4, w.y)) + vec3(.30, .42, .70) * exp(-dot(mo, mo) * 22.); night = mix(night, vec3(1.55, 1.62, 1.55), moon);
  float slat = mix(smoothstep(.16, .30, abs(fract(w.y * 13.) - .5)), .62, clamp(blur * 2., 0., 1.)); c = mix(c, night * (.16 + .84 * slat), glass);
  float frame = softRect(w, vec2(.50, .48), s) - glass; c = mix(c, vec3(.13, .17, .30), clamp(frame, 0., 1.)); c = mix(c, vec3(.10, .13, .25), glass * (1. - smoothstep(.010, .010 + s, abs(w.x))));
  // The door, open a hand wide, and the light of the hall behind it.
  vec2 o = vec2(a - 1.62, h - .55); c = mix(c, vec3(.075, .060, .095), softRect(o - vec2(.20, 0.), vec2(.24, .72), s)); c = mix(c, vec3(1.35, .78, .34), softRect(o + vec2(.075, 0.), vec2(.026 + blur * .05, .72), s)); c += vec3(.30, .15, .05) * exp(-abs(o.x + .075) * 9.) * softRect(o, vec2(1., .75), .2);
  // A shelf with toys as dark shapes, left and right of the bed.
  for (int i = 0; i < 2; i++) { float at = i == 0 ? -.98 : .95, x = a - at, y = h - (i == 0 ? .34 : .42), k = floor((x + .5) * 9.), t = roomHash(vec2(k, float(i))); c = mix(c, vec3(.020, .022, .052), softRect(vec2(x, y), vec2(.34, .012), s)); vec2 q = vec2(fract((x + .5) * 9.) - .5, y - .050 - t * .03); float toy = t > .5 ? softRect(q, vec2(.26, .035 + t * .035), .03 + blur * .2) : 1. - smoothstep(.85, 1.05 + blur, length(q / vec2(.32, .055))); c = mix(c, mix(vec3(.030, .036, .085), vec3(.060, .050, .090), t), toy * step(abs(x), .33)); }
  // Skirting board.
  c = mix(c, vec3(.070, .082, .155), (1. - smoothstep(.045, .050 + s, h)) * .8);
  // Stars on the ceiling that have drunk light all day.
  if (blur < .5 && h > .9) { vec2 q = d.xz / max(d.y, .1) * 3.2, id = floor(q); q = fract(q) - .5; float k = roomHash(id + 4.), r = length(q), f = atan(q.y, q.x) + k * 6.; c += vec3(.28, .62, .34) * step(.62, k) * (1. - smoothstep(.10, .13, r * (1. + .32 * cos(f * 5.)))); }
  return c;
}`;function s(){let a=new r(120,24,12),s=new i({name:`bedroom`,side:1,depthWrite:!1,uniforms:{...e},vertexShader:`varying vec3 vP; void main() { vP = position; vec4 p = projectionMatrix * vec4(mat3(viewMatrix) * position, 1.); gl_Position = p.xyww; }`,fragmentShader:`#define SHADE_FRAGMENT
    ${t}
    ${o}
    varying vec3 vP;
    void main() { gl_FragColor = vec4(shadeGrade(roomAt(normalize(vP), 0.)), 1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`}),c=new n(a,s);return c.name=`sky`,c.frustumCulled=!1,c.renderOrder=-1,{mesh:c,dispose(){a.dispose(),s.dispose()}}}export{s as n,a as r,o as t};