/** Painted pasture rails and a sliding sheep gate. The rails follow the opening in the rules. */
import { BoxGeometry, CylinderGeometry, Group, Mesh, OctahedronGeometry, TorusGeometry } from "three";
import type { GameState } from "../../../contract.ts";
import { jointed, matte, piecesOf, type Piece } from "../../bricks/pieces.ts";
import { sheep } from "../../bosses/cockle/model.ts";
import { createMany } from "../../bricks/many.ts";

const red="#be3024",gold="#ffbf28",cream="#ffebbb",pine="#375542",cedar="#864731",blue="#187384";
export function createPads(low:boolean){
  const mesh=new Group(),rig=jointed(18,{rim:.34,gloss:.18});
  const m=rig.bones,p:Piece[]=[],box=new BoxGeometry(),gem=new OctahedronGeometry(),disc=new CylinderGeometry(1,1,1,14);
  const add=(bone:number,x:number,y:number,z:number,w:number,h:number,d:number,color:string,shape:Piece["shape"]=box,angle=0,glow=0)=>
    p.push({bone,shape,color,at:[x,y,z],size:[w,h,d],turn:[0,0,angle],glow});
  function post(n:number,x:number,z:number,c:string){
    add(n,x,.697,z,.352,1.398,.359,c);
    add(n,x,1.361,z,.408,.188,.412,cream);
    add(n,x,1.514,z,.321,.321,.311,gold,gem);
    add(n,x,.44,z+.181,.069,.069,.039,cedar,gem);
  }
  // Back panel and sides. The seven cream uprights read against the grass.
  add(0,0,.014,0,7.949,.05,5.089,pine);
  add(0,0,.044,0,7.464,.029,4.716,"#aec65c");
  for(const y of [.452,1.063]){
    add(0,0,y,-2.312,7.882,.28,.122,cream);
    for(const f of [-1,1])add(0,f*3.95,y,.181,.118,.28,4.991,cream);
  }
  for(let i=-2;i<=2;i++)post(0,i*1.975,-2.312,red);
  for(const f of [-1,1]){
    post(0,f*3.95,.118,red);
    post(0,f*3.95,2.68,red);
    const n=f<0?1:2;
    add(n,0,.607,0,1,.897,.184,blue);
    add(n,0,.653,.102,1,.222,.066,cream);
    post(n+2,0,0,gold);
  }
  // Straw at the mouth highlights the opening even when the rails are in motion.
  add(5,0,.029,0,1,.032,1.174,"#d99b36");
  for(const f of [-1,1])p.push({bone:6,shape:box,color:cream,size:[.935,.066,.21],
    at:[f*.364,.18,0],turn:[0,-f*.611,0],glow:.31});
  add(7,0,.124,0,.862,.171,.862,cedar,disc);
  add(7,0,.242,0,.712,.142,.712,gold,disc);
  add(8,0,.535,0,.134,.997,.178,cedar);
  add(8,0,1.042,0,.341,.366,.343,red,gem);
  // Little lacquered hearts over sheep that have settled into the pen.
  for(let n=9;n<14;n++){
    for(const f of [-1,1])add(n,.114*f,.05,0,.236,.414,.116,red,box,-f*.616,.073);
    add(n,-.101,.127,.072,.072,.075,.027,cream,gem);
  }
  const ring=(bone:number,r:number,width:number,c:string)=>p.push({bone,shape:new TorusGeometry(r,width,4,24),
    at:[0,.086,0],turn:[-Math.PI/2,0,0],color:c,glow:.291});
  ring(14,.867,.075,gold);
  ring(15,1,.068,cream);
  ring(16,1,.046,gold);
  for(const f of [-1,1])add(17,f*.141,.129,0,.242,.477,.142,red,box,f*.732);
  const flock=createMany(sheep(!low).rotateY(Math.PI),matte({gloss:.185}),5),rails=new Mesh(piecesOf(p),rig.material);
  rails.frustumCulled=false;mesh.add(rails,flock.mesh);
  function show(state:GameState,time:number){
    const b=state.boss,parts=b?b.parts:state.idea?.parts;
    mesh.visible=!!parts?.length&&(!b||["enter","herd","strut","crow"].includes(b.act));
    if(!mesh.visible||!parts)return;
    for(const bone of m)bone.makeScale(0,0,0);
    rails.visible=!!b;
    flock.mesh.count=b?b.x.need:Math.min(parts.length,5);
    flock.show(parts,(q,mat,i)=>{
      if(q.act==="off"||q.act==="spent"||i>=flock.mesh.count)return false;
      const step=time*13+i*2.31;
      const running=q.act==="trot"||q.act==="stubborn";
      const hop=running?.188*Math.abs(Math.sin(step)):0;
      mat.makeRotationZ(running?.116*Math.sin(step):.036*Math.sin(2*time+i));
      mat.elements[13]=hop+.085;
      const [x,y,z]=q.pos;
      if(q.act==="penned"||q.act==="settle"){
        m[9+i].makeRotationX(-.513).setPosition(x,y+1.47+.069*Math.sin(5*time+i),z);
      }else if(b&&i===b.x.wayward){
        const k=.91+.117*Math.sin(5*time);
        m[14].makeScale(k,1,k).setPosition(x,y+.062,z);
        m[17].makeTranslation(x,y+1.397+hop,z);
      }
    });
    if(!b||parts.length<10)return;
    const pen=parts[5],gate=parts[6],lever=parts[7],call=parts[9];
    m[0].makeTranslation(...pen.pos);
    const width=b.x.gateW,center=b.x.gateX,z=gate.pos[2];
    for(const f of [-1,1]){
      const n=f<0?1:2,edge=center+f*width*.5;
      m[n].makeScale(Math.max(.01,3.95-f*edge),1,1).setPosition(.5*(edge+3.95*f),0,z);
      m[n+2].makeTranslation(edge,0,z);
    }
    m[5].makeScale(width,1,1).setPosition(center,.064,z);
    m[6].makeTranslation(center,0,z+.232+.154*Math.sin(time*5));
    if(lever.act!=="off"){
      m[7].makeTranslation(...lever.pos);
      m[8].makeRotationZ(lever.act==="held"?-.71:.55).setPosition(lever.pos[0],.319,lever.pos[2]);
    }
    if(call.act==="ring"){
      for(const i of [0,1]){
        const k=(call.t/Math.max(.1,call.dur)+.5*i)%1;
        m[15+i].makeScale(k*5,1,k*5).setPosition(call.pos[0],.086,call.pos[2]);
      }
    }
  }
  return {mesh,show,dispose(){flock.dispose();rails.geometry.dispose();rig.material.dispose();mesh.clear();}};
}
