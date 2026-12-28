import{B as e,R as t,St as n,Wt as r,Y as i,Yt as a,dt as o,xt as s,zt as c}from"./scene-0nP_afjM.js";import{c as l,n as p,r as d,t as f}from"./trackwork-BA2rgo5Y.js";import{u}from"./steam-CwltuFRH.js";import{n as m,t as h}from"./forge-B0-KhgjJ.js";import{r as g}from"./ring-DCcZuJCT.js";function _(n=!0){return new c({name:`painted railway wood, brass and plaster`,side:2,vertexColors:!0,uniforms:e,defines:n?{}:{SOLID:1},vertexShader:`
      attribute vec4 aStuff;
      varying vec3 vP,vN,vC;varying vec2 vUV;varying vec4 vKind;
      void main(){
        vec4 w=modelMatrix*vec4(position,1.);
        vP=w.xyz;vN=normalize(mat3(modelMatrix)*normal);vC=color;vUV=uv;vKind=aStuff;
        gl_Position=projectionMatrix*viewMatrix*w;
      }`,fragmentShader:`
      #define SHADE_FRAGMENT
      ${t}
      varying vec3 vP,vN,vC;varying vec2 vUV;varying vec4 vKind;
      float noise(vec3 p){p=fract(p*.1031);p+=dot(p,p.yxz+33.33);return fract((p.x+p.y)*p.z);}
      void main(){
        #ifndef SOLID
        if(vP.y>.55 && vKind.x<2.6) shadeSee(vP);
        #endif
        vec3 n=normalize(vN);if(!gl_FrontFacing)n=-n;
        vec3 view=normalize(cameraPosition-vP);
        float rim=pow(1.-max(0.,dot(view,n)),2.7);
        float grain=(noise(floor(vP*87.))-.5)*(1.-smoothstep(.021,.095,length(fwidth(vP))));
        float wood=sin(vUV.x*38.+sin(vUV.y*.83)*1.7+vUV.y*.09)*.095;
        vec3 light=shadeLight(vP,n)+grain*.165;
        vec3 c=vC*(light+.14*rim+wood*(1.-step(.5,vKind.x)));
        if(vKind.x>1.5)c+=vec3(.24,.17,.09)*(.15+.73*rim)*vC;
        if(vKind.x>2.5)c+=vC*.83;
        gl_FragColor=vec4(shadeFinish(c*vKind.y,vP),1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`})}var v=`
  varying vec3 vP;
  void main(){
    vec4 w=modelMatrix*vec4(position,1.);
    vP=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;
  }`;function y(a){let o=function(r){let a=new n(new i(23.44,r?64:86).rotateX(-Math.PI*.5),new c({name:`speckled pressed cork railway board`,uniforms:e,vertexShader:v,fragmentShader:`
      #define SHADE_FRAGMENT
      ${t}
      varying vec3 vP;
      float hash(vec2 p){p=fract(p*.1079);p+=dot(p,p.yx+33.05);return fract(p.x*p.y);}
      void main(){
        vec2 p=vP.xz;float r=length(p);
        float speck=(hash(floor(p*65.))-.5)*(1.-smoothstep(.021,.10,length(fwidth(p))));
        float pore=hash(floor(p*14.))-.5;
        float warmer=sin(p.x*.51+sin(p.y*.62))*cos(p.y*.72);
        float edge=1.-smoothstep(20.4,23.9,r);
        float glade=1.-smoothstep(8.2,18.,r+.91*sin(p.x*.59)+1.03*cos(p.y*.43));
        vec3 c=mix(vec3(.32,.35,.230),vec3(.51,.333,.202),glade*.88+.12);
        c+=vec3(.111,.086,.046)*(warmer*.27+speck+1.06*pore);
        float groove=1.-smoothstep(.034,.073,abs(r-22.67));
        float tie=1.-smoothstep(.037,.074,abs(r-23.04));
        c=mix(c,vec3(.24,.145,.10),clamp(.39*groove+.60*tie,0.,1.));
        c*=.68+.39*shadeLight(vP,vec3(0.,1.,0.));
        c*=.86+.14*edge;
        gl_FragColor=vec4(shadeFinish(c,vP),1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`}));return a.name=`cork railway tabletop`,a}(a),s=new n(new r(112,a?28:39,a?16:22),new c({name:`sunlit mint toy room`,side:1,depthWrite:!1,uniforms:e,vertexShader:`varying vec3 vP;void main(){vP=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,fragmentShader:`
      #define SHADE_FRAGMENT
      ${t}
      varying vec3 vP;
      void main(){
        vec3 p=normalize(vP);
        float az=atan(p.x,-p.z), up=smoothstep(-.26,.72,p.y);
        float stripe=.5+.5*sin(az*46.0+3.);
        float glow=pow(max(0.,dot(p,normalize(vec3(-.53,.26,-.87)))),8.);
        vec3 c=mix(vec3(.65,.72,.63),vec3(.34,.52,.54),up);
        c+=vec3(.16,.12,.055)*glow+vec3(.047,.051,.04)*stripe;
        float window=smoothstep(.26,.31,p.y)*(1.-smoothstep(.79,.83,p.y))*smoothstep(-.73,-.69,az)*(1.-smoothstep(-.31,-.27,az));
        float panes=(smoothstep(.010,.029,abs(az+.50)))*(smoothstep(.016,.024,abs(p.y-.52)));
        c+=vec3(.44,.47,.36)*window*panes*.72;
        gl_FragColor=vec4(shadeGrade(c),1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`}));s.renderOrder=-1,s.frustumCulled=!1,s.name=`painted room backdrop`;let l=new n(new i(92,64).rotateX(-Math.PI*.5),new c({name:`pale wool under the railway table`,uniforms:e,vertexShader:v,fragmentShader:`
      #define SHADE_FRAGMENT
      ${t}
      varying vec3 vP;
      void main(){
        vec2 p=vP.xz;
        float lines=sin(p.x*2.6)*sin(p.y*2.6);
        float thread=sin(p.x*49.)*sin(p.y*45.)*(1.-smoothstep(.029,.09,length(fwidth(p))));
        vec3 c=vec3(.48,.51,.44)+vec3(.023,.029,.021)*(lines+thread*.33);
        gl_FragColor=vec4(shadeFinish(c,vP),1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`}));return l.name=`room carpet beneath the cork board`,l.position.y=-1.62,{room:s,floor:o,carpet:l,dispose(){for(let e of[s,o,l])e.geometry.dispose(),e.material.dispose()}}}var b=(e,t=0)=>({c:e,k:t}),x=2*Math.PI,S=`#946948`,C=`#d5aa72`,w=`#71574c`,T=`#b5655d`,E=`#5f9b8d`,D=`#efdab2`,O=(e,t)=>Array.from({length:e},(n,r)=>t(r*x/e));function k(e,t,n,r,i,a,o,s,c,l,p=!1){e.place(m(t,n,r,s));let d=c?10:21,f=c?7:10,u=p?[`#669b99`,`#639897`,`#7caa9c`,`#94b5a4`,`#b3c7b0`,`#c5d1b9`,`#e4e0c8`]:[`#62876c`,`#6a9872`,`#80a17b`,`#9baa91`,`#c4c4ae`,`#d8d1b6`,`#f0e4ce`],h=[];for(let e=0;e<f;e++){let t=e/(f-1),n=(1-t)**.91;h.push(Array.from({length:d},(e,r)=>{let s=r*x/d,c=1+.21*Math.sin(s*3+l)*n+.13*Math.sin(s*6+t*4);return[Math.cos(s)*i*n*.5*c+t*t*.38*Math.sin(l),t*o+.23*t*Math.sin(s*2+l),-Math.sin(s)*a*n*.5*c+.37*t*Math.cos(l)]}))}e.net(h,(e,t)=>b(u[Math.min(6,Math.floor((e+.24*Math.sin(t*1.7))*6/(f-1)+.45))],1),!0)}function A(e,t,n,r,i,a,o){e.place(m(t,n,r,a*.45,i)),e.lathe([[.06,.01],[.123,.017],[.105,.18],[.078,1.12]],o?7:10,b(`#836a54`));let s=[`#59886f`,`#78a088`,`#4f7e70`,`#84aa8e`];for(let t=0;t<(o?2:3);t++){let n=.64-t*.14,r=.39+t*.42;e.lathe([[.05,r],[n*.57,r+.048],[n,r+.15],[n*.78,r+.38],[.018,r+.92]],o?8:13,e=>b(e===2?s[(a+t+1)%s.length]:s[(a+t)%s.length],1))}}function j(e,t){e.place(m(t.pos[0],0,t.pos[2],-t.turn)),e.brick([0,1.43,0],[2.84,2.76,1.9],.16,b(S));for(let t=0;t<5;t++)e.brick([0,.3+t*.54,.97],[2.87,.47,.106],.042,b(t%2?C:`#c29368`));for(let t of[-1,1]){e.brick([t*1.28,1.41,1.07],[.195,2.7,.17],.038,b(`#805e4f`));for(let n of[.25,2.47])e.egg([t*1.26,n,1.167],[.064,.067,.023],b(w,2),8,4)}e.tube([[-1.1,.31,1.13],[1.08,2.49,1.13]],.094,6,b(S)),e.brick([0,2.79,0],[3.02,.29,2.09],.088,b(C))}function M(e,t,n,r,i){e.place(m(t,0,n,r*.49));let a=i?12:20;e.lathe([[.04,.019],[1.26,.022],[1.41,.077],[1.42,.19],[1.31,.24],[1.31,1.22],[1.42,1.28],[1.35,1.43],[1.17,1.5],[.06,1.5]],a,e=>b(e===4?`#b78d63`:e%2?`#d4ad72`:S));for(let t of[.27,1.24])e.tube(O(a,e=>[Math.cos(e)*1.34,t,Math.sin(e)*1.34]),.039,5,b(r%2?T:E),!0);e.egg([0,1.505,0],[.27,.09,.27],b(w),8,5)}function N(e,t){let r=new h(.42,t),i=new h(0,t);r.lathe([[19,-1.51],[22.6,-1.43],[23.35,-.91],[23.55,-.51],[23.49,-.07]],t?57:95,e=>b([`#867661`,`#a98668`,`#ab8468`,`#d2b184`][e])),function(e,t){e.place(m(-8.97,0,-7.63,.08)),e.brick([0,.19,.13],[5.92,.36,2.72],.094,b(`#ba9872`)),e.brick([0,1.37,.02],[5.1,2.42,1.91],.13,b(`#dfbf8c`)),e.net([[[-2.84,2.59,1.35],[0,2.59,1.4],[2.84,2.59,1.35]],[[-2.84,3.47,-.14],[0,3.49,-.09],[2.84,3.47,-.14]],[[-2.84,2.62,-1.26],[0,2.62,-1.28],[2.84,2.62,-1.26]]],b(T));for(let t of[-1,1])e.brick([t*1.42,1.5,1.005],[1.23,.98,.1],.04,b(`#967554`)),e.brick([t*1.42,1.5,1.062],[1.07,.8,.045],.028,b(`#7c9b99`)),e.brick([t*1.42,1.5,1.1],[.09,.82,.05],.016,b(D)),e.brick([t*1.42,1.5,1.105],[1.07,.066,.05],.019,b(D)),e.brick([t*2.52,1.45,1.24],[.18,2.42,.18],.042,b(E));e.brick([0,1.18,1.01],[.84,1.86,.12],.061,b(E)),e.brick([0,2.43,1.16],[1.49,.38,.14],.065,b(w));for(let n=-2;n<=2;n++)e.egg([n*.193,2.43,1.249],[.059,.057,.019],b(`#f9d999`,3),t?6:8,4);e.tube([[-2.82,2.65,1.39],[0,2.65,1.43],[2.83,2.65,1.39]],.061,7,b(`#c27766`))}(r,t),function(e,t){let n=m(-12.95,0,-4.42,Math.PI*.5);e.place(n),e.brick([0,1.38,-.88],[3.73,2.72,1.8],.33,b(`#657f73`,1));let r=t?11:20,i=[];for(let[e,t,n]of[[2.04,1.26,.08],[1.78,1.16,.2],[1.46,1.04,.26]])i.push(Array.from({length:r},(i,a)=>{let o=Math.PI*a/(r-1);return[e*Math.cos(o),t+Math.sin(o)*e*.72,n]}));e.net(i,e=>b(e===0?`#969c87`:`#7a867a`,1),!1,!0);for(let t of[-1,1])e.brick([t*1.76,.55,.11],[.61,1.11,.79],.09,b(`#9b9d88`,1));let a=[[-1.44,0],[1.44,0]];for(let e=0;e<r;e++){let t=Math.PI*e/(r-1);a.push([1.46*Math.cos(t),1.05+Math.sin(t)*1.03])}e.place(n.clone().multiply(m(0,0,.115))),e.press(a,.018,b(`#283d41`)),e.tube([[-1.68,.09,.37],[-1.68,1.11,.37],[-1.47,1.81,.366],[-.89,2.26,.36],[0,2.46,.36],[.89,2.26,.36],[1.47,1.81,.37],[1.68,1.11,.37],[1.68,.09,.37]],.069,7,b(`#d0c5a6`))}(r,t);for(let[n,a]of e.solids.entries()){let[e,,o]=a.pos;a.look===`mountain`&&(k(i,e,0,o,4.2,2.7,4.4,-a.turn,t,n),k(i,e+Math.sign(e)*1.4,0,o-.76,2.7,2.4,2.42,-a.turn+.4,t,n+.53)),a.look===`crate`&&j(r,a),a.look===`bumper`&&M(r,e,o,n,t)}for(let e=0;e<(t?12:18);e++){let n=(e+.44)*x/(t?12:18),r=26+e%4*3.08;k(i,Math.sin(n)*r,-1.49,Math.cos(n)*r,9.6+e%4*2.85,5.8+e%4,5.8+e%6*.98,n,t,e*1.38,!0)}for(let e=0;e<(t?21:42);e++){let n=(e+.3)*2.39996,i=17.15+e%11*.48;A(r,Math.sin(n)*i,0,Math.cos(n)*i,.64+e%6*.26,e,t)}let a=_(),o=new n(i.done(),a),s=new n(r.done(),a);return o.name=`painted plaster mountains`,s.name=`station, tunnel, cork bumpers and toy pines`,g(o),g(s),{banks:o,props:s,dispose(){o.geometry.dispose(),s.geometry.dispose(),a.dispose()}}}var P=`#686963`,F=`#b5bfc0`,I=`#727f82`,L=[`#78b9bd`,`#e1b36d`,`#d16d69`],R=[`#b18b67`,`#88664f`,`#a67d58`],z=e=>{let t={pos:[0,0,0],heading:0};return l(t,e),t};function B(e,t,n,r,i=-1,o=new s){let c=Math.max(3,Math.ceil((n-t)/(r?.55:.27))),l=[],p=[[],[]],d=[[],[]],f=new a,h=(e,t,n)=>f.set(e,t,n).applyMatrix4(o).toArray();for(let e=0;e<=c;e++){let r=z(t+(n-t)*e/c),[i,a,o]=r.pos,s=Math.cos(r.heading),f=Math.sin(r.heading);l.push([-1.03,-.76,.76,1.03].map(e=>h(i+s*e,a+.036-Math.abs(e)*.017,o+f*e)));for(let[e,t]of[-1,1].entries()){let n=t*u*.5;d[e].push(h(i+s*n,a+.064,o+f*n)),p[e].push(h(i+s*n,a+.108,o+f*n))}}e.place(),e.net(l,(e,t)=>b(t===0||t===3?i<0?`#8d7b64`:L[i]:`#918063`,1));let g=Math.max(2,Math.ceil((n-t)/.49));for(let a=0;a<g;a++){let{pos:[s,c,l],heading:p}=z(t+(a+.5)*(n-t)/g);e.place(o.clone().multiply(m(s,c,l,Math.PI-p)));let d=i<0?R[a%R.length]:L[i];if(e.brick([0,.054,0],[1.9,.092,.226],.027,b(d),b(d)),!r||a%2==0)for(let t of[-1,1])e.brick([t*u/2,.094,.015],[.232,.036,.159],.01,b(P,2));if(c>.2&&(a%2==0||i===2))for(let t of[-1,1])e.brick([t*.86,-c*.5,0],[.114,c+.045,.16],.022,b(i===2?`#a25c54`:`#896249`)),r||e.tube([[t*.78,-c+.044,-.21],[t*.79,-.028,.16]],.032,5,b(`#ac7d5e`))}e.place();for(let[t,n]of p.entries())e.tube(d[t],.062,r?5:7,b(I,2)),e.tube(n,.048,r?5:7,b(F,2))}function V(e){let t=new h(0,e),r=[0,...p.flatMap(e=>[e-f,e+f]),d];for(let n=0;n<r.length-1;n+=2)B(t,r[n],r[n+1],e);let i=_(!1),a=new n(t.done(),i),s=new o;a.name=`fixed rails, ties and bridge approaches`,s.name=`working toy railway`,s.add(a);let c=p.map((t,r)=>{let a=z(t),o=m(...a.pos,Math.PI-a.heading),c=new h(0,e);B(c,t-f,t+f,e,r,o.clone().invert());let l=c.done(),p=new n(l,i);return p.name=`replaceable flanged track ${r+1}`,p.matrix.copy(o),p.matrixAutoUpdate=!1,s.add(p),{geometry:l,installed:p}});return{root:s,material:i,pieces:c.map(e=>e.geometry),frame(e){for(let[t,n]of c.entries())n.installed.visible=e?.[3+t]?.act!==`open`},dispose(){a.geometry.dispose(),i.dispose();for(let e of c)e.geometry.dispose();s.clear()}}}export{b as a,N as i,V as n,y as o,z as r,_ as s,L as t};