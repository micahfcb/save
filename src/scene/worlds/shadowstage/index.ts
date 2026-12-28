/** Shadow Theater. Game positions set the lanterns, the two hero shadows and the wolf on the screen. */
import { Group } from "three";
import { FOCUS_DEPTH } from "../../../worlds/shadowstage.ts";
import { createHome } from "../../home/index.ts";
import { loadHome } from "../../home/models.ts";
import { look } from "../../kit.ts";
import { createAway } from "../away.ts";
import type { WorldModule } from "../types.ts";
import { createCast } from "./cast.ts";
import { createProps } from "./props.ts";
import { createRig } from "./rig.ts";
import { createStage } from "./stage.ts";
import { createSurfaces } from "./surfaces.ts";

export const createWorld:WorldModule["createWorld"]=async({tier,spec,rest})=>{
  const root=new Group(),made:{dispose():void}[]=[];
  const keep=<T extends {dispose():void}>(item:T)=>{made.push(item);return item;};
  const clear=()=>{
    for(let i=0;i<4;i++)look.uSpot.value[i].set(0,-99,0,0);
    for(const item of made)item.dispose();
  };
  const low=tier==="low",loading=loadHome(tier);
  loading.catch(()=>{});
  root.name="shadow theater";
  try{
    const surfaces=keep(createSurfaces()),stage=keep(createStage(low));await rest(.27);
    const props=keep(createProps(spec,low));await rest(.56);
    const cast=keep(createCast(low)),rig=keep(createRig(low));await rest(.79);
    const models=await loading,home=keep(createHome(models,spec,.47));
    const {pos,turn,w,d,h}=spec.jail;
    const prison=createAway([{id:"jail",look:"jail",pos,turn,h,shape:{kind:"box",w,d}}],()=>.9);
    let fly=0;
    root.add(surfaces.sky,surfaces.floor,props.mesh,stage.root,rig.root,cast.root,home.root);
    return {
      root,bytes:models.bytes,glow:.18,jailOpens:true,
      light(){
        look.uKey.value.set(-.42,.70,.58).normalize();
        look.uKeyColor.value.setRGB(1.15,.78,.56);
        look.uFillUp.value.setRGB(.46,.43,.56);
        look.uFillDown.value.setRGB(.23,.16,.28);
        look.uFront.value.setRGB(.41,.32,.39);
        look.uRimColor.value.setRGB(1.48,.82,.57);
        look.uHazeColor.value.setRGB(.073,.042,.077);
        look.uHazeKey.value.setRGB(.21,.094,.108);
        look.uHaze.value.set(.009,24,.37);
        look.uSkyLow.value.set("#9b6181");
        look.uSkyHigh.value.set("#302941");
        look.uShadeTint.value.setRGB(.94,.91,1.10);
        look.uLightTint.value.setRGB(1.02,.99,.94);
        look.uGrade.value.set(1.14,1.03,.31,1);
        look.uShadeInk.value.set(.057,.036,.067,0);
        look.uSpot.value[2].set(-5.9,2.8,-8.4,.43);
        look.uSpot.value[3].set(6.2,2.8,-8.4,.36);
        look.uSpotLook.value[2].set(1.65,.77,.42,7.9);
        look.uSpotLook.value[3].set(1.24,.68,.70,7.9);
      },
      frame(dt,state,events,_alpha,time,eye){
        const boss=state.boss?.id==="wolfie"?state.boss:null;
        const data=boss?.parts?{parts:boss.parts,x:boss.x}:state.idea??undefined;
        const exit=boss?.act==="carried"||boss?.act==="flying"||boss?.act==="jailed"||state.phase==="won";
        fly+=(Number(exit)*14.8-fly)*(1-Math.exp(-4.9*dt));
        const open=data?.x.curtain??1;
        stage.frame(open,fly);
        cast.frame(data,boss,state,time,fly);
        rig.frame(dt,data,time,exit);
        for(let i=0;i<2;i++){
          const lamp=data?.parts[i],lit=lamp?.act==="lit"&&!exit;
          const [x,y,z]=lamp?.pos??[0,1.22,8.15];
          const power=lit?.63:0;
          stage.lights[i].set(x,y,z,power);
          surfaces.lamps[i].set(x,y,z,power);
          look.uSpot.value[i].set(x,y+.24,z-FOCUS_DEPTH,power*.86);
          look.uSpotLook.value[i].set(i===0?1.58:.76,i===0?.97:1.18,i===0?.44:1.31,5.9);
        }
        prison.frame(dt,eye);
        home.hideJail(prison.gone[0]);
        home.frame(dt,state,events,time);
      },
      setTier(){},
      dispose:clear,
    };
  }catch(error){
    await loading.catch(()=>{});
    clear();
    throw error;
  }
};
