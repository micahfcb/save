/** Each empty wax cup has an ivory lip and a hollow center. The honey
 * rises above that lip on contact. The guard target shakes before a swipe. */
import { CylinderGeometry, Group, TorusGeometry } from "three";
import type { GameState } from "../../../contract.ts";
import { createMany } from "../../bricks/many.ts";
import { matte,piecesOf } from "../../bricks/pieces.ts";

export function createPads(){
  const mesh=new Group();
  const seat=createMany(piecesOf([
    {shape:new CylinderGeometry(1.58,1.7,.19,6),at:[0,.035,0],color:"#592548"},
    {shape:new CylinderGeometry(1.51,1.6,.105,6),at:[0,.15,0],color:"#fff2c9",glow:.1},
    {shape:new CylinderGeometry(1.32,1.22,.072,6),at:[0,.19,0],color:"#473253"},
  ]),matte({gloss:.16}),19);
  const fill=createMany(piecesOf([
    {shape:new CylinderGeometry(1.21,1.31,.19,6),at:[0,.119,0],color:"#ffefd1",glow:.16},
    {shape:new CylinderGeometry(.92,1.21,.084,6),at:[0,.249,0],color:"#ffffff",glow:.33},
    {shape:new TorusGeometry(.72,.045,3,6,1.57),turn:[-Math.PI/2,0,2.3],at:[0,.302,0],color:"#fffffa",glow:.61},
  ]),matte({gloss:.4}),19);
  const guide=createMany(piecesOf([
    {shape:new TorusGeometry(.59,.104,5,12),turn:[Math.PI/2,0,0],color:"#ffffff",glow:.31},
    {shape:new CylinderGeometry(.206,.206,.083,6),color:"#fffafa",glow:.5},
  ]),matte(),19);
  mesh.add(seat.mesh,fill.mesh,guide.mesh);
  for(const m of [fill,seat,guide])m.color(0,"#ffffff");
  return {mesh,show(s:GameState,t:number){
    const b=s.boss, wave=s.phase==="wave";
    const cells=wave?s.idea?.parts:b?.parts;
    const danger=b?.act==="strike" ? b.x.swipe : -1;
    const pulse=Math.sin(8*t);
    seat.show(cells,(p,m,i)=>{
      const blank=p.act==="blank"||p.act==="used";
      seat.color(i,blank?"#b87743":danger===i?"#ff4660":"#ffffff");
      return m.makeScale(wave?.83:1,blank?.24:1,wave?.83:1);
    });
    fill.show(cells,(p,m,i)=>{
      if(["target","used","blank","ready"].includes(p.act))return false;
      const height=1+.32*Math.sin(Math.min(1,p.t/.35)*Math.PI);
      fill.color(i,p.act==="complete"?"#fff194":danger===i?"#ee536c":"#ffbf18");
      return m.makeScale(wave?.81:1,height,wave?.81:1).setPosition(0,.14,0);
    });
    guide.show(cells,(p,m,i)=>{
      if(p.act!=="target" && p.act!=="ready" && danger!==i)return false;
      const current=b?.x.next===i;
      const r=danger===i?1.52+.3*pulse:current?1+.13*pulse:wave?.84:.52;
      guide.color(i,danger===i?"#fffefe":current||wave?"#77fff1":"#fff8bf");
      return m.makeScale(r,.61,r).setPosition(0,danger===i?.59:.34,0);
    });
  }, dispose(){seat.dispose();fill.dispose();guide.dispose();mesh.clear();}};
}
