/** The floodlit pitch and ink-black evening above the stands. */
import { BackSide,Mesh,PlaneGeometry,ShaderMaterial,SphereGeometry } from "three";
import { SHADE,look } from "../../kit.ts";
import { CUP_GOAL_Z } from "../../../worlds/cupnight.ts";

const PLANE=`
  varying vec3 vW;
  void main(){vec4 p=modelMatrix*vec4(position,1.);vW=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}
`;

export function createTurf(low:boolean){
  const grass=new Mesh(new PlaneGeometry(160,160).rotateX(-Math.PI*.5),new ShaderMaterial({
    name:"mown pitch with painted lines and reflected stadium lights",vertexShader:PLANE,uniforms:look,
    fragmentShader:`
      #define SHADE_FRAGMENT
      ${SHADE}
      varying vec3 vW;
      const float goal=${CUP_GOAL_Z.toFixed(2)};
      float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
      float line(float x,float at,float r){return 1.-smoothstep(r,r+.012+fwidth(x)*.65,abs(x-at));}
      float between(float x,float a,float b){return smoothstep(a-.08,a+.02,x)*(1.-smoothstep(b-.02,b+.08,x));}
      float box(vec2 p,float x,float a,float b){
        return max(between(p.y,a,b)*line(abs(p.x),x,.054),
                   between(abs(p.x),0.,x)*max(line(p.y,a,.054),line(p.y,b,.054)));
      }
      void main(){
        vec2 p=vW.xz;
        float radius=length(p);
        float infield=1.-smoothstep(21.52,22.05,radius);
        float stripe=smoothstep(.37,.54,fract((p.y+goal)*.185));
        float grassClose=1.-smoothstep(.025,.082,length(fwidth(p)));
        float nap=hash(floor(vW.xz*108.))-.5;
        float lamp=exp(-dot((p-vec2(-7.,-4.0))*.089,(p-vec2(-7.,-4.0))*.089))+
          exp(-dot((p-vec2(9.3,7.1))*.084,(p-vec2(9.3,7.1))*.084));
        vec3 outer=mix(vec3(.047,.108,.145),vec3(.063,.16,.20),.5+.5*nap);
        vec3 turf=mix(vec3(.050,.295,.227),vec3(.073,.376,.261),stripe);
        turf*=.89+lamp*.22;
        turf+=vec3(.018,.044,.027)*nap*grassClose;
        float run=line(radius,21.15,.071)+line(radius,20.73,.04);
        float end=box(p,10.8,goal,13.3);
        float penalty=box(p,6.20,goal,goal+4.10)*.81;
        float inner=box(p,4.98,goal,goal+1.69)*.67;
        float center=between(abs(p.x),0.,10.8)*line(p.y,2.36,.045);
        float circle=line(length(p-vec2(0.,2.36)),2.28,.065);
        float arc=line(length(p-vec2(0.,goal+2.51)),2.59,.054)*between(p.y,goal+4.15,goal+5.18);
        float dot=1.-smoothstep(.117,.145,length(p-vec2(0.,2.36)));
        float paint=max(max(end,penalty),max(inner,max(max(center,circle)*.60,max(arc*.71,dot))));
        vec3 c=mix(outer,turf,infield);
        c=mix(c,vec3(.70,.84,.66),paint*.72);
        c=mix(c,vec3(.57,.57,.62),run*.43);
        float lane=1.-smoothstep(.029,.061,abs(abs(p.x)-6.42));
        float mark=between(p.y,-.1,11.2)*lane*smoothstep(.71,.79,fract(p.y*.92));
        c=mix(c,vec3(.52,.77,.67),mark*.35);
        gl_FragColor=vec4(shadeFinish(c,vW),1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  }));
  grass.position.y=-.076;grass.name="painted and mown football pitch";
  const dome=new Mesh(new SphereGeometry(102,low?24:38,low?11:17),new ShaderMaterial({
    name:"blue evening sky over the cup",side:BackSide,depthWrite:false,uniforms:look,
    vertexShader:"varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
    fragmentShader:`
      #define SHADE_FRAGMENT
      ${SHADE}
      varying vec3 p;
      float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
      void main(){
        vec3 d=normalize(p);float horizon=smoothstep(.0,.63,d.y);
        vec3 c=mix(uSkyLow,uSkyHigh,horizon);
        float haze=pow(max(0.,dot(d,normalize(vec3(-.52,.13,-.73)))),5.);
        c+=haze*vec3(.071,.093,.169);
        vec2 coords=vec2(atan(d.x,-d.z+.0001)*67.,d.y*116.);
        float sparks=step(.979,hash(floor(coords)))*(1.-smoothstep(.036,.13,length(fract(coords)-.5)))*smoothstep(.19,.62,d.y);
        c+=sparks*vec3(.58,.67,.87);
        gl_FragColor=vec4(shadeGrade(c),1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  }));
  dome.frustumCulled=false;dome.renderOrder=-1;dome.name="blue stadium night";
  return {grass,dome,dispose(){for(const m of [grass,dome]){m.geometry.dispose();m.material.dispose();}}};
}
