/** Album cover, pastel supply packets and rolls of craft tape. */
import { Mesh } from "three";
import type { V3,WorldSpec } from "../../../contract.ts";
import { Forge,spot } from "../racetrack/forge.ts";
import { ink,stock } from "./paper.ts";

const TAU=Math.PI*2;
export const round=(n:number,f:(a:number)=>V3)=>Array.from({length:n},(_,i)=>f(TAU*i/n));
export const badge=(n:number,r=.5,tip=.62):[number,number][]=>Array.from({length:n*2},(_,i)=>{
  const a=Math.PI*.5+i*Math.PI/n,size=r*(i%2?tip:1);
  return [size*Math.cos(a),size*Math.sin(a)];
});

const COLORS=["#ae66ad","#e88d79","#70bdb5","#687fc0","#ea9c99","#8673b5"];
const CREAM="#fff0cb",GOLD="#efbe64",INK="#653e87";

function packets(f:Forge,s:WorldSpec["solids"][number],i:number,low:boolean){
  const paint=COLORS[i%COLORS.length];
  if(s.shape.kind==="round"){
    const n=low?13:24,r=s.shape.r,h=s.h;
    f.lathe([[r*.72,.012],[r*.94,.035],[r,.17],[r,h-.15],[r*.96,h],[r*.58,h],[r*.52,h-.14],[r*.52,.39],[.02,.31]],n,j=>ink(j===4?CREAM:j>4?"#b27191":paint,j===2?1:0));
    for(const y of [.28,h*.61,h*.78])f.tube(round(n,a=>[r*.996*Math.cos(a),y,r*.996*Math.sin(a)]),.032,5,ink(y>.7?CREAM:GOLD,1),true);
    for(let k=0;k<(low?4:7);k++){
      const a=TAU*k/(low?4:7),p=.98*r;
      f.place(spot(s.pos[0]+Math.sin(a)*p,h*.54,s.pos[2]+Math.cos(a)*p,a));
      f.press(badge(4,.28),.018,ink(CREAM,3));
    }
    return;
  }
  const {w,d}=s.shape,h=s.h;
  f.brick([0,h*.487,0],[w,h*.973,d],.19,ink(paint),ink(paint,1));
  f.brick([0,h*.93,d*.516],[w*.94,h*.13,.128],.041,ink(INK));
  f.brick([0,h*.52,d*.517],[w*.86,h*.56,.093],.04,ink(CREAM));
  const base=s.pos;
  const a=-s.turn,at=(x:number,y:number,z:number,roll=0)=>spot(base[0]+Math.cos(a)*x+Math.sin(a)*z,base[1]+y,base[2]-Math.sin(a)*x+Math.cos(a)*z,a,1,0,roll);
  for(let k=0;k<3;k++){
    const x=(k-1)*w*.25,y=h*(k===1?.56:.46);
    f.place(at(x,y,d*.576,(k-1)*.31));f.press(badge(k===1?5:4,w*.127),.034,ink(COLORS[(i+k+2)%COLORS.length],1),ink(CREAM));
  }
  f.place(at(0,h*.97,d*.60));f.press(badge(4,w*.083),.023,ink(GOLD,3));
}

export function createDecor(spec:WorldSpec,low:boolean){
  const f=new Forge(.12,low),spine=new Forge(0,low);
  for(const [i,s] of spec.solids.entries()){
    f.place(spot(...s.pos,-s.turn));packets(f,s,i,low);
  }
  for(const side of [-1,1]){
    for(let k=0;k<8;k++){
      const x=side*(19.27+.28*Math.cos(k*.71)),z=-12.44+k*3.21;
      f.place(spot(x,0,z,side*.07));
      f.brick([0,.00,0],[.88,.12,2.72],.06,ink(k%2?"#895fae":"#ac72ae"));
      f.brick([-.05*side,.060,-.23],[.73,.021,1.32],.010,ink(k%2?"#e7b7da":"#e9a9b0"));
    }
  }
  for(const z of [-11.5,-8.25,-5,-1.75,1.5,4.75,8,11.25,14.5]){
    spine.place(spot(0,-.073,z));
    for(const side of [-1,1]){
      spine.place(spot(side*.51,-.073,z));
      spine.lathe([[.02,.008],[.18,.016],[.19,.034],[.18,.055],[.11,.064],[.10,.053],[.02,.05]],low?10:16,ink(side<0?"#c397a8":"#b89cba"));
    }
    spine.place(spot(0,-.073,z));
    spine.tube(round(low?13:22,a=>[.56*Math.sin(a),.09+.153*Math.cos(a),.015*Math.sin(a)]),.044,low?5:7,ink(GOLD,2),true);
  }
  const scenery=new Mesh(f.done(),stock()),binding=new Mesh(spine.done(),stock());
  scenery.name="craft tape and sticker packs";binding.name="gold album binding";
  return {scenery,binding,dispose(){for(const m of [scenery,binding]){m.geometry.dispose();m.material.dispose();}}};
}
