import{B as e,Bt as t,H as n,It as r,R as i,St as a,Vt as o,Wt as s,Yt as c,dt as l,et as u,n as d,zt as f}from"./scene-0nP_afjM.js";import{n as p}from"./home-DvjrDgl7.js";import{t as m}from"./away-BSTb4rS5.js";import{r as h,t as g}from"./pieces-Bj5CMFVo.js";var _=`
  varying vec3 vW,vN;
  void main(){
    vW=(modelMatrix*vec4(position,1.)).xyz;vN=normal;
    gl_Position=projectionMatrix*viewMatrix*vec4(vW,1.);
  }`;function v(t){let n=new r(0,72,t?80:144,t?36:64).rotateX(-Math.PI/2),o=n.getAttribute(`position`);for(let e=0;e<o.count;e++){let t=o.getX(e),n=o.getZ(e),r=Math.hypot(t,n);if(r<24)continue;let i=Math.atan2(n,t),a=Math.sin(.41*r+1.5*Math.cos(i*6)+1.2*Math.cos(i*3)),s=Math.cos(5*i-.9*Math.sin(r*.23))+.6*Math.cos(11*i);o.setY(e,Math.min(1,(r-24)/9)*(2.75+2.6*a+1.75*s)+(r-24)*.09)}n.computeVertexNormals();let c=new a(n,new f({name:`hematite sand`,uniforms:e,vertexShader:_,fragmentShader:`
      #define SHADE_FRAGMENT
      ${i}
      varying vec3 vW,vN;
      float fleck(vec2 p){
        vec3 q=fract(vec3(p.xyx)*.1031);
        q+=dot(q,q.yzx+33.33);
        return fract((q.x+q.y)*q.z);
      }
      void main(){
        vec2 p=vW.xz;
        float r=length(p), grit=fleck(floor(p*58.));
        float broad=sin(p.x*.2+p.y*.16+1.5*sin(p.y*.34));
        float wave=sin(6.*p.x-3.*p.y+3.*sin(p.x*.31)+2.*broad);
        float detail=1.-smoothstep(.04,.24,length(fwidth(p)));
        float w=.43+.19*broad+.07*sin(p.x*.7-p.y*.38)+detail*(.055*wave+.076*grit);
        vec3 sand=mix(vec3(.43,.107,.089),vec3(.96,.435,.174),w);
        vec3 rock=mix(vec3(.31,.068,.083),vec3(1.,.38,.14),smoothstep(-.3,5.,vW.y));
        vec3 c=mix(sand,rock,smoothstep(22.,28.,r));
        float ring=1.-smoothstep(.065,.145,abs(r-22.));
        float dash=smoothstep(-.16,.16,cos(64.*atan(p.y,p.x)));
        c=mix(c,vec3(1.,.71,.42),ring*(.34+.56*dash));
        vec3 n=normalize(vN+vec3(.04*wave*detail,.001,0.));
        gl_FragColor=vec4(shadeFinish(c*shadeLight(vW,n),vW),1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`}));c.position.y=-.064;let l=new a(new s(112,24,14),new f({name:`crater moons over apricot twilight`,side:1,depthWrite:!1,uniforms:e,vertexShader:`varying vec3 ray;void main(){ray=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,fragmentShader:`
      #define SHADE_FRAGMENT
      ${i}
      varying vec3 ray;
      vec3 satellite(vec3 c,vec3 d,vec3 axis,float radius,vec3 tint){
        vec3 q=(d-normalize(axis))/radius;
        float r=length(q);
        float face=sqrt(max(0.,1.-r*r));
        vec3 n=vec3(q.xy,face);
        float sun=smoothstep(-.54,.72,dot(n,vec3(-.65,.5,.59)));
        float basin=smoothstep(.18,.22,distance(q.xy,vec2(-.28,.34)))*
                    smoothstep(.25,.29,distance(q.xy,vec2(.37,-.17)))*
                    smoothstep(.09,.13,distance(q.xy,vec2(.09,-.5)));
        vec3 lit=tint*(.69+.31*sun)*(.87+.13*basin);
        return mix(lit,c+.085*tint*exp(-2.1*abs(r-1.)),smoothstep(.983,1.012,r));
      }
      void main(){
        vec3 d=normalize(ray);
        vec3 sky=mix(vec3(1.,.46,.28),vec3(.09,.066,.29),smoothstep(-.1,.62,d.y));
        sky+=vec3(.48,.24,.09)*pow(max(0.,dot(d,normalize(vec3(-.77,.09,-.72)))),15.);
        sky=satellite(sky,d,vec3(.53,.269,-1.),.124,vec3(.79,.92,1.));
        sky=satellite(sky,d,vec3(.83,.226,-1.),.052,vec3(1.,.8,.42));
        gl_FragColor=vec4(shadeGrade(sky),1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`}));return l.frustumCulled=!1,l.renderOrder=-1,{sky:l,floor:c,dispose(){for(let e of[c,l])e.geometry.dispose(),e.material.dispose()}}}function y(e,t){let r=new n,i=new u(1,1,1,t?16:26),o=`#4c4257`,s=`#ffecce`,c=`#ffad4f`,l=`#a5feff`,d=[],f=[...e.solids],p=m(f),_=g(f.length,{rim:.42,gloss:.36});for(let[e,t]of f.entries()){let n=(t,n,i,a,o,s,c,l=0)=>d.push({shape:r,bone:e,at:[t,n,i],size:[a,o,s],color:c,glow:l}),a=(t,n,r,a,o=0)=>d.push({shape:i,bone:e,at:[0,t,0],size:[n,r,n],color:a,glow:o});if(t.shape.kind===`round`){let n=t.shape.r;a(.25,n,.5,o),a(.75,n*.96,.57,c),a(1.21,n,.58,o),a(1.5,n*.76,.04,s),a(1.53,n*.6,.04,`#48445f`),a(1.56,n*.28,.055,l,.47);for(let t=0;t<8;t++){let i=t*Math.PI/4;d.push({shape:r,bone:e,at:[Math.sin(i)*n*.95,.75,Math.cos(i)*n*.95],size:[.245,.46,.1],turn:[0,i,0],color:s})}}else if(t.look===`wall`){n(0,.37,0,3.6,.75,.9,o),n(0,.69,0,3.4,.23,.92,c);for(let e of[-1,1])n(e*1.28,1.65,0,.22,2.47,.41,s);n(0,2.92,0,3.55,2.94,.32,`#bccadb`);for(let e of[-1,1]){n(0,2.92,e*.18,3.39,2.79,.07,`#6da5c9`);for(let t=0;t<4;t++)for(let r=0;r<3;r++)n((t-1.5)*.836,2.92+(r-1)*.91,.225*e,.785,.846,.045,(r+t)%2?`#353c77`:`#36508b`);n(0,.38,.465,1.6,.084,.04,l,.64)}}else{n(0,1.45,0,2.96,2.95,2,c);for(let e of[-1,1]){n(0,1.43,e,2.24,1.65,.06,o);for(let t=-1;t<=1;t++)n(t*.64,1.43,e*1.05,.41,1.15,.07,t===1?`#62c7ca`:l,.3);n(e*1.26,1.51,0,.24,3.01,2.08,s)}n(0,2.95,0,1.5,.08,.8,o)}}let v=new a(h(d),_.material);return r.dispose(),i.dispose(),v.frustumCulled=!1,{mesh:v,frame(e,t){p.frame(e,t),f.forEach((e,t)=>{let n=1-.999*p.gone[t],r=_.bones[t];r.makeRotationY(-e.turn),r.elements[5]=n,r.setPosition(e.pos[0],-.07*p.gone[t],e.pos[2])})},dispose(){v.geometry.dispose(),v.material.dispose()}}}var b=`#413752`,x=`#c4ffff`,S=`#ffcf42`,C=`#087889`,w=`#39eeb2`,T=3,E=8,D=13,O=14,k=15,A=8;function j(e){let r=g(23,{gloss:.34,rim:.42}),i=new n,s=new u(1,1,1,e?18:32),l=new t;l.moveTo(-.29,-.91),l.lineTo(.29,-.91),l.lineTo(.29,.06),l.lineTo(.83,.06),l.lineTo(0,1.01),l.lineTo(-.83,.06),l.lineTo(-.29,.06),l.closePath();let d=new o(l).rotateX(-Math.PI/2),f=[];for(let e=0;e<r.bones.length;e++){let t=(t,n,r,a,o,s,c,l=0,u=0)=>f.push({bone:e,shape:i,at:[t,n,r],size:[a,o,s],turn:[0,u,0],color:c,glow:l}),n=(t,n,r,i,a=0)=>f.push({bone:e,shape:s,at:[0,t,0],size:[n,r,n],color:i,glow:a});if(e<T)n(-.07,1.53,.15,b),n(.012,1.43,.065,x,.19),n(.054,1.31,.055,C),f.push({bone:e,shape:d,at:[0,.093,0],color:S,glow:.44});else if(e<E){t(0,-.049,0,3.4,.11,3.4,b),t(0,.014,0,3.18,.03,3.18,`#727291`);for(let e of[-1,1]){t(0,.034,e*1.47,2.81,.02,.12,x,.15),t(e*1.47,.034,0,.12,.02,2.81,x,.15);for(let n of[-1,1])t(e*.91,.036,n*.64,.34,.02,.86,b)}}else if(e<D)for(let e of[-1,1])t(0,.07,e*1.47,3.19,.05,.24,w,.42),t(e*1.47,.07,0,.24,.05,3.19,w,.42);else if(e===D){n(-.03,1.58,.17,b),n(.063,1.13,.03,`#1f152c`);for(let e=0;e<16;e++){let n=e*Math.PI/8;t(Math.sin(n)*1.36,.1,Math.cos(n)*1.36,.49,.15,.43,e%2?b:`#ff792f`,.1,n)}}else if(e===O){for(let e of[-1,1])t(e*1.54,.73,-1.42,.25,1.49,.32,b),t(e*1.54,1.61,-1.42,.33,.39,.37,S,.48);for(let e=0;e<8;e++)for(let n=0;n<2;n++)t((e-3.5)*.36,1.13+.36*n,-1.42,.36,.36,.12,(e+n)%2?b:`#fffdef`,.12);t(0,.085,0,2.82,.06,2.82,S,.18),t(0,.123,0,2.44,.03,2.44,C)}else{n(.016,1.36,.14,b),n(.093,1.25,.06,S,.22),n(.14,.94,.04,C);for(let e of[-1,1])t(e*.26,.17,0,.29,.034,.84,x,.26)}}let p=new a(h(f),r.material),m=new c;p.name=`Driving board`,p.frustumCulled=!1;function _(e,t,n=0,i=1,a=0){r.bones[e].makeRotationY(-n).scale(m.set(i,i,i)).setPosition(t[0],t[1]+a,t[2]),p.visible=!0}return{root:p,frame(e,t){p.visible=!1;for(let e of r.bones)e.makeTranslation(0,-120,0);for(let[t,n]of(e.idea?.parts??[]).entries())t<A&&n.act!==`off`&&_(k+t,n.pos,0,1,n.act===`tripped`?-.14:0);let n=e.boss;if(n&&n.id===`dusty`)for(let[e,r]of(n.parts??[]).entries())r.act!==`off`&&(e<T?_(e,r.pos,r.heading,1,r.act===`selected`?-.07:r.act===`ready`?.044*(1+Math.sin(t*5)):0):e<E?(_(e,r.pos),(r.act===`active`||r.act===`done`)&&_(e+5,r.pos)):e===8?_(D,r.pos,0,1,r.act===`near`?.074*(1+Math.sin(t*16)):0):e===9&&_(O,r.pos,r.heading+Math.PI))},dispose(){p.geometry.dispose(),p.material.dispose()}}}var M=async({tier:t,spec:n,rest:r})=>{let i=new l,a=[],o=e=>(a.push(e),e),s=()=>{for(let e of a)e.dispose();i.clear()},c=t===`low`,u=d(t);u.catch(()=>{});try{let t=o(v(c));await r(.18);let a=o(y(n,c));await r(.42);let l=o(j(c));await r(.62);let d=await u,f=o(p(d,n,.52)),{pos:h,turn:g,w:_,d:b,h:x}=n.jail,S=m([{id:`jail`,look:`jail`,pos:h,turn:g,h:x,shape:{kind:`box`,w:_,d:b}}],()=>.9);return i.name=`Rover Valley`,i.add(t.floor,t.sky,a.mesh,l.root,f.root),{root:i,bytes:d.bytes,glow:.21,jailOpens:!0,light(){e.uKey.value.set(-.82,.66,.31).normalize(),e.uKeyColor.value.setRGB(1.3,1.01,.79),e.uFillUp.value.setRGB(.49,.53,.74),e.uFillDown.value.setRGB(.53,.25,.2),e.uFront.value.setRGB(.44,.42,.53),e.uRimColor.value.setRGB(.84,1.02,1.32),e.uHazeColor.value.setRGB(.48,.16,.17),e.uHazeKey.value.setRGB(.85,.42,.21),e.uHaze.value.set(.015,22,.54),e.uSkyLow.value.set(`#ef8e64`),e.uSkyHigh.value.set(`#4e438e`),e.uShadeTint.value.setRGB(.84,.87,1.14),e.uLightTint.value.setRGB(1.07,1.02,.92),e.uGrade.value.set(1.08,1.04,.23,1),e.uShadeInk.value.set(.12,.04,.13,0)},frame(e,t,n,r,i,o){a.frame(e,o),l.frame(t,i),S.frame(e,o),f.hideJail(S.gone[0]),f.frame(e,t,n,i)},setTier(){},dispose:s}}catch(e){throw await u.catch(()=>{}),s(),e}};export{M as createWorld};