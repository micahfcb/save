/** A bamboo rolling mat with an indigo nori sheet. Each slat pivots around the previous one. */
import { BoxGeometry, CylinderGeometry, Group, Mesh, OctahedronGeometry, TorusGeometry, Vector3 } from "three";
import type { GameState } from "../../../contract.ts";
import { jointed, matte, piecesOf, type Piece } from "../../bricks/pieces.ts";
import { createMany } from "../../bricks/many.ts";
import { clump } from "../../bosses/grain/model.ts";
const ink="#162e41",teal="#21605b",cream="#ffeaad",red="#ba412d",gold="#ffbd46";
export function createPads(low:boolean){
  const mesh=new Group(),rice=createMany(clump(!low),matte({gloss:.16}),10);
  const rig=jointed(33,{rim:.24,gloss:.13}),bone=rig.bones,p:Piece[]=[];
  const box=new BoxGeometry(),gem=new OctahedronGeometry();
  for(let i=0;i<16;i++){
    p.push({shape:box,bone:i,size:[1,.129,3.21],color:i%2?cream:"#daa951"});
    p.push({shape:box,bone:i,at:[0,.079,0],size:[1.04,.034,2.61],color:i%3?ink:teal});
    for(const f of [-1,1])p.push({shape:box,bone:i,at:[0,.07,1.454*f],size:[1.045,.055,.104],color:red});
    if(i%3===1)p.push({shape:gem,bone:i,at:[0,.106,.83],size:[.19,.036,.112],color:cream});
  }
  for(const i of [16,17]){
    p.push({shape:new CylinderGeometry(.097,.097,3.49,9),bone:i,turn:[Math.PI/2,0,0],color:red});
    p.push({shape:gem,bone:i,at:[0,.095,0],size:[.324,.246,.652],color:gold,glow:.26});
  }
  p.push({shape:box,bone:26,size:[1.695,.121,3.21],color:cream});
  p.push({shape:box,bone:26,size:[1.72,.049,2.61],at:[0,.07,0],color:ink});
  for(const f of [-1,1]){
    p.push({shape:box,bone:26,size:[1.71,.047,.104],at:[0,.067,1.454*f],color:red});
    p.push({shape:gem,bone:26,size:[.157,.039,.09],at:[0,.11,f*.983],color:cream});
  }
  const ring=new TorusGeometry(1,.084,4,low?14:24);
  for(let i=18;i<26;i++)p.push({shape:ring,bone:i,turn:[-Math.PI/2,0,0],color:i===19?red:gold,glow:.54});
  p.push({shape:box,bone:27,at:[.39,0,0],size:[.83,.062,.742],color:teal});
  p.push({shape:box,bone:27,at:[.765,.04,0],size:[.11,.084,.744],color:red});
  p.push({shape:gem,bone:27,at:[.62,.07,0],size:[.135,.059,.145],color:cream,glow:.35});
  // Deep blue dishes separate the white rice from the pale paddy terraces.
  for(let i=28;i<33;i++){
    p.push({shape:new CylinderGeometry(.732,.571,.088,low?10:18),bone:i,color:ink});
    p.push({shape:gem,bone:i,color:teal,at:[.497,.076,.24],size:[.378,.053,.205],turn:[0,-.45,0]});
  }
  const mat=new Mesh(piecesOf(p),rig.material),stretch=new Vector3();
  mat.frustumCulled=false;
  mesh.add(mat,rice.mesh);
  function fold(x:number,z:number,half:number,f:number,amount:number){
    // Outer reeds lift before the middle. The seam closes over the rice.
    const span=Math.max(.25,(half-.83)/8),left=f<0;
    let a=x+.83*f,h=.096;
    for(let i=0;i<8;i++){
      const t=Math.min(1,Math.max(0,amount*1.24-.24*(7-i)/7));
      const angle=t*(1.14+1.85*(i/7)**1.54),dx=f*span*Math.cos(angle),dy=span*Math.sin(angle);
      bone[(left?0:8)+i].makeRotationZ(f*angle).scale(stretch.set(span*.988,1,1)).setPosition(a+dx/2,h+dy/2,z);
      a+=dx;h+=dy;
    }
    bone[left?16:17].makeTranslation(a,h+.047,z);
  }
  function show(s:GameState,time:number){
    const b=s.boss;
    for(const m of bone)m.makeScale(0,0,0).setPosition(0,-40,0);
    const boss=b?.id==="grain"&&!!b.parts;
    const parts=(boss?b.parts:s.idea?.parts)??[];
    mesh.visible=parts.length>0&&(!boss||!["dizzy","carried","flying","jailed"].includes(b.act));
    if(!mesh.visible)return;
    const bits=parts.filter(t=>t.id==="rice"&&t.act!=="off"&&t.act!=="taken");
    rice.mesh.visible=bits.length>0;rice.mesh.count=Math.min(10,bits.length);
    rice.show(bits,(grain,m,i)=>{
      const flat=grain.act==="spread",k=flat?1.49:.897+.042*Math.cos(time*5+i);
      if(i<5&&grain.act!=="fall")bone[28+i].makeTranslation(grain.pos[0],.057,grain.pos[2]);
      m.makeRotationZ(grain.act==="fall"?grain.t*9:0).scale(stretch.set(k,flat?.16:k,k)).setPosition(0,.114,0);
    });
    const bed=parts.find(t=>t.id==="mat");
    if(boss&&bed){
      const [x,,z]=bed.pos;
      bone[26].makeTranslation(x,.086,z);
      fold(x,z,b.x.half||3.34,-1,b.x.left||0);
      fold(x,z,b.x.half||3.34,1,b.x.right||0);
    }
    if(boss&&b.x.loose&&bed){
      const dir=Math.sign(b.x.loose);
      bone[27].makeRotationZ(dir>0?.41+.16*Math.sin(time*8):Math.PI-.41-.16*Math.sin(time*8))
        .setPosition(bed.pos[0]+dir*.982,.207,bed.pos[2]+1.46);
    }
    let j=18;
    for(const t of parts)if(t.act!=="off"&&t.act!=="folded"&&t.act!=="used"&&j<26&&["guide","pad"].includes(t.id)){
      const k=t.id==="pad"?1.16:.87+.11*Math.sin(5.2*time);
      bone[j++].makeScale(k,k,k).setPosition(t.pos[0],Math.max(.119,t.pos[1]+.07),t.pos[2]);
    }
  }
  return {mesh,show,dispose(){rice.dispose();rig.material.dispose();mat.geometry.dispose();mesh.clear();}};
}

