/** Cookie Canyon wraps a biscuit arena in cocoa cliffs, tributaries of cream and a milk lake. */
import { Group } from "three";
import { createHome } from "../../home/index.ts";
import { loadHome } from "../../home/models.ts";
import { look } from "../../kit.ts";
import { createAway } from "../away.ts";
import type { WorldModule } from "../types.ts";
import { createCanyon } from "./canyon.ts";
import { createMilk } from "./milk.ts";
import { createPads } from "./pads.ts";
import { createSurfaces } from "./surfaces.ts";

export const createWorld:WorldModule["createWorld"]=async({tier,spec,rest})=>{
  const root=new Group(), made:{dispose():void}[]=[];
  const keep=<T extends {dispose():void}>(next:T)=>{made.push(next);return next;};
  const free=()=>{
    for(let i=0;i<2;i++)look.uSpot.value[i].set(0,-99,0,0);
    for(const item of made)item.dispose();
  };
  const low=tier==="low",loading=loadHome(tier);
  loading.catch(()=>{});
  root.name="cookie canyon";
  try{
    const surfaces=keep(createSurfaces());await rest(.20);
    const canyon=keep(createCanyon(spec,low));await rest(.60);
    const pads=keep(createPads(low)),milk=keep(createMilk(low));await rest(.79);
    const models=await loading,home=keep(createHome(models,spec,.44));
    const {pos,turn,w,d,h}=spec.jail;
    const prison=createAway([{id:"jail",look:"jail",pos,turn,h,shape:{kind:"box",w,d}}],()=>.9);
    root.add(surfaces.sky,surfaces.lake,surfaces.floor,canyon.cliffs,canyon.details,pads.root,milk.root,home.root);
    return {
      root,bytes:models.bytes,glow:.16,jailOpens:true,
      light(){
        look.uKey.value.set(-.53,.74,.42).normalize();
        look.uKeyColor.value.setRGB(1.25,.90,.66);
        look.uFillUp.value.setRGB(.49,.53,.66);
        look.uFillDown.value.setRGB(.24,.22,.28);
        look.uFront.value.setRGB(.36,.35,.36);
        look.uRimColor.value.setRGB(1.40,.93,.73);
        look.uHazeColor.value.setRGB(.330,.282,.315);
        look.uHazeKey.value.setRGB(.68,.52,.43);
        look.uHaze.value.set(.011,27,.41);
        look.uSkyLow.value.set("#f0c6ad");
        look.uSkyHigh.value.set("#83abc8");
        look.uShadeTint.value.setRGB(.92,.92,1.08);
        look.uLightTint.value.setRGB(1.08,1.02,.96);
        look.uGrade.value.set(1.13,1.03,.29,1);
        look.uShadeInk.value.set(.065,.044,.067,0);
      },
      frame(dt,state,events,_alpha,time,eye){
        const boss=state.boss?.id==="crumble"?state.boss:null;
        const data=boss?.parts?{parts:boss.parts,x:boss.x}:state.idea??undefined;
        pads.frame(dt,events,state,data,time,eye);
        milk.frame(data,time);
        const act=!!data&&!(boss?.act==="jailed"||boss?.act==="dizzy"||boss?.act==="carried"||boss?.act==="flying");
        for(let i=0;i<2;i++){
          const p=data?.parts[i],held=p?.act==="held"||p?.act==="wedge";
          const [x,y,z]=p?.pos??[0,0,0];
          look.uSpot.value[i].set(x,y+.50,z,act?held?.40:.22:0);
          look.uSpotLook.value[i].set(i===0?.50:1.16,i===0?1.31:.84,i===0?1.18:.37,2.93);
        }
        prison.frame(dt,eye);
        home.hideJail(prison.gone[0]);
        home.frame(dt,state,events,time);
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
