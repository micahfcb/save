/** Pat drifts above the floor until his quilt relaxes into a wide, low fold. */
import { Matrix4 } from "three";
import { J, JOINT } from "./model.ts";

export type Pose = [number,number,number][] & { fold?:number };
const { sin, cos, PI }=Math;

export function pose(act: string,t: number,k: number,way: number,fast: number,time: number): Pose {
  const o:Pose=JOINT.map(()=>[0,0,0]);
  const [body,head,left,right]=o, cape=o[J.cape];
  const sway=sin(time*2.4), ripple=sin(time*3.4+way*1.2);
  body[0]=.029*cos(time*2.1)+.083*fast;
  body[2]=.065*sway;
  head[2]=-.039*sway;
  left[2]= .13+.167*ripple;
  right[2]=-.12+.154*ripple;
  left[1]= .13*fast+.108*sin(time*2.7);
  right[1]=-.13*fast+.108*sin(time*2.7);
  cape[0]=-.13*fast-.047*ripple;
  switch(act){
    case "enter":
    case "cheer":
      body[0]=.17*sin(PI*k);
      left[2]+=.42*sin(PI*k);
      right[2]-=.42*sin(PI*k);
      break;
    case "strike":
    case "search":
    case "show":
      body[0]=-.12;
      left[1]-=.49;
      right[1]+=.25;
      left[2]+=.18;
      break;
    case "stuck":
    case "pin":
    case "pinned":
    case "attach":
    case "press":
      o.fold=.22+.037*sin(t*6.0);
      body[2]=-.128*cos(t*3.6);
      left[1]=-.18;
      right[1]=.25;
      left[2]=-.15;right[2]=.15;
      break;
    case "smooth":
    case "fold":
    case "tuck":
      o.fold=.30+.45*k;
      body[0]=.14+.19*k;
      body[2]=.093*sin(t*7.0)*(1-k);
      left[2]=-.34+sin(t*5)*.12;
      right[2]=.31+sin(t*5)*.12;
      break;
    case "dizzy":
    case "asleep":
    case "squashed":
    case "carried":
    case "flying":
      o.fold=.72;
      body[0]=.38;
      body[2]=.068*sin(t*3.2);
      head[0]=.03;
      left[2]=-.16;right[2]=.24;
      break;
    case "jailed":
    case "sorry":
      o.fold=.34;
      body[0]=.20;
      left[1]=-.25;right[1]=.25;
      break;
    case "grab":
    case "toss":
    case "spin":
      left[1]=-.79;right[1]=.79;
      left[2]=.25;right[2]=-.25;
      break;
    case "carry":
    case "catchAndSlam":
      left[1]=-.55;right[1]=.55;
      left[2]=.72;right[2]=-.72;
      break;
    case "kick": {
      const flick=sin(PI*Math.min(1,t/.26));
      body[0]=-.26*flick;
      left[2]+=.31*flick;
      right[2]-=.31*flick;
      break;
    }
  }
  return o;
}

const rotation=new Matrix4(),pivot=new Matrix4(),cell=new Matrix4();
/** Flaps turn about their seams. The settled quilt spreads out from the hem. */
export function bend(bones: Matrix4[],now: Pose,to: Pose,blend: number): void {
  now.forEach((turn,i)=>{
    for(let a=0;a<3;a++)turn[a]+=(to[i][a]-turn[a])*blend;
    const [x,y,z]=JOINT[i];
    bones[i].makeTranslation(x,y,z).multiply(rotation.makeRotationY(turn[1]))
      .multiply(rotation.makeRotationZ(turn[2])).multiply(rotation.makeRotationX(turn[0]))
      .multiply(pivot.makeTranslation(-x,-y,-z));
    if(i!==J.body)bones[i].premultiply(bones[J.body]);
  });
  const previous=now.fold??0, amount=previous+((to.fold??0)-previous)*blend;
  now.fold=amount;
  cell.makeScale(1+.17*amount,1-.43*amount,1+.25*amount);
  cell.setPosition(0,.11*amount,0);
  for(let i=0;i<JOINT.length;i++)bones[i].premultiply(cell);
}
