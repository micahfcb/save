/** The light of ignition rolls outward over frosted steel. */
import { Group } from "three";
import { createHome } from "../../home/index.ts";
import { loadHome } from "../../home/models.ts";
import { look } from "../../kit.ts";
import { createAway } from "../away.ts";
import type { WorldModule } from "../types.ts";
import { launchpad } from "./launchpad.ts";
import { gantry } from "./gantry.ts";

export const createWorld: WorldModule["createWorld"]=async({tier,spec,rest})=>{
  const root=new Group(), loaded:{dispose():void}[]=[];
  const keep=<T extends {dispose():void}>(item:T)=>{loaded.push(item);return item;};
  const dispose=()=>{for(const item of loaded)item.dispose();root.clear();};
  const low=tier==="low", loading=loadHome(tier);
  loading.catch(()=>{});
  try {
    const land=keep(launchpad()); await rest(.18);
    const base=keep(gantry(spec,low)); await rest(.42);
    await rest(.62);
    const models=await loading,home=keep(createHome(models,spec,.52)),{pos,turn,w,d,h}=spec.jail;
    const prison=createAway([{id:"jail",look:"jail",pos,turn,h,shape:{kind:"box",w,d}}],()=>.9);
    root.name="Rocket Yard";
    root.add(land.floor,land.sky,base.mesh,home.root);
    return {
      root,bytes:models.bytes,glow:.21,jailOpens:true,
      light(){
        look.uKey.value.set(-.81,.68,.49).normalize();look.uKeyColor.value.setRGB(1.29,1.01,.84);
        look.uFillUp.value.setRGB(.53,.51,.78);look.uFillDown.value.setRGB(.33,.22,.44);
        look.uFront.value.setRGB(.57,.41,.45);look.uRimColor.value.setRGB(.9,1.13,1.6);
        look.uHazeColor.value.setRGB(.42,.51,.66);look.uHazeKey.value.setRGB(.97,.56,.33);
        look.uHaze.value.set(.015,22,.54);look.uSkyLow.value.set("#6e5a99");look.uSkyHigh.value.set("#3d3282");
        look.uShadeTint.value.setRGB(.84,.87,1.14);look.uLightTint.value.setRGB(.95,1,1.07);
        look.uGrade.value.set(1.08,1.04,.23,1);look.uShadeInk.value.set(.12,.04,.13,0);
      },
      frame(dt,state,events,_alpha,time,eye){
        base.frame(dt,eye);land.frame(dt,time,state.boss?.act==="ignite" || (state.boss?.act==="ascent" && state.boss.t<.72));
        prison.frame(dt,eye);home.hideJail(prison.gone[0]);home.frame(dt,state,events,time);
      },
      setTier(){},dispose,
    };
  }catch(e){await loading.catch(()=>{});dispose();throw e;}
};
