import{B as e,H as l,R as n,St as r,Wt as i,Y as a,et as o,zt as s}from"./scene-0nP_afjM.js";import{n as c,t}from"./arena-C-jo7qYv.js";var u=`
  #define SHADE_FRAGMENT
  ${n}
  varying vec3 atWorld;
  float gardenHash(vec2 p){vec3 a=fract(p.xyx*.1031);a+=dot(a,a.yzx+33.33);return fract((a.x+a.y)*a.z);}
  float gardenNoise(vec2 p){
    vec2 i=floor(p);
    vec2 f=fract(p); f=f*f*(3.-2.*f);
    return mix(mix(gardenHash(i),gardenHash(i+vec2(1.,0.)),f.x),mix(gardenHash(i+vec2(0.,1.)),gardenHash(i+1.),f.x),f.y);
  }`,d=`
  varying vec3 atWorld;
  void main(){
    atWorld=(modelMatrix*vec4(position,1.)).xyz;
    gl_Position=projectionMatrix*viewMatrix*vec4(atWorld,1.);
  }`,f=t({name:`Grill Park`,landscape:function(){let l=new r(new a(48,128).rotateX(-Math.PI/2),new s({name:`Woven red gingham`,uniforms:e,vertexShader:d,fragmentShader:u+`
    void main(){
      vec2 p=atWorld.xz;
      float r=length(p);
      vec2 warp=vec2(sin(p.y*.45)*.06,sin(p.x*.62)*.069);
      vec2 check=abs(fract((p+warp)*.235)-.5);
      vec2 ink=smoothstep(vec2(.239),vec2(.26),check);
      float weave=sin(p.x*40.)*sin(p.y*40.);
      float thread=1.-smoothstep(3.,10.,fwidth(p.x)*40.);
      vec3 cloth=mix(vec3(.86,.55,.43),vec3(.51,.129,.12),(ink.x+ink.y)*.5);
      cloth+=.02*weave*thread;
      float vignette=smoothstep(8.,20.,r);
      cloth=mix(cloth,vec3(.73,.365,.281),.56*(1.-vignette));
      vec3 c=mix(cloth,vec3(.21,.16,.113),smoothstep(22.,22.2,r));
      float stitch=1.-smoothstep(.038,.082,abs(r-21.64));
      c=mix(c,vec3(1.,.85,.64),stitch*(.58+.42*sin(atan(p.x,p.y)*136.)));
      gl_FragColor=vec4(shadeFinish(c*shadeLight(atWorld,vec3(0.,1.,0.)),atWorld),1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`}));l.position.y=-.055;let n=new r(new i(110,32,20),new s({name:`Lanterns at dusk`,side:1,depthWrite:!1,uniforms:e,vertexShader:d,fragmentShader:u+`
    void main(){
      vec3 v=normalize(atWorld-cameraPosition);
      vec2 uv=vec2(atan(v.x,-v.z),v.y);
      vec3 c=mix(vec3(1.,.57,.24),vec3(.31,.134,.44),smoothstep(.032,.61,uv.y));
      float sun=length(uv-vec2(.68,.167));
      c+=vec3(.95,.55,.18)*exp(-sun*4.3)+vec3(.94,.95,.72)*(1.-smoothstep(.091,.098,sun));
      float clouds=gardenNoise(uv*vec2(2.,10.))*.76+gardenNoise(uv*vec2(6.,29.))*.24;
      c=mix(c,vec3(1.,.87,.61),.58*smoothstep(.59,.67,clouds));
      float ridge=.013+.128*gardenNoise(vec2(uv.x*3.,-4.));
      c=mix(c,vec3(.21,.41,.31),1.-smoothstep(ridge,ridge+.008,uv.y));
      // Paper-cut grove with a low row of striped food stalls. The open
      // gap down the centre keeps the silhouette of the jail legible.
      float j=uv.x*6.3662;
      float leafy=gardenNoise(uv*vec2(41.,49.));
      float h=.043+.106*gardenHash(vec2(floor(j),1.22));
      float crown=length(vec2((fract(j)-.5)*1.53,(uv.y-.008)/h))-.23*leafy;
      vec3 leaf=mix(vec3(.034,.114,.124),vec3(.14,.37,.25),smoothstep(.28,1.,crown));
      leaf+=vec3(.22,.14,.038)*smoothstep(.63,.69,leafy);
      c=mix(c,leaf,1.-smoothstep(.95,1.,crown));
      float booth=uv.x*3.1831;
      float off=abs(fract(booth)-.5);
      float cap=.117-.19*off;
      float stripes=step(.5,fract(booth*12.+.12));
      vec3 roof=mix(vec3(.68,.081,.078),vec3(1.,.71,.32),stripes);
      float hem=.047+.006*cos(booth*75.398);
      if(off<.29 && uv.y<cap){
        vec3 wall=mix(vec3(.14,.047,.082),vec3(.98,.33,.086),(1.-smoothstep(.26,.27,off)));
        if(uv.y<.002 || abs(off-.23)<.013)wall=vec3(.28,.079,.054);
        if(uv.y>.009 && uv.y<.037 && off<.19)wall=vec3(.18,.042,.063);
        if(uv.y>.006 && uv.y<.010 && off<.22)wall=vec3(1.,.58,.2);
        vec2 jars=vec2((fract(booth*17.)-.5)*.23,(uv.y-.015)*3.9);
        if(off<.172 && length(jars)<.026)wall=mix(vec3(.84,.1,.07),vec3(1.,.62,.12),stripes);
        c=mix(wall,roof,smoothstep(hem-.003,hem+.003,uv.y));
      }
      float a=uv.x*2.546;
      float cord=.234-.044*cos(6.283185*a);
      c=mix(c,vec3(.099,.042,.086),1.-smoothstep(.0015,.004,abs(uv.y-cord)));
      float b=floor(a*4.+.5)*.25;
      vec2 q=vec2((a-b)*.4,uv.y-(.208-.044*cos(6.283185*b)));
      float shade=length(q*vec2(1.14,1.));
      if(q.y>.009 && uv.y<cord && abs(q.x)<.0018)c=vec3(.087,.042,.062);
      vec3 rgb=mix(vec3(1.,.21,.075),vec3(1.,.72,.24),mod(b*4.,2.));
      c=mix(c,rgb,1.-smoothstep(.014,.017,shade));
      c+=rgb*.57*exp(-39.*shade);
      gl_FragColor=vec4(shadeGrade(c),1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`}));return n.frustumCulled=!1,n.renderOrder=-1,{floor:l,sky:n,dispose(){for(let e of[l,n])e.geometry.dispose(),e.material.dispose()}}},furniture:function(e,n){let r=[],a=new l,s=new o(1,1,1,n?16:24),t=new i(1,n?9:14,n?6:10),u=`#ce3b35`,d=`#313251`,f=`#fff1c7`,p=`#985034`,m=`#ffc356`;for(let[l,n]of e.solids.entries()){let e=(e,n,i,o,s,c,t,u=0)=>r.push({bone:l,shape:a,at:[e,n,i],size:[o,s,c],color:t,glow:u}),i=(e,n,i,a,o,c=0)=>r.push({bone:l,shape:s,at:[e,n,0],size:[i,a,i],color:o,glow:c});if(n.shape.kind===`round`){let l=n.shape.r;i(0,.15,l*.87,.32,d),i(0,.47,l*.57,.42,d),i(0,.83,l*.8,.47,u),i(0,1.17,l,.43,d),i(0,1.408,.93*l,.067,`#ff7836`,.3);for(let n=-4;n<=4;n++){let r=n*.275;e(0,1.492,r,2*Math.sqrt(l*l-r*r),.07,.097,d)}}else if(n.look===`wall`){e(0,.25,0,3.61,.54,.91,p),e(0,.59,0,3.51,.16,.89,m);for(let l of[-1,1])e(l*1.67,2.32,0,.18,4.03,.41,p);e(0,4.19,0,3.66,.25,.67,d);for(let e=-1;e<=1;e++){let n=1.016*e,a=e===0?2.36:2.96,o=e===0?`#ff5d36`:m;i(n,(4.2+a)*.5,.035,4.2-a,d),r.push({bone:l,shape:t,at:[n,a,0],size:[.448,.684,.448],color:o,glow:.28});for(let e of[-1,1])i(n,a+e*.61,.237,.126,d),i(n,a+e*.32,.406,.043,f,.16);i(n,a-.86,.068,.39,u)}}else{e(0,1.29,0,2.91,2.56,1.93,u),e(0,2.655,0,3,.34,2,f),e(0,2.937,0,1.51,.185,.25,d);for(let l of[-1,1]){e(0,1.4,l*.971,1.18,.223,.07,f),e(0,1.4,l*.977,.223,1.05,.07,f);for(let n of[-1,1])e(n*1.107,2.44,l*.981,.227,.59,.128,m)}}}return c(e,r,.38,.4)},glow:.21,light(){e.uKey.value.set(-.64,.59,.41).normalize(),e.uKeyColor.value.setRGB(1.37,.95,.66),e.uFillUp.value.setRGB(.53,.51,.78),e.uFillDown.value.setRGB(.33,.22,.44),e.uFront.value.setRGB(.57,.41,.45),e.uRimColor.value.setRGB(.9,1.13,1.6),e.uHazeColor.value.setRGB(.55,.32,.35),e.uHazeKey.value.setRGB(.91,.49,.28),e.uHaze.value.set(.015,22,.54),e.uSkyLow.value.set(`#f3c291`),e.uSkyHigh.value.set(`#bd729c`),e.uShadeTint.value.setRGB(.84,.87,1.14),e.uLightTint.value.setRGB(.95,1,1.07),e.uGrade.value.set(1.08,1.04,.23,1),e.uShadeInk.value.set(.12,.04,.13,0)}});export{f as createWorld};