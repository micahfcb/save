import{B as e,Bt as t,H as n,Jt as r,_t as i,et as a,ot as o,pt as s}from"./scene-0nP_afjM.js";import{n as d,t as l}from"./arena-C-jo7qYv.js";import{t as u}from"./panorama-D54lWBAq.js";import{c}from"./model-DbhwlHZ3.js";var f=`#c59667`,p=`#9c7056`,m=`#d3a477`,h=`#e6bc8c`,g=`#eed4ac`,_=`#dfa599`,v=`#bb746f`,y=`#79988e`,b=`#587c74`,x=`#8b676e`,{sin:S,cos:C,PI:w}=Math,T=`
  float px=max(.018,length(fwidth(p))*.34);
  float below=1. - smoothstep(.020,.100,px);
  float fine=noise2d(p*vec2(13.7,12.4));
  float grain=noise2d(p*5.43+.29);
  float broad=noise2d(p*.240)*.58+.42*noise2d(p*.66);
  float lift=exp(-pow((p.x+6.31)/12.2,2.)-pow((p.y+1.03)/13.4,2.));
  vec3 sand=mix(vec3(.229,.147,.092),vec3(.366,.261,.151),broad*.79+.08);
  sand+=vec3(.088,.061,.022)*lift;
  sand*=.935+below*(.103*fine+.091*grain);
  float along=abs(sin(p.y*.782+.128*sin(p.x*.62)+.18*noise2d(p*.90)));
  float ripple=pow(along,18.)*noise2d(p*.32)*smoothstep(10.,16.6,r);
  sand=mix(sand,vec3(.418,.282,.157),ripple*.38);

  // A crescent borders both approaches. All permanent foam is outside the game disk.
  float side=smoothstep(-.16,.67,max(-p.x,p.y)/max(r,1.));
  float lip=22.9+(1.-side)*3.65+.43*sin(p.x*.27-p.y*.24)+.20*noise2d(p*.44);
  float beach=r-lip;
  float damp=smoothstep(-4.27,-.18,beach)*(.52+.35*side);
  vec3 wet=mix(vec3(.135,.104,.080),vec3(.228,.187,.131),broad);
  vec3 c=mix(sand,wet,damp);
  float freckles=smoothstep(.70,.86,fine)*smoothstep(.48,.81,grain);
  c=mix(c,vec3(.522,.413,.269),freckles*below*smoothstep(11.,19.1,r)*.51);
  vec3 blue=mix(vec3(.042,.207,.245),vec3(.099,.380,.340),exp(-max(0.,beach)/5.6));
  float sea=smoothstep(.020,.284,beach);
  c=mix(c,blue,sea);
  float water=sin(beach*2.63+.364*sin(p.x*.39+p.y*.41));
  float gleam=pow(max(0.,water),13.)*(.36+.64*noise2d(p*.49));
  c+=vec3(.113,.208,.172)*gleam*sea*.48;
  float lace=noise2d(p*vec2(1.87,1.63));
  float foam=1. - smoothstep(.074,.35,abs(beach-.23));
  float thin=1. - smoothstep(.027,.104,abs(beach-1.16-.22*sin(p.y*.86)));
  c=mix(c,vec3(.655,.767,.582),(foam*.69+thin*.27)*(.59+.41*lace));
`,E=`
  float a=uv.x,h=uv.y;
  float key=exp(-pow(sin((a+.93)*.50)*5.5,2.)-pow((h-.27)*4.9,2.));
  vec3 c=mix(vec3(.620,.706,.602),vec3(.179,.430,.524),smoothstep(-.013,.82,h));
  c+=vec3(.214,.155,.070)*key;
  float sun=length(vec2(atan(sin(a+.93),cos(a+.93)),h-.281));
  c=mix(c,vec3(.948,.830,.536),(1. - smoothstep(.041,.057,sun))*.79);
  float surf=.021+.010*cos(a*8.50-.45)+.004*sin(a*21.);
  vec3 far=mix(vec3(.214,.422,.398),vec3(.381,.550,.462),key*.80);
  c=mix(c,far,1. - smoothstep(surf-.008,surf+.011,h));
  float mottle=noise2d(vec2(a*27.4,h*90.7));
  float low=.124+.035*cos(a*3.57-.38)+.028*sin(a*5.42+.47);
  float breeze=exp(-pow((h-low)/.032,2.))*smoothstep(.55,.79,noise2d(vec2(a*4.1,h*23.2)));
  c=mix(c,vec3(.723,.741,.591),breeze*.34);
  c*=.960+.080*mottle;
`,D=l({name:`Sand Castle Beach`,landscape:()=>u(`Sand Castle Beach`,T,E),furniture:function(e,l){let u=[],w=new n(1,1,1),T=new a(1,1,1,l?13:22),E=function(e){let n=new t;return n.moveTo(-1.74,.075),n.lineTo(1.76,.087),n.lineTo(1.669,.884),n.lineTo(1.565,2.15),n.quadraticCurveTo(1.527,3.458,1.217,3.892),n.lineTo(.788,4.147),n.lineTo(.498,4.312),n.lineTo(.295,4.247),n.lineTo(.081,4.334),n.lineTo(-.236,4.163),n.lineTo(-.471,4.21),n.quadraticCurveTo(-.738,4.058,-1.183,3.936),n.lineTo(-1.484,3.576),n.lineTo(-1.629,2.685),n.lineTo(-1.709,1.751),n.closePath(),new o(n,{depth:.621,curveSegments:e?3:6,bevelEnabled:!0,bevelSize:.066,bevelThickness:.068,bevelSegments:e?1:2})}(l),D=function(e){let n=new t;return n.moveTo(-1.56,-.096),n.quadraticCurveTo(-.898,-.058,-.337,-.1),n.quadraticCurveTo(.242,-.136,.805,-.075),n.lineTo(1.588,-.11),n.lineTo(1.48,.102),n.quadraticCurveTo(.969,.151,.434,.107),n.quadraticCurveTo(-.401,.047,-.896,.091),n.lineTo(-1.544,.071),n.closePath(),new o(n,{depth:.082,curveSegments:e?3:5,bevelEnabled:!1})}(l),O=c(!l),k=new s(1,+!l),A=new i([[0,.033],[.973,.033],[1,.131],[.971,.301],[.923,.531],[.844,.745],[.815,1.014],[.763,1.18],[.689,1.202],[.585,1.31],[.3,1.364],[0,1.372]].map(([e,t])=>new r(e,t)),l?20:34);for(let[t,n]of e.solids.entries()){let e=(e,n,r,i,a)=>u.push({shape:e,at:n,size:r,color:i,turn:a,bone:t});if(n.shape.kind===`round`){let{r}=n.shape;e(A,[0,0,0],[r,1,r],t%2?f:m),e(T,[0,.121,0],[r*.985,.178,r*.983],p),e(T,[0,1.199,0],[r*.741,.147,r*.756],h);for(let[t,n]of[.2,1.27,2.31,3.37,4.4,5.51].entries())e(O,[r*.539*S(n),1.303,r*.541*C(n)],[.465,.543,.416],t%3==0?b:t%3==1?v:g,[-.825,n,.424*S(t)]);for(let[t,n]of[.13,1.66,3.19,4.67].entries())e(k,[r*.802*S(n),.349,r*.805*C(n)],[.32,.298,.294],t%2?m:p,[0,n,.184]);e(k,[.043,1.345,.013],[.215,.145,.187],t%2?v:y,[0,.616,-.15])}else if(n.look===`wall`){e(E,[0,-.013,-.315],1,t%2?m:f),e(w,[0,.18,0],[3.55,.328,.897],p);for(let[n,r]of[.454,.814,1.205,1.608,2.029,2.528,3.064].entries()){let i=.075*S(n*.982+t),a=1-.049*n;e(D,[i,r,.318],[a,1.03,1],n%4==1?h:n%4==2?p:f,[0,0,.029*S(n)])}if(t%3==1)e(k,[.061,2.653,.36],[.956,1.145,.172],v,[0,.12,.095]),e(O,[.05,2.655,.558],[1.429,1.382,.813],g,[-.057,-.043,.105]),e(O,[-.905,1.1,.48],[.516,.562,.531],b,[.107,.102,-.38]),e(O,[.802,1.23,.443],[.348,.488,.388],_,[.093,-.134,.4]);else for(let[t,[n,r,i]]of[[-.821,2.462,.364],[.086,3.143,-.132],[.781,1.806,-.379]].entries()){let a=t===1?.893:.789;e(k,[n,r,.338],[a*.665,a*.557,.207],t%2==0?x:p,[.07,.04,i]),e(O,[n,r,.568],[a,a,.55],t===1?g:t===0?_:y,[.04,0,i])}for(let t of[-1,1])e(k,[t*1.339,.543,.243],[.383,.351,.244],t>0?h:p,[.16,.152,t*.256]),e(k,[t*.899,.273,.422],[.192,.131,.138],t<0?v:y,[0,0,t*.683])}else{let{w:t,d:r}=n.shape;e(w,[0,.144,0],[t,.267,r],p),e(k,[.02,1.09,-.046],[t*.515,1.129,r*.51],f,[0,.053,.161]),e(k,[.394,1.742,-.144],[t*.312,.984,r*.423],m,[0,.239,-.481]),e(k,[-.721,1.489,.062],[t*.296,.868,r*.383],h,[.046,-.291,.421]),e(k,[.132,2.607,-.145],[.72,.382,.63],h,[0,.67,.391]),e(O,[.223,1.496,.797],[1.098,1.326,.754],g,[.266,.122,.245]),e(O,[-.886,.725,.759],[.679,.821,.538],_,[.197,-.161,-.256]),e(O,[.794,.609,.7],[.759,.707,.571],y,[-.179,-.06,.461]);for(let t of[-1.087,-.468,.526,1.125])e(k,[t,.275,.857],[.19,.151,.17],t<0?m:x)}}return d(e,u,.44,.13)},glow:.1,light(){e.uKey.value.set(-.478,.747,.461).normalize(),e.uKeyColor.value.setRGB(1.19,1.055,.854),e.uFillUp.value.setRGB(.398,.502,.57),e.uFillDown.value.setRGB(.274,.26,.228),e.uFront.value.setRGB(.331,.354,.353),e.uRimColor.value.setRGB(1.28,1.136,.83),e.uHazeColor.value.setRGB(.446,.536,.5),e.uHazeKey.value.setRGB(.679,.603,.451),e.uHaze.value.set(.004,27,.39),e.uSkyLow.value.setRGB(.68,.745,.618),e.uSkyHigh.value.setRGB(.239,.481,.545),e.uShadeTint.value.setRGB(.956,.99,1.033),e.uLightTint.value.setRGB(1.073,1.027,.947),e.uGrade.value.set(1.053,1.04,.139,1),e.uShadeInk.value.set(.06,.038,.052,.082)}});export{D as createWorld};