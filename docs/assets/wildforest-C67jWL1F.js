import{B as e,Bt as t,H as n,J as r,Kt as i,W as a,Yt as o,et as s,ot as c,pt as l,st as u}from"./scene-0nP_afjM.js";import{n as d,t as f}from"./arena-C-jo7qYv.js";import{t as p}from"./panorama-D54lWBAq.js";var m=`#365251`,h=`#506965`,g=`#6f8370`,_=`#7f9b67`,v=`#6f905d`,y=`#293f3b`,b=`#9dac75`,x=`#547b60`,{sin:S,cos:C,PI:w}=Math,T=2*w,E=(e,t,n,a)=>new i(new r(e.map(e=>new o(...e))),n,t,a);function D(e,t,n,r,i,o,s){let c=i[0]-r[0],l=i[1]-r[1],d=i[2]-r[2],f=Math.hypot(c,l)||1,p=(e,t,n=0)=>{let i=o*S(w*t)**.79*(.82+.18*S(2.9+t*3.9)),a=(e-.5)*2;return[r[0]+t*c-l*a*i/f,r[1]+t*l+c*a*i/f,r[2]+t*d+.072*S(w*t)*(1-a*a)+n]},m=n?5:10,h=n?2:5,g=new a,_=[],y=[];for(let e=0;e<=m;e++)for(let t=0;t<=h;t++)_.push(...p(t/h,e/m));for(let e=0;e<m;e++)for(let t=0;t<h;t++){let n=e*(h+1)+t,r=n+h+1;y.push(n,r,r+1,n,r+1,n+1)}g.setAttribute(`position`,new u(_,3)),g.setIndex(y),g.computeVertexNormals();for(let e=y.length-1;e>=0;e--)y.push(y[e]);g.setIndex(y),e.push({shape:g,color:s,bone:t}),e.push({shape:E(Array.from({length:7},(e,t)=>p(.5,t/6,.023)),.017,n?6:15,n?3:4),color:`#aabb81`,bone:t});for(let r of n?[.4,.62]:[.27,.43,.6,.74])for(let i of[-1,1])e.push({shape:E([p(.5,r,.031),p(.5+i*.24,r+.065,.019),p(.5+i*.41,r+.101,.021)],.009,n?4:6,3),color:i===-1?b:v,bone:t})}var O=`
  float px=max(.021,length(fwidth(p))*.36);
  vec2 knife=vec2(p.x*.93+p.y*.36,p.y*.93-p.x*.36);
  vec2 bristles=knife*vec2(1.6,9.2);
  float dry=noise2d(bristles);
  float pressure=noise2d(bristles+vec2(.15,.39))-noise2d(bristles-vec2(.08,.51));
  float canvas=noise2d(p*15.9);
  float wash=.53*noise2d(p*.42)+.47*noise2d(p*1.37);
  vec3 c=mix(vec3(.137,.190,.122),vec3(.247,.279,.158),wash*.65+.14);
  c += vec3(.056,.057,.022)*max(0.,pressure)*(1. - smoothstep(.027,.135,px));
  c*=.952+.092*canvas;
  vec2 groundDapple=vec2(.75,.93)*p+vec2(-2.1,4.6);
  float breaks=noise2d(groundDapple*.58+noise2d(groundDapple*.133)*1.42);
  float sun=smoothstep(.45,.74,breaks)*(.512+.35*noise2d(knife*.13));
  sun*=.16+.84*exp(-pow((p.x+3.7)/10.6,2.)-pow((p.y+4.7)/12.1,2.));
  c += vec3(.214,.170,.038)*sun;

  float edge=smoothstep(10.9,15.1,length(p*vec2(.92,1.)));
  float pools=smoothstep(.53,.77,noise2d(knife*vec2(1.3,.49)));
  vec3 leaves=mix(vec3(.101,.220,.170),vec3(.219,.322,.165),wash);
  leaves=mix(leaves,vec3(.105,.221,.231),pools*.64);
  float stroke=smoothstep(.53,.77,dry);
  leaves+=vec3(.146,.132,.042)*stroke*.57;
  c=mix(c,leaves,edge*.73);
  float glimmer=(1. - smoothstep(.028,.084+px*.33,abs(fract(knife.y*2.9 + .27*sin(knife.x*3.8))-.50)));
  c=mix(c,vec3(.438,.492,.269),glimmer*stroke*edge*.22);
`,k=`
  float a=uv.x,h=uv.y;
  vec2 w=vec2(a*.94+h*.33,h*.94-a*.33);
  float stipple=noise2d(w*vec2(51.,183.));
  float brush=noise2d(w*vec2(27.,72.))+ .38*noise2d(w*vec2(44.,126.));
  float knife=noise2d(w*vec2(30.,104.)+vec2(.21,.39))-noise2d(w*vec2(30.,104.)-vec2(.03,.44));
  float veil=noise2d(vec2(a*12.3,h*21.1));
  float clearing=exp(-pow(sin((a+.75)*.5)*4.2,2.)-pow((h-.296)*5.2,2.));
  vec3 c=mix(vec3(.133,.273,.215),vec3(.075,.182,.139),smoothstep(.08,.66,h));
  c+=vec3(.269,.234,.099)*clearing;

  float limit=.142+.052*sin(a*4.9+.94)+.042*cos(a*9.2+.22);
  float mid=.053+.028*cos(a*8.9+.42)+.022*sin(a*13.1);
  float farLayer=1. - smoothstep(-.011,.009,h-limit);
  float midLayer=1. - smoothstep(-.008,.009,h-mid);
  vec3 far=mix(vec3(.133,.310,.264),vec3(.323,.443,.325),veil*.79+.07);
  c=mix(c,far,farLayer*.82);
  vec3 close=mix(vec3(.080,.235,.178),vec3(.205,.342,.211),veil*.62+.07);
  c=mix(c,close,midLayer*.94);

  // Near trunks have irregular cuts and faint reflected light across their wet bark.
  float stalk=a*4.12+.16*sin(h*6.2)-.037*sin(h*17.);
  float id=floor(stalk+.5);
  float dis=abs(fract(stalk+.5)-.5);
  float width=.071+.053*hash2d(vec2(id,.27));
  float t=1. - smoothstep(width*.76,width*1.13,dis);
  float height=.39+.24*hash2d(vec2(id,.94));
  float trunk=t*(1. - smoothstep(height,height+.08,h));
  float arms=abs(fract(stalk+3.59*(h-.205)+.5)-.5);
  trunk=max(trunk,(1. - smoothstep(.051,.070,arms))*smoothstep(.203,.24,h)*(1. - smoothstep(.40,.45,h))*.79);
  float bark=noise2d(vec2(a*86.4+sin(h*31.)*.42,h*8.2));
  vec3 umber=mix(vec3(.058,.113,.106),vec3(.190,.243,.166),bark*.63+.05);
  c=mix(c,umber,trunk*.91);
  float rim=(1. - smoothstep(.005,.017,abs(dis-width*.72)))*trunk;
  c=mix(c,vec3(.327,.377,.202),rim*.39);

  vec2 stroke=vec2(w.x*22.4,w.y*40.7);
  vec2 cell=floor(stroke+.5);
  vec2 paper=fract(stroke+.5)-.5 + vec2(.21*(hash2d(cell+.49)-.5),.24*(hash2d(cell+.90)-.5));
  paper.x+=paper.y*.65;
  float daub=(1. - smoothstep(.19,.38,length(paper*vec2(.64,1.79))))*smoothstep(.51,.90,hash2d(cell+.13));
  float top=.198+.065*sin(a*5.1+.66)+.071*sin(a*8.1);
  float canopy=smoothstep(-.023,.079,h-top);
  vec3 green=mix(vec3(.036,.140,.102),vec3(.145,.286,.162),brush*.67);
  green+=vec3(.185,.193,.039)*daub*(.34+.66*clearing);
  c=mix(c,green,canopy*.81);
  c+=vec3(.104,.115,.048)*max(0.,knife)*(.59+.41*clearing);
  c*=.927+.133*stipple;

  float mist=(1. - smoothstep(.002,.059,abs(h-.070-.025*sin(a*5.0))))*.18;
  c=mix(c,vec3(.381,.509,.411),mist*clearing);
`,A=f({name:`Wild Wood`,landscape:()=>p(`Wild Wood`,O,k),furniture:function(e,r){let i=[],a=new l(1,+!r),o=new l(1,r?0:2),u=new s(.92,1,1,r?11:17),f=new n(1,1,1),p=function(e){let n=new t;return n.moveTo(-1.7,.031),n.lineTo(1.68,.035),n.lineTo(1.73,.746),n.lineTo(1.45,1.321),n.lineTo(1.54,1.85),n.lineTo(1.289,2.375),n.lineTo(1.029,2.691),n.lineTo(.833,3.329),n.lineTo(.282,3.47),n.lineTo(-.21,3.789),n.lineTo(-.841,3.35),n.lineTo(-1.083,2.926),n.lineTo(-1.444,2.65),n.lineTo(-1.495,1.665),n.lineTo(-1.761,.441),n.closePath(),new c(n,{depth:.65,bevelEnabled:!e,bevelSize:.051,bevelThickness:.045,bevelSegments:e?1:2,curveSegments:1})}(r);for(let[t,n]of e.solids.entries()){let e=(e,n,r,a,o)=>i.push({shape:e,at:n,size:r,color:a,turn:o,bone:t}),s=(t,n,i,a=15)=>e(E(t,n,r?Math.ceil(a*.46):a,r?3:4),[0,0,0],1,i);if(n.shape.kind===`round`){let i=n.shape.r,o=n.h;e(u,[0,.65,0],[i,1.27,i],m),e(u,[0,o-.199,0],[i*.967,.365,i*.967],g,[0,t*.33,0]),e(u,[0,o-.063,0],[i*.88,.11,i*.88],_,[0,t*.33,0]);for(let t=0;t<(r?5:10);t++){let n=T*t/(r?5:10),c=i*.73;e(a,[c*S(n),o-.127-t%2*.035,c*C(n)],[.245,.154,.229],t%3?v:b,[.2,t*.61,.15]);let l=i*.896*S(n),u=i*.896*C(n);s([[l,.3,u],[l*.987,.497+.09*S(t),u*.987],[l*.946,.826,u*.946]],.017,t%3?y:x,8)}}else if(n.look===`wall`){e(p,[.013,.091,-.297],1,t%3==0?h:m),e(a,[.14,.433,.061],[1.7,.425,.397],y);for(let[t,n,r,i,o,s]of[[-.97,.692,.212,.688,.385,-.41],[.51,1.223,.28,.746,.209,.2],[.118,2.094,.262,.89,.31,-.42],[-.52,2.811,.217,.708,.244,.13]])e(a,[t,n,r],[i,o,.177],n>1.9?g:h,[.11,0,s]);for(let[n,r,i,a,s,c]of[[-1.24,1.284,.193,.328,.259,.253],[.67,.952,.253,.466,.171,.235],[-.79,2.352,.23,.452,.218,.2],[.358,3.231,.157,.507,.247,.258]])e(o,[n,r,i],[a,s,c],r>2?_:v,[.19,t*.1,.174]);s([[-1.56,.91,.283],[-.98,1.024,.329],[-.644,1.36,.368],[.031,1.61,.349],[.76,1.681,.375],[1.25,1.537,.316]],.023,y,22),s([[-1.34,2.1,.319],[-.89,2.292,.382],[-.65,2.561,.312],[-.099,2.69,.342],[.688,2.84,.299]],.018,b,17);let n=t%2?1:-1;D(i,t,r,[.16*n,1.1,.406],[n*1.53,2.883,.461],.408,x),D(i,t,r,[.02*n,1.101,.389],[-n*1.477,1.944,.457],.337,t%2?_:v),t%3==0?D(i,t,r,[-n*.197,1.923,.411],[n*1.167,4.05,.445],.51,_):D(i,t,r,[.002*n,2.042,.401],[-n*1.1,3.67,.451],.429,v),r||D(i,t,r,[.75*n,.52,.412],[n*1.51,1.273,.371],.221,_)}else{let{w:s,d:c}=n.shape;e(f,[0,.253,0],[s,.503,c],y),e(a,[0,.814,-.095],[s*.49,.7,c*.457],h,[.08,.29,.13]),e(a,[-.19,1.41,-.143],[s*.423,.471,c*.447],g,[.15,-.21,-.098]),e(o,[-.37,1.7,-.204],[s*.308,.337,c*.349],v,[.11,.17,.29]),e(o,[.69,1.62,.004],[.631,.376,.571],_,[.14,-.31,-.25]),e(a,[-.89,.341,.639],[.257,.146,.251],`#a09062`),D(i,t,r,[-.217,1.42,.39],[-1.285,2.331,.436],.334,x),D(i,t,r,[.095,1.491,.41],[1.255,2.63,.246],.355,_),D(i,t,r,[.087,1.491,.44],[.251,2.776,.219],.279,v)}}return d(e,i,.4,.17)},glow:.11,light(){e.uKey.value.set(-.47,.82,.33).normalize(),e.uKeyColor.value.setRGB(1.16,1.1,.8),e.uFillUp.value.setRGB(.39,.52,.58),e.uFillDown.value.setRGB(.23,.33,.25),e.uFront.value.setRGB(.34,.41,.47),e.uRimColor.value.setRGB(.93,1.11,.89),e.uHazeColor.value.setRGB(.36,.55,.48),e.uHazeKey.value.setRGB(.58,.62,.38),e.uHaze.value.set(.007,25,.42),e.uSkyLow.value.setRGB(.44,.62,.5),e.uSkyHigh.value.setRGB(.19,.35,.29),e.uShadeTint.value.setRGB(.91,1.02,1.08),e.uLightTint.value.setRGB(1.05,1.06,.91),e.uGrade.value.set(1.016,1.019,.12,1),e.uShadeInk.value.set(.035,.061,.069,.085)}});export{A as createWorld};