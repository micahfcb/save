/** A beach map, three landmarks and nine even plots at the edge of turquoise water. */
import { Group } from "three";
import { createHome } from "../../home/index.ts";
import { loadHome } from "../../home/models.ts";
import { look } from "../../kit.ts";
import { createAway } from "../away.ts";
import type { WorldModule } from "../types.ts";
import { createClues } from "./clues.ts";
import { createMap } from "./map.ts";
import { createDig } from "./sand.ts";
import { createScenery } from "./scenery.ts";
import { createSurfaces } from "./surfaces.ts";
import { CLUE_COLORS,clueSeal } from "./symbols.ts";

export const createWorld:WorldModule["createWorld"]=async({tier,spec,rest})=>{
  const root=new Group(),made:{dispose():void}[]=[];
  const keep=<T extends {dispose():void}>(item:T)=>{made.push(item);return item;};
  const free=()=>{for(const m of made)m.dispose();};
  const low=tier==="low",loading=loadHome(tier);
  loading.catch(()=>{});
  root.name="treasure cove";
  try{
    const coast=keep(createSurfaces(low));await rest(.25);
    const scenery=keep(createScenery(spec,low));await rest(.54);
    const seals=CLUE_COLORS.map((_color,i)=>keep(clueSeal(i,low)));
    const chart=keep(createMap(low,seals)),clues=keep(createClues(low,seals)),dig=keep(createDig(low));await rest(.81);
    const models=await loading,home=keep(createHome(models,spec,.39));
    const {pos,turn,w,d,h}=spec.jail;
    const prison=createAway([{id:"jail",look:"jail",pos,turn,h,shape:{kind:"box",w,d}}],()=>.9);
    root.add(coast.sky,coast.water,coast.floor,scenery.banks,scenery.props,chart.root,clues.root,dig.root,home.root);
    return {
      root,bytes:models.bytes,glow:.17,jailOpens:true,
      light(){
        look.uKey.value.set(-.50,.75,.42).normalize();
        look.uKeyColor.value.setRGB(1.22,.97,.75);
        look.uFillUp.value.setRGB(.47,.56,.65);
        look.uFillDown.value.setRGB(.21,.32,.37);
        look.uFront.value.setRGB(.39,.41,.43);
        look.uRimColor.value.setRGB(1.29,1.11,.85);
        look.uHazeColor.value.setRGB(.40,.56,.54);
        look.uHazeKey.value.setRGB(.73,.78,.63);
        look.uHaze.value.set(.011,27,.36);
        look.uSkyLow.value.set("#cce9d7");
        look.uSkyHigh.value.set("#6dbccc");
        look.uShadeTint.value.setRGB(.94,.98,1.08);
        look.uLightTint.value.setRGB(1.05,1.01,.96);
        look.uGrade.value.set(1.10,1.04,.29,1);
        look.uShadeInk.value.set(.059,.048,.073,0);
      },
      frame(dt,state,events,_alpha,time,eye){
        const b=state.boss?.id==="pincer"?state.boss:null,data=b??state.idea,parts=data?.parts;
        const hero=state.units.find((u)=>u.id===state.active);
        const action=Boolean((data?.x.open??0)>0||b&&["found","sneeze","warn","swing","dizzy","carried","flying","jailed"].includes(b.act));
        chart.frame(dt,parts,data?.x,eye,hero?.pos,action,time);
        clues.frame(parts,data?.x,time,eye);
        dig.frame(parts,dt,time,events);
        prison.frame(dt,eye);
        home.hideJail(prison.gone[0]);home.frame(dt,state,events,time);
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
