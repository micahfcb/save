import{A,B,C,D as de,E as i,F as a,G as o,L as s,S as c,U,V as u,W as d,_,c as b,d as e,f as h,h as g,i as f,m,n as H,p,u as x,v,w,y}from"./scene-WUOdslUh.js";import{n as ee}from"./home-Vs0tfcGj.js";import{n as T,r as E}from"./index-Cla4ZSCH.js";import{t as D}from"./moving-DHz6ysLG.js";var te=[46,42],t=`float sink(float x) { return .62 * exp(-abs(x) * 1.25); }`,ne=`varying vec3 vW; ${t} void main() { vW = position; vW.y = -sink(vW.x); gl_Position = projectionMatrix * viewMatrix * vec4(vW, 1.); }`,k=`
#define SHADE_FRAGMENT
${e}
uniform sampler2D uFibre, uLight; uniform vec2 uLightSize; uniform float uOpen; uniform vec3 uGate; uniform vec4 uStand[4], uTab[4]; uniform float uUp[4]; uniform vec2 uTall[4]; uniform vec4 uDown; varying vec3 vW;
${t}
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
  float r = length(p), rim = r - 24.35 + wob * .6, grass = 1. - smoothstep(-px, px, rim); vec3 paper = vec3(.90, .79, .60), ink = paper;
  float ring = abs(r - 28.4) - .045, dash = step(.42, fract(atan(p.y, p.x) * 30.)); ink = mix(ink, vec3(.36, .47, .55), (1. - smoothstep(-px, px, ring)) * dash * .8);
  float column = p.x / 4.08, stripe = step(.5, fract(column * .5)), seam = (fract(column + .5) - .5) * 4.08;
  vec3 green = mix(vec3(.130, .370, .205), vec3(.185, .455, .255), stripe); ink = mix(ink, green, grass);
  float shade = 1. - .20 * grass * exp(-max(-seam * lampWay.x, 0.) * 7.) * step(seam * lampWay.x, 0.) * step(1., abs(p.x));
  shade *= 1. - .42 * (1. - grass) * (1. - smoothstep(0., .5, length(p + lampWay * .22) - 24.35));
  // White strips, glued on: a bright edge toward the lamp, a soft shade behind.
  float d = strips(p) + wob * .25, line = (1. - smoothstep(-px, px, d)) * grass;
  #ifdef FINE
  float behind = 1. - smoothstep(-.02, .11 + px, strips(p + lampWay * .075)); shade *= 1. - .34 * behind * (1. - line) * grass * near;
  #endif
  ink = mix(ink, vec3(.93, .87, .72), line);
  // The flap of the boss: cut on three sides, folded at the fourth. Open, it shows the next page below.
  vec2 g = p - uGate.xy; float gate = box(g, vec2(4.5, 3.)), hole = (1. - smoothstep(-px, px, gate)) * uGate.z, cut = 1. - smoothstep(.02, .02 + px * 1.5, abs(gate));
  float bits = step(.35, fract((abs(abs(g.x) - 4.5) < .1 ? g.y : g.x) * 1.6)); shade *= 1. - .30 * cut * bits * (1. - uGate.z);
  if (hole > 0.) {
    // The lamp reaches the page below only far from the two sides that stand toward it.
    float deep = min(4.5 - g.x * sign(lampWay.x), 3. - g.y * sign(lampWay.y)); vec3 below = mix(vec3(.10, .27, .33), vec3(.13, .34, .40), step(.5, fract((g.x + g.y) * .5)));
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
  vec3 light = uKeyColor * max((dot(n, uKey) + .06) / 1.06, 0.) * lamp + (uFillUp * open + uFront * max(dot(n, front) * .75 + .25, 0.) * (.35 + .65 * open)) * mix(.52, 1., lamp);
  gl_FragColor = vec4(shadeFinish(albedo * light * shade, vW), 1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;function S(e,t,n,r,i,a,s){let[c,U]=te,u=new m,_=new d(a[0],a[1],0),b={value:new Float32Array(r.length)},g=[c,12,7,4.6,3.2,2.3,1.7,1.2,.8,.5,.25],f=[...g.map(e=>-e),0,...[...g].reverse()],H=f.length;u.setAttribute(`position`,new p(new Float32Array([-U,U].flatMap(e=>f.flatMap(t=>[t,0,e]))),3)),u.setIndex(f.slice(1).flatMap((e,t)=>[t,t+H,t+H+1,t,t+H+1,t+1]));let x=r.map(({x:e,z:t,tab:n})=>{let r=Math.hypot(n.x-e,n.z-t);return new o(n.x,n.z,(n.x-e)/r,(n.z-t)/r)}),v=new B({name:`pages`,vertexShader:ne,fragmentShader:k,defines:s?{FINE:1}:{},uniforms:{...h,uFibre:e.uFibre,uOpen:e.uOpen,uDown:e.uDown,uTall:{value:i},uLight:{value:t},uLightSize:{value:n},uGate:{value:_},uUp:b,uStand:{value:r.map(e=>new o(e.x,e.z,e.fx,e.fz))},uTab:{value:x}}}),w=new A(u,v);return w.name=`pages`,w.frustumCulled=!1,{mesh:w,up:b,gate:_,dispose(){u.dispose(),v.dispose()}}}async function j(){let e=await E(T(`models/world/popup.bin`)),t=new Uint8Array(await new Response(e.body.pipeThrough(new DecompressionStream(`deflate`))).arrayBuffer()),n=new DataView(t.buffer).getUint32(0,!0),r=JSON.parse(new TextDecoder().decode(t.subarray(4,4+n))),i=new Map,a=4+n,o=e=>{let n=new Uint16Array(e);for(let r=0,i=0;r<e;r++){let o=t[a+r]|t[a+e+r]<<8;i=i+(o>>>1^-(o&1))&65535,n[r]=i}return a+=e*2,n},s=(e,n,r)=>{let i=e.length/4;for(let o=0,s=0;o<i;o++)s=s+t[a+o]&255,e[o*4+n]=s-r;a+=i};for(let e of r.meshes){let t=e.verts,n=new m,r=new Float32Array(t*3),a=new Uint16Array(t*2),c=new Int8Array(t*4),U=new Uint8Array(t*4),u=new Int8Array(t*4);for(let n=0;n<3;n++){let i=o(t),a=(e.max[n]-e.min[n])/65535;for(let o=0;o<t;o++)r[o*3+n]=e.min[n]+i[o]*a}for(let e=0;e<2;e++){let n=o(t);for(let r=0;r<t;r++)a[r*2+e]=n[r]}for(let e=0;e<3;e++)s(c,e,128);for(let e=0;e<4;e++)s(U,e,0);for(let e=0;e<4;e++)s(u,e,128);if(e.sinks){let e=new Int8Array(t*4);for(let t=0;t<4;t++)s(e,t,128);n.setAttribute(`aSink`,new p(e,4,!0))}n.setAttribute(`position`,new p(r,3)),n.setAttribute(`uv`,new p(a,2,!0)),n.setAttribute(`normal`,new p(c,4,!0)),n.setAttribute(`aLight`,new p(U,4,!0)),n.setAttribute(`aFold`,new p(u,4,!0)),n.setIndex(new p(o(e.tris*3),1)),n.computeBoundingSphere(),i.set(e.name,n)}return{shapes:i,key:r.key,ground:r.ground,dispose(){for(let e of i.values())e.dispose();i.clear()}}}var M=`${e}
attribute vec4 aLight, aFold;
varying vec3 vW, vN; varying vec4 vLight; varying vec2 vPrint, vGrain; varying float vCall;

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
  vW = (modelMatrix * at).xyz; gl_Position = projectionMatrix * viewMatrix * vec4(vW, 1.);
}`,N=`
#define SHADE_FRAGMENT
${e}
uniform sampler2D uPrint, uFibre; uniform vec4 uPoke;
varying vec3 vW, vN; varying vec4 vLight; varying vec2 vPrint, vGrain; varying float vCall;
void main() {
  shadeSee(vW);
  #if defined(MOVING) && !defined(TAB)
    if (shadeHole(vW - cameraPosition, uPoke) < shadeGrain(gl_FragCoord.xy) * .98 + .01) discard;
  #endif
  vec3 ink = texture2D(uPrint, vPrint).rgb; vec4 f = texture2D(uFibre, vGrain);
  vec3 n = normalize(vN), view = normalize(cameraPosition - vW); if (!gl_FrontFacing) n = -n;
  float near = 1. - smoothstep(12., 46., distance(vW, cameraPosition)); vec2 tilt = (f.rg * 2. - 1.) * near * .55; vec3 a = abs(n);
  n = normalize(n + (a.y > a.x && a.y > a.z ? vec3(tilt.x, 0., tilt.y) : a.x > a.z ? vec3(0., tilt.y, tilt.x) : vec3(tilt.x, tilt.y, 0.)));
  vec3 albedo = ink * (1. + (f.b - .5) * .34 * (.4 + .6 * near)) + (f.a - .5) * .035 * near;
  float side = dot(n, uKey), open = .10 + .90 * vLight.y * (vLight.y * .35 + .65);
  float up = n.y * .5 + .5; vec3 front = normalize(vec3(.5, .55, .7) * mat3(viewMatrix));
  vec3 light = uKeyColor * max((side + .06) / 1.06, 0.) * vLight.x + mix(uFillDown, uFillUp, up) * open * mix(.78, 1., vLight.x) + uFront * max(dot(n, front) * .75 + .25, 0.) * (.35 + .65 * open);
  // Shade between two sheets is warm, because each throws the lamp back on the other.
  albedo *= mix(vec3(1., .90, .80), vec3(1.), open);
  vec3 col = albedo * light + sqrt(albedo) * albedo * uKeyColor * vec3(1.05, .92, .70) * max(-side + .04, 0.) * vLight.x * vLight.z * 1.5;
  // Light that strays through a thin sheet from all sides.
  col += albedo * uKeyColor * vLight.z * open * .30;
  col += albedo * step(.87, vLight.z) * .45;
  float edge = 1. - abs(dot(n, view)); col += uFillUp * edge * edge * edge * .10 * open;
  col += (albedo * .5 + vec3(.30, .22, .06)) * vCall * (.45 + .45 * sin(uTime * 7.));
  gl_FragColor = vec4(shadeFinish(col, vW), 1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;function P(e,t=`world`){return new B({name:`paper ${t}`,side:2,vertexShader:M,fragmentShader:N,uniforms:{...h,...e},defines:{...(t===`stand`||t===`tab`)&&{MOVING:1},...t===`tab`&&{TAB:1},...t===`near`&&{SINKS:1}}})}var F=512,I=128,L=-8,R=[-24,12],z=[2.6,5,8.2,12.5,18,26,38,56,82,120],O=9.5,V=(e,t)=>Math.sin(e*3+t)*.5+Math.sin(e*5+t*2.3)*.32+Math.sin(e*8-t*1.7)*.18,n=e=>new d(...[1,3,5].map(t=>{let n=parseInt(e.slice(t,t+2),16)/255;return n<=.04045?n/12.92:((n+.055)/1.055)**2.4})),l=[`#fff6d6`,`#fbdc8f`,`#f6c56f`,`#f2b98a`,`#e8cdb0`,`#bcd9d2`,`#97cad2`,`#79b9c9`,`#5fa7bf`,`#4d96b3`,`#4289a8`].map(n),W=[`#8fc0bb`,`#69a896`,`#4b8f78`].map(n),G=`varying vec3 vP; void main() { vP = position; vec4 p = projectionMatrix * vec4(mat3(viewMatrix) * position, 1.); gl_Position = p.xyww; }`,K=`
#define SHADE_FRAGMENT
${e}
uniform sampler2D uFar, uFibre; uniform float uWide[11]; uniform vec3 uSheets[11], uHills[3]; varying vec3 vP;
void main() {
  vec3 d = normalize(vP); float az = atan(d.x, -d.z) / 6.2832 + .5, up = asin(clamp(d.y, -1., 1.)) * 57.296; vec2 at = vec2(az, (up - ${L.toFixed(1)}) / ${80 .toFixed(1)});
  vec4 far = texture2D(uFar, at); vec2 grain = vec2(az * 26., up * .072); vec4 f = texture2D(uFibre, grain); float px = max(abs(dFdy(up)), abs(dFdx(up))) * 1.2;
  float level = far.x + ${O.toFixed(1)}, k = floor(level), s = level - k; int i = int(min(k, 10.)); vec3 ink = uSheets[i];
  // Each sheet lies in front of the one inside it: shade on the inner one along the cut, and a white edge that catches the lamp.
  float wide = uWide[i], out_ = (1. - s) * wide; float shade = 1. - (.34 * exp(-out_ * .9) + .12 * exp(-out_ * .25)) * step(k, 8.5);
  float cut = (1. - smoothstep(.10, .10 + px, s * wide)) * step(.5, k); vec3 col = ink * shade * (1. + (f.b - .5) * .22); col = mix(col, vec3(1.0, .96, .84), cut * .85);
  col *= 1. + 1.1 * step(k, .5);
  vec3 h = far.yzw;
  for (int j = 0; j < 3; j++) {
    float e = h[j], on = 1. - smoothstep(-px * .5, px * .5, e); vec3 hill = uHills[j] * (1. + (f.b - .5) * .3) * (1.02 - .10 * smoothstep(0., 4., -e)); hill = mix(hill, vec3(.95, .93, .82), 1. - smoothstep(.07, .07 + px, -e));
    col *= 1. - .30 * exp(-max(e, 0.) * 2.2) * (1. - on); col = mix(col, hill, on);
  }
  // The highest sheets lie in the dark of the room.
  col *= 1. - .25 * smoothstep(14., 60., up);
  gl_FragColor = vec4(shadeGrade(col), 1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;function q(e){let t=function(){let e=new Uint16Array(F*I*4),t=v.toHalfFloat;for(let n=0;n<I;n++)for(let r=0;r<F;r++){let i=(r+.5)/F*360-180,a=L+(n+.5)/I*80,o=i*Math.PI/180,s=i-R[0];s-=Math.round(s/360)*360;let c=(a-R[1])*1.25,U=Math.hypot(s,c),u=Math.atan2(c,s),d=0;for(;d<z.length&&U*(1+.075*V(u,d*1.9))>z[d];)d++;let _=e=>z[e]/(1+.075*V(u,e*1.9)),b=d?_(d-1):0,A=d<z.length?_(d):190,h=(n*F+r)*4;e[h]=t(d+Math.min(.999,(U-b)/(A-b))-O),[[5.6,1.5,1],[3.4,1.3,4],[1.5,.9,9]].forEach(([n,r,i],s)=>{e[h+1+s]=t(a-n-r*(Math.sin(o*4+i)*.6+Math.sin(o*9+i*2)*.35+Math.sin(o*17+i)*.14))})}let n=new _(e,F,I,a,C);return n.minFilter=n.magFilter=de,n.wrapS=s,n.wrapT=g,n.needsUpdate=!0,n}(),n=new u(60,24,14),r=new B({name:`sheets of sky`,vertexShader:G,fragmentShader:K,side:1,depthWrite:!1,uniforms:{...h,uFar:{value:t},uFibre:e.uFibre,uSheets:{value:l},uWide:{value:l.map((e,t)=>(z[t]??190)-(z[t-1]??0))},uHills:{value:W}}}),i=new A(n,r);return i.name=`sky`,i.frustumCulled=!1,i.renderOrder=.5,{mesh:i,dispose(){t.dispose(),n.dispose(),r.dispose()}}}var J=(e,t)=>Math.atan2(e,-t);function Y(e){return e.props.filter(e=>e.solid?.on).map(e=>{let{pos:t,turn:n}=e.solid.on,[r,,i]=t,a=Math.sin(n),o=-Math.cos(n),s=(e.pos[0]-r)*a+(e.pos[2]-i)*o<0?-1:1;return{x:r,z:i,fx:a*s,fz:o*s,tab:{x:e.pos[0],z:e.pos[2]}}})}function X(e,t,n,r){let a=D(e),o=t.length,s=e=>{let t=new w(new Float32Array(e*4),4);return t.setUsage(y),t},c=s(o),U=t.map(()=>s(1)),u=t.map((e,t)=>{let a=n.stands[t],o=new i(a,r.stand,1);return a.setAttribute(`aMove`,U[t]),o.setMatrixAt(0,f(e.x,0,e.z,J(e.fx,e.fz))),o.name=`stand`,o.frustumCulled=!1,o});n.tab.setAttribute(`aMove`,c);let d=new i(n.tab,r.tab,o);return d.name=`tabs`,d.frustumCulled=!1,t.forEach((e,t)=>{d.setMatrixAt(t,f(e.tab.x,0,e.tab.z,J(e.tab.x-e.x,e.tab.z-e.z),1.12))}),{meshes:[...u,d],up:e=>a.things[e].k,frame(e,n,r){a.frame(e,n,r),a.things.forEach((e,n)=>{c.setXYZW(n,e.k,e.ready,e.hit,n),U[n].setXYZW(0,e.k,e.ready,e.hit,n),U[n].needsUpdate=!0;let r=t[n],i=Math.hypot(r.tab.x-r.x,r.tab.z-r.z),a=(.2+.6*e.k)/i;b([r.tab.x+(r.tab.x-r.x)*a,.05,r.tab.z+(r.tab.z-r.z)*a],.7,.6)}),c.needsUpdate=!0},dispose(){for(let e of[...u,d])e.dispose()}}}var re=3.2,ie=.2,ae=.4,oe=3.6,se=new Set([`aim`,`poke`,`stuck`]),Z=e=>e.solids.filter(e=>e.h>re);function Q(e,t,n,r,i,a){let o=Math.cos(e.turn),s=Math.sin(e.turn),c=t.x-e.pos[0],U=t.z-e.pos[2],u=n-t.x,d=i-t.z,[_,b]=e.shape.kind===`box`?[e.shape.w/2,e.shape.d/2]:[e.shape.r,e.shape.r],A=0,h=1,g=(e,t,n,r)=>{if(Math.abs(t)<1e-6){(e<n||e>r)&&(h=-1);return}let i=(n-e)/t,a=(r-e)/t;A=Math.max(A,Math.min(i,a)),h=Math.min(h,Math.max(i,a))};return g(c*o+U*s,u*o+d*s,-_-a,_+a),g(U*o-c*s,d*o-u*s,-b-a,b+a),g(t.y,r-t.y,-1,e.h+1.2+a),A<=h}function ce(e,t,n){let r=Z(e),i=Array.from({length:24},()=>[0,0,0]),a=0,o=(e,t,n)=>{if(a<i.length){let r=i[a++];r[0]=e,r[1]=t,r[2]=n}};return{frame(e,s,c){(function(e){a=0;let t=h.uSee.value,r=1/0;n.set(0,0,0,0),t.w>0&&o(t.x,t.y,t.z);for(let t of e.warnings)o(t.pos[0],.3,t.pos[2]),t.shape.kind===`line`&&o(t.shape.to[0],.3,t.shape.to[2]);let i=e.boss;if(i&&t.w>0&&i.act!==`jailed`&&i.act!==`carried`&&i.act!==`flying`){let e=Math.cos(i.heading)*3.6*i.size,a=Math.sin(i.heading)*3.6*i.size;o(i.pos[0],1.2,i.pos[2]);for(let t of[-1,1])o(i.pos[0]+e*t,1.2,i.pos[2]+a*t),o(i.pos[0]+e*t,5*i.size,i.pos[2]+a*t);for(let e of i.parts??[])if(se.has(e.act)){let[a,s,c]=e.pos,U=Math.max(1,s),u=e.act===`stuck`,d=Math.hypot(a-t.x,c-t.z)+(u?100:0);if(o(a,U,c),d>=r)continue;r=d;let _=i.pos[0]-a,b=i.pos[2]-c,A=u?1.4/Math.max(1,Math.hypot(_,b)):0;n.set(a+_*A,U,c+b*A,1.7)}}})(s),r.forEach((n,r)=>{let o=t[r]>.5?.9:0,s=c.x-n.pos[0],U=c.z-n.pos[2],u=n.shape.kind===`box`?n.shape.w/2:n.shape.r,d=Math.hypot(s,U)<u+oe+o;for(let e=0;e<a&&!d;e++)d=Q(n,c,i[e][0],i[e][1],i[e][2],.3+o);t[r]=Math.max(0,Math.min(1,t[r]+(d?e/ie:-e/ae)))})}}}var $=e=>{let{width:t,height:n}=e.image;return t*n*4*4/3},le=new Set([`jailed`,`won`,`waveDone`]),ue=1.9,r=async({tier:e,spec:t,rest:n})=>{let r=new c,i=[],a=e=>(i.push(e),e),u=()=>{for(let e of i)e.dispose()},d=e===`low`,_=Promise.all([H(e),j().then(a),...[`prints${d?`-s`:``}`,`fibre`,`light`].map(t=>x(`models/world/popup-${t}.webp`,e,t.startsWith(`prints`)).then(a))]);_.catch(()=>{});try{let[e,i,c,b,g]=await _;await n(.4),b.wrapS=b.wrapT=s;let f={uPrint:{value:c},uFibre:{value:b},uOpen:{value:1},uCheer:{value:99},uDown:{value:[0,0,0,0]},uPoke:{value:new o}},m=Y(t),H=e=>i.shapes.get(e),p=a(P(f)),x=a(P(f,`near`)),v=ce(t,f.uDown.value,f.uPoke.value),w=a(S(f,g,i.ground,m,Z(t).map(e=>new U(e.pos[0],e.pos[2])),[t.bossStart[0],t.bossStart[2]-3],!d)),y=a(q(f));await n(.6);for(let[e,t]of i.shapes)if(!/^(stand|tab)/.test(e)){let n=new A(t,e===`near`?x:p);n.name=e,n.frustumCulled=e!==`near`,r.add(n)}let T=a(X(t,m,{stands:m.map((e,t)=>H(`stand${t}`)),tab:H(`tab`)},{stand:a(P(f,`stand`)),tab:a(P(f,`tab`))})),E=a(ee(e,t));return await n(.9),r.add(y.mesh,w.mesh,...T.meshes,E.root),{root:r,opens:!0,bytes:$(c)+$(b)+$(g)+524288+e.bytes,light(){h.uKey.value.set(...i.key),h.uKeyColor.value.setRGB(1.5,1.17,.76),h.uFillUp.value.setRGB(.44,.47,.54),h.uFillDown.value.setRGB(.46,.37,.29),h.uFront.value.setRGB(.3,.26,.24),h.uRimColor.value.setRGB(1.5,1.2,.8),h.uHazeColor.value.setRGB(.52,.72,.74),h.uHazeKey.value.setRGB(.95,.8,.55),h.uHaze.value.set(.007,34,.35),h.uSkyLow.value.setRGB(.75,.8,.78),h.uSkyHigh.value.setRGB(.3,.48,.58),h.uGrade.value.set(1.12,1.14,.24,.9),h.uShadeInk.value.set(.016,.034,.03,0)},arrive(e){f.uOpen.value=e},frame(e,t,n,r,i,a){v.frame(e,t,a),E.frame(e,t,n,i),T.frame(e,t,n),m.forEach((e,t)=>{w.up.value[t]=Math.max(0,T.up(t))*f.uOpen.value}),f.uCheer.value+=e,t.phase===`won`&&f.uCheer.value>ue&&(f.uCheer.value=0);for(let e of n)le.has(e.type)&&(f.uCheer.value=0);let o=t.boss&&t.boss.act!==`jailed`?1:0;w.gate.z+=(o-w.gate.z)*(1-Math.exp(-12*e))},setTier(){},dispose:u}}catch(e){throw await _.catch(()=>{}),u(),e}};export{r as createWorld};