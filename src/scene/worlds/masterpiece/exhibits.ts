/** Gallery bays, benches and sculpted inkstones around the floor. */
import { BoxGeometry, CylinderGeometry, LatheGeometry, TorusGeometry, Vector2 } from "three";
import type { V3, WorldSpec } from "../../../contract.ts";
import { cast, moulding, profile, type Ink } from "../../bosses/emptyframe/moulding.ts";
import type { Piece } from "../../bricks/pieces.ts";
import { fixtures } from "../arena.ts";

const BASE="#55505a",STONE="#69636a",SHADE="#4c4a54",WALL="#696c71",ECRU="#9d9280",LINEN="#e3d9bf";
const GESSO:Ink=["#57525a","#9c9487","#ded2b8"];
const {PI}=Math;

export function exhibits(spec:WorldSpec,low:boolean){
  const p:Piece[]=[],box=new BoxGeometry(1,1,1),cylinder=new CylinderGeometry(1,1,1,low?12:18);
  const foot=new LatheGeometry([[0,.05],[.870,.051],[.935,.20],[1,.269],[.979,.342],[.816,.443],
    [.776,1.05],[.908,1.239],[.992,1.309],[.966,1.417],[.848,1.462],[0,1.461]].map(([x,y])=>new Vector2(x,y)),low?12:21);
  const rim=new TorusGeometry(1,.018,4,low?18:30);
  const slope=cast(profile([[-1,-.21],[-.62,.09],[-.33,.31],[-.011,.04],[.22,.32],[.53,.043],[.83,.14],
    [1,-.121],[1,-.455],[-1,-.455]]),.008,!low,0);
  for(const [bone,s] of spec.solids.entries()){
    const part=(shape:Piece["shape"],at:V3,size:Piece["size"],color:string,turn?:V3,glow=0)=>
      p.push({shape,at,size,color,turn,glow,bone});
    if(s.shape.kind==="round"){
      const r=s.shape.r;
      part(foot,[0,0,0],[r,1,r],STONE);
      part(cylinder,[0,1.434,0],[r*.83,.041,r*.83],SHADE);
      for(const [i,k] of [.685,.791].entries())part(rim,[0,1.461+i*.010,0],[k*r,k*r,1],ECRU,[-PI/2,0,0]);
      for(const [x,z] of [[-.23,.41],[.21,.20],[.32,-.30],[-.36,-.24]]){
        part(cylinder,[x,1.466,z],[.132,.015,.103],x>0?LINEN:ECRU,[0,.912*x,0]);
      }
    }else if(s.look==="wall"){
      part(box,[0,2.06,-.049],[3.42,4.12,.654],WALL);
      part(box,[0,.313,.010],[3.60,.580,.889],SHADE);
      part(box,[0,1.069,.290],[3.42,.078,.155],ECRU);
      part(box,[0,4.206,-.022],[3.55,.196,.829],STONE);
      for(const x of [-1.641,1.641])part(box,[x,2.471,.253],[.096,3.143,.153],BASE);
      p.push(...moulding([0,2.654,.283],2.51,1.77,.151,!low,GESSO,bone));
      part(box,[0,2.655,.333],[2.252,1.465,.082],"#7c777d");
      part(slope,[0,2.438,.379],1.076,"#5e5c63");
      part(slope,[-.013,2.357,.394],[1.056,.570,1],"#54525a",[0,0,.018]);
      part(cylinder,[.518,2.945,.383],[.131,.021,.131],LINEN,[PI/2,0,0],.06);
      part(box,[0,1.478,.288],[.416,.124,.070],ECRU);
      part(box,[0,3.770,.398],[.824,.148,.374],BASE);
      part(box,[0,3.698,.414],[.698,.037,.313],LINEN,undefined,.41);
    }else{
      const {w,d}=s.shape;
      for(const x of [-1,1])for(const z of [-1,1]){
        part(box,[x*w*.335,.395,z*d*.283],[.298,.763,.297],SHADE);
        part(box,[x*w*.335,.114,z*d*.283],[.383,.190,.403],STONE);
      }
      part(box,[0,.724,0],[w*.931,.461,d*.867],BASE);
      part(box,[0,1.002,0],[w,.223,d*.946],ECRU);
      part(box,[0,1.149,-d*.337],[w*.912,.196,d*.277],STONE);
      part(box,[0,1.745,-d*.381],[w*.881,1.122,d*.199],BASE,[.09,0,0]);
      part(box,[0,2.332,-d*.438],[w*.919,.142,d*.207],ECRU,[.09,0,0]);
      for(const x of [-.610,0,.610])part(box,[x,1.748,-d*.272],[.059,.894,.052],STONE,[.09,0,0]);
    }
  }
  return fixtures(spec,p,.45,.21);
}
