import{At as e,B as t,Dt as a,H as r,et as i}from"./scene-0nP_afjM.js";import{n,t as o}from"./arena-C-jo7qYv.js";import{t as s}from"./panorama-D54lWBAq.js";var c=`
 float edge=smoothstep(10.,15.,r);
 vec2 line=vec2(p.x+.41*floor(p.y),p.y);
 vec2 flag=abs(fract(line*vec2(.55,1.))-.5);
 float cut=smoothstep(.461,.496,max(flag.x,flag.y));
 float grain=hash2d(floor(p*97.));
 float shade=.84+.077*grain+.042*noise2d(p*4.);
 vec3 c=mix(vec3(.42,.316,.207),vec3(.119,.162,.155),edge)*shade;
 c*=1.-(.11+.41*edge)*cut;
 vec2 cell=p*vec2(.109,.113);
 vec2 strip=abs(fract(cell)-.5);
 float fold=smoothstep(.487,.5,max(strip.x,strip.y));
 c+=vec3(.045,.038,.031)*fold;
 float mark=abs(r-11.42);
 c=mix(c,vec3(.056,.041,.04),1.-smoothstep(.035,.097,abs(mark-.17)));
 float a=atan(p.y,p.x);
 c*=1.-.35*step(.5,fract(a*19.1))*step(mark,.132);
 c+=vec3(.28,.161,.018)*(1.-smoothstep(0.,3.62,length(vec2(abs(p.x)-12.7,abs(p.y)-6.1))));
`,l=`
 vec3 paper=vec3(.569,.483,.354),ink=vec3(.019,.046,.061);
 vec3 c=mix(paper,ink,smoothstep(-.21,.31,uv.y));
 vec2 moon=(uv-vec2(.713,.169))*vec2(.984,1.);
 c=mix(c,vec3(.989,.742,.317),1.-smoothstep(.068,.07,length(moon)));
 for(int i=0;i<2;i++){
   float d=float(i);
   vec2 q=vec2(uv.x*(7.003+d*3.8197),uv.y);
   float col=floor(q.x),xx=abs(fract(q.x)-.5);
   float h=hash2d(vec2(col,4.14+d))*.207-.049-.115*d;
   float top=h-xx*.083;
   float chimney=step(.32,xx)*step(xx,.394)*.077;
   vec3 wall=mix(vec3(.07,.122,.131),ink,d);
   vec2 pane=vec2(q.x*4.,q.y*25.);
   float lit=step(.742,hash2d(floor(pane)))*step(q.y,h-.063);
   vec2 v=abs(fract(pane)-.5);
   wall+=vec3(.725,.391,.079)*step(v.x,.236)*step(v.y,.29)*lit;
   c=mix(c,wall,1.-smoothstep(top+chimney,top+chimney+.002,q.y));
 }
 float halfTone=length(fract(uv*171.)-.5);
 c*=.72+.28*smoothstep(.124,.23,halfTone);
`,u=o({name:`Clue Town`,landscape:()=>s(`Clue Town`,c,l),furniture:function(t,o){let s=[],c=new r,l=new e,u=new i(1,1,1,o?9:20),d=o?new i(1,1,1,9,1,!0):u,f=new a(1),p=`#172a34`,m=`#0b1822`,h=`#f4e5ba`,g=`#c89c6a`,_=`#ac4928`,v=`#ffc859`;for(let[e,a]of t.solids.entries()){let t=(t,a,r,i,n,u,d,f=0,p=c,m=0)=>s.push({bone:e,shape:o&&p===c&&u<.115?l:p,at:[t,a,r+(o&&p===c&&u<.115?u*.5:0)],size:[i,n,u],turn:[0,0,f],color:d,glow:m});if(a.shape.kind===`round`){t(0,.72,0,1.371,1.44,1.371,m,0,u);for(let e=0;e<(o?4:7);e++)t(0,.26+e*(o?.281:.159),0,1.382,.124,1.382,e%2?g:h,0,d);t(0,1.45,0,1.291,.118,1.291,h,0,u);for(let e=0;e<(o?3:5);e++)t(0,1.512+e*.006,0,1.087-e*.16,.009,1.087-e*.16,e%2?h:p,0,u)}else if(a.h>3.35){t(0,1.837,0,3.53,3.69,.716,p),t(.388,1.91,.365,2.451,2.932,.111,g),t(.388,1.968,.448,2.198,2.624,.058,h),t(.378,2.911,.497,1.943,.32,.05,m),t(.389,2.581,.51,1.912,.047,.055,_),t(-.052,1.874,.488,.98,1.042,.073,`#35727a`),t(-.023,1.926,.549,.446,.429,.053,v,0,f);for(let e=0;e<9;e++)t(.982,2.288-e*.154,.512,e%3?.682:.53,.054,.051,p);for(let e=0;e<3;e++)t(.347,1.208-.189*e,.512,1.73-e*.13,.059,.05,m);t(0,3.528,0,3.775,.3,.907,_);for(let e=-4;e<=4;e++)t(e*.391,3.339,.446,.382,.288,.23,e%2?g:h);t(-1.27,2.007,.46,.181,4.02,.234,m),t(-1.27,3.567,.51,.806,1.077,.696,p),t(-1.27,3.567,.552,.67,.858,.756,v,0,c,.33),t(-1.27,3.571,.944,.055,.91,.05,m),t(-1.27,4.124,.55,.593,.371,.493,p,0,f)}else{t(0,1.489,0,2.909,2.978,1.978,m);for(let e=0;e<9;e++)t(0,.365+.284*e,0,2.982,.257,2.041,e%3?g:h,.009*(e%3-1));for(let e of[-.783,.783])t(e,1.492,0,.124,3.022,2.144,p)}}return n(t,s,.22,.074)},glow:.15,light(){t.uKey.value.set(-.55,.81,.11).normalize(),t.uKeyColor.value.setRGB(1.19,.982,.663),t.uFillUp.value.setRGB(.425,.535,.58),t.uFillDown.value.setRGB(.32,.255,.144),t.uFront.value.setRGB(.36,.33,.234),t.uRimColor.value.setRGB(1.37,1.04,.57),t.uHazeColor.value.setRGB(.088,.151,.174),t.uHazeKey.value.setRGB(.644,.496,.164),t.uHaze.value.set(.013,23,.54),t.uSkyLow.value.set(`#8c9a88`),t.uSkyHigh.value.set(`#112b38`),t.uShadeTint.value.setRGB(.62,.78,.89),t.uLightTint.value.setRGB(1.06,1,.86),t.uGrade.value.set(.844,1.13,.21,1),t.uShadeInk.value.set(.039,.084,.106,.16)}});export{u as createWorld};