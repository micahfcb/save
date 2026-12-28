import{B as e,Bt as t,H as n,J as r,Jt as i,Kt as a,Wt as o,Yt as s,_t as c,et as l,ot as u}from"./scene-0nP_afjM.js";import{n as d,t as f}from"./arena-C-jo7qYv.js";import{t as p}from"./panorama-D54lWBAq.js";var m=`#4c252c`,h=`#613628`,g=`#8e4f37`,_=`#a85c40`,v=`#c5875e`,y=`#d3a064`,b=`#eac491`,x=`#94505e`,{sin:S,cos:C,PI:w}=Math,T=(e,t,n,i)=>new a(new r(e.map(e=>new s(...e))),n,t,i),E=`
  float px=max(.014,length(fwidth(p))*.34);
  float mixBake=noise2d(vec2(.30,.13)*p)*.55+noise2d(p*.761)*.45;
  float crumbs=noise2d(vec2(12.1,10.7)*p);
  float detail=1. - smoothstep(.018,.105,px);
  float powder=noise2d(vec2(p.x*2.1,p.y*1.66));
  vec3 biscuit=mix(vec3(.185,.087,.051),vec3(.354,.190,.097),mixBake*.83+.14);
  biscuit*=.923+.155*crumbs*detail;
  float sun=exp(-pow((p.x+9.9)/12.2,2.)-pow((p.y+4.0)/13.2,2.));
  biscuit+=vec3(.092,.055,.025)*sun;

  vec2 limits=vec2(abs(p.x)-4.85,max(-10.60-p.y,p.y-10.20));
  float edge=max(limits.x,limits.y);
  float entry=smoothstep(-.14,.115,edge);
  float scallop=.216+.112*cos(p.y*1.28)+.063*sin(p.y*2.62);
  float side=smoothstep(3.70,6.40,abs(p.x));
  float glaze=1. - smoothstep(.16+scallop,1.72+scallop,edge);
  vec3 caramel=mix(vec3(.355,.169,.087),vec3(.287,.119,.071),powder);
  biscuit=mix(biscuit,caramel,glaze*.64);
  float tint=(1. - smoothstep(.046,.178+px*.31,abs(edge-.205-scallop)))*.72;
  biscuit=mix(biscuit,vec3(.504,.274,.132),tint);
  float toasted=(1. - smoothstep(.084,.293,abs(edge-.907-scallop)))*.26;
  biscuit=mix(biscuit,vec3(.422,.205,.092),toasted);

  // Faint pour marks stay below the playable water surface.
  float syrup=noise2d(vec2(p.x*1.55+.154*sin(.832*p.y),p.y*.27));
  float seam=1. - smoothstep(.017,.077+px*.19,abs(fract(p.x*.87+sin(p.y*.513)*.143)-.50));
  vec3 bed=mix(vec3(.074,.025,.024),vec3(.164,.057,.031),syrup*.78);
  float pour=smoothstep(.57,.82,noise2d(vec2(p.x*1.95-.16*sin(p.y*.49),p.y*.367)));
  bed+=seam*vec3(.045,.022,.011)*syrup + pour*vec3(.054,.021,.009);
  vec3 c=mix(bed,biscuit,entry);
  float fondant=smoothstep(14.2,19.7,r)*side;
  float scored=1. - smoothstep(.025,.078+px*.18,abs(fract((p.x+p.y)*.41+.074*sin(p.y*.63))-.50));
  c=mix(c,vec3(.256,.093,.080)+vec3(.148,.086,.046)*powder,fondant*.69);
  c+=vec3(.088,.048,.018)*fondant*scored*.52;
  float dust=smoothstep(.63,.90,powder)*fondant*(.69+.31*crumbs);
  c=mix(c,vec3(.599,.357,.227),dust*.47);
  float liner=1. - smoothstep(.047,.197+px*.22,abs(r-21.83+.073*sin(p.x*.81)));
  c=mix(c,vec3(.395,.186,.109),liner*.72);
`,D=`
  float a=uv.x,h=uv.y;
  vec3 c=mix(vec3(.384,.155,.133),vec3(.199,.067,.104),smoothstep(.04,.83,h));
  float lamp=exp(-pow(sin((a+.91)*.5)*6.7,2.)-pow((h-.30)*4.4,2.));
  c+=vec3(.367,.193,.090)*lamp;
  float second=exp(-pow(sin((a-.86)*.5)*5.2,2.)-pow((h-.34)*3.5,2.));
  c+=vec3(.171,.052,.064)*second;

  // Poured sugar has a soft granular edge against the velvet background.
  float tex=noise2d(vec2(a*13.1,h*51.3));
  float cloud=.221+.035*cos(a*3.0+.18)+.030*cos(a*7.5-.49)+.023*sin(a*11.7);
  float lower=.132+.043*cos(a*4.0-.76)+.026*sin(a*9.0+.47)+.012*cos(a*15.1);
  float dark=.052+.023*sin(a*7.1-.43)+.012*cos(a*11.0-.19)+.012*sin(a*16.4);
  vec3 sugar=mix(vec3(.394,.190,.145),vec3(.667,.340,.189),tex*.6+.19*lamp);
  vec3 crust=mix(vec3(.265,.100,.104),vec3(.434,.198,.129),tex*.55+.20*lamp);
  vec3 ganache=mix(vec3(.169,.067,.077),vec3(.346,.119,.081),tex*.48+.24*second);
  c=mix(c,sugar,1. - smoothstep(cloud-.012,cloud+.022,h));
  c=mix(c,crust,1. - smoothstep(lower-.011,lower+.015,h));
  c=mix(c,ganache,1. - smoothstep(dark-.006,dark+.011,h));
  float cream=1. - smoothstep(.0015,.0075,abs(h-cloud+.013));
  c=mix(c,vec3(.757,.474,.282),cream*.33);
  float shimmer=noise2d(vec2(a*141.0,h*124.1));
  c*=.949+.092*shimmer;
`,O=f({name:`Chocolate River`,landscape:()=>p(`Chocolate River`,E,D),furniture:function(e,r){let a=[],s=new n(1,1,1),f=new l(1,1,1,r?8:18),p=function(e){let n=new t;return n.moveTo(-1.74,.135),n.lineTo(-1.729,3.42),n.quadraticCurveTo(-1.697,3.87,-1.275,4.036),n.quadraticCurveTo(-.932,4.126,-.703,4.2),n.quadraticCurveTo(0,4.505,.701,4.196),n.quadraticCurveTo(1.238,4.053,1.509,3.929),n.quadraticCurveTo(1.727,3.771,1.731,3.419),n.lineTo(1.741,.135),n.closePath(),new u(n,{depth:.694,curveSegments:e?2:6,bevelEnabled:!e,bevelSize:.053,bevelThickness:.054,bevelSegments:e?1:2})}(r),E=function(e){let n=new t;return n.moveTo(-.029,-.72),n.quadraticCurveTo(-.256,-.33,-.327,.053),n.quadraticCurveTo(-.283,.633,0,.747),n.quadraticCurveTo(.287,.635,.331,.054),n.quadraticCurveTo(.282,-.355,.03,-.72),n.closePath(),new u(n,{depth:.084,curveSegments:e?2:6,bevelEnabled:!e,bevelSize:.034,bevelThickness:.034,bevelSegments:e?1:2})}(r),D=new o(1,r?6:12,r?3:7),O=new c([[0,.054],[.95,.054],[1,.137],[.979,.388],[.873,1.214],[.821,1.33],[.743,1.37],[0,1.37]].map(([e,t])=>new i(e,t)),r?11:25);for(let[t,n]of e.solids.entries()){let e=(e,n,r,i,o,s=0)=>a.push({shape:e,at:n,size:r,color:i,turn:o,bone:t,glow:s}),i=(t,n,i,a=15,o=0)=>e(T(t,n,r?Math.ceil(a*.48):a,r?3:5),[0,0,0],1,i,void 0,o);if(n.shape.kind===`round`){let a=n.shape.r,o=n.h;e(f,[0,.12,0],[a,.237,a],m),e(O,[0,.02,0],[a,1,a],t%2?g:_),e(f,[0,o-.132,0],[a*.774,.221,a*.774],t%2?x:v),e(f,[0,o-.035,0],[a*.657,.062,a*.657],b);let s=r?10:16;for(let e=0;e<s;e++){let t=e*w*2/s,n=S(t),r=C(t),a=e%3*.026;i([[1.238*n,.234,1.238*r],[1.226*n,.665,1.226*r],[1.143*n,1.174+a,1.143*r]],.032,e%2?g:y,8)}for(let t of[0,w*.67,w*1.35])e(D,[.317*S(t),o+.019,.318*C(t)],[.049,.048,.054],x)}else if(n.look===`wall`){if(e(p,[0,-.006,-.346],1,t%2?h:m),e(s,[0,.148,0],[3.58,.281,.884],m),e(s,[0,.374,0],[3.455,.151,.848],g),e(s,[0,.471,0],[3.42,.042,.831],y),i([[-1.48,.606,.416],[-1.534,3.43,.418],[-1.399,3.729,.419],[-.548,4.006,.414],[.526,4.008,.413],[1.412,3.745,.419],[1.536,3.416,.418],[1.487,.602,.412]],.039,t%2?v:_,26),t%3==1){i([[-.603,.882,.431],[-.379,1.349,.46],[-.147,1.927,.462],[.085,2.491,.459],[.143,2.777,.462]],.063,y,20),e(D,[.314,3.109,.453],[.401,.627,.147],y,[.055,.033,-.352]),e(D,[.347,3.145,.555],[.313,.482,.051],v,[.055,.033,-.352]),i([[.178,2.984,.588],[.194,3.21,.601],[.307,3.392,.579]],.027,b,12,.04);for(let t of[-.718,.849])e(E,[t,1.937,.4],[.637,.637,.791],x,[0,0,t<0?.52:-.47])}else{for(let[n,[r,a,o]]of[[-.692,2.301,.576],[0,2.526,.004],[.69,2.302,-.567]].entries()){let s=n===1?1.197:.997;e(E,[r,a,.411],[s,s,.994],n===1?v:t%2?_:x,[0,0,o]),i([[r-.105*S(o),a-.414,.518],[r+.066*S(o),a+.03,.536],[r-.365*S(o),a+.483,.511]],.021,n===1?b:y,12)}i([[-1.08,1.379,.413],[-.667,1.295,.419],[-.242,1.437,.42],[0,1.793,.421],[.25,1.435,.42],[.668,1.296,.419],[1.078,1.379,.415]],.041,g,19)}for(let[t,n]of[[-1.261,.814],[1.261,.814],[-1.198,3.559],[1.198,3.559]])e(D,[t,n,.422],[.055,.057,.039],y)}else{let{w:r,d:i}=n.shape;e(s,[0,.216,0],[r,.423,i],m),e(s,[0,.561,0],[r*.934,.286,i*.973],g),e(s,[0,.762,0],[r*.962,.143,i*.964],b),e(s,[0,.961,0],[r*.903,.253,i*.929],_),e(f,[0,1.259,-.033],[1.313,.327,.849],x),e(O,[0,1.373,-.035],[1.242,1,.798],t%2?h:g),e(f,[0,2.719,-.033],[.831,.113,.538],v),e(f,[0,2.794,-.041],[.669,.059,.457],x);for(let[t,n]of[-.879,-.455,0,.451,.892].entries())e(D,[n,1.584+.069*C(t*1.3),i*.382],[.195,.249,.115],t%2?`#e8af6c`:`#c48381`,[.15,0,-.213+.102*t]);for(let t of[0,2.16,4.39])e(D,[.398*S(t),2.887,.268*C(t)],[.142,.131,.101],y,[0,t,.37])}}return d(e,a,.58,.42)},glow:.16,light(){e.uKey.value.set(-.44,.76,.47).normalize(),e.uKeyColor.value.setRGB(1.23,1.045,.83),e.uFillUp.value.setRGB(.43,.38,.52),e.uFillDown.value.setRGB(.28,.218,.227),e.uFront.value.setRGB(.39,.33,.32),e.uRimColor.value.setRGB(1.47,.99,.68),e.uHazeColor.value.setRGB(.43,.29,.31),e.uHazeKey.value.setRGB(.63,.384,.271),e.uHaze.value.set(.0051,26,.42),e.uSkyLow.value.setRGB(.52,.25,.19),e.uSkyHigh.value.setRGB(.252,.102,.141),e.uShadeTint.value.setRGB(1.018,.94,1.053),e.uLightTint.value.setRGB(1.073,1.028,.943),e.uGrade.value.set(1.057,1.05,.18,1),e.uShadeInk.value.set(.066,.024,.042,.104)}});export{O as createWorld};