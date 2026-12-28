import{B as e,Mt as t,R as n,Xt as r,Yt as i,at as a,xt as o,zt as s}from"./scene-0nP_afjM.js";import{o as c}from"./shapes-DmVGizIA.js";import{t as l}from"./engraving-D2x0QtLx.js";var u={body:0,eyeL:1,eyeR:2,browL:3,browR:4,glasses:5,mouth:6,hat:7,lamp:8,hoop:9,footL:10,footR:11,legL:12,legR:13,cape:14},d={star:0,eye:1,lens:2,frame:3,mouth:4,clay:5,stripe:6,glass:7,hoop:8,sock:9,cape:10,gold:11,bore:12},f={tip:1.74,dent:.8,front:.58},p={center:1.28,lower:.13,radius:.133},m=(e,t,n,r=0,i=0,a=0)=>new o().makeRotationX(r).premultiply(new o().makeRotationY(i)).premultiply(new o().makeRotationZ(a)).setPosition(e,t,n),h=e=>{let t=Math.cos(e*5);return(f.dent+(f.tip-f.dent)*((t+1)/2)**1.15)*(Math.cos(e)<-.3?1-.13*((t+1)/2):1)},g=(e,t)=>{let n=h(e),r=Math.max(0,Math.cos(t))**.72,a=Math.sin(t),o=n*r,s=1-.34*Math.max(0,o-.62)**1.1;return new i(Math.sin(e)*o,Math.cos(e)*o,Math.sign(a)*Math.abs(a)**.9*(a>0?.6:.52)*s)},_=(e,t,n,r,a,o=1)=>e.sheet(r,a,(e,r)=>{let a=e*Math.PI*2,s=r*Math.PI*2;return new i(Math.sin(a)*(t+n*Math.cos(s)),Math.sin(s)*n*o,Math.cos(a)*(t+n*Math.cos(s)))},[1,1],!0);function v(e,t=`boss`){let n=new c,r=t=>Math.max(4,Math.round(t*e)),a=u,s=d,l=f.front,v=Math.max(30,Math.round(4*e)*10);n.use(a.body,s.star,`#ffffff`).at().sheet(v,r(11),(e,t)=>g(e*Math.PI*2,(t-.5)*Math.PI));let y=(e,t,n)=>{let r=Math.atan2(e,t);return g(r,n*Math.acos(Math.min(1,(Math.hypot(e,t)/h(r))**(1/.72)))).z};for(let e=0;e<5;e++){let t=e*Math.PI*2/5,o=p.center-(Math.cos(t)<-.3?p.lower:0),c=Math.sin(t)*o,l=Math.cos(t)*o;n.use(a.body,s.bore,`#835021`).at().sheet(r(12),2,(e,t)=>{let n=e*Math.PI*2,r=c+Math.sin(n)*p.radius,a=l+Math.cos(n)*p.radius;return new i(r,a,y(r,a,-1)*(1-t)+y(r,a,1)*t)},[1,1],!0)}for(let e of[a.eyeL,a.eyeR])n.use(e,s.eye,`#ffffff`).at().blob(r(13),r(9),0,0,0,1,1,1);for(let e of[a.browL,a.browR])n.use(e,s.clay,`#b04a12`).at().sheet(r(7),r(5),(e,t)=>{let n=e*Math.PI*2,r=t*2-1,a=.085*Math.sqrt(Math.max(0,1-Math.abs(r)**4));return new i(r*.27,.06*(1-r*r)+Math.cos(n)*a,Math.sin(n)*a)},[1,1],!0);for(let e of[-1,1]){let t=m(e*.4,0,.02,0,e*.16);n.use(a.glasses,s.lens,`#ff4fa0`).at(t).sheet(r(18),4,(e,t)=>{let n=e*Math.PI*2,r=t*.375;return new i(Math.sin(n)*r*1.08,Math.cos(n)*r,.1*(1-t*t))},[1,1],!0),n.use(a.glasses,s.frame,`#d6a268`).at(t.clone().multiply(new o().makeRotationX(Math.PI/2)).multiply(new o().makeScale(1.08,1,1))),_(n,.385,.062,r(20),r(6)),n.at(m(e*.83,.05,-.16,Math.PI/2,e*.1)).lathe(r(5),[[.045,-.16],[.045,.22]])}n.use(a.glasses,s.frame,`#d6a268`).at(m(0,.06,.07,0,0,Math.PI/2)).lathe(r(6),[[.05,-.09],[.04,0],[.05,.09]]),n.use(a.mouth,s.mouth,`#6a1030`).at().sheet(r(18),5,(e,t)=>{let n=e*Math.PI*2;return new i(Math.sin(n)*t,Math.cos(n)*t,.05*(1-t*t))},[1,1],!0),n.use(a.hat,s.clay,`#264f71`).at().lathe(r(16),[[.52,-.16],[.6,-.06],[.56,.05],[.42,.1],[.3,.1]]),n.use(a.hat,s.stripe,`#fff0d6`).at().lathe(r(16),[[.42,.06],[.375,.3],[.335,.55],[.305,.8]]).lathe(r(16),[[.3,.76],[.42,.8],[.43,.87],[.28,.88]]),n.use(a.hat,s.glass,`#fff0b0`).at().lathe(r(13),[[.235,.87],[.245,1.02],[.235,1.18]]),n.use(a.hat,s.clay,`#ac3a4e`).at().lathe(r(14),[[.33,1.15],[.32,1.21],[.24,1.33],[.1,1.41],[.02,1.43]]).blob(r(7),r(5),0,1.47,0,.075,.075,.075);for(let e=0;e<6;e++){let t=e/6*Math.PI*2;n.use(a.hat,s.gold,`#f5bb48`).at(m(Math.sin(t)*.4,.86,Math.cos(t)*.4)).lathe(4,[[.018,0],[.018,.17]])}n.at(m(0,1.03,0)),_(n,.4,.02,r(16),4),n.use(a.lamp,s.gold,`#f5bb48`).at(m(0,0,0,Math.PI/2)).lathe(r(9),[[.09,-.21],[.16,-.2],[.1,-.05],[.1,.05],[.16,.2],[.09,.21]]);for(let[e,t,o]of[[a.legL,a.footL,-1],[a.legR,a.footR,1]]){n.use(e,s.sock,`#fff8ee`).at().lathe(r(9),[[.17,0],[.15,.35],[.16,.7],[.19,1]]),n.use(t,s.clay,`#bf5076`).at().blob(r(12),5,0,.06,.13,.3,.08,.45,.8),n.use(t,s.clay,`#fffaf2`).at().blob(r(12),r(7),0,.21,.11,.27,.19,.4,.85).blob(r(8),r(5),0,.33,-.05,.2,.15,.2),n.use(t,s.clay,`#336477`).at(m(0,.24,.4,.2)).blob(r(8),r(4),0,0,0,.2,.1,.12,.8);for(let e of[.12,.22])n.at(m(0,.4-e*.42,e+.06,.35,0,Math.PI/2)).lathe(4,[[.026,-.13],[.026,.13]]);n.use(t,s.gold,`#ffc93c`).at(m(o*.27,.22,.04,0,o*Math.PI/2)).sheet(10,1,(e,t)=>{let n=e*Math.PI*2,r=t*(.085+.035*Math.cos(n*5));return new i(Math.sin(n)*r,Math.cos(n)*r,.02)},[1,1],!0)}return t===`hero`?(n.use(a.body,s.gold,`#fff2c0`).at(m(0,-.8,l-.1,.45)).sheet(20,3,(e,t)=>{let n=e*Math.PI*2,r=t*(.17+.07*Math.cos(n*5));return new i(Math.sin(n)*r,Math.cos(n)*r,.07*(1-t*t))},[1,1],!0),n.use(a.cape,s.cape,`#40508e`).at().sheet(r(10),r(8),(e,t)=>{let n=(e-.5)*2,r=n*(.62+.72*Math.sqrt(t)),a=.1*Math.sin(n*9.5)*t;return new i(r,-t*1.95,-.1-.24*Math.sqrt(Math.max(0,1-n*n*.8))-.3*t+a)},[1,1])):(n.use(a.hoop,s.hoop,`#ffffff`).at(),_(n,1.22,.07,r(36),6)),n.geometry()}var y=()=>({uBone:{value:Array.from({length:15},()=>new o)},uArm:{value:new r},uLid:{value:new r(1,1.2,.45,0)},uFace:{value:new r(0,0,1,.1)},uGlow:{value:new r},uBad:{value:new r}}),b=e=>`abs(vPart - ${e}.) < .5`,x=`
attribute vec2 aPart; uniform mat4 uBone[15]; uniform vec4 uArm, uFace; varying vec3 vW, vN, vP, vC; varying vec2 vUv; varying float vPart, vBone;
void main() {
  vPart = aPart.y; vBone = aPart.x; vUv = uv; vC = color; vP = position; vec3 p = position, n = normal;
  if (aPart.x < .5 && (aPart.y < .5 || ${b(d.bore)})) {
    // The side points of the star are his arms. They bend softly at the shoulder.
    float side = p.x < 0. ? -1. : 1., k = smoothstep(.55, 1.25, abs(p.x)) * smoothstep(-.42, .02, p.y); vec3 hinge = vec3(side * .62, .20, 0.), q = p - hinge; float up = (side < 0. ? uArm.x : uArm.y) * k * side, fore = uArm.z * k * side, c = cos(up), s = sin(up);
    q.xy = vec2(c * q.x - s * q.y, s * q.x + c * q.y); n.xy = vec2(c * n.x - s * n.y, s * n.x + c * n.y); c = cos(fore); s = sin(fore); q.xz = vec2(c * q.x - s * q.z, s * q.x + c * q.z); n.xz = vec2(c * n.x - s * n.z, s * n.x + c * n.z);  p = hinge + q;
  }
  // The corners of the mouth go up with his mood, and it follows the round belly.
  if (${b(d.mouth)}) { p.y += uFace.z * (p.x * p.x - .35) * (1. + 1.2 / (1. + uFace.w * 9.)); p.z -= p.x * p.x * .10; }
  mat4 b = uBone[int(aPart.x + .5)]; vec3 z = vec3(dot(b[0].xyz, b[0].xyz), dot(b[1].xyz, b[1].xyz), dot(b[2].xyz, b[2].xyz)); vN = mat3(modelMatrix) * (mat3(b) * (n / max(z, vec3(1e-5)))); vec4 w = modelMatrix * (b * vec4(p, 1.)); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`,S=`
#define SHADE_FRAGMENT
${n}
uniform vec4 uLid, uFace, uGlow, uBad; varying vec3 vW, vN, vP, vC; varying vec2 vUv; varying float vPart, vBone;
${l}
void main() {
  vec3 n = normalize(vN), v = normalize(cameraPosition - vW), col = vC, add = vec3(0.); if (dot(n, v) < 0.) n = -n; float edge = 1. - max(dot(n, v), 0.), gloss = .3, tight = 30.;
  if (${b(d.star)}) {
    vec2 p = vP.xy;
    float r = length(p), a = atan(p.x, p.y), front = step(0., vP.z), px = max(.005, length(fwidth(p)) * .58);
    float spoke = floor(a / 1.256637 + .5) * 1.256637;
    vec2 axis = vec2(sin(spoke), cos(spoke));
    float along = dot(p, axis), across = dot(p, vec2(axis.y, -axis.x));
    float center = ${p.center.toFixed(2)} - ${p.lower.toFixed(2)} * step(axis.y, -.3);
    float bore = length(p - axis * center), cutout = ${p.radius.toFixed(3)};
    if (bore < cutout) discard;

    vec3 oldBrass = vec3(.46, .215, .056), brightBrass = vec3(.92, .57, .22);
    float brushed = smoothstep(.012, .047, px);
    float grain = mix(.95 + .05 * sin(r * 176. + a * 2.), 1., brushed);
    col = mix(brightBrass, oldBrass, smoothstep(.52, 1.74, r)) * grain;
    float panelWidth = mix(.195, .058, smoothstep(1.2, 1.58, along));
    float panel = (1. - smoothstep(panelWidth - px, panelWidth + px, abs(across))) * smoothstep(.77, .87, along) * (1. - smoothstep(1.54, 1.64, along));
    vec3 enamel = mix(vec3(.04, .14, .20), vec3(.13, .32, .34), 1. - smoothstep(.04, .2, abs(across)));
    col = mix(col, enamel, panel * .92);
    float rim = groove(bore - cutout - .028, .017, px);
    col = mix(col, oldBrass * .63, groove(bore - cutout, .017, px));
    col = mix(col, brightBrass * 1.05, rim);
    float bezel = max(groove(r - .768, .014, px), groove(r - .885, .012, px));
    float tick = graduation(a, 30., r, .013, px) * smoothstep(.795, .806, r) * (1. - smoothstep(.86, .874, r));
    col = mix(col, oldBrass * .63, max(bezel, tick * .78) * front);

    // The reverse is a navy astrolabe. Its rings and hour marks are cut into the enamel.
    float back = (1. - front) * (1. - smoothstep(.76, .80, r));
    vec3 ink = mix(vec3(.025, .076, .13), vec3(.085, .18, .30), 1. - r);
    float dial = max(groove(r - .735, .016, px), max(groove(r - .53, .010, px), groove(r - .37, .009, px)));
    float shortTicks = graduation(a, 48., r, .012, px) * smoothstep(.63, .65, r) * (1. - smoothstep(.705, .72, r));
    float hours = graduation(a, 12., r, .022, px) * smoothstep(.55, .57, r) * (1. - smoothstep(.71, .725, r));
    float hand = groove(across, .017, px) * smoothstep(.18, .22, along) * (1. - smoothstep(.50, .55, along));
    float sun = 1. - smoothstep(.16, .16 + px, r * (1. + .23 * cos(8. * a)));
    col = mix(col, mix(ink, brightBrass, max(dial, max(hours, max(shortTicks * .68, max(hand, sun))))), back);

    vec2 cheek = vec2(abs(p.x) - .64, p.y + .15);
    col = mix(col, vec3(.99, .27, .16), front * .42 * exp(-dot(cheek, cheek) * 38.));
    col = mix(col, vec3(dot(col, vec3(.4))) * vec3(1.0, .88, 1.25), uBad.x * .75);
    col = mix(col, vec3(.65, .64, .78), uGlow.y * .15);
    vec3 reflected = skyMirror(reflect(-v, n), .33);
    add = reflected * col * (.19 + .56 * pow(edge, 2.)) + col * (.085 + .23 * pow(edge, 1.85)) * mix(1., .58, uGlow.y);
    col *= shadeLight(vW, n) * .71 + .085;
    gloss = mix(.62, 1.03, panel + back * (1. - panel)); tight = 48.;
  } else if (${b(d.bore)}) {
    col *= .32 + shadeLight(vW, n) * .62;
    gloss = .34; tight = 32.;
  } else if (${b(d.eye)}) {
    vec2 g = vP.xy - uFace.xy * .34; float lid = vP.y > uLid.x || vP.y < -uLid.y ? 1. : 0., r = length(g), brim = 1. - smoothstep(.03, .08, abs(vP.y - uLid.x)); col = vec3(1., .985, .95);
    if (uLid.w > .5) { float s = sin(atan(g.y, g.x) + r * 15. - uGlow.w * 6.); col = mix(col, vec3(.10, .30, .62), smoothstep(-.1, .1, s) * step(r, .92)); }
    else { float p = uLid.z; col = mix(col, vec3(.16, .34, .80), 1. - smoothstep(p * 1.34 - .03, p * 1.34 + .03, r)); col = mix(col, vec3(.02, .015, .07), 1. - smoothstep(p - .03, p + .03, r)); add = vec3(1.5) * ((1. - smoothstep(.13, .18, length(g - vec2(-.15, .20)))) + .7 * (1. - smoothstep(.06, .10, length(g - vec2(.17, -.14))))) + vec3(.5, .8, 1.3) * uGlow.y * (1. - smoothstep(.0, .22, abs(vP.y + .62))) * step(r, 1.) * .5; }
    if (vP.z < 0.) add = vec3(0.); if (lid > .5) { col = mix(vec3(.95, .44, .05), vec3(.30, .09, .02), brim); add = vec3(0.); } col = col * (shadeLight(vW, n) * .80 + .22) + add; add = vec3(0.); gloss = .8; tight = 70.;
  } else if (${b(d.lens)}) {
    // Mirrors: sky above, park below, pink all over, and a glint that wanders.
    vec3 m = reflect(-v, n); float h = smoothstep(-.55, .65, m.y + (.5 - vUv.y) * .2 * 0.); vec3 sky = mix(vec3(.42, .02, .26), mix(vec3(1.3, .28, .62), vec3(1.25, .82, 1.25), smoothstep(.45, 1., h)), smoothstep(.36, .46, h)); float glint = 1. - smoothstep(.03, .10, abs(vP.x * .8 + vP.y - uGlow.z * 1.6)); col = mix(sky, sky * vec3(.35, .4, .9), uGlow.y * .8) * (.55 + .45 * shadeLight(vW, n)) + vec3(1.6, 1.4, 1.6) * glint * .75; col = mix(col, vec3(.10, .06, .16), uBad.x * .6); gloss = 1.6; tight = 90.;
  } else if (${b(d.frame)}) { col = mix(col, vec3(.55, .50, .62), uBad.x * .6) * (shadeLight(vW, n) * .74 + .12) + col * skyMirror(reflect(-v, n), .22) * (.42 + .33 * edge); gloss = .9; tight = 50.; }
  else if (${b(d.mouth)}) { vec2 q = vP.xy; float open = uFace.w, teeth = step(.18, q.y) * step(.045, open) * step(.05, abs(q.x + .10)) * step(abs(q.x), .86), tongue = 1. - smoothstep(.62, .66, length((q - vec2(0., -.95)) * vec2(1., 1.1))); col = mix(vC * .8, vec3(1., .36, .42), tongue); col = mix(col, vec3(1., .97, .90), teeth); col *= shadeLight(vW, n) * .8 + .2; gloss = .15; }
  else if (${b(d.stripe)}) { float s = smoothstep(-.10, .10, sin((vP.y - .06) * 17.) * step(vP.y, .77) - step(.77, vP.y)); col = mix(vC, vec3(.70, .06, .14), s); col = mix(col, vec3(dot(col, vec3(.33))), uBad.x * .6); col = col * (shadeLight(vW, n) * .95 + .04); gloss = .45; tight = 40.; }
  else if (${b(d.glass)}) { col = mix(vec3(.55, .80, .92) * (.4 + .5 * shadeLight(vW, n)) + skyMirror(reflect(-v, n), .2) * .3, vec3(3.4, 2.7, 1.3), uGlow.x); add = vec3(1.2, .8, .3) * uGlow.x * pow(1. - edge, 2.); gloss = 1.4; tight = 80.; }
  else if (${b(d.hoop)}) { float a = vUv.x * 30.; col = mix(vec3(2.1, 1.55, .5), vec3(2.3, .75, 1.3), smoothstep(-.2, .2, sin(a * 6.28318 * .5 + uTime * 5.))); col = mix(col, vec3(.34, .30, .52) * shadeLight(vW, n), uGlow.y); gloss = 0.; }
  else if (${b(d.sock)}) { col = mix(vC, vec3(.20, .36, .86), smoothstep(-.1, .1, sin(vP.y * 22.))) * (shadeLight(vW, n) + .04); }
  else if (${b(d.gold)}) { vec3 m = skyMirror(reflect(-v, n), .3); col = vC * mix(vec3(1.), vec3(.6, .6, .7), uBad.x) * (shadeLight(vW, n) * .55 + .05) + vC * m * .6; gloss = 1.; tight = 46.; }
  else if (${b(d.cape)}) {
    // The cape of the team: a golden hem and a star, and the crack after the first hit.
    vec2 q = vec2((vUv.x - .5) * 2.0, .46 - vUv.y) * vec2(1., 2.0), z = q + vec2(0., .50); col *= .80 + .26 * sin((vUv.x - .5) * 19. - 1.) * smoothstep(.1, .9, vUv.y); float a = atan(z.x, z.y), s = length(z) / (.74 + .26 * cos(a * 5.)), hem = smoothstep(.93, .94, vUv.y) + step(vUv.x, .035) + step(.965, vUv.x); col = mix(col, vec3(1., .72, .16), clamp(hem, 0., 1.)); col = mix(col, vec3(1., .74, .14) * (1.1 - .3 * s), 1. - smoothstep(.36, .375, s)); col = mix(col, col * vec3(.5, .42, .6), uBad.x);
    float way = -.44 - (q.y - .10) * .10 + .15 * (abs(fract(q.y * 2.1) - .5) * 4. - 1.), off = abs(q.x + way * -1.), inside = step(-.70, q.y) * step(q.y, .60), wide = .055 * (1. - smoothstep(.2, .66, abs(q.y + .07))) + .012; col = mix(col, vec3(.10, .01, .05), uBad.y * inside * (1. - smoothstep(wide + .035, wide + .05, off))); col = mix(col, vec3(1.3, 1.2, 1.05), uBad.y * inside * (1. - smoothstep(wide - .01, wide + .01, off)));
    col = col * (shadeLight(vW, n) + .08) + vC * vec3(1.3, 1.1, 1.5) * pow(edge, 2.5) * .5; gloss = .08; tight = 12.; }
  else { col = mix(col, vec3(dot(col, vec3(.33))), uBad.x * .5); col = col * (shadeLight(vW, n) + .05) + uRimColor * pow(edge, 4.) * .22; }
  col += add + gloss * uKeyColor * pow(max(dot(n, normalize(uKey + v)), 0.), tight) * .8;
  gl_FragColor = vec4(shadeFinish(col, vW), 1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`.replace(`m.y + (.5 - vUv.y) * .2 * 0.`,`m.y`),C=t=>new s({name:`engraved brass star`,side:2,uniforms:{...e,...t},vertexShader:x,fragmentShader:S,vertexColors:!0}),w=(t,r)=>new s({name:`beam of the lighthouse`,transparent:!0,depthWrite:!1,side:2,premultipliedAlpha:!0,uniforms:{...e,...t},vertexShader:`
    uniform vec4 uLamp, uBeam; varying vec3 vW, vQ;
    void main() {
      // position: along 0 to 1, across -1 to 1, and which piece: 0 the light on the ground, 1 the air. normal.x: which beam.
      vec3 q = position; float h = uBeam.x + normal.x * 3.14159, on = normal.x < uBeam.y - .5 ? 1. : 0., s = sin(h), c = cos(h), d = mix(${r.from.toFixed(2)}, mix(${r.from.toFixed(2)}, ${r.to.toFixed(2)}, uBeam.z), q.x), w = q.y * ${(r.w/2).toFixed(2)}; vec3 way = vec3(s, 0., -c), side = vec3(c, 0., s), o = vec3(${r.x.toFixed(1)}, 0., ${r.z.toFixed(1)});
      vec3 p = o + way * d + side * w + vec3(0., .07, 0.); if (q.z > .5) p = mix(uLamp.xyz + side * q.y * .12, o + way * mix(${r.from.toFixed(2)} + 2.2, ${r.to.toFixed(2)}, uBeam.z) + side * w + vec3(0., .1, 0.), q.x); vQ = vec3(d, q.y, q.z); if (q.z > .5) vQ.x = q.x; vW = p; gl_Position = on > .5 && uLamp.w > .01 ? projectionMatrix * viewMatrix * vec4(p, 1.) : vec4(2., 2., 2., 1.);
    }`,fragmentShader:`
    #define SHADE_FRAGMENT
    ${n}
    uniform vec4 uLamp, uBeam, uOrb[3]; varying vec3 vW, vQ;
    void main() {
      vec4 c; float across = abs(vQ.y);
      if (vQ.z > .5) { float k = (1. - across * across) * (.34 - .20 * vQ.x) * uLamp.w * uBeam.w; c = vec4(vec3(1.9, 1.2, .35) * k * .55, k * .40); }
      else {
        vec2 p = vW.xz - vec2(${r.x.toFixed(1)}, ${r.z.toFixed(1)}); float r = length(p), a = atan(p.x, -p.y), dark = 0.; for (int i = 0; i < 3; i++) { vec4 o = uOrb[i]; if (o.w < .5 || r < o.y) continue; float off = abs(mod(a - o.x + 3.14159, 6.28318) - 3.14159) * o.y; dark = max(dark, 1. - smoothstep(o.z - .10, o.z + .02, off)); }
        float run = fract(vQ.x * .42 - uTime * 2.6), wave = smoothstep(0., .1, run) * (1. - smoothstep(.45, .55, run)), rim = smoothstep(.80, .84, across), px = 1. - smoothstep(.96, 1., across); vec3 hot = mix(mix(vec3(1.55, .74, .07), vec3(2.0, 1.45, .40), wave), vec3(1.15, .13, .02), rim); float k = uLamp.w * px * uBeam.w;
        c = mix(vec4(hot * .94, .94), vec4(vec3(.11, .10, .26) * .90, .90), dark) * k;
      }
      if (c.a < .004) discard; gl_FragColor = shadeBlend(c, vW);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`}),T=1.62,E=new i(0,1,0),D=Math.sin,O=Math.cos,k=(e,t=0,n=1)=>Math.max(t,Math.min(n,e)),A={armL:0,armR:0,fore:.1,slip:0,tilt:0,up:.9,low:1.2,pupil:.48,eye:1,gx:0,gy:0,brow:0,browTurn:0,smile:.55,wide:.36,open:.12,lamp:.25,hat:0,hoop:1,fear:0,nod:0,roll:0,twist:0,tall:1,lift:0,paddle:0};function j(e){let n=e.uBone.value,r=new i,s=new t,c=new a,l=new i,d=new i,p=new i,m=new i,h=new o,g=(e,t,i,a,o,u,d,f=0,p=0,m=0)=>n[e].compose(r.set(t,i,a),s.setFromEuler(c.set(f,p,m,`YXZ`)),l.set(o,u,d)),_=new i;return{build:function(t,i,a){let o=u,v=f.front,y=t.fear*.035*D(a*47),b=t.tall*(1+.014*D(a*2.3)),x=1/Math.sqrt(b),S=T+t.lift-(1-b)*1.1;h.compose(r.set(y,S,0),s.setFromEuler(c.set(t.nod,t.twist,t.roll,`YXZ`)),l.set(x,b,x)),g(o.body,0,0,0,1,1,1);for(let e of[0,1]){let n=e?1:-1,r=.285*t.eye*(i.dizzy&&e?.86:1);g(e?o.eyeR:o.eyeL,n*.36,.3,v-.02,r,r*1.14,r*.66,-.05,n*.14,0),g(e?o.browR:o.browL,n*.41,.77+t.brow,v-.02,1,1,1,-.25,n*.18,n*t.browTurn+(i.dizzy?.2*D(a*3+e*2):0))}g(o.glasses,-.86*t.slip*t.slip,.3-.7*t.slip,v+.17+.02*t.slip,1,1,1,.1*t.slip,-.35*t.slip*t.slip,t.tilt),g(o.mouth,.03,-.3-t.open*.35,v+.055,t.wide,Math.max(.035,t.open),1,-.1);let C=1.08+t.hat;g(o.hat,0,C,-.04,1,1,1,-.05,0,-.1-t.roll*.5+.03*D(a*2.1)),g(o.lamp,0,1.03,0,1,1,1,0,i.lampTurn-t.twist,0),n[o.lamp].premultiply(n[o.hat]),g(o.cape,0,.55,-.44,1,1,1,.04+.65*i.cape+.05*D(a*9)*i.cape,0,0);for(let e=0;e<n.length;e++)e!==o.hoop&&n[e].premultiply(h);_.set(0,0,0).applyMatrix4(n[o.lamp]);let w=i.hoopTurn,A=t.hoop;g(o.hoop,.16*O(w)*A,.1+(S-.92)*A,.16*D(w)*A,1,1,1,.16*D(w)*A,w*.3,.16*O(w)*A);for(let e of[0,1]){let r=e?1:-1,c=i.step*2+(e?Math.PI:0),u=t.paddle;d.set(r*.72,-.96,.02).applyMatrix4(h),i.feet?p.set(r*.78,t.lift*.8+.22*u*Math.max(0,D(c)),.06+.32*u*O(c)):p.set(r*.78,-1.42+.1*D(a*13+e*2),.16).applyMatrix4(h);let f=p.x,_=p.y,v=p.z;g(e?o.footR:o.footL,f,_,v,1.06,1.06,1.06,.35*u*D(c),r*.3,0),p.set(f,_+.24,v-.02),m.copy(d).sub(p);let y=m.length();n[e?o.legR:o.legL].compose(p,s.setFromUnitVectors(E,m.normalize()),l.set(1,Math.max(.05,y),1))}e.uArm.value.set(t.armL+.04*D(a*2.3),t.armR+.04*D(a*2.3+1),t.fore+t.fear*.05*D(a*43),0),e.uLid.value.set(t.up,t.low,k(t.pupil,.1,.7),+!!i.dizzy),e.uFace.value.set(t.gx,t.gy,t.smile,t.open),e.uGlow.value.set(k(t.lamp),k(t.fear),a*.23%1*5-1,a*.6)},lamp:_}}export{y as a,C as i,j as n,v as o,w as r,A as t};