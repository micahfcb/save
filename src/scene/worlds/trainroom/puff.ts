/** A little cloud of steam spreads over the point reached by Chuck's warning. */
import { InstancedMesh,Matrix4,PlaneGeometry,ShaderMaterial } from "three";
import type { V3 } from "../../../contract.ts";

export function createPuff(low:boolean){
  const count=low?8:13, at=new Matrix4();
  const material=new ShaderMaterial({
    transparent:true,depthWrite:false,name:"steam at the warning target",
    uniforms:{uOpacity:{value:0}},
    vertexShader:`
      varying vec2 vUv;
      void main(){
        vUv=uv;
        vec4 q=modelViewMatrix*instanceMatrix*vec4(0.,0.,0.,1.);
        q.x+=position.x*length(instanceMatrix[0].xyz);
        q.y+=position.y*length(instanceMatrix[1].xyz);
        gl_Position=projectionMatrix*q;
      }`,
    fragmentShader:`
      uniform float uOpacity;varying vec2 vUv;
      void main(){
        vec2 p=(vUv-.5)*2.;
        float r=length(p),grit=.06*sin(p.x*16.1)*sin(p.y*14.3);
        float alpha=(1.-smoothstep(.31,.98,r+grit))*uOpacity;
        vec3 c=mix(vec3(.96,.98,.85),vec3(.54,.78,.82),smoothstep(.22,1.06,r));
        gl_FragColor=vec4(c,alpha);
        #include <colorspace_fragment>
      }`,
  });
  const mesh=new InstancedMesh(new PlaneGeometry(1,1),material,count);
  mesh.name="puffs where the steam lands";mesh.frustumCulled=false;mesh.renderOrder=4;
  return {
    mesh,
    frame(pos:V3|undefined,age:number){
      const tick=Math.min(1,Math.max(0,(age-.08)/.48));
      mesh.visible=!!pos&&tick>0&&tick<1;
      if(!pos||!mesh.visible)return;
      const bloom=Math.sin(Math.PI*tick)**.66;
      material.uniforms.uOpacity.value=bloom*.78;
      for(let i=0;i<count;i++){
        const a=i*2.399963, r=tick*(.62+(i%5)*.31), k=(.52+i%3*.15)*(.65+.55*bloom);
        at.makeScale(k,k*(.85+i%3*.12),1).setPosition(pos[0]+Math.cos(a)*r,pos[1]+.35+(i%4)*.16+tick*.69,pos[2]+Math.sin(a)*r);
        mesh.setMatrixAt(i,at);
      }
      mesh.instanceMatrix.needsUpdate=true;
    },
    dispose(){mesh.geometry.dispose();material.dispose();mesh.dispose();},
  };
}
