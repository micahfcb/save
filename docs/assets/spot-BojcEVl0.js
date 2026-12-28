import{Ci as e}from"./index-DgI0jZ7J.js";import{B as t,Ft as n,Nt as r,R as i,St as a,U as o,W as s,Xt as c,dt as l,tt as u,vt as d,yt as f,zt as p}from"./scene-0nP_afjM.js";import{a as m,i as h,n as g}from"./kiln-CY65glG4.js";var _={plain:0,sequin:1,velvet:2,gold:3,tiles:4,mirror:5,satin:6,tulle:7,floss:8,glass:9,bulb:10,pearl:11,eye:12,mouth:13,own:14,skin:15},v=256;function y(e){let t=new Uint8Array(v*v*4),i=2207,a=()=>(i=i*16807%0x7fffffff)/0x7fffffff,o=Array.from({length:4096},a),s=(e,t,n,r=n)=>{let i=e*n,a=t*r,s=Math.floor(i),c=Math.floor(a),l=i-s,u=a-c,d=l*l*(3-2*l),f=u*u*(3-2*u),p=(e,t)=>o[(t%r+r)%r*7%64*64+(e%n+n)%n*5%64];return(p(s,c)*(1-d)+p(s+1,c)*d)*(1-f)+(p(s,c+1)*(1-d)+p(s+1,c+1)*d)*f};for(let e=0;e<v;e++)for(let n=0;n<v;n++){let r=(e*v+n)*4,i=n/v,o=e/v,c=.6*s(i,o,3)+.4*s(i,o,8),l=.5*s(i,o,2)+.35*s(i,o,5)+.15*s(i,o,11);t[r]=255*c,t[r+1]=255*(.6*s(i,o,40,3)+.4*s(i,o,60,6)),t[r+2]=255*Math.max(0,1-Math.abs(l-.5)*16)**1.5,t[r+3]=255*(.5*s(i,o,32)+.5*a())}let c=new u(t,v,v,r);return c.wrapS=c.wrapT=n,c.generateMipmaps=!0,c.minFilter=f,c.magFilter=d,c.anisotropy=e,c.needsUpdate=!0,c}var b=e=>`vec3(${h(e).map(e=>e.toFixed(4)).join(`, `)})`,x=`
vec3 hallMirror(vec3 d, float blur) {
  float h = d.y, a = atan(d.x, -d.z), soft = .06 + blur * .3;
  vec3 c = mix(vec3(.05, .012, .06), vec3(.62, .12, .32), smoothstep(-.12 - soft, .16 + soft, h)); c = mix(c, vec3(.16, .05, .22), smoothstep(.34 - soft * .5, .8, h));
  float arch = smoothstep(.45 - soft, .85 + soft * .5, .5 + .5 * cos(a * 8.)) * smoothstep(-.10 - soft, .04, h) * (1. - smoothstep(.26, .40 + soft, h));
  c += vec3(1.25, .74, .26) * arch * .9;
  float row = (h - .33) / (.035 + blur * .16); c += vec3(1.5, 1.05, .62) * exp(-row * row) * mix(smoothstep(.2, 1., .5 + .5 * cos(a * 40.)) * 1.6, .55, min(1., blur * 2.5));
  c += vec3(2.1, 1.62, 1.15) * smoothstep(.70 - soft, 1., h) + uKeyColor * pow(max(dot(d, uKey), 0.), mix(90., 8., blur)) * mix(1.8, .5, blur);
  return c;
}`,S=`
#include <common>
${i}
attribute vec4 aGlaze, aOver, aHow; varying vec3 vW, vN, vR, vM, vUp; varying vec4 vGlaze; varying vec3 vOver; varying vec3 vHow; HEAD
void main() {
  vec3 p = position, n = normalize(normal); vR = position; vM = n; vGlaze = aGlaze; vOver = aOver.rgb; vHow = aHow.xyz; mat4 at = modelMatrix;
  #ifdef BONES
    at = at * uBone[int(aHow.x + .5)];
  #endif
  MAIN
  vec4 w = at * vec4(p, 1.); vW = w.xyz; vN = mat3(at) * n; vUp = mat3(at) * vec3(0., 1., 0.);
  gl_Position = projectionMatrix * viewMatrix * vec4(vW, 1.);
}`,C=`
#define SHADE_FRAGMENT
${i}
${x}
uniform sampler2D uGlam; varying vec3 vW, vN, vR, vM, vUp; varying vec4 vGlaze; varying vec3 vOver; varying vec3 vHow; HEAD
/** Turns the normal by a height in meters. */
vec3 bump(vec3 n, float h) { vec3 sx = dFdx(vW), sy = dFdy(vW), r1 = cross(sy, n), r2 = cross(n, sx); float det = dot(sx, r1); return normalize(abs(det) * n - sign(det) * (dFdx(h) * r1 + dFdy(h) * r2)); }
vec2 hash2(vec2 p) { return fract(sin(vec2(dot(p, vec2(127.1, 311.7)), dot(p, vec2(269.5, 183.3)))) * 43758.5453); }
/** Sequins like the scales of a fish: xy the middle of the uppermost one here, z how near its edge. */
vec3 scaleAt(vec2 q) {
  float row = floor(q.y * 2.);
  for (int k = 0; k < 3; k++) { float r = row + 1. - float(k), off = mod(r, 2.) * .5; vec2 c = vec2(floor(q.x - off + .5) + off, r * .5); float d = distance(q, c + vec2(0., .08)); if (q.y < c.y + .1 && d < .60) return vec3(c, d / .60); }
  vec2 c = vec2(floor(q.x + .5), row * .5); return vec3(c, 1.);
}
void main() {
  #ifdef SEE
    shadeSee(vW);
  #endif
  #ifdef NEAR
    shadeNear(vW);
  #endif
  vec3 n = normalize(vN), v = normalize(cameraPosition - vW), one = vGlaze.rgb * vGlaze.rgb, two = vOver * vOver, m = abs(vM), glow = vec3(0.); vec2 at = m.y > max(m.x, m.z) ? vR.xz : m.x > m.z ? vR.zy : vR.xy;
  vec4 s = texture2D(uGlam, at / TILE); float thin = vGlaze.a, wet = .3, tight = 22., metal = 0., inner = 0., sheen = 0., wrap = 0., blur = .3; int kind = int(vHow.y + .5); vec3 col = one;
  col *= .93 + .14 * s.r;
  if (kind == ${_.sequin}) {
    vec2 q = at / GRAIN; float px = length(fwidth(q)), far = smoothstep(.22, .75, px); vec3 c = scaleAt(q); vec2 h = hash2(c.xy) - .5; h += .22 * vec2(sin(uTime * .9 + c.x * 2.1 + c.y), cos(uTime * .7 + c.y * 1.7));
    vec3 e = normalize(cross(vec3(.01, 1., .02), n)), f = cross(n, e), lean = normalize(n + (e * h.x + f * (h.y + .25)) * .62); float edge = smoothstep(.72, 1., c.z);
    col = mix(one, two, (.5 + h.x) * .28 * (1. - far) + .10 * far) * (1. - .42 * edge * (1. - far)); n = normalize(mix(lean, n, far)); metal = .62; blur = mix(.18, .9, far); wet = .5;
    #ifdef FOLDS
      col *= mix(.16, 1.12, smoothstep(.10, .92, dot(normalize(vN), v)));
    #endif
  }
  else if (kind == ${_.velvet}) { sheen = 1.; wet = .02; col *= .80 + .35 * s.g; }
  else if (kind == ${_.gold}) { metal = 1.; n = bump(n, s.r * .012); blur = .16 + .2 * s.a; }
  else if (kind == ${_.tiles}) {
    float rows = vHow.z; vec3 up = normalize(vUp), l = normalize(vM); float lat = acos(clamp(l.y, -1., 1.)) / 3.14159 * rows, r = floor(lat), ring = max(3., floor(sin((r + .5) / rows * 3.14159) * rows * 2. + .5)), lon = (atan(l.x, l.z) / 6.28318 + .5) * ring, c = floor(lon);
    vec2 in1 = vec2(fract(lon), fract(lat)) - .5, h = hash2(vec2(c, r)) - .5; vec3 e = normalize(cross(up, n) + 1e-4), f = cross(n, e); float px = max(fwidth(lat), 1e-3), far = smoothstep(.25, .8, px), gap = smoothstep(.40 - min(px, .3), .47, max(abs(in1.x), abs(in1.y))) * (1. - far);
    vec3 flat1 = normalize(n - e * in1.x * 6.283 / ring * sin((r + .5) / rows * 3.14159) + f * in1.y * 3.14159 / rows + (e * h.x + f * h.y) * .16); n = normalize(mix(flat1, n, max(far, gap * .7)));
    col = mix(one, two, .15 + .45 * h.x) ; col = mix(col, one * .42, gap); metal = .72 * (1. - gap * .8); blur = mix(.05, .5, far); wet = .5;
  }
  else if (kind == ${_.mirror}) { metal = 1.; blur = .10; }
  else if (kind == ${_.satin}) { sheen = .35; wet = .55; tight = 12.; }
  else if (kind == ${_.tulle}) { wrap = .6; col = mix(col, two, .35 * smoothstep(.4, .8, s.g)); wet = .06; }
  else if (kind == ${_.floss}) { wrap = .75; float w = texture2D(uGlam, at.yx * vec2(1.5, .5) / TILE).g; col = mix(one, two, smoothstep(.35, .75, w) * .55); n = bump(n, w * .05); wet = .12; }
  else if (kind == ${_.glass}) { inner = 1.; }
  else if (kind == ${_.bulb}) { glow = vec3(2.4, 1.75, 1.05) * (.92 + .08 * sin(uTime * 1.1 + vHow.z)); col = vec3(.4, .3, .2); }
  else if (kind == ${_.pearl}) { wet = .9; tight = 40.; wrap = .3; }
  SURFACE
  vec3 light = shadeLight(vW, n), r = reflect(-v, n); float away = 1. - max(dot(n, v), 0.), edgeOn = away * away * away, spark = pow(max(dot(r, uKey), 0.), tight);
  light = mix(light, uKeyColor * .42 + uFillUp * .8 + uFillDown * .4 + spotLight(vW, n), wrap);
  vec3 out3 = col * light + (hallMirror(r, .4) * (.05 + .35 * edgeOn) + uKeyColor * spark * .4) * wet;
  if (sheen > 0.) out3 = mix(out3, col * light * .72 + two * pow(away, 1.8) * (uFillUp + uKeyColor * .4) * .95, sheen);
  if (kind == ${_.pearl}) out3 += (vec3(.9, .5, .6) * away * away + vec3(.3, .42, .5) * edgeOn) * .4;
  if (metal > 0.) out3 = mix(out3, col * hallMirror(r, blur) * 1.55 + col * light * .22 + col * edgeOn * .4, metal);
  if (inner > .5) { float thick = 1. - away; out3 = one * (light * .35 + (uKeyColor * .32 + uFillUp * .7) * (.4 + .5 * away)) + two * edgeOn * .7 + hallMirror(r, .06) * (.08 + .55 * edgeOn) + uKeyColor * smoothstep(.95, .985, dot(r, uKey)) * .9 + one * thick * .08; }
  out3 += thin * .16 * (kind == ${_.gold} ? one * 2. : col); out3 += glow; LIT
  gl_FragColor = vec4(shadeFinish(out3, vW), 1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;function w(e,n){let r=`${n.bones?`uniform mat4 uBone[${n.bones}];`:``} ${n.head??``}`;return new p({name:`glam ${n.name}`,defines:{...n.bones&&{BONES:n.bones},...n.see&&{SEE:1},...n.near&&{NEAR:1},...n.folds&&{FOLDS:1},TILE:(n.tile??2).toFixed(2),GRAIN:(n.grain??.2).toFixed(3)},uniforms:{...t,uGlam:{value:e},...n.uniforms},vertexShader:S.replace(`HEAD`,r).replace(`MAIN`,n.main??``),fragmentShader:C.replace(`HEAD`,n.headF??``).replace(`SURFACE`,n.surface??``).replace(`LIT`,n.lit??``)})}var T=Math.hypot(-.42,.82,.39),E=[-.42/T,.82/T,.39/T],D=`#ff6aa8`,O=`#ffc4dc`,k=`#fff0e2`,A=`#e3a23c`,j=`#8f1d5c`,M=`#ffe3c0`,N=`#e9e4f2`,P=(e,t=.5,n=5)=>Array.from({length:n*2},(r,i)=>{let a=i/(n*2)*Math.PI*2,o=i%2?e*t:e;return[Math.sin(a)*o,Math.cos(a)*o]}),F={uPool:{value:[new c,new c]},uRing:{value:new c}},I=`
uniform vec4 uPool[2]; uniform vec4 uRing;
float starAt(vec2 p, float r) { float a = atan(p.x, -p.y), k = 6.28318 / 5.; a = abs(mod(a + k * .5, k) - k * .5); vec2 q = length(p) * vec2(cos(a), sin(a)), u = vec2(r, 0.), w = r * .5 * vec2(cos(k * .5), sin(k * .5)), e = w - u; return dot(q - u, normalize(vec2(e.y, -e.x))); }
float heartAt(vec2 p, float r) { p = vec2(abs(p.x), -p.y) / r; p.y += .55; return ((p.y + p.x > 1. ? length(p - vec2(.25, .75)) - .3536 : sqrt(min(dot(p - vec2(0., 1.), p - vec2(0., 1.)), dot(p - .5 * max(p.x + p.y, 0.), p - .5 * max(p.x + p.y, 0.)))) * sign(p.x - p.y))) * r; }`;function L(n){let r=new l,c=function(e){let t=function(e){let t=new g;return t.place(m(0,0,0)).cut(P(1,.52),.5,{color:`#ffffff`},e?.16:.12),t.done()}(e),n=t.getAttribute(`position`),r=t.getAttribute(`normal`),i=t.index,a=n.count,c=new s,l=new Float32Array(a*24*3),u=new Float32Array(a*24*3),d=new Float32Array(a*24),f=new Uint16Array(i.count*24);for(let e=0;e<24;e++){for(let t=0;t<a;t++)l.set([n.getX(t),n.getY(t),n.getZ(t)],(e*a+t)*3),u.set([r.getX(t),r.getY(t),r.getZ(t)],(e*a+t)*3),d[e*a+t]=e;for(let t=0;t<i.count;t++)f[e*i.count+t]=i.getX(t)+e*a}return c.setAttribute(`position`,new o(l,3)),c.setAttribute(`normal`,new o(u,3)),c.setAttribute(`aWho`,new o(d,1)),c.setIndex(new o(f,1)),t.dispose(),c}(!n),u=function(){let e=[],t=[],n=[];for(let r=0;r<2;r++){let i=e.length/3;for(let n=0;n<=1;n++)for(let i=0;i<=28;i++){let a=i/28*Math.PI*2;e.push(Math.sin(a),n,Math.cos(a)),t.push(r)}for(let e=0;e<28;e++){let t=i+e,r=t+28+1;n.push(t,t+1,r,t+1,r+1,r)}}let r=new s;return r.setAttribute(`position`,new o(new Float32Array(e),3)),r.setAttribute(`aWho`,new o(new Float32Array(t),1)),r.setIndex(n),r}(),d={...t,...F},f=new a(c,new p({name:`spot stars`,uniforms:d,vertexShader:`${i}
    uniform vec4 uPool[2]; attribute float aWho; varying vec3 vN, vW, vP; varying float vOn;
    void main() {
      vec4 pool = uPool[aWho < 11.5 ? 0 : 1]; float i = mod(aWho, 12.), a = i / 12. * 6.28318, on = clamp(pool.w - i, 0., 1.), pop = on * (1. + .9 * sin(on * 3.14159)); vOn = on; vP = position;
      vec3 mid = vec3(pool.x + sin(a) * ${(e+.16).toFixed(2)}, 0., pool.y - cos(a) * ${(e+.16).toFixed(2)}); float size = mix(.17, .40, pop) * smoothstep(0., .5, pool.z);
      // Off: it lies on the floor. On: it stands up, looks at the child, and turns slowly to and fro.
      vec3 eye = vec3(cameraPosition.x - mid.x, 0., cameraPosition.z - mid.z); eye = normalize(eye); float sway = .30 * sin(uTime * 1.3 + i * 1.7); vec3 z = normalize(mix(vec3(0., 1., .001), eye + vec3(eye.z, 0., -eye.x) * sway + vec3(0., .25, 0.), on)), x = normalize(cross(mix(vec3(0., 0., -1.), vec3(0., 1., 0.), on), z)), y = cross(z, x);
      vec3 q = position * size; vW = mid + vec3(0., .05 + on * (.40 + .05 * sin(uTime * 1.6 + i)), 0.) + x * q.x + y * q.y + z * q.z; vN = x * normal.x + y * normal.y + z * normal.z;
      gl_Position = projectionMatrix * viewMatrix * vec4(vW, 1.);
    }`,fragmentShader:`#define SHADE_FRAGMENT
    ${i}
    varying vec3 vN, vW, vP; varying float vOn;
    void main() {
      vec3 n = normalize(vN), v = normalize(cameraPosition - vW); float rim = 1. - smoothstep(.10, .15, vP.z); vec3 light = shadeLight(vW, n), off = vec3(.30, .16, .36), on = mix(vec3(1.3, .60, .05), vec3(1.6, 1.0, .25), 1. - smoothstep(0., .6, length(vP.xy)));
      vec3 col = mix(off * light * 1.4, on * (.62 + .30 * light.g) + pow(max(dot(reflect(-v, n), uKey), 0.), 20.) * .7, smoothstep(.05, .4, vOn)); col = mix(col, vec3(.42, .10, .16), rim * vOn * .75);
      gl_FragColor = vec4(shadeFinish(col, vW), 1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`}));f.frustumCulled=!1,f.name=`spot stars`;let h=new a(u,new p({name:`beam`,uniforms:d,transparent:!0,depthWrite:!1,side:2,blending:2,vertexShader:`${i}
    uniform vec4 uPool[2]; attribute float aWho; varying vec3 vW, vN; varying float vUp, vOn;
    void main() { vec4 pool = uPool[aWho < .5 ? 0 : 1]; float r = mix(${e.toFixed(2)}, .5, position.y); vec2 mid = mix(pool.xy, pool.xy * .3 + vec2(0., -3.), position.y); vUp = position.y; vOn = pool.z; vN = normalize(vec3(position.x, .13, position.z)); vW = vec3(mid.x + position.x * r, position.y * 17., mid.y + position.z * r); gl_Position = projectionMatrix * viewMatrix * vec4(vW, 1.); if (pool.z < .01) gl_Position = vec4(2., 2., 2., 1.); }`,fragmentShader:`#define SHADE_FRAGMENT
    ${i}
    varying vec3 vW, vN; varying float vUp, vOn;
    void main() {
      vec3 v = normalize(cameraPosition - vW); float side = abs(dot(normalize(vN), v)), a = smoothstep(.02, .75, side) * .085 * mix(1., .55, vUp) * (1. - smoothstep(.75, 1., vUp)) * vOn * smoothstep(2., 6., distance(vW, cameraPosition));
      gl_FragColor = vec4(shadeGrade(vec3(1.5, 1.05, 1.0) * a), 0.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`}));h.frustumCulled=!1,h.renderOrder=6,h.name=`beam`,r.add(f,h);let _=[0,0],v=[0,0],y=-1;return{root:r,frame(e,n){let r=n.boss?.id===`glitz`?n.boss:null,i=r?null:n.idea,a=n.phase===`won`||(n.sorry?.t??0)>.7,o=(r??i)?.parts,s=r?.x.cur??0,c=(r??i)?.x.fill??0;for(let n of[0,1]){let r=o?.[n]?.id===`light`?o[n]:void 0,i=!!r&&!a&&r.act!==`off`&&r.act!==`dim`,l=F.uPool.value[n];_[n]=Math.max(0,Math.min(1,_[n]+(i?e/.45:-e/.5))),r&&r.act!==`off`&&(l.x=r.pos[0],l.y=r.pos[2]);let u=i&&n===s?c*12:i?0:v[n];v[n]=u<v[n]?Math.max(u,v[n]-e*16):Math.min(u,v[n]+e*7),_[n]<=0&&(v[n]=0);let d=_[n]*_[n]*(3-2*_[n]);l.z=d,l.w=v[n],t.uSpot.value[n].set(l.x,3.4,l.y,d),t.uSpotLook.value[n].set(.95,.74,.72,3.3)}let l=i?.x.ring??-1;y=l>=0&&!a?l*16:-1,F.uRing.value.set(F.uPool.value[0].x,F.uPool.value[0].y,Math.max(0,y),y>=0?Math.min(1,(13.5-y)/4):0)},dispose(){c.dispose(),u.dispose(),f.material.dispose(),h.material.dispose();for(let e of[0,1])F.uPool.value[e].set(0,0,0,0),t.uSpot.value[e].w=0;F.uRing.value.set(0,0,0,0)}}}export{b as _,O as a,A as c,N as d,j as f,y as g,w as h,P as i,E as l,_ as m,L as n,M as o,x as p,F as r,k as s,I as t,D as u};