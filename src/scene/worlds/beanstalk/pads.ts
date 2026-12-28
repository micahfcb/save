/** A second boot across the page, with real laces threaded between the eyelets. */
import { CylinderGeometry, Group, Matrix4, Mesh, Quaternion, TorusGeometry, Vector3 } from "three";
import type { GameState } from "../../../contract.ts";
import { boot } from "../../bosses/giantfoot/model.ts";
import { createMany } from "../../bricks/many.ts";
import { matte, piecesOf } from "../../bricks/pieces.ts";

export function createPads(low:boolean){
  const mesh=new Group();
  const twin=new Mesh(boot(!low,true),matte({rim:.34,gloss:.19}));
  twin.matrixAutoUpdate=false; twin.frustumCulled=false;
  const up=new Vector3(0,1,0),a=new Vector3(),c=new Vector3(),delta=new Vector3();
  const q=new Quaternion(),size=new Vector3(),mat=new Matrix4();
  const cord=createMany(piecesOf([{shape:new CylinderGeometry(.074,.074,1,low?5:9),color:"#a72238",glow:.18}]),matte(),48);
  const ring=createMany(piecesOf([
    {shape:new TorusGeometry(.83,.081,5,low?13:22),color:"#135c85",turn:[-Math.PI/2,0,0]},
    {shape:new TorusGeometry(.61,.046,4,low?12:20),color:"#f5c241",turn:[-Math.PI/2,0,0],glow:.43},
  ]),matte(),8);
  const knot=createMany(piecesOf([
    {shape:new CylinderGeometry(.123,.123,.45,8),color:"#efa626",glow:.42},
    {shape:new TorusGeometry(.245,.068,6,13),at:[0,.394,0],color:"#982136"},
  ]),matte(),3);
  mesh.add(twin,cord.mesh,ring.mesh,knot.mesh);
  function show(s:GameState,time:number,base:Matrix4){
    const b=s.boss,live=b?.id==="giantfoot";
    const parts=(live?b.parts:s.idea?.parts)??[];
    const joined=live&&["dizzy","carried","flying","jailed"].includes(b.act);
    mesh.visible=live||parts.length>0;
    if(!mesh.visible)return;
    const foot=parts.find(p=>p.id==="boot"&&p.act!=="off");
    twin.visible=live;
    if(live){
      if(joined||!foot)twin.matrix.copy(base).multiply(mat.makeTranslation(1.16,0,0));
      else twin.matrix.makeRotationY(Math.PI-foot.heading).scale(size.setScalar(b.size)).setPosition(...foot.pos);
      twin.matrixWorldNeedsUpdate=true;
    }
    const pads=parts.filter(p=>(p.id==="pad"||p.id==="guide")&&p.act!=="off");
    ring.mesh.count=joined?0:Math.min(pads.length,8);
    ring.show(pads,(p,m)=>m.makeScale(1,1,1).setPosition(0,.09,0));
    const ends=parts.filter(p=>p.id==="lace"&&p.act!=="off");
    knot.mesh.count=joined?0:Math.min(ends.length,3);
    knot.show(ends,(p,m)=>m.makeRotationZ(.18*Math.sin(time*6)));
    const path=parts.filter(p=>(p.id==="thread"||p.id==="lace")&&p.act!=="off");
    let n=0;
    if(!joined) for(let i=1;i<path.length;i++){
      const end=path[i],start=path[i-1]; if(end.act==="start")continue;
      a.fromArray(start.pos);
      // Each interval sags slightly. A pulled thread straightens out.
      for(let j=1;j<=4&&n<48;j++){
        const f=j/4;
        c.fromArray(start.pos).lerp(delta.fromArray(end.pos),f);
        c.y=Math.max(.085,c.y-Math.sin(Math.PI*f)*(end.act==="tight"?.022:.18));
        delta.subVectors(c,a);
        const length=delta.length();
        if(length>.002){
          mat.compose(a.lerp(c,.5),q.setFromUnitVectors(up,delta.normalize()),size.set(1,length+.035,1));
          cord.mesh.setMatrixAt(n++,mat);
        }
        a.copy(c);
      }
    }
    cord.mesh.count=n;cord.mesh.instanceMatrix.needsUpdate=true;
  }
  return {mesh,show,dispose(){twin.geometry.dispose();twin.material.dispose();cord.dispose();ring.dispose();knot.dispose();mesh.clear();}};
}
