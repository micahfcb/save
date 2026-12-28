import{At as e,B as t,Bt as n,H as r,It as i,St as a,et as o,ot as s,pt as c}from"./scene-0nP_afjM.js";import{n as l,r as u}from"./pieces-Bj5CMFVo.js";import{n as d,t as f}from"./arena-C-jo7qYv.js";import{t as p}from"./panorama-D54lWBAq.js";var m=`#bd945f`,h=`#e0ba82`,g=`#efce9d`,_=`#98714e`,v=`#a0554b`,y=`#80483e`,b=`#5d4b3a`,x=`#cf9c4f`,S=`#52775c`,C=`#6e8c64`,w=`#82965d`,T=`#9ba56c`,E=`#58747a`,{sin:D,cos:O,PI:k}=Math,A=(e,t)=>e*t<0?E:b,j=f({name:`Mini Golf`,landscape:function(t){let n=p(`Mini Golf`,`
  float px=max(.017,length(fwidth(p))*.29);
  float broad=noise2d(p*.21)*.59+.41*noise2d(p*.73+.41);
  vec3 lawn=mix(vec3(.129,.218,.099),vec3(.251,.335,.174),broad*.79);
  float stand=smoothstep(11.4,16.2,r);
  float f=noise2d(p*vec2(6.6,19.2));
  float thread=(1. - smoothstep(.022,.082,px));
  lawn*=.885+.18*broad+(f-.51)*.163*thread;
  lawn*=.948+.080*noise2d(p*vec2(2.3,12.7));
  float tufts=noise2d((p+vec2(broad*.3,0.))*vec2(3.3,8.2));
  lawn+=vec3(.029,.040,.019)*smoothstep(.57,.86,tufts)*stand;

  float sun=exp(-pow((p.x+7.30)/13.,2.)-pow((p.y+13.)/18.,2.));
  float shadow=exp(-pow((p.x-7.9)/7.7,2.)-pow((p.y-8.1)/14.,2.));
  lawn+=vec3(.077,.066,.021)*sun - vec3(.043,.051,.015)*shadow;
  float cut=length(p*vec2(.99,1.01))+.128*sin(p.x*.7)+.073*cos(p.y*1.45);
  vec3 rough=mix(vec3(.166,.254,.112),vec3(.296,.336,.151),broad);
  rough*=.93+.12*f*thread;
  vec3 c=mix(lawn,rough,smoothstep(15.3,20.9,cut)*.72);
  float join=1. - smoothstep(.026,.077+px*.34,abs(cut-19.34));
  c=mix(c,vec3(.112,.177,.086),join*.25);

  float platform=smoothstep(23.12,23.41,r);
  vec3 outer=mix(vec3(.192,.118,.074),vec3(.288,.191,.106),noise2d(p*vec2(.36,2.0)));
  float brim=exp(-pow((r-23.52)/.30,2.));
  c=mix(c,outer+vec3(.106,.067,.031)*brim,platform);
  float dune=smoothstep(24.21,25.14,r);
  vec3 verge=mix(vec3(.218,.293,.129),vec3(.307,.368,.191),broad);
  c=mix(c,verge,dune);
`,`
  float a=uv.x,h=uv.y;
  vec3 c=mix(vec3(.608,.655,.472),vec3(.212,.422,.541),smoothstep(.015,.81,h));
  float lamp=exp(-pow(sin((a+.79)*.50)*7.5,2.)-pow((h-.280)*5.8,2.));
  c+=vec3(.245,.193,.078)*lamp;
  float disk=length(vec2(atan(sin(a+.790),cos(a+.790))*.965,h-.282));
  c=mix(c,vec3(.966,.798,.472),(1. - smoothstep(.041,.055,disk))*.88);
  float cloud=noise2d(vec2(a*4.9,h*27.3));
  float ribbon=exp(-pow((h-.281-.044*sin(a*2.7))/.057,2.));
  float feather=smoothstep(.580,.764,cloud)*ribbon;
  c=mix(c,vec3(.846,.810,.635),.67*feather);

  // Hand-cut felt overlaps the painted background in three separate sheets.
  float distant=.111+.026*cos(5.*a+.44)+.017*sin(9.*a-.33)+.009*sin(17.*a);
  float middle=.073+.022*cos(4.*a-.65)+.016*sin(7.*a+.44)+.011*sin(12.*a-.6);
  float near=.035+.019*sin(5.*a-.80)+.012*cos(9.*a+.42)+.007*sin(16.*a);
  float mottle=noise2d(vec2(a*11.7,h*128.));
  vec3 farFelt=mix(vec3(.357,.455,.344),vec3(.458,.536,.389),mottle*.63);
  vec3 midFelt=mix(vec3(.238,.369,.266),vec3(.303,.442,.293),mottle*.64);
  vec3 nearFelt=mix(vec3(.159,.317,.207),vec3(.217,.379,.225),mottle*.83);
  c=mix(c,farFelt,1. - smoothstep(distant-.003,distant+.011,h));
  c=mix(c,midFelt,1. - smoothstep(middle-.003,middle+.008,h));
  c=mix(c,nearFelt,1. - smoothstep(near-.003,near+.006,h));
  float seam=(1. - smoothstep(.0019,.0078,abs(h-middle+.005)))*.23;
  c=mix(c,vec3(.455,.483,.325),seam);
  float grit=noise2d(vec2(a*97.7,h*127.6));
  c*=.958+.088*grit;
`),s=[],c=[-Math.PI/2,0,0],d=t?new e(.176,.961).rotateX(-Math.PI/2):new r(.176,.06,.961);s.push({shape:new i(22.35,23.39,t?72:128),at:[0,.033,0],turn:c,color:`#a18161`});let f=t?84:144;for(let e=0;e<f;e++){let t=Math.PI*2*e/f;s.push({shape:d,at:[22.876*Math.sin(t),.061,22.876*Math.cos(t)],turn:[0,t,0],color:e%3==0?`#7d573e`:`#775342`})}for(let e of[22.62,23.13])s.push({shape:new i(e-.061,e+.061,t?72:128),at:[0,.104,0],turn:c,color:`#695a4f`}),s.push({shape:new i(e-.028,e+.028,t?72:128),at:[0,.107,0],turn:c,color:`#c0af86`});s.push(...function(e){let t=[],n=new r(1,1,1),i=new o(1,1,1,e?7:19),a=i.clone().rotateX(k/2),s=i.clone().rotateZ(-k/2),c=-2.105,l=c+k/2,u=O(l),d=D(l),f=(e,n,r,i)=>{let[a,o,s]=n;t.push({shape:e,at:[22.869*D(c)+u*a+d*s,o,22.869*O(c)-d*a+u*s],size:r,turn:[0,l,0],color:i})};f(n,[0,.411,.18],[.808,.195,2.623],y),f(n,[0,.539,.104],[.822,.099,2.382],h),f(a,[0,.825,.316],[.335,.335,1.491],v),f(a,[0,.825,1.084],[.333,.333,.112],b),f(a,[0,.829,1.155],[.255,.253,.058],`#c28c50`),f(a,[0,.83,1.191],[.166,.166,.041],b);for(let e of[.038,.758])f(a,[0,.827,e],[.347,.344,.068],m);f(n,[0,.886,-.825],[.751,.639,.72],S),f(n,[0,1.252,-.825],[.867,.132,.846],b),f(n,[0,1.351,-.825],[.747,.082,.681],v);for(let e of[-.386,.386])f(n,[e,.998,-.823],[.048,.278,.386],h),f(n,[e*1.066,1.002,-.823],[.043,.19,.276],E),f(n,[e*1.096,1.004,-.823],[.04,.193,.035],g),f(n,[e,.311,.236],[.058,.079,1.203],m);f(i,[0,1.3,.749],[.118,.377,.118],b),f(i,[0,1.458,.749],[.176,.079,.176],x),f(i,[0,1.174,.325],[.122,.148,.122],x),f(n,[0,.367,1.377],[.799,.282,.159],v),f(n,[0,.493,1.464],[.464,.067,.086],g),f(n,[0,.427,-1.361],[.148,.116,.391],b),f(n,[0,.578,-2.277],[.764,.512,1.644],S),f(n,[0,.869,-2.277],[.802,.112,1.665],y),f(n,[0,.933,-2.28],[.644,.072,1.408],b),f(n,[0,.242,-2.277],[.783,.126,1.591],m);for(let e of[-.433,.433])for(let t of[-2.779,-1.801,-.74,.17,.934]){let n=t<-1.5?.175:.232;f(s,[e,.277,t],[.101,n,n],b),f(s,[e*1.118,.277,t],[.038,n*.53,n*.53],x)}return t}(t));let _=new a(u(s),l({gloss:.26,rim:.34}));return _.name=`miniature railway`,n.floor.add(_),{...n,dispose(){_.geometry.dispose(),_.material.dispose(),n.dispose()}}},furniture:function(t,i){let a=[],l=new r(1,1,1),u=new o(1,1,1,i?8:15),f=new o(1,1,1,i?9:22),p=new c(1,+!i),j=function(){let e=new n;return e.moveTo(-1.758,0),e.lineTo(1.758,0),e.lineTo(1.758,3.576),e.lineTo(0,4.398),e.lineTo(-1.758,3.576),e.closePath(),new s(e,{depth:.71,bevelEnabled:!1})}(),M=new e,N=new e().rotateY(k);for(let[e,n]of t.solids.entries()){let t=(t,n,r,o,s)=>{if(i&&t===l&&typeof r==`object`&&Math.abs(n[2])>.37&&r[2]<.18&&!s?.[1]){let t=Math.sign(n[2]);a.push({shape:t>0?M:N,at:[n[0],n[1],n[2]+t*r[2]/2],size:r,color:o,turn:s,bone:e})}else a.push({shape:t,at:n,size:r,color:o,turn:s,bone:e})};if(n.shape.kind===`round`){let{r}=n.shape,{h:a}=n;t(u,[0,a*.5,0],[r*.969,a,r*.969],_);let o=i?10:18;for(let e=0;e<o;e++){let n=2*k*e/o;t(l,[r*.981*D(n),.694,r*.981*O(n)],[.053,1.233,.044],e%3?b:m,[0,n,.028*D(e)])}for(let e of[.183,1.182])t(f,[0,e,0],[r,.143,r],e<1?b:S),t(f,[0,e+.072,0],[r*.993,.036,r*.993],e<1?m:C);t(f,[0,a-.05,0],[r*.931,.099,r*.931],e%2?w:S),t(f,[0,a+.001,0],[r*.641,.015,r*.641],e%2?T:C),t(f,[0,a+.011,0],[r*.131,.018,r*.131],e%2?x:m)}else if(n.look===`wall`){t(j,[0,0,-.357],1,e%2?h:m),t(l,[0,.179,0],[3.58,.353,.868],b);for(let[e,n]of[.438,.832,1.228,1.618,2.014,2.407,2.808,3.195].entries())t(l,[0,n,0],[3.496,.038,.804],e%4==1?h:_);for(let e of[-.407,.408]){for(let n of[-1.636,1.636])t(l,[n,1.954,e],[.14,3.183,.097],S),t(l,[n,3.271,e],[.178,.104,.113],C);t(l,[0,1.153,e],[3.252,.115,.099],S),t(l,[0,3.176,e],[3.277,.126,.106],S)}for(let[e,n]of[-.991,0,.991].entries()){let r=e===1?.734:.666,i=e===1?2.078:2.209;for(let a of[-.41,.412])t(l,[n,i,a],[r+.115,1.17,.108],b),t(l,[n,i+.016,a*1.18],[r,.991,.042],e===1?S:E),t(l,[n,i+.016,a*1.237],[.055,.994,.048],g),t(l,[n,i+.018,a*1.237],[r,.045,.048],g),t(l,[n,i-.509,a*1.235],[r+.15,.092,.167],e===1?y:S)}for(let e of[-1,1]){t(l,[e*.899,3.998,0],[1.987,.104,.896],v,[0,0,-e*.437]);for(let n=0;n<4;n++){let r=.219+n*.422;t(l,[e*r,4.425-r*.468,0],[.1,.063,.895],n%2?y:m,[0,0,-e*.437])}for(let n of[-.424,.425])t(l,[e*.891,3.996,n],[1.97,.106,.069],y,[0,0,-e*.437])}t(l,[0,4.391,0],[.126,.066,.896],y);let n=e%2?S:v;for(let e of[-.422,.423]){t(l,[0,3.512,e],[.783,.289,.059],n);for(let n of[-.232,0,.232])t(l,[n,3.515,e*1.075],[.095,.066,.032],g)}}else{let{w:e,d:r}=n.shape;t(l,[0,.198,0],[e,.355,r],b),t(l,[0,.552,0],[e*.958,.459,r*.969],y),t(l,[0,1.066,0],[e*.929,.613,r*.901],h),t(l,[0,1.371,0],[e*.99,.109,r*.976],S);for(let n of[-.438*r,.438*r]){t(l,[0,.848,n],[e*.924,.112,.133],S),t(l,[0,1.155,n],[e*.933,.056,.14],g);for(let e of[-1.12,-.544,.558,1.12])t(l,[e,1.067,n*1.09],[.091,.583,.148],S);for(let e of[-.94,.94])t(u,[e,.299,n],[.265,.13,.265],A(e,n),[k/2,0,0]),t(u,[e,.299,n*1.09],[.089,.113,.089],x,[k/2,0,0])}for(let[e,[n,r,i]]of[[-.984,1.687,.239],[-.66,1.816,-.239],[-.322,1.802,.061],[.029,2.011,-.184],[.435,1.826,.271],[.744,1.887,-.17],[1.031,1.717,.302]].entries())t(p,[n,r,i],[.66,.89+.21*O(e*.72),.625],e%3==0?T:e%2?C:w,[0,e*.622,-.387])}}return d(t,a,.49,.24)},glow:.095,light(){t.uKey.value.set(-.47,.74,.45).normalize(),t.uKeyColor.value.setRGB(1.18,1.06,.84),t.uFillUp.value.setRGB(.4,.49,.55),t.uFillDown.value.setRGB(.26,.28,.22),t.uFront.value.setRGB(.35,.36,.31),t.uRimColor.value.setRGB(1.21,1.02,.69),t.uHazeColor.value.setRGB(.47,.56,.47),t.uHazeKey.value.setRGB(.67,.6,.41),t.uHaze.value.set(.0038,30,.42),t.uSkyLow.value.setRGB(.68,.71,.53),t.uSkyHigh.value.setRGB(.24,.42,.51),t.uShadeTint.value.setRGB(.94,1.01,.97),t.uLightTint.value.setRGB(1.066,1.028,.94),t.uGrade.value.set(1.06,1.044,.155,1),t.uShadeInk.value.set(.057,.071,.035,.09)}});export{j as createWorld};