/** Red crosses and blue bars mark both the source and the moving target of the field. */
import { BoxGeometry, CylinderGeometry, Group, Matrix4, Mesh, OctahedronGeometry, TorusGeometry } from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import type { GameState } from "../../../contract.ts";
import { jointed,piecesOf,type Piece } from "../../bricks/pieces.ts";

const red="#ed3024",blue="#076bdf",iron="#18283b",milk="#fffce8",mint="#5bd1ba",copper="#cf6735",brass="#ffc44a";
export function createPads(low:boolean){
  const mesh=new Group(),rig=jointed(25,{rim:.31,gloss:.59}),m=rig.bones;
  const p:Piece[]=[],box=new BoxGeometry(),disc=new CylinderGeometry(1,1,1,low?14:20),bolt=new OctahedronGeometry();
  const add=(bone:number,x:number,y:number,z:number,w:number,h:number,d:number,color:string,shape:Piece["shape"]=box,angle=0,glow=0)=>
    p.push({bone,shape,color,at:[x,y,z],size:[w,h,d],turn:[0,0,angle],glow});
  const ring=(bone:number,r:number,y:number,color:string,width:number)=>p.push({
    bone,shape:new TorusGeometry(r,width,low?4:5,low?18:24),color,at:[0,y,0],turn:[-Math.PI/2,0,0],glow:.19});
  function sign(n:number,plus:boolean){
    add(n,0,0,0,1,.095,1,iron,disc);
    add(n,0,.074,0,.915,.081,.915,milk,disc);
    add(n,0,.124,0,.82,.052,.82,plus?red:blue,disc,0,.074);
    add(n,0,.164,0,1.187,.063,.303,milk,box,0,.292);
    if(plus)add(n,0,.166,0,.301,.064,1.187,milk,box,0,.292);
  }
  // Floor signs, then the hero, boss and assistant magnet each have two possible charges.
  for(let n=0;n<4;n++)sign(n,n%2===0);
  for(let n=0;n<2;n++){
    ring(n,1.081,.063,copper,.055);
    for(let i=0;i<8;i++)add(n,1.063*Math.sin(i*Math.PI/4),.113,1.063*Math.cos(i*Math.PI/4),.06,.06,.06,brass,bolt);
  }
  ring(22,.913,.19,brass,.061);
  // Only these four signs and their trim are needed in the opening waves.
  const waveCount=p.reduce((n,piece)=>n+(piece.shape.index?.count??piece.shape.getAttribute("position").count),0);
  for(let n=4;n<8;n++)sign(n,n%2===0);
  // An enamel icebox with a working hinge, an illuminated shelf, a chrome latch and collectible magnets.
  const shell=new RoundedBoxGeometry(3.874,4.702,1.729,low?1:2,.292);
  add(8,0,2.516,0,1,1,1,mint,shell);
  add(8,0,2.143,.849,3.558,3.544,.141,iron);
  add(8,0,2.143,.94,3.312,3.246,.059,"#38788a");
  add(8,0,3.721,1.074,1.193,.12,.34,"#fff2a0",box,0,.76);
  add(8,0,2.329,1.088,3.342,.079,.36,milk);
  for(const f of [-1,1]){
    add(8,1.456*f,.189,0,.254,.378,.584,iron);
    add(8,1.51*f,4.314,.856,.087,.334,.066,milk);
  }
  for(let i=0;i<7;i++)add(8,(i-3)*.243,4.36,.878,.096,.34,.062,iron);
  const door=new RoundedBoxGeometry(3.606,3.589,.254,1,.12);
  add(9,1.819,2.144,.018,1,1,1,milk,door);
  add(9,1.812,2.141,.165,3.379,3.326,.049,mint);
  add(9,3.221,2.16,.318,.147,1.052,.214,iron);
  add(9,3.219,2.19,.439,.117,1.081,.092,milk);
  for(const f of [-1,1])add(9,.012,2.171+f*1.09,0,.155,.596,.224,copper);
  // A foam lightning bolt points to the middle of the door.
  for(const f of [-1,1]){
    add(9,1.699+f*.114,2.221+f*.384,.234,.287,1.119,.091,brass,box,-.535,.237);
    add(9,1.733+f*.266,2.22,.234,.477,.193,.114,brass,box,.28,.237);
  }
  for(let i=0;i<2;i++){
    add(10+i,0,.074,0,.441,.132,.441,iron,disc);
    add(10+i,0,.158,0,.392,.124,.392,i?red:blue,disc);
    add(10+i,0,.22,0,.33,.087,.317,brass,bolt);
  }
  // The secondary magnet is a smaller dancing horseshoe with two insulated feet.
  add(12,0,.974,0,1,1,1,copper,new TorusGeometry(.604,.239,7,14,Math.PI));
  for(const f of [-1,1]){
    add(12,.604*f,.766,0,.237,.651,.24,f>0?red:blue,disc);
    add(12,.604*f,.438,0,.248,.169,.248,milk,disc);
    add(12,.604*f,.187,0,.188,.34,.188,iron,disc);
  }
  for(let i=0;i<9;i++){
    for(const f of [-1,1]){
      add(13+i,f*.119,0,0,.075,.073,.364,iron,box);
      add(13+i,f*.119,.013,-.091,.068,.093,.172,brass,box,0,.474);
    }
  }
  ring(23,1.801,.046,brass,.067);
  for(const f of [-1,1]){
    p.push({bone:24,at:[f*.338,.093,.112],size:[.971,.094,.248],turn:[0,-f*.69,0],shape:box,color:brass,glow:.42});
  }
  const body=new Mesh(piecesOf(p),rig.material);
  body.frustumCulled=false; mesh.add(body);
  const rot=new Matrix4(),shift=new Matrix4();
  function show(state:GameState,time:number){
    const b=state.boss,parts=b?b.parts:state.idea?.parts;
    mesh.visible=!!parts?.length&&(!b||!["dizzy","carried","flying","jailed"].includes(b.act));
    if(!parts||!mesh.visible)return;
    body.geometry.setDrawRange(0,b?Infinity:waveCount);
    for(const bone of m)bone.makeScale(0,0,0);
    const x=b?.x??state.idea!.x;
    for(let i=0;i<2;i++){
      const pad=parts[i];
      if(!pad||pad.act==="off"||pad.act==="spent")continue;
      const lit=x.charge===(i===0?1:-1);
      const k=lit?1.327+.063*Math.sin(8*time):1.225;
      m[i].makeScale(k,1,k).setPosition(...pad.pos);
      if(lit)m[22].makeScale(k*1.247,1,k*1.247).setPosition(...pad.pos);
    }
    const hero=state.units.find(u=>u.id===(x.demo?x.actor:state.active));
    function badge(n:number,pole:number,pos:readonly number[],height:number,k:number){
      if(!pole)return;
      m[n+(pole<0?1:0)].makeRotationX(.986).multiply(rot.makeScale(k,1,k))
        .setPosition(pos[0],pos[1]+height+.079*Math.sin(4*time),pos[2]);
    }
    if(hero)badge(2,x.charge,hero.pos,2.33,.667);
    if(!b||parts.length<9)return;
    const fridge=parts[2];
    m[8].makeRotationY(Math.PI-fridge.heading).setPosition(...fridge.pos);
    const pulse=.798+.063*Math.sin(time*6);
    m[23].copy(m[8]).multiply(shift.makeTranslation(0,.062,1.135)).multiply(rot.makeScale(pulse,1,pulse));
    m[9].copy(m[8]).multiply(shift.makeTranslation(-1.824,0,1.079))
      .multiply(rot.makeRotationY(-x.door*1.45));
    for(let j=0;j<2;j++){
      const prize=parts[7+j],mover=parts[3+j];
      if(prize.act!=="off")m[10+j].makeRotationX(prize.act==="spit"?prize.t*13:0).setPosition(...prize.pos);
      if(mover.act==="off"||mover.act==="docked")continue;
      if(j)m[12].makeRotationZ(.137*Math.sin(time*5)).setPosition(...mover.pos);
      badge(4+2*j,x["pole"+j],mover.pos,j?2.49:3.02,.749);
    }
    const f=parts[5],target=parts[3+x.field];
    if(f.act!=="off"&&hero&&target&&x.field>=0){
      const a=hero.pos,d=target.pos,push=f.act==="push";
      const heading=Math.atan2(a[0]-d[0],a[2]-d[2])+(push?0:Math.PI);
      for(let i=0;i<9;i++){
        const t=(time*1.52+i/9)%1,k=push?t:1-t;
        const px=a[0]*(1-k)+d[0]*k,pz=a[2]*(1-k)+d[2]*k;
        m[13+i].makeRotationY(heading).setPosition(px,.136+.12*Math.sin(t*Math.PI),pz);
      }
      m[24].makeRotationY(heading).setPosition(...f.pos);
    }
  }
  return {mesh,show,dispose(){body.geometry.dispose();rig.material.dispose();mesh.clear();}};
}
