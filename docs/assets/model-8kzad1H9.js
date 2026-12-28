import{Gt as e,J as c,Kt as n,St as l,Wt as i,Yt as a,dt as o,zt as s}from"./scene-0nP_afjM.js";import{t}from"./face-BusvETtT.js";import{r}from"./pieces-Bj5CMFVo.js";var u={body:0,head:1,armL:2,armR:3,legL:4,legR:5,cape:6},d=[[0,1.55,0],[0,1.7,0],[.83,1.62,0],[-.83,1.62,0],[.37,1.63,.12],[-.37,1.63,.12],[0,1.62,-.6],[.52,1.54,-.56],[-.52,1.54,-.56]],f=3.48,p=d.length+10,m=`#8349ca`,h=`#f978af`,g=`#65ecfa`,_=`#fff2fa`,v=(e=!0)=>t({first:d.length,at:[0,2.34,.93],eye:.233,apart:.32,skin:`#ef80bf`,mouth:{down:.34,wide:.29,out:.04},fine:e});function y(l,o=!1){let s=l?16:9,t=new i(1,s,l?10:6),f=new i(1,l?10:6,l?6:4),p=[{shape:t,at:[0,2.18,0],size:[1.02,.93,.93],color:`#cf76d2`,bone:u.head},{shape:t,at:[0,2.19,.65],size:[.81,.64,.34],color:`#ffabd1`,bone:u.head},{shape:new e(1.15,.075,6,s*2),at:[0,1.72,0],turn:[Math.PI/2,0,0],color:g,bone:u.head,glow:.22}];for(let e=0;e<14;e++){let c=Math.PI*e/7,n=Math.sin(c),l=Math.cos(c);p.push({shape:f,at:[n*1.02,1.68,l*1.02],size:[.27,.19,.27],color:e%2?`#ffb5da`:h,bone:u.head}),e%2==0&&p.push({shape:f,at:[n*.73,2.93,l*.73],size:.105,color:_,glow:.24,bone:u.head})}for(let e of[-1,1]){p.push({shape:f,at:[e*.56,2.08,.93],size:[.12,.066,.051],color:`#f44685`,bone:u.head});for(let[i,o,s,t,r]of[[e>0?2:3,1.18,.53,.15,h],[e>0?4:5,1.49,.18,.2,g],[e>0?7:8,1.37,.4,-.23,m]]){let[u,m,h]=d[i],g=new a(u+e*s,m-o,h+t),v=new c([new a(u,m,h),new a(u+e*.28,m-o*.36,h-.12),new a(u+e*(s-.22),m-o*.76,h+.1),g]);p.push({shape:new n(v,l?18:9,.105,l?8:5),color:r,bone:i},{shape:f,at:[g.x,g.y,g.z],size:.14,color:_,bone:i,glow:.22})}}for(let e=0;e<5;e++){let c=e*2*Math.PI/5;p.push({shape:f,at:[.83+.21*Math.cos(c),2.89+.21*Math.sin(c),.72],size:[.19,.13,.11],turn:[0,0,c],color:_,bone:u.head})}p.push({shape:f,at:[.83,2.89,.82],size:.16,color:`#ffb733`,bone:u.head,glow:.21},...v(l).pieces),o&&p.push({shape:t,at:[0,1.02,-.77],size:[.67,.73,.09],color:`#bd2070`,bone:u.cape},{shape:f,at:[0,1.67,1.25],size:.2,color:`#ffb733`,bone:u.head});let y=r(p);for(let e of new Set(p.map(e=>e.shape)))e.dispose();return y}function b(e){return new s({uniforms:{pink:{value:+!!e}},transparent:!0,depthWrite:!1,vertexShader:`
      varying vec3 vN, vView;
      void main(){
        vec4 view=modelViewMatrix*vec4(position,1.);
        vView=-view.xyz;
        vN=normalMatrix*normal;
        gl_Position=projectionMatrix*view;
      }
    `,fragmentShader:`
      varying vec3 vN, vView;
      uniform float pink;
      void main(){
        vec3 n=normalize(vN);
        float edge=pow(1.-clamp(dot(normalize(vView),n),0.,1.),1.45);
        float shine=smoothstep(.93,.98,dot(n,normalize(vec3(-.53,.62,.46))));
        float dotLight=smoothstep(.988,.995,dot(n,normalize(vec3(-.22,.76,.61))));
        vec3 tint=mix(vec3(.11,.77,1.),vec3(1.,.21,.68),pink);
        vec3 rim=mix(vec3(.67,.35,1.),vec3(.35,1.,1.),.5+.5*sin(n.y*5.+edge*4.));
        float light=max(shine,dotLight);
        gl_FragColor=vec4(mix(mix(tint,rim,edge),vec3(1.),light),max(light,.095+.84*edge));
        #include <colorspace_fragment>
      }
    `})}function x(e){let c=new i(1,e?32:18,e?18:10,0,2*Math.PI,0,Math.PI*.57),n=new l(c,b(!0));return n.position.set(0,2.01,0),n.scale.set(1.34,1.43,1.24),n}function S(e){let c=new o;return c.add(new l(new i(1,e?32:16,e?20:10),b(!1))),c}function C(c){let n=new e(.261,.061,c?8:5,c?24:14),l=[];for(let e of[-1,1])l.push({shape:n,at:[.32*e,2.34,1.15],size:[1.12,1,.94],color:`#481975`,bone:u.head});let i=r(l);return n.dispose(),i}export{S as a,x as c,f as i,C as l,d as n,y as o,p as r,v as s,u as t};