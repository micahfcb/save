import{At as e,B as t,Bt as n,Ct as r,R as i,St as a,Vt as o,Wt as s,Y as c,Yt as l,Z as u,dt as d,gt as f,n as p,pt as m,xt as C,zt as g}from"./scene-0nP_afjM.js";import{n as _}from"./home-DvjrDgl7.js";import{t as v}from"./away-BSTb4rS5.js";import{r as y}from"./ring-DCcZuJCT.js";import{n as b,t as x}from"./forge-B0-KhgjJ.js";import"./twist-DWqpo3dv.js";import{f as S,h}from"./model-rh5kHHo_.js";import{n as w,r as T}from"./pieces-Bj5CMFVo.js";var E=`
  varying vec3 vP;
  void main(){
    vec4 w=modelMatrix*vec4(position,1.);
    vP=w.xyz;
    gl_Position=projectionMatrix*viewMatrix*w;
  }`;function D(){let e=function(){let e=new a(new c(23.78,90).rotateX(-Math.PI*.5),new g({name:`fine cookie crumb and cream tributaries`,uniforms:t,vertexShader:E,fragmentShader:`
      #define SHADE_FRAGMENT
      ${i}
      varying vec3 vP;
      float hash(vec2 p){p=fract(p*.1063);p+=dot(p,p.yx+31.18);return fract(p.x*p.y);}
      void main(){
        vec2 p=vP.xz;
        float contour=length(p)+.75*sin(p.y*.27)+.33*cos(p.x*.51);
        float scuff=cos(p.x*.96+sin(p.y*.66)*1.5);
        float grits=(hash(floor(p*75.))-.5)*(1.-smoothstep(.03,.145,length(fwidth(p))));
        float large=hash(floor(p*12.))-.5;
        float inner=exp(-.002*(p.x*p.x+p.y*p.y));
        vec3 biscuit=mix(vec3(.225,.097,.063),vec3(.48,.244,.132),.43+.57*inner);
        biscuit+=vec3(.116,.064,.035)*(scuff*.29+grits*.96+large*.68);
        biscuit*=.62+.52*shadeLight(vP,vec3(0.,1.,0.));
        float side=abs(p.x+.6*sin(p.y*.18));
        float run=side-(10.9+1.49*sin(p.y*.284)+.31*sin(p.y*.87));
        float branch=1.-smoothstep(.83,1.05,abs(run));
        float bending=sin(p.y*3.8+sin(run*5.8)*1.46-uTime*2.0);
        float tiny=sin(p.y*5.9+run*9.1-uTime*1.8);
        float moat=smoothstep(22.6,23.7,contour);
        float flow=max(branch,moat*.56);
        vec3 cream=mix(vec3(.57,.51,.40),vec3(.91,.872,.77),min(1.,.61+.19*bending+.12*tiny));
        cream+=vec3(.122,.135,.15)*pow(.5+.5*bending,7.)*.43;
        biscuit=mix(biscuit,vec3(.267,.140,.078),max(.42*branch,.38*moat));
        vec3 c=mix(biscuit,cream,flow);
        float lip=exp(-pow((abs(run)-1.02)*8.,2.));
        c+=vec3(.098,.085,.068)*lip;
        gl_FragColor=vec4(shadeFinish(c,vP),1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`}));return e.name=`cookie crumb field and rippling cream rivers`,e}(),n=function(){let e=new a(new c(93,75).rotateX(-Math.PI*.5),new g({name:`canyon milk lake`,uniforms:t,vertexShader:E,fragmentShader:`
      #define SHADE_FRAGMENT
      ${i}
      varying vec3 vP;
      void main(){
        vec2 p=vP.xz;
        float wave=.5+.5*sin(p.x*.62+sin(p.y*.39+uTime*.71))*cos(p.y*.71-uTime*.81);
        float rim=27.+1.64*sin(atan(p.x,p.y)*5.3+.13);
        float eddy=.5+.5*sin(atan(p.x,p.y)*15.+length(p)*3.83-uTime*1.3);
        float shore=exp(-pow((length(p)-rim)*.36,2.));
        vec3 c=mix(vec3(.54,.62,.64),vec3(.93,.87,.73),wave*.38+.56);
        c+=vec3(.12,.16,.18)*pow(eddy,10.)*(.36+.62*shore);
        c+=vec3(.10,.068,.018)*exp(-pow((p.x+p.y*.52)*.039,2.));
        gl_FragColor=vec4(shadeFinish(c,vP),1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`}));return e.name=`milk lake around Cookie Canyon`,e.position.y=-1.04,e}(),r=new a(new s(118,28,15),new g({name:`cookie canyon soft blue sky`,side:1,depthWrite:!1,uniforms:t,vertexShader:`varying vec3 vP;void main(){vP=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,fragmentShader:`
      #define SHADE_FRAGMENT
      ${i}
      varying vec3 vP;
      void main(){
        vec3 p=normalize(vP);float y=smoothstep(-.07,.71,p.y);
        float sun=pow(max(0.,dot(p,normalize(vec3(-.53,.24,-.91)))),7.);
        vec3 c=mix(vec3(.86,.74,.62)+sun*vec3(.19,.11,.039),vec3(.26,.53,.70),y);
        float veil=sin(p.x*16.+p.z*10.+sin(p.y*31.)*.77)+.64*cos(p.y*38.+p.x*7.);
        c=mix(c,vec3(.91,.819,.73),smoothstep(.70,1.42,veil)*exp(-pow((p.y-.31)*3.9,2.))*.41);
        gl_FragColor=vec4(shadeGrade(c),1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`}));return r.name=`soft sky over the cocoa cliffs`,r.renderOrder=-1,r.frustumCulled=!1,{floor:e,lake:n,sky:r,dispose(){for(let t of[e,n,r])t.geometry.dispose(),t.material.dispose()}}}var O=(e,t=0)=>({c:e,k:t}),k=2*Math.PI,A=`#5f302a`,j=`#a76b4b`,M=`#ffe1ad`,N=`#a86171`,P=[`#5b3440`,`#723b3c`,`#884735`,`#734340`,`#9b5d49`,`#7b4445`,`#b16d4c`,`#a4614d`,`#ac704c`],F=[`#efcba9`,`#f8d5a5`,`#f5d5b8`,`#e9b58e`],I=(e,t)=>Array.from({length:e},(n,r)=>t(k*r/e));function L(e,t,n,r,i,a,o,s,c,l=!1){e.place(b(t,l?-1.1:-.035,n,r));let u=c?10:19,d=c?7:10,f=[1.03,.95,.98,.83,.84,.67,.67,.46,.24,.012],p=l?[`#654244`,`#77484c`,`#88534f`,`#995e52`,`#a96958`,`#bb7e60`]:P,m=[],C=.14+.23*(.5+.5*Math.sin(s*2.42));for(let e=0;e<d;e++){let t=e/(d-1),n=f[Math.round(t*(f.length-1))]+C*t**4;m.push(Array.from({length:u},(r,c)=>{let l=k*c/u,d=Math.cos(l),f=-Math.sin(l),p=1+(Math.sin(c*2.7+s)*.12+Math.sin(c*1.3+e*.45)*.12)*n-.022*Math.cos(e*2.8+c%2*3),m=Math.sin(t*1.4+s)*(.16+i*.055),C=t*o+Math.sin(l*2.1+s)*t*(.31+t*.4)+.11*Math.cos(c+t*7.3+s)*t;return[d*i*.5*n*p+m,C,f*a*.5*n*p+.24*Math.sin(t*3+s)*t]}))}let g=m.at(-1);m.push(g.map(([e,t,n])=>[e*.62,t+.1,n*.66]),g.map(()=>[0,o+.2,0])),e.net(m,e=>O(p[Math.min(p.length-1,Math.floor(e*(p.length-1)/(d-1)))]),!0);let _=l?0:c?3:7;for(let t=0;t<_;t++){let n=(t+.3)*k/_,r=.24+t%5*.115,s=t%2?`#70423a`:`#4d2b2d`,l=(f[Math.round(r*(f.length-1))]+C*r**4)*.408;e.egg([i*Math.cos(n)*l,r*o,a*Math.sin(n)*l],[.27+t%2*.09,.22,.17],O(s),c?6:10,5,.54)}}function R(e,t,n,r){let[i,,a]=t.pos;e.place(b(i,0,a,-t.turn));let o=t.h,s=r?14:28,c=r?8:18,l=[];for(let e=0;e<c;e++){let t=e/(c-1),n=1.42*(1-t)**.66*(.93+.1*Math.sin(t*2.7));l.push(Array.from({length:s},(e,r)=>{let i=k*r/s,a=Math.cos(i),c=-Math.sin(i),l=1+.12*Math.sin(i*8+t*5);return[a*n*l+t*t*.4,t*o+.09*Math.sin(i*8+t*5)*(1-t),c*n*l*.8]}))}e.net(l,(e,t)=>O(F[Math.floor((t+n%2*4)/2)%F.length],1),!0),e.egg([.42,o-.07,0],[.21,.3,.19],O(`#fff0c6`,1),r?8:13,7);for(let t of[-1,1])e.egg([t*.78,.16,.69],[.45,.25,.48],O(F[n%F.length],1),r?7:11,7,.72)}function z(e,t,n,r,i,a,o,s){e.place(b(t,i,n,r,a));let c=o?10:28,l=[[.1,.01],[1.23,.02],[1.37,.064],[1.42,.119],[1.39,.2],[1.29,.245],[1.23,.256],[.05,.263]];e.lathe(l,c,e=>O(e===2?j:e%2?`#885349`:A)),e.lathe([[.09,.24],[1.18,.25],[1.26,.32],[1.27,.45],[1.19,.52],[.1,.55]],c,e=>O(s&&e===2?N:M,1)),e.place(b(t,i+.49*a,n,r+.06,a)),e.lathe(l,c,e=>O(e===2?`#b77858`:e%2?`#8d5143`:`#6c3d34`));for(let t=0;t<(o?6:14);t++){let n=t*k/(o?6:14);e.egg([Math.sin(n)*1.02,.263,Math.cos(n)*1.02],[.11,.026,.115],O(t%2?`#b67b5c`:`#754738`),o?6:7,o?3:4,.55)}e.tube(I(c,e=>[Math.sin(e)*.66,.267,Math.cos(e)*.66]),.031,5,O(j),!0)}function B(e,n){let r=new x(.55,n),o=new x(.27,n);{let e=n?56:110;r.place(),r.lathe([[18.2,-1.3],[22.41,-1.24],[23.89,-.92],[24.22,-.6],[24.01,-.201],[23.62,-.012]],e,e=>O([`#603c41`,`#5c322d`,`#8f5043`,`#a0604f`,`#b47858`][e])),r.tube(I(e,e=>[23.91*Math.sin(e),-.43+.06*Math.cos(e*11),23.91*Math.cos(e)]),.052,6,O(`#b57d64`),!0)}for(let[t,i]of e.solids.entries()){let[e,,a]=i.pos;i.look===`cocoa`&&L(r,e,a,-i.turn,4,2.15,i.h,t,n),i.look===`creamrock`&&R(o,i,t,n),i.look===`waferrock`&&(z(o,e,a,t*.62,0,1.03,n,t%2==0),z(o,e+.09,a-.041,t*.77,.75,.96,n,t%2!=0))}for(let e=0;e<(n?11:21);e++){let t=(e+.23)*k/(n?11:21),i=26.5+e%4*4.65;L(r,Math.sin(t)*i,Math.cos(t)*i,t+.34,7.9+e%4*2.3,5.3+e%4,5.3+e%6*1.08,1.67*e,n,!0)}for(let e of[-1,1]){for(let t=0;t<(n?3:4);t++)z(o,e*(13.96+t*.8),-11.3-t*1.7,1.2+e*t*.28,0,.67+t*.1,n,t%2==0);for(let t=0;t<5;t++){let r=-10.12+t*4.2,i=e*(10.8+1.48*Math.sin(r*.284)-Math.cos(r*.2)*1.52);o.place(b(i,0,r,e*.41)),o.lathe([[.03,.008],[.57,.021],[.68,.061],[.64,.11],[.59,.155],[.08,.18]],n?10:17,e=>O(e<3?`#a5654e`:`#c88a63`))}}for(let e=0;e<(n?32:84);e++){let t=(e+.1)*2.399964,n=7.7+e%24*.64,r=Math.sin(t)*n,i=Math.cos(t)*n,a=.11+e%9*.038;o.place(b(r,0,i,t)),o.egg([0,.036,0],[a*1.8,a*.64,a*1.21],O([j,A,`#bd8666`,`#996947`,M][e%5],+(e%5==4)),8,5,.59)}let s=new g({name:`baked cocoa and whipped cream`,side:2,uniforms:t,vertexColors:!0,vertexShader:`
      attribute vec4 aStuff;
      varying vec3 vP,vN,vColor;varying vec4 vKind;
      void main(){
        vec4 w=modelMatrix*vec4(position,1.);
        vP=w.xyz;vN=normalize(mat3(modelMatrix)*normal);vColor=color;vKind=aStuff;
        gl_Position=projectionMatrix*viewMatrix*w;
      }`,fragmentShader:`
      #define SHADE_FRAGMENT
      ${i}
      varying vec3 vP,vN,vColor;varying vec4 vKind;
      float hash(vec3 p){p=fract(p*.1031);p+=dot(p,p.yzx+33.33);return fract((p.x+p.y)*p.z);}
      void main(){
        if(vP.y>.36)shadeSee(vP);
        vec3 normal=normalize(vN);
        if(!gl_FrontFacing)normal=-normal;
        vec3 eye=normalize(cameraPosition-vP);
        float soft=pow(1.-max(0.,dot(eye,normal)),2.);
        float fine=1.-smoothstep(.021,.102,length(fwidth(vP)));
        float grain=(hash(floor(vP*(vKind.x<.5?42.:95.)))-.5)*fine;
        float pores=step(.85,hash(floor(vP*19.)))*.054*fine;
        float oven=sin(vP.y*14.+sin(vP.x*1.6)*.55+cos(vP.z*.87)*.36)*.034;
        vec3 light=shadeLight(vP,normal)+soft*.21;
        vec3 surface=vColor*(light+grain*.22-pores);
        if(vKind.x>.5)surface=vColor*(light*.82 + .18+soft*.27+grain*.09);
        if(vKind.x<.5)surface+=vColor*oven;
        if(vKind.x>2.5)surface+=vColor*.35;
        gl_FragColor=vec4(shadeFinish(surface*vKind.y,vP),1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`}),c=new a(r.done(),s),l=new a(o.done(),s);return c.name=`cocoa hoodoos and canyon ledges`,l.name=`meringue and sandwich wafers`,y(c),y(l),{cliffs:c,details:l,dispose(){c.geometry.dispose(),l.geometry.dispose(),s.dispose()}}}var V=14.6,H=3.65,U=e=>Math.min(1,Math.max(0,e));function W(n){let o=new d,c=new a(new e(1,1,n?14:22,n?23:34),new g({name:`moving cream-colored milk flood`,side:2,transparent:!0,depthWrite:!1,uniforms:{...t,uAge:{value:0},uWet:{value:0}},vertexShader:`
      uniform float uAge,uWet,uTime;
      varying vec3 vP;varying vec2 vUv;
      void main(){
        vUv=uv;
        float draw=clamp(uAge*2.58,0.,1.10);
        float front=exp(-pow((uv.y-draw)*16.,2.));
        float side=1.-pow(abs(uv.x*2.-1.),3.0);
        float wave=.5+.5*sin(uv.y*34.-uTime*18.+uv.x*7.0)*cos(uv.x*9.+uTime*5.);
        vec3 p=vec3(position.x*${H.toFixed(2)},.040+uWet*side*(.08+.075*wave+.51*front),uv.y*${V.toFixed(2)});
        vec4 w=modelMatrix*vec4(p,1.);vP=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;
      }`,fragmentShader:`
      #define SHADE_FRAGMENT
      ${i}
      uniform float uAge,uWet;varying vec3 vP;varying vec2 vUv;
      void main(){
        float wave=sin(vUv.y*95.+sin(vUv.x*11.)*1.65-uTime*19.);
        float wobble=.04*sin(vUv.y*46.+uTime*10.)+.027*cos(vUv.y*61.-uTime*9.);
        float rim=abs(vUv.x*2.-1.)+wobble;
        float edge=1.-smoothstep(.87,1.,rim);
        float draw=min(1.10,uAge*2.58);
        float ahead=1.-smoothstep(draw-.045,draw+.037,vUv.y+.025*sin(vUv.x*16.));
        float crest=exp(-pow((vUv.y-draw)*21.,2.));
        float lace=exp(-pow((rim-.83)*13.,2.));
        float thin=pow(.5+.5*wave,7.);
        float fizz=sin(vUv.x*92.+vUv.y*186.)*cos(vUv.y*171.-vUv.x*95.);
        vec3 soft=mix(vec3(.58,.64,.65),vec3(.99,.928,.752),.61+.29*wave);
        vec3 c=mix(soft,vec3(1.03,.982,.844),clamp(lace*.52+crest*.82+thin*.46+fizz*.15,0.,1.));
        float alpha=uWet>0.5 ? edge*ahead*(.96-.61*smoothstep(.72,1.,uAge)) : lace*(.09+.24*pow(.5+.5*sin(uTime*14.+vUv.y*24.),5.));
        if(alpha<.01)discard;
        gl_FragColor=vec4(shadeFinish(c,vP),alpha);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`}));c.name=`cookie canyon active milk lane`,c.renderOrder=4,c.frustumCulled=!1;let u=new f(new s(1,n?7:10,n?5:7),new r({color:`#fff4d8`,transparent:!0,opacity:.82}),n?23:38);u.name=`milk foam and droplets`,u.frustumCulled=!1,o.add(c,u);let p=new C,m=new l;return{root:o,frame(e,t){let n=e?.parts[5];if(o.visible=!!n&&(n.act===`flow`||n.act===`warn`),!n||!o.visible)return;let r=n.act===`flow`,i=U(n.t/Math.max(.01,n.dur));if(c.position.set(...n.pos),c.material.uniforms.uAge.value=i,c.material.uniforms.uWet.value=+!!r,u.visible=r,!r)return;let a=U(i*2.58)*V,s=u.instanceMatrix.count;for(let e=0;e<s;e++){let r=(e/s+i*1.7)%1,o=1-r,c=Math.sin(e*137.52),l=e%7*.3,d=Math.sin(Math.PI*r)**1.05*(.25+e%5*.16)*(.35+.65*U(1.5-i*1.42)),f=(.045+e%5*.025)*(.43+.57*o),C=[n.pos[0]+c*(.94+l*.52),d+f*.8,n.pos[2]+Math.max(0,a-l-3.4*r)];p.makeRotationZ(Math.sin(t*8+e)*.44).scale(m.set(f,f*(1.4+.45*o),f*.74)).setPosition(...C),u.setMatrixAt(e,p)}u.instanceMatrix.needsUpdate=!0},dispose(){c.geometry.dispose(),c.material.dispose(),u.geometry.dispose(),u.material.dispose(),u.dispose(),o.clear()}}}var G=`#74ede3`,K=`#ffd77b`,q=e=>Math.max(0,Math.min(1,e));function J(n){let r=new a(new e(3.36,3.36).rotateX(-Math.PI*.5),new g({name:n?`mint brace pad`:`gold twist pad`,side:2,transparent:!0,depthWrite:!1,uniforms:{...t,uTint:{value:new u(n?G:K)},uType:{value:+!n},uMark:{value:0}},vertexShader:`varying vec2 vUv;varying vec3 vP;void main(){vUv=uv;vec4 w=modelMatrix*vec4(position,1.);vP=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`,fragmentShader:`
      #define SHADE_FRAGMENT
      ${i}
      uniform vec3 uTint;uniform float uType,uMark;varying vec2 vUv;varying vec3 vP;
      float bar(float d,float a,float b){return 1.-smoothstep(a,b,abs(d));}
      void main(){
        vec2 p=(vUv-.5)*2.0;
        float r=length(p),radians=atan(p.y,p.x);
        float ring=bar(r-.81,.020,.044),rim=bar(r-.89,.012,.028);
        float fill=1.-smoothstep(.77,.80,r);
        float pulse=.5+.5*sin(uTime*(uMark>.5?4.9:2.9));
        float teeth=step(.59,fract(radians*3.8197+.125));
        float glow=ring*(.79+.17*pulse)+rim*(.65+.3*pulse)*(uMark>.5?1.:teeth);
        float bracket=bar(abs(p.x)-.28,.028,.039)*bar(p.y,.19,.21);
        bracket+=bar(abs(p.y)-.19,.024,.032)*bar(abs(p.x)-.23,.064,.079);
        float stone=bar(p.x,.128,.145)*bar(p.y,.091,.109);
        float a=atan(p.y,p.x);
        float turn=bar(r-.30,.028,.061)*smoothstep(-2.41,-2.18,a)*(1.-smoothstep(1.53,1.68,a));
        float tip=(1.-smoothstep(.14-max(0.,p.y-.10)*.53,.15-max(0.,p.y-.10)*.50,abs(p.x+.061)))*smoothstep(.17,.19,p.y)*(1.-smoothstep(.45,.47,p.y));
        float wedge=(1.-smoothstep(.246-(p.y+.14)*.47,.253-(p.y+.14)*.45,abs(p.x)))*smoothstep(-.18,-.145,p.y)*(1.-smoothstep(.20,.23,p.y));
        float mark=uType>.5?max(turn,tip):uMark>1.5?wedge:max(bracket,stone);
        vec3 tint=shadeGrade(uTint);
        vec3 c=mix(vec3(.054,.030,.039),tint,clamp(glow+mark*.91,0.,1.));
        float alpha=max(glow*.98,max(fill*(.41+.16*pulse*uMark),mark*.84));
        if(alpha<.013)discard;
        gl_FragColor=vec4(c,min(.99,alpha));
        #include <colorspace_fragment>
      }`}));return r.frustumCulled=!1,r.name=n?`brace position and clamp icon`:`twist position and turn icon`,r.renderOrder=3,r}function Y(e){let t=new n;for(let[n,[r,i]]of[[-.25,.08],[-.246,.159],[-.141,.235],[.004,.247],[.116,.23],[.116,.288],[.271,.174],[.114,.065],[.118,.13],[-.022,.144],[-.121,.138],[-.156,.08]].entries())n===0?t.moveTo(r*e,i*e):t.lineTo(r*e,i*e);return t.closePath(),new o(t)}function X(p){let _=new d,v=J(!0),y=J(!1),b=function(){let n=new a(new e(1,1,3,24),new g({name:`moving twist arrow along the real turn`,side:2,transparent:!0,depthWrite:!1,uniforms:{...t,uTrack:{value:new l},uTurn:{value:0},uReady:{value:0}},vertexShader:`
      uniform vec3 uTrack;varying vec2 vUv;varying vec3 vP;
      void main(){
        vUv=uv;
        vec3 p=vec3(position.x*2.48+uTrack.x*smoothstep(0.,1.0,uv.y),.017,uTrack.y*uv.y);
        vec4 w=modelMatrix*vec4(p,1.);vP=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;
      }`,fragmentShader:`
      #define SHADE_FRAGMENT
      ${i}
      uniform float uTurn,uReady;varying vec2 vUv;varying vec3 vP;
      void main(){
        float y=vUv.y, x=abs(vUv.x-.5), shaft=.133+.016*y;
        float wing=max(0.,(1.-y)*.95), head=smoothstep(.59,.64,y);
        float edge=mix(shaft,wing,head);
        float stroke=1.-smoothstep(edge-.014,edge+.013,x);
        float cut=smoothstep(.04,.12,y)*(1.-smoothstep(.975,1.,y));
        float border=smoothstep(edge-.049,edge-.025,x);
        float beat=pow(.5+.5*sin(y*13.-uTime*9.1),3.0);
        float filled=1.-smoothstep(uTurn-.04,uTurn+.063,y);
        vec3 c=mix(vec3(.88,.49,.105),vec3(1.08,.855,.42),.48+.44*beat);
        c=mix(c,vec3(1.00,.92,.64),filled*.86);
        c=mix(c,vec3(.57,.19,.09),border*.59);
        gl_FragColor=vec4(shadeGrade(c),cut*stroke*(.70+.23*uReady+.06*beat));
        #include <colorspace_fragment>
      }`}));return n.frustumCulled=!1,n.name=`cream cookie twist route and progress`,n.renderOrder=4,n}(),x=function(){let e=T([{shape:new c(.446,26),color:`#714746`,at:[0,0,0]},{shape:new c(.404,26),color:`#f8c884`,at:[0,0,.017]},{shape:new c(.345,26),color:`#315965`,at:[0,0,.035]},{shape:Y(1),color:`#e6fcf3`,at:[0,0,.049],glow:.32},{shape:Y(-1),color:`#e6fcf3`,at:[0,0,.049],glow:.32}]),t=new a(e,new r({vertexColors:!0,toneMapped:!1}));return t.name=`swap cue above the bracing hero`,t.frustumCulled=!1,t}(),E=function(){let e=new n;e.moveTo(-.58,-.26),e.lineTo(.62,-.26),e.lineTo(.56,.22),e.lineTo(-.53,-.085),e.closePath();let t=new s(1,12,8),r=new a(T([{shape:new o(e),color:`#b08052`},{shape:new o(e),color:`#ba8756`,at:[0,0,-.31]},{shape:t,at:[.29,-.15,-.15],size:[.42,.12,.18],color:`#d3aa6c`},{shape:t,at:[-.37,-.19,-.15],size:[.23,.054,.18],color:`#e4bf82`}]),w({gloss:.23}));return r.material.side=2,r.name=`short wafer wedge for a solo brace`,r}(),D=function(e){let t=new d,n=w({rim:.46,gloss:.33,tight:24}),r=new s(1,e?14:24,e?9:16),i=[new a(h(!e,-1),n),new a(h(!e,1),n)],o=new a(T([{shape:r,color:`#ffdca8`}]),n);return o.name=`vanilla practice filling`,t.name=`practice cookie wafers`,t.add(...i,o),{root:t,frame(e,n,r){if(t.visible=!!e&&n,!e||!t.visible)return;let a=e.x.done?.6:0,s=e.x.turn??0;for(let[t,n]of i.entries()){let i=e.parts[t===0?3:4],o=t===0?-1:1;n.position.set(i.pos[0]+o*a,S*.61+.032*Math.sin(r*3.4+t),i.pos[2]),n.scale.setScalar(.62),n.rotation.set(.022*Math.sin(r*2+t),o*.07+(o===e.x.side?0:-.95*e.x.dir*s),o*.12*s)}let c=e.parts[3].pos;o.position.set(0,S*.61,c[2]),o.scale.set(.58+a*.57,.88-.1*a,.88-.12*a)},dispose(){for(let e of[...i,o])e.geometry.dispose();n.dispose()}}}(p),O=function(e){let t=[`#e4a864`,`#b66f50`,`#f5d5a4`,`#935840`].map(e=>new u(e)),n=new f(new m(1,0),new r({color:`white`}),e?34:54);n.name=`cookie crumbs from the turning wafers`,n.frustumCulled=!1,n.count=0;let i=[],a=new C,o=new l;return{mesh:n,frame(e,r){for(let e of r)e.type===`boss`&&[`wrong`,`split`,`wedge`,`turn`,`splash`].includes(e.what)&&i.push({age:0,pos:e.pos,kind:e.what});let s=0;for(let r=i.length-1;r>=0;r--){let c=i[r];if(c.age+=e,c.age>.72){i.splice(r,1);continue}let[l,u,d]=c.pos,f=c.age,p=f/.72,m=c.kind===`split`,C=c.kind===`splash`;for(let e=0;e<(m?26:10)&&s<n.instanceMatrix.count;e++){let r=2.399963*e,i=f*(1.1+e%8*.34)*(m?2:1.02),c=(.055+e%5*.022)*(1-.78*p),g=.09+(m?.62:0)+Math.sin(Math.PI*p)*(.5+e%5*.22);a.makeRotationZ(e*.81+f*4.2).scale(o.set(c,c*(1+e%3*.32),c)).setPosition(l+Math.sin(r)*i,u+g,d+Math.cos(r)*i),n.setMatrixAt(s,a),n.setColorAt(s++,t[C?2:e%t.length])}}n.count=s,n.instanceMatrix.needsUpdate=!0,n.instanceColor&&(n.instanceColor.needsUpdate=!0)},dispose(){n.geometry.dispose(),n.material.dispose(),n.dispose()}}}(p);return _.name=`cookie canyon teamwork pads and twist route`,_.add(v,y,b,x,E,D.root,O.mesh),{root:_,frame(e,t,n,r,i,a){let o=n.boss?.id===`crumble`?n.boss:null,s=!!o&&[`dizzy`,`carried`,`flying`,`jailed`].includes(o.act);if(_.visible=!!r&&!s,!r||!_.visible)return;let c=r.parts[0],l=r.parts[1],u=r.parts[2],d=c.act===`held`,f=c.act===`wedge`;if(v.visible=c.act!==`hidden`,y.visible=l.act!==`hidden`,v.position.set(c.pos[0],.024,c.pos[2]),y.position.set(l.pos[0],.024,l.pos[2]),v.material.uniforms.uMark.value=f?2:+!!d,y.material.uniforms.uMark.value=+(l.act===`held`||l.act===`done`),b.visible=u.act!==`hidden`&&(r.x.reveal>0||r.x.done>0),b.position.set(l.pos[0],.027,l.pos[2]),b.material.uniforms.uTrack.value.set(u.pos[0]-l.pos[0],u.pos[2]-l.pos[2],0),b.material.uniforms.uTurn.value=q(r.x.turn??0),b.material.uniforms.uReady.value=+(l.act===`held`||l.act===`done`),x.visible=d&&r.x.brace===n.active&&!r.x.done,x.visible&&(x.position.set(c.pos[0],2.97+.113*Math.sin(i*5),c.pos[2]),x.lookAt(a.x,a.y,a.z)),E.visible=f,f){let e=Math.sign(c.pos[0]);E.position.set(c.pos[0]-e*.68,.28,c.pos[2]-.27),E.rotation.y=e>0?Math.PI:0}D.frame(r,!o,i),O.frame(e,t)},dispose(){for(let e of[v,y,b,x,E])e.geometry.dispose(),e.material.dispose();D.dispose(),O.dispose(),_.clear()}}}var Z=async({tier:e,spec:n,rest:r})=>{let i=new d,a=[],o=e=>(a.push(e),e),s=()=>{for(let e=0;e<2;e++)t.uSpot.value[e].set(0,-99,0,0);for(let e of a)e.dispose()},c=e===`low`,l=p(e);l.catch(()=>{}),i.name=`cookie canyon`;try{let e=o(D());await r(.2);let a=o(B(n,c));await r(.6);let u=o(X(c)),d=o(W(c));await r(.79);let f=await l,p=o(_(f,n,.44)),{pos:m,turn:C,w:g,d:y,h:b}=n.jail,x=v([{id:`jail`,look:`jail`,pos:m,turn:C,h:b,shape:{kind:`box`,w:g,d:y}}],()=>.9);return i.add(e.sky,e.lake,e.floor,a.cliffs,a.details,u.root,d.root,p.root),{root:i,bytes:f.bytes,glow:.16,jailOpens:!0,light(){t.uKey.value.set(-.53,.74,.42).normalize(),t.uKeyColor.value.setRGB(1.25,.9,.66),t.uFillUp.value.setRGB(.49,.53,.66),t.uFillDown.value.setRGB(.24,.22,.28),t.uFront.value.setRGB(.36,.35,.36),t.uRimColor.value.setRGB(1.4,.93,.73),t.uHazeColor.value.setRGB(.33,.282,.315),t.uHazeKey.value.setRGB(.68,.52,.43),t.uHaze.value.set(.011,27,.41),t.uSkyLow.value.set(`#f0c6ad`),t.uSkyHigh.value.set(`#83abc8`),t.uShadeTint.value.setRGB(.92,.92,1.08),t.uLightTint.value.setRGB(1.08,1.02,.96),t.uGrade.value.set(1.13,1.03,.29,1),t.uShadeInk.value.set(.065,.044,.067,0)},frame(e,n,r,i,a,o){let s=n.boss?.id===`crumble`?n.boss:null,c=s?.parts?{parts:s.parts,x:s.x}:n.idea??void 0;u.frame(e,r,n,c,a,o),d.frame(c,a);let l=!!c&&s?.act!==`jailed`&&s?.act!==`dizzy`&&s?.act!==`carried`&&s?.act!==`flying`;for(let e=0;e<2;e++){let n=c?.parts[e],r=n?.act===`held`||n?.act===`wedge`,[i,a,o]=n?.pos??[0,0,0];t.uSpot.value[e].set(i,a+.5,o,l?r?.4:.22:0),t.uSpotLook.value[e].set(e===0?.5:1.16,e===0?1.31:.84,e===0?1.18:.37,2.93)}x.frame(e,o),p.hideJail(x.gone[0]),p.frame(e,n,r,a)},setTier(){},dispose:s}}catch(e){throw await l.catch(()=>{}),s(),e}};export{Z as createWorld};