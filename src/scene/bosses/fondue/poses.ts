/** The Duke conducts from his boat and loses his balance as it settles. */
import { Matrix4 } from "three";
import { J, JOINT } from "./model.ts";

export type Pose=[number,number,number][];
const {sin,cos,PI}=Math;
export function pose(act:string,t:number,k:number,way:number,fast:number,time:number):Pose{
  const o:Pose=JOINT.map(()=>[0,0,0]);
  const [body,head,left,right,, ,cape]=o;
  const step=sin(way*4.50)*fast,pulse=sin(time*2.12);
  body[0]=.026*pulse+.076*fast;
  body[2]=.024*cos(time*2.71)-.056*step;
  head[0]=.029*sin(time*2.61);
  head[2]=.047*cos(time*2.05);
  left[0]=-.193-.53*step;
  right[0]=-.171+.47*step;
  left[2]=.111;
  right[2]=-.106;
  cape[0]=-.065-.19*fast;
  cape[2]=.032*step;

  switch(act){
    case "enter":
      head[0]=-.04+.168*sin(k*PI);
      head[2]=.066;
      left[2]=.35+.74*sin(k*PI);
      right[2]=-.22-.28*sin(k*PI);
      right[0]=-.75;
      break;
    case "float":
      body[0]=.024*pulse;
      body[2]=.032*cos(time*1.92);
      head[2]=.073*sin(time*1.47);
      right[0]=-.285-.145*sin(time*3.1);
      right[2]=-.25-.087*cos(time*2.81);
      break;
    case "gate":
      body[0]=-.087*sin(k*PI);
      body[2]=-.050*sin(k*PI);
      head[1]=.22;
      head[2]=-.108;
      left[0]=-.642;left[2]=.51;
      right[0]=-.83+.26*sin(k*PI*2);
      right[2]=-.63;
      break;
    case "drain": {
      const drop=sin(k*PI);
      body[0]=-.031*drop;
      body[2]=.063*sin(PI*k*2);
      head[0]=.266*drop+.068;
      head[2]=.118*sin(PI*k*2+.38);
      left[0]=-.57;left[2]=.46+.67*drop;
      right[0]=-.54;right[2]=-.41-.47*drop;
      break;
    }
    case "grounded":
      body[0]=.017*sin(t*11.7);
      body[2]=.028*sin(t*14.6)*(1-k);
      head[0]=.173-.235*sin(k*PI);
      head[2]=.144*sin(t*8.2);
      left[2]=.64;right[2]=-.72;
      left[0]=-.76;right[0]=-.63;
      break;
    case "dizzy":
    case "carried":
    case "flying":
    case "squashed":
      body[0]=.067*sin(t*4.23);
      body[2]=.120*sin(t*4.1);
      head[2]=.153*sin(t*4.0+.96);
      left[2]=.71;right[2]=-.79;
      left[0]=-.51;right[0]=-.54;
      break;
    case "jailed":
    case "sorry":
      body[0]=.053;
      head[0]=.271;
      head[2]=-.096;
      left[0]=-.37;right[0]=-.42;
      left[2]=.03;right[2]=-.02;
      break;
    case "free":
    case "cheer":
      head[0]=-.105;
      left[0]=-.65;right[0]=-.85;
      left[2]=.83+.257*sin(k*PI);right[2]=-.81-.252*sin(k*PI);
      break;
    case "grab":
    case "spin":
    case "toss":
      left[0]=right[0]=-1.51;
      break;
    case "carry":
    case "catchAndSlam":
      left[0]=right[0]=-2.25;
      break;
    case "kick": {
      const launch=sin(PI*Math.min(1,t/.24));
      body[0]=-.199*launch;head[0]=.124*launch;
      left[0]=-.54;right[0]=.55;
      break;
    }
  }
  return o;
}

const r=new Matrix4(),p=new Matrix4();
export function bend(bones:Matrix4[],now:Pose,to:Pose,soft:number):void{
  now.forEach((turn,i)=>{
    for(let axis=0;axis<3;axis++)turn[axis]+=(to[i][axis]-turn[axis])*soft;
    const [x,y,z]=JOINT[i];
    bones[i].makeTranslation(x,y,z).multiply(r.makeRotationY(turn[1]))
      .multiply(r.makeRotationZ(turn[2])).multiply(r.makeRotationX(turn[0]))
      .multiply(p.makeTranslation(-x,-y,-z));
    if(i!==J.body&&i!==J.legL&&i!==J.legR)bones[i].premultiply(bones[J.body]);
  });
}
