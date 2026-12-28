/** Stacks of folded fabric, thread reels, and the low hem around the denim playfield. */
import { Mesh } from "three";
import type { Solid,WorldSpec } from "../../../contract.ts";
import { Forge,spot } from "../racetrack/forge.ts";
import { circle,cloth,ink } from "./denim.ts";

const GOLD="#edba79",CREAM="#eee0c8",INK="#394875",DENIM="#526e9d",PLUM="#946f9a",TEAL="#529b9b",PINK="#ca8695";
const ALL=[INK,TEAL,PLUM,PINK,DENIM];

function spool(f:Forge,r:number,h:number,base:string,low:boolean){
  const n=low?12:26;
  f.lathe([[.02,.01],[r*.89,.01],[r,.056],[r,.14],[r*.83,.197],[r*.77,.27],[r*.76,h*.71],[r*.84,h*.85],[r,h*.88],[r,h*.96],[r*.87,h],[r*.39,h],[r*.35,h*.91],[.02,h*.81]],n,k=>ink(k===4||k===5||k===6?base:k>10?"#846e78":k===8?GOLD:CREAM,k===8?2:0));
  for(let j=0;j<(low?3:8);j++){
    const y=h*.30+j*h*(low?.114:.051),r1=r*(.772+.023*Math.cos(j*.75));
    f.tube(circle(n,a=>[r1*Math.cos(a),y+Math.sin(a+j*.4)*.026,r1*Math.sin(a)]),.030,low?5:7,ink(j%3===0?PINK:base),true);
  }
}

function sewn(f:Forge,s:Solid,i:number,low:boolean){
  const base=ALL[i%ALL.length],accent=ALL[(i+2)%ALL.length];
  if(s.shape.kind==="round"){spool(f,s.shape.r,s.h,base,low);return;}
  const {w,d}=s.shape,h=s.h;
  for(let k=0;k<4;k++){
    const yy=(k+.51)*h/4,c=k%2?accent:base;
    f.brick([.087*Math.sin(k),yy,.05*Math.cos(k)],[w*(.986-k*.032),h*.26,d*(.978-k*.034)],.19,ink(c,k===1?1:0),ink(c));
    f.brick([.025,yy+h*.058,d*.49-k*.024],[w*.89,.055,.077],.024,ink(k%2?CREAM:PINK));
    const stitches=low?5:7;
    for(let j=0;j<stitches;j++){
      f.brick([(j-(stitches-1)*.5)*w*.72/(stitches-1),yy-h*.045,d*.525-k*.023],[w*.052,.039,.033],.011,ink(k%2?GOLD:CREAM));
    }
  }
  if(i%3===0){
    f.egg([-.52,h*.985,.035],[.39,.24,.28],ink(GOLD),low?10:18,low?6:10,.58,.65);
    f.egg([.54,h*.98,.035],[.27,.20,.39],ink(TEAL),low?10:18,low?6:10,.58,.69);
  }
}

export function createSewing(spec:WorldSpec,low:boolean){
  const props=new Forge(.17,low),rim=new Forge(.27,low);
  for(const [i,s] of spec.solids.entries()){props.place(spot(...s.pos,-s.turn));sewn(props,s,i,low);}
  for(let i=0;i<20;i++){
    const a=(i-9.5)*.18,far=23.7;
    rim.place(spot(far*Math.sin(a),0,-far*Math.cos(a),-a));
    rim.brick([0,.21,0],[4.24,.55,1.3],.15,ink(ALL[i%ALL.length]));
    rim.brick([0,.50,.35],[4.18,.11,.46],.052,ink(i%2?GOLD:CREAM));
    if(i%4===1){
      rim.brick([0,.36,-2.21],[2.01,.72,1.98],.19,ink(i%2?PLUM:DENIM));
    }
  }
  for(const [i,[x,z]] of [[-12.9,-10.2],[12.2,-10.8],[-19.3,7.4],[19.1,7.4]].entries()){
    rim.place(spot(x,0,z,.6*(i-1),1,0,i%2?-.10:.13));
    spool(rim,i%2?.99:.83,2.28-i*.13,ALL[(i+1)%ALL.length],low);
  }
  const side=new Mesh(props.done(),cloth()),edge=new Mesh(rim.done(),cloth());
  side.name="cloth stacks and cotton spools";edge.name="bound edge of the patchwork";
  return {side,edge,dispose(){for(const m of [side,edge]){m.geometry.dispose();m.material.dispose();}}};
}
