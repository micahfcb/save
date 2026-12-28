/** Indigo cloth, folded edges and large sewn patches on the cutting table. */
import { BackSide,Mesh,PlaneGeometry,ShaderMaterial,SphereGeometry } from "three";
import { SHADE,look } from "../../kit.ts";

export const ink=(c:string,k=0)=>({c,k});
export const circle=(n:number,fn:(a:number)=>[number,number,number])=>Array.from({length:n},(_,i)=>fn(i*Math.PI*2/n));

export function cloth(light=0){
  return new ShaderMaterial({
    name:"sewn cloth and zipper metal",vertexColors:true,uniforms:{...look,uGleam:{value:light}},
    vertexShader:`
      attribute vec4 aStuff;varying vec3 vC,vW,vN,vP;varying vec4 vM;varying vec2 vTex;
      void main(){
        mat4 m=modelMatrix;
        #ifdef USE_INSTANCING
          m=modelMatrix*instanceMatrix;
        #endif
        vC=color;
        #ifdef USE_INSTANCING_COLOR
          vC*=instanceColor;
        #endif
        vM=aStuff;vTex=uv;vP=position;vN=normalize(mat3(m)*normal);
        vec4 p=m*vec4(position,1.);vW=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;
      }`,
    fragmentShader:`
      #define SHADE_FRAGMENT
      ${SHADE}
      varying vec3 vC,vW,vN,vP;varying vec4 vM;varying vec2 vTex;uniform float uGleam;
      void main(){
        vec3 n=normalize(vN),eye=normalize(cameraPosition-vW),h=normalize(uKey+eye),base=vC;
        float shine=pow(max(dot(n,h),0.),vM.x>1.5?29.:11.);
        float rim=pow(1.-max(0.,dot(n,eye)),2.);
        float close=1.-smoothstep(.024,.065,length(fwidth(vW)));
        vec3 fiber=cos(vP*vec3(68.,91.,73.));
        base*=1.+(fiber.x*fiber.y+fiber.z*fiber.y+fiber.x*fiber.z)*.087*close;
        if(vM.x>.5&&vM.x<1.5){
          vec2 p=fract(vTex*vec2(2.3,2.4))-.5;
          float print=1.-smoothstep(.102,.140,length(p));
          base=mix(base,vec3(.79,.73,.64),print*.63);
        }
        vec3 c=base*(.35+shadeLight(vW,n)*.73)*vM.y+vec3(.13,.15,.23)*shine+vec3(.11,.13,.18)*rim*.22;
        if(vM.x>1.5)c=mix(c,base,.29)+vec3(.40,.34,.19)*shine+base*(vM.x>2.5?.21+uGleam:.043);
        gl_FragColor=vec4(shadeFinish(c,vW),1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  });
}

const VERTEX="varying vec3 vW;void main(){vec4 p=modelMatrix*vec4(position,1.);vW=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}";
export function createDenim(low:boolean){
  const floor=new Mesh(new PlaneGeometry(128,128).rotateX(-Math.PI*.5),new ShaderMaterial({
    name:"patchwork denim cutting table",vertexShader:VERTEX,uniforms:look,
    fragmentShader:`
      #define SHADE_FRAGMENT
      ${SHADE}
      varying vec3 vW;
      float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.55);}
      float line(float x,float r,float w){return 1.-smoothstep(w,w+.013+fwidth(x)*.48,abs(x-r));}
      float panel(vec2 p,vec2 wide,float r){vec2 d=abs(p)-wide;return length(max(d,0.))+min(max(d.x,d.y),0.)-r;}
      void main(){
        vec2 p=vW.xz,r=mat2(.981,.194,-.194,.981)*p;
        float at=length(p),fade=smoothstep(21.15,22.04,at);
        float near=1.-smoothstep(.025,.075,length(fwidth(p)));
        float thread=.5*(sin(r.x*76.+r.y*7.4)+sin(r.y*84.-r.x*6.3))*.04*near;
        float color=sin(p.x*.53+p.y*.22)*.32+cos(p.y*.57-p.x*.21)*.29;
        vec3 base=mix(vec3(.060,.137,.290),vec3(.16,.28,.46),.52+color*.37);
        base*=.91+.23*exp(-dot(p*.043,p*.043));
        base+=thread*vec3(.16,.27,.37)+(h(floor(r*90.))-.5)*.025*near;
        float hem=panel(r-vec2(0.,.75),vec2(10.18,11.48),2.09);
        float paper=1.-smoothstep(-.14,.17,hem);
        base=mix(base,vec3(.105,.20,.35)*(1.+thread*.33),1.-paper*.72);
        float top=line(hem,-.15,.036);
        float stitch=(line(hem,.43,.055)+line(hem,.70,.042))*step(.31,fract((r.x+r.y)*1.83));
        float bias=line(hem,.14,.074);
        base=mix(base,vec3(.21,.31,.48),top*.80+bias*.43);
        base=mix(base,vec3(.76,.53,.37),stitch*.59);
        float torn=panel(r-vec2(-13.9,4.),vec2(1.84,4.40),.77);
        vec3 side=mix(vec3(.14,.18,.37),vec3(.20,.19,.39),step(0.,r.x));
        base=mix(base,side,(1.-smoothstep(-.20,.06,torn))*.77);
        base=mix(base,vec3(.14,.10,.23),fade);
        float bound=line(at,21.56,.052)+line(at,21.89,.071)*step(.42,fract(atan(p.x,p.y)*86.));
        base=mix(base,vec3(.67,.45,.51),bound*.49);
        gl_FragColor=vec4(shadeFinish(base,vW),1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  }));
  floor.position.y=-.080;floor.name="stitched denim and folded hem";
  const sky=new Mesh(new SphereGeometry(104,low?24:39,low?11:17),new ShaderMaterial({
    name:"twilight sewing room light",side:BackSide,depthWrite:false,uniforms:look,
    vertexShader:"varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
    fragmentShader:`
      #define SHADE_FRAGMENT
      ${SHADE}
      varying vec3 p;
      void main(){
        vec3 d=normalize(p),direction=normalize(vec3(-.61,.23,-.64));
        float k=pow(max(0.,dot(d,direction)),5.);
        float light=smoothstep(-.07,.78,d.y);
        float bands=.045*(.5+.5*cos(atan(d.x,-d.z+.0001)*29.));
        vec3 c=mix(uSkyLow,uSkyHigh,light)+vec3(.27,.20,.13)*k+vec3(bands*.88,bands*.76,bands);
        gl_FragColor=vec4(shadeGrade(c),1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  }));
  sky.frustumCulled=false;sky.renderOrder=-1;sky.name="warm sewing studio";
  return {floor,sky,dispose(){for(const m of [floor,sky]){m.geometry.dispose();m.material.dispose();}}};
}
