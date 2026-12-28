/** The heavy plank body braces on a tilting board, then the loose joints catch up. */
import { Matrix4 } from "three";
import type { MoodName } from "../../bricks/face.ts";
import { J, JOINT } from "./model.ts";

export type Pose = [number, number, number][];
export type Balance = { tilt?: number; impact?: number; side?: number };
const { sin, cos, PI } = Math;
const PARENT = [null,J.body,J.body,J.body,null,null,J.body,J.head,J.body,J.body] as const;
const cap = (v:number,lo:number,hi:number)=>Math.max(lo,Math.min(hi,v));

export const moods: Record<string,MoodName> = {
  enter:"proud", ready:"smug", still:"smug", lure:"proud", mount:"proud", walk:"proud",
  admire:"proud", balance:"scared", straighten:"angry", stamp:"shout", settle:"glad", clack:"shout",
  stuck:"scared", warn:"angry", strike:"shout",
  dizzy:"dizzy", carried:"scared", flying:"dizzy", squashed:"dizzy", jailed:"sad", sorry:"sad",
  kick:"proud", swapIn:"glad", cheer:"glad", spin:"shout", toss:"shout", turned:"smug",
};

export function pose(act:string,t:number,k:number,way:number,fast:number,time:number,balance:Balance={}):Pose {
  const o:Pose=JOINT.map(()=>[0,0,0]);
  const [body,head,left,right,footL,footR,cape,jaw,tail,pencil]=o;
  const stride=way*4.05, beat=sin(time*2.7), swing=sin(stride)*fast;
  const tilt=cap(balance.tilt??0,-0.72,0.72), hit=cap(balance.impact??0,0,1), side=balance.side || Math.sign(tilt) || 1;
  body[0]=0.07*fast+beat*.016+tilt*.74;
  body[2]=swing*.057-tilt*.26;
  head[0]=-.031+fast*.018+sin(time*3.65)*.025;
  head[1]=.098*sin(time*1.3);
  head[2]=.062+.053*sin(time*2.94)-body[2]*.41;
  left[0]=-.17-.54*swing;
  right[0]=-.18+.54*swing;
  left[2]=.074+.44*Math.abs(tilt);
  right[2]=-.074-.44*Math.abs(tilt);
  footL[0]=.73*swing;
  footR[0]=-.73*swing;
  cape[0]=-.11-.71*fast+.055*sin(time*7.7);
  cape[2]=.085*sin(time*5)-tilt*.7;
  jaw[0]=.062+.034*sin(time*3.1);
  tail[0]=.055*sin(time*4.2)+.15*fast;
  tail[1]=.13*sin(time*3.6-.77)+.19*swing;
  tail[2]=-tilt*.44;
  pencil[2]=.04*sin(time*8.2)+.12*swing;

  switch(act) {
    case "enter":
    case "cheer":
      left[2]=1.54+.36*sin(time*8.6);
      right[2]=-1.3;
      head[2]=-.17;
      head[0]=-.071;
      jaw[0]=.32;
      break;
    case "mount":
    case "admire": {
      const proud=sin(PI*cap(k*1.2,0,1));
      body[0]=-.10+.053*beat;
      head[0]=.092-.11*proud;
      head[1]=side*(.23+.085*sin(time*2.18));
      head[2]=-.12*side;
      jaw[0]=.122;
      left[2]=1.03+.21*proud;
      right[2]=-.79;
      left[0]=-1.07;
      right[0]=-.78;
      tail[1]+=.106*side;
      break;
    }
    case "balance": {
      const wobble=.18*sin(t*15.2)*Math.exp(-2.2*t), offset=side*(.13+wobble);
      body[2]-=offset;
      head[2]=offset*.81;
      head[0]=.163+.081*sin(t*10.1);
      head[1]=side*.138;
      left[2]=1.33+.37*wobble;
      right[2]=-1.37+.42*wobble;
      left[0]=-.56+.17*sin(t*7.4);
      right[0]=-.59-.22*sin(t*8.1);
      jaw[0]=.31+.13*sin(t*11.4);
      tail[0]=-.13+Math.abs(wobble)*.48;
      tail[1]=-side*.25;
      break;
    }
    case "straighten":
    case "stuck": {
      const gulp=Math.exp(-3.3*t)*sin(t*18.6);
      body[0]=.14+gulp*.13;
      head[0]=.16+gulp*.21;
      head[2]=side*.16;
      left[2]=1.19+.27*gulp;
      right[2]=-1.27+.21*gulp;
      tail[0]=-.089;
      jaw[0]=.25+.11*gulp;
      break;
    }
    case "warn":
    case "strike":
    case "stamp":
    case "clack":
      head[0]=-.105+.21*k;
      jaw[0]=.32+sin(k*PI)*.16;
      body[0]=-.105*sin(k*PI);
      left[2]=.93;
      right[2]=-.94;
      tail[0]=-.20*sin(k*PI);
      break;
    case "settle":
      body[0]=-sin(k*PI)*.21;
      head[2]=side*.27*sin(k*PI);
      left[0]=-1.12;
      right[0]=-1.16;
      jaw[0]=.22;
      break;
    case "dizzy":
    case "squashed":
    case "carried":
    case "flying":
      body[2]=.13*sin(t*5.7);
      head[2]=.29+.19*cos(t*5.4);
      head[0]=.25+.10*sin(t*5.27);
      jaw[0]=.36+.08*sin(t*8.3);
      left[2]=.71;
      right[2]=-.57;
      right[0]=-.28;
      tail[0]=.19+.15*cos(t*10);
      break;
    case "jailed":
    case "sorry":
      head[0]=.29;
      head[2]=-.21;
      left[0]=-.63;
      right[0]=-.66;
      jaw[0]=.14;
      break;
    case "grab":
    case "toss":
    case "spin":
      left[0]=right[0]=-1.62;
      tail[1]+=.48*sin(time*11);
      break;
    case "carry":
    case "catchAndSlam":
      left[0]=right[0]=-2.64;
      head[0]=-.17;
      break;
    case "kick":
      footR[0]=-1.42*sin(PI*cap(t/.21,0,1));
      body[0]=-.19;
      head[0]=-.07;
      left[0]=-.35;
      right[0]=.54;
      break;
    case "turned":
      head[0]=-.13;
      head[2]=-.13;
      head[1]=-.13;
      break;
  }

  if (hit > 0) {
    body[0]-=.125*hit;
    head[0]+=.23*hit;
    head[2]+=side*.11*hit;
    left[2]+=.33*hit;
    right[2]-=.33*hit;
    jaw[0]+=.17*hit;
    tail[0]+=.26*hit;
    pencil[2]+=.29*hit;
  }
  return o;
}

const pivot=new Matrix4(),turn=new Matrix4();
export function bend(bones:Matrix4[],now:Pose,target:Pose,soft:number):void {
  for (const [i,o] of now.entries()) {
    for (const a of [0,1,2]) o[a]+=(target[i][a]-o[a])*soft;
    const [pitch,yaw,roll]=o,[x,y,z]=JOINT[i], parent=PARENT[i];
    bones[i].makeTranslation(x,y,z).multiply(turn.makeRotationY(yaw)).multiply(turn.makeRotationZ(roll))
      .multiply(turn.makeRotationX(pitch)).multiply(pivot.makeTranslation(-x,-y,-z));
    if(parent!==null) bones[i].premultiply(bones[parent]);
  }
}
