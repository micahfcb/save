import{At as e,B as t,Gt as n,H as r,et as i}from"./scene-0nP_afjM.js";import{n as a,t as o}from"./arena-C-jo7qYv.js";import{t as s}from"./panorama-D54lWBAq.js";var c=`#273f54`,l=`#4f7490`,u=`#779697`,d=`#a8b5a5`,f=`#344c53`,p=`#d49a57`,m=`#ffc47c`,h=`#e6ca90`,g=`#c76161`,_=[Math.PI/2,0,0];function v(e,t,r,i,a,o,s,g){let v=s*.5;t([0,o/2,0],[a,o,s],c),t([0,.114,v],[a,.217,.064],f),t([0,o-.164,v],[a,.249,.119],l),t([0,o-.235,v+.065],[a*.905,.036,.082],p),t([0,o-.349,v+.074],[a*.68,.03,.044],m,[0,0,0],.17);let b=a*.405;for(let s of[-1,1]){let c=s*a*.224;if(t([c,o*.473,v+.032],[b,o*.655,.097],l),t([c,o*.482,v+.088],[b*.85,o*.592,.019],s<0?u:f),t([c,o*.766,v+.104],[b*.843,.023,.019],d),t([c,o*.2,v+.104],[b*.842,.023,.023],p),t([c-s*b*.41,o*.48,v+.106],[.028,o*.569,.032],d),!g)for(let t of[-.36,.36])for(let n of[.226,.742])e.push({shape:r,at:[c+b*t,o*n,v+.12],size:[.045,.027,.045],turn:_,color:p,bone:i});if(s<0){t([c,o*.505,v+.11],[b*.682,.075,.037],h),t([c,o*.596,v+.109],[b*.682,.027,.032],d);for(let e=0;e<(g?7:12);e++)t([c+(e-(g?3:5.5))*b*(g?.09:.054),o*.649+Math.sin(e*2.2)*.013,v+.111],[.022,.22,.02],f,[0,0,-.49+.025*Math.cos(e)]);t([c-.377,o*.377,v+.109],[.021,.693,.019],f),t([c+.11,o*.362,v+.109],[b*.454,.023,.027],f),t([c+.221,o*.411,v+.125],[.148,.181,.026],m,[0,0,0],.18)}else{let a=new n(.257,.038,g?3:5,g?8:23);for(let[t,n]of[[-.275,.61],[.252,.46],[-.196,.325]])e.push({shape:a,at:[c+t,o*n,v+.126],color:p,bone:i}),e.push({shape:r,at:[c+t,o*n,v+.145],size:[.096,.044,.096],turn:_,color:u,bone:i});t([c-.026,o*.535,v+.107],[.849,.057,.021],l,[0,0,-.557]),t([c+.04,o*.385,v+.105],[.718,.044,.023],l,[0,0,.891]),t([c,o*.687,v+.106],[b*.621,.037,.026],p);for(let e=0;e<5;e++)t([c+(e-2)*b*.106,o*.72,v+.126],[.074,.049,.034],e===2?m:h,[0,0,0],e===2?.21:0)}}t([0,o*.465,-v-.02],[a*.827,o*.608,.059],y),t([0,o*.665,-v-.055],[a*.727,.061,.028],d),t([0,o*.325,-v-.055],[a*.727,.049,.028],p),t([0,o*.495,-v-.059],[a*.438,o*.168,.049],l);for(let e=0;e<(g?7:13);e++)t([(e-(g?3:6))*a*(g?.046:.026),o*.491,-v-.085],[.025,o*.115,.015],e%2?f:c,[0,0,.52]);for(let e of[-1,1])t([e*(a*.5+.007),o*.508,0],[.022,o*.554,s*.598],l),t([e*(a*.5+.02),o*.698,0],[.027,.042,s*.612],d),t([e*(a*.5+.021),o*.314,0],[.028,.054,s*.614],p);let x=[o*.143,o*.825];for(let e of x){t([0,e,v+.047],[a*.931,.082,.069],y);for(let n of[-1,1])t([n*a*.409,e,v+.085],[a*.09,.088,.017],`#d7a766`)}}var y=`#314e6b`;function b(e,t,n,r,i){let a=r*.5,o=[`#b37952`,`#c89463`,`#d3a16b`];e([0,n*.057,0],[t,n*.107,r],c);for(let s=0;s<3;s++){let c=n*(s+.85)*.288,l=t*(1-.073*s);e([0,c,0],[l,n*.279,r*(1-.052*s)],o[s]);let u=a*(1-.052*s)+.008;e([s%2?-.31:.328,c,u],[.215,n*.282,.035],s===2?g:h),e([s%2?-.31:.328,c+n*.144,0],[.214,.018,r*(1-.052*s)],s===2?g:h),e([0,c-n*.131,u],[l*.96,.024,.024],`#986648`),e([-l*.278,c+n*.043,u+.018],[.359,n*.112,.009],h);for(let t=0;t<(i?3:6);t++)e([-l*.278+(t-(i?1:2.5))*.036,c+n*.051,u+.025],[.014,n*.058,.008],s===2?`#8b4753`:f,[0,0,-.25+.089*Math.sin(t)]);for(let t=0;t<5;t++)e([l*.328+t*.044,c-n*.095,u+.009],[.013,n*.067,.008],`#985a4e`,[0,0,-.792])}}function x(e,t,r,i,a,o,s,u){let d=u?g:l,h=u?`#ef9b75`:`#8ab7ad`;e.push({shape:r,at:[0,o*.088,0],size:[a,o*.178,a],color:c,bone:i}),e.push({shape:r,at:[0,o*.507,0],size:[a*.76,o*.703,a*.76],color:d,bone:i}),e.push({shape:r,at:[0,o*.831,0],size:[a*.976,o*.123,a*.976],color:p,bone:i}),e.push({shape:r,at:[0,o*.913,0],size:[a*.596,o*.132,a*.596],color:c,bone:i}),e.push({shape:r,at:[0,o*.971,0],size:[a*.227,o*.053,a*.227],color:m,bone:i});let v=new n(a*.762,.028,s?3:4,s?10:28);for(let t of s?[.232,.576]:[.177,.249,.327,.401,.486,.566,.643,.718])e.push({shape:v,at:[0,o*t,0],turn:_,color:h,bone:i});for(let e=0;e<8;e++){let n=Math.PI*e/4,r=a*Math.cos(n)*.783,i=a*Math.sin(n)*.783;t([r,o*.906,i],[.079,.056,.251],f,[0,-n+Math.PI/2,0]),t([r,o*.123,i],[.061,.151,.181],l,[0,-n+Math.PI/2,0])}}var S=`
  float px=max(.014,length(fwidth(p))*.38);
  vec2 tile=p/vec2(3.02,2.18)+vec2(.28,.06);
  float row=floor(tile.y);
  tile.x+=.5*mod(row,2.);
  vec2 q=abs(fract(tile+.5)-.5);
  float sheet=hash2d(floor(tile+.5));
  float scuff=noise2d(vec2(p.x*5.9,p.y*2.35));
  vec3 c=mix(vec3(.087,.145,.209),vec3(.160,.226,.285),sheet*.48+.35);
  c*=.933+.099*scuff;
  float seam=smoothstep(.474,.494+px*.16,max(q.x,q.y));
  c=mix(c,vec3(.061,.108,.164),seam*.78);
  float scratch=noise2d(vec2(p.x*17.9+p.y*3.8,p.y*19.));
  c*=.993+.032*scratch*(1.-smoothstep(.053,.149,px));

  float key=exp(-pow((p.x+5.1)/10.1,2.)-pow((p.y+4.8)/11.1,2.));
  float back=exp(-pow((p.x-9.7)/9.4,2.)-pow((p.y+10.4)/7.9,2.));
  float cool=exp(-pow((p.x-7.9)/13.5,2.)-pow((p.y-4.8)/13.9,2.));
  c+=vec3(.281,.150,.054)*key+vec3(.140,.078,.024)*back;
  c+=vec3(.005,.028,.051)*cool;

  // Stamped trim near the perimeter leaves the active belts as the only central arrows.
  float along=abs(p.x);
  float zLimit=1.-smoothstep(15.3,17.3,abs(p.y));
  float trim=1.-smoothstep(.022,.051+px*.22,abs(along-10.91));
  float fineTrim=1.-smoothstep(.012,.034+px*.22,abs(along-11.26));
  c=mix(c,vec3(.518,.408,.271),trim*.82*zLimit);
  c=mix(c,vec3(.428,.373,.300),fineTrim*.64*zLimit);
  float zBand=abs(abs(p.y)-16.42);
  float cross=(1.-smoothstep(.028,.057+px*.21,zBand))*smoothstep(10.92,11.15,along);
  c=mix(c,vec3(.400,.315,.220),cross*.72);
  float hatchStep=abs(fract((p.y+p.x*.66)*2.54+.5)-.5);
  float hatch=(1.-smoothstep(.106,.168+px*.28,hatchStep))*smoothstep(11.28,11.34,along)*(1.-smoothstep(11.78,11.84,along));
  c=mix(c,vec3(.466,.389,.263),hatch*zLimit*.70);
  float lane=(1.-smoothstep(.024,.054+px*.22,abs(r-21.32)));
  c=mix(c,vec3(.509,.377,.254),lane*.60);
  c=mix(c,vec3(.103,.177,.221)+vec3(.031,.034,.038)*scuff,.79*smoothstep(21.55,22.47,r));
`,C=`
  float a=uv.x, h=uv.y;
  float cells=a*2.41+.55;
  float cell=floor(cells);
  float panel=abs(fract(cells)-.5);
  float grit=noise2d(vec2(a*17.0,h*28.0));
  float fill=hash2d(vec2(cell,0.));
  vec3 c=mix(vec3(.112,.155,.210),vec3(.053,.092,.161),smoothstep(.00,.39,h));
  c*=.91+.116*grit;

  float foot=1.-smoothstep(.010,.041,h);
  c=mix(c,vec3(.144,.177,.202),foot*.70);
  float plinth=1.-smoothstep(.005,.016,abs(h-.035));
  c=mix(c,vec3(.339,.278,.214),plinth*.52);
  float sill=smoothstep(.024,.038,h)*(1.-smoothstep(.060,.070,h));
  c=mix(c,vec3(.120,.178,.215),sill*.86);

  float window=smoothstep(.045,.060,h)*(1.-smoothstep(.240,.257,h))*(1.-smoothstep(.401,.426,panel));
  float glow=(1.-smoothstep(.08,.485,panel))*exp(-pow((h-.17)*6.4,2.));
  vec3 glass=mix(vec3(.082,.156,.223),vec3(.156,.236,.297),fill);
  float warmth=pow(max(0.,cos((cell+.48)*1.33)*.5+.5),1.5);
  glass+=vec3(.404,.216,.079)*glow*(.34+.65*warmth);
  float frosting=1.-smoothstep(.039,.056,abs(h-.093));
  glass+=vec3(.081,.112,.133)*frosting*grit;
  c=mix(c,glass,window*.81);
  float mullion=smoothstep(.420,.474,panel)*(1.-smoothstep(.390,.418,h));
  c=mix(c,vec3(.065,.119,.175),mullion*.89);
  float beamHighlight=smoothstep(.432,.446,panel)*(1.-smoothstep(.449,.460,panel))*(1.-smoothstep(.366,.389,h));
  c=mix(c,vec3(.195,.226,.253),beamHighlight*.86);
  float inner=1.-smoothstep(.010,.024,abs(panel-.398));
  c=mix(c,vec3(.386,.356,.282),inner*window*.662);
  float divider=1.-smoothstep(.007,.021,abs(h-.154));
  c=mix(c,vec3(.173,.238,.272),divider*window*.92);
  float door=(1.-smoothstep(.085,.112,panel))*(1.-smoothstep(.081,.092,h));
  c=mix(c,vec3(.153,.210,.236),door*.71);

  float radius=length(vec2(panel*1.58,(h-.296)*1.30));
  float halos=exp(-radius*radius*57.);
  float core=(1.-smoothstep(.019,.037,panel))*(1.-smoothstep(.004,.012,abs(h-.291)));
  c+=vec3(.264,.109,.036)*halos*fill;
  c=mix(c,vec3(.863,.596,.319),core*.92);
  float ceiling=1.-smoothstep(.008,.020,abs(h-(.441-.092*cos(a*3.0))));
  float mesh=1.-smoothstep(.010,.022,abs(h-(.529+.106*sin(a*3.12))));
  c=mix(c,vec3(.099,.152,.220),ceiling*.88);
  c=mix(c,vec3(.121,.204,.259),mesh*.70);
  float n=abs(fract((a*13.8-h*25.)+.5)-.5);
  float hatch=(1.-smoothstep(.060,.128,n)) * smoothstep(.320,.44,h) * (1.-smoothstep(.705,.827,h));
  c*=1.-hatch*.125;
`,w=o({name:`Robot Works`,landscape:()=>s(`Robot Works`,S,C),furniture:function(t,n){let o=[],s=new r,c=new i(1,1,1,6),l=new e,u=new e().rotateY(Math.PI),d=new i(1,1,1,n?10:28);for(let[e,r]of t.solids.entries()){let t=(t,r,i,a,c)=>{if(n&&r[2]<=.125&&Math.abs(t[2])>.2&&!a?.[1]&&!a?.[0]){let n=Math.sign(t[2]);o.push({shape:n>0?l:u,at:[t[0],t[1],t[2]+n*r[2]*.5],size:r,color:i,turn:a,glow:c,bone:e})}else o.push({shape:s,at:t,size:r,color:i,turn:a,glow:c,bone:e})};r.shape.kind===`round`?x(o,t,d,e,r.shape.r,r.h,n,e%2==0):r.look===`wall`?v(o,t,c,e,r.shape.w,r.h,r.shape.d,n):b(t,r.shape.w,r.h,r.shape.d,n)}return a(t,o,.32,.27)},glow:.14,light(){t.uKey.value.set(-.49,.73,.49).normalize(),t.uKeyColor.value.setRGB(1.28,1.07,.84),t.uFillUp.value.setRGB(.39,.48,.6),t.uFillDown.value.setRGB(.28,.32,.41),t.uFront.value.setRGB(.39,.4,.42),t.uRimColor.value.setRGB(1.11,1.03,.87),t.uHazeColor.value.setRGB(.41,.47,.5),t.uHazeKey.value.setRGB(.67,.52,.37),t.uHaze.value.set(.0051,28,.39),t.uSkyLow.value.setRGB(.35,.39,.41),t.uSkyHigh.value.setRGB(.16,.24,.34),t.uShadeTint.value.setRGB(.91,.97,1.07),t.uLightTint.value.setRGB(1.07,1.02,.95),t.uGrade.value.set(1.045,1.058,.15,1),t.uShadeInk.value.set(.032,.053,.071,.079)}});export{w as createWorld};