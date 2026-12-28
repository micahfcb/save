import{B as e,Bt as t,Dt as n,Gt as r,H as i,J as a,Kt as o,W as s,Wt as c,Yt as l,et as u,ot as d,st as f}from"./scene-0nP_afjM.js";import{n as p,t as m}from"./arena-C-jo7qYv.js";import{t as h}from"./panorama-D54lWBAq.js";var g=`#6d3855`,_=`#9f4261`,v=`#db8790`,y=`#e1a283`,b=`#f0c9a3`,x=`#533148`,S=`#d19169`,{sin:C,cos:w,PI:T}=Math,E=T*2,D=(e,t,n,r)=>new o(new a(e.map(e=>new l(...e))),n,t,r),O=`
  float px=max(.017,length(fwidth(p))*.32);
  vec2 weave=vec2(p.x*.866-p.y*.5,p.x*.5+p.y*.866);
  float fog=noise2d(weave*.31)*.60+noise2d(weave*.94)*.40;
  vec3 c=mix(vec3(.111,.051,.111),vec3(.181,.087,.153),fog*.67+.08);
  float warm=exp(-pow((p.x+6.3)/8.9,2.)-pow((p.y+6.5)/11.7,2.));
  c+=vec3(.135,.050,.030)*warm;
  float reflected=exp(-pow((p.x-7.1)/5.2,2.)-pow((p.y-1.7)/10.3,2.));
  c+=vec3(.075,.033,.092)*reflected;
  float stipple=noise2d(p*8.4);
  c*=.951+.106*stipple*(1. - smoothstep(.026,.114,px));

  // Keep the broad playing disk quiet. Candy facets and chips collect at the perimeter.
  float edge=smoothstep(10.9,14.8,length(p*vec2(.97,1.02)));
  vec2 q=weave*vec2(.371,.423);
  vec2 tile=fract(q+.5)-.5;
  vec2 id=floor(q+.5);
  float a=smoothstep(-.045,.045+px*.12,tile.x+tile.y*.85);
  float join=1. - smoothstep(.014,.042+px*.18,abs(tile.y-.30*tile.x));
  float b=hash2d(id);
  vec3 shard=mix(vec3(.175,.066,.166),vec3(.390,.104,.197),b*.64+a*.32);
  shard=mix(shard,vec3(.467,.208,.236),join*.29);
  c=mix(c,shard,edge*.77);
  float lip=1. - smoothstep(.029,.082+px*.33,abs(length(p)-21.41));
  c=mix(c,vec3(.473,.244,.257),.54*lip);
`,k=`
  float a=uv.x,h=uv.y;
  vec2 faint=vec2(a*7.3,h*14.8);
  float fog=noise2d(faint)*.67+.33*noise2d(faint*2.31+.24);
  vec3 c=mix(vec3(.303,.083,.198),vec3(.189,.069,.187),smoothstep(.12,.67,h));
  float lamp=exp(-pow(sin((a+.96)*.5)*6.5,2.)-pow((h-.260)*5.0,2.));
  float lamp2=exp(-pow(sin((a-.58)*.5)*6.8,2.)-pow((h-.16)*5.9,2.));
  c+=vec3(.376,.189,.078)*lamp + vec3(.174,.071,.177)*lamp2;

  // A row of gently beveled confection panes lets the backlight through.
  float u=a+.043*sin(h*13.);
  float rib=abs(fract(u*3.34+.32)-.5);
  float frame=smoothstep(.458,.491,rib);
  float tint=hash2d(vec2(floor(u*3.34+.32),.65));
  vec3 pink=mix(vec3(.303,.067,.161),vec3(.501,.161,.234),tint*.71);
  float top=.334+.044*sin(a*7.55+.49);
  float pane=1. - smoothstep(top,top+.034,h);
  c=mix(c,pink,pane*.39);
  c=mix(c,vec3(.183,.055,.171),frame*pane*.83);
  float bevel=(1. - smoothstep(.004,.018,abs(rib-.453)))*pane;
  c=mix(c,vec3(.556,.241,.217),.47*bevel);
  float horizontal=1. - smoothstep(.004,.018,abs(h-top+.012));
  c=mix(c,vec3(.521,.219,.212),horizontal*.51);
  float crest=.062+.045*cos(a*7.1+.51)+.034*sin(a*11.2-.41);
  float low=1. - smoothstep(-.014,.020,h-crest);
  c=mix(c,vec3(.266,.068,.155)*(.91+.11*fog),low*.61);

  // This light catches bent glass edges. The broad streaks remain off the playing field.
  vec2 glint=vec2(fract(a*9.9+h*5.8+.71)-.5,fract(h*5.9+.22)-.5);
  float line=(1. - smoothstep(.015,.067,abs(glint.x)))*(1. - smoothstep(.091,.334,abs(glint.y)));
  c+=vec3(.180,.082,.079)*line*(.23+.60*lamp);
  float filmGrain=noise2d(vec2(a*132.,h*162.));
  c*=.944+.096*filmGrain;
`,A=m({name:`Lollipop Lane`,landscape:()=>h(`Lollipop Lane`,O,k),furniture:function(e,a){let o=[],l=function(e){let n=new t;return n.moveTo(-1.67,.022),n.lineTo(1.618,.024),n.lineTo(1.723,.224),n.lineTo(1.665,3.018),n.lineTo(1.409,3.527),n.lineTo(.843,3.76),n.lineTo(-.738,3.758),n.lineTo(-1.427,3.451),n.lineTo(-1.697,2.867),n.lineTo(-1.729,.21),n.closePath(),new d(n,{depth:.547,bevelEnabled:!0,bevelSize:.055,bevelThickness:.052,bevelSegments:e?1:2,curveSegments:1})}(a),m=function(){let e=new s;e.setAttribute(`position`,new f([-.312,-.5,0,.313,-.5,0,.446,-.064,0,.295,.334,0,-.065,.5,0,-.412,.199,0,-.088,.063,.24,.185,-.159,.075,-.092,.03,-.101],3)),e.setIndex([0,1,7,1,2,7,2,3,7,3,4,6,3,6,7,4,5,6,5,0,6,0,7,6,0,8,1,1,8,2,2,8,3,3,8,4,4,8,5,5,8,0]);let t=e.toNonIndexed();return t.computeVertexNormals(),t}(),h=new i(1,1,1),O=new n(1,0),k=new u(1,1,1,a?12:22),A=new r(1,.025,a?5:6,a?14:23),j=new c(1,a?9:14,a?6:9);for(let[t,n]of e.solids.entries()){let e=(e,n,r,i,a,s)=>o.push({shape:e,at:n,size:r,color:i,turn:a,bone:t,glow:s}),i=(t,n,r,i=17,o=.03)=>{e(D(t,n,a?Math.ceil(i*.64):i,5),[0,0,0],1,r,void 0,o)};if(n.shape.kind===`round`){let r=n.shape.r,i=n.h;e(k,[0,.214,0],[r,.411,r],x),e(k,[0,.47,0],[r*.969,.148,r*.969],b),e(k,[0,.806,0],[r*.908,.556,r*.908],t%2?_:`#bd5271`),e(k,[0,i-.129,0],[r,.243,r],v),e(A,[0,i-.018,0],r*.885,b,[-T/2,0,0],.15),e(k,[0,i-.023,0],[r*.782,.037,r*.782],t%2?S:v);for(let t=0;t<(a?8:13);t++){let n=E*t/(a?8:13);e(h,[r*.913*C(n),.804,r*.913*w(n)],[.073,.389,.039],t%2?v:b,[0,n,-.22])}}else if(n.look===`wall`){if(e(l,[0,.289,-.345],1,t%2?g:x),e(h,[0,.198,.01],[3.57,.373,.86],x),e(h,[0,.425,.024],[3.51,.144,.844],v),i([[-1.493,.637,.255],[-1.561,2.9,.224],[-1.293,3.59,.231],[-.668,3.84,.219],[.829,3.83,.224],[1.439,3.52,.23],[1.527,2.89,.237],[1.503,.658,.257]],.03,b,28),t%3!=1)for(let[t,n,r,a,o,s]of[[-.896,2.118,.245,.935,2.59,.124],[.053,2.343,.237,1.35,2.78,-.107],[.961,2.11,.245,.959,2.44,-.121]])e(m,[t,n,r],[a,o,.637],t<-.5?_:t>.5?S:v,[.033,.043,s],.05),i([[t-a*.22,n-o*.33,r+.036],[t-a*.09,n-.07,r+.157],[t-a*.13,n+o*.355,r+.066]],.015,t>.5?b:y,12,.11);else{e(new r(.9,.048,a?5:7,a?18:30),[.033,2.488,.291],1,y,void 0,.11),e(k,[.033,2.48,.265],[.798,.085,.796],_,[T/2,0,0]),e(m,[.041,2.485,.353],[1.26,1.5,.643],v,[.045,-.092,.43],.15);for(let e of[-1,1])i([[e*1.14,1.177,.264],[e*.46,1.195,.294],[e*.3,1.573,.307]],.033,e>0?S:y,13,.08)}for(let[t,n]of[[-1.282,.798],[-1.265,3.474],[1.294,.799],[1.271,3.492]])e(O,[t,n,.29],[.071,.071,.033],b,[0,0,.22],.06)}else{let{w:t,d:r}=n.shape;e(h,[0,.237,0],[t,.45,r],x),e(h,[0,.719,-.009],[t*.943,.508,r*.874],g),e(h,[0,.968,-.071],[t*.917,.155,r*.913],b);for(let[t,[n,r,i,a,o]]of[[-.884,1.327,.151,.381,.586],[-.505,1.351,-.182,.42,.669],[0,1.455,.008,.429,.908],[.497,1.33,-.06,.405,.671],[.92,1.27,.04,.397,.534]].entries())e(m,[n,r,i],[a,o,.771],t%3==0?S:t%3==1?v:`#a33a59`,[.5,t*.33,.21*C(t*2.6)],.08);i([[-1.24,.633,r*.469],[-.72,.644,r*.478],[.326,.661,r*.475],[1.25,.631,r*.473]],.025,v,14,.07);for(let t of[-1.14,1.14])e(j,[t,.842,r*.44],[.084,.086,.038],`#91a998`)}}return p(e,o,.55,.46)},glow:.18,light(){e.uKey.value.set(-.46,.74,.49).normalize(),e.uKeyColor.value.setRGB(1.22,1.02,.86),e.uFillUp.value.setRGB(.44,.35,.53),e.uFillDown.value.setRGB(.29,.2,.28),e.uFront.value.setRGB(.38,.35,.4),e.uRimColor.value.setRGB(1.35,.88,1.08),e.uHazeColor.value.setRGB(.31,.18,.3),e.uHazeKey.value.setRGB(.56,.37,.32),e.uHaze.value.set(.005,29,.39),e.uSkyLow.value.setRGB(.45,.25,.32),e.uSkyHigh.value.setRGB(.22,.13,.2),e.uShadeTint.value.setRGB(.95,.873,1.06),e.uLightTint.value.setRGB(1.1,1.01,.94),e.uGrade.value.set(1.034,1.058,.13,1),e.uShadeInk.value.set(.083,.034,.075,.11)}});export{A as createWorld};