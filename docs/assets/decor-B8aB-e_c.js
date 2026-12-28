import{At as e,B as t,R as n,St as r,Wt as i,Z as a,zt as o}from"./scene-0nP_afjM.js";import{n as s,t as c}from"./forge-B0-KhgjJ.js";var l=`
  varying vec3 vW,vN,vP,vC;
  varying vec4 vStock;
  attribute vec4 aStuff;
  void main(){
    vP=position;vC=color;vStock=aStuff;
    vec4 q=modelMatrix*vec4(position,1.);vW=q.xyz;
    vN=normalize(mat3(modelMatrix)*normal);
    gl_Position=projectionMatrix*viewMatrix*q;
  }`,u=(e,t=0)=>({c:e,k:t});function d(e=0){return new o({name:`embossed holographic album stock`,uniforms:{...t,uPaperLight:{value:e}},vertexColors:!0,side:2,vertexShader:l,fragmentShader:`
      #define SHADE_FRAGMENT
      ${n}
      varying vec3 vW,vN,vP,vC;
      varying vec4 vStock;
      uniform float uPaperLight;
      float hash(vec3 p){p=fract(p*.1031);p+=dot(p,p.yzx+33.33);return fract((p.x+p.y)*p.z);}
      void main(){
        vec3 n=gl_FrontFacing?normalize(vN):-normalize(vN);
        vec3 eye=normalize(cameraPosition-vW),r=reflect(-eye,n);
        float edge=pow(1.-abs(dot(n,eye)),2.);
        float close=1.-smoothstep(.013,.040,length(fwidth(vW)));
        float grain=(hash(floor(vW*94.))-.5)*close;
        vec3 source=vC*(.34+shadeLight(vW,n)*.75)*vStock.y;
        float wave=sin(6.3*(dot(r,vec3(.73,.34,.51))+vW.x*.065-vW.z*.035));
        vec3 prisms=.5+.5*cos(3.3*wave+vec3(0.,2.1,4.19));
        float flake=pow(max(0.,grain*2.),9.)*(.20+.80*abs(sin(vW.x*5.2+vW.z*4.7+uTime*.9)));
        if(vStock.x>.5)source=mix(source,.34*vC+prisms*.51,.31+.26*edge)+flake*.58+vec3(.12)*edge;
        if(vStock.x>1.5)source=mix(source,vC*.27+prisms*.42,.31)+vec3(.27,.20,.10)*pow(max(0.,dot(r,normalize(vec3(-.42,.80,.37)))),12.);
        if(vStock.x>2.5)source=mix(source,vC,.54)+vC*(.12+uPaperLight*.48);
        source+=vC*grain*.10+uPaperLight*vec3(.031,.021,.045);
        gl_FragColor=vec4(shadeFinish(source,vW),1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`})}var f=`
  varying vec3 vW; varying vec2 vTex;
  void main(){vTex=uv;vec4 p=modelMatrix*vec4(position,1.);vW=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}
`;function p(s){let c=new r(new e(190,190).rotateX(-Math.PI*.5),new o({name:`soft lavender studio table`,vertexShader:f,uniforms:{...t,uBase:{value:new a(`#9787cb`)}},fragmentShader:`
      #define SHADE_FRAGMENT
      ${n}
      varying vec3 vW;varying vec2 vTex;uniform vec3 uBase;
      void main(){
        vec2 q=vW.xz*.71;
        float d=length(fract(q+.5)-.5);
        float speck=fract(sin(dot(floor(vW.xz*110.),vec2(134.3,341.7)))*17854.41);
        float soften=1.-smoothstep(.07,.32,length(fwidth(vW)));
        vec3 tint=uBase*(1.+.045*(speck-.5)*soften);
        tint=mix(tint,vec3(.77,.61,.91),.16*(1.-smoothstep(.095,.11,d))*soften);
        tint*=.83+.17*exp(-length(vW.xz)*.028);
        gl_FragColor=vec4(shadeFinish(tint,vW),1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`}));c.position.y=-.132,c.name=`lavender worktable`;let l=new r(new e(48,47).rotateX(-Math.PI*.5),new o({name:`sewn double page with scrapbook print`,vertexShader:f,uniforms:{...t},fragmentShader:`
      #define SHADE_FRAGMENT
      ${n}
      varying vec3 vW;varying vec2 vTex;
      float mark(float x,float k){return 1.-smoothstep(k,k+.045,abs(x));}
      float grain(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
      void main(){
        vec2 p=vec2(vW.x,vW.z+.6);
        vec2 q=abs(p)-vec2(14.75,12.95);
        float border=length(max(q,0.))+min(max(q.x,q.y),0.)-4.34;
        if(border>.18)discard;
        float x=abs(p.x),z=p.y;
        vec3 ivory=mix(vec3(.92,.78,.66),vec3(.98,.89,.76),smoothstep(.0,1.,vTex.x));
        vec3 rose=mix(vec3(.59,.30,.54),vec3(.76,.43,.55),smoothstep(-16.,16.,p.x));
        float spine=exp(-x*7.)*.19+exp(-x*1.8)*.046;
        vec2 floored=p+vec2(14.5,15.2), hole=fract(floored/1.53)-.5;
        float stipple=(1.-smoothstep(.035,.061,length(hole)))*smoothstep(7.4,14.4,x);
        float weave=grain(floor(p*107.))-.5;
        float close=1.-smoothstep(.030,.087,length(fwidth(p)));
        float stitch=mark(border+1.04,.037)*step(.49,fract((p.x+p.y)*1.8));
        float fine=mark(border+.73,.038)+mark(border+.39,.025);
        float ruled=mark(fract((p.y+16.8)*.83)-.5,.012)*.11*smoothstep(7.0,14.2,x);
        vec3 c=ivory*(1.-spine+weave*.043*close)-vec3(.070,.135,.12)*stipple;
        c=mix(c,rose,max(fine*.56,stitch*.65));
        c=mix(c,vec3(.68,.54,.72),ruled);
        c=mix(c,rose*.54,smoothstep(-.14,.17,border));
        gl_FragColor=vec4(shadeFinish(c,vW),1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`}));l.position.y=-.075,l.name=`open paper album`;let u=new r(new i(89,s?22:32,s?10:15),new o({name:`sunlit sticker studio`,side:1,depthWrite:!1,uniforms:t,vertexShader:`varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,fragmentShader:`
      #define SHADE_FRAGMENT
      ${n}
      varying vec3 p;
      void main(){
        vec3 d=normalize(p);float up=smoothstep(-.08,.76,d.y);
        vec3 c=mix(uSkyLow,uSkyHigh,up);
        float light=pow(max(0.,dot(d,normalize(vec3(-.46,.29,-.65)))),4.);
        float bands=.034*(.5+.5*cos(atan(d.x,-d.z+.0001)*30.));
        c+=vec3(.42,.35,.23)*light+vec3(bands*.78,bands*.66,bands);
        gl_FragColor=vec4(shadeGrade(c),1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`}));return u.frustumCulled=!1,u.renderOrder=-1,u.name=`sticker studio sky`,{cover:c,leaf:l,sky:u,dispose(){for(let e of[c,l,u])e.geometry.dispose(),e.material.dispose()}}}var m=Math.PI*2,h=(e,t)=>Array.from({length:e},(n,r)=>t(m*r/e)),g=(e,t=.5,n=.62)=>Array.from({length:e*2},(r,i)=>{let a=Math.PI*.5+i*Math.PI/e,o=t*(i%2?n:1);return[o*Math.cos(a),o*Math.sin(a)]}),_=[`#ae66ad`,`#e88d79`,`#70bdb5`,`#687fc0`,`#ea9c99`,`#8673b5`],v=`#fff0cb`,y=`#efbe64`,b=`#653e87`;function x(e,t,n,r){let i=_[n%_.length];if(t.shape.kind===`round`){let n=r?13:24,a=t.shape.r,o=t.h;e.lathe([[a*.72,.012],[a*.94,.035],[a,.17],[a,o-.15],[a*.96,o],[a*.58,o],[a*.52,o-.14],[a*.52,.39],[.02,.31]],n,e=>u(e===4?v:e>4?`#b27191`:i,+(e===2)));for(let t of[.28,o*.61,o*.78])e.tube(h(n,e=>[a*.996*Math.cos(e),t,a*.996*Math.sin(e)]),.032,5,u(t>.7?v:y,1),!0);for(let n=0;n<(r?4:7);n++){let i=m*n/(r?4:7),c=.98*a;e.place(s(t.pos[0]+Math.sin(i)*c,o*.54,t.pos[2]+Math.cos(i)*c,i)),e.press(g(4,.28),.018,u(v,3))}return}let{w:a,d:o}=t.shape,c=t.h;e.brick([0,c*.487,0],[a,c*.973,o],.19,u(i),u(i,1)),e.brick([0,c*.93,o*.516],[a*.94,c*.13,.128],.041,u(b)),e.brick([0,c*.52,o*.517],[a*.86,c*.56,.093],.04,u(v));let l=t.pos,d=-t.turn,f=(e,t,n,r=0)=>s(l[0]+Math.cos(d)*e+Math.sin(d)*n,l[1]+t,l[2]-Math.sin(d)*e+Math.cos(d)*n,d,1,0,r);for(let t=0;t<3;t++){let r=(t-1)*a*.25,i=c*(t===1?.56:.46);e.place(f(r,i,o*.576,(t-1)*.31)),e.press(g(t===1?5:4,a*.127),.034,u(_[(n+t+2)%_.length],1),u(v))}e.place(f(0,c*.97,o*.6)),e.press(g(4,a*.083),.023,u(y,3))}function S(e,t){let n=new c(.12,t),i=new c(0,t);for(let[r,i]of e.solids.entries())n.place(s(...i.pos,-i.turn)),x(n,i,r,t);for(let e of[-1,1])for(let t=0;t<8;t++){let r=e*(19.27+.28*Math.cos(t*.71)),i=-12.44+t*3.21;n.place(s(r,0,i,e*.07)),n.brick([0,0,0],[.88,.12,2.72],.06,u(t%2?`#895fae`:`#ac72ae`)),n.brick([-.05*e,.06,-.23],[.73,.021,1.32],.01,u(t%2?`#e7b7da`:`#e9a9b0`))}for(let e of[-11.5,-8.25,-5,-1.75,1.5,4.75,8,11.25,14.5]){i.place(s(0,-.073,e));for(let n of[-1,1])i.place(s(n*.51,-.073,e)),i.lathe([[.02,.008],[.18,.016],[.19,.034],[.18,.055],[.11,.064],[.1,.053],[.02,.05]],t?10:16,u(n<0?`#c397a8`:`#b89cba`));i.place(s(0,-.073,e)),i.tube(h(t?13:22,e=>[.56*Math.sin(e),.09+.153*Math.cos(e),.015*Math.sin(e)]),.044,t?5:7,u(y,2),!0)}let a=new r(n.done(),d()),o=new r(i.done(),d());return a.name=`craft tape and sticker packs`,o.name=`gold album binding`,{scenery:a,binding:o,dispose(){for(let e of[a,o])e.geometry.dispose(),e.material.dispose()}}}export{u as a,p as i,S as n,d as o,h as r,g as t};