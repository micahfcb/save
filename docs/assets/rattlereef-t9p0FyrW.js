import{B as e,Ct as t,It as n,R as r,St as i,U as a,W as o,Wt as s,Y as c,Z as l,dt as u,gt as d,jt as f,n as p,xt as m,zt as h}from"./scene-0nP_afjM.js";import{n as g}from"./home-DvjrDgl7.js";import{t as _}from"./away-BSTb4rS5.js";import{s as v}from"./model-Ct9KGBSr.js";import{n as y}from"./pieces-Bj5CMFVo.js";import{n as b,t as x}from"./forge-B0-KhgjJ.js";var S=`
float speck(vec3 p) { p = fract(p * .1031); p += dot(p, p.yzx + 33.33); return fract((p.x + p.y) * p.z); }
float ripples(vec2 p) {
  vec2 q = p * .56 + vec2(sin(p.y * .36 + uTime * .37), cos(p.x * .32 - uTime * .30)) * .84;
  float a = sin(q.x * 2.6 + sin(q.y * 1.26) * 1.85 + uTime * .42);
  float b = sin(q.y * 2.15 - cos(q.x * 1.4) * 1.9 - uTime * .29);
  return pow(max(0., 1. - abs(a + b * .53)), 4.0) * (.77 + .23 * sin(p.x * .26 + p.y * .23));
}
`;function C(t=!1){return new h({name:t?`felt kelp`:`reef velvet`,vertexColors:!0,uniforms:e,defines:t?{KELP:1}:{},side:2,vertexShader:`
      uniform float uTime;
      attribute vec4 aStuff;
      varying vec3 vP, vN, vColor;
      varying vec2 vMaterial;
      void main() {
        vec3 p = position;
        #ifdef KELP
        p.x += sin(uTime * 1.17 + p.z * .23 + p.y * .54) * aStuff.w * .52;
        p.z += cos(uTime * .85 + p.x * .11 + p.y * .41) * aStuff.w * .41;
        #endif
        vec4 w = modelMatrix * vec4(p, 1.);
        vP = w.xyz; vN = normalize(mat3(modelMatrix) * normal); vColor = color; vMaterial = aStuff.xy;
        gl_Position = projectionMatrix * viewMatrix * w;
      }
    `,fragmentShader:`
      #define SHADE_FRAGMENT
      ${r}
      ${S}
      varying vec3 vP, vN, vColor;
      varying vec2 vMaterial;
      void main() {
        vec3 n = normalize(vN), v = normalize(cameraPosition - vP);
        if (dot(n, v) < 0.) n = -n;
        float edge = pow(1. - max(0., dot(v, n)), 2.3), close = 1. - smoothstep(.015, .065, length(fwidth(vP)));
        float pile = (speck(floor(vP * 87.)) - .5) * close;
        float mottled = sin(vP.x * 5.2 + sin(vP.y * 6.7)) * sin(vP.z * 4.7 + vP.y * 7.3);
        vec3 base = vColor * (1. + pile * .23 + mottled * .055);
        vec3 nap = (vColor + vec3(.02, .045, .052)) * edge * (.22 + .25 * max(0., dot(uKey, n)));
        vec3 washed = vec3(.17,.41,.40) * ripples(vP.xz + vP.y * .6) * (.04 + .12 * max(n.y, 0.));
        float shine = vMaterial.x > 2.5 ? .55 : .04;
        vec3 light = (base * (shadeLight(vP, n) + washed) + nap + vColor * shine) * vMaterial.y;
        gl_FragColor = vec4(shadeFinish(light, vP), 1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }
    `})}var w=Math.PI*2,T=1.72,E=1.58,D=1.48,O=new l(`#6effcf`),k=new l(`#a6d8ff`),A=new l(`#ffd782`),j=new l(`#dea0f8`),M=(e,t=0)=>({c:e,k:t}),N=(e,t)=>Array.from({length:e},(n,r)=>t(r*w/e)),P=(e,t)=>Array.from({length:e+1},(n,r)=>t(r/e)),F=e=>Math.max(0,Math.min(1,e));function I(e,t){let n=new x(0,e),r=e?14:25,i=e?6:11,a=(e,n,r)=>{let i=1+.091*Math.sin(n*7),a=t?1:.94,o=Math.sin(n)*e*.86*i*a,s=.56+Math.cos(n)*e*.61*i*a,c=Math.sqrt(Math.max(0,1-e*e));return[o,r?.075+(t?.32:.12)*c:.079-.05*c,s]},o=t?[`#e089ab`,`#f2a8bb`,`#faaebe`]:[`#be749d`,`#d98fb4`,`#f8b1bd`],s=e=>n.net(Array.from({length:i+1},(t,n)=>N(r,t=>a(.001+n*.999/i,t,e))),(t,n)=>M(e?o[+((n+1)%7<2)]:o[2]),!0,!e);if(s(!0),s(!1),n.tube(N(r,e=>a(1,e,!0)),.042,5,M(o[2]),!0),t){for(let e of[-1,1])n.tube(P(7,t=>[e*.26+(t-.5)*.21,.2-.032*Math.sin(t*Math.PI),1.05+.031*Math.sin(t*Math.PI)]),.028,5,M(`#794670`));n.tube([[-.085,.207,1.077],[0,.184,1.114],[.082,.206,1.079]],.022,5,M(`#974c78`))}else n.egg([0,.2,.69],[.21,.205,.21],M(`#fcdf9e`,3),e?11:19,e?7:10);return n.done()}function L(r){let a=new u,o=new u,s=[new u,new u],c=new i(function(e){let t=new x(.36,e),n=e?24:44,r=(e,t)=>[Math.sin(e)*T,E+Math.cos(e)*D,t];t.tube(N(n,e=>r(e,0)),.185,e?6:10,M(`#2d9f9f`),!0),t.tube(N(n,e=>r(e,-.145)),.077,e?5:8,M(`#70e1cd`,3),!0);for(let n=0;n<8;n++){let i=n*w/8+.12;t.tube(P(4,e=>r(i+(e-.5)*.25,-.045)),.212,e?6:10,M(`#efbd72`));let a=r(i,-.17);t.egg([a[0],a[1],-.175],[.08,.082,.063],M(`#ffe6a1`,3),7,5)}for(let n of[-1,1])t.egg([n*1.14,.11,.015],[.73,.22,.57],M(`#287f87`),e?10:16,6,.64),t.tube([[n*1.35,.11,.28],[n*1.44,.69,.03],[n*1.6,1.04,.04]],.113,7,M(`#cda87d`));return t.done()}(r),C()),f=new i(function(e){let t=new x(0,e),n=e?12:20,r=(e,t)=>{let n=.99-.7*t**1.75;return[Math.sin(e)*T*n,E+Math.cos(e)*D*n-t*.34,.14+t*1.59]};for(let i=0;i<n;i++){let a=i*w/n,o=e?.49:.39;for(let n of[-1,1])t.tube(P(e?6:9,e=>r(a+n*e*o,e)),e?.018:.023,e?4:5,M(i%3?`#acc7b7`:`#c6d4b4`))}for(let e of[.045,.35,.67,.99])t.tube(N(n,t=>r(t,e)),.034,5,M(`#9dc5b9`),!0);let i=r(0,1);return t.egg([0,i[1]-.34,i[2]+.04],[.25,.32,.14],M(`#c9ad77`),12,8),t.done()}(r),C());c.name=`reef hoop`,f.name=`reef rope net`,o.add(c,f);let p=C(),h=I(r,!0),g=I(r,!1),_=s.map(e=>{let t=new i(g,p),n=new i(h,p);return n.position.y=.17,e.add(t,n),e.name=`reef sleepy clam`,n}),b=v(!r),S=y({gloss:.36,rim:.5}),L=new d(b,S,2);L.name=`reef rattles`,L.frustumCulled=!1;let R=new n(.75,1,r?26:40).rotateX(-Math.PI/2),z=new t({side:2,transparent:!0,blending:2,opacity:.81,depthWrite:!1,toneMapped:!1}),B=new d(R,z,20);B.name=`reef sound and aim rings`,B.frustumCulled=!1,B.renderOrder=3,a.add(o,...s,L,B);let V=new m,H=new m,U=new l,W=0,G=0,K=null,q=(e,t,n,r,i=1,a=0)=>{W>=20||r<=.005||(V.makeRotationY(a).multiply(H.makeScale(t,1,t*i)).setPosition(e[0],e[1],e[2]),B.setMatrixAt(W,V),B.setColorAt(W++,U.copy(n).multiplyScalar(r)))},J=(e,t,n)=>{for(let r=0;r<3;r++){let i=(t*1.75+r/3)%1,a=(1-i)**2*.75;q([e[0],.044+r*.012,e[2]],.65+i*2.9,n,a)}};return{root:a,frame(t,n,r){for(let e of n)e.type===`boss`&&e.what===`splash`&&e.pos&&(K={at:e.pos,time:t.time});let i=t.boss?.id===`rattle`?t.boss:null,c=i??t.idea,l=c?.parts,u=c?.x,d=l?.[1];if(a.visible=!!d,e.uSpot.value[0].set(0,-99,0,0),e.uSpot.value[1].set(0,-99,0,0),!l||!d||!u)return;W=G=0,o.position.set(...d.pos),o.rotation.y=Math.PI-d.heading;let p=d.act===`full`,m=p?.36+.11*Math.sin(r*11)*Math.exp(-d.t*.6):i?.act===`thread`?.29*F(i.t/i.dur):0;f.scale.z=1+m,f.rotation.y=p?.08*Math.sin(r*5.5):0;let h=u.dark??0;e.uSpot.value[0].set(d.pos[0],1.45,d.pos[2],.25+h*.25+Number(p)*.2),e.uSpotLook.value[0].set(.34,1.35,1.38,4.4);for(let t of[0,2]){let n=l[t];if(!n||n.act===`hidden`)continue;let i=n.act===`roll`,a=i||n.act===`back`,o=n.act===`rings`||n.act===`net`,s=n.act===`lies`?Math.PI-d.heading:Math.PI-n.heading,c=o||i?Math.sin(n.t*22)*.17:.08*Math.sin(r*3),f=Math.PI/2+(a?(i?4.2:5.1)*n.t:.2)+c,p=t===2?.99:1.1;V.makeRotationY(s).multiply(H.makeRotationX(f)).multiply(H.makeScale(p,p,p)).setPosition(n.pos[0],n.pos[1]+.52+(n.act===`held`?.19:0),n.pos[2]),L.setMatrixAt(G++,V),(o||i)&&J(n.pos,n.t,A),n.act===`lies`&&u.pick===t&&(e.uSpot.value[1].set(n.pos[0],1.04,n.pos[2],.23+h*.36),e.uSpotLook.value[1].set(1.4,.63,.32,3.6),q([n.pos[0],.054,n.pos[2]],.88,A,.25+.1*Math.sin(r*4)))}for(let e=0;e<2;e++){let t=l[e+3],n=s[e],i=_[e];if(n.visible=!!t&&t.act!==`hidden`,!t||!n.visible)continue;n.position.set(...t.pos),n.rotation.y=e===0?.15:-.2;let a=t.act===`rattle`;i.rotation.x=a?-.26-.23*Math.abs(Math.sin(t.t*21)):-.055-.031*Math.sin(r*1.8+e),a&&J(t.pos,t.t,j)}let g=l[u.pick??0];if(g?.act===`lies`&&u.near){let e=g.pos,t=d.pos[0]-e[0],n=d.pos[2]-e[2],r=Math.min(8,Math.ceil(Math.hypot(t,n)*1.06));for(let i=0;i<r;i++){let a=(i+.8)/r,o=u.ok?O:k;q([e[0]+t*a,.045,e[2]+n*a],.095+a*.13,o,(u.ok?.76:.27)*(1-a*.31),1.22,Math.PI-d.heading)}}if(K&&t.time-K.time<.72){let e=F((t.time-K.time)/.72);q([K.at[0],.079,K.at[2]],1.14+4*e,k,(1-e)*.73),q([K.at[0],.059,K.at[2]],.44+2.7*e,O,(1-e)*.53)}L.count=G,B.count=W,L.instanceMatrix.needsUpdate=B.instanceMatrix.needsUpdate=!0,B.instanceColor&&(B.instanceColor.needsUpdate=!0)},dispose(){e.uSpot.value[0].set(0,-99,0,0),e.uSpot.value[1].set(0,-99,0,0);for(let e of[c,f,L,B])e.geometry.dispose(),e.material.dispose();for(let e of[L,B])e.dispose();p.dispose(),h.dispose(),g.dispose(),a.clear()}}}var R=Math.PI*2,z=`#3e8c97`,B=(e,t=0,n=0)=>({c:e,m:t,k:n}),V=(e,t)=>Array.from({length:e},(n,r)=>t(r/e*R,r));function H(e,t,n,r,i,a,o){e.place(b(t,.12,n,i,r)),e.egg([0,0,0],[.34,.17,.34],B(a),o?8:12,6);for(let t=0;t<5;t++){let n=t*R/5,r=Math.sin(n),i=Math.cos(n);e.tube([[r*.16,.035,i*.16],[r*.53,0,i*.53],[r*.8,-.04,i*.8]],e=>.19-e*.12,o?5:7,B(a)),o||e.egg([r*.41,.12,i*.41],[.042,.041,.044],B(`#ffdca4`),5,4)}}function U(e,t,n,r,i){let a=[`#28797d`,`#3d9a96`,`#6db7a5`,`#3b808a`],o=i?3:5,s=i?8:13;for(let c=0;c<o;c++){let o=r+c*1.64,l=4.1+((c*3+r)*.67%1+1)%1*2.8,u=(c%2?1:-1)*(.68+c*.13);e.place(b(t+c*.28,0,n+c%2*.62,o));let d=(e,t,n=0)=>{let r=(.05+Math.sin(Math.PI*e)**.72*.41)*(1-e*.3);return[u*e*e+Math.sin(e*5.3+c)*.34+t*r,e*l,e*e*.77+Math.cos(e*7)*t*.12+n]},f=(t,n,r)=>e.net(Array.from({length:s+1},(e,r)=>[-t,0,t].map(e=>d(r/s,e,n))),e=>B(r,(e/s)**1.3));f(1,0,a[c%a.length]),i||f(.09,.027,a[(c+1)%a.length])}}function W(t,n){let a=new x(.85,n),o=new x(.95,n);t.solids.forEach((e,t)=>{e.look===`coral`&&function(e,t,n,r){let[i,,a]=t.pos,o=t.h,s=n%2?`#c45c9e`:`#e07992`,c=n%2?`#eb98c3`:`#f8a59b`,l=r?7:12;e.place(b(i,0,a,n*.76)),e.egg([0,.29,0],[1.65,.43,1.27],B(n%2?`#805680`:`#9d6684`),l,6,.8),e.tube([[0,.22,0],[-.14,1.05,0],[-.26,2.26,.01],[-.33,o-.6,.15],[-.49,o-.25,.24]],e=>.46-.22*e,l,B(s));for(let[t,n]of[-1,1,-1,1,1].entries()){let i=.77+t*.48,a=n*(.85+t%3*.21),u=t%2?.5:-.56,d=[a*1.1,Math.min(o-.24,i+1.43),u],f=[-.08,i,0],p=[a*.66,i+.5,u*.59],m=[a,d[1]-.39,u*.84];if(e.tube([f,p,m,d],e=>.33-.17*e,l,B(s)),e.egg(d,[.16,.19,.16],B(c),l,5),e.tube([[a*.8,i+.77,u*.69],[a*1.14,i+1,u*1.5],[a*1.2,Math.min(o-.1,i+1.25),u*1.42]],e=>.17-.06*e,r?5:8,B(c)),!r)for(let t=0;t<3;t++){let n=t*.79+.12,r=[d[0]+Math.sin(n)*.14,d[1]-.09+t*.035,d[2]+Math.cos(n)*.14];e.tube([r,[r[0]+.04,r[1]+.064,r[2]-.025]],.023,4,B(`#ffb9b1`))}}e.egg([-.49,o-.23,.24],[.25,.3,.24],B(c),l,6)}(a,e,t,n),e.look===`urchin`&&function(e,t,n,r){let[i,,a]=t.pos,o=n%2?`#3e4a94`:`#4c55a4`,s=n%2?`#8c88ca`:`#7598d2`;e.place(b(i,0,a,n*.31)),e.egg([0,.63,0],[1.36,.72,1.34],B(o),r?12:18,r?7:11,.93);let c=r?16:25;for(let t=0;t<c;t++){let n=t*2.39996,i=.18+t/c*1.15,a=Math.cos(i),o=Math.sin(i),l=.3+t%4*.065,u=[Math.cos(n)*a*1.24,.63+o*.67,Math.sin(n)*a*1.24],d=[Math.cos(n)*a*(1.28+l),.63+o*(.73+l),Math.sin(n)*a*(1.28+l)];e.tube([u,d],e=>.105-.052*e,r?4:6,B(s)),e.egg(d,[.077,.089,.077],B(t%5?s:`#ffd091`),r?5:7,4)}e.tube(V(r?15:23,e=>[Math.sin(e)*1.32,.38,Math.cos(e)*1.31]),.041,5,B(`#7c86bb`),!0)}(a,e,t,n),e.look===`sponge`&&function(e,t,n,r){let[i,,a]=t.pos,o=n%2?[`#8ebda6`,`#bcddae`,`#375572`]:[`#dbab72`,`#f2c18a`,`#865b85`];e.place(b(i,0,a,n*.8));for(let[t,[s,c,l,u]]of[[-.55,.07,3.9,.58],[.45,-.35,3.1,.53],[.1,.6,2.18,.58]].entries()){let d=b(i,0,a,n*.8).clone().multiply(b(s,0,c,0,1,0,(t-1)*.14)),f=r?11:18;e.place(d).lathe([[.05,.09],[u*.78,.11],[u*.81,l*.58],[u,l-.33],[u*1.04,l-.12],[u*.92,l],[u*.65,l-.1],[u*.6,l-.25]],f,e=>B(e>3?o[1]:o[0])),e.egg([0,l-.28,0],[u*.61,.1,u*.61],B(o[2]),f,4);for(let t=0;t<(r?4:8);t++){let n=t*2.26,r=.38+t*.41%(l-.52),i=u*(.76+r/l*.24);e.egg([Math.sin(n)*i,r,Math.cos(n)*i],[.081,.063,.081],B(o[t%2?1:2]),5,4)}}}(a,e,t,n)});for(let[e,[t,r]]of[[-10,-20.2],[-18,-14],[11.6,-20.4],[18,-11],[-18,7],[18,8],[-20,0],[20,0]].entries())U(o,t,r,e*.79,n);for(let e=0;e<28;e++){let t=e*R/28,r=23.1+e%4*1.55,i=Math.sin(t)*r,o=Math.cos(t)*r,s=e%3,c=.6+e%5*.23;a.place(b(i,0,o,t)),a.egg([0,c*.51,0],[2.2+e%4*.52,c,1.5+e%3*.62],B([`#3b7998`,`#386d94`,`#437e9b`][s]),n?10:16,n?6:9,.69),e%3==0&&a.egg([1,.25,.88],[.72,.33,.65],B([`#5a8aa6`,`#4c87a3`,`#68a1a7`][s]),n?7:11,6,.81)}for(let[e,[t,r]]of[[-5.7,7.8],[8.3,8.1],[-8.9,-8.1],[7.9,-11.4],[8.6,2.3],[-7.9,2.2],[-4.2,-12.4]].entries())H(a,t,r,.52+e%4*.2,e*.97,e%2?`#e698a0`:`#e9b283`,n);for(let e=0;e<17;e++){let t=e*R/17,r=36+e%4*3;a.place(b(Math.sin(t)*r,-.8,Math.cos(t)*r,t)),a.egg([0,3.2,0],[7.9,3.8+e%4*1.12,4.3],B(e%2?`#2d6191`:`#286d89`),n?9:15,n?6:10,.79)}let s=[[-.78,.03],[-.37,.32],[.18,.29],[.48,.11],[.91,.31],[.8,-.21],[.43,-.04],[.08,-.24],[-.39,-.18]];for(let e=0;e<(n?8:15);e++){let t=e*.41-.22,n=28+e%4*2.1,r=e%4?`#559ca9`:`#6fa5bc`;a.place(b(Math.sin(t)*n,6.1+e%5*1.2,-Math.cos(t)*n,-t,.64+e%4*.17,0,.1*Math.sin(e))),a.press(s,.048,B(r),B(z),!0),a.egg([-.4,.067,.049],[.029,.028,.023],B(`#95bec3`),5,4)}let l=new i(a.done(),C()),u=new i(o.done(),C(!0)),d=new i(new c(84,n?66:105).rotateX(-Math.PI/2),new h({name:`velvet sea bed`,uniforms:e,vertexShader:`varying vec3 vP; void main() { vec4 w=modelMatrix*vec4(position,1.); vP=w.xyz; gl_Position=projectionMatrix*viewMatrix*w; }`,fragmentShader:`
      #define SHADE_FRAGMENT
      ${r}
      ${S}
      varying vec3 vP;
      void main() {
        vec2 p=vP.xz;
        float field = exp(-dot(p, p)*.0019);
        float wave = .5+.5*sin(p.y*.61+sin(p.x*.26)*1.23+p.x*.13);
        float nap = 1.-smoothstep(.016,.085,length(fwidth(p)));
        float grain = speck(vec3(floor(p*126.),.3))-.5;
        float stitch = 1.-smoothstep(.037,.091,abs(length(p)-21.5));
        float dash = smoothstep(.19,.30,abs(fract(atan(p.y,p.x)*21.)-.5));
        vec3 color = mix(vec3(.017,.069,.108),vec3(.067,.240,.245),field)*(.80+wave*.27)+grain*nap*.032;
        color += vec3(.06,.17,.155)*ripples(p)*(.29+.39*field);
        color += vec3(.10,.28,.27)*stitch*dash*.48;
        gl_FragColor=vec4(shadeFinish(color * (shadeLight(vP,vec3(0.,1.,0.))*.53+.47),vP),1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }
    `}));return l.name=`reef plush corals`,u.name=`reef ribbon kelp`,d.name=`reef velvet sea bed`,{rocks:l,kelp:u,floor:d,dispose(){for(let e of[l,u,d])e.geometry.dispose(),e.material.dispose()}}}function G(t){let n=new s(91,35,20),c={value:0},l=new h({name:`reef surface rays`,side:1,depthWrite:!1,uniforms:{...e,uDark:c},vertexShader:`varying vec3 vP; void main() { vP=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`,fragmentShader:`
      #define SHADE_FRAGMENT
      ${r}
      varying vec3 vP;
      uniform float uDark;
      float beam(float x,float a,float w) { return exp(-pow((x-a)/w,2.)); }
      void main() {
        vec3 p=normalize(vP);
        vec3 color=mix(vec3(.035,.155,.218),vec3(.066,.37,.45),smoothstep(-.21,.50,p.y));
        float source=max(0.,dot(p,normalize(vec3(-.41,.81,-.42))));
        float shaft=p.x - p.y*.55 + .53 + .017*sin(uTime*.38+p.y*7.0);
        float ray=beam(shaft,-.20,.032)*.58+beam(shaft,-.06,.059)*.43+beam(shaft,.13,.039)*.51+beam(shaft,.29,.092)*.21+beam(shaft,.54,.065)*.27;
        ray*=smoothstep(-.16,.16,p.y)*(1.-smoothstep(-.58,.12,p.z));
        float glimmer=pow(.5+.5*sin((p.x+p.y*.25)*110.+sin(p.z*73.)*2.1+uTime*.22), 9.0)*pow(max(0.,p.y),5.3)*.075;
        color+=vec3(.27,.61,.58)*(ray*.48+pow(source,22.)*.36+glimmer);
        color*=1.-uDark*.45;
        gl_FragColor=vec4(shadeGrade(color),1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }
    `}),u=new i(n,l);u.name=`reef shimmering ocean`,u.frustumCulled=!1,u.renderOrder=-1;let d=new o,p=t?66:135,m=new Float32Array(p*3),g=new Float32Array(p);for(let e=0;e<p;e++){let t=e*Math.PI*(3-Math.sqrt(5)),n=4+32*(e*.7237%1)**.56;m.set([Math.cos(t)*n,e*.193%1*13,Math.sin(t)*n],e*3),g[e]=.25+e*.61%1*.77}d.setAttribute(`position`,new a(m,3)),d.setAttribute(`size`,new a(g,1));let _=new h({name:`reef rising sparkles`,uniforms:{...e,uDark:c},transparent:!0,depthWrite:!1,blending:2,vertexShader:`
      uniform float uTime; attribute float size; varying float vLife, vSize;
      void main() {
        float y=mod(position.y+uTime*(.22+size*.24),14.);
        vec3 p=vec3(position.x+sin(y*.5+position.z)*.36,y,position.z+cos(y*.64+position.x)*.19);
        vec4 q=modelViewMatrix*vec4(p,1.);
        vLife=smoothstep(0.,.65,y)*(1.-smoothstep(11.7,14.,y))*smoothstep(1.8,4.,-q.z); vSize=size;
        gl_PointSize=clamp((34.+size*85.)/max(-q.z,1.),1.,16.);
        gl_Position=projectionMatrix*q;
      }
    `,fragmentShader:`
      uniform float uDark; varying float vLife,vSize;
      void main() {
        vec2 p=(gl_PointCoord-.5)*2.; float r=length(p);
        float ring=exp(-pow((r-.67)*9.,2.))*.39+exp(-dot(p+vec2(.23,.18),p+vec2(.23,.18))*54.)*.64;
        float speck=max(0.,1.-r)*.81;
        gl_FragColor=vec4(vec3(.46,.85,.90),mix(speck,ring,smoothstep(.39,.65,vSize))*vLife*(.57-uDark*.20));
        #include <colorspace_fragment>
      }
    `}),v=new f(d,_);return v.frustumCulled=!1,v.name=`reef drifting bubbles`,{sky:u,sparkle:v,dark:e=>{c.value=e},dispose(){n.dispose(),l.dispose(),d.dispose(),_.dispose()}}}var K=async({tier:t,spec:n,rest:r})=>{let i=new u,a=[],o=p(t),s=t===`low`;i.name=`rattle reef`;let c=e=>(a.push(e),e),l=()=>{for(let e of a)e.dispose();i.clear()};o.catch(()=>{});try{let t=c(G(s));await r(.23);let a=c(W(n,s));await r(.59);let u=c(L(s));await r(.81);let d=await o,f=c(g(d,n,.42)),{pos:p,turn:m,w:h,d:v,h:y}=n.jail,b=_([{id:`jail`,look:`jail`,pos:p,turn:m,h:y,shape:{kind:`box`,w:h,d:v}}],()=>.9);return i.add(t.sky,a.floor,a.rocks,a.kelp,u.root,t.sparkle,f.root),{root:i,bytes:d.bytes,glow:.18,jailOpens:!0,light(){e.uKey.value.set(-.43,.81,.3).normalize(),e.uKeyColor.value.setRGB(.96,1.21,1.38),e.uFillUp.value.setRGB(.46,.65,.83),e.uFillDown.value.setRGB(.21,.37,.5),e.uFront.value.setRGB(.4,.53,.63),e.uRimColor.value.setRGB(.5,1.26,1.44),e.uHazeColor.value.setRGB(.025,.154,.235),e.uHazeKey.value.setRGB(.12,.43,.51),e.uHaze.value.set(.023,18,.68),e.uSkyLow.value.set(`#458eab`),e.uSkyHigh.value.set(`#2aa6bd`),e.uShadeTint.value.setRGB(.87,.98,1.11),e.uLightTint.value.setRGB(.99,1.03,1.05),e.uGrade.value.set(1.12,1.04,.3,1),e.uShadeInk.value.set(.009,.032,.063,0)},frame(n,r,i,a,o,s){let c=r.boss?.id===`rattle`?r.boss.x.dark??0:0;t.dark(c),e.uGrade.value.w=1-c*.23,e.uKeyColor.value.setRGB(.96-c*.24,1.21-c*.19,1.38-c*.16),b.frame(n,s),f.hideJail(b.gone[0]),f.frame(n,r,i,o),u.frame(r,i,o)},setTier(){},dispose:l}}catch(e){throw await o.catch(()=>{}),l(),e}};export{K as createWorld};