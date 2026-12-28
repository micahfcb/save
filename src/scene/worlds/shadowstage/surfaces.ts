/** Worn wood and gold leaf under the last lights in a dark little theater. */
import { BackSide,CircleGeometry,Mesh,ShaderMaterial,SphereGeometry,Vector4 } from "three";
import { look,SHADE } from "../../kit.ts";

const VERTEX=`
varying vec3 vP;varying vec2 vUv;
void main(){
  vUv=uv;
  vec4 p=modelMatrix*vec4(position,1.);
  vP=p.xyz;
  gl_Position=projectionMatrix*viewMatrix*p;
}`;

export function createSurfaces(){
  const lamps={value:[new Vector4(),new Vector4()]};
  const floor=new Mesh(new CircleGeometry(92,74).rotateX(-Math.PI/2),new ShaderMaterial({name:"shadow theater lacquered boards",uniforms:{...look,uLamps:lamps},vertexShader:VERTEX,
    fragmentShader:`
      #define SHADE_FRAGMENT
      ${SHADE}
      uniform vec4 uLamps[2];
      varying vec3 vP;varying vec2 vUv;
      float hash(vec2 p){p=fract(p*.1031); p+=dot(p,p.yx+33.33); return fract(p.x*p.y);}
      float bar(float x,float w){return 1.-smoothstep(w,w+max(.008,fwidth(x)),abs(x));}
      void main(){
        vec2 p=vP.xz;
        float row=floor(p.x/.63), column=floor((p.y+2.1*mod(row,2.))/4.85);
        float edge=bar(fract(p.x/.63)-.5,.49)+bar(fract((p.y+2.1*mod(row,2.))/4.85)-.5,.494);
        float grain=sin(p.x*87.+sin(p.y*.74+row)*3.1)+.52*cos(p.y*.42+p.x*39.);
        float speck=hash(floor(p*33.));
        float fade=1.-smoothstep(17.5,35.,length(p));
        vec3 base=mix(vec3(.103,.041,.054),vec3(.181,.066,.088),hash(vec2(row,column))*.83);
        base*=.51+.22*edge;
        base+=vec3(.019,.010,.019)*(grain*.22+speck*.4);
        float oval=length((p-vec2(0.,-3.))*vec2(.62,1.));
        float inlay=bar(oval-9.14,.028)+bar(oval-9.46,.016);
        base=mix(base,vec3(.34,.156,.083),min(1.,inlay*.52)*fade);
        base*=.64+.71*shadeLight(vP,vec3(0.,1.,0.));
        for(int i=0;i<2;i++){
          vec4 l=uLamps[i];
          float through=smoothstep(-12.,-9.,p.y)*(1.-smoothstep(l.z-.1,l.z+1.1,p.y));
          float k=clamp((l.z-p.y)/21.,0.,1.);
          float width=.34+k*2.57;
          float glow=exp(-pow(abs(p.x-l.x)/width,2.5));
          base+=vec3(.28,.116,.038)*glow*through*l.w*(1.08-.54*k);
        }
        gl_FragColor=vec4(shadeFinish(base*mix(.37,1.,fade),vP),1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }
      `,
  }));
  floor.name="theater plum floorboards";
  const sky=new Mesh(new SphereGeometry(114,24,16),new ShaderMaterial({name:"dark indigo theater loft",uniforms:look,side:BackSide,depthWrite:false,
    vertexShader:"varying vec3 vP;void main(){vP=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
    fragmentShader:`
      #define SHADE_FRAGMENT
      ${SHADE}
      varying vec3 vP;
      void main(){
        vec3 d=normalize(vP);float y=smoothstep(-.15,.67,d.y);
        float h=pow(max(0.,dot(d,normalize(vec3(-.4,.19,-1.)))),4.);
        vec3 c=mix(vec3(.045,.025,.048)+.32*h*vec3(.25,.073,.13),vec3(.018,.016,.041),y);
        gl_FragColor=vec4(shadeGrade(c),1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }
      `,
  }));
  sky.name="shadow theater loft";sky.frustumCulled=false;sky.renderOrder=-1;
  return {floor,sky,lamps:lamps.value,dispose(){for(const mesh of [floor,sky]){mesh.geometry.dispose();mesh.material.dispose();}}};
}
