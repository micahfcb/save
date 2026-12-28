/** A little motion in the red dust confirms traction and the stop at a bad tile. */
import { Color,IcosahedronGeometry,InstancedMesh,Matrix4,MeshBasicMaterial,Vector3 } from "three";
import type { Boss,GameEvent,V3 } from "../../../contract.ts";

type Grain={at:V3;vx:number;vz:number;age:number;life:number;size:number;shade:number};
const TONES=["#d68766","#e6aa7f","#ce735d","#f2c887"].map(c=>new Color(c));

export function createDust(fine:boolean){
  const size=fine?52:29,geometry=new IcosahedronGeometry(1,0),material=new MeshBasicMaterial({color:"white",transparent:true,opacity:.69,depthWrite:false});
  const mesh=new InstancedMesh(geometry,material,size),puffs:Grain[]=[],xform=new Matrix4(),scale=new Vector3();
  mesh.name="Dusty's little wheel puffs";mesh.count=0;mesh.frustumCulled=false;mesh.renderOrder=1;
  let stamp=-1,wait=0,seed=1;
  function plume(x:number,z:number,yaw:number,n:number,fast:number){
    const dx=Math.sin(yaw),dz=Math.cos(yaw);
    for(let i=0;i<n;i++){
      const a=seed++*2.39996,d=(.25+(seed%4)*.17)*fast,life=.27+.08*(i%4);
      puffs.push({at:[x+.11*Math.cos(a),.10+(i%3)*.022,z+.11*Math.sin(a)],
        vx:dx*d+Math.cos(a)*.63,vz:dz*d+Math.sin(a)*.63,age:0,life,size:.09+.037*(i%4),shade:i%TONES.length});
    }
  }
  return {
    mesh,
    frame(dt:number,time:number,clock:number,b:Boss,events:GameEvent[]){
      if(clock<stamp){puffs.length=0;wait=0;}stamp=clock;
      const yaw=Math.PI-b.heading,rolling=b.act==="drive"||b.act==="back",pivot=b.act==="turn";
      wait-=dt;
      if((rolling||pivot)&&wait<=0&&dt>0){
        const [x,_y,z]=b.pos,sign=b.act==="back"?-1:1;
        const u=.78*sign,dx=Math.sin(yaw)*u,dz=Math.cos(yaw)*u;
        const a=Math.cos(yaw)*.87,j=-Math.sin(yaw)*.87;
        plume(x-dx+a,z-dz+j,yaw+Math.PI,fine?2:1,rolling?1:.62);
        plume(x-dx-a,z-dz-j,yaw+Math.PI,fine?2:1,rolling?1:.62);wait=pivot?.12:.083;
      }
      for(const e of events)if(e.type==="boss"&&(e.what==="wrong"||e.what==="crater"||e.what==="dust"||e.what==="park")){
        plume(e.pos[0],e.pos[2],yaw+Math.PI,e.what==="crater"?13:9,1.5);
      }
      let count=0;
      for(let i=puffs.length-1;i>=0;i--){
        const p=puffs[i],k=(p.age+=dt)/p.life;
        if(k>=1){puffs.splice(i,1);continue;}
        if(count>=size)continue;
        const r=p.size*(1+k*.91)*(1-k*.87);
        xform.makeRotationY(i*1.41+time*.46).scale(scale.set(r,r*.61,r*.88))
          .setPosition(p.at[0]+p.vx*p.age,p.at[1]+.28*Math.sin(k*Math.PI*.51),p.at[2]+p.vz*p.age);
        mesh.setMatrixAt(count,xform);mesh.setColorAt(count++,TONES[p.shade]);
      }
      mesh.count=count;mesh.instanceMatrix.needsUpdate=true;if(mesh.instanceColor)mesh.instanceColor.needsUpdate=true;
    },
    hide(){mesh.count=0;puffs.length=0;},
    clear(){geometry.dispose();material.dispose();mesh.dispose();},
  };
}
