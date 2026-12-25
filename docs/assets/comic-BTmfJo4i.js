import{A as e,B as t,K as n,P as r,V as i,W,X as o,Y as s,d,f,h,i as c,j,m,n as _,p,r as g,u,v,w,y}from"./scene-CqynbbQH.js";import{n as x}from"./home-DpK9GYkL.js";import{n as S,t as C}from"./moving-CRjfj7yC.js";var b=.2,T=[.94,.98,1.1],E=[1.04,1,.95];function D(e){let t=e[0]*.25+e[1]*.5+e[2]*.25,n=Math.max(0,Math.min(1,t/.5)),r=n*n*(3-2*n),i=e.map((e,t)=>e*(T[t]+(E[t]-T[t])*r)),W=Math.max(...i),o=e=>e*(2.51*e+.03)/(e*(2.43*e+.59)+.14);return i.map(e=>Math.min(1,o(e)*.6+e*(o(W)/Math.max(W,1e-4))*.4))}function O(e){let t=new v(e).toArray(),n=[...t];for(let e=0;e<60;e++){let e=D(n);for(let r=0;r<3;r++)n[r]=Math.max(5e-4,Math.min(8,n[r]*(.4+.6*Math.max(t[r],4e-4)/Math.max(e[r],1e-5))))}return new s(...n)}var k=`#15111f`,A=`#e9dfc8`,l=[A,k,`#e2402c`,`#ffc928`,`#f98a25`,`#16a3a6`,`#3b7fd6`,`#5a48b8`,`#df4f94`,`#4bab50`,`#aeb6c6`,`#453a78`,`#8f1f33`].map(O),M=`
/** Printed dots on a surface. p: place on it in metres. tone: 0 none, 1 full. The dots keep their place and their size on the
    surface. Where they get too small to be drawn cleanly they turn into their mean, so nothing flickers. */
float dots(vec2 p, float period, float tone) {
  vec2 q = mat2(.7986, .6018, -.6018, .7986) * p / period; float size = max(length(dFdx(q)), length(dFdy(q)));
  float edge = .5 - .25 * (cos(6.2832 * q.x) + cos(6.2832 * q.y)), wide = clamp(size * 1.1, .01, .5);
  return mix(smoothstep(-wide, wide, tone - edge), tone, smoothstep(.28, .6, size)) * smoothstep(.0, .06, tone);
}
/** Turns a distance in metres into a clean edge. */
float edgeOf(float d) { float w = max(fwidth(d) * .75, .002); return smoothstep(-w, w, d); }
`;async function N(n){let r=n===`low`?`-s`:``,[W,o]=await Promise.all([d(`models/world/comic-page${r}.webp`,n,!1),d(`models/world/comic-things${r}.webp`,n,!1)]),s=e=>{let t=e.image;return t.width*t.height*4*4/3};return{page:W,things:o,paper:function(){let n=new Float32Array(65536),r=new Uint8Array(65536),W=7,o=()=>(W=W*16807%0x7fffffff)/0x7fffffff;for(let e=0;e<1500;e++){let e=o()*256,t=o()*256,r=o()*6.28,i=(o()-.5)*.12,W=(o()-.45)*.5;for(let s=0;s<14+o()*26;s++)n[(Math.floor(t)&255)*256+(Math.floor(e)&255)]+=W,e+=Math.cos(r),t+=Math.sin(r),r+=i}for(let e=0;e<65536;e++)r[e]=Math.max(0,Math.min(255,128+n[e]*90+(o()-.5)*26));let s=new y(r,256,256,t);return s.wrapS=s.wrapT=i,s.magFilter=e,s.minFilter=j,s.generateMipmaps=!0,s.colorSpace=``,s.unpackAlignment=1,s.needsUpdate=!0,s}(),bytes:s(W)+s(o)+262144/3}}var P=[[`#8c97e0`,`#a9b1ea`,`#6470c9`],[`#9ad7af`,`#aee0b9`,`#6ab89b`],[`#53bfc5`,`#7dcece`,`#399bb0`],[`#faa076`,`#fdb78d`,`#de726c`],[`#85c9e4`,`#a2d4e5`,`#59aada`],[`#91c975`,`#acd58a`,`#61a373`],[`#bda6ee`,`#d0bff3`,`#8f78d6`],[`#9cccee`,`#d3e1e4`,`#71afe9`],[`#f3b56e`,`#f8c889`,`#d98b55`]],F=`varying vec3 vW; void main() { vW = (modelMatrix * vec4(position, 1.)).xyz; gl_Position = projectionMatrix * viewMatrix * vec4(vW, 1.); }`,I=`
#define SHADE_FRAGMENT
${f}
${M}
uniform sampler2D uPage, uPaper; uniform vec3 uMain[9], uSecond[9], uDeep[9], uInk, uWhite, uYellow, uTeal; uniform vec4 uDoor[4], uLeaf[4]; varying vec3 vW;
void main() {
  vec2 p = vW.xz, shift = vec2(.10, .07); vec4 t = texture2D(uPage, p / 50. + .5);
  #ifdef FINE
  float second = texture2D(uPage, (p - shift) / 50. + .5).g, hair = texture2D(uPaper, p * .42).r - .5;
  #else
  float second = t.g, hair = 0.;
  #endif
  // The panel under this place. The plate of its main ink sits a little beside the black line, as on cheap paper.
  int row = p.y < -4. ? 0 : p.y < 5. ? 1 : 2; float split = row == 0 ? 9.8 : row == 1 ? 11. : 5.4; int column = p.x < -split ? 0 : p.x < split ? 1 : 2, i = row * 3 + column;
  vec2 q = p - shift, up = row == 0 ? vec2(-23.6, -5.2) : row == 1 ? vec2(-2.8, 3.8) : vec2(6.2, 23.6), wide = column == 0 ? vec2(-23.6, -split - 1.2) : column == 1 ? vec2(1.2 - split, split - 1.2) : vec2(split + 1.2, 23.6);
  float in_ = edgeOf(min(min(q.x - wide.x, wide.y - q.x), min(q.y - up.x, up.y - q.y)));
  float far = length(p * vec2(1., .96)), out_ = max(abs(p.x), abs(p.y)) + .18 * sin(p.x * .21 + 1.) * sin(p.y * .17);
  // The lamp lights the town. Toward the edge of the page the dots get heavy.
  float night = smoothstep(21., 33., far) * .85;
  vec3 paper = uWhite * (1. + hair * .16);
  vec3 col = mix(paper, uMain[i], in_ * (.97 + hair * .10));
  float tone = t.b * in_; col = mix(col, uDeep[i], dots(p, .30, tone));
  col = mix(col, uSecond[i] * (1. - .20 * dots(p + .1, .30, tone * .8)), edgeOf((second - .5) * .24) * in_);
  col = mix(col, uDeep[i], edgeOf((t.a - .5) * .24) * in_);
  // The page ends, and other pages lie below it.
  float under = max(0., out_ - 26.6) / .62, step_ = fract(under), sheet = step(26.6, out_);
  tone = max(night, sheet * (1. - smoothstep(.0, .75, step_)) * .75); col = mix(col, uDeep[0] * .55, dots(p, .36, tone));
  float black = max(edgeOf((t.r - .5) * .24), sheet * (1. - edgeOf((step_ - .10) * .62)) * (1. - step(6., under)));

  vec3 lines = vec3(0.); float glow = 0.;
  for (int d = 0; d < 4; d++) {
    vec2 to = p - uDoor[d].xy; float width = uDoor[d].z, side = uDoor[d].w, r = length(to); if (r > width + 6.) continue;
    // Where the leaf stands when it shuts the lane: stripes when it does, arrows through the gap when it does not.
    float along = -to.x * side, across = to.y, shut = clamp(uLeaf[d].z, 0., 1.), strip = edgeOf(min(min(along - .25, width - along), .95 - abs(across)));
    float bar = edgeOf((abs(fract((along + across) * .62) - .5) - .25) * 1.5); vec3 warn = mix(uYellow, uInk, bar);
    float arrow = abs(fract((across + abs(fract(along / (width / 3.)) - .5) * 1.1) * 1.15 + .2) - .5), go = edgeOf(arrow - .30) * strip * edgeOf(.36 - abs(fract(along / (width / 3.)) - .5));
    col = mix(col, uTeal, min(1., go * 1.3) * (1. - shut)); col = mix(col, warn, strip * shut);
    // The way of its tip: a dashed quarter circle. It runs when a kick would flip it now.
    float turn = atan(-across, along), quarter = edgeOf(min(along - .3, -across - .1)), ready = uLeaf[d].w, run = turn * width * 1.1 - uTime * ready * (shut > .5 ? -5. : 5.);
    float dash = edgeOf(.055 + .11 * ready - abs(r - width)) * edgeOf(.30 - abs(fract(run) - .5)) * quarter; black = max(black * (1. - dash * ready), dash * (1. - ready)); glow = max(glow, dash * ready);
    glow = max(glow, ready * quarter * edgeOf(width - r) * (.12 + .88 * dots(p, .42, .30 + .14 * sin(uTime * 9.))));
    // The shade of the leaf: a slanted field between its foot and the shade of its upper edge.
    vec2 a = uLeaf[d].xy, w = -uKey.xz / uKey.y * 2.75; float area = a.x * w.y - a.y * w.x, s = (to.x * w.y - to.y * w.x) / area, l = (a.x * to.y - a.y * to.x) / area;
    float thin = abs(area) / length(w), field = min(min(s + .2, width - s) * abs(area) / length(w), min(l + .06, 1. - l) * abs(area));
    float shade_ = edgeOf(field) * step(.05, abs(area)); black = max(black, shade_ * (1. - dots(p, .30, .75 * smoothstep(.62, 1., l))));
  }
  col = mix(col, uInk * (1. + hair * .5), black); col = mix(col, uYellow, glow);
  // The lamp in the jail spills over its threshold.
  col += col * spotLight(vW, vec3(0., 1., 0.)) * .35;
  gl_FragColor = vec4(shadeFinish(col, vW), 1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;function L(e,t,n){let i=new h;i.setAttribute(`position`,new m(new Float32Array([-46,0,-46,-46,0,46,46,0,46,46,0,-46]),3)),i.setIndex([0,1,2,0,2,3]);let d=t.map(({spec:e})=>new o(e.pos[0],e.pos[2],e.solid.w,Math.sign(e.pos[0]))),f=t.map(()=>new o),c={...p,uPage:{value:e.page},uPaper:{value:e.paper},uMain:{value:P.map(e=>O(e[0]))},uSecond:{value:P.map(e=>O(e[1]))},uDeep:{value:P.map(e=>O(e[2]))},uInk:{value:O(k)},uWhite:{value:O(A)},uYellow:{value:l[3]},uTeal:{value:l[5]},uDoor:{value:d},uLeaf:{value:f}},j=new W({vertexShader:F,fragmentShader:I,uniforms:c,defines:n===`low`?{}:{FINE:1}}),_=new r(i,j),g=new s;return _.name=`ground`,_.frustumCulled=!1,{mesh:_,frame(){t.forEach((e,t)=>{g.setFromMatrixColumn(e.at,0),f[t].set(g.x,g.z,e.k,e.ready)})},dispose(){i.dispose(),j.dispose()}}}function R(){let e=new n(110,24,12,0,Math.PI*2,0,Math.PI*.62),t={...p,uLow:{value:O(`#f1e7cf`)},uMid:{value:O(`#93cbe4`)},uHigh:{value:O(`#4a97d2`)},uInk:{value:O(k)}},i=new W({side:1,depthWrite:!1,uniforms:t,vertexShader:`varying vec3 vD; void main() { vD = position; vec4 p = projectionMatrix * viewMatrix * vec4(position + vec3(cameraPosition.x, 0., cameraPosition.z), 1.); gl_Position = p.xyww; }`,fragmentShader:`
#define SHADE_FRAGMENT
${f}
${M}
uniform vec3 uLow, uMid, uHigh, uInk; varying vec3 vD;
void main() {
  vec3 d = normalize(vD); float up = asin(clamp(d.y, -1., 1.)), round_ = atan(d.x, -d.z); vec2 p = vec2(round_, up) * 40.;
  vec3 col = mix(uLow, uMid, dots(p, 1.15, smoothstep(.10, .50, up))); col = mix(col, uHigh, dots(p + .5, 1.15, smoothstep(.42, .95, up)));
  // Speed lines: wedges from above, wide at the top. Each has its own length and place.
  float cell = round_ * 57.2958 / 5., id = floor(cell), h = fract(sin(id * 91.7) * 437.5), k = fract(sin(id * 27.3) * 917.3), from = .36 + .55 * h, wide = (up - from) * .36 * (.3 + k); 
  float line = edgeOf((wide - abs(fract(cell) - .3 - .4 * k)) * 1.) * step(from, up); col = mix(col, uInk, line);
  gl_FragColor = vec4(shadeGrade(col), 1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`}),o=new r(e,i);return o.name=`sky`,o.frustumCulled=!1,o.renderOrder=-1,{mesh:o,dispose(){e.dispose(),i.dispose()}}}var z=`${f}
attribute vec4 aFlag; uniform vec4 uHit; varying vec3 vW, vN, vL, vLN; varying vec2 vUv2; varying vec4 vFlag; varying float vReady;
#ifdef MOVES
attribute vec4 aMove;
#endif
void main() {
  vec3 p = position, n = normal; mat4 at = modelMatrix; vReady = 0.; vL = position; vLN = normal; vUv2 = uv; vFlag = aFlag;
  #ifdef MOVES
    // The cushion breathes. After a hit it sinks in, jumps out again and trembles, and the leaf shivers on its hinge.
    at = at * instanceMatrix; float hit = exp(-aMove.z * 5.) * cos(aMove.z * 34.), side = sign(p.z);
    p.z += side * aFlag.w * (.035 * sin(uTime * 2.4 + aMove.w * 2.) - .34 * hit); p.z += hit * .05 * p.x; vReady = aMove.y;
  #endif
  vec4 q = at * vec4(p, 1.); vW = q.xyz; vN = normalize(mat3(at) * n);
  gl_Position = projectionMatrix * viewMatrix * q;
}`,B=`
#define SHADE_FRAGMENT
// Doors and borders are flat and bright. Close to the eye one would fill a quarter of the picture.
#define SHADE_NEAR 3., 4.4
${f}
${M}
uniform sampler2D uThings; uniform vec3 uInks[13], uInk; varying vec3 vW, vN, vL, vLN; varying vec2 vUv2; varying vec4 vFlag; varying float vReady;
void main() {
  shadeSee(vW);
  vec3 n = normalize(vN), view = normalize(cameraPosition - vW); if (!gl_FrontFacing) n = -n;
  vec3 a = abs(vLN); vec2 flat_ = a.y > max(a.x, a.z) ? vL.xz : a.x > a.z ? vL.zy : vL.xy; float key = dot(n, uKey), far = step(20., length(vW.xz)), period = mix(.17, .55, far); vec3 col;
  if (vFlag.x < .25) {
    vec4 t = texture2D(uThings, vUv2); vec3 main_ = uInks[int(vFlag.y * 15. + .5)], second = uInks[int(vFlag.z * 15. + .5)]; float reach = far > .5 ? .4 : .1;
    vec3 deep = main_ * vec3(.50, .36, .55); col = mix(main_, deep, dots(flat_, period, t.b)); col = mix(col, second, edgeOf((t.g - .5) * reach)); col = mix(col, deep, edgeOf((t.a - .5) * reach));
    // The side in the light is flat color. Then come dots, and then black. Pages far away, bare paper and the cushions of the doors stay readable.
    float tone = (1. - smoothstep(-.25, .42, key)) * (1. - step(vFlag.y, .07) * step(.06, vFlag.y)); col = mix(col, uInk, dots(flat_ + .05, period, tone * mix(.94, .26, max(max(far, step(.001, vFlag.w)), 1. - step(.03, vFlag.y))))); col = mix(col, uInk, edgeOf((t.r - .5) * reach));
    col *= 1. + vReady * (.25 + .20 * sin(uTime * 9.));
  } else if (vFlag.x < .75) {
    // Wet ink: black, with one hard bright spot from the lamp and the color of the sky on its edges.
    float shine = dot(n, normalize(uKey + view)), rim = 1. - max(dot(n, view), 0.); col = uInk + vec3(.020, .018, .045) * smoothstep(.3, .9, n.y * .6 + key * .5);
    col += vec3(.75, .80, .95) * edgeOf((shine - .955) * .3) * .8 + vec3(.13, .10, .30) * smoothstep(.62, .95, rim) * (.4 + .6 * step(0., key));
    col = mix(col, vec3(1.7, 1.6, 1.25), vReady * (.78 + .22 * sin(uTime * 9.)));
  } else {
    vec3 r = reflect(-view, n); col = mix(uInk, uInks[10], edgeOf((r.y + .15) * .3)); col = mix(col, vec3(1.35), edgeOf((dot(r, uKey) - .86) * .3)); col = mix(col, uInk, dots(flat_, period * .7, (1. - smoothstep(-.4, .2, key)) * .8));
  }
  float night = smoothstep(22., 60., length(vW.xz)) * .55; col = mix(col, uInks[7] * .45, dots(flat_, period, night) * far);
  gl_FragColor = vec4(shadeFinish(col + col * spotLight(vW, n) * .3, vW), 1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`,V=Array.from({length:13},(e,t)=>({a:(t+.5)/13*Math.PI*2,r:33+t*7%3*2.4,k:.82+t*5%4*.09,lean:(t*11%5-2)*.045}));function H(e,t,n,i){let s=new w,d=[],f=[],h=e=>(d.push(e),e),j=(t,n,r)=>t.push({geometry:e.geometry(n),at:r}),m=0;for(let e of n.solids)j(f,e.look===`panel-border`&&e.shape.kind===`box`?`border${e.shape.w}`:e.look===`bubble`?`bubble${m++%2}`:e.look,c(e.pos[0],0,e.pos[2],e.turn+Math.PI));for(let e of i)j(f,`hinge`,c(e.spec.pos[0],0,e.spec.pos[2]));let _=n.jail.pos;j(f,`halo`,c(_[0],0,_[2]-4.6));for(let e of[-11,11])j(f,`staple`,c(-26.2,0,e,Math.PI,1.3));let u={...p,uThings:{value:t.things},uInks:{value:l},uInk:{value:O(k)},uHit:{value:new o(0,0,0,9)}},v=h(new W({vertexShader:z,fragmentShader:B,uniforms:u,side:2})),y=h(new W({vertexShader:z,fragmentShader:B,uniforms:u,side:2,defines:{MOVES:1}})),x=(e,t)=>{let n=new r(h(g(t)),v);n.name=e,s.add(n)};x(`things`,f),x(`desk`,[[`bottle`,27,-45,.5,1],[`pencil`,-31,-43,.3,1],[`pencil`,46,22,1.2,.9],[`bottle`,-44,30,2.4,.9]].map(([t,n,r,i,W])=>({geometry:e.geometry(t),at:c(n,-.3,r,i+Math.PI,W)})));for(let t=0;t<4;t++)x(`pages`,V.flatMap((n,r)=>Math.floor(n.a/(Math.PI/2))===t?[{geometry:e.geometry(`sheet${r%4}`),at:c(Math.sin(n.a)*n.r,-.3,-Math.cos(n.a)*n.r,n.a+Math.PI+n.lean*3,n.k)}]:[]));let C=[...new Set(i.map(e=>e.spec.solid.w))].map(t=>{let n=S(i.filter(e=>e.spec.solid.w===t),e.geometry(`door${Math.round(t*10)}`),y);return n.mesh.name=`doors`,s.add(n.mesh),d.push(n.mesh),n});return{root:s,frame(e){for(let e of C)e.update()},dispose(){for(let e of d)e.dispose()}}}var U=[Math.sin(.86)*Math.cos(.6),Math.sin(.6),Math.cos(.86)*Math.cos(.6)],a=async({tier:e,spec:t,rest:n})=>{let r=new w,i=[],W=e=>(i.push(e),e),o=()=>{for(let e of i)e.dispose()},s=Promise.all([_(e),u(`models/world/comic`).then(W),N(e).then(e=>(i.push(e.page,e.things,e.paper),e))]);s.catch(()=>{});try{await n(.1);let[i,d,f]=await s;await n(.4);let h=C(t),c=W(x(i,t,.14));await n(.6);let j=W(H(d,f,t,h.things));await n(.8);let m=W(L(f,h.things,e)),_=W(R());return r.add(_.mesh,m.mesh,j.root,c.root),{root:r,bytes:f.bytes+i.bytes,glow:.02,light(){p.uKey.value.set(...U),p.uKeyColor.value.setRGB(1.2,1.1,.95),p.uFillUp.value.setRGB(.5,.5,.62),p.uFillDown.value.setRGB(.3,.22,.26),p.uFront.value.setRGB(.5,.45,.45),p.uRimColor.value.setRGB(1.5,1.35,1.1),p.uHazeColor.value.setRGB(.62,.74,.8),p.uHazeKey.value.setRGB(.8,.78,.7),p.uHaze.value.set(.016,27,.5),p.uSkyLow.value.setRGB(.85,.8,.68),p.uSkyHigh.value.setRGB(.3,.5,.75),p.uGrade.value.set(1,1,b,1),p.uShadeInk.value.set(.006,.004,.012,1)},frame(e,t,n,r,i){h.frame(e,t,n),c.frame(e,t,n,i),j.frame(n),m.frame()},setTier(){},dispose:o}}catch(e){throw await s.catch(()=>{}),o(),e}};export{a as createWorld};