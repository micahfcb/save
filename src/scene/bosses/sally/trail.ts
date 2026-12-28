/** Lay cloth along the simulated path. A scarf segment points toward the preceding point. */
import { Group, InstancedMesh, Matrix4, Mesh, Vector3 } from "three";
import type { V3 } from "../../../contract.ts";
import { matte } from "../../bricks/pieces.ts";
import { scarf, tail } from "./model.ts";

export function createTrail(fine:boolean, limit=48) {
  const group=new Group(),material=matte({gloss:.09,rim:.19});
  const band=new InstancedMesh(scarf(fine),material,limit),fringe=new Mesh(tail(fine),material);
  fringe.matrixAutoUpdate=band.frustumCulled=fringe.frustumCulled=false;
  group.add(band,fringe);
  const m=new Matrix4(),pitch=new Matrix4(),scale=new Vector3();
  function show(head:Readonly<V3>, points:readonly {pos:Readonly<V3>}[], time:number, width=1){
    band.count=0; fringe.visible=false;
    let x=head[0],y=head[1]+.55*width,z=head[2];
    const stride=Math.max(1,Math.ceil(points.length/(limit+1)));
    for(let i=0;i<points.length;i+=stride){
      const last=i+stride>=points.length;
      const p=points[last?points.length-1:i].pos;
      const h=Math.max(.125,p[1])+.027*Math.sin(5*time-.43*i);
      const dx=x-p[0],dy=y-h,dz=z-p[2],run=Math.hypot(dx,dz),length=Math.hypot(run,dy);
      if(length<.005)continue;
      m.makeRotationY(Math.atan2(dx,dz)).multiply(pitch.makeRotationX(-Math.atan2(dy,run)))
        .scale(scale.set(width,width,length+.09*width)).setPosition((x+p[0])/2,(y+h)/2,(z+p[2])/2);
      if(last){fringe.visible=true; fringe.matrix.copy(m); fringe.matrixWorldNeedsUpdate=true;}
      else band.setMatrixAt(band.count++,m);
      x=p[0];y=h;z=p[2];
    }
    band.visible=band.count>0;band.instanceMatrix.needsUpdate=true;
  }
  return {group,show,dispose(){
    band.dispose();band.geometry.dispose();fringe.geometry.dispose();material.dispose();group.clear();
  }};
}

