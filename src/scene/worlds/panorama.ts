/** Ground coordinates p in metres, horizon uv in radians and elevation. Both snippets write linear colour c. */
import { BackSide, CircleGeometry, Mesh, ShaderMaterial, SphereGeometry } from "three";
import { look, SHADE } from "../kit.ts";

const head=`
  #define SHADE_FRAGMENT
  ${SHADE}
  varying vec3 atWorld;
  float hash2d(vec2 p){vec3 a=fract(p.xyx*.1031);a+=dot(a,a.yzx+33.33);return fract((a.x+a.y)*a.z);}
  float noise2d(vec2 p){
    vec2 i=floor(p);
    vec2 f=fract(p); f=f*f*(3.-2.*f);
    return mix(mix(hash2d(i),hash2d(i+vec2(1.,0.)),f.x),mix(hash2d(i+vec2(0.,1.)),hash2d(i+1.),f.x),f.y);
  }`;
const vertexShader=`
  varying vec3 atWorld;
  void main(){
    atWorld=(modelMatrix*vec4(position,1.)).xyz;
    gl_Position=projectionMatrix*viewMatrix*vec4(atWorld,1.);
  }`;

export function panorama(name:string, ground:string, horizon:string){
  const floor=new Mesh(new CircleGeometry(48,128).rotateX(-Math.PI/2),new ShaderMaterial({
    name:name+" ground",uniforms:look,vertexShader,
    fragmentShader:head+`
    void main(){
      vec2 p=atWorld.xz;
      float r=length(p);
      ${ground}
      gl_FragColor=vec4(shadeFinish(c*shadeLight(atWorld,vec3(0.,1.,0.)),atWorld),1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`,
  }));
  floor.position.y=-.055;
  const sky=new Mesh(new SphereGeometry(110,12,8),new ShaderMaterial({
    name:name+" sky",side:BackSide,depthWrite:false,uniforms:look,vertexShader,
    fragmentShader:head+`
    void main(){
      vec3 v=normalize(atWorld-cameraPosition);
      vec2 uv=vec2(atan(v.x,-v.z),v.y);
      ${horizon}
      gl_FragColor=vec4(shadeGrade(c),1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`,
  }));
  sky.frustumCulled=false;sky.renderOrder=-1;
  return {floor,sky,dispose(){for(const m of [floor,sky]){m.geometry.dispose();m.material.dispose();}}};
}
