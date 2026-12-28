/** The real ice patches, with skate scratches left when a crook slides. */
import { Group,Mesh,PlaneGeometry,ShaderMaterial } from "three";
import type { Boss } from "../../../contract.ts";
import { createIce } from "../../bosses/scoop/ice.ts";
import { look } from "../../kit.ts";

function tracks(){
  return new ShaderMaterial({
    name:"two fresh skate scrapes",uniforms:{...look,uLife:{value:0}},transparent:true,depthWrite:false,
    vertexShader:`varying vec2 p;void main(){p=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`
      varying vec2 p;uniform float uLife;
      void main(){
        float x=abs(p.x)-.22+p.y*.063;
        float scratch=exp(-x*x*810.)+.3*exp(-pow(x-.056,2.)*1520.);
        float lengthwise=smoothstep(-.82,-.44,p.y)*(1.-smoothstep(.44,.83,p.y));
        gl_FragColor=vec4(.93,.98,1.,uLife*lengthwise*scratch*.88);
        #include <colorspace_fragment>
      }`,
  });
}

export function createPads(){
  const root=new Group(),quad=new PlaneGeometry(1.87,3.39).rotateX(-Math.PI*.5);
  const pads=Array.from({length:5},()=>{
    const patch=createIce(),scratch=new Mesh(quad,tracks());
    scratch.renderOrder=3;root.add(patch.root,scratch);return {patch,scratch};
  });
  root.name="ice patches and skate marks";
  return {
    root,
    frame(parts:Boss["parts"]|undefined,time:number){
      for(const [i,{patch,scratch}] of pads.entries()){
        const p=parts?.[i],on=p?.id==="ice";
        patch.root.visible=!!on;scratch.visible=!!on&&p.act==="tracked";
        if(!on||!p)continue;
        const tracked=p.act==="tracked";
        patch.root.position.set(p.pos[0],.035,p.pos[2]);patch.root.scale.set(1.53,1,1.53);
        patch.root.rotation.y=tracked?Math.PI-p.heading:i*.81;
        patch.frost(tracked?.69:.88+.10*Math.sin(time*3.3+i*.7),tracked?.59:.12);
        if(tracked){
          scratch.position.set(p.pos[0],.049,p.pos[2]);scratch.rotation.y=Math.PI-p.heading;
          scratch.material.uniforms.uLife.value=Math.pow(Math.max(0,1-p.t/Math.max(.01,p.dur)),.67);
        }
      }
    },
    dispose(){for(const {patch,scratch} of pads){patch.clear();scratch.material.dispose();}quad.dispose();root.clear();},
  };
}
