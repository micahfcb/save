/** Bright scraps of thread move only at real jams, catches and closures. */
import { Color,DoubleSide,InstancedMesh,Matrix4,MeshBasicMaterial,PlaneGeometry,Vector3 } from "three";
import type { GameEvent,V3 } from "../../../contract.ts";

type Burst={at:V3;age:number;kind:string};
const COLORS=["#ffde9c","#e89b9f","#a7f3c6","#95dce5"].map(c=>new Color(c));
const SHOW=new Set(["jam","free","shut","lock","caught","reopen","glide"]);

export function createSnips(low:boolean){
  const max=low?44:68,geo=new PlaneGeometry(1,1),material=new MeshBasicMaterial({color:"white",side:DoubleSide,toneMapped:false});
  const mesh=new InstancedMesh(geo,material,max),bursts:Burst[]=[],m=new Matrix4(),spin=new Matrix4(),scale=new Vector3();
  let was=-1;mesh.count=0;mesh.frustumCulled=false;mesh.name="sparks and thread scraps from the zipper";
  return {
    mesh,
    frame(dt:number,time:number,clock:number,events:GameEvent[]){
      if(clock<was)bursts.length=0;was=clock;
      for(const e of events)if(e.type==="boss"&&SHOW.has(e.what))bursts.push({at:[...e.pos],age:0,kind:e.what});
      let q=0;
      for(let i=bursts.length-1;i>=0;i--){
        const t=bursts[i],done=t.kind==="shut"||t.kind==="lock",n=done?22:t.kind==="glide"?4:13;
        const life=done?.91:.52,age=(t.age+=dt)/life;
        if(age>=1){bursts.splice(i,1);continue;}
        for(let j=0;j<n&&q<max;j++){
          const a=j*2.39996,r=(done?2.86:1.31)*age*(.51+.16*(j%4));
          const h=(.40+.22*(j%5))*Math.sin(Math.PI*age)*(done?1.32:1);
          const k=(.072+.025*(j%4))*(1-age*.66);
          m.makeRotationY(a+time*6.3).multiply(spin.makeRotationZ(a+time*4.3)).scale(scale.set(k,k*(1.65+j%3*.50),k))
            .setPosition(t.at[0]+Math.sin(a)*r,Math.max(.15,t.at[1])+h,t.at[2]+Math.cos(a)*r);
          mesh.setMatrixAt(q,m);mesh.setColorAt(q++,COLORS[done?j%4:t.kind==="jam"?1:t.kind==="free"?2:0]);
        }
      }
      mesh.count=q;mesh.instanceMatrix.needsUpdate=true;if(mesh.instanceColor)mesh.instanceColor.needsUpdate=true;
    },
    dispose(){geo.dispose();material.dispose();mesh.dispose();},
  };
}
