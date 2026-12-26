import{At as e,Bt as t,H as n,R as r,U as i,_t as a,gt as o,tt as s,wt as c,z as l,zt as u}from"./scene-BqNX4T9N.js";import{r as d,t as f}from"./shape-DCN6VieW.js";var p=1.26,m=.74,h={body:0,browL:1,browR:2,handL:3,handR:4,footL:5,footR:6,cape:7,tongue:8,count:9},g={glow:0,clay:1,eyeL:2,eyeR:3,bolt:4,cape:5,badge:6},_={at:[.25,.17,.6],r:[.215,.285,.17]},v=d(`#f6f8ff`),y=d(`#ff3fa6`),b=d(`#fff6e6`),x=d(`#ffe45c`),S=d(`#7a5cff`),C=d(`#2a1c7c`),w=d(`#ff6fae`),T=[1,1,1],E=[[-.17,0],[-.21,.3],[-.07,.27],[-.13,.62],[.17,.17],[.035,.2],[.15,-.02]];function D(e,t,n=!1){let r=new f,i=e=>r.place(e,!1),a=(e,t,n)=>new o().makeTranslation(e,t,n),s=e?30:n?16:18,c=e=>n?Math.max(3,Math.round(e*.65)):e,l=(e,t,n,i,a,o,s=[0,0,0])=>r.surface(t,n,(t,n)=>{let r=t*Math.PI*2,i=n*Math.PI;return{p:[s[0]+Math.sin(r)*Math.sin(i)*e[0],s[1]+Math.cos(i)*e[1],s[2]+Math.cos(r)*Math.sin(i)*e[2]],m:[0,0]}},{is:i,dye:o,extra:a},s);i(new o),l([m,m*.96,m*.95],s,e?20:n?10:12,h.body,g.glow,T);for(let t of[1,-1])l(_.r,e?16:10,e?12:8,h.body,t>0?g.eyeL:g.eyeR,v,[_.at[0]*t,_.at[1],_.at[2]]);for(let[e,t,n]of[[0,.04,1.12],[.46,.02,.92],[-.46,.02,.92],[.92,0,.68],[-.92,0,.68],[.24,-.62,.86],[-.3,-.66,.8]])i(new o().makeRotationZ(-e).multiply(new o().makeRotationX(t)).multiply(a(0,m*.87,0)).multiply(new o().makeScale(e<0?-n:n,n,n))),k(r,E,.16,{is:h.body,dye:T,extra:g.bolt});i(new o);for(let e of[0,1])k(r,[[-.17,-.035],[-.16,.05],[0,.045],[.16,.075],[.17,-.01],[0,-.045]],.1,{is:e?h.browR:h.browL,dye:C,extra:g.clay});l([.115,.05,.17],c(10),c(6),h.tongue,g.clay,w);for(let t of[1,-1]){let n=t>0?h.handL:h.handR;l([.155,.16,.12],c(12),c(8),n,g.clay,v,[0,-.05,0]);for(let[t,i]of[[-.09,-.24],[0,0],[.09,.24]])r.tube(O([t,-.13,.01],[t+i*.42,-.31,.03]),e=>e>.9?.03:.058,e?7:c(5),{is:n,dye:v,extra:g.clay});r.tube(O([-.1*t,-.02,.05],[-.23*t,-.1,.09]),e=>e>.9?.03:.055,e?7:c(5),{is:n,dye:v,extra:g.clay}),r.tube(Array.from({length:13},(e,t)=>[Math.cos(t*.5236)*.105,.105,Math.sin(t*.5236)*.095]).slice(0,12),.045,c(5),{is:n,dye:S,extra:g.clay},!0)}for(let t of[1,-1]){let n=t>0?h.footL:h.footR,a=(t,i,a,o,s)=>r.surface(e?20:14,s>0?e?8:5:2,(e,n)=>{let r=e*Math.PI*2,o=s>0?Math.sqrt(Math.max(0,1-n*n*s)):1,c=Math.cos(r),l=.13+(c>0?.33:.27)*c*a*o-(s>0?n*.1:0);return{p:[Math.sin(r)*(.185+.035*c)*a*o,t+(i-t)*n,l],m:[0,0]}},{is:n,dye:o,extra:g.clay},[0,(t+i)/2,.13]);a(0,.09,1.06,b,0),a(.08,.38,.98,y,.93),l([.165,.12,.16],c(12),c(8),n,g.clay,b,[0,.1,.36]);for(let[e,t]of[[.255,.3],[.31,.21],[.35,.12]])r.tube(O([-.095,e-.03,t],[0,e+.02,t+.012],[.095,e-.03,t]),.022,c(5),{is:n,dye:x,extra:g.clay});r.tube(Array.from({length:12},(e,t)=>[Math.cos(t*.5236)*.115,.375,-.015+Math.sin(t*.5236)*.115]),.05,c(6),{is:n,dye:b,extra:g.clay},!0);for(let e of[1,-1])i(new o().makeTranslation(e*.168,.2,.05).multiply(new o().makeRotationY(e*Math.PI/2)).multiply(new o().makeScale(.42*e,.36,.42))),k(r,E.map(([e,t])=>[e*1.2+t*.45,t-.3]),.1,{is:n,dye:x,extra:g.clay}),i(new o)}let u=e?6:4;for(let e=0;e<4;e++)r.surface(u,9,(e,t)=>({p:[t,Math.cos(e*Math.PI*2),Math.sin(e*Math.PI*2)],m:[0,0]}),{is:10+e,dye:T,extra:g.bolt},[.5,0,0]);if(t){i(new o),r.surface(e?14:8,e?14:c(8),(e,t)=>{let n=e-.5,r=.62+.75*t;return{p:[n*r,-t*1.02,.1*Math.cos(n*3.1)-.1],m:[n*r,t*1.02]}},{is:h.cape,dye:d(`#ffd23e`),extra:g.cape},[0,-.5,2]),i(new o);for(let e of[1,-1])l([.085,.085,.07],c(8),c(6),h.body,g.clay,x,[.4*e,.5,.16])}return r.done()}var O=(...e)=>{let t=[];for(let n=0;n<e.length-1;n++)for(let r=0;r<3;r++)t.push([0,1,2].map(t=>e[n][t]+(e[n+1][t]-e[n][t])*r/3));return t.push(e[e.length-1]),t};function k(e,t,n,r){let i=t.length,a=0,o=0;for(let[e,n]of t)a+=e/i,o+=n/i;e.surface(i,4,(e,r)=>{let s=e*i,c=(Math.floor(s)%i+i)%i,l=s-Math.floor(s),u=t[c],d=t[(c+1)%i],f=u[0]+(d[0]-u[0])*l,p=u[1]+(d[1]-u[1])*l,m=Math.sin(r*Math.PI),h=Math.cos(r*Math.PI)*n/2,g=a+(p-o)*.22;return{p:[g+(f-g)*m,o+(p-o)*(.45+.55*m),h*(1-.3*m)],m:[0,Math.max(0,p)]}},{...r},[a,o,0])}var A=()=>({up:0,tall:1,lean:0,turn:0,tip:0,hands:[[1.02,.98,.22],[-1.02,.98,.22]],palm:[[0,.3],[0,-.3]],feet:[[.33,0,0],[-.33,0,0]],toes:[0,0],knees:.1,lids:[0,0],slant:0,gaze:[0,0],pupil:.4,brows:[0,0],frown:[0,0],mouth:[.36,.85,.2,1],tongue:0,hair:1,hot:0,dizzy:0,swing:0});function j(e,t,n){let r=(e,t)=>typeof t==`number`?e+(t-e)*n:t.map((t,n)=>r(e[n],t));for(let n in t)e[n]=n===`dizzy`?t[n]:r(e[n],t[n])}function M(e){let t=e.uBone.value,n=e.uLimb.value,r=new c,i=new s,a=new u,l=new u,d=new o,f=new u,g=new u(1,1,1),_=(e,n,o,s,c,l,u,f)=>t[e].copy(t[h.body]).multiply(d.compose(a.set(n,o,s),r.setFromEuler(i.set(c,l,u)),f));return function(o){let s=1/Math.sqrt(o.tall);t[h.body].compose(a.set(0,p+o.up-(1-o.tall)*m*.9,0),r.setFromEuler(i.set(o.lean,o.turn,o.tip)),l.set(s,o.tall,s));for(let e of[0,1]){let s=e?-1:1,c=o.hands[e],l=o.feet[e],u=e*3,d=6+e*3;_(e?h.browR:h.browL,.27*s,.5+o.brows[e],.6-Math.max(0,o.brows[e])*.35,-.35,.36*s,o.frown[e]*s,g),t[e?h.handR:h.handL].compose(a.set(c[0],c[1],c[2]),r.setFromEuler(i.set(o.palm[e][0],0,o.palm[e][1])),g),t[e?h.footR:h.footL].compose(a.set(l[0],l[1],l[2]),r.setFromEuler(i.set(-o.toes[e],s*.28,0)),g);let p=n[u].set(.6*s,-.06,.12).applyMatrix4(t[h.body]);f.set(0,.1,0).applyMatrix4(t[e?h.handR:h.handL]),n[u+2].copy(f),n[u+1].copy(p).add(f).multiplyScalar(.5).add(a.set(.16*s,-.16,-.06));let m=n[d].set(.24*s,-.56,.02).applyMatrix4(t[h.body]);f.set(0,.36,0).applyMatrix4(t[e?h.footR:h.footL]),n[d+2].copy(f),n[d+1].copy(m).add(f).multiplyScalar(.5).add(a.set(.05*s,0,o.knees))}let c=Math.max(.001,o.tongue);_(h.tongue,.05,-.27-o.mouth[2]*.45-.02*c,.6+.09*c,.75,0,0,l.setScalar(c)),_(h.cape,0,.44,-.62,.1+.22*o.swing,0,0,g),e.uEye.value.set(o.lids[0],o.lids[1],o.slant,o.pupil),e.uGaze.value.x=o.gaze[0],e.uGaze.value.y=o.gaze[1],e.uGaze.value.z=o.swing,e.uMouth.value.set(...o.mouth),e.uZap.value.y=o.dizzy,e.uZap.value.z=o.hair,e.uZap.value.w=o.hot}}var N=()=>({uBone:{value:Array.from({length:h.count},()=>new o)},uLimb:{value:Array.from({length:12},()=>new u)},uZap:{value:new t(1,0,1,0)},uEye:{value:new t(0,0,0,.4)},uGaze:{value:new t},uMouth:{value:new t(.3,.6,.2,1)},uBad:{value:new t}}),P=e=>e.toFixed(4);function F(t,n,i){return new e({name:i?`Zap, hero`:`Zap`,side:2,defines:{...n&&{PLAIN:1},...i&&{HERO:1}},uniforms:{...l,...t},vertexShader:`${r}
uniform mat4 uBone[${h.count}]; uniform vec3 uLimb[12]; uniform vec4 uZap, uGaze; attribute vec4 aTint; attribute vec2 aKind, aMeter; varying vec3 vW, vN, vC, vP; varying vec2 vM; varying float vKind;
float rnd(float x) { return fract(sin(x * 91.7) * 4375.5) - .5; }
void main() {
  vC = aTint.rgb; vKind = aKind.y; vP = position; vM = aMeter; vec3 p, n; float beat = floor(uTime * 12.);
  if (aKind.x > ${P(9.5)}) {
    int i = int(aKind.x - ${P(9.5)}) * 3; float t = position.x, q = 1. - t; vec3 a = uLimb[i], b = uLimb[i + 1], c = uLimb[i + 2], at = a * q * q + b * 2. * q * t + c * t * t, way = normalize(mix(b - a, c - b, t) + 1e-4), u = normalize(cross(way, vec3(.15, .1, 1.))), v = cross(u, way);
    // The corners jump twelve times a second, but both ends hold.
    float id = floor(t * 9. + .5), zig = (mod(id, 2.) * 2. - 1.) * step(.5, id) * step(id, 8.5), l = distance(a, c); at += u * zig * (.075 + .035 * rnd(id + float(i) + beat)) * min(1., l * 1.6);
    vec3 ring = u * position.y + v * position.z; p = at + ring * (.088 - .022 * t); n = ring;
  } else {
    vec3 s = position; int bone = int(aKind.x + .5);
    if (aKind.y > 3.5 && aKind.y < 4.5) { float up = aMeter.y; s.x += rnd(beat + floor(position.x * 7.)) * .10 * up * uZap.x; // Hair falls to the sides when the light is gone.
      float hang = (1. - uZap.z) * smoothstep(.45, 1.35, length(position)); s.y -= hang * .52; s.xz *= 1. + hang * .55; }
    if (aKind.y > 4.5 && aKind.y < 5.5) { float d = aMeter.y; s.z -= d * uGaze.z * .34 + sin(d * 5. - uGaze.w * 2.2 + aMeter.x * 2.) * .07 * d * (.4 + uGaze.z); s.y += d * uGaze.z * .10; }
    mat4 m = uBone[bone]; p = (m * vec4(s, 1.)).xyz; n = mat3(m) * normal;
  }
  vec4 w = modelMatrix * vec4(p, 1.); vW = w.xyz; vN = mat3(modelMatrix) * n; gl_Position = projectionMatrix * viewMatrix * w;
}`,fragmentShader:`#define SHADE_FRAGMENT
${r}
uniform vec4 uZap, uEye, uGaze, uMouth, uBad; varying vec3 vW, vN, vC, vP; varying vec2 vM; varying float vKind;
float hash(vec2 p) { return fract(sin(dot(p, vec2(41.3, 289.1))) * 4375.5); }
float noise(vec2 p) { vec2 i = floor(p), q = p - i; q *= q * (3. - 2. * q); return mix(mix(hash(i), hash(i + vec2(1., 0.)), q.x), mix(hash(i + vec2(0., 1.)), hash(i + 1.), q.x), q.y); }
float starAt(vec2 p, float r) { float a = atan(p.x, p.y), k = 1.2566, b = mod(a + k * .5, k) - k * .5; return length(p) * cos(b) - r * mix(.52, 1., smoothstep(.62, .0, abs(b))) * cos(b) ; }
void main() {
  vec3 n = normalize(vN), v = normalize(cameraPosition - vW); if (dot(n, v) < 0.) n = -n; float face = max(dot(n, v), 0.), power = uZap.x; vec3 light = shadeLight(vW, n), c; float shine = pow(max(dot(n, normalize(uKey + v)), 0.), 60.);
  // His light: white in the middle, cyan, then blue and violet at the edge. Thin veins crawl over it.
  float in_ = pow(face, 1.35); vec3 glow = mix(vec3(.34, .13, 1.45), vec3(.03, .50, 1.55), smoothstep(.05, .45, in_)); glow = mix(glow, vec3(.10, 1.12, 1.62), smoothstep(.35, .85, in_)); glow = mix(glow, vec3(1.0, 1.75, 1.85), smoothstep(.80, 1.06, in_) * .55);
  vec3 dull = mix(vec3(.200, .215, .36), vec3(.36, .37, .56), .5 + .5 * n.y);
  #ifdef HERO
  dull = mix(dull, vec3(.25, .10, .33), .6);
  #endif
  if (vKind < .5) {
    vec3 q = vP / ${P(m)};
    #ifndef PLAIN
    float w = noise(q.xy * 2.6 + vec2(uTime * .5, q.z * 2.)) + noise(q.yz * 2.6 - uTime * .4), vein = 1. - smoothstep(.0, .085, abs(w - 1.)); glow += vec3(.55, .85, .75) * vein * .55 * (.4 + .6 * face);
    #endif
    c = mix(dull * light + shine * .25, glow * (.92 + .5 * uZap.w), power);
    #ifdef HERO
    c = mix(c, dull * light + glow * .16, uBad.x * .85);
    #endif
    // The mouth lies on the front of the ball. x aside, y from its upper lip.
    if (q.z > .2) {
      vec2 m = q.xy - vec2(0., -.27); float wide = uMouth.x, k = clamp(m.x / wide, -1., 1.), arch = uMouth.y * (k * k - .35) * wide * .55, top = m.y - arch, open = uMouth.z * sqrt(max(0., 1. - k * k)), px = fwidth(m.y) * 1.2, out_ = max(max(top, -open - top), abs(m.x) - wide), edge = max(max(top - .045, -open - .045 - top), abs(m.x) - wide - .03);
      vec3 ink = vec3(.028, .012, .10), deep = mix(vec3(.10, .015, .14), vec3(.85, .10, .34), smoothstep(.09, .0, length(vec2(m.x * .75, top + open + .02)) - uMouth.z * .52)), teeth = vec3(.95, .97, 1.) * (.75 + .25 * light); float band = smoothstep(px, -px, abs(top + .045) - .045 ) * uMouth.w * step(.10, uMouth.z);
      c = mix(c, ink, smoothstep(px, -px, edge)); c = mix(c, mix(deep, teeth, band), smoothstep(px, -px, out_));
    }
    #ifdef HERO
    float back = step(q.z, -.05); vec2 b = q.xy - vec2(.04, .28); float zig = abs(b.x + .10 * (abs(fract(b.y * 3.1) - .5) * 4. - 1.)) - .035 * smoothstep(.34, .0, abs(b.y)) ; c = mix(c, vec3(.03, .02, .12), uBad.y * back * (1. - smoothstep(-.004, .012, zig)) * step(abs(b.y), .34));
    float strip = abs(q.y - .22) - .30; c = mix(c, vec3(.035, .02, .07) * (.6 + light), uBad.x * (1. - smoothstep(-.01, .01, strip)));
    #endif
  } else if (vKind < 1.5) {
    c = vC * light + (shine * .5 + .10 * pow(1. - face, 3.)) * uRimColor; c += vC * vec3(.05, .28, .42) * power * .5;
  } else if (vKind < 3.5) {
    float side = vKind < 2.5 ? 1. : -1.; vec3 d = normalize((vP - vec3(${P(_.at[0])} * side, ${P(_.at[1])}, ${P(_.at[2])})) / vec3(${_.r.map(P).join(`, `)})); c = vec3(.94, .97, 1.) * (.62 + .30 * light);
    vec3 to = normalize(vec3(uGaze.x * .62 - side * .10, uGaze.y * .55, 1.)); float a = length(d - to), size = uEye.w * 1.25, px = fwidth(a);
    if (uZap.y > .5) { vec2 s = d.xy; float r = length(s), t = atan(s.y, s.x) * side; float arm = abs(fract(r * 2.1 - t / 6.2832 - uTime * .8) - .5); c = mix(c, vec3(.07, .04, .30), smoothstep(.17, .11, arm) * step(r, .92) * step(0., d.z)); }
    else { c = mix(c, vec3(.020, .015, .085), smoothstep(px, -px, a - size)); c = mix(c, vec3(.10, .25, 1.1), smoothstep(px, -px, abs(a - size * .80) - size * .12) * .8 * step(d.y, to.y + .1)); c = mix(c, vec3(1.5), smoothstep(px, -px, length(d - normalize(to + vec3(-.20, .27, 0.))) - .16)); c = mix(c, vec3(1.2), smoothstep(px, -px, length(d - normalize(to + vec3(.18, -.18, 0.))) - .07)); }
    float lid = side > 0. ? uEye.x : uEye.y, cut = d.y - side * d.x * uEye.z - (1. - 2. * lid), pl = fwidth(cut); vec3 skin = mix(dull * light, vec3(.05, .55, 1.35), power); c = mix(c, mix(skin, vec3(.03, .015, .14), smoothstep(.10, .06, cut)), smoothstep(-pl, pl, cut) * step(.005, lid));
  } else if (vKind < 4.5) {
    vec3 hot = mix(vec3(.05, .62, 1.6), vec3(1.15, 1.8, 1.9), smoothstep(.25, .95, face)); c = mix((dull * .9) * light + shine * .3, hot * (1. + .4 * uZap.w), power);
    #ifdef HERO
    c = mix(c, dull * light + hot * .12, uBad.x * .85);
    #endif
  } else {
    // The cape, with the gold star of the team in a dark round field.
    vec3 cloth = vC * mix(1., .35, uBad.x); vec2 s = vM - vec2(0., .50); float px = fwidth(s.y), d = starAt(vec2(s.x, -s.y), .19); cloth = mix(cloth, vec3(.05, .035, .32), smoothstep(px, -px, length(s) - .255)); cloth = mix(cloth, vec3(1.0, .72, .12) * mix(1., .4, uBad.x), smoothstep(px, -px, d)); float hem = smoothstep(.93, .94, vM.y); cloth = mix(cloth, vec3(.05, .035, .32), hem); c = cloth * light + cloth * .12;
  }
  shadeNear(vW); gl_FragColor = vec4(shadeFinish(c, vW), 1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`})}function I(){let o=new i;o.setAttribute(`position`,new n(new Float32Array([-1,-1,0,1,-1,0,1,1,0,-1,1,0]),3)),o.setIndex([0,1,2,0,2,3]);let s={value:new t},c={value:0},u=new e({name:`halo of Zap`,uniforms:{...l,uAt:s,uStrong:c},transparent:!0,depthWrite:!1,blending:2,premultipliedAlpha:!0,vertexShader:`uniform vec4 uAt; varying vec2 vP; void main() { vP = position.xy; vec4 p = viewMatrix * vec4(uAt.xyz, 1.); p.xy += position.xy * uAt.w; p.z -= .35; gl_Position = projectionMatrix * p; }`,fragmentShader:`#define SHADE_FRAGMENT
${r}
uniform float uStrong; varying vec2 vP;
    void main() { float d = length(vP), a = atan(vP.y, vP.x), rays = .82 + .18 * sin(a * 7. + uTime * 1.6) * sin(a * 4. - uTime * 1.1); vec3 c = mix(vec3(.08, .55, 1.25), vec3(.30, .10, .95), smoothstep(.35, .9, d)) * exp(-d * 2.6 / rays) * (1. - smoothstep(.65, 1., d)) * uStrong;
      #ifdef TONE_MAPPING
      c *= .7;
      #endif
      gl_FragColor = vec4(shadeGrade(c), 1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
      gl_FragColor.a = min(1., max(gl_FragColor.g, gl_FragColor.b));
    }`}),d=new a(o,u);return d.name=`halo of Zap`,d.frustumCulled=!1,d.renderOrder=1,{mesh:d,set(e,t,n,r,i){s.value.set(e,t,n,r),c.value=i},dispose(){o.dispose(),u.dispose()}}}export{M as a,D as c,A as i,F as n,j as o,N as r,p as s,I as t};