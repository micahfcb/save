import{At as $,B as t,Ct as n,R as r,St as i,U as a,W as o,Wt as s,Yt as c,Z as l,dt as u,gt as d,n as f,xt as p,zt as m}from"./scene-0nP_afjM.js";import{n as h}from"./home-DvjrDgl7.js";import{t as g}from"./away-BSTb4rS5.js";import{n as _,t as v}from"./forge-B0-KhgjJ.js";import{t as y}from"./zippy-HljsNOyr.js";import{r as b,t as x}from"./zip-route-BBMsXe5z.js";var S=(e,t=0)=>({c:e,k:t}),C=(e,t)=>Array.from({length:e},(n,r)=>t(r*Math.PI*2/e));function w(e=0){return new m({name:`sewn cloth and zipper metal`,vertexColors:!0,uniforms:{...t,uGleam:{value:e}},vertexShader:`
      attribute vec4 aStuff;varying vec3 vC,vW,vN,vP;varying vec4 vM;varying vec2 vTex;
      void main(){
        mat4 m=modelMatrix;
        #ifdef USE_INSTANCING
          m=modelMatrix*instanceMatrix;
        #endif
        vC=color;
        #ifdef USE_INSTANCING_COLOR
          vC*=instanceColor;
        #endif
        vM=aStuff;vTex=uv;vP=position;vN=normalize(mat3(m)*normal);
        vec4 p=m*vec4(position,1.);vW=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;
      }`,fragmentShader:`
      #define SHADE_FRAGMENT
      ${r}
      varying vec3 vC,vW,vN,vP;varying vec4 vM;varying vec2 vTex;uniform float uGleam;
      void main(){
        vec3 n=normalize(vN),eye=normalize(cameraPosition-vW),h=normalize(uKey+eye),base=vC;
        float shine=pow(max(dot(n,h),0.),vM.x>1.5?29.:11.);
        float rim=pow(1.-max(0.,dot(n,eye)),2.);
        float close=1.-smoothstep(.024,.065,length(fwidth(vW)));
        vec3 fiber=cos(vP*vec3(68.,91.,73.));
        base*=1.+(fiber.x*fiber.y+fiber.z*fiber.y+fiber.x*fiber.z)*.087*close;
        if(vM.x>.5&&vM.x<1.5){
          vec2 p=fract(vTex*vec2(2.3,2.4))-.5;
          float print=1.-smoothstep(.102,.140,length(p));
          base=mix(base,vec3(.79,.73,.64),print*.63);
        }
        vec3 c=base*(.35+shadeLight(vW,n)*.73)*vM.y+vec3(.13,.15,.23)*shine+vec3(.11,.13,.18)*rim*.22;
        if(vM.x>1.5)c=mix(c,base,.29)+vec3(.40,.34,.19)*shine+base*(vM.x>2.5?.21+uGleam:.043);
        gl_FragColor=vec4(shadeFinish(c,vW),1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`})}var T=`varying vec3 vW;void main(){vec4 p=modelMatrix*vec4(position,1.);vW=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}`;function E(e){let n=new i(new $(128,128).rotateX(-Math.PI*.5),new m({name:`patchwork denim cutting table`,vertexShader:T,uniforms:t,fragmentShader:`
      #define SHADE_FRAGMENT
      ${r}
      varying vec3 vW;
      float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.55);}
      float line(float x,float r,float w){return 1.-smoothstep(w,w+.013+fwidth(x)*.48,abs(x-r));}
      float panel(vec2 p,vec2 wide,float r){vec2 d=abs(p)-wide;return length(max(d,0.))+min(max(d.x,d.y),0.)-r;}
      void main(){
        vec2 p=vW.xz,r=mat2(.981,.194,-.194,.981)*p;
        float at=length(p),fade=smoothstep(21.15,22.04,at);
        float near=1.-smoothstep(.025,.075,length(fwidth(p)));
        float thread=.5*(sin(r.x*76.+r.y*7.4)+sin(r.y*84.-r.x*6.3))*.04*near;
        float color=sin(p.x*.53+p.y*.22)*.32+cos(p.y*.57-p.x*.21)*.29;
        vec3 base=mix(vec3(.060,.137,.290),vec3(.16,.28,.46),.52+color*.37);
        base*=.91+.23*exp(-dot(p*.043,p*.043));
        base+=thread*vec3(.16,.27,.37)+(h(floor(r*90.))-.5)*.025*near;
        float hem=panel(r-vec2(0.,.75),vec2(10.18,11.48),2.09);
        float paper=1.-smoothstep(-.14,.17,hem);
        base=mix(base,vec3(.105,.20,.35)*(1.+thread*.33),1.-paper*.72);
        float top=line(hem,-.15,.036);
        float stitch=(line(hem,.43,.055)+line(hem,.70,.042))*step(.31,fract((r.x+r.y)*1.83));
        float bias=line(hem,.14,.074);
        base=mix(base,vec3(.21,.31,.48),top*.80+bias*.43);
        base=mix(base,vec3(.76,.53,.37),stitch*.59);
        float torn=panel(r-vec2(-13.9,4.),vec2(1.84,4.40),.77);
        vec3 side=mix(vec3(.14,.18,.37),vec3(.20,.19,.39),step(0.,r.x));
        base=mix(base,side,(1.-smoothstep(-.20,.06,torn))*.77);
        base=mix(base,vec3(.14,.10,.23),fade);
        float bound=line(at,21.56,.052)+line(at,21.89,.071)*step(.42,fract(atan(p.x,p.y)*86.));
        base=mix(base,vec3(.67,.45,.51),bound*.49);
        gl_FragColor=vec4(shadeFinish(base,vW),1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`}));n.position.y=-.08,n.name=`stitched denim and folded hem`;let a=new i(new s(104,e?24:39,e?11:17),new m({name:`twilight sewing room light`,side:1,depthWrite:!1,uniforms:t,vertexShader:`varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,fragmentShader:`
      #define SHADE_FRAGMENT
      ${r}
      varying vec3 p;
      void main(){
        vec3 d=normalize(p),direction=normalize(vec3(-.61,.23,-.64));
        float k=pow(max(0.,dot(d,direction)),5.);
        float light=smoothstep(-.07,.78,d.y);
        float bands=.045*(.5+.5*cos(atan(d.x,-d.z+.0001)*29.));
        vec3 c=mix(uSkyLow,uSkyHigh,light)+vec3(.27,.20,.13)*k+vec3(bands*.88,bands*.76,bands);
        gl_FragColor=vec4(shadeGrade(c),1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`}));return a.frustumCulled=!1,a.renderOrder=-1,a.name=`warm sewing studio`,{floor:n,sky:a,dispose(){for(let e of[n,a])e.geometry.dispose(),e.material.dispose()}}}var D=[[-1.12,.82],[-.95,-.62],[-.57,-.99],[0,-1.1],[.61,-.99],[.99,-.59],[1.16,.82]],O=`#f2c389`,k=`#2e3158`,A=`#36416e`,j=`#8385b2`,M=`#c98aa8`;function N(e){let t=new u,n=new v(0,e),r=new v(0,e),a=new v(0,e),o=_(0,.018,0,0,1,-Math.PI*.5);n.place(o).press(D,.105,S(j),S(A),!0),n.place(_(0,.122,0,0,[.89,.89,1],-Math.PI*.5)).press(D,.009,S(M)),n.place(_(0,.133,.07,0,[.77,.73,1],-Math.PI*.5)).press(D,.001,S(k));let s=D.map(([e,t])=>[e*.91,.144,-t*.91]);for(let e=1;e<s.length;e++){let t=s[e-1],r=s[e];for(let e=0;e<4;e++){let i=(e+.12)/4,a=(e+.62)/4;n.place().tube([[t[0]+(r[0]-t[0])*i,.152,t[2]+(r[2]-t[2])*i],[t[0]+(r[0]-t[0])*a,.152,t[2]+(r[2]-t[2])*a]],.023,5,S(O))}}r.place(_(0,.006,0,0,[.79,.74,1],-Math.PI*.5)).press(D,.095,S(A),S(j),!0),r.place().tube([[-.84,.11,-.34],[-.43,.12,-.32],[.03,.13,-.32],[.45,.12,-.32],[.88,.095,-.35]],.05,6,S(`#687aaf`));for(let e=0;e<11;e++)r.brick([-.745+e*.149,.144,-.28],[.083,.062,.158],.019,S(O,2));a.brick([0,.02,0],[.249,.092,.21],.044,S(O,2)),a.tube([[0,.065,.063],[-.095,.082,.12],[-.08,.1,.234],[.082,.104,.24],[.098,.086,.114],[0,.065,.063]],.032,6,S(`#ffeac7`,3),!0);let c=n.done(),l=r.done(),d=a.done(),f=w(.08),p=Array.from({length:5},(e,n)=>{let r=new u,a=new u,o=new i(d,f),s=new i(l,f);return a.position.set(0,.116,.49),s.position.z=-.49,o.position.set(0,.148,-.76),a.add(s,o),r.add(new i(c,f),a),t.add(r),r.name=`sewn trap pocket ${n+1}`,{group:r,cover:a,tag:o}});return t.name=`wave pocket traps`,{root:t,frame(e,t){for(let[n,{group:r,cover:i,tag:a}]of p.entries()){let o=e?.[n];if(r.visible=o?.id===`pocket`,!o||!r.visible)continue;let s=o.act===`shut`,c=s?Math.min(1,o.t/.3):0,l=s?Math.sin(o.t*27)*Math.exp(-o.t*9):0,u=.97-.95*c;r.position.set(o.pos[0],Math.max(0,o.pos[1]-.12),o.pos[2]),r.rotation.y=o.heading+.35*Math.sin(n*2.3),r.scale.setScalar(1+.042*l),i.rotation.x=u+.1*l+(s?0:.043*Math.sin(t*3.8+n)),a.position.x=.66-1.32*c}},dispose(){c.dispose(),l.dispose(),d.dispose(),f.dispose(),t.clear()}}}var P=`#edba79`,F=`#eee0c8`,I=`#526e9d`,L=`#946f9a`,R=`#529b9b`,z=`#ca8695`,B=[`#394875`,R,L,z,I];function V(e,t,n,r,i){let a=i?12:26;e.lathe([[.02,.01],[t*.89,.01],[t,.056],[t,.14],[t*.83,.197],[t*.77,.27],[t*.76,n*.71],[t*.84,n*.85],[t,n*.88],[t,n*.96],[t*.87,n],[t*.39,n],[t*.35,n*.91],[.02,n*.81]],a,e=>S(e===4||e===5||e===6?r:e>10?`#846e78`:e===8?P:F,e===8?2:0));for(let o=0;o<(i?3:8);o++){let s=n*.3+o*n*(i?.114:.051),c=t*(.772+.023*Math.cos(o*.75));e.tube(C(a,e=>[c*Math.cos(e),s+Math.sin(e+o*.4)*.026,c*Math.sin(e)]),.03,i?5:7,S(o%3==0?z:r),!0)}}function H(e,t,n,r){let i=B[n%B.length],a=B[(n+2)%B.length];if(t.shape.kind===`round`){V(e,t.shape.r,t.h,i,r);return}let{w:o,d:s}=t.shape,c=t.h;for(let t=0;t<4;t++){let n=(t+.51)*c/4,l=t%2?a:i;e.brick([.087*Math.sin(t),n,.05*Math.cos(t)],[o*(.986-t*.032),c*.26,s*(.978-t*.034)],.19,S(l,+(t===1)),S(l)),e.brick([.025,n+c*.058,s*.49-t*.024],[o*.89,.055,.077],.024,S(t%2?F:z));let u=r?5:7;for(let r=0;r<u;r++)e.brick([(r-(u-1)*.5)*o*.72/(u-1),n-c*.045,s*.525-t*.023],[o*.052,.039,.033],.011,S(t%2?P:F))}n%3==0&&(e.egg([-.52,c*.985,.035],[.39,.24,.28],S(P),r?10:18,r?6:10,.58,.65),e.egg([.54,c*.98,.035],[.27,.2,.39],S(R),r?10:18,r?6:10,.58,.69))}function U(e,t){let n=new v(.17,t),r=new v(.27,t);for(let[r,i]of e.solids.entries())n.place(_(...i.pos,-i.turn)),H(n,i,r,t);for(let e=0;e<20;e++){let t=(e-9.5)*.18;r.place(_(23.7*Math.sin(t),0,-23.7*Math.cos(t),-t)),r.brick([0,.21,0],[4.24,.55,1.3],.15,S(B[e%B.length])),r.brick([0,.5,.35],[4.18,.11,.46],.052,S(e%2?P:F)),e%4==1&&r.brick([0,.36,-2.21],[2.01,.72,1.98],.19,S(e%2?L:I))}for(let[e,[n,i]]of[[-12.9,-10.2],[12.2,-10.8],[-19.3,7.4],[19.1,7.4]].entries())r.place(_(n,0,i,.6*(e-1),1,0,e%2?-.1:.13)),V(r,e%2?.99:.83,2.28-e*.13,B[(e+1)%B.length],t);let a=new i(n.done(),w()),o=new i(r.done(),w());return a.name=`cloth stacks and cotton spools`,o.name=`bound edge of the patchwork`,{side:a,edge:o,dispose(){for(let e of[a,o])e.geometry.dispose(),e.material.dispose()}}}var W=`#f2bc58`,G=`#fff1bf`,K=`#9c6847`,q=`#d65e6e`,J=`#77ded2`,Y=new l(`#b6f8d9`),X=new l(`#ff9b76`);function Z(e){return new m({name:e?`jam ring and clearance progress`:`short cue showing the direction of the next pull`,side:2,transparent:!0,depthWrite:!1,uniforms:{...t,uPaint:{value:Y.clone()},uPower:{value:1},uProgress:{value:0},uRing:{value:Number(e)}},vertexShader:`varying vec2 p;void main(){p=vec2(uv.x,1.-uv.y);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,fragmentShader:`
      varying vec2 p;uniform vec3 uPaint;uniform float uTime,uPower,uProgress,uRing;
      void main(){
        float alpha,color;
        if(uRing>.5){
          vec2 q=p*2.-1.;float r=length(q),a=fract(atan(q.x,q.y)/6.2831853+.5);
          float edge=exp(-pow((r-.73)*77.,2.));
          float dash=pow(.5+.5*sin(a*125.-uTime*8.),2.);
          float clear=step(a,uProgress)*exp(-pow((r-.82)*40.,2.));
          alpha=edge*(.57+.43*dash)+clear*.89;
          color=clear;
        }else{
          float side=abs(p.x-.5)*2.;
          float head=1.-smoothstep(.028,.071,abs(fract(p.y*2.8-uTime*2.1)-.52+side*.29));
          float ends=smoothstep(.01,.075,p.y)*(1.-smoothstep(.92,.99,p.y));
          float body=(1.-smoothstep(.43,.78,side))*head*ends;
          alpha=body;
          color=head*.33;
        }
        gl_FragColor=vec4(mix(uPaint,vec3(1.,.98,.80),color*.54),min(1.,uPower*alpha));
        #include <colorspace_fragment>
      }`})}function Q(e){let t=new u,n=function(e){let t=new v(0,e),n=new v(0,e),r=e?12:21;t.brick([0,.095,.055],[.98,.242,.67],.091,S(K,2)),t.brick([0,.201,.021],[.88,.183,.59],.083,S(W,2)),t.brick([0,.283,.097],[.58,.145,.415],.053,S(G,3));for(let n of[-1,1])t.egg([n*.343,.231,.217],[.103,.074,.106],S(G,3),e?7:13,6),t.brick([n*.366,.019,-.13],[.196,.115,.449],.041,S(W,2));return n.tube([[-.22,.026,0],[-.33,.171,0],[-.29,.41,.026],[-.14,.533,.019],[.12,.551,.019],[.29,.418,.026],[.33,.17,0],[.22,.026,0],[-.22,.026,0]],.085,e?7:10,S(`#e69b48`,2),!0),n.tube([[-.28,.243,.053],[-.25,.39,.067],[-.127,.465,.072],[.101,.487,.07],[.248,.378,.063]],.036,e?6:8,S(G,3)),n.egg([0,.02,0],[.248,.093,.121],S(J,3),r,e?6:10),{shell:t.done(),ring:n.done()}}(e),r=w(.17),a=w(.25),o=new i(function(e){let t=new v(0,e),n=e?7:11;return t.brick([-.106,.055,.03],[.408,.129,.267],.028,S(K,2)),t.tube([[-.15,.09,0],[-.04,.195,-.01],[.123,.35,-.007],[.231,.511,.022],[.21,.673,.035],[.064,.742,.058],[-.06,.697,.078]],.102,n,S(q,2)),t.tube([[.014,.263,.094],[.121,.41,.095],[.162,.548,.118],[.12,.661,.144]],.035,e?6:8,S(`#ffc0a5`,3)),t.done()}(e),w(.11)),s=x.map((e,o)=>{let s=new u,c=new i(n.ring,a),l=new i(n.shell,r);return s.add(l,c),c.position.set(0,.33,-.116),t.add(s),s.name=`moving brass zipper slider ${o+1}`,{rig:s,hinge:c}}),c=new $(1,1).rotateX(-Math.PI*.5),l=new i(c,Z(!0)),d=new i(c,Z(!1));l.renderOrder=4,d.renderOrder=3,l.name=`back-up meter at the curled tooth`,d.name=`follow the next part of the zipper`,t.add(o,l,d),t.name=`pull tabs and bent zipper tooth`,o.name=`coral tooth caught by the slider`;let f=(e,t,n)=>{let r=t[0]-e[0],i=t[2]-e[2],a=Math.hypot(r,i);d.visible=a>.14,d.visible&&(d.position.set((e[0]+t[0])*.5,.27,(e[2]+t[2])*.5),d.rotation.y=Math.atan2(r,i),d.scale.set(n?1.17:.9,1,a),d.material.uniforms.uPaint.value.copy(n?X:Y),d.material.uniforms.uPower.value=n?1:.82)};return{root:t,frame(e,t,n){let r=t?.parts,i=t?.x,c=r?.[4],u=i?.at??-1,p=Math.max(0,Math.min(1,i?.back??0));d.visible=!1,o.visible=!!c&&(c.act===`curl`||c.act===`jam`),l.visible=!1;for(let[a,{rig:o,hinge:d}]of s.entries()){let s=r?.[a];if(o.visible=!!s&&s.act!==`off`,!s||!o.visible)continue;let m=s.act===`jam`,h=s.act===`pull`,g=s.act===`close`||s.act===`closed`,_=m?(1-.7*p)*Math.sin(n*29+1):0,v=.057*_,S=Math.PI-s.heading;if(o.position.set(s.pos[0]+Math.cos(S)*v,s.pos[1]+.016+.026*Math.abs(_),s.pos[2]-Math.sin(S)*v),o.rotation.set(.09*_,S+.055*_,-.075*_,`YXZ`),d.rotation.x=g?-1.14:h?-.55+.12*Math.sin(n*16):m?-.24+.22*_:-.19+.114*Math.sin(n*4.5+a*.8),d.rotation.z=m?.18*_:0,!t||u!==a)continue;let C=e.units.find(e=>e.id===t.x.by);if(m&&c)l.visible=!0,l.position.set(c.pos[0],.295,c.pos[2]),l.scale.set(2.82,1,2.82),l.material.uniforms.uPaint.value.copy(X).lerp(Y,p*.75),l.material.uniforms.uProgress.value=p,l.material.uniforms.uPower.value=.82+.18*Math.sin(n*12),f(s.pos,y(t),!0);else if(h){let e=y(t),n=(i?.[`z${a}`]??0)*x[a].length,r=b(a,Math.min(x[a].length,n+.27)).pos;(C||t.x.demo)&&f(r,e,!1)}}if(o.visible&&c){let e=c.act===`jam`,t=Math.PI-c.heading,r=e?Math.sin(n*31)*.16*(1-p):.03*Math.sin(n*4.3);o.position.set(c.pos[0]+.3*Math.cos(t),c.pos[1]+.01,c.pos[2]-.3*Math.sin(t)),o.rotation.set(-.15+.71*p,t+.17*r,.22+r,`YXZ`),o.scale.set(1,1-.77*p,1)}a.uniforms.uGleam.value=.26+.19*Math.sin(n*5.1)+(i?.jam?.15:0)},dispose(){n.shell.dispose(),n.ring.dispose(),r.dispose(),a.dispose(),o.geometry.dispose(),o.material.dispose(),c.dispose(),l.material.dispose(),d.material.dispose(),t.clear()}}}var ee=[`#ffde9c`,`#e89b9f`,`#a7f3c6`,`#95dce5`].map(e=>new l(e)),te=new Set([`jam`,`free`,`shut`,`lock`,`caught`,`reopen`,`glide`]);function ne(e){let t=e?44:68,r=new $(1,1),i=new n({color:`white`,side:2,toneMapped:!1}),a=new d(r,i,t),o=[],s=new p,l=new p,u=new c,f=-1;return a.count=0,a.frustumCulled=!1,a.name=`sparks and thread scraps from the zipper`,{mesh:a,frame(e,n,r,i){r<f&&(o.length=0),f=r;for(let e of i)e.type===`boss`&&te.has(e.what)&&o.push({at:[...e.pos],age:0,kind:e.what});let c=0;for(let r=o.length-1;r>=0;r--){let i=o[r],d=i.kind===`shut`||i.kind===`lock`,f=d?22:i.kind===`glide`?4:13,p=d?.91:.52,m=(i.age+=e)/p;if(m>=1)o.splice(r,1);else for(let e=0;e<f&&c<t;e++){let t=e*2.39996,r=(d?2.86:1.31)*m*(.51+e%4*.16),o=(.4+e%5*.22)*Math.sin(Math.PI*m)*(d?1.32:1),f=(.072+e%4*.025)*(1-m*.66);s.makeRotationY(t+n*6.3).multiply(l.makeRotationZ(t+n*4.3)).scale(u.set(f,f*(1.65+e%3*.5),f)).setPosition(i.at[0]+Math.sin(t)*r,Math.max(.15,i.at[1])+o,i.at[2]+Math.cos(t)*r),a.setMatrixAt(c,s),a.setColorAt(c++,ee[d?e%4:i.kind===`jam`?1:i.kind===`free`?2:0])}}a.count=c,a.instanceMatrix.needsUpdate=!0,a.instanceColor&&(a.instanceColor.needsUpdate=!0)},dispose(){r.dispose(),i.dispose(),a.dispose()}}}var re=[`#55b1b1`,`#d585a2`,`#61a7be`,`#d69594`].map(e=>new l(e)),ie=[`#ffe7a5`,`#ffe9bb`,`#ffdfa3`,`#ffe2b4`].map(e=>new l(e)),ae=new l(`#d6a36a`);function oe(e){let n=new u,s=function(e){let t=new v(0,e);return t.brick([0,.006,0],[.47,.141,.251],.047,S(`#d4a167`,2)),t.brick([.216,.031,.017],[.22,.124,.202],.049,S(`#e8bd83`,2)),t.brick([-.067,.083,-.01],[.218,.025,.138],.012,S(`#fff1be`,3)),t.done()}(e),f=w(.13),h=new p,g=new c,_=x.map(({length:c},l)=>{let u=new i(function(e){let t=x[e],n=t.length,r=[],i=[],s=[],c=[],l=[],u=Math.ceil(n/.21),d=[...Array.from({length:u+1},(e,t)=>n*t/u),...t.runs.slice(1).map(e=>e.from)].sort((e,t)=>e-t).filter((e,t,n)=>t===0||e-n[t-1]>.001);for(let[t,a]of[{open:[-.49,.49],closed:[-.019,.019],height:.042},{open:[-.41,-1.03],closed:[-.087,-.707],height:.102},{open:[.41,1.03],closed:[.087,.707],height:.102}].entries()){let o=r.length/3;for(let[u,f]of d.entries()){let{pos:d}=b(e,f),p=b(e,f-.061).pos,m=b(e,f+.061).pos,h=m[0]-p[0],g=m[2]-p[2],_=Math.hypot(h,g)||1,v=g/_,y=-h/_;for(let e=0;e<4;e++){let p=e/3,m=a.open[0]+(a.open[1]-a.open[0])*p,h=a.closed[0]+(a.closed[1]-a.closed[0])*p,g=a.height+(t?Math.sin(Math.PI*p)*.024:0);if(r.push(d[0]+v*m,g,d[2]+y*m),i.push(d[0]+v*h,g,d[2]+y*h),s.push(p,f/n),c.push(f,t),u===0||e===0)continue;let _=o+u*4+e;l.push(_-4-1,_-4,_,_-4-1,_,_-1)}}}let f=new o;f.setIndex(l);for(let[e,t,n]of[[`position`,r,3],[`aClosed`,i,3],[`uv`,s,2],[`aTape`,c,2]])f.setAttribute(e,new a(new Float32Array(t),n));return f.computeBoundingSphere(),f}(l),function(e){return new m({name:`woven zipper tape, stitches and open seam`,side:2,uniforms:{...t,uDye:{value:re[e]},uClosed:{value:0},uFocus:{value:0}},vertexShader:`
      attribute vec3 aClosed;attribute vec2 aTape;
      uniform float uClosed;
      varying vec3 vW;varying vec2 vTex,vTape;
      void main(){
        vTex=uv;vTape=aTape;
        float k=smoothstep(-.18,.24,uClosed-aTape.x);
        vec4 p=modelMatrix*vec4(mix(position,aClosed,k),1.);
        vW=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;
      }`,fragmentShader:`
      #define SHADE_FRAGMENT
      ${r}
      varying vec3 vW;varying vec2 vTex,vTape;uniform vec3 uDye;uniform float uClosed,uFocus;
      float stripe(float x,float w){return 1.-smoothstep(w,w+.007+fwidth(x)*.56,abs(x));}
      void main(){
        float d=vTex.x;
        float weave=(sin(vW.x*81.+vW.z*65.)+cos(vW.x*73.-vW.z*84.))*.13*(1.-smoothstep(.038,.093,length(fwidth(vW))));
        vec3 c;
        if(vTape.y<.5){
          float lip=abs(d-.5)*2.;
          c=mix(vec3(.016,.018,.036),vec3(.079,.068,.139),lip*lip+weave*.13);
          float old=1.-smoothstep(.011,.031,abs(fract(vTape.x*4.1)-.5));
          c+=old*vec3(.046,.044,.07)*lip;
        }else{
          float rib=.5+.5*cos(vTape.x*84.);
          float shadow=smoothstep(.04,.34,d);
          c=uDye*(.39+.47*shadow+.07*rib+weave*.12);
          c=mix(c,uDye*.47,stripe(d-.044,.035)*.46);
          c=mix(c,uDye*.29,stripe(d-.975,.033)*.56);
          float run=step(.29,fract(vTape.x*3.82+.23*vTape.y));
          float stitch=(stripe(d-.74,.020)+stripe(d-.88,.018))*.61*run;
          c=mix(c,vec3(.96,.73,.56),min(1.,stitch));
          float now=exp(-abs(uClosed-vTape.x)*2.45)*uFocus;
          c+=uDye*now*.30;
        }
        gl_FragColor=vec4(shadeFinish(c,vW),1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`})}(l)),p=[],h=e?.392:.344;for(let e of[-1,1])for(let t=.24+(e>0?h*.47:0);t<c-.18;t+=h){let{pos:n,heading:r}=b(l,t),i=Math.PI-r;p.push({along:t,x:n[0],z:n[2],yaw:i,side:e,dx:Math.cos(i)*e,dz:-Math.sin(i)*e})}let g=new d(s,f,p.length);return g.frustumCulled=!1,u.frustumCulled=!1,u.name=`woven zipper tape ${l+1}`,g.name=`rows of metal zipper teeth ${l+1}`,n.add(u,g),{tape:u,teeth:g,rows:p,closed:-99,focus:-1}}),y=new l;return n.name=`complete zipper seams`,{root:n,frame(t,n){for(let[r,i]of _.entries()){let a=t?.parts?.[r],o=!!a&&a.act!==`off`;if(i.teeth.visible=i.tape.visible=o,!o||!a||!t)continue;let s=Math.max(0,Math.min(1,t.x[`z${r}`]??0))*x[r].length,c=t.x.at===r||a.act===`close`;i.tape.material.uniforms.uClosed.value=s,i.tape.material.uniforms.uFocus.value=c?.46+.31*Math.sin(n*14):.1;let l=+(a.act===`close`);if(!(Math.abs(s-i.closed)<.005&&i.focus===l)){i.closed=s,i.focus=l;for(let[t,n]of i.rows.entries()){let a=Math.max(0,Math.min(1,(s-n.along+.17)/.45)),o=a*a*(3-2*a),c=.59-.38*o;h.makeRotationY(n.yaw+(n.side>0?Math.PI:0)).scale(g.set(1,1,e?1.08:1)).setPosition(n.x+n.dx*c,.155+.031*o,n.z+n.dz*c),i.teeth.setMatrixAt(t,h),i.teeth.setColorAt(t,y.copy(ae).lerp(ie[r],.4+.44*o+.16*l))}i.teeth.instanceMatrix.needsUpdate=!0,i.teeth.instanceColor&&(i.teeth.instanceColor.needsUpdate=!0)}}},dispose(){for(let e of _)e.tape.geometry.dispose(),e.tape.material.dispose(),e.teeth.dispose();s.dispose(),f.dispose(),n.clear()}}}var e=async({tier:e,spec:n,rest:r})=>{let i=new u,a=[],o=e=>(a.push(e),e),s=()=>{for(let e of a)e.dispose();i.clear()},c=e===`low`,l=f(e);l.catch(()=>{});try{let e=o(E(c));await r(.16);let a=o(U(n,c));await r(.38);let u=o(oe(c)),d=o(Q(c));await r(.63);let f=o(N(c)),p=o(ne(c)),m=await l,_=o(h(m,n,.43)),{pos:v,turn:y,w:b,d:x,h:S}=n.jail,C=g([{id:`jail`,look:`jail`,pos:v,turn:y,h:S,shape:{kind:`box`,w:b,d:x}}],()=>.81);return i.name=`Zipper Land`,i.add(e.sky,e.floor,a.edge,a.side,f.root,u.root,d.root,p.mesh,_.root),{root:i,bytes:m.bytes,glow:.19,jailOpens:!0,light(){t.uKey.value.set(-.55,.74,.4).normalize(),t.uKeyColor.value.setRGB(1.2,1.06,.96),t.uFillUp.value.setRGB(.52,.56,.69),t.uFillDown.value.setRGB(.3,.36,.52),t.uFront.value.setRGB(.44,.47,.6),t.uRimColor.value.setRGB(1.07,.93,1.36),t.uHazeColor.value.setRGB(.184,.204,.35),t.uHazeKey.value.setRGB(.34,.31,.48),t.uHaze.value.set(.009,25,.33),t.uSkyLow.value.set(`#9694bf`),t.uSkyHigh.value.set(`#64699f`),t.uShadeTint.value.setRGB(.88,.92,1.12),t.uLightTint.value.setRGB(1.08,1.03,.98),t.uGrade.value.set(1.11,1.02,.26,1),t.uShadeInk.value.set(.053,.058,.12,0)},frame(e,t,n,r,i,a){let o=t.boss?.id===`zippy`?t.boss:null;u.frame(o,i),d.frame(t,o,i),f.frame(t.idea?.parts,i),p.frame(e,i,t.time,n),C.frame(e,a),_.hideJail(C.gone[0]),_.frame(e,t,n,i)},setTier(){},dispose:s}}catch(e){throw await l.catch(()=>{}),s(),e}};export{e as createWorld};