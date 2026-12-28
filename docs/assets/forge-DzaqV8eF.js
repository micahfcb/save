import{B as e,Jt as t,R as n,U as r,Yt as i,xt as a,zt as o}from"./scene-0nP_afjM.js";import{r as s}from"./plan-HQP5NkIA.js";import{t as c}from"./forge-B0-KhgjJ.js";var l=Math.hypot(.56,.8,.42),u=[-.56/l,.8/l,.42/l],d=`#ff86b4`,f=`#5a2c18`,p=`#fff3dc`,m=`#8fd8c0`,h=`#ffd76a`,g=`#b79af0`,_=`#7cc4f2`,v=`#d08a3e`,y=`#e8ecee`,b=`#ffc83a`,x=`#3f7fd8`,S=[`#ffffff`,`#ffe04a`,`#4fb4f5`,`#58d9a0`,`#8a5cf0`,`#fff3b0`],C=`
vec3 shopMirror(vec3 r, float soft) {
  float s = .04 + soft * .5; vec3 c = mix(vec3(.30, .23, .15), vec3(.46, .27, .13), smoothstep(-s, s, r.y)); c = mix(c, vec3(.62, .50, .36), smoothstep(.30 - s * .4, .75 + s * .4, r.y));
  // The window: three panes beside each other, two above each other.
  vec3 w = normalize(vec3(-.56, .62, .42)), side = normalize(cross(vec3(0., 1., 0.), w)), up = cross(w, side); float f = dot(r, w); vec2 q = vec2(dot(r, side), dot(r, up)) / max(f, .05), e = vec2(.03 + soft * .5);
  vec2 box = 1. - smoothstep(vec2(.60, .44) - e * .5, vec2(.60, .44) + e, abs(q)), bar = smoothstep(vec2(.02), vec2(.02) + e * .6, abs(vec2(abs(q.x) - .20, q.y))); float pane = box.x * box.y * mix(bar.x * bar.y, .82, smoothstep(.0, .5, soft)) * step(0., f);
  c += vec3(3.1, 2.6, 1.9) * pane * mix(1., .34, soft);
  // A row of warm lamps on the other side.
  float a = atan(r.x, -r.z) * 2.228 + 64., l = (1. - smoothstep(.12, .22 + s, abs(fract(a) - .5))) * (1. - smoothstep(.04, .10 + s, abs(r.y - .46))) * smoothstep(-.2, .5, r.x); return c + vec3(1.5, 1.0, .5) * l * mix(1., .35, soft);
}`,w=`${n}
attribute vec4 aStuff; attribute vec4 aHide; varying vec3 vW, vN, vC, vL; varying vec4 vStuff; varying vec2 vUv; varying float vLit;
#ifdef PARTS
uniform mat4 uPart[PARTS]; uniform float uLit[PARTS];
#endif
#ifdef COAT
uniform vec2 uCoat;
#endif
#ifdef SWING
uniform vec4 uSwing[SWING];
#endif
#ifdef FANS
uniform float uJoy;
#endif
void main() {
  mat4 at = modelMatrix; vec3 p = position, n = normal; vC = color; vLit = 0.;
  #ifdef COAT
  if (aHide.w >= 0.) { float come = aStuff.x > 2.5 ? uCoat.y : uCoat.x; p += aHide.xyz * (1. - smoothstep(0., .14, come * 1.15 - aHide.w)); }
  #endif
  #ifdef PARTS
  int no = int(aStuff.z + .5); at = at * uPart[no]; vLit = uLit[no];
  #endif
  #ifdef FANS
  if (aStuff.z > .5) { float q = uTime * (2.6 + uJoy * 3.) + aStuff.z * 2.4; p.y += abs(sin(q)) * (.14 + .7 * uJoy); }
  #endif
  vec4 q = at * vec4(p, 1.); vL = p;
  #ifdef SWING
  // A soft bun that was hit swells and jumps.
  for (int i = 0; i < SWING; i++) { vec2 d = q.xz - uSwing[i].xy; float k = uSwing[i].z * (1. - smoothstep(2.2, 2.8, length(d))) * smoothstep(0., 1., q.y); q.x += normal.x * k * .26; q.z += normal.z * k * .26; q.y += k * .26; }
  #endif
  vW = q.xyz; vN = normalize(mat3(at) * n); vStuff = aStuff; vUv = uv; gl_Position = projectionMatrix * viewMatrix * q;
}`,T=`
#define SHADE_FRAGMENT
${n}
${C}

float hash13(vec3 p) { p = fract(p * .1031); p += dot(p, p.zyx + 31.32); return fract((p.x + p.y) * p.z); }
float puff(vec3 p) { vec3 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(mix(hash13(i), hash13(i + vec3(1., 0., 0.)), f.x), mix(hash13(i + vec3(0., 1., 0.)), hash13(i + vec3(1., 1., 0.)), f.x), f.y), mix(mix(hash13(i + vec3(0., 0., 1.)), hash13(i + vec3(1., 0., 1.)), f.x), mix(hash13(i + vec3(0., 1., 1.)), hash13(i + 1.), f.x), f.y), f.z); }
vec3 baked(vec3 base, float kind, vec3 n, vec3 view, vec3 at, vec2 uv, float size, float open, float lit, vec3 place) {
  float ndv = max(dot(n, view), 0.), fine = length(fwidth(place)); vec3 col;
  if (kind > .5 && kind < 1.5) { // Fried dough: golden on both sides, a pale ring between them, small pores, a little oil.
    float close = 1. - smoothstep(.010, .045, fine), big = puff(place * 3.1), pore = puff(place * 34.), ring = 1. - smoothstep(.20, .44, abs(uv.y + .10 * (big - .5) + .05 * sin(uv.x * 9.)));
    vec3 bump = vec3(puff(place * 21. + 3.), puff(place * 21. + 9.), puff(place * 21. + 17.)) - .5; n = normalize(n + bump * .34 * close * (1. - ring * .5)); vec3 light = shadeLight(at, n);
    vec3 crust = mix(base, base * vec3(.70, .50, .36), smoothstep(.45, .95, big) * .62) * (1. + (pore - .5) * .28 * close), soft_ = vec3(.98, .77, .42); col = mix(crust, soft_, ring);
    float edge = smoothstep(.20, .34, abs(uv.y)) * (1. - smoothstep(.44, .66, abs(uv.y))); col *= 1. - .10 * edge;
    col = col * light * open + col * vec3(1., .62, .30) * .16 * open + shopMirror(reflect(-view, n), .72) * (.035 + .20 * pow(1. - ndv, 3.)) * (1. - ring) * open; return col + base * abs(lit) * .7; }
  if ((kind > 1.5 && kind < 2.5) || (kind > 10.5 && kind < 11.5)) { // Wet glaze, thick enough to see into. FLOW: it runs down.
    vec3 q = place * 2.6; if (kind > 10.5) q = vec3(place.x * 5., place.y * .9 + uTime * 3.4, place.z * 3.); vec3 wave = vec3(puff(q), puff(q + 7.3), puff(q + 15.1)) - .5; n = normalize(n + wave * (kind > 10.5 ? .75 : .20)); ndv = max(dot(n, view), 0.); vec3 light = shadeLight(at, n), r = reflect(-view, n); float rim = pow(1. - ndv, 4.);
    vec3 deep = base * (.55 + .45 * base); col = mix(deep, base * 1.06 + .03, smoothstep(.1, .9, ndv)) * light * open + base * .17 * open; col += shopMirror(r, .03) * (.055 + .55 * rim) * open + shopMirror(r, .45) * .045 * open; return col + base * abs(lit) * .7; }
  vec3 r = reflect(-view, n), light = shadeLight(at, n); float rim = pow(1. - ndv, 4.);
  if (kind > 13.5) { // Behind the glass of a jar: hundreds of sprinkles.
    vec2 q = vec2(uv.x * 5.2, uv.y * 7.), c = floor(q); vec3 best = vec3(.93, .88, .80); float near = 9.; for (int i = -1; i <= 1; i++) for (int j = -1; j <= 1; j++) { vec2 o = c + vec2(float(i), float(j)); float h = hash13(vec3(o, 3.)), g = hash13(vec3(o, 11.)), a = h * 6.28; vec2 d = q - o - .5 - (vec2(h, g) - .5) * .5; d = vec2(d.x * cos(a) + d.y * sin(a), d.y * cos(a) - d.x * sin(a)); float l = length(vec2(max(abs(d.x) - .30, 0.), d.y)); if (l < near) { near = l; float m = g * 6.; best = m < 1. ? vec3(1.) : m < 2. ? vec3(1., .72, .07) : m < 3. ? vec3(.08, .46, .92) : m < 4. ? vec3(.10, .69, .35) : m < 5. ? vec3(.25, .11, .87) : vec3(.95, .23, .48); } }
    float fade = smoothstep(.25, .7, fwidth(q.x)); base = mix(best * mix(1., .34, smoothstep(.16, .42, near)), vec3(.62, .47, .46), fade); col = base * light * open + shopMirror(r, .03) * (.07 + .8 * rim) * open; return col; }
  if (kind > 12.5) { float s = abs(fract(uv.x / size) - .5), w = fwidth(uv.x / size) + 1e-4; base = mix(vec3(.96, .90, .78), base, smoothstep(.25 - w, .25 + w, s)); kind = 4.; }
  if (kind < .5) col = base * light * open + shopMirror(r, .6) * (.03 + .22 * rim) * open;
  else if (kind < 3.5) col = base * light * (.86 + .1 * ndv) * open + base * .10 + shopMirror(r, .32) * (.06 + .35 * rim) * open;
  else if (kind < 4.5) col = base * light * open + shopMirror(r, .07) * (.06 + .62 * rim) * open;
  else if (kind < 5.5) col = base * (shopMirror(r, .10) * .92 + light * .20) * open;
  else if (kind < 6.5) { float close = 1. - smoothstep(.02, .08, fine), g = hash13(floor(place * 40.)); col = base * light * (1. + (g - .5) * .10 * close) * open; }
  else if (kind < 7.5) { float l = abs(lit); vec3 shine = lit < 0. ? vec3(.70, .95, 1.) : base; col = mix(base * .8, shine, min(l * 2., 1.)) * (light * .38 + .10 + l * 2.6) + shopMirror(r, .2) * (.05 + .4 * rim); return col; }
  else if (kind < 8.5) col = base * light * .40 * open + shopMirror(r, .04) * (.12 + .8 * rim);
  else if (kind < 9.5) col = base * (light * .8 + .18) * open + shopMirror(r, .02) * (.05 + .5 * rim);
  else if (kind < 10.5) { float edge = pow(1. - ndv, 2.); col = base * light * (.80 + .45 * edge) * open + base * .05; }
  else { float g = puff(place * 5.), close = 1. - smoothstep(.02, .07, fine); vec3 sugar = mix(vec3(.86, .52, .22), vec3(1., .97, .90), smoothstep(.22, .50, g + .35 * max(n.y, 0.))); col = sugar * light * (1. + (hash13(floor(place * 60.)) - .5) * .12 * close) * open; }
  return col + base * abs(lit) * .7;
}
varying vec3 vW, vN, vC, vL; varying vec4 vStuff; varying vec2 vUv; varying float vLit;
void main() {
  #ifdef FIGURE
  shadeNear(vW);
  #elif !defined(FAR)
  shadeSee(vW);
  #endif
  vec3 view = normalize(cameraPosition - vW), n = normalize(vN); if (!gl_FrontFacing) n = -n;
  vec3 col = baked(vC, vStuff.x, n, view, vW, vUv, vStuff.w, vStuff.y, vLit, vL);
  gl_FragColor = vec4(shadeFinish(col, vW), 1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;function E({parts:n=0,swing:r=0,coat:i=!1,fans:s=!1,far:c=!1,double:l=!1,figure:u=!1}={}){let d={};return n&&(d.PARTS=`${n}`),r&&(d.SWING=`${r}`),i&&(d.COAT=`1`),s&&(d.FANS=`1`),c&&(d.FAR=`1`),u&&(d.FIGURE=`1`),new o({name:`bakery stuff`,vertexShader:w,fragmentShader:T,vertexColors:!0,side:l?2:0,defines:d,uniforms:{...e,...n&&{uPart:{value:Array.from({length:n},()=>new a)},uLit:{value:Array.from({length:n},()=>0)}},...i&&{uCoat:{value:new t(0,0)}},...r&&{uSwing:{value:[]}},...s&&{uJoy:{value:0}}}})}var D=Math.PI*2,O=class e extends c{hide=[];get inside(){return this}tube(e,t,n,r,i=!1){let{index:a}=this.inside,o=a.length;super.tube(e,t,n,r,i);for(let e=o;e<a.length;e+=3)[a[e],a[e+1]]=[a[e+1],a[e]];return this}veil(e,t){for(let n=e;n<this.size;n++)this.hide.splice(n*4,4,...t(n-e))}pad(){for(;this.hide.length<this.size*4;)this.hide.push(0,0,0,-1)}static on({A:e,B:t,seed:n=1},r,i,a=0){let o=1+.022*Math.sin(r*3+n)+.016*Math.sin(r*7+n*3),s=e+(t*o+a)*Math.cos(i),c=(t*o*.92+a)*Math.sin(i);return[Math.sin(r)*s,Math.cos(r)*s,c]}ring(t,n,r,i=0,a=v,o=1){let s=this.size,c=Array.from({length:r+1},(i,a)=>Array.from({length:n},(i,o)=>e.on(t,o/n*D,-(a/r)*D+Math.PI)));this.net(c,{c:a,k:o,b:i},!0,!0);let{uv:l}=this.inside;for(let e=0;e<=r;e++)for(let t=0;t<=n;t++){let i=(s+e*(n+1)+t)*2;l[i]=t/n*D,l[i+1]=-(e/r)*D+Math.PI}return this.pad(),this}glaze(t,n,r,i,a=0,o=!1,s=.075){let c=this.size,l=t.seed??1,u=(n,r,i)=>{let a=((e,t)=>.3-.42*Math.max(0,Math.sin(e*5+t)*.6+Math.sin(e*8+t*2.3)*.5)-.16*Math.sin(e*3+t*1.7))(n,l)*(1-r)+(2.62+.16*Math.sin(n*4+l))*r;return e.on(t,n,a,i)},d=e=>s*(1-Math.abs(2*e-1)**5)-.02+(e<.2?.025*Math.sin(e/.2*Math.PI):0),f=Array.from({length:r+1},(e,t)=>{let i=t/r,a=i<.5?2*i*i:1-2*(1-i)**2;return Array.from({length:n},(e,t)=>u(t/n*D,a*.6+i*.4,d(a*.6+i*.4)))});if(this.net(f,{c:i,k:2,b:a},!0),this.pad(),!o)return this;let p=t.A+t.B;return this.veil(c,e=>{let r=Math.floor(e/(n+1)),i=e%(n+1),a=i/n*D,[o,s,c]=f[r][i%n],u=Math.hypot(o,s)||1,d=o/u*t.A,m=s/u*t.A,h=Math.hypot(o-d,s-m,c)||1;return[(d-o)/h*.16,(m-s)/h*.16,-c/h*.16,Math.min(1,(.5-s/p/2)*.86+.14*(.5+.5*Math.sin(a*9+l)))]}),this}sprinkles(t,n,r=0,o=!1,c=1,l=6){let u=s((t.seed??1)*7+3),d=new a().copy(this.inside.at),f=new a,p=new i,m=new i,h=new i;for(let i=0;i<n;i++){let n=i*.618034%1*D+u()*.2,a=.62+1.75*u(),s=e.on(t,n,a,.085),g=e.on(t,n,a,.4),_=this.size;if(h.set(g[0]-s[0],g[1]-s[1],g[2]-s[2]).normalize(),p.set(u()-.5,u()-.5,u()-.5).cross(h).normalize(),m.crossVectors(h,p),this.place(f.makeBasis(p,m,h).setPosition(...s).premultiply(d)).egg([0,0,0],[.105*c,.034*c,.034*c],{c:S[Math.floor(u()*S.length)],k:3,b:r},l,4,.75),this.pad(),o){let e=u();this.veil(_,()=>[-h.x*.26,-h.y*.26,-h.z*.26,e])}}return this.place(d),this}done(){this.pad();let e=super.done();return e.setAttribute(`aHide`,new r(new Float32Array(this.hide),4)),e}};function k(e,t,n,r,i,a={}){let o={A:.62,B:.36,seed:n},s=i?14:26;if(e.place(t).ring(o,s,i?7:12,a.bone??0).glaze(o,i?18:34,i?4:7,r,a.bone??0,!1,.06),a.sprinkles&&e.sprinkles(o,a.sprinkles,a.bone??0,!1,.9,i?4:6),a.stripes)for(let t=-2;t<=2;t++){let n=t*.32,r=[];for(let i=0;i<=12;i++){let s=-1+i/6,c=n+.1*Math.sin(i*1.1+t),l=(Math.hypot(s,c)-o.A)/(o.B*.98);Math.abs(l)<.93?r.push([s,c,o.B*.92*Math.sqrt(1-l*l)+.055]):r.length>2?e.tube(r.splice(0),.032,4,{c:a.stripes,k:2,b:a.bone??0}):r.length=0}r.length>2&&e.tube(r,.032,4,{c:a.stripes,k:2,b:a.bone??0})}}export{y as _,x as a,p as c,u as d,g as f,S as g,_ as h,E as i,b as l,d as m,k as n,h as o,m as p,C as r,f as s,O as t,v as u};