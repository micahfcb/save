/** Light each lantern and pin the hand-folded stars to a sliding door. */
import { BoxGeometry, CylinderGeometry, Group, Matrix4, Mesh, Quaternion, OctahedronGeometry, TorusGeometry, Vector3 } from "three";
import type { GameState } from "../../../contract.ts";
import { star } from "../../bosses/shuriken/model.ts";
import { jointed, matte, piecesOf, type Piece } from "../../bricks/pieces.ts";
import { createMany } from "../../bricks/many.ts";

const ink="#251f3f",wax="#ffe7bc",red="#c73825",gold="#f7aa38",plum="#67436b",jade="#5396a1";
export function createPads(low:boolean){
  const mesh=new Group(),rig=jointed(27,{rim:.24,gloss:.18}),m=rig.bones;
  const p:Piece[]=[],box=new BoxGeometry(),gem=new OctahedronGeometry();
  const drum=new CylinderGeometry(.36,.36,.61,low?7:12);
  const hoop=new TorusGeometry(1,.064,4,low?14:24);
  const add=(bone:number,x:number,y:number,z:number,w:number,h:number,d:number,color:string,glow=0,rot=0)=>
    p.push({bone,shape:box,at:[x,y,z],size:[w,h,d],color,glow,turn:[0,0,rot]});
  for(let i=0;i<3;i++){
    // The paper panel is centred on the pin hole.
    add(i,0,0,0,2.95,3.25,.139,ink);
    add(i,0,0,.081,2.72,3.014,.052,wax,.225);
    for(const f of [-1,1]){
      add(i,f*.921,0,.13,.066,3.05,.083,plum);
      add(i,0,f*1.161,.13,2.744,.079,.076,plum);
      add(i,0,f*1.634,0,3.12,.091,.192,red);
    }
    p.push({shape:hoop,bone:i,at:[0,0,.18],size:.82,color:red});
    for(let j=0;j<4;j++){
      const a=j*Math.PI*.5;
      p.push({bone:i,shape:gem,at:[.635*Math.sin(a),.635*Math.cos(a),.17],size:[.114,.114,.06],color:ink});
    }
    // A pleated paper lantern hangs over each door. Light is tied to the pin.
    for(const n of [3+i,6+i]){
      const lit=n>=6;
      p.push({shape:drum,bone:n,color:lit?gold:plum,glow:lit?.84:.04});
      for(const f of [-1,1]){
        add(n,0,.326*f,0,.531,.082,.522,ink);
        p.push({shape:hoop,bone:n,turn:[Math.PI/2,0,0],size:.364,at:[0,.19*f,0],color:lit?red:ink});
      }
      add(n,0,-.467,0,.078,.25,.077,red);
    }
  }
  // Two hinged screens. The inset arrow shows which face catches the star.
  for(const i of [9,10]){
    add(i,0,.626,0,2.41,1.231,.19,ink);
    add(i,0,.687,0,2.21,1.016,.222,jade);
    for(let j=-2;j<=2;j++)add(i,j*.478,.65,0,.075,1.3,.25,ink);
    add(i,0,1.31,0,2.56,.132,.316,gold,.48);
    for(const f of [-1,1]){
      add(i,1.183*f,.76,0,.166,1.52,.25,red);
      p.push({shape:gem,bone:i,at:[1.183*f,1.538,0],size:.142,color:wax,glow:.55});
    }
  }
  for(let j=11;j<18;j++){
    p.push({shape:hoop,bone:j,turn:[-Math.PI/2,0,0],color:j===11?gold:wax,glow:.62});
    for(const f of [-1,1])add(j,.164*f,.045,0,.177,.074,.567,red,.22,.03);
  }
  for(let j=18;j<23;j++)add(j,0,0,0,1,.04,.055,gold,.78);
  // A short trail follows the physical rebound as each screen turns.
  for(let i=23;i<26;i++)for(let j=0;j<9;j++)
    add(i,.11*j+.05,0,0,.058,.057,.115,wax,.62);
  p.push({shape:hoop,bone:26,color:gold,glow:.75});
  const board=new Mesh(piecesOf(p),rig.material),scale=new Vector3();
  board.frustumCulled=false;
  const spin=new Matrix4(),axis=new Vector3(1,0,0),dir=new Vector3(),rotation=new Quaternion();
  const stars=createMany(star(!low),matte({gloss:.19,rim:.3}),8);
  mesh.add(board,stars.mesh);
  function show(s:GameState,time:number){
    const b=s.boss,boss=b?.id==="shuriken"&&!!b.parts;
    const parts=(boss?b.parts:s.idea?.parts)??[];
    mesh.visible=parts.length>0&&(!boss||!["dizzy","carried","flying","jailed"].includes(b.act));
    if(!mesh.visible)return;
    for(const a of m)a.makeScale(0,0,0).setPosition(0,-40,0);
    const pins=parts.filter(t=>t.id==="door");
    pins.slice(0,3).forEach((p,i)=>{
      if(p.act==="off")return;
      const [x,y,z]=p.pos;
      m[i].makeTranslation(x,y,z);
      m[i+(p.act==="pinned"?6:3)].makeRotationZ(.088*Math.sin(3*time+i)).setPosition(x,y+2.16,z);
    });
    // Two threads connect the pins. When the last star lands, close the
    // constellation through the lantern above the centre paper screen.
    const lit=pins.filter(p=>p.act==="pinned");
    function thread(i:number,a:number[],c:number[],raise=0){
      dir.set(c[0]-a[0],c[1]-a[1]+raise,c[2]-a[2]);
      const len=dir.length();if(len<.01)return;
      m[i].makeRotationFromQuaternion(rotation.setFromUnitVectors(axis,dir.normalize()))
        .scale(scale.set(len,1,1))
        .setPosition((a[0]+c[0])/2,(a[1]+c[1]+raise)/2,(a[2]+c[2])/2+.34);
    }
    lit.sort((a,c)=>a.pos[0]-c.pos[0]);
    for(let j=1;j<lit.length;j++)thread(17+j,lit[j-1].pos,lit[j].pos);
    if(lit.length===3){
      for(let j=0;j<3;j++)thread(20+j,lit[j].pos,lit[1].pos,2.16);
    }
    let screen=9,spot=11;
    for(const p of parts){
      if(p.act==="off")continue;
      const [x,y,z]=p.pos;
      if(p.id==="screen"&&screen<11)m[screen++].makeRotationY(-p.heading).setPosition(x,y,z);
      if((p.id==="guide"||p.id==="pad")&&spot<18){
        const r=.91+.09*Math.sin(6*time);
        m[spot++].makeScale(r,r,r).setPosition(x,y+.08,z);
      }
    }
    if(boss&&parts[9]?.act==="ready"){
      let x=parts[9].pos[0],z=parts[9].pos[2],next=parts[3];
      let h=Math.atan2(next.pos[2]-z,next.pos[0]-x);
      for(let j=0;j<=b.x.need;j++){
        const last=j===b.x.need;
        if(!last)next=parts[3+j];
        const d=last?(pins[b.stage-1].pos[2]-z)/Math.sin(h):Math.hypot(next.pos[0]-x,next.pos[2]-z);
        const length=Math.min(12,Math.max(.1,d));
        m[23+j].makeRotationY(-h).scale(scale.set(length,1,1)).setPosition(x,.125,z);
        if(last)break;
        x=next.pos[0];z=next.pos[2];h=2*next.heading-h;
        if(next.act!=="aligned"){
          m[24+j].makeRotationY(-h).scale(scale.set(3.44,1,1)).setPosition(x,.125,z);
          break;
        }
      }
      if(b.x.clearShot)m[26].makeScale(.91,.91,.91).setPosition(b.x.doorX,1.65,pins[b.stage-1].pos[2]+.27);
    }
    const live=parts.filter(p=>p.id==="star"&&p.act!=="off");
    stars.mesh.visible=live.length>0; stars.mesh.count=Math.min(live.length,8);
    stars.show(live,(p,a)=>{
      if(p.act==="pinned")a.makeRotationZ(.19).scale(scale.setScalar(.903)).setPosition(0,0,.375);
      else a.makeRotationY(p.heading).multiply(spin.makeRotationZ(time*9)).scale(scale.setScalar(.719));
    });
  }
  return {mesh,show,dispose(){stars.dispose();board.geometry.dispose();rig.material.dispose();mesh.clear();}};
}

