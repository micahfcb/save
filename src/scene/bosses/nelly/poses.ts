import { Matrix4 } from "three";
import { JOINT } from "./model.ts";
export type Pose = [number, number, number][];
export function pose(act:string,t:number,k:number,way:number,fast:number,time:number):Pose {
  const o:Pose=JOINT.map(()=>[0,0,0]);
  const beat=time*3.3+way*.08, panic=["strike","warn","stuck","scared"].includes(act);
  const drift=Math.sin(beat)*.055;
  o[0]=[fast*.12+drift,.06*Math.sin(beat*.6),drift];
  o[1]=[-.08+drift,Math.sin(beat*.45)*.16,panic?-.18:drift];
  for (const i of [2,3,4,5,7,8]){
    const side=JOINT[i][0]>0?1:-1;
    const phase=beat+i*1.17;
    o[i]=[.32*fast+.2*Math.sin(phase),side*.2*Math.sin(phase-.6),
      side*(.18+.21*Math.sin(phase*.94)+(panic&&i<=3?1.58:0))];
  }
  if (["carry","grab","catchAndSlam","spin","toss"].includes(act)) {
    o[2]=[-2.41,.24,.28];o[3]=[-2.41,-.24,-.28];
  }
  if(act==="kick")o[5][0]=-1.5*Math.sin(Math.min(1,t/.22)*Math.PI);
  if(act==="dizzy")o[1]=[.18,.12*Math.sin(beat),-.36*Math.cos(beat)];
  if(act==="cheer"||act==="swapIn"){o[2][2]=2.1;o[3][2]=-2.1;}
  if(act==="stuck")o[0][1]=Math.sin(t*14)*.26;
  if(act==="flying")o[0][2]=k*.4;
  o[6][0]=.25+fast*.73+drift;
  return o;
}
const rot=new Matrix4(),base=new Matrix4();
export function bend(bones: Matrix4[], now: Pose, to: Pose, soft: number): void {
  now.forEach((v,i)=>{
    for(const a of [0,1,2])v[a]+=(to[i][a]-v[a])*soft;
    const [x,y,z]=JOINT[i];
    bones[i].makeTranslation(x,y,z).multiply(rot.makeRotationY(v[1])).multiply(rot.makeRotationZ(v[2])).multiply(rot.makeRotationX(v[0])).multiply(base.makeTranslation(-x,-y,-z));
    if(i)bones[i].premultiply(bones[0]);
  });
}
