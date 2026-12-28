/** Small goal, rebound and gate bursts. The football is drawn by the normal cast. */
import { Color,DoubleSide,InstancedMesh,Matrix4,MeshBasicMaterial,PlaneGeometry,Vector3 } from "three";
import type { Boss,GameEvent,V3 } from "../../../contract.ts";

const COLORS=["#ffe3a0","#80f7c7","#fd9780","#95c6fa"].map(c=>new Color(c));
const MARKS=new Set(["gate","miss","save","rebound","bank","goal"]);
type Burst={at:V3;age:number;kind:string};
export function createConfetti(low:boolean){
  const max=low?57:105,geo=new PlaneGeometry(1,1),material=new MeshBasicMaterial({color:"white",side:DoubleSide,toneMapped:false});
  const mesh=new InstancedMesh(geo,material,max),m=new Matrix4(),tilt=new Matrix4(),scale=new Vector3(),bursts:Burst[]=[];
  mesh.name="paper confetti at the goal and across the gate";
  mesh.count=0;mesh.frustumCulled=false;
  let stamp=-1,act="";
  return {
    mesh,
    frame(dt:number,time:number,clock:number,b:Boss|null,events:GameEvent[]){
      if(clock<stamp){bursts.length=0;act="";}stamp=clock;
      let scored=false;
      for(const e of events)if(e.type==="boss"&&MARKS.has(e.what)){
        bursts.push({at:[...e.pos],age:0,kind:e.what});scored||=e.what==="goal";
      }
      if(b?.act==="goal"&&act!=="goal"&&!scored)bursts.push({at:[b.x.side>0?-2.7:2.7,.64,-7.78],age:b.t,kind:"goal"});
      act=b?.act??"";
      let count=0;
      for(let i=bursts.length-1;i>=0;i--){
        const x=bursts[i],goal=x.kind==="goal",bad=x.kind==="miss"||x.kind==="save";
        const life=goal?1.38:.48,age=(x.age+=dt)/life;
        if(age>=1){bursts.splice(i,1);continue;}
        const [px,py,pz]=x.at,n=goal?max-8:12;
        for(let j=0;j<n&&count<max;j++){
          const a=j*2.39996,s=(1-age*.75)*(.086+.025*(j%5)+(goal?.058:0));
          const drift=(goal?4.7:1.12)*age*(.38+.095*(j%7));
          const jump=(goal?1.1+(j%11)*.22:.36+(j%6)*.10)*Math.sin(Math.PI*age);
          m.makeRotationY(a+time*4.6).multiply(tilt.makeRotationX(time*5.1+j*.74)).scale(scale.set(s,s*(j%2?1.80:.70),s));
          m.setPosition(px+Math.cos(a)*drift,Math.max(.14,py)+jump,pz+Math.sin(a)*drift);
          mesh.setMatrixAt(count,m);mesh.setColorAt(count++,COLORS[goal?j%4:bad?2:j%3===0?0:1]);
        }
      }
      mesh.count=count;mesh.instanceMatrix.needsUpdate=true;
      if(mesh.instanceColor)mesh.instanceColor.needsUpdate=true;
    },
    dispose(){geo.dispose();material.dispose();mesh.dispose();},
  };
}
