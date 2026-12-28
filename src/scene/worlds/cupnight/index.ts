/** The floodlit toy field, laid out around the actual passing lanes and goal. */
import { Group } from "three";
import { createHome } from "../../home/index.ts";
import { loadHome } from "../../home/models.ts";
import { look } from "../../kit.ts";
import { createAway } from "../away.ts";
import type { WorldModule } from "../types.ts";
import { createConfetti } from "./confetti.ts";
import { createGates } from "./gates.ts";
import { createGoal } from "./goal.ts";
import { createPads } from "./pads.ts";
import { createStadium } from "./stadium.ts";
import { createTurf } from "./turf.ts";

export const createWorld:WorldModule["createWorld"]=async({tier,spec,rest})=>{
  const root=new Group(),made:{dispose():void}[]=[];
  const keep=<T extends {dispose():void}>(value:T)=>{made.push(value);return value;};
  const dispose=()=>{for(const item of made)item.dispose();root.clear();};
  const low=tier==="low",loading=loadHome(tier);loading.catch(()=>{});
  try{
    const turf=keep(createTurf(low));await rest(.19);
    const stadium=keep(createStadium(spec,low));await rest(.47);
    const net=keep(createGoal(low)),lane=keep(createGates(low));await rest(.63);
    const pads=keep(createPads(low)),confetti=keep(createConfetti(low));
    const models=await loading,home=keep(createHome(models,spec,.50)),{pos,turn,w,d,h}=spec.jail;
    const prison=createAway([{id:"jail",look:"jail",pos,turn,h,shape:{kind:"box",w,d}}],()=>.89);
    root.name="Cup Night";
    root.add(turf.dome,turf.grass,stadium.far,stadium.near,net.root,lane.root,pads.root,confetti.mesh,home.root);
    return {
      root,bytes:models.bytes,glow:.24,jailOpens:true,
      light(){
        look.uKey.value.set(-.59,.72,.34).normalize();look.uKeyColor.value.setRGB(1.22,1.07,.90);
        look.uFillUp.value.setRGB(.45,.51,.71);look.uFillDown.value.setRGB(.20,.32,.39);
        look.uFront.value.setRGB(.39,.44,.55);look.uRimColor.value.setRGB(.94,1.11,1.47);
        look.uHazeColor.value.setRGB(.065,.110,.23);look.uHazeKey.value.setRGB(.21,.24,.42);
        look.uHaze.value.set(.009,26,.36);look.uSkyLow.value.set("#374d76");look.uSkyHigh.value.set("#151c3a");
        look.uShadeTint.value.setRGB(.86,.97,1.08);look.uLightTint.value.setRGB(1.10,1.03,.97);
        look.uGrade.value.set(1.12,1.02,.28,1);look.uShadeInk.value.set(.023,.065,.097,0);
      },
      frame(dt,state,events,_alpha,time,eye){
        const b=state.boss?.id==="keeper"?state.boss:null;
        net.frame(dt,time,b,events);lane.frame(state,b,time);pads.frame(state.idea?.parts);
        confetti.frame(dt,time,state.time,b,events);
        prison.frame(dt,eye);home.hideJail(prison.gone[0]);home.frame(dt,state,events,time);
      },
      setTier(){},dispose,
    };
  }catch(e){await loading.catch(()=>{});dispose();throw e;}
};
