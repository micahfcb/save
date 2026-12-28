/** Turquoise shallows, raked sand, beach light and warm timber. */
import { BackSide,CircleGeometry,DoubleSide,Mesh,ShaderMaterial,SphereGeometry } from "three";
import { look,SHADE } from "../../kit.ts";

export function coveMaterial(fade=true){
  return new ShaderMaterial({name:"cove timber, rope, shell and stone",side:DoubleSide,uniforms:look,vertexColors:true,defines:fade?{}:{SOLID:1},
    vertexShader:`
      attribute vec4 aStuff;
      varying vec3 vP,vN,vColor;varying vec4 vKind;varying vec2 vUV;
      void main(){
        vec4 w=modelMatrix*vec4(position,1.);
        vP=w.xyz;vN=normalize(mat3(modelMatrix)*normal);vColor=color;vKind=aStuff;vUV=uv;
        gl_Position=projectionMatrix*viewMatrix*w;
      }`,
    fragmentShader:`
      #define SHADE_FRAGMENT
      ${SHADE}
      varying vec3 vP,vN,vColor;varying vec4 vKind;varying vec2 vUV;
      float speck(vec3 p){p=fract(p*.1031);p+=dot(p,p.yzx+33.33);return fract((p.x+p.y)*p.z);}
      void main(){
        #ifndef SOLID
        if(vP.y>.46)shadeSee(vP);
        #endif
        vec3 n=normalize(vN);if(!gl_FrontFacing)n=-n;
        vec3 view=normalize(cameraPosition-vP);
        float edge=pow(1.-abs(dot(view,n)),2.8);
        float grain=(speck(floor(vP*84.))-.5)*(1.-smoothstep(.020,.087,length(fwidth(vP))));
        float wood=.07*sin(vUV.x*37.+sin(vUV.y*1.75)*2.6);
        float grainStrength=vKind.x>1.5?.09:.24;
        vec3 tone=vColor*(shadeLight(vP,n)+edge*.28+grain*grainStrength+wood*(1.-step(.5,vKind.x)));
        if(vKind.x>2.5)tone+=vColor*.52;
        gl_FragColor=vec4(shadeFinish(tone*vKind.y,vP),1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  });
}

const VERTEX=`
  varying vec3 vP;
  void main(){
    vec4 w=modelMatrix*vec4(position,1.);
    vP=w.xyz;
    gl_Position=projectionMatrix*viewMatrix*w;
  }`;

function sand(){
  const mesh=new Mesh(new CircleGeometry(24.5,88).rotateX(-Math.PI*.5),new ShaderMaterial({
    name:"pale shell sand with a nine-plot dig grid",uniforms:look,vertexShader:VERTEX,
    fragmentShader:`
      #define SHADE_FRAGMENT
      ${SHADE}
      varying vec3 vP;
      float hash(vec2 p){p=fract(p*.1031);p+=dot(p,p.yx+33.33);return fract(p.x*p.y);}
      float edge(float x,float w){return 1.-smoothstep(w,w+max(.012,fwidth(x)),abs(x));}
      void main(){
        vec2 p=vP.xz;
        float h=hash(floor(p*77.))-.5,fade=1.-smoothstep(.027,.125,length(fwidth(p)));
        float grain=h*fade+(hash(floor(p*13.))-.5)*.64;
        float dun=sin(p.x*.32+cos(p.y*.66))*.39+sin(p.y*.51+p.x*.24)*.61;
        float a=atan(p.x,p.y);
        float radius=length(p);
        float shore=radius+1.06*sin(a*4.3)+.39*sin(a*9.);
        float wet=smoothstep(17.1,23.3,shore);
        vec3 c=mix(vec3(.66,.434,.235),vec3(.63,.55,.368),wet);
        c+=vec3(.135,.103,.073)*(grain*.86+dun*.39);
        float box=(1.-smoothstep(6.6,6.64,abs(p.x)))*(1.-smoothstep(6.6,6.64,abs(p.y)));
        float hatch=edge(abs(p.x)-2.2,.033)+edge(abs(p.y)-2.2,.033);
        float outer=edge(abs(p.x)-6.58,.051)+edge(abs(p.y)-6.58,.051);
        float knots=edge(fract((p.x+p.y)*1.45)-.5,.22);
        c=mix(c,vec3(.90,.755,.51),clamp((hatch*.54+outer*.68)*box*(.68+knots*.32),0.,1.));
        c=mix(c,vec3(.77,.64,.39),box*.17);
        float swell=.51*sin(a*10.+uTime*.98)+.19*sin(a*24.-1.25*uTime);
        float rim=22.50+swell;
        float water=smoothstep(rim-.18,rim+1.05,shore);
        float wave=.50+.50*sin(shore*8.6-uTime*2.8+sin(a*19.0)*1.6);
        float lace=edge(shore-rim,.085)+.64*edge(shore-rim-.7,.10);
        vec3 waveColor=mix(vec3(.185,.53,.47),vec3(.248,.69,.62),wave*.54);
        c=mix(c,waveColor,water*.90);
        c=mix(c,vec3(.85,.93,.80),min(.83,lace*.49));
        c*=.63+.43*shadeLight(vP,vec3(0.,1.,0.));
        gl_FragColor=vec4(shadeFinish(c,vP),1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  }));
  mesh.name="even sand plots with etched boundaries";
  return mesh;
}

function sea(){
  const mesh=new Mesh(new CircleGeometry(94,76).rotateX(-Math.PI*.5),new ShaderMaterial({
    name:"shimmering turquoise water around Treasure Cove",uniforms:look,vertexShader:VERTEX,
    fragmentShader:`
      #define SHADE_FRAGMENT
      ${SHADE}
      varying vec3 vP;
      void main(){
        vec2 p=vP.xz;float r=length(p),t=uTime*.87;
        float a=sin(p.x*.93+p.y*.41+t)+.44*sin(p.x*1.47-p.y*.87-t*.95);
        float b=sin(p.x*.45-p.y*1.10-t*.61)+.48*cos(p.x*.71+p.y*1.3+t*.93);
        float glisten=pow(max(0.,.5+.28*a+.23*b),5.);
        float tide=exp(-pow((r-24.)*.155,2.));
        vec3 c=mix(vec3(.07,.42,.48),vec3(.10,.60,.56),.51+.41*tide+.059*a);
        c+=vec3(.23,.35,.27)*glisten*(.25+.74*tide);
        c+=vec3(.20,.17,.06)*exp(-pow((p.x+p.y*.5+6.)*.064,2.))*.44;
        gl_FragColor=vec4(shadeFinish(c,vP),1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  }));
  mesh.name="turquoise open water";mesh.position.y=-.049;
  return mesh;
}

export function createSurfaces(low:boolean){
  const floor=sand(),water=sea(),sky=new Mesh(new SphereGeometry(112,low?24:35,low?14:21),new ShaderMaterial({
    name:"sun-washed cove sky",side:BackSide,depthWrite:false,uniforms:look,
    vertexShader:"varying vec3 vP;void main(){vP=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
    fragmentShader:`
      #define SHADE_FRAGMENT
      ${SHADE}
      varying vec3 vP;
      void main(){
        vec3 p=normalize(vP);float y=smoothstep(-.12,.71,p.y);
        float nearSun=pow(max(0.,dot(p,normalize(vec3(-.54,.34,-.85)))),7.);
        vec3 c=mix(vec3(.78,.85,.75),vec3(.25,.63,.74),y);
        c+=vec3(.29,.20,.067)*nearSun;
        float cloud=sin(p.x*19.+p.z*13.+sin(p.y*23.)*.81)+.64*cos(p.y*32.+p.x*8.);
        c=mix(c,vec3(.92,.91,.80),smoothstep(.61,1.44,cloud)*exp(-pow((p.y-.28)*4.0,2.))*.39);
        gl_FragColor=vec4(shadeGrade(c),1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  }));
  sky.renderOrder=-1;sky.frustumCulled=false;sky.name="sun through sea mist";
  return {floor,water,sky,dispose(){for(const m of [floor,water,sky]){m.geometry.dispose();m.material.dispose();}}};
}
