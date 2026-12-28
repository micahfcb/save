import{B as e,Bt as t,H as n,J as r,Kt as i,Q as a,Wt as o,Yt as s,et as c,ot as l}from"./scene-0nP_afjM.js";import{n as u,t as d}from"./arena-C-jo7qYv.js";import{t as f}from"./panorama-D54lWBAq.js";var p=`#704533`,m=`#8e5138`,h=`#4c3941`,g=`#bc8050`,_=`#d0935b`,v=`#e2b274`,y=`#739583`,b=`#50756e`,x=`#bb694a`,{sin:S,cos:C,PI:w}=Math,T=2*w,E=(e,t,n,a)=>new i(new r(e.map(e=>new s(...e))),n,t,a),D=(e,t,n,a)=>new i(new r(e.map(e=>new s(...e)),!0),n,t,a,!0),O=`
  float pixel=max(.016,length(fwidth(p))*.34);
  vec2 centre=vec2(-4.2,-3.5);
  vec2 wood=(p-centre)*vec2(.92,1.07);
  float r0=length(wood), a=atan(wood.y,wood.x);
  float split=noise2d(p*.18)*.65+.35*noise2d(p*.58);
  float ring=fract(r0*.93+.24*sin(a*8.2+r0*.31)+.11*cos(a*13.7-r0*.71)+split*.58);
  float sap=smoothstep(.61,.78,ring)*(1. - smoothstep(.86,.986,ring));
  float seam=1. - smoothstep(.020,.078+pixel*.16,min(ring,1.-ring));
  float fibers=noise2d(vec2(p.x*15.0,p.y*2.4));
  float paper=noise2d(p*.74)*.55+fibers*.45;
  vec3 c=mix(vec3(.316,.128,.056),vec3(.490,.262,.115),paper*.58+.18);
  c=mix(c,vec3(.232,.094,.050),seam*.43);
  c=mix(c,vec3(.507,.260,.129),sap*.24);
  float outboard=smoothstep(11.7,15.6,length(p));
  float inner=1. - outboard;
  c=mix(c,vec3(.454,.235,.110)*( .94+.09*paper),inner*.51);

  // Short curved gouges outside the play lane catch the light like end-grain cuts.
  vec2 tool=vec2(a*r0*.68,r0)+vec2(.071*sin(r0),0);
  vec2 cut=abs(fract(tool*vec2(1.39,2.58)+.5)-.5);
  float marks=(1.-smoothstep(.24,.43,cut.x))*(1.-smoothstep(.020,.041+pixel*.16,abs(cut.y-.10)));
  marks*=smoothstep(.37,.60,hash2d(floor(tool*vec2(1.39,2.58)+.5)));
  c=mix(c,vec3(.557,.301,.165),outboard*marks*.49);
  float lip=smoothstep(19.94,21.31,length(p));
  float bark=noise2d(vec2(a*45.9,r0*.84));
  c=mix(c,mix(vec3(.145,.067,.040),vec3(.228,.093,.046),bark),lip*.69);
  c+=vec3(.089,.048,.018)*exp(-pow((p.x+6.0)/8.9,2.)-pow((p.y+7.)/10.1,2.));
`,k=`
  float a=uv.x,h=uv.y;
  float speck=noise2d(vec2(a*138.,h*129.)), gouge=noise2d(vec2(a*19.,h*39.1));
  vec3 c=mix(vec3(.534,.272,.128),vec3(.165,.103,.130),smoothstep(.01,.62,h));
  float lantern=exp(-pow(sin((a+.83)*.5)*5.4,2.)-pow((h-.243)*4.7,2.));
  c+=vec3(.232,.139,.055)*lantern;
  float arc=h-.144-.091*sin(a*4.2+.91)-.050*sin(a*8.7-.43);
  vec3 crowns=mix(vec3(.367,.111,.072),vec3(.563,.226,.091),gouge);
  c=mix(c,crowns,1.-smoothstep(-.014,.017,arc));
  float arcNear=h-.063-.073*sin(a*5.5-.210)-.033*sin(a*10.3+.01);
  vec3 leaves=mix(vec3(.369,.133,.073),vec3(.473,.186,.073),gouge);
  c=mix(c,leaves,1.-smoothstep(-.015,.009,arcNear));

  // Two offsets of the mask trace carved trunk profiles and shadow grooves.
  float row=a*4.48+.106*sin(h*8.2)+.036*cos(h*17.1);
  float id=floor(row+.5);
  float width=.073+.071*hash2d(vec2(id,1.8));
  float side=abs(fract(row+.5)-.5);
  float edge=1.-smoothstep(width*.84,width*1.15,side);
  float upper=.31+.22*hash2d(vec2(id,2.12));
  float tall=1.-smoothstep(upper,upper+.055,h);
  float bark=noise2d(vec2(a*82.1+2.3*sin(h*8.1),h*15.2));
  vec3 trunk=mix(vec3(.158,.081,.083),vec3(.323,.125,.070),bark*.68+.12);
  float arm=abs(fract(row+4.28*(h-.23)+.50)-.50);
  float bough=(1.-smoothstep(.052,.081,arm))*smoothstep(.231,.259,h)*(1.-smoothstep(.369,.400,h));
  c=mix(c,trunk,max(edge*tall,bough)*.88);
  float bevel=1.-smoothstep(.006,.014,abs(side-width*.62));
  c=mix(c,vec3(.442,.218,.116),bevel*edge*tall*lantern*.59);
  float row2=a*3.01+.29+.085*cos(h*7.2);
  float side2=abs(fract(row2+.5)-.5);
  float silhouette=(1.-smoothstep(.070,.108,side2))*(1.-smoothstep(.38,.76,h));
  c=mix(c,vec3(.098,.057,.068),silhouette*.65);
  float overhead=.414+.065*sin(a*5.5-.3)+.073*cos(a*8.1);
  float ceiling=smoothstep(-.018,.013,h-overhead);
  vec3 evergreen=mix(vec3(.093,.115,.105),vec3(.205,.158,.090),gouge);
  c=mix(c,evergreen,.65*ceiling);

  vec2 print=vec2(a*24.0,h*31.0);
  vec2 seed=floor(print+.5);
  vec2 leaf=fract(print+.5)-.5+vec2(.25*(hash2d(seed)-.5),.25*(hash2d(seed+.28)-.5));
  leaf.x+=.47*leaf.y;
  float leafmark=(1.-smoothstep(.086,.135,length(leaf*vec2(.78,1.38)))) * smoothstep(.83,.92,hash2d(seed+1.2));
  leafmark*=smoothstep(.051,.153,h)*(1.-smoothstep(.30,.54,h));
  c=mix(c,vec3(.622,.280,.086),leafmark*.57);
  c*=.932+.13*speck;
`,A=d({name:`Tree House`,landscape:()=>f(`Tree House`,O,k),furniture:function(e,r){let i=[],s=new n(1,1,1),d=new c(1,1,1,r?11:18),f=new c(.873,1,1,r?11:18),O=new c(1,1,1,r?4:10),k=new o(1,r?5:10,r?3:7),A=new a(1,1,4),j=function(e){let n=new t;return n.moveTo(-1.53,0),n.lineTo(1.57,0),n.lineTo(1.55,2.07),n.quadraticCurveTo(1.48,2.64,1.07,3.15),n.quadraticCurveTo(.62,3.51,.18,3.55),n.quadraticCurveTo(-.38,3.59,-1,3.24),n.quadraticCurveTo(-1.58,2.89,-1.55,2.32),n.lineTo(-1.53,0),new l(n,{depth:.338,bevelEnabled:!e,bevelSegments:1,bevelSize:.062,bevelThickness:.061,curveSegments:e?3:7})}(r),M=function(e){let n=new t;return n.moveTo(-.182,-.018),n.quadraticCurveTo(-.116,.116,.042,.118),n.quadraticCurveTo(.18,.088,.207,-.066),n.quadraticCurveTo(.056,-.083,-.039,-.064),n.quadraticCurveTo(-.127,-.044,-.182,-.018),new l(n,{depth:.036,bevelEnabled:!e,bevelSegments:1,bevelSize:.017,bevelThickness:.015,curveSegments:e?2:5})}(r);for(let[t,n]of e.solids.entries()){let e=(e,n,r,a,o,s)=>i.push({shape:e,at:n,size:r,color:a,turn:o,bone:t,glow:s}),a=(t,n,i,a=16)=>{e(E(t,n,r?Math.max(4,Math.ceil(a*.42)):a,r?3:4),[0,0,0],1,i)};if(n.shape.kind===`round`){let i=n.shape.r,o=n.h;e(f,[0,.669,0],[i,1.27,i],p,[0,t*.41,0]),e(d,[0,o-.125,0],[i*.908,.234,i*.908],g,[0,t*.41,0]),e(d,[0,o-.014,0],[i*.861,.027,i*.861],_,[0,t*.41,0]);for(let n of[.22,.39,.6,.774])e(D(Array.from({length:13},(e,r)=>{let a=T*r/13,s=i*(n+.023*S(3*a+t*.47)+.014*C(a*5));return[s*S(a)+.076,o+.002,s*C(a)-.064]}),.014,r?10:23,r?3:4),[0,0,0],1,n>.61?p:m);let s=r?6:15;for(let e=0;e<s;e++){let t=T*e/s,n=i*.9*S(t),r=i*.9*C(t);a([[n*1.047,.128,r*1.047],[n,.628,r],[n*.974,1.19,r*.975]],.025,e%3?m:h,8)}e(k,[i*.32,.21,i*.91],[.29,.099,.232],t%2?_:x),e(k,[i*.47,.35,i*.81],[.211,.089,.173],`#aa6951`)}else if(n.look===`wall`){if(t%3!=2){e(j,[0,.4,-.23],1,t%3==0?g:p),e(s,[0,.215,-.03],[3.55,.407,.878],h),e(s,[0,.437,.012],[3.45,.139,.844],m),a([[-1.33,.626,.188],[-1.36,1.66,.21],[-1.29,2.7,.205],[-.99,3.32,.221],[-.43,3.724,.204],[.211,3.85,.215],[.812,3.55,.205],[1.31,3.075,.208],[1.43,2.48,.205],[1.43,.666,.207]],.035,v,29);for(let e=0;e<11;e++){let t=(e-5)*.201,n=2.7+.044*S(e*1.4),r=.013*C(e*.63);a([[t,.71+e%3*.133,.228],[t+r,1.391,.233],[t+.081,2.075,.229],[t+.057,n,.23]],.014,e%4?m:v,11)}e(new c(1,1,1,r?20:29),[-.324,2.66,.257],[.566,.074,.566],h,[w/2,0,0]);for(let n of[.511,.588,.643,.709])e(D(Array.from({length:13},(e,r)=>{let i=T*r/13,a=n+.021*S(i*4+t)+.016*C(i*7);return[-.324+S(i)*a,2.66+C(i)*a,.332+.021*S(i*.9)]}),.014,r?10:25,r?3:4),[0,0,0],1,n<.57?y:n<.64?v:m);e(s,[-.322,2.656,.306],[.097,.955,.075],b),e(s,[-.323,2.657,.308],[.952,.078,.075],y);for(let t of[-1,1])e(M,[t*1.005,.854,.312],1.2,t>0?x:y,[0,t*.15,t*.59]),e(O,[t*1.218,1.063,.269],[.098,.07,.098],h,[w/2,0,0])}else{e(s,[0,.246,0],[3.52,.472,.87],h);for(let t of[-1.53,-.54,.6,1.55])e(f,[t,1.295,-.005],[.141,2.48,.149],p,[0,0,t*.035]),e(k,[t*.958,2.546,-.014],[.188,.197,.179],g);for(let[t,n]of[[.795,-.11],[1.49,.101],[2.119,-.034]]){e(s,[0,t,.065],[3.45,.233,.314],t<2?g:y,[0,0,n]);for(let r=0;r<4;r++)e(O,[(r-1.5)*.917,t+(r-1.5)*.11*n,.234],[.062,.068,.062],h,[w/2,0,0])}for(let t of[-1.07,1.02])a([[t+.07,2.639,.03],[t,2.35,.193],[t-.03,2.036,.201]],.034,m,11),e(A,[t-.03,1.991,.192],[.265,.183,.227],b,[0,w/4,0]),e(d,[t-.03,1.754,.193],[.186,.309,.188],`#ffd382`,void 0,.28),e(d,[t-.03,1.579,.193],[.206,.063,.207],h)}}else{let{w:t,d:r}=n.shape;e(s,[0,.226,0],[t,.432,r],h),e(s,[0,.765,-.018],[t*.91,.918,r*.83],p),e(s,[0,1.215,-.036],[t*.95,.172,r*.85],_);for(let t of[-1.17,-.46,.4,1.14])e(s,[t,.699,r*.431],[.151,.895,.083],y,[0,0,.074*t]);for(let[t,n,r,i]of[[-.76,1.524,.08,.309],[.084,1.59,.11,.366],[.782,1.478,.044,.246],[-.35,2.02,-.02,.271]])e(d,[t,n,r],[i,.414,i],g,[w/2,0,-.13]),e(d,[t,n,r+.207],[i*.81,.017,i*.81],v,[w/2,0,0]),e(k,[t-.04,n+.008,r+.216],[i*.26,i*.28,.017],m)}}return u(e,i,.43,.24)},glow:.16,light(){e.uKey.value.set(-.43,.79,.46).normalize(),e.uKeyColor.value.setRGB(1.26,.97,.77),e.uFillUp.value.setRGB(.44,.46,.59),e.uFillDown.value.setRGB(.32,.2,.19),e.uFront.value.setRGB(.42,.34,.36),e.uRimColor.value.setRGB(1.16,.82,.63),e.uHazeColor.value.setRGB(.43,.26,.21),e.uHazeKey.value.setRGB(.74,.47,.28),e.uHaze.value.set(.005,29,.41),e.uSkyLow.value.setRGB(.58,.34,.19),e.uSkyHigh.value.setRGB(.25,.15,.17),e.uShadeTint.value.setRGB(.94,.88,1.04),e.uLightTint.value.setRGB(1.08,1.01,.93),e.uGrade.value.set(1.032,1.055,.15,1),e.uShadeInk.value.set(.072,.031,.039,.1)}});export{A as createWorld};