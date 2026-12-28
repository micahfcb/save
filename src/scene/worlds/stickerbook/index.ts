/** Sticker Album, with an open paper arena and three holographic backing pages. */
import { Group } from "three";
import { createHome } from "../../home/index.ts";
import { loadHome } from "../../home/models.ts";
import { look } from "../../kit.ts";
import { createAway } from "../away.ts";
import type { WorldModule } from "../types.ts";
import { createDecor } from "./decor.ts";
import { createPads } from "./pads.ts";
import { createPages } from "./pages.ts";
import { createSurfaces } from "./paper.ts";

export const createWorld:WorldModule["createWorld"]=async({tier,spec,rest})=>{
  const root=new Group(),made:{dispose():void}[]=[];
  const keep=<T extends {dispose():void}>(value:T)=>{made.push(value);return value;};
  const dispose=()=>{for(const item of made)item.dispose();root.clear();};
  const low=tier==="low",loading=loadHome(tier);loading.catch(()=>{});
  try{
    const floor=keep(createSurfaces(low));await rest(.18);
    const decoration=keep(createDecor(spec,low));await rest(.44);
    const pages=keep(createPages(low)),pads=keep(createPads(low));await rest(.68);
    const models=await loading,home=keep(createHome(models,spec,.43)),{pos,turn,w,d,h}=spec.jail;
    const prison=createAway([{id:"jail",look:"jail",pos,turn,h,shape:{kind:"box",w,d}}],()=>.80);
    root.name="Sticker Album";
    root.add(floor.sky,floor.cover,floor.leaf,decoration.scenery,decoration.binding,pages.root,pads.root,home.root);
    return {
      root,bytes:models.bytes,glow:.16,jailOpens:true,
      light(){
        look.uKey.value.set(-.53,.75,.39).normalize();look.uKeyColor.value.setRGB(1.20,1.02,.92);
        look.uFillUp.value.setRGB(.54,.56,.67);look.uFillDown.value.setRGB(.40,.38,.49);
        look.uFront.value.setRGB(.45,.40,.49);look.uRimColor.value.setRGB(1.11,.85,1.24);
        look.uHazeColor.value.setRGB(.62,.46,.69);look.uHazeKey.value.setRGB(.76,.60,.81);
        look.uHaze.value.set(.008,24,.32);look.uSkyLow.value.set("#dcaedc");look.uSkyHigh.value.set("#9a95d6");
        look.uShadeTint.value.setRGB(.99,.93,1.07);look.uLightTint.value.setRGB(1.07,1,.97);
        look.uGrade.value.set(1.10,1.01,.27,1);look.uShadeInk.value.set(.10,.058,.13,0);
      },
      frame(dt,state,_events,_alpha,time,eye){
        pages.frame(state.boss?.id==="peely"?state.boss:null,time);pads.frame(state.idea?.parts,time);
        prison.frame(dt,eye);home.hideJail(prison.gone[0]);home.frame(dt,state,_events,time);
      },
      setTier(){},dispose,
    };
  }catch(e){await loading.catch(()=>{});dispose();throw e;}
};
