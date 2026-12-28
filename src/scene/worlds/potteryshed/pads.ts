/** The guide uses the same dimensions as the clay. A moving bead follows the pinch. */
import { BoxGeometry, CylinderGeometry, Group, Mesh, OctahedronGeometry, TorusGeometry } from "three";
import type { GameState } from "../../../contract.ts";
import { vaseDimensions } from "../../bosses/vase/model.ts";
import { jointed, piecesOf, type Piece } from "../../bricks/pieces.ts";

const honey="#ffb92b",ink="#56342b",white="#fff5d4",sea="#10646b",mint="#4dff98";
export function createPads(low:boolean){
  const rig=jointed(31,{rim:.28,gloss:.27}),bones=rig.bones,p:Piece[]=[];
  const box=new BoxGeometry(),gem=new OctahedronGeometry(),disc=new CylinderGeometry(1,1,1,low?10:28);
  const ring=new TorusGeometry(1,.103,5,low?12:24);
  const add=(bone:number,shape:Piece["shape"],color:string,x:number,y:number,z:number,a:number,b:number,c:number,angle=0,glow=0)=>
    p.push({bone,shape,color,at:[x,y,z],size:[a,b,c],turn:[0,angle,0],glow});
  for(const i of [0,1,2,3]){
    const dir=i%2?1:-1;
    add(i,disc,ink,0,.024,0,1.19,.14,1.19);
    add(i,disc,i<2?honey:mint,0,.096,0,1.07,.09,1.07,0,.24);
    add(i,disc,sea,0,.143,0,.94,.046,.94);
    add(i,disc,white,0,.19,.23,.43,.05,.42);
    for(let j=-1;j<3;j++)add(i,disc,white,(j-.5)*.202,.19,-.278+Math.abs(j-.5)*.099,.091,.055,.34-Math.abs(j)*.04,(.5-j)*.077);
    add(i,disc,white,dir*.424,.19,.062,.14,.055,.32,-dir*.65);
  }
  add(4,disc,ink,0,.048,0,1.94,.135,1.94);
  add(4,disc,honey,0,.132,0,1.82,.08,1.82);
  add(4,disc,sea,0,.172,0,1.65,.05,1.65);
  for(let j=0;j<12;j++){
    const a=Math.PI*j/6;
    add(4,box,white,1.5*Math.sin(a),.202,1.5*Math.cos(a),.081,.026,.246,a);
  }
  // A chalk outline at the target height and radius. Handles remain in front view.
  for(const n of [5,9]){
    const hue=n===5?white:mint;
    for(const f of [-1,1]){
      const profile=[[.55,.01],[.8,.15],[1,.38],[.99,.57],[.89,.69],[.65,.86],[.76,1]];
      for(let j=1;j<profile.length;j++){
        const [x,y]=profile[j-1],[u,v]=profile[j];
        p.push({bone:n,color:hue,shape:box,at:[f*(u+x)*.5,(v+y)*.5,0],
          size:[.093,Math.hypot(u-x,v-y)+.012,.051],turn:[0,0,Math.atan2(f*(x-u),v-y)],glow:.61});
      }
      add(f===1?n+1:n+2,ring,hue,0,0,0,1,1,1,0,.65);
    }
    add(n,box,hue,0,1,0,1.6,.042,.09,0,.65);
    add(n+3,disc,hue,0,0,0,.101,.09,.101,0,.74);
  }
  // Fixed arc and turning pointer share the simulation's angular tolerance.
  for(let i=22;i<31;i++)add(i,box,mint,0,0,0,.326,.103,.226,0,.71);
  add(4,gem,honey,0,.387,1.654,.198,.207,.28,0,.78);
  add(12,disc,mint,0,-.02,0,.22,.12,.22,0,.88);
  add(13,box,ink,0,0,0,3.83,.089,.53);
  add(13,box,white,0,.049,0,3.64,.043,.091);
  add(14,box,honey,0,.079,0,.26,.052,.394,0,.58);
  add(15,gem,honey,0,0,0,.185,.291,.185,0,.51);
  add(16,gem,white,0,0,0,.215,.34,.215,0,.69);
  for(let i=17;i<22;i++){
    add(i,disc,ink,0,.079,0,1.26,.121,1.26);
    add(i,disc,honey,0,.142,0,1.16,.082,1.16,0,.28);
    add(i,disc,sea,0,.193,0,.93,.047,.93);
    for(let j=0;j<4;j++){
      const angle=j*Math.PI/2;
      add(i,gem,white,.53*Math.sin(angle),.23,.53*Math.cos(angle),.16,.05,.30,angle,.2);
    }
  }
  // Keep the off-stage geometry out of the draw call for crowded waves.
  const mesh=new Group();
  const field=new Mesh(piecesOf(p.filter(t=>(t.bone??0)>=17&&(t.bone??0)<22)),rig.material);
  const wheel=new Mesh(piecesOf(p.filter(t=>(t.bone??0)<17||(t.bone??0)>=22)),rig.material);
  field.frustumCulled=wheel.frustumCulled=false;
  mesh.add(field,wheel);
  mesh.name="Glaze marks"; mesh.frustumCulled=false;
  function show(s:GameState,time:number){
    const b=s.boss;
    for(const bone of bones)bone.makeScale(0,0,0).setPosition(0,-40,0);
    wheel.visible=b?.id==="vase";
    field.visible=!wheel.visible;
    if(!b||b.id!=="vase"){
      s.idea?.parts.slice(0,5).forEach((a,i)=>{
        if(a.act!=="off")bones[17+i].makeScale(1,a.act==="used"?.12:1,1).setPosition(...a.pos);
      });
      mesh.visible=!!s.idea;
      return;
    }
    const x=b.x;
    mesh.visible=!!b.parts&&b.parts.length>=4&&["enter","shape","pinch","match","miss"].includes(b.act);
    if(!mesh.visible||!b.parts)return;
    for(const i of [0,1]){
      const hand=b.parts[i];
      bones[i+(hand.act==="hold"?2:0)].makeTranslation(...hand.pos);
    }
    const [a,y,z]=b.pos,k=b.size;
    bones[4].makeRotationY(-x.spin).setPosition(a,0,z);
    for(let j=-4;j<=4;j++){
      const angle=j*x.angleR/4.5;
      bones[j+26].makeRotationY(angle).setPosition(a+1.79*Math.sin(angle),.229,z+1.79*Math.cos(angle));
    }
    const d=vaseDimensions(x.goalTall,x.dimension>=1?x.goalBelly:x.belly,x.dimension>=2?x.goalHandles:x.handles),r=d.bellyRadius*k,h=(d.height-.29)*k;
    const n=x.ready||b.act==="match"?9:5;
    const front=z+.29;
    bones[n].makeScale(1.055*r,h,.92).setPosition(a,y+.29*k,front);
    const reach=.326*d.handleScale*r/.94;
    for(const f of [-1,1]){
      bones[n+(f===1?1:2)].makeScale(reach,.187*h,.7).setPosition(a+f*(.84*r+reach),y+.29*k+.5*h,front);
    }
    bones[n+3].makeTranslation(a,y+d.height*k+.17+.058*Math.sin(time*7),front);
    // Amount is the fraction of the current pinch. The last stop lights only at alignment.
    const aim=1;
    bones[13].makeTranslation(a,.125,z+2.39);
    bones[14].makeTranslation(a+(aim-.5)*3.45,.125,z+2.39);
    bones[n===9?16:15].makeTranslation(a+(x.amount-.5)*3.45,.44,z+2.39);
  }
  return {mesh,show,dispose(){mesh.clear();field.geometry.dispose();wheel.geometry.dispose();rig.material.dispose();}};
}

