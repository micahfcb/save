/** The Sultan studies the beach, braces for surf, and slumps as the towers wash out. */
import { Matrix4 } from "three";
import { J, JOINT } from "./model.ts";

export type Pose=[number,number,number][];
const {sin,cos,PI}=Math;
export function pose(act:string,t:number,k:number,way:number,fast:number,time:number):Pose{
  const out:Pose=JOINT.map(()=>[0,0,0]);
  const [body,head,left,right,near,far,cape,towerL,towerR]=out;
  const stride=sin(way*3.62)*fast,idle=sin(time*2.42);
  body[0]=.019*idle+.070*fast;body[2]=.042*stride;
  head[0]=-.047+.050*idle;head[2]=.051*cos(time*1.72);
  left[0]=-.166-.471*stride;right[0]=-.161+.471*stride;
  left[2]=.161;right[2]=-.168;
  near[0]=.554*stride;far[0]=-.554*stride;
  cape[0]=-.063-.224*fast;cape[2]=.061*stride;

  switch(act){
    case "enter":
    case "cast":
    case "build":
    case "ready":
    case "still":
      head[0]=-.126+.073*sin(k*PI);head[2]=-.108;
      left[2]=.342;right[2]=-.301;right[0]=-.418;
      break;
    case "warn":
    case "wave":
    case "brace":
    case "strike":
      body[0]=.061;head[0]=.177;head[2]=.113*sin(t*4.3);
      left[0]=-.576;right[0]=-.631;left[2]=.39;right[2]=-.44;
      break;
    case "flood":
    case "wash":
    case "hurt":
      body[0]=-.074+.168*sin(k*PI);body[2]=.089*sin(k*PI*1.6);
      head[0]=.165;head[2]=-.156;
      left[0]=-.663;right[0]=-.663;left[2]=.813;right[2]=-.785;
      towerL[2]=-.115*sin(k*PI);towerR[2]=.126*sin(k*PI);
      break;
    case "crumble":
    case "bow":
    case "end":
    case "cheer":{
      const bow=sin(k*PI);
      body[0]=.289*bow;head[0]=.163*bow;
      left[0]=-.516-.48*bow;right[0]=-.462;
      left[2]=.54+.35*bow;right[2]=-.55;
      towerL[2]=-.088*bow;towerR[2]=.099*bow;
      break;
    }
    case "miss":
      head[0]=.129;head[2]=-.173;
      left[2]=.470;right[2]=-.470;
      break;
    case "dizzy":
    case "carried":
    case "flying":
    case "squashed":
      body[0]=.079*sin(t*3.96);body[2]=.143*sin(t*4.29);
      head[2]=.164*sin(t*4.22+.70);left[2]=.670;right[2]=-.720;
      break;
    case "jailed":
    case "sorry":
      body[0]=.064;head[0]=.218;head[2]=-.121;left[2]=.075;right[2]=-.086;
      break;
    case "grab":
    case "spin":
    case "toss":
      left[0]=right[0]=-1.53;
      break;
    case "carry":
    case "catchAndSlam":
      left[0]=right[0]=-2.14;
      break;
    case "kick":{
      const kick=sin(PI*Math.min(1,t/.24));
      body[0]=.083*kick;near[0]=-1.09*kick;left[0]=-.469;right[0]=.411;
      break;
    }
  }
  return out;
}

const r=new Matrix4(),p=new Matrix4();
export function bend(bones:Matrix4[],now:Pose,to:Pose,soft:number):void{
  now.forEach((turn,i)=>{
    for(let a=0;a<3;a++)turn[a]+=(to[i][a]-turn[a])*soft;
    const [x,y,z]=JOINT[i];
    bones[i].makeTranslation(x,y,z).multiply(r.makeRotationY(turn[1]))
      .multiply(r.makeRotationZ(turn[2])).multiply(r.makeRotationX(turn[0]))
      .multiply(p.makeTranslation(-x,-y,-z));
    if(i!==J.body&&i!==J.legL&&i!==J.legR)bones[i].premultiply(bones[J.body]);
  });
}

/** Apply after bend. Each washed side settles independently without moving the face. */
export function sinkTowers(bones:Matrix4[],left:number,right:number):void{
  const a=Math.max(0,Math.min(1,left)),b=Math.max(0,Math.min(1,right));
  bones[J.towerL].multiply(r.makeTranslation(.12*a,-.59*a,0));
  bones[J.towerR].multiply(r.makeTranslation(-.12*b,-.59*b,0));
}
