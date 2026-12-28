/** Cloud Airport at sunset, with runway lights, a false signal and a floating terminal. */
import { Group } from "three";
import { createHome } from "../../home/index.ts";
import { loadHome } from "../../home/models.ts";
import { look } from "../../kit.ts";
import { createAway } from "../away.ts";
import type { WorldModule } from "../types.ts";
import { createAirport } from "./airport.ts";
import { createLamps } from "./lamps.ts";
import { createSkyAndDeck } from "./sunset.ts";

export const createWorld:WorldModule["createWorld"]=async({tier,spec,rest})=>{
  const root=new Group(), made:{dispose():void}[]=[];
  const keep=<T extends {dispose():void}>(item:T)=>{made.push(item);return item;};
  const free=()=>{for(const item of made)item.dispose();};
  const low=tier==="low", loading=loadHome(tier);
  loading.catch(()=>{});
  root.name="cloud airport";
  try{
    const sky=keep(createSkyAndDeck());await rest(.24);
    const place=keep(createAirport(spec,low));await rest(.62);
    const lamps=keep(createLamps(low));await rest(.78);
    const models=await loading, home=keep(createHome(models,spec,.47));
    const {pos,turn,w,d,h}=spec.jail;
    const prison=createAway([{id:"jail",look:"jail",pos,turn,h,shape:{kind:"box",w,d}}],()=>.9);
    root.add(sky.sky,sky.deck,place.clouds,place.props,lamps.root,home.root);
    return {
      root,bytes:models.bytes,glow:.18,jailOpens:true,
      light(){
        look.uKey.value.set(-.59,.63,-.50).normalize();
        look.uKeyColor.value.setRGB(1.38,.99,.73);
        look.uFillUp.value.setRGB(.47,.47,.66);
        look.uFillDown.value.setRGB(.24,.25,.40);
        look.uFront.value.setRGB(.53,.45,.53);
        look.uRimColor.value.setRGB(1.38,.76,.84);
        look.uHazeColor.value.setRGB(.38,.236,.40);
        look.uHazeKey.value.setRGB(.82,.40,.35);
        look.uHaze.value.set(.012,26,.46);
        look.uSkyLow.value.set("#ffd6c1");
        look.uSkyHigh.value.set("#8b86bc");
        look.uShadeTint.value.setRGB(.95,.96,1.13);
        look.uLightTint.value.setRGB(1.05,.99,.94);
        look.uGrade.value.set(1.13,1.04,.29,1);
        look.uShadeInk.value.set(.056,.048,.09,0);
      },
      frame(dt,state,events,_alpha,time,eye){
        prison.frame(dt,eye);
        home.hideJail(prison.gone[0]);
        home.frame(dt,state,events,time);
        lamps.frame(state,events,time);
      },
      setTier(){},
      dispose:free,
    };
  }catch(error){
    await loading.catch(()=>{});
    free();
    throw error;
  }
};
