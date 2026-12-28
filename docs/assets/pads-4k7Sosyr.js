import{B as e,R as t,St as n,dt as r,zt as i}from"./scene-0nP_afjM.js";import{Ei as a,Oi as o}from"./index-DgI0jZ7J.js";import{n as s,t as c}from"./forge-B0-KhgjJ.js";var l=e=>({c:e,k:0}),u=e=>({c:e,k:1}),d=e=>({c:e,k:2}),f=e=>({c:e,k:3}),p=`
  float pane(vec3 p){
    vec2 a=vec2(p.x+p.z*.44-p.y*.84,p.z+p.y*.37);
    float wide=smoothstep(-18.,-6.,a.x)*(1.-smoothstep(7.,17.,a.x));
    float glass=smoothstep(.05,.18,abs(fract((a.x+1.5)/5.5)-.5));
    float cross=smoothstep(.018,.10,abs(fract((a.y+3.3)/8.9)-.5));
    return wide*glass*cross;
  }
  float grain(vec2 p){
    return sin(p.x*21.3+sin(p.y*.85)*1.84+sin(p.y*.23)*2.8)*.045
         + sin(p.x*51.7+cos(p.y*.57)*1.1)*.028
         + sin(p.x*7.2+p.y*.14+cos(p.y*.37))* .071;
  }
`;function m(n=!1){return new i({name:`oak, workshop paint and brass`,vertexColors:!0,side:2,uniforms:e,defines:n?{FADE:1}:{},vertexShader:`
      attribute vec4 aStuff;
      varying vec3 vP,vN,vLocal,vC;varying vec2 vUV;varying vec4 vStyle;
      void main(){
        vec4 w=modelMatrix*vec4(position,1.);
        vP=w.xyz;vN=normalize(mat3(modelMatrix)*normal);vLocal=position;vC=color;vUV=uv;vStyle=aStuff;
        gl_Position=projectionMatrix*viewMatrix*w;
      }`,fragmentShader:`
      #define SHADE_FRAGMENT
      ${t}
      ${p}
      varying vec3 vP,vN,vLocal,vC;varying vec2 vUV;varying vec4 vStyle;
      void main(){
        #ifdef FADE
          if(vP.y>1.6 && vStyle.x<2.9)shadeSee(vP);
        #endif
        vec3 n=normalize(vN);if(!gl_FrontFacing)n=-n;
        vec3 eye=normalize(cameraPosition-vP);
        float key=max(dot(n,normalize(uKey+eye)),0.);
        float wood=grain(vec2(vLocal.x+vLocal.y*.41,vLocal.z-vLocal.y*.23));
        vec3 c=vC*(.78+.20*pane(vP)+shadeLight(vP,n)*.49);
        if(vStyle.x<.5)c*=.98+wood*1.57;
        else if(vStyle.x<1.5)c*=1.02+wood*.56;
        else if(vStyle.x<2.5)c+=pow(key,17.)*vec3(.42,.31,.16)+vC*.09;
        else c+=vC*.29;
        gl_FragColor=vec4(shadeFinish(c*vStyle.y,vP),1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`})}var h=Math.PI,g=[-1,1],_={ink:`#382d31`,teal:`#2e958c`,ruby:`#bf5c47`,gold:`#fac666`,moss:`#98f3a6`,light:`#ffe4a0`,dusk:`#83544b`},v=(e,t)=>Math.sin((t===0?e?.x.tiltA:e?.x.tiltB)??0),y=(e,t,n,r,i,a,o)=>{e.place(s(t,n,r)).lathe([[.01,0],[i*.89,0],[i,a*.39],[i,a*.59],[i*.86,a],[.001,a]],14,d(o)),e.place()},b=(e,t,n,r=.01)=>{e.place(s(0,r,0,0,1,-h*.5)).press(t,0,f(n)),e.place()};function x(e,t){let n=new c(0,t),r=e===`lure`?1.25:1.03;if(n.lathe([[.001,.005],[r*.77,.005],[r*.77,.018],[r*.89,.018],[r,.036],[r*1.045,.023],[r*1.05,.008]],t?30:44,t=>t===3?f(e===`lure`?`#72ded2`:_.light):u(e===`lure`?`#2e786e`:`#654938`)),e===`lure`)for(let e of[-.33,.38])b(n,[[-.67,e+.05],[-.59,e+.34],[0,e+.61],[.59,e+.34],[.67,e+.05],[0,e+.31]],`#ffecaa`,.055);else for(let e of g){let t=e*.66;n.egg([t,.033,.08],[.181,.026,.313],f(_.light),11,5,.9),n.egg([t-.08,.035,-.22],[.111,.027,.12],f(_.light),9,5)}return n.done()}var S=new Set([`enter`,`lure`,`mount`,`balance`,`straighten`,`stamp`,`settle`,`warn`,`clack`,`dizzy`,`carried`,`flying`,`jailed`]);function C(e){let t=new r,i=m(),p=[],b=e=>(p.push(e),e),C=(e,r=t)=>{let a=new n(e,i);return r.add(a),a};C(b(function(e){let t=new c(.8,e);for(let[n,r]of a.entries()){let[i,a,o]=r,c=n===0?_.teal:_.ruby;t.place(s(i,-.44,o)).brick([0,.078,0],[3.51,.16,2.14],.076,l(`#5b3a31`));for(let n of g){let r=s(i+n*1.29,-.44,o,h*.5);t.place(r).press([[-1.02,.13],[1.02,.13],[.46,.92],[.2,1.11],[-.2,1.11],[-.46,.92]],.23,u(c),l(`#604036`),!0),t.place(s(i+n*1.6,.521,o,-h*.5,1,h*.5)).lathe([[.01,-.08],[.23,-.08],[.32,0],[.31,.078],[.24,.146],[.003,.146]],e?12:20,d(`#b07744`))}for(let e of g){t.place(s(i,-.42,o+e*3.43)).brick([0,.079,0],[3.18,.158,.48],.055,l(`#624039`));for(let n of g)y(t,i+n*1.31,-.239,o+e*3.42,.104,.047,`#c2925c`)}}return t.done()}(e)));let w=a.map((t,n)=>{let r=C(b(function(e,t){let n=new c(0,t),r=e===0?_.teal:_.ruby;n.brick([0,-.185,0],[3.15,.32,7.3],.055,l(`#926044`));for(let[e,t]of[`#bd8750`,`#d39d65`,`#ca9056`].entries())n.brick([(e-1)*1.043,-.056,0],[1.034,.112,7.28],.035,l(t));for(let e of g){n.brick([e*1.548,-.112,0],[.063,.235,7.22],.046,u(r)),n.brick([0,-.109,e*3.602],[3.126,.239,.092],.04,u(r));for(let t of[-1.28,1.28])for(let r of[.48,2.21,3.47])y(n,t,.002,e*r,.092,.032,`#6c573c`);for(let t=-2;t<=2;t++){let i=t*.53,a=e*3.28;n.quad([i-.16,.008,a+.1],[i+.19,.008,a+.1],[i+.27,.008,a-.065],[i-.08,.008,a-.065],u(t%2==0?`#70503d`:r))}}n.brick([0,-.023,0],[3.13,.071,.31],.023,d(`#ae7855`));for(let e of[-1.15,0,1.15])y(n,e,.017,0,.083,.021,`#e5bb7f`);return n.done()}(n,e)));return r.name=`seesaw ${n+1}`,r.position.set(...t),r}),T=b(function(e){let t=new c(0,e);return t.lathe([[.01,.011],[.207,.011],[.207,.021],[.25,.022],[.305,.039],[.34,.073],[.351,.045],[.35,0]],e?14:23,e=>e<2?l(_.ink):d(`#8b6752`)),t.done()}(e)),E=b(function(e){let t=new c(0,e);return t.lathe([[.006,-.45],[.13,-.22],[.146,-.07],[.14,.23],[.133,.377],[.001,.378]],e?12:18,e=>d(e===2?`#ba7d42`:`#d3a85f`)),t.done()}(e)),D=b(function(e){let t=new c(0,e);return t.lathe([[.001,-.07],[.128,-.07],[.145,.043],[.145,.223],[.188,.261],[.295,.287],[.343,.335],[.341,.412],[.308,.456],[.065,.469],[.002,.464]],e?16:26,e=>d(e<4?`#d9a654`:e<7?`#b16f38`:_.gold)),t.brick([0,.466,0],[.345,.022,.07],.013,l(`#79513d`)),t.brick([0,.468,0],[.104,.022,.271],.014,l(`#79513d`)),t.done()}(e)),O=Array.from({length:3},()=>{let e=new r,n=new r;t.add(e),e.add(n),C(T,e);let i=C(E,n),a=C(D,n);return a.name=`bending brass pin`,e.name=`peg socket on seesaw`,{pivot:e,pin:n,shaft:i,head:a}}),k=C(b(x(`lure`,e))),A=C(b(x(`foot`,e))),j=C(b(function(e){let t=new c(0,e);for(let e=0;e<32;e++){let n=e*2*h/32-.08,r=(e+1)*2*h/32-.117,i=(e,t)=>[Math.sin(t)*e,.053,-Math.cos(t)*e];t.quad(i(.87,n),i(.87,r),i(1.037,r),i(1.037,n),f(_.moss))}return t.done()}(e))),M=b(function(e){let t=new c(0,e);t.lathe([[.001,0],[.97,0],[1.21,.021],[1.17,.057],[1.03,.082],[.001,.084]],e?16:24,e=>l(e===3?`#a77553`:`#765044`));for(let n=0;n<(e?8:12);n++){let e=n*2.399,r=Math.sin(e)*(.32+n%3*.29),i=Math.cos(e)*(.32+n%3*.26),a=Array.from({length:7},(t,n)=>[r+Math.sin(e+n*.55)*(.06+.024*n),.092+.05*n,i+Math.cos(e+n*.55)*(.06+.024*n)]);t.tube(a,.048,5,l(n%2?`#e8ad71`:`#cc874c`))}return t.done()}(e)),N=Array.from({length:5},()=>C(M));return t.name=`workshop seesaws and foot marks`,{root:t,frame(e,t){let n=e.boss?.id===`splinter`&&S.has(e.boss.act)?e.boss:void 0,r=n?.parts;for(let[e,t]of w.entries()){let r=Math.atan(v(n,e));t.rotation.x=-r,t.scale.z=1/Math.cos(r)}for(let[e,{pivot:i,pin:a,shaft:s,head:c}]of O.entries()){let l=r?.[e+2],u=n&&o[n.stage-1]?.[e];if(i.visible=!!l&&!!u&&l.act!==`off`,!i.visible||!l||!u||!n)continue;i.position.set(...l.pos),i.rotation.x=-Math.atan(v(n,u.board));let d=n.act===`straighten`&&n.x.peg===e,f=u.bent&&n.x.peg===e&&!n.x.straight,p=d?Math.min(1,n.t/Math.max(.01,n.dur)):0,m=Math.min(1,Math.max(0,(p-.42)*2.45)),h=n.x[`d${e}`]??0,g=l.act===`covered`,_=g?.73:h*.7;a.position.y=-_,c.position.y=.335-(g?.011:0),c.rotation.z=f?(.54+.035*Math.sin(t*11))*(1-m):0,s.visible=!g&&h<.99}let i=r?.[5],a=r?.[6];if(k.visible=i?.act===`live`,k.visible&&i&&n){k.position.set(...i.pos),k.rotation.y=n.x.side<0?0:h;let e=1+.038*Math.sin(t*5.8);k.scale.set(e,1,e)}if(A.visible=j.visible=!!n&&!!a&&(a.act===`ready`||a.act===`live`),A.visible&&a&&n){let e=Math.atan(v(n,n.x.board));A.position.set(...a.pos),A.rotation.x=-e,j.position.copy(A.position),j.rotation.x=-e;let t=a.act===`ready`?1:n.x.pressure;j.geometry.setDrawRange(0,6*Math.floor(32*t))}for(let[t,n]of N.entries()){let r=e.idea?.parts?.[t];if(n.visible=!!r&&e.phase===`wave`,!r||!n.visible)continue;let i=r.act===`spring`||r.act===`used`?Math.exp(-r.t*7)*Math.sin(r.t*21):0;n.position.set(r.pos[0],Math.max(0,r.pos[1])+Math.max(0,i)*.28,r.pos[2]),n.rotation.set(i*.23,t*2.39,i*.14),n.scale.set(1,1+i*.38,1)}},dispose(){for(let e of p)e.dispose();i.dispose(),t.clear()}}}export{d as a,m as c,f as i,v as n,l as o,p as r,u as s,C as t};