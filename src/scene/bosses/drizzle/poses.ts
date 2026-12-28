/** Boots take the weight during the glide. The cloud and gauge trail the motion. */
import { Matrix4 } from "three";
import { J, JOINT } from "./model.ts";

export type Pose=[number,number,number][];
const {sin,cos,PI}=Math;
export function pose(act:string,t:number,k:number,way:number,fast:number,time:number):Pose{
  const out:Pose=JOINT.map(()=>[0,0,0]);
  const [body,head,left,right,near,far,cape,wire]=out;
  const step=sin(way*3.3)*fast,wave=sin(time*2.1);
  body[0]=.028*cos(time*2.3)+.10*fast;
  body[2]=.035*wave+.085*step;
  head[2]=-.052*wave;
  head[1]=.051*sin(time*1.7);
  left[0]=-.21-.58*step;right[0]=-.15+.58*step;
  left[2]=.19;right[2]=-.19;
  near[0]=.63*step;far[0]=-.63*step;
  cape[0]=-.15-.21*fast;
  wire[2]=.045*wave-.08*step;

  switch(act){
    case "enter":
      head[0]=-.13*sin(k*PI);
      left[2]+=.54*sin(k*PI);right[2]-=.54*sin(k*PI);
      break;
    case "aim":
      body[0]=.133;
      body[1]=-.21;
      head[1]=.27;
      head[2]=-.086;
      left[0]=-1.18;left[2]=.40;
      right[0]=-.51;right[2]=-.31;
      wire[2]=-.108;
      break;
    case "shine":
      body[0]=-.121;
      head[0]=-.18;
      right[0]=-1.53;
      right[2]=-.27;
      left[2]=.51;
      wire[0]=.21;
      break;
    case "rain":
      body[0]=.121+.066*sin(t*4.7);
      body[2]=.074*sin(t*3.0);
      head[0]=.197;
      left[2]=.55-.061*sin(t*3.9);right[2]=-.55-.061*sin(t*3.9);
      wire[0]=-.206-.085*cos(t*4.6);
      break;
    case "trace":
      body[0]=.202;
      body[2]=.074*sin(t*5.3);
      head[0]=.138;
      head[1]=.161*sin(t*3.6);
      left[0]=-1.23;right[0]=-.46;
      left[2]=.37;right[2]=-.43;
      near[0] -= .134;
      break;
    case "join":
    case "cheer":
      body[0]=-.22*sin(k*PI);
      head[0]=-.10*sin(k*PI);
      left[2]=.49+.93*sin(k*PI);right[2]=-.49-.91*sin(k*PI);
      left[0]=-.53;right[0]=-.51;
      wire[2]=-.172*sin(k*PI);
      break;
    case "slide":
      body[0]=-.43;
      body[2]=.103*sin(t*6.1);
      head[0]=.17;
      head[2]=-.14*sin(t*6.1);
      left[2]=.91;right[2]=-.91;
      left[0]=-.86;right[0]=-.60;
      near[0]=-.69+.12*sin(t*7.2);far[0]=-.54-.13*sin(t*7.2);
      near[1]=-.21;far[1]=.23;
      cape[0]=-.54;
      wire[0]=.41;
      break;
    case "miss":
    case "stuck":
      body[0]=.13;
      body[2]=.17*cos(t*5.8);
      head[1]=.16*sin(t*5.8);
      left[2]=.67;right[2]=-.73;
      near[1]=-.18;far[1]=.24;
      wire[2]=.13*cos(t*5.4);
      break;
    case "dizzy":
    case "carried":
    case "flying":
    case "squashed":
      body[0]=.093*cos(t*4.3);
      body[2]=.182*sin(t*3.7);
      head[2]=-.13*sin(t*3.7-.46);
      left[2]=.59;right[2]=-.51;
      wire[2]=-.20*sin(t*3.7+.62);
      break;
    case "jailed":
    case "sorry":
      body[0]=.16;
      head[0]=.25;
      head[2]=-.108;
      left[0]=-1.13;right[0]=-1.13;
      left[2]=-.08;right[2]=.08;
      wire[0]=.16;
      break;
    case "grab":
    case "spin":
    case "toss":
      left[0]=right[0]=-1.40;
      break;
    case "carry":
    case "catchAndSlam":
      left[0]=right[0]=-2.44;
      break;
    case "kick": {
      const swing=sin(PI*Math.min(1,t/.23));
      far[0]=-1.09*swing;body[0]=.20*swing;
      left[0]=-.74*swing;right[0]=.44*swing;
      wire[2]=.105*swing;
      break;
    }
  }
  return out;
}

const m=new Matrix4(),p=new Matrix4();
export function bend(bones:Matrix4[],now:Pose,to:Pose,blend:number):void{
  now.forEach((turn,i)=>{
    for(let a=0;a<3;a++)turn[a]+=(to[i][a]-turn[a])*blend;
    const [x,y,z]=JOINT[i];
    bones[i].makeTranslation(x,y,z).multiply(m.makeRotationY(turn[1]))
      .multiply(m.makeRotationZ(turn[2])).multiply(m.makeRotationX(turn[0]))
      .multiply(p.makeTranslation(-x,-y,-z));
    if(i===J.wire)bones[i].premultiply(bones[J.head]);
    else if(i!==J.body&&i!==J.legL&&i!==J.legR)bones[i].premultiply(bones[J.body]);
  });
}
