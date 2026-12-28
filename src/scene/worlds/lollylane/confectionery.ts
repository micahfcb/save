/** Cut sugar windows and spun-candy seats around the outside of the dance floor. */
import { BoxGeometry, BufferGeometry, CatmullRomCurve3, CylinderGeometry, ExtrudeGeometry, Float32BufferAttribute, OctahedronGeometry, Shape, SphereGeometry, TorusGeometry, TubeGeometry, Vector3 } from "three";
import type { WorldSpec } from "../../../contract.ts";
import type { Piece } from "../../bricks/pieces.ts";
import { fixtures } from "../arena.ts";

type Point=readonly [number,number,number];
const PLUM="#6d3855",CHERRY="#9f4261",RED="#bd5271",ROSE="#db8790",PEACH="#e1a283",CREAM="#f0c9a3";
const INK="#533148",RUBY="#a33a59",AMBER="#d19169",MINT="#91a998";
const {sin,cos,PI}=Math;
const TAU=PI*2;
const wire=(p:Point[],r:number,n:number,s:number)=>new TubeGeometry(new CatmullRomCurve3(p.map(v=>new Vector3(...v))),n,r,s);

function backboard(low:boolean){
  const s=new Shape();
  s.moveTo(-1.67,.022);s.lineTo(1.618,.024);s.lineTo(1.723,.224);s.lineTo(1.665,3.018);
  s.lineTo(1.409,3.527);s.lineTo(.843,3.760);s.lineTo(-.738,3.758);s.lineTo(-1.427,3.451);
  s.lineTo(-1.697,2.867);s.lineTo(-1.729,.210);s.closePath();
  return new ExtrudeGeometry(s,{depth:.547,bevelEnabled:true,bevelSize:.055,bevelThickness:.052,bevelSegments:low?1:2,curveSegments:1});
}

// Keep each facet flat so the highlights change at the cut edges.
function cutSugar():BufferGeometry{
  const g=new BufferGeometry();
  const points=[
    -.312,-.50,.00,.313,-.50,.00,.446,-.064,.00,.295,.334,.00,-.065,.50,.00,-.412,.199,.00,
    -.088,.063,.24,.185,-.159,.075,-.092,.030,-.101,
  ];
  g.setAttribute("position",new Float32BufferAttribute(points,3));
  g.setIndex([0,1,7,1,2,7,2,3,7,3,4,6,3,6,7,4,5,6,5,0,6,0,7,6,0,8,1,1,8,2,2,8,3,3,8,4,4,8,5,5,8,0]);
  const flat=g.toNonIndexed();
  flat.computeVertexNormals();
  return flat;
}

export function confectionery(spec:WorldSpec,low:boolean){
  const p:Piece[]=[];
  const board=backboard(low),sugar=cutSugar();
  const box=new BoxGeometry(1,1,1),chip=new OctahedronGeometry(1,0);
  const round=new CylinderGeometry(1,1,1,low?12:22);
  const rim=new TorusGeometry(1,.025,low?5:6,low?14:23);
  const drop=new SphereGeometry(1,low?9:14,low?6:9);
  for(const [bone,s] of spec.solids.entries()){
    const add=(shape:Piece["shape"],at:Point,size:Piece["size"],color:string,turn?:Point,glow?:number)=>
      p.push({shape,at,size,color,turn,bone,glow});
    const line=(q:Point[],r:number,color:string,n=17,glow=.03)=>{
      add(wire(q,r,low?Math.ceil(n*.64):n,5),[0,0,0],1,color,undefined,glow);
    };
    if(s.shape.kind==="round"){
      const r=s.shape.r,h=s.h;
      add(round,[0,.214,0],[r,.411,r],INK);
      add(round,[0,.470,0],[r*.969,.148,r*.969],CREAM);
      add(round,[0,.806,0],[r*.908,.556,r*.908],bone%2?CHERRY:RED);
      add(round,[0,h-.129,0],[r,.243,r],ROSE);
      add(rim,[0,h-.018,0],r*.885,CREAM,[-PI/2,0,0],.15);
      add(round,[0,h-.023,0],[r*.782,.037,r*.782],bone%2?AMBER:ROSE);
      for(let j=0;j<(low?8:13);j++){
        const a=TAU*j/(low?8:13),x=r*.913*sin(a),z=r*.913*cos(a);
        add(box,[x,.804,z],[.073,.389,.039],j%2?ROSE:CREAM,[0,a,-.22]);
      }
    }else if(s.look==="wall"){
      add(board,[0,.289,-.345],1,bone%2?PLUM:INK);
      add(box,[0,.198,.01],[3.57,.373,.860],INK);
      add(box,[0,.425,.024],[3.51,.144,.844],ROSE);
      line([[-1.493,.637,.255],[-1.561,2.90,.224],[-1.293,3.59,.231],[-.668,3.84,.219],
        [.829,3.83,.224],[1.439,3.52,.230],[1.527,2.89,.237],[1.503,.658,.257]],.030,CREAM,28);
      if(bone%3!==1){
        for(const [x,y,z,w,h,tilt] of [[-.896,2.118,.245,.935,2.59,.124],[.053,2.343,.237,1.350,2.78,-.107],[.961,2.110,.245,.959,2.44,-.121]]){
          add(sugar,[x,y,z],[w,h,.637],x<-.5?CHERRY:x>.5?AMBER:ROSE,[.033,.043,tilt],.05);
          line([[x-w*.22,y-h*.33,z+.036],[x-w*.09,y-.070,z+.157],[x-w*.13,y+h*.355,z+.066]],.015,x>.5?CREAM:PEACH,12,.11);
        }
      }else{
        const gems=new TorusGeometry(.90,.048,low?5:7,low?18:30);
        add(gems,[.033,2.488,.291],1,PEACH,undefined,.11);
        add(round,[.033,2.480,.265],[.798,.085,.796],CHERRY,[PI/2,0,0]);
        add(sugar,[.041,2.485,.353],[1.26,1.50,.643],ROSE,[.045,-.092,.43],.15);
        for(const s of [-1,1]){
          line([[s*1.14,1.177,.264],[s*.46,1.195,.294],[s*.30,1.573,.307]],.033,s>0?AMBER:PEACH,13,.08);
        }
      }
      for(const [x,y] of [[-1.282,.798],[-1.265,3.474],[1.294,.799],[1.271,3.492]])
        add(chip,[x,y,.290],[.071,.071,.033],CREAM,[0,0,.22],.06);
    }else{
      const {w,d}=s.shape;
      add(box,[0,.237,0],[w,.450,d],INK);
      add(box,[0,.719,-.009],[w*.943,.508,d*.874],PLUM);
      add(box,[0,.968,-.071],[w*.917,.155,d*.913],CREAM);
      for(const [j,[x,y,z,w,h]] of [[-.884,1.327,.151,.381,.586],[-.505,1.351,-.182,.420,.669],[0,1.455,.008,.429,.908],
        [.497,1.33,-.06,.405,.671],[.92,1.27,.04,.397,.534]].entries()){
        add(sugar,[x,y,z],[w,h,.771],j%3===0?AMBER:j%3===1?ROSE:RUBY,[.5,j*.33,.21*sin(j*2.6)],.08);
      }
      line([[-1.24,.633,d*.469],[-.72,.644,d*.478],[.326,.661,d*.475],[1.25,.631,d*.473]],.025,ROSE,14,.07);
      for(const x of [-1.14,1.14])add(drop,[x,.842,d*.44],[.084,.086,.038],MINT);
    }
  }
  return fixtures(spec,p,.55,.46);
}
