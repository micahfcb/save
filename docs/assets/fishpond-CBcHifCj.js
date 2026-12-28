import{B as e,H as a,Wt as n,et as r}from"./scene-0nP_afjM.js";import{n as i,t}from"./arena-C-jo7qYv.js";import{t as o}from"./panorama-D54lWBAq.js";var s=`
      float wash=noise2d(p*vec2(.29,.47));
      float fibre=noise2d(p*vec2(2.,7.));
      float bank=r+.85*wash+.178*fibre;
      vec3 c=mix(vec3(.024,.179,.257),vec3(.117,.408,.449),.29+.58*wash+.115*fibre);
      float broken=noise2d(p*vec2(.77,1.33));
      float fleck=abs(sin(p.y*8.+5.*wash+.26*fibre));
      c+=vec3(.22,.33,.28)*smoothstep(.59,.82,broken)*(1.-smoothstep(.09,.31,fleck));
      float ripple=abs(sin(bank*4.));
      c+=.147*smoothstep(16.,20.,bank)*(1.-smoothstep(.13,.28,ripple));
      c=mix(c,vec3(.94,.823,.583),smoothstep(20.77,20.91,bank));
      c=mix(c,vec3(.527,.643,.273)*(.84+.27*wash),smoothstep(21.08,21.29,bank));
`,c=`
      // Ink washes in three layers, with dry paper showing through the edges.
      float paper=noise2d(uv*vec2(113.,293.));
      vec3 c=mix(vec3(.99,.893,.675),vec3(.319,.711,.886),smoothstep(.036,.57,uv.y));
      float haze=noise2d(uv*vec2(2.29,12.));
      c=mix(c,vec3(.97,.94,.795),.64*smoothstep(.38,.7,haze));
      float sun=length(uv-vec2(-.53,.295));
      c=mix(c,vec3(1.,.563,.33),1.-smoothstep(.113,.121,sun+.011*paper));
      for(int i=0;i<3;i++){
        float k=float(i);
        float h=.017+(.34-.082*k)*noise2d(vec2(uv.x*(2.+k),k*6.2));
        h+=.008*paper+.017*noise2d(uv*23.);
        c=mix(c,vec3(.39-.116*k,.652-.113*k,.65-.152*k),1.-smoothstep(h-.014,h+.001,uv.y));
      }
      float reed=fract(uv.x*35.65);
      float stalk=.028+.12*hash2d(vec2(floor(uv.x*35.65),.35));
      float hazeReed=(1.-smoothstep(.005,.11,abs(reed-.5)))*(1.-smoothstep(stalk-.01,stalk,uv.y));
      c=mix(c,vec3(.113,.293,.228),.49*hazeReed);
      c*=.93+.12*paper;
`,l=t({name:`Fishing Pond`,landscape:()=>o(`Fishing Pond`,s,c),furniture:function(e,t){let o=[],s=new a,c=new r(1,1,1,t?16:24),l=new n(1,t?9:14,t?6:9);for(let[a,n]of e.solids.entries()){let e=(e,n,r,i,t,c,l,u=0)=>o.push({bone:a,shape:s,at:[e,n,r],size:[i,t,c],color:l,turn:[0,0,u]}),r=(e,n,r,i,t=0,s=0)=>o.push({bone:a,shape:c,at:[t,e,s],size:[n,r,n],color:i}),i=(e,n,r,i,t,s,c,u=0)=>o.push({bone:a,shape:l,at:[e,n,r],size:[i,t,s],color:c,glow:u}),t=`#235555`,u=`#629852`,d=`#a4ce6d`,f=`#fff4d7`;if(n.shape.kind===`round`){let e=n.shape.r;r(.078,e,.22,t),r(.196,e,.126,u);for(let e=0;e<8;e++){let n=e*Math.PI/4;o.push({bone:a,shape:l,at:[Math.sin(n)*.496,.694,Math.cos(n)*.496],turn:[.85,n,0],size:[.366,.677,.257],color:e%2?`#f88484`:`#f6a69c`})}i(0,.942,0,.629,.42,.629,f),i(0,1.29,0,.329,.154,.329,`#f4bf57`)}else if(n.h>3.4)for(let n=-3;n<=3;n++){let r=(a+n)*.91,t=n*.495,o=2.54+.6*Math.cos(r);i(t,.117,0,.448,.15,.425,n%2?u:d),e(t,o*.49,0,.107,o,.116,`#588243`,-n*.041);let s=t+n*.041*o*.5;i(s,o+.19,0,.166,.69,.166,n%2?`#895536`:`#b15b49`),i(s-.032,o+.37,.138,.063,.28,.029,`#e09666`);for(let a of[-1,1])e(t+a*.146,o*.24,.125,.193,o*.6,.1,a<0?u:d,a*.23)}else{i(0,.378,0,1.45,.661,.967,t),i(-.52,.92,.087,.942,.669,.799,`#72868a`),i(.462,1.45,0,.744,1.25,.764,`#809594`),i(.523,2.373,0,.684,.411,.76,u);for(let e of[-1,1])i(e*.763,.066,.783,.676,.084,.51,d),i(.48+e*.248,2.79,.188,.194,.229,.204,f),i(.48+e*.248,2.78,.367,.065,.094,.058,t)}}return i(e,o,.21,.15)},glow:.16,light(){e.uKey.value.set(-.71,.84,.31).normalize(),e.uKeyColor.value.setRGB(1.25,1.145,.921),e.uFillUp.value.setRGB(.65,.747,.792),e.uFillDown.value.setRGB(.38,.59,.57),e.uFront.value.setRGB(.56,.46,.5),e.uRimColor.value.setRGB(1.35,1.29,.92),e.uHazeColor.value.setRGB(.62,.75,.72),e.uHazeKey.value.setRGB(.92,.81,.53),e.uHaze.value.set(.014,23,.52),e.uSkyLow.value.set(`#ffe7be`),e.uSkyHigh.value.set(`#77d4dd`),e.uShadeTint.value.setRGB(.86,.87,1.14),e.uLightTint.value.setRGB(.98,1,1.06),e.uGrade.value.set(1.08,1.04,.22,1),e.uShadeInk.value.set(.12,.04,.13,0)}});export{l as createWorld};