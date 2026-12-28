import{B as e,Ht as t,Jt as n,R as r,U as i,W as a,Yt as o,Z as s,bt as c,xt as l,zt as u}from"./scene-0nP_afjM.js";var d={none:0,ring:1,star:2,plane:3,ball:4,target:5,moon:6,glue:7,window:8,face:9},f=class{p=[];n=[];m=[];c=[];k=[];index=[];to=new l;turn=new c;count=0;v=new o;seed=0;at(e){return this.to.copy(e),this.turn.getNormalMatrix(e),this.seed=(this.seed*7+3.7)%31,this}dot(e,t,n,r,i,a=0){return this.v.set(...e).applyMatrix4(this.to),this.p.push(this.v.x,this.v.y,this.v.z),this.v.set(...t).applyMatrix3(this.turn).normalize(),this.n.push(this.v.x,this.v.y,this.v.z),this.m.push(n[0],n[1],n[2],n[3]),this.c.push(r.r,r.g,r.b,this.seed+32*Math.round((i.worn??.4)*10)),this.k.push(i.is??0,a,i.bone??0),this.count++}quad(e,t,n,r){this.index.push(e,t,n,e,n,r)}block(e,t,n,r,i=.05){let a=[e/2,t/2,n/2],o=new s(r.color),c=a.indexOf(Math.max(...a)),l=new Map,u=Math.min(i,...a.map(e=>e*.6));for(let e of[0,1,2])for(let t of[1,-1]){let n=(e+1)%3===c||(e+2)%3===c?c:e===1?0:e===0?2:0,i=3-e-n,s=[0,0,0];s[e]=t;let d=e===2?t>0?1:2:e===0?t>0?4:8:t>0?16:0,f=r.decal&&d&(r.on??15)?r.decal:0,p=e===2?0:e===0?2:0,m=e===1?2:1,h=e===2?t:e===0?-t:1,g=[];for(let[c,d]of[[-1,-1],[1,-1],[1,1],[-1,1]]){let _=[0,0,0];_[e]=t*a[e],_[p]=c*(a[p]-u),_[m]=d*(a[m]-u);let v=f?[_[p]*h,_[m]*(e===1?-1:1),a[p]-u,a[m]-u]:[_[n],_[i],a[n]-u,a[i]-u],y=this.dot(_,s,v,o,r,f);g.push(y),l.set(`${e}${t}|${[0,1,2].map(n=>n===e?t:Math.sign(_[n])).join()}`,y)}(e===1||e===0?-1:1)*t>0?this.quad(g[0],g[1],g[2],g[3]):this.quad(g[3],g[2],g[1],g[0])}let d=new Map,f=(e,t)=>{let n=`${e}${t[e]}|${t.join()}`,i=d.get(n);if(i===void 0){let e=l.get(n);this.p.push(...this.p.slice(e*3,e*3+3)),this.n.push(...this.n.slice(e*3,e*3+3));let t=this.m.slice(e*4,e*4+4);this.m.push(t[0],t[1],-1,0),this.c.push(...this.c.slice(e*4,e*4+4)),this.k.push(r.is??0,0,r.bone??0),i=this.count++,d.set(n,i)}return i};for(let e of[0,1,2]){let t=(e+1)%3,n=3-e-t;for(let r of[1,-1])for(let i of[1,-1]){let a=[0,0,0],o=[0,0,0];a[e]=o[e]=r,a[t]=o[t]=i,a[n]=-1,o[n]=1;let s=[f(e,a),f(t,a),f(t,o),f(e,o)];r*i>0?this.quad(s[0],s[1],s[2],s[3]):this.quad(s[3],s[2],s[1],s[0])}}for(let e of[1,-1])for(let t of[1,-1])for(let n of[1,-1]){let r=[e,t,n],i=[f(0,r),f(1,r),f(2,r)];e*t*n>0?this.index.push(i[0],i[1],i[2]):this.index.push(i[2],i[1],i[0])}return this}sawn(e,r,i,a=!1,o=.05){let c=new s(i.color),l=e.length,u=typeof a==`function`?a:()=>a,d=e.map((t,n)=>{let r=e[(n+1)%l],i=Math.hypot(r[0]-t[0],r[1]-t[1])||1;return[(r[1]-t[1])/i,-(r[0]-t[0])/i]}),f=e.map((e,t)=>{let n=d[(t+l-1)%l],r=d[t],i=n[0]+r[0],a=n[1]+r[1],o=Math.hypot(i,a)||1,s=1/Math.max(.5,(i*n[0]+a*n[1])/o);return[i/o*s,a/o*s]}),p=t=>e.map((e,n)=>[e[0]-f[n][0]*t,e[1]-f[n][1]*t,0]),m=r/2,h=0,g=e.map((t,n)=>{let r=e[(n+l-1)%l];return h+=n?Math.hypot(t[0]-r[0],t[1]-r[1]):0});for(let r of[1,-1]){let a=p(o),s=p(o+.13),h=a.map(e=>this.dot([e[0],e[1],r*m],[0,0,r],[e[0],e[1],-1,0],c,i)),_=s.map(e=>this.dot([e[0],e[1],r*m],[0,0,r],[e[0],e[1],-1,.13],c,i));for(let e=0;e<l;e++){let t=(e+1)%l;r>0?this.quad(h[e],h[t],_[t],_[e]):this.quad(_[e],_[t],h[t],h[e])}for(let[e,i,a]of t.triangulateShape(s.map(e=>new n(e[0],e[1])),[]))r>0?this.index.push(_[e],_[i],_[a]):this.index.push(_[a],_[i],_[e]);for(let t=0;t<l;t++){let n=(t+1)%l,s=e=>u(e)?[f[e][0],f[e][1],0]:[d[t][0],d[t][1],0],p=(e,i)=>[e===n&&!n?g[t]+1:g[e],r*m,-1,i],h=[this.dot([a[t][0],a[t][1],r*m],[0,0,r],p(t,0),c,i),this.dot([a[n][0],a[n][1],r*m],[0,0,r],p(n,0),c,i),this.dot([e[n][0],e[n][1],r*(m-o)],s(n),p(n,0),c,i),this.dot([e[t][0],e[t][1],r*(m-o)],s(t),p(t,0),c,i)];r>0?this.quad(h[3],h[2],h[1],h[0]):this.quad(h[0],h[1],h[2],h[3])}}for(let t=0;t<l;t++){let n=(t+1)%l,r=e=>u(e)?[f[e][0],f[e][1],0]:[d[t][0],d[t][1],0],a=n?g[n]:g[t]+Math.hypot(e[0][0]-e[t][0],e[0][1]-e[t][1]),s=m-o,p=[];for(let[o,l,d]of[[t,g[t],-s],[n,a,-s],[n,a,s],[t,g[t],s]])p.push(this.dot([e[o][0],e[o][1],d],r(o),[d,l,s,(u(t)&&u(n),99)],c,i));this.quad(p[0],p[1],p[2],p[3])}return this}round(e,t,n,r=20,i=.05){let a=this.to.clone();return this.at(a.clone().multiply(new l().makeRotationX(-Math.PI/2))),this.sawn(Array.from({length:r},(t,n)=>[Math.cos(n/r*6.2832)*e,Math.sin(n/r*6.2832)*e]),t,n,!0,i),this.at(a)}ball(e,t,n,r,i=14){let a=new s(r.color),o=Math.max(4,Math.round(i*.6)),c=this.count;for(let s=0;s<=o;s++)for(let c=0;c<=i;c++){let l=c/i*6.2832,u=(s/o-.5)*Math.PI,d=Math.cos(l)*Math.cos(u),f=Math.sin(u),p=Math.sin(l)*Math.cos(u);this.dot([d*e,f*t,p*n],[d/e,f/t,p/n],[f*t,l*e,99,99],a,r)}for(let e=0;e<o;e++)for(let t=0;t<i;t++){let n=c+e*(i+1)+t;this.quad(n,n+i+1,n+i+2,n+1)}return this}done(){let e=new a,t=(t,n,r)=>e.setAttribute(t,new i(new Float32Array(n),r));return t(`position`,this.p,3),t(`normal`,this.n,3),t(`aMeter`,this.m,4),t(`aTint`,this.c,4),t(`aKind`,this.k,3),e.setIndex(this.index),e}},p=(e,t,n,r=0,i=0,a=0)=>new l().makeRotationY(r).multiply(new l().makeRotationX(i)).multiply(new l().makeRotationZ(a)).setPosition(e,t,n),m=`
float woodHash(vec2 p) { vec3 q = fract(p.xyx * vec3(.1031, .1030, .0973)); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
float woodNoise(vec2 p) { vec2 i = floor(p), f = p - i; f *= f * (3. - 2. * f); return mix(mix(woodHash(i), woodHash(i + vec2(1., 0.)), f.x), mix(woodHash(i + vec2(0., 1.)), woodHash(i + 1.), f.x), f.y); }`,h=`
vec3 grainAt(vec2 m, float seed, vec3 dyed) {
  vec2 q = m + seed * vec2(3.1, 1.7); q.y += .10 * sin(q.x * 1.6 + seed) + .06 * woodNoise(q * vec2(1.2, 2.));
  float ring = q.y * 9. + 1.6 * woodNoise(q * vec2(.7, 2.4)), wide = clamp(fwidth(ring) * 1.2, 0., 1.), line = mix(smoothstep(.05, .55, abs(fract(ring) - .5) * 2.), .62, wide), fine = woodNoise(q * vec2(4., 60.));
  return dyed * mix(vec3(.66, .54, .42), vec3(1.04), line) * (.90 + .16 * mix(fine, .5, clamp(fwidth(q.y) * 60., 0., 1.)));
}`,g=`
float starAt(vec2 p, float r) { const float a = .628318; float h = mod(atan(p.x, p.y) + a, 2. * a) - a; vec2 q = length(p) * vec2(cos(h), abs(sin(h))) - r * vec2(cos(a) * 0. + 1., 0.); vec2 e = r * (vec2(cos(a), sin(a)) * .46 - vec2(1., 0.)); q -= e * clamp(dot(q, e) / dot(e, e), 0., 1.); return length(q) * sign(q.x + 1e-5 + (q.y * .9)); }
float cutAt(vec2 p, vec2 a, vec2 b) { vec2 d = b - a; return (d.x * (p.y - a.y) - d.y * (p.x - a.x)) / length(d); }
/** A paper plane, seen from the side: two wings. x: outside, y: the lower wing. */
vec2 planeAt(vec2 p) { vec2 a = vec2(.78, .52), b = vec2(-.80, .10), c = vec2(-.12, -.10), d = vec2(.12, -.66), e = vec2(-.26, -.52); float up = -min(cutAt(p, a, b), min(cutAt(p, b, c), cutAt(p, c, a))), low = -min(cutAt(p, a, c), min(cutAt(p, c, vec2(-.02, -.30)), min(cutAt(p, vec2(-.02, -.30), d), cutAt(p, d, a)))), keel = -min(cutAt(p, c, e), min(cutAt(p, e, vec2(.02, -.26)), cutAt(p, vec2(.02, -.26), c))); return vec2(min(min(up, low), keel), keel); }`,_=e=>`
#define SHADE_FRAGMENT
${r}
${m}
${h}
${g}
uniform float uFeel, uFade;
#ifdef BAD
uniform vec4 uBad;
#endif
varying vec3 vW, vN; varying vec4 vM, vTint; varying vec3 vKind;
${e}
void main() {
  #ifdef SEE
    shadeSee(vW);
  #else
    shadeNear(vW);
  #endif
  if (uFade < 1. && uFade < shadeGrain(gl_FragCoord.xy) * .98 + .01) discard;
  vec3 n = normalize(vN), v = normalize(cameraPosition - vW), own = vec3(0.), c = vTint.rgb; if (dot(n, v) < 0.) n = -n;
  float seed = mod(vTint.a, 32.), worn = floor(vTint.a / 32.) * .1, is = vKind.x, decal = floor(vKind.y + .5), gloss = .5, tight = 46.; vec2 m = vM.xy;
  // How far it is to the planed edge, in meters.
  float in_ = vM.z < 0. ? vM.w : min(vM.z - abs(m.x), vM.w - abs(m.y)); vec3 raw = vec3(.80, .56, .33);
  if (is < .5) {
    float grain = woodNoise(vec2(m.x * 1.7, m.y * 26.) + seed), rub = woodNoise(m * 3.1 + seed * 2.) * .6 + woodNoise(m * 11. + seed) * .4;
    vec3 wood = grainAt(m, seed, raw), dyed = c * (.90 + .15 * grain);
    
    if (decal > .5) {
      vec2 q = m / min(vM.z, vM.w); float px = max(fwidth(q.x), fwidth(q.y)) * .8, d = 1., d2 = 1.; vec3 white = vec3(.98, .94, .84), deep = c * c * .55;
      if (decal < 1.5) d = abs(length(q) - .58) - .11; else if (decal < 2.5) d = starAt(q - vec2(0., -.05), .72); else if (decal < 3.5) { vec2 w = planeAt(q); d = w.x; d2 = w.y; }
      else if (decal < 4.5) { d = length(q) - .62; float a = atan(q.y, q.x), k = length(q); d2 = min(k - .20, max(abs(sin(a * 2.5)) * k - .05, .36 - k)); }
      else if (decal < 5.5) { d = min(abs(length(q) - .66) - .12, length(q) - .26); }
      else if (decal < 6.5) d = max(length(q) - .62, .52 - length(q - vec2(.32, .16)));
      else if (decal < 7.5) { d = min(abs(length(q) - .66) - .12, length(q) - .26); white *= .8; }
      else if (decal < 8.5) { vec2 w = abs(q) - vec2(.52, .60); d = max(w.x, w.y); d2 = min(abs(q.x), abs(q.y)) - .055; white = vec3(.62, .82, .95) + .25 * smoothstep(.0, .06, sin((q.x + q.y) * 5.) - .7); deep = vec3(.93, .88, .78); }
      if (decal > 8.5) faceAt(m / min(vM.z, vM.w), dyed, gloss);
      else { dyed = mix(dyed, white * (.94 + .10 * grain), 1. - smoothstep(-px, px, d)); dyed = mix(dyed, deep, (1. - smoothstep(-px, px, max(d, d2)))); }
    }
    // The paint is rubbed off along the edges, and in a few spots where many hands took hold of it.
    float bare = smoothstep(.030 + .06 * worn, .0, in_ - .05 * (rub - .35) * (.4 + 1.6 * worn)), spot = smoothstep(.80 - .14 * worn, .85 - .14 * worn, rub) * step(decal, 8.5); bare = max(bare, spot); c = mix(dyed, wood * 1.08, bare * .92); c *= 1. - .25 * smoothstep(.012, .0, abs(bare - .5) * .05) * 0.; gloss = mix(.62, .10, bare);
    // Glue has run out of the joint and dried.
    if (decal > 6.5 && decal < 7.5) { vec2 g = vec2(m.x * 5.5, vM.w - m.y); float id = floor(g.x), run = (.12 + .42 * woodHash(vec2(id, seed))) * (1. - pow(abs(fract(g.x) - .5) * 2., 3.)); float on = smoothstep(.02, -.02, g.y - run); c = mix(c, vec3(.96, .97, 1.), on); gloss = mix(gloss, 1.2, on); }
    n = normalize(n + (grain - .5) * .05 * (1. - bare) * vec3(0., 1., 0.));
  } else if (is < 1.5) { c = grainAt(m, seed, c); float rim = smoothstep(.05, .0, in_); c *= 1. + .12 * rim; gloss = .22; tight = 24.; }
  else if (is < 2.5) { c *= .84 + .24 * woodNoise(vec2(m.x * 1.4, m.y * 30.)); gloss = 1.5; tight = 60.; }
  else if (is < 3.5) { own = c * 1.5; c *= .25; }
  else { c *= .92 + .12 * woodNoise(m * 7.); gloss = .35; tight = 16.; }
  #ifdef BAD
    // With the mask on, his color is gone. Afterwards his first block has a crack until somebody helps him.
    c = mix(c, vec3(.17, .14, .27) * (.6 + dot(c, vec3(.5))), uBad.x * .8 * step(is, 2.5));
    if (decal > 1.5 && decal < 2.5) { float zig = abs(m.x - .22 + .09 * (abs(fract(m.y * 3.1) - .5) * 4. - 1.)); c = mix(c, vec3(.03, .02, .05), uBad.y * (1. - smoothstep(.018, .03, zig))); }
  #endif
  // It feels the right side: the loose block shines, softly up and down.
  float edge = 1. - max(dot(n, v), 0.); edge *= edge;
  #ifdef FEEL
    float feels = uFeel * step(4.5, decal) * step(decal, 5.5); own += c * feels * (.30 + .30 * sin(uTime * 7.)) + vec3(1., .8, .3) * edge * feels * .5;
  #endif
  vec3 col = c * shadeLight(vW, n) + uKeyColor * pow(max(dot(n, normalize(uKey + v)), 0.), tight) * gloss * .8 + skyMirror(reflect(-v, n), .35) * (.03 + .30 * edge * edge) * min(gloss, 1.) + own;
  #ifdef RIM
    col += uRimColor * edge * edge * RIM * clamp(dot(n, uKey) * .75 + .5, 0., 1.);
  #endif
  // Under things that stand on the ground it is darker.
  #ifdef SEE
    col *= .72 + .28 * smoothstep(0., .9, vW.y);
  #endif
  gl_FragColor = vec4(shadeFinish(col, vW), 1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`,v=`
attribute vec4 aMeter, aTint; attribute vec3 aKind; varying vec3 vW, vN; varying vec4 vM, vTint; varying vec3 vKind;
#ifdef BONES
uniform mat4 uBone[BONES];
#endif
void main() {
  mat4 at = modelMatrix;
  #ifdef BONES
    at = at * uBone[int(aKind.z + .5)];
  #endif
  vW = (at * vec4(position, 1.)).xyz; vN = mat3(at) * normal; vM = aMeter; vTint = aTint; vKind = aKind; gl_Position = projectionMatrix * viewMatrix * vec4(vW, 1.);
}`;function y(t={}){let n={...e,uFeel:{value:0},uFade:{value:1},...t.face?.uniforms,...t.bad&&{uBad:t.bad},...t.bones&&{uBone:{value:t.bones}}};return new u({name:`wood`,vertexShader:v,fragmentShader:_(t.face?.code??`void faceAt(vec2 p, inout vec3 c, inout float gloss) {}`),uniforms:n,defines:{...t.bones&&{BONES:t.bones.length},...t.see&&{SEE:1},...t.rim&&{RIM:t.rim.toFixed(2)},...t.feel&&{FEEL:1},...t.bad&&{BAD:1}}})}var b=(e,t,n,r=12)=>[[n,0],[e/2,0],[e/2,t],[-e/2,t],[-e/2,0],[-n,0],...Array.from({length:r-1},(e,t)=>{let i=Math.PI-(t+1)/r*Math.PI;return[Math.cos(i)*n,Math.sin(i)*n]})],x=(e,t)=>[[-e/2,0],[e/2,0],[0,t]],S=(e,t=14)=>[...Array.from({length:t+1},(n,r)=>[Math.cos(r/t*Math.PI)*e,Math.sin(r/t*Math.PI)*e])];export{b as a,x as c,f as i,y as l,h as n,S as o,m as r,p as s,d as t};