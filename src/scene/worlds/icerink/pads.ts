/** Cut-ice blocks, a goal in the path of the skater, and a footprint on
 * the side of the block where a child can start a shove. */
import { BoxGeometry, CylinderGeometry, Group, OctahedronGeometry, TorusGeometry } from "three";
import type { GameState } from "../../../contract.ts";
import { createMany } from "../../bricks/many.ts";
import { matte,piecesOf,type Piece } from "../../bricks/pieces.ts";
const navy="#13204a",white="#ffffff";
function block(){
  const box=new BoxGeometry(),gem=new OctahedronGeometry(1),p:Piece[]=[];
  for(const [r,y,h,c] of [[1,.125,.226,navy],[.953,.815,1.262,"#93d3f3"],[.993,1.423,.141,navy],[.976,1.557,.183,white],[.817,1.66,.082,"#d7f8ff"]] as const)
    p.push({shape:box,at:[0,y,0],size:[r*2,h,r*2],color:c});
  for(const s of [-1,1]){
    p.push({shape:gem,at:[s*.573,.818,.916],size:[.342,.69,.125],color:white,turn:[0,0,.282]},
      {shape:gem,at:[s*.938,.793,-.261],size:[.151,.72,.548],color:white,turn:[.41,0,0]},
      {shape:box,at:[s*.243,1.749,0],size:[.263,.089,.911],turn:[0,s*.74,0],color:navy});
  }
  return piecesOf(p);
}
export function createPads(){
  const mesh=new Group();
  const cube=createMany(block(),matte({gloss:.463}),5);
  const target=createMany(piecesOf([
    {shape:new CylinderGeometry(1.339,1.464,.051,12),color:navy},
    {shape:new TorusGeometry(1.141,.093,5,20),at:[0,.071,0],turn:[1.571,0,0],color:"#ffbc41",glow:.243},
    {shape:new TorusGeometry(.664,.157,5,14),at:[0,.081,0],turn:[1.571,0,0],color:"#fd5632",glow:.236},
    {shape:new CylinderGeometry(.291,.291,.156,12),color:white}
  ]),matte(),1);
  const guide=createMany(piecesOf([
    {shape:new TorusGeometry(.871,.132,5,20),turn:[1.571,0,0],color:"#18284e"},
    {shape:new TorusGeometry(.804,.106,5,20),at:[0,.059,0],turn:[1.571,0,0],color:"#ffdc55",glow:.21},
    ...[-1,1].map(s=>({shape:new BoxGeometry(.218,.119,.765),at:[s*.19,.053,0] as const,turn:[0,s*.722,0] as const,color:navy}))
  ]),matte(),1);
  cube.color(0,white);mesh.add(cube.mesh,target.mesh,guide.mesh);
  return {mesh,show(s:GameState,t:number){
    const parts=s.boss?.parts, wave=s.phase==="wave", items=wave?s.idea?.parts:parts;
    cube.show(items,(p,m,i)=>{
      if(p.act==="off"||p.act==="used"||p.id==="ice-goal"||p.id==="ice-guide")return false;
      const fixed=p.id==="ice-bank", set=p.act==="parked", missed=p.act==="miss"||p.act==="return";
      cube.color(i,fixed?"#7372a4":missed?"#ffad93":set?"#51e5be":p.id==="ice-stop"?"#f7adff":"#58e5ff");
      const k=wave?.837:1;
      return m.makeScale(k,fixed?.676:set?.926:k,k);
    });
    target.show(parts?.slice(3,4),(p,m)=>p.act==="open"?m:false);
    guide.show(parts?.slice(4,5),(p,m)=>{
      if(p.act==="off")return false;
      const r=1+.094*Math.sin(t*7);
      return m.makeScale(r,1,r).setPosition(0,p.act==="push"?1.905:.142,0);
    });
  },dispose(){for(const m of [cube,target,guide])m.dispose();mesh.clear();}};
}
