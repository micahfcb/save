import{B as e,R as t,Xt as n,Yt as r,xt as i,zt as a}from"./scene-0nP_afjM.js";import{n as o}from"./forge-B0-KhgjJ.js";var s=Math.hypot(.44,.7,.6),c=[-.44/s,.7/s,-.6/s],l=`
vec3 daySky(vec3 d) {
  float up = max(d.y, 0.), near = max(dot(d, uKey), 0.);
  vec3 c = mix(vec3(.46, .82, 1.02), vec3(.10, .46, 1.0), smoothstep(.0, .38, up)); c = mix(c, vec3(.03, .20, .78), smoothstep(.32, 1., up));
  return c + vec3(1.0, .86, .55) * (pow(near, 9.) * .20 + pow(near, 40.) * .5);
}
vec3 dayMirror(vec3 r, float soft) {
  float s = .04 + soft * .5; vec3 c = mix(vec3(.02, .30, .38), vec3(.10, .62, .70), smoothstep(-1., 0., r.y)); c = mix(c, daySky(vec3(r.x, max(r.y, 0.), r.z)), smoothstep(-s, s, r.y));
  // A white cloud, and the sun.
  float puff = smoothstep(.30 - s, .52, r.y) * (1. - smoothstep(.62, .80 + s, r.y)) * smoothstep(-.35 - s, .35, r.x * .8 + r.z * .5); c += vec3(.55, .58, .60) * puff * mix(1., .4, soft);
  return c + uKeyColor * mix(3.4, .45, soft) * pow(max(dot(r, uKey), 0.), mix(300., 9., soft));
}`,u=`${t}
attribute vec4 aStuff; varying vec3 vW, vN, vC, vL; varying vec4 vStuff; varying vec2 vUv; varying float vLit;
#ifdef PARTS
uniform mat4 uPart[PARTS]; uniform float uLit[PARTS];
#endif
#ifdef SWING
uniform vec4 uSwing[SWING];
#endif
#ifdef BELLY
uniform float uAir; uniform vec4 uRound; uniform vec3 uEgg;
#endif
void main() {
  mat4 at = modelMatrix; vec3 p = position, n = normal; vC = color; vLit = 0.;
  #ifdef PARTS
  int no = int(aStuff.z + .5); at = at * uPart[no]; vLit = uLit[no];
  #endif
  #ifdef BELLY
  // The belly is an egg around uRound.xyz. Full of air it becomes a ball, and all that is printed on it stays on it.
  if (no == 0) { vec3 o = p - uRound.xyz, d = normalize(o); float l = length(o), k = length(o / uEgg); p = uRound.xyz + vec3(0., uAir * .62, 0.) + d * mix(l, uRound.w * k, uAir); n = normalize(mix(n, d, uAir * .8)); }
  #endif
  vec4 q = at * vec4(p, 1.); vL = position;
  #ifdef SWING
  // The toys float: they rise and sink a little, each in its own time. Whoever was hit gets flat and wide, and swings back.
  if (length(q.xz) < 21.5) { float o = floor(q.x * .2) + floor(q.z * .2); q.y += .05 * sin(uTime * 1.3 + o * .0 + q.x * .12) + .04 * sin(uTime * .9 + q.z * .15); }
  for (int i = 0; i < SWING; i++) { vec4 s = uSwing[i]; vec2 d = q.xz - s.xy; float k = s.z * (1. - smoothstep(2.4, 3., length(d))); q.y *= 1. - .26 * k; q.xz += d * .18 * k; }
  #endif
  vW = q.xyz; vN = normalize(mat3(at) * n); vStuff = aStuff; vUv = uv; gl_Position = projectionMatrix * viewMatrix * q;
}`,d=`
/** Leans a normal by a height that is only known as a number. */
vec3 leaned(vec3 n, vec3 p, float h) { vec3 a = dFdx(p), b = dFdy(p), r = cross(b, n), s = cross(n, a); float det = dot(a, r); vec3 g = sign(det) * (dFdx(h) * r + dFdy(h) * s); return normalize(abs(det) * n - g + n * 1e-9); }
vec3 vinyled(vec3 base, float kind, vec3 n, vec3 view, vec3 at, vec2 uv, float open, float size, float lit) {
  float fine = length(fwidth(uv)), near = 1. - smoothstep(.02, .09, fine);
  if (kind > 2.5 && kind < 3.5) { float q = uv.x / size, w = fwidth(q) * .7 + 1e-4, k = clamp((abs(fract(q) - .5) - .25) / w + .5, 0., 1.); base = mix(vec3(.93, .95, .94), base, mix(k, .5, clamp(w - .5, 0., 1.))); kind = 0.; size = .25; }
  if (kind > 7.5 && kind < 8.5) { vec2 q = fract(uv / size + vec2(0., .5 * floor(mod(uv.x / size, 2.)))) - .5; float r = length(q), w = fwidth(r) + 1e-4; base = mix(vec3(.95, .96, .94), base, smoothstep(.27 - w, .27 + w, r)); kind = 0.; size = .25; }
  if (kind < 1.5) {
    // Wrinkles run away from the weld. They are only where \`size\` says so.
    float fold = sin(uv.x * 19. + 1.7 * sin(uv.x * 5.3 + uv.y * 3.)) * .5 + .5 * sin(uv.x * 31. + uv.y * 7.); n = leaned(n, at, fold * .016 * size * near);
  }
  vec3 r = reflect(-view, n), light = shadeLight(at, n); float ndv = max(dot(n, view), 0.), rim = pow(1. - ndv, 3.5), through = max(dot(-view, uKey), 0.), behind = max(dot(-n, uKey) + .25, 0.);
  if (kind < 1.5) {
    // Light goes in on the other side and comes out here: the shaded side glows in its own color.
    vec3 glow = base * uKeyColor * (behind * .34 + through * through * .22 + rim * .16) * mix(1., 1.8, step(.5, kind));
    vec3 col = base * light * open * .88 + glow * open + dayMirror(r, .10) * (.055 + .55 * rim) * open;
    // The bright patch of the sun, and a second soft one from the wall behind it.
    col += uKeyColor * (pow(max(dot(n, normalize(uKey + view)), 0.), 190.) * 2.2 + pow(max(dot(n, normalize(vec3(-uKey.x, uKey.y * .3, -uKey.z) + view)), 0.), 22.) * .16) * open;
    // Long twin glints follow the curvature and break at heat-welded seams.
    float a = dot(r, normalize(vec3(-.53,.59,.61)));
    float b = dot(r, normalize(vec3(.72,.49,.51)));
    float streak = smoothstep(.81,.96,a) * (1. - smoothstep(.06,.115,abs(r.y-.53)));
    col += (.52 * streak + .25 * smoothstep(.91,.975,b)) * open;
    return col + base * lit * .6;
  }
  if (kind < 2.5) return base * light * open + dayMirror(r, .9) * (.03 + .22 * rim) * open + base * lit * .6;
  if (kind < 4.5) return base * (light * .75 + .16) + dayMirror(r, .03) * (.05 + .4 * rim) + uKeyColor * pow(max(dot(n, normalize(uKey + view)), 0.), 240.) * 2.5;
  if (kind < 5.5) { float leaf = sin(uv.x * 13. + sin(uv.y * 9.) * 2.) * sin(uv.y * 11. + sin(uv.x * 7.) * 2.); return base * (light * (.85 + .28 * leaf * near) + uKeyColor * through * .18) * open; }
  if (kind < 6.5) { float run = sin(uv.x * 9. + 2. * sin(uv.y * 2. - uTime * 9.)) * sin(uv.y * 5. - uTime * 26.); return mix(base, vec3(.95, 1., 1.), .45 + .45 * run) * (light * .6 + .45) + dayMirror(r, .05) * (.12 + .7 * rim); }
  if (kind < 7.5) return base * (light * .4 + .35 + lit * 2.4) + dayMirror(r, .2) * .06;
  if (kind < 9.5) return base * (dayMirror(r, .35) * .95 + light * .35) * open;
  return base * (light * .62 + .30 + uKeyColor * behind * .25) + vec3(.25) * rim;
}`,f=`
#define SHADE_FRAGMENT
${t}
${l}
${d}
varying vec3 vW, vN, vC, vL; varying vec4 vStuff; varying vec2 vUv; varying float vLit; uniform float uSlack;
void main() {
  #ifdef FIGURE
  shadeNear(vW);
  #elif !defined(FAR)
  shadeSee(vW);
  #else
  // A hero at the edge has the camera behind the flags: whatever is near the lens then fades away.
  if (uSee.w > 0. && smoothstep(9., 13., distance(vW, cameraPosition)) < shadeGrain(gl_FragCoord.xy) * .98 + .01) discard;
  #endif
  vec3 view = normalize(cameraPosition - vW), n = normalize(vN); if (!gl_FrontFacing) n = -n;
  float size = vStuff.w; if (vStuff.x < 1.5) size = size + uSlack;
  float kind = vStuff.x;
  vec3 base = vC;
  if (kind > 10.5) {
    // The print is on the sheet before it stretches. No sliding as the air goes in.
    float weld;
    if (kind < 11.5) {
      vec3 q = (vL - vec3(0.,1.08,0.)) / vec3(1.34,1.12,1.46);
      float a = atan(q.x,q.z);
      float y = q.y - .054 * cos(12. * a);
      float w = clamp(fwidth(y),.005,.08);
      vec3 stripe = mix(vec3(.009,.035,.17),vec3(.0,.49,.69),smoothstep(-.36-w,-.36+w,y));
      base = mix(stripe,base,smoothstep(-.16-w,-.16+w,y));
      base = mix(base,vec3(.97,.98,.91),1.-smoothstep(.036-w,.036+w,abs(y+.047)));
      float d = length(vec2(fract(a * 2.54648 + .5)-.5,(q.y+.44)*2.3));
      base = mix(base,vec3(.95,.98,.91),1.-smoothstep(.103-w,.103+w,d));
      weld = abs(fract(a * 1.27324 + .5)-.5)*length(q.xz);
      size = .32 + uSlack;
    } else if (kind < 12.5) {
      // UV follows the width and length of each welded panel.
      weld = vUv.y;
      if (size > 1.) {
        float d = abs(vUv.x - (size < 1.5 ? 3.65 : 2.78) + .081 * sin(vUv.y * 6.));
        float w = clamp(fwidth(d), .01, .1);
        base = mix(base, vec3(.007,.127,.46), 1.-smoothstep(.058-w,.058+w,abs(d-.14)));
      } else {
        vec2 uv = fract((vUv + vec2(.22, .04)) * vec2(1.64,1.09)) - .5;
        float d = length(uv), w = min(.16, fwidth(d));
        base = mix(base, vec3(.99,.96,.87), 1.-smoothstep(.17-w, .17+w+.001, d));
      }
      size = .37;
    } else {
      float y = vUv.y - .58 + .035 * sin(13.043478 * vUv.x);
      float w = clamp(fwidth(y),.002,.04);
      base = mix(base,vec3(.97,.99,.94),1.-smoothstep(.035-w,.035+w,abs(y)));
      weld = abs(vUv.y - .795);
    }
    float w = max(.004, fwidth(weld));
    base *= .65 + .35 * smoothstep(.018-w,.018+w,weld);
    base += .21 * (1. - smoothstep(.009-w,.009+w,abs(weld-.029)));
    kind = kind > 12.5 ? 1. : 0.;
  }
  vec2 uv = vUv;
  #ifdef BELLY
  // The end of the Captain's jet points straight at the camera. Map its moving
  // highlights over the whole cap so the tube's UV seam never crosses it.
  if (kind > 5.5 && kind < 6.5) uv = vec2(vL.x + .43*vL.y, vL.z + .35*vL.y);
  #endif
  vec3 col = vinyled(base, kind, n, view, vW, uv, vStuff.y, size, vLit);
  gl_FragColor = vec4(shadeFinish(col, vW), 1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;function p({parts:t=0,swing:o,far:s=!1,double:c=!1,figure:l=!1,belly:d}={}){let p={};return t&&(p.PARTS=`${t}`),o&&(p.SWING=`${o.length}`),s&&(p.FAR=`1`),l&&(p.FIGURE=`1`),d&&(p.BELLY=`1`),new a({name:`vinyl`,vertexShader:u,fragmentShader:f,vertexColors:!0,side:c?2:0,defines:p,uniforms:{...e,uSlack:{value:0},...t&&{uPart:{value:Array.from({length:t},()=>new i)},uLit:{value:Array.from({length:t},()=>0)}},...d&&{uAir:{value:0},uRound:{value:new n(...d.at,d.r)},uEgg:{value:new r(...d.egg)}},...o&&{uSwing:{value:o.map(e=>new n(e.pos[0],e.pos[2],0,e.h))}}}})}var m=`#ff5347`,h=`#ffc61f`,g=`#fdf9ee`,_=`#10b9c6`,v=`#ff7fb2`,y=`#2476e0`,b=`#35b552`,x=`#ff8a26`,S=`#1b3570`,C=`#a8dc3e`,w=`#8f63dd`,T=Math.PI*2;function E(e,t,n,i,a,o,s=[0,1,0]){let c=t.length,l=new r,u=new r,d=new r,f=new r(...s),p=null,m=t.map((e,r)=>{let o=t[Math.max(0,r-1)],s=t[Math.min(c-1,r+1)],m=r/(c-1);return l.set(s[0]-o[0],s[1]-o[1],s[2]-o[2]).normalize(),u.crossVectors(l,f),u.lengthSq()<.001&&u.set(1,0,0),p&&u.dot(p)<0&&u.negate(),u.normalize(),p=u.clone(),d.crossVectors(u,l).normalize(),Array.from({length:a},(t,r)=>{let o=r/a*T,s=Math.sin(o)*n(m),c=Math.cos(o)*i(m);return[e[0]+u.x*s+d.x*c,e[1]+u.y*s+d.y*c,e[2]+u.z*s+d.z*c]})});return e.net(m,typeof o==`function`?(e,t)=>o(e/(c-1),t%a/a):o,!0)}function D(e,t,n,r,i,a=!1){let o=typeof n==`number`?()=>n:n;return E(e,a?[...t,t[0]]:t,o,o,r,i,Math.abs(t[1][0]-t[0][0])+Math.abs(t[1][2]-t[0][2])<.001?[0,0,1]:[0,1,0])}function O(e,t,n,r,i,a,o,s=1,c=.12){for(let l=0;l<r;l++)E(e,Array.from({length:i+1},(e,n)=>t((l+n/i)/r)),e=>n((l+e)/r)*(1-c*(2*Math.abs(e-.5))**4),e=>n((l+e)/r)*s*(1-c*(2*Math.abs(e-.5))**4),a,o(l));return e}function k(e,t,n,r,i,a,o,s,c=1,l=0){for(let u=0;u<i;u++){let d=Array.from({length:a+1},(e,s)=>{let d=(u+s/a)/i*T+l,f=r*(1-.105*(2*s/a-1)**4);return Array.from({length:o},(e,r)=>{let i=r*T/o,a=n+f*Math.sin(i);return[Math.sin(d)*a,t+f*Math.cos(i)*c,Math.cos(d)*a]})});e.net(d,s(u),!0)}return e}function A(e,t,n,r,i,a,o,s){for(let s=0;s<r;s++)e.net(Array.from({length:a+1},(e,o)=>Array.from({length:i+1},(e,c)=>{let l=(o/a*.92+.04)*Math.PI-Math.PI/2,u=(s+c/i)/r*T,d=n*(1+.054*Math.sin(c/i*Math.PI));return[t[0]+Math.sin(u)*Math.cos(l)*d,t[1]+Math.sin(l)*d,t[2]+Math.cos(u)*Math.cos(l)*d]})),{c:o[s%o.length],k:0,m:.25});for(let r of[1,-1])e.egg([t[0],t[1]+r*n*.965,t[2]],[n*.24,n*.06,n*.24],{c:s,k:0,m:0},10,4);return e}var j=(e,t)=>t?e:e.lathe([[.15,0],[.15,.03],[.07,.05],[.07,.16],[.1,.17],[.1,.24],[0,.25]],8,{c:g,k:1});function M(e,t,n,r,i,a,s=[x,h]){let c=.16*i,l=i>7,u=l?4:5;e.place(o(t,0,n,r)),l||k(e,.42,1,.44,6,a?2:3,a?6:9,e=>({c:e%2?g:m,k:0})),O(e,e=>[c*e*e,.3+e*(i-.9),0],e=>(.56-.2*e)*i*.2,u,a?2:4,a?5:11,e=>({c:s[e%2],k:0}),1,.3);let d=a?5:7;for(let t=0;t<d;t++){let n=t/d*T+.3,r=i*(.42+t%2*.05);E(e,Array.from({length:a?5:8},(e,t)=>{let o=t/(a?4:7),s=r*o;return[c+Math.sin(n)*s,i-.68+r*(.42*Math.sin(o*2.5)-.42*o*o),Math.cos(n)*s]}),e=>i*.125*Math.max(.03,Math.sin(Math.PI*(.12+.88*e))**.7),e=>i*.045*Math.max(.05,Math.sin(Math.PI*(.12+.88*e))**.6),a?5:8,{c:t%2?b:`#52c95a`,k:0,m:.7})}if(!l)for(let t of[.4,2.4,4.6])e.egg([c+Math.sin(t)*i*.075,i-.95,Math.cos(t)*i*.075],[i*.05,i*.055,i*.05],{c:`#a4602c`,k:2},8,6);return e}var N=(e,t,n,r,i)=>e.egg(t,[n,n*.86,n],{c:r,k:5},i?6:10,i?4:7);export{c as C,l as S,D as _,S as a,d as b,_ as c,h as d,N as f,O as g,M as h,C as i,w as l,A as m,m as n,x as o,k as p,b as r,v as s,y as t,g as u,E as v,p as x,j as y};