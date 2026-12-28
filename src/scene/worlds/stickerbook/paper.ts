/** The album stock is warm paper. The embossing changes color as the view moves. */
import { BackSide,Color,DoubleSide,Mesh,PlaneGeometry,ShaderMaterial,SphereGeometry } from "three";
import { SHADE,look } from "../../kit.ts";

const VERTEX=`
  varying vec3 vW,vN,vP,vC;
  varying vec4 vStock;
  attribute vec4 aStuff;
  void main(){
    vP=position;vC=color;vStock=aStuff;
    vec4 q=modelMatrix*vec4(position,1.);vW=q.xyz;
    vN=normalize(mat3(modelMatrix)*normal);
    gl_Position=projectionMatrix*viewMatrix*q;
  }`;

export const ink=(c:string,k=0)=>({c,k});

export function stock(paperLight=0){
  return new ShaderMaterial({
    name:"embossed holographic album stock",uniforms:{...look,uPaperLight:{value:paperLight}},vertexColors:true,side:DoubleSide,vertexShader:VERTEX,
    fragmentShader:`
      #define SHADE_FRAGMENT
      ${SHADE}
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
      }`,
  });
}

const PLANE=`
  varying vec3 vW; varying vec2 vTex;
  void main(){vTex=uv;vec4 p=modelMatrix*vec4(position,1.);vW=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}
`;

export function createSurfaces(low:boolean){
  const cover=new Mesh(new PlaneGeometry(190,190).rotateX(-Math.PI*.5),new ShaderMaterial({
    name:"soft lavender studio table",vertexShader:PLANE,uniforms:{...look,uBase:{value:new Color("#9787cb")}},
    fragmentShader:`
      #define SHADE_FRAGMENT
      ${SHADE}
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
      }`,
  }));
  cover.position.y=-.132;cover.name="lavender worktable";
  const leaf=new Mesh(new PlaneGeometry(48,47).rotateX(-Math.PI*.5),new ShaderMaterial({
    name:"sewn double page with scrapbook print",vertexShader:PLANE,uniforms:{...look},
    fragmentShader:`
      #define SHADE_FRAGMENT
      ${SHADE}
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
      }`,
  }));
  leaf.position.y=-.075;leaf.name="open paper album";
  const sky=new Mesh(new SphereGeometry(89,low?22:32,low?10:15),new ShaderMaterial({
    name:"sunlit sticker studio",side:BackSide,depthWrite:false,uniforms:look,
    vertexShader:"varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
    fragmentShader:`
      #define SHADE_FRAGMENT
      ${SHADE}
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
      }`,
  }));
  sky.frustumCulled=false;sky.renderOrder=-1;sky.name="sticker studio sky";
  return {cover,leaf,sky,dispose(){for(const m of [cover,leaf,sky]){m.geometry.dispose();m.material.dispose();}}};
}
