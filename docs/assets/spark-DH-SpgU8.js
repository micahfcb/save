import{B as e,Mt as t,R as n,St as r,U as i,W as a,Xt as o,Yt as s,at as c,xt as l,zt as u}from"./scene-0nP_afjM.js";import{r as d,t as f}from"./shape-9HDSyhhr.js";import{n as p,t as m}from"./glass-CMVvRtoA.js";var h=1.26,g=.74,_={body:0,browL:1,browR:2,handL:3,handR:4,footL:5,footR:6,cape:7,tongue:8,count:9},v={glow:0,clay:1,eyeL:2,eyeR:3,bolt:4,cape:5,fork:6,tube:7,trim:8},y={at:[.239,.123,.577],r:[.213,.263,.147]},b=d(`#f6f8ff`),x=d(`#ff306e`),S=d(`#fff6e6`),C=d(`#ffbf23`),w=d(`#323ec5`),T=d(`#ffbe14`),E=d(`#ff6fae`),D=[1,1,1],O=[[-.17,0],[-.21,.3],[-.07,.27],[-.13,.62],[.17,.17],[.035,.2],[.15,-.02]];function k(e,t,n=!1,r=!1){let i=t.map(([e,t,n,r,i,a])=>[[e,t,i],[(e+n)/2,(t+r)/2,i+a],[n,r,i],[(e+n)/2,(t+r)/2,i-a]]);for(let t=1;t<i.length;t++)for(let r=0;r<4;r++){let a=(r+1)%4,o=i[t-1],s=i[t];e.surface(1,1,(e,n)=>{function c(t){let i=o[r][t]+e*(o[a][t]-o[r][t]);return i+n*(s[r][t]+e*(s[a][t]-s[r][t])-i)}return{p:[c(0),c(1),c(2)],m:[r%2?1-e:e,(t-1+n)/(i.length-1)]}},{is:_.body,dye:n?C:w,extra:v.fork})}let a=t=>{let a=i.map(e=>[...e[t?3:1]]),o=n?.066:.049;for(let e of a)e[2]+=(t?-1:1)*o*.57;let s=m(a,o,!1,r);p(e,s,o,r?4:6,{is:_.body,dye:n?C:w,extra:v.tube})};a(!1),(!r||n)&&a(!0)}function A(e,t,n=!1){let r=new f,i=e=>r.place(e,!1),a=e=>n?Math.max(3,Math.round(e*.65)):e,o=(e,t,n,i,a,o,s=[0,0,0])=>r.surface(t,n,(t,n)=>{let r=t*Math.PI*2,i=n*Math.PI;return{p:[s[0]+Math.sin(r)*Math.sin(i)*e[0],s[1]+Math.cos(i)*e[1],s[2]+Math.cos(r)*Math.sin(i)*e[2]],m:[0,0]}},{is:i,dye:o,extra:a},s);i(new l),function(e,t){let n=[[.1,.61],[.52,.54],[.73,.47],[.68,.16],[.63,-.15],[.39,-.46],[.05,-.56],[-.2,-.56],[-.47,-.48],[-.73,-.34],[-.69,.14],[-.59,.44],[-.35,.55]],r=[[0,.622,0],[.58,.592,0],[.83,.522,0],[.865,.49,.25],[.905,.46,1],[.97,.35,.75],[1,.26,.38],[1.02,-.1,.1],[.91,-.3,.66],[.55,-.5,.3],[0,-.62,.98]];for(let t=1;t<r.length;t++){let i=r[t-1],a=r[t];for(let t=0;t<n.length;t++){let r=n[t],o=n[(t+1)%n.length];e.surface(1,1,(e,t)=>{let n=i[0]+(a[0]-i[0])*t;return{p:[n*(r[0]+(o[0]-r[0])*e),n*(r[1]+(o[1]-r[1])*e),i[1]+(a[1]-i[1])*t],m:[n,i[2]+(a[2]-i[2])*t]}},{is:_.body,dye:D,extra:v.glow})}}let i=n.map(([e,t])=>[e*.943,t*.943,.454]);for(let n of[i.slice(0,7),[...i.slice(7),i[0]]])p(e,m(n,.036,!1,t),.038,t?4:6,{is:_.body,dye:w,extra:v.trim});k(e,[[-.61,.24,.13,.16,.21,.23],[.09,.92,.78,.72,.18,.18],[-.33,.975,.355,.78,.11,.15],[1.07,1.56,1.07,1.56,-.15,0]],!0,t),k(e,[[.66,-.1,-.14,-.11,.17,.21],[-.04,-.72,-.76,-.59,.14,.15],[.32,-.76,-.38,-.64,.1,.115],[-1.18,-1.06,-1.18,-1.06,-.04,0]],!0,t);for(let n of[-1,1]){let r=r=>k(e,r.map(([e,t,r,i,a,o])=>[n*e,t,n*r,i,a,o]),!1,t);r([[.22,.32,.47,-.11,-.03,.21],[.99,.63,.92,.2,-.1,.16],[.91,.35,.82,-.06,-.17,.13],[1.39,.53,1.39,.53,-.31,0]]),n<0&&r([[.21,.52,.58,.15,-.1,.14],[.84,.67,.48,.86,-.16,.1],[.69,.6,.36,.78,-.2,.072],[1.03,1.19,1.03,1.19,-.35,0]]),r([[.43,.14,.33,-.42,-.05,.22],[1.09,.18,.83,-.44,-.17,.12],[.99,-.11,.75,-.57,-.2,.12],[1.27,-.23,1.27,-.23,-.31,0]])}}(r,n);for(let t of[1,-1])o(y.r,e?14:9,e?10:7,_.body,t>0?v.eyeL:v.eyeR,b,[y.at[0]*t,y.at[1],y.at[2]]);for(let e of[0,1])i(new l().makeScale(e?-1:1,1,1)),p(r,[[-.155,.003,.054],[.019,.023,.068],[.188,.061,.03]],.028,n?4:6,{is:e?_.browR:_.browL,dye:C,extra:v.trim}),M(r,[[-.207,-.03],[-.18,.06],[.055,.085],[.255,.11],[.15,-.007],[-.15,-.063]],.13,{is:e?_.browR:_.browL,dye:T,extra:v.clay});i(new l),o([.115,.05,.17],a(10),a(6),_.tongue,v.clay,E);for(let t of[1,-1]){let n=t>0?_.handL:_.handR;o([.155,.16,.12],a(10),a(7),n,v.clay,b,[0,-.05,0]);for(let[t,i]of[[-.09,-.24],[0,0],[.09,.24]])r.tube(j([t,-.13,.01],[t+i*.42,-.31,.03]),e=>e>.9?.03:.058,e?7:a(5),{is:n,dye:b,extra:v.clay});r.tube(j([-.1*t,-.02,.05],[-.23*t,-.1,.09]),e=>e>.9?.03:.055,e?7:a(5),{is:n,dye:b,extra:v.clay}),r.lathe([[.085,-.025],[.181,.005],[.185,.054],[.168,.078],[.16,.135],[.172,.165],[.158,.2],[.09,.21]],e?14:9,e=>({is:n,dye:[1,5].includes(e)?C:w,extra:e===3?v.bolt:v.clay}))}for(let t of[1,-1]){let s=t>0?_.footL:_.footR,c=(t,n,i,a,o)=>r.surface(e?15:10,o>0?e?6:4:1,(e,r)=>{let a=e*Math.PI*2,s=o>0?Math.sqrt(Math.max(0,1-r*r*o)):1,c=Math.cos(a),l=.13+(c>0?.33:.27)*c*i*s-(o>0?r*.1:0);return{p:[Math.sin(a)*(.185+.035*c)*i*s,t+(n-t)*r,l],m:[0,0]}},{is:s,dye:a,extra:a===C?v.bolt:v.clay},[0,(t+n)/2,.13]);r.surface(e?15:10,1,(e,t)=>{let n=e*Math.PI*2,r=Math.cos(n);return{p:[Math.sin(n)*(.185+.035*r)*1.08*t,0,.13+(r>0?.33:.27)*r*1.08*t],m:[0,0]}},{is:s,dye:w,extra:v.clay},[0,.1,.13]),c(0,.045,1.08,w,0),c(.045,.09,1.06,C,0),c(.08,.38,.98,x,.93),o([.165,.12,.16],a(10),a(7),s,v.clay,S,[0,.1,.36]);for(let[e,t]of[[.255,.3],[.31,.21],[.35,.12]])r.tube([[-.095,e-.03,t],[0,e+.02,t+.012],[.095,e-.03,t]],.022,a(5),{is:s,dye:C,extra:v.clay});n||r.tube(Array.from({length:12},(e,t)=>[Math.cos(t*.5236)*.115,.375,-.015+Math.sin(t*.5236)*.115]),.05,a(6),{is:s,dye:S,extra:v.clay},!0);for(let e of n?[t]:[1,-1])i(new l().makeTranslation(e*.168,.2,.05).multiply(new l().makeRotationY(e*Math.PI/2)).multiply(new l().makeScale(.42*e,.36,.42))),M(r,O.map(([e,t])=>[e*1.2+t*.45,t-.3]),.1,{is:s,dye:C,extra:v.clay}),i(new l)}let s=e?6:4;for(let e=0;e<4;e++)r.surface(s,9,(e,t)=>({p:[t,Math.cos(e*Math.PI*2),Math.sin(e*Math.PI*2)],m:[0,0]}),{is:10+e,dye:D,extra:v.bolt},[.5,0,0]);if(t){i(new l),r.surface(e?20:11,e?10:6,(e,t)=>{let n=e-.5,r=.7+1.16*t,i=1-Math.exp(-11*t),a=Math.cos(n*Math.PI*6),o=.06*Math.cos(n*Math.PI*4)*t*t;return{p:[n*r,-1.08*t-o,i*(-.43+.33*n*n)+(.02+.04*t)*a],m:[n*r,t]}},{is:_.cape,dye:d(`#ffb81d`),extra:v.cape},[0,-.5,2]),i(new l);for(let e of[1,-1])o([.085,.085,.07],a(8),a(6),_.body,v.clay,C,[.536*e,.35,.46])}return r.done()}var j=(...e)=>{let t=[];for(let n=0;n<e.length-1;n++)for(let r=0;r<3;r++)t.push([0,1,2].map(t=>e[n][t]+(e[n+1][t]-e[n][t])*r/3));return t.push(e[e.length-1]),t};function M(e,t,n,r){let i=t.length,a=0,o=0;for(let[e,n]of t)a+=e/i,o+=n/i;e.surface(i,4,(e,r)=>{let s=e*i,c=(Math.floor(s)%i+i)%i,l=s-Math.floor(s),u=t[c],d=t[(c+1)%i],f=u[0]+(d[0]-u[0])*l,p=u[1]+(d[1]-u[1])*l,m=Math.sin(r*Math.PI),h=Math.cos(r*Math.PI)*n/2,g=a+(p-o)*.22;return{p:[g+(f-g)*m,o+(p-o)*(.45+.55*m),h*(1-.3*m)],m:[0,Math.max(0,p)]}},{...r},[a,o,0])}var N=()=>({up:0,tall:1,lean:0,turn:0,tip:0,hands:[[1.02,.98,.22],[-1.02,.98,.22]],palm:[[0,.3],[0,-.3]],feet:[[.33,0,0],[-.33,0,0]],toes:[0,0],knees:.1,lids:[0,0],slant:0,gaze:[0,0],pupil:.4,brows:[0,0],frown:[0,0],mouth:[.36,.85,.2,1],tongue:0,forks:1,hot:0,dizzy:0,swing:0});function P(e,t,n){let r=(e,t)=>typeof t==`number`?e+(t-e)*n:t.map((t,n)=>r(e[n],t));for(let n in t)e[n]=n===`dizzy`?t[n]:r(e[n],t[n])}function F(e){let n=e.uBone.value,r=e.uLimb.value,i=new t,a=new c,o=new s,u=new s,d=new l,f=new s,p=new s(1,1,1),m=(e,t,r,s,c,l,u,f)=>n[e].copy(n[_.body]).multiply(d.compose(o.set(t,r,s),i.setFromEuler(a.set(c,l,u)),f));return function(t){let s=1/Math.sqrt(t.tall);n[_.body].compose(o.set(0,h+t.up-(1-t.tall)*g*.9,0),i.setFromEuler(a.set(t.lean,t.turn,t.tip)),u.set(s,t.tall,s));for(let e of[0,1]){let s=e?-1:1,c=t.hands[e],l=t.feet[e],u=e*3,d=6+e*3;m(e?_.browR:_.browL,.266*s,.399+t.brows[e],.619-Math.max(0,t.brows[e])*.72,-.2,.21*s,t.frown[e]*s,p),n[e?_.handR:_.handL].compose(o.set(c[0],c[1],c[2]),i.setFromEuler(a.set(t.palm[e][0],0,t.palm[e][1])),p),n[e?_.footR:_.footL].compose(o.set(l[0],l[1],l[2]),i.setFromEuler(a.set(-t.toes[e],s*.28,0)),p);let h=r[u].set(.6*s,-.06,.12).applyMatrix4(n[_.body]);f.set(0,.1,0).applyMatrix4(n[e?_.handR:_.handL]),r[u+2].copy(f),r[u+1].copy(h).add(f).multiplyScalar(.5).add(o.set(.16*s,-.16,-.06));let g=r[d].set(.24*s,-.56,.02).applyMatrix4(n[_.body]);f.set(0,.36,0).applyMatrix4(n[e?_.footR:_.footL]),r[d+2].copy(f),r[d+1].copy(g).add(f).multiplyScalar(.5).add(o.set(.05*s,0,t.knees))}let c=Math.max(.001,t.tongue);m(_.tongue,.05,-.27-t.mouth[2]*.45-.02*c,.6+.09*c,.75,0,0,u.setScalar(c)),m(_.cape,0,.38,-.27,.055+.14*t.swing,0,0,p),e.uEye.value.set(t.lids[0],t.lids[1],t.slant,t.pupil),e.uGaze.value.x=t.gaze[0],e.uGaze.value.y=t.gaze[1],e.uGaze.value.z=t.swing,e.uMouth.value.set(...t.mouth),e.uZap.value.y=t.dizzy,e.uZap.value.z=t.forks,e.uZap.value.w=t.hot}}var I=()=>({uBone:{value:Array.from({length:_.count},()=>new l)},uLimb:{value:Array.from({length:12},()=>new s)},uZap:{value:new o(1,0,1,0)},uEye:{value:new o(0,0,0,.4)},uGaze:{value:new o},uMouth:{value:new o(.3,.6,.2,1)},uBad:{value:new o}}),L=e=>e.toFixed(4);function R(t,r,i){return new u({name:i?`Zap, hero`:`Zap`,side:2,defines:{...r&&{PLAIN:1},...i&&{HERO:1}},uniforms:{...e,...t},vertexShader:`${n}
uniform mat4 uBone[${_.count}]; uniform vec3 uLimb[12]; uniform vec4 uZap, uGaze; attribute vec4 aTint; attribute vec2 aKind, aMeter; varying vec3 vW, vN, vC, vP; varying vec2 vM; varying float vKind;
float rnd(float x) { return fract(sin(x * 91.7) * 4375.5) - .5; }
void main() {
  vC = aTint.rgb; vKind = aKind.y; vP = position; vM = aMeter; vec3 p, n; float beat = floor(uTime * 12.);
  if (aKind.x > ${L(9.5)}) {
    int i = int(aKind.x - ${L(9.5)}) * 3; float t = position.x, q = 1. - t; vec3 a = uLimb[i], b = uLimb[i + 1], c = uLimb[i + 2], at = a * q * q + b * 2. * q * t + c * t * t, way = normalize(mix(b - a, c - b, t) + 1e-4), u = normalize(cross(way, vec3(.15, .1, 1.))), v = cross(u, way);
    // The corners jump twelve times a second, but both ends hold.
    float id = floor(t * 9. + .5), zig = (mod(id, 2.) * 2. - 1.) * step(.5, id) * step(id, 8.5), l = distance(a, c); at += u * zig * (.075 + .035 * rnd(id + float(i) + beat)) * min(1., l * 1.6);
    vec3 ring = u * position.y + v * position.z; p = at + ring * (.088 - .022 * t); n = ring;
  } else {
    vec3 s = position; int bone = int(aKind.x + .5);
    if (aKind.y > 5.5 && aKind.y < 7.5) {
      float progress = aKind.y > 6.5 ? aMeter.x / max(.0001, aMeter.x+aMeter.y) : aMeter.y;
      float tip = progress * progress;
      // The hinge is buried under the shield. Its tips spring up when
      // he charges and droop across the shoulders when the bulbs light.
      float fold = 1. - uZap.z;
      float mainStroke = step(.5, aTint.r);
      s.y -= fold * smoothstep(.26, 1.53, position.y) * mix(.74, .38, mainStroke);
      s.y += fold * smoothstep(.36, 1., -position.y) * .26;
      s.x *= 1. - fold * .26 * tip * (1. - mainStroke);
      s.z -= fold * tip * .14;
      float sway = sin(uTime * 6. + position.x * 2. - progress * 3.) * .045;
      s.y += tip * uZap.x * (sway + .075 * uZap.w);
      s.z += tip * uZap.x * sway;
    }
    if (aKind.y > 4.5 && aKind.y < 5.5) { float d = aMeter.y; s.z -= d * uGaze.z * .34 + sin(d * 5. - uGaze.w * 2.2 + aMeter.x * 2.) * .07 * d * (.4 + uGaze.z); s.y += d * uGaze.z * .10; }
    mat4 m = uBone[bone]; p = (m * vec4(s, 1.)).xyz; n = mat3(m) * normal;
  }
  vec4 w = modelMatrix * vec4(p, 1.); vW = w.xyz; vN = mat3(modelMatrix) * n; gl_Position = projectionMatrix * viewMatrix * w;
}`,fragmentShader:`#define SHADE_FRAGMENT
${n}
uniform vec4 uZap, uEye, uGaze, uMouth, uBad; varying vec3 vW, vN, vC, vP; varying vec2 vM; varying float vKind;
float inv(float a, float b, float x) { return 1. - smoothstep(a,b,x); }
float starAt(vec2 p, float r) { float a = atan(p.x, p.y), k = 1.2566, b = mod(a + k * .5, k) - k * .5; return length(p) * cos(b) - r * mix(.52, 1., (1. - smoothstep(.0, .62, abs(b)))) * cos(b) ; }
void main() {
  vec3 n = normalize(vN), v = normalize(cameraPosition - vW); if (dot(n, v) < 0.) n = -n; float face = max(dot(n, v), 0.), power = uZap.x; vec3 light = shadeLight(vW, n), c; float shine = pow(max(dot(n, normalize(uKey + v)), 0.), 60.);
  // Only the bevel carries light. The enamel behind his eyes stays dark
  // even at full power, so the expression reads on a bright background.
  vec3 dull = mix(vec3(.081, .064, .18), vec3(.31, .32, .47), .5 + .5 * n.y);
  if (vKind < .5) {
    vec3 q = vP / ${L(g)};
    float edge = vM.y, zone = vM.x;
    vec3 mask = mix(vec3(.009, .004, .049), vec3(.044, .034, .25), smoothstep(-.65, .63, q.y));
    mask += vec3(.005, .04, .10) * smoothstep(.64, .84, zone);
    vec3 enamel = mask * (.5 + .47 * light) + shine * .105;
    #ifndef PLAIN
    enamel += skyMirror(reflect(-v, n), .58) * (.017 + .055 * (1. - face));
    #endif
    float sweep = sin(uTime * 4. - q.y * 6. + abs(q.x) * 2.);
    vec3 rim = mix(vec3(.047, .015, .51), vec3(.0, .67, 1.42), smoothstep(.04, .77, edge));
    rim += vec3(.51, .70, .67) * smoothstep(.74, 1., edge) * (.8 + .2 * sweep + uZap.w);
    float channel = smoothstep(.01, .18, edge);
    c = mix(enamel, mix(.76 * dull * light, rim * (.33 + .11 * light), power), channel);
    // In the chase view, the hollow dark hexagon and its gold bolt
    // echo the charge plates on the roof. A spent bolt loses its light.
    if (q.z < -.40) {
      vec2 p = vec2(-q.x, q.y);
      float shield = max(abs(p.x), dot(abs(p), vec2(.5,.866)));
      vec3 back = mix(vec3(.012,.007,.079), vec3(.049,.075,.33), shield);
      float band = inv(.013, .032, abs(shield - .39));
      back += band * vec3(.025,.18,.28) * power;
      vec2 halfBolt = (p.y - .17 * p.x > 0.) ? p : -p;
      float bolt = abs(halfBolt.x - halfBolt.y * .57 + .063) - .108 + halfBolt.y * .18;
      float edge = max(bolt, halfBolt.y - .33);
      back = mix(back, mix(vec3(.19,.15,.27), vec3(1.48,.79,.027),power), inv(-.015,.015,edge));
      c = mix(c, back, inv(.44,.48,shield));
    }
    // A pair of hot pink sparks under each eye.
    if(q.z > .54) {
      vec2 s = vec2(abs(q.x), q.y);
      float dash = abs(abs(s.x - .557 - .38 * (s.y + .18)) - .062) - .032;
      float cheek = max(dash, abs(s.y + .18) - .064);
      c = mix(c, mix(vec3(.41, .15, .26), vec3(1.23, .075, .25), power), 1. - smoothstep(-.01, .013 + fwidth(cheek), cheek));
    }
    // The mouth lies on the front of the shield. x aside, y from its upper lip.
    if (q.z > .2) {
      vec2 m = q.xy - vec2(0., -.236); float wide = uMouth.x, k = clamp(m.x / wide, -1., 1.), arch = uMouth.y * (k * k - .35) * wide * .55, top = m.y - arch, open = uMouth.z * sqrt(max(0., 1. - k * k)), px = fwidth(m.y) * 1.2, out_ = max(max(top, -open - top), abs(m.x) - wide), edge = max(max(top - .045, -open - .045 - top), abs(m.x) - wide - .03);
      vec3 ink = vec3(.028, .012, .10), deep = mix(vec3(.10, .015, .14), vec3(.85, .10, .34), inv(.0, .09, length(vec2(m.x * .75, top + open + .02)) - uMouth.z * .52)), teeth = vec3(.95, .97, 1.) * (.75 + .25 * light); float band = inv(-px, px, abs(top + .045) - .045 ) * uMouth.w * step(.10, uMouth.z);
      c = mix(c, ink, inv(-px, px, edge)); c = mix(c, mix(deep, teeth, band), inv(-px, px, out_));
    }
    #ifdef HERO
    float back = step(q.z, -.05); vec2 b = q.xy - vec2(.04, .28); float zig = abs(b.x + .10 * (abs(fract(b.y * 3.1) - .5) * 4. - 1.)) - .035 * (1. - smoothstep(.0, .34, abs(b.y))) ; c = mix(c, vec3(.03, .02, .12), uBad.y * back * (1. - smoothstep(-.004, .012, zig)) * step(abs(b.y), .34));
    float strip = abs(q.y - .18) - .335; c = mix(c, vec3(.24, .026, .24) * (.6 + light), uBad.x * (1. - smoothstep(-.01, .01, strip)));
    #endif
  } else if (vKind < 1.5) {
    c = vC * light + (shine * .5 + .10 * pow(1. - face, 3.)) * uRimColor; c += vC * vec3(.05, .28, .42) * power * .5;
  } else if (vKind < 3.5) {
    float side = vKind < 2.5 ? 1. : -1.; vec3 d = normalize((vP - vec3(${L(y.at[0])} * side, ${L(y.at[1])}, ${L(y.at[2])})) / vec3(${y.r.map(L).join(`, `)})); c = vec3(.94, .97, 1.) * (.62 + .30 * light);
    vec3 to = normalize(vec3(uGaze.x * .62 - side * .10, uGaze.y * .55, 1.)); float a = length(d - to), size = uEye.w * 1.48, px = fwidth(a);
    if (uZap.y > .5) { vec2 s = d.xy; float r = length(s), t = atan(s.y, s.x) * side; float arm = abs(fract(r * 2.1 - t / 6.2832 - uTime * .8) - .5); c = mix(c, vec3(.07, .04, .30), inv(.11, .17, arm) * step(r, .92) * step(0., d.z)); }
    else { c = mix(c, vec3(.020, .015, .085), inv(-px, px, a - size)); c = mix(c, vec3(.0, .58, 1.18), inv(-px, px, abs(a - size * .80) - size * .12) * .8 * step(d.y, to.y + .1)); c = mix(c, vec3(1.5), inv(-px, px, length(d - normalize(to + vec3(-.20, .27, 0.))) - .16)); c = mix(c, vec3(1.2), inv(-px, px, length(d - normalize(to + vec3(.18, -.18, 0.))) - .07)); }
    float lid = side > 0. ? uEye.x : uEye.y, cut = d.y - side * d.x * uEye.z - (1. - 2. * lid), pl = fwidth(cut); vec3 skin = mix(dull * light, vec3(.046, .027, .24), power); c = mix(c, mix(skin, vec3(.03, .015, .14), inv(.06, .10, cut)), smoothstep(-pl, pl, cut) * step(.005, lid));
  } else if (vKind < 4.5) {
    vec3 hot = mix(vec3(.05, .62, 1.6), vec3(1.15, 1.8, 1.9), smoothstep(.25, .95, face)); c = mix((dull * .9) * light + shine * .3, hot * (1. + .4 * uZap.w), power);
    #ifdef HERO
    c = mix(c, dull * light + hot * .12, uBad.x * .85);
    #endif
  } else if (vKind > 5.5) {
    float gold = step(.5,vC.r);
    vec3 gas = mix(vec3(.018,.76,1.65),vec3(1.87,.84,.017),gold);
    vec3 enamel = mix(vec3(.008,.012,.125),vec3(.112,.026,.09),gold);
    float current = .5 + .5 * sin(vP.y * 7. - uTime * 5. + vP.x);
    if (vKind > 6.5) {
      // Light runs down the glass between charcoal sockets with brass cuffs.
      float nearEnd = min(vM.x,vM.y);
      float cap = inv(.57,.78,nearEnd);
      float ring = inv(.12,.25,abs(nearEnd-.79));
      float core = smoothstep(.41,.97,face);
      vec3 plasma = gas * (.53+.59*face+.26*current+.28*uZap.w)
        + mix(vec3(.85,1.13,1.14),vec3(1.35,1.06,.49),gold)*core;
      vec3 glass = vec3(.24,.28,.45) * (.52+.44*light) + shine*.34 + core*.14;
      c = mix(glass,plasma,power);
      c = mix(c,enamel*light+shine*.42,cap);
      c = mix(c,vec3(.89,.42,.09)*light+shine*.42,ring*.92);
    } else {
      float ridge = vM.x;
      float bevel = smoothstep(.02,.19,ridge);
      vec3 hot = mix(enamel,gas*(.025+.215*ridge+.033*current+.07*uZap.w),bevel);
      hot += gas * inv(.020,.066,abs(ridge-.20))*.41;
      vec3 drained = mix(vec3(.026,.019,.091),dull*(.51+.47*ridge),bevel);
      c = mix(drained*light,hot*(.83+.24*light),power)+shine*.235;
    }
  } else {
    // The cape, with the gold star of the team in a dark round field.
    vec3 navy = vec3(.025, .015, .17);
    vec3 cloth = mix(vec3(1., .68, .035), vC, smoothstep(.28, .90, vM.y));
    vec2 s = vM - vec2(0., .56);
    float px = fwidth(s.y), d = starAt(vec2(s.x, -s.y), .204);
    cloth = mix(cloth, navy, inv(-px, px, length(s) - .264));
    cloth = mix(cloth, vec3(1.35, .86, .14), inv(-px, px, d));
    float hem = max(smoothstep(.93, .94, vM.y), inv(.006, .012, abs(vM.y - .89)));
    cloth = mix(cloth, navy, hem);
    // A cyan filament runs through the hem, around the navy star patch.
    float thread = max(inv(.015,.028,abs(vM.y-.925)), inv(.015,.029,abs(length(s)-.267)));
    cloth = mix(cloth, vec3(.035,1.02,1.48), thread * power);
    c = cloth * (light + .15) * mix(1., .37, uBad.x);
  }
  shadeNear(vW); gl_FragColor = vec4(shadeFinish(c, vW), 1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`})}function z(){let t=new a;t.setAttribute(`position`,new i(new Float32Array([-1,-1,0,1,-1,0,1,1,0,-1,1,0]),3)),t.setIndex([0,1,2,0,2,3]);let s={value:new o},c={value:0},l=new u({name:`halo of Zap`,uniforms:{...e,uAt:s,uStrong:c},transparent:!0,depthWrite:!1,blending:2,premultipliedAlpha:!0,vertexShader:`uniform vec4 uAt; varying vec2 vP; void main() { vP = position.xy; vec4 p = viewMatrix * vec4(uAt.xyz, 1.); p.xy += position.xy * uAt.w; p.z -= .35; gl_Position = projectionMatrix * p; }`,fragmentShader:`#define SHADE_FRAGMENT
${n}
uniform float uStrong; varying vec2 vP;
    void main() { float d = length(vP), a = atan(vP.y, vP.x), rays = .82 + .18 * sin(a * 7. + uTime * 1.6) * sin(a * 4. - uTime * 1.1); vec3 c = mix(vec3(.08, .55, 1.25), vec3(.30, .10, .95), smoothstep(.35, .9, d)) * exp(-d * 2.6 / rays) * (1. - smoothstep(.65, 1., d)) * uStrong * .72;
      #ifdef TONE_MAPPING
      c *= .7;
      #endif
      gl_FragColor = vec4(shadeGrade(c), 1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
      gl_FragColor.a = min(1., max(gl_FragColor.g, gl_FragColor.b));
    }`}),d=new r(t,l);return d.name=`halo of Zap`,d.frustumCulled=!1,d.renderOrder=1,{mesh:d,set(e,t,n,r,i){s.value.set(e,t,n,r),c.value=i},dispose(){t.dispose(),l.dispose()}}}export{F as a,h as c,N as i,A as l,R as n,P as o,I as r,_ as s,z as t};