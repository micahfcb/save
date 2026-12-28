import{B as e,H as u,R as n,St as r,Wt as i,Y as a,et as o,pt as s,zt as c}from"./scene-0nP_afjM.js";import{n as l,t}from"./arena-C-jo7qYv.js";import"./pieces-Bj5CMFVo.js";var d=`
  #define SHADE_FRAGMENT
  ${n}
  varying vec3 atWorld;
  float gardenHash(vec2 p){vec3 a=fract(p.xyx*.1031);a+=dot(a,a.yzx+33.33);return fract((a.x+a.y)*a.z);}
  float gardenNoise(vec2 p){
    vec2 i=floor(p);
    vec2 f=fract(p); f=f*f*(3.-2.*f);
    return mix(mix(gardenHash(i),gardenHash(i+vec2(1.,0.)),f.x),mix(gardenHash(i+vec2(0.,1.)),gardenHash(i+1.),f.x),f.y);
  }`,f=`
  varying vec3 atWorld;
  void main(){
    atWorld=(modelMatrix*vec4(position,1.)).xyz;
    gl_Position=projectionMatrix*viewMatrix*vec4(atWorld,1.);
  }`,p=t({name:`Chess Garden`,landscape:function(){let u=new r(new a(48,128).rotateX(-Math.PI/2),new c({name:`Clipped lawn`,uniforms:e,vertexShader:f,fragmentShader:d+`
    void main(){
      vec2 p=atWorld.xz;
      float r=length(p);
      float a=atan(p.x,p.y);
      float detail=gardenNoise(p*3.);
      float wash=gardenNoise(p*.58);
      float softEdge=.5+.5*cos((p.x+p.y)*.71);
      vec3 lawn=mix(vec3(.073,.28,.18),vec3(.29,.57,.21),.16+.29*detail+.17*wash+.2*softEdge);
      float angle=floor(a*12.7324);
      float band=abs(r-20.83);
      float vein=sin((p.x*1.33+p.y+wash+.15*detail)*6.);
      vec3 marble=mix(vec3(.14,.235,.214),vec3(.87,.72,.52),mod(angle,2.));
      marble*=.96+.044*vein;
      vec3 c=mix(lawn,marble,1.-smoothstep(.88,.94,band));
      c=mix(c,vec3(.98,.61,.16),1.-smoothstep(.046,.12,abs(band-.91)));
      c*=1.-.17*smoothstep(10.,21.,r)*smoothstep(.13,.42,gardenNoise(p*vec2(.54,.18)));
      // Inlay the same five squares that the simulation uses for every slide.
      vec2 board=(p+vec2(0.,1.))/3.05;
      float edge=max(abs(board.x),abs(board.y))-2.5;
      vec2 tile=floor(board+.5);
      vec2 uv=abs(board-tile);
      float gap=.5-max(uv.x,uv.y);
      float aa=clamp(.65*fwidth(edge),.004,.04);
      vec3 ivory=vec3(.96,.832,.59);
      vec3 malachite=vec3(.043,.202,.195);
      vec3 brass=vec3(.91,.475,.117);
      vec3 stone=mix(ivory,malachite,mod(tile.x+tile.y,2.));
      stone*=.88+.105*wash+.065*detail+.028*vein;
      stone=mix(vec3(.029,.06,.09),stone,smoothstep(.002,.009+aa,gap));
      stone+=.13*(1.-smoothstep(.0,aa,abs(gap-.023)))*step(0.,(board-tile).y);
      vec3 rim=mix(vec3(.16,.055,.026),brass,1.-smoothstep(.01,.016+aa,abs(abs(edge-.045)-.037)));
      c=mix(c,mix(stone,rim,smoothstep(-aa,aa,edge)),1.-smoothstep(.095,.099+aa,edge));
      gl_FragColor=vec4(shadeFinish(c*shadeLight(atWorld,vec3(0.,1.,0.)),atWorld),1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`}));u.position.y=-.055;let n=new r(new i(110,32,20),new c({name:`Golden hour above the garden`,side:1,depthWrite:!1,uniforms:e,vertexShader:f,fragmentShader:d+`
    void main(){
      vec3 v=normalize(atWorld-cameraPosition);
      vec2 uv=vec2(atan(v.x,-v.z),v.y);
      vec3 c=mix(vec3(1.,.69,.37),vec3(.26,.59,.92),smoothstep(.032,.61,uv.y));
      float sun=length(uv-vec2(-.72,.216));
      c+=vec3(.95,.55,.18)*exp(-sun*4.3)+vec3(.94,.95,.72)*(1.-smoothstep(.091,.098,sun));
      float clouds=gardenNoise(uv*vec2(2.,10.))*.76+gardenNoise(uv*vec2(6.,29.))*.24;
      c=mix(c,vec3(1.,.87,.61),.58*smoothstep(.59,.67,clouds));
      float ridge=.013+.128*gardenNoise(vec2(uv.x*3.,-4.));
      c=mix(c,vec3(.21,.41,.31),1.-smoothstep(ridge,ridge+.008,uv.y));
      float j=uv.x*5.093;
      float h=.135+.245*gardenHash(vec2(floor(j),1.22));
      float tip=length(vec2((fract(j)-.5)*4.,(uv.y-.021)/h));
      c=mix(c,vec3(.074,.256,.183),1.-smoothstep(.94,1.,tip));
      gl_FragColor=vec4(shadeGrade(c),1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`}));return n.frustumCulled=!1,n.renderOrder=-1,{floor:u,sky:n,dispose(){for(let e of[u,n])e.geometry.dispose(),e.material.dispose()}}},furniture:function(e,n){let r=[],a=[...e.solids],c=new u,t=new o(1,1,1,n?16:24),d=new o(.56,1,1,n?16:24),f=new i(1,n?10:16,n?6:10),p=new s(1,+!n),m=`#247267`,h=`#275161`,g=`#ffebc9`,_=`#d99043`;for(let[e,u]of a.entries()){let n=(u,n,i,a,o,s,l)=>r.push({bone:e,shape:c,at:[u,n,i],size:[a,o,s],color:l}),i=(u,n,i,a,o=t)=>r.push({bone:e,shape:o,at:[0,u,0],size:[n,i,n],color:a}),a=(u,n,i,a,o,s=f)=>r.push({bone:e,shape:s,at:[u,n,i],size:a,color:o});if(u.shape.kind===`round`){let n=u.shape.r;i(.17,n,.39,h),i(.41,n*.94,.16,_),i(.7,n*.89,.51,m,d),i(.95,n*.78,.19,g),i(1.16,n*.69,.24,h),i(1.32,n*.69,.14,_),i(1.407,n*.59,.067,m);for(let u=0;u<6;u++){let i=u*Math.PI/3;r.push({bone:e,shape:c,at:[n*.55*Math.sin(i),1.433,n*.55*Math.cos(i)],turn:[0,i,0],size:[.36,.142,.31],color:g})}}else if(u.look===`wall`){n(0,.34,0,3.61,.71,.95,h),n(0,.71,0,3.65,.11,1,g),n(0,2.28,0,3.48,3.24,.73,m);for(let e of[-1,1])n(e*1.57,2.06,0,.282,3.82,.88,`#83b970`),a(e*1.57,4.08,0,.299,`#a6c768`,p);for(let e=-2;e<=2;e++){a(e*.57,3.9-.089*Math.abs(e),0,.521,e%2?`#589853`:`#76ad65`,p);for(let u of[-1,1]){let n=2.93-.24*e*e;a(e*.57,n,u*.371,.169,e%2?`#ef927c`:`#ffe988`,p),a(e*.57+.156,n+.161,u*.37,.135,`#8dc765`,p)}}}else{n(0,.31,0,2.98,.62,1.9,h),n(0,.68,0,3,.15,2,_),n(0,.99,0,2.92,.52,1.88,g);for(let e of[-1,1])a(e*.7,1.68,0,.78,m,p),a(e*.7,2.31,0,.609,`#76ad65`,p),a(e*.7,2.921,0,.138,_)}}return l(e,r,.26,.26)},glow:.21,light(){e.uKey.value.set(-.85,.52,-.32).normalize(),e.uKeyColor.value.setRGB(1.36,1.12,.74),e.uFillUp.value.setRGB(.53,.51,.78),e.uFillDown.value.setRGB(.33,.22,.44),e.uFront.value.setRGB(.57,.41,.45),e.uRimColor.value.setRGB(.9,1.13,1.6),e.uHazeColor.value.setRGB(.48,.52,.34),e.uHazeKey.value.setRGB(.91,.67,.31),e.uHaze.value.set(.015,22,.54),e.uSkyLow.value.set(`#f3c291`),e.uSkyHigh.value.set(`#7d9ee8`),e.uShadeTint.value.setRGB(.84,.87,1.14),e.uLightTint.value.setRGB(.95,1,1.07),e.uGrade.value.set(1.08,1.04,.23,1),e.uShadeInk.value.set(.12,.04,.13,0)}});export{p as createWorld};