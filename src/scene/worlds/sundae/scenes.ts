/** Local pictures of the optical contacts, cloud, melting and moving culprit. */
import type { Boss,GameState,V3 } from "../../../contract.ts";
import { mirrorNormal,traceSun } from "../../../sim/sunbeam.ts";
import { SCOOP_STANDS,SUN_BEAM,SUN_MIRRORS } from "../../../worlds/sundae.ts";

type Make=(at:V3,heading:number)=>GameState;
type Part=NonNullable<Boss["parts"]>[number];

const TRAPS:readonly V3[]=[[-4.6,0,6],[5.2,0,3.4],[-1.2,0,-3],[-8,0,-1.4],[8.4,0,-4.6]];
const part=(id:string,pos:V3,act:string,heading=0):Part=>({id,pos:[...pos],act,t:.21,heading,dur:0});
function ice(make:Make,tracked=false){
  const s=make([-.9,.9,12.5],0);
  s.idea={parts:TRAPS.map((p,i)=>part("ice",p,tracked&&i===0?"tracked":"slick",i*.63)),x:{slides:Number(tracked)}};
  if(tracked)s.idea.parts![0].dur=6.5;
  return s;
}

function moment(make:Make,stage:number,angle:number[],at:V3,cloud?:V3,hot=0){
  const s=make(at,0);s.phase="boss";s.units=s.units.filter(u=>u.side==="hero");
  for(const [i,u] of s.units.slice(1).entries())u.pos=[at[0]+(i%2===0?-1:1)*(2.55+i*.95),.03,at[2]+.38+i*.38];
  const pos:V3=[...SCOOP_STANDS[stage-1]];
  const beam=traceSun(stage,angle,pos,cloud);
  const parts=[
    ...SUN_MIRRORS.map((p,i)=>part(`mirror-${i}`,p,i>=stage?"off":angle[i]===1?"aimed":beam.mirrors.includes(i)?"lit":"tilted",mirrorNormal(i,angle[i]))),
    ...Array.from({length:5},(_,i)=>part(`beam-${i}`,beam.points[i]??SUN_BEAM,beam.points[i]?"beam":"off")),
    part("cloud",cloud??SUN_BEAM,cloud?beam.shadow?"shade":"approach":"off"),
    part("trick-crook",[-6.18,0,7.35],"off",.66),
  ];
  const b:Boss={id:"scoop",pos,vel:[0,0,0],size:1,heading:Math.PI,stage,act:hot?"melt":"ready",t:hot*1.55,dur:hot?1.55:3,solid:0,
    parts,x:{aim:angle.findIndex((a,i)=>a!==1&&i<stage),scoop:stage-1,melted:stage-1,shade:Number(beam.shadow),heat:hot,demo:0},
  };
  s.boss=b;return {s,b,parts};
}

export const scenes:Record<string,(make:Make)=>GameState>={
  photo(make){
    const {s}=moment(make,1,[1,1,1],[-4,.9,13.7]);
    s.idea=ice(make).idea;
    return s;
  },
  hillIce:make=>ice(make,true),
  hillMiss:make=>moment(make,1,[0,1,1],[-5,.9,10.7]).s,
  hillCloud:make=>moment(make,2,[1,1,1],[-5.3,.9,11.28],[-8.3,5.9,6.4]).s,
  hillMelt:make=>moment(make,2,[1,1,1],[1.6,.9,6.4],undefined,.56).s,
  hillCrook(make){
    const {s,parts}=moment(make,3,[0,1,2],[-4.6,.9,10.2]);
    Object.assign(parts[9],{act:"flip",pos:[-5,0,6],t:.13,heading:.66});return s;
  },
  hillFinal:make=>moment(make,3,[1,1,1],[2.0,.9,5.4],undefined,.61).s,
};
