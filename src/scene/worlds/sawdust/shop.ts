/** The toy shop is built from stock bins, tool racks, spools and a working-looking bench vice. */
import { Mesh } from "three";
import type { Solid,V3,WorldSpec } from "../../../contract.ts";
import { Forge,spot } from "../racetrack/forge.ts";
import { inlay,metal,oak,paint,woodShopMaterial } from "./materials.ts";

const PI=Math.PI;
const BLUE="#397c7d", GREEN="#65937e", RED="#ba5950", IRON="#4f5a60", PEACH="#e5af74", DARK="#643c32";

function rack(f:Forge,s:Solid,i:number,low:boolean){
  if(s.shape.kind!=="box")return;
  const w=s.shape.w,d=s.shape.d,at=spot(...s.pos,-s.turn),front=d*.5;
  f.place(at);
  f.brick([0,s.h*.49,0],[w,s.h*.94,d],.093,oak("#745044"));
  f.brick([0,s.h-.14,.06],[w+.22,.21,d+.28],.053,oak(PEACH));
  f.brick([0,.27,.09],[w+.10,.47,d+.18],.067,paint(i%2?GREEN:BLUE));
  f.brick([0,s.h*.629,front+.047],[w-.36,s.h*.52,.153],.043,paint(i%2?"#9c7653":"#a27a60"));
  f.brick([0,s.h*.95,front+.083],[w-.25,.18,.18],.04,paint(i%2?RED:BLUE));
  const pegRows=low?3:4;
  for(let j=0;j<pegRows;j++)for(let k=0;k<6;k++){
    f.egg([-.98+k*.39,1.75+j*.42,front+.129],[.048,.04,.029],oak("#523a36"),7,4);
  }
  f.brick([0,1.29,front+.105],[w-.25,.27,.27],.055,oak(PEACH));
  f.brick([0,.75,front+.063],[w-.42,.25,.143],.041,oak("#a47150"));
  for(const side of [-1,1]){
    const x=side*(w*.5-.17);
    f.brick([x,s.h*.5,front],[.21,s.h-.35,.19],.055,oak("#c58c5d"));
    f.egg([x+.001,s.h-.35,front+.117],[.077,.077,.033],metal("#ba9469"),9,5);
  }
  if(i%3===0){
    const saw=[[-1.10,2.74],[-.83,2.97],[.97,2.37],[1.12,2.02],[.95,2.12],[.79,2.08],[.66,2.25],[.50,2.21],[.40,2.37],[.23,2.32],[.10,2.49],[-.06,2.43],[-.18,2.59],[-.37,2.54],[-.50,2.69],[-.66,2.66],[-.78,2.81]] as const;
    f.place(at.clone().multiply(spot(0,0,front+.18))).press(saw,.058,metal("#cbb6a0"),metal(IRON),true);
    f.place(at);
    f.tube([[-.88,2.76,front+.235],[-1.28,2.86,front+.235],[-1.35,3.21,front+.235],[-1.02,3.35,front+.235],[-.83,3.06,front+.235]],.103,9,paint(RED),true);
  }else{
    for(let j=0;j<3;j++){
      const x=-.82+j*.78,y=2.49+(j%2)*.28,z=front+.206;
      f.tube([[x-.06,y-.77,z],[x,y+.37,z]],.061,8,oak(PEACH));
      if(j===1){
        f.brick([x,y+.38,z],[.55,.20,.21],.069,paint(RED));
        f.brick([x+.24,y+.38,z],[.17,.204,.23],.036,metal("#caab90"));
      }else{
        f.brick([x,y+.43,z],[.27,.17,.175],.048,metal(IRON));
        for(let n=0;n<4;n++)f.brick([x-.11+n*.074,y+.60,z],[.035,.235,.09],.015,metal("#e4b883"));
      }
    }
  }
}
function bench(f:Forge,s:Solid,i:number){
  if(s.shape.kind!=="box")return;
  const h=s.h,w=s.shape.w,d=s.shape.d,at=spot(...s.pos,-s.turn);
  f.place(at);
  for(const x of [-1,1])for(const z of [-1,1])f.brick([x*(w/2-.28),h*.43,z*(d/2-.24)],[.47,h*.86,.49],.079,paint(i%2?BLUE:GREEN));
  f.brick([0,h*.60,0],[w-.19,.43,d-.19],.08,oak("#9d684d"));
  f.brick([0,h*.76,0],[w+.18,.38,d+.17],.072,oak(PEACH));
  f.brick([0,.55,0],[w-.09,.27,d-.10],.055,oak("#966446"));
  f.brick([0,h*.59,d*.44],[w-.17,.55,.19],.05,paint(i%2?BLUE:GREEN));
  for(const x of [-.76,.76]){
    f.brick([x,h*.60,d*.54],[1.08,.39,.085],.045,oak("#b48765"));
    f.tube([[x-.172,h*.60,d*.6],[x-.1,h*.62,d*.64],[x+.11,h*.62,d*.64],[x+.17,h*.6,d*.6]],.038,8,metal("#705346"));
  }
  const y=h*.76+.21;
  f.brick([.44,y+.053,.32],[1.56,.18,.98],.105,paint(RED));
  for(const x of [-.08,.71]){
    f.brick([x,y+.26,.33],[.35,.49,.67],.09,paint(RED));
    f.brick([x,y+.49,.33],[.32,.113,.80],.028,metal("#71767a"));
  }
  f.tube([[-.17,y+.26,.28],[1.37,y+.26,.28]],.105,10,metal("#c39d80"));
  f.tube([[1.33,y+.024,.09],[1.33,y+.55,.48]],.055,9,metal("#a77e65"));
  for(const [yy,zz] of [[y+.024,.09],[y+.55,.48]])f.egg([1.33,yy,zz],[.095,.096,.092],paint(RED),9,6);
  for(let k=0;k<4;k++)f.brick([-.92,y+.043+k*.077,-.36],[.69,.075,.49],.021,oak(k%2?"#b67a53":"#d7a575"));
}
function spool(f:Forge,s:Solid,i:number,low:boolean){
  if(s.shape.kind!=="round")return;
  const r=s.shape.r,h=s.h,at=spot(...s.pos,-s.turn);
  f.place(at).lathe([[.01,0],[r*.88,0],[r,.087],[r,.195],[r*.94,.244],[r*.72,.275],[r*.72,h-.28],[r*.98,h-.237],[r,h-.159],[r,h-.067],[r*.9,h],[.31,h],[.284,h-.12],[.006,h-.125]],low?16:26,
    j=>j===5?paint(i%2?BLUE:RED):j===11?oak(DARK):oak(j===9?"#edbb80":"#c78f5b"));
  for(let j=0;j<4;j++){
    const a=j*PI*.5;
    f.egg([Math.sin(a)*r*.66,h+.014,Math.cos(a)*r*.66],[.09,.021,.089],metal("#a28063"),8,4);
  }
  for(let j=0;j<4;j++){
    const y=.37+j*.18;
    const path=Array.from({length:19},(_,k)=>{const a=k*2*PI/18;return [Math.sin(a)*(r*.733),y,Math.cos(a)*r*.733] as V3;});
    f.tube(path,.028,5,oak(i%2?"#dabc83":"#cf9276"));
  }
}

export function createShop(spec:WorldSpec,low:boolean){
  const f=new Forge(.63,low);
  for(const [i,solid] of spec.solids.entries()){
    if(solid.look==="wall")rack(f,solid,i,low);
    else if(solid.look==="block")bench(f,solid,i);
    else spool(f,solid,i,low);
  }
  for(let i=0;i<14;i++){
    const a=(i/14)*PI*1.8+.13,r=24.5+(i%2)*.38,y=3.1+i%3;
    f.place(spot(Math.sin(a)*r,0,-Math.cos(a)*r,-a));
    f.brick([0,.35,0],[2.06,.63,.7],.093,oak(DARK));
    f.brick([1.03,y/2,.06],[.48,y,.43],.064,oak("#8b5a43"));
    f.brick([-.19,y-.22,.12],[2.88,.23,.40],.053,oak("#bd8453"));
  }
  for(let i=0;i<(low?44:83);i++){
    const a=i*2.399,r=9.4+((i*61)%112)*.096,x=Math.sin(a)*r,z=Math.cos(a)*r;
    f.place(spot(x,0,z,a*.72));
    if(i%10===0)f.brick([0,.092,0],[.58,.18,.37],.054,oak(i%2?"#c7976a":"#a56e4b"));
    else{
      const turns=Array.from({length:6},(_,j)=>[Math.sin(j*.68)*(.042+j*.024),.027+j*.039,Math.cos(j*.68)*(.011+j*.020)] as V3);
      f.tube(turns,.026,5,i%3?oak("#e5b57b"):inlay("#c29467"));
    }
  }
  const mesh=new Mesh(f.done(),woodShopMaterial(true));mesh.name="woodworking racks, spools and bench vices";
  return {mesh,dispose(){mesh.geometry.dispose();mesh.material.dispose();}};
}
