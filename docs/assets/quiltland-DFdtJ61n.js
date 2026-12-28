import{B as e,Bt as t,Gt as n,H as r,J as i,Kt as a,Wt as o,Yt as s,et as c,ot as l}from"./scene-0nP_afjM.js";import{n as u,t as d}from"./arena-C-jo7qYv.js";import{t as f}from"./panorama-D54lWBAq.js";var p=`#85a69f`,m=`#8a9aba`,h=`#7d7896`,g=`#d49a91`,_=`#ead5b3`,v=`#f6dcb5`,y=`#c98ca2`,{PI:b,sin:x,cos:S}=Math,C=2*b,w=(e,t,n,r)=>new a(new i(e.map(e=>new s(...e))),n,t,r),T=`
  float width = max(length(fwidth(p))*.31,.015);
  vec2 q = p * vec2(.231,.281) + vec2(.18,-.23);
  vec2 stitch = abs(fract(q + .5) - .5);
  float fabric = noise2d(p*.89)*.61 + noise2d(p*8.72)*.39;
  vec3 c = mix(vec3(.421,.327,.442),vec3(.602,.493,.536),fabric*.47+.28);
  float warp = abs(fract(p.x * 14.8 + .11 * sin(p.y*12.4)) - .5);
  float weft = abs(fract(p.y * 13.4 - .09 * sin(p.x*12.2)) - .5);
  float grain = (smoothstep(.352,.49,warp) + smoothstep(.362,.495,weft))*.5;
  c *= 1. - .069 * grain * (1. - smoothstep(.018,.09,width));

  float r0 = length(p*vec2(.95,1.0));
  float edge = smoothstep(11.5,15.0,r0);
  float tile = hash2d(floor(q+.5));
  vec3 pink = vec3(.634,.399,.453);
  vec3 sage = vec3(.379,.568,.532);
  vec3 blue = vec3(.384,.448,.606);
  vec3 panel = mix(pink,blue,smoothstep(.36,.62,tile));
  panel = mix(panel,sage,smoothstep(.66,.82,tile));
  panel *= .91 + .18 * fabric + .065 * sin(p.x*5.11)*sin(p.y*5.71);
  c = mix(c,panel,edge*.89);
  float vertical = smoothstep(.470,.486+width*.12,stitch.x) * (1. - smoothstep(.31,.421,fract(p.y*2.75)));
  float horizontal = smoothstep(.470,.486+width*.12,stitch.y) * (1. - smoothstep(.31,.421,fract(p.x*2.57)));
  c = mix(c,vec3(.855,.729,.574), max(vertical,horizontal)*edge*.62);
  float piping = 1. - smoothstep(.022,.056+width,abs(r0-21.84));
  c = mix(c,vec3(.769,.574,.527),.78*piping);
`,E=`
  float a=uv.x,h=uv.y;
  float fiber=noise2d(vec2(a*134.,h*160.));
  float lint=noise2d(vec2(a*12.8,h*25.1));
  vec3 c=mix(vec3(.768,.673,.651),vec3(.588,.620,.741),smoothstep(.03,.57,h));

  // A segmented linen rainbow tucked behind the soft horizon.
  vec2 arch=vec2((a+.79)*.87,h+.101);
  float r=length(arch);
  float top=smoothstep(.224,.232,r)*(1. - smoothstep(.277,.285,r));
  float mid=smoothstep(.174,.181,r)*(1. - smoothstep(.216,.223,r));
  float low=smoothstep(.118,.124,r)*(1. - smoothstep(.164,.171,r));
  c=mix(c,vec3(.788,.495,.518),.79*top);
  c=mix(c,vec3(.857,.659,.444),.76*mid);
  c=mix(c,vec3(.488,.660,.621),.75*low);
  float stitch=1. - smoothstep(.0025,.0055,abs(r-.254));
  stitch*=1. - smoothstep(.42,.64,fract(atan(arch.y,arch.x)*18.2));
  c=mix(c,vec3(.962,.838,.679),.63*stitch);

  float far=.107+.046*sin(a*4.3+.71)+.038*cos(a*6.9);
  far+=.103*exp(-pow(sin((a-.63)*.5)*5.3,2.));
  float y0=h-far;
  vec3 blue=mix(vec3(.377,.416,.578),vec3(.473,.486,.631),lint);
  c=mix(c,blue,1. - smoothstep(-.003,.006,y0));
  float seam=1. - smoothstep(.002,.005,abs(y0+.014));
  seam*=1. - smoothstep(.46,.61,fract(a*37.4));
  c=mix(c,vec3(.767,.717,.741),.61*seam);

  float near=.018+.047*sin(a*5.1-.62)+.023*cos(a*9.6+.42);
  float y1=h-near, d=1. - smoothstep(-.004,.005,y1);
  vec3 sage=mix(vec3(.335,.466,.498),vec3(.458,.578,.568),lint);
  float plaid=sin(a*79.5+1.2)*sin(h*123.);
  c=mix(c,sage*(1. + .044*plaid),d);
  c*=.956+.083*fiber;
`,D=d({name:`Quilt Land`,landscape:()=>f(`Quilt Land`,T,E),furniture:function(e,i){let a=[],s=new o(1,i?7:14,i?4:9),d=new o(1,i?5:10,i?3:6),f=new c(1,1,1,i?7:19),T=new r(1,1,1),E=new n(1,.025,i?3:5,i?10:23);for(let[n,r]of e.solids.entries()){let e=(e,t,r,i,o)=>a.push({shape:e,at:t,size:r,color:i,turn:o,bone:n});if(r.shape.kind===`round`){let t=r.shape.r,a=r.h,o=[m,g,p,h][n%4];e(f,[0,.19,0],[t*.86,.33,t*.86],h),e(s,[0,.69,0],[t,.59,t],o),e(s,[0,1.112,0],[t*.877,.385,t*.877],o),e(E,[0,.539,0],t*.975,v,[-b/2,0,0]),e(E,[0,1.11,0],t*.902,_,[-b/2,0,0]),e(d,[0,a-.022,0],[.168,.03,.168],y);let c=i?6:16;for(let n=0;n<c;n++){let r=C*n/c;e(d,[t*.694*x(r),1.365,t*.694*S(r)],[.024,.019,.024],v)}}else if(r.look===`wall`&&(r.id===`wall-1`||r.id===`wall-2`||r.id===`wall-5`)){e(T,[0,.28,-.045],[3.58,.54,.87],h),e(T,[0,.53,-.045],[3.52,.13,.82],_);for(let t of[-1.58,1.58])e(f,[t,1.96,-.27],[.104,3.72,.104],`#a97e74`),e(d,[t,3.91,-.27],[.186,.19,.166],g);let r=new t;r.moveTo(-1.51,.01),r.lineTo(1.51,.01),r.lineTo(1.51,1.56),r.quadraticCurveTo(1.2,2.21,.02,2.49),r.quadraticCurveTo(-1.1,2.31,-1.51,1.57),r.lineTo(-1.51,.01),e(new l(r,{depth:.295,bevelEnabled:!i,bevelSize:.092,bevelThickness:.086,bevelSegments:i?1:2,curveSegments:i?6:9}),[0,.96,-.22],1,n%2?y:p),e(w([[-1.48,2.48,.182],[-1.13,3.07,.178],[-.57,3.34,.176],[.02,3.422,.172],[.61,3.28,.177],[1.19,3.006,.18],[1.48,2.49,.184]],.03,i?8:24,i?3:5),[0,0,0],1,_);for(let t of[-1.17,-.56,.03,.59,1.17])e(s,[t,1.96,.01],[.567,.817,.276],n%2?`#d9a6ac`:`#a2bdb1`),e(d,[t,1.89,.292],[.107,.088,.037],n%2?h:m);e(w([[-1.48,.9,.153],[-.85,.79,.184],[0,.74,.187],[.85,.79,.184],[1.48,.9,.153]],.036,i?7:22,i?3:5),[0,0,0],1,_);for(let t of[1.24,1.33])e(w(Array.from({length:9},(e,n)=>[-1.38+n*.345,t+.037*x(n*.91),.239]),.015,i?6:16,i?3:4),[0,0,0],1,v)}else if(r.look===`wall`){let t=.2+n%3*.1;e(s,[0,.64,-.041],[1.79,.64,.46],h),e(s,[.02,1.22,-.044],[1.72,.76,.46],m),e(s,[-.98,1.86,-.067],[.8,.93,.46],m),e(s,[.72,2.14,-.1],[.89,1.02,.45],p),e(s,[-.23,2.62+t,-.04],[.97,1.08,.44],p),e(s,[-.32,2.91+t,.015],[.78,.78,.374],_),e(s,[.43,2.34,.097],[.68,.62,.364],_),e(s,[-.88,2.19,.11],[.67,.56,.327],_);for(let t=0;t<3;t++)e(w(Array.from({length:8},(e,n)=>[-1.48+n*.427,.78+t*.39+.11*x(n*.9+t*.7),.401]),.021,i?6:16,i?3:4),[0,0,0],1,t===0?h:v)}else{let{w:t,d:n}=r.shape;e(T,[0,.243,0],[t,.463,n],h),e(s,[0,.687,.04],[t*.493,.428,n*.46],g),e(s,[.116,1.2,-.03],[t*.439,.411,n*.442],`#caa67e`,[0,.3,.09]),e(s,[-.12,1.633,.006],[t*.403,.331,n*.423],_,[0,-.23,-.13]),e(s,[-.22,2.05,.006],[t*.305,.321,n*.315],m,[0,.16,.11]);for(let[t,n,r]of[[.685,1.35,v],[1.2,1.23,_],[1.63,1.14,g]])e(E,[0,t,.038],[n,n*.64,1],r,[-b/2,0,0])}}return u(e,a,.38,.13)},glow:.14,light(){e.uKey.value.set(-.43,.81,.39).normalize(),e.uKeyColor.value.setRGB(1.17,1.05,.92),e.uFillUp.value.setRGB(.47,.55,.67),e.uFillDown.value.setRGB(.33,.27,.37),e.uFront.value.setRGB(.42,.39,.46),e.uRimColor.value.setRGB(1.14,1.03,1.2),e.uHazeColor.value.setRGB(.55,.54,.66),e.uHazeKey.value.setRGB(.78,.65,.62),e.uHaze.value.set(.005,29,.37),e.uSkyLow.value.setRGB(.8,.68,.66),e.uSkyHigh.value.setRGB(.56,.62,.76),e.uShadeTint.value.setRGB(.95,.94,1.08),e.uLightTint.value.setRGB(1.06,1.01,.95),e.uGrade.value.set(1.04,1.03,.11,1),e.uShadeInk.value.set(.057,.035,.075,.045)}});export{D as createWorld};