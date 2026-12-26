import{At as e,H as t,Mt as n,R as r,Rt as i,U as a,gt as o,ht as s,z as c,zt as l}from"./scene-5kanCRAg.js";var u=new Map,d=e=>{let t=u.get(e);return t||u.set(e,t=[1,3,5].map(t=>(e=>e<=.04045?e/12.92:((e+.055)/1.055)**2.4)(parseInt(e.slice(t,t+2),16)/255))),t},f=(e,t)=>Math.sign(e)*Math.abs(e)**t,p=class{p=[];n=[];c=[];s=[];uv=[];index=[];at=new o;turn=new s;v=new l;constructor(e=0,t=!1){this.foot=e,this.low=t}foot;low;get size(){return this.p.length/3}get triangles(){return this.index.length/3}place(e=new o){return this.at.copy(e),this.turn.getNormalMatrix(e),this}point(e,t,n,r,i,a,o,s=0,c=0){let l=this.v.set(e,t,n).applyMatrix4(this.at),u=l.y;this.p.push(l.x,l.y,l.z),l.set(r,i,a).applyMatrix3(this.turn).normalize(),this.n.push(l.x,l.y,l.z);let f=(o.o??1)*(this.foot?.45+.55*Math.min(1,Math.max(0,u)/this.foot+Math.max(0,l.y)*.5):1);return this.c.push(...d(o.c)),this.s.push(o.k??0,f,o.b??0,o.m??.4),this.uv.push(s,c),this.size-1}net(e,t,n=!1,r=!1){let i=e.length,a=e[0].length,o=this.size,s=new l,c=new l,u=new l,d=(t,r)=>e[Math.max(0,Math.min(i-1,t))][n?(r+a)%a:Math.max(0,Math.min(a-1,r))],f=n?a+1:a,p=0,m=[0];for(let t=1;t<i;t++)m.push(p+=Math.hypot(e[t][0][0]-e[t-1][0][0],e[t][0][1]-e[t-1][0][1],e[t][0][2]-e[t-1][0][2]));for(let e=0;e<i;e++){let n=0;for(let i=0;i<f;i++){let[o,l,f]=d(e,i%a),p=d(e,i-1),h=d(e,i+1),g=d(e-1,i%a),_=d(e+1,i%a);if(s.set(h[0]-p[0],h[1]-p[1],h[2]-p[2]),c.set(_[0]-g[0],_[1]-g[1],_[2]-g[2]),u.crossVectors(s,c),u.lengthSq()<1e-12){let t=d(e===0?1:e-1,i+1),n=d(e===0?1:e-1,i-1);s.set(t[0]-n[0],t[1]-n[1],t[2]-n[2]),u.crossVectors(s,c)}if(r&&u.negate(),i){let t=d(e,i-1);n+=Math.hypot(o-t[0],l-t[1],f-t[2])}this.point(o,l,f,u.x,u.y,u.z,typeof t==`function`?t(e,i):t,n,m[e])}}for(let e=0;e<i-1;e++)for(let t=0;t<f-1;t++){let n=o+e*f+t,i=n+1,a=n+f,s=a+1;r?this.index.push(n,s,i,n,a,s):this.index.push(n,i,s,n,s,a)}return this}quad(e,t,n,r,i){let a=[t[0]-e[0],t[1]-e[1],t[2]-e[2]],o=[r[0]-e[0],r[1]-e[1],r[2]-e[2]],s=[a[1]*o[2]-a[2]*o[1],a[2]*o[0]-a[0]*o[2],a[0]*o[1]-a[1]*o[0]],c=Math.hypot(...a),l=Math.hypot(...o),[u,d,f,p]=[[e,0,0],[t,c,0],[n,c,l],[r,0,l]].map(([e,t,n])=>this.point(...e,s[0],s[1],s[2],i,t,n));return this.index.push(u,d,f,u,f,p),this}egg(e,t,n,r=14,i=9,a=1,o=a){this.low&&Math.max(...t)<.36&&(r=Math.min(r,6),i=Math.min(i,4));let s=this.size;for(let s=0;s<=i;s++){let c=(s/i-.5)*Math.PI,l=Math.sin(c),u=Math.cos(c);for(let c=0;c<=r;c++){let d=c/r*Math.PI*2,p=Math.sin(d),m=Math.cos(d);this.point(e[0]+f(p,a)*f(u,o)*t[0],e[1]+f(l,o)*t[1],e[2]+f(m,a)*f(u,o)*t[2],f(p,2-a)*f(u,2-o)/t[0],f(l,2-o)/t[1],f(m,2-a)*f(u,2-o)/t[2],n,c/r*6.28*t[0],s/i*3.14*t[1])}}for(let e=0;e<i;e++)for(let t=0;t<r;t++){let n=s+e*(r+1)+t;e&&this.index.push(n,n+1,n+r+2),(e<i-1||!e)&&this.index.push(n,n+r+2,n+r+1)}return this}brick(e,t,n,r,i=r){if(this.low&&Math.min(...t)<.26){let[n,a,o]=e,[s,c,l]=t.map(e=>e/2);return this.quad([n-s,a+c,o+l],[n+s,a+c,o+l],[n+s,a+c,o-l],[n-s,a+c,o-l],i),a>.7&&this.quad([n-s,a-c,o-l],[n+s,a-c,o-l],[n+s,a-c,o+l],[n-s,a-c,o+l],r),this.quad([n-s,a-c,o+l],[n+s,a-c,o+l],[n+s,a+c,o+l],[n-s,a+c,o+l],r).quad([n+s,a-c,o-l],[n-s,a-c,o-l],[n-s,a+c,o-l],[n+s,a+c,o-l],r),this.quad([n+s,a-c,o+l],[n+s,a-c,o-l],[n+s,a+c,o-l],[n+s,a+c,o+l],r).quad([n-s,a-c,o-l],[n-s,a-c,o+l],[n-s,a+c,o+l],[n-s,a+c,o-l],r)}let a=t.map(e=>e/2),o=Math.min(n,...a.map(e=>e*.98)),s={},c=[[1,0,0],[0,1,0],[0,0,1]],l=(t,n)=>{let l=`${t}${n}`;return s[l]??=(()=>{let s=[0,1,2].map(r=>e[r]+t[r]*(a[r]-(r===n?0:o))),l=c[n].map(e=>e*t[n]).map((e,r)=>e+(r===n?0:t[r]*.22)),u=n===1?i:r;return this.point(s[0],s[1],s[2],l[0],l[1],l[2],u,n===0?s[2]-e[2]:s[0]-e[0],n===1?s[2]-e[2]:s[1]-e[1])})()},u=(e,t,n)=>{let r=e=>[this.p[e*3],this.p[e*3+1],this.p[e*3+2]],i=r(e),a=r(t),o=r(n),s=a.map((e,t)=>e-i[t]),c=o.map((e,t)=>e-i[t]),l=[s[1]*c[2]-s[2]*c[1],s[2]*c[0]-s[0]*c[2],s[0]*c[1]-s[1]*c[0]];[0,1,2].reduce((r,i)=>r+l[i]*(this.n[e*3+i]+this.n[t*3+i]+this.n[n*3+i]),0)>=0?this.index.push(e,t,n):this.index.push(e,n,t)},d=(e,t,n,r)=>{u(e,t,n),u(e,n,r)};for(let e=0;e<3;e++){let t=(e+1)%3,n=(e+2)%3;for(let r of[1,-1]){let i=[[1,1],[-1,1],[-1,-1],[1,-1]].map(([i,a])=>{let o=[0,0,0];return o[e]=r,o[t]=i,o[n]=a,l(o,e)});d(i[0],i[1],i[2],i[3])}for(let r of[1,-1])for(let i of[1,-1]){let a=a=>{let o=[0,0,0];return o[e]=a,o[t]=r,o[n]=i,o};d(l(a(1),t),l(a(-1),t),l(a(-1),n),l(a(1),n))}}for(let e of[1,-1])for(let t of[1,-1])for(let n of[1,-1])u(l([e,t,n],0),l([e,t,n],1),l([e,t,n],2));return this}lathe(e,t,n){let r=t=>{let n=e[t],r=e[t+1],i=Math.hypot(r[0]-n[0],r[1]-n[1])||1;return[(r[1]-n[1])/i,-(r[0]-n[0])/i]},i=0;for(let a=0;a<e.length-1;a++){let[o,s]=e[a],[c,l]=e[a+1],u=r(a),d=e=>{let t=r(e);return t[0]*u[0]+t[1]*u[1]>.6?[t[0]+u[0],t[1]+u[1]]:u},f=a?d(a-1):u,p=a<e.length-2?d(a+1):u,m=Math.hypot(c-o,l-s),h=typeof n==`function`?n(a):n;for(let e=0;e<=t;e++){let n=e/t*Math.PI*2,r=Math.cos(n),a=-Math.sin(n),u=n*Math.max(o,c);this.point(r*o,s,a*o,r*f[0],f[1],a*f[0],h,u,i);let d=this.point(r*c,l,a*c,r*p[0],p[1],a*p[0],h,u,i+m);e&&this.index.push(d-3,d-1,d,d-3,d,d-2)}i+=m}return this}tube(e,t,n,r,i=!1){let a=e.length,o=new l,s=new l,c=new l,u=new l,d=new l,f=-1,p=0;for(let l=0;l<a+ +!!i;l++){let m=e[l%a],h=i?e[(l+a-1)%a]:e[Math.max(0,l-1)],g=i?e[(l+1)%a]:e[Math.min(a-1,l+1)],_=typeof t==`number`?t:t(l/(a-1));o.set(g[0]-h[0],g[1]-h[1],g[2]-h[2]).normalize(),l?(s.copy(d).addScaledVector(o,-d.dot(o)).normalize(),p+=Math.hypot(m[0]-e[l-1][0],m[1]-e[l-1][1],m[2]-e[l-1][2])):s.crossVectors(o,Math.abs(o.y)>.9?u.set(1,0,0):u.set(0,1,0)).normalize(),d.copy(s),c.crossVectors(s,o);let v=0;for(let e=0;e<=n;e++){let t=e/n*Math.PI*2;u.copy(s).multiplyScalar(Math.cos(t)).addScaledVector(c,Math.sin(t));let i=this.point(m[0]+u.x*_,m[1]+u.y*_,m[2]+u.z*_,u.x,u.y,u.z,r,p,t*_);e||(v=i)}if(f>=0)for(let e=0;e<n;e++)this.index.push(f+e,f+e+1,v+e+1,f+e,v+e+1,v+e);f=v}return this}press(e,t,r,a=r,o=!1){let s=n.isClockWise(e.map(e=>new i(...e)))?[...e].reverse():[...e],c=n.triangulateShape(s.map(e=>new i(...e)),[]);for(let e of o?[1,-1]:[1]){let n=s.map(([n,i])=>this.point(n,i,e>0?t:0,0,0,e,r,n,i))[0];for(let[t,r,i]of c)this.index.push(n+t,n+(e>0?r:i),n+(e>0?i:r))}return t>0&&s.forEach((e,n)=>{let r=s[(n+1)%s.length];this.quad([e[0],e[1],0],[r[0],r[1],0],[r[0],r[1],t],[e[0],e[1],t],a)}),this}tire(e,t,n,r,i=14,a=0){let o=i<9?[[.6,.44],[.9,.46],[1,.2],[1,-.2],[.9,-.46]]:[[.58,.4],[.8,.5],[.96,.4],[1,.16],[1,-.16],[.96,-.4],[.8,-.5],[.58,-.4]];return this.net(o.map(([r,o])=>Array.from({length:i},(s,c)=>{let l=c/i*Math.PI*2,u=r*t*(r>.9&&c%2?1-a:1);return[e[0]+o*n,e[1]+Math.cos(l)*u,e[2]+Math.sin(l)*u]})),r,!0,!0)}done(){let e=new a,n=(n,r,i)=>e.setAttribute(n,new t(new Float32Array(r),i));return n(`position`,this.p,3),n(`normal`,this.n,3),n(`color`,this.c,3),n(`aStuff`,this.s,4),n(`uv`,this.uv,2),e.setIndex(this.index),e.computeBoundingSphere(),e}};function m(e,t,n,r=0,i=1,a=0,s=0){let c=new o().makeRotationY(r);return a&&c.multiply(new o().makeRotationX(a)),s&&c.multiply(new o().makeRotationZ(s)),c.scale(new l(...typeof i==`number`?[i,i,i]:i)).setPosition(e,t,n)}var h=Math.hypot(.78,.47,.42),g=Math.hypot(.62,.1,.78),_=[-.78/h,.47/h,-.42/h],v=[-.62/g,.1/g,-.78/g],y=Math.hypot(v[0],v[2]),b=`const vec3 SUN = vec3(${v.map(e=>e.toFixed(4)).join(`, `)}), SUNWAY = vec3(${(v[0]/y).toFixed(4)}, 0., ${(v[2]/y).toFixed(4)});
vec3 duskSky(vec3 d) {
  float up = max(d.y, 0.), near = max(dot(normalize(vec3(d.x, 0., d.z) + 1e-4), SUNWAY), 0.), burn = near * near;
  vec3 low = mix(vec3(.62, .24, .40), vec3(1.55, .66, .22), burn), mid = mix(vec3(.30, .15, .42), vec3(.78, .28, .34), burn), high = vec3(.085, .085, .30);
  return mix(mix(low, mid, smoothstep(.0, .26, up)), high, smoothstep(.16, .78, up));
}
vec3 duskMirror(vec3 r, float soft) {
  float s = .02 + soft * .45; vec3 c = mix(vec3(.10, .05, .10), vec3(.24, .12, .17), smoothstep(-.9, -.05, r.y));
  c = mix(c, duskSky(vec3(r.x, max(r.y, .0), r.z)) * 1.12, smoothstep(-s, s, r.y));
  // The long cloud and the sun.
  float bar = smoothstep(.40 - s, .46 + s * .3, r.y) * (1. - smoothstep(.58 - s * .3, .66 + s, r.y)) * (.55 + .45 * smoothstep(-.6, .5, r.x * .3 - r.z)); c += vec3(1.05, .74, .66) * bar * mix(1., .38, soft);
  c += uKeyColor * mix(3.2, .5, soft) * pow(max(dot(r, uKey), 0.), mix(260., 9., soft)); return c;
}`,x=`${r}
attribute vec4 aStuff; varying vec3 vW, vN, vC, vL; varying vec4 vStuff; varying vec2 vUv; varying float vLit;
#ifdef PARTS
uniform mat4 uPart[PARTS]; uniform float uLit[PARTS];
#endif
#ifdef SWING
uniform vec4 uSwing[SWING];
#endif
#ifdef CARS
attribute vec4 aCar;
#endif
void main() {
  mat4 at = modelMatrix; vec3 p = position, n = normal; vC = color; vLit = 0.;
  #ifdef PARTS
  int no = int(aStuff.z + .5); at = at * uPart[no]; vLit = uLit[no];
  #endif
  #ifdef WAVES
  // Flags: the free end moves most.
  if (aStuff.z > .5) { float a = uTime * 4.2 + uv.x * 2.1 + aStuff.z * 1.7, k = min(uv.x * .45, 1.); p += normal * sin(a) * .24 * k; p.y += cos(a * .7) * .07 * k; n = normalize(n + vec3(.0, .25, .0) * cos(a) + cross(normal, vec3(0., 1., 0.)) * cos(a) * .55); }
  #endif
  vec4 q = at * vec4(p, 1.); vL = p;
  #ifdef SWING
  // A tire wall that was hit swells and sways.
  for (int i = 0; i < SWING; i++) { vec2 d = q.xz - uSwing[i].xy; float k = uSwing[i].z * (1. - smoothstep(1.9, 2.5, length(d))) * smoothstep(0., 1.3, q.y); q.x += normal.x * k * .28; q.z += normal.z * k * .28; q.y += k * .16; }
  #endif
  vW = q.xyz; vN = normalize(mat3(at) * n); vStuff = aStuff; vUv = uv; gl_Position = projectionMatrix * viewMatrix * q;
}`,S=`
#define SHADE_FRAGMENT
${r}
${b}

float hash13(vec3 p) { p = fract(p * .1031); p += dot(p, p.zyx + 31.32); return fract((p.x + p.y) * p.z); }
vec3 painted(vec3 base, float kind, vec3 n, vec3 view, vec3 at, vec2 uv, float size, float open, float lit, vec3 place) {
  vec3 r = reflect(-view, n), light = shadeLight(at, n); float ndv = max(dot(n, view), 0.), rim = pow(1. - ndv, 4.), fine = length(fwidth(place)); vec3 col;
  if (kind > 4.5 && kind < 5.5) { vec2 q = uv / size, w = fwidth(q) * .7 + 1e-4, a = clamp((abs(fract(q - .5) - .5) - .25) / w + .5, 0., 1.); float k = abs(a.x - a.y); base = mix(vec3(.035, .028, .05), vec3(.86, .80, .70), mix(k, .5, clamp(max(w.x, w.y) - .6, 0., 1.))); kind = 0.; }
  if (kind > 7.5 && kind < 8.5) { float q = (uv.x + uv.y) / size, w = fwidth(q) * .7 + 1e-4, k = clamp((abs(fract(q) - .5) - .25) / w + .5, 0., 1.); base = mix(vec3(.88, .82, .70), base, mix(k, .5, clamp(w - .6, 0., 1.))); kind = 0.; }
  if (kind < .5) { // Molded plastic: color in the depth, a clear skin.
    col = base * light * open + duskMirror(r, .16) * (.075 + .62 * rim) * open + base * uFillUp * .10;
  } else if (kind < 1.5) { // Metal flake: it goes dark where it turns away, small flakes flash, and a clear coat lies over it.
    float g = hash13(floor(place * 84.)), h = hash13(floor(place * 84.) + 7.), close = 1. - smoothstep(.005, .022, fine); vec3 tilt = normalize(n + (vec3(g, h, fract(g * 7.7)) - .5) * .9); float flash = pow(max(dot(reflect(-view, tilt), normalize(uKey + vec3(0., .25, 0.))), 0.), 14.) * close;
    col = base * light * (.42 + .75 * ndv) * open + base * duskMirror(r, .75) * .85 * open + (base * 2.4 + .25) * flash * .8 * open + duskMirror(r, .06) * (.055 + .75 * rim) * open;
  } else if (kind < 2.5) col = base * (duskMirror(r, .05) * 1.05 + light * .10) * open;
  else if (kind < 3.5) { col = base * light * open + duskMirror(r, .9) * (.035 + .30 * rim) * open; }
  else if (kind < 4.5) col = base * (light * .35 + .25 + lit * 3.4) + duskMirror(r, .2) * (.05 + .4 * rim);
  else if (kind < 6.5) col = base * (light * .72 + .30) + pow(ndv, 3.) * .06;
  else if (kind < 7.5) col = base * light * .5 * open + duskMirror(r, .03) * (.16 + .8 * rim);
  else if (kind < 9.5) col = base * (light * .8 + .16) * open + duskMirror(r, .02) * (.05 + .5 * rim);
  else { float hair = hash13(floor(vec3(uv * vec2(26., 9.), 1.))); col = base * light * open * (.55 + .75 * hair); }
  return col + base * lit * .55;
}
varying vec3 vW, vN, vC, vL; varying vec4 vStuff; varying vec2 vUv; varying float vLit;
void main() {
  #ifdef FIGURE
  shadeNear(vW);
  #elif !defined(FAR)
  shadeSee(vW);
  #endif
  vec3 view = normalize(cameraPosition - vW), n = normalize(vN); if (!gl_FrontFacing) n = -n;
  vec3 col = painted(vC, vStuff.x, n, view, vW, vUv, vStuff.w, vStuff.y, vLit, vL);
  gl_FragColor = vec4(shadeFinish(col, vW), 1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;function C({parts:t=0,swing:n=0,waves:r=!1,far:i=!1,double:a=!1,figure:s=!1}={}){let l={};return t&&(l.PARTS=`${t}`),n&&(l.SWING=`${n}`),r&&(l.WAVES=`1`),i&&(l.FAR=`1`),s&&(l.FIGURE=`1`),new e({name:`race toy`,vertexShader:x,fragmentShader:S,vertexColors:!0,side:a?2:0,defines:l,uniforms:{...c,...t&&{uPart:{value:Array.from({length:t},()=>new o)},uLit:{value:Array.from({length:t},()=>0)}},...n&&{uSwing:{value:[]}}}})}export{m as a,p as i,C as n,_ as r,b as t};