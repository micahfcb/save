import{B as e,Bt as t,Gt as n,H as r,J as i,Kt as a,Wt as o,Yt as s,et as c,ot as l}from"./scene-0nP_afjM.js";import{n as u,t as d}from"./arena-C-jo7qYv.js";import{t as f}from"./panorama-D54lWBAq.js";var p=`#211834`,m=`#3b2750`,h=`#6345a0`,g=`#a389b8`,_=`#f85fa4`,v=`#d0eb66`,y=`#eed6e3`,b=`#8e3c76`,x=Math.PI*2,S=(e,t,n,r)=>new a(new i(e.map(e=>new s(...e))),n,t,r),C=()=>{let e=new t;return e.moveTo(-.191,-.57),e.quadraticCurveTo(-.335,-.409,-.234,-.157),e.quadraticCurveTo(-.113,.079,-.107,.198),e.quadraticCurveTo(-.119,.289,-.163,.38),e.quadraticCurveTo(-.212,.52,-.106,.594),e.quadraticCurveTo(0,.675,.126,.586),e.quadraticCurveTo(.226,.499,.163,.365),e.quadraticCurveTo(.104,.251,.11,.195),e.quadraticCurveTo(.121,.058,.238,-.17),e.quadraticCurveTo(.329,-.43,.198,-.566),e.quadraticCurveTo(.006,-.611,-.191,-.57),e.closePath(),e},w=e=>e%2?_:v,T=`
  vec3 c = vec3(.029,.020,.061);
  float px = max(.017, length(fwidth(p))*.33);
  float board = floor(p.x / .540);
  float maple = noise2d(vec2(p.x*11.1,p.y*.31))* .45 + hash2d(vec2(board,.77))*.55;
  float joins = smoothstep(.458,.492+px*.13,abs(fract(p.x/.54+.5)-.5));
  float grain = .5 + .5*sin(p.x*45. + .92*noise2d(p*vec2(7.98,.91)));
  float laneDepth = smoothstep(-19.,-16.,p.y)*(1. - smoothstep(15.,18.,p.y));
  float alley = (1. - smoothstep(8.8,10.6,abs(p.x))) * laneDepth;
  vec3 varnish = mix(vec3(.074,.043,.122),vec3(.141,.070,.162),maple*.55+.24);
  varnish *= (1. - .14*joins) * (.968+.066*grain);
  c = mix(c,varnish,alley);
  float edge = smoothstep(9.8,11.7,abs(p.x));
  float broad = 1. - smoothstep(.04,.087+px*.23,abs(abs(p.x)-10.56));
  float second = 1. - smoothstep(.039,.085+px*.23,abs(abs(p.x)-11.31));
  float green = 1. - smoothstep(.026,.068+px*.25,abs(abs(p.x)-12.09));
  float rose = .65*exp(-9.7*abs(abs(p.x)-10.56))+.54*exp(-8.1*abs(abs(p.x)-11.31));
  c += laneDepth*rose*vec3(.404,.044,.252);
  c = mix(c,vec3(.644,.120,.574),laneDepth*broad*.82);
  c = mix(c,vec3(.477,.103,.665),laneDepth*second*.81);
  c = mix(c,vec3(.470,.670,.081),laneDepth*green*.82);
  float mist = exp(-pow((p.x+.72)/4.7,2.)-pow((p.y+11.8)/6.45,2.));
  float blush = exp(-pow((p.x-5.7)/4.5,2.)-pow((p.y-4.1)/9.2,2.));
  c += vec3(.109,.046,.170)*mist + vec3(.084,.031,.072)*blush;
  float carpet = noise2d(p*14.0);
  float print = .5+.5*sin(p.x*1.5+sin(p.y*.77))*cos(p.y*1.71);
  c *= .90 + .11*carpet + .14*edge*print;
`,E=`
  float a = uv.x, h = uv.y;
  float nap = noise2d(vec2(a*127.,h*167.));
  float puff = noise2d(vec2(a*11.1,h*26.2));
  vec3 c = mix(vec3(.024,.013,.055),vec3(.006,.006,.021),smoothstep(.07,.66,h));
  float glow1 = exp(-pow(sin((a+.77)*.5) * 5.7,2.)-pow((h-.208)*5.6,2.));
  float glow2 = exp(-pow(sin((a-.61)*.5) * 5.4,2.)-pow((h-.137)*6.3,2.));
  c += vec3(.220,.031,.225)*glow1*(.66+.29*puff);
  c += vec3(.090,.051,.250)*glow2*(.65+.28*puff);
  float panel = abs(fract(a*5.3+.5)-.5);
  float pleat = smoothstep(.32,.490,panel)*(1. - smoothstep(.19,.38,h));
  c *= 1. - .31*pleat;

  // Wide-swept bristle strokes follow the fixed neon crescents around the back wall.
  float guide=.092+.044*sin(a*4.2+.5)+.038*sin(a*7.2-.4);
  float arc=abs(h-guide);
  float arc2=abs(h-guide-.040-.012*sin(a*5.1));
  float arc3=abs(h-guide-.067-.012*sin(a*5.1));
  float xfade=.35+.65*smoothstep(-.45,.40,cos(a*3.1+.3));
  c += vec3(.375,.037,.222)*exp(-58.*arc)*xfade*.48;
  c += vec3(.111,.036,.294)*exp(-79.*arc2)*xfade*.57;
  c = mix(c,vec3(.701,.112,.464),(1. - smoothstep(.0013,.0042,arc))*.87*xfade);
  c = mix(c,vec3(.407,.206,.813),(1. - smoothstep(.0011,.0034,arc2))*.83*xfade);
  c = mix(c,vec3(.582,.753,.258),(1. - smoothstep(.0009,.0024,arc3))*.63*xfade);

  // Airbrushed four-point league insignia, with no signage text.
  float drift = cos(a * 3.8 + .27);
  vec2 d = abs(vec2(fract(a * 2.12 + .49)-.5,h-.268-.037*drift));
  float flare = pow(d.x*7.,.70) + pow(d.y*12.2,.70);
  float light = 1. - smoothstep(.43,.52,flare);
  c += vec3(.220,.073,.302)*exp(-3.2*flare);
  c = mix(c,vec3(.830,.534,.713),light*.87);
  c *= .879+.205*nap;
`,D=d({name:`Bowling Alley`,landscape:()=>f(`Bowling Alley`,T,E),furniture:function(e,i){let a=[],s=new r(1,1,1),d=new o(1,i?6:15,i?4:10),f=new c(1,1,1,i?10:22),T=new n(1,.038,i?3:7,i?11:25),E=function(e){let n=new t;return n.moveTo(-1.71,.08),n.quadraticCurveTo(-1.79,.12,-1.74,.343),n.lineTo(-1.65,2.97),n.quadraticCurveTo(-1.64,3.29,-1.22,3.54),n.lineTo(1.1,3.69),n.quadraticCurveTo(1.69,3.61,1.71,3.1),n.lineTo(1.68,.26),n.quadraticCurveTo(1.65,.096,1.43,.08),n.closePath(),new l(n,{depth:.35,bevelEnabled:!e,bevelSize:.075,bevelThickness:.065,bevelSegments:e?1:2,curveSegments:e?2:7})}(i),D=new l(C(),{depth:.067,bevelEnabled:!i,bevelSize:.027,bevelThickness:.022,bevelSegments:1,curveSegments:i?2:7});for(let[t,n]of e.solids.entries()){let e=(e,n,r,i,o,s)=>a.push({shape:e,at:n,size:r,color:i,turn:o,bone:t,glow:s}),r=(t,n,r,a=18)=>{i||e(S(t,n*1.54,i?Math.ceil(a*.66):a,5),[0,0,-.037],1,r,void 0,.08),e(S(t,i?n*1.21:n,i?Math.ceil(a*.52):a,i?3:5),[0,0,0],1,r,void 0,.51)};if(n.shape.kind===`round`){let r=n.shape.r,i=n.h,a=t%2?_:v;e(f,[0,.197,0],[r,.37,r],p),e(f,[0,.429,0],[r*.965,.109,r*.965],g),e(f,[0,.747,0],[r*.92,.579,r*.92],t%2?b:h),e(f,[0,i-.141,0],[r,.226,r],m),e(T,[0,i-.021,0],r*.873,a,[-Math.PI/2,0,0],.35),e(f,[0,i-.022,0],[r*.77,.044,r*.77],t%2?h:p),e(T,[0,i-.008,0],r*.428,g,[-Math.PI/2,0,0],.08);for(let n=0;n<7;n++){let i=x*n/7;e(s,[r*.92*Math.sin(i),.771,r*.92*Math.cos(i)],[.052,.404,.048],w(t),[0,i,-.1],.15)}}else if(n.look===`wall`){if(e(E,[0,.337,-.25],1,p),e(s,[0,.239,-.032],[3.58,.477,.9],m),e(s,[0,.407,.004],[3.37,.149,.88],g),r([[-1.52,.583,.199],[-1.56,1.26,.198],[-1.49,2.91,.198],[-1.17,3.57,.197],[.67,3.79,.195],[1.48,3.42,.196],[1.57,2.57,.198],[1.52,.795,.197]],.034,t%2?_:h,24),r([[-1.21,.906,.21],[-.704,.805,.209],[.471,.811,.21],[1.2,1.032,.209]],.023,g,12),t%3==0)r([[-1.12,1.442,.205],[-.56,1.73,.207],[.094,2.683,.208],[.78,3.16,.209],[1.24,2.869,.21]],.084,_,24),r([[-1.12,1.28,.254],[-.46,1.521,.256],[.197,2.497,.255],[.77,2.823,.253],[1.23,2.614,.252]],.031,v,24),e(D,[.67,2.12,.302],.68,y,[0,0,-.44],.12);else if(t%3==1){for(let[t,n,i]of[[-.71,2.08,.84],[.04,2.35,1.04],[.77,2.03,.77]])e(D,[t,n,.26],i,y,[0,0,-t*.26],.12),r([[t-.114,n+.13,.364],[t,n+.102,.371],[t+.119,n+.125,.359]],.029,_,7);r([[-1.15,1.42,.234],[-.64,1.27,.236],[.35,1.22,.233],[1.23,1.49,.232]],.033,v,14)}else{for(let[t,n]of[[-.55,_],[.55,`#6acbd7`]])e(T,[0,2.23,.335],[.795,1.223,.76],n,[0,0,t],.45);e(d,[0,2.23,.394],[.264,.264,.092],h,void 0,.16),r([[.009,3.088,.41],[.001,2.56,.41],[.002,2.23,.41],[.003,1.41,.41]],.024,v,13),r([[-.676,2.31,.41],[0,2.24,.41],[.708,2.18,.41]],.024,v,10)}}else{let{w:t,d:i}=n.shape;e(s,[0,.291,0],[t,.551,i],p),e(s,[0,.717,0],[t*.96,.392,i*.9],h),e(s,[0,1.13,.02],[t*.9,.489,i*.86],m),e(s,[0,1.46,.03],[t*.95,.188,i*.91],g);for(let[t,n,r,i]of[[-.92,1.72,.09,.324],[-.31,1.8,.085,.373],[.36,1.819,.104,.393],[.95,1.72,.059,.305]])e(d,[t,n,r],i,t<0?b:h);r([[-1.26,.817,i*.47],[-.67,.883,i*.49],[.17,.892,i*.49],[1.27,.835,i*.47]],.037,_,14),r([[-1.2,1.067,i*.423],[0,1.064,i*.439],[1.17,1.08,i*.422]],.024,v,12)}}return u(e,a,.68,.48)},glow:.21,light(){e.uKey.value.set(-.4,.78,.46).normalize(),e.uKeyColor.value.setRGB(1.13,.94,1.12),e.uFillUp.value.setRGB(.37,.34,.59),e.uFillDown.value.setRGB(.18,.13,.28),e.uFront.value.setRGB(.31,.28,.39),e.uRimColor.value.setRGB(1.26,.7,1.37),e.uHazeColor.value.setRGB(.16,.086,.25),e.uHazeKey.value.setRGB(.3,.16,.39),e.uHaze.value.set(.005,30,.47),e.uSkyLow.value.setRGB(.19,.11,.3),e.uSkyHigh.value.setRGB(.07,.05,.14),e.uShadeTint.value.setRGB(.91,.83,1.1),e.uLightTint.value.setRGB(1.06,.98,1.04),e.uGrade.value.set(1.05,1.1,.14,1),e.uShadeInk.value.set(.04,.017,.077,.14)}});export{D as createWorld};