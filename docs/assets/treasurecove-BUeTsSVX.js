import{At as e,B as t,Ct as n,R as r,St as i,Wt as a,Y as o,Yt as s,Z as c,dt as l,gt as u,mt as d,n as f,pt as p,xt as m,zt as h}from"./scene-0nP_afjM.js";import{n as g}from"./home-DvjrDgl7.js";import{t as _}from"./away-BSTb4rS5.js";import{t as v}from"./treasure-BOBHTNQu.js";import{n as y,t as b}from"./forge-B0-KhgjJ.js";import{r as x}from"./ring-DCcZuJCT.js";import{jr as S}from"./index-DgI0jZ7J.js";function C(e=!0){return new h({name:`cove timber, rope, shell and stone`,side:2,uniforms:t,vertexColors:!0,defines:e?{}:{SOLID:1},vertexShader:`
      attribute vec4 aStuff;
      varying vec3 vP,vN,vColor;varying vec4 vKind;varying vec2 vUV;
      void main(){
        vec4 w=modelMatrix*vec4(position,1.);
        vP=w.xyz;vN=normalize(mat3(modelMatrix)*normal);vColor=color;vKind=aStuff;vUV=uv;
        gl_Position=projectionMatrix*viewMatrix*w;
      }`,fragmentShader:`
      #define SHADE_FRAGMENT
      ${r}
      varying vec3 vP,vN,vColor;varying vec4 vKind;varying vec2 vUV;
      float speck(vec3 p){p=fract(p*.1031);p+=dot(p,p.yzx+33.33);return fract((p.x+p.y)*p.z);}
      void main(){
        #ifndef SOLID
        if(vP.y>.46)shadeSee(vP);
        #endif
        vec3 n=normalize(vN);if(!gl_FrontFacing)n=-n;
        vec3 view=normalize(cameraPosition-vP);
        float edge=pow(1.-abs(dot(view,n)),2.8);
        float grain=(speck(floor(vP*84.))-.5)*(1.-smoothstep(.020,.087,length(fwidth(vP))));
        float wood=.07*sin(vUV.x*37.+sin(vUV.y*1.75)*2.6);
        float grainStrength=vKind.x>1.5?.09:.24;
        vec3 tone=vColor*(shadeLight(vP,n)+edge*.28+grain*grainStrength+wood*(1.-step(.5,vKind.x)));
        if(vKind.x>2.5)tone+=vColor*.52;
        gl_FragColor=vec4(shadeFinish(tone*vKind.y,vP),1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`})}var w=`
  varying vec3 vP;
  void main(){
    vec4 w=modelMatrix*vec4(position,1.);
    vP=w.xyz;
    gl_Position=projectionMatrix*viewMatrix*w;
  }`;function T(e){let n=function(){let e=new i(new o(24.5,88).rotateX(-Math.PI*.5),new h({name:`pale shell sand with a nine-plot dig grid`,uniforms:t,vertexShader:w,fragmentShader:`
      #define SHADE_FRAGMENT
      ${r}
      varying vec3 vP;
      float hash(vec2 p){p=fract(p*.1031);p+=dot(p,p.yx+33.33);return fract(p.x*p.y);}
      float edge(float x,float w){return 1.-smoothstep(w,w+max(.012,fwidth(x)),abs(x));}
      void main(){
        vec2 p=vP.xz;
        float h=hash(floor(p*77.))-.5,fade=1.-smoothstep(.027,.125,length(fwidth(p)));
        float grain=h*fade+(hash(floor(p*13.))-.5)*.64;
        float dun=sin(p.x*.32+cos(p.y*.66))*.39+sin(p.y*.51+p.x*.24)*.61;
        float a=atan(p.x,p.y);
        float radius=length(p);
        float shore=radius+1.06*sin(a*4.3)+.39*sin(a*9.);
        float wet=smoothstep(17.1,23.3,shore);
        vec3 c=mix(vec3(.66,.434,.235),vec3(.63,.55,.368),wet);
        c+=vec3(.135,.103,.073)*(grain*.86+dun*.39);
        float box=(1.-smoothstep(6.6,6.64,abs(p.x)))*(1.-smoothstep(6.6,6.64,abs(p.y)));
        float hatch=edge(abs(p.x)-2.2,.033)+edge(abs(p.y)-2.2,.033);
        float outer=edge(abs(p.x)-6.58,.051)+edge(abs(p.y)-6.58,.051);
        float knots=edge(fract((p.x+p.y)*1.45)-.5,.22);
        c=mix(c,vec3(.90,.755,.51),clamp((hatch*.54+outer*.68)*box*(.68+knots*.32),0.,1.));
        c=mix(c,vec3(.77,.64,.39),box*.17);
        float swell=.51*sin(a*10.+uTime*.98)+.19*sin(a*24.-1.25*uTime);
        float rim=22.50+swell;
        float water=smoothstep(rim-.18,rim+1.05,shore);
        float wave=.50+.50*sin(shore*8.6-uTime*2.8+sin(a*19.0)*1.6);
        float lace=edge(shore-rim,.085)+.64*edge(shore-rim-.7,.10);
        vec3 waveColor=mix(vec3(.185,.53,.47),vec3(.248,.69,.62),wave*.54);
        c=mix(c,waveColor,water*.90);
        c=mix(c,vec3(.85,.93,.80),min(.83,lace*.49));
        c*=.63+.43*shadeLight(vP,vec3(0.,1.,0.));
        gl_FragColor=vec4(shadeFinish(c,vP),1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`}));return e.name=`even sand plots with etched boundaries`,e}(),s=function(){let e=new i(new o(94,76).rotateX(-Math.PI*.5),new h({name:`shimmering turquoise water around Treasure Cove`,uniforms:t,vertexShader:w,fragmentShader:`
      #define SHADE_FRAGMENT
      ${r}
      varying vec3 vP;
      void main(){
        vec2 p=vP.xz;float r=length(p),t=uTime*.87;
        float a=sin(p.x*.93+p.y*.41+t)+.44*sin(p.x*1.47-p.y*.87-t*.95);
        float b=sin(p.x*.45-p.y*1.10-t*.61)+.48*cos(p.x*.71+p.y*1.3+t*.93);
        float glisten=pow(max(0.,.5+.28*a+.23*b),5.);
        float tide=exp(-pow((r-24.)*.155,2.));
        vec3 c=mix(vec3(.07,.42,.48),vec3(.10,.60,.56),.51+.41*tide+.059*a);
        c+=vec3(.23,.35,.27)*glisten*(.25+.74*tide);
        c+=vec3(.20,.17,.06)*exp(-pow((p.x+p.y*.5+6.)*.064,2.))*.44;
        gl_FragColor=vec4(shadeFinish(c,vP),1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`}));return e.name=`turquoise open water`,e.position.y=-.049,e}(),c=new i(new a(112,e?24:35,e?14:21),new h({name:`sun-washed cove sky`,side:1,depthWrite:!1,uniforms:t,vertexShader:`varying vec3 vP;void main(){vP=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,fragmentShader:`
      #define SHADE_FRAGMENT
      ${r}
      varying vec3 vP;
      void main(){
        vec3 p=normalize(vP);float y=smoothstep(-.12,.71,p.y);
        float nearSun=pow(max(0.,dot(p,normalize(vec3(-.54,.34,-.85)))),7.);
        vec3 c=mix(vec3(.78,.85,.75),vec3(.25,.63,.74),y);
        c+=vec3(.29,.20,.067)*nearSun;
        float cloud=sin(p.x*19.+p.z*13.+sin(p.y*23.)*.81)+.64*cos(p.y*32.+p.x*8.);
        c=mix(c,vec3(.92,.91,.80),smoothstep(.61,1.44,cloud)*exp(-pow((p.y-.28)*4.0,2.))*.39);
        gl_FragColor=vec4(shadeGrade(c),1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`}));return c.renderOrder=-1,c.frustumCulled=!1,c.name=`sun through sea mist`,{floor:n,water:s,sky:c,dispose(){for(let e of[n,s,c])e.geometry.dispose(),e.material.dispose()}}}var E=(e,t=0)=>({c:e,k:t}),D=Math.PI*2,O=`#a07053`,k=`#d8af71`,A=`#ead0a3`,j=(e,t)=>Array.from({length:e},(n,r)=>t(r*D/e));function M(e,t,n,r,i,a,o){e.place(y(t,n,r,a,i));let s=[[-.25,.015,0],[-.17,.57,-.02],[-.05,1.17,-.01],[.08,1.74,.045],[.25,2.26,.12],[.45,2.82,.21],[.62,3.08,.25]];e.tube(s,e=>.19-.088*e,o?7:10,E(`#ad7a58`));for(let t=1;t<s.length-1;t+=o?2:1){let[n,r,i]=s[t],a=.218-.014*t;e.tube(j(o?7:13,e=>[n+Math.sin(e)*a,r+.035*Math.sin(e),i+Math.cos(e)*a]),.023,5,E(`#8f624d`),!0)}let c=o?5:8,l=o?6:11;for(let t=0;t<c;t++){let n=t*D/c+.21,r=Math.sin(n),i=Math.cos(n),a=-r,o=.22+t%3*.049,s=1.42+t%4*.17,u=[];for(let e=0;e<l;e++){let n=e/(l-1),c=Math.sin(n*Math.PI),d=.42*c-n*n*.65+t%2*.08,f=o*c*(e%2==0?1.08:.72),p=.62+r*s*n,m=.25+i*s*n;u.push([[p-i*f,3.08+d-.035,m-a*f],[p,3.12+d,m],[p+i*f,3.08+d-.035,m+a*f]])}e.net(u,(e,n)=>E(n===1?`#9ccc69`:t%2?`#4f9b6d`:`#77b669`,1))}for(let t=0;t<3;t++)e.egg([.44+t*.18,2.93+t%2*.1,.37-t%2*.16],[.129,.143,.13],E(`#9a694e`),o?7:11,7)}function N(e,t,n,r,i,a,o,s,c,l,u=!1){e.place(y(t,n,r,c));let d=l?6:8,f=l?10:16,p=u?[`#696781`,`#8883a5`,`#9d96b4`,`#b3a6be`]:[`#668081`,`#91a8a5`,`#b0bdb0`,`#d0c8ae`],m=[];for(let e=0;e<d;e++){let t=e/(d-1),n=1-.45*t-.5*t**5;m.push(Array.from({length:f},(r,c)=>{let l=c*D/f,u=.18*Math.sin(l*3+s)+.14*Math.cos(l*5+e*.39+s),d=n*(1+u);return[Math.cos(l)*d*i*.5+.22*t*Math.cos(s),o*t+.3*Math.sin(l*2+s)*t,-Math.sin(l)*d*a*.5+.28*t*Math.sin(s)]}))}m.push(m[d-1].map(()=>[.1,o+.13,.08])),e.net(m,(e,t)=>E(p[Math.min(3,Math.floor(e*4/d)+ +(t%6==2))],1),!0)}function P(e,t,n,r,i){e.place(y(t,0,n,.45*r));let a=i?13:23;e.lathe([[.04,.01],[1.06,.016],[1.26,.06],[1.4,.38],[1.42,.91],[1.3,1.29],[1.16,1.43],[.04,1.44]],a,e=>E(e===3?`#ad7951`:`#bd8e5d`));for(let t of[.24,1.09]){let n=t<.4?1.334:1.378;e.tube(j(a,e=>[n*Math.sin(e),t,n*Math.cos(e)]),.06,7,E(`#737f7a`,2),!0),e.tube(j(a,e=>[n*Math.sin(e),t+.08,n*Math.cos(e)]),.022,5,E(k,2),!0)}for(let t=0;t<a;t+=2){let n=t*D/a,r=Math.sin(n),i=Math.cos(n);e.tube([[r*1.275,.174,i*1.275],[r*1.404,.711,i*1.404],[r*1.255,1.31,i*1.255]],.016,5,E(O))}e.egg([0,1.447,0],[.16,.058,.16],E(`#906a53`),9,5)}function F(e,t,n,r){e.place(y(t,0,n)),e.lathe([[.06,.018],[.26,.026],[.23,.12],[.17,.15],[.17,1.19],[.21,1.27],[.19,1.36],[.1,1.38]],r?8:14,e=>E(e===4?`#c89661`:O));for(let t=0;t<4;t++)e.tube(j(r?10:16,e=>[.188*Math.sin(e),1.07+t*.044+Math.sin(e)*.018,.188*Math.cos(e)]),.029,5,E(A),!0)}function I(e,t,n,r,i,a){e.place();let o=Math.cos(i),s=Math.sin(i);for(let i of[-1,1])F(e,t+i*r*.5*o,n+i*r*.5*s,a);e.place(y(t,0,n,-i)),e.tube(Array.from({length:8},(e,t)=>[(t/7-.5)*r,1.14-.48*Math.sin(t*Math.PI/7),0]),.046,a?6:9,E(A))}function L(e,t){let n=new b(.5,t),r=new b(.29,t);for(let[i,a]of e.solids.entries()){let[e,,o]=a.pos;a.look===`cove-rock`&&(N(n,e,0,o,4.84,2.65,a.h,i,-a.turn,t),N(n,e+Math.sign(e)*1.6,0,o-.46,2.5,2.17,a.h*.61,i+.8,-a.turn+.23,t)),a.look===`rope-rock`&&(N(n,e,0,o,3.58,2.68,a.h,i,-a.turn,t),I(r,e+Math.sign(e)*-.59,o-.42,3.5,-a.turn,t)),a.look===`barrel`&&P(r,e,o,i,t)}for(let e=0;e<(t?12:18);e++){let r=(e+.24)*D/(t?12:18),i=27.1+e%5*2.75;N(n,Math.sin(r)*i,-.06,Math.cos(r)*i,7.5+e%4*2.21,4.4+e%3*1.39,4.1+e%5*1.32,e*.9,r,t)}for(let e of[-1,1]){for(let n=0;n<5;n++)M(r,e*(14.3+n*.91),0,-12.1+n*5.26,.56+n%3*.24,n*1.17+e,t);for(let n=0;n<2;n++)I(r,e*(10.49+n*3.71),-10.18+n*13.8,3.75,.11+e*.37,t)}for(let e=0;e<(t?37:70);e++){let t=(e+.52)*2.3999,n=10.1+e%19*.61,i=Math.sin(t)*n,a=Math.cos(t)*n,o=.07+e%8*.024;r.place(y(i,0,a,t)).egg([0,.025,0],[o*1.89,o*.49,o*1.23],E([`#d5b18c`,`#cbb3a7`,`#9b9f93`,`#efcf9c`][e%4],1),8,5,.63)}let a=C(),o=new i(n.done(),a),s=new i(r.done(),a);return o.name=`rocky cove and shallow offshore reefs`,s.name=`palm fronds, tied barrels and rope posts`,x(o),x(s),{banks:o,props:s,dispose(){o.geometry.dispose(),s.geometry.dispose(),a.dispose()}}}var R=[`#53a865`,`#8275bc`,`#ce6683`],z=[`#287253`,`#654891`,`#a74669`];function B(e,t){let n=new b(0,t),r=t?14:25,i=`#4a3750`;if(n.egg([0,0,0],[.54,.54,.073],E(`#e0b66c`,2),r,t?9:13),n.egg([0,0,.049],[.479,.479,.053],E(`#286773`,1),r,t?8:11),e===0&&(n.press([[-.17,-.368],[.08,-.364],[.145,-.15],[.055,.147],[-.064,.157],[-.013,-.061]],.133,E(`#f4c77e`),E(i)),n.press([[-.38,-.015],[-.31,.179],[-.16,.244],[-.039,.207],[.047,.362],[.22,.318],[.12,.203],[.34,.161],[.387,.036],[.29,.061],[.242,-.035],[.14,.109],[.051,.118],[-.068,.095],[-.165,-.015],[-.165,.053],[-.259,-.013]],.146,E(`#82d99c`,3),E(i)),n.egg([-.047,.085,.154],[.066,.066,.026],E(`#b57e56`),9,5)),e===1&&(n.press([[-.365,-.215],[-.245,.105],[.036,.294],[.251,.18],[.378,-.153],[.184,-.281],[-.225,-.271]],.15,E(`#aea6d5`,3),E(i)),n.press([[-.251,.103],[.035,.052],[.256,.179],[.378,-.154],[.181,-.281],[.046,-.174],[.034,.053]],.16,E(`#726498`,3)),n.tube([[-.184,.095,.176],[.012,.235,.176]],.022,6,E(`#f2dccc`,3))),e===2){n.press([[-.137,-.302],[-.289,-.201],[-.387,-.064],[-.351,.097],[-.267,.145],[-.222,.249],[-.088,.266],[0,.359],[.089,.271],[.218,.261],[.284,.166],[.365,.116],[.384,-.047],[.311,-.187],[.129,-.302]],.158,E(`#eea4b2`,3),E(i));for(let[e,t]of[[-.27,.082],[-.12,.208],[.11,.21],[.25,.105]])n.tube([[e,t,.16999999999999998],[e*.56,-.078,.172],[e*.28,-.209,.175]],.022,6,E(`#af6885`));n.egg([0,-.22,.176],[.084,.075,.026],E(`#ffdfad`,3),9,6)}return n.done()}function V(e,t,n,r){let i=(e,t)=>t>.001?(11.2-e)/t:t<-.001?(-11.2-e)/t:90;return Math.max(.1,Math.min(i(e,n),i(t,r)))}function H(n,r){let a=new l,o=C(!1);a.name=`palm, sliding rock, conch and their sightlines`;let s=r.map((r,s)=>{let l=new i(function(e,t){let n=new b(.19,t);return e===0&&(n.egg([-.15,.09,0],[.86,.138,.62],E(`#c4b879`,1),t?11:18,7,.68),M(n,0,.055,0,1,-.12,t)),e===1&&(N(n,0,0,0,1.83,1.46,1.37,2.62,.11,t,!0),N(n,.55,.05,.16,.72,.62,.57,3.33,-.03,t,!0),n.place(),n.tube([[-.51,.62,.55],[-.28,.93,.53],[-.01,1.07,.35],[.39,1.14,.23]],.037,6,E(`#bcb2cb`,1))),e===2&&function(e,t){e.egg([0,.11,-.04],[.91,.165,.68],E(`#d8af97`,1),t?11:19,8,.64),e.egg([0,.6,0],[.69,.56,.39],E(`#e0a6ae`,1),t?16:25,t?9:14,.85),e.egg([0,.642,.281],[.66,.51,.21],E(`#edb9ba`,1),t?13:22,t?9:13,.84);let n=[0,.23,.43];for(let r=0;r<7;r++){let i=(r/6-.5)*2.27,a=Math.sin(i),o=Math.cos(i);e.tube([n,[a*.37,.23+o*.56,.475],[a*.63,.29+o*.76,.34],[a*.68,.33+o*.76,.228]],.036,t?6:8,E(r%2?`#f5cebe`:`#d88faf`,1))}e.egg([0,.273,.42],[.19,.128,.132],E(`#f7d5b4`,1),t?9:15,7);for(let t of[-1,1])e.egg([t*.53,.14,.37],[.22,.104,.18],E(`#e8bfa5`,1),10,6)}(n,t),n.done()}(s,n),o),u=new i(r,o),d=function(n){let r=new e(1,1).rotateX(-Math.PI*.5).translate(0,0,.5),a=new i(r,new h({name:`clue bearing across the sand`,side:2,transparent:!0,depthWrite:!1,uniforms:{...t,uLength:{value:1},uInk:{value:new c(z[n])},uType:{value:n},uSeen:{value:0}},vertexShader:`varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,fragmentShader:`
      varying vec2 vUv;
      uniform float uLength,uType,uSeen;uniform vec3 uInk;
      void main(){
        float along=(1.-vUv.y)*uLength;
        float x=abs(vUv.x-.5);
        float width=uType>1.5?.16:.19;
        float a=1.-smoothstep(width,width+.13,x);
        float tick=fract(along*(uType<.5?1.03:uType<1.5?1.38:.82));
        float dashed=uType<.5?smoothstep(.20,.28,tick):uType<1.5?smoothstep(.55,.64,tick):smoothstep(.31,.40,tick);
        float rim=smoothstep(width-.10,width-.016,x);
        vec3 c=mix(uInk,vec3(.87,.76,.46),rim*.37);
        float dim=smoothstep(.58,1.26,along)*(1.-smoothstep(uLength-1.25,uLength,along));
        gl_FragColor=vec4(c,a*dashed*dim*uSeen*.92);
        #include <colorspace_fragment>
      }`}));return a.name=`bearing ${n+1} from a visited landmark`,a.renderOrder=2,a.frustumCulled=!1,a}(s);return l.name=[`bearing palm`,`sliding bearing rock`,`large bearing conch`][s],u.name=`matching landmark seal`,a.add(d,l,u),{figure:l,sign:u,ray:d}});return{root:a,frame(e,t,n,r){if(a.visible=!!e,e)for(let[i,{figure:a,sign:o,ray:c}]of s.entries()){let s=e[1+i],l=!!((t?.clues??0)&1<<i),u=s.act===`slide`,[d,f,p]=s.pos,m=Math.sin(s.heading),h=-Math.cos(s.heading);if(a.position.set(d,f,p),a.rotation.y=i===0?-.18:i===1?.1+.16*Math.sin(s.t*5)*Number(u):.16,o.position.set(d,f+(i===2?.95:i===1?1.32:1.6)+.046*Math.sin(n*3.6+i)-.04*Number(u),p+(i===2?.56:.63)),o.lookAt(r.x,o.position.y+.15,r.z),o.scale.setScalar(l?.69:.56),c.visible=l&&!u,c.visible){let e=V(d,p,m,h);c.position.set(d,.034,p),c.scale.set(.51,1,e),c.rotation.y=Math.atan2(m,h),c.material.uniforms.uLength.value=e,c.material.uniforms.uSeen.value=.9+.07*Math.sin(n*1.7+i)}}},dispose(){for(let e of s)e.figure.geometry.dispose(),e.ray.geometry.dispose(),e.ray.material.dispose();o.dispose(),a.clear()}}}var U=.119,W=Math.PI*2;function G(e,t){let n=new l,r=new l,a=C(!1),o=C(!0),s=new i(function(e){let t=new b(.14,e);for(let e of[-1,1])t.brick([e*1.08,1.12,-.28],[.16,2.24,.24],.041,E(`#88614e`)),t.brick([e*1.08,.15,.02],[.58,.31,1.11],.076,E(`#aa7750`)),t.tube([[e*1.1,.17,-.28],[e*1.48,.37,-.43],[e*1.29,1.34,-.32]],.06,6,E(`#aa805b`));return t.done()}(e),o),c=new i(function(e){let t=new b(0,e);t.brick([0,0,-.105],[3.61,3.6,.21],.15,E(`#896453`)),t.brick([0,0,.004],[3.48,3.47,.14],.116,E(`#ae855c`)),t.brick([0,0,.092],[3.31,3.32,.036],.038,E(`#e4c185`,1));for(let n of[-1,1])for(let r of[-1.49,1.49])t.egg([n*1.52,r,.129],[.086,.092,.061],E(`#d1a164`,2),e?6:10,6);return t.done()}(e),a),u=new l,d=new i(function(e){let t=new b(0,e),n=`#967955`,r=`#af8f64`,i=e?26:42,a=Array.from({length:i},(e,t)=>{let n=W*t/i,r=Math.cos(n),a=Math.sin(n),o=1.2+.075*Math.sin(n*3)+.041*Math.sin(n*7);return[r*o,a*o,.13]});t.tube(a,.012,5,E(r),!0);for(let e of[-.785,-.262,.262,.785])t.tube([[e,-.785,.132],[e,.785,.132]],.012,5,E(n)),t.tube([[-.785,e,.132],[.785,e,.132]],.012,5,E(n));for(let n of[-1,0,1])for(let i of[-1,0,1]){let a=Array.from({length:e?7:12},(t,r)=>[n*.523+.064*Math.sin(W*r/(e?7:12)),i*.523+.064*Math.cos(W*r/(e?7:12)),.135]);t.tube(a,.012,5,E(r),!0)}t.place(y(-1.025,1.034,.134,0,.75));let o=Array.from({length:e?11:18},(t,n)=>[.215*Math.sin(W*n/(e?11:18)),.215*Math.cos(W*n/(e?11:18)),.045]);return t.tube(o,.019,6,E(`#9b795a`),!0),t.press([[0,.292],[.083,.043],[.017,.013],[0,-.235],[-.035,-.01],[-.101,-.015]],.083,E(`#427f80`,2)),t.press([[0,.29],[.084,.043],[0,0],[-.081,.041]],.108,E(`#bd6b67`,2)),t.done()}(e),a),f=new i(function(e){let t=new b(0,e);return t.egg([0,0,0],[.282,.282,.069],E(`#cf9154`,2),e?11:17,8),t.egg([0,0,.047],[.234,.235,.045],E(`#954e63`,1),e?11:17,8),t.brick([0,.031,.097],[.071,.205,.031],.019,E(`#ffe7ad`,3)),t.egg([0,-.139,.099],[.044,.043,.024],E(`#ffe7ad`,3),8,5),t.done()}(e),a),p=t.map((e,t)=>{let n=new i(e,a),r=new i(function(e){let t=new b(0,!0),n=R[e];return t.press([[.235,-.031],[.668,-.031],[.668,-.105],[.836,0],[.668,.105],[.668,.031],[.235,.031]],.019,E(n,3)),t.done()}(t),a);return n.name=[`palm map seal`,`rock map seal`,`conch map seal`][t],u.add(n,r),{icon:n,arrow:r}});n.name=`pivoting parchment treasure map`,n.add(s,r),r.add(c,u,f),u.add(d),f.position.set(1.37,1.37,.228),r.rotation.x=-.29;let m=0,h=0,g=!1;return{root:n,frame(e,t,i,a,o,c,l){let d=t?.[0];if(n.visible=!!d,!d||!t)return;n.position.set(...d.pos);let _=(!o||o[2]>=d.pos[2]-.38&&Math.hypot(o[0]-d.pos[0],o[2]-d.pos[2])<3.17)&&!c||!!(i?.demo&&i.read&&d.t<.57&&!c),v=!!(i?.read||o&&o[2]<d.pos[2]-1);h+=((_?0:v?1:.26)-h)*(1-Math.exp(-8.4*e)),r.position.set(0,1.96-1.32*h+.026*Math.sin(l*2.2),-.05),r.rotation.x=-.29-1.11*h,r.scale.setScalar(1-.175*h),s.scale.y=1-.63*h;let y=!!i?.stale;m+=(Number(i?.turn??0)-m)*(1-Math.exp(-8.8*e)),u.rotation.z=m,f.visible=y,f.scale.setScalar(.92+.085*Math.sin(l*7));let b=a.z>d.pos[2]&&(o?.[2]??20)<d.pos[2]-.9&&Math.hypot(a.x-d.pos[0],a.z-d.pos[2])<4.5;r.visible=!b;for(let[e,{icon:n,arrow:r}]of p.entries()){let a=t[1+e];g&&y||(n.position.set(a.pos[0]*U,-a.pos[2]*U,.171),r.position.set(n.position.x,n.position.y,.157),r.rotation.z=Math.PI*.5-a.heading);let o=!!((i?.clues??0)&1<<e);n.scale.setScalar(o?.56:.48),r.visible=!!i?.read,r.scale.setScalar(o?1.04:.89)}g=!0},dispose(){for(let e of[s,c,d,f])e.geometry.dispose();for(let e of p)e.arrow.geometry.dispose();a.dispose(),o.dispose(),n.clear()}}}var K=e=>Math.max(0,Math.min(1,e));function q(a){let o=new l,f=function(){let n=new e(2.83,2.83).rotateX(-Math.PI*.5),i=new h({name:`identical raked circles on the nine plots`,side:2,transparent:!0,depthWrite:!1,uniforms:t,vertexShader:`
      attribute vec2 aPlot;varying vec2 vMode,vUv;varying vec3 vP;
      void main(){
        vMode=aPlot;vUv=uv;
        vec4 q=modelMatrix*instanceMatrix*vec4(position,1.);vP=q.xyz;
        gl_Position=projectionMatrix*viewMatrix*q;
      }`,fragmentShader:`
      #define SHADE_FRAGMENT
      ${r}
      varying vec2 vMode,vUv;varying vec3 vP;
      void main(){
        vec2 p=(vUv-.5)*2.0;
        float r=length(p),theta=atan(p.y,p.x);
        float ring=(1.-smoothstep(.025,.052,abs(r-.815)))*step(.19,fract(theta*2.5465));
        float engraved=.55*(1.-smoothstep(.012,.034,abs(r-.705)));
        float scratch=(1.-smoothstep(.014,.041,abs(p.y+.13)))*(1.-smoothstep(.19,.43,abs(p.x)));
        float hole=1.-smoothstep(.49,.68,r+.028*sin(theta*7.));
        float dug=vMode.x>.5?max(vMode.y,.37):0.;
        float color=vMode.x>2.5?.89:vMode.x>1.5?.32:.52-.16*dug;
        vec3 c=mix(vec3(.65,.472,.248),vec3(.56,.332,.17),dug*.76);
        if(vMode.x>2.5)c=mix(c,vec3(.99,.72,.27),hole*.69);
        float alpha=max(ring*.76+engraved*.31,scratch*.29);
        alpha=max(alpha,hole*dug*color);
        if(alpha<.012)discard;
        gl_FragColor=vec4(shadeFinish(c,vP),alpha);
        #include <colorspace_fragment>
      }`}),a=new d(new Float32Array(S.length*2),2);n.setAttribute(`aPlot`,a);let o=new u(n,i,S.length),s=new m;o.name=`nine equally marked treasure plots`,o.renderOrder=1,o.frustumCulled=!1;for(let[e,t]of S.entries())o.setMatrixAt(e,s.makeTranslation(t[0],.024,t[2]));return{mesh:o,frame(e){if(o.visible=!!e,e){for(let t=0;t<S.length;t++){let n=e[4+t],r=n.act===`dig`?1:n.act===`empty`?2:n.act===`found`?3:0,i=r===1?K(n.t/Math.max(.01,n.dur)):r===2?.62:+(r===3);a.setXY(t,r,i)}a.needsUpdate=!0}},dispose(){n.dispose(),i.dispose(),o.dispose()}}}(),g=function(e){let t=new l,n=new l,r=new b(0,e),a=new b(0,e),o=new b(0,e),s=C(!1),c=`#e5b766`;r.brick([0,.331,0],[1.56,.611,1.01],.119,E(`#895544`)),r.brick([0,.6,0],[1.58,.098,1.04],.04,E(c,2)),r.brick([0,.128,0],[1.6,.183,1.04],.066,E(`#ac8155`,2)),r.brick([0,.595,.05],[1.38,.109,.855],.016,E(`#6d4352`));for(let e of[-1,1])r.brick([e*.603,.356,.504],[.157,.48,.087],.038,E(c,2)),r.egg([e*.605,.385,.567],[.047,.047,.025],E(`#f3d292`,2),7,5),r.tube([[e*.806,.386,-.2],[e*.873,.32,-.05],[e*.872,.3,.14],[e*.798,.38,.249]],.034,7,E(c,2));a.egg([0,.15,.485],[.79,.245,.51],E(`#a66b66`),e?13:21,e?8:12,.73,.71),a.brick([0,-.019,.487],[1.63,.109,1.043],.046,E(c,2));for(let e of[-1,1])a.tube([[e*.6,.012,.997],[e*.6,.241,.929],[e*.6,.381,.643],[e*.6,.367,.349],[e*.6,.219,.091]],.058,7,E(c,2));a.brick([0,.009,1.045],[.322,.207,.085],.058,E(`#e3bb6a`,2)),a.egg([0,.012,1.094],[.05,.072,.024],E(`#85624e`,1),9,6);for(let t=0;t<10;t++){let n=t*2.39996,r=.13+t%4*.11;o.place(y(Math.sin(n)*r,.651+t%3*.045,.012+Math.cos(n)*r,n)),o.lathe([[.018,-.019],[.143,-.018],[.159,-.002],[.151,.027],[.012,.03]],e?8:13,e=>E(e===2?`#ffea92`:`#e8ab50`,3))}let u=new i(r.done(),s),d=new i(a.done(),s),f=new i(o.done(),s);return u.name=`buried timber chest`,d.name=`hinged treasure chest lid`,f.name=`gold inside the opened chest`,n.position.set(0,.643,-.489),n.add(d),t.add(u,n,f),{root:t,frame(e,r){if(t.visible=!!e&&e.act!==`hidden`,!e||!t.visible)return;let i=e.act===`open`,a=K(e.t/(i?.36:.26)),o=i?Math.sin(Math.PI*a)*.14:Math.sin(Math.PI*K(e.t/.49))*.23;t.position.set(e.pos[0],e.pos[1]+o-(1-a)*.66,e.pos[2]),t.rotation.set(i?0:.14*Math.sin(r*19.6)*(1-a),.18+.23*Math.sin(e.pos[0]),i?0:.12*Math.sin(r*28)*(1-a)),n.rotation.x=(1-(1-a)**3)*(i?-1.34:-.57-.31*Math.abs(Math.sin(r*14.3))),f.visible=i},dispose(){for(let e of[u,d,f])e.geometry.dispose();s.dispose(),t.clear()}}}(a),_=function(e){let t=e?35:58,r=[`#e5b882`,`#c79c69`,`#ffdc8b`,`#f5c25b`,`#e6c1b9`].map(e=>new c(e)),i=new p(1,0),a=new n({color:`white`}),o=new u(i,a,t);o.name=`sand and coins spilling from active dig`,o.frustumCulled=!1;let l=[],d=new m,f=new s;return o.count=0,{mesh:o,frame(e,n){for(let e of n)e.type===`boss`&&[`dig`,`empty`,`false`,`found`].includes(e.what)&&l.push({pos:e.pos,age:0,kind:e.what});let i=0;for(let n=l.length-1;n>=0;n--){let a=l[n],s=(a.age+=e)/.75;if(s>1){l.splice(n,1);continue}let c=a.kind===`found`,u=a.kind===`false`,p=Math.sin(Math.PI*s);for(let e=0;e<(c?19:u?15:11)&&i<t;e++){let t=e*2.3996,n=(.46+e%7*.133)*(.28+1.74*s),l=(.049+e%5*.023)*(1-s*.68),m=p*(.27+e%4*.2)*(c?1.8:1.04);d.makeRotationX(t+s*9).scale(f.set(l,l*(c?1.41:.75),l*.77)).setPosition(a.pos[0]+Math.sin(t)*n,m+(c?.5:u?.29:.06),a.pos[2]+Math.cos(t)*n),o.setMatrixAt(i,d),o.setColorAt(i++,r[c?2+e%2:u?4:e%2])}}o.count=i,o.instanceMatrix.needsUpdate=!0,o.instanceColor&&(o.instanceColor.needsUpdate=!0)},dispose(){i.dispose(),a.dispose(),o.dispose()}}}(a);return o.add(f.mesh,g.root,_.mesh),o.name=`neutral dig plots and treasure after a dig`,{root:o,frame(e,t,n,r){f.frame(e),g.frame(e?.[v],n),_.frame(t,r)},dispose(){f.dispose(),g.dispose(),_.dispose(),o.clear()}}}var J=async({tier:e,spec:n,rest:r})=>{let i=new l,a=[],o=e=>(a.push(e),e),s=()=>{for(let e of a)e.dispose()},c=e===`low`,u=f(e);u.catch(()=>{}),i.name=`treasure cove`;try{let e=o(T(c));await r(.25);let a=o(L(n,c));await r(.54);let l=R.map((e,t)=>o(B(t,c))),d=o(G(c,l)),f=o(H(c,l)),p=o(q(c));await r(.81);let m=await u,h=o(g(m,n,.39)),{pos:v,turn:y,w:b,d:x,h:S}=n.jail,C=_([{id:`jail`,look:`jail`,pos:v,turn:y,h:S,shape:{kind:`box`,w:b,d:x}}],()=>.9);return i.add(e.sky,e.water,e.floor,a.banks,a.props,d.root,f.root,p.root,h.root),{root:i,bytes:m.bytes,glow:.17,jailOpens:!0,light(){t.uKey.value.set(-.5,.75,.42).normalize(),t.uKeyColor.value.setRGB(1.22,.97,.75),t.uFillUp.value.setRGB(.47,.56,.65),t.uFillDown.value.setRGB(.21,.32,.37),t.uFront.value.setRGB(.39,.41,.43),t.uRimColor.value.setRGB(1.29,1.11,.85),t.uHazeColor.value.setRGB(.4,.56,.54),t.uHazeKey.value.setRGB(.73,.78,.63),t.uHaze.value.set(.011,27,.36),t.uSkyLow.value.set(`#cce9d7`),t.uSkyHigh.value.set(`#6dbccc`),t.uShadeTint.value.setRGB(.94,.98,1.08),t.uLightTint.value.setRGB(1.05,1.01,.96),t.uGrade.value.set(1.1,1.04,.29,1),t.uShadeInk.value.set(.059,.048,.073,0)},frame(e,t,n,r,i,a){let o=t.boss?.id===`pincer`?t.boss:null,s=o??t.idea,c=s?.parts,l=t.units.find(e=>e.id===t.active),u=!!((s?.x.open??0)>0||o&&[`found`,`sneeze`,`warn`,`swing`,`dizzy`,`carried`,`flying`,`jailed`].includes(o.act));d.frame(e,c,s?.x,a,l?.pos,u,i),f.frame(c,s?.x,i,a),p.frame(c,e,i,n),C.frame(e,a),h.hideJail(C.gone[0]),h.frame(e,t,n,i)},setTier(){},dispose:s}}catch(e){throw await u.catch(()=>{}),s(),e}};export{J as createWorld};