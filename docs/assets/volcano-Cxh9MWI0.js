import{B as e,H as a,Wt as i,et as r}from"./scene-0nP_afjM.js";import{n,t}from"./arena-C-jo7qYv.js";import{t as o}from"./panorama-D54lWBAq.js";var s=`
      // Silk ripples, knotted seams and a dark basalt hem.
      vec2 cloth=p*vec2(.665,.79);
      float noiseA=noise2d(cloth*.374);
      float noiseB=noise2d(cloth*.74);
      float fold=sin(cloth.x+sin(cloth.y*.54)+3.8*noiseA);
      vec3 c=mix(vec3(.414,.049,.059),vec3(.829,.142,.034),.3+.315*fold+.31*noiseB);
      c+=vec3(.156,.113,.018)*smoothstep(.61,.986,fold);
      // Diamond quilting and a broken bias seam at either bank.
      vec2 bias=vec2(p.x+p.y,p.x-p.y)*.28;
      vec2 thread=abs(fract(bias)-.5);
      float bound=min(thread.x,thread.y);
      c*=.816+.201*smoothstep(.002,.108,bound);
      c+=.193*step(bound,.009)*step(.34,fract(9.*(thread.x+thread.y)));
      float ash=smoothstep(20.14,20.42,r+noiseB);
      c=mix(c,vec3(.077,.084,.149)*(.62+.69*noiseA),ash);
      float stitch=sin(atan(p.y,p.x)*91.);
      c+=vec3(.713,.39,.104)*(1.-smoothstep(.027,.089,abs(r-20.406)))*smoothstep(.07,.21,stitch);
`,c=`
      // A patchwork sunset. The embroidered sun sits just above the silk ridges.
      float az=uv.x,h=uv.y;
      float grain=noise2d(uv*vec2(160.,107.))-.5;
      vec3 c=mix(vec3(.98,.382,.104),vec3(.115,.042,.192),smoothstep(-.125,.44,h));
      vec2 sun=vec2(az+.34,h-.173);
      float r=length(sun);
      c+=vec3(.46,.193,.014)*exp(-r*6.);
      c=mix(c,vec3(1.,.764,.245),1.-smoothstep(.097,.102,r));
      float t=atan(sun.y,sun.x+.0001);
      float thread=1.-smoothstep(.002,.004,abs(r-.087));
      c=mix(c,vec3(.813,.26,.029),thread*smoothstep(-.45,.1,cos(t*27.)));
      // Scalloped indigo panels are finished in running stitch.
      float edge=.28+.055*sin(az*6.+1.)+.021*cos(az*17.);
      float cloth=smoothstep(edge-.004,edge,h);
      c=mix(c,vec3(.137,.055,.221)+.017*sin(az*44.),cloth);
      c+=vec3(.47,.19,.04)*(1.-smoothstep(.002,.005,abs(h-edge-.016)))*smoothstep(-.2,.45,sin(az*107.));
      c+=.046*grain;
      for(int i=0;i<2;i++){
        float k=float(i);
        float x=uv.x*(1.59155+k*.795775)+k*.437;
        float flank=abs(fract(x)-.5);
        float ridge=clamp(.5-flank,0.,.417);
        float y=-.206-.06*k+ridge*(.669-.105*k)+.019*noise2d(uv*31.);
        vec3 rock=mix(vec3(.24,.101,.193),vec3(.084,.064,.137),k);
        rock+=.041*step(.5,fract(x));
        c=mix(c,rock,1.-smoothstep(y-.001,y+.006,uv.y));
        float seam=1.-smoothstep(.001,.004,abs(uv.y-y+.013));
        c+=vec3(.51,.193,.091)*seam*smoothstep(-.21,.21,sin(uv.x*143.));
        c+=vec3(1.,.263,.011)*exp(-40.*abs(uv.y-y))*smoothstep(.354,.413,ridge);
      }
`,l=t({name:`Hot Lava Hill`,landscape:()=>o(`Hot Lava Hill`,s,c),furniture:function(e,t){let o=[],s=new a,c=new r(1,1,1,t?10:24),l=new i(1,t?7:14,t?4:9);for(let[a,i]of e.solids.entries()){let e=(e,i,r,n,t,c,l,u=0)=>o.push({bone:a,shape:s,at:[e,i,r],size:[n,t,c],color:l,turn:[0,0,u]}),r=(e,i,r,n,t=0,s=0)=>o.push({bone:a,shape:c,at:[t,e,s],size:[i,r,i],color:n}),n=(e,i,r,n,t,s,c,u=0)=>o.push({bone:a,shape:l,at:[e,i,r],size:[n,t,s],color:c,glow:u}),t=`#303453`,u=`#505d87`,d=`#ffa048`,f=`#ec5942`;if(i.shape.kind===`round`){let e=i.shape.r;r(.21,e,.41,t),r(.46,e*.956,.107,d),r(.739,e*.998,.455,u),r(.912,e,.173,t),n(0,1.011,0,e*.967,.496,e*.967,f);for(let e=-1;e<=1;e++)for(let a=-1;a<=1;a++)n(e*.544,1.52-.063*(e*e+a*a),a*.544,.079,.054,.079,d)}else{let r=i.h>3.4?5:3;for(let o=0;o<r;o++){let s=o-(r-1)/2,c=i.shape.w*.486/r,l=s*c*2,p=i.h*(.974-.131*((o+a)%3));if(e(l,p*.269,0,2*c,p*.53,i.shape.d*.97,t),e(l,.546*p,0,1.9*c,.079,i.shape.d*.852,d),e(l,p*.744,0,1.92*c,p*.409,i.shape.d*.93,o%2?`#71628b`:u),e(l,p*.963,0,1.81*c,.211,i.shape.d*.875,`#8176a1`),o===1||o===3){n(l,p+.05,0,c*.944,.195,.364,f),n(l,p+.077,0,c*.782,.219,.295,d,.225);for(let e of[-1,1])n(l+e*.117,p+.07,.284,.061,.065,.071,t)}}}}return n(e,o,.38,.217)},glow:.235,light(){e.uKey.value.set(.37,.71,-.64).normalize(),e.uKeyColor.value.setRGB(1.34,1.18,1.017),e.uFillUp.value.setRGB(.57,.57,.834),e.uFillDown.value.setRGB(.58,.21,.13),e.uFront.value.setRGB(.56,.46,.5),e.uRimColor.value.setRGB(1.55,.926,.46),e.uHazeColor.value.setRGB(.514,.203,.225),e.uHazeKey.value.setRGB(.869,.548,.313),e.uHaze.value.set(.014,23,.52),e.uSkyLow.value.set(`#ee7230`),e.uSkyHigh.value.set(`#542c66`),e.uShadeTint.value.setRGB(.86,.87,1.14),e.uLightTint.value.setRGB(.98,1,1.06),e.uGrade.value.set(1.08,1.04,.22,1),e.uShadeInk.value.set(.12,.04,.13,0)}});export{l as createWorld};