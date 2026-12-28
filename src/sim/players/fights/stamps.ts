import type { Fight } from "../fights.ts";

/** The string is part of the picture. It leads around the rack to the matching door. */
export const stamps: Fight=({s,style,noticed,goTo})=>{
  const b=s.boss!;
  if(b.act==="dizzy"){
    if(noticed("mailDizzy",true,style.react*.5))goTo(b.pos,.68);
    return;
  }
  noticed("mailDizzy",false);
  const route=b.parts?.find(p=>p.id==="guide");
  if(!route||route.act==="off"){noticed("mailRoute",false);return;}
  if(noticed("mailRoute",true,style.react*.53))goTo(route.pos,.48);
};
