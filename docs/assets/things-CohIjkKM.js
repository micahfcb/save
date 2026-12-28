import{B as i,Ft as d,K as f,Lt as m,R as e,Xt as a,xt as o,zt as s}from"./scene-0nP_afjM.js";import{pa as c}from"./index-DgI0jZ7J.js";import{r as l,t as u}from"./shape-9HDSyhhr.js";var t=Math.hypot(-.34,.8,-.5),n=[-.34/t,.8/t,-.5/t],p={x:-7,y:21,z:-40.6,w:10.5,h:8.5},ee={back:-41,side:50,front:52,high:40},r={x:1.5,z:3.5,w:7.2,d:8.6,lean:.34},h=`
vec3 bathAt(vec3 p, vec3 d, float soft) {
  vec3 room = mix(uSkyLow * .55, uSkyHigh, smoothstep(-.1, .7, d.y));
  float t = (${p.z.toFixed(1)} - p.z) / min(d.z, -.02); vec2 at = p.xy + d.xy * t; vec2 q = abs(at - vec2(${p.x.toFixed(1)}, ${p.y.toFixed(1)})) - vec2(${p.w.toFixed(1)}, ${p.h.toFixed(1)});
  float e = .25 + soft * 7., in1 = (1. - smoothstep(-e, e, q.x)) * (1. - smoothstep(-e, e, q.y)), bars = 1. - .75 * (1. - soft) * max(1. - smoothstep(.25, .6, abs(at.x - ${p.x.toFixed(1)})), 1. - smoothstep(.25, .6, abs(at.y - ${p.y.toFixed(1)})));
  return room + step(d.z, -.02) * in1 * bars * vec3(1.9, 1.62, 1.25) * mix(1., .35, soft);
}`,g=`#0b286f`,_=`#1051b0`,v=`#258fca`,te=`#9bdeec`,y=`#e6a331`,b=`#fff5d9`;function x(e,t,n,r,i=2){let a=new Path2D(t);n&&(e.fillStyle=n,e.fill(a)),r&&(e.strokeStyle=r,e.lineWidth=i,e.stroke(a))}function S(e,t,n,r,i){e.beginPath(),e.arc(t,n,r,0,2*Math.PI),e.fillStyle=i,e.fill()}function ne(e){x(e,`M0 145 Q38 104 82 105 C130 106 147 44 194 46 Q239 47 224 94 Q216 115 198 104 Q188 93 197 83 Q202 74 211 85 Q208 56 181 84 Q157 116 205 130 Q231 134 256 145 L256 256 H0Z`,_,g,5),x(e,`M0 146 Q49 100 134 107 C109 136 151 175 199 170 Q162 163 125 174 Q94 182 63 171 Q31 153 0 146`,v),x(e,`M0 152 C49 162 77 228 135 187 Q173 159 256 152 V256 H0Z`,g),x(e,`M10 139 C67 90 133 139 152 66 Q143 113 122 119 Q73 130 10 139 M134 80 C175 34 211 18 232 51 Q206 35 177 47 Q160 55 134 80`,g),x(e,`M14 149 C91 172 108 103 149 115 C82 117 94 178 14 149 M71 212 Q114 235 167 192 Q195 173 244 161 Q190 169 167 186 Q120 220 71 212 M181 76 Q163 113 216 129 Q160 119 181 76`,b),x(e,`M12 155 C90 186 124 137 124 137 Q115 183 75 193 Q62 195 12 155`,te),x(e,`M0 158 Q60 176 88 195 Q152 133 256 158`,``,y,3.6);for(let[t,n,r]of[[25,90,6],[44,64,12],[67,84,6],[101,64,8],[124,38,5],[78,43,4],[239,116,7]])S(e,t,n,r,_),S(e,t-1,n-1,r*.58,b);S(e,84,69,7,y)}function re(e){e.save(),e.translate(128,128);for(let t=0;t<8;t++){e.rotate(Math.PI/4);let n=t%2==1;e.save(),n&&e.scale(.89,.74),x(e,`M0 -13 C-21 -25 -28 -54 0 -98 C28 -53 21 -25 0 -13`,n?v:_,g,3.5),x(e,`M0 -24 Q-11 -41 0 -81 Q-1 -43 7 -30 L0 -24`,b),n||S(e,0,-111,5,y),e.restore(),e.save(),e.rotate(Math.PI/8),S(e,0,-49,5,_),e.restore()}S(e,0,0,23,g),S(e,0,0,17,b),S(e,0,0,11,y),e.restore()}function ie(e){x(e,`M42 111 Q67 133 115 112 C83 61 154 29 176 71 L179 97 Q203 160 138 176 Q70 190 42 111`,v,g,6),x(e,`M51 126 Q80 171 129 152 Q148 151 171 125 Q151 196 86 164`,_),x(e,`M58 99 Q97 149 136 118 Q127 180 58 99`,b,g,4),x(e,`M167 86 L199 77 Q213 100 172 102Z`,y,g,4),S(e,149,79,9,g),S(e,146,76,3,b),x(e,`M103 54 L88 22 L113 31 L123 9 L139 32 L161 16 L154 45 Q126 35 103 54`,y,g,4),x(e,`M0 193 Q30 163 64 190 T128 193 T192 193 T256 193 V250 H0Z`,_),x(e,`M0 206 Q30 179 64 206 T128 206 T192 206 T256 206`,``,b,6);for(let[t,n]of[[32,66],[193,138],[221,115]])S(e,t,n,10,_),S(e,t+2,n-1,6,b)}function ae(e){e.fillStyle=g,e.fillRect(0,0,256,256);for(let t=0;t<3;t++)for(let n=-1;n<=2;n++){let r=n*128+t%2*64;for(let[n,i]of[[68,b],[59,_],[44,v],[32,b],[24,g],[11,y]])S(e,r,207-t*94,n,i)}}var C,w=0;function T(e){if(typeof document>`u`)return e;function t(){e.removeEventListener(`dispose`,t),--w===0&&(C?.dispose(),C=void 0)}return e.uniforms.uChina={value:C??=function(){let e=document.createElement(`canvas`);e.width=512,e.height=1024;let t=e.getContext(`2d`);t.fillStyle=b,t.fillRect(0,0,e.width,e.height),t.lineJoin=`round`,t.lineCap=`round`,[ne,re,ie,ae].forEach((e,n)=>{t.save(),t.translate(0,256*n),t.beginPath(),t.rect(0,0,512,256),t.clip();for(let n=0;n<2;n++)t.save(),t.translate(256*n,0),e(t),t.restore();if(n!==1)for(let e of[0,247])t.fillStyle=g,t.fillRect(0,e,512,9),t.fillStyle=y,t.fillRect(0,e+3,512,3);t.restore()});let n=new f(e);return n.flipY=!1,n.wrapS=d,n.colorSpace=m,n.anisotropy=2,n}()},w++,e.addEventListener(`dispose`,t),e}var E=`
uniform sampler2D uChina;
const vec3 milk = vec3(.983,.911,.734), cobalt = vec3(.007,.047,.286), gilt = vec3(.96,.54,.08);
vec3 underglaze(vec2 uv,float row) {
  vec2 m = uv;
  m.x += .006*sin(uv.y*10.+uv.x*6.283);
  m.y += .009*sin(uv.x*18.85+uv.y*7.);
  vec3 pigment = texture2D(uChina,vec2(m.x*.5,(row+clamp(1.-m.y,.012,.988))*.25)).rgb;
  float wash = .95+.063*sin(uv.x*18.+sin(uv.y*48.))+.033*sin(uv.y*44.+uv.x*38.);
  return pigment*wash;
}
`,D=`
${E}
float fres(vec3 n, vec3 v) { float e = 1. - max(dot(n, v), 0.); e *= e; return e * e; }
/** Small bubbles in foam: x how deep between them, yz how they lean. */
vec3 bubbles(vec2 m) { vec2 q = m * 5.5; q += .35 * sin(q.yx * 1.7); vec2 f = fract(q) - .5, h = fract(q * .53 + .31) - .5; float a = dot(f, f) * 2., b = dot(h, h) * 2.; return vec3(max(a, b * .7), f * .8 + h * .5); }
vec3 glazed(vec3 p, vec3 n, vec3 v, vec3 albedo, float gloss) { return albedo * shadeLight(p, n) + bathAt(p, reflect(-v, n), .12) * (.05 + .55 * fres(n, v)) * gloss + uKeyColor * pow(max(dot(n, normalize(uKey + v)), 0.), 140.) * 1.6 * gloss; }
vec3 porcelain(vec3 p, vec3 n, vec3 v, vec3 color) {
  // A second reflected window gives glaze a hard edge on the shaded side.
  vec3 ref = reflect(-v,n);
  float key = max(0., dot(ref, normalize(vec3(-.46,.49,.67))));
  float glint = smoothstep(.91,.97,key) * (.75+.25*smoothstep(.05,.09,abs(ref.x+.46)));
  float gold = step(color.b,.178)*step(.39,color.r);
  vec3 coat = glazed(p,n,v,color,.86);
  coat += vec3(.67,.79,.97) * glint*(.51+.34*fres(n,v));
  coat += gold*vec3(.9,.57,.12)*smoothstep(-.31,.09,ref.y);
  return coat;
}
vec3 brassy(vec3 p, vec3 n, vec3 v, vec3 tint) { vec3 d = reflect(-v, n), r = bathAt(p, d, .3); float band = .30 + .70 * smoothstep(-.35, .55, d.y + .25 * d.x); return tint * tint * vec3(1.05, 1.12, 1.) * (r * 1.05 * band + shadeLight(p, n) * .36) + uKeyColor * tint * pow(max(dot(n, normalize(uKey + v)), 0.), 60.) * 1.4; }
vec3 rubbery(vec3 p, vec3 n, vec3 v, vec3 albedo) { float thin = pow(max(dot(-v, uKey), 0.), 2.) * .25; return albedo * (shadeLight(p, n) + uKeyColor * thin) + bathAt(p, reflect(-v, n), .55) * (.045 + .30 * fres(n, v)) + uKeyColor * pow(max(dot(n, normalize(uKey + v)), 0.), 42.) * .55; }
vec3 foamy(vec3 p, vec3 n, vec3 v, vec2 m, float near) { vec3 b = bubbles(m); vec3 q = normalize(n + vec3(b.y, .2 * b.z, b.z) * .55 * near); float l = dot(shadeLight(p, q), vec3(.34)); vec3 tone = mix(vec3(.60, .74, .86), vec3(1.0, .985, .97), smoothstep(.25, 1.05, l)); return tone * (.40 + .50 * l) * (1. - .12 * smoothstep(.5, 1., b.x) * near) + vec3(.9, .75, 1.) * pow(max(dot(q, normalize(uKey + v)), 0.), 24.) * .16; }
`,oe=`
#define DRAINS 2
attribute vec2 aMeter, aKind; attribute vec4 aTint; uniform vec4 uSwing[SWINGS], uDrain[DRAINS], uTank[DRAINS], uAnchor[DRAINS]; varying vec3 vW, vN; varying vec2 vM, vKind; varying vec4 vTint;
void main() {
  vW = position; vN = normal; float is = aKind.x, k = aKind.y;
  // uSwing: see createSwing in ../mosaic/stuff.ts. A duck gets flat and wide, and swings back.
  if (is > 1.5 && is < 3.5 && k > .5) { vec4 s = uSwing[int(k) - 1]; vW.y *= 1. - .24 * s.z; vW.xz = s.xy + (vW.xz - s.xy) * (1. + .16 * s.z * smoothstep(0., s.w, position.y)); }
  if (is > 6.5 && is < 7.5) {
    // The funnel gets deeper while the water runs off, and shallow when a plug sits in it. uDrain: middle, how fast it runs (-1 still, 0 turns, 1 runs off), angle.
    vec4 d = uDrain[int(k) - 1]; vec2 at = position.xz - d.xy; float r = length(at) / 3., deep = mix(.42, 1.15, clamp(d.z + 1., 0., 2.) * .5) * step(-.9, d.z) + .1;
    float a = atan(at.y, at.x), hole = 1. - smoothstep(.12, .42, r); vW.y = -.12 - deep * (1. - r) * (1. - r) * .9 - hole * hole * 1.7 * step(-.5, d.z) + .05 * sin(a * 3. - d.w * 3. + r * 9.) * (1. - r);
    float slope = deep * 1.8 * (1. - r) / 3. + (1. - smoothstep(.2, .45, r)) * .8; vN = normalize(vec3(-at.x / max(r * 3., .01) * slope, 1., -at.y / max(r * 3., .01) * slope));
  }
  if (is > 9.5 && is < 12.5) {
    // The chain hangs from uAnchor and swings. uTank: how full, how bright it calls, angle of the swing, 1 with a knot in it. uAnchor.w: how far it is pulled.
    vec4 t = uTank[int(k) - 1], a = uAnchor[int(k) - 1]; float down = a.y - position.y; vec3 off = position - a.xyz;
    if (is > 11.5) vW = a.xyz + vec3(off.x, off.y, off.z) * t.w; else { off.y *= mix(1., .58, t.w); off.y -= a.w * .55 * smoothstep(0., 1., down); vW = a.xyz + off; vW.x += sin(t.z) * down + t.w * .12 * sin(down * 5.); vW.z += cos(t.z * 1.7 + 1.) * .12 * down * abs(sin(t.z)) * 1.; }
    if (is > 10.5 && is < 11.5) { vec3 mid = vec3(a.x, a.y - down, a.z); vW += normal * .10 * t.y; }
  }
  vM = aMeter; vTint = aTint; vKind = aKind;
  #ifdef MIRROR
    // The picture of all this in the wet floor.
    gl_Position = projectionMatrix * viewMatrix * vec4(vW.x, is > 6.5 && is < 7.5 ? -90. : -vW.y, vW.z, 1.);
  #else
    gl_Position = projectionMatrix * viewMatrix * vec4(vW, 1.);
  #endif
}`,se=`
#define SHADE_FRAGMENT
// The thick pipes stand near the drains, where the hero has to be: they go earlier than other things before the eye.
#define SHADE_NEAR 3., 5.4
#define DRAINS 2
${e}
${h}
${D}
uniform vec4 uDrain[DRAINS], uTank[DRAINS]; varying vec3 vW, vN; varying vec2 vM, vKind; varying vec4 vTint;
void main() {
  #ifdef MIRROR
    if (vW.y < 0.) discard;
  #else
    shadeSee(vW);
  #endif
  vec3 n = normalize(vN), v = normalize(cameraPosition - vW), col; float is = vKind.x + .5, away = distance(vW, cameraPosition), near = 1. - smoothstep(14., 40., away); if (dot(n, v) < 0.) n = -n;
  if (is < 1.) col = porcelain(vW, n, v, vTint.rgb);
  else if (is < 2.) col = brassy(vW, n, v, vTint.rgb);
  else if (is < 3.) col = rubbery(vW, n, v, vTint.rgb);
  else if (is < 4.) {
    // Soap: light goes a little way into it, and its edges glow.
    float e = fres(n, v), wave = .5 + .5 * sin(vM.x * 3. + sin(vM.y * 2.4) * 1.6); col = vTint.rgb * (.92 + .14 * wave) * (shadeLight(vW, n) * .82 + uKeyColor * .20) + vTint.rgb * uKeyColor * e * .5 + bathAt(vW, reflect(-v, n), .4) * (.05 + .4 * e);
  } else if (is < 5.) col = foamy(vW, n, v, vM, near) * vTint.rgb;
  else if (is < 6.) { float dots = smoothstep(.36, .5, length(fract(vM * 2.2) - .5)); col = vTint.rgb * (shadeLight(vW, normalize(n)) * (.90 + .10 * dots * near) + uKeyColor * .10); }
  else if (is < 7.) {
    // Tiles on the wall, not quite even, with steam before them toward the ceiling.
    vec2 q = vM / 2.4, id = floor(q), f = abs(fract(q) - .5), w = fwidth(q) + 1e-4; float r = fract(sin(dot(id, vec2(12.7, 78.2))) * 437.5), joint = max(smoothstep(.482 - w.x, .488 + w.x, f.x), smoothstep(.482 - w.y, .488 + w.y, f.y)); joint = mix(joint, .06, clamp(max(w.x, w.y) * 1.6, 0., 1.));
    vec2 lean = (vec2(r, fract(r * 7.7)) - .5) * .05 + pow(f * 2., vec2(8.)) * sign(fract(q) - .5) * .28; vec3 side = normalize(cross(vec3(0., 1., .001), n)), m = normalize(n + side * lean.x + vec3(0., 1., 0.) * lean.y);
    vec3 slip = mix(milk,vec3(.68,.83,.94),r*.48);
    // A deep patterned dado with white field tiles above. Splashback
    // medallions form bouquets at the intersection of four tiles.
    if(vM.y < 12.) {
      vec2 uv = vec2(q.x*.52,fract(q.y*.5));
      slip = mix(vec3(.034,.128,.32),underglaze(uv,3.),.44);
      if (vM.y>9.6) slip = underglaze(vec2(q.x,fract(q.y)),0.);
    } else if (vM.y < 14.4) {
      float trim = abs(vM.y-13.16);
      slip = mix(cobalt,gilt,1.-smoothstep(.05,.12,abs(trim-.80)));
      if (trim<.63) slip = mix(cobalt,underglaze(vec2(q.x,vM.y*.72-8.98),3.),.68);
    } else {
      vec2 petal = fract(q*.5);
      float mask = 1.-smoothstep(.43,.47,length(petal-.5));
      slip = mix(slip,underglaze(petal,1.),mask*.67);
    }
    col = mix(porcelain(vW,m,v,slip),vec3(.21,.35,.49)*shadeLight(vW,n)*.82,joint);
  } else if (is < 8.) {
    // The water turns. Round the interpolated drain id or some fragments
    // in the second drain sample the first whirlpool instead.
    vec4 d = uDrain[int(vKind.y + .5) - 1]; vec2 at = vW.xz - d.xy; float r = length(at), a = atan(at.y, at.x), arm = a * 3. + log(max(r, .2)) * 5.5 + d.w * 3., thin = a * 7. + log(max(r, .2)) * 11. + d.w * 5.;
    float foam = smoothstep(.45, .98, sin(arm) * .5 + .5 + .22 * sin(thin)) * (.35 + .65 * smoothstep(.5, 2.6, r)), edge = smoothstep(2.55, 2.95, r + .12 * sin(a * 9. + d.w)); foam = max(foam * .85, edge); foam *= mix(.35, 1., step(-.5, d.z));
    vec3 deep = mix(vec3(.004, .035, .06), vec3(.05, .42, .50), smoothstep(.5, 2.4, r)); vec3 m = normalize(n + vec3(cos(arm), 0., sin(arm)) * .16); vec3 water = deep * (shadeLight(vW, m) + .15) + bathAt(vW, reflect(-v, m), .15) * (.06 + .6 * fres(m, v));
    col = mix(water, vec3(.90, .96, .98) * (shadeLight(vW, vec3(0., 1., 0.)) * .72 + .1), foam); col *= smoothstep(.35, 1.0, r) * .9 + .1;
  } else if (is < 9.) {
    // Steamed glass, and the green of a garden behind it.
    vec2 q = vM * 2. - 1.; float leaf = smoothstep(.1, .55, .5 + .5 * sin(q.x * 7. + 2. * sin(q.y * 3.)) - q.y * .75 - .35), sun = exp(-3. * dot(q - vec2(-.35, .35), q - vec2(-.35, .35))); col = mix(mix(vec3(1.25, .98, .72), vec3(.70, .98, 1.18), smoothstep(-.4, .9, q.y)), vec3(.35, .62, .30), leaf * .55) + vec3(1.5, 1.1, .6) * sun; gl_FragColor = vec4(shadeGrade(col), 1.);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
    return;
  } else if (is < 10.) { vec4 t = uTank[int(vKind.y + .5) - 1]; float line = t.x + .03 * sin(vM.x * 14. + uTime * 3.); col = mix(vec3(.10, .13, .16), vec3(.12, .62, .86) * (1.1 + .3 * sin(vM.y * 20. - uTime * 2.) * t.x), 1. - smoothstep(line - .02, line + .02, vM.y)) * (.55 + shadeLight(vW, n) * .5) + bathAt(vW, reflect(-v, n), .2) * .12; }
  else if (is < 11.) { vec4 t = uTank[int(vKind.y + .5) - 1]; col = brassy(vW, n, v, vTint.rgb) * (1. + t.y * (.6 + .4 * sin(uTime * 7.))); }
  else if (is < 12.) { vec4 t = uTank[int(vKind.y + .5) - 1]; col = glazed(vW, n, v, mix(vTint.rgb, vec3(.42, .42, .44), .7 * step(t.x, .98) + .75 * t.w), 1.) + vTint.rgb * t.y * (.45 + .35 * sin(uTime * 7.)); }
  else if (is < 13.) col = brassy(vW, n, v, vTint.rgb);
  else if (is < 14.) {
    float fold = .82-.18*sin(vM.x*1.6);
    float stripe = abs(fract(vM.x/3.94) - .5);
    vec3 thread = mix(mix(vTint.rgb, milk, .275), milk, smoothstep(.18,.20,stripe));
    thread = mix(thread,cobalt,1.-smoothstep(.024,.043,abs(stripe-.28)));
    if (vM.y<2.75) thread = underglaze(vec2(vM.x*.24,vM.y*.36),0.);
    col = thread * (shadeLight(vW,n) + uKeyColor * .08) * fold;
  }
  else {
    vec3 pattern = milk;
    if (is < 15.) {
      pattern = underglaze(vM,vKind.y);
    } else if (is < 16.) {
      // The big bath, a long oval. The wave scrolls follow its sides.
      float y = vW.y;
      float u = atan((vW.z+30.5)/.42,vW.x-3.)*2.22817;
      if(y < 6.11) pattern = underglaze(vec2(u,(y-1.93)/4.33),0.);
      else if (y < 8.35) pattern = underglaze(vec2(u*2.,(y-6.21)/2.1),3.);
      else if (y<8.69 || (y>9.32 && y<9.61)) pattern = gilt;
      else if (y<9.) pattern = cobalt;
    } else if (is < 17.) {
      float y = vW.y-4.43;
      pattern = underglaze(vec2(vM.x*.71,y*.56),0.);
      if (y>1.32) pattern = mix(cobalt,gilt,step(1.52,y));
    } else {
      pattern = underglaze(vM,2.);
    }
    col = porcelain(vW,n,v,pattern);
  }
  gl_FragColor = vec4(shadeFinish(col * vTint.a, vW), 1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`,ce=(e,t,n=!1)=>T(new s({name:n?`bathroom mirrored`:`bathroom`,defines:{SWINGS:Math.max(1,e.length),...n&&{MIRROR:``}},vertexShader:oe,fragmentShader:se,side:2,uniforms:{...i,...t,uSwing:{value:e.length?e.map(e=>new a(e.pos[0],e.pos[2],0,e.h)):[new a]}}})),O=[.98,.6,.3],k=l(`#f4efe6`),A=l(`#efe3cd`),j=l(`#1fa79f`),le=l(`#f7c21c`),M=l(`#f07a1c`),ue=l(`#1b1a24`),N=l(`#ef7fa8`),de=l(`#a78be0`),P=l(`#a9dcc9`),F=l(`#6cc4cf`),I=l(`#6fb1ea`),L=l(`#a5d162`),R=l(`#e8568c`),z=e=>e.solids.filter(e=>e.bouncy),B=4.75,V=(e,t,n=0)=>({is:e,dye:t,extra:n}),H=(e,t,n,r=0,i=0,a=1)=>new o().makeRotationY(Math.PI-r).multiply(new o().makeRotationX(i)).scale({x:a,y:a,z:a}).setPosition(e,t,n),U=Math.PI*2,W=(e,t)=>Math.sign(e)*Math.abs(e)**t,G=1,K=(e,t)=>G===1?e:Math.max(t,Math.round(e*G));function q(e,t,n,r,i=14,a=9,o=1,s){e.surface(K(i,6),K(a,4),(e,r)=>{let i=e*U,a=(r-.5)*Math.PI,c=W(Math.cos(a),o),l=[W(Math.sin(i),o)*c,W(Math.sin(a),o),W(Math.cos(i),o)*c];return s&&(l=s(l)),{p:[t[0]+l[0]*n[0],t[1]+l[1]*n[1],t[2]+l[2]*n[2]],m:[e*n[0]*4,r*n[1]*3]}},r,t)}function J(e,t,n,r,i,a=24,o=8,s=1){let c=typeof i==`function`?i(0):i;e.surface(K(a,6),K(o,4),(e,a)=>{let o=e*U,c=a*U,l=n+Math.cos(c)*r;return{p:[t[0]+Math.sin(o)*l,t[1]+Math.sin(c)*r*s,t[2]+Math.cos(o)*l],m:[o*n,c*r],...typeof i==`function`&&{style:i(e)}}},c,t,!0)}var Y=e=>()=>(e=e*16807%0x7fffffff)/0x7fffffff;function X(e,t,n,r,i,a,o=1){for(let s=0;s<i;s++){let i=a()*U,s=Math.sqrt(a()),c=(1-s)*(.4+.6*a()),l=(.34+.3*a())*Math.min(n,r*1.4)*(1-c*.4);q(e,[t[0]+Math.sin(i)*s*(n-l*.6),t[1]+c*r*.85+l*.2,t[2]+Math.cos(i)*s*(n-l*.6)],[l,l*.86,l],V(4,[1,1,1]),Math.round(10*o),Math.round(6*o))}}function Z(e,t,n,r,i){let a=V(2,le,r),o=Math.round(18*i),s=Math.round(11*i);e.place(n),J(e,[0,.5,0],1.12,.46,e=>V(2,Math.floor(e*8)%2?j:k,r),24,9),q(e,[0,.92,-.05],[.98,.72,1.12],a,o,s,.94,([e,t,n])=>[e,t+(n<0?.42*n*n:.05*n),n*(n<0?1.12:1)]),q(e,[0,1.92,.42],[.64,.6,.62],a,o,s),q(e,[0,1.8,1.04],[.34,.1,.32],V(2,M,r),10,6),q(e,[0,1.68,.98],[.25,.07,.24],V(2,M,r),8,5);for(let t of[-1,1])q(e,[t*.3,2.06,.92],[.13,.17,.08],V(0,ue),8,6),q(e,[t*.27,2.12,.985],[.045,.055,.03],V(0,[1.6,1.6,1.6]),6,4),q(e,[t*.93,1.06,-.18],[.16,.36,.58],a,10,7,1,([e,t,n])=>[e,t+(n<0?.5*n*n:0),n]);if(t)q(e,[0,2.55,.32],[.1,.2,.16],a,7,5);else{let t=V(1,O);J(e,[0,2.43,.42],.365,.047,t,18,5),e.surface(30,2,(e,t)=>{let n=e*U,r=(.16+.31*Math.abs(2*(e*5%1)-1))*t,i=.352+r*.32;return{p:[Math.sin(n)*i,2.43+r,.42+Math.cos(n)*i],m:[e,t]}},t,[0,2.45,.42]);for(let n=0;n<5;n++){let r=n*U/5;q(e,[Math.sin(r)*.5,2.91,.42+Math.cos(r)*.5],[.066,.066,.066],t,7,4),q(e,[Math.sin(r)*.413,2.61,.42+Math.cos(r)*.413],[.072,.1,.072],V(0,n?F:R),7,4)}}}function et(e,t,n,r,i){let a=t.shape.kind===`box`?t.shape.w:3,o=t.shape.kind===`box`?t.shape.d:2;e.place(H(t.pos[0],0,t.pos[2],t.turn)),q(e,[0,t.h*.5,0],[a/2,t.h*.5,o/2],V(3,j,n),Math.round(28*r),Math.round(14*r),.42),e.surface(K(28,18),4,(e,n)=>{let r=e*U,i=n*U;return{p:[Math.sin(r)*(a*.36+Math.cos(i)*.07),t.h*.995+Math.sin(i)*.05,Math.cos(r)*(o*.34+Math.cos(i)*.07)],m:[r,i]}},V(3,P,n),[0,t.h,0],!0),e.surface(20,1,(e,n)=>{let r=e*U,i=(Math.round(e*20)%4<2?.42:.24)*n;return{p:[Math.sin(r)*i*1.2,t.h*1.02+(1-n)*.05,Math.cos(r)*i],m:[r,n]}},V(3,P,n),[0,0,0]),X(e,[-a*.44,.05,o*.3],.85,.7,6,i,.4+.5*r),X(e,[a*.42,.05,-o*.34],.6,.5,4,i,.4+.5*r)}var tt=[{main:N,cap:k,sign:k},{main:de,cap:O,sign:A},{main:L,cap:k,sign:k}];function Q(e,t,n,r,i,a){let{main:o,cap:s,sign:c}=tt[i%3],l=i%2==0;e.place(t);let u=(e,t)=>[e*n,t*r];e.lathe([u(.8,0),u(.95,.02),u(1,.06),u(1,.58),u(.93,.68),u(.68,.755),u(.34,.785),u(.32,.8)],a,V(14,k),(e,t)=>[e*5,t/(r*.76)]),e.lathe([u(1.012,.16),u(1.02,.17),u(1.02,.19),u(1.012,.2)],a,V(1,O)),e.lathe([u(1.012,.52),u(1.02,.53),u(1.02,.55),u(1.012,.56)],a,V(1,O));for(let[t,i,a,s]of[[.76,1.025,1,O],[.686,1.05,0,o],[.638,1.076,17,c]])e.surface(K(24,14),4,(e,a)=>{let o=e*U,s=Math.sin(o)*t*a,c=Math.cos(o)*t*a,l=n*(i+.044*(1-a*a));return{p:[Math.sin(s)*l,r*.36+c*n,Math.cos(s)*l],m:[.5+s*.755,.5+c*.727]}},V(a,s),[0,r*.36,0]);l?(e.lathe([u(.4,.79),u(.42,.8),u(.42,.855),u(.36,.87),u(.13,.875),u(.13,.95),u(.3,.955),u(.32,.99),u(0,1)],K(14,8),V(+(s===O),s)),e.tube([[0,r*.97,0],[0,r*.975,n*.4],[0,r*.965,n*.72],[0,r*.93,n*.8]],n*.11,K(8,5),V(+(s===O),s))):e.lathe([u(.44,.785),u(.46,.79),u(.44,.95),u(.36,.985),u(0,1)],K(16,9),V(+(s===O),s))}function $(e,t,n,r,i){e.place(t),e.lathe([[n*.98,0],[n,.04],[n,r-.04],[n*.96,r],[n*.4,r],[n*.36,r*.9],[n*.36,.1]],i,e=>e>=5?V(5,l(`#c49a6a`)):V(5,k)),e.surface(3,9,(e,t)=>{let i=Math.max(.03,r*.94-t*(r+1.3)),a=t*(r+1.3)>r*.9?t*(r+1.3)-r*.9:0;return{p:[n*1.02+a+.05*Math.sin(t*9),i,(e-.5)*n*.1+(e-.5)*1.1*(.5+t*.5)],m:[e,t*3]}},V(5,k),[0,r/2,0])}function nt(e,t,n,r,i){e.place(t),e.lathe([[n*.8,0],[n*.86,.06],[n*.96,r*.7],[n,r*.74],[n*.93,r*.75],[n*.8,.3]],i,V(14,k,3),(e,t)=>[e*5,t/(r*.76)]),e.lathe([[n*.905,r*.2],[n*.93,r*.21],[n*.955,r*.33],[n*.93,r*.34]],i,V(1,O));for(let[i,a,s,c]of[[-.4,.2,.18,N],[.5,-.1,-.16,L]]){e.place(t.clone().multiply(new o().makeRotationZ(s)).multiply(new o().makeTranslation(i*n,.4,a*n)),!1),e.tube([[0,0,0],[0,r*.8,0],[0,r*1.15,.02],[0,r*1.5,0]],e=>n*(.12+.05*Math.sin(e*6)),8,V(2,c)),q(e,[0,r*1.58,0],[n*.17,r*.2,n*.13],V(2,c),8,6,.6),e.block(n*.26,r*.32,n*.3,.05,V(5,k));let l=t.clone().multiply(new o().makeRotationZ(s)).multiply(new o().makeTranslation(i*n,.4+r*1.58,a*n+n*.24));e.place(l,!1).block(n*.28,r*.3,n*.3,.05,V(5,c===N?k:F))}}function rt(e,t,n,r,i){let a=H(t.pos[0],0,t.pos[2],t.turn),o=V(1,O),s=V(0,k),c=Math.round(18*i);e.place(a),e.lathe([[.62,0],[.62,.12],[.5,.2],[.3,.26],[.24,.34],[.24,2.4],[.33,2.44],[.33,2.62],[.24,2.66],[.24,4.5],[.4,4.56]],c,o),q(e,[0,5.35,0],[1.42,.92,.78],V(16,k),Math.round(26*i),Math.round(14*i),.4),e.place(a),J(e,[0,0,0],.01,.01,o,3,3),e.surface(Math.round(28*i),5,(e,t)=>{let n=e*U,r=t*Math.PI,i=1.06+Math.sin(r)*.03;return{p:[W(Math.sin(n),.4)*1.42*i,6.12+Math.cos(r)*-.09+.04,W(Math.cos(n),.4)*.78*i],m:[n,r]}},o,[0,6.12,0]),q(e,[0,6.2,0],[1.44,.24,.8],s,Math.round(24*i),8,.5),q(e,[0,6.48,0],[.17,.15,.17],o,10,7);for(let t of[1,-1])e.surface(18,2,(e,n)=>{let r=e*U;return{p:[Math.sin(r)*.52*n,5.35+Math.cos(r)*.52*n,t*.815],m:[Math.sin(r)*.5*n+.5,Math.cos(r)*.5*n+.5]}},V(9,k,n+1),[0,5.35,0]),e.surface(K(22,14),K(6,4),(e,n)=>{let r=e*U,i=n*U,a=.56+Math.cos(i)*.08;return{p:[Math.sin(r)*a,5.35+Math.cos(r)*a,t*.81+Math.sin(i)*.08],m:[r,i]}},o,[0,5.35,0],!0);e.tube([[0,4.95,.6],[0,5.02,.95],[0,4.98,r-.12],[0,B,r]],.1,8,o),q(e,[0,4.8,r],[.16,.16,.16],o,8,6);let l=V(10,[1,.72,.28],n+1);for(let t=0;t<11;t++){let n=4.61-(t+.5)*(2.5/11),i=t%2;e.surface(K(9,6),K(5,4),(e,t)=>{let a=e*U,o=t*U,s=.1+Math.cos(o)*.042,c=Math.sin(a)*s,l=Math.sin(o)*.042;return{p:[i?c:l,n+Math.cos(a)*(s+.045),r+(i?l:c)],m:[a,o]}},l,[0,n,r],!0)}let u=V(11,R,n+1);q(e,[0,2.1599999999999997,r],[.17,.13,.17],l,10,6),q(e,[0,1.7999999999999998,r],[.34,.36,.34],u,16,10,.9,([e,t,n])=>[e*(1-.18*t),t,n*(1-.18*t)]),J(e,[0,1.7799999999999998,r],.36,.05,l,16,5);let d=V(12,[1,.72,.28],n+1);for(let t=0;t<3;t++)e.surface(K(12,7),K(5,4),(e,n)=>{let i=e*U,a=n*U,o=.2+Math.cos(a)*.075,s=Math.sin(i)*o,c=Math.cos(i)*o,l=Math.sin(a)*.075,u=t*1.05;return{p:[s*Math.cos(u)-l*Math.sin(u),3.75+c*.9,r+s*Math.sin(u)+l*Math.cos(u)],m:[i,a]}},d,[0,3.75,r],!0)}function it(e,t,n=!0){G=t<.5?.7:1;let r=new u,i=z(e),a=Y(77),s=Math.round(26*t),l=0,d=0;for(let n of e.solids){let e=i.indexOf(n)+1,o=n.shape.kind===`round`?n.shape.r:1,u=H(n.pos[0],0,n.pos[2],n.turn);if(n.look===`duck`)Z(r,n,u,e,t);else if(n.look===`soap`)et(r,n,e,t,a);else if(n.look===`bottle`)Q(r,u,o,n.h,l++,s);else if(n.look===`roll`)$(r,u,o,n.h,s);else if(n.look===`cup`)nt(r,u,o,n.h,s);else if(n.look===`cistern`){let{chain:e}=c[d];rt(r,n,d,Math.hypot(e[0]-n.pos[0],e[2]-n.pos[2]),t),d++}}return n&&c.forEach(({pos:e},n)=>{r.place(new o().makeTranslation(e[0],0,e[2]),!1),r.lathe([[3.42,.01],[3.36,.09],[3.2,.13],[3.04,.08],[2.96,-.06],[2.94,-.3]],40,V(1,O)),r.surface(Math.round(44*t),11,(e,t)=>{let n=e*U,r=.12+2.9*t**1.25;return{p:[Math.sin(n)*r,0,Math.cos(n)*r],m:[e,t]}},V(7,k,n+1),[0,-50,0]);for(let e=0;e<8;e++){let t=e/8*U;q(r,[Math.sin(t)*3.22,.13,Math.cos(t)*3.22],[.09,.05,.09],V(1,O),6,4)}}),G=1,r.done()}function at(e){G=e<.6?.76:1;let t=new u,n=Y(4242),{back:r,side:i,front:a,high:s}=ee,c=new o,d=(e,n,r)=>{let i=Math.hypot(n[0]-e[0],n[1]-e[1]);for(let[a,o,c]of[[0,12,P],[12,13.2,R],[13.2,14.4,k],[14.4,s,A]])t.surface(4,2,(t,r)=>{let s=a+(o-a)*r;return{p:[e[0]+(n[0]-e[0])*t,s,e[1]+(n[1]-e[1])*t],m:[t*i,s]}},V(6,c),r.map((e,t)=>t===1?e:-e*9))};t.place(c,!1),d([-i,r],[i,r],[0,10,0]),d([-i,r],[-i,a],[0,10,0]),d([i,r],[i,a],[0,10,0]),d([-i,a],[i,a],[0,10,0]);let f=p;t.surface(1,1,(e,t)=>({p:[f.x+(e*2-1)*f.w,f.y+(t*2-1)*f.h,f.z+.3],m:[e,t]}),V(8,k),[0,0,-90]);let m=(e,n,r,i,a=.9)=>t.place(new o().makeTranslation(e,n,f.z+.5),!1).block(r,i,a,.18,V(0,k));for(let e of[-1,1])m(f.x+e*f.w,f.y,1.3,f.h*2+1.3),m(f.x,f.y+e*f.h,f.w*2+1.3,1.3);m(f.x,f.y,.6,f.h*2,.7),m(f.x,f.y,f.w*2,.6,.7),t.place(new o().makeTranslation(f.x,f.y-f.h-.9,f.z+1.3),!1).block(f.w*2+4,.7,3,.2,V(0,k));let h=new o().makeTranslation(3,0,-30.5),g=(e,t)=>new o().makeScale(e,1,t);t.place(h.clone().multiply(g(1,.42)),!1).lathe([[11.4,1.4],[13.4,2.2],[15,4.6],[15.8,8.2],[16.3,9],[16.9,9.25],[17.1,9.7],[16.6,10.05],[15.9,9.9],[15.4,9.2],[14.8,7.6]],Math.round(48*e),V(15,k)),t.lathe([[15.52,5.9],[15.62,6],[15.7,6.35],[15.72,6.5]],Math.round(48*e),V(1,O));for(let[e,n]of[[-10,3.4],[10,3.4],[-10,-3],[10,-3]])t.place(h.clone().multiply(new o().makeTranslation(e,0,n)),!1),t.lathe([[.9,0],[1.15,.35],[.95,.85],[.55,1.4],[.75,2.4],[1.3,3.2]],14,V(1,O));t.place(h,!1);for(let r=0;r<Math.round(34*e);r++){let e=n()*U,r=Math.sqrt(n()),i=1.9+n()*1.7;q(t,[Math.sin(e)*r*13.6,9.2+(1-r)*3.4*n()+i*.2,Math.cos(e)*r*4.9],[i,i*.85,i],V(4,[1,1,1]),12,7)}for(let[e,n]of[[-9,9.2],[-6.5,8.4],[6,9],[9.4,8]])q(t,[e,n,6.6-Math.abs(e)*.08],[1.5,1.5,.9],V(4,[1,1,1]),12,7);Z(t,null,H(9.6,10.4,-29.6,Math.PI+.35,0,2.5),0,e),t.place(h.clone().multiply(g(1,.42)),!1),t.lathe([[14.34,3.32],[14.47,3.38],[14.48,3.54]],Math.round(48*e),V(1,O)),t.lathe([[16.88,9.24],[17.08,9.34],[17.09,9.49]],Math.round(48*e),V(1,O)),t.place(new o().makeTranslation(-15.5,0,-31.5),!1).tube([[0,0,0],[0,8,0],[0,12.4,0],[.7,13.6,0],[2.2,13.8,0],[3.4,13.3,0],[3.7,12.2,0]],.62,12,V(1,O));for(let e of[-1,1])t.tube([[0,10.4,0],[0,10.4,e*1.7]],.4,8,V(1,O)),q(t,[0,10.4,e*2.2],[.95,.95,.42],V(0,e>0?R:I),14,8,.7);t.place(c,!1).tube([[18,27,-33],[30,27,-30],[40,27,-22],[44,27,-8]],.34,8,V(1,O)),t.surface(Math.round(120*e),5,(e,t)=>{let n=e*1.25,r=Math.sin(e*64)*(.75-.3*t),i=27+r;return{p:[18.5+Math.sin(n)*i*.98-.5,1.2+t*25.6,-34+(1-Math.cos(n))*i*1.32-r*.8],m:[e*40,t*25]}},V(13,l(`#2c57ac`)),[-60,10,40]),t.place(new o().makeTranslation(-37,0,-21).multiply(new o().makeRotationY(.75)),!1).lathe([[3.8,0],[4,.6],[2.6,1.6],[2,4],[2.1,9],[3.2,11.4],[7.6,13],[8.6,15.4],[8.9,15.8],[8.6,16.1],[7.8,15.7]],Math.round(36*e),V(0,k)),t.tube([[0,15.6,-6.6],[0,19,-6.6],[0,20,-5.4],[0,19.6,-3.6],[0,18.6,-3.2]],.6,10,V(1,O)),t.surface(Math.round(24*e),6,(e,t)=>({p:[(e-.5)*7+.25*Math.sin(t*5),15.9-(1-t)*9.6,8.9+.35*Math.sin(e*16)+(1-t)*.5],m:[t*10,e*6]}),V(13,I),[0,10,-20]);for(let[n,r,i,a,o]of[[0,-28.5,-25,.6,9.5],[1,-24.4,-27.5,.4,7.6],[2,29.5,-17,-.8,8.6],[1,33,-7,-1.1,11],[0,33,8,-1.6,8.6],[2,-33,6,1.4,9.4],[1,-31,16,1.7,7.2],[2,-12,34,3,9],[0,14,35,3.3,10]])Q(t,H(r,0,i,Math.atan2(-r,i)+0*a),o*.27,o,n,Math.round(24*e));Z(t,null,H(-30.5,.2,-6,1.9,0,2.3),0,e),Z(t,null,H(27.6,.2,19,-2.2,0,1.9),0,e),Z(t,null,H(-20,.2,27,2.6,0,2),0,e),$(t,H(26.5,0,-24,0),2.7,4.4,22),$(t,H(30.2,0,-25.5,1),2.7,4.4,22),$(t,H(28.2,4.4,-24.6,2),2.7,4.4,22);let _=e<.52?50:58;for(let r=0;r<_;r++){let i=(r+.4*n())/_*U,a=Math.abs(Math.atan2(Math.sin(i),-Math.cos(i))),s=23.9+n()*.9;a<.2||(t.place(new o().makeTranslation(Math.sin(i)*s,0,Math.cos(i)*s),!1),X(t,[0,0,0],1.35+n()*.7,1+n()*1.1,e<.52?4:5,n,e<.7?.62:.8))}for(let r=0;r<16;r++){let i=r/16*U+.2,a=28+n()*5;Math.cos(i)<-.8||(t.place(new o().makeTranslation(Math.sin(i)*a,0,Math.cos(i)*a),!1),X(t,[0,0,0],3+n()*1.6,2.2+n()*1.8,e<.52?4:6,n,e<.7?.72:.9))}return G=1,t.done()}export{q as a,ce as c,h as d,n as f,it as i,E as l,z as n,J as o,r as p,at as r,D as s,B as t,T as u};