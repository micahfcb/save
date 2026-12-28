import type { GameState,V3 } from "../../../contract.ts";
import { garden,grow } from "../../../sim/weed.ts";
import { FLOWERS } from "../../../worlds/gianthedge.ts";

type Make=(at:V3,heading:number)=>GameState;

function beds(make:Make,left:number,right:number){
  const s=make([1.25,.9,10.7],0), layout=garden(true,2,true);
  grow(layout,0,left);grow(layout,1,right);
  Object.assign(layout.parts[3],{pos:[.47,1.28,7.96],heading:.02,act:"held"});
  Object.assign(layout.parts[4],{pos:[3.25,0,4.25],heading:-.60,act:"crawl"});
  s.idea=layout;
  return s;
}
function fight(make:Make,left:number,right:number,act:string){
  const s=beds(make,left,right), layout=s.idea!;
  s.phase="boss";s.idea=null;
  s.units=s.units.filter(u=>u.side==="hero");
  s.units[1].pos=[4.6,.9,6.8];
  s.boss={id:"weed",stage:3,act,t:.91,dur:act==="aim"?1.6:4,size:1,heading:Math.PI+.12,pos:[0,0,-7],vel:[0,0,0],solid:0,x:{...layout.x,need:left<3?0:1,m0:0},parts:layout.parts};
  if(act==="aim"){
    s.warnings=[{id:80,shape:{kind:"ring",r:2.5},pos:[.91,0,3.19],t:.91,dur:1.6}];
    s.boss.x.m0=80;
  }
  return s;
}

export const scenes:Record<string,(make:Make)=>GameState>={
  photo(make){const s=beds(make,2,3);s.jail.door=s.jail.inside=0;return s;},
  gardenBeds:(make)=>beds(make,1,2),
  gardenBloom:(make)=>fight(make,3,3,"shade"),
  gardenSnail(make){
    const s=fight(make,2,1,"sun");
    Object.assign(s.boss!.parts![4],{act:"nibble",t:.91,dur:2.2,pos:[FLOWERS[0][0]+.46,0,FLOWERS[0][2]+.80],heading:.34});
    return s;
  },
  gardenPour(make){
    const s=fight(make,2,1,"sun"),b=s.boss!;
    b.x.plant=0;
    Object.assign(b.parts![3],{act:"pour",t:.32,dur:.56,pos:[FLOWERS[0][0]+.16,1.44,FLOWERS[0][2]+.57],heading:-.12});
    return s;
  },
  gardenFill(make){
    const s=fight(make,3,1,"sun"),b=s.boss!;
    b.x.water=0;
    Object.assign(b.parts![2],{act:"fill",t:.27,dur:.66});
    Object.assign(b.parts![3],{act:"fill",t:.27,dur:.66,pos:[.47,.65,7.74],heading:-.44});
    return s;
  },
  gardenBlow:(make)=>fight(make,1,0,"aim"),
};
