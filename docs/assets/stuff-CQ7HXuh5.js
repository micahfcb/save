import{B as e,R as t,Xt as n,Yt as r,Z as i,gt as a,it as o,mt as s,pt as c,xt as l,zt as u}from"./scene-0nP_afjM.js";var d={color:[.2,.62,1.15],weight:1,size:.09,glow:.35},f={color:[.95,1.15,1.3],weight:1,size:.08,glow:.3},p={color:[.95,.8,.52],weight:1.3,size:.17,glow:.08},m={color:[2.2,.95,.18],weight:.35,size:.07,glow:1},h={color:[.72,.78,.92],weight:-.14,size:.2,glow:.25},g=11;function _(n,d){let f=new Float32Array(n*3),p=new Float32Array(n*3),m=new Float32Array(n),h=new Float32Array(n),_=new l,v=new r,y=new r(0,1,0),b=new r,x=new r,S=new r,C=new i,w=0,T=9,E=()=>(T=T*16807%0x7fffffff)/0x7fffffff,D=new c(1,+!d),O=new s(new Float32Array(n*4),4);O.setUsage(o),D.setAttribute(`aTone`,O);let k=new u({name:`drops`,uniforms:{...e},vertexShader:`attribute vec4 aTone; varying vec3 vW, vN; varying vec4 vT; void main() { vec4 w = instanceMatrix * vec4(position, 1.); vW = w.xyz; vN = mat3(instanceMatrix) * normal; vT = aTone; gl_Position = projectionMatrix * viewMatrix * w; }`,fragmentShader:`#define SHADE_FRAGMENT
${t}
varying vec3 vW, vN; varying vec4 vT; void main() { vec3 n = normalize(vN), v = normalize(cameraPosition - vW); float e = pow(1. - max(dot(n, v), 0.), 2.); vec3 c = vT.rgb * mix(shadeLight(vW, n), vec3(1.), vT.a) + e * .35 * (vT.rgb + .2) + pow(max(dot(n, normalize(uKey + v)), 0.), 30.) * .7 * (1. - vT.a); gl_FragColor = vec4(shadeFinish(c, vW), 1.);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }`}),A=new a(D,k,n);A.name=`drops`,A.frustumCulled=!1,A.instanceMatrix.setUsage(o);function j(e,t,r,i,a,o,s){let c=w;w=(w+1)%n,f.set([e,t,r],c*3),p.set([i,a,o],c*3),m[c]=s.size*(.6+E()*.8),h[c]=s.weight;let l=.85+E()*.3;C.setRGB(s.color[0]*l,s.color[1]*l,s.color[2]*l),O.setXYZW(c,C.r,C.g,C.b,s.glow),O.needsUpdate=!0}return{mesh:A,fly:j,roll:E,burst(e,t,r,i){for(let a=0;a<Math.min(t,n);a++){let t=E()*6.283,n=(.2+E()*.8)*r*.7;j(e[0]+Math.sin(t)*.2,Math.max(.1,e[1]),e[2]+Math.cos(t)*.2,Math.sin(t)*n,(.45+E()*.6)*r,Math.cos(t)*n,i)}},frame(e){for(let t=0;t<n;t++){let n=t*3,r=h[t]<0;if(m[t]>0){if(p[n+1]-=g*h[t]*e,r){let r=Math.exp(-e*3);p[n]*=r,p[n+2]*=r,p[n+1]=Math.min(1.5,p[n+1]),m[t]-=e*.17}else h[t]<.5&&(m[t]-=e*.08);for(let t=0;t<3;t++)f[n+t]+=p[n+t]*e;f[n+1]<.04&&(f[n+1]=.04,p[n+1]<-2.5?(p[n+1]*=-.22,p[n]*=.5,p[n+2]*=.5,m[t]*=.7):(p[n]=p[n+1]=p[n+2]=0,m[t]=Math.max(0,m[t]-e*.25)))}b.set(p[n],p[n+1],p[n+2]);let i=b.length(),a=Math.max(1e-4,m[t]);i>.1?b.divideScalar(i):b.copy(y),x.crossVectors(y,b),x.lengthSq()<1e-4&&x.set(1,0,0),x.normalize(),S.crossVectors(b,x),_.makeBasis(x,b,S).scale(v.set(a,r?a:i>.1?a*(1+Math.min(8,i)*.13):a*.35,a)).setPosition(f[n],f[n+1],f[n+2]),A.setMatrixAt(t,_)}A.instanceMatrix.needsUpdate=!0},reset(){m.fill(0)},dispose(){D.dispose(),k.dispose(),A.dispose()}}}var v=Math.hypot(-.62,.6,-.42),y=[-.62/v,.6/v,-.42/v],b={r:31,high:15.5},x=`
float hallHash(vec2 p) { vec3 q = fract(p.xyx * vec3(.1031, .1030, .0973)); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
float hallNoise(vec2 p) { vec2 i = floor(p), f = p - i; f *= f * (3. - 2. * f); return mix(mix(hallHash(i), hallHash(i + vec2(1., 0.)), f.x), mix(hallHash(i + vec2(0., 1.)), hallHash(i + 1.), f.x), f.y); }
/** Which wall lies in this direction (x), and how far beside its middle in meters (y). Odd walls are doors. */
vec2 bayAt(vec2 p) { float a = atan(p.x, -p.y) / .62831853, k = floor(a + .5); return vec2(mod(k + 10., 10.), (a - k) * .62831853 * ${b.r.toFixed(1)}); }
/** Below 0 inside the opening of a door, in meters. */
float archAt(float u, float y) { return y < ${6.6.toFixed(1)} ? abs(u) - ${5.4.toFixed(1)} : length(vec2(u, y - ${6.6.toFixed(1)})) - ${5.4.toFixed(1)}; }
/** The evening outside: apricot below, rose, and violet above, with the sun in it. */
vec3 duskAt(vec3 d) {
  float h = max(d.y, 0.); vec3 c = mix(vec3(1.50, .70, .30), vec3(1.05, .38, .42), smoothstep(.0, .22, h)); c = mix(c, vec3(.30, .20, .55), smoothstep(.16, .62, h));
  vec2 s = normalize(uKey.xz), f = d.xz / max(length(d.xz), .01); float near = max(dot(s, f), 0.); c *= .62 + .75 * near * near; c += vec3(1.2, .62, .22) * exp(-(1. - near) * 26. - abs(h - .16) * 9.); return c;
}
/** What a mirror at p sees in direction d: doors, dark walls, lamps under the ceiling. Soft and without small things. */
vec3 hallAt(vec3 p, vec3 d) {
  vec2 q = p.xz; float b = dot(q, d.xz), dd = max(dot(d.xz, d.xz), 1e-3), k = (-b + sqrt(max(b * b - dd * (dot(q, q) - ${(b.r*b.r).toFixed(1)}), 0.))) / dd, y = p.y + d.y * k;
  vec2 bay = bayAt(q + d.xz * k); float open = mod(bay.x, 2.) > .5 ? 1. - smoothstep(-.5, .5, archAt(bay.y, max(y, 0.))) : 0.;
  vec3 wall = mix(vec3(.34, .15, .12), vec3(.12, .07, .10), smoothstep(0., 11., y)); wall = mix(wall, vec3(.62, .52, .46), .5 * smoothstep(8.6, 9.2, abs(bay.y))); vec3 c = mix(wall, duskAt(normalize(vec3(d.x, max(d.y, 0.) * .8, d.z))), open);
  if (y > ${b.high.toFixed(1)}) { vec2 f = p.xz + d.xz * (${b.high.toFixed(1)} - p.y) / max(d.y, .02), g = mod(f, 9.) - 4.5; c = vec3(.10, .07, .09) + vec3(1.6, 1.15, .70) * (1. - smoothstep(.9, 1.7, length(g))); }
  return y < 0. ? vec3(.16, .15, .17) : c;
}`,S=`
vec3 lacquer(vec3 c, vec3 w, vec3 n, vec3 v) {
  float face = max(dot(n, v), 0.), edge = pow(1. - face, 4.); vec3 to = reflect(-v, n);
  return c * (shadeLight(w, n) * .92 + .06) + hallAt(w, to) * (.055 + .50 * edge) + uKeyColor * pow(max(dot(n, normalize(uKey + v)), 0.), 90.) * .9;
}
vec3 metal(vec3 c, vec3 w, vec3 n, vec3 v) {
  float edge = pow(1. - max(dot(n, v), 0.), 4.); vec3 to = reflect(-v, n), seen = hallAt(w, to); seen = mix(seen, vec3(.95, .92, .90), .10 + .25 * smoothstep(.0, .9, to.y));
  return c * (seen * 1.05 + shadeLight(w, n) * .20) + edge * .25 * seen + uKeyColor * pow(max(dot(n, normalize(uKey + v)), 0.), 60.) * .8;
}`,C=`
attribute vec2 aMeter, aKind; uniform vec4 uSwing[SWINGS]; attribute vec4 aTint; varying vec3 vW, vN; varying vec2 vM, vKind; varying vec4 vTint;
void main() {
  vW = position;
  // uSwing: see createSwing in ../mosaic/stuff.ts. A coil gets flat and wide.
  if (aKind.x > 8.5 && aKind.x < 9.5 && aKind.y > .5) { vec4 s = uSwing[int(aKind.y) - 1]; vW.y *= 1. - .26 * s.z; vW.xz = s.xy + (vW.xz - s.xy) * (1. + .16 * s.z); }
  vN = normal; vM = aMeter; vTint = aTint; vKind = aKind; gl_Position = projectionMatrix * viewMatrix * vec4(vW, 1.); }`,w=`
#define SHADE_FRAGMENT
${t}
${x}
${S}
varying vec3 vW, vN; varying vec2 vM, vKind; varying vec4 vTint;
void main() {
  shadeSee(vW); vec3 n = normalize(vN), v = normalize(cameraPosition - vW), c = vTint.rgb; if (dot(n, v) < 0.) n = -n; float k = vKind.x;
  if (k < .5) c = lacquer(c, vW, n, v);
  else if (k < 1.5) c = metal(c, vW, n, v);
  else if (k < 2.5) { float a = vM.y / .17, far = 1. - smoothstep(.25, .7, fwidth(a)); n = normalize(n + vec3(0., sin(a * 6.2832) * .55 * far, 0.)); c = metal(c, vW, n, v) * (1. - .35 * far * smoothstep(.40, .5, abs(fract(a) - .5))); }
  else if (k < 3.5) { float e = pow(1. - max(dot(n, v), 0.), 3.); c = c * shadeLight(vW, n) + e * hallAt(vW, reflect(-v, n)) * .16; }
  else if (k < 4.5) { vec3 to = reflect(-v, n); float e = pow(1. - max(dot(n, v), 0.), 3.); c = c * (.35 + .25 * n.y) + hallAt(vW, to) * (.22 + .6 * e) + uKeyColor * pow(max(dot(n, normalize(uKey + v)), 0.), 200.) * 2.; }
  else if (k < 5.5) { float f = max(dot(n, v), 0.); c = c * (1.2 + .9 * f) + .30 * f * f; }
  // Once round in five seconds. It never goes on and off.
  else if (k < 6.5) { float a = uTime * 1.25 + vKind.y; vec2 way = vec2(sin(a), cos(a)); float on = pow(max(dot(normalize(n.xz + vec2(1e-3)), way), 0.), 3.); c = c * (.45 + 2.4 * on) + on * .55 + pow(max(dot(n, normalize(uKey + v)), 0.), 60.) * .6; }
  else if (k < 7.5) { float ring = hallNoise(vec2(vM.x * 1.3, vM.y * 13.)) * .6 + hallNoise(vec2(vM.x * 4., vM.y * 46.)) * .4; c = c * mix(.72, 1.14, ring) * shadeLight(vW, n) + uKeyColor * pow(max(dot(n, normalize(uKey + v)), 0.), 24.) * .12; }
  else if (k < 8.5) { float w = hallNoise(vM * 9.) * .10 + .95; c = c * w * shadeLight(vW, n) + pow(1. - max(dot(n, v), 0.), 3.) * c * .25; }
  else if (k < 9.5) { float s = sin(vM.x * 38.) * .5 + .5; c = mix(c, vec3(.55, .035, .03), smoothstep(.74, .78, fract(vM.y))); c = c * (.86 + .16 * s) * shadeLight(vW, n) + pow(1. - max(dot(n, v), 0.), 3.) * c * .2; }
  else { float s = hallNoise(vM * 3.1); c = mix(c, vec3(.05, .04, .05), step(.66, s) * vKind.y); float e = pow(1. - max(dot(n, v), 0.), 2.); c = c * (shadeLight(vW, n) * (.9 + .2 * hallNoise(vM * 40.))) + e * (c + .1) * .35; }
  if (k < 4.5 || k > 6.5) c *= vTint.a; gl_FragColor = vec4(shadeFinish(c, vW), 1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`,T=t=>new u({defines:{SWINGS:Math.max(1,t.length)},name:`fire station`,vertexShader:C,fragmentShader:w,side:2,uniforms:{...e,uSwing:{value:t.map(e=>new n(e.pos[0],e.pos[2],0,e.h))}}});export{y as a,h as c,_ as d,x as i,d as l,T as n,f as o,b as r,m as s,S as t,p as u};