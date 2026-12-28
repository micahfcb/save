/** The surround pitches as one piece. The loose canvas, cape and tears follow it. */
import { Matrix4 } from "three";
import { J, JOINT } from "./model.ts";

export type Pose=[number,number,number][];
const {sin,cos,PI}=Math;

export function pose(act:string,t:number,k:number,way:number,fast:number,time:number):Pose{
  const out:Pose=JOINT.map(()=>[0,0,0]);
  const [body,head,l,r,footL,footR,cape,tearL,tearR,pigment]=out;
  const step=sin(way*3.36)*fast;
  body[0]=.066*fast+.028*sin(time*2.7);
  body[2]=.051*step;
  head[0]=.028+.043*sin(time*2.4);
  l[0]=-.510*step;r[0]=.510*step;
  l[2]=.120;r[2]=-.120;
  footL[0]=.592*step;footR[0]=-.592*step;
  cape[0]=.185+.517*fast+.060*sin(time*4.9);
  pigment[0]=1;
  switch(act){
    case "enter":
      body[2]=.154*sin(k*PI);head[0]=-.202;
      l[2]=.112;r[2]=-1.142-.340*sin(4.2*t);
      pigment[0]=0;break;
    case "lure":
      body[0]=.129;head[0]=.074;
      r[0]=-.714;r[2]=-1.416-.103*sin(t*3.9);l[2]=.292;
      pigment[0]=0;break;
    case "rewind":
      body[2]=.065*sin(t*2.3);head[0]=.095;head[2]=.083*sin(t*2.6);
      l[0]=-1.16+.465*cos(t*5);r[0]=-1.16-.465*cos(t*5);l[2]=.189;r[2]=-.189;
      pigment[0]=0;break;
    case "press":
      body[0]=.104+.054*sin(t*3);head[0]=.095+.032*sin(t*3);
      l[0]=-1.43;r[0]=-1.43;l[2]=.47;r[2]=-.47;
      pigment[0]=0;break;
    case "paint":
      body[2]=.077*sin(t*4.1);head[0]=-.074;
      l[0]=-1.11;l[2]=.88+.470*sin(t*4.1);
      r[0]=-1.42;r[2]=-1.06-.312*cos(t*4.1);
      pigment[0]=Math.max(0,Math.min(1,(k-.28)*1.62));break;
    case "cry":
      body[0]=-.106-.053*sin(t*5.7);head[0]=-.020-.061*sin(t*5.7);
      l[0]=-.927;l[2]=.80+.09*sin(t*5.7);r[0]=-.927;r[2]=-.80-.09*sin(t*5.7);
      for(const [i,tear] of [tearL,tearR].entries()){
        const progress=(t*(i?1.44:1.33)+.21*i)%1;
        tear[0]=Math.min(1,Math.max(0,(t-.11)*4),Math.sin(progress*PI)*1.63);
        tear[1]=-.760*progress;tear[2]=(i?-1:1)*.257*progress;
      }
      break;
    case "dizzy":case "carried":case "flying":case "squashed":
      body[2]=.175*sin(t*4);head[2]=.171*sin(t*4+1);l[2]=.711;r[2]=-.711;
      l[0]=-.463;r[0]=-.463;break;
    case "jailed":case "sorry":
      head[0]=.090;body[0]=.132;l[0]=-1.01;r[0]=-1.01;l[2]=.057;r[2]=-.057;break;
    case "cheer":case "free":
      l[2]=2.25;r[2]=-2.25;body[2]=.083*sin(t*3.8);break;
    case "grab":case "toss":case "spin":l[0]=r[0]=-1.64;break;
    case "carry":case "catchAndSlam":l[0]=r[0]=-2.67;break;
    case "kick":footR[0]=-1.26*sin(Math.min(1,t/.23)*PI);l[0]=-.81;r[0]=.67;break;
  }
  return out;
}

const m=new Matrix4(),q=new Matrix4();
export function bend(bones:Matrix4[],now:Pose,to:Pose,soft:number):void{
  now.forEach((v,i)=>{
    for(const a of [0,1,2])v[a]+=(to[i][a]-v[a])*soft;
    const [x,y,z]=JOINT[i],bone=bones[i];
    if(i===J.tearL||i===J.tearR||i===J.pigment){
      const s=Math.max(.001,v[0]);
      bone.makeTranslation(x+v[2],y+v[1],z+.058*Math.abs(v[1])).multiply(m.makeScale(s,s,s))
        .multiply(q.makeTranslation(-x,-y,-z)).premultiply(bones[J.head]);
      return;
    }
    bone.makeTranslation(x,y,z).multiply(m.makeRotationY(v[1])).multiply(m.makeRotationZ(v[2]))
      .multiply(m.makeRotationX(v[0])).multiply(q.makeTranslation(-x,-y,-z));
    if(i!==J.body&&i!==J.legL&&i!==J.legR)bone.premultiply(bones[J.body]);
  });
}
