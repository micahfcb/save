import{B as e,H as t,Wt as i,et as r}from"./scene-0nP_afjM.js";import{n,t as a}from"./arena-C-jo7qYv.js";import{t as o}from"./panorama-D54lWBAq.js";var s=`
      vec2 plank=vec2(p.x*.69,p.y*.097);
      plank.y+=.414*floor(plank.x);
      float knot=noise2d(p*vec2(1.86,.29));
      float grain=sin(plank.x*32.+5.16*knot+sin(p.y*.4));
      vec3 maple=mix(vec3(.43,.193,.083),vec3(.8,.454,.231),.26+.37*hash2d(floor(plank))+.23*knot+.033*grain);
      vec2 cut=abs(fract(plank)-.5);
      maple*=1.-.36*max(smoothstep(.477,.499,cut.x),smoothstep(.494,.5,cut.y));
      float band=abs(r-11.48);
      vec3 rug=mix(vec3(.09,.115,.262),vec3(.184,.193,.423),noise2d(p*.7));
      rug+=.14*(1.-smoothstep(.035,.106,abs(r-10.84)));
      vec3 c=mix(rug,maple,smoothstep(11.46,11.52,r));
      c=mix(c,vec3(.96,.64,.28),1.-smoothstep(.053,.115,band));
      // Hand-cut layers of tissue, a scalloped liner and a stitched edge.
      float angle=atan(p.y,p.x+.00001);
      float flute=cos(angle*36.);
      float edge=r+.24*flute;
      c=mix(c,vec3(.105,.03,.12),.65*(1.-smoothstep(.03,.21,abs(edge-10.3))));
      c=mix(c,vec3(.79,.19,.22),smoothstep(9.54,9.6,edge)*(1.-smoothstep(10.2,10.25,edge)));
      c=mix(c,vec3(1.,.64,.19),1.-smoothstep(.055,.12,abs(edge-10.04)));
      c=mix(c,vec3(.95,.62,.35),smoothstep(-.32,.06,cos(angle*92.))*(1.-smoothstep(.036,.096,abs(r-9.03))));
      c*=.90+.16*noise2d(p*vec2(4.,16.))+.08*step(.5,fract(angle*2.54648));
      float spot=length(vec2(p.x+.28*p.y,p.y*.87));
      c*=1.23-.39*smoothstep(5.,9.,spot);
`,c=`
      // A velvet cyclorama with parted scallops and warm footlights.
      float panel=uv.x*1.909859;
      float hem=.38-.116*cos(panel*6.283185);
      float fold=abs(fract(uv.x*15.+.07*uv.y)-.5)*2.;
      fold=.49*step(.48,fold)+.51*fold;
      vec3 c=mix(vec3(.083,.019,.067),vec3(.33,.036,.095),fold);
      c*=.51+.44*smoothstep(-.03,.29,uv.y);
      c=mix(c,vec3(.63,.067,.084)*(.63+.39*fold),smoothstep(hem-.006,hem,uv.y));
      c=mix(c,vec3(.97,.49,.11),1.-smoothstep(.004,.009,abs(hem-uv.y)));
      float bulb=length(vec2((fract(panel*7.)-.5)*.073,uv.y-.126));
      c+=vec3(.94,.52,.146)*(.67*exp(-bulb*26.)+1.1*(1.-smoothstep(.011,.016,bulb)));
`,l=a({name:`Dress-Up Trunk`,landscape:()=>o(`Dress-Up Trunk`,s,c),furniture:function(e,a){let o=[],s=new t,c=new r(1,1,1,a?10:16),l=new i(1,a?8:10,a?4:6);for(let[t,i]of e.solids.entries()){let e=(e,i,r,n,a,c,l,u=0)=>o.push({bone:t,shape:s,at:[e,i,r],size:[n,a,c],color:l,turn:[0,0,u]}),r=(e,i,r,n,a=0,s=0)=>o.push({bone:t,shape:c,at:[a,e,s],size:[i,r,i],color:n}),n=(e,i,r,n,a,s,c,u=0)=>o.push({bone:t,shape:l,at:[e,i,r],size:[n,a,s],color:c,glow:u}),a=`#e1a647`,u=`#5c2b36`,d=`#ffe4ab`,f=`#822650`;if(i.shape.kind===`round`){let e=i.shape.r;r(.19,e,.36,u),r(.42,e,.12,a),r(.75,e*.97,.56,f),r(.99,e,.084,a),r(1.137,e,.16,`#ba4464`),r(1.26,e*.91,.11,d),r(1.35,e*.85,.12,`#cf4566`),n(0,1.54,0,.14,.063,.14,a);for(let t=0;t<8;t++){let i=t*.7854;n(Math.cos(i)*e*.97,.73,Math.sin(i)*e*.97,.08,.096,.08,a)}}else{let{w:t,d:o}=i.shape;if(e(0,.29,0,t,.56,o,u),e(0,.49,0,t+.06,.14,o+.12,a),i.h>3.4){e(0,2.3,-.08,t,3.55,.59,`#8b4040`),e(0,2.47,.214,t-.53,3.01,.13,a),e(0,2.47,.309,t-.73,2.86,.076,`#9abace`),e(-.277,2.4,.366,.29,2.82,.021,`#bfe1ef`,-.45),e(.103,2.4,.366,.11,2.82,.021,`#d1eff9`,-.45);for(let e of[-1,1])for(let i=0;i<5;i++)n(e*(t*.5-.18),1.15+.636*i,.349,.164,.164,.139,d,.31);e(0,.79,0,t,.44,o,u),n(0,4.069,0,.529,.303,.186,a),n(0,4.069,.181,.24,.207,.091,`#ea5079`)}else for(let t of[-1,1])e(t*.56,.932,0,1.33,.96,1.55,f),e(t*.56,1.32,0,1.36,.19,1.59,d),r(1.59,.776,.147,a,t*.649),r(1.98,.628,.67,t<0?`#4a577d`:`#bb4473`,t*.649),r(1.81,.641,.186,d,t*.649),n(t*.649,2.32,0,.61,.19,.61,t<0?`#4a577d`:`#bb4473`)}}return n(e,o,.42,.49)},glow:.23,light(){e.uKey.value.set(.5,.82,-.31).normalize(),e.uKeyColor.value.setRGB(1.39,1.185,.795),e.uFillUp.value.setRGB(.47,.47,.72),e.uFillDown.value.setRGB(.51,.22,.27),e.uFront.value.setRGB(.56,.46,.5),e.uRimColor.value.setRGB(1.5,.94,.81),e.uHazeColor.value.setRGB(.39,.14,.29),e.uHazeKey.value.setRGB(.9,.59,.19),e.uHaze.value.set(.014,23,.52),e.uSkyLow.value.set(`#a74760`),e.uSkyHigh.value.set(`#562a45`),e.uShadeTint.value.setRGB(.86,.87,1.14),e.uLightTint.value.setRGB(.98,1,1.06),e.uGrade.value.set(1.08,1.04,.22,1),e.uShadeInk.value.set(.12,.04,.13,0)}});export{l as createWorld};