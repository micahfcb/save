/** Fossil Dig. The amber excavation lamps pick out four ivory shapes from exposed sand layers. */
import { Group } from "three";
import { createHome } from "../../home/index.ts";
import { loadHome } from "../../home/models.ts";
import { look } from "../../kit.ts";
import { createAway } from "../away.ts";
import type { WorldModule } from "../types.ts";
import { createPieces } from "./pieces.ts";
import { createSite } from "./site.ts";
import { createSurfaces } from "./surfaces.ts";

export const createWorld:WorldModule["createWorld"]=async({tier,spec,rest})=>{
  const root=new Group(), made:{dispose():void}[]=[];
  const keep=<T extends {dispose():void}>(item:T)=>{made.push(item);return item;};
  const spots=[[-5.49,3.61,-11.44],[5.49,3.61,-11.44],[-3.34,2.75,3.02],[3.34,2.75,3.02]] as const;
  const free=()=>{
    for(const [i] of spots.entries())look.uSpot.value[i].set(0,-99,0,0);
    for(const item of made)item.dispose();
  };
  const low=tier==="low", loading=loadHome(tier);
  loading.catch(()=>{});
  root.name="fossil dig";
  try{
    const surfaces=keep(createSurfaces());await rest(.20);
    const site=keep(createSite(spec,low));await rest(.63);
    const pieces=keep(createPieces(low));await rest(.78);
    const models=await loading,home=keep(createHome(models,spec,.42));
    const {pos,turn,w,d,h}=spec.jail;
    const prison=createAway([{id:"jail",look:"jail",pos,turn,h,shape:{kind:"box",w,d}}],()=>.9);
    root.add(surfaces.sky,surfaces.floor,site.banks,site.props,pieces.root,home.root);
    return {
      root,bytes:models.bytes,glow:.19,jailOpens:true,
      light(){
        look.uKey.value.set(-.50,.73,.46).normalize();
        look.uKeyColor.value.setRGB(1.17,.84,.61);
        look.uFillUp.value.setRGB(.42,.46,.57);
        look.uFillDown.value.setRGB(.23,.21,.24);
        look.uFront.value.setRGB(.33,.30,.32);
        look.uRimColor.value.setRGB(1.27,.87,.62);
        look.uHazeColor.value.setRGB(.280,.288,.293);
        look.uHazeKey.value.setRGB(.65,.43,.30);
        look.uHaze.value.set(.014,25,.51);
        look.uSkyLow.value.set("#aed3ce");
        look.uSkyHigh.value.set("#516e86");
        look.uShadeTint.value.setRGB(.88,.90,1.07);
        look.uLightTint.value.setRGB(1.08,1,.94);
        look.uGrade.value.set(1.13,1.04,.29,1);
        look.uShadeInk.value.set(.066,.043,.053,0);
        for(const [i,at] of spots.entries()){
          look.uSpot.value[i].set(at[0],at[1],at[2],i<2?.58:.15);
          look.uSpotLook.value[i].set(1.33,.91,.46,i<2?6.8:5.0);
        }
      },
      frame(dt,state,events,_alpha,time,eye){
        prison.frame(dt,eye);
        home.hideJail(prison.gone[0]);
        home.frame(dt,state,events,time);
        pieces.frame(dt,state,events,time);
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
