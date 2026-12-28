import{B as e,Bt as t,Gt as n,H as r,Jt as i,_t as a,et as o,kt as s,ot as c}from"./scene-0nP_afjM.js";import{n as l,t as u}from"./arena-C-jo7qYv.js";import{t as d}from"./panorama-D54lWBAq.js";var f=`#263f60`,p=`#27364e`,m=`#46788f`,h=`#658493`,g=`#a7c4c8`,_=`#c0d6d7`,v=`#78bac4`,y=`#cd9677`,b=`#a7474d`,x=`#733746`,{sin:S,cos:C,PI:w}=Math,T=`
  float px=max(.016,length(fwidth(p))*.34);
  float grain=noise2d(p*3.2)*.60+.40*noise2d(p*10.2);
  float wash=noise2d(p*.172)*.64+.36*noise2d(p*.52+.38);
  float pool=exp(-pow((p.x+7.9)/12.9,2.)-pow((p.y-4.3)/16.2,2.));
  vec3 c=mix(vec3(.032,.084,.173),vec3(.052,.155,.267),wash*.77+.08);
  c+=vec3(.014,.046,.068)*pool;
  c*=.908+.178*grain;

  vec2 u=abs(fract(p*.5+.50)-.50)*2.;
  vec2 v=abs(fract((p+1.)*.125+.50)-.50)*8.;
  float mild=1. - smoothstep(.021,.055+px*.39,min(u.x,u.y));
  float major=1. - smoothstep(.026,.077+px*.46,min(v.x,v.y));
  float margin=smoothstep(10.4,18.4,r);
  c+=vec3(.026,.055,.067)*mild*(.36+.34*margin);
  c+=vec3(.047,.086,.101)*major*(.36+.39*margin);

  // An enlarged plan of a nut and a section through the thread sit outside the play area.
  vec2 q=p-vec2(-15.6,2.10);
  float a=atan(q.x,q.y);
  float hex=length(q)*cos(mod(a+.5235988,1.0471976)-.5235988);
  float ring=min(abs(length(q)-1.53),abs(length(q)-2.15));
  float nut=min(abs(hex-2.718),ring);
  float left=1. - smoothstep(.022,.067+px*.47,nut);
  float cross=(1. - smoothstep(.016,.047+px*.32,min(abs(q.x),abs(q.y))))*(1. - smoothstep(3.27,3.49,length(q)));
  vec2 d=p-vec2(15.27,1.14);
  float latch=max(abs(d.x)*.73,abs(d.y)*.296);
  float frame=1. - smoothstep(.023,.067+px*.42,abs(latch-1.01));
  float helix=abs(fract((d.x*.31+d.y*.69)+.5)-.5);
  float score=(1. - smoothstep(.015,.052+px*.22,helix))*(1. - smoothstep(.77,.958,latch));
  float dims=(1. - smoothstep(.018,.059+px*.24,min(abs(abs(q.x)-3.77)+max(0.,abs(q.y)-3.3),abs(abs(d.x)-2.05)+max(0.,abs(d.y)-3.9))));
  c+=vec3(.09,.17,.185)*(.90*left+.25*cross+.71*frame+.47*score+.31*dims);

  float border=1. - smoothstep(.027,.086+px*.39,abs(r-21.41));
  c=mix(c,vec3(.205,.364,.450),border*.71);
  float trim=smoothstep(21.73,22.04,r);
  vec3 paint=mix(vec3(.197,.056,.086),vec3(.325,.097,.115),wash);
  float flange=1. - smoothstep(.041,.170+px*.43,abs(r-22.35));
  paint=mix(paint,vec3(.454,.168,.164),flange*.65);
  c=mix(c,paint,trim);
`,E=`
  float a=uv.x,h=uv.y;
  float lamp=exp(-pow(sin((a+.77)*.5)*5.68,2.)-pow((h-.280)*3.97,2.));
  float blue=exp(-pow(sin((a-1.10)*.5)*6.08,2.)-pow((h-.264)*3.61,2.));
  vec3 c=mix(vec3(.183,.265,.361),vec3(.073,.132,.257),smoothstep(.031,.76,h));
  c+=vec3(.188,.162,.104)*lamp+vec3(.077,.132,.210)*blue;
  float rib=floor(a*2.78+.43);
  float pane=max(-.39,min(.39,fract(a*2.78+.43)-.50));
  float grain=noise2d(vec2(a*11.5,h*97.));
  float panel=smoothstep(.394,.481,abs(fract(a*2.78+.43)-.50));
  float ledge=.198+.036*sin(a*2.0-.39)+.048*hash2d(vec2(rib,1.4));
  float below=1. - smoothstep(ledge-.007,ledge+.030,h);
  vec3 painted=mix(vec3(.117,.184,.298),vec3(.258,.348,.443),grain*.56+.18*lamp);
  c=mix(c,painted,below*.82);
  c=mix(c,vec3(.071,.095,.167),panel*below*.88);
  float ruled=(1. - smoothstep(.006,.016,abs(h-ledge+.011)))*.57;
  c=mix(c,vec3(.401,.470,.492),ruled);
  float warm=1. - smoothstep(.017,.030,abs(h-.481-.014*sin(4.0*a)));
  c+=vec3(.292,.161,.087)*warm*lamp*.54;
  float finegrain=noise2d(vec2(a*103.3,h*154.6));
  c*=.944+.108*finegrain+.027*pane;
`,D=u({name:`Tool Box`,landscape:()=>d(`Tool Box`,T,E),furniture:function(e,u){let d=[],T=new r(1,1,1),E=new o(1,1,1,u?12:19),D=new o(1,1,1,6),O=function(e){let n=new t;return n.moveTo(-1.722,.104),n.lineTo(1.727,.104),n.lineTo(1.722,3.918),n.lineTo(1.411,4.235),n.lineTo(-1.372,4.235),n.lineTo(-1.725,3.939),n.closePath(),new c(n,{depth:.669,curveSegments:1,bevelEnabled:!e,bevelSize:.066,bevelThickness:.062,bevelSegments:e?1:2})}(u),k=function(e){let n=new t;n.moveTo(-.216,-.958),n.lineTo(-.2,.321),n.lineTo(-.417,.574),n.lineTo(-.46,.87),n.lineTo(-.253,1.169),n.lineTo(-.163,.993),n.lineTo(-.216,.809),n.lineTo(-.103,.658),n.lineTo(.101,.659),n.lineTo(.223,.807),n.lineTo(.168,.981),n.lineTo(.231,1.161),n.lineTo(.451,.885),n.lineTo(.417,.572),n.lineTo(.192,.322),n.lineTo(.214,-.958),n.quadraticCurveTo(.198,-1.239,0,-1.268),n.quadraticCurveTo(-.195,-1.245,-.216,-.958),n.closePath();let r=new s;return r.absarc(0,-1.032,.115,0,w*2,!0),n.holes.push(r),new c(n,{depth:.051,curveSegments:e?4:6,bevelEnabled:!e,bevelSize:.023,bevelThickness:.019,bevelSegments:e?1:2})}(u),A=function(e){let n=new t;return n.moveTo(-.772,-1.251),n.lineTo(-.885,-1.045),n.lineTo(-.16,-.033),n.lineTo(-.256,.935),n.lineTo(-.079,1.22),n.lineTo(.032,.922),n.lineTo(.045,.403),n.lineTo(.208,.354),n.lineTo(.415,1.193),n.lineTo(.603,1.151),n.lineTo(.71,.935),n.lineTo(.378,.001),n.lineTo(.765,-.988),n.lineTo(.674,-1.249),n.lineTo(.283,-.672),n.lineTo(.082,-.322),n.lineTo(-.492,-1.022),n.closePath(),new c(n,{depth:.054,curveSegments:1,bevelEnabled:!e,bevelSize:.021,bevelThickness:.021,bevelSegments:e?1:2})}(u),j=new n(1,.043,u?3:6,u?12:28),M=new a([[0,.037],[.958,.037],[1,.109],[1,.236],[.915,.325],[.898,1.166],[1,1.295],[1,1.414],[.925,1.464],[.713,1.464],[.656,1.389],[.649,1.24],[0,1.228]].map(([e,t])=>new i(e,t)),u?12:36);for(let[t,n]of e.solids.entries()){let e=(e,n,r,i,a,o=0)=>d.push({shape:e,at:n,size:r,color:i,turn:a,bone:t,glow:o});if(n.shape.kind===`round`){let{r}=n.shape;e(M,[0,0,0],[r,1,r],t%2?m:h),e(E,[0,1.245,0],[r*.628,.036,r*.628],f),e(j,[0,1.468,0],r*.825,g,[-w/2,0,0],.04),e(j,[0,1.27,0],r*.425,t%2?v:y,[-w/2,0,0],.03);let i=u?8:16;for(let t=0;t<i;t++){let n=2*w*t/i,a=S(n),o=C(n);e(T,[r*.904*a,.777,r*.904*o],[.1,.754,.081],t%2?m:g,[0,n,.073])}for(let t of[.03,2.127,4.204])e(D,[r*.507*S(t),1.286,r*.507*C(t)],[.103,.058,.101],g,[0,t,0])}else if(n.look===`wall`){e(O,[0,.039,-.335],1,t%2?f:p),e(T,[0,.209,0],[3.58,.378,.894],p),e(T,[0,.429,0],[3.466,.104,.872],h),e(T,[0,2.304,.364],[2.974,3.302,.109],t%2?m:f);for(let t of[-1,1]){e(T,[t*1.57,2.146,.433],[.069,3.44,.059],g),e(T,[0,2.172+t*1.725,.435],[3.206,.058,.065],g);for(let n of[.636,3.697])e(D,[t*1.405,n,.464],[.076,.038,.075],_,[w/2,0,.13])}let n=t%3==1;if(e(j,[.013,2.454,.424],1.236,h),e(j,[.013,2.446,.428],.959,m),n)e(A,[.058,2.178,.469],1,`#82a8b4`,[0,0,-.302]),e(D,[.097,2.318,.589],[.164,.071,.164],y,[w/2,0,.139]),e(D,[.097,2.318,.641],[.075,.046,.075],p,[w/2,0,.129]);else{let n=t%2?.405:-.389;e(k,[.021,2.275,.476],1.102,g,[0,0,n]),e(T,[.022,2.264,.574],[.103,1.159,.036],_,[0,0,n],.1),e(T,[.138,2.589,.577],[.056,.431,.032],v,[0,0,n])}for(let t=0;t<=8;t+=u?2:1){let n=-1.23+t*.306;e(T,[n,.766,.491],[.028,t%2?.101:.145,.044],v),e(T,[n,3.539,.477],[.025,t%2?.076:.109,.035],h)}e(T,[0,.671,.477],[2.48,.028,.038],h)}else{let{w:t,d:r}=n.shape;e(T,[0,.279,0],[t,.48,r],p),e(T,[0,1.292,0],[t*.956,1.677,r*.96],b),e(T,[0,2.268,0],[t,.267,r],`#cc6a64`),e(T,[0,2.468,0],[t*.948,.222,r*.961],b),e(T,[0,2.607,0],[t*.817,.105,r*.811],x);for(let n of[-r*.486,r*.486]){e(T,[0,1.287,n],[t*.902,1.676,.057],x);for(let r of[.716,1.222,1.727])e(T,[0,r,n*1.023],[t*.886,.383,.075],b),e(T,[0,r+.058,n*1.081],[.694,.077,.083],g),e(T,[0,r+.018,n*1.081],[.571,.027,.084],p);for(let t of[-1.031,1.031])e(T,[t,2.16,n*1.053],[.225,.402,.111],h),e(T,[t,2.083,n*1.1],[.139,.057,.085],g)}for(let t of[-.592,.592])e(T,[t,2.779,-.034],[.117,.331,.231],p,[0,0,t*.214]);e(T,[0,2.946,-.034],[1.275,.131,.252],p),e(T,[0,3.013,-.034],[.889,.051,.188],h)}}return l(e,d,.52,.33)},glow:.14,light(){e.uKey.value.set(-.452,.742,.492).normalize(),e.uKeyColor.value.setRGB(1.19,1.16,1.044),e.uFillUp.value.setRGB(.36,.44,.65),e.uFillDown.value.setRGB(.207,.242,.331),e.uFront.value.setRGB(.34,.38,.434),e.uRimColor.value.setRGB(1.09,1.32,1.51),e.uHazeColor.value.setRGB(.248,.381,.504),e.uHazeKey.value.setRGB(.463,.498,.539),e.uHaze.value.set(.0042,28,.41),e.uSkyLow.value.setRGB(.31,.43,.51),e.uSkyHigh.value.setRGB(.1,.2,.36),e.uShadeTint.value.setRGB(.924,.974,1.071),e.uLightTint.value.setRGB(1.02,1.047,1.057),e.uGrade.value.set(1.081,1.048,.16,1),e.uShadeInk.value.set(.036,.053,.101,.106)}});export{D as createWorld};