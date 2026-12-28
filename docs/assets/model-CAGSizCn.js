import{B as e,R as t,St as n,Wt as r,Xt as i,xt as a,zt as o}from"./scene-0nP_afjM.js";import{r as s,t as c}from"./shape-9HDSyhhr.js";var l=`
float softBox(vec2 p, vec2 size, float soft) { vec2 d = 1. - smoothstep(size - soft, size + soft, abs(p)); return d.x * d.y; }
float turnTo_(float a, float b) { float d = a - b; return atan(sin(d), cos(d)); }
vec3 roomAt(vec3 d, float blur) {
  float flat_ = max(length(d.xz), .16), h = d.y / flat_, a = atan(d.x, -d.z), s = .05 + blur * .18;
  // Dark green walls below, a warm ceiling, and light that falls off away from the fire.
  vec3 c = mix(vec3(.105, .135, .085), vec3(.20, .13, .075), smoothstep(.1, 1.3, h)); c *= .62 + 1.05 * exp((cos(a + 2.0) - 1.) * 1.5) + .35 * exp((cos(a - 1.1) - 1.) * 2.);
  // Panels of the wall, and the golden rail.
  float panel = softBox(vec2(fract(a * 2.546) - .5, h - .34), vec2(.36, .2), s * .8); c *= 1. + .28 * panel; c = mix(c, vec3(.62, .40, .14), softBox(vec2(0., h - .60), vec2(9., .014), s * .35) * .55);
  // The fire, in its white frame.
  vec2 f = vec2(turnTo_(a, -2.0), h - .10); c = mix(c, vec3(.80, .70, .56), softBox(f, vec2(.42, .34), s) * .8); c = mix(c, vec3(.16, .05, .02), softBox(f + vec2(0., .06), vec2(.27, .23), s)); c += vec3(2.6, 1.05, .26) * exp(-dot(f * vec2(5., 6.) + vec2(0., .75), f * vec2(5., 6.) + vec2(0., .75)));
  // Two windows with the blue night, and snow on the sill.
  for (int i = 0; i < 2; i++) { vec2 w = vec2(turnTo_(a, i == 0 ? 1.45 : -.86), h - .42); float glass = softBox(w, vec2(.25, .30), s * .8) * smoothstep(s * .08, .02 + s * .8, abs(w.x)) * smoothstep(s * .08, .02 + s * .8, abs(w.y - .04)); c = mix(c, vec3(.60, .50, .36), softBox(w, vec2(.32, .37), s * .7) * .7); c = mix(c, mix(vec3(.34, .50, .86), vec3(.08, .17, .46), smoothstep(-.28, .3, w.y)), glass); }
  // An armchair and a shelf as soft masses, and the table that the globe stands on.
  c = mix(c, vec3(.36, .10, .075), softBox(vec2(turnTo_(a, 2.35), h - .06), vec2(.34, .22), s * 1.2) * .8); c = mix(c, vec3(.17, .09, .045), softBox(vec2(turnTo_(a, .72), h - .22), vec2(.16, .34), s) * .8);
  c = mix(c, vec3(.27, .145, .07), 1. - smoothstep(-.02 - s, .05 + s, h));
  // Lights on a string along the wall, large and round because they are far out of focus.
  float t = a * 5.093, y = .80 - .13 * abs(sin(a * 2.546)), k = floor(t), dot_ = length(vec2((fract(t) - .5) / 5.093, (h - y) * .8)), on = .65 + .35 * sin(uTime * 1.3 + k * 2.4); vec3 tint = mod(k, 3.) < .5 ? vec3(1.9, 1.15, .38) : mod(k, 3.) < 1.5 ? vec3(1.5, .42, .30) : vec3(.55, 1.25, .55);
  c += tint * on * (1. - smoothstep(.040, .056 + blur * .12, dot_)) * (.55 + .5 * smoothstep(.022, .046, dot_)) * (1. - blur * .6);
  return c;
}`,u=`
vec3 glassAt(vec3 d) {
  float a = atan(d.x, -d.z), up = asin(clamp(d.y, -1., 1.)); vec3 c = vec3(0.);
  for (int i = 0; i < 3; i++) { float at = i == 0 ? -.62 : i == 1 ? .78 : 2.7, wide = i == 1 ? .055 : .10, x = turnTo_(a, at) * cos(up) + .42 * up * up - .10 * up; float band = (1. - smoothstep(wide * .75, wide, abs(x))) * smoothstep(.10, .30, up) * (1. - smoothstep(.75, 1.05, up)); c += vec3(.34, .40, .46) * band * (.35 + .65 * smoothstep(-wide, wide, x)); }
  float ring = exp(-pow((up - .115 - .02 * sin(a * 3.)) / .012, 2.)) * .22 + exp(-pow(up / .10, 2.)) * .16; return c * .55 + vec3(.62, .60, .50) * ring;
}`;function d(){let i=new r(120,32,16),a=new o({name:`living room`,side:1,depthWrite:!1,uniforms:{...e},vertexShader:`varying vec3 vP; void main() { vP = position; vec4 p = projectionMatrix * vec4(mat3(viewMatrix) * position, 1.); gl_Position = p.xyww; }`,fragmentShader:`#define SHADE_FRAGMENT
    ${t}
    ${l}
    ${u}
    varying vec3 vP;
    void main() { vec3 d = normalize(vP); gl_FragColor = vec4(shadeGrade(roomAt(d, 0.) + glassAt(d)), 1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`}),s=new n(i,a);return s.name=`sky`,s.frustumCulled=!1,s.renderOrder=-1,{mesh:s,dispose(){i.dispose(),a.dispose()}}}var f=`
vec3 wrapAt(vec3 base, vec2 m, float kind, float w) {
  vec3 pale = mix(base, vec3(.93, .90, .80), .88); if (kind < .5) return base;
  if (kind < 1.5) { float s = abs(fract((m.x + m.y) * 1.5) - .5); return mix(base, pale, 1. - smoothstep(.12 - w, .12 + w, s)); }
  if (kind < 2.5) { vec2 q = m * 2.2; q.x += step(1., mod(q.y, 2.)) * .5; return mix(base, pale, 1. - smoothstep(.24 - w * 1.6, .24 + w * 1.6, length(fract(q) - .5))); }
  if (kind < 3.5) { vec2 q = m * 1.7; q.x += step(1., mod(q.y, 2.)) * .5; q = fract(q) - .5; float a = atan(q.x, q.y), r = length(q), k = .5 + .5 * cos(a * 5.); return mix(base, vec3(.95, .74, .26), 1. - smoothstep(-w * 1.6, w * 1.6, r - mix(.13, .31, k * k))); }
  vec2 q = abs(fract(m * 1.35) - .5); float a = smoothstep(.25 - w, .25 + w, q.x), b = smoothstep(.25 - w, .25 + w, q.y); return mix(base, pale, (a + b) * .42);
}`,p=`
attribute vec2 aMeter, aKind; attribute vec4 aTint; uniform vec4 uSwing[SWINGS]; varying vec3 vW, vN; varying vec2 vM, vKind; varying vec4 vTint;
void main() {
  vW = position; vN = normal; vM = aMeter; vTint = aTint; vKind = aKind;
  // uSwing: see createSwing in ../mosaic/stuff.ts. A drum gets flat and wide, and springs back.
  if (abs(aKind.x - 6.) < .5 && aKind.y > .5) { vec4 s = uSwing[int(aKind.y) - 1]; vW.y *= 1. - .3 * s.z; vW.xz = s.xy + (vW.xz - s.xy) * (1. + .16 * s.z); }
  gl_Position = projectionMatrix * viewMatrix * vec4(vW, 1.); }`,m=`
float hash1(vec2 p) { vec3 q = fract(p.xyx * vec3(.1031, .1030, .0973)); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
float glitter(vec2 m, vec3 v, float far) { vec2 i = floor(m), f = fract(m) - .5; float h = hash1(i), seen = fract(h * 31. + dot(v, vec3(3.1, 5.3, 4.1)) * 2.2); return smoothstep(.965, 1., seen) * (1. - smoothstep(.10, .34, length(f + vec2(h - .5, fract(h * 7.) - .5) * .4))) * (1. - far); }`,h=`
#define SHADE_FRAGMENT
${t}
${l}
${f}
${m}
uniform sampler2D uGrain; varying vec3 vW, vN; varying vec2 vM, vKind; varying vec4 vTint;
void main() {
  shadeSee(vW);
  vec3 n = normalize(vN), v = normalize(cameraPosition - vW), albedo = vTint.rgb, extra = vec3(0.); if (dot(n, v) < 0.) n = -n; float is = vKind.x, gloss = .5, tight = 40., open = vTint.a;
  vec3 a = abs(n); vec2 m = (a.y > a.x && a.y > a.z ? vW.xz : a.x > a.z ? vW.zy : vW.xy) / 1.9; vec4 g = texture2D(uGrain, m); float far = smoothstep(.25, 1.1, length(fwidth(m)) * 130.), edge = 1. - max(dot(n, v), 0.); edge *= edge; edge *= edge;
  float snow = 0.;
  if (is < .5) {
    // Resin: strokes of the brush, thinner paint on the edges, and a glaze over it.
    albedo *= .84 + .30 * g.g; n = normalize(n + (g.rgb - .5) * .10 * (1. - far)); extra = roomAt(reflect(-v, n), .8) * (.05 + .45 * edge); if (vKind.y < .5) snow = smoothstep(.52, .70, n.y + (g.r - .5) * .35);
  } else if (is < 1.5) snow = 1.;
  else if (is < 2.5) { albedo *= .30; vec3 r = reflect(-v, normalize(n + (g.rgb - .5) * .16)); extra = vTint.rgb * (roomAt(r, .7) * 1.5 + uKeyColor * .5 * smoothstep(.1, .95, dot(r, uKey)) + uFillUp * .35) * (.78 + .4 * g.g); gloss = 1.2; tight = 26.; }
  else if (is < 3.5) { float on = vKind.y < -.5 ? 1. : .62 + .38 * sin(uTime * 1.7 + vKind.y * 2.4); albedo *= .4; extra = vTint.rgb * (vKind.y < -.5 ? 1.5 : 2.6) * on; }
  else if (is < 4.5) {
    // Needles: rows of strokes that run out from the middle of the branch, lighter at the tips, and snow along its back.
    float across = abs(vM.x), row = fract((vM.y * 1.1 + across * .9) * 4.2 + g.g * .5), fine = mix(row, .5, far * .8); albedo *= .50 + .85 * fine * (.55 + .6 * across); albedo += vec3(.05, .07, .01) * smoothstep(.6, 1., across); n = normalize(n + vec3(0., (fine - .5) * .7, 0.) + (g.rgb - .5) * .3); gloss = .18; tight = 12.;
    snow = vKind.y > .5 ? 0. : smoothstep(.30, .62, n.y * .55 + g.r * .55 + (across - .55) * .35) * .92;
    // Below a branch it is dark, and the lights of the tree shine through.
    float under = (1. - smoothstep(-.4, .05, vN.y * sign(dot(vN, v)))) * (vKind.y > .5 ? 0. : 1.); albedo *= mix(vec3(1.), vec3(.30, .62, .42), under); extra += vec3(.10, .055, .012) * under * smoothstep(.55, 1., fine);
  } else if (is < 5.5) { vec3 r = reflect(-v, n); albedo *= .35; extra = vTint.rgb * roomAt(r, .12) * 1.4 + roomAt(r, .25) * (.12 + .8 * edge) + vTint.rgb * uKeyColor * .22; gloss = 3.; tight = 160.; }
  else if (is < 6.5) { albedo *= .9 + .18 * g.g; extra = roomAt(reflect(-v, n), .7) * (.05 + .5 * edge); }
  else { float w = clamp(length(fwidth(vM)) * 1.6, .004, .3); albedo = mix(wrapAt(vTint.rgb, vM, vKind.y, w), vTint.rgb, smoothstep(.2, .3, w)) * (.92 + .14 * g.g); n = normalize(n + (g.rgb - .5) * .08); gloss = .7; tight = 22.; extra = roomAt(reflect(-v, n), .7) * (.03 + .4 * edge); }
  if (snow > 0.) { vec3 white = vec3(.80, .85, .93) * (.90 + .16 * g.b); albedo = mix(albedo, white, snow); extra = mix(extra, uKeyColor * 3. * glitter(m * 90., v, far) + vec3(.03, .05, .09), snow); gloss = mix(gloss, .10, snow); tight = mix(tight, 8., snow); n = normalize(mix(n, n + (g.rgb - .5) * .25, snow)); }
  vec3 halfway = normalize(uKey + v), col = (albedo * shadeLight(vW, n) + extra + gloss * uKeyColor * pow(max(dot(n, halfway), 0.), tight) * .34) * open;
  gl_FragColor = vec4(shadeFinish(col, vW), 1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`,g=(t,n)=>new o({defines:{SWINGS:Math.max(1,n.length)},name:`painted resin`,vertexShader:p,fragmentShader:h,side:2,uniforms:{...e,uGrain:{value:t},uSwing:{value:n.length?n.map(e=>new i(e.pos[0],e.pos[2],0,e.h)):[new i(0,0,0,1)]}}}),_={w:1.76,h:1.36,lid:.36,over:.13},v={box:0,lid:1,legL:2,legR:3,footL:4,footR:5,armL:6,armR:7,handL:8,handR:9,eyeL:10,eyeR:11,browL:12,browR:13,spring:14,ball:15,tie:16},y=[{paper:s(`#d01f3a`),pattern:1,ribbon:s(`#f4bd3c`)},{paper:s(`#2450c4`),pattern:3,ribbon:s(`#f3e7cc`)},{paper:s(`#7b35b0`),pattern:2,ribbon:s(`#9fdc4a`)},{paper:s(`#bd8850`),pattern:0,ribbon:s(`#dcc190`)}],b=[1,1,1],x=(e,t,n=b)=>({is:e,dye:n,extra:t}),S=(e,t,n,r=0,i=0,o=0)=>new a().makeRotationY(r).multiply(new a().makeRotationX(i)).multiply(new a().makeRotationZ(o)).setPosition(e,t,n);function C(e,t){let{w:n,h:r,lid:i,over:a}=_,o=n+a;e.place(S(0,r/2,0)).block(n,r,n,.05,x(0,0)),e.place(S(0,r+.004,0),!1).surface(1,1,(e,t)=>({p:[(e-.5)*(n-.12),0,(t-.5)*(n-.12)],m:[e,t]}),x(7,0),[0,-1,0]);for(let[t,i]of[[.3,n+.03],[n+.03,.3]])e.place(S(0,r/2,0)).block(t,r*.998,i,.012,x(1,0));e.place(S(0,i/2-.04,0),!1).block(o,i,o,.055,x(0,1));for(let[t,n]of[[.3,o+.03],[o+.03,.3]])e.block(t,i+.03,n,.014,x(1,1));let s=i-.03,c=(n,r,i,a,o)=>e.place(S(0,s,0,n,0,o),!1).surface(t?14:9,t?4:2,(e,t)=>{let n=e*6.283,o=r/2*(1-Math.cos(n)),s=Math.sin(n/2),c=(t-.5)*2;return{p:[o,i*Math.sin(n)*(.75+.25*s)+.1+.05*c*c*s,c*a*(.32+.68*s)],m:[e*r*2,c]}},x(1,1),[r*.5,.1,0]);c(.5,.98,.36,.26,.38),c(.5+Math.PI,.98,.36,.26,.38),c(-.9,.62,.26,.2,.75),c(-.9+Math.PI,.62,.26,.2,.75),e.place(S(0,s+.15,0),!1).lathe([[0,-.16],[.17,-.12],[.21,.02],[.15,.15],[0,.18]],t?12:8,x(1,1));for(let n of[1,-1])e.place(S(0,s,0,1.9+(n>0?0:2.6)),!1).surface(2,t?6:4,(e,t)=>({p:[(e-.5)*.24,.07+.09*Math.sin(t*7)*(1-t*.4),.08+t*.78-(Math.abs(e-.5)<.1&&t>.95?.13:0)],m:[t,(e-.5)*2]}),x(1,1),[0,-1,0])}var w=(e,t,n,r,i=1,a=1,o=1)=>{let s=Math.ceil(n*.6);return e.surface(n,s,(e,n)=>{let r=e*6.283,s=(n-.5)*Math.PI;return{p:[Math.cos(r)*Math.cos(s)*t*i,Math.sin(s)*t*a,Math.sin(r)*Math.cos(s)*t*o],m:[e,n]}},r)};function T(e,t){let n=t?12:8,r=new a,i=t?9:6,o=e=>Array.from({length:i+1},(t,n)=>[e,-n/i]);for(let i of[0,1]){e.place(r,!1).lathe(o(.13),n,x(2,v.legL+i),(e,t)=>[e,t]).lathe(o(.105),n,x(2,v.armL+i),(e,t)=>[e,t]);let a=x(3,v.footL+i),c=[[0,.04,-.2],[0,0,-.05],[0,-.01,.16],[0,0,.36],[0,.07,.53],[0,.22,.61],[0,.35,.55],[0,.38,.46]],l=[.09,.17,.175,.16,.12,.085,.055,.03];e.tube(c,e=>l[Math.round(e*7)],n,a).place(r,!1).lathe([[.15,.05],[.165,.26]],n,a).lathe([[.2,.2],[.225,.26],[.21,.35],[.12,.36]],n,x(4,v.footL+i,[.92,.9,.84])),e.place(S(0,.4,.42),!1),w(e,.075,t?9:6,x(10,v.footL+i));let u=x(4,v.handL+i,s(`#2e8a4e`)),d=i?-1:1;e.place(S(0,-.16,.02),!1),w(e,.19,t?12:8,u,1,1.12,.78),e.place(S(-d*.16,-.1,.05,0,0,d*.7),!1),w(e,.085,t?8:6,u,1,1.4,1),e.place(r,!1).lathe([[.12,-.05],[.155,-.03],[.155,.08],[.09,.1]],n,x(4,v.handL+i,[.92,.9,.84])),e.place(r,!1),w(e,.31,t?20:13,x(5,v.eyeL+i),1,1.08,.62),e.place(r,!1).block(.5,.13,.14,.045,x(6,v.browL+i,s(`#3a1a14`)))}}function E(e){let t=new c;C(t,e),T(t,e);let n=5*(e?12:8);return t.place(new a,!1).tube(Array.from({length:n+1},(e,t)=>{let r=t/n*5*6.283;return[Math.cos(r)*.3,t/n,Math.sin(r)*.3]}),.05,e?6:4,x(8,v.spring)),t.place(new a,!1),w(t,.46,e?18:12,x(9,v.ball)),t.done()}function D(e){let t=new c;return C(t,e),t.done()}function O(e){let t=new c;C(t,e),T(t,e);let{w:n,lid:r,over:i}=_,o=s(`#1f8a4c`),l=new a;t.place(l,!1).surface(e?10:6,e?8:5,(e,t)=>{let n=(e-.5)*2;return{p:[n*(.8+.42*t),-t*1.4-.1*n*n*t,-.06-.2*t-.09*Math.sin(n*7)*t+.16*n*n*(1-t)],m:[n,t]}},x(11,v.spring,o),[0,-.8,4]),k(t,new a().makeRotationY(Math.PI).setPosition(0,-.86,-.36),.36,x(10,v.spring)),k(t,new a().setPosition(0,r*.42,(n+i)/2+.05),.33,x(10,v.lid)),t.place(l,!1).block(1,.86,1,.05,x(0,v.ball)).block(.2,.88,1.03,.01,x(1,v.ball)).block(1.03,.88,.2,.01,x(1,v.ball));for(let e of[0,Math.PI])t.place(S(0,.43,0,e+.5,0,.4),!1).surface(8,1,(e,t)=>{let n=e*6.283;return{p:[.32*(1-Math.cos(n)),.22*Math.sin(n),(t-.5)*.26],m:[e,(t-.5)*2]}},x(1,v.ball),[.3,0,0]);for(let n=0;n<4;n++){t.place(l,!1).surface(e?40:26,1,(e,t)=>{let n=e*6.283*2.5;return{p:[Math.cos(n)*.56,.35+e*.75+(t-.5)*.15,Math.sin(n)*.56],m:[e*6,(t-.5)*2]}},x(1,v.tie+n),[0,.7,0]);for(let e of[.25,Math.PI-.25])t.place(S(0,.95,.6,0,0,e),!1).surface(6,2,(e,t)=>({p:[.04+.42*e,(t-.5)*(.08+.36*Math.max(0,e)**.8-.1*e*e*e),.16*Math.sin(Math.PI*Math.min(1,e*1.15))*(.35+.65*Math.abs(t*2-1))],m:[e,(t-.5)*2]}),x(1,v.tie+n),[.2,0,-1]);t.place(S(0,.95,.66,0,0,0),!1).surface(2,2,(e,t)=>({p:[(e-.5)*.16,(t-.5)*.22,.09*Math.sin(Math.PI*e)],m:[e,(t-.5)*2]}),x(1,v.tie+n),[0,0,-1])}return t.done()}function k(e,t,n,r){e.place(t,!1).surface(10,1,(e,t)=>{let r=e*Math.PI*2+Math.PI/2,i=Math.round(e*10)%2?.48:1;return{p:[Math.cos(r)*n*i*t,Math.sin(r)*n*i*t,(1-t)*n*.3],m:[e,t]}},r,[0,0,-n])}var A=()=>({uBone:{value:Array.from({length:20},()=>new a)},uBend:{value:Array.from({length:4},()=>new i)},uPaper:{value:y.map(e=>new i(e.paper[0],e.paper[1],e.paper[2],e.pattern))},uRibbon:{value:y.map(e=>new i(e.ribbon[0],e.ribbon[1],e.ribbon[2],1))},uLook:{value:new i},uMouth:{value:new i(.3,-.5,0,0)},uGaze:{value:new i(0,0,.45,0)},uLids:{value:new i(.2,.2,.3,0)},uBad:{value:new i},uGrain:{value:null}}),j=(n,r)=>new o({name:`present ${r}`,side:2,uniforms:{...e,...n},vertexShader:(e=>`
${t}
attribute vec2 aMeter, aKind; attribute vec4 aTint; varying vec3 vW, vN, vL; varying vec2 vM; varying vec4 vTint; varying vec3 vKind;
${e?`attribute vec4 iAt, iPose, iLid;`:`uniform mat4 uBone[20]; uniform vec4 uBend[4]; uniform vec4 uLook;`}
void main() {
  vec3 p = position, n = normal; int bone = int(aKind.y + .5); vL = p; vM = aMeter; vTint = aTint;
  ${e?`
  // iAt: place and turn. iPose: how high he is squashed, lean to the side and forward, size. iLid: up, tilt forward and to the side, the look.
  if (bone == 1) { float a = iLid.y, b = iLid.z; mat3 tip = mat3(1., 0., 0., 0., cos(a), sin(a), 0., -sin(a), cos(a)) * mat3(cos(b), sin(b), 0., -sin(b), cos(b), 0., 0., 0., 1.); p.z += ${(_.w/2).toFixed(3)}; p = tip * p; p.z -= ${(_.w/2).toFixed(3)}; n = tip * n; p.y += ${_.h.toFixed(3)} + iLid.x; }
  float wide = 1. / sqrt(max(iPose.x, .2)); p *= vec3(wide, iPose.x, wide); { float a = iPose.y, b = iPose.z; mat3 lean = mat3(cos(a), sin(a), 0., -sin(a), cos(a), 0., 0., 0., 1.) * mat3(1., 0., 0., 0., cos(b), sin(b), 0., -sin(b), cos(b)); p = lean * p; n = lean * n; }
  { float a = iAt.w; mat3 turn = mat3(cos(a), 0., -sin(a), 0., 1., 0., sin(a), 0., cos(a)); p = turn * p * iPose.w + iAt.xyz; n = turn * n; } vKind = vec3(aKind, iLid.w);
  `:`
  vKind = vec3(aKind, uLook.x);
  if (bone == ${v.legL} || bone == ${v.legR} || bone == ${v.armL} || bone == ${v.armR}) { vec4 bend = uBend[bone < 4 ? bone - 2 : bone - 4]; float k = -p.y, s = sin(k * 3.1416); mat4 m = uBone[bone]; vec3 way = (m * vec4(p, 1.)).xyz + bend.xyz * s; p = way; n = mat3(m) * n; }
  else { mat4 m = uBone[bone]; p = (m * vec4(p, 1.)).xyz; vec3 l = vec3(dot(m[0].xyz, m[0].xyz), dot(m[1].xyz, m[1].xyz), dot(m[2].xyz, m[2].xyz)); n = mat3(m) * (n / max(l, vec3(1e-5))); }
  `}
  vec4 w = modelMatrix * vec4(p, 1.); vW = w.xyz; vN = mat3(modelMatrix) * n; gl_Position = projectionMatrix * viewMatrix * w;
}`)(r===`boxes`),fragmentShader:((e,n)=>`
#define SHADE_FRAGMENT
${t}
${l}
${f}
uniform vec4 uPaper[4], uRibbon[4]; uniform sampler2D uGrain; varying vec3 vW, vN, vL; varying vec2 vM; varying vec4 vTint; varying vec3 vKind;
${e?``:`uniform vec4 uLook, uMouth, uGaze, uLids, uBad;`}
void main() {
  ${n?``:`shadeNear(vW);`}
  vec3 n = normalize(vN), v = normalize(cameraPosition - vW), extra = vec3(0.); if (dot(n, v) < 0.) n = -n; float is = vKind.x, open = vTint.a, gloss = .5, tight = 26.; int which = int(vKind.z + .5); int bone = int(vKind.y + .5);
  vec4 g = texture2D(uGrain, vM * .42 + vKind.y * .17), fine = texture2D(uGrain, vM * 1.7); vec3 albedo = vTint.rgb; float edge = 1. - max(dot(n, v), 0.); edge *= edge; edge *= edge; bool shiny = true;
  if (is < .5) {
    // Paper: soft creases that catch the light, and a sharp fold along the edges.
    float w = clamp(length(fwidth(vM)) * 1.6, .004, .3); vec4 paper = uPaper[which]; albedo = mix(wrapAt(paper.rgb, vM * 1.15, paper.w, w), paper.rgb, smoothstep(.2, .3, w)); ${e?``:`if (bone == 0 && vL.z > .85) albedo = mix(albedo, paper.rgb, uLook.y * (1. - smoothstep(.70, .80, length((vL.xy - vec2(0., .74)) / vec2(1.12, .92)))));`} albedo *= (.90 + .16 * fine.g); if (which == 3) { albedo *= .84 + .3 * g.g; albedo *= 1. - .16 * step(.5, fract(vM.x * 16.)) * (1. - smoothstep(.02, .06, w)); shiny = false; gloss = .08; } n = normalize(n + (g.rgb - .5) * .34 + (fine.rgb - .5) * .10);
  } else if (is < 1.5) {
    // Satin: threads across the ribbon, the shine lies in bands.
    albedo = uRibbon[which].rgb * (.86 + .14 * fine.r); float side = abs(vM.y); if (bone == 1 && side <= 1.02) albedo *= 1. - .22 * smoothstep(.72, .80, side) * (1. - smoothstep(.86, .92, side)); n = normalize(n + (g.rgb - .5) * .22); extra = uRibbon[which].rgb * uKeyColor * .26 * pow(max(1. - abs(dot(normalize(uKey + v), n) - .72) * 2.2, 0.), 2.); gloss = .8; tight = 14.;
  }
  ${e?`else { albedo = vec3(.05, .028, .03); gloss = 0.; edge = 0.; shiny = false; }`:`
  else if (is < 2.5) { float w = clamp(fwidth(vM.y) * 6.5, .01, .4), s = abs(fract(vM.y * ${n?`5.`:`6.5`}) - .5) * 2.; albedo = mix(vec3(.80, .045, .075), vec3(.93, .90, .84), smoothstep(.5 - w, .5 + w, s)) * (.86 + .26 * fine.g); gloss = .06; shiny = false; }
  else if (is < 3.5) { albedo = vec3(.060, .30, .13) * (.8 + .4 * g.g); gloss = .65; tight = 34.; }
  else if (is < 4.5) { albedo *= .80 + .4 * fine.g; gloss = .05; shiny = false; }
  else if (is < 5.5) {
    // Glazed beads. The lid is of paper, too.
    vec3 q = vec3(vL.x / .31, vL.y / .335, vL.z / .192); bool left = bone == ${v.eyeL}; float lid = left ? uLids.x : uLids.y, slant = (left ? 1. : -1.) * uLids.z, cut = 1. - 2. * lid + slant * q.x, px = fwidth(q.y) + .01, shut = smoothstep(cut - px, cut + px, q.y) * step(-.2, q.z);
    vec2 c = q.xy - uGaze.xy * .46; float r = length(c), pupil = uGaze.z; albedo = vec3(.93, .91, .86);
    if (uLook.z > .5) { float a = atan(c.y, c.x), s = fract(r * 2.1 - a / 6.283 - uLook.w * (left ? 1.3 : -1.3)); albedo = mix(albedo, vec3(.10, .06, .10), smoothstep(.42 - px, .42 + px, abs(s - .5) * 2.) * step(r, .92)); }
    else { albedo = mix(albedo, vec3(.10, .22, .09), 1. - smoothstep(pupil + .16 - px, pupil + .16 + px, r)); albedo = mix(albedo, vec3(.018, .014, .02), 1. - smoothstep(pupil - px, pupil + px, r)); extra += vec3(1.1) * (1. - smoothstep(.10, .10 + px, length(c - vec2(-.14, .18)))) * (1. - shut); }
    vec4 paper = uPaper[which]; albedo = mix(albedo, paper.rgb * .78, shut); albedo *= 1. - .45 * (1. - smoothstep(0., .16, abs(q.y - cut))) * (1. - shut) * step(q.y, cut) * step(.02, lid); gloss = mix(2.4, .5, shut); tight = mix(150., 26., shut);
  }
  else if (is < 6.5) { albedo *= .8 + .5 * fine.g; gloss = .1; shiny = false; }
  else if (is < 7.5) { albedo = vec3(.05, .028, .03) + uLids.w * vec3(1.6, 1.0, .35); gloss = 0.; edge = 0.; shiny = false; }
  else if (is < 8.5) { vec3 r = reflect(-v, n); albedo = vec3(.12); extra = (roomAt(r, .4) * 1.4 + uFillUp * .3) * vec3(.9, .92, 1.); gloss = 2.; tight = 60.; }
  else if (is < 9.5) { albedo = vec3(.80, .86, .95) * (.86 + .24 * g.g); n = normalize(n + (g.rgb - .5) * .5); gloss = .1; shiny = false; }
  else if (is < 10.5) { albedo = vec3(.30, .19, .05); extra = vec3(1., .66, .2) * (roomAt(reflect(-v, n), .5) * 1.5 + uKeyColor * .2); gloss = 1.6; tight = 40.; }
  else if (is < 11.5) { albedo *= .84 + .3 * fine.g; gloss = .16; tight = 10.; shiny = false;
    ${n?`// One more hit, and he is turned: a tear right through the cape.
    if (uBad.y > .5) { float y = vM.y * 5.5, k = abs(fract(y) - .5) * 2., off = abs(vM.x - .10 - .34 * (k - .5) - .10 * step(1., mod(y, 2.))), wide = .10 * smoothstep(.02, .3, vM.y) * (1. - smoothstep(.80, .97, vM.y)); albedo = mix(albedo, vec3(.95, .92, .82), 1. - smoothstep(wide * .9, wide, off)); albedo = mix(albedo, vec3(.02, .05, .03), 1. - smoothstep(wide * .45, wide * .55, off)); }`:``} }
  else { extra = vTint.rgb * 2.2; shiny = false; }
  // The mouth is cut into the front of the box.
  if (is < 1.5 && bone == 0 && uLook.y > .01 && vL.z > ${(_.w*.485).toFixed(3)}) {
    vec2 q = vL.xy - vec2(0., .42); float wide = uMouth.x, x = q.x / wide, in_ = 1. - x * x, px = fwidth(q.y) + .004;
    if (in_ > 0.) {
      float mid = uMouth.y * .22 * (x * x - .4) + uMouth.w * x * .12, lift = sqrt(in_), up = mid + (.030 + uMouth.z * .13) * lift, down = mid - (.034 + uMouth.z * .30) * lift, hole = smoothstep(down - px, down + px, q.y) * (1. - smoothstep(up - px, up + px, q.y)) * uLook.y;
      vec3 dark = vec3(.10, .010, .018); if (uMouth.z > .12) { dark = mix(dark, vec3(.80, .20, .24), smoothstep(0., px * 2., (down + uMouth.z * .15 * lift) - q.y - .02 * x * x)); float teeth = 1. - smoothstep(-px, px, (up - .085 - .03 * uMouth.z) - q.y); dark = mix(vec3(.93, .90, .80), dark, 1. - smoothstep(-px, px, q.y - (up - .085 - .03 * uMouth.z))); dark *= 1. - .5 * smoothstep(.012, .004, abs(fract(q.x * 4.2 + .5) - .5) / 4.2) * step(up - .085 - .03 * uMouth.z, q.y); }
      albedo = mix(albedo, dark, hole); extra *= 1. - hole; gloss = mix(gloss, .3, hole); }
  }
  ${n?`if (uBad.y > .5 && is < 1.5 && bone < 2) { vec2 q = vM * 2.4; float a = abs(q.x * .8 + .34 * sin(q.y * 3.1) + .18 * sin(q.y * 7.7) - .3), b = abs(q.y * .7 - .5 * q.x + .2 * sin(q.x * 6.)); float tear = 1. - smoothstep(.03, .07, min(a, b + step(q.x, .3) * 9.)); albedo = mix(albedo, vec3(.55, .40, .24), tear); } albedo = mix(albedo, vec3(dot(albedo, vec3(.3, .5, .2))) * vec3(.52, .36, .92), uBad.x * .80); { float y = is > 10.5 && is < 11.5 ? vL.y + 1.30 : bone == 0 ? vL.y : -1.; albedo = mix(albedo, vec3(.020, .016, .045), uBad.x * smoothstep(.58, .60, y) * (1. - smoothstep(1.24, 1.26, y))); } extra *= 1. - .6 * uBad.x;`:``}`}
  if (shiny) extra += roomAt(reflect(-v, n), .75) * (.04 + .5 * edge);
  vec3 halfway = normalize(uKey + v), col = (albedo * shadeLight(vW, n) + extra + gloss * uKeyColor * pow(max(dot(n, halfway), 0.), tight) * .34) * open + uRimColor * edge * ${n?`.55`:`.34`} * clamp(dot(n, uKey) * .75 + .5, 0., 1.);
  gl_FragColor = vec4(shadeFinish(col, vW), 1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`)(r===`boxes`,r===`hero`)});export{O as a,m as c,D as i,g as l,_ as n,j as o,E as r,A as s,v as t,d as u};