import{B as e,H as a,Wt as i,et as r}from"./scene-0nP_afjM.js";import{n,t}from"./arena-C-jo7qYv.js";import{t as o}from"./panorama-D54lWBAq.js";var s=`
      // A quiet wax surface beneath the puzzle. Only the rim has permanent cells.
      vec2 grid=p*.388;
      vec2 rep=vec2(1.,1.73205);
      vec2 a=mod(grid,rep)-.5*rep,b=mod(grid+.5*rep,rep)-.5*rep;
      vec2 q=dot(a,a)<dot(b,b)?a:b;
      float edge=max(abs(q.x),dot(abs(q),vec2(.5,.866025)));
      float wax=noise2d(p*.35);
      vec3 c=mix(vec3(.42,.216,.073),vec3(.78,.445,.105),wax*.6);
      vec3 comb=mix(vec3(.29,.074,.028),vec3(.81,.317,.026),hash2d(floor((grid-q)*2.+.1)));
      comb=mix(comb,vec3(.66,.363,.092),smoothstep(.387,.481,edge));
      c=mix(c,comb,.63*smoothstep(13.,16.,r));
      c+=.12*(1.-smoothstep(.036,.21,abs(r-20.86)));
`,c=`
      vec3 c=mix(vec3(.973,.528,.121),vec3(.447,.124,.036),smoothstep(-.17,.35,uv.y));
      vec2 h=uv*vec2(8.91267,8.5);
      vec2 repeatCell=vec2(1.,1.73205);
      vec2 a=mod(h,repeatCell)-.5*repeatCell;
      vec2 b=mod(h+.5*repeatCell,repeatCell)-.5*repeatCell;
      vec2 q=dot(a,a)<dot(b,b)?a:b;
      float edge=max(abs(q.x),dot(abs(q),vec2(.5,.866025)));
      float seed=hash2d(floor((h-q)*2.+.1));
      c*=.55+.37*seed;
      c=mix(c,vec3(.98,.684,.196),smoothstep(.43,.48,edge));
      c+=vec3(.95,.836,.27)*smoothstep(.81,.93,seed)*(1.-smoothstep(.36,.49,edge));
      c+=vec3(.54,.35,.124)*exp(-9.*abs(uv.y-.105));
`,l=t({name:`Honey Hive`,landscape:()=>o(`Honey Hive`,s,c),furniture:function(e,t){let o=[],s=new a,c=new r(1,1,1,t?16:24),l=new i(1,t?9:14,t?6:9);for(let[a,i]of e.solids.entries()){let e=(e,i,r,n,t,c,l,u=0)=>o.push({bone:a,shape:s,at:[e,i,r],size:[n,t,c],color:l,turn:[0,0,u]}),r=(e,i,r,n,t=0,s=0)=>o.push({bone:a,shape:c,at:[t,e,s],size:[i,r,i],color:n}),n=(e,i,r,n,t,s,c,u=0)=>o.push({bone:a,shape:l,at:[e,i,r],size:[n,t,s],color:c,glow:u}),t=`#793229`,u=`#f5a51c`,d=`#ffe070`,f=`#67a049`,p=`#fff0ac`;if(i.shape.kind===`round`){let e=i.shape.r;r(.24,e,.46,t),r(.59,e*.94,.29,f);for(let i=0;i<9;i++){let r=Math.PI*i*2/9;o.push({bone:a,shape:l,at:[.68*e*Math.sin(r),.89,.68*e*Math.cos(r)],size:[.314,.28,e*.46],turn:[0,r,0],color:i%2?p:`#ffffe4`})}n(0,1.08,0,e*.65,.373,e*.65,u);for(let e=-1;e<=1;e++)for(let a=-1;a<=1;a++)n(e*.351,1.434-.064*(e*e+a*a),a*.334,.113,.082,.113,d)}else if(i.h>3.4){e(0,.18,0,3.51,.351,.883,t);for(let i=-2;i<=2;i++){let r=i*.69,o=3.99-.71*((a+i+2)%3),s=i%2?d:u;e(r,o*.5,0,.69,o,.704,s),n(r,o,0,.342,.187,.363,s),n(r,o-.035,.329,.163,.612,.129,p),e(r,o+.115,0,.059,.31,.063,t),n(r,o+.249,0,.125,.128,.127,p,.23),e(r,.74,.352,.69,.4,.025,t)}}else{e(0,.261,0,3,.52,2,f);for(let e of[-1,1]){let a=.732*e;n(a,1.33,0,.752,1.08,.869,`#ad5d2b`),r(2.136,.605,.333,u,a),r(2.336,.669,.154,p,a),n(a,2.49,0,.57,.223,.57,f),n(a,1.37,.83,.419,.539,.099,p),n(a,1.388,.942,.278,.197,.058,u),n(a,1.39,1,.066,.191,.03,t)}}}return n(e,o,.26,.31)},glow:.21,light(){e.uKey.value.set(-.5,.86,-.33).normalize(),e.uKeyColor.value.setRGB(1.31,1.11,.81),e.uFillUp.value.setRGB(.61,.62,.79),e.uFillDown.value.setRGB(.56,.32,.272),e.uFront.value.setRGB(.56,.46,.5),e.uRimColor.value.setRGB(1.22,1,.84),e.uHazeColor.value.setRGB(.68,.4,.135),e.uHazeKey.value.setRGB(.95,.724,.32),e.uHaze.value.set(.014,23,.52),e.uSkyLow.value.set(`#ffd474`),e.uSkyHigh.value.set(`#a25219`),e.uShadeTint.value.setRGB(.86,.87,1.14),e.uLightTint.value.setRGB(.98,1,1.06),e.uGrade.value.set(1.08,1.04,.22,1),e.uShadeInk.value.set(.12,.04,.13,0)}});export{l as createWorld};