/** The counter tilts around the chrome axle. Every order is paired with a customer wearing the same fruit badge. */
import { BoxGeometry, CylinderGeometry, Matrix4, Mesh, SphereGeometry, TorusGeometry } from "three";
import type { GameState } from "../../../contract.ts";
import { jointed,piecesOf,type Piece } from "../../bricks/pieces.ts";

const fruit=["#fb3854","#ffc032","#51eff3","#bb78ff","#a0e661"],milk="#fff0c4",ink="#241a3f",aqua="#0abdb7",silver="#b6e4f5";
export function createPads(){
 const p:Piece[]=[],box=new BoxGeometry(),tube=new CylinderGeometry(1,1,1,12),ball=new SphereGeometry(1,9,6);
 const add=(bone:number,x:number,y:number,z:number,w:number,h:number,d:number,color:string,shape:Piece["shape"]=box,glow=0,tilt=0)=>
   p.push({bone,shape,color,at:[x,y,z],size:[w,h,d],turn:[0,0,tilt],glow});
 const band=(bone:number,r:number,h:number,color:string,y=0,glow=0)=>
   p.push({bone,color,at:[0,y,0],shape:new TorusGeometry(r,h,5,20),turn:[Math.PI/2,0,0],glow});
 const board=15,pivot=16;
 add(board,0,-.148,0,14.6,.247,3.85,ink);
 add(board,0,-.044,0,14.45,.106,3.7,"#557b8a");
 for(const s of [-1,1]){
   add(board,0,-.114,s*1.91,14.67,.129,.085,silver);
   add(board,0,-.078,s*1.966,14.58,.058,.039,"#ff5f70",box,.29);
   add(pivot,0,.366,s*1.92,1.04,.716,.282,ink);
   add(pivot,0,.61,s*1.961,.694,.699,.297,aqua,box,0,Math.PI/4);
   add(pivot,0,.632,s*2.15,.246,.24,.19,milk,ball);
   for(let i=-6;i<=6;i++)add(board,i,.025,s*1.654,.49,.018,.17,i%2?milk:ink);
 }
 add(board,-5.55,.048,0,1.42,.091,1.42,"#f44c6a",tube);
 p.push({bone:board,at:[-5.55,.116,0],shape:new TorusGeometry(1.28,.049,5,24),turn:[Math.PI/2,0,0],color:milk});
 for(let j=0;j<4;j++)for(const s of [-1,1]){
   p.push({bone:board,shape:box,at:[-2.48+j*1.41,.04,.261*s],size:[.175,.044,.798],color:milk,turn:[0,-s*.62,0]});
 }
 // Five small cups double as practice pickups in the first waves.
 for(let i=0;i<5;i++){
   const c=fruit[i];
   add(i,0,.02,0,.45,.875,.45,c,new CylinderGeometry(1,.75,1,10),.09);
   add(i,0,.41,0,.491,.101,.491,milk,tube);
   add(i,0,.576,0,.378,.243,.378,milk,ball);
   add(i,.087,.803,0,.126,.132,.128,"#e81838",ball);
   add(i,-.22,.761,0,.053,.719,.053,silver,tube,0,.47);
   band(i,.388,.038,milk,-.238);
   if(i===4)break;
   const guest=i+5,seat=i+9;
   // Soda-shop patrons with paper hats, penny loafers and bright aprons.
   add(guest,0,.54,0,.483,.75,.475,c,new CylinderGeometry(.73,1,1,10));
   add(guest,0,1.224,0,.542,.536,.535,"#fcb667",ball);
   add(guest,0,.83,.454,.34,.208,.044,c,ball);
   add(guest,0,1.742,0,.89,.345,.486,milk,box,0,.11);
   add(guest,0,1.666,.012,.956,.114,.53,c,box,.09,.11);
   add(guest,0,1.277,.493,.068,.064,.093,"#dc5448",ball);
   for(const s of [-1,1]){
     add(guest,s*.242,.113,.066,.218,.133,.304,ink,ball);
     add(guest,s*.446,.663,0,.136,.27,.155,milk,ball,0,s*.51);
     add(guest,s*.182,1.334,.528,.072,.108,.061,ink,ball);
   }
   add(guest,0,1.061,.498,.131,.053,.037,ink,ball);
   add(guest,0,.057,0,.773,.059,.773,c,tube,.15);
   add(seat,0,.032,0,.593,.087,.593,ink,tube);
   band(seat,.534,.084,milk,.097,.23);
   add(17+i,0,1.304,.023,.554,.212,.534,ink,tube);
   add(17+i,0,1.329,.554,.192,.095,.051,c);
   add(21+i,0,.135,0,.459,.112,.456,aqua,tube,.17);
   band(i+25,.673,.056,c,0,.19);
 }
 for(let i=0;i<2;i++){
   add(13+i,0,.016,0,.715,.19,.715,i?ink:"#ff3952",tube,i?0:.18);
   band(13+i,.66,.079,i?silver:milk,.105,.22);
   if(i===0)for(const s of [-1,1])add(13,s*.147,.127,0,.177,.038,.446,milk,ball);
 }
 band(29,1,.035,"#fff2a3",0,.38);
 const lean=new Matrix4(),rig=jointed(30,{rim:.57,gloss:.52}),bones=rig.bones,mesh=new Mesh(piecesOf(p),rig.material);
 mesh.name="shake bar service";mesh.frustumCulled=false;
 return {mesh,dispose(){mesh.geometry.dispose();rig.material.dispose();},show(state:GameState,time:number){
   const boss=state.boss,parts=boss?boss.parts:state.idea?.parts;
   mesh.visible=!!parts?.length&&(!boss||!["carried","flying","jailed","dizzy"].includes(boss.act));
   if(!mesh.visible||!parts)return;
   for(const m of bones)m.makeScale(0,0,0);
   for(let i=0;i<Math.min(parts.length,boss?4:5);i++){
     const part=parts[i], [x,y,z]=part.pos;
     if(part.act==="used"){
       if(part.t<.67){
         const k=1-part.t/.67;
         bones[i].makeScale(1.72*k,.12*k,1.68*k).setPosition(x,.08,z);
       }
       continue;
     }
     if(part.act==="served"||part.act==="off")continue;
     bones[i].makeRotationY(time*1.51).setPosition(x,y+(part.act==="ready"?0:1.49)+.067*Math.sin(time*5+i),z);
     if(i<4&&part.act==="ready")bones[25+i].makeTranslation(x,.066,z);
   }
   if(!boss||parts.length<14)return;
   const a=boss.x.angle-Math.PI/2;
   bones[board].makeRotationY(-a).multiply(lean.makeRotationZ(-boss.x.tilt)).setPosition(0,.58,1);
   bones[pivot].makeRotationY(-a).setPosition(0,0,1);
   for(let i=0;i<4;i++){
     const guest=parts[4+i],seat=parts[8+i];
     if(guest.act!=="off"){
       const [x,y,z]=guest.pos;
       const walk=guest.act==="follow"||guest.act==="boarding";
       bones[5+i].makeRotationY(walk?Math.PI-guest.heading:.1*Math.sin(i+time)).setPosition(x,y+(walk?.129*Math.abs(Math.sin(time*10)):0),z);
       if(boss.x["kind"+i])bones[17+i].copy(bones[5+i]);
     }
     if(seat.act!=="off"){
       bones[9+i].makeTranslation(...seat.pos);
       if(seat.act==="filled")bones[21+i].copy(bones[9+i]);
     }
   }
   const hop=parts[12];
   if(hop.act!=="off"){
     const on=hop.act!=="locked",pulse=on?1.02+.133*Math.sin(time*7):.89;
     const radius=boss.x.hopR??1.12;
     if(on&&hop.act==="ready")bones[29].makeScale(radius,1,radius).setPosition(hop.pos[0],hop.pos[1]+.164,hop.pos[2]);
     bones[on?13:14].makeScale(pulse,1,pulse).setPosition(...hop.pos);
   }
 }};
}
