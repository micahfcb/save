import{At as e,B as t,Bt as n,H as r,Vt as i,Y as a,et as o,ot as s}from"./scene-0nP_afjM.js";import{n as c,t as l}from"./arena-C-jo7qYv.js";import{t as u}from"./panorama-D54lWBAq.js";var d=`#96634f`,f=`#c8945e`,p=`#fff0cc`,m=`#edcf99`,h=`#d4976c`,g=`#aa6d65`,_=`#97b7cc`,v=`#e5b78e`;function y(e){let t=new n;return e.forEach(([e,n],r)=>{r===0?t.moveTo(e,n):t.lineTo(e,n)}),t.closePath(),t}var b=`
  float az = atan(p.y,p.x);
  float puff = 22.15 + .42*cos(az*12.0) + .29*cos(az*17.0+2.14);
  float border = 1.-smoothstep(puff+.11,puff+.36,r);
  float fiber = noise2d(p*vec2(13.3,15.7));
  float wash = noise2d(p*.145+2.05);
  float soft = noise2d(p*.32+vec2(7.,4.));
  vec3 cloud = mix(vec3(.247,.372,.518),vec3(.413,.500,.586),wash*.66);
  vec3 paper = mix(vec3(.340,.478,.595),vec3(.667,.675,.624),wash*.54+.24);
  paper += vec3(.033,.033,.026)*(fiber-.59);
  float pageCurl = exp(-abs(p.x)*.43)*(.74+.26*soft);
  paper -= vec3(.086,.067,.040)*pageCurl;
  paper *= .97+.055*soft;
  vec3 c = mix(cloud,paper,border);
  // The cloud on the centre spread has a hand-cut edge and a sewn outline.
  vec2 inset=(p-vec2(0.,-.45))*vec2(.74,1.);
  float angle=atan(inset.y,inset.x+.0001);
  float arc=length(inset)-6.14-.25*sin(angle*10.)-.19*cos(angle*14.);
  float edge=max(.036,fwidth(arc)*.72);
  vec3 dye=vec3(.11,.322,.439)+.032*soft;
  c=mix(c,dye,.64*(1.-smoothstep(.05,.12,arc)));
  c=mix(c,paper*.853,.94*(1.-smoothstep(-edge,edge,arc+.24)));
  float cotton=1.-smoothstep(.042,.042+edge,abs(arc+.51));
  float thread=1.-smoothstep(.29,.39,abs(fract(angle*14.)-.5));
  c=mix(c,vec3(.155,.287,.398),cotton*thread*.82);
  float spine=1.-smoothstep(.032,.032+edge,abs(p.x));
  c*=1.-.113*spine;
  float plies = min(abs(r-puff+.435),abs(r-puff+.712));
  float lip = 1.-smoothstep(.034,.078+fwidth(r)*.64,plies);
  c = mix(c,vec3(.71,.498,.384),lip*.59);
  float dash = 1.-smoothstep(.22,.32,abs(fract(az*20.7)-.5));
  float stitch = (1.-smoothstep(.030,.068+fwidth(r)*.64,abs(r-puff+1.075)))*dash;
  c = mix(c,vec3(.80,.677,.493),stitch*.76);
  float outside = (1.-smoothstep(.020,.053+fwidth(r)*.69,abs(r-puff-.253)));
  c = mix(c,vec3(.274,.298,.438),outside*.64);
`,x=`
  float a = uv.x, h = uv.y;
  float grain = noise2d(uv*vec2(73.,142.));
  float lowCloud = noise2d(vec2(a*3.3,h*6.1));
  vec3 c = mix(vec3(.455,.580,.687),vec3(.164,.372,.586),smoothstep(-.19,.74,h));
  c += vec3(.095,.069,.043)*(lowCloud-.41);
  float sunny = length(vec2((a+.52)*.86,h-.389));
  c += vec3(.064,.045,.031)*exp(-sunny*8.6);

  // The cloud banks have broad rims, like layered pieces of paper.
  for (int layer=0; layer<2; layer++) {
    float k = float(layer);
    float strip = a*(1.89+k*.53)+k*.72+.15;
    float offset = hash2d(vec2(floor(strip),4.3+k));
    vec2 q = vec2(fract(strip)-.50, h-(.143-k*.204+(.107-k*.052)*offset));
    float large = length((q-vec2(.021,.02))*vec2(1.08,2.13))-(.266-k*.023);
    float left = length((q+vec2(.224,.036))*vec2(1.03,1.96))-(.205-k*.012);
    float right = length((q-vec2(.237,-.053))*vec2(1.04,2.08))-.203;
    float cloudEdge = max(min(large,min(left,right)),-q.y-.093);
    float top = 1.-smoothstep(-.006,.005,cloudEdge);
    float bottom = 1.-smoothstep(-.026,-.013,cloudEdge+q.y*.31);
    vec3 papery = mix(vec3(.649,.682,.709),vec3(.841,.819,.744),smoothstep(-.08,.09,q.y));
    vec3 shadow = mix(vec3(.365,.480,.625),vec3(.579,.658,.724),k);
    c = mix(c,shadow,bottom*.68);
    c = mix(c,papery,top*(.79+.17*k));
  }

  vec2 puffP = vec2(a*3.2+.47,h*3.04-.97);
  vec2 puff = fract(puffP)-vec2(.5,.44);
  float paperPuff = min(length((puff-vec2(.03,.10))*vec2(1.1,2.1))-.20,
    length((puff+vec2(.111,.022))*vec2(1.0,2.5))-.19);
  paperPuff = min(paperPuff,length((puff-vec2(.18,.007))*vec2(1.0,2.9))-.141);
  float puffs = (1.-smoothstep(-.012,.009,paperPuff))*step(.36,hash2d(floor(puffP)));
  puffs *= smoothstep(.24,.32,h)*(1.-smoothstep(.73,.82,h));
  c = mix(c,vec3(.776,.807,.792),puffs*.68);

  // A folded stem rises out of the lower cloud, with alternating paper leaves.
  float center = .59 - .26*h + .095*sin(h*6.8+.82);
  float stemX = a-center;
  float stem = 1.-smoothstep(.023,.032,abs(stemX));
  float pageFold = 1.-smoothstep(.020,.029,abs(stemX-.029));
  float stemH = smoothstep(-.07,.095,h)*(1.-smoothstep(.89,.973,h));
  c = mix(c,vec3(.251,.430,.420),pageFold*stemH*.73);
  c = mix(c,vec3(.296,.551,.316),stem*stemH*.76);
  float leafRow = floor(h*6.15+.49);
  float side = mod(leafRow,2.)*2.-1.;
  vec2 q = vec2(stemX*side-.117,fract(h*6.15+.49)-.53);
  q.y -= .86*q.x;
  float leafShape = abs(q.x)*4.82+abs(q.y)*2.17+q.y*q.y*.87;
  float paperLeaf = (1.-smoothstep(.56,.635,leafShape))*stemH;
  vec3 leafInk = mix(vec3(.229,.445,.317),vec3(.455,.635,.333),smoothstep(-.025,.068,q.y));
  c = mix(c,leafInk,paperLeaf*.91);
  float vein = (1.-smoothstep(.019,.048,abs(q.y)))*paperLeaf;
  c = mix(c,vec3(.576,.688,.406),vein*.85);
  c *= .942 + .117*grain;
`,S=l({name:`Bean Stalk`,landscape:()=>u(`Bean Stalk`,b,x),furniture:function(t,n){let l=[],u=new r,b=new e,x=n?10:18,S=new o(1,1,1,x,1,!0),C=new a(1,x).rotateX(-Math.PI/2),w={depth:.048,bevelEnabled:!1},T=new s(y([[-.27,.88],[-.56,.81],[-.95,.48],[-.71,.115],[-.53,.24],[-.44,-.84],[-.18,-.94],[.44,-.88],[.52,.18],[.74,.125],[.94,.49],[.56,.808],[.27,.88],[.09,.69],[-.08,.69]]),w),E=new s(y([[-.62,.88],[-.67,.35],[-.63,-.86],[-.21,-.93],[-.14,.16],[.03,.15],[.18,-.85],[.67,-.84],[.65,.37],[.58,.88]]),w),D=new s(y([[-.85,.9],[-.86,-.84],[-.55,-.96],[-.28,-.917],[.05,-.964],[.49,-.896],[.84,-.87],[.86,.88],[.38,.94],[-.21,.89]]),w),O=new i(y([[0,.94],[-.26,-.82],[.22,-.89],[.15,.77]])),k=new i(y([[-.22,.21],[-.208,-.08],[-.14,-.17],[.13,-.178],[.22,-.084],[.219,.21]])),A=new i(y([[0,-.17],[.16,-.012],[.02,.158],[-.162,0]])),j=[T,E,D];return t.solids.forEach((e,t)=>{if(e.shape.kind===`round`){let r=e.shape.r;l.push({shape:S,at:[0,.16,0],size:[r,.31,r],color:d,bone:t},{shape:S,at:[0,.74,0],size:[r*.78,1.05,r*.78],color:m,bone:t},{shape:S,at:[0,1.385,0],size:[r,.23,r],color:f,bone:t},{shape:C,at:[0,1.49,0],size:[r,1,r],color:v,bone:t},{shape:C,at:[0,1.499,0],size:[.36,1,.36],color:d,bone:t},{shape:C,at:[0,1.509,0],size:[.218,1,.218],color:`#66566a`,bone:t});for(let e=0;e<(n?3:6);e++)l.push({shape:S,at:[0,.36+e*(n?.32:.15),0],size:[r*.785,.025,r*.785],color:e%3==0?p:h,bone:t});return}let r=e.shape.w,i=e.shape.d,a=e.h;if(e.look===`block`){l.push({shape:u,at:[0,a*.43,0],size:[r*.98,a*.86,i*.99],color:`#bf8d58`,bone:t},{shape:u,at:[0,a*.854,0],size:[r,.21,i],color:d,bone:t},{shape:u,at:[0,a*.923,0],size:[r*.91,.35,i*.91],color:t%2?_:v,bone:t});for(let e of[-1,1]){let n=[0,e>0?0:Math.PI,0];for(let a=0;a<5;a++)l.push({shape:b,at:[0,.3+.416*a,e*i*.501],size:[r*.98,.092,1],turn:n,color:a%2?m:f,bone:t});for(let o=0;o<6;o++)l.push({shape:b,at:[(o-2.5)*r*.151,a*.44,e*i*.506],size:[.095,a*.776,1],turn:n,color:d,bone:t});l.push({shape:D,at:[e*.46,a*.782,e*(i*.457+.051)],size:[.64,.6,.48],turn:[0,n[1],e*.12],color:t%2?_:v,bone:t},{shape:A,at:[e*.46,a*.762,e*(i*.457+.083)],size:.82,turn:n,color:p,bone:t})}return}let o=t%j.length,s=[`#cb756d`,`#6f99b0`,`#63a899`,h,g,_][t%6];l.push({shape:u,at:[0,.2,0],size:[r,.4,i],color:d,bone:t},{shape:u,at:[0,.415,0],size:[r*.96,.06,i*.94],color:f,bone:t},{shape:u,at:[0,a*.958,0],size:[r*1.04,.107,i*.49],color:f,bone:t},{shape:u,at:[0,a*.565,0],size:[r*.95,.073,.19],color:d,bone:t});for(let e of[-1,1])l.push({shape:u,at:[e*r*.467,a*.5,0],size:[.112,a,i*.57],turn:[0,0,-.02*e],color:d,bone:t});for(let e of[-1,1]){let n=[0,e>0?0:Math.PI,0],c=i*.446*e;if(l.push({shape:j[o],at:[0,a*.585,c],size:[r*.452,a*.426,.78],turn:n,color:s,bone:t},{shape:O,at:[e*r*.097,a*.582,c+.046*e],size:[.35,a*.397,1],turn:n,color:o===1?_:v,bone:t},{shape:u,at:[r*.18,a*.952,c],size:[.125,.302,.147],turn:[.13,0,.11],color:p,bone:t},{shape:u,at:[-r*.18,a*.951,c],size:[.131,.289,.141],turn:[-.12,0,-.07],color:p,bone:t}),o===0){l.push({shape:b,at:[0,a*.565,c+.043*e],size:[.047,a*.631,1],turn:n,color:m,bone:t},{shape:k,at:[e*r*.127,a*.667,c+.053*e],size:[1.31,1.52,1],turn:n,color:g,bone:t});for(let r=0;r<5;r++)l.push({shape:A,at:[-.13,a*(.407+r*.073),c+.057*e],size:.185,turn:n,color:p,bone:t})}else if(o===1)l.push({shape:b,at:[0,a*.862,c+.046*e],size:[r*.54,.2,1],turn:n,color:d,bone:t},{shape:k,at:[e*r*.159,a*.69,c+.053*e],size:[1.57,1.81,1],turn:n,color:p,bone:t},{shape:A,at:[e*r*.161,a*.681,c+.065*e],size:.58,turn:n,color:_,bone:t});else{for(let i of[-1,1]){let o=i*r*.302;l.push({shape:b,at:[o,a*.584,c+.045*e],size:[.12,a*.723,1],turn:n,color:p,bone:t},{shape:b,at:[o+.129*i,a*.584,c+.045*e],size:[.034,a*.723,1],turn:n,color:p,bone:t})}for(let r=0;r<4;r++)l.push({shape:A,at:[-.06+r%2*.18,a*(.354+.154*r),c+.053*e],size:[1.34,1.66,1],turn:n,color:p,bone:t})}}}),c(t,l,.48,.19)},glow:.17,light(){t.uKey.value.set(-.49,.76,.48).normalize(),t.uKeyColor.value.setRGB(1.34,1.197,.997),t.uFillUp.value.setRGB(.32,.4,.51),t.uFillDown.value.setRGB(.195,.235,.335),t.uFront.value.setRGB(.32,.325,.38),t.uRimColor.value.setRGB(1.26,1.1,.91),t.uHazeColor.value.setRGB(.37,.474,.597),t.uHazeKey.value.setRGB(.57,.52,.42),t.uHaze.value.set(.0064,26,.29),t.uSkyLow.value.set(`#99bada`),t.uSkyHigh.value.set(`#739bc7`),t.uShadeTint.value.setRGB(.93,.97,1.1),t.uLightTint.value.setRGB(1.05,1.012,.947),t.uGrade.value.set(1.08,1.075,.24,1),t.uShadeInk.value.set(.045,.055,.11,.035)}});export{S as createWorld};