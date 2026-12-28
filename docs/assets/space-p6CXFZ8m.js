import{B as i,F,N as ee,Nt as I,R as e,St as a,U as o,W as s,Wt as c,Xt as l,Y as u,dt as d,n as f,tt as p,vt as m,xt as h,yt as g,zt as _}from"./scene-0nP_afjM.js";import{n as v}from"./home-DvjrDgl7.js";import{r as y}from"./ring-DCcZuJCT.js";import{t as b}from"./share-HpPgEojL.js";import{t as x}from"./away-BSTb4rS5.js";import{r as S}from"./grain-B-isZaBa.js";import{t as C}from"./stuff-BQjB2jfZ.js";import{n as w}from"./pen-BxTVJrW4.js";import{t as T}from"./blackhole-BJx4gvXj.js";import{t}from"./optics-o6vUWm3v.js";import{r as D,t as O}from"./shape-9HDSyhhr.js";var n=Math.hypot(-.42,.8,.42),k=[-.42/n,.8/n,.42/n],A=23.6,j=28.4,M=24,N=[5.6,9.85,14.4,18.2,21.6],P=[{at:[[-14.6,5.4],[-13.2,3.4],[-13.4,.8],[-12.4,3.2],[-11.4,1.2],[-11.7,3.8],[-10.4,5.2],[-11.2,6.8],[-10.8,9.6],[-13.8,9.8],[-15.2,7.8]],lines:[[0,1],[1,2],[2,3],[3,4],[4,5],[5,6],[6,7],[7,8],[8,9],[9,10],[10,0],[7,0]]},{at:[[13.2,-1.4],[11.9,1],[11.8,4.2],[10.2,6.4],[12,5.8],[13.2,7.6],[14.4,5.8],[16.2,6.4],[14.6,4.2],[14.5,1]],lines:[[0,1],[1,2],[2,3],[3,4],[4,5],[5,6],[6,7],[7,8],[8,9],[9,0],[1,9],[4,6]]},{at:[[-15.4,-7.6],[-13.2,-9.6],[-10.4,-9.2],[-8.6,-10.6],[-8.4,-7],[-10.2,-8],[-12.8,-6.2]],lines:[[0,1],[1,2],[2,3],[3,4],[4,5],[5,6],[6,0],[2,5]]},{at:[[8.8,-6.6],[8.4,-10.6],[10.2,-8.8],[11.6,-11.6],[13,-8.8],[14.8,-10.6],[14.4,-6.6]],lines:[[0,1],[1,2],[2,3],[3,4],[4,5],[5,6],[6,0]]},{at:[[-4.8,16.6],[-3.4,19],[1.4,19],[2.8,16.6],[-1,16.6],[-1,12.8],[1.4,16.6]],lines:[[0,1],[1,2],[2,3],[3,0],[4,5],[5,6]]}];function te(e,t){let n=t=>{let n=document.createElement(`canvas`);n.width=n.height=e;let r=n.getContext(`2d`,{willReadFrequently:!0});return r.fillStyle=t,r.fillRect(0,0,e,e),r.scale(e/M/2,e/M/2),r.translate(M,M),r.lineCap=r.lineJoin=`round`,r},r=n(`#000`),i=n(`#000`),a=n(`#000`),o=n(`#fff`),s=(e,t,n,r)=>{e.beginPath(),e.arc(t,n,r,0,7),e.fill()},c=(e,t,n,r,i,a,o=0)=>{e.beginPath();for(let s=0;s<r*2;s++){let c=s/r*Math.PI+o,l=s%2?a:i;e.lineTo(t+Math.sin(c)*l,n-Math.cos(c)*l)}e.closePath()};r.strokeStyle=r.fillStyle=`#fff`,N.forEach((e,t)=>{if(r.lineWidth=.13,r.beginPath(),r.arc(0,0,e,0,7),r.stroke(),t===1||t===3){let n=t===1?72:120;for(let t=0;t<n;t++){let i=t/n*Math.PI*2,a=t%6?.24:.52;r.lineWidth=t%6?.05:.09,r.beginPath(),r.moveTo(Math.sin(i)*e,Math.cos(i)*e),r.lineTo(Math.sin(i)*(e+a),Math.cos(i)*(e+a)),r.stroke()}}}),r.strokeStyle=r.fillStyle=`#808080`;for(let[e,t,n,i]of[[8,5.1,1.7,Math.PI/8],[8,5.3,1.75,0]])for(let a=0;a<e;a++){let o=a/e*Math.PI*2+i,s=(e,t)=>[Math.sin(e)*t,-Math.cos(e)*t],c=a%2&&!i?t*.8:i?t*.62:t;r.lineWidth=.07,r.beginPath();for(let t of[s(o,c),s(o+Math.PI/e,n),[0,0],s(o-Math.PI/e,n)])r.lineTo(...t);r.closePath(),r.stroke(),r.beginPath();for(let t of[s(o,c),s(o+Math.PI/e,n),[0,0]])r.lineTo(...t);r.closePath(),r.fill()}r.fillStyle=`#000`,s(r,0,0,1.05),r.strokeStyle=`#808080`,r.lineWidth=.09,r.beginPath(),r.arc(0,0,1.05,0,7),r.stroke();let l=21,u=()=>(l=l*16807%0x7fffffff)/0x7fffffff;r.fillStyle=`#808080`;for(let e=0;e<150;e++){let t=e*2.39996,n=6.4+16.6*Math.sqrt(u()),i=Math.sin(t)*n,a=Math.cos(t)*n;N.some(e=>Math.abs(e-n)<.55)||(e%7==0?(s(r,i,a,.32),r.fillStyle=`#000`,s(r,i+.14,a-.07,.27),r.fillStyle=`#808080`):(c(r,i,a,e%3?4:5,.13+u()*.15,.06,u()*3),r.fill()))}a.fillStyle=`#6a6a6a`,a.beginPath(),a.arc(0,0,N[1],0,7),a.arc(0,0,N[0],7,0,!0),a.arc(0,0,N[3],0,7),a.arc(0,0,N[2],7,0,!0),a.fill(`evenodd`);for(let{at:e,lines:t}of P){i.strokeStyle=i.fillStyle=`#fff`,i.lineWidth=.085;for(let[n,r]of t){let[t,a]=e[n],[o,s]=e[r],c=.38/Math.hypot(o-t,s-a);i.beginPath(),i.moveTo(t+(o-t)*c,a+(s-a)*c),i.lineTo(o-(o-t)*c,s-(s-a)*c),i.stroke()}e.forEach(([e,t],n)=>{c(i,e,t,4,.42+n%3*.1,.11),i.fill(),s(i,e,t,.15)})}let d=-k[0]/k[1],f=-k[2]/k[1];o.fillStyle=o.strokeStyle=`#000`;for(let e of t.solids){let t=e.h*.85,[n,,r]=e.pos;if(o.lineWidth=e.shape.kind===`round`?e.shape.r*1.7:1.5,e.shape.kind===`round`){o.beginPath(),o.moveTo(n,r),o.lineTo(n+d*t,r+f*t),o.stroke();continue}let i=Math.cos(e.turn),a=Math.sin(e.turn),s=e.shape.w/2-.6;for(let e=0;e<=6;e++){let c=e/6*t;o.beginPath(),o.moveTo(n-s*i+d*c,r-s*a+f*c),o.lineTo(n+s*i+d*c,r+s*a+f*c),o.stroke()}}let h=t.jail;for(let e=0;e<=12;e++){let t=h.h*e/12;o.fillRect(h.pos[0]-h.w/2+d*t,h.pos[2]-h.d/2+f*t,h.w,h.d)}for(let e of t.props)o.lineWidth=.8,o.beginPath(),o.moveTo(e.pos[0],e.pos[2]),o.lineTo(e.pos[0]+d,e.pos[2]+f),o.stroke();o.setTransform(1,0,0,1,0,0),o.drawImage(w(o.canvas,e/128),0,0,e,e);let _=t=>t.getImageData(0,0,e,e).data,v=new Uint8Array(_(r).buffer),y=_(i),b=_(a),x=_(o);for(let e=0;e<v.length;e+=4)v[e+1]=y[e],v[e+2]=b[e],v[e+3]=x[e];let S=new p(v,e,e,I);return S.generateMipmaps=!0,S.minFilter=g,S.magFilter=m,S.needsUpdate=!0,S}var E=`
#define SHADE_FRAGMENT
${e}
uniform sampler2D uPlan;
uniform vec4 uGlass[6], uType[6], uEclipse;
varying vec3 vW;

// Light is focused into curves by the scalloped edge of the large lens.
// The shorter wavelengths meet a little nearer the axis.
vec3 caustic(float d, float spread) {
  vec3 u = vec3(d-spread, d, d+spread);
  vec3 v = u*u;
  return vec3(.91,.79,1.) / (vec3(1.)+v*72.) + vec3(.33,.4,.71)/(vec3(1.)+v*3.);
}
vec3 lampColor(int i) {
  if (uType[i].y>=0.) return vec3(.6,.7,1.);
  if (uType[i].x>.5) return vec3(2.9,.42,.01);
  if (i == 0 || i == 5) return vec3(1.,.12,.42);
  if (i == 1) return vec3(1.,.56,.06);
  if (i == 4) return vec3(.45,.18,1.);
  return vec3(.015,.85,1.);
}
// Work in the reflected ray's frame so the reflection follows each kick.
// A soft-edged disc keeps this inexpensive on a phone.
vec3 silvered(vec3 v, vec3 col) {
  vec3 ray = vec3(-v.x,v.y,-v.z);
  for (int i=0;i<6;i++) {
    vec4 g = uGlass[i];
    vec3 c = g.xyz-vW;
    vec3 hit = c-ray*max(0.,dot(c,ray));
    float r = dot(hit,hit)/(.001+g.w*g.w);
    float caust = dot(c.xz+vec2(.54,-.43),c.xz+vec2(.54,-.43));
    vec3 tint = lampColor(i);
    float f = (1.-smoothstep(.35,1.61,r))*.21;
    f += .09*(1.-smoothstep(.0,.35,abs(r-.69)));
    col += g.w * (tint*(f+.55/(1.+3.*caust)) + vec3(.39,.55,.71)*f*max(0.,hit.y+.4));
  }
  vec3 c = uEclipse.xyz-vW;
  vec3 q = (c-ray*max(0.,dot(c,ray)))/max(.001,uEclipse.w);
  float d = dot(q,q);
  float mask = (1.-smoothstep(.07,1.5,d))*smoothstep(.06,.42,uEclipse.w);
  col = mix(col,vec3(.013,.003,.038)+vec3(.33,.07,.017)*smoothstep(.46,1.,d),.72*mask);
  return col+vec3(.38,.031,.135)*mask*(1.-smoothstep(.02,.35,abs(q.y-.25)));
}
void main() {
  vec2 p = vW.xz;
  float r = length(p);
  vec3 v = normalize(cameraPosition-vW);
  // An etched top face with a second star map well below it. A shift
  // in viewpoint slides the two images past each other.
  vec2 bent = p-v.xz*(.56+.023*r);
  vec4 plan = texture2D(uPlan,p/48.+.5), below = texture2D(uPlan,bent/48.+.5);
  float a = atan(p.y,p.x+.00001);
  float edge = 1.-max(0.,v.y);
  float outer = smoothstep(4.5,14.,r);
  float slow = uTime*.17;
  float arc = sin(a*6.+slow*.33);
  float lobes = sin(3.*a+.11*slow);
  float nebula = .5+.5*sin(bent.y*.33+.38*bent.x+2.*lobes);
  vec3 col = mix(vec3(.002,.009,.048),vec3(.022,.013,.115),nebula);
  col += vec3(.002,.032,.067)*below.b;
  col += vec3(.006,.070,.138)*edge*edge;
  // Images of the mullions and lamps in the outer rim.
  vec2 reflected = p - v.xz * (4.2/max(.22,v.y));
  float panes = abs(fract(atan(reflected.y,reflected.x)*2.86479)-.5);
  float l = length(reflected);
  float w = 1.-smoothstep(0.,.13,abs(panes-.38));
  float top = smoothstep(19.,29.,l);
  col += mix(vec3(.019,.009,.056),vec3(.006,.075,.154),w)*top;
  col += vec3(.17,.083,.014)*(1.-smoothstep(.08,1.25,abs(l-27.)))*(.3+w);
  // Broad colored pools and fine high-intensity lines. Keep their
  // brightest foci clear of the center and the pull warnings.
  float cusp = r - 14.37 - 2.8*arc - .86*lobes;
  float wave = r - 10.45 + 2.3*arc + 1.72*sin(4.*a+.18*slow);
  col += caustic(cusp,.32+.14*arc)*(.16+.29*lobes*lobes)*outer;
  col += caustic(wave,.25)*(.16+.25*nebula)*outer;
  col += caustic(r-19.+sin(9.*a+.23*slow),.16)*.27;
  col += vec3(.014,.068,.115)*arc*arc*outer*nebula;
  float silver = smoothstep(.19,.46,plan.r)*(1.-smoothstep(.54,.87,plan.r));
  float gold = smoothstep(.65,.98,plan.r);
  col += vec3(.03,.14,.23)*below.r + vec3(.12,.47,.64)*below.g;
  col += vec3(.12,.55,.65)*plan.g*(.36+.18*cos(r*.4-slow));
  col *= .61+.39*plan.a;
  col += spotLight(vW,vec3(0.,1.,0.))*.17;
  col = silvered(v,col);
  col = mix(col,vec3(.062,.19,.32)+vec3(.18,.25,.28)*nebula,silver*.68);
  col = mix(col,mix(vec3(.24,.115,.048),vec3(.91,.56,.23),.5+.5*sin(6.*a+.28*slow+.24*r)),gold*.79);
  col *= 1.-.55*smoothstep(19.5,23.5,r);
  if (r > 23.6) col = vec3(.006,.005,.035);
  gl_FragColor=vec4(shadeFinish(col,vW),1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;function ne(e,t){let n=new u(60,48).rotateX(-Math.PI/2),r=new l(0,0,0,0),o=new _({name:`silvered star lens`,uniforms:{...i,uPlan:{value:e},uGlass:{value:t.centers},uType:{value:t.kinds},uEclipse:{value:r}},vertexShader:`varying vec3 vW; void main() { vW = position; gl_Position = projectionMatrix * viewMatrix * vec4(position, 1.); }`,fragmentShader:E}),s=new a(n,o);return s.name=`floor`,s.frustumCulled=!1,{mesh:s,reflect(e){if(!e||e.id!==`blackhole`||e.act===`jailed`||e.act===`carried`){r.w=0;return}let t=e.size*(e.act===`enter`?Math.min(1,e.t/1.1):1);r.set(e.pos[0],e.pos[1]+2*t,e.pos[2],1.44*t)},dispose(){n.dispose(),o.dispose()}}}var r=[{at:[[-.62,.26],[-.5,.33],[-.34,.34],[-.24,.27],[-.14,.29],[-.1,.22],[-.22,.19],[-.3,.1],[-.46,.18],[-.56,.1]],lines:[[0,1],[1,2],[2,3],[3,4],[4,5],[5,6],[6,3],[6,7],[6,8],[8,9],[8,0]]},{at:[[.42,.18],[.54,.27],[.72,.28],[.86,.2],[.98,.29],[1.04,.2],[.7,.12],[.52,.12]],lines:[[0,1],[1,2],[2,3],[3,4],[3,5],[3,6],[6,7],[7,0]]},{at:[[2,.2],[2.12,.34],[2.26,.22],[2.12,.1],[2.2,.04],[2.1,0]],lines:[[0,1],[1,2],[2,3],[3,0],[0,2],[1,3],[3,4],[4,5]]},{at:[[-2.4,.12],[-2.3,.05],[-2,.05],[-1.9,.12],[-2.16,.12],[-2.16,.34],[-1.96,.15]],lines:[[0,1],[1,2],[2,3],[3,0],[4,5],[5,6],[6,4]]}],L=e=>e.toFixed(3),re=r.flatMap(({at:e,lines:t})=>t.map(([t,n])=>`l = min(l, seg(q, vec2(${L(e[t][0])}, ${L(e[t][1])}), vec2(${L(e[n][0])}, ${L(e[n][1])})));`)).join(`
  `),ie=r.flatMap(({at:e})=>e.map(([e,t],n)=>`k = max(k, knot(q - vec2(${L(e)}, ${L(t)}), ${L(.0075+n%3*.002)}));`)).join(`
  `),ae=`
#define SHADE_FRAGMENT
${e}

float hash2(vec2 p) { vec3 q = fract(p.xyx * vec3(.1031, .1030, .0973)); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
float soft2(vec2 p) { vec2 i = floor(p), f = p - i; f *= f * (3. - 2. * f); return mix(mix(hash2(i), hash2(i + vec2(1., 0.)), f.x), mix(hash2(i + vec2(0., 1.)), hash2(i + 1.), f.x), f.y); }
float cloud2(vec2 p) { return soft2(p) * .5 + soft2(p * 2.1 + 3.7) * .28 + soft2(p * 4.3 + 9.1) * .15 + soft2(p * 8.9 + 1.3) * .07; }
float seg(vec2 p, vec2 a, vec2 b) { vec2 d = b - a; float t = clamp(dot(p - a, d) / dot(d, d), .06, .94); return length(p - a - d * t); }
float knot(vec2 d, float r) { float l = length(d), s = max(0., 1. - abs(d.x) / (r * 3.4)) * max(0., 1. - abs(d.y) / (r * .5)) + max(0., 1. - abs(d.y) / (r * 3.4)) * max(0., 1. - abs(d.x) / (r * .5)); return max(1. - smoothstep(r * .55, r, l), s * .8); }
/** Round stars, one in some cells. */
float stars(vec2 q, float many, float share, float size, float px) {
  vec2 g = q * many, id = floor(g), o = fract(g) - .5; float one = hash2(id + 7.); if (one > share) return 0.;
  o -= (vec2(hash2(id + 1.3), hash2(id + 4.9)) - .5) * .7; float r = size * (.5 + hash2(id + 2.2)), w = max(r, px * many * .8); return (1. - smoothstep(w * .35, w, length(o))) * (r / w) * (.55 + .45 * sin(uTime * (1. + 2. * one / share) + one * 90.));
}
varying vec3 vP;
void main() {
  vec3 d = normalize(vP); float flat_ = max(length(d.xz), .05), h = d.y / flat_, a = atan(d.x, -d.z), up = clamp(h, 0., 2.); vec2 q = vec2(a, h); float px = fwidth(h) + 1e-4;
  // Night blue above, plum below, and the warm strip of light behind the city.
  vec3 c = mix(vec3(.016, .035, .119), vec3(.004, .014, .064), smoothstep(.02, .36, h)); c = mix(c, vec3(.012, .014, .075), smoothstep(.4, 1.5, h));
  c += vec3(.045, .29, .59) * exp(-max(h, 0.) * 17.) * .42 + vec3(.04, .22, .55) * exp(-max(h, 0.) * 7.) * .16;
  // The Milky Way leans across the hall. It turns with the projector, very slowly.
  vec2 m = vec2(a + uTime * .004, h); float slope = .20 + .16 * sin(a * 1. + .6), band = (h - slope) / .17; vec2 w = vec2(cos(m.x), sin(m.x)) * 3.4;
  #ifndef PLAIN
  float n = cloud2(w * 1.7 + vec2(h * 5., h * 3.)), dust = cloud2(w * 3.1 + vec2(4. - h * 9., h * 6.));
  #else
  float n = soft2(w * 1.7 + vec2(h * 5., h * 3.)) * .7 + .15, dust = soft2(w * 5.1 + vec2(4. - h * 9., h * 6.));
  #endif
  float milk = exp(-band * band) * smoothstep(.22, .72, n + .16); c += mix(vec3(.04, .13, .58), vec3(.50, .22, .70), smoothstep(.45, .8, n)) * milk * (.10 + .52 * smoothstep(.44, .78, n)) * mix(1., .35, smoothstep(.5, .68, dust) * exp(-band * band * 3.));
  vec2 s = vec2(m.x * 1., h * 1.06); float over = smoothstep(.02, .10, h); c += vec3(.92, .95, 1.15) * stars(s, 26., .42, .11, px) * 1.5 * over + vec3(1.2, 1.02, .72) * stars(s + 3.3, 11., .28, .08, px) * 2.4 * over;
  #ifndef PLAIN
  c += vec3(.62, .72, 1.1) * stars(s + 9.1, 58., .5, .16, px) * (.35 + milk * 1.6) * over;
  #endif
  // The constellations.
  float l = 9., k = 0.;
  ${re}
  ${ie}
  c += vec3(.38, .86, .92) * (1. - smoothstep(.0012, .0030 + px, l)) * .62 + vec3(.24, .62, .80) * exp(-l * 90.) * .16 + vec3(1.15, 1.25, 1.1) * k * 1.7;
  // The city: small dark houses with lit windows.
  float u = a * 25.465, id = floor(u), x = fract(u), r1 = hash2(vec2(id, 3.)), r2 = hash2(vec2(id, 8.)), tall = .030 + .052 * r1 * r1 + .012 * sin(a * 3.), roof = r2 < .45 ? tall + .020 * (1. - abs(x - .5) * 2.) : r2 < .56 ? tall + .030 * sqrt(max(0., 1. - pow(abs(x - .5) * 2.2, 2.))) : r2 > .93 ? tall + .05 * step(abs(x - .5), .05) : tall;
  float city = 1. - smoothstep(roof - px, roof + px, h); vec2 win = vec2(x * 4., h * 118.), wi = floor(win), wf = abs(fract(win) - .5); float lit = step(.60, hash2(wi + id * 7.)) * step(wf.x, .24) * step(wf.y, .28) * step(h, tall - .006) * step(.0, h);
  c = mix(c, mix(vec3(.006, .009, .036), vec3(.039,.015,.104),1.-smoothstep(-.09,.04,h)) + vec3(.54, .22, .06) * lit * (.8 + .2 * sin(uTime * .7 + id)), city);
  // Ribs of the dome.
  float rib = abs(fract(a * 3.8197) - .5); c *= 1. - .38 * smoothstep(.47, .5, rib) * smoothstep(.1, .3, h);
  // The beveled meridians disappear into the very top of the dome.
  vec3 gap = abs(vec3(.456,.465,.473)-rib);
  c += vec3(.043,.09,.18)/(1.+gap*gap*18750.)*smoothstep(.03,.22,h)*(1.-smoothstep(.32,.79,h));
  gl_FragColor = vec4(shadeGrade(c), 1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;function oe(e){let t=new c(120,24,14),n=new _({name:`star dome`,side:1,depthWrite:!1,defines:e===`low`?{PLAIN:1}:{},uniforms:{...i},vertexShader:`varying vec3 vP; void main() { vP = position; vec4 p = projectionMatrix * vec4(mat3(viewMatrix) * position, 1.); gl_Position = p.xyww; }`,fragmentShader:ae}),r=new a(t,n);return r.name=`sky`,r.frustumCulled=!1,r.renderOrder=-1,{mesh:r,dispose(){t.dispose(),n.dispose()}}}var R=`
vec3 hallAt(vec3 d) { float h = d.y / max(length(d.xz), .2); vec3 c = mix(vec3(.030, .018, .085), vec3(.05, .07, .30), smoothstep(-.1, .9, h)); c += vec3(1.7, .82, .34) * exp(-pow(abs(h - .10) * 5.5, 2.)); c += vec3(.8, .95, 1.6) * pow(max(dot(d, uKey), 0.), 40.) * 3.; return c * (h < 0. ? mix(.3, 1., exp(h * 4.)) : 1.); }`,z=`
${t}
float h3(vec3 p) { p = fract(p * vec3(.1031, .1030, .0973)); p += dot(p, p.yxz + 33.33); return fract((p.x + p.y) * p.z); }
float n3(vec3 p) { vec3 i = floor(p), f = p - i; f *= f * (3. - 2. * f); return mix(mix(mix(h3(i), h3(i + vec3(1., 0., 0.)), f.x), mix(h3(i + vec3(0., 1., 0.)), h3(i + vec3(1., 1., 0.)), f.x), f.y), mix(mix(h3(i + vec3(0., 0., 1.)), h3(i + vec3(1., 0., 1.)), f.x), mix(h3(i + vec3(0., 1., 1.)), h3(i + 1.), f.x), f.y), f.z); }
vec3 planetAt(vec3 p, float which) {
  if (which < .5) { float y = p.y * 4.2 + (n3(p * 3.) - .5) * .7, s = sin(y * 2.6); vec3 c = mix(vec3(1., .5, .21), vec3(.84, .03, .25), smoothstep(-.1, .1, s)); c = mix(c, vec3(.35, .018, .36), smoothstep(.82, .9, s)); vec2 o = vec2(atan(p.x, p.z) - .5, p.y + .28) / vec2(.42, .17); return mix(c, vec3(.96, .90, .76), 1. - smoothstep(.8, 1., length(o))); }
  if (which < 1.5) { float s = sin(p.y * 9. + 1.) * .5 + .5; return mix(vec3(.87, .265, .025), vec3(1., .86, .26), smoothstep(.4, .6, s)); }
  if (which < 2.5) { float l = n3(p * 2.3 + 4.) * .7 + n3(p * 5.2) * .3, k = smoothstep(.50, .53, l); vec3 c = mix(vec3(.012, .17, .85), vec3(.05, .82, .38), k); c = mix(c, vec3(.55, .86, .95), (1. - k) * smoothstep(.44, .5, l)); float w = n3(p * vec3(3., 7., 3.) + 9.); return mix(c, vec3(.95), max(smoothstep(.66, .72, w), smoothstep(.80, .86, abs(p.y)))); }
  if (which < 3.5) { float s = atan(p.x, p.z) * 2.5465 + p.y * 3.4; float k = abs(fract(s * .5) - .5) * 2.; return mix(vec3(.008, .48, .49), vec3(.80, .97, .86), smoothstep(.45, .55, k)); }
  if (which < 4.5) { vec3 c = vec3(.43, .085, .89); for (int i = 0; i < 7; i++) { float a = float(i) * 2.4, y = 1. - float(i) * .29; vec3 o = vec3(cos(a) * sqrt(max(0., 1. - y * y)), y, sin(a) * sqrt(max(0., 1. - y * y))); float d = distance(p, o), r = .24 + .10 * fract(a * 3.7); c = mix(c, vec3(.42, .24, .66), 1. - smoothstep(r - .03, r, d)); c = mix(c, vec3(.84, .70, .98), smoothstep(r - .02, r + .01, d) * (1. - smoothstep(r + .03, r + .07, d))); } return c; }
  if (which < 5.5) { float a = atan(p.x, p.z) * .9549, y = p.y * 2.6, k = mod(floor(a * 2.) + floor(y), 2.); return mix(vec3(.97, .06, .36), vec3(.98, .93, .86), k); }
  // The gray moon with its craters.
  vec3 c = vec3(.56, .56, .62) * (.86 + .3 * n3(p * 4.)); for (int i = 0; i < 9; i++) { float a = float(i) * 2.4 + 1., y = .92 - float(i) * .23; vec3 o = vec3(cos(a) * sqrt(max(0., 1. - y * y)), y, sin(a) * sqrt(max(0., 1. - y * y))); float d = distance(p, o), r = .16 + .16 * fract(a * 5.3); c = mix(c, vec3(.36, .36, .43), 1. - smoothstep(r - .04, r, d)); c = mix(c, vec3(.80, .80, .84), smoothstep(r - .03, r, d) * (1. - smoothstep(r + .02, r + .06, d))); } return c;
}
// Air beads caught at two depths on either side of the colored core.
// The silhouette of each bubble is dark at the top and bright at its foot.
vec3 bubble(vec2 p, float size, vec3 c) {
  vec2 f = p / size;
  float d = length(f);
  vec3 reflected = vec3(.018,.04,.15)+vec3(.46,.93,1.31)*smoothstep(-.4,.8,-f.y);
  float bead = 1.-smoothstep(.06,.34,length(f-vec2(-.31,.27)));
  return mix(c,reflected,(1.-smoothstep(.81,1.12,d))*smoothstep(.27,.68,d)) + vec3(1.4)*bead;
}
vec3 paperweight(vec3 p, vec3 n, vec3 v, float which) {
  vec2 q = lensXY(n,v);
  float e = clamp(1.-dot(n,v),0.,1.);
  vec3 light = lensLight(n,v,q,e);
  vec3 inner = planetAt(p,which);
  if (which > 5.5) {
    // Frosted moon. A bright scored seam runs between the two halves.
    float seam = 1.-smoothstep(.01,.065,abs(p.y));
    return inner * (.42+.56*max(0.,n.y)) + .43*light + vec3(1.25,1.,.69)*seam;
  }
  float cut = smoothstep(.20,.245,e);
  float shade = smoothstep(-.78,.43,q.y-.5*q.x);
  float back = smoothstep(.26,.74,e);
  vec3 c = mix(inner*(.43+.53*shade),inner*(.12+.78*back)+vec3(.004,.014,.09),cut);
  c += vec3(1.,.76,.21)*(1.-smoothstep(.012,.037,abs(e-.21)))*(.11+.57*max(-q.y,0.));
  c += (inner + vec3(.14,.27,.45))*smoothstep(.21,.8,-q.y+.22*q.x)*(1.-smoothstep(.19,.44,e));
  vec2 o = q + p.xy*.128;
  c = bubble(o-vec2(.48,.12),.151,c);
  c = bubble(o-vec2(.32,.32),.071,c);
  c = bubble(o+vec2(.47,.29),.102,c);
  c += vec3(2.,1.15,.22)*glint((o-vec2(.12,-.26))*.71);
  return c + light;
}
`,se=`
attribute vec2 aMeter, aKind; attribute vec4 aTint; uniform vec4 uSwing[SWINGS]; varying vec3 vW, vN, vP; varying vec2 vM, vKind; varying vec4 vTint;
#ifdef MOVING
attribute vec4 aTurn; uniform float uTurnTime;
#endif
void main() {
  vec3 p = position, n = normal; vP = n;
  if (aKind.x < .5 && aKind.y > .5) { vec4 s = uSwing[int(aKind.y) - 1]; p.y *= 1. - .24 * s.z; p.xz = s.xy + (p.xz - s.xy) * (1. + .16 * s.z * smoothstep(0., s.w, position.y)); }
  #ifdef MOVING
  // aTurn: speed around the hall, speed around itself, and its own middle (distance, height). It lies on the line x 0 before it is turned.
  float b = uTurnTime * aTurn.y; if (aTurn.y != 0.) { vec3 m = vec3(0., aTurn.w, aTurn.z), q = p - m; float c = cos(b), s = sin(b); q.xz = mat2(c, s, -s, c) * q.xz; n.xz = mat2(c, s, -s, c) * n.xz; p = q + m; }
  float a = aTint.a * 6.28318 + uTurnTime * aTurn.x, c = cos(a), s = sin(a); p.xz = mat2(c, s, -s, c) * p.xz; n.xz = mat2(c, s, -s, c) * n.xz;
  #endif
  vW = p; vN = n; vM = aMeter; vTint = aTint; vKind = aKind; gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.); }`,ce=`
#define SHADE_FRAGMENT
${e}
${R}
${z}
uniform sampler2D uGrain; varying vec3 vW, vN, vP; varying vec2 vM, vKind; varying vec4 vTint;
void main() {
  shadeSee(vW);
  vec3 n = normalize(vN), v = normalize(cameraPosition - vW), albedo = vTint.rgb, extra = vec3(0.); if (dot(n, v) < 0.) n = -n; vec4 g = texture2D(uGrain, vM / 1.6); float far = smoothstep(.01, .06, length(fwidth(vM))), gloss = 0., tight = 30., open = vTint.a, edge = 1. - max(dot(n, v), 0.);
  #ifdef MOVING
  open = 1.;
  #endif
  vec3 facet = normalize(cross(dFdx(vW),dFdy(vW)));
  if (vKind.x < .5) { albedo *= .84 + .34 * g.g + .30 * (g.r - .5) * (1. - far); extra = (vTint.rgb * 1.3 + vec3(.06, .05, .12)) * pow(edge, 2.) * (uFillUp * .9 + uKeyColor * .30 * max(dot(n, uKey) + .5, 0.)); }
  else if (vKind.x < 1.5) { vec3 m = normalize(n + (g.rgb - .5) * .06); extra = hallAt(reflect(-v, m)) * vTint.rgb * (.75 + .6 * pow(edge, 4.)); albedo *= .30; gloss = .9; tight = 40.; extra *= .88 + .2 * g.b; }
  else if (vKind.x < 2.5) { float ring = sin((vM.x + g.g * .5) * 26.) * .5 + .5; albedo *= .78 + .34 * ring; extra = hallAt(reflect(-v, n)) * (.05 + .30 * pow(edge, 4.)); gloss = .22; tight = 40.; }
  else if (vKind.x < 3.5) { extra = vTint.rgb * (2.1 + .25 * sin(uTime * (1.3 + vKind.y) + vKind.y * 9.)); albedo *= .2; }
  else if (vKind.x < 4.5) { albedo = vec3(0.); extra = paperweight(normalize(vP),n,v,vKind.y); }
  else if (vKind.x < 5.5) {
    extra = .64*lensLight(n,v,lensXY(n,v),edge) + hallAt(reflect(-v,n))*.22;
    albedo *= .28; gloss = 1.4; tight = 90.;
  } else {
    // Each cut gets two horizon images. One is reflected off the face,
    // one seen through the stone at a shallower angle.
    vec3 m = normalize(.04*n + .96*facet);
    vec3 r = reflect(-v,m), through = refract(-v,m,.665);
    float inside = max(0.,dot(m,v));
    vec3 tint = vTint.rgb;
    float at = r.y+.17*r.x;
    float stripe = 1.-smoothstep(.012,.096,abs(at-.37));
    float rainbow = .5+.5*sin(at*16.+r.z*3.);
    vec3 foil = mix(vec3(.27,.17,.55),vec3(.13,.77,.99),rainbow);
    extra = tint*(.038 + 1.28*pow(max(0.,1.-inside),2.) + .61*abs(r.y));
    extra += mix(tint,vec3(.6,.79,.94),.29)*hallAt(r)*.46;
    extra += foil*(.21+.79*stripe)*smoothstep(.19,1.,abs(r.x));
    extra += vec3(.026,.15,.25)*smoothstep(-.55,.02,through.y);
    if (vKind.y > .5) {
      float optical = max(0.,dot(r,vec3(.406,.909,.083)));
      extra = tint*(.064+.71*abs(through.y)+.37*abs(r.x)+.55*stripe);
      extra += mix(tint,vec3(1.),.21)*(.14+.85*optical)*hallAt(r);
      extra += vec3(.14,.27,.53)*stripe + vec3(.53,.79,1.12)*pow(optical,14.);
      if (vKind.y < 1.5) {
        float inner = min(vM.y,1.-vM.y);
        extra += vec3(.23,.47,.62)*(1.-smoothstep(0.,.105,inner));
        extra *= .45+.61*vM.y;
      }
    }
    else extra += vec3(.31,.67,.84)*(.19+.69*stripe)*(1.-smoothstep(.01,.075,min(vM.y,abs(vM.y-1.))));
    albedo *= .08;
    gloss = .62; tight = 58.;
  }
  vec3 col = albedo * shadeLight(vW, n) * open + extra * mix(.45, 1., open) + gloss * uKeyColor * pow(max(dot(n, normalize(uKey + v)), 0.), tight) * open;
  gl_FragColor = vec4(shadeFinish(col, vW), 1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`,B=(e,t,n=!1)=>new _({defines:{SWINGS:Math.max(1,t.length),...n?{MOVING:1}:{}},name:n?`orrery`:`crown glass and brass`,vertexShader:se,fragmentShader:ce,side:2,uniforms:{...i,uTurnTime:i.uTime,uGrain:{value:e},uSwing:{value:t.length?t.map(e=>new l(e.pos[0],e.pos[2],0,e.h)):[new l]}}}),V=.56,H=6,le=0,ue=1,de=2,et=3,tt=4,nt=`
attribute vec2 aPart; uniform vec4 uPlace[${H}], uMore[${H}], uAxis[${H}]; varying vec3 vW, vN, vP; varying vec4 vKind;
void main() {
  int i = int(aPart.x + .5); float part = aPart.y; vec4 at = uPlace[i], more = uMore[i]; vec3 p = position, n = normalize(position); bool sun = more.x > .5; float show = 1.; vP = n;
  // more: 1 a sun, how far the shell has burst (0 shut, 1 gone, below 0 there is none), its turn, its look.
  if (part > .5 && part < 1.5) vP = p;
  if (part < .5) p *= sun ? 1.02 + .04 * sin(uTime2 * 7. + p.y * 6.) : 1.;
  else if (part < 1.5) { show = !sun && abs(more.w - 1.) < .5 ? 1. : 0.; n = vec3(0., 1., 0.); }
  else if (part < 2.5) { show = sun ? 1. : 0.; float l = length(p); if (l > 1.2) p *= 1. + .10 * sin(uTime2 * 9. + float(i) + p.x * 8. + p.y * 5.); }
  else { show = more.y >= 0. && more.y < 1. ? 1. : 0.; float side = part < 3.5 ? 1. : -1., k = max(more.y, 0.); p *= 1.16 * (1. - .5 * k * k); p.y += side * .025; float a = side * k * 2.4, c = cos(a), s = sin(a); p.xy = mat2(c, s, -s, c) * p.xy; n.xy = mat2(c, s, -s, c) * n.xy; p.x -= side * k * 2.6; p.y += k * 1.9 - k * k * 3.2; }
  float c = cos(more.z), s = sin(more.z); vec3 ax = uAxis[i].xyz;
  if (part < 2.5) { p = p * c + cross(ax, p) * s + ax * dot(ax, p) * (1. - c); n = n * c + cross(ax, n) * s + ax * dot(ax, n) * (1. - c); }
  p.xy = mat2(.95, .31, -.31, .95) * p.xy; n.xy = mat2(.95, .31, -.31, .95) * n.xy;
  vW = at.xyz + p * at.w * show; vN = n; vKind = vec4(part, sun ? 1. : 0., more.w, uAxis[i].w); gl_Position = projectionMatrix * viewMatrix * vec4(vW, 1.);
}`,rt=`
#define SHADE_FRAGMENT
${e}
${R}
${z}
varying vec3 vW, vN, vP; varying vec4 vKind;
void main() {
  vec3 n = normalize(vN), v = normalize(cameraPosition - vW), col; if (dot(n, v) < 0.) n = -n; float edge = 1. - max(dot(n, v), 0.);
  if (vKind.y > .5 && vKind.x < 2.5) {
    // A hot sun: no light falls on it, it is light. Its skin boils.
    float b = n3(vP * 3.2 + vec3(0., uTime * .9, 0.)) * .6 + n3(vP * 7. - vec3(uTime * 1.4, 0., 0.)) * .4; col = mix(vec3(2.6, .55, .04), vec3(3.4, 2.1, .42), smoothstep(.30, .72, b)); if (vKind.x > 1.5) col = mix(vec3(3., 1.3, .16), vec3(2.2, .26, .02), smoothstep(.95, 1.5, length(vP) * 1.2 + edge * .5)); else col += vec3(.9, .35, .05) * edge + lensLight(n,v,lensXY(n,v),edge)*.55;
  } else {
    bool shell = vKind.x > 2.5;
    if (vKind.x > .5 && vKind.x < 1.5) {
      // Preserve radius before rotating the ring. Its two lips and dark
      // division must stay visible while the player kicks it.
      float d = length(vP.xz);
      col = mix(vec3(1.68,.82,.16),vec3(.60,.21,.54),smoothstep(1.43,1.75,d));
      col *= 1.-.76*(1.-smoothstep(.025,.072,abs(d-1.62)));
      col += vec3(.51,1.14,1.35)*smoothstep(1.80,1.87,d);
    } else col = paperweight(normalize(vP),n,v,shell ? 6. : vKind.z);
    col += (shell ? vec3(.5, .55, .7) : vec3(1., .82, .40)) * vKind.w * (.25 + .9 * edge * edge);
  }
  gl_FragColor = vec4(shadeFinish(col, vW), 1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;function it(e,t){let n=()=>Array.from({length:H},()=>new l),r=n(),c=n(),u=n(),d=function(e){let t=[],n=[],r=[],i=(e,i,a,o,s)=>{let c=t.length/3;for(let r=0;r<=o;r++)for(let c=0;c<=a;c++)t.push(...s(c/a,r/o)),n.push(e,i);for(let e=0;e<o;e++)for(let t=0;t<a;t++){let n=c+e*(a+1)+t;r.push(n,n+1,n+a+2,n,n+a+2,n+a+1)}},a=t=>Math.round(t*e),c=(e,t)=>{let n=e*Math.PI*2;return[Math.sin(n)*Math.cos(t),Math.sin(t),Math.cos(n)*Math.cos(t)]};for(let e=0;e<H;e++){i(e,le,a(32),a(20),(e,t)=>c(e,(t-.5)*Math.PI)),i(e,ue,a(36),1,(e,t)=>{let n=e*Math.PI*2,r=1.32+.6*t;return[Math.sin(n)*r,0,Math.cos(n)*r]}),i(e,et,a(24),a(8),(e,t)=>c(e,t*Math.PI/2)),i(e,tt,a(24),a(8),(e,t)=>c(e,-t*Math.PI/2));for(let t=0;t<16;t++){let n=.94-(t+.5)/16*1.88,r=t*2.4,a=Math.sqrt(1-n*n),o=[Math.sin(r)*a,n,Math.cos(r)*a],s=[Math.cos(r),0,-Math.sin(r)],c=[o[1]*s[2]-o[2]*s[1],o[2]*s[0]-o[0]*s[2],o[0]*s[1]-o[1]*s[0]],l=t%2?1.72:1.5;i(e,de,5,1,(e,t)=>{let n=e*Math.PI*2,r=.3*(1-t),i=.9+(l-.9)*t;return[0,1,2].map(e=>o[e]*i+(s[e]*Math.cos(n)+c[e]*Math.sin(n))*r)})}}let l=new s;return l.setAttribute(`position`,new o(new Float32Array(t),3)),l.setAttribute(`aPart`,new o(new Float32Array(n),2)),l.setIndex(r),l}(t),f=new _({name:`little planets`,side:2,vertexShader:`uniform float uTime2;
${nt}`,fragmentShader:rt,uniforms:{...i,uTime2:i.uTime,uPlace:{value:r},uMore:{value:c},uAxis:{value:u}}}),p=new a(d,f);p.name=`little planets`,p.frustumCulled=!1;let m=new Float32Array(H),h=new Float32Array(H).fill(-1),g=Array.from({length:H},()=>[0,0,0]),v=[0,0,0];for(let e of u)e.set(0,1,0,0);return{mesh:p,centers:r,kinds:c,frame(t,n,i,a){let o=n.boss?.id===`blackhole`?n.boss.parts:void 0;for(let i=0;i<H;i++){let s=e.props[i].pos,l=o?.[i],d=l?void 0:n.peppers?.find(t=>t.id===e.props[i].id),f=1,p=T,_=0,y=-1,b=0,x=.35;if(l){v[0]=l.pos[0],v[1]=l.pos[1],v[2]=l.pos[2];let e=l.act===`fly`||l.act===`orbit`||l.act===`out`||l.act===`loose`;if(f=l.act===`none`?0:l.act===`grow`?Math.min(1,.4+l.t*2):1,_=l.kind,e){x=9;let e=1-a;v[0]+=(g[i][0]-v[0])*e*.6,v[2]+=(g[i][2]-v[2])*e*.6}l.act===`orbit`&&(f=Math.min(1,.72+.28*Math.max(0,Math.hypot(v[0]-n.boss.pos[0],v[2]-n.boss.pos[2])-1.2)/2)),l.shell?(h[i]=0,y=0):h[i]>=0&&(h[i]+=t/.55,y=h[i],h[i]>=1&&(h[i]=y=-1)),n.target===-2-i&&(b=.55+.35*Math.sin(n.time*9)),l.act===`rest`&&n.boss.x.pull>.3&&(v[0]+=Math.sin(n.time*23+i)*.02*n.boss.x.pull,v[1]+=Math.abs(Math.sin(n.time*11+i))*.03*n.boss.x.pull)}else if(d)v[0]=d.pos[0],v[1]=d.pos[1],v[2]=d.pos[2],x=11;else{let t=n.props[i]?.left??1;v[0]=s[0],v[1]=p,v[2]=s[2],f=t>=1?1:.18+.7*t,n.prop===e.props[i].id&&(b=.55+.35*Math.sin(n.time*9))}m[i]+=t*x;let S=v[0]-g[i][0],C=v[2]-g[i][2],w=Math.hypot(S,C);w>.03&&w<3&&u[i].set(C/w,0,-S/w,0),u[i].w=b,r[i].set(v[0],v[1],v[2],V*f),c[i].set(_,y,m[i],i),g[i][0]=v[0],g[i][1]=v[1],g[i][2]=v[2],f>0&&Math.hypot(v[0]-s[0],v[2]-s[2])>.8?F([v[0],v[1]-V,v[2]],V*.9):F([s[0],0,s[2]],.62,.8)}},dispose(){d.dispose(),f.dispose()}}}var U=D(`#f3c069`),W=D(`#c98a45`),G=D(`#211439`),at=D(`#391c58`),K=D(`#131f61`),ot=D(`#1fa79f`),q=D(`#241437`),st=D(`#b8ffcf`),ct=D(`#ffc46a`),J=D(`#efe2c4`);D(`#1b1330`);var Y=(e,t,n=0)=>({is:e,dye:t,extra:n}),X=(e,t,n,r=0,i=0,a=0)=>new h().makeRotationY(r).multiply(new h().makeRotationX(i)).multiply(new h().makeRotationZ(a)).setPosition(e,t,n),Z=(e,t)=>e.clone().multiply(t),Q=(e,t,n,r,i,a=0)=>e.surface(n,r,(e,n)=>{let r=e*Math.PI*2,i=(n-.5)*Math.PI,o=Math.cos(i);return{p:[Math.sin(r)*o*t,a+Math.sin(i)*t,Math.cos(r)*o*t],m:[e*t*6,n*t*3]}},i,[0,a,0]),$=(e,t,n,r,i,a=1)=>e.surface(r,6,(e,r)=>{let i=e*Math.PI*2,o=r*Math.PI*2,s=t+Math.cos(o)*n;return{p:[Math.sin(i)*s,Math.sin(o)*n*a,Math.cos(i)*s],m:[i*t,o*n]}},i,[0,0,0],!0);function lt(e,t,n){e.surface(20,4,(e,n)=>{let r=e*Math.PI*2,i=t*(.72+.28*Math.cos(r*5)),a=(n-.5)*Math.PI;return{p:[Math.sin(r)*i*Math.cos(a),Math.cos(r)*i*Math.cos(a),Math.sin(a)*t*.24],m:[0,0]}},n,[0,0,0])}var ut=e=>e.solids.filter(e=>e.bouncy);function dt(e,t){let n=e=>Math.max(5,Math.round(e*t)),r=new O,i=ut(e),a=0;for(let t of e.solids){let[e,,o]=t.pos,s=X(e,0,o,-t.turn);if(a++,t.look===`scope`){for(let e=0;e<3;e++){let t=e/3*Math.PI*2+.5,i=[Math.sin(t)*1.2,0,Math.cos(t)*1.2];r.place(s).tube([i,[Math.sin(t)*.72,1.05,Math.cos(t)*.72],[Math.sin(t)*.2,2.2,Math.cos(t)*.2]],e=>.13-.03*e,n(8),Y(2,q)),r.place(Z(s,X(...i))),Q(r,.17,n(8),n(5),Y(1,U),.12)}r.place(s).lathe([[.02,2],[.3,2.05],[.34,2.25],[.2,2.45],[.24,2.75],[.02,2.8]],n(14),Y(1,U));let e=Z(s,X(0,3,0,0,-Math.PI/2+.62));r.place(e,!1).lathe([[.02,-1.62],[.17,-1.6],[.19,-1.3],[.13,-1.26],[.15,-.9],[.27,-.86],[.29,-.76],[.27,-.66],[.29,.5],[.38,.54],[.4,.66],[.38,.76],[.4,1.62],[.5,1.66],[.52,1.82],[.46,1.86]],n(18),e=>e===7||e===11?Y(0,K):Y(1,e%4==1?W:U)).lathe([[.45,1.8],[.3,1.86],[.02,1.9]],n(16),Y(5,D(`#7fb6ff`))),r.place(Z(e,X(.36,-.3,0)),!1).lathe([[.02,-.7],[.08,-.68],[.07,.3],[.11,.6],[.02,.62]],n(8),Y(1,W))}else if(t.look===`globe`){r.place(s).lathe([[1,0],[1.02,.1],[.86,.18],[.3,.3],[.2,.5],[.3,.62],[.16,.7]],n(20),e=>Y(e<2?2:1,e<2?q:U)),r.place(Z(s,X(0,1.72,0,.6,0,.41)),!1),Q(r,.98,n(22),n(13),Y(4,J,a%2?3:0)),$(r,1.04,.045,n(30),Y(1,U)),r.place(Z(s,X(0,1.72,0,.6,Math.PI/2,0)),!1),$(r,1.13,.075,n(32),Y(1,W),.7),r.place(Z(s,X(0,1.72,0,.3)),!1),$(r,1.32,.1,n(34),Y(1,U),.4);for(let e of[0,1,2,3]){let t=e*Math.PI/2+.3;r.place(s).tube([[Math.sin(t)*.85,.12,Math.cos(t)*.85],[Math.sin(t)*1.28,.8,Math.cos(t)*1.28],[Math.sin(t)*1.32,1.68,Math.cos(t)*1.32]],.075,n(6),Y(1,W))}}else if(t.shape.kind===`box`){let{w:e,d:i}=t.shape;r.place(Z(s,X(0,.5,0))).block(e,.55,i,.2,Y(0,G)),r.place(Z(s,X(0,.86,0))).block(e*.98,.34,i*.96,.15,Y(0,G.map(e=>e*1.25)));for(let t of[-1,1]){r.place(Z(s,X(t*e*.5,.86,0,0,Math.PI/2))).lathe([[.02,-i*.48],[.24,-i*.47],[.27,0],[.24,i*.47],[.02,i*.48]],n(12),Y(0,at));for(let a of[-1,1])r.place(Z(s,X(t*e*.42,0,a*i*.36))).lathe([[.07,0],[.12,.1],[.06,.2],[.1,.3]],n(8),Y(1,U))}for(let t=0;t<5;t++)r.place(Z(s,X((t-2)*e*.19,1.03,0))),Q(r,.055,6,4,Y(1,U))}else{let e=t.shape.r,a=i.indexOf(t)+1,o=Y(0,ot,a);r.place(s).lathe([[e*.86,0],[e*.95,.06],[e*.95,.2],[e*.84,.26]],n(28),Y(1,U)).lathe([[e*.84,.24],[e*.98,.5],[e*.84,.74],[+e,1],[e*.86,1.24],[e*1.02,1.44],[e*.95,1.64],[e*.6,1.76],[0,1.8]],n(30),e=>e===1||e===3?Y(0,ot.map(e=>e*.62),a):o),r.place(Z(s,X(0,1.8,0))),en(r,a)}}for(let t of e.props){r.place(X(t.pos[0],0,t.pos[2])).lathe([[.58,0],[.57,.07],[.45,.13],[.15,.16],[.1,.27],[.16,.41],[.43,.49],[.5,.57],[.46,.57],[.02,.4]],n(20),e=>e===1||e===4||e===6?Y(6,D(`#70eaff`)):Y(1,U));for(let e=0;e<8;e++){let n=e*Math.PI/4;r.place(X(t.pos[0]+.45*Math.sin(n),.53,t.pos[2]+.45*Math.cos(n),n),!1),r.lathe([[.13,0],[.07,.1],[.01,.18]],5,Y(1,U))}}return r.done()}function en(e,t){e.surface(20,1,(e,t)=>{let n=e*Math.PI*2,r=(.42+.2*Math.cos(n*5))*t;return{p:[Math.sin(n)*r,.03-t*.035,Math.cos(n)*r],m:[n,t]}},Y(0,D(`#ffe9a8`),t),[0,-1,0])}function tn(e){let t=t=>Math.max(5,Math.round(t*e)),n=new O,r=e<.8,i=7,a=()=>(i=i*16807%0x7fffffff)/0x7fffffff;n.place(X(0,.62,0),!1),$(n,22.75,.09,r?80:120,Y(1,U));for(let e=0;e<40;e++){let r=(e+.5)/40*Math.PI*2;Math.abs(r-Math.PI)<.24||(n.place(X(Math.sin(r)*22.75,0,Math.cos(r)*22.75)).lathe([[.15,0],[.16,.05],[.06,.1],[.06,.56],[.13,.62],[.06,.74]],6,Y(1,W)),e%2&&(n.place(X(Math.sin(r)*22.75,.86,Math.cos(r)*22.75),!1),Q(n,.15,t(8),t(5),Y(3,ct,e%5*.3))))}for(let[e,t,i]of[[A+.75,.25,64]]){n.place(X(0,0,0),!1).surface(96,2,(n,r)=>{let i=n*Math.PI*2,a=r<.5?e-1.12:e+1.4;return{p:[Math.sin(i)*a,r<.25?0:t,Math.cos(i)*a],m:[i*e,r]}},Y(2,q.map(e=>e*.7)),[0,-9,0]);for(let o=0;o<i;o++){let s=(o+.5)/i*Math.PI*2;if(Math.abs(s-Math.PI)<.21)continue;let c=X(Math.sin(s)*e,t,Math.cos(s)*e,s+Math.PI),l=Y(0,(o%9==4?K:o%2?at:G).map(e=>e*(.88+a()*.28))),u=Z(c,X(0,1.02,-.42,0,-.14));if(n.place(u,!1).surface(r?6:10,r?4:7,(e,t)=>{let n=(e-.5)*Math.PI,r=(t-.5)*2,i=Math.sign(Math.sin(n))*Math.abs(Math.sin(n))**.55,a=.74*(1-.1*Math.max(0,r)),o=Math.sign(r)*Math.abs(r)**.75;return{p:[i*a,o*.88,Math.cos(n)**.55*.27*Math.max(0,1-Math.abs(r)**5)**.5],m:[i*a,o]}},l,[0,0,-.4]),r){let e=[[.59,-.32],[.59,.44],[.5,.58],[.25,.6]],t=[[-.085,.5],[-.085,.72],[.085,.72],[.085,.5]],r=(e,t)=>{let n=Math.max(0,Math.min(2,Math.floor(t*3))),r=t*3-n;return[0,1].map(t=>e[n][t]+(e[n+1][t]-e[n][t])*r)};n.place(c,!1).surface(1,3,(t,n)=>{let[i,a]=r(e,n);return{p:[(t-.5)*1.36,i,a],m:[t,n]}},l,[0,0,-.3]).surface(3,1,(e,n)=>{let[i,a]=r(t,e);return{p:[.86+i,a,-.44+n*.98],m:[e,n]}},Y(2,q),[.86,0,0])}else{n.place(Z(c,X(0,.42,.14)),!1).block(1.36,.34,.92,.13,l);for(let e of[1])n.place(Z(c,X(e*.86,.66,.05)),!1).block(.17,.13,.98,.05,Y(2,q)),r||(n.place(Z(c,X(e*.86,.34,.1)),!1).block(.12,.6,.5,.04,Y(1,W)),n.place(Z(c,X(e*.86,.66,.55)),!1),Q(n,.1,6,4,Y(1,U)))}}}{let e=Math.PI/18,t=j*Math.sin(e),i=j*Math.cos(e),a=[`#1753b8`,`#8234e8`,`#0a9b9b`,`#c72c74`,`#2c58c9`,`#1dbba9`].map(D),o=Y(1,U),s=Y(1,D(`#ffe8b4`)),c=Y(3,D(`#91deff`).map(e=>e*.38)),l=r?14:28;n.place(X(0,0,0),!1).lathe([[j,0],[j,1.7],[j-.35,1.96],[j-.3,2.04],[j,2.16]],90,e=>e===0?Y(2,q):e===2?c:o);for(let u=0;u<18;u++){let d=u*e*2,f=X(Math.sin(d)*i,0,Math.cos(d)*i,d+Math.PI),p=Z(f,X(t,0,0)),m=Y(6,a[u%a.length],1),h=u%2?10.1:8.6,g=(e,n,r)=>{let i=Math.PI*e;return[(t+n)*Math.cos(i),2.09+(h-2+n)*Math.sin(i),r]};n.place(f,!1);let _=[[-.73,0],[-.54,.35],[-.27,.47],[-.06,.2],[.025,0]];for(let e=0;e<4;e++){let[t,r]=_[e],[i,a]=_[e+1];n.surface(l,1,(e,n)=>({p:g(e,t+(i-t)*n,r+(a-r)*n),m:[e*16,n]}),m,[0,0,0],!0)}for(let[e,t,r]of[[-.73,.01,.082],[-.27,.47,.043],[.025,0,.11]])n.tube(Array.from({length:l+1},(n,r)=>g(r/l,e,t)),r,5,o);if(n.place(p,!1),n.lathe([[.64,1.84],[.82,2.18],[.56,2.54],[.33,2.72],[.38,4.18],[.48,4.36],[.24,4.55]],8,e=>e===1||e===3?m:o),n.lathe([[.12,4.06],[.84,5.36],[.68,6.72],[.01,9.52]],6,Y(6,a[(u+2)%a.length],2)),n.place(Z(p,X(0,5.36,0)),!1),$(n,.84,.058,12,s),u%2==1){let e=h-.29;n.place(f,!1).tube([[0,e,.47],[0,e-1.27,.47]],.05,5,s),n.place(Z(f,X(0,e-2.33,.47,0,Math.PI*.5)),!1),$(n,1.12,.093,r?18:32,o),$(n,.98,.027,r?18:32,c),n.lathe([[1.05,0],[.92,.18],[.62,.32],[.25,.41],[.001,.43]],r?18:32,Y(5,a[(u+1)%a.length])),n.place(Z(f,X(0,e-2.33,.96)),!1),lt(n,.63,s)}}}for(let[e,i,a,o]of[[-17.5,-29,1.25,.55],[22,30,.95,3.7]]){let s=X(e,0,i,o).multiply(new h().makeScale(a,a,a)),c=Z(s,X(0,6.6,0,0,0,.62));n.place(s,!1).lathe([[2.6,0],[2.6,.5],[2,.8],[1.2,1.2],[1,2.6],[1.3,3],[.02,3.1]],t(24),e=>Y(e<2?2:1,e<2?q:e===3?W:U));for(let e of[-1,1])n.tube([[0,2.9,e*.4],[0,3.6,e*1.7],[0,5.2,e*2],[0,6.6,e*1.75]],.27,t(8),Y(1,W));for(let e of[-1,1]){n.place(Z(c,X(0,e*2.35,0)),!1),Q(n,1.55,t(22),t(13),Y(4,J,e>0?0:4)),$(n,1.58,.13,t(26),Y(1,U));for(let t=0;t<16;t++){let i=.82-(t+.5)/16*1.64,a=t*2.4,o=Math.sqrt(1-i*i),s=[Math.sin(a)*o*1.55,i*1.55,Math.cos(a)*o*1.55];n.place(Z(c,X(s[0],e*2.35+s[1],s[2])),!1),Q(n,.24,r?5:7,r?3:5,Y(1,W)),n.place(Z(c,X(s[0]*1.09,e*2.35+s[1]*1.09,s[2]*1.09)),!1),Q(n,.17,r?5:7,r?3:4,Y(3,D(t%3?`#bfe6ff`:`#ffe2a0`),t%4*.4))}}n.place(c,!1).lathe([[.55,-1.1],[.75,-.5],[1.15,-.2],[1.15,.2],[.75,.5],[.55,1.1]],t(18),e=>Y(1,e===2?W:U));for(let e=0;e<6;e++){let t=e/6*Math.PI*2;n.tube([[Math.sin(t)*1.25,-1.6,Math.cos(t)*1.25],[Math.sin(t)*.85,0,Math.cos(t)*.85],[Math.sin(t)*1.25,1.6,Math.cos(t)*1.25]],.08,5,Y(1,U))}}{let e=X(18,0,-28,-.75),r=Z(e,X(0,6.2,0,0,-Math.PI/2+.5));n.place(e,!1).lathe([[2.8,0],[2.8,.6],[1.3,1],[.8,3.4],[1.1,4.4],[.5,5.4]],t(20),e=>Y(e<2?2:1,e<2?q:U)),n.place(r,!1).lathe([[.02,-5],[.5,-4.95],[.55,-4],[.8,-3.8],[.8,-3.4],[1,-3.3],[1.05,0],[1.25,.1],[1.25,.6],[1.15,.7],[1.3,4.4],[1.6,4.5],[1.62,5.1],[1.4,5.1]],t(26),e=>Y(e===6||e===9?0:1,e===6||e===9?K:e%3?U:W)),n.lathe([[1.42,5],[.8,5.2],[.02,5.28]],t(20),Y(5,D(`#7fb6ff`)))}for(let e=0;e<(r?26:44);e++){let t=e*2.39996+.3,i=25+a()*9,o=5.2+a()*6.5,s=.34+a()*.4,c=Math.sin(t)*i,l=Math.cos(t)*i;n.place(X(c,o,l,t+Math.PI+(a()-.5)*.8,0,(a()-.5)*.5),!1),lt(n,s,Y(3,(e%4?st:D(`#fff0b0`)).map(e=>e*.55),.2+e%5*.4)),r||n.place(X(c,o+s*.9,l),!1).tube([[0,0,0],[0,7,0]],.01,3,Y(2,D(`#3a3560`)))}return n.done()}var nn=[{r:33,y:10.9,size:3.1,look:0,at:.392,go:.01,spin:.1,ring:!1},{r:34,y:11.3,size:2.3,look:1,at:.571,go:.01,spin:.16,ring:!0},{r:32,y:6.2,size:1.7,look:2,at:.7,go:.01,spin:.22,ring:!1},{r:33,y:7,size:2.1,look:5,at:.87,go:.01,spin:.14,ring:!1},{r:34,y:7.4,size:2.7,look:3,at:.04,go:.01,spin:.12,ring:!1},{r:32,y:6.4,size:1.8,look:4,at:.2,go:.01,spin:.2,ring:!0}];function rn(e){let t=t=>Math.max(6,Math.round(t*e)),n=new O,r=[],i=[],a=0,s=(e,t,o,s,c)=>{let l=an(n);for(let n=a;n<l;n++)r.push(t,o,s,c),i.push(e);a=l};for(let e of nn)n.place(X(0,e.y,e.r,0,0,.2),!1),Q(n,e.size,t(34),t(20),Y(4,J,e.look)),s(e.at,e.go,e.spin,e.r,e.y),e.ring&&n.place(X(0,e.y,e.r,0,.32,.2),!1).surface(t(52),3,(t,n)=>{let r=t*Math.PI*2,i=e.size*(1.32+.75*n);return{p:[Math.sin(r)*i,0,Math.cos(r)*i],m:[r*i,n]}},Y(3,D(`#c08a5c`).map(e=>e*.34)),[0,-1,0],!0),n.place(X(0,0,e.r),!1).tube([[0,.4,1.5],[0,2.4,1.6],[0,e.y-e.size-1,.9],[0,e.y-e.size-.1,.05]],.16,6,Y(1,U)).lathe([[.5,e.y-e.size-.12],[.6,e.y-e.size+.12],[.3,e.y-e.size+.2]],t(12),Y(1,U)),n.place(X(0,.6,e.r+1.5),!1),Q(n,.7,t(12),t(7),Y(1,W)),s(e.at,e.go,0,e.r,e.y);let c=n.done(),l=c.getAttribute(`aTint`);for(let e=0;e<i.length;e++)l.setW(e,i[e]);return c.setAttribute(`aTurn`,new o(new Float32Array(r),4)),c}var an=e=>e.p.length/3,on=async({tier:e,spec:t,rest:n})=>{let r=new d,o=[],s=e=>(o.push(e),e),c=()=>{for(let e of o)e.dispose()},l=e===`low`,u=e===`high`?8:l?2:4,p=l?.62:1,m=f(e);m.catch(()=>{});try{let o=s(b(`paper grain`,()=>S(u))).value;await n(.25);let d=s(te(ee[e].picture,t));d.anisotropy=u,await n(.55);let f=s(B(o,ut(t))),h=s(B(o,[],!0)),g=C(f),_=new a(s(dt(t,p)),f);await n(.65);let w=new a(s(tn(p)),f),T=new a(s(rn(l?.5:1)),h);_.name=`things`,w.name=`room`,T.name=`great planets`,T.frustumCulled=!1,y(w),await n(.8);let F=s(it(t,l?.55:1)),D=s(ne(d,F)),O=s(oe(e)),A=await m,j=s(v(A,t,.34)),{pos:M,turn:N,w:P,d:E,h:I}=t.jail,L=x([{id:`jail`,look:`jail`,pos:M,turn:N,h:I,shape:{kind:`box`,w:P,d:E}}],()=>.9);return r.add(O.mesh,D.mesh,_,w,T,F.mesh,j.root),{root:r,bytes:A.bytes,glow:.2,opens:!0,jailOpens:!0,light(){i.uKey.value.set(...k),i.uKeyColor.value.setRGB(.98,.98,1.22),i.uFillUp.value.setRGB(.36,.38,.72),i.uFillDown.value.setRGB(.24,.17,.36),i.uFront.value.setRGB(.4,.36,.42),i.uRimColor.value.setRGB(1.15,.72,.52),i.uHazeColor.value.setRGB(.023,.043,.15),i.uHazeKey.value.setRGB(.07,.16,.29),i.uHaze.value.set(.004,29,.19),i.uSkyLow.value.setRGB(.62,.34,.36),i.uSkyHigh.value.setRGB(.09,.1,.38),i.uShadeTint.value.setRGB(.98,.97,1.08),i.uLightTint.value.setRGB(1.04,1,.97),i.uGrade.value.set(1.12,1.05,.34,1),i.uShadeInk.value.set(.01,.008,.05,0)},frame(e,t,n,r,i,a){L.frame(e,a),j.hideJail(L.gone[0]),j.frame(e,t,n,i),g(e,n),F.frame(e,t,n,r),D.reflect(t.boss)},setTier(){},dispose:c}}catch(e){throw await m.catch(()=>{}),c(),e}};export{on as createWorld};