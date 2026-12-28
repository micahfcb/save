import{At as e,B as t,Ft as n,Jt as r,Lt as i,Nt as a,Ot as o,R as s,Rt as c,St as l,Tt as P,U as d,W as f,X as p,Xt as m,Zt as h,ht as g,mt as _,qt as v,tt as y,ut as b,vt as x,yt as S,zt as C}from"./scene-0nP_afjM.js";import{a as w,c as T,d as E,i as D,l as O,n as k,o as A,r as j,s as M,t as N,u}from"./plan-HQP5NkIA.js";var F=20,I=class e{data;n=0;constructor(e){this.data=new Float32Array(e*F)}add(e,t,n,r,i,a,o,s,c,l=0,P=Math.random(),d){if((this.n+1)*F>this.data.length){let e=new Float32Array(this.data.length*2);e.set(this.data),this.data=e}let f=this.data,p=this.n++*F;f[p]=e,f[p+1]=t,f[p+2]=r/2,f[p+3]=i/2,f[p+4]=Math.cos(n),f[p+5]=Math.sin(n),f[p+6]=a,f[p+7]=P,f[p+8]=o[0],f[p+9]=o[1],f[p+10]=o[2],f[p+11]=c,f[p+12]=s[0],f[p+13]=s[1],f[p+14]=s[2],f[p+15]=l,d?(f[p+16]=d[0],f[p+17]=d[1],f[p+18]=d[2],f[p+19]=d[3]):(f[p+16]=f[p+17]=-1e6,f[p+18]=f[p+19]=1e6)}rounded(t,n){let r=new e(this.n+4e3),i=(e,t)=>{let n=this.data,i=e*F;r.add(n[i]+t,n[i+1],Math.atan2(n[i+5],n[i+4]),n[i+2]*2,n[i+3]*2,n[i+6],n.subarray(i+8,i+11),n.subarray(i+12,i+15),n[i+11],n[i+15],n[i+7])};for(let e=0;e<this.n;e++){let r=this.data[e*F],a=this.data[e*F+2]*1.1+this.data[e*F+3]*2.5;i(e,0),r-a<t&&i(e,n),r+a>t+n&&i(e,-n)}return r}},L=`
precision highp float;
in vec4 aPlace, aWay, aInkA, aInkB, aClip; uniform vec4 uBox;
out vec2 vAt, vPos; flat out vec4 vInkA, vInkB, vClip; flat out vec4 vShape;
void main() {
  float reach = 1.08 + abs(aWay.z);
  vAt = position.xy * vec2(1.06, reach);
  vec2 along = aWay.xy, p = aPlace.xy + along * (vAt.x * aPlace.z) + vec2(-along.y, along.x) * (vAt.y * aPlace.w);
  vInkA = aInkA; vInkB = aInkB; vShape = vec4(aWay.z, aWay.w, aPlace.z / aPlace.w, aPlace.w); vPos = p; vClip = aClip;
  gl_Position = vec4((p - uBox.xy) / uBox.zw * 2. - 1., 0., 1.);
}`,R=`
precision highp float;
in vec2 vAt, vPos; flat in vec4 vInkA, vInkB, vClip, vShape;
uniform sampler2D uNoise;
layout(location = 0) out vec4 oColor; layout(location = 1) out vec4 oData;
void main() {
  if (vPos.x < vClip.x || vPos.y < vClip.y || vPos.x > vClip.z || vPos.y > vClip.w) discard;
  float s = vAt.x, bend = vShape.x, seed = vShape.y, slim = vShape.z, t = vAt.y - bend * (1. - s * s) + bend * .5;
  // Bristles run along the stroke. They come from one small noise picture, stretched.
  vec2 at = vec2(seed * 7.31, seed * 3.17);
  float fine = texture(uNoise, vec2(s * slim * .012, t * .11) + at).r, hair = texture(uNoise, vec2(s * slim * .03, t * .37) + at.yx).g, load = texture(uNoise, vec2(s * slim * .02, t * .045) + at * 1.7).b;
  float e = abs(t), start = 1. - (1. - smoothstep(-1., -.70, s)) * .45, tail = 1. - smoothstep(.55, 1., s) * .35, w = min(start, tail) * (.86 + .22 * load);
  float side = w - e, ends = min(s + 1. - (fine - .5) * .16 - e * e * .18, 1. - s - (hair - .3) * .42 - e * e * .10);
  float aa = max(fwidth(vAt.y), .02), cover = smoothstep(0., aa * 1.6, side) * smoothstep(0., max(fwidth(s) * 1.6, .015), ends);
  // The brush runs dry: gaps between the bristles near the end.
  cover *= mix(1., smoothstep(.28, .40, hair + (1. - smoothstep(.1, .95, s)) * .6), smoothstep(.0, .6, vInkA.a));
  if (cover < .01) discard;
  float ridge = (1. - smoothstep(.06, .34, side)) * .30, lump = smoothstep(.62, .92, s) * .22 * (1. - e * .5);
  float high = clamp(.30 + (fine - .5) * .55 + (hair - .5) * .40 + ridge + lump, 0., 1.);
  vec3 ink = mix(vInkA.rgb, vInkB.rgb, smoothstep(.50, .60, load + (hair - .5) * .35));
  ink *= .90 + .20 * hair;
  oColor = vec4(ink, cover); oData = vec4(high * vInkA.a, seed, vInkB.a, cover);
}`,z=`
precision highp float;
in vec2 vUv; uniform sampler2D uColor, uData; uniform vec2 uStep, uSlope;
layout(location = 0) out vec4 oColor;
void main() {
  #ifdef RELIEF
    vec4 d = texture(uData, vUv);
    float l = texture(uData, vUv - vec2(uStep.x, 0.)).r, r = texture(uData, vUv + vec2(uStep.x, 0.)).r, b = texture(uData, vUv - vec2(0., uStep.y)).r, t = texture(uData, vUv + vec2(0., uStep.y)).r;
    vec2 g = vec2(l - r, b - t) * uSlope; oColor = vec4(g / sqrt(1. + dot(g, g)) * .5 + .5, d.gb);
  #else
    oColor = vec4(texture(uColor, vUv).rgb, texture(uData, vUv).r);
  #endif
}`,B=6e3;function V(t){let s=function(){let e=new Uint8Array(262144),t=11,r=()=>(t=Math.imul(t,1664525)+0x3c6ef35f>>>0)/4294967296;for(let t=0;t<3;t++){let n=new Float32Array(65536),i=0;for(let e=0,a=[12,24,9][t],o=1;e<4;e++,a*=2,o*=.55){let e=Float32Array.from({length:a*a},r);i+=o;for(let t=0;t<256;t++)for(let r=0;r<256;r++){let i=r/256*a,s=t/256*a,c=i|0,l=s|0,P=i-c,d=s-l,f=P*P*(3-2*P),p=d*d*(3-2*d),m=(c+1)%a,h=(l+1)%a;n[t*256+r]+=o*((e[l*a+c]*(1-f)+e[l*a+m]*f)*(1-p)+(e[h*a+c]*(1-f)+e[h*a+m]*f)*p)}}for(let r=0;r<65536;r++)e[r*4+t]=Math.max(0,Math.min(255,((n[r]/i-.5)*1.9+.5)*255))}let i=new y(e,256,256,a);return i.wrapS=i.wrapT=n,i.magFilter=i.minFilter=x,i.needsUpdate=!0,i}(),P=new o(-1,1,1,-1,-1,1),f=new c,w=new c;f.matrixWorldAutoUpdate=w.matrixWorldAutoUpdate=!1;let T=new C({glslVersion:b,vertexShader:L,fragmentShader:R,uniforms:{uBox:{value:new m},uNoise:{value:s}},transparent:!0,blending:1,depthTest:!1,depthWrite:!1,toneMapped:!1}),E={uColor:{value:null},uData:{value:null},uStep:{value:new r},uSlope:{value:new r}},D=e=>new C({glslVersion:b,vertexShader:`out vec2 vUv; void main() { vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }`,fragmentShader:z,defines:e?{RELIEF:1}:{},uniforms:E,blending:0,depthTest:!1,depthWrite:!1,toneMapped:!1}),O=D(!1),k=D(!0),A=new e(2,2),j=new l(A,O);return j.frustumCulled=!1,w.add(j),{async paint(e,r,a,o){let{width:s,height:c,box:m}=e,y=t.getRenderTarget(),b=t.autoClear,C=[];try{let D=new h(s,c,{count:2,depthBuffer:!1,type:v,minFilter:x,magFilter:x,generateMipmaps:!1});C.push(D),D.textures[0].colorSpace=i;for(let t of D.textures)t.wrapS=e.round?n:p;let A=new g;C.push(A),A.setAttribute(`position`,new d(new Float32Array([-1,-1,0,1,-1,0,1,1,0,-1,1,0]),3)),A.setIndex([0,1,2,0,2,3]);let M=new Float32Array(B*F),N=[`aPlace`,`aWay`,`aInkA`,`aInkB`,`aClip`],u=N.map(()=>new _(new Float32Array(B*4),4));N.forEach((e,t)=>A.setAttribute(e,u[t]));let L=new l(A,T);L.frustumCulled=!1,f.add(L),T.uniforms.uBox.value.set(m.x,m.y,m.w,m.h);let R=new I(1);R.add(m.x+m.w/2,m.y+m.h/2,0,m.w*4,m.h*4,0,e.ground,e.ground,.001,0,.3);for(let n of[R,e.round?r.rounded(m.x,m.w):r])for(let e=0;e<n.n;e+=B){let r=Math.min(B,n.n-e);M.set(n.data.subarray(e*F,(e+r)*F)),u.forEach((e,t)=>{let n=e.array;for(let e=0;e<r;e++)for(let r=0;r<4;r++)n[e*4+r]=M[e*F+t*4+r];e.needsUpdate=!0}),A.instanceCount=r,t.setRenderTarget(D),t.autoClear=!1,n===R&&(t.setClearColor(0,0),t.clear(!0,!1,!1)),t.render(f,P),t.setRenderTarget(y),t.autoClear=b,await o()}f.remove(L),A.dispose();let z=e.reliefSize??1,V=(r,o,s,c)=>{let l=new h(o,s,{depthBuffer:!1,type:v,minFilter:S,magFilter:x,generateMipmaps:!0,anisotropy:a});return C.push(l),c&&(l.texture.colorSpace=i),l.texture.wrapS=e.round?n:p,E.uColor.value=D.textures[0],E.uData.value=D.textures[1],E.uStep.value.set(1/o,1/s),E.uSlope.value.set(e.relief*o/m.w/2,e.relief*s/m.h/2),j.material=r,t.setRenderTarget(l),t.autoClear=!0,t.render(w,P),t.setRenderTarget(y),t.autoClear=b,l},H=V(O,s,c,!0);await o();let U=V(k,Math.round(s*z),Math.round(c*z),!1);return D.dispose(),await o(),{color:H.texture,relief:U.texture,bytes:s*c*4*(1+z*z)*4/3,dispose(){H.dispose(),U.dispose()}}}catch(e){f.clear();for(let e of C)e.dispose();throw e}},dispose(){s.dispose(),T.dispose(),O.dispose(),k.dispose(),A.dispose()}}}var H=(e,t)=>({width:e,height:e,box:{x:-26,y:-26,w:52,h:52},ground:t,relief:.11,reliefSize:e>1600?.75:.5});function U(e,t,n,r){let i=Math.hypot(r[0],r[2]),a=r[0]/i,o=r[2]/i,s=r[1]/i,c=0;for(let r of n){let n=Math.cos(r.turn),i=Math.sin(r.turn),l=e-r.pos[0],P=t-r.pos[2],d=l*n+P*i,f=-l*i+P*n,p=a*n+o*i,m=-a*i+o*n,h=r.shape.kind===`box`?r.shape.w/2:r.shape.r*.9,g=r.shape.kind===`box`?r.shape.d/2:r.shape.r*.9,_=-1e9,v=1e9;for(let[e,t,n]of[[d,p,h],[f,m,g]]){if(Math.abs(t)<1e-6){Math.abs(e)>n&&(_=1,v=0);continue}let r=(-n-e)/t,i=(n-e)/t;_=Math.max(_,Math.min(r,i)),v=Math.min(v,Math.max(r,i))}if(v<Math.max(_,0))continue;let y=Math.max(_,0)*s;y<r.h&&(c=Math.max(c,1-u(r.h*.8,r.h,y)))}return c}function W(e,t,n){let r=99;for(let i of n){let n=Math.cos(i.turn),a=Math.sin(i.turn),o=e-i.pos[0],s=t-i.pos[2];r=Math.min(r,i.shape.kind===`round`?Math.hypot(o,s)-i.shape.r:Math.hypot(Math.max(Math.abs(o*n+s*a)-i.shape.w/2,0),Math.max(Math.abs(-o*a+s*n)-i.shape.d/2,0)))}return r}function G(e,t,{stone:n,joint:r,warm:i,pale:a,earth:o,grass:s,tip:c,night:l}){let P=new I(4e4),d=j(23),f={id:`jail`,look:``,pos:e.jail.pos,turn:e.jail.turn,shape:{kind:`box`,w:e.jail.w,d:e.jail.d},h:e.jail.h},p=[...e.solids,f],m=e.solids.find(e=>e.look===`fountain`)?.pos??[0,0,0],h=(e,t)=>{let n=Math.hypot(e-m[0],t-m[2]),r=(O(e*.5+9,t*.5)-.5)*1.6,i=3.3-Math.abs(e+Math.sin(t*.24)*.9)+r,a=1.7-Math.abs(t-3.4-Math.sin(e*.2)*1.6)+r;return Math.max(u(-.4,.4,9.6-n+r),u(-.35,.35,Math.min(i,25-Math.abs(t))),u(-.35,.35,a))},g=w([{x:-17,y:-16,r:5,power:2},{x:18,y:-17,r:5,power:-2},{x:-19,y:14,r:5.5,power:-2.1},{x:18,y:17,r:5.5,power:2},{x:-9,y:19,r:3.6,power:1.8},{x:10,y:21,r:3.6,power:-1.8},{x:-21,y:-2,r:4,power:1.8},{x:21,y:-1,r:4,power:-1.8}],(e,t)=>{let n=Math.hypot(e,t)||1;return[-t/n*.8+.2*Math.sin(t*.4),e/n*.8+.2*Math.sin(e*.4)]}),_=(e,n,r)=>{let i=U(n,r,p,t),a=1-u(0,.9,W(n,r,p));return T(T(e,T(D(e,.42),l,.35),i*.85),D(e,.3),a*.8)},v=(e,t)=>N(s,.18+O(e*.16,t*.16)*.55+O(e*.6,t*.6+5)*.3);for(let e=0;e<6400;e++){let e=(d()*2-1)*26,t=(d()*2-1)*26,[n,i]=g(e,t),a=h(e,t);P.add(e,t,Math.atan2(i,n),2.6,.7,0,_(E(T(D(v(e,t),.75),r,a),d),e,t),_(E(T(D(v(e,t),.85),D(r,1.3),a),d),e,t),.35,d(),d())}for(let e=0;e<5200;e++){let e=(d()*2-1)*26,t=(d()*2-1)*26;if(h(e,t)>.55)continue;let n=d()<.2?T(v(e,t),c,.35+d()*.3):v(e,t),r=.75+d()*.5,i=.17+d()*.12,a=d();A(g,e,t,r,5,(e,t,o,l,f)=>{if(h(e,t)>.62)return!1;let p=_(E(T(n,v(e,t),.4),d,.2),e,t);P.add(e,t,o,r*1.15,i,l*r/i*.4,p,T(p,_(d()<.3?c:s[0],e,t),.3),.7+d()*.3,(a+f*.2)%1,d())})}let y=t[0]/Math.hypot(t[0],t[2]),b=t[2]/Math.hypot(t[0],t[2]),x=(e,t,r,s,c)=>{if(h(e,t)<.45+d()*.2||W(e,t,p)<0)return;let l=O(e*.22+31,t*.22),f=T(N(n,k(O(e*.35,t*.35+3)*.75+d()*.35)),N(o,d()),u(.45,.8,l)*.8),m=_(E(d()<.02?i:f,d,.2),e,t);P.add(e,t,r+(d()-.5)*.14,s,c,(d()-.5)*.3,D(m,.8),D(m,.74),.5,d(),d()),P.add(e+y*.02,t+b*.02,r+(d()-.5)*.14,s*.86,c*.78,(d()-.5)*.4,m,T(m,_(a,e,t),.1),.85,d(),d()),d()<.25&&P.add(e+y*c*.2,t+b*c*.2,r+(d()-.5)*.3,s*.5,c*.26,.1,T(m,_(a,e,t),.22),T(m,_(a,e,t),.4),.8,d(),d())};for(let e=2.5;e<11.1;e+=.43){let t=Math.round(e*6.283/.58),n=d();for(let r=0;r<t;r++){let i=(r+n+(d()-.5)*.12)/t*6.283;x(m[0]+Math.cos(i)*e,m[2]+Math.sin(i)*e,i+1.571,.56,.42)}}for(let e=-26;e<26;e+=.43){let t=d()*.5;for(let n=-4.6;n<4.6;n+=.58)Math.hypot(n-m[0],e-m[2])>10.799999999999999&&x(n+t-.25,e,(d()-.5)*.1,.56,.42)}for(let e=-26;e<26;e+=.43){let t=d()*.5;for(let n=-.6;n<7.6;n+=.58)Math.hypot(e-m[0],n-m[2])>10.799999999999999&&Math.abs(e)>4.6&&x(e,n+t-.25,1.571+(d()-.5)*.1,.56,.42)}for(let e=0;e<1300;e++){let e=(d()*2-1)*26,t=(d()*2-1)*26,n=h(e,t);if(n>.2&&(n>.8||d()<.4))continue;let[r,i]=g(e,t),o=_(E(d()<.12?M(`#f0c95e`):d()<.1?M(`#e8a0b8`):c,d,.2),e,t);P.add(e,t,Math.atan2(i,r)+(d()-.5)*.7,.42,.075,(d()-.5)*2,o,T(o,a,.3),1,d(),d())}return P}var K=`${s}
varying vec3 vW; varying vec2 vAt;
void main() { vW = (modelMatrix * vec4(position, 1.)).xyz; vAt = vW.xz / ${52 .toFixed(1)} + .5; gl_Position = projectionMatrix * viewMatrix * vec4(vW, 1.); }`,q=`
#define SHADE_FRAGMENT
${s}
uniform sampler2D uColor, uRelief; uniform float uWet; varying vec3 vW; varying vec2 vAt;
void main() {
  vec4 c = texture2D(uColor, vAt), r = texture2D(uRelief, vAt); vec2 flip = 1. - 2. * mod(floor(vAt), 2.), tilt = (r.rg * 2. - 1.) * flip * 1.5;
  vec3 n = normalize(vec3(tilt.x, 1., tilt.y)), view = normalize(cameraPosition - vW), albedo = c.rgb;
  vec3 front = normalize(vec3(.5, .55, .7) * mat3(viewMatrix));
  vec3 light = uKeyColor * max(dot(n, uKey) * 1.45 - .28, 0.) + uFillUp * .8 + uFront * max(dot(n, front), 0.) * .7;
  vec3 col = albedo * light;
  // Wet paint: only the ridges shine.
  float wet = pow(max(dot(n, normalize(uKey + view)), 0.), 26.) * c.a;
  col += uKeyColor * wet * .30;
  // After rain the stones carry the sky, most of all far away.
  col += skyMirror(reflect(-view, normalize(mix(vec3(0., 1., 0.), n, .5))), .55) * uWet * c.a * (.05 + .5 * pow(1. - max(dot(n, view), 0.), 4.));
  // Lantern light lies on the ground in strokes. Its edge moves by a hand's width at most, because the edge is a rule of the game.
  for (int i = 0; i < 6; i++) {
    float on = uSpot[i].w; if (on <= .002) continue;
    vec2 to = uSpot[i].xz - vW.xz; float R = uSpotLook[i].w, d = length(to) + (r.b - .5) * .34, inside = (1. - smoothstep(R - .05, R + .05, d)) * on; if (inside <= 0.) continue;
    float near = 1. - smoothstep(0., R, d), ridge = max(dot(normalize(vec3(to.x, 1.8, to.y)), n) * 1.6 - .5, 0.), band = smoothstep(R - .6, R - .2, d);
    // Gold on blue stone would only turn gray, so the light brings its own pigment.
    float tone = dot(albedo, vec3(.3, .5, .2)); vec3 warm = mix(albedo, vec3(1., .60, .24) * (tone * 1.45 + .03), .68), gold = uSpotLook[i].rgb;
    vec3 lit = warm * gold * (.50 + 1.35 * near * near + .28 * band * (.4 + r.b)) * (.45 + .75 * ridge) + warm * light * .35; col = mix(col, lit, inside);
  }
  gl_FragColor = vec4(shadeFinish(col, vW), 1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;function J(e,n,r){for(let t of[e.color,e.relief])t.wrapS=t.wrapT=P;let i=new f;i.setAttribute(`position`,new d(new Float32Array([-n,0,-n,-n,0,n,n,0,n,n,0,-n]),3)),i.setIndex([0,1,2,0,2,3]);let a=new C({vertexShader:K,fragmentShader:q,uniforms:{...t,uColor:{value:e.color},uRelief:{value:e.relief},uWet:{value:r}}}),o=new l(i,a);return o.name=`ground`,o.frustumCulled=!1,{mesh:o,dispose(){i.dispose(),a.dispose()}}}export{I as a,U as i,H as n,V as o,G as r,J as t};