import{B as e,H as t,R as n,St as r,Wt as i,Y as a,dt as o,et as s,n as c,zt as l}from"./scene-0nP_afjM.js";import{n as u}from"./home-DvjrDgl7.js";import{t as d}from"./away-BSTb4rS5.js";import{r as f,t as p}from"./pieces-Bj5CMFVo.js";var m=`
  #define SHADE_FRAGMENT
  ${n}
  varying vec3 point;
  uniform float flare,clock;
  float hash(vec2 p){vec3 a=fract(p.xyx*.1031);a+=dot(a,a.yzx+33.33);return fract((a.x+a.y)*a.z);}
  float flecks(vec2 p){
    vec2 i=floor(p);
    vec2 f=fract(p); f=f*f*(3.-2.*f);
    return mix(mix(hash(i),hash(i+vec2(1.,0.)),f.x),mix(hash(i+vec2(0.,1.)),hash(i+1.),f.x),f.y);
  }`,h=`
  varying vec3 point;
  void main(){
    point=(modelMatrix*vec4(position,1.)).xyz;
    gl_Position=projectionMatrix*viewMatrix*vec4(point,1.);
  }`;function g(){let t={value:0},n={value:0},o={...e,flare:t,clock:n},s=new r(new a(65,112).rotateX(-Math.PI/2),new l({name:`Frosted steel`,uniforms:o,vertexShader:h,fragmentShader:m+`
    void main(){
      vec2 p=point.xz;
      float r=length(p);
      vec2 q=abs(fract(p*.22)-.5);
      float edge=max(q.x,q.y);
      vec3 steel=mix(vec3(.145,.24,.32),vec3(.175,.29,.34),hash(floor(p*.22)));
      steel*=1.-.38*smoothstep(.481,.496,edge);
      float nut=1.-smoothstep(.012,.025,length(q-vec2(.421)));
      steel+=vec3(.13,.16,.18)*nut;
      float rr=length(p-vec2(0.,-1.));
      vec3 paint=mix(steel,vec3(.36,.61,.66),1.-smoothstep(.034,.087,abs(rr-7.2)));
      float track=smoothstep(.88,.99,cos(atan(p.x,p.y)*48.));
      paint=mix(paint,vec3(.95,.56,.114),(1.-smoothstep(.21,.28,abs(r-21.68)))*(.42+.58*track));
      float frost=flecks(p*.87)*.37+flecks(p*.19)*.53+flecks(p*5.)*.1;
      paint=mix(paint,vec3(.68,.89,1.),smoothstep(16.,30.,r+frost*9.-3.)*.91);
      vec3 c=paint*shadeLight(point,vec3(0.,1.,0.))+flare*vec3(1.3,.41,.09)*exp(-rr*.24);
      gl_FragColor=vec4(shadeFinish(c,point),1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`}));s.position.y=-.055;let c=new r(new i(106,40,22),new l({name:`Salmon and turquoise dawn`,side:1,depthWrite:!1,uniforms:o,vertexShader:h,fragmentShader:m+`
    void main(){
      vec3 v=normalize(point-cameraPosition);
      float t=smoothstep(-.065,.45,v.y);
      vec3 c=mix(vec3(1.,.46,.32),vec3(.063,.35,.62),t);
      c=mix(c,vec3(.039,.084,.35),smoothstep(.31,.92,v.y));
      vec2 uv=vec2(atan(v.x,-v.z),v.y);
      float sun=distance(uv,vec2(-.65,.14));
      c+=vec3(.86,.68,.3)*(exp(-sun*6.)+1.-smoothstep(.126,.131,sun));
      vec2 p=uv*vec2(1.8,7.)+vec2(clock*.018,0.);
      float clouds=.76*flecks(p)+.24*flecks(p*2.9);
      c=mix(c,vec3(1.,.78,.68),smoothstep(.59,.72,clouds)*.76*(1.-smoothstep(.14,.61,v.y)));
      float distant=abs(fract(uv.x*2.6)-.5)*.27+flecks(vec2(uv.x*12.,6.))*.046-.041;
      c=mix(c,mix(vec3(.31,.42,.59),vec3(.84,.87,.97),smoothstep(distant-.046,distant-.041,v.y)),1.-smoothstep(distant,distant+.003,v.y));
      c+=flare*vec3(.19,.085,.044);
      gl_FragColor=vec4(shadeGrade(c),1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`}));return c.frustumCulled=!1,c.renderOrder=-1,{floor:s,sky:c,frame(e,r,i){n.value=r,t.value+=(Number(i)-t.value)*(1-Math.exp(-e*(i?11:2.3)))},dispose(){for(let e of[s,c])e.geometry.dispose(),e.material.dispose()}}}function _(e,n){let a=[],o=[...e.solids],c=d(o),l=p(o.length,{rim:.46,gloss:.58}),u=new t,m=new s(1,1,1,n?14:22),h=new i(1,n?8:14,n?5:8),g=`#343959`,_=`#e0efef`,v=`#e74932`,y=`#ffca54`,b=`#4398bc`;for(let[e,t]of o.entries()){let n=(t,n,r,i,o,s,c,l=0,d=0)=>a.push({bone:e,shape:u,at:[t,n,r],size:[i,o,s],turn:[0,0,l],color:c,glow:d}),r=(t,n,r,i,o)=>a.push({bone:e,shape:m,at:[t,n,0],size:[r,i,r],color:o});if(t.shape.kind===`round`){let e=t.shape.r;r(0,.72,e*.8,1.44,g);for(let t=0;t<3;t++)r(0,.29+t*.48,e,.3,t===1?_:b);r(0,1.46,e*.89,.092,y),r(0,1.52,e*.73,.061,g),n(0,1.56,0,1.27,.079,.34,_),n(0,1.56,0,.34,.078,1.27,_)}else if(t.look===`wall`){for(let e of[-1,1]){n(e*1.59,2.14,0,.34,4.26,.75,v),n(e*1.59,4.32,0,.35,.19,.57,y,0,.85);for(let t=0;t<3;t++)n(0,.74+t*1.33,e*.198,3.39,.14,.126,_,e*.387)}for(let e=0;e<4;e++)n(0,.123+e*1.33,0,3.57,.22,.89,g);n(0,2.1,0,.55,3.83,.65,v);for(let e of[-1,1])for(let t=0;t<4;t++)n(0,.44+t*.94,e*.334,.56,.44,.018,_)}else{n(0,.24,0,3,.48,2,g);for(let t of[-1,1]){let n=t*.717;r(n,1.34,.677,2.29,_);for(let e of[1,2])r(n,e,.686,.25,v);a.push({bone:e,shape:h,at:[n,2.45,0],size:[.676,.41,.676],color:b}),r(n,2.89,.21,.21,g)}}}let x=new r(f(a),l.material);return x.frustumCulled=!1,{mesh:x,frame(e,t){c.frame(e,t),o.forEach((e,t)=>{let n=l.bones[t];n.makeRotationY(-e.turn),n.elements[5]=1-.999*c.gone[t],n.setPosition(e.pos[0],-.08*c.gone[t],e.pos[2])})},dispose(){x.geometry.dispose(),x.material.dispose()}}}var v=async({tier:t,spec:n,rest:r})=>{let i=new o,a=[],s=e=>(a.push(e),e),l=()=>{for(let e of a)e.dispose();i.clear()},f=t===`low`,p=c(t);p.catch(()=>{});try{let t=s(g());await r(.18);let a=s(_(n,f));await r(.42),await r(.62);let o=await p,c=s(u(o,n,.52)),{pos:m,turn:h,w:v,d:y,h:b}=n.jail,x=d([{id:`jail`,look:`jail`,pos:m,turn:h,h:b,shape:{kind:`box`,w:v,d:y}}],()=>.9);return i.name=`Rocket Yard`,i.add(t.floor,t.sky,a.mesh,c.root),{root:i,bytes:o.bytes,glow:.21,jailOpens:!0,light(){e.uKey.value.set(-.81,.68,.49).normalize(),e.uKeyColor.value.setRGB(1.29,1.01,.84),e.uFillUp.value.setRGB(.53,.51,.78),e.uFillDown.value.setRGB(.33,.22,.44),e.uFront.value.setRGB(.57,.41,.45),e.uRimColor.value.setRGB(.9,1.13,1.6),e.uHazeColor.value.setRGB(.42,.51,.66),e.uHazeKey.value.setRGB(.97,.56,.33),e.uHaze.value.set(.015,22,.54),e.uSkyLow.value.set(`#6e5a99`),e.uSkyHigh.value.set(`#3d3282`),e.uShadeTint.value.setRGB(.84,.87,1.14),e.uLightTint.value.setRGB(.95,1,1.07),e.uGrade.value.set(1.08,1.04,.23,1),e.uShadeInk.value.set(.12,.04,.13,0)},frame(e,n,r,i,o,s){a.frame(e,s),t.frame(e,o,n.boss?.act===`ignite`||n.boss?.act===`ascent`&&n.boss.t<.72),x.frame(e,s),c.hideJail(x.gone[0]),c.frame(e,n,r,o)},setTier(){},dispose:l}}catch(e){throw await p.catch(()=>{}),l(),e}};export{v as createWorld};