import{A as ae,At as ut,B as n,F as r,I as i,R as a,Tt as o,U as s,V as c,bt as l,dt as u,et as d,it as f,j as p,jt as m,lt as h,mt as g,n as _,ot as v,rt as y,st as b,ut as x,xt as S,yt as C,z}from"./scene-DJ6egwdw.js";import{a as ee,n as te}from"./home-B1KYWrrU.js";import{t as ne}from"./away-D-IT8pHB.js";import{t as T}from"./shape-CxUlvaMe.js";var E=`${r}
attribute vec3 aCorner; attribute vec4 aFish; attribute vec3 aGlass; uniform float uFlee; varying vec3 vCorner, vGlass, vW, vN;
void main() {
  // aFish: x where its school is on the ring, y and z its place in the school, w its own number.
  float t = uTime * ${(1.5/26.5).toFixed(4)}, own = aFish.w * 6.283, turn = aFish.x + aFish.y / ${26.5.toFixed(1)} + t + .018 * sin(uTime * .9 + own) + uFlee * .10;
  float r = ${26.5.toFixed(1)} + aFish.z * .8 + .5 * sin(uTime * .5 + own * 2.) + uFlee * (3. + 3. * aFish.w), y = ${7.4.toFixed(1)} + 1.1 * sin(turn * 3.) + aFish.z * .55 + .25 * sin(uTime * .8 + own) + uFlee * 1.6;
  vec3 ahead = normalize(vec3(cos(turn), .14 * cos(turn * 3.), sin(turn)) + vec3(sin(turn), .25, -cos(turn)) * uFlee * .9), side = normalize(cross(ahead, vec3(0., 1., 0.))), up = cross(side, ahead);
  vec3 q = position * (.75 + .4 * aFish.w); q.z += sin(uTime * (7. + uFlee * 9.) + own - q.x * 3.) * .11 * (.45 - q.x);
  vW = vec3(sin(turn) * r, y, -cos(turn) * r) + ahead * q.x + up * q.y + side * q.z; vN = ahead * normal.x + up * normal.y + side * normal.z; vCorner = aCorner; vGlass = aGlass; gl_Position = projectionMatrix * viewMatrix * vec4(vW, 1.);
}`,D=`
#define SHADE_FRAGMENT
${r}
varying vec3 vCorner, vGlass, vW, vN;
void main() {
  vec3 n = normalize(vN), v = normalize(cameraPosition - vW), wide = fwidth(vCorner); if (dot(n, v) < 0.) n = -n;
  vec3 edge = smoothstep(vec3(.07) - wide, vec3(.09) + wide, vCorner); float glass = min(edge.x, min(edge.y, edge.z));
  vec3 col = vGlass * (uFillUp * .7 + uFront * .4 + uKeyColor * (.35 + .5 * max(n.y, 0.))) + skyMirror(reflect(-v, n), .3) * .12;
  gl_FragColor = vec4(shadeFinish(mix(vec3(.015, .03, .07), col, max(glass, .12)), vW), 1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`,O=[[.75,.07,.38],[.05,.6,.3],[.05,.5,.62],[.62,.3,.05]];function re(e,t){let n=new f,{p:r,corner:o,n:s}=function(){let e=[.5,0,0],t=[.02,.27,0],n=[.05,-.24,0],r=[-.36,0,0],i=[.08,.02,.12],a=[.08,.02,-.12],o=[];for(let s of[i,a])o.push([e,t,s],[t,r,s],[r,n,s],[n,e,s]);o.push([r,[-.72,.26,0],[-.58,0,0]],[r,[-.58,0,0],[-.72,-.26,0]],[[.1,.24,0],[-.22,.42,0],[-.14,.14,0]]);let s=[],c=[],l=[];for(let[e,t,n]of o){let r=t.map((t,n)=>t-e[n]),i=n.map((t,n)=>t-e[n]),a=[r[1]*i[2]-r[2]*i[1],r[2]*i[0]-r[0]*i[2],r[0]*i[1]-r[1]*i[0]],o=Math.hypot(...a);s.push(...e,...t,...n),c.push(1,0,0,0,1,0,0,0,1);for(let e=0;e<3;e++)l.push(...a.map(e=>e/o))}return{p:s,corner:c,n:l}}(),c=[],l=[],u=23,d=()=>(u=u*16807%0x7fffffff)/0x7fffffff;for(let n=0;n<e;n++)for(let r=0;r<t;r++){let i=r*2.4,a=Math.sqrt((r+.5)/t);c.push(n/e*Math.PI*2+.5,Math.cos(i)*a*3.4,Math.sin(i)*a*1.9,d()),l.push(...O[r%7==6?3:(n+ +(r%5==4))%3])}n.setAttribute(`position`,new a(new Float32Array(r),3)),n.setAttribute(`aCorner`,new a(new Float32Array(o),3)),n.setAttribute(`normal`,new a(new Float32Array(s),3)),n.setAttribute(`aFish`,new y(new Float32Array(c),4)),n.setAttribute(`aGlass`,new y(new Float32Array(l),3)),n.instanceCount=e*t;let m={value:0},h=new S({name:`glass fish`,side:2,vertexShader:E,fragmentShader:D,uniforms:{...i,uFlee:m}}),g=new x(n,h);return g.name=`fish`,g.frustumCulled=!1,g.visible=!p(),{mesh:g,frame(e,t){let n=+(t.boss?.act===`bong`);m.value+=(n-m.value)*(1-Math.exp(-(n?7:.6)*e))},dispose(){n.dispose(),h.dispose()}}}var k={window:[0,0,.5,.5],coral:[.5,0,.5,.5],fan:[0,.5,.5,.5],kelp:[.5,.5,.25,.5],leaf:[.75,.5,.25,.5]},A=`#0c1226`,j=[`#1546c8`,`#1f63e6`,`#10329c`,`#2b7fee`],M=[`#0a9fb4`,`#18bcc4`,`#077a98`,`#3fd2cc`],N=[`#7a35d8`,`#9550ee`,`#5a26bc`,`#ac6cf4`],P=[`#e23fae`,`#ee66c4`,`#bd2590`,`#f58ad4`],F=[`#08a05e`,`#1cbc74`,`#057a4c`,`#48d694`],I=[`#b8690c`,`#a95a08`,`#c77d1c`],L=[`#58cdb4`,`#6fd8bd`,`#8be0cb`];function ie(e,t){let n=document.createElement(`canvas`),r=n.getContext(`2d`);n.width=n.height=e;let i=5,a=()=>(i=i*16807%0x7fffffff)/0x7fffffff,o=e=>e[Math.floor(a()*e.length)],s=(t,n)=>{let[i,a,o,s]=k[t].map(t=>t*e);r.save(),r.beginPath(),r.rect(i,a,o,s),r.clip(),r.translate(i,a),r.scale(o/(o>s*.9?512:256),s/512),n(o>s*.9?512:256,512),r.restore()},l=(e,t,n=7)=>{r.save(),r.beginPath(),e(),r.closePath(),r.fillStyle=t,r.fill(),r.clip(),r.globalCompositeOperation=`soft-light`,r.lineWidth=5;for(let e=0;e<9;e++){r.strokeStyle=a()<.6?`rgba(255,255,255,.34)`:`rgba(10,20,90,.4)`;let e=a()*512,t=a()*512,n=a()*3;r.beginPath(),r.moveTo(e-300,t-300*n),r.quadraticCurveTo(e+40,t-50,e+300,t+300*n),r.stroke()}r.restore(),r.beginPath(),e(),r.closePath(),r.lineWidth=n,r.strokeStyle=A,r.lineJoin=`round`,r.stroke()},u=(e,t,n,i,a,o)=>()=>{r.arc(e,t,i,a,o),r.arc(e,t,n,o,a,!0)},d=Math.PI*2;s(`window`,()=>{r.fillStyle=A,r.beginPath(),r.arc(256,256,254,0,d),r.fill();for(let e=0;e<32;e++)l(u(256,256,218,249,e/32*d,(e+1)/32*d),o([j,I,j,M][e%4]));for(let e=0;e<16;e++)l(u(256,256,150,218,e/16*d,(e+1)/16*d),o(e%2?M.slice(0,3):F.slice(0,3)));let e=(e,t,n,i)=>()=>{let a=(t,n)=>[256+Math.cos(e+n)*t,256+Math.sin(e+n)*t],o=(t+n)/2;r.moveTo(...a(t,0)),r.bezierCurveTo(...a(o-10,-i),...a(n-12,-i),...a(n,0)),r.bezierCurveTo(...a(n-12,i),...a(o-10,i),...a(t,0))};for(let t=0;t<8;t++)l(e((t+.5)/8*d,60,214,.36),o(t%2?F:P),8);for(let t=0;t<8;t++)l(e(t/8*d,40,160,.42),o(t%2?M:L),8);for(let e=0;e<8;e++)l(u(256,256,20,56,e/8*d,(e+1)/8*d),o(e%2?N:P));l(()=>r.arc(256,256,22,0,d),L[2])}),s(`coral`,()=>{let e=[],t=(n,r,i,s,c)=>{let l=c>3?2:1,u=34+c*7;for(let t=0;t<l;t++){i+=(a()-.5)*.35;let t=[n+Math.sin(i)*u,r-Math.cos(i)*u];e.push({x:n,y:r,to:t,w:s,color:o(c>3?M.slice(0,3):c>2?[P[0],P[2]]:c?P:[P[3],P[1],I[2]])}),[n,r]=t,s*=.93}if(c>0){let e=.42+a()*.18;t(n,r,i*.72-e,s*.8,c-1),t(n,r,i*.72+e,s*.8,c-1),c===4&&t(n,r,i*.3,s*.8,c-1)}};t(256,506,0,58,5);let n=(t,n)=>{r.lineCap=`round`;for(let i of e)r.strokeStyle=n(i),r.lineWidth=Math.max(16,i.w)+t,r.beginPath(),r.moveTo(i.x,i.y),r.lineTo(...i.to),r.stroke()};n(12,()=>A),n(0,e=>e.color),r.globalAlpha=.4,r.lineCap=`round`;for(let t of e)r.strokeStyle=`#ffffff`,r.lineWidth=Math.max(16,t.w)*.22,r.beginPath(),r.moveTo(t.x-3,t.y),r.lineTo(t.to[0]-3,t.to[1]),r.stroke();r.globalAlpha=1,r.lineCap=`butt`,r.strokeStyle=A,r.lineWidth=6;for(let t of e){let e=t.to[0]-t.x,n=t.to[1]-t.y,i=Math.hypot(e,n),a=Math.max(16,t.w)/2+4;r.beginPath(),r.moveTo(t.to[0]-n/i*a,t.to[1]+e/i*a),r.quadraticCurveTo(t.to[0]+e/i*a*.5,t.to[1]+n/i*a*.5,t.to[0]+n/i*a,t.to[1]-e/i*a),r.stroke()}});let f=(e,t,n,i,s,c)=>{l(()=>{r.moveTo(e-16,510),r.quadraticCurveTo(e-6,t+20,e-12,t-20),r.lineTo(e+12,t-20),r.quadraticCurveTo(e+6,t+20,e+16,510)},c[0][2],9);let u=26;for(let d=0;d<n;d++){let f=i/n*(.75+d/n*.5),p=3+d*2;for(let i=0;i<p;i++){let m=-Math.PI/2-s+i/p*s*2,h=m+s*2/p,g=d===n-1?14:0,_=u+f+(a()-.5)*6;l(()=>{let n=(m+h)/2;r.moveTo(e+Math.cos(m)*u,t+Math.sin(m)*u),r.lineTo(e+Math.cos(m)*(_-g),t+Math.sin(m)*(_-g)),r.quadraticCurveTo(e+Math.cos(n)*(_+g*2),t+Math.sin(n)*(_+g*2),e+Math.cos(h)*(_-g),t+Math.sin(h)*(_-g)),r.lineTo(e+Math.cos(h)*u,t+Math.sin(h)*u)},o(c[Math.min(c.length-1,Math.floor(d/n*c.length+a()*.6))]),8)}u+=f}};s(`fan`,()=>f(256,440,7,370,1.02,[I,F,F,M,L])),s(`leaf`,()=>f(128,330,5,205,.6,[N,N,j,j,M])),s(`kelp`,()=>{for(let e=0;e<9;e++){let t=500-e*54,n=e%2?1:-1,i=100*(1-e*.045);l(()=>{r.moveTo(128,t),r.bezierCurveTo(128+n*30,t-60,128+n*i*.8,t-70,128+n*i,t-92),r.bezierCurveTo(128+n*i*.9,t-30,128+n*50,t+4,128,t)},o(e%3?F:M),8)}r.strokeStyle=A,r.lineWidth=22,r.beginPath(),r.moveTo(128,511),r.lineTo(128,46),r.stroke(),r.strokeStyle=F[2],r.lineWidth=10,r.stroke()});let p=new c(n);return p.colorSpace=C,p.flipY=!1,p.generateMipmaps=!0,p.minFilter=b,p.magFilter=v,p.anisotropy=t,p}var R=e=>e.solids.filter(e=>e.bouncy),e=e=>[1,3,5].map(t=>{let n=parseInt(e.slice(t,t+2),16)/255;return n<=.04045?n/12.92:((n+.055)/1.055)**2.4}),w=e(`#e6dcc0`),oe=e(`#27a7a4`),B=e(`#2468a0`),V=[1,1,1],H=e=>({is:0,dye:e}),U={x:0,y:8.6,z:-34,r:12.5},W=(e,t,n,r=0,i=0)=>new h().makeRotationY(r).multiply(new h().makeRotationX(i)).setPosition(e,t,n);function G(e,t,n,r,i,a=V,o=4,s=3){let[c,l,u,d]=k[t],f=.004;e.surface(o,s,(e,t)=>{let a=e*2-1;return{p:[a*n/2,t*r,-a*a*i-t*t*i*.6],m:[c+f+e*(u-f*2),l+d-f-t*(d-f*2)]}},{is:1,dye:a},[0,0,-50])}var K=(e,t)=>[[e,0],[e*.97,t*.35],[e*.82,t*.72],[e*.5,t*.95],[0,t]];function se(e){let t=new T,n=R(e),r=0;for(let i of e.solids){let e=i.shape.kind===`round`?i.shape.r:1,a=W(i.pos[0],0,i.pos[2],r*1.3);if(t.place(a),r++,i.bouncy){let r=n.indexOf(i)+1,a=e=>({...H(e),extra:r});t.lathe([[e*.82,0],[e*.98,i.h*.3],[e,i.h*.6],[e*.9,i.h*.88],[e*.74,i.h]],18,a(oe)),t.lathe([[e*.74,i.h],[e*.6,i.h*1.02],[e*.46,i.h*.93]],18,a(w)),t.lathe([[e*.46,i.h*.93],[0,i.h*.82]],18,a(B))}else{t.lathe(K(e,.62),16,e=>H(e%2?w:B));for(let n=0;n<3;n++)t.place(W(i.pos[0],.3,i.pos[2],r*1.3+n*Math.PI/3),!1),G(t,`coral`,e*2.5,i.h-.2,0,n===1?[.75,.9,1.1]:V,2,2)}}return t.done()}function ce(){let e=new T,t=11,n=()=>(t=t*16807%0x7fffffff)/0x7fffffff;e.place(new h,!1).lathe([[22.25,0],[22.25,.42],[22.75,.42],[22.75,0]],72,e=>H(e===1?w:B));let r=[`fan`,`coral`,`kelp`,`fan`,`coral`],i=[...r,`leaf`,`leaf`],a=[[1,1,1],[.85,1,1],[1.1,.9,.95],[.9,1.1,.9]];for(let[t,o,s,c]of[[0,27.2,30,4.4],[1,32,34,7],[2,40,40,11]])for(let l=0;l<s;l++){let u=(l+t*.5+(n()-.5)*.4)/s*Math.PI*2,d=o+(n()-.5)*1.8,f=Math.sin(u)*d,p=-Math.cos(u)*d,m=Math.abs(Math.atan2(f,-p));if(m<(t===2?0:.42))continue;let h=m<1.25?r:i,g=h[Math.floor(n()*h.length)],_=c*(.75+n()*.5),v=g===`leaf`||g===`kelp`?_*.55:_*1.05;e.place(W(f,-.1,p,-u+(n()-.5)*.5)),G(e,g,v,_,v*.1,a[Math.floor(n()*4)]),t===0&&(e.place(W(f,-.1,p)),e.lathe(K(.8+n()*.6,.5+n()*.4),9,H(l%3?B:w)))}let{x:o,y:s,z:c,r:l}=U;e.place(W(o,s,c,0,.06),!1);let[u,d,f,p]=k.window;e.surface(40,1,(e,t)=>{let n=e*Math.PI*2,r=Math.cos(n)*t,i=Math.sin(n)*t;return{p:[r*l,i*l,0],m:[u+f*(.5+r*.495),d+p*(.5-i*.495)]}},{is:1,dye:V,extra:1},[0,0,-50]);let m=(t,n,r,i=0)=>e.surface(48,6,(e,r)=>{let a=e*Math.PI*2,o=r*Math.PI*2,s=t+Math.cos(o)*n;return{p:[Math.cos(a)*s,Math.sin(a)*s,Math.sin(o)*n+i],m:[a*t,o*n]}},H(r));return m(l+.55,.75,w),m(l+1.45,.42,B),e.done()}var q=`
#define ROW .22
#define LEN .27
struct Stone { vec2 mid; vec2 off; vec2 size; vec2 along; float id; float row; };
float roll(vec2 q) { q = fract(q * vec2(.1031, .1130)); q += dot(q, q.yx + 33.33); return fract((q.x + q.y) * q.x * 7.13); }
/** One stone of a row. u: place along the row in stones, n: how many until the row is closed, long: length of one in meters. Gives the place in the stone (x), half its length (y), its middle in stones (z), its number (w). */
vec4 stoneIn(float row, float u, float n, float across) {
  u += (roll(vec2(row, 7.)) - .5) * across * .35; float j = floor(u), f = u - j;
  float a = (roll(vec2(row, mod(j, n))) - .5) * .68, b = 1. + (roll(vec2(row, mod(j + 1., n))) - .5) * .68;
  if (f < a) { j -= 1.; b = 1. + a; f += 1.; a = (roll(vec2(row, mod(j, n))) - .5) * .68; }
  else if (f > b) { j += 1.; a = b - 1.; f -= 1.; b = 1. + (roll(vec2(row, mod(j + 1., n))) - .5) * .68; }
  float mid = (a + b) * .5; return vec4(f - mid, (b - a) * .5, j + mid, roll(vec2(row * 1.7 + 3., mod(j, n) + .5)));
}
/** Rows in rings around c. They waver, as a hand lays them. */
Stone ringStone(vec2 p, vec2 c, float seed) {
  vec2 d = p - c; float r = length(d), a = atan(d.y, d.x), waver = (sin(a * 5. + seed) * .10 + sin(a * 13. + seed * 2.) * .045) * smoothstep(.5, 3., r);
  float v = max(r + waver, 0.) / ROW, k = floor(v), y = v - k - .5, mid = (k + .5) * ROW, n = max(floor(6.28319 * mid / LEN + .5), 4.), one = 6.28319 * mid / n;
  vec4 s = stoneIn(k + seed * 31., (a / 6.28319 + .5) * n, n, y); float turn = (s.z / n - .5) * 6.28319; vec2 out2 = vec2(cos(turn), sin(turn));
  return Stone(c + out2 * (mid - waver), vec2(s.x * one, y * ROW), vec2(s.y * one, ROW * .5), vec2(-d.y, d.x) / max(r, 1e-3), s.w, roll(vec2(k, seed * 9.1 + 2.)));
}
/** Straight rows, for walls and columns. m in meters. */
Stone wallStone(vec2 m, float seed) {
  float v = m.y / ROW + sin(m.x * 1.7 + seed) * .12, k = floor(v), y = v - k - .5; vec4 s = stoneIn(k + seed * 17., m.x / LEN, 4096., y);
  return Stone(vec2(s.z * LEN, (k + .5) * ROW), vec2(s.x * LEN, y * ROW), vec2(s.y * LEN, ROW * .5), vec2(1., 0.), s.w, roll(vec2(k, seed + 2.)));
}
/** How much of the pixel is stone and not joint. px: size of the pixel along the stone and across it. */
float stoneCover(Stone s, vec2 px) {
  vec2 gap = vec2(.014 + .016 * s.id, .013 + .018 * fract(s.id * 7.3)), half2 = s.size - gap, q = abs(s.off) - half2 + .022;
  float d = length(max(q, 0.)) + min(max(q.x, q.y), 0.) - .022; vec2 c = clamp((half2 - abs(s.off)) / px + .5, 0., 1.);
  float near = 1. - smoothstep(-.5, .5, d / max(min(px.x, px.y), 1e-4)), mean = (half2.x / s.size.x) * (half2.y / s.size.y);
  return mix(min(near, c.x * c.y), mean, smoothstep(.35, 1., max(px.x / LEN, px.y / ROW)));
}
/** How a stone leans, and its round shoulders. x along the row, y across it. */
vec2 stoneLean(Stone s) { vec2 e = s.off / s.size; return (vec2(fract(s.id * 13.7), fract(s.id * 29.3)) - .5) * .26 + e * e * e * .85; }
/** Streaks in the glass of one stone, each its own way. */
float streaks(Stone s) { float a = s.id * 40.; vec2 d = vec2(cos(a), sin(a)); float x = dot(s.off, d) * 46. + sin(dot(s.off, d.yx) * 23. + a) * 1.2; return sin(x) * .5 + sin(x * 2.3 + a) * .3; }
`,J=`
float waterNet(vec2 p) {
  vec2 q = p * 1.25; float t = uTime * .5;
  q += .55 * sin(q.yx * 1.3 + vec2(t, t * 1.3)); q += .32 * sin(q.yx * 2.6 - vec2(t * .8, t)); float a = 1. - min(abs(sin(q.x) + sin(q.y + 1.)) * .85, 1.);
  a *= a; return a * a * a * 1.9 + a * .18;
}`,Y=26,X={x:0,z:.5,wide:9.5,long:11};function le(e,t){let n=document.createElement(`canvas`),r=n.getContext(`2d`);n.width=n.height=e,r.scale(e/Y/2,e/Y/2),r.translate(Y,Y);let i=Math.PI*2;r.fillStyle=`#1c5f86`,r.fillRect(-26,-26,52,52),[[21.2,`#2b7f9c`],[18.6,`#3d97a8`],[16.4,`#5cb0b0`],[13.6,`#8fcabd`],[10.8,`#c3dcc6`],[8.6,`#e9e2ca`],[5.6,`#d3e0cb`],[3.2,`#f1ead6`]].forEach(([e,t],n)=>{r.fillStyle=t,r.beginPath();for(let t=0;t<=180;t++){let a=t/180*i,o=e+Math.sin(a*(5+n%3)+n*1.3)*.55+Math.sin(a*11+n)*.2;r.lineTo(Math.cos(a)*o,Math.sin(a)*o)}r.fill()});let a=(e,t,n)=>{r.fillStyle=n,r.beginPath(),r.arc(0,0,t,0,i),r.arc(0,0,e,i,0,!0),r.fill()};a(18.9,21.4,`#e9dfc4`),a(18.6,18.95,`#1f5f8e`),a(21.3,22.2,`#1f5f8e`),r.fillStyle=`#2a78a8`;for(let e=0;e<44;e++)r.save(),r.rotate(e/44*i),r.translate(21.4,0),r.beginPath(),r.moveTo(0,-1.5),r.bezierCurveTo(-.6,-1,-1.9,-.9,-1.95,.2),r.bezierCurveTo(-1.9,.95,-1,.9,-1,.35),r.bezierCurveTo(-1.35,.35,-1.3,-.1,-.9,-.1),r.bezierCurveTo(-.45,0,-.5,1.2,0,1.5),r.fill(),r.restore();for(let e=0;e<9;e++){let t=(e+.35)/9*i,n=14.6+e%3*.8,a=1.25+e%2*.35;r.save(),r.translate(Math.cos(t)*n,Math.sin(t)*n),r.rotate(t+Math.PI/2),r.scale(a,a),r.fillStyle=[`#1f6c9a`,`#6a5fc0`,`#1c8f8f`][e%3],r.beginPath(),r.moveTo(1.15,0),r.bezierCurveTo(.6,-.75,-.4,-.6,-.8,-.05),r.lineTo(-1.4,-.6),r.lineTo(-1.25,0),r.lineTo(-1.4,.6),r.lineTo(-.8,.05),r.bezierCurveTo(-.4,.6,.6,.75,1.15,0),r.fill(),r.fillStyle=`#e4f6ea`,r.beginPath(),r.arc(.62,-.14,.17,0,i),r.fill(),r.lineWidth=.16,r.strokeStyle=`#9fdcd8`,r.beginPath(),r.arc(.55,0,.62,2.3,4),r.stroke(),r.restore()}for(let e of t.solids){let t=e.shape.kind===`round`?e.shape.r:Math.hypot(e.shape.w,e.shape.d)/2,n=r.createRadialGradient(e.pos[0],e.pos[2]+.4,t*.7,e.pos[0],e.pos[2]+.4,t*1.7);n.addColorStop(0,`rgba(12,50,90,.62)`),n.addColorStop(1,`rgba(12,50,90,0)`),r.fillStyle=n,r.fillRect(e.pos[0]-t*2,e.pos[2]-t*2,t*4,t*4)}let o=t.jail;r.save(),r.translate(o.pos[0],o.pos[2]),r.filter=`blur(${e/90}px)`,r.fillStyle=`rgba(12,50,90,.55)`,r.fillRect(-o.w/2-.4,-o.d/2-.4,o.w+.8,o.d+1.3),r.restore();let s=new c(n);return s.colorSpace=C,s.flipY=!1,s.generateMipmaps=!0,s.minFilter=b,s.magFilter=v,s}var Z=`
#define SCALE 2.3
uniform sampler2D uPlan;
/** The floor without its light. rgb: color of stones and joints, a: a number of this stone from 0.2 to 1, and 0 in a joint. lean: how it is tilted, x and z. */
vec4 stonesAt(vec2 p, vec2 dx, vec2 dy, out vec2 lean) {
  float r = length(p), cut = 9.; Stone s;
  if (r > 8.4 && r < 18.75) {
    // Scales that lie over each other like waves. The nearest row that covers the place wins.
    float row = floor(p.y / (SCALE * .5)) + 2.; vec2 c = vec2(0.);
    for (int i = 0; i < 4; i++) { float shift = mod(row, 2.) * SCALE; c = vec2(floor((p.x - shift) / (SCALE * 2.) + .5) * SCALE * 2. + shift, row * SCALE * .5); if (distance(p, c) < SCALE) break; row -= 1.; }
    cut = min(SCALE - distance(p, c), min(r - 8.4, 18.75 - r)); s = ringStone(p, c, 1. + roll(c) * 3.);
  } else { s = ringStone(p, vec2(0.), 0.); if (r < 9.) cut = 8.4 - r; else if (r < 20.) cut = r - 18.75; }
  vec2 over = vec2(-s.along.y, s.along.x), px = max(vec2(abs(dot(dx, s.along)) + abs(dot(dy, s.along)), abs(dot(dx, over)) + abs(dot(dy, over))), 1e-4);
  float far = smoothstep(.3, 1., max(px.x / LEN, px.y / ROW)), wide = length(px), stone = stoneCover(s, px) * mix(smoothstep(.012 - wide, .022 + wide, cut), .93, far);
  // The color comes from the middle of the stone. Stones are never quite alike, but near enough that a small bad guy stands out from them.
  vec3 col = textureLod(uPlan, mix(s.mid, p, far) / ${52 .toFixed(1)} + .5, far * 3.).rgb; float a = s.id, b = fract(a * 57.3), c = fract(a * 91.7);
  vec3 own = col * (.80 + .28 * b) * (.86 + .24 * s.row) * mix(vec3(.88, 1.01, 1.07), vec3(1.06, 1., .92), c) * (1. + .10 * streaks(s));
  own = mix(own, vec3(.86, .95, .88), step(.93, a) * .4); own = mix(own, col * vec3(.40, .72, .92), step(a, .10) * .5);
  float gold = step(.982, fract(a * 173.3)) * step(r, 18.4); own = mix(mix(own, vec3(.42, .30, .10), gold * .8), col, far);
  vec2 tilt = stoneLean(s) * (1. - far) * stone; lean = s.along * tilt.x + over * tilt.y;
  // The round shoulders are lighter toward the window and darker on the side that looks away from it.
  own *= 1. + clamp(-lean.y, -.4, .4) * .55; return vec4(mix(mix(vec3(.16, .22, .28), col, .38), own, stone), stone * (.2 + .8 * fract(a * 71.9)));
}`,ue=`varying vec3 vW; void main() { vW = position; gl_Position = projectionMatrix * viewMatrix * vec4(position, 1.); }`,de=`
#define SHADE_FRAGMENT
${r}
${J}
#ifdef BAKED
uniform sampler2D uStones;
#else
${q}
${Z}
#endif
uniform sampler2D uGlass; uniform vec4 uFall, uWindow; varying vec3 vW;
void main() {
  vec2 p = vW.xz; float away = distance(vW, cameraPosition), calmer = smoothstep(7., 18., away); vec3 v = (cameraPosition - vW) / away, n = vec3(0., 1., 0.);
  // In the middle distance the stones get calmer, because small bad guys run there.
  #ifdef BAKED
  vec4 stones = texture2D(uStones, p / float(BAKED) + .5, calmer * 1.5 - .6);
  #else
  vec2 lean; vec4 stones = stonesAt(p, dFdx(p), dFdy(p), lean); n = normalize(vec3(-lean.x, 1., -lean.y)); stones.rgb = mix(stones.rgb, textureLod(uPlan, p / ${52 .toFixed(1)} + .5, 2.).rgb * .92, calmer * .4);
  #endif
  // The light of the window: large soft fields. The waves above move them slowly, and they swim.
  vec2 swim = vec2(sin(p.y * .55 + uTime * .5) + .5 * sin(p.y * 1.4 - uTime * .7), cos(p.x * .5 - uTime * .45) + .5 * cos(p.x * 1.3 + uTime * .6)) * .034, at = (p - uFall.xy) / uFall.zw + swim;
  vec4 pane = textureLod(uGlass, clamp(at * .245 + .25, .016, .484), 2.2 + 2. * smoothstep(12., 30., away)); vec3 through = mix(vec3(.34, .50, .56), pane.rgb * pane.rgb * 2.2 + pane.rgb * 1.45 + .05, 1. - smoothstep(.92, 1.04, length(at)));
  // Amber light would look like a warning: it falls as plain light.
  through = mix(through, vec3(.62, .74, .66), smoothstep(.04, .16, min(through.r, through.g) - through.b));
  // The colored lamps are for the clay of the people. Here only the lamp of the jail counts (see home).
  vec3 lamp = uSpot[5].xyz - vW; float near = length(lamp); vec3 calm_ = uFillUp + uFront * .72 + uSpotLook[5].rgb * uSpot[5].w * (lamp.y / near + .4) * (1. - smoothstep(0., uSpotLook[5].w * 1.55, near)) * 1.6;
  vec3 col = stones.rgb * (calm_ * .36 + uKeyColor * max(dot(n, uKey) + .1, 0.) * through * (.42 + waterNet(p) * 1.3));
  // Glass shines: each stone catches the great window or misses it. So a broken path of light lies toward it.
  vec3 back = reflect(-v, n); float edge = 1. - max(dot(n, v), 0.); edge *= edge; edge *= edge;
  float glow = 1. - smoothstep(uWindow.w * .6, uWindow.w, distance(vW.xy + back.xy * ((uWindow.z - vW.z) / min(back.z, -.02)), uWindow.xy));
  col += stones.a * (uSkyLow * (.03 + .12 * edge) + glow * (.05 + .5 * edge) * mix(vec3(.35, .95, 1.05), vec3(.85, .55, 1.15), stones.a) * stones.a);
  gl_FragColor = vec4(shadeFinish(col, vW), 1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`,Q={meters:45,side:2048,parts:4};function et(e,t,r,a,o){let c=a?null:function(e,t,r){let{side:i,meters:a,parts:o}=Q,s=new m(i,i,{depthBuffer:!1,generateMipmaps:!1,minFilter:b,magFilter:v,colorSpace:C,wrapS:u,wrapT:u,anisotropy:r}),c=new g(2,2),d=new S({name:`stones once`,toneMapped:!1,depthTest:!1,depthWrite:!1,uniforms:{uPlan:{value:t}},vertexShader:`varying vec2 vP; void main() { vP = position.xy; gl_Position = vec4(position.xy, 0., 1.); }`,fragmentShader:`${q}
    ${Z}
    varying vec2 vP; void main() { vec2 p = vP * ${(a/2).toFixed(2)}, lean; gl_FragColor = stonesAt(p, dFdx(p), dFdy(p), lean); }`}),f=new x(c,d),p=new l,h=new n,_=e.getRenderTarget(),y=e.autoClear;f.frustumCulled=!1,p.add(f),e.autoClear=!1,s.scissorTest=!0;for(let t=0;t<o;t++)s.scissor.set(0,t*i/o,i,i/o),s.texture.generateMipmaps=t===o-1,e.setRenderTarget(s),e.render(p,h);return e.setRenderTarget(_),e.autoClear=y,c.dispose(),d.dispose(),s}(e,t,o),d=new s(75,48).rotateX(-Math.PI/2),f=new S({name:`mosaic`,defines:a?{}:{BAKED:Q.meters},uniforms:{...i,uGlass:{value:r},uFall:{value:[X.x,X.z,X.wide,X.long]},uWindow:{value:[U.x,U.y,U.z,U.r]},...c?{uStones:{value:c.texture}}:{uPlan:{value:t}}},vertexShader:ue,fragmentShader:de}),p=new x(d,f);return p.name=`floor`,p.frustumCulled=!1,{mesh:p,bytes:c?Q.side**2*4*4/3:0,dispose(){d.dispose(),f.dispose(),c?.dispose()}}}var tt=`
attribute vec2 aMeter, aKind; uniform vec4 uSwing[SPONGES]; attribute vec4 aTint; varying vec3 vW, vN; varying vec2 vM; varying vec4 vTint; varying vec2 vKind;
void main() {
  vW = position;
  // uSwing: middle of a sponge (x, z), how much it is pressed now, and its height. It gets flat and wide, and swings back.
  if (aKind.x < .5 && aKind.y > .5) { vec4 s = uSwing[int(aKind.y) - 1]; vW.y *= 1. - .22 * s.z; vW.xz = s.xy + (vW.xz - s.xy) * (1. + .16 * s.z * smoothstep(0., s.w, position.y)); }
  vN = normal; vM = aMeter; vTint = aTint; vKind = aKind; gl_Position = projectionMatrix * viewMatrix * vec4(vW, 1.); }`,nt=`
#define SHADE_FRAGMENT
${r}
${q}
${J}
uniform sampler2D uGlass; varying vec3 vW, vN; varying vec2 vM; varying vec4 vTint; varying vec2 vKind;
void main() {
  shadeSee(vW);
  vec3 n = normalize(vN), v = normalize(cameraPosition - vW), col; if (dot(n, v) < 0.) n = -n;
  if (vKind.x > .5) {
    vec4 pane = texture2D(uGlass, vM); if (pane.a < .5) discard; float lead = 1. - smoothstep(.02, .10, max(pane.r, max(pane.g, pane.b))), net = waterNet(vW.xy * .8 + vW.z * .6);
    vec3 glass = pane.rgb * vTint.rgb; float against = .55 + .45 * max(dot(-v, uKey), 0.);
    col = glass * (uFillUp * .5 + uFront * .15 + uKeyColor * against * (.42 + .75 * net) + vKind.y * .12); col = mix(col, vec3(.05, .07, .12) * shadeLight(vW, n), lead) + skyMirror(reflect(-v, n), .35) * mix(.03, .10, lead);
  } else {
    vec2 dx = dFdx(vM), dy = dFdy(vM), px = max(abs(dx) + abs(dy), vec2(1e-4)); Stone s = wallStone(vM, floor(vTint.b * 40.)); float far = smoothstep(.3, 1., max(px.x / LEN, px.y / ROW)), stone = stoneCover(s, px), a = s.id;
    vec3 own = vTint.rgb * (.76 + .48 * fract(a * 57.3)) * mix(vec3(.92, 1.02, 1.06), vec3(1.07, 1., .9), fract(a * 91.7)); own *= 1. + .12 * streaks(s); own = mix(own, vec3(.80, .93, .88), step(.92, a) * .5); own = mix(own, vTint.rgb, far);
    vec3 t = normalize(cross(vec3(0., 1., .001), n)), u = cross(n, t); vec2 lean = stoneLean(s) * (1. - far) * stone * 1.6; n = normalize(n - t * lean.x - u * lean.y);
    col = mix(vec3(.30, .36, .38), own, stone) * (shadeLight(vW, n) + uKeyColor * waterNet(vW.xz + vW.y * .5) * .22 * max(n.y + .3, 0.)) + stone * skyMirror(reflect(-v, n), .3) * .08;
  }
  // The great window is the lamp of this world: no haze lies over it.
  col *= vTint.a; gl_FragColor = vec4(vKind.y > .5 ? shadeGrade(col) : shadeFinish(col, vW), 1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`,rt=(e,t)=>new S({name:`glass and stones`,defines:{SPONGES:Math.max(1,t.length)},vertexShader:tt,fragmentShader:nt,side:2,uniforms:{...i,uGlass:{value:e},uSwing:{value:t.map(e=>new ut(e.pos[0],e.pos[2],0,e.h))}}});function it(e){let t=e.uniforms.uSwing.value,n=t.map(()=>9);return(e,r)=>{for(let e of r)if(e.type===`bounce`||e.type===`ballBounce`){let r=t.reduce((n,r,i)=>Math.hypot(r.x-e.pos[0],r.y-e.pos[2])<Math.hypot(t[n].x-e.pos[0],t[n].y-e.pos[2])?i:n,0);Math.hypot(t[r].x-e.pos[0],t[r].y-e.pos[2])<3&&(n[r]=0)}t.forEach((t,r)=>{n[r]+=e,t.z=Math.exp(-n[r]*4)*Math.cos(n[r]*19)*Math.min(1,n[r]*14)})}}var $=`#include <tonemapping_fragment>
#include <colorspace_fragment>`;function at(){let e=new o(120,24,12),t=new S({name:`sea`,side:1,depthWrite:!1,uniforms:{...i},vertexShader:`varying vec3 vP; void main() { vP = position; vec4 p = projectionMatrix * vec4(mat3(viewMatrix) * position, 1.); gl_Position = p.xyww; }`,fragmentShader:`#define SHADE_FRAGMENT
    ${r}
    ${J}
    varying vec3 vP; void main() { vec3 d = normalize(vP); float up = max(d.y, 0.), sun = max(dot(d, uKey), 0.);
      vec3 col = mix(uHazeColor, uSkyHigh, smoothstep(0., .55, up)); col = mix(col, uSkyLow * 1.25, smoothstep(.45, 1., up) * .8 + pow(sun, 5.) * .5);
      // The surface from below: a net of light that gets smaller toward the horizon.
      col += uKeyColor * waterNet(d.xz / max(d.y, .12) * 2.2) * smoothstep(.16, .6, up) * .42;
      gl_FragColor = vec4(shadeGrade(col), 1.);
      ${$.replace(`
`,`
      `)}
    }`}),n=new x(e,t);return n.name=`sky`,n.frustumCulled=!1,n.renderOrder=-1,{mesh:n,dispose(){e.dispose(),t.dispose()}}}function ot(e){let t=new z,n=[],o=[],s=[],c=[],l=[];e.forEach((e,t)=>{for(let[r,i]of[[-1,0],[1,0],[1,1],[-1,1]])n.push(...e.from),o.push(...e.to),s.push(...e.color),c.push(r,i,e.wide,t);l.push(...[0,1,2,0,2,3].map(e=>e+t*4))});for(let[e,r,i]of[[`position`,n,3],[`aTo`,o,3],[`aColor`,s,3],[`aAt`,c,4]])t.setAttribute(e,new a(new Float32Array(r),i));t.setIndex(l);let u=new S({name:`rays`,transparent:!0,depthWrite:!1,side:2,blending:2,uniforms:{...i},vertexShader:`${r}
    attribute vec3 aTo, aColor; attribute vec4 aAt; varying vec3 vC; varying vec2 vAt; void main() { vec3 p = mix(position, aTo, aAt.y), side = normalize(cross(aTo - position, cameraPosition - p)); vAt = aAt.xy; vC = aColor * (.75 + .25 * sin(uTime * (.35 + aAt.w * .07) + aAt.w * 2.1)); gl_Position = projectionMatrix * viewMatrix * vec4(p + side * aAt.x * aAt.z * mix(.45, 1., aAt.y), 1.); }`,fragmentShader:`
    varying vec3 vC; varying vec2 vAt; void main() { float s = 1. - vAt.x * vAt.x; gl_FragColor = vec4(vC * s * s * (1. - smoothstep(.55, 1., vAt.y)) * smoothstep(.12, .6, vAt.y), 1.);
      ${$.replace(`
`,`
      `)}
    }`}),d=new x(t,u);return d.name=`rays`,d.frustumCulled=!1,d.renderOrder=3,{mesh:d,dispose(){t.dispose(),u.dispose()}}}function st(e,t){let n=new f,o=new Float32Array(e.length*t*4);e.forEach(([e,n],r)=>{for(let i=0;i<t;i++){let a=Math.sin((r*t+i)*12.9898)*43758.5;o.set([e,n,i/t+(a-Math.floor(a))*.09,a-Math.floor(a)],(r*t+i)*4)}}),n.setAttribute(`position`,new a(new Float32Array([-1,-1,0,1,-1,0,1,1,0,-1,1,0]),3)),n.setAttribute(`aOwn`,new y(o,4)),n.setIndex([0,1,2,0,2,3]),n.instanceCount=e.length*t;let s=new S({name:`bubbles`,transparent:!0,depthWrite:!1,blending:5,blendSrc:201,blendDst:205,uniforms:{...i},vertexShader:`${r}
    attribute vec4 aOwn; varying vec2 vAt; varying vec3 vW; void main() { float up = fract(aOwn.z + uTime * .055), big = (.07 + .17 * aOwn.w * aOwn.w) * smoothstep(0., .06, up) * (.8 + .5 * up); vec3 at = vec3(aOwn.x, up * 13., aOwn.y) + vec3(sin(uTime * 1.3 + aOwn.w * 40. + up * 9.), 0., cos(uTime * 1.1 + aOwn.w * 60. + up * 8.)) * (.12 + .5 * up);
      vAt = position.xy; vW = at; vec4 p = viewMatrix * vec4(at, 1.); p.xy += position.xy * big * smoothstep(2.5, 5., -p.z); gl_Position = projectionMatrix * p; }`,fragmentShader:`#define SHADE_FRAGMENT
    ${r}
    varying vec2 vAt; varying vec3 vW; void main() { float d = length(vAt); if (d > 1.) discard; float rim = smoothstep(.55, .95, d) * (1. - smoothstep(.93, 1., d)), dot1 = 1. - smoothstep(.12, .24, distance(vAt, vec2(-.36, .40))), low = smoothstep(.5, .9, d) * (1. - smoothstep(-.7, .2, vAt.y));
      vec4 c = vec4(vec3(.75, .95, 1.) * (rim * .75 + low * .25) + vec3(1.4) * dot1, .10 + rim * .5 + dot1 * .8); gl_FragColor = shadeBlend(c, vW);
      ${$.replace(`
`,`
      `)}
    }`}),c=new x(n,s);return c.name=`bubbles`,c.frustumCulled=!1,c.renderOrder=5,c.visible=!p(),{mesh:c,dispose(){n.dispose(),s.dispose()}}}var ct=[0,Math.sin(.82),-Math.cos(.82)],lt=[{at:[-.52,-.22],color:[.85,.25,.65]},{at:[.52,-.22],color:[.1,.75,.45]},{at:[-.42,.55],color:[.1,.65,.75]},{at:[.42,.55],color:[.85,.25,.65]}],t=async({renderer:e,tier:t,spec:n,rest:r})=>{let a=new d,o=[],s=e=>(o.push(e),e),c=()=>{for(let e of o)e.dispose()},l=t===`low`,u=ae[t].picture,f=t===`high`?8:l?2:4,p=_(t);p.catch(()=>{});try{let t=s(ie(u,f));await r(.3);let d=le(u,n);o.push(d),await r(.5);let m=s(rt(t,R(n))),h=it(m),g=new x(s(se(n)),m),_=new x(s(ce()),m);g.name=`things`,_.name=`reef`,ee(_),await r(.75);let v=s(et(e,d,t,!l,f));l&&d.dispose(),await r(.85);let y=s(at()),b=s(re(3,l?14:22)),S=s(st([[-17.5,-6],[17,-8],[-9,-20],[10,-21],[-20,9],[20,8],[6,19]],l?7:12)),C=s(ot([[-.75,.3,.9,.3,.7],[.75,.25,.2,.85,.55],[-.45,.75,.2,.75,.75],[.5,.72,.9,.35,.7]].map(([e,t,...n])=>({from:[U.x+e*U.r*.8,U.y+t*U.r*.8,U.z+1],to:[X.x+e*X.wide*1.25,0,X.z-t*X.long*.8],wide:3,color:n.map(e=>e*.11)})))),z=await p,T=s(te(z,n,.34)),{pos:E,turn:D,w:O,d:k,h:A}=n.jail,j=ne([{id:`jail`,look:`jail`,pos:E,turn:D,h:A,shape:{kind:`box`,w:O,d:k}}],()=>.9);return a.add(y.mesh,v.mesh,g,_,C.mesh,S.mesh,b.mesh,T.root),{root:a,bytes:z.bytes+v.bytes,glow:.12,opens:!0,jailOpens:!0,light(){i.uKey.value.set(...ct),i.uKeyColor.value.setRGB(1,1.06,1.02),i.uFillUp.value.setRGB(.3,.44,.56),i.uFillDown.value.setRGB(.15,.27,.34),i.uFront.value.setRGB(.56,.54,.54),i.uRimColor.value.setRGB(.6,1.05,1.3),i.uHazeColor.value.setRGB(.02,.19,.29),i.uHazeKey.value.setRGB(.06,.36,.42),i.uHaze.value.set(.012,20,.55),i.uSkyLow.value.setRGB(.35,.8,.95),i.uSkyHigh.value.setRGB(.012,.1,.24),i.uShadeTint.value.setRGB(.95,1,1.06),i.uLightTint.value.setRGB(1.02,1,.98),i.uGrade.value.set(1.12,1.08,.2,1),i.uShadeInk.value.set(.02,.05,.16,0)},frame(e,t,n,r,a,o){j.frame(e,o),T.hideJail(j.gone[0]),T.frame(e,t,n,a),h(e,n),b.frame(e,t),lt.forEach(({at:e,color:t},n)=>{i.uSpot.value[n].set(X.x+e[0]*X.wide,3.2,X.z+e[1]*X.long,.8),i.uSpotLook.value[n].set(...t,3.6)})},setTier(){},dispose:c}}catch(e){throw await p.catch(()=>{}),c(),e}};export{t as createWorld};