import{At as $,B as t,Ct as n,Jt as r,R as i,St as a,Wt as o,Yt as s,Z as c,dt as l,gt as u,n as d,xt as f,zt as p}from"./scene-0nP_afjM.js";import{n as m}from"./home-DvjrDgl7.js";import{t as h}from"./away-BSTb4rS5.js";import{ai as g,oi as _,si as v}from"./index-DgI0jZ7J.js";import{n as y,t as b}from"./forge-B0-KhgjJ.js";var x=[`#ffe3a0`,`#80f7c7`,`#fd9780`,`#95c6fa`].map(e=>new c(e)),S=new Set([`gate`,`miss`,`save`,`rebound`,`bank`,`goal`]);function C(e){let t=e?57:105,r=new $(1,1),i=new n({color:`white`,side:2,toneMapped:!1}),a=new u(r,i,t),o=new f,c=new f,l=new s,d=[];a.name=`paper confetti at the goal and across the gate`,a.count=0,a.frustumCulled=!1;let p=-1,m=``;return{mesh:a,frame(e,n,r,i,s){r<p&&(d.length=0,m=``),p=r;let u=!1;for(let e of s)e.type===`boss`&&S.has(e.what)&&(d.push({at:[...e.pos],age:0,kind:e.what}),u||=e.what===`goal`);i?.act===`goal`&&m!==`goal`&&!u&&d.push({at:[i.x.side>0?-2.7:2.7,.64,-7.78],age:i.t,kind:`goal`}),m=i?.act??``;let f=0;for(let r=d.length-1;r>=0;r--){let i=d[r],s=i.kind===`goal`,u=i.kind===`miss`||i.kind===`save`,p=s?1.38:.48,m=(i.age+=e)/p;if(m>=1){d.splice(r,1);continue}let[h,g,_]=i.at,v=s?t-8:12;for(let e=0;e<v&&f<t;e++){let t=e*2.39996,r=(1-m*.75)*(.086+e%5*.025+(s?.058:0)),i=(s?4.7:1.12)*m*(.38+e%7*.095),d=(s?1.1+e%11*.22:.36+e%6*.1)*Math.sin(Math.PI*m);o.makeRotationY(t+n*4.6).multiply(c.makeRotationX(n*5.1+e*.74)).scale(l.set(r,r*(e%2?1.8:.7),r)),o.setPosition(h+Math.cos(t)*i,Math.max(.14,g)+d,_+Math.sin(t)*i),a.setMatrixAt(f,o),a.setColorAt(f++,x[s?e%4:u?2:e%3==0?0:1])}}a.count=f,a.instanceMatrix.needsUpdate=!0,a.instanceColor&&(a.instanceColor.needsUpdate=!0)},dispose(){r.dispose(),i.dispose(),a.dispose()}}}var w=(e,t=0)=>({c:e,k:t}),T=(e,t)=>Array.from({length:e},(n,r)=>t(r*Math.PI*2/e)),E=`#273958`,D=`#397b81`,O=`#d56565`,k=`#ffcc70`,A=`#f8edcf`;function j(e=0){return new p({name:`enamel and cloth at the stadium`,uniforms:{...t,uLamp:{value:e}},vertexColors:!0,vertexShader:`
      attribute vec4 aStuff;varying vec3 vC,vW,vN;varying vec4 vM;varying vec2 vTex;
      void main(){vC=color;vM=aStuff;vTex=uv;vN=normalize(mat3(modelMatrix)*normal);
        vec4 p=modelMatrix*vec4(position,1.);vW=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}
    `,fragmentShader:`
      #define SHADE_FRAGMENT
      ${i}
      varying vec3 vC,vW,vN;varying vec4 vM;varying vec2 vTex;uniform float uLamp;
      void main(){
        vec3 n=normalize(vN),eye=normalize(cameraPosition-vW),ref=normalize(uKey+eye),base=vC;
        float bright=pow(max(dot(ref,n),0.),34.);
        if(vM.x>.5&&vM.x<1.5)base=mix(base,vec3(.84,.69,.51),.56*smoothstep(.53,.67,sin(vTex.x*6.3)));
        vec3 c=base*(.31+shadeLight(vW,n)*.74)*vM.y+vec3(.15,.21,.23)*bright;
        if(vM.x>1.5)c=mix(c,base,.58)+base*(uLamp+.14)*min(vM.x,3.);
        gl_FragColor=vec4(shadeFinish(c,vW),1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`})}function M(e,t,n,r){let i=n%2?O:D;if(t.shape.kind===`round`){let n=t.shape.r,a=t.h,o=r?12:22;e.lathe([[.02,.01],[n*.9,.02],[n,.1],[n,a*.19],[n*.95,a*.68],[n*.93,a*.82],[n*.8,a*.99],[.02,a]],o,e=>w(e===2?A:e===3?i:e>4?`#45627a`:E,+(e===3))),e.tube(T(o,e=>[n*.955*Math.cos(e),a*.67,n*.955*Math.sin(e)]),.048,6,w(k),!0);return}let{w:a,d:o}=t.shape,s=t.h;e.brick([0,.42,0],[a,.84,o],.14,w(E));for(let t=0;t<3;t++){let n=.71+t*(s-.68)/3;e.brick([0,n,-.1*t],[a*.94,(s-.62)/3,o*.88],.1,w(t%2?i:E)),e.brick([0,n+.27,o*.305-.1*t],[a*.91,.13,o*.35],.044,w(t%2?A:i));for(let r=0;r<4;r++){let s=(r-1.5)*a*.212;e.brick([s,n+.4,o*.28-.08*t],[a*.157,.29,.21],.061,w(r%3==0?A:i))}}let c=s*.42;e.brick([0,c,o*.525],[a*.82,.51,.115],.046,w(E)),e.brick([0,c,o*.593],[a*.61,.087,.042],.019,w(k))}function N(e,t,n,r){e.place(y(t,0,n,Math.atan2(-t,-n)));let i=r?9:15;e.lathe([[.02,-.03],[.81,-.03],[.94,.07],[.75,.22],[.38,.39],[.23,1.05],[.19,9.44],[.31,9.6],[.02,9.65]],i,e=>w(e===2?D:e===4?k:E)),e.tube([[-1.37,9.98,.1],[0,9.27,0],[1.37,9.98,.1]],.074,6,w(D)),e.brick([0,10.06,.23],[3.61,1.82,.36],.18,w(E)),e.brick([0,10.07,.445],[3.39,1.59,.16],.12,w(`#5e859b`));for(let t=0;t<6;t++){let n=(t%3-1)*1.015,r=9.7+Math.floor(t/3)*.66;e.brick([n,r,.54],[.87,.52,.21],.122,w(`#d9d2b7`)),e.brick([n,r,.68],[.7,.38,.095],.085,w(t%4==1?`#ddf4fc`:`#fff1c5`,3))}}function P(e,t){let n=new b(.15,t),r=new b(.14,t);for(let[r,i]of e.solids.entries())n.place(y(...i.pos,-i.turn)),M(n,i,r,t);for(let[e,n]of[[-19,-11],[19,-11],[-19.4,8.7],[19.4,8.7]])N(r,e,n,t);for(let e=0;e<18;e++){let t=(e-8.5)*.17,n=e%2==0?D:O;r.place(y(Math.sin(t)*23.3,0,-Math.cos(t)*23.3,-t)),r.brick([0,.66,0],[3.96,1.6,1.26],.15,w(E)),r.brick([0,1.52,.18],[3.86,.31,.98],.084,w(n)),r.brick([0,1.76,.12],[3.77,.21,.55],.071,w(e%4<2?k:A)),e%3==0&&(r.tube([[0,1.76,-.1],[0,5.9,-.1]],.048,6,w(`#97b7c6`)),r.net([[[.03,5.2,-.081],[.58,5.17,-.061],[1.54,5.25,-.09]],[[.03,5.84,-.081],[.61,5.83,-.01],[1.52,5.93,-.07]]],w(n,1)))}let i=new a(n.done(),j()),o=new a(r.done(),j(.2));return i.name=`teal and coral grandstands`,o.name=`floodlight towers and cup flags`,{near:i,far:o,dispose(){for(let e of[i,o])e.geometry.dispose(),e.material.dispose()}}}var F=new c(`#a5ffc7`),I=new c(`#ffc27b`),L=new c(`#ffe8a4`),R=new c(`#71d9ef`),z=new c(`#fff5cb`),B=`
  varying vec2 p;
  void main(){p=vec2(uv.x,1.-uv.y);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}
`;function V(){return new p({name:`projected rolling pass and true flight trail`,side:2,transparent:!0,depthWrite:!1,vertexShader:B,uniforms:{...t,uPaint:{value:F.clone()},uMode:{value:0},uSpan:{value:1},uStrength:{value:0}},fragmentShader:`
      varying vec2 p;uniform vec3 uPaint;uniform float uTime,uMode,uSpan,uStrength;
      void main(){
        float side=abs(p.x-.5)*2., along=p.y*uSpan;
        float cuts=smoothstep(.35,.46,fract(along*.91-uTime*.55));
        float line=(1.-smoothstep(.21,.43,side))*mix(.39,.74,cuts);
        float ridge=1.-smoothstep(.064,.114,abs(fract(along*.73-uTime*1.3)-.42+side*.29));
        float lights=(1.-smoothstep(.48,.69,side))*ridge;
        float glow=exp(-pow(side*2.9,2.))*.22;
        float dashed=mix(line*cuts+glow,line+lights*.86+glow,min(1.,uMode));
        float tipping=smoothstep(0.,.027,p.y)*(1.-smoothstep(.974,1.,p.y));
        float fade=mix(1.,p.y*.78+.22,float(uMode>1.5));
        vec3 c=mix(uPaint,vec3(1.,.98,.79),lights*.45);
        gl_FragColor=vec4(c,dashed*tipping*uStrength*fade);
        #include <colorspace_fragment>
      }`})}function H(){return new p({name:`gate end lights and set-foot arc`,side:2,transparent:!0,depthWrite:!1,vertexShader:B,uniforms:{...t,uPaint:{value:F.clone()},uCharge:{value:0},uGlow:{value:0},uStyle:{value:0}},fragmentShader:`
      varying vec2 p;uniform vec3 uPaint;
      uniform float uTime,uCharge,uGlow,uStyle;
      void main(){
        vec2 d=p*2.-1.;float r=length(d),a=fract(atan(d.x,d.y)/6.2831853+.5);
        float band=exp(-pow((r-.76)*72.,2.));
        float track=exp(-pow((r-.84)*89.,2.));
        float dash=.53+.47*sin(a*138.+uTime*5.6);
        float charged=step(a,uCharge)*exp(-pow((r-.834)*38.,2.));
        float halo=exp(-pow((r-.80)*12.,2.))*.21;
        float alpha=band*.54+track*.61*dash+charged*.86+halo;
        if(uStyle>.5){
          float brace=exp(-pow((abs(d.y)-.80)*76.,2.))*(1.-smoothstep(.53,.91,abs(d.x)));
          float strip=exp(-pow(d.x*15.,2.))*(1.-smoothstep(.76,.98,abs(d.y)))*(.51+.38*cos(d.y*46.-uTime*8.));
          alpha=brace*.84+strip*.74+exp(-pow(d.x*5.8,2.))*.125;
        }
        gl_FragColor=vec4(mix(uPaint,vec3(.99,1.,.79),charged*.53),min(1.,alpha)*uGlow);
        #include <colorspace_fragment>
      }`})}function U(e){var t,n,r;let i=new l,o=new $(1,1).rotateX(-Math.PI*.5),s=j(),c=j(.28),u=(t=new b(0,e),n=new b(0,e),r=e?12:21,t.lathe([[.03,.013],[.28,.018],[.3,.045],[.286,.106],[.2,.135],[.123,.17],[.097,.35],[.149,.38]],r,e=>w(e===2?A:e===4?D:E,e===2?2:0)),n.egg([0,.4,0],[.146,.179,.143],w(`#a3f9c6`,3),r,e?7:11),n.egg([0,.414,0],[.117,.152,.118],w(`#bdfbdd`,3),r,e?7:11),{body:t.done(),bulb:n.done()}),d=[-1,1].map(e=>{let t=new l,n=new a(u.body,s),r=new a(u.bulb,c);return t.position.set(0,0,e*g),t.add(n,r),t}),f=new l;f.add(...d),f.name=`lit pass gate`;let p=new a(o,H()),m=new a(o,H()),h=new a(o,V()),_=new a(o,V());p.material.uniforms.uStyle.value=1,p.scale.set(1.66,1,g*2.7),p.position.y=.026,p.renderOrder=2,m.renderOrder=3,h.renderOrder=2,_.renderOrder=3,m.scale.set(2.66,1,2.66),m.name=`settle ring around the ball holder`,h.name=`true projected pass lane`,_.name=`trail behind the actual football`,f.add(p),i.add(f,h,_,m),i.name=`Cup Night pass indicators`;function v(e,t,n,r,i,a,o){let s=n[0]-t[0],c=n[2]-t[2],l=Math.hypot(s,c);if(e.visible=l>.08,!e.visible)return;e.position.set((t[0]+n[0])*.5,i===2?.037:.026,(t[2]+n[2])*.5),e.rotation.y=Math.atan2(s,c),e.scale.set(r,1,l);let u=e.material.uniforms;u.uPaint.value.copy(o),u.uMode.value=i,u.uSpan.value=l,u.uStrength.value=a}let y=-9,x=[0,0,3.6],S=[0,0,0];return{root:i,frame(e,t,n){let r=t?.parts?.[0],i=t?.parts?.[1],a=t?.parts?.[2],o=t?.x,s=i?.act,l=s===`lined`,u=s===`setting`;if(f.visible=r?.act===`live`,h.visible=_.visible=m.visible=!1,r&&f.visible?(f.position.set(r.pos[0],0,r.pos[2]),x=r.pos,y=n):t?.x.ball===1&&n-y<.34&&(f.visible=!0,f.position.set(x[0],0,x[2])),f.visible&&(p.material.uniforms.uGlow.value=(l||u||o?.ball===1?1:.72)*(.84+.16*Math.sin(n*5.2)),p.material.uniforms.uPaint.value.copy(l||u?F:o?.ball===1?R:I),c.uniforms.uLamp.value=l||u?.42:.19),i&&a&&s!==`off`&&v(h,i.pos,a.pos,l||u?.91:.68,l||u?1:0,l?1:u?.82:.72,l?F:u?L:I),o&&(o.ball===1||o.ball===2||o.ball===3)){let[t,n,r]=e.ball.pos,i=e.ball.vel[0],a=e.ball.vel[2],s=Math.hypot(i,a);if(s>.2){let c=Math.min(2.72,Math.hypot(t-o.fx,r-o.fz));S[0]=t-c*i/s,S[1]=n,S[2]=r-c*a/s,v(_,S,e.ball.pos,o.ball===1?.83:1.03,2,.91,o.ball===2?z:R)}}if(u||l&&t?.stage===3&&(t.x.gates??0)>=1){let t=e.units.find(t=>t.id===e.active);t&&(m.visible=!0,m.position.set(t.pos[0],.031,t.pos[2]),m.material.uniforms.uGlow.value=l?1:.94,m.material.uniforms.uPaint.value.copy(l?F:L),m.material.uniforms.uCharge.value=o?.settle??0)}},dispose(){u.body.dispose(),u.bulb.dispose(),s.dispose(),c.dispose(),o.dispose();for(let e of[p,m,h,_])e.material.dispose();i.clear()}}}var W=3.55,G=2.72,K=e=>Math.max(0,Math.min(1,e)),q=new c(`#7bacc5`),J=new c(`#e8ff9b`),Y=new c(`#ffd785`);function X(e,n){return new p({name:e?`side cords of the goal`:`goal net that flexes behind the football`,side:2,transparent:!0,depthWrite:!1,uniforms:{...t,uGrid:{value:new r(n,12)},uHit:{value:new r(.5,.18)},uWag:{value:0},uAge:{value:0},uTint:{value:q.clone()}},vertexShader:`
      uniform vec2 uHit;uniform float uWag,uAge;varying vec2 p;
      void main(){
        p=uv;vec3 s=position;
        float gap=length((p-uHit)*vec2(2.,1.3));
        float mask=sin(p.x*3.14159)*sin(p.y*3.14159);
        s.z-=mask*uWag*.73*exp(-gap*6.)*sin(gap*19.-uAge*23.);
        gl_Position=projectionMatrix*modelViewMatrix*vec4(s,1.);
      }`,fragmentShader:`
      uniform vec2 uGrid,uHit;uniform float uWag;uniform vec3 uTint;varying vec2 p;
      void main(){
        vec2 r=p*uGrid, f=abs(fract(r)-.5);
        float fine=max(fwidth(r.x),fwidth(r.y));
        float mesh=max(smoothstep(.447,.489,f.x),smoothstep(.447,.489,f.y));
        float seam=smoothstep(.477,.5,max(abs(p.x-.5),abs(p.y-.5)));
        float pulse=exp(-12.*length(p-uHit))*uWag;
        gl_FragColor=vec4(uTint*(.91+.48*pulse),.69*mesh*(1.-smoothstep(.61,1.26,fine))+.27*seam);
        #include <colorspace_fragment>
      }`})}function Z(){return new p({name:`the open corner, from the actual shot target`,side:2,transparent:!0,depthWrite:!1,uniforms:{...t,uShow:{value:0},uScore:{value:0}},vertexShader:`varying vec2 p;void main(){p=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,fragmentShader:`
      uniform float uTime,uShow,uScore;varying vec2 p;
      void main(){
        float r=length(p),a=atan(p.x,p.y);
        float inner=(1.-smoothstep(.052,.116,abs(r-.57)));
        float outer=(1.-smoothstep(.038,.082,abs(r-.86)))*smoothstep(.24,.37,abs(sin(a*7.+uTime*2.2)));
        float halo=exp(-r*r*4.2)*.32;
        float center=(1.-smoothstep(.107,.151,r))*.94;
        vec3 c=mix(vec3(.83,1.,.40),vec3(1.,.69,.24),uScore);
        gl_FragColor=vec4(c,min(1.,uShow*(inner*.92+outer*.78+halo+center)));
        #include <colorspace_fragment>
      }`})}function Q(e){let t=new l,r=new b(0,e),i=new b(0,e),o=new b(0,e),s=e?10:16,c=j(.027);r.lathe([[.03,.015],[.268,.015],[.272,.075],[.228,.121],[.17,.153],[.143,.25],[.143,.48],[.143,3.1999999999999997],[.143,3.42],[.151,3.5799999999999996],[.024,3.6599999999999997]],s,e=>w(e===6?A:e===5||e===7?O:e<4?D:A)),r.egg([0,3.5949999999999998,0],[.147,.149,.148],w(A),s,e?6:10),o.tube([[0,.071,0],[0,.07,-2.72],[0,W*.81,-2.72],[0,W,0]],.057,e?6:8,w(`#a7c2ce`)),i.tube([[-1,W,0],[1,W,0]],.144,e?8:12,w(A,2));let u=r.done(),d=o.done(),f=i.done(),p=new a(f,c),m=[-1,1].map(()=>new a(u,c)),h=[-1,1].map(()=>new a(d,c)),g=e?18:34,y=e?9:13,x=new $(1,1,g,y),S=new $(1,1,e?8:15,y),C=new a(x,X(!1,34)),T=new a(x,X(!0,34)),E=[-1,1].map(()=>new a(S,X(!0,11)));C.material.uniforms.uTint.value.set(`#8faac2`),C.renderOrder=2,T.renderOrder=2;for(let e of E)e.renderOrder=2;p.name=`white enamel crossbar`,C.name=`receiving net`,T.name=`net roof`,t.position.z=v,t.add(p,...m,...h,C,T,...E);let k=new a(new $(1.68,1.68),Z()),M=new a(new $(2.15,1.51).rotateX(-Math.PI*.5),Z()),N=new a(new $(.084,.57),new n({color:`#bdf997`,transparent:!0,opacity:0,depthWrite:!1,toneMapped:!1}));k.name=`open side of the net`,M.name=`open shot landing outline`,k.renderOrder=5,M.renderOrder=3,t.add(k,M,N),t.name=`Cup Night goal`;let P=W*.81,F=-9,I=0,L=0,R=[0,.65,v];return{root:t,frame(e,n,r,i){if(t.visible=!!r&&r.act!==`enter`,!r||!t.visible){F=-9,L=0;return}let a=_[r.stage-1];if(a===void 0)return;p.scale.x=a;for(let[e,t]of[-1,1].entries()){m[e].position.x=h[e].position.x=t*a;let n=E[e];n.rotation.y=t*Math.PI*.5,n.position.set(t*a,P*.5,-1.36),n.scale.set(G,P,1)}C.position.set(0,P*.5,-2.72),C.scale.set(a*2,P,1),T.rotation.x=Math.PI*.5-.246,T.position.set(0,3.2127499999999998,-1.36),T.scale.set(a*2,G*1.03,1),n<F&&(F=-9);for(let e of i)e.type===`boss`&&(e.what===`goal`||e.what===`save`)&&(F=n,I=+(e.what===`goal`),C.material.uniforms.uHit.value.set(.5+e.pos[0]/(a*2),K(e.pos[1]/P)),I&&(R=[e.pos[0],e.pos[1],v]));let o=n-F,s=r?.act===`goal`&&o>1.5,c=I===1&&o<1.1||s,l=o<1.27?(I?.92:.16)*Math.exp(-o*2.45):s?.58:0;C.material.uniforms.uWag.value=l,C.material.uniforms.uAge.value=s?r.t:o,C.material.uniforms.uTint.value.copy(q).lerp(Y,c?.56:0);let u=r?.parts?.[3],d=u?.act===`open`&&r?.act===`open`;d&&(R=u.pos),s&&(R=[r.x.side>0?-a+.58:a-.58,.65,v]),L+=(Number(d||c)-L)*(1-Math.exp(-e*13.4)),s&&(L=Math.max(.64,L));for(let e of[k,M,N])e.visible=L>.027;if(k.visible){let[e,t,n]=R,r=Math.max(-a+.48,Math.min(a-.48,e));k.position.set(r,Math.max(.66,t),n-v-.066),M.position.set(r,.034,-.5),N.position.set(r,1.31,-.077),N.material.color.copy(c?Y:J),N.material.opacity=L*.76;for(let e of[k,M])e.material.uniforms.uShow.value=L,e.material.uniforms.uScore.value=Number(c)}},dispose(){for(let e of[C,T,...E,k,M,N])e.material.dispose();for(let e of[u,d,f,x,S,k.geometry,M.geometry,N.geometry])e.dispose();c.dispose(),t.clear()}}}function ee(e){let t=new l,n=new b(0,e),r=new b(0,e),i=j();for(let t of[-1,1])n.brick([t*1.19,.086,-.11],[.55,.23,.82],.072,w(E)),n.tube([[t*1.19,.188,-.34],[t*1.19,.5,-.093]],.101,e?6:9,w(D)),n.egg([t*1.2,.43,-.074],[.134,.128,.144],w(A),e?7:11,e?5:8);r.brick([0,.39,-.059],[3.23,.77,.241],.116,w(O)),r.brick([0,.409,.074],[3.05,.54,.107],.064,w(E)),r.brick([0,.613,.143],[2.92,.07,.053],.033,w(A,2));for(let e of[-.88,0,.88])r.place(y(e,.369,.146)),r.press([[-.23,-.099],[-.102,-.176],[.21,-.059],[.21,.051],[-.096,.173],[-.23,.094],[-.03,.009]],.015,w(k,2));let o=n.done(),s=r.done(),c=Array.from({length:3},(e,n)=>{let r=new l,c=new a(s,i);return r.add(c,new a(o,i)),t.add(r),r.name=`bank board ${n+1}`,{face:c,group:r}});return t.name=`spring bank boards`,{root:t,frame(e){for(let[t,n]of c.entries()){let r=e?.[t];if(n.group.visible=r?.id===`bank`,!r||!n.group.visible)continue;n.group.position.set(r.pos[0],r.pos[1]-.38,r.pos[2]),n.group.rotation.y=Math.PI-r.heading;let i=r.act===`hit`?Math.min(1,r.t/Math.max(.01,r.dur)):0;n.face.position.z=-.194*Math.sin(Math.PI*i)**1.4,n.face.rotation.x=-.26*Math.sin(Math.PI*i)}},dispose(){s.dispose(),o.dispose(),i.dispose(),t.clear()}}}var te=`
  varying vec3 vW;
  void main(){vec4 p=modelMatrix*vec4(position,1.);vW=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}
`;function ne(e){let n=new a(new $(160,160).rotateX(-Math.PI*.5),new p({name:`mown pitch with painted lines and reflected stadium lights`,vertexShader:te,uniforms:t,fragmentShader:`
      #define SHADE_FRAGMENT
      ${i}
      varying vec3 vW;
      const float goal=${v.toFixed(2)};
      float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
      float line(float x,float at,float r){return 1.-smoothstep(r,r+.012+fwidth(x)*.65,abs(x-at));}
      float between(float x,float a,float b){return smoothstep(a-.08,a+.02,x)*(1.-smoothstep(b-.02,b+.08,x));}
      float box(vec2 p,float x,float a,float b){
        return max(between(p.y,a,b)*line(abs(p.x),x,.054),
                   between(abs(p.x),0.,x)*max(line(p.y,a,.054),line(p.y,b,.054)));
      }
      void main(){
        vec2 p=vW.xz;
        float radius=length(p);
        float infield=1.-smoothstep(21.52,22.05,radius);
        float stripe=smoothstep(.37,.54,fract((p.y+goal)*.185));
        float grassClose=1.-smoothstep(.025,.082,length(fwidth(p)));
        float nap=hash(floor(vW.xz*108.))-.5;
        float lamp=exp(-dot((p-vec2(-7.,-4.0))*.089,(p-vec2(-7.,-4.0))*.089))+
          exp(-dot((p-vec2(9.3,7.1))*.084,(p-vec2(9.3,7.1))*.084));
        vec3 outer=mix(vec3(.047,.108,.145),vec3(.063,.16,.20),.5+.5*nap);
        vec3 turf=mix(vec3(.050,.295,.227),vec3(.073,.376,.261),stripe);
        turf*=.89+lamp*.22;
        turf+=vec3(.018,.044,.027)*nap*grassClose;
        float run=line(radius,21.15,.071)+line(radius,20.73,.04);
        float end=box(p,10.8,goal,13.3);
        float penalty=box(p,6.20,goal,goal+4.10)*.81;
        float inner=box(p,4.98,goal,goal+1.69)*.67;
        float center=between(abs(p.x),0.,10.8)*line(p.y,2.36,.045);
        float circle=line(length(p-vec2(0.,2.36)),2.28,.065);
        float arc=line(length(p-vec2(0.,goal+2.51)),2.59,.054)*between(p.y,goal+4.15,goal+5.18);
        float dot=1.-smoothstep(.117,.145,length(p-vec2(0.,2.36)));
        float paint=max(max(end,penalty),max(inner,max(max(center,circle)*.60,max(arc*.71,dot))));
        vec3 c=mix(outer,turf,infield);
        c=mix(c,vec3(.70,.84,.66),paint*.72);
        c=mix(c,vec3(.57,.57,.62),run*.43);
        float lane=1.-smoothstep(.029,.061,abs(abs(p.x)-6.42));
        float mark=between(p.y,-.1,11.2)*lane*smoothstep(.71,.79,fract(p.y*.92));
        c=mix(c,vec3(.52,.77,.67),mark*.35);
        gl_FragColor=vec4(shadeFinish(c,vW),1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`}));n.position.y=-.076,n.name=`painted and mown football pitch`;let r=new a(new o(102,e?24:38,e?11:17),new p({name:`blue evening sky over the cup`,side:1,depthWrite:!1,uniforms:t,vertexShader:`varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,fragmentShader:`
      #define SHADE_FRAGMENT
      ${i}
      varying vec3 p;
      float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
      void main(){
        vec3 d=normalize(p);float horizon=smoothstep(.0,.63,d.y);
        vec3 c=mix(uSkyLow,uSkyHigh,horizon);
        float haze=pow(max(0.,dot(d,normalize(vec3(-.52,.13,-.73)))),5.);
        c+=haze*vec3(.071,.093,.169);
        vec2 coords=vec2(atan(d.x,-d.z+.0001)*67.,d.y*116.);
        float sparks=step(.979,hash(floor(coords)))*(1.-smoothstep(.036,.13,length(fract(coords)-.5)))*smoothstep(.19,.62,d.y);
        c+=sparks*vec3(.58,.67,.87);
        gl_FragColor=vec4(shadeGrade(c),1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`}));return r.frustumCulled=!1,r.renderOrder=-1,r.name=`blue stadium night`,{grass:n,dome:r,dispose(){for(let e of[n,r])e.geometry.dispose(),e.material.dispose()}}}var e=async({tier:e,spec:n,rest:r})=>{let i=new l,a=[],o=e=>(a.push(e),e),s=()=>{for(let e of a)e.dispose();i.clear()},c=e===`low`,u=d(e);u.catch(()=>{});try{let e=o(ne(c));await r(.19);let a=o(P(n,c));await r(.47);let l=o(Q(c)),d=o(U(c));await r(.63);let f=o(ee(c)),p=o(C(c)),g=await u,_=o(m(g,n,.5)),{pos:v,turn:y,w:b,d:x,h:S}=n.jail,w=h([{id:`jail`,look:`jail`,pos:v,turn:y,h:S,shape:{kind:`box`,w:b,d:x}}],()=>.89);return i.name=`Cup Night`,i.add(e.dome,e.grass,a.far,a.near,l.root,d.root,f.root,p.mesh,_.root),{root:i,bytes:g.bytes,glow:.24,jailOpens:!0,light(){t.uKey.value.set(-.59,.72,.34).normalize(),t.uKeyColor.value.setRGB(1.22,1.07,.9),t.uFillUp.value.setRGB(.45,.51,.71),t.uFillDown.value.setRGB(.2,.32,.39),t.uFront.value.setRGB(.39,.44,.55),t.uRimColor.value.setRGB(.94,1.11,1.47),t.uHazeColor.value.setRGB(.065,.11,.23),t.uHazeKey.value.setRGB(.21,.24,.42),t.uHaze.value.set(.009,26,.36),t.uSkyLow.value.set(`#374d76`),t.uSkyHigh.value.set(`#151c3a`),t.uShadeTint.value.setRGB(.86,.97,1.08),t.uLightTint.value.setRGB(1.1,1.03,.97),t.uGrade.value.set(1.12,1.02,.28,1),t.uShadeInk.value.set(.023,.065,.097,0)},frame(e,t,n,r,i,a){let o=t.boss?.id===`keeper`?t.boss:null;l.frame(e,i,o,n),d.frame(t,o,i),f.frame(t.idea?.parts),p.frame(e,i,t.time,o,n),w.frame(e,a),_.hideJail(w.gone[0]),_.frame(e,t,n,i)},setTier(){},dispose:s}}catch(e){throw await u.catch(()=>{}),s(),e}};export{e as createWorld};