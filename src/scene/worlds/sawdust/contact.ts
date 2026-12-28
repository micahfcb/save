/** A loose shaving jumps when the wood catches a heel or a peg seats. */
import { BoxGeometry,Color,Group,InstancedMesh,Matrix4,MeshBasicMaterial,Vector3 } from "three";
import type { GameEvent,V3 } from "../../../contract.ts";

type Chip={pos:V3;vel:V3;age:number;life:number;roll:number;size:number;ink:number};
const colors=["#e5ac6c","#d58b55","#f4c588","#aa7549","#f8d9a1"].map(c=>new Color(c));

export function createContact(low:boolean){
  const root=new Group(),max=low?34:64,shape=new BoxGeometry(1,1,1),material=new MeshBasicMaterial({color:"#fff"});
  const mesh=new InstancedMesh(shape,material,max),matrix=new Matrix4(),spin=new Matrix4(),scale=new Vector3();
  const chips:Chip[]=[];
  mesh.frustumCulled=false;mesh.count=0;mesh.name="flying wood shavings";root.add(mesh);
  let clock=-1,seed=0;
  function scatter(pos:V3,number:number,gain:number){
    for(let n=0;n<number;n++){
      const i=seed++,a=i*2.39996,speed=(.52+(i%11)*.113)*gain;
      chips.push({pos:[pos[0]+Math.cos(a)*.15,pos[1]+.09,pos[2]+Math.sin(a)*.15],vel:[Math.cos(a)*speed,(1.1+.17*(i%7))*gain,Math.sin(a)*speed],
        age:0,life:.34+(i%8)*.076,roll:a,size:.064+.017*(i%5),ink:i%colors.length});
    }
  }
  return {
    root,
    frame(dt:number,time:number,events:GameEvent[]){
      if(time<clock)chips.length=0;
      clock=time;
      for(const e of events){
        if(e.type!=="boss")continue;
        if(e.what==="stomp")scatter(e.pos,low?9:15,.78);
        if(e.what==="clack"||e.what==="mount")scatter(e.pos,low?6:11,.7);
        if(e.what==="seat"||e.what==="straight")scatter(e.pos,low?12:21,1.16);
        if(e.what==="caught"&&e.stage===0)scatter(e.pos,low?10:16,1.3);
      }
      let n=0;
      for(let i=chips.length-1;i>=0;i--){
        const p=chips[i];p.age+=dt;
        if(p.age>=p.life){chips.splice(i,1);continue;}
        if(n===max)continue;
        const t=p.age,fall=Math.max(.012,p.pos[1]+p.vel[1]*t-4.65*t*t),s=p.size*Math.min(1,(p.life-t)*7.4);
        matrix.makeRotationY(p.roll+t*9).multiply(spin.makeRotationX(t*10.2+p.roll));
        matrix.scale(scale.set(s*.66,s*.23,s*1.84)).setPosition(p.pos[0]+p.vel[0]*t,fall,p.pos[2]+p.vel[2]*t);
        mesh.setMatrixAt(n,matrix);mesh.setColorAt(n,colors[p.ink]);n++;
      }
      mesh.count=n;mesh.instanceMatrix.needsUpdate=true;
      if(mesh.instanceColor)mesh.instanceColor.needsUpdate=true;
    },
    clear(){chips.length=0;mesh.count=0;},
    dispose(){shape.dispose();material.dispose();root.clear();},
  };
}
