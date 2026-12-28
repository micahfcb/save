import{At as e,B as t,Ct as n,Dt as r,F as i,Mt as a,R as o,St as s,Wt as c,Yt as l,Z,dt as d,et as f,gt as p,n as m,xt as h,zt as g}from"./scene-0nP_afjM.js";import{n as _}from"./home-DvjrDgl7.js";import{t as v}from"./away-BSTb4rS5.js";import{n as y,t as b}from"./forge-B0-KhgjJ.js";import{t as x}from"./sunbeam-BLUcewXo.js";import{gi as S,vi as C,yi as w}from"./index-DgI0jZ7J.js";import{t as T}from"./ice-C1OqQdR5.js";var E=(e,t=0)=>({c:e,k:t}),D=(e,t)=>Array.from({length:e},(n,r)=>t(r*Math.PI*2/e));function O(e=0){return new g({name:`candy glaze and biscuit print`,vertexColors:!0,uniforms:{...t,uGleam:{value:e}},vertexShader:`
      attribute vec4 aStuff;varying vec3 vC,vW,vN,vP;varying vec4 vCandy;varying vec2 vTex;
      void main(){vC=color;vP=position;vTex=uv;vCandy=aStuff;vec4 p=modelMatrix*vec4(position,1.);
        vW=p.xyz;vN=normalize(mat3(modelMatrix)*normal);
        gl_Position=projectionMatrix*viewMatrix*p;
      }`,fragmentShader:`
      #define SHADE_FRAGMENT
      ${o}
      varying vec3 vC,vW,vN,vP;varying vec4 vCandy;varying vec2 vTex;uniform float uGleam;
      float grain(vec3 p){p=fract(p*.1031);p+=dot(p,p.yzx+33.33);return fract((p.x+p.y)*p.z);}
      void main(){
        vec3 n=normalize(vN),eye=normalize(cameraPosition-vW),halfway=normalize(uKey+eye);
        vec3 base=vC,lit=shadeLight(vW,n);
        float fresnel=pow(1.-max(0.,dot(eye,n)),2.);
        float shine=pow(max(dot(halfway,n),0.),28.);
        float noise=grain(floor(vP*92.))-.5;
        if(vCandy.x>.5&&vCandy.x<1.5){
          vec2 q=mat2(.707,.707,-.707,.707)*vTex*2.37;
          vec2 m=abs(fract(q)-.5);
          float biscuit=smoothstep(.34,.41,max(m.x,m.y))*(1.-smoothstep(.04,.18,length(fwidth(vW))));
          base=base*(.77+.28*biscuit+noise*.11)+vec3(.15,.062,.028)*biscuit;
          shine*=.21;
        }
        if(vCandy.x>1.5&&vCandy.x<2.5){
          float stripe=sin(vTex.x*7.8-vP.y*7.4);
          base=mix(base,vec3(.98,.82,.74),.74*smoothstep(.35,.47,stripe));
        }
        vec3 c=base*(.35+lit*.70)*vCandy.y+vec3(.31,.27,.38)*shine+vec3(.075,.053,.11)*fresnel;
        if(vCandy.x>2.5)c=mix(c,base,.46)+base*uGleam;
        gl_FragColor=vec4(shadeFinish(c,vW),1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`})}var k=`#c89157`,A=`#9d6148`,j=`#fff0d0`,M=`#db849f`,N=`#85c7bf`;function P(e,t,n,r){let i=r?15:28;if(t.shape.kind===`round`){let a=t.shape.r,o=t.h;e.lathe([[.02,.012],[a*.81,.028],[a*.96,.13],[a,o*.27],[a*.96,o*.71],[a*.91,o*.86],[a*.75,o*.96],[.02,o]],i,e=>E(e<2?k:e<5?n%2?M:N:j,e<2?1:e<5?2:0)),e.tube(D(i,e=>[a*.969*Math.cos(e),o*.595,a*.969*Math.sin(e)]),.07,5,E(n%2?`#ba587e`:`#528e9f`),!0),e.egg([0,o*.98,0],[a*.39,.098,a*.36],E(n%2?`#e393ab`:`#89abaa`),r?11:18,r?5:8);return}let{w:a,d:o}=t.shape,s=t.h;e.brick([0,s*.46,0],[a*.98,s*.89,o],.14,E(k,1),E(A)),e.brick([0,s*.085,o*.12],[a*1.02,.19,o*.97],.075,E(A)),e.brick([0,s*.47,0],[a*1.024,.19,o*1.043],.056,E(M)),e.brick([0,s*.86,0],[a*1.033,.193,o*1.046],.067,E(j)),e.egg([0,s*.95,0],[a*.52,.23,o*.6],E(n%2?`#e8a6bb`:`#b0ddd3`),i,r?5:8,.5,.73);for(let t of[-1,1])e.tube([[t*a*.44,.39,o*.536],[t*a*.44,s*.44,o*.553],[t*a*.43,s*.76,o*.539]],.042,5,E(A));t.look===`block`&&e.egg([.29,s*.99,.03],[.33,.31,.33],E(`#cd4978`),r?10:18,r?7:11)}function F(e,t){let n=new b(.15,t),r=new b(.22,t);for(let[r,i]of e.solids.entries())n.place(y(...i.pos,-i.turn)),P(n,i,r,t);for(let e=0;e<19;e++){let n=(e-9)*.155,i=28+e%3*2.5,a=Math.sin(n)*i,o=-Math.cos(n)*i,s=2.7+(.7+e%4)*.93,c=1.7+e%5*.51;r.place(y(a,-.13,o,n,1,0,(e%3-1)*.11)),r.egg([0,s*.37,0],[c,s*.63,c*.85],E(e%3==0?`#dca8c6`:e%3==1?`#b4cde1`:`#dbc6df`),t?9:16,t?6:10,.82,.82),r.egg([.16,s*.69,.03],[c*.74,s*.35,c*.66],E(e%2?`#f2d5dc`:`#ecdaed`),t?9:16,t?6:10),e%4==1&&(r.egg([.25,s*.99,.12],[.43,.42,.43],E(`#d5719a`),t?8:13,t?5:8),r.tube([[.31,s*1.02,.11],[.47,s*1.17,.12],[.58,s*1.18,.1]],.045,5,E(A)))}for(let e of[-1,1])for(let n=0;n<4;n++){let i=.51+n*.07;r.place(y(e*(14.9+n*.83),-.09,10.2+n*1.56,e*i,1,0,e*(n%2?.27:-.14))),r.lathe([[.011,.03],[.19,.07],[.31,.44],[.46,1.08],[.64,1.78],[.01,1.81]],t?9:16,E(k,1)),r.egg([0,1.8,0],[.66,.54,.64],E(n%2?`#eab0c2`:`#b8ddd4`),t?9:16,t?6:10)}let i=new s(n.done(),O()),a=new s(r.done(),O());return i.name=`wafer slabs and striped candy`,a.name=`ice cream hills and cones`,{props:i,banks:a,dispose(){for(let e of[i,a])e.geometry.dispose(),e.material.dispose()}}}function I(e){let t=new d,n=new d,r=new b(0,e),a=new b(0,e),o=new b(0,e),c=e?10:19,l=e?6:10,Z=`#68529c`,f=`#423561`,p=`#e7aae2`,m=`#bd567e`,h=`#39244a`;r.egg([0,.49,0],[.33,.36,.23],E(Z),c,l,.66,.77),r.egg([0,.9,.007],[.305,.295,.232],E(p),c,l),r.egg([0,.97,.12],[.295,.132,.168],E(f),c,l,.68,.8);for(let e of[-1,1])r.egg([e*.107,.989,.248],[.077,.063,.033],E(`#fff6db`),c,6),r.egg([e*.104,1,.275],[.024,.045,.015],E(h),8,6);r.tube([[-.06,.824,.229],[0,.808,.243],[.072,.828,.232]],.02,6,E(h)),r.place(y(.028,1.05,-.032,0,1,0,-.16)),r.lathe([[.02,.04],[.34,.041],[.35,.085],[.3,.128],[.26,.149],[.258,.276],[.215,.302],[.02,.306]],c,e=>E(e===4?m:f)),a.egg([0,-.13,0],[.078,.226,.082],E(Z),c,l),a.egg([0,-.31,.017],[.087,.093,.076],E(p),c,l),o.egg([0,-.1,0],[.082,.153,.077],E(Z),e?8:13,6),o.egg([0,-.23,.04],[.097,.088,.141],E(m),e?8:13,6);let g=r.done(),_=a.done(),v=o.done(),x=O(),S=[-1,1].map(e=>{let t=new s(_,x);return t.position.set(e*.3,.65,.015),t}),C=[-1,1].map(e=>{let t=new s(v,x);return t.position.set(e*.138,.32,.007),t});return n.add(new s(g,x),...S,...C),t.add(n),t.name=`mirror-flipping crook`,{root:t,frame(e,r){if(t.visible=!!e&&e.act!==`off`,!e||!t.visible)return;let a=e.act===`flip`,o=e.act===`flee`,s=a?Math.min(1,e.t/.34):0,c=Math.sin(s*Math.PI),l=e.t*(o?18.3:12.1),Z=a?1:o?Math.max(0,1-e.t/.33):Math.max(0,Math.min(1,(e.t-1.55)/.65));t.position.set(e.pos[0]-1.16*Z,e.pos[1],e.pos[2]+.62*Z),t.rotation.y=Math.PI-e.heading,n.position.y=a?.062*c:Math.abs(Math.sin(l))*(o?.094:.043),n.rotation.x=a?.3*c:o?.24:.16,n.rotation.z=a?-.29*c:Math.sin(l)*.085;for(let[e,t]of[-1,1].entries())S[e].rotation.set(a?-1.26-1.25*c:-.31+t*Math.sin(l)*.6,0,t*(a?.26:.17)),C[e].rotation.x=a?-.3*c:Math.sin(l)*t*(o?.81:.45);i([t.position.x,t.position.y,t.position.z],.47,.73)},dispose(){for(let e of[g,_,v])e.dispose();x.dispose(),t.clear()}}}var L=`
  varying vec3 vW;
  void main(){vec4 p=modelMatrix*vec4(position,1.);vW=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}
`;function R(n){let r=new s(new e(116,116).rotateX(-Math.PI*.5),new g({name:`icy sundae with a glossy candy crust`,uniforms:t,vertexShader:L,fragmentShader:`
      #define SHADE_FRAGMENT
      ${o}
      varying vec3 vW;
      float hash(vec2 v){return fract(sin(dot(v,vec2(127.1,311.7)))*43758.54);}
      float line(float k,float r,float w){return 1.-smoothstep(w,w+fwidth(k)*.74+.006,abs(k-r));}
      void main(){
        vec2 p=vW.xz;float r=length(p);
        float rip=.5+.5*sin(p.x*.385-p.y*.41+sin(p.y*.36)*1.75);
        vec3 sky=normalize(cameraPosition-vW);
        vec3 shine=reflect(-sky,vec3(0.,1.,0.));
        float far=length(fwidth(p)), speck=pow(hash(floor(p*62.)),28.)*(1.-smoothstep(.022,.085,far));
        float pearl=.32+.35*sin(p.x*.22+p.y*.17+sin(p.x*.30)*.65)+.23*sin(p.y*.43-p.x*.13);
        vec3 ice=mix(vec3(.32,.56,.70),vec3(.69,.68,.90),max(0.,pearl));
        float glaze=pow(.5+.5*cos(shine.y*17.5+shine.x*3.5),8.)*(.30+.35*rip);
        ice+=glaze*vec3(.18,.15,.16)+speck*vec3(.14,.26,.29);
        ice=mix(ice,vec3(.36,.69,.78),.12*rip);
        float sugar=line(r,20.3,.10)+line(r,19.91,.048)+line(r,21.82,.093);
        float lace=line(r,20.69,.063)*smoothstep(.38,.50,abs(cos(atan(p.x,p.y)*52.)));
        ice=mix(ice,vec3(.91,.82,.92),clamp(sugar*.70+lace*.37,0.,1.));
        vec2 grid=mat2(.82,.57,-.57,.82)*p*.56;
        float waffle=(line(fract(grid.x),.5,.054)+line(fract(grid.y),.5,.057))*(1.-smoothstep(.20,.82,far));
        vec3 crust=mix(vec3(.48,.26,.36),vec3(.64,.37,.38),.38+.36*rip);
        crust+=waffle*vec3(.14,.084,.054);
        float border=smoothstep(21.93,22.23,r);
        vec3 c=mix(ice,crust,border);
        c=mix(c,vec3(.70,.34,.45),line(r,22.3,.22)*.67);
        c=mix(c,vec3(.95,.72,.71),line(r,22.77,.072)*.69);
        c=mix(c,vec3(.58,.38,.61),smoothstep(26.,53.,r));
        gl_FragColor=vec4(shadeFinish(c,vW),1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`}));r.position.y=-.082,r.name=`glassy raspberry and mint ice`;let i=new s(new c(105,n?22:35,n?10:15),new g({name:`pink cold sky`,side:1,depthWrite:!1,uniforms:t,vertexShader:`varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,fragmentShader:`
      #define SHADE_FRAGMENT
      ${o}
      varying vec3 p;
      void main(){
        vec3 d=normalize(p),key=normalize(vec3(-.60,.17,-.74));
        float h=smoothstep(-.12,.96,d.y), glow=pow(max(0.,dot(d,key)),7.);
        vec3 c=mix(uSkyLow,uSkyHigh,h)+glow*vec3(.36,.21,.13);
        float streak=pow(max(0.,sin(d.x*4.+sin(d.z*3.)*.72+d.y*37.)),9.);
        c+=streak*vec3(.075,.06,.085)*smoothstep(.036,.20,d.y)*(1.-smoothstep(.30,.67,d.y));
        gl_FragColor=vec4(shadeGrade(c),1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`}));return i.frustumCulled=!1,i.renderOrder=-1,i.name=`winter sunset`,{floor:r,sky:i,dispose(){for(let e of[r,i])e.geometry.dispose(),e.material.dispose()}}}var z=`#da9950`,B=`#ffe89d`,V=`#77bcc7`,H=`#d898ae`,U=[`#6a85b3`,`#8c71a1`,`#b16896`],W=e=>e-Math.PI*2*Math.round(e/(Math.PI*2));function G(e,t,n){let r=n?14:23,i=U[t];e.lathe([[.03,.019],[.9,.019],[.96,.07],[.95,.145],[.78,.221],[.51,.265],[.35,.305],[.22,.47],[.23,1.19],[.3,1.23],[.32,1.31]],r,e=>E(e===2?B:e===4?z:e===6?V:i,e===2?3:0)),e.tube(D(r,e=>[.78*Math.cos(e),.224,.78*Math.sin(e)]),.038,5,E(B),!0);for(let t=0;t<3;t++){let r=t*Math.PI*2/3+Math.PI*.5;e.egg([.644*Math.cos(r),.263,.644*Math.sin(r)],[.102,.055,.103],E(t===1?z:H),n?6:9,5)}}function K(n){let r=new d,i=new b(.1,n),a=new b(0,n);{let e=D(n?16:30,e=>{let t=Math.cos(e),n=Math.sin(e);return[Math.sign(t)*Math.abs(t)**.55*.821,Math.sign(n)*Math.abs(n)**.55*.731,0]});a.tube(e,.095,n?6:8,E(z),!0),a.tube(e.map(([e,t])=>[e*.966,t*.956,.066]),.041,n?6:8,E(B,3),!0),a.tube(e.map(([e,t])=>[e*.966,t*.956,-.066]),.041,n?6:8,E(B,3),!0),a.egg([-.857,0,0],[.126,.141,.145],E(V),n?8:14,n?5:8),a.egg([.857,0,0],[.126,.141,.145],E(V),n?8:14,n?5:8),a.egg([0,.762,0],[.161,.164,.124],E(z),n?8:14,n?5:8)}for(let[e,t]of w.entries())i.place(y(t[0],0,t[2])),G(i,e,n);let c=new s(i.done(),O()),l=a.done(),Z=new e(1.59,1.4),f=O(.1),p=function(e){let t=new b(.12,e),n=new b(0,e),r=e?15:24;t.lathe([[.02,.019],[.8,.026],[.86,.1],[.79,.24],[.58,.36],[.34,.42],[.25,.62],[.25,1.55],[.33,1.64]],r,e=>E(e<3?U[0]:e%2?z:H)),t.egg([0,1.65,0],[.47,.53,.53],E(z),r,e?7:12),t.place(y(-.19,1.65,0,Math.PI*.5));let i=D(r,e=>[.6*Math.cos(e),.6*Math.sin(e),0]);t.tube(i,.075,e?6:9,E(B,3),!0);let a=D(24,e=>{let t=.62+.22*Math.cos(e*12);return[t*Math.cos(e),t*Math.sin(e),.04]});t.press(a.map(([e,t])=>[e,t]),.05,E(`#f6bd44`,3),E(`#dc8f37`),!0),n.egg([0,0,0],[.34,.482,.482],E(`#ffe398`,3),r,e?8:13);let o=new s(t.done(),O(.05)),c=new s(n.done(),O(.3));return o.position.set(C[0]-.11,0,C[2]),c.position.set(C[0]-.3,C[1],C[2]),o.name=`waffle sunlight lantern`,c.name=`sun lens feeding the puzzle`,{shell:o,lamp:c}}(n);r.add(c,p.shell,p.lamp),c.name=`three cloudy candy hinges`;let m=w.map((e,n)=>{let i=new d,a=new s(l,f),c=new s(Z,new g({name:`silver mirror with a warm hit on the glass`,side:2,uniforms:{...t,uHit:{value:0},uFlash:{value:0}},vertexShader:`
      varying vec2 vTex;varying vec3 vW,vN;
      void main(){vTex=uv;vN=normalize(mat3(modelMatrix)*normal);vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}
    `,fragmentShader:`
      #define SHADE_FRAGMENT
      ${o}
      uniform float uHit,uFlash;varying vec2 vTex;varying vec3 vW,vN;
      void main(){
        vec2 p=vTex*2.-1.;if(length(max(abs(p)-vec2(.88,.83),0.))>.21)discard;
        vec3 n=gl_FrontFacing?normalize(vN):-normalize(vN),r=reflect(normalize(vW-cameraPosition),n);
        vec3 c=mix(vec3(.18,.35,.56),vec3(.73,.92,1.0),smoothstep(-.37,.61,r.y));
        float light=pow(.5+.5*cos(p.x*4.1-p.y*3.3+dot(r,vec3(.62,2.8,.85))),9.);
        float edge=smoothstep(.68,1.,max(abs(p.x),abs(p.y)));
        c+=vec3(.35,.42,.52)*light+edge*vec3(.10,.12,.14);
        float spot=exp(-17.*dot(p,p)),warm=uHit*(.28+.63*spot)+uFlash*.24;
        c=mix(c,vec3(1.14,.77,.40),warm)+vec3(.56,.34,.08)*spot*uHit;
        gl_FragColor=vec4(shadeFinish(c,vW),1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`}));return i.add(a,c),i.position.set(...e),i.name=`rotating mirror ${n+1}`,r.add(i),{rotor:i,plate:c,aim:0,flash:0,open:!1}});return{root:r,frame(e,t,n){let r=t?.parts,i=r?.slice(3,8).filter(e=>e.act===`beam`);p.lamp.material.uniforms.uGleam.value=(i?.length??0)>1?.73+.14*Math.sin(n*6):.14;for(let[t,a]of m.entries()){let o=r?.[t],s=o?.heading??x(t,1),c=Math.PI-s;a.open?a.rotor.rotation.y+=W(c-a.rotor.rotation.y)*(1-Math.exp(-e*17)):a.rotor.rotation.y=c,a.open&&Math.abs(W(c-a.aim))>.035&&(a.flash=1),a.aim=c,a.open=!0,a.flash*=Math.exp(-e*3.9);let l=i?.some(e=>Math.hypot(e.pos[0]-w[t][0],e.pos[2]-w[t][2])<.76);a.plate.material.uniforms.uHit.value=l?.7+.11*Math.sin(n*5):o?.act===`off`?.087:.17,a.plate.material.uniforms.uFlash.value=a.flash}},dispose(){for(let e of[c,p.shell,p.lamp])e.geometry.dispose(),e.material.dispose();l.dispose(),Z.dispose(),f.dispose();for(let e of m)e.plate.material.dispose();r.clear()}}}function q(){let n=new d,r=new e(1.87,3.39).rotateX(-Math.PI*.5),i=Array.from({length:5},()=>{let e=T(),i=new s(r,new g({name:`two fresh skate scrapes`,uniforms:{...t,uLife:{value:0}},transparent:!0,depthWrite:!1,vertexShader:`varying vec2 p;void main(){p=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,fragmentShader:`
      varying vec2 p;uniform float uLife;
      void main(){
        float x=abs(p.x)-.22+p.y*.063;
        float scratch=exp(-x*x*810.)+.3*exp(-pow(x-.056,2.)*1520.);
        float lengthwise=smoothstep(-.82,-.44,p.y)*(1.-smoothstep(.44,.83,p.y));
        gl_FragColor=vec4(.93,.98,1.,uLife*lengthwise*scratch*.88);
        #include <colorspace_fragment>
      }`}));return i.renderOrder=3,n.add(e.root,i),{patch:e,scratch:i}});return n.name=`ice patches and skate marks`,{root:n,frame(e,t){for(let[n,{patch:r,scratch:a}]of i.entries()){let i=e?.[n],o=i?.id===`ice`;if(r.root.visible=!!o,a.visible=!!o&&i.act===`tracked`,!o||!i)continue;let s=i.act===`tracked`;r.root.position.set(i.pos[0],.035,i.pos[2]),r.root.scale.set(1.53,1,1.53),r.root.rotation.y=s?Math.PI-i.heading:n*.81,r.frost(s?.69:.88+.1*Math.sin(t*3.3+n*.7),s?.59:.12),s&&(a.position.set(i.pos[0],.049,i.pos[2]),a.rotation.y=Math.PI-i.heading,a.material.uniforms.uLife.value=Math.max(0,1-i.t/Math.max(.01,i.dur))**.67)}},dispose(){for(let{patch:e,scratch:t}of i)e.clear(),t.material.dispose();r.dispose(),n.clear()}}}var J=new Z(`#ffe56f`),Y=new Z(`#fff9d8`),X=new Z(`#ef9443`),u=new l(0,1,0);function Q(i){let o=new d,c=function(t){let n=new b(0,t),r=t?12:22,i=t?8:12;n.egg([0,-.12,0],[1.53,.59,1],E(`#e1d0e6`),r,i),n.egg([-1.1,.06,.12],[.83,.66,.84],E(`#eddae7`),r,i),n.egg([-.49,.43,-.11],[1.08,.91,.9],E(`#f8e3ef`),r,i),n.egg([.53,.48,.13],[.91,.83,.91],E(`#f4e9f0`),r,i),n.egg([1.21,.12,.14],[.75,.69,.73],E(`#eddbea`),r,i),n.egg([.24,-.16,.64],[1.11,.48,.63],E(`#e5d1e8`),r,i),n.egg([-.47,.28,.56],[.75,.49,.7],E(`#f9e5ed`),r,i);let a=new s(n.done(),O()),o=new s(new e(S*2.52,S*2.52).rotateX(-Math.PI*.5),new g({name:`moving cloud shadow on the ice`,side:2,transparent:!0,depthWrite:!1,uniforms:{uShade:{value:0}},vertexShader:`varying vec2 p;void main(){p=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,fragmentShader:`
      uniform float uShade;varying vec2 p;
      void main(){
        float a=atan(p.x,p.y),d=length(p)+.038*cos(a*7.);
        float wide=1.-smoothstep(.49,.99,d),deep=1.-smoothstep(.56,.90,d);
        float mark=(1.-smoothstep(.011,.032,abs(d-.82)))*smoothstep(.35,.54,abs(cos(a*17.)));
        gl_FragColor=vec4(.105,.095,.28,wide*.40+deep*uShade*.27+mark*.21);
        #include <colorspace_fragment>
      }`}));return o.renderOrder=2,a.name=`marshmallow cloud`,o.name=`cloud shadow before the ray goes dark`,{puff:a,shade:o,frame(e,t){let n=!!e&&e.act!==`off`;a.visible=o.visible=n,e&&n&&(a.position.set(e.pos[0],e.pos[1]+Math.sin(t*2)*.11,e.pos[2]),a.rotation.y=.16*Math.sin(t*1.1),o.position.set(e.pos[0],.018,e.pos[2]),o.material.uniforms.uShade.value=e.act===`shade`?1:.29)},dispose(){for(let e of[a,o])e.geometry.dispose(),e.material.dispose()}}}(i),m=new f(1,1,1,i?8:14,1,!0),_=new p(m,new n({color:`#fff3b6`,toneMapped:!1}),4),v=new p(m,new n({color:`#e29132`,toneMapped:!1,transparent:!0,opacity:.58,depthWrite:!1,side:2}),4),y=new p(new e(1,1).rotateX(-Math.PI*.5),new g({name:`soft sunlight reflected in the ice`,side:2,transparent:!0,depthWrite:!1,uniforms:t,vertexShader:`
      varying vec2 p;void main(){p=uv;gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);}
    `,fragmentShader:`
      uniform float uTime;varying vec2 p;
      void main(){
        float edge=exp(-pow((p.x-.5)*5.6,2.)),along=smoothstep(0.,.071,p.y)*(1.-smoothstep(.93,1.,p.y));
        float flash=.73+.27*sin(p.y*31.-uTime*7.);
        gl_FragColor=vec4(1.,.65,.24,edge*along*flash*.30);
        #include <colorspace_fragment>
      }`}),4),x=new p(new r(1),new n({color:`white`,toneMapped:!1}),46),C=new p(new r(1),new n({color:`white`,toneMapped:!1}),i?40:62),w=[_,v,y,x,C];for(let e of w)e.count=0,e.frustumCulled=!1,o.add(e);_.name=`bright core of the reflected beam`,v.name=`warm outline of the reflected beam`,y.name=`light on the glossy ice`,x.name=`traveling ray glints`,C.name=`glints on optical contacts and melting`,v.renderOrder=3,y.renderOrder=2,o.add(c.puff,c.shade),o.name=`sunlight, contacts and shadow`;let T=new h,D=new a,k=new l,A=new l,j=new l,M=new l,N=new Z,P=[],F=-1;return{root:o,frame(e,t,n,r,i){let a=r?.parts,o=a?.slice(3,8).filter(e=>e.act===`beam`);c.frame(a?.[8],t),n<F&&(P.length=0),F=n;for(let e of i)e.type===`boss`&&[`mirror`,`glint`,`drip`,`shadow`,`flip`,`full`,`chill`].includes(e.what)&&P.push({at:[...e.pos],age:0,kind:e.what});let s=o?.length??0;_.count=v.count=y.count=Math.max(0,s-1);let l=!!r?.x.shade,Z=r?.act===`melt`,d=0,f=0,p=0;if(o)for(let e=0;e+1<s;e++){let n=o[e].pos,r=o[e+1].pos;k.set(...n),j.set(...r),A.subVectors(j,k);let i=A.length();A.normalize(),j.lerp(k,.5),D.setFromUnitVectors(u,A);let a=Z?.09+.013*Math.sin(t*16):.076;_.setMatrixAt(e,T.compose(j,D,M.set(a,i,a))),v.setMatrixAt(e,T.compose(j,D,M.set(.136,i,.136)));let c=Math.atan2(A.x,A.z);y.setMatrixAt(e,T.makeRotationY(c).scale(M.set(1.24,1,i)).setPosition(j.x,.023,j.z));for(let e=0;e<20&&f<46;e++){let n=e*1.03+((t*8.1-d)%1.03+1.03)%1.03;if(n>i)break;j.copy(k).addScaledVector(A,n),x.setMatrixAt(f,T.makeRotationY(c).scale(M.set(.1,.081,.19)).setPosition(j)),x.setColorAt(f++,Y)}d+=i;{let n=e===s-2&&l?.13:.25;C.setMatrixAt(p,T.makeRotationY(t*2).scale(M.set(n,n*.68,n)).setPosition(...r)),C.setColorAt(p++,N.copy(J).multiplyScalar(.9+.2*Math.sin(t*7)))}}x.count=f;for(let n=P.length-1;n>=0;n--){let r=P[n],i=r.kind===`full`?1.22:.51,a=(r.age+=e)/i;if(a>=1){P.splice(n,1);continue}let[o,s,c]=r.at,l=r.kind===`shadow`?1.67:Math.max(s,.64);for(let e=0;e<(r.kind===`full`?20:9)&&p<C.instanceMatrix.count;e++){let n=e*2.399963,r=(e%7*.13+.39)*a,i=(e%5*.12+.32)*Math.sin(a*Math.PI),s=(1-a)*(.073+e%5*.027);T.makeRotationY(t+n).scale(M.set(s,s*1.6,s)).setPosition(o+Math.cos(n)*r,l+i,c+Math.sin(n)*r),C.setMatrixAt(p,T),C.setColorAt(p++,e%3==0?X:Y)}}C.count=p;for(let e of w)e.instanceMatrix.needsUpdate=!0,e.instanceColor&&(e.instanceColor.needsUpdate=!0)},dispose(){for(let e of w)e.material.dispose(),e.dispose();m.dispose(),y.geometry.dispose(),x.geometry.dispose(),C.geometry.dispose(),c.dispose(),o.clear()}}}var $=async({tier:e,spec:n,rest:r})=>{let i=new d,a=[],o=e=>(a.push(e),e),s=()=>{for(let e of a)e.dispose();i.clear()},c=e===`low`,l=m(e);l.catch(()=>{});try{let e=o(R(c));await r(.17);let a=o(F(n,c));await r(.41);let Z=o(K(c)),d=o(Q(c));await r(.62);let f=o(I(c)),p=o(q());await r(.74);let m=await l,h=o(_(m,n,.43)),{pos:g,turn:y,w:b,d:x,h:S}=n.jail,C=v([{id:`jail`,look:`jail`,pos:g,turn:y,h:S,shape:{kind:`box`,w:b,d:x}}],()=>.86);return i.name=`Sundae Hill`,i.add(e.sky,e.floor,a.banks,a.props,p.root,Z.root,d.root,f.root,h.root),{root:i,bytes:m.bytes,glow:.26,jailOpens:!0,light(){t.uKey.value.set(-.67,.69,.28).normalize(),t.uKeyColor.value.setRGB(1.21,1,.96),t.uFillUp.value.setRGB(.49,.56,.7),t.uFillDown.value.setRGB(.34,.36,.48),t.uFront.value.setRGB(.42,.43,.54),t.uRimColor.value.setRGB(1.1,.83,1.23),t.uHazeColor.value.setRGB(.69,.52,.67),t.uHazeKey.value.setRGB(.87,.65,.66),t.uHaze.value.set(.0085,26,.31),t.uSkyLow.value.set(`#d5a4c2`),t.uSkyHigh.value.set(`#8f93d6`),t.uShadeTint.value.setRGB(.91,.94,1.09),t.uLightTint.value.setRGB(1.05,.98,1.01),t.uGrade.value.set(1.11,1.02,.29,1),t.uShadeInk.value.set(.089,.068,.15,0)},frame(e,t,n,r,i,a){let o=t.boss?.id===`scoop`?t.boss:null;Z.frame(e,o,i),d.frame(e,i,t.time,o,n),f.frame(o?.parts?.[9],i),p.frame(t.idea?.parts,i),C.frame(e,a),h.hideJail(C.gone[0]),h.frame(e,t,n,i)},setTier(){},dispose:s}}catch(e){throw await l.catch(()=>{}),s(),e}};export{$ as createWorld};