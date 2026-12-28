import{B as e,Bt as t,Gt as n,H as r,J as i,Kt as a,Wt as o,Yt as s,et as c,ot as l}from"./scene-0nP_afjM.js";import{n as u,t as d}from"./arena-C-jo7qYv.js";import{t as f}from"./panorama-D54lWBAq.js";var p=`#374b61`,m=`#475f76`,h=`#758c99`,g=`#b2c0c2`,_=`#64869d`,v=`#9cbdce`,y=`#ae8865`,{sin:b,cos:x,PI:S}=Math,C=2*S,w=(e,t,n,r)=>new a(new i(e.map(e=>new s(...e))),n,t,r),T=`
  float px=max(.016,length(fwidth(p))*.34);
  vec2 sheet=p/vec2(3.75,2.75)+vec2(.22,.17);
  vec2 face=abs(fract(sheet+.5)-.5);
  float seams=smoothstep(.465,.490+px*.18,max(face.x,face.y));
  float id=hash2d(floor(sheet+.5));
  vec3 c=mix(vec3(.177,.240,.320),vec3(.260,.319,.406),id*.45+.29);
  float brushed=noise2d(vec2(p.x*14.1,p.y*.92));
  c*=.954+.085*brushed*(1. - smoothstep(.030,.134,px));
  c=mix(c,vec3(.114,.172,.231),seams*.48);

  // Quiet amber and blue reflections spill onto the station deck.
  float light=exp(-pow((p.x+7.40)/8.0,2.)-pow((p.y+4.10)/10.0,2.));
  float blue=exp(-pow((p.x-8.70)/7.0,2.)-pow((p.y-1.40)/12.0,2.));
  c+= vec3(.111,.067,.019)*light;
  c+= vec3(.014,.061,.102)*blue;
  float rim=smoothstep(11.7,15.4,length(p*vec2(.89,1.0)));
  float wet=smoothstep(.38,.75,noise2d(vec2(p.x*.69,p.y*.37)+.18*sin(p*.79)));
  vec3 spill=mix(vec3(.127,.233,.319),vec3(.180,.302,.385),brushed);
  c=mix(c,spill,rim*wet*.56);
  float r0=length(p);
  float edge=1. - smoothstep(.029,.066+px*.20,abs(r0-21.21));
  float trim=1. - smoothstep(.018,.065+px*.19,abs(r0-21.51));
  c=mix(c,vec3(.285,.393,.428),.70*edge);
  c=mix(c,vec3(.412,.375,.267),.48*trim);
  vec2 button=abs(fract(sheet+.12)-.5);
  float head=(1. - smoothstep(.020,.042+px*.19,length(button-vec2(.340,.329))))*rim;
  c=mix(c,vec3(.430,.483,.502),head*.64);
`,E=`
  float a=uv.x,h=uv.y;
  vec2 hazy=vec2(a*4.2,h*7.7);
  float puff=.55*noise2d(hazy)+.45*noise2d(hazy*2.11+.17);
  vec3 c=mix(vec3(.074,.142,.236),vec3(.041,.059,.143),smoothstep(.08,.63,h));
  float sun=exp(-pow(sin((a+.84)*.5)*6.1,2.)-pow((h-.218)*6.1,2.));
  c+=vec3(.310,.201,.100)*sun;
  float lower=.051+.043*sin(a*4.2+.40)+.027*sin(a*11.3+.11);
  float higher=.195+.055*sin(a*3.21-.4)+.043*sin(a*9.4+1.3);
  float skirt=1. - smoothstep(-.025,.040,h-lower);
  float roll=1. - smoothstep(-.030,.044,h-higher);
  vec3 rain=mix(vec3(.073,.163,.241),vec3(.166,.251,.352),puff);
  vec3 slate=mix(vec3(.058,.108,.198),vec3(.157,.213,.308),puff);
  c=mix(c,slate,roll*.58);
  c=mix(c,rain,skirt*.72);

  // The distant sun sits behind the wet pane, with a blurred halo.
  vec2 orb=vec2((a+.858)*1.10,h-.239);
  float disk=1. - smoothstep(.042,.071,length(orb));
  c=mix(c,vec3(.827,.672,.387),disk*.80);
  float cloud=smoothstep(.48,.71,noise2d(vec2(a*8.7,h*20.9)));
  c=mix(c,vec3(.319,.387,.472),cloud*(.15+.19*sun));

  vec2 rainUV=vec2(a*23.0 + h*7.8,h*34.4);
  vec2 id=floor(rainUV+.5);
  float seed=hash2d(id+vec2(4.1,2.7));
  vec2 d=fract(rainUV+.5)-.5;
  d.x+=.24*(seed-.5);d.y+=.25*(hash2d(id-.4)-.5);
  float drop=(1. - smoothstep(.023,.085,length(d*vec2(1.8,.87))))*smoothstep(.64,.84,seed);
  float streak=(1. - smoothstep(.014,.050+fwidth(rainUV.x)*.16,abs(d.x+.05*d.y)));
  streak*=smoothstep(-.27,-.07,d.y)*(1. - smoothstep(.15,.32,d.y))*smoothstep(.79,.96,seed);
  float refraction=drop*.48+streak*.29;
  c=mix(c,vec3(.494,.599,.688),refraction);

  float trailId=hash2d(vec2(floor(a*8.3+.5),.91));
  float trail=fract(a*8.3+.22*h+.19*trailId+.5)-.5;
  float stream=(1. - smoothstep(.004,.026,abs(trail)))*smoothstep(.62,.91,trailId);
  stream*=smoothstep(.025,.14,h)*(1. - smoothstep(.27,.46,h))*.38;
  c=mix(c,vec3(.39,.49,.57),stream);
  c+=vec3(.032,.040,.051)*noise2d(vec2(a*62.,h*175.));

  // Mullions and gaskets frame the clear panel, with one narrow brushed highlight.
  float pane=abs(fract(a*2.04+.36)-.5);
  float rail= smoothstep(.462,.483,pane);
  float vein=1. - smoothstep(.001,.006,abs(pane-.469));
  c=mix(c,vec3(.045,.090,.140),rail*.91);
  c=mix(c,vec3(.258,.348,.422),vein*.57);
  float sill=1. - smoothstep(.010,.027,abs(h-.049+.010*cos(a*4.4)));
  c=mix(c,vec3(.129,.211,.285),sill*.67);
  float topBar=1. - smoothstep(.006,.017,abs(h-.326));
  c=mix(c,vec3(.075,.132,.196),topBar*.74);
`,D=d({name:`Cloud Works`,landscape:()=>f(`Cloud Works`,T,E),furniture:function(e,i){let a=[],s=function(e){let n=new t;return n.moveTo(-1.55,.048),n.lineTo(1.55,.048),n.quadraticCurveTo(1.697,.061,1.715,.27),n.lineTo(1.638,3.536),n.quadraticCurveTo(1.61,3.758,1.483,3.958),n.lineTo(-1.457,3.949),n.quadraticCurveTo(-1.623,3.935,-1.649,3.759),n.lineTo(-1.724,.298),n.quadraticCurveTo(-1.711,.067,-1.55,.048),n.closePath(),new l(n,{depth:.473,bevelEnabled:!0,bevelSize:.055,bevelThickness:.052,bevelSegments:1,curveSegments:e?4:7})}(i),d=new r(1,1,1),f=new o(1,i?7:13,i?5:9),T=new c(1,1,1,i?14:22),E=new c(.985,1,1,i?14:22),D=new n(1,.029,i?4:6,i?12:24);for(let[t,n]of e.solids.entries()){let e=(e,n,r,i,o,s)=>a.push({shape:e,at:n,size:r,color:i,turn:o,bone:t,glow:s}),r=(t,n,r,a=17)=>{e(w(t,n,i?Math.ceil(a*.6):a,i?4:7),[0,0,0],1,r)};if(n.shape.kind===`round`){let t=n.shape.r,r=n.h;e(E,[0,.18,0],[t,.338,t],p),e(T,[0,.401,0],[t*.952,.153,t*.95],g),e(T,[0,.776,0],[t*.874,.6,t*.872],_),e(T,[0,r-.186,0],[t*.957,.227,t*.956],h),e(D,[0,r-.066,0],t*.891,g,[-S/2,0,0]),e(T,[0,r-.026,0],[t*.855,.038,t*.858],v),e(D,[0,r+.004,0],t*.405,m,[-S/2,0,0]);for(let n=0;n<7;n++){let r=C*n/7;e(d,[t*.877*b(r),.775,t*.875*x(r)],[.099,.44,.041],n%2?p:g,[0,r,0])}}else if(n.look===`wall`){e(s,[0,.133,-.349],1,h),e(d,[0,.281,-.022],[3.59,.533,.871],m),e(d,[0,.495,.002],[3.53,.128,.856],g),r([[-1.53,.69,.245],[-1.56,1.37,.245],[-1.52,3.39,.232],[-1.35,3.84,.214],[0,3.89,.219],[1.29,3.86,.212],[1.54,3.46,.226],[1.55,1.51,.237],[1.52,.67,.252]],.029,g,28);for(let t of[-1.217,1.217])for(let n of[.82,3.51])e(f,[t,n,.242],[.057,.057,.026],y);if(t%3!=2){let n=t%2?.18:-.16,i=2.635;e(T,[n,i,.295],[.938,.064,.939],p,[S/2,0,0]),e(T,[n,i,.336],[.829,.037,.83],`#91aebe`,[S/2,0,0]),e(D,[n,i,.367],.845,g);for(let t=0;t<13;t++){let r=-2.48+.403*t,a=.705*b(r),o=.705*x(r);e(d,[n+a,i+o,.365],[.034,t%4==0?.14:.09,.027],t%4?p:y,[0,0,-r])}r([[n-.126,2.416,.386],[n+.006,2.6479999999999997,.397],[n+.223,3.1359999999999997,.397]],.036,y,10),e(f,[n+.012,2.642,.407],[.086,.081,.037],p),e(d,[0,1.156,.237],[2.668,.299,.085],m);for(let t=0;t<7;t++)e(d,[-1.072+t*.358,1.158,.285],[.118,.167,.028],t%3==0?v:_);r([[-1.29,.626,.271],[-1.327,1.29,.27],[-1.335,1.674,.278],[-.95,1.892,.267]],.081,y),r([[1.29,.647,.275],[1.293,1.16,.271],[1.17,1.346,.275],[.886,1.356,.272]],.059,g)}else{e(d,[0,2.48,.254],[2.63,2.136,.086],p),e(d,[0,2.48,.305],[2.459,1.965,.018],_);for(let t of[-.162,.163])e(d,[t,2.481,.325],[.034,2.014,.028],g);e(d,[0,2.349,.326],[2.449,.052,.035],g);for(let e=0;e<12;e++){let t=-1.08+e%6*.41,n=1.87+Math.floor(e/6)*.94+.109*b(e*7.35),i=e%2?.074:.11;r([[t+.05,n-.089,.325],[t,n+.013,.329],[t-i*.83,n+.2,.327]],.017,e%3?v:g,6)}r([[-1.304,.625,.221],[-1.313,1.141,.242],[-1.136,1.389,.243],[.116,1.403,.244],[.759,1.402,.243],[1.277,1.595,.246]],.085,y,19)}}else{let{w:t,d:i}=n.shape;e(d,[0,.29,0],[t,.559,i],p),e(d,[0,.781,-.026],[t*.925,.431,i*.909],_),e(d,[0,1.103,-.031],[t*.921,.191,i*.907],h),e(d,[0,1.222,-.025],[t*.939,.099,i*.93],g);for(let t=0;t<7;t++)e(d,[-1.087+t*.359,.847,i*.427],[.202,.093,.043],p);for(let[t,n,r,i]of[[-.682,1.52,-.046,.4],[-.201,1.682,-.145,.501],[.423,1.672,-.009,.499],[.852,1.497,.072,.34]])e(f,[t,n,r],[i,i*.7,i*.78],`#c6d3db`,[.136,t*.19,.34]);r([[-1.209,.648,i*.466],[-1.211,.716,i*.466],[.053,.721,i*.464],[1.244,.718,i*.452]],.037,y,14);for(let t of[-.67,.672])e(T,[t,1.46,-.568],[.128,.421,.129],m)}}return u(e,a,.53,.33)},glow:.14,light(){e.uKey.value.set(-.57,.7,.45).normalize(),e.uKeyColor.value.setRGB(1.22,1.1,.89),e.uFillUp.value.setRGB(.38,.47,.66),e.uFillDown.value.setRGB(.26,.29,.4),e.uFront.value.setRGB(.38,.42,.52),e.uRimColor.value.setRGB(1.1,1.16,1.35),e.uHazeColor.value.setRGB(.33,.45,.6),e.uHazeKey.value.setRGB(.62,.57,.51),e.uHaze.value.set(.0045,28,.4),e.uSkyLow.value.setRGB(.3,.44,.57),e.uSkyHigh.value.setRGB(.13,.19,.34),e.uShadeTint.value.setRGB(.89,.97,1.1),e.uLightTint.value.setRGB(1.07,1.03,.93),e.uGrade.value.set(1.024,1.032,.14,1),e.uShadeInk.value.set(.032,.05,.091,.087)}});export{D as createWorld};