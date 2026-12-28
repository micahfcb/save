/** Pin children roll gently onto velvet beds. The dashed line shows the first bank. */
import { BoxGeometry, CylinderGeometry, Group, Matrix4, Mesh, TorusGeometry, Vector3 } from "three";
import type { GameState } from "../../../contract.ts";
import { ball, child } from "../../bosses/tenpin/model.ts";
import { jointed, matte, piecesOf, type Piece } from "../../bricks/pieces.ts";
import { createMany } from "../../bricks/many.ts";

export function createPads(low:boolean){
  const mesh=new Group(),rig=jointed(15,{gloss:.56,rim:.36}),m=rig.bones;
  const box=new BoxGeometry(),base=new CylinderGeometry(.812,.791,.157,low?10:17);
  const hoop=new TorusGeometry(.73,.066,low?3:5,low?10:22),p:Piece[]=[];
  for(let i=0;i<9;i++){
    p.push({bone:i,shape:base,at:[0,.098,0],color:"#421f64"},
      {bone:i,shape:hoop,turn:[Math.PI/2,0,0],at:[0,.18,0],color:i%2?"#ff6187":"#63d6ed",glow:.53});
  }
  const perNest=hoop.index!.count+base.index!.count;
  for(let i=9;i<12;i++){
    p.push({bone:i,shape:box,at:[0,.327,0],size:[.46,.61,4],color:"#65215e"},
      {bone:i,shape:box,at:[0,.659,0],size:[.39,.073,4.06],color:"#ef548d",glow:.71});
    for(let j=-2;j<=2;j++)
      p.push({bone:i,shape:box,at:[0,.31,j*.77],size:[.473,.41,.117],color:"#6cf8b6",glow:.58});
  }
  for(let i=12;i<14;i++)for(let j=0;j<10;j++){
    p.push({bone:i,shape:box,at:[0,.153,j*.1+.046],size:[.095,.067,.051],color:"#ffe080",glow:.82});
  }
  p.push({bone:14,shape:hoop,turn:[Math.PI/2,0,0],color:"#eafe79",glow:.62});
  const deck=new Mesh(piecesOf(p),rig.material);
  deck.frustumCulled=false;
  const balls=createMany(ball(!low),matte({gloss:.65,rim:.3}),3);
  const material=matte({gloss:.52,rim:.38});
  const pins=Array.from({length:9},(_,i)=>{
    const toy=new Mesh(child(!low,i),material);
    toy.matrixAutoUpdate=false; toy.frustumCulled=false;
    return toy;
  });
  const spin=new Matrix4(),size=new Vector3();
  mesh.add(deck,balls.mesh,...pins);
  function show(s:GameState,time:number){
    const b=s.boss,live=b?.id==="tenpin";
    const parts=(live?b.parts:s.idea?.parts)??[];
    mesh.visible=parts.length>0;
    if(!mesh.visible)return;
    for(const a of m)a.makeScale(0,0,0).setPosition(0,-40,0);
    for(const pin of pins)pin.visible=false;
    let i=0,n=0,bumper=9,j=12;
    const track=parts.filter(p=>p.id==="aim"&&p.act!=="off");
    for(const p of parts){
      if(p.act==="off")continue;
      const [x,y,z]=p.pos;
      if(p.id==="nest"&&n<9)m[n++].makeTranslation(x,y,z);
      if(p.id==="bumper"&&bumper<12)m[bumper++].makeRotationY(-p.heading).setPosition(x,y,z);
      if(p.id==="guide")m[14].makeScale(1.29,1,1.29).setPosition(x,y+.124,z);
      if(p.id==="pin"&&i<9){
        const pin=pins[i++];
        pin.visible=true;
        const fall=p.act==="down"?1:p.act==="fall"?Math.min(1,p.t/Math.max(.1,p.dur)):0;
        pin.matrix.makeRotationY(Math.PI-p.heading)
          .multiply(spin.makeRotationX(fall*1.53+.042*Math.sin(time*4+i)))
          .setPosition(x,y+.24*fall,z);
        pin.matrixWorldNeedsUpdate=true;
      }
    }
    for(let k=1;k<track.length&&j<14;k++){
      const [x,y,z]=track[k-1].pos,dx=track[k].pos[0]-x,dz=track[k].pos[2]-z;
      m[j++].makeRotationY(Math.atan2(dx,dz)).scale(size.set(1,1,Math.hypot(dx,dz))).setPosition(x,y,z);
    }
    deck.geometry.setDrawRange(0,live||m[14].elements[13]>-20?Infinity:n*perNest);
    const rolling=parts.filter(p=>p.id==="ball"&&p.act!=="off");
    balls.mesh.count=Math.min(rolling.length,3);
    balls.show(rolling,(p,a)=>a.makeRotationX(p.act==="roll"?-p.t*18:-.26));
  }
  return {mesh,show,dispose(){
    for(const pin of pins)pin.geometry.dispose();
    material.dispose();balls.dispose();rig.material.dispose();deck.geometry.dispose();mesh.clear();
  }};
}
