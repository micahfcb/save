import{B as e,H as t,R as n,St as f,Wt as i,Y as a,dt as o,et as s,n as c,zt as l}from"./scene-0nP_afjM.js";import{n as u}from"./home-DvjrDgl7.js";import{t as d}from"./away-BSTb4rS5.js";import{r,t as p}from"./pieces-Bj5CMFVo.js";var m=`
  varying vec3 point;
  void main(){
    point=(modelMatrix*vec4(position,1.)).xyz;
    gl_Position=projectionMatrix*viewMatrix*vec4(point,1.);
  }`,h=`
  #define SHADE_FRAGMENT
  ${n}
  varying vec3 point;
  uniform float bedtime,seconds;
  float randomCell(vec2 p){return fract(52.982*fract(dot(p,vec2(.06711,.00583))));}
`;function g(){let t={value:0},n={value:0},o={...e,bedtime:t,seconds:n},s=new f(new a(48,112).rotateX(-Math.PI/2),new l({name:`Sateen and piping`,uniforms:o,vertexShader:m,fragmentShader:h+`
    void main(){
      vec2 p=point.xz;
      float r=length(p);
      vec2 uv=mat2(.7071,-.7071,.7071,.7071)*p*.29;
      vec2 seam=abs(fract(uv)-.5);
      float edge=.5-max(seam.x,seam.y);
      float check=mod(floor(uv.x)+floor(uv.y),2.);
      vec3 rgb=mix(vec3(.205,.19,.42),vec3(.225,.24,.49),check);
      rgb*=.88+.12*smoothstep(0.,.11,edge);
      float piping=(1.-smoothstep(.004,.014,abs(edge-.021)))*step(.45,fract((uv.x+uv.y)*11.));
      rgb+=vec3(.071,.058,.084)*piping;
      vec2 beam=mat2(.9,.436,-.436,.9)*(p+vec2(3.,7.));
      float windowLight=(1.-smoothstep(6.9,8.0,abs(beam.x)))*(1.-smoothstep(13.,14.4,abs(beam.y)));
      windowLight*=smoothstep(.13,.52,abs(beam.x))*smoothstep(.25,.75,abs(beam.y));
      rgb+=vec3(.072,.122,.222)*windowLight;
      rgb+=vec3(.27,.108,.04)*(1.-bedtime)*exp(-.023*dot(p-vec2(6.,0.),p-vec2(6.,0.)));
      rgb=mix(rgb,vec3(.124,.089,.222),smoothstep(21.55,22.25,r));
      rgb=mix(rgb,vec3(.83,.56,.4),1.-smoothstep(.05,.12,abs(r-21.76)));
      gl_FragColor=vec4(shadeFinish(rgb*shadeLight(point,vec3(0.,1.,0.)),point),1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`}));s.position.y=-.058;let c=new f(new i(96,32,18),new l({name:`Midnight windows`,side:1,depthWrite:!1,uniforms:o,vertexShader:m,fragmentShader:h+`
    void main(){
      vec3 v=normalize(point-cameraPosition);
      float az=atan(v.x,-v.z);
      vec2 uv=vec2(az*1.27324,v.y);
      vec2 pane=vec2(abs(fract(uv.x)-.5),uv.y);
      float night=smoothstep(.0,.66,uv.y);
      vec3 rgb=mix(vec3(.19,.22,.51),vec3(.016,.013,.096),night);
      vec2 st=uv*vec2(13.,18.);
      float h=randomCell(floor(st));
      vec2 q=fract(st)-vec2(.22+.56*h,.48+.16*sin(h*49.));
      float star=1.-smoothstep(.03,.111,length(q));
      rgb+=vec3(1.,.89,.6)*step(.77,h)*star*(.81+.19*sin(seconds*1.56+53.*h));
      vec2 m=vec2(az-.519,(v.y-.36)*1.12);
      rgb+=vec3(.37,.32,.16)*exp(-10.*length(m));
      float moon=(1.-smoothstep(.124,.129,length(m)))*smoothstep(.107,.113,length(m-vec2(.063,.043)));
      rgb=mix(rgb,vec3(1.,.84,.47),moon);
      float bar=max(1.-smoothstep(.012,.015,pane.x),1.-smoothstep(.009,.012,abs(pane.y-.29)));
      float wall=max(smoothstep(.422,.43,pane.x),1.-smoothstep(-.012,.004,pane.y));
      rgb=mix(rgb,vec3(.19,.097,.218),max(wall,bar*.84));
      rgb*=1.-bedtime*.16;
      gl_FragColor=vec4(shadeGrade(rgb),1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`}));return c.frustumCulled=!1,c.renderOrder=-1,{floor:s,sky:c,frame(e,f,i){n.value=f,t.value+=(Number(i)-t.value)*(1-Math.exp(-e*4.2))},dispose(){for(let e of[s,c])e.geometry.dispose(),e.material.dispose()}}}function _(e,n){let a=[],o=[...e.solids],c=d(o),l=p(o.length,{rim:.66,gloss:.24}),u=new t,m=new s(1,1,1,n?16:24),h=new i(1,n?8:12,n?5:7),g=`#f7c58b`,_=`#ac4667`,v=`#764057`;for(let[e,t]of o.entries()){let n=(t,n,f,i,o,s,c)=>a.push({bone:e,shape:u,at:[t,n,f],size:[i,o,s],color:c}),f=(t,n,f,i,o,s,c,l=0)=>a.push({bone:e,shape:h,at:[t,n,f],size:[i,o,s],color:c,glow:l});if(t.shape.kind===`round`){let n=t.shape.r;for(let t=0;t<5;t++)a.push({bone:e,shape:m,at:[0,.128+t*.24,0],size:[n,.242,n],color:t%2?_:`#ffd4ac`});f(0,1.18,0,n*1.05,.39,n*1.05,_),f(0,1.57,0,.14,.046,.14,g)}else if(t.look===`wall`){n(0,1.98,0,3.49,3.96,.59,v),f(0,3.88,0,1.78,.52,.33,v);for(let e of[-1,1]){n(e*1.63,2,0,.25,4.09,.83,g),f(e*1.63,4.17,0,.235,.235,.23,g,.14),n(0,2.01,e*.31,3.01,3.9,.14,`#7455ac`);for(let t of[-1,0,1])for(let n of[-1,0,1]){let i=2.07+n*1.16;f(t*.98,i,e*.36,.607,.738,.096,`#937ccc`),f(t*.98,i,e*.461,.079,.079,.033,g)}}}else{n(0,1.23,0,2.91,2.41,1.96,`#417b96`),n(0,2.56,0,3,.33,2.03,`#aadce4`);for(let e of[-1,1])n(e*1.035,1.37,0,.22,2.77,2.059,v),n(0,2.12,e*1.02,.58,.66,.09,g),n(0,2.15,e*1.08,.13,.3,.033,v),f(e*.69,2.677,0,.63,.29,.8,e<0?`#fac6a0`:`#e8899d`)}}let y=new f(r(a),l.material);return y.frustumCulled=!1,{mesh:y,frame(e,t){c.frame(e,t),o.forEach((e,t)=>{let n=l.bones[t];n.makeRotationY(-e.turn),n.elements[5]=1-.999*c.gone[t],n.setPosition(e.pos[0],-.08*c.gone[t],e.pos[2])})},dispose(){y.geometry.dispose(),y.material.dispose()}}}var v=async({tier:t,spec:n,rest:f})=>{let i=new o,a=[],s=e=>(a.push(e),e),l=()=>{for(let e of a)e.dispose();i.clear()},r=t===`low`,p=c(t);p.catch(()=>{});try{let t=s(g());await f(.18);let a=s(_(n,r));await f(.42),await f(.62);let o=await p,c=s(u(o,n,.52)),{pos:m,turn:h,w:v,d:y,h:b}=n.jail,x=d([{id:`jail`,look:`jail`,pos:m,turn:h,h:b,shape:{kind:`box`,w:v,d:y}}],()=>.9);return i.name=`Pajama Party`,i.add(t.floor,t.sky,a.mesh,c.root),{root:i,bytes:o.bytes,glow:.21,jailOpens:!0,light(){e.uKey.value.set(-.53,.83,-.43).normalize(),e.uKeyColor.value.setRGB(.9,1.03,1.32),e.uFillUp.value.setRGB(.53,.51,.78),e.uFillDown.value.setRGB(.33,.22,.44),e.uFront.value.setRGB(.57,.41,.45),e.uRimColor.value.setRGB(.9,1.13,1.6),e.uHazeColor.value.setRGB(.2,.16,.37),e.uHazeKey.value.setRGB(.57,.48,.86),e.uHaze.value.set(.015,22,.54),e.uSkyLow.value.set(`#6e5a99`),e.uSkyHigh.value.set(`#3d3282`),e.uShadeTint.value.setRGB(.84,.87,1.14),e.uLightTint.value.setRGB(.95,1,1.07),e.uGrade.value.set(1.08,1.04,.23,1),e.uShadeInk.value.set(.12,.04,.13,0)},frame(e,n,f,i,o,s){a.frame(e,s),t.frame(e,o,n.boss?.act===`snore`||n.boss?.x.dark===1),x.frame(e,s),c.hideJail(x.gone[0]),c.frame(e,n,f,o)},setTier(){},dispose:l}}catch(e){throw await p.catch(()=>{}),l(),e}};export{v as createWorld};