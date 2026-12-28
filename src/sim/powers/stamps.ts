/** Three letters drift toward different crooks and stamp each one flat once. */
import { STEP } from "../../contract.ts";
import { tough } from "../crooks/state.ts";
import { cast } from "../ground.ts";
import { dirX, dirZ, distToLine, headingOf, wrap } from "../math.ts";
import { CROOK_R } from "../tuning.ts";
import { isAwake,setAct,units } from "../world.ts";
import { ahead,bend,busy,inReach,landed,reach,shoot,turnInto,type Power } from "./shared.ts";

const SPEED=13.6,FAR=11.8,R=.49;

export const stamps:Power={
  again:3.52,reach:{range:10,speed:SPEED,ground:true,lids:true},
  start(w,u,use,goal){
    if(goal){
      const [x,z]=ahead(u,goal,SPEED);
      u.heading=headingOf(x-u.pos[0],z-u.pos[2]);
    }
    const near=inReach(w,u,stamps,goal)
      .filter(c=>Math.abs(wrap(headingOf(c.pos[0]-u.pos[0],c.pos[2]-u.pos[2])-u.heading))<=.67);
    busy(u,.33);
    for(const [i,off] of [0,-.17,.17].entries()){
      const target=near[i],h=u.heading+off;
      const originX=u.pos[0]+dirX(h)*.31,originZ=u.pos[2]+dirZ(h)*.31;
      const s=shoot(w,use,"letter",[originX,.75,originZ],h,R,FAR/SPEED,FAR,target?.id);
      s.vel[0]=dirX(h)*SPEED;s.vel[2]=dirZ(h)*SPEED;
    }
  },
  step(w,s){
    if(s.act==="fade"){
      if(s.t>=s.dur){
        const c=w.byId.get(s.goal);
        if(c?.act==="flat")setAct(c,"dizzy",(5.9+w.tune.dizzyMore)*tough(w));
        s.act="";
      }
      return;
    }
    bend(w,s,1.31,SPEED);
    const dx=dirX(s.heading),dz=dirZ(s.heading),x=s.pos[0],z=s.pos[2];
    const step=Math.min(SPEED*STEP,s.far-s.gone),moved=cast(w.ground,x,z,dx,dz,step,R,"ball");
    s.pos[0]+=dx*moved;s.pos[2]+=dz*moved;s.gone+=moved;
    const f=s.gone/s.far;
    s.pos[1]=.75*(1-f)+.18*f+.44*Math.sin(Math.PI*f);
    const hit=units(w).find(c=>isAwake(c)&&!s.met.has(c.id)&&distToLine(c.pos[0],c.pos[2],x,z,s.pos[0],s.pos[2])<s.r+CROOK_R);
    if(hit||moved<step-1e-7||s.gone>=s.far-1e-7){
      s.goal=0;
      if(hit&&reach(w,s,hit,dx,dz)){
        setAct(hit,"flat",.37);
        s.goal=hit.id;
        landed(w,s);
      }
      turnInto(s,"fade",.28);
    }
  },
};
