import{B as e,R as t,St as n,Xt as r,Z as i,xt as a,zt as o}from"./scene-0nP_afjM.js";import{n as s,t as c}from"./forge-B0-KhgjJ.js";var l=class extends c{tube(e,t,n,r,i=!1){let a=this.index,o=a.length;super.tube(e,t,n,r,i);for(let e=o;e<a.length;e+=3)[a[e],a[e+1]]=[a[e+1],a[e]];return this}},u=`
float hash12(vec2 p) { vec3 q = fract(vec3(p.xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
float hash13(vec3 p) { p = fract(p * .1031); p += dot(p, p.zyx + 31.32); return fract((p.x + p.y) * p.z); }
float cloudy(vec3 p) { vec3 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(mix(hash13(i), hash13(i + vec3(1., 0., 0.)), f.x), mix(hash13(i + vec3(0., 1., 0.)), hash13(i + vec3(1., 1., 0.)), f.x), f.y), mix(mix(hash13(i + vec3(0., 0., 1.)), hash13(i + vec3(1., 0., 1.)), f.x), mix(hash13(i + vec3(0., 1., 1.)), hash13(i + vec3(1., 1., 1.)), f.x), f.y), f.z); }
/** A star with five round points: below 0 inside. */
float star5(vec2 p, float r) { float a = atan(p.x, p.y), k = cos(a * 5.) * .5 + .5; return length(p) - r * (.52 + .48 * k * k); }
/** The real sky: dark blue, a few stars, and the moon. p: meters from the middle of the window. */
vec3 nightSky(vec2 p) {
  vec3 c = mix(vec3(.060, .085, .30), vec3(.012, .020, .115), smoothstep(-6., 6., p.y)); vec2 i = floor(p * 1.15), f = fract(p * 1.15) - .5; float h = hash12(i), tw = .75 + .25 * sin(uTime * (1. + h * 2.) + h * 40.);
  c += vec3(.9, .95, 1.1) * step(.52, h) * (1. - smoothstep(.02, .085, length(f - (vec2(fract(h * 17.), fract(h * 53.)) - .5) * .7))) * tw; vec2 m = p - vec2(2.5, 2.4); float d = length(m); c += vec3(.24, .25, .34) * exp(-max(d - 1.7, 0.) * .85);
  float sea = cloudy(vec3(m * 1.3, 3.)) * .6 + cloudy(vec3(m * 3.1, 8.)) * .4; return mix(c, vec3(1.15, 1.10, .92) * (.78 + .34 * smoothstep(.35, .62, sea)), 1. - smoothstep(1.66, 1.72, d));
}`,d=`${t}
attribute vec4 aStuff; varying vec3 vW, vN, vC, vL; varying vec4 vStuff; varying vec2 vUv; varying float vLit;
#ifdef PARTS
uniform mat4 uPart[PARTS]; uniform float uLit[PARTS];
#endif
#ifdef CAPE
uniform vec4 uCape;
#endif
#ifdef SWING
uniform vec4 uSwing[SWING];
#endif
void main() {
  mat4 at = modelMatrix; vec3 p = position, n = normal; vC = color; vLit = 0.; vL = p;
  #ifdef PARTS
  int no = int(aStuff.z + .5); at = at * uPart[no]; vLit = uLit[no];
  #ifdef CAPE
  if (no == CAPE) { float k = clamp(-p.y, 0., 1.2); p.z -= k * k * uCape.x * .85 + k * .055 * sin(uCape.y * 3.2 + p.x * 5. + k * 4.) * (.4 + uCape.x); p.y += k * k * uCape.x * .34; n = normalize(n + vec3(0., -uCape.x * k * sign(n.z) * .6, 0.)); }
  #endif
  #endif
  #ifdef SAILS
  if (aStuff.z > .5) p += n * (.35 * sin(uTime * .9 + p.x * .35 + p.y * .4) + .12 * sin(uTime * 1.7 + p.y)) * uv.x;
  #endif
  vec4 q = at * vec4(p, 1.);
  #ifdef SWING
  for (int i = 0; i < SWING; i++) { vec2 d = q.xz - uSwing[i].xy; float k = uSwing[i].z * (1. - smoothstep(1.9, 2.5, length(d))) * smoothstep(0., 1.3, q.y); q.x += normal.x * k * .28; q.z += normal.z * k * .28; q.y += k * .16; }
  #endif
  vW = q.xyz; vN = normalize(mat3(at) * n); vStuff = aStuff; vUv = uv; gl_Position = projectionMatrix * viewMatrix * q;
}`,f=`
#define SHADE_FRAGMENT
${t}
${u}

vec3 matter(vec3 base, float kind, vec3 n, vec3 view, vec3 at, vec2 uv, float size, float open, float lit, vec3 place) {
  float ndv = max(dot(n, view), 0.), rim = pow(1. - ndv, 4.), fine = length(fwidth(place)), close = 1. - smoothstep(.012, .06, fine); vec3 r = reflect(-view, n), warm = spotLight(at, n), col;
  if (kind < .5) { // Honey wood: long rings, soft varnish.
    float wave = cloudy(vec3(uv.x * .5, uv.y * 2.2, size * 9.)) * 2.4, ring = abs(fract(uv.y * 2.6 + wave) - .5) * 2.; base *= .80 + .26 * ring + .10 * (cloudy(vec3(uv * vec2(3., 40.), 1.)) - .5) * close; col = base * shadeLight(at, n) * open + (uKeyColor * .22 + warm * .16) * pow(max(dot(normalize(uKey + view), n), 0.), 26.) + skyMirror(r, .8) * rim * .10;
  } else if (kind < 1.5) { // Cotton: threads, and small stars in print where size is above 0.
    vec2 q = uv * 26.; float thread = (sin(q.x * 6.28) * sin(q.y * 6.28)) * .5 + .5; base *= mix(1., .90 + .2 * thread, close); if (size > .01) { vec2 c = uv / size; c.x += .5 * mod(floor(c.y), 2.); vec2 f = fract(c) - .5; float d = star5(f, .24), w = fwidth(c.x); base = mix(base, vec3(.94, .86, .68), (1. - smoothstep(-w, w, d)) * .85 * (1. - smoothstep(.25, .6, w))); }
    col = base * (shadeLight(at, n) + max(dot(-n, uKey), 0.) * uKeyColor * .22) * open + base * pow(1. - ndv, 2.) * uFillUp * .5;
  } else if (kind < 2.5) { // Knitting: rows of little v.
    vec2 q = uv * vec2(9., 7.); q.x += .0; vec2 f = fract(q); float v = abs(fract(f.y + abs(f.x - .5) * .9) - .5) * 2., gap = smoothstep(.0, .16, f.x) * smoothstep(1., .84, f.x), knit = mix(.72, (.62 + .5 * v) * (.72 + .28 * gap), 1. - smoothstep(.12, .45, fwidth(q.x) + fwidth(q.y))); col = base * 1.22 * knit * shadeLight(at, n) * open + base * pow(1. - ndv, 2.) * (uFillUp + warm) * .5;
  } else if (kind < 3.5) { // Cardboard: brown, matte, waves at the cut.
    float fiber = cloudy(place * vec3(14., 4., 14.)); base *= .90 + .18 * fiber * close; col = base * shadeLight(at, n) * open;
  } else if (kind < 4.5) { // Paper lamp: light from inside, darker at the edge, thin ribs of wire.
    float ribs = abs(fract(uv.y * 3.4) - .5) * 2., seam = 1. - smoothstep(.0, .10, 1. - ribs), blot = cloudy(place * 1.8) * .6 + cloudy(place * 5.) * .4; base *= .72 + .56 * smoothstep(.35, .65, blot); col = base * shadeLight(at, n) * .34 + base * (.42 + lit) * (.55 + .75 * pow(ndv, 1.3)) * (1. - .30 * seam); col = mix(col, vec3(dot(col, vec3(.33))) * vec3(1.15, 1.05, .85), .12);
  } else if (kind < 5.5) col = base * (shadeLight(at, n) * .92 + lit) * open + (uKeyColor * .75 + warm * .4) * pow(max(dot(normalize(uKey + view), n), 0.), 70.) + skyMirror(r, .5) * (.05 + .35 * rim);
  else if (kind < 6.5) col = base * (shadeLight(at, n) * .45 + lit) * open + base * (skyMirror(r, .35) * .9 + warm * .7) + uKeyColor * .6 * pow(max(dot(r, uKey), 0.), 50.);
  else if (kind < 7.5) col = base * (shadeLight(at, n) * .35 + .42 + lit * 1.8);
  else if (kind < 8.5) { float thin = pow(1. - ndv, 2.); col = base * (shadeLight(at, n) + .08) * open + base * vec3(.8, 1.1, 1.) * thin * .30 + uKeyColor * .22 * pow(max(dot(normalize(uKey + view), n), 0.), 24.); }
  else if (kind < 9.5) col = base * (shadeLight(at, n) * .60 + .36) + uKeyColor * .9 * pow(max(dot(r, uKey), 0.), 120.);
  else if (kind < 10.5) { // Fleece: short curls that catch the light at the edge.
    float curl = cloudy(place * 17.) * .6 + cloudy(place * 41.) * .4; base *= .80 + .40 * mix(.5, curl, close); col = base * shadeLight(at, normalize(n + (curl - .5) * .6 * close)) * open + base * (uFillUp + uKeyColor * .5 + warm * .4) * pow(1. - ndv, 2.) * .55;
  } else if (kind < 11.5) col = nightSky(uv);
  else { // Plaid: the blanket of the captain.
    vec2 q = uv / size, f = abs(fract(q) - .5); float a = smoothstep(.30, .33, f.x), b = smoothstep(.30, .33, f.y), thin = (1. - smoothstep(.02, .035, abs(f.x - .12))) + (1. - smoothstep(.02, .035, abs(f.y - .12))); vec3 dark = base * vec3(.52, .34, .52), light = vec3(.98, .84, .60); base = mix(mix(base, dark, a * .75), mix(dark, base * .45, a), b * .75); base = mix(base, light, min(thin, 1.) * .55); float curl = cloudy(place * 30.); base *= .86 + .28 * mix(.5, curl, close); col = base * (shadeLight(at, n) + .06) * open + base * pow(1. - ndv, 2.) * (uFillUp + warm) * .6;
  }
  return col + base * lit * (kind > 6.5 && kind < 7.5 || kind > 3.5 && kind < 4.5 ? 0. : .35);
}
varying vec3 vW, vN, vC, vL; varying vec4 vStuff; varying vec2 vUv; varying float vLit;
#ifdef HERO
uniform vec4 uBad;
#endif
void main() {
  #ifdef FIGURE
  shadeNear(vW);
  #elif !defined(FAR)
  if (vW.y > .45) shadeSee(vW);
  #endif
  vec3 view = normalize(cameraPosition - vW), n = normalize(vN); if (!gl_FrontFacing) n = -n;
  vec3 col = matter(vC, vStuff.x, n, view, vW, vUv, vStuff.w, vStuff.y, vLit, vL);
  #ifdef HERO
  // Turned: the colors run out of him. Cracked: a pale zigzag over pajamas and blanket.
  float gray = dot(col, vec3(.3, .55, .15)); col = mix(col, vec3(.42, .30, .62) * (gray * 1.1 + .05), uBad.x * (abs(vStuff.x - 9.) < .5 ? .15 : .78));
  if (uBad.y > .5 && (abs(vStuff.x - 1.) < .5 || abs(vStuff.x - 12.) < .5) && abs(vL.z) > .16) { float zig = abs(vL.x - .06 - .10 * (abs(fract(vL.y * 3.1) - .5) * 4. - 1.)); col = mix(col, vec3(.10, .03, .12), 1. - smoothstep(.05, .062, zig)); col = mix(col, vec3(1., .95, .82) * shadeLight(vW, n), 1. - smoothstep(.026, .036, zig)); }
  #endif
  gl_FragColor = vec4(shadeFinish(col, vW), 1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;function p({parts:t=0,swing:n=0,cape:i=-1,sails:s=!1,far:c=!1,figure:l=!1,hero:u=!1}={}){let p={};return t&&(p.PARTS=`${t}`),n&&(p.SWING=`${n}`),i>=0&&(p.CAPE=`${i}`),s&&(p.SAILS=`1`),c&&(p.FAR=`1`),l&&(p.FIGURE=`1`),u&&(p.HERO=`1`),new o({name:`bunkship`,vertexShader:d,fragmentShader:f,vertexColors:!0,defines:p,uniforms:{...e,...u&&{uBad:{value:new r}},...i>=0&&{uCape:{value:new r}},...t&&{uPart:{value:Array.from({length:t},()=>new a)},uLit:{value:Array.from({length:t},()=>0)}},...n&&{uSwing:{value:[]}}}})}function m(){return new o({name:`bunkship glass`,transparent:!0,depthWrite:!1,premultipliedAlpha:!0,uniforms:{...e,uTint:{value:new i(.62,.86,1)}},vertexShader:`${t}
varying vec3 vW, vN, vL; void main() { vL = normal; vec4 q = modelMatrix * vec4(position, 1.); vW = q.xyz; vN = normalize(mat3(modelMatrix) * normal); gl_Position = projectionMatrix * viewMatrix * q; }`,fragmentShader:`#define SHADE_FRAGMENT
    ${t}
    uniform vec3 uTint; varying vec3 vW, vN, vL;
    void main() { shadeNear(vW); vec3 view = normalize(cameraPosition - vW), n = normalize(vN), r = reflect(-view, n); float ndv = max(dot(n, view), 0.), rim = pow(1. - ndv, 2.6);
      vec2 w = vL.xy - vec2(-.40, .52); float pane = (1. - smoothstep(.15, .20, length(w * vec2(1., .72)))) * step(0., vL.z), small = (1. - smoothstep(.05, .08, length(vL.xy - vec2(-.60, .16)))) * step(0., vL.z);
      vec3 c = uTint * rim * .62 + skyMirror(r, .5) * rim * .55 + vec3(1.) * (pane * .34 + small * .30) + uKeyColor * .8 * pow(max(dot(r, uKey), 0.), 60.) + spotLight(vW, n) * rim * .35; gl_FragColor = shadeBlend(vec4(c, .04 + rim * .34 + pane * .14), vW);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`})}var h={honey:`#c98744`,honeyDark:`#9a5c2a`,cream:`#f3e6c8`,navy:`#2b3d86`,coral:`#f07f62`,teal:`#3fb7ac`,amber:`#f5b545`,pink:`#ea8fc4`,sky:`#7fb8e8`,card:`#c39a68`,cardDark:`#95703f`,brass:`#d9a040`,ink:`#23264a`,white:`#fbf5e6`,mint:`#9be0b4`,glow:`#c8f5a0`},g=(e,t,n=0,r=0)=>({c:e,k:t,b:r,m:n}),_=(e,t,n,r=0)=>Array.from({length:n*2},(i,a)=>{let o=a/(n*2)*Math.PI*2+r,s=a%2?t:e;return[Math.sin(o)*s,Math.cos(o)*s]}),v=(e,t,n=0,r=0)=>Array.from({length:t},(i,a)=>{let o=a/t*Math.PI*2;return[n+Math.cos(o)*e,r+Math.sin(o)*e]}),y=(e,t)=>e.clone().multiply(t),b={post(e,t,n,r){let i=r?9:18,a=t.h,o=g(h.honey,0,.3);if(e.place(n).lathe([[1.15,0],[1.15,.5],[.95,.62],[.72,.9],[.92,1.3],[.92,1.7],[.64,2],[.6,a-1.2],[.84,a-1],[.84,a-.7],[.5,a-.55],[.5,a-.4]],i,e=>e===1||e===8?g(h.honeyDark,0,.4):o).egg([0,a+.05,0],[.72,.72,.72],o,i,r?6:10),a<8)e.lathe([[.72,2.4],[.84,2.5],[.84,2.85],[.72,2.95]],i,g(h.coral,2)),e.place(y(n,s(.3,2.45,.7,.3,1,0,.12))).brick([0,-.6,0],[.42,1.2,.12],.05,g(h.coral,2));else for(let[t,r,i]of[[4.6,h.glow,.2],[6.6,h.amber,-.5],[8.6,h.glow,.5]])e.place(y(n,s(Math.sin(i)*.62,t,Math.cos(i)*.62,i))).press(_(.42,.2,5,i),.06,g(r,7))},torch(e,t,n,r){let i=r?10:20,a=y(n,s(0,1.02,-.3,0,1,Math.PI/2-.06)),o=g(h.coral,5),c=g(h.ink,5);e.place(a).lathe([[.001,-1.95],[.5,-1.94],[.62,-1.8],[.62,-1.5],[.56,-1.44],[.56,.55],[.62,.62],[.98,1.35],[1.02,1.95],[.92,2],[.88,1.78]],i,e=>e<3?c:e===7||e===8||e===9?g(h.amber,5):o).lathe([[.001,1.7],[.5,1.72],[.9,1.82]],i,g(`#fff3c4`,7));for(let t=0;t<4;t++)e.lathe([[.56,-1.2+t*.32],[.62,-1.15+t*.32],[.62,-1.05+t*.32],[.56,-1+t*.32]],i,c);e.brick([0,.24,-.6],[.3,.5,.14],.06,g(h.white,5)),e.place(y(n,s(0,0,-1.2)));for(let t of[1,-1])e.brick([t*.62,.16,0],[.5,.34,.8],.1,g(h.teal,5))},panel(e,t,n,r){let i=g(h.card,3),a=g(h.cardDark,3),o=r?9:18;e.place(n).brick([0,.65,0],[3.7,1.3,1.6],.05,i,a),e.place(y(n,s(0,1.3,-.45,0,1,-.22))).press([[-1.85,0],[1.85,0],[1.6,2],[.7,2.35],[-.7,2.35],[-1.6,2]],.12,i,a,!0).press([[-1.25,.75],[1.25,.75],[1.05,1.75],[-1.05,1.75]],.15,g(`#7cc6e8`,3),g(h.white,3)),e.place(y(n,s(.55,2.62,-.62,0,1,-.22))).press(_(.26,.12,5),.17,g(h.amber,7)),e.place(y(n,s(0,1.31,.18,0,1,-.12))),[[-1.4,h.coral],[-.85,h.amber],[.95,h.teal],[1.45,h.pink]].forEach(([t,r],i)=>e.lathe([[.24,0],[.24,.16],[.18,.2],[.001,.2]],o,g(r,i%2?7:5)).place(y(n,s(0,1.31,.18,0,1,-.12))).egg([t,.1,0],[.24,.12,.24],g(r,i%2?7:5),o,5)),e.place(y(n,s(0,1.62,.62,0,1,-.75))).tube(v(.52,o).map(([e,t])=>[e,t,0]),.085,r?5:8,g(h.white,3),!0).brick([0,0,0],[.95,.12,.06],.03,g(h.white,3)).brick([0,0,0],[.12,.95,.06],.03,g(h.white,3)),e.place(n);for(let[t,r,i,a]of[[-1.2,.62,.2,h.amber],[-.5,.85,.15,h.sky],[.35,.5,.22,h.coral],[1.25,.8,.17,h.glow]])e.place(y(n,s(t,r,.8))).press(_(i,i*.5,5,t),.03,g(a,7))},books(e,t,n,r){let i=[[h.teal,.42,.1],[h.coral,.36,-.12],[h.navy,.46,.2],[h.amber,.34,-.05]],a=0;for(let[t,r,o]of i)e.place(y(n,s(0,a+r/2,0,o))).brick([0,0,0],[3.1,r,2.2],.06,g(t,3)).brick([.06,0,.07],[3.02,r*.68,2.16],.02,g(h.white,3)),a+=r;r&&(a+=0),e.place(y(n,s(.1,a,0,.3)));for(let t of[1,-1])e.place(y(n,s(.1,a+1.12,0,.3,1,t*.62))).brick([0,-.62,t*.03],[1.9,1.35,.09],.03,g(h.pink,3)).brick([0,-.62,-t*.06],[1.75,1.25,.1],.02,g(h.white,3))},pillow(e,t,n,r){let i=r?12:24,a=r?7:12,[o,c]=t.pos[2]<0?[h.cream,0]:[h.sky,.55],l=t.pos[0]*.4;e.place(y(n,s(0,.52,0,l))).egg([0,0,0],[1.72,.56,1.5],g(o,1,c),i,a,.62,.9),e.place(y(n,s(.12,1.26,-.05,l+.5,1,.05,.05))).egg([0,0,0],[1.42,.42,1.25],g(t.pos[2]<0?h.coral:h.cream,1,t.pos[2]<0?.55:0),i,a,.62,.9);for(let t of[1,-1])e.egg([t*1.22,0,1],[.16,.16,.16],g(h.amber,2),7,5)},blocks(e,t,n,r){[[-.85,.5,0,h.coral,.05],[.25,.5,.05,h.teal,-.08],[1.2,.42,-.1,h.amber,.2],[-.3,1.5,0,h.sky,.12]].forEach(([t,i,a,o,c],l)=>{let u=l===2?.84:1;e.place(y(n,s(t,i,a,c))).brick([0,0,0],[u,u,u],.09,g(o,0,.2+l)),e.place(y(n,s(t,i,a,c)).multiply(s(0,0,u/2))).press(l%2?v(.26,r?8:14):_(.32,.15,5),.03,g(h.white,5))}),e.place(y(n,s(-.3,2,.5,.12))),e.press([[-.6,0],[.6,0],[0,.62]],.001,g(h.pink,0,.4)),e.place(y(n,s(-.3,2,-.42,.12))).press([[-.6,0],[.6,0],[0,.62]],.92,g(h.pink,0,.4),g(h.pink,0,.4),!0)},clock(e,t,n,r){let i=r?14:28,a=y(n,s(0,1.12,-.45,0,1,Math.PI/2));e.place(a).lathe([[.001,0],[.8,.02],[.94,.14],[.94,.86],[1,.92],[1,1],[.86,1.02]],i,e=>e>3?g(h.brass,6):g(h.teal,5)).lathe([[.88,.96],[.4,.98],[.001,.98]],i,g(`#fdf3cf`,7)),e.place(y(n,s(0,1.12,.55)));for(let t=0;t<12;t++){let n=t/12*Math.PI*2;e.egg([Math.sin(n)*.68,Math.cos(n)*.68,0],[.05,.05,.03],g(h.ink,5),6,4)}for(let[t,n]of[[.5,.42],[-1.05,.58]])e.tube([[0,0,.03],[Math.sin(t)*n,Math.cos(t)*n,.03]],.045,5,g(h.coral,5));e.place(n);for(let t of[1,-1])e.place(y(n,s(t*.5,2.02,0,0,1,0,-t*.5))).lathe([[.42,0],[.4,.14],[.24,.3],[.001,.36]],r?10:18,g(h.brass,6)).place(n).tube([[t*.5,.35,.05],[t*.8,0,.12]],.1,6,g(h.brass,6));e.tube([[-.42,2.3,0],[0,2.75,0],[.42,2.3,0]],.06,6,g(h.brass,6))}};function x(e,t){let n=new l(.8,t);for(let r of e.solids)b[r.look](n,r,s(r.pos[0],0,r.pos[2],-r.turn),t);return function(e,t){let n=g(h.honey,0,.6),r=g(h.honeyDark,0,.8),i=t?28:64,a=24.6;e.place();let o=e=>Math.abs(e)<.27,c=(t,n,r,a,o)=>{let s=Math.PI*2-.27,c=(e,t,n)=>{let r=.27+(s-.27)*e/i;return[Math.sin(r)*t,n,-Math.cos(r)*t]};e.net([[t-a,n],[t-a,n+r],[t+a,n+r],[t+a,n]].map(([e,t])=>Array.from({length:i+1},(n,r)=>c(i-r,e,t))),o)};c(a,2.25,.42,.42,n),c(a,1.1,.3,.16,r);let l=t?22:30;for(let r=0;r<l;r++){let i=r/l*Math.PI*2;o(i>Math.PI?i-Math.PI*2:i)||e.place(s(Math.sin(i)*a,0,-Math.cos(i)*a,-i)).lathe([[.24,0],[.3,.5],[.17,.9],[.17,1.7],[.28,2.3]],t?5:9,n)}for(let n of[-.95,.95,-1.9,1.9,-2.65,2.65]){let r=s(Math.sin(n)*24.18,1.55,-Math.cos(n)*24.18,-n);e.place(y(r,s(0,0,.05))).press(v(.98,t?12:24),.1,g(h.white,3)),e.place(y(r,s(0,0,.16))).press(v(.66,t?12:24),.03,g(`#6fbfe6`,7))}e.place().brick([0,13.7,-27],[40,2.2,.9],.12,n);for(let t=-6;t<=6;t++)e.brick([t*3,12.5,-31.4],[1.5,.3,8.6],.06,r);for(let n=-4;n<=4;n++)n!==2&&e.place(s(n*4.2,13.719999999999999,-26.54)).press(n%2?_(.66,.32,5,n):v(.5,t?10:18),.05,g(n%2?h.glow:h.amber,7));e.place().egg([-3,15.3,-30],[9,1.2,3.4],g(h.navy,1,.9),t?12:22,7,.6).egg([-13,15.8,-30],[4,1.2,2.6],g(h.cream,1),t?12:22,7,.6);for(let t of[1,-1])e.brick([t*20.4,9,-27],[1.6,18,1.6],.2,n);for(let t of[1,-1])e.place(s(11.6+t*1.5,0,-21.6,0,1,-.3)).brick([0,7.2,0],[.5,15,.42],.1,n);for(let t=0;t<7;t++)e.place(s(11.6,0,-21.6,0,1,-.3)).brick([0,1.4+t*1.95,.05],[2.9,.34,.5],.1,t%2?g(h.teal,0,.3):r);let u=t?26:52;e.place(s(0,8.3,-33.2)),e.net([[7.7,0],[7.65,.8],[6.6000000000000005,1.2],[6.2,.7],[6.2,0]].map(([e,t])=>Array.from({length:u},(n,r)=>{let i=r/u*Math.PI*2;return[Math.sin(i)*e,Math.cos(i)*e,t]})),n,!0,!0),e.press(v(6.3,u),.01,g(`#ffffff`,11)),e.brick([0,0,.3],[12.4,.32,.3],.08,n).brick([0,0,.3],[.32,12.4,.3],.08,n);for(let t=0;t<8;t++){let n=t/8*Math.PI*2+.39;e.egg([Math.sin(n)*7.12,Math.cos(n)*7.12,1],[.3,.3,.22],g(h.brass,6),8,5)}}(n,t),n.done()}function S(e){let t=new l(0,e),n=e?8:16,r=e?7:14,i=(e,i,a,o,s,c)=>{let l=(t,n)=>{let r=Math.sin(Math.PI*t)*Math.sin(Math.PI*Math.min(1,n*1.02));return[e[0]+(i[0]-e[0])*n+(a[0]-i[0])*t*n,e[1]+(i[1]-e[1])*n+(a[1]-i[1])*t*n,e[2]+(i[2]-e[2])*n+(a[2]-i[2])*t*n+o*r]};t.place().net(Array.from({length:r+1},(e,t)=>Array.from({length:n+1},(e,i)=>l(i/n,1-t/r))),e=>g(Math.floor(e/r*5.99)%2?s:c,1,0,1)),t.tube([e,a],.07,4,g(h.cream,2))};i([-13.9,13.2,-14.4],[-13.9,3.2,-14.4],[-24.4,3.6,-8.5],1.7,h.cream,h.coral),i([13.9,13.2,-14.4],[13.9,3.2,-14.4],[24.4,3.6,-8.5],1.7,h.cream,h.teal);let a=e=>[-13.4+26.8*e,12.9-3.4*Math.sin(Math.PI*e),-14.2];t.tube(Array.from({length:15},(e,t)=>a(t/14)),.06,4,g(h.cream,2));for(let e=0;e<13;e++){let[n,r,i]=a((e+.7)/13.4);t.place(s(n,r,i+.03,0,1,0,(e-6)*-.03)).press([[-.72,0],[.72,0],[0,-1.5]],.03,g([h.coral,h.amber,h.teal,h.cream,h.pink][e%5],10,0,1),g(h.cream,10,0,1),!0)}return t.done()}function C(r){let a=new l;for(let e of r.solids)e.look===`torch`&&(a.place(y(s(e.pos[0],0,e.pos[2],-e.turn),s(0,1.05,1.7,0,1,Math.PI/2-.02))),a.net([[.85,0],[2.6,15]].map(([e,t])=>Array.from({length:20},(n,r)=>{let i=r/20*Math.PI*2;return[Math.sin(i)*e,t,Math.cos(i)*e]})),g(`#ffffff`,0),!0));let c=a.done(),u=new o({name:`bunkship beams`,transparent:!0,depthWrite:!1,side:2,blending:2,uniforms:{...e,uTint:{value:new i(1,.82,.5)}},vertexShader:`varying vec3 vW, vN; varying float vK; void main() { vK = uv.y; vec4 q = modelMatrix * vec4(position, 1.); vW = q.xyz; vN = normal; gl_Position = projectionMatrix * viewMatrix * q; }`,fragmentShader:`#define SHADE_FRAGMENT
    ${t}
    uniform vec3 uTint; varying vec3 vW, vN; varying float vK;
    void main() { float k = vK / ${15 .toFixed(1)}, edge = pow(abs(dot(normalize(vN), normalize(cameraPosition - vW))), 1.6), near = smoothstep(2., 6., distance(vW, cameraPosition)); float a = (1. - k) * (1. - k) * edge * .17 * near * smoothstep(0., .5, vW.y); gl_FragColor = vec4(uTint * a, 1.);
      #include <colorspace_fragment>
    }`}),d=new n(c,u);return d.name=`beams`,d.renderOrder=6,{mesh:d,dispose(){c.dispose(),u.dispose()}}}export{v as a,u as c,l as d,C as i,m as l,S as n,g as o,x as r,_ as s,h as t,p as u};