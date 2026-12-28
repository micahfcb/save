const __vite__mapDeps=(i,m=__vite__mapDeps,d=(m.f||(m.f=["./later-BPJmHfFI.js","./scene-0nP_afjM.js","./index-DgI0jZ7J.js","./index-BZ465tDl.css","./news-times-C-GYOF0o.js"])))=>i.map(i=>d[i]);
import{B as o,F,Ft as I,Jt as ue,L as i,Nt as a,R as e,St as s,U as c,Ut as l,W as u,Wt as d,X,Xt as p,Yt as m,dt as h,ft as g,gt as _,i as v,it as y,mt as b,n as x,nt as S,tt as C,vt as w,xt as T,zt as E}from"./scene-0nP_afjM.js";import{n as D}from"./home-DvjrDgl7.js";import{t as O}from"./BufferGeometryUtils-C-evzjA6.js";import{n as k}from"./ring-DCcZuJCT.js";import{t as A}from"./bits-CQJvJHea.js";import{Sa as t,a as ee,i as te,tt}from"./index-DgI0jZ7J.js";import{t as M}from"./moving-CBjk_UXh.js";var N=144,P=[25,28,31,34,37,41,46],j=N*(P.length+1),re=8;function ie(e,t,n,r){let i=O([...t]);for(let e of t)e.dispose();let a=i.getAttribute(`position`).array,o=i.getAttribute(`aSink`)?.array,l=i.index.array,d=l.length,X=new Uint16Array(d/3),p=new Uint32Array(j+1);for(let e=0;e<d;e+=3){let t=0,n=0;for(let r=0;r<3;r++){let i=l[e+r]*3;t+=a[i],n+=a[i+2]}let r=Math.sqrt(t*t+n*n)/3,i=0;for(;i<P.length&&r>P[i];)i++;let o=Math.min(143,Math.floor((Math.atan2(t,n)/(2*Math.PI)+.5)*N))*(P.length+1)+i;X[e/3]=o,p[o+1]++}for(let e=0;e<j;e++)p[e+1]+=p[e];let m=new Uint16Array(d),h=p.slice(),g=new Float32Array(j*3).fill(1/0),_=new Float32Array(j*3).fill(-1/0);for(let e=0;e<d;e+=3){let t=X[e/3],n=h[t]++*3;for(let r=0;r<3;r++){let i=l[e+r];m[n+r]=i;for(let e=0;e<3;e++){let n=a[i*3+e];n<g[t*3+e]&&(g[t*3+e]=n),n>_[t*3+e]&&(_[t*3+e]=n)}o&&Math.min(o[i*4],o[i*4+1],o[i*4+2],o[i*4+3])<0&&(_[t*3+1]=Math.max(_[t*3+1],a[i*3+1]+re))}}i.setIndex(new c(m,1));let v=new T,y=[];for(let e=0;e<j;e++)if(p[e+1]>p[e]){let t=new u;t.setAttribute(`position`,new c(new Float32Array([...g.subarray(e*3,e*3+3),..._.subarray(e*3,e*3+3)]),3)),t.setIndex(new c(m.subarray(p[e]*3,p[e+1]*3),1)),y.push({geometry:t,at:v})}let b=new s(i,n);b.name=e,k(b,y);let x=b.onBeforeRender;return b.onBeforeRender=(...e)=>{r()?i.setDrawRange(0,d):x.apply(b,e)},b}var ae=[46,42],n=`float sink(float x) { return .62 * exp(-abs(x) * 1.25); }`,oe=`varying vec3 vW; ${n} void main() { vW = position; vW.y = -sink(vW.x); gl_Position = projectionMatrix * viewMatrix * vec4(vW, 1.); }`,se=`
#define SHADE_FRAGMENT
${e}
uniform sampler2D uFibre, uLight; uniform vec2 uLightSize; uniform float uOpen; uniform vec3 uGate; uniform vec4 uStand[4], uTab[4]; uniform float uUp[4]; uniform vec2 uTall[4]; uniform vec4 uDown; uniform vec3 uPaper, uMown[2], uLine, uBelow[2]; uniform float uDusk; varying vec3 vW;
${n}
float box(vec2 p, vec2 b) { vec2 q = abs(p) - b; return length(max(q, 0.)) + min(max(q.x, q.y), 0.); }
float seg(vec2 p, vec2 a, vec2 b) { vec2 v = b - a; return length(p - a - v * clamp(dot(p - a, v) / dot(v, v), 0., 1.)); }
/** Distance to the lines of the pitch. They are strips of white paper. */
float strips(vec2 p) {
  vec2 q = abs(p); float d = abs(box(p, vec2(20.4, 13.2))); d = min(d, abs(length(p) - 4.6)); d = min(d, max(q.x - .14, q.y - 13.2) + .11);
  d = min(d, max(abs(box(vec2(q.x - 20.4, q.y), vec2(6.2, 7.2))), q.x - 20.4)); d = min(d, max(abs(box(vec2(q.x - 20.4, q.y), vec2(2.4, 3.4))), q.x - 20.4));
  return min(d, max(abs(length(q - vec2(15.6, 0.)) - 3.4), q.x - 14.2)) - .11;
}
void main() {
  vec2 p = vW.xz; float far = distance(vW, cameraPosition), px = max(fwidth(p.x), fwidth(p.y)) * .75 + .004, near = 1. - smoothstep(14., 50., far); vec2 lampWay = normalize(uKey.xz);
  vec4 f = texture2D(uFibre, p * .36); vec2 tilt = (f.rg * 2. - 1.) * near * .62; float wob = (f.b - .5) * .05;
  #ifdef FINE
  float pulp = texture2D(uFibre, p * .043 + .31).b - .5;
  #else
  float pulp = 0.;
  #endif
  // The page, then a round sheet of green on it, then the mown stripes: every second one is another sheet.
  float r = length(p), rim = r - 24.35 + wob * .6, grass = 1. - smoothstep(-px, px, rim); vec3 ink = uPaper;
  float ring = abs(r - 28.4) - .045, dash = step(.42, fract(atan(p.y, p.x) * 30.)); ink = mix(ink, vec3(.36, .47, .55), (1. - smoothstep(-px, px, ring)) * dash * .8);
  float column = p.x / 4.08, stripe = step(.5, fract(column * .5)), seam = (fract(column + .5) - .5) * 4.08;
  vec3 green = mix(uMown[0], uMown[1], stripe); ink = mix(ink, green, grass);
  float shade = 1. - .20 * grass * exp(-max(-seam * lampWay.x, 0.) * 7.) * step(seam * lampWay.x, 0.) * step(1., abs(p.x));
  shade *= 1. - .42 * (1. - grass) * (1. - smoothstep(0., .5, length(p + lampWay * .22) - 24.35));
  // White strips, glued on: a bright edge toward the lamp, a soft shade behind.
  float d = strips(p) + wob * .25, line = (1. - smoothstep(-px, px, d)) * grass;
  #ifdef FINE
  float behind = 1. - smoothstep(-.02, .11 + px, strips(p + lampWay * .075)); shade *= 1. - .34 * behind * (1. - line) * grass * near;
  #endif
  ink = mix(ink, uLine, line);
  // The flap of the boss: cut on three sides, folded at the fourth. Open, it shows the next page below.
  vec2 g = p - uGate.xy; float gate = box(g, vec2(4.5, 3.)), hole = (1. - smoothstep(-px, px, gate)) * uGate.z, cut = 1. - smoothstep(.02, .02 + px * 1.5, abs(gate));
  float bits = step(.35, fract((abs(abs(g.x) - 4.5) < .1 ? g.y : g.x) * 1.6)); shade *= 1. - .30 * cut * bits * (1. - uGate.z);
  if (hole > 0.) {
    // The lamp reaches the page below only far from the two sides that stand toward it.
    float deep = min(4.5 - g.x * sign(lampWay.x), 3. - g.y * sign(lampWay.y)); vec3 below = mix(uBelow[0], uBelow[1], step(.5, fract((g.x + g.y) * .5)));
    ink = mix(ink, below, hole); shade *= mix(1., mix(.30, 1., smoothstep(.0, .95, deep)), hole); ink = mix(ink, vec3(.98, .94, .84), (1. - smoothstep(.0, .09, -gate)) * hole);
  }
  // Where each stand lies, the way from its tab, and its shade: the ray to the lamp runs through a box as high as it stands now.
  float lamp = 1., open = 1.;
  for (int i = 0; i < 4; i++) {
    vec2 to = p - uStand[i].xy, face = uStand[i].zw; if (dot(to, to) > 64.) continue;
    vec2 q = vec2(to.x * face.y - to.y * face.x, dot(to, face)); float k = uUp[i], foot = box(q - vec2(0., -1.45), vec2(2.86, 2.02));
    // A mat of cream card with a printed frame shows the place where it lies. It is there in both states.
    float mat = (1. - smoothstep(-px, px, foot)); shade *= 1. - .36 * (1. - mat) * (1. - smoothstep(-.05, .22, box(q - vec2(0., -1.45) + vec2(lampWay.x * face.y - lampWay.y * face.x, dot(lampWay, face)) * .14, vec2(2.86, 2.02))));
    ink = mix(ink, mix(vec3(.88, .78, .58), vec3(.93, .62, .14), (1. - smoothstep(.05, .05 + px, abs(foot + .22)))), mat);
    float way = seg(p, uTab[i].xy, uStand[i].xy + face * .5) - .16; ink = mix(ink, vec3(.93, .62, .14), (1. - smoothstep(-px, px, way)) * smoothstep(-px, px, foot));
    vec3 key = vec3(uKey.x * face.y - uKey.z * face.x, uKey.y, dot(uKey.xz, face)); float a = (.5 - q.y) / key.z, b = (-.5 - q.y) / key.z, t0 = max(min(a, b), 0.), t1 = max(a, b), high = 3. * k;
    if (t1 > 0.) { float h = t0 * key.y, soft = .05 + t0 * .11; lamp = min(lamp, 1. - (1. - smoothstep(high - soft, high + soft, h)) * (1. - smoothstep(2.7 - soft, 2.7 + soft, abs(q.x + key.x * (t0 + min(t1, high / key.y)) * .5))) * smoothstep(.0, .5, k)); }
    open = min(open, mix(1., .42 + .58 * smoothstep(-.1, 2.2, box(q, vec2(2.7, .5))), k));
  }
  // Blue is the lamp light without the tall things. It counts in the long shade of each one that is in its slot.
  vec3 map = texture2D(uLight, p / (2. * uLightSize) + .5).rgb; float slot = 0.;
  for (int i = 0; i < 4; i++) { vec2 to = p - uTall[i]; float down_ = uDown[i]; if (down_ > 0.) slot = max(slot, down_ * step(-3., dot(to, -lampWay)) * (1. - smoothstep(3.6, 4.4, abs(to.x * lampWay.y - to.y * lampWay.x)))); }
  vec2 baked = mix(vec2(1.), vec2(mix(map.r, map.b, slot), map.g), smoothstep(.25, .95, uOpen)); lamp = min(lamp, baked.x); open = min(open, baked.y);
  // Both pages bend down into the fold. A thread holds them together at its bottom.
  float down = sink(p.x) * 1.25 + .10 * exp(-abs(p.x) * .4); vec3 n = normalize(vec3(tilt.x - sign(p.x) * down, 1., tilt.y)); open *= 1. - .72 * exp(-abs(p.x) * 1.5); lamp *= mix(1., smoothstep(-.1, 1.1, p.x * sign(-lampWay.x)), exp(-abs(p.x) * .9) * .85);
  shade *= mix(.45, 1., smoothstep(.02, .07 + px, abs(p.x))); float stitch = (1. - smoothstep(.045, .045 + px, abs(p.x))) * mix(step(.4, fract(p.y * .30)), .6, smoothstep(9., 24., far)); ink = mix(ink, vec3(.98, .95, .88), stitch); shade = mix(shade, 1.5, stitch);
  vec3 albedo = ink * (1. + (f.b - .5) * .30 * (.35 + .65 * near) + pulp * .22) + (f.a - .5) * .04 * near;
  vec3 front = normalize(vec3(.5, .55, .7) * mat3(viewMatrix));
  albedo *= mix(vec3(1., .92, .84), vec3(1.), open);
  float dark = mix(1., uDusk, smoothstep(17., 31., r));
  #ifdef FLOOD
    // Each is a round sheet of light with a soft cut. Where both lie on each other it is brightest.
    vec2 pool = 1. - smoothstep(vec2(6.9), vec2(7.7), vec2(length((p - vec2(-7.4, 1.)) * vec2(1., 1.12)), length((p - vec2(7.4, 1.)) * vec2(1., 1.12)))); float bright = max(pool.x, pool.y) + .22 * pool.x * pool.y;
    lamp *= .24 + 1.06 * bright; open *= .58 + .42 * min(bright, 1.);
  #endif
  lamp *= dark; open *= mix(.6, 1., dark);
  vec3 light = uKeyColor * max((dot(n, uKey) + .06) / 1.06, 0.) * lamp + (uFillUp * open + uFront * max(dot(n, front) * .75 + .25, 0.) * (.35 + .65 * open)) * mix(.52, 1., lamp);
  gl_FragColor = vec4(shadeFinish(albedo * light * shade, vW), 1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;function ce(e,t,n,r,i,a,l,d,X){let[h,g]=ae,_=new u,v=new m(d[0],d[1],0),y={value:new Float32Array(a.length)},b=[h,12,7,4.6,3.2,2.3,1.7,1.2,.8,.5,.25],x=[...b.map(e=>-e),0,...[...b].reverse()],S=x.length;_.setAttribute(`position`,new c(new Float32Array([-g,g].flatMap(e=>x.flatMap(t=>[t,0,e]))),3)),_.setIndex(x.slice(1).flatMap((e,t)=>[t,t+S,t+S+1,t,t+S+1,t+1]));let C=a.map(({x:e,z:t,tab:n})=>{let r=Math.hypot(n.x-e,n.z-t);return new p(n.x,n.z,(n.x-e)/r,(n.z-t)/r)}),w=new E({name:`pages`,vertexShader:oe,fragmentShader:se,defines:{...X&&{FINE:1},...t.flood&&{FLOOD:1}},uniforms:{...o,uFibre:e.uFibre,uOpen:e.uOpen,uDown:e.uDown,uTall:{value:l},uLight:{value:r},uLightSize:{value:i},uPaper:{value:t.paper},uMown:{value:t.mown.flat()},uLine:{value:t.line},uBelow:{value:t.below.flat()},uDusk:{value:n},uGate:{value:v},uUp:y,uStand:{value:a.map(e=>new p(e.x,e.z,e.fx,e.fz))},uTab:{value:C}}}),T=new s(_,w);return T.name=`pages`,T.frustumCulled=!1,{mesh:T,up:y,gate:v,dispose(){_.dispose(),w.dispose()}}}var le=e=>[1,3,5].map(t=>{let n=parseInt(e.slice(t,t+2),16)/255;return n<=.04045?n/12.92:((n+.055)/1.055)**2.4}),r=(...e)=>e.map(le),L={sky:{sheets:r(`#fff6d6`,`#fbdc8f`,`#f6c56f`,`#f2b98a`,`#e8cdb0`,`#bcd9d2`,`#97cad2`,`#79b9c9`,`#5fa7bf`,`#4d96b3`,`#4289a8`),hills:r(`#8fc0bb`,`#69a896`,`#4b8f78`),cut:[1,.96,.84],ridge:[.95,.93,.82]},page:{paper:[.9,.79,.6],mown:[[.13,.37,.205],[.185,.455,.255]],line:[.93,.87,.72],below:[[.1,.27,.33],[.13,.34,.4]]},light(){o.uKeyColor.value.setRGB(1.5,1.17,.76),o.uFillUp.value.setRGB(.44,.47,.54),o.uFillDown.value.setRGB(.46,.37,.29),o.uFront.value.setRGB(.3,.26,.24),o.uRimColor.value.setRGB(1.5,1.2,.8),o.uHazeColor.value.setRGB(.52,.72,.74),o.uHazeKey.value.setRGB(.95,.8,.55),o.uHaze.value.set(.007,34,.35),o.uSkyLow.value.setRGB(.75,.8,.78),o.uSkyHigh.value.setRGB(.3,.48,.58),o.uGrade.value.set(1.12,1.14,.24,.9),o.uShadeInk.value.set(.016,.034,.03,0)}};async function R(e){let t=await ee(te(`models/world/${e}.bin`)),n=new Uint8Array(await new Response(t.body.pipeThrough(new DecompressionStream(`deflate`))).arrayBuffer()),r=new DataView(n.buffer).getUint32(0,!0),i=JSON.parse(new TextDecoder().decode(n.subarray(4,4+r))),a=new Map,o=4+r,s=e=>{let t=new Uint16Array(e);for(let r=0,i=0;r<e;r++){let a=n[o+r]|n[o+e+r]<<8;i=i+(a>>>1^-(a&1))&65535,t[r]=i}return o+=e*2,t},l=(e,t,r)=>{let i=e.length/4;for(let a=0,s=0;a<i;a++)s=s+n[o+a]&255,e[a*4+t]=s-r;o+=i};for(let e of i.meshes){let t=e.verts,n=new u,r=new Float32Array(t*3),i=new Uint16Array(t*2),o=new Int8Array(t*4),d=new Uint8Array(t*4),X=new Int8Array(t*4);for(let n=0;n<3;n++){let i=s(t),a=(e.max[n]-e.min[n])/65535;for(let o=0;o<t;o++)r[o*3+n]=e.min[n]+i[o]*a}for(let e=0;e<2;e++){let n=s(t);for(let r=0;r<t;r++)i[r*2+e]=n[r]}for(let e=0;e<3;e++)l(o,e,128);for(let e=0;e<4;e++)l(d,e,0);for(let e=0;e<4;e++)l(X,e,128);if(e.sinks){let e=new Int8Array(t*4);for(let t=0;t<4;t++)l(e,t,128);n.setAttribute(`aSink`,new c(e,4,!0))}n.setAttribute(`position`,new c(r,3)),n.setAttribute(`uv`,new c(i,2,!0)),n.setAttribute(`normal`,new c(o,4,!0)),n.setAttribute(`aLight`,new c(d,4,!0)),n.setAttribute(`aFold`,new c(X,4,!0)),n.setIndex(new c(s(e.tris*3),1)),n.computeBoundingSphere(),a.set(e.name,n)}return{shapes:a,key:i.key,ground:i.ground,edge:i.edge,dispose(){for(let e of a.values())e.dispose();a.clear()}}}var z=`${e}
attribute vec4 aLight, aFold;
varying vec3 vW, vN; varying vec4 vLight; varying vec2 vPrint, vGrain; varying float vCall, vSnow, vCut;
#ifdef LATER
uniform vec2 uEdge;
#endif

uniform float uOpen, uCheer;
float rise(float late) { float t = clamp((uOpen - late * .42) / .58, 0., 1.), q = 1. - t; return 1. - q * q * (1. + .6 * t) * cos(t * 5.6); }
#ifdef MOVING
attribute vec4 aMove;
#endif
#ifdef SINKS
attribute vec4 aSink; uniform vec4 uDown;
#endif
void main() {
  vec3 p = position, n = normal; vPrint = uv; vLight = aLight; vCall = 0.; vec3 a = abs(n); float move = aFold.w * 4.;
  vGrain = (a.y > a.x && a.y > a.z ? p.xz : a.x > a.z ? p.zy : p.xy) * .38;
  // Paper people: their strip slides to and fro behind the row in front, and jumps when somebody goes to jail. They move in held poses.
  #ifndef TAB
  if (move > 0.) {
    float beat = floor(uTime * 12.) / 12., turn = aLight.w * 6.283, glad = 0., wave;
    // The jump runs around the stadium in a wave that begins behind the jail.
    #ifdef MOVING
      wave = uCheer - .1 - aLight.w * .12;
    #else
      wave = uCheer - abs(atan(p.x, -p.z)) * .19 - aLight.w * .14;
    #endif
    wave = max(wave, 0.); glad = exp(-wave * 1.1) * step(.001, wave);
    p += vec3(n.z, 0., -n.x) * move * .10 * sin(beat * 1.7 + turn); p.y += move * (.05 + .05 * sin(beat * 2.3 + turn * 2.) + 1.25 * glad * abs(sin(wave * 6.5)));
  }
  #endif
  if (move < 0.) { float w = -move; p.xz += w * .055 * vec2(sin(uTime * .9 + p.x * .12 + aLight.w * 6.), cos(uTime * .7 + p.z * .12 + aLight.w * 6.)); p.y += w * .03 * sin(uTime * 1.1 + p.x * .3 + aLight.w * 6.); }
  #ifdef MOVING
    float k = aMove.x, open = rise(.35);
    #ifdef TAB
      // The strap stays, the tab slides. It curls up at its end, and more when Grab would pull it now.
      vCall = aMove.y * step(.01, move);
      if (move > .01) { p.z += .62 * k; float bend = smoothstep(-.9, 1.1, position.z); p.y += bend * bend * (.16 + .18 * aMove.y + .07 * sin(uTime * 2.4 + aMove.w * 1.7) + .10 * aMove.y * sin(uTime * 7.)); p.z += .10 * aMove.y * sin(uTime * 7.) + .05 * sin(uTime * 2.4 + aMove.w * 1.7); }
      p.y *= max(open, .15);
      vec4 at = instanceMatrix * vec4(p, 1.); vN = normalize(mat3(instanceMatrix) * n);
    #else
      float rest = clamp(1. - k, 0., 1.), up = (k + rest * (.035 + .02 * sin(uTime * 1.6 + aMove.w) + aMove.y * (.13 + .04 * sin(uTime * 9.)))) * open, s = sin(up * 1.5708), c = cos(up * 1.5708), h = p.y;
      // The zigzag wall gives way and springs back.
      float hit = exp(-aMove.z * 4.2) * cos(aMove.z * 26.) * (1. - smoothstep(1.2, 2.7, abs(p.x))) * smoothstep(.2, 1.1, h); p.z += hit * .42 * s; p.y += abs(hit) * .10;
      p = vec3(p.x, p.y * s + (1. - s) * (.006 + (position.z + .55) * .012), p.z - h * c);
      vLight.xy = mix(vec2(1.), vLight.xy, clamp(s, 0., 1.)); n = vec3(n.x, n.y * s + n.z * c, n.z * s - n.y * c);
      vec4 at = instanceMatrix * vec4(p, 1.); vN = normalize(mat3(instanceMatrix) * n);
    #endif
  #else
    vec4 at = vec4(p, 1.); vN = n;
    if (uOpen < 1.) {
      float up = rise(clamp(aFold.z, 0., 1.)), s = sin(up * 1.5708), c = cos(up * 1.5708), flat_ = 1. - clamp(s, 0., 1.); bool hangs = dot(aFold.xy, aFold.xy) < .1;
      if (hangs) at.y += (1. - up) * 26.; else { at.xz += aFold.xy * p.y * c; at.y = p.y * s + .03 * flat_; vN = normalize(mix(n, vec3(0., 1., 0.), flat_ * .8)); vLight.xy = mix(vLight.xy, vec2(1.), flat_); }
    }
  #endif
  #ifdef SINKS
    at.y -= 32. * dot(aSink, uDown * uDown * (3. - 2. * uDown));
  #endif
  #ifdef LATER
    vCut = step(distance(uv, uEdge), .004);
  #else
    vCut = 0.;
  #endif
  // Snow lies on what looks up when the world stands. A stand folds, so nothing stays on it.
  #ifdef MOVING
    vSnow = 0.;
  #else
    vSnow = smoothstep(.35, .8, normal.y);
  #endif
  vW = (modelMatrix * at).xyz; gl_Position = projectionMatrix * viewMatrix * vec4(vW, 1.);
}`,B=`
#define SHADE_FRAGMENT
${e}
uniform sampler2D uPrint, uFibre; uniform vec4 uPoke;
varying vec3 vW, vN; varying vec4 vLight; varying vec2 vPrint, vGrain; varying float vCall, vSnow, vCut;
#ifdef LATER
uniform vec3 uDye, uEdges, uTone; uniform float uSnow, uGlow, uDusk;
#endif
void main() {
  shadeSee(vW);
  #if defined(MOVING) && !defined(TAB)
    if (shadeHole(vW - cameraPosition, uPoke) < shadeGrain(gl_FragCoord.xy) * .98 + .01) discard;
  #endif
  vec3 ink = texture2D(uPrint, vPrint).rgb; vec4 f = texture2D(uFibre, vGrain); float lamp = vLight.x, glow = 1., dark = 1.;
  #ifdef LATER
    // Other paper: cool prints take the dye of this page, pale ones less of it. Skin, red, gold and white stay.
    float deep = dot(ink, vec3(.25, .60, .15)), top = max(ink.g, ink.b), cool = clamp((top - ink.r) / max(top, .01) * 2.6 - .35, 0., 1.);
    ink = mix(mix(ink, deep * mix(uDye, vec3(1.), smoothstep(.25, .9, deep) * .55), cool) * uTone, vec3(.82, .88, .95), vSnow * uSnow); ink = mix(ink, uEdges, vCut * (1. - vSnow * uSnow));
    dark = mix(1., uDusk, smoothstep(17., 31., length(vW.xz))); lamp *= dark; glow = uGlow;
  #endif
  vec3 n = normalize(vN), view = normalize(cameraPosition - vW); if (!gl_FrontFacing) n = -n;
  float near = 1. - smoothstep(12., 46., distance(vW, cameraPosition)); vec2 tilt = (f.rg * 2. - 1.) * near * .55; vec3 a = abs(n);
  n = normalize(n + (a.y > a.x && a.y > a.z ? vec3(tilt.x, 0., tilt.y) : a.x > a.z ? vec3(0., tilt.y, tilt.x) : vec3(tilt.x, tilt.y, 0.)));
  vec3 albedo = ink * (1. + (f.b - .5) * .34 * (.4 + .6 * near)) + (f.a - .5) * .035 * near;
  float side = dot(n, uKey), open = (.10 + .90 * vLight.y * (vLight.y * .35 + .65)) * mix(.55, 1., dark);
  float up = n.y * .5 + .5; vec3 front = normalize(vec3(.5, .55, .7) * mat3(viewMatrix));
  vec3 light = uKeyColor * max((side + .06) / 1.06, 0.) * lamp + mix(uFillDown, uFillUp, up) * open * mix(.78, 1., vLight.x) + uFront * max(dot(n, front) * .75 + .25, 0.) * (.35 + .65 * open);
  // Shade between two sheets is warm, because each throws the lamp back on the other.
  albedo *= mix(vec3(1., .90, .80), vec3(1.), open);
  vec3 col = albedo * light + sqrt(albedo) * albedo * uKeyColor * vec3(1.05, .92, .70) * max(-side + .04, 0.) * lamp * vLight.z * 1.5;
  // Light that strays through a thin sheet from all sides.
  col += albedo * uKeyColor * vLight.z * open * dark * .30;
  col += albedo * step(.87, vLight.z) * .45 * glow;
  // Far from the pitch the night colours the light too.
  col *= mix(vec3(.50, .56, 1.), vec3(1.), dark);
  float edge = 1. - abs(dot(n, view)); col += uFillUp * edge * edge * edge * .10 * open;
  col += (albedo * .5 + vec3(.30, .22, .06)) * vCall * (.45 + .45 * sin(uTime * 7.));
  gl_FragColor = vec4(shadeFinish(col, vW), 1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;function V(e,t,n=`world`){return new E({name:`paper ${n}`,side:2,vertexShader:z,fragmentShader:B,uniforms:{...o,...e,...t&&{uDye:{value:t.dye},uEdge:{value:t.edge},uEdges:{value:t.edges[+(n===`stand`)]},uTone:{value:n===`stand`?t.stand:[1,1,1]},uSnow:{value:t.snow},uGlow:{value:t.glow},uDusk:{value:t.dusk}}},defines:{...t&&{LATER:1},...(n===`stand`||n===`tab`)&&{MOVING:1},...n===`tab`&&{TAB:1},...n===`near`&&{SINKS:1}}})}var H=512,U=128,W=-8,G=[-24,12],K=[2.6,5,8.2,12.5,18,26,38,56,82,120],q=9.5,J=(e,t)=>Math.sin(e*3+t)*.5+Math.sin(e*5+t*2.3)*.32+Math.sin(e*8-t*1.7)*.18,de=`varying vec3 vP; void main() { vP = position; vec4 p = projectionMatrix * vec4(mat3(viewMatrix) * position, 1.); gl_Position = p.xyww; }`,et=`
#define SHADE_FRAGMENT
${e}
uniform sampler2D uFar, uFibre; uniform float uWide[11]; uniform vec3 uSheets[11], uHills[3], uCut, uRidge; varying vec3 vP;
void main() {
  vec3 d = normalize(vP); float az = atan(d.x, -d.z) / 6.2832 + .5, up = asin(clamp(d.y, -1., 1.)) * 57.296; vec2 at = vec2(az, (up - ${W.toFixed(1)}) / ${80 .toFixed(1)});
  vec4 far = texture2D(uFar, at); vec2 grain = vec2(az * 26., up * .072); vec4 f = texture2D(uFibre, grain); float px = max(abs(dFdy(up)), abs(dFdx(up))) * 1.2;
  float level = far.x + ${q.toFixed(1)}, k = floor(level), s = level - k; int i = int(min(k, 10.)); vec3 ink = uSheets[i];
  // Each sheet lies in front of the one inside it: shade on the inner one along the cut, and a white edge that catches the lamp.
  float wide = uWide[i], out_ = (1. - s) * wide; float shade = 1. - (.34 * exp(-out_ * .9) + .12 * exp(-out_ * .25)) * step(k, 8.5);
  float cut = (1. - smoothstep(.10, .10 + px, s * wide)) * step(.5, k); vec3 col = ink * shade * (1. + (f.b - .5) * .22); col = mix(col, uCut, cut * .85);
  col *= 1. + 1.1 * step(k, .5);
  #ifdef STARS
  // Small holes in the sheets, one in every second field, and the light behind them on the cut.
  vec2 field = vec2(az * 72., up * .22), cell = floor(field); vec3 luck = fract(sin(vec3(dot(cell, vec2(12.7, 78.2)), dot(cell, vec2(39.3, 11.1)), dot(cell, vec2(73.2, 52.2)))) * 43758.5);
  vec2 away = (field - cell - .25 - .5 * luck.xy) * vec2(5. * cos(up * .01745), 4.55); float hole = .16 + .30 * luck.z * luck.z, d_ = length(away) - hole, on_ = step(.25, luck.z) * step(3.5, k);
  col += on_ * uSheets[1] * (.5 * exp(-max(d_, 0.) * 2.6) + 1.3 * (1. - smoothstep(-px, px * .5, d_)));
  #endif
  vec3 h = far.yzw;
  for (int j = 0; j < 3; j++) {
    float e = h[j], on = 1. - smoothstep(-px * .5, px * .5, e); vec3 hill = uHills[j] * (1. + (f.b - .5) * .3) * (1.02 - .10 * smoothstep(0., 4., -e)); hill = mix(hill, uRidge, 1. - smoothstep(.07, .07 + px, -e));
    col *= 1. - .30 * exp(-max(e, 0.) * 2.2) * (1. - on); col = mix(col, hill, on);
  }
  // The highest sheets lie in the dark of the room.
  col *= 1. - .25 * smoothstep(14., 60., up);
  gl_FragColor = vec4(shadeGrade(col), 1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;function ne(e,t){let n=function(){let e=new Uint16Array(H*U*4),t=S.toHalfFloat;for(let n=0;n<U;n++)for(let r=0;r<H;r++){let i=(r+.5)/H*360-180,a=W+(n+.5)/U*80,o=i*Math.PI/180,s=i-G[0];s-=Math.round(s/360)*360;let c=(a-G[1])*1.25,l=Math.hypot(s,c),u=Math.atan2(c,s),d=0;for(;d<K.length&&l*(1+.075*J(u,d*1.9))>K[d];)d++;let X=e=>K[e]/(1+.075*J(u,e*1.9)),p=d?X(d-1):0,m=d<K.length?X(d):190,h=(n*H+r)*4;e[h]=t(d+Math.min(.999,(l-p)/(m-p))-q),[[5.6,1.5,1],[3.4,1.3,4],[1.5,.9,9]].forEach(([n,r,i],s)=>{e[h+1+s]=t(a-n-r*(Math.sin(o*4+i)*.6+Math.sin(o*9+i*2)*.35+Math.sin(o*17+i)*.14))})}let n=new C(e,H,U,a,g);return n.minFilter=n.magFilter=w,n.wrapS=I,n.wrapT=X,n.needsUpdate=!0,n}(),r=new d(60,24,14),i=new E({name:`sheets of sky`,vertexShader:de,fragmentShader:et,side:1,depthWrite:!1,defines:t.stars?{STARS:1}:{},uniforms:{...o,uFar:{value:n},uFibre:e.uFibre,uSheets:{value:t.sheets.flat()},uWide:{value:t.sheets.map((e,t)=>(K[t]??190)-(K[t-1]??0))},uHills:{value:t.hills.flat()},uCut:{value:t.cut},uRidge:{value:t.ridge}}}),c=new s(r,i);return c.name=`sky`,c.frustumCulled=!1,c.renderOrder=.5,{mesh:c,dispose(){n.dispose(),r.dispose(),i.dispose()}}}var nt=4.8,Y=(e,t)=>Math.atan2(e,-t);function rt(e){return e.props.filter(e=>e.solid?.on).map(e=>{let{pos:t,turn:n}=e.solid.on,[r,,i]=t,a=Math.sin(n),o=-Math.cos(n),s=(e.pos[0]-r)*a+(e.pos[2]-i)*o<0?-1:1;return{x:r,z:i,fx:a*s,fz:o*s,tab:{x:e.pos[0],z:e.pos[2]}}})}function it(e,t,n,r){let i=M(e),a=t.length,o=e=>{let t=new b(new Float32Array(e*4),4);return t.setUsage(y),t},s=o(a),c=t.map(()=>o(1)),u=t.map((e,t)=>{let i=n.stands[t],a=new _(i,r.stand,1);return i.setAttribute(`aMove`,c[t]),a.setMatrixAt(0,v(e.x,0,e.z,Y(e.fx,e.fz))),a.name=`stand`,a.boundingSphere=new l(new m(e.x,1.3,e.z),nt),a});n.tab.setAttribute(`aMove`,s);let d=new _(n.tab,r.tab,a);return d.name=`tabs`,d.frustumCulled=!1,t.forEach((e,t)=>{d.setMatrixAt(t,v(e.tab.x,0,e.tab.z,Y(e.tab.x-e.x,e.tab.z-e.z),1.12))}),{meshes:[...u,d],up:e=>i.things[e].k,frame(e,n,r){i.frame(e,n,r),i.things.forEach((e,n)=>{s.setXYZW(n,e.k,e.ready,e.hit,n),c[n].setXYZW(0,e.k,e.ready,e.hit,n),c[n].needsUpdate=!0;let r=t[n],i=Math.hypot(r.tab.x-r.x,r.tab.z-r.z),a=(.2+.6*e.k)/i;F([r.tab.x+(r.tab.x-r.x)*a,.05,r.tab.z+(r.tab.z-r.z)*a],.7,.6)}),s.needsUpdate=!0},dispose(){for(let e of[...u,d])e.dispose()}}}var at=3.2,ot=.2,st=.4,ct=3.6,lt=new Set([`aim`,`poke`,`stuck`]),f=e=>e.solids.filter(e=>e.h>at);function ut(e,t,n,r,i,a){let o=Math.cos(e.turn),s=Math.sin(e.turn),c=t.x-e.pos[0],l=t.z-e.pos[2],u=n-t.x,d=i-t.z,[X,p]=e.shape.kind===`box`?[e.shape.w/2,e.shape.d/2]:[e.shape.r,e.shape.r],m=0,h=1,g=(e,t,n,r)=>{if(Math.abs(t)<1e-6){(e<n||e>r)&&(h=-1);return}let i=(n-e)/t,a=(r-e)/t;m=Math.max(m,Math.min(i,a)),h=Math.min(h,Math.max(i,a))};return g(c*o+l*s,u*o+d*s,-X-a,X+a),g(l*o-c*s,d*o-u*s,-p-a,p+a),g(t.y,r-t.y,-1,e.h+1.2+a),m<=h}function Z(e,t,n){let r=f(e),i=Array.from({length:24},()=>[0,0,0]),a=0,s=(e,t,n)=>{if(a<i.length){let r=i[a++];r[0]=e,r[1]=t,r[2]=n}};return{frame(e,c,l){(function(e){a=0;let t=o.uSee.value,r=1/0;n.set(0,0,0,0),t.w>0&&s(t.x,t.y,t.z);for(let t of e.warnings)s(t.pos[0],.3,t.pos[2]),t.shape.kind===`line`&&s(t.shape.to[0],.3,t.shape.to[2]);let i=e.boss;if(i&&t.w>0&&i.act!==`jailed`&&i.act!==`carried`&&i.act!==`flying`){let e=Math.cos(i.heading)*3.6*i.size,a=Math.sin(i.heading)*3.6*i.size;s(i.pos[0],1.2,i.pos[2]);for(let t of[-1,1])s(i.pos[0]+e*t,1.2,i.pos[2]+a*t),s(i.pos[0]+e*t,5*i.size,i.pos[2]+a*t);for(let e of i.parts??[])if(lt.has(e.act)){let[a,o,c]=e.pos,l=Math.max(1,o),u=e.act===`stuck`,d=Math.hypot(a-t.x,c-t.z)+(u?100:0);if(s(a,l,c),d>=r)continue;r=d;let X=i.pos[0]-a,p=i.pos[2]-c,m=u?1.4/Math.max(1,Math.hypot(X,p)):0;n.set(a+X*m,l,c+p*m,1.7)}}})(c),r.forEach((n,r)=>{let o=t[r]>.5?.9:0,s=l.x-n.pos[0],c=l.z-n.pos[2],u=n.shape.kind===`box`?n.shape.w/2:n.shape.r,d=Math.hypot(s,c)<u+ct+o;for(let e=0;e<a&&!d;e++)d=ut(n,l,i[e][0],i[e][1],i[e][2],.3+o);t[r]=Math.max(0,Math.min(1,t[r]+(d?e/ot:-e/st)))})}}}var dt=t({createWorld:()=>$}),Q=e=>{let{width:t,height:n}=e.image;return t*n*4*4/3},en=new Set([`jailed`,`won`,`waveDone`]),tn=1.9,$=async({tier:e,spec:t,setup:n,rest:r})=>{let a=n.round>1?(await tt(async()=>{let{moodOf:e}=await import(`./later-BPJmHfFI.js`);return{moodOf:e}},__vite__mapDeps([0,1,2,3,4]),import.meta.url)).moodOf(n.round):L,{things:s}=a,c=new h,l=[],u=e=>(l.push(e),e),d=()=>{for(let e of l)e.dispose()},X=e===`low`,m=Promise.all([x(e),R(`popup${X?`-s`:``}`).then(u),s?R(`popup-${s}`).then(u):null,...[`prints${X?`-s`:``}`,`fibre`,`light`].map(t=>i(`models/world/popup-${t}.webp`,e,t.startsWith(`prints`)).then(u))]);m.catch(()=>{});try{let[e,n,i,s,l,h]=await m;await r(.4),l.wrapS=l.wrapT=I;let g={uPrint:{value:s},uFibre:{value:l},uOpen:{value:1},uCheer:{value:99},uDown:{value:[0,0,0,0]},uPoke:{value:new p}},_=rt(t),v=e=>n.shapes.get(e),y=a.cards&&i?{...a.cards,edge:i.edge}:void 0,b=u(V(g,y)),x=u(V(g,y,`near`)),S=Z(t,g.uDown.value,g.uPoke.value),C=u(ce(g,a.page,a.cards?.dusk??1,h,n.ground,_,f(t).map(e=>new ue(e.pos[0],e.pos[2])),[t.bossStart[0],t.bossStart[2]-3],!X)),w=u(ne(g,a.sky));await r(.6);let T=()=>g.uOpen.value<1,E=(e,t=``)=>[...e.shapes].filter(([e])=>e.startsWith(t)).map(([,e])=>e);for(let[e,t,a]of[[`ring`,E(n,`ring`),b],[`near`,[v(`near`)],x],[`hung`,i?E(i):[v(`clouds`)],b]]){let n=ie(e,t,a,T);u(n.geometry),c.add(n),await r(.7)}let O=u(it(t,_,{stands:_.map((e,t)=>v(`stand${t}`)),tab:v(`tab`)},{stand:u(V(g,y,`stand`)),tab:u(V(g,y,`tab`))})),k=u(D(e,t));await r(.9);let F=a.bits?u(A(a.bits,X)):null;return F&&c.add(F.mesh),c.add(w.mesh,C.mesh,...O.meshes,k.root),{root:c,opens:!0,bytes:Q(s)+Q(l)+Q(h)+524288+e.bytes,light(){o.uKey.value.set(...n.key),a.light()},arrive(e){g.uOpen.value=e},frame(e,t,n,r,i,a){S.frame(e,t,a),F?.frame(a,t,g.uPoke.value),k.frame(e,t,n,i),O.frame(e,t,n),_.forEach((e,t)=>{C.up.value[t]=Math.max(0,O.up(t))*g.uOpen.value}),g.uCheer.value+=e,t.phase===`won`&&g.uCheer.value>tn&&(g.uCheer.value=0);for(let e of n)en.has(e.type)&&(g.uCheer.value=0);let o=t.boss&&t.boss.act!==`jailed`?1:0;C.gate.z+=(o-C.gate.z)*(1-Math.exp(-12*e))},setTier(){},dispose:d}}catch(e){throw await m.catch(()=>{}),d(),e}};export{$ as createWorld,L as n,r,dt as t};