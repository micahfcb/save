/** A six-piece pie with a rolling blade. The sim gives each wedge a pivot
 * three metres from the centre. Every slice has the same stamped toppings. */
import { BoxGeometry, CylinderGeometry, Group, SphereGeometry, TorusGeometry } from "three";
import type { GameState } from "../../../contract.ts";
import { createMany } from "../../bricks/many.ts";
import { matte, piecesOf, type Piece } from "../../bricks/pieces.ts";

const ink="#341d28", tomato="#de3022", basil="#15734f", paper="#fff7dc", brass="#ffaf2e";
function pizza(){
  const p:Piece[]=[], angle=Math.PI/3;
  for(const [r,y,c] of [[5.5,.006,ink],[5.38,.045,"#c45513"],[5.04,.076,tomato],[4.84,.108,"#ffd35b"]] as const){
    p.push({shape:new CylinderGeometry(r,r,.055,10,1,false,Math.PI-angle*.487,angle*.974),color:c,at:[0,y,3]});
  }
  const coin=new CylinderGeometry(1,1,.019,12), ring=new TorusGeometry(.225,.088,4,10);
  for(const [x,z] of [[-.96,-.605],[.777,-.963],[.083,1.359]]){
    p.push({shape:coin,at:[x,.152,z],size:[.551,1,.551],color:"#992620"},
      {shape:coin,at:[x-.045,.174,z+.018],size:[.475,1,.475],color:tomato},
      {shape:coin,at:[x-.196,.192,z+.117],size:[.086,1,.086],color:"#ffa273"});
  }
  p.push({shape:ring,at:[.634,.23,.304],turn:[1.57,0,0],color:ink},
    {shape:ring,at:[-.893,.23,-1.324],turn:[1.57,0,0],color:ink});
  for(const s of [-1,1])p.push({shape:coin,at:[-.52+s*.186,.185,.282],size:[.19,1,.402],turn:[0,-s*.594,0],color:s<0?basil:"#75af35"});
  return piecesOf(p);
}
function cutter(){
  const p:Piece[]=[];
  for(const [r,w,c] of [[.748,.163,ink],[.665,.183,paper],[.538,.205,"#74dbdf"],[.252,.231,ink],[.161,.272,brass]] as const)
    p.push({shape:new CylinderGeometry(r,r,w,20),at:[0,.968,0],turn:[0,0,1.571],color:c});
  const bar=new BoxGeometry();
  for(const x of [-.183,.183])p.push({shape:bar,at:[x,1.448,.254],size:[.122,1.157,.165],turn:[.49,0,0],color:ink});
  p.push({shape:bar,at:[0,1.949,.524],size:[1.312,.369,.369],color:ink},
    {shape:bar,at:[0,2.002,.524],size:[1.22,.32,.394],color:tomato},
    {shape:bar,at:[0,2.122,.524],size:[.716,.12,.428],color:paper});
  return piecesOf(p);
}
export function createPads(){
  const mesh=new Group(),box=new BoxGeometry();
  const pie=createMany(pizza(),matte({gloss:.06}),6);
  const marks:Piece[]=[{shape:box,at:[0,.252,0],size:[.289,.038,5.512],color:ink}];
  for(let i=-4;i<=4;i++)marks.push({shape:box,at:[0,.302,.59*i],size:[.177,.049,.357],color:"#ffffff",glow:.43});
  const line=createMany(piecesOf(marks),matte(),2);
  const wheel=createMany(cutter(),matte({gloss:.12}),1);
  const aim=createMany(piecesOf([{shape:new TorusGeometry(1.01,.091,5,20),turn:[1.571,0,0],color:"#73fff6",glow:.38}]),matte(),1);
  const olive=createMany(piecesOf([
    {shape:new SphereGeometry(.74,12,8),at:[0,.716,0],color:"#212232"},
    {shape:new TorusGeometry(.317,.1,6,13),at:[0,1.275,.309],turn:[-1.127,0,0],color:"#827963"},
    {shape:new CylinderGeometry(.26,.236,.147,10),at:[0,1.336,.334],turn:[.47,0,0],color:tomato},
    {shape:box,at:[-.382,1.211,-.326],size:[.148,.151,.142],color:paper},
  ]),matte({gloss:.41}),4);
  const all=[pie,line,wheel,aim,olive];
  for(const m of all)mesh.add(m.mesh);
  pie.color(0,"#ffffff");line.color(0,"#ffffff");
  return {mesh,show(s:GameState,t:number){
    const b=s.boss,parts=b?.parts;
    const pulse=Math.sin(7*t);
    pie.show(parts,(p,m,i)=>{
      if(p.act==="gone"||p.id!=="slice")return false;
      pie.color(i,p.act==="target"?"#ffffff":"#e8bf9f");
      if(p.act==="loose")m.makeRotationZ(.4*Math.sin(Math.PI*p.t/.94));
      return m;
    });
    line.show(parts?.slice(6,8),(p,m,i)=>{
      if(p.act==="off")return false;
      const active=p.act==="active"||p.act==="guide"&&i===b?.x.which;
      line.color(i,active?"#59ffeb":p.act==="cut"?"#39212c":"#fff5c6");
      return m.makeScale(active?1.59+.21*pulse:1,1,1);
    });
    const blade=parts?.slice(8,9);
    wheel.show(blade,(p,m)=>p.act==="rest"?false:m.makeRotationY(.57));
    aim.show(blade,(p,m)=>p.act==="rest"?false:m.makeScale(1+.118*pulse,1,1+.118*pulse).setPosition(0,.38,0));
    olive.show(s.phase==="wave"?s.idea?.parts:parts?.slice(9,10),(p,m)=>p.act==="off"||p.act==="used"?false:m);
  },dispose(){for(const m of all)m.dispose();mesh.clear();}};
}
