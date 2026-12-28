import{B as e,Mt as t,R as n,Yt as r,at as i,xt as a,zt as o}from"./scene-0nP_afjM.js";import{n as s,t as c}from"./optics-o6vUWm3v.js";import{o as l}from"./shapes-DmVGizIA.js";var u={body:0,eyeL:1,eyeR:2,browL:3,browR:4,armL:5,armR:6,handL:7,handR:8,footL:9,footR:10,ring0:11,ring1:12,ring2:13,tongue:14,curl:15,cape:16},d={skin:0,eye:1,lip:2,bowl:3,tooth:4,clay:5,ring:6,brass:7,bib:8,limb:9,cape:10,lens:11},f=[`#ffc22e`,`#2ff0d8`,`#ff5fb0`],p=(e,t,n,i=0,o=0,s=0,c=1)=>new a().makeRotationX(i).premultiply(new a().makeRotationY(o)).premultiply(new a().makeRotationZ(s)).scale(new r(c,c,c)).setPosition(e,t,n);function m(e,t,n,i,a){e.at(t).sheet(a,4,(e,t)=>{let a=e*Math.PI*2,o=(t-.5)*Math.PI,s=n*(.74+.26*Math.cos(a*5))*Math.cos(o);return new r(Math.sin(a)*s,Math.cos(a)*s,Math.sin(o)*i)})}function h(e,t=!1){let n=new l,i=t=>Math.round(t*e),a=u,o=d;n.use(a.body,o.skin,`#120a2a`).blob(i(30),i(20),0,0,0,1,1,1),n.use(a.body,o.lip,`#ff7a3d`).at().sheet(i(26),i(6),(e,t)=>new r(e,t,0)),n.use(a.body,o.bowl,`#000000`).sheet(i(24),i(6),(e,t)=>new r(e,t,0)),n.use(a.body,o.tooth,`#fff6e2`);for(let e of[-.24,.24])n.at().blob(i(7),i(5),e,0,0,.17,.17,.07,.6);n.use(a.tongue,o.clay,`#ff5d86`).at().blob(i(10),i(6),0,0,.5,.5,.16,.62,.9);for(let e of[a.eyeL,a.eyeR])n.use(e,o.eye,`#ffffff`).at().blob(i(14),i(10),0,0,0,1,1,1);for(let e of[a.browL,a.browR])n.use(e,o.clay,`#ffc53d`).at().sheet(i(8),i(6),(e,t)=>{let n=e*Math.PI*2,i=t*2-1,a=.092*Math.sqrt(Math.max(0,1-Math.abs(i)**4));return new r(i*.34,.09*(1-i*i)+Math.cos(n)*a,Math.sin(n)*a)},[1,1],!0);n.use(a.body,o.lens,`#fff1c2`).at().sheet(i(56),4,(e,n)=>{let i=e*2-1,a=Math.min(1,Math.abs(i)/.74),o=Math.max(0,(Math.abs(i)-.74)/.26),s=1.3*(a*(1+a-a*a)),c=1.035+(.3+.065*i)*n,l=(t?.33:.5)*o*o,u=Math.sign(i)*(Math.sin(s)*c+l),d=Math.cos(s)*c+.095*u+l*(.14-.34*n)+.1*n*a**5;return new r(u,d,-.22-.1*n+.57*o*o)}),n.use(a.curl,o.lens,`#ffd65b`).at().sheet(i(22),2,(e,t)=>{let n=-1.28+e*.81;return new r(n,.74-.76*n*n+.115*t*Math.sin(Math.PI*e),-.12)}),n.use(a.curl,o.brass,`#ffdf6c`).at(p(-.47,.57,-.09,0,0,-.31)).sheet(16,4,(e,t)=>{let n=e*Math.PI*2,i=(.22-.16*Math.abs(Math.sin(n*2)))*Math.sin(Math.PI*t);return new r(.77*Math.sin(n)*i,Math.cos(n)*i,.07*Math.cos(Math.PI*t))});for(let[e,t,r]of[[a.armL,a.handL,-1],[a.armR,a.handR,1]]){n.use(e,o.limb,`#3a2280`).at().lathe(i(8),[[.15,0],[.13,.3],[.125,.7],[.15,1]]),n.use(t,o.clay,`#fffaf0`).at().lathe(i(9),[[.1,-.06],[.19,-.05],[.2,.05],[.14,.08]]).blob(i(9),i(6),0,.26,0,.24,.22,.17,.85);for(let[e,t,r,a]of[[-.15,.4,.2,.17],[0,.45,0,.2],[.15,.4,-.2,.17]])n.at(p(e,t,0,.12,0,r)).blob(i(6),i(5),0,a*.4,0,.082,a,.085);n.at(p(-r*.21,.2,.03,0,0,r*.95)).blob(i(6),i(5),0,.1,0,.08,.17,.085)}if(!t){n.use(a.handL,o.brass,`#ffcf5a`),n.at(p(0,.24,.17)).lathe(i(6),[[.02,-.34],[.06,-.32],[.035,-.1],[.035,.5],[.05,.6]]),n.at(p(0,.24,.17)).blob(i(8),i(4),0,.68,0,.18,.12,.05,.7);for(let e of[-.13,0,.13])n.blob(5,i(4),e,.9,0,.038,.18,.05*.8);n.use(a.handR,o.brass,`#ffcf5a`).at(p(0,.24,.17)).lathe(i(6),[[.02,-.34],[.06,-.32],[.035,-.1],[.035,.5],[.05,.6]]),n.blob(i(9),i(5),0,.82,0,.18,.24,.055)}for(let e of[a.footL,a.footR])n.use(e,o.limb,`#3a2280`).at().lathe(i(8),[[.15,.12],[.13,.35],[.14,.75]]),n.use(e,o.clay,`#ffb52e`).at().blob(i(12),i(7),0,.17,.13,.29,.2,.42,.85),n.use(e,o.clay,`#fff3c8`).at().sheet(i(12),5,(e,t)=>{let n=e*Math.PI*2,i=t*Math.PI*2;return new r(Math.sin(n)*(.2+.065*Math.cos(i)),.33+.075*Math.sin(i),-.04+Math.cos(n)*(.2+.065*Math.cos(i)))}),n.use(e,o.clay,`#ff5d86`),m(n,p(0,.35,.4,-1),.16,.05,i(10));return f.slice(0,t?2:3).forEach((e,t)=>{let s=1.24+t*.27;n.use(a.ring0+t,o.ring,e).at().sheet(i(44),6,(e,t)=>{let n=e*Math.PI*2,i=t*Math.PI*2;return new r(Math.sin(n)*(s+Math.cos(i)*.105),Math.sin(i)*.052,Math.cos(n)*(s+Math.cos(i)*.105))},[1,1],!0)}),t&&(n.use(a.body,o.brass,`#ffcf3a`),m(n,p(0,-.72,.74,.72),.21,.05,i(12)),n.use(a.cape,o.cape,`#f2306e`).at().sheet(20,i(8),(e,t)=>{let n=(e-.5)*2,i=.8-t*(1.77+.15*Math.cos(e*Math.PI*10)),a=n*(.5+.66*Math.sqrt(t)),o=Math.max(1.5+.25*t,0),s=i>0?Math.sqrt(Math.max(.2,o*o-i*i)):o+.09*Math.cos(n*15.708)*t;return new r(a*(.8+.2*Math.min(1,t*2)),i-.8,-Math.sqrt(Math.max(.05,s*s-a*a))+1.05)},[1,1])),t||n.use(a.body,o.bib,`#fff8ea`).at().sheet(i(16),i(9),(e,t)=>{let n=(e-.5)*2,i=n*(.62*Math.sqrt(Math.max(0,1-(t*.98)**3.2))),a=-.5-t*.44-.06*Math.abs(n)*t+.16*n*n*(1-t),o=Math.sqrt(Math.max(.02,1-i*i-a*a));return new r(i,a,o).multiplyScalar(1.035+.02*Math.sin(n*9)*t)},[1,1],!0),n.geometry()}var g=e=>`abs(vPart - ${e}.) < .5`,_=`
attribute vec2 aPart; uniform mat4 uBone[17]; uniform vec4 uMouth, uFat; varying vec3 vW, vN, vP, vC; varying vec2 vUv; varying float vPart, vBone;
vec3 onBall(vec2 c) { float x = c.x * uMouth.x, y = uMouth.z + c.y * uMouth.y + uMouth.w * c.x * c.x; return vec3(x, y, sqrt(max(.04, 1. - x * x - y * y))); }
/** The belly gets round below, and the cheeks come out beside the mouth. */
vec3 full(vec3 p) { float low = 1. - smoothstep(-.7, .95, p.y); p.xz *= 1. + uFat.x * low; p.y -= uFat.x * .35 * low * max(-p.y + .3, 0.); vec3 c = vec3(abs(p.x) - .66, p.y - uMouth.z - .04, p.z - .60); float k = exp(-dot(c, c) * 4.6) * uFat.y; p += vec3(p.x / (.18 + abs(p.x)) * .27, .03, .16) * k; return p; }
void main() {
  vec3 p = position, n = normal; vPart = aPart.y; vBone = aPart.x; vUv = uv; vC = color; vP = position;
  if (${g(d.lip)}) { float a = position.x * 6.28318, t = position.y * 6.28318; vec2 c = vec2(cos(a), sin(a)); vec3 m = onBall(c), up = normalize(m), side = normalize(vec3(c.x * uMouth.y, c.y * uMouth.x, .0001)); n = side * cos(t) + up * sin(t); p = m + n * uFat.w * (1. + .12 * sin(a * 2. + 1.)); }
  else if (${g(d.bowl)}) { float a = position.x * 6.28318, d = position.y; float r = 1. - d * d * .98; p = onBall(vec2(cos(a), sin(a)) * r); p.z = mix(p.z, .05, smoothstep(0., 1., d)); n = vec3(-cos(a), -sin(a), .7); vP = vec3(cos(a) * r, sin(a) * r, d); }
  else if (${g(d.tooth)}) { float k = smoothstep(.10, .34, uMouth.y), x = position.x > 0. ? .24 : -.24; vec3 m = onBall(vec2(x / max(uMouth.x, .3) * .8, .97)); p = m + (position - vec3(x, .10, 0.)) * vec3(1., 1.1, 1.) * k - vec3(0., 0., .07); }
  if (${g(d.skin)} || ${g(d.lip)} || ${g(d.bowl)} || ${g(d.tooth)} || ${g(d.bib)}) p = full(p);
  mat4 b = uBone[int(aPart.x + .5)]; vec3 s = vec3(dot(b[0].xyz, b[0].xyz), dot(b[1].xyz, b[1].xyz), dot(b[2].xyz, b[2].xyz)); n = mat3(modelMatrix) * (mat3(b) * (n / max(s, vec3(1e-5)))); vec4 w = modelMatrix * (b * vec4(p, 1.)); vW = w.xyz; vN = n; gl_Position = projectionMatrix * viewMatrix * w; }`,v=`
float hh(vec3 p) { p = fract(p * vec3(.1031, .1030, .0973)); p += dot(p, p.yxz + 33.33); return fract((p.x + p.y) * p.z); }
float nn(vec3 p) { vec3 i = floor(p), f = p - i; f *= f * (3. - 2. * f); return mix(mix(mix(hh(i), hh(i + vec3(1., 0., 0.)), f.x), mix(hh(i + vec3(0., 1., 0.)), hh(i + vec3(1., 1., 0.)), f.x), f.y), mix(mix(hh(i + vec3(0., 0., 1.)), hh(i + vec3(1., 0., 1.)), f.x), mix(hh(i + vec3(0., 1., 1.)), hh(i + 1.), f.x), f.y), f.z); }
/** Stars that lie in the skin, one in some cells. */
float dust(vec3 p, float many, float share) { p *= many; vec3 i = floor(p), f = p - i - .5; float o = hh(i + 3.); if (o > share) return 0.; f -= (vec3(hh(i + 1.7), hh(i + 5.1), hh(i + 8.3)) - .5) * .5; float r = .13 + .12 * hh(i + 2.2); return (1. - smoothstep(r * .3, r, length(f))) * (.55 + .45 * sin(uTime * (1.2 + 3. * o) + o * 80.)); }`,y=`${v}
vec3 nightSkin(vec3 p, vec3 col, float edge, float hot) { float a = atan(p.x, p.z) + p.y * 2.6 + uTime * .10, cloud = nn(vec3(cos(a) * 1.7, p.y * 3., sin(a) * 1.7)); vec3 glow = mix(vec3(.10, .05, .42), vec3(.52, .10, .50), nn(p * 2.1 + 4.)) * smoothstep(.48, .85, cloud) * .42 + vec3(1.1, 1.05, 1.3) * dust(p, 6., .55) * 1.8 + vec3(1.2, .95, .55) * dust(p + 4.2, 3.6, .42) * 2.; return col + glow * (1. - hot * .7) + mix(mix(vec3(.95, .22, .62), vec3(2.6, 1.35, .42), smoothstep(.45, .85, edge)), vec3(2.4, .6, .1), hot) * pow(edge, 3.); }`,b=`
#define SHADE_FRAGMENT
${n}
${y}
${c}
uniform vec4 uMouth, uFat, uGaze, uEye; uniform vec3 uBelt; uniform float uSpin;
#ifdef HERO
uniform vec4 uBad;
#endif
 varying vec3 vW, vN, vP, vC; varying vec2 vUv; varying float vPart, vBone;
void main() {
  vec3 n = normalize(vN), v = normalize(cameraPosition - vW), col = vC, add = vec3(0.); if (dot(n, v) < 0.) n = -n; float edge = 1. - max(dot(n, v), 0.), gloss = .25, tight = 28., hot = uFat.z;
  if (${g(d.skin)}) {
    vec2 q = vec2(vP.x / uMouth.x, (vP.y - uMouth.z - uMouth.w * pow(abs(vP.x / uMouth.x), 2.)) / uMouth.y); if (vP.z > 0. && dot(q, q) < 1.) discard;
    col = mix(col, vec3(.55, .05, .03), hot * (.55 + .45 * smoothstep(-1., 1., vP.y))); vec2 cheek = vec2(abs(vP.x) - .70, vP.y - .10); col = mix(col, vec3(.62, .10, .34), vP.z > 0. ? .75 * exp(-dot(cheek, cheek) * 42.) : 0.); vec3 lit = col * shadeLight(vW, n); col = nightSkin(vP, lit, edge, hot); col *= .53 + .47 * max(hot, smoothstep(.33, .82, edge)); gloss = .02; tight = 80.;
    // Golden fire surrounds a deep glass lens. The second image of the
    // filament is upside down, behind the stars in the middle.
    vec2 xy = lensXY(n,v);
    vec3 front = lensLight(n,v,xy,edge);
    // Keep the brow and bright whites separated from the window.
    float eyes = smoothstep(.18,.72,vP.z)*smoothstep(.1,.34,vP.y);
    front *= 1.-.69*eyes;
    front *= 1.-.57*smoothstep(.68,.92,vP.y);
    float wire = length(xy + vec2(.04,-.15))-.985;
    float crescent = (1.-smoothstep(.01,.065,abs(wire)))*smoothstep(.48,.79,-xy.y);
    col += front * mix(vec3(.88,1.,1.),vec3(1.,.57,.27),hot) * (1.-smoothstep(.64,.86,edge));
    col += vec3(1.5,.38,.075)*crescent + vec3(.28,.04,.64)*smoothstep(.32,.74,edge)*(1.-hot);
    col += vec3(.32,.83,1.12)*glint(xy-vec2(.68,.48));
    #ifdef HERO
    col = mix(col, vec3(dot(col, vec3(.33))) * vec3(.9, .8, 1.15), uBad.x * .6); float band = smoothstep(.20, .23, abs(vP.y - .56)); col = mix(col, mix(vec3(.02, .015, .03), vec3(.75), smoothstep(.17, .19, abs(vP.y - .56)) * (1. - band)) * shadeLight(vW, n), uBad.x * (1. - band));
    #endif
  } else if (${g(d.bowl)}) {
    // The throat: arms of light that turn and fall into the dark. At the end there is nothing.
    float d = vP.z, a = atan(vP.y, vP.x), arms = .5 + .5 * sin(a * 3. + d * 7. - uSpin * 3.), fine = .5 + .5 * sin(a * 7. + d * 13. - uSpin * 5. + 1.); float band = (.22 + .78 * arms * arms) * (.7 + .3 * fine); vec3 c = mix(vec3(2.6, 1.25, .38), vec3(2.0, .30, 1.05), smoothstep(.12, .42, d)); c = mix(c, vec3(.40, .22, 2.1), smoothstep(.40, .70, d)); c = mix(c, vec3(2.6, .7, .1), hot);
    col = c * band * (1. - smoothstep(.62, .84, d)) * (.45 + .55 * smoothstep(0., .22, d)) + vec3(1.3, 1.2, 1.5) * smoothstep(.55, .62, d) * (1. - smoothstep(.62, .67, d)) * .8; gloss = 0.;
  } else if (${g(d.eye)}) {
    vec2 g = vP.xy - uGaze.xy * .38; float up = uEye.x + uGaze.z * vP.x * (vBone < 1.5 ? -1. : 1.), lid = vP.y > up || vP.y < -uEye.y ? 1. : 0., r = length(g); col = vec3(1., .98, .94);
    if (uEye.w > .5) { float s = sin(atan(g.y, g.x) + r * 15. - uEye.z * 6.); col = mix(col, vec3(.30, .10, .62), smoothstep(-.1, .1, s) * step(r, .92)); }
    else { float p = uEye.z; col = mix(col, vec3(.98, .62, .10), 1. - smoothstep(p * 1.28 - .03, p * 1.28 + .03, r)); col = mix(col, vec3(.02, .01, .05), 1. - smoothstep(p - .03, p + .03, r)); add = vec3(1.5) * ((1. - smoothstep(.10, .15, length(g - vec2(-.16, .20) * (p / .5)))) + .6 * (1. - smoothstep(.05, .09, length(g - vec2(.16, -.14))))); }
    if (vP.z < 0.) add = vec3(0.); if (lid > .5) { col = mix(vec3(.23, .11, .52), vec3(.7, .1, .06), hot); add = vec3(0.); }
    #ifdef HERO
    if (lid > .5) col = mix(col, vec3(.03, .02, .05), uBad.x);
    #endif
    col = col * (shadeLight(vW, n) * .85 + .16) + add; gloss = lid > .5 ? .15 : .7; tight = 70.;
  } else if (${g(d.lens)}) {
    // Long filaments run faster on the hot inner rim. Keep the outer
    // edge dark enough to read against a pale sky or a white card.
    float x = vUv.x, y = vUv.y, phase = x * 19. - uTime * (1.9 - y * .7);
    float d = y + .028 * sin(phase + y * 7.);
    float arc = .5 + .5 * sin(phase * 1.7 + y * 21.);
    vec3 fire = mix(vec3(2.2, .32, .035), vec3(.58, .032, .012), smoothstep(.3, .7, d));
    vec3 cold = mix(vec3(.12, .005, .065), vec3(2.4, .34, .012), arc);
    col = mix(fire, cold, smoothstep(.66, .84, d)) * (.68 + .42 * arc);
    col += vec3(3., 2., .93) * (1. - smoothstep(.04, .22, abs(d - .21)));
    col += vec3(1.6, .85, .42) * (1. - smoothstep(.012, .06, abs(d - .57))) * arc;
    col *= (.22 + .78 * (1. - smoothstep(.43, .5, abs(x - .5)))) * (.18 + .82 * smoothstep(0., .1, y) * (1. - smoothstep(.87, 1., y)));
    gloss = 0.;
  } else if (${g(d.ring)}) {
    float i = vBone - 10.99, on = i < .5 ? uBelt.x : i < 1.5 ? uBelt.y : uBelt.z, run = .5 + .5 * sin(vUv.x * 31.4159 - uTime * (3.4 - i * .5)), bead = .5 + .5 * sin(vUv.x * 125.66 + uTime * 2.); if (on < .02) discard; float bevel = abs(sin(vUv.y*6.283));
    col = vC * (.55 + .9 * run * run + .28 * bead + .69*bevel) + vec3(1.) * pow(run, 9.) * .42;
    col += vec3(.65,.83,.94)*(1.-smoothstep(.04,.17,abs(bevel-.76)))*(.3+.7*run); col = mix(col, vec3(2.4), clamp(on - 1., 0., 1.)); gloss = 0.;
  } else if (${g(d.brass)}) { vec3 r = reflect(-v, n); col = col * (skyMirror(r, .35) * 1.0 + .35 + .5 * shadeLight(vW, n)); gloss = .9; tight = 40.; }
  else if (${g(d.lip)}) { col = mix(col, vec3(.9, .16, .06), hot) * shadeLight(vW, n) + mix(vec3(.55, .30, 1.2), vec3(1.6, .8, .3), .4) * pow(edge, 3.) * .6; gloss = .98; tight = 62.; col += vec3(.82,.32,.05) * pow(max(0.,sin(vUv.y*12.566+.3)),8.); }
  else if (${g(d.bib)}) { float line = smoothstep(.90, .93, vUv.y) + step(vUv.x, .035) + step(.965, vUv.x); vec2 q = vec2(vUv.x - .5, vUv.y - .48) * vec2(1.3, 1.); float ball = length(q); vec3 print = mix(vec3(1., .74, .22), vec3(1., .45, .60), step(.0, sin(q.y * 38.))); q = mat2(.93, .36, -.36, .93) * q; float ring = abs(length(q * vec2(.52, 1.9)) - .185); col = mix(col, print, 1. - smoothstep(.165, .185, ball)); col = mix(col, vec3(.42, .22, .82), (1. - smoothstep(.018, .032, ring)) * step(min(ball - .19, -q.y), 0.)); col = mix(col, vec3(1., .36, .55), clamp(line, 0., 1.)); col *= shadeLight(vW, n) + .1; gloss = .05; }
  else if (${g(d.limb)}) col = nightSkin(vP * 1.7 + 3., col * shadeLight(vW, n), edge * .8, hot);
  #ifdef HERO
  else if (abs(vPart - 10.) < .5) {
    // The cape: ruby glass with a golden hem, the star of the team, and the crack after the first hit.
    vec2 q = vec2((vUv.x - .5) * 2.0, .46 - vUv.y) * vec2(1., 1.82); col *= .80 + .26 * sin((vUv.x - .5) * 19. - 1.) * smoothstep(.1, .9, vUv.y); bool back = dot(vN, cameraPosition - vW) < 0.; float a = atan(q.x, q.y), s = length(q) / (.74 + .26 * cos(a * 5.)), hem = smoothstep(.93, .94, vUv.y) + step(vUv.x, .035) + step(.965, vUv.x); col = mix(col, vec3(1., .72, .16), clamp(hem, 0., 1.)); col = mix(col, vec3(1., .74, .14) * (1.1 - .3 * s), 1. - smoothstep(.33, .345, s)); col = mix(col, col * vec3(.5, .42, .6), uBad.x);
    float way = -.44 - (q.y - .10) * .10 + .15 * (abs(fract(q.y * 2.1) - .5) * 4. - 1.), off = abs(q.x + way * -1.), inside = step(-.70, q.y) * step(q.y, .60), wide = .055 * (1. - smoothstep(.2, .66, abs(q.y + .07))) + .012; col = mix(col, vec3(.10, .01, .05), uBad.y * inside * (1. - smoothstep(wide + .035, wide + .05, off))); col = mix(col, vec3(1.3, 1.2, 1.05), uBad.y * inside * (1. - smoothstep(wide - .01, wide + .01, off)));
    col = col * (shadeLight(vW, n) + .08) + vC * vec3(1.6, 1.1, 1.3) * pow(edge, 2.5) * .5; float fold = abs(fract(vUv.x*5.+.1)*2.-1.);
    col *= .55+.52*fold;
    col += vec3(.62,.19,.35)*smoothstep(.76,.99,fold)*(1.-uBad.x);
    col += vec3(.48,.91,1.)*smoothstep(.97,1.,vUv.y);
    gloss = .65; tight = 50.; }
  #endif
  else { col = col * (shadeLight(vW, n) + .05) + uRimColor * pow(edge, 4.) * .3; gloss = .35; tight = 30.; }
  col += gloss * uKeyColor * pow(max(dot(n, normalize(uKey + v)), 0.), tight);
  gl_FragColor = vec4(shadeFinish(col, vW), 1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;function x(t){let n=new o({name:t.uBad?`black hole hero`:`black hole`,defines:t.uBad?{HERO:1}:{},uniforms:{...e,...t},vertexShader:_,fragmentShader:b,side:2});return n.vertexColors=!0,n}function S(t){return new o({name:`whirl`,transparent:!0,depthWrite:!1,blending:2,uniforms:{...e,...t},vertexShader:`uniform vec4 uWhirl; varying vec2 vQ; void main() { vQ = position.xz; vec4 w = modelMatrix * vec4(position.x * uWhirl.w, 0., position.z * uWhirl.w, 1.); w.y = .035; gl_Position = projectionMatrix * viewMatrix * w; }`,fragmentShader:`
#define SHADE_FRAGMENT
${n}
${v}
uniform vec4 uWhirl; varying vec2 vQ;
void main() { float r = length(vQ), a = atan(vQ.y, vQ.x); if (r > 1.) discard; float w = a + 2.4 * log(r + .08) + uWhirl.y, s = sin(w * 4.) * .5 + .5, f = sin(w * 9. + r * 6.) * .5 + .5, fade = (1. - smoothstep(.5, 1., r)) * smoothstep(.10, .26, r); float bits = nn(vec3(cos(w) * 9., sin(w) * 9., r * 16. + uTime * 5.)); vec3 c = mix(vec3(1., .62, .20), vec3(.90, .18, .62), smoothstep(.22, .55, r)); c = mix(c, vec3(.22, .36, 1.), smoothstep(.5, .95, r)); c *= pow(s, 2.5) * .55 + pow(f, 5.) * .30 + smoothstep(.74, .84, bits) * 1.1; gl_FragColor = vec4(c * fade * uWhirl.x * (.7 + .8 * uWhirl.z), 1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`})}function C(t){return new o({name:`star crumbs`,transparent:!0,depthWrite:!1,uniforms:{...e,...t},vertexShader:`
attribute vec4 aOne; uniform vec4 uFrom, uTo; varying vec2 vQ; varying vec4 vOne; varying float vOn; uniform float uTime;
void main() { vQ = position.xy; vOne = aOne; float k = uFrom.w; vec3 c, x = vec3(viewMatrix[0][0], viewMatrix[1][0], viewMatrix[2][0]), y = vec3(viewMatrix[0][1], viewMatrix[1][1], viewMatrix[2][1]); float size; vec2 q = position.xy;
  if (uTo.w > 1.5) { float g = fract(aOne.x + uTime * 1.1), side = aOne.y > .5 ? 1. : -1.; c = uFrom.xyz + uTo.xyz * side * (1. + g * 1.1) + vec3(0., .3 + g * 1.5, 0.) + (aOne.zwx - .5) * .3 * g; size = (.16 + .42 * g) * smoothstep(0., .15, g); vOn = (1. - g) * k; }
  else { float go = clamp(k * 1.5 - aOne.x * .5, 0., 1.), wide = smoothstep(0., .25, go); vec3 way = uTo.xyz - uFrom.xyz, side = normalize(vec3(way.z, 0., -way.x)); c = uFrom.xyz + way * go; c += side * (aOne.y - .5) * 2.2 * wide + vec3(0., (aOne.z - .3) * 1.1 * wide + sin(go * 3.14) * .5, 0.); size = (uTo.w > .5 ? .55 + .5 * aOne.w : .22 + .26 * aOne.w) * smoothstep(0., .06, go) * (1. - smoothstep(.92, 1., go)); vOn = 1.; float r = aOne.w * 6. + uTime * 7. * (aOne.y - .5), cs = cos(r), sn = sin(r); q = mat2(cs, sn, -sn, cs) * q; }
  gl_Position = projectionMatrix * viewMatrix * vec4(c + (x * q.x + y * q.y) * size, 1.); }`,fragmentShader:`
uniform vec4 uTo; varying vec2 vQ; varying vec4 vOne; varying float vOn;
void main() { float r = length(vQ), a = atan(vQ.x, vQ.y), on; vec3 c; if (uTo.w > 1.5) { on = (1. - smoothstep(.55, 1., r)) * vOn * .7; c = vec3(.62, .55, .70); } else if (uTo.w > .5) { on = 1. - smoothstep(.75, 1., r); c = mix(vec3(3., 2., .5), vec3(2.4, .35, .03), smoothstep(.2, .85, r)); } else { float s = r / (.66 + .30 * cos(a * 5.)); on = 1. - smoothstep(.92, 1., s); c = mix(vOne.w < .5 ? vec3(1.5, .85, .12) : vec3(.12, .95, 1.15), vec3(1.9, 1.8, 1.5), 1. - smoothstep(.1, .5, s)); } gl_FragColor = vec4(c, on);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`})}function w(t){return new o({name:`small hole`,transparent:!0,premultipliedAlpha:!0,depthWrite:!1,side:2,blending:5,blendSrc:201,blendDst:205,uniforms:{...e,...t},vertexShader:`uniform vec4 uHole; varying vec2 vQ; void main() { vQ = position.xz; float r = length(vQ); vec4 w = vec4(uHole.xyz + vec3(vQ.x * uHole.w, .06 + .5 * smoothstep(.4, 1., r) * (1. - smoothstep(.75, 1., r)), vQ.y * uHole.w), 1.); gl_Position = projectionMatrix * viewMatrix * w; }`,fragmentShader:`
#define SHADE_FRAGMENT
${n}
${v}
${s}
uniform vec4 uHow; varying vec2 vQ;
void main() { float r = length(vQ), a = atan(vQ.y, vQ.x), w = a + 2.2 * log(r + .06) + uHow.y, s = sin(w * 3.) * .5 + .5, f = sin(w * 8.) * .5 + .5, on = uHow.x, core = max(.001,.33 * on); float dark = 1. - smoothstep(core * .85, core, r), rim = exp(-pow(abs(r - core) * 17., 2.)), fade = (1. - smoothstep(.55 * on, max(.02, on), r)) * smoothstep(core * .8, core * 1.3, r), bits = smoothstep(.72, .82, nn(vec3(cos(w) * 7., sin(w) * 7., r * 12. + uTime * 6.)));
  // Night lies under the arms, so that the hole is as strong on paper as on a dark carpet.
  vec3 arm = mix(mix(vec3(1.9, .95, .22), vec3(1.25, .16, .72), smoothstep(.30, .55, r)), vec3(.16, .42, 1.5), smoothstep(.55, .95, r)); float lit = clamp(pow(s, 2.) * .75 + pow(f, 4.) * .35 + bits * .8, 0., 1.), body = fade * .94; vec3 c = mix(vec3(.075, .02, .23), arm, lit) * body;
  c += powerLens(vQ*vec2(1.,-1.)/core) * dark * smoothstep(.0,.26,on);
  c += vec3(.32,.91,1.74)*body*pow(f,18.)*.37; c += vec3(2.2, 1.35, .45) * rim * on; c += vec3(.95, .62, 1.0) * uHow.z * (1. - smoothstep(.15, .6, r)); gl_FragColor = vec4(c, clamp(dark + body + rim * on + uHow.z * .8 * (1. - smoothstep(.15, .6, r)), 0., 1.) * step(.01, on));
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`})}var T=1.36,E=1.95,D=new r(0,1,0),O=Math.sin,k=(e,t=0,n=1)=>Math.max(t,Math.min(n,e)),A={reach:.78,wide:.46,open:.07,mouth:-.12,smile:.14,puff:0,fat:0,hot:0,up:.8,low:1.2,tilt:0,pupil:.46,gx:0,gy:-.1,eye:1,brow:0,browTurn:0,tongue:0,armUp:-.2,armOut:.8,armFore:.3,float:.12,nod:0,roll:0,tall:1,paddle:.3},j=()=>Array.from({length:17},()=>new a);function M(e){let n=e.uBone.value,o=new r,s=new t,c=new i,l=new r,d=new r,f=new r,p=new a,m=[0,0,0],h=(e,t,r,i,a,u,d,f=0,p=0,m=0)=>n[e].compose(o.set(t,r,i),s.setFromEuler(c.set(f,p,m)),l.set(a,u,d));return function(t,r,i){let a=u,{dizzy:g,bump:_,belly:v,step:y}=r,b=_<.5?O(_*12)*Math.exp(-_*6):0,x=t.tall*(1-.16*b)+.012*O(i*2.4),S=T/Math.sqrt(x)*(1+.05*b),C=E+t.float-(1-x)*T*.6;p.compose(o.set(0,C,0),s.setFromEuler(c.set(t.nod,0,t.roll)),l.set(1,1,1)),h(a.body,0,0,0,S,T*x,S);let w=(e,t,n)=>n.set(e,t,Math.sqrt(Math.max(.03,1-e*e-t*t))).multiply(l.set(S,T*x,S));for(let e of[0,1]){let c=e?1:-1,u=.36*t.eye*(g&&e?.88:1);w(c*.325,.6+.03*c*(g?1:.4),d),h(e?a.eyeR:a.eyeL,d.x,d.y,d.z-u*.18,u,u*1.14,u*.72,-.24,c*.2,0),h(e?a.browR:a.browL,d.x+c*.02,d.y+u*1.16+.09+t.brow,d.z+.02-t.brow*.3,1,1,1,-.3,c*.24,c*t.browTurn+(g?.25*O(i*3+e*2):0));let p=.06*O(i*2.2+e*1.3);d.set(c*S*.9,-.12,.1),f.set(c*t.armOut*.72,t.armUp*.9+p,.15+t.armFore*.75).normalize().multiplyScalar(t.reach),t.armOut<.5&&(f.x-=c*.35),s.setFromUnitVectors(D,o.copy(f).normalize());let m=f.length();n[e?a.armR:a.armL].compose(o.copy(d),s,l.set(1,m,1)),f.add(d),h(e?a.handR:a.handL,f.x,f.y,f.z,1.18,1.18,1.18,.1+t.armFore*.25,0,-c*(.25+.4*t.armUp*(t.armUp>0?1:.2)));let _=y*2+(e?Math.PI:0),v=t.paddle,b=r.calm?0:t.float;h(e?a.footR:a.footL,c*.46,-C+b*.5+.02+.2*v*Math.max(0,O(_)),.12+.3*v*Math.cos(_),1.08,1.08,1.08,.35*v*O(_),c*.3,0)}let A=t.tongue;A>.03?(w(0,t.mouth-t.open*.62,d),h(a.tongue,.06,d.y+.01,d.z-.42+.2*A,t.wide*.86,.9,.55+.55*A,.22+.25*A+.1*O(i*9)*A)):h(a.tongue,0,0,0,0,0,0),h(a.curl,0,T*x*.95,-.02,1.15,1.15,1.15,0,0,.08*O(i*3.1)-t.roll*.8),h(a.cape,0,.8*T*.72,-1.05,1,1,1,.05+.75*r.cape+.05*O(i*9)*r.cape,0,0);for(let e=0;e<3;e++){let n=+(e<r.belts),o=e===r.belts?k(r.burst):0;m[e]=o>0&&o<1?1+o:n;let s=1+o*2.2+t.fat*.75+.03*O(i*3+e);h(a.ring0+e,0,-.52+o*.6,0,s,1,s,.16+.07*O(i*1.9+e*.9)+t.nod*-.5,i*(.7-e*.15),.12*O(i*1.5+e*1.1))}e.uBelt.value.set(m[0],m[1],m[2]);for(let e=0;e<17;e++)e!==a.footL&&e!==a.footR?n[e].premultiply(p):n[e].elements[13]+=C;e.uMouth.value.set(t.wide,t.open,t.mouth,t.smile),e.uFat.value.set(t.fat+v,t.puff+.5*Math.max(0,b),t.hot,.075+.03*(t.puff>.5)),e.uGaze.value.set(t.gx,t.gy,t.tilt,0),e.uEye.value.set(t.up,t.low,g?i*.6:t.pupil,+!!g)}}export{M as a,x as c,j as i,S as l,E as n,C as o,T as r,w as s,A as t,h as u};