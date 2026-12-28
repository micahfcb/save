import{B as e,Bt as t,H as n,Jt as r,St as i,_t as a,et as o,ot as s}from"./scene-0nP_afjM.js";import{n as c,r as l}from"./pieces-Bj5CMFVo.js";import{n as u,t as d}from"./arena-C-jo7qYv.js";import{t as f}from"./panorama-D54lWBAq.js";var p=`#e0ceaa`,m=`#f0dfb9`,h=`#c5ae8a`,g=`#bd9a65`,_=`#826a50`,v=`#5b7770`,y=`#718579`,b=`#52666b`,x=`#e3ab74`,{PI:S,sin:C,cos:w}=Math,T=d({name:`Domino Town`,landscape:function(e){let t=f(`Domino Town`,`
  float px=max(.015,length(fwidth(p))*.38);
  vec2 fiber=vec2(p.x*.895+p.y*.446,p.y*.895-p.x*.446);
  float dense=noise2d(fiber*vec2(3.8,18.3));
  float nap=noise2d(fiber*vec2(15.7,7.1));
  float thread=1. - smoothstep(.018,.126,px);
  float wash=noise2d(p*.178)*.56+.44*noise2d(p*.569+.24);
  float glow=exp(-pow((p.x+5.7)/10.3,2.)-pow((p.y+5.9)/15.8,2.));
  vec3 c=mix(vec3(.032,.107,.086),vec3(.075,.190,.121),wash*.71+.15);
  c*=.945+thread*(.102*dense+.056*nap);
  c+=vec3(.074,.066,.023)*glow;

  // The city streets are sewn into the outer cloth, beyond the domino run.
  float quilt=smoothstep(11.8,18.2,r);
  vec2 d=abs(fract(fiber*vec2(.296,.348)+.5)-.5);
  float stitch=1. - smoothstep(.015,.052+px*.16,min(d.x,d.y));
  float edge=1. - smoothstep(.033,.088+px*.43,abs(r-20.96));
  c=mix(c,vec3(.094,.174,.120)+vec3(.041,.050,.020)*wash,quilt*.54);
  c+=vec3(.051,.042,.025)*quilt*stitch*.50;
  c=mix(c,vec3(.327,.283,.154),edge*.77);
  float side=smoothstep(21.26,21.58,r);
  float grain=noise2d(vec2(atan(p.y,p.x)*16.3,r*1.53));
  vec3 walnut=mix(vec3(.139,.070,.056),vec3(.257,.128,.089),grain);
  float chamfer=1. - smoothstep(.082,.236+px*.24,abs(r-22.17));
  walnut=mix(walnut,vec3(.399,.258,.123),chamfer*.65);
  c=mix(c,walnut,side);
  float board=smoothstep(23.07,23.65,r);
  vec3 wood=mix(vec3(.102,.094,.082),vec3(.163,.142,.109),wash);
  c=mix(c,wood,board);
`,`
  float a=uv.x,h=uv.y;
  float light=exp(-pow(sin((a+.88)*.5)*5.5,2.)-pow((h-.307)*3.85,2.));
  float cool=exp(-pow(sin((a-.82)*.5)*5.4,2.)-pow((h-.341)*4.49,2.));
  vec3 c=mix(vec3(.226,.274,.215),vec3(.069,.153,.153),smoothstep(.021,.78,h));
  c+=vec3(.376,.267,.117)*light+vec3(.063,.119,.112)*cool;
  float az=a*.92;
  float depth1=.089+.045*sin(a*3.07+.66)+.017*cos(a*8.91-.67);
  float depth2=.039+.021*cos(a*3.94-.23)+.019*sin(a*9.7+.75);
  float dust=noise2d(vec2(a*27.3,h*149.2));
  vec3 far=mix(vec3(.175,.223,.185),vec3(.328,.326,.239),dust*.49+.25*light);
  vec3 near=mix(vec3(.087,.159,.152),vec3(.212,.258,.194),dust*.52+.19*light);
  c=mix(c,far,1. - smoothstep(depth1-.007,depth1+.012,h));
  c=mix(c,near,1. - smoothstep(depth2-.008,depth2+.012,h));
  float cloud=noise2d(vec2(az*9.3,h*21.4));
  float high=exp(-pow((h-.453-.051*sin(a*2.3-.4))/.075,2.));
  c=mix(c,vec3(.482,.462,.323),smoothstep(.49,.76,cloud)*high*(.29+.14*light));
  c*=.959+.082*dust;
`),r=new i(l(function(e){let t=[],r=new n,i=e?25:32;for(let n=0;n<i;n++){if(n%7==3)continue;let a=n*S*2/i+.14+.055*C(n*7.142),o=25.92+2.55*w(n*1.32),s=a+.104*C(n*2.6),c=o*C(a),l=o*w(a),u=w(s),d=C(s),f=1.88+1.66*(.5+.5*w(n*2.16)),v=1.35+1.1*(.5+.5*C(n*3.1)),T=2.71+3.82*(.5+.5*w(n*1.74))**1.9+(n%9==1?1.22:0),E=n%4==1?h:n%4==3?m:p,D=n%3==0?_:y,O=(e,n,i,a,o,f,p,m=0,h=0)=>{t.push({shape:r,at:[c+u*e+d*i,n,l-d*e+u*i],size:[a,o,f],turn:[0,s+m,0],color:p,glow:h})};O(0,.177,0,f+.231,.337,v+.26,D),O(0,T*.437,0,f,T*.84,v,E);let k=n%2?.76:.68;O(-.025*f,T*.856,0,f*k,T*.181,v*.773,E),O(-.042*f,T*.968,0,f*.553,T*.109,v*.585,m),O(-.042*f,T*1.019,0,f*.467,.083,v*.497,g),n%3==0&&O(-.044*f,T*1.059,0,f*.129,T*.109,v*.147,m);for(let t of e?[-1]:[-1,1]){O(0,T*.773,t*v*.502,f*.985,.069,.035,g);for(let e of[-1,0,1])O(e*f*.255,T*.45,t*v*.501,f*.112,T*.494,.034,b),O(e*f*.255,T*.702,t*v*.519,f*.121,.055,.033,m),O(e*f*.255,T*.577,t*v*.518,f*.12,.043,.033,h);O((n%3-.95)*f*.164,T*.857,t*v*.381,f*.179,T*.092,.032,n%3?y:x,0,.043)}}return t}(e)),c({gloss:.17,rim:.38}));return r.name=`ivory skyline`,t.floor.add(r),{...t,dispose(){r.geometry.dispose(),r.material.dispose(),t.dispose()}}},furniture:function(e,i){let c=[],l=new n(1,1,1),d=function(e){let n=[[-1.713,.058],[1.713,.058],[1.714,2.964],[1.461,2.964],[1.457,3.356],[1.194,3.356],[1.191,3.767],[.802,3.767],[.798,4.188],[.433,4.188],[.43,4.324],[-.427,4.324],[-.43,4.188],[-.799,4.188],[-.802,3.767],[-1.19,3.767],[-1.195,3.356],[-1.457,3.356],[-1.462,2.964],[-1.713,2.964]],r=new t;for(let[e,[t,i]]of n.entries())e===0?r.moveTo(t,i):r.lineTo(t,i);return r.closePath(),new s(r,{depth:.685,curveSegments:1,bevelEnabled:!0,bevelSize:.048,bevelThickness:.05,bevelSegments:e?1:2})}(i),f=function(e){let n=new t;return n.moveTo(-1.36,-.38),n.lineTo(1.36,-.38),n.lineTo(1.36,.22),n.lineTo(1.05,.22),n.lineTo(1.05,.48),n.lineTo(.54,.48),n.lineTo(.54,.7),n.lineTo(-.54,.7),n.lineTo(-.54,.48),n.lineTo(-1.05,.48),n.lineTo(-1.05,.22),n.lineTo(-1.36,.22),n.closePath(),new s(n,{depth:.08,curveSegments:1,bevelEnabled:!0,bevelSize:.038,bevelThickness:.036,bevelSegments:e?1:2})}(i),T=new o(1,1,1,i?6:12),E=new o(1,1,1,i?12:25),D=new a([[0,.037],[.938,.037],[1,.119],[1,.254],[.93,.315],[.875,.413],[.872,1.074],[.942,1.163],[.991,1.319],[.97,1.432],[.855,1.489],[.74,1.489],[.689,1.357],[0,1.357]].map(([e,t])=>new r(e,t)),i?13:31);for(let[t,n]of e.solids.entries()){let e=(e,n,r,i,a,o=0)=>c.push({shape:e,at:n,size:r,color:i,turn:a,bone:t,glow:o});if(n.shape.kind===`round`){let{r}=n.shape,a=i?9:15;e(D,[0,0,0],[r,1,r],t%2?p:h),e(E,[0,.176,0],[r*.994,.119,r*.994],y),e(E,[0,1.414,0],[r*.947,.101,r*.947],m),e(E,[0,1.471,0],[r*.687,.042,r*.687],v),e(E,[0,1.497,0],[r*.467,.023,r*.467],g);for(let t=0;t<a;t++){let n=S*2*t/a;e(l,[r*.883*C(n),.728,r*.883*w(n)],[.116,.751,.107],t%3?m:h,[0,n,0]),t%3==0&&e(l,[r*.934*C(n),.745,r*.934*w(n)],[.069,.498,.039],g,[0,n,0])}for(let t of[0,S*2/3,S*4/3])e(T,[r*.327*C(t),1.514,r*.327*w(t)],[.122,.025,.122],`#475a5c`)}else if(n.look===`wall`){e(d,[0,0,-.341],1,t%2?p:h),e(l,[0,.212,0],[3.573,.402,.888],t%2?v:_),e(l,[0,.456,0],[3.51,.116,.851],g),e(l,[0,1.958,.377],[2.957,2.745,.114],t%2?h:p);for(let t of i?[.447]:[-.438,.447])e(l,[0,1.322,t],[2.78,.055,.057],_),e(l,[0,2.964,t],[3.381,.087,.079],m),e(l,[0,3.357,t],[2.896,.067,.077],g),e(l,[0,3.781,t],[2.272,.09,.071],m),e(l,[0,4.199,t],[1.548,.083,.076],g);for(let t of[-1.361,-.824,.824,1.361])e(l,[t,1.865,.456],[.176,2.533,.089],m);for(let n of[-1.076,-.552,0,.553,1.076]){let r=n===0?3.682:Math.abs(n)<1?3.329:2.962;e(l,[n,(1.44+r)*.5,.424],[.25,r-1.44,.053],t%2?b:v),e(l,[n,(1.44+r)*.5,.468],[.043,r-1.44,.036],g);for(let t of[1.712,2.085,2.461,2.826,3.198,3.553])t>r||i&&(t===2.085||t===2.826)||e(l,[n,t,.465],[.289,.046,.053],m)}let n=t%3==1?.635:.485;for(let r of[-.868,0,.868])e(l,[r,.907,.433],[n,.753,.066],b),e(l,[r,1.295,.486],[n+.108,.078,.103],g),e(T,[r,1.137,.493],[.077,.049,.077],t%2?x:m,[S/2,0,0],.04);e(l,[0,4.344,.01],[.242,.109,.295],_),e(l,[0,4.43,.011],[.062,.1,.054],g)}else{let{w:r,d:i}=n.shape;e(l,[0,.207,0],[r,.395,i],v),e(l,[0,.529,0],[r*.969,.278,i*.963],g),e(l,[0,1.486,0],[r*.873,1.785,i*.882],t%2?h:p),e(l,[0,2.419,0],[r*.964,.182,i*.966],m),e(l,[0,2.615,0],[r*.848,.239,i*.801],h),e(l,[0,2.8,0],[r*.627,.162,i*.581],m),e(l,[0,2.905,0],[r*.524,.084,i*.509],g);for(let t of[-.461*i,.457*i]){e(f,[0,1.922,t],1,m,t<0?[0,S,0]:[0,0,0]),e(l,[0,.841,t],[r*.655,.483,.07],v);for(let[n,r]of[-.902,-.451,0,.451,.902].entries())e(l,[r,1.452,t*1.09],[.135,.846,.07],n%2?g:b),e(l,[r,1.918,t*1.111],[.245,.055,.095],g);e(l,[0,1.141,t*1.105],[r*.802,.042,.073],g),e(T,[0,2.164,t*1.078],[.169,.035,.167],v,[S/2,0,0])}}}return u(e,c,.51,.25)},glow:.12,light(){e.uKey.value.set(-.477,.737,.481).normalize(),e.uKeyColor.value.setRGB(1.22,1.097,.872),e.uFillUp.value.setRGB(.358,.493,.504),e.uFillDown.value.setRGB(.25,.28,.24),e.uFront.value.setRGB(.359,.374,.338),e.uRimColor.value.setRGB(1.35,1.19,.84),e.uHazeColor.value.setRGB(.311,.404,.348),e.uHazeKey.value.setRGB(.623,.546,.364),e.uHaze.value.set(.0043,27,.39),e.uSkyLow.value.setRGB(.442,.473,.35),e.uSkyHigh.value.setRGB(.138,.257,.25),e.uShadeTint.value.setRGB(.949,1.019,.994),e.uLightTint.value.setRGB(1.067,1.036,.944),e.uGrade.value.set(1.052,1.042,.167,1),e.uShadeInk.value.set(.051,.062,.041,.103)}});export{T as createWorld};