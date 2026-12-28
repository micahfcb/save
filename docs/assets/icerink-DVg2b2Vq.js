import{B as e,Dt as s,H as o,Q as r,et as i,pt as a}from"./scene-0nP_afjM.js";import{n,t}from"./arena-C-jo7qYv.js";import{t as c}from"./panorama-D54lWBAq.js";var l=`
      vec3 c=mix(vec3(.084,.244,.385),vec3(.194,.519,.72),noise2d(p*.174));
      float scraped=abs(sin(.28*p.y+.65)*11.+p.x);
      float sheen=sin(p.x*.4+p.y*.15+1.4*noise2d(p*.23));
      c+=vec3(.052,.089,.122)*smoothstep(.42,.89,sheen);
      c+=.064*(1.-smoothstep(.038,.159,scraped));
      float scar=abs(sin(p.x*2.4+sin(p.y*.18+1.7)*14.));
      c+=.041*(1.-smoothstep(.032,.15,scar))*smoothstep(.4,.74,noise2d(p*.48));
      // Inlaid cobalt marks trace the run-up to the wall. The polished
      // entrance stays open on either end of the second block.
      float runway=(1.-smoothstep(8.21,8.52,abs(p.x)))*(1.-smoothstep(1.22,1.28,abs(p.y)));
      c=mix(c,vec3(.027,.115,.31),.42*runway);
      float head=abs(fract((p.x+.28*abs(p.y))*0.55)-.5);
      c=mix(c,vec3(.782,.93,1.),.72*runway*step(.409,head)*step(abs(p.y),.64));
      float line=abs(r-19.453);
      c=mix(c,vec3(.98,.89,.713),1.-smoothstep(.07,.159,line));
      c=mix(c,vec3(.51,.678,.846),smoothstep(21.5,22.2,r+noise2d(p*.48)*.74));
`,u=`
      vec3 c=mix(vec3(.112,.229,.384),vec3(.014,.022,.113),smoothstep(-.14,.36,uv.y));
      float ribbon=uv.y-.044-.062*sin(uv.x*7.+sin(uv.x*3.));
      float curtain=(.49+.32*noise2d(vec2(uv.x*127.,uv.y*3.))+.19*sin(uv.x*43.));
      vec3 polar=mix(vec3(.026,.78,.465),vec3(.35,.12,.75),smoothstep(0.,.18,ribbon));
      c+=polar*curtain*smoothstep(-.019,.009,ribbon)*(1.-smoothstep(.009,.23,ribbon));
      vec2 star=uv*vec2(50.134,53.);
      c+=smoothstep(.942,.967,hash2d(floor(star)))*(1.-smoothstep(.012,.15,length(fract(star)-.5)));
      float peak=-.136+.122*noise2d(vec2(uv.x*8.,.13))+.043*noise2d(vec2(uv.x*27.,1.));
      float frost=1.-smoothstep(.017,.028,peak-uv.y+.021*noise2d(uv*67.));
      c=mix(c,mix(vec3(.072,.146,.293),vec3(.506,.768,.88),frost),1.-smoothstep(peak-.002,peak+.004,uv.y));
`,d=t({name:`Ice Rink`,landscape:()=>c(`Ice Rink`,l,u),furniture:function(e,t){let c=[],l=new o,u=new i(1,1,1,t?8:10),d=new a(1,0),f=new r(1,1,t?5:7);for(let[o,r]of e.solids.entries()){let e=(e,s,r,i,a,n,t,u=0)=>c.push({bone:o,shape:l,at:[e,s,r],size:[i,a,n],color:t,turn:[0,0,u]}),i=(e,s,r,i,a=0,n=0)=>c.push({bone:o,shape:u,at:[a,e,n],size:[s,r,s],color:i}),a=(e,s,r,i,a,n,t,l=0)=>c.push({bone:o,shape:d,at:[e,s,r],size:[i,a,n],color:t,glow:l}),n=`#37667f`,t=`#d6f7ff`,p=`#f9764f`,m=`#304267`;if(r.shape.kind===`round`){for(let e=0;e<8;e++){let r=.7854*e;c.push({shape:new s,bone:o,at:[1.29*Math.sin(r),.823,1.29*Math.cos(r)],size:[.324,.665,.313],turn:[.16,r,0],color:e%2?`#b695ff`:`#66f6dc`,glow:.057})}let e=r.shape.r;i(.216,e,.466,m),i(.55,e*.945,.2,t),i(.825,e,.4,n),i(1.089,e*.979,.191,p),i(1.246,e,.26,m),i(1.398,e*.851,.132,`#66c7ef`),i(1.477,e*.466,.063,t)}else if(r.h>3.4){e(0,.451,0,3.58,.9,.91,n),e(0,.854,0,3.59,.157,.962,t);for(let e=-1;e<=1;e++){let s=e?2.64:3.49;i(1.184,.164,.895,m,e*1.185);for(let r=0;r<3;r++){let i=.851-.131*r,a=1.105+s*(.2+.232*r);c.push({bone:o,shape:f,at:[1.182*e,a,0],size:[i,s*.501,i],color:r?`#248289`:`#196276`}),c.push({bone:o,shape:f,at:[1.182*e,a+s*.066,0],size:[i*.93,s*.425,i*.93],color:t})}}}else{e(0,.643,0,2.78,1.284,1.864,m),e(0,1.259,0,3,.196,2,t);for(let e of[-1,1]){a(.686*e,1.859,0,.647,.66,.67,t),a(e*.68,2.561,0,.47,.457,.482,t),i(2.977,.456,.167,p,e*.68),a(e*.689,3.064,0,.346,.195,.366,p);for(let s of[-1,1])a(e*.68+s*.16,2.633,.435,.061,.063,.073,m);a(e*.682,2.541,.499,.112,.113,.215,`#f8a030`)}}}return n(e,c,.38,.47)},glow:.203,light(){e.uKey.value.set(-.26,.77,-.37).normalize(),e.uKeyColor.value.setRGB(1.142,1.146,1.295),e.uFillUp.value.setRGB(.471,.614,.843),e.uFillDown.value.setRGB(.305,.524,.633),e.uFront.value.setRGB(.56,.46,.5),e.uRimColor.value.setRGB(.493,1.63,1.54),e.uHazeColor.value.setRGB(.223,.394,.593),e.uHazeKey.value.setRGB(.62,.88,.93),e.uHaze.value.set(.014,23,.52),e.uSkyLow.value.set(`#72cddf`),e.uSkyHigh.value.set(`#354999`),e.uShadeTint.value.setRGB(.86,.87,1.14),e.uLightTint.value.setRGB(.98,1,1.06),e.uGrade.value.set(1.08,1.04,.22,1),e.uShadeInk.value.set(.12,.04,.13,0)}});export{d as createWorld};