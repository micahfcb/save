/** Silhouettes cut from chipboard and scraped with cool crayon and warm ink. */
import { BoxGeometry, BufferGeometry, CatmullRomCurve3, CylinderGeometry, ExtrudeGeometry, Float32BufferAttribute, IcosahedronGeometry, LatheGeometry,
  Shape, TorusGeometry, TubeGeometry, Vector2, Vector3 } from "three";
import type { V3, WorldSpec } from "../../../contract.ts";
import type { Piece } from "../../bricks/pieces.ts";
import { fixtures } from "../arena.ts";

const INK="#354054", PLUM="#5e4e6a", BARK="#514958", NAVY="#425064", SLATE="#566b73";
const JADE="#507779", MINT="#87a995", LILAC="#9a7da8", TEAL="#57858a", GOLD="#af8e74";
const {sin,cos,PI}=Math;
const wire=(q:V3[],r:number,n:number,s:number)=>new TubeGeometry(new CatmullRomCurve3(q.map(v=>new Vector3(...v))),n,r,s);

function leaf(low:boolean){
  const s=new Shape();
  s.moveTo(-.010,-.658);
  s.lineTo(-.164,-.450);s.lineTo(-.336,-.241);s.lineTo(-.324,.098);s.lineTo(-.329,.271);
  s.quadraticCurveTo(-.209,.503,-.038,.697);
  s.lineTo(.108,.517);s.lineTo(.282,.409);s.lineTo(.268,.260);s.lineTo(.344,.118);
  s.quadraticCurveTo(.226,-.245,.169,-.418);s.closePath();
  return new ExtrudeGeometry(s,{depth:.058,curveSegments:low?2:6,bevelEnabled:!low,bevelSize:.021,
    bevelThickness:.026,bevelSegments:low?1:2});
}
function woodland(low:boolean){
  const s=new Shape();
  s.moveTo(-1.72,.072);s.lineTo(1.72,.061);s.lineTo(1.696,2.902);s.lineTo(1.437,3.209);
  s.lineTo(1.584,3.552);s.lineTo(1.173,3.688);s.lineTo(.943,4.047);s.lineTo(.609,3.984);
  s.lineTo(.272,4.322);s.lineTo(-.083,4.208);s.lineTo(-.383,4.303);s.lineTo(-.751,3.985);
  s.lineTo(-1.107,4.003);s.lineTo(-1.333,3.721);s.lineTo(-1.569,3.436);
  s.lineTo(-1.498,3.077);s.lineTo(-1.702,2.802);s.closePath();
  return new ExtrudeGeometry(s,{depth:.630,curveSegments:1,bevelEnabled:true,bevelSize:.046,
    bevelThickness:.052,bevelSegments:low?1:2});
}

/** A scored line on the front of a scenery panel, with a miter at each bend. */
function groove(path:V3[],width:number){
  const vertices:number[]=[],indices:number[]=[];
  for(const [i,[x,y,z]] of path.entries()){
    const [ax,ay]=path[Math.max(0,i-1)],[bx,by]=path[Math.min(path.length-1,i+1)];
    const k=width/Math.hypot(bx-ax,by-ay),nx=(ay-by)*k,ny=(bx-ax)*k;
    vertices.push(x+nx,y+ny,z,x-nx,y-ny,z);
    const j=i*2;
    if(i>0)indices.push(j-2,j-1,j,j-1,j+1,j);
  }
  const g=new BufferGeometry();
  g.setAttribute("position",new Float32BufferAttribute(vertices,3));g.setIndex(indices);g.computeVertexNormals();
  return g;
}

export function zooPlants(spec:WorldSpec,low:boolean){
  const p:Piece[]=[],box=new BoxGeometry(1,1,1),disc=new CylinderGeometry(1,1,1,low?12:19);
  const card=woodland(low),blade=leaf(low),nub=new IcosahedronGeometry(1,low?0:1);
  const stump=new LatheGeometry([[0,.038],[.969,.038],[1,.157],[.924,.401],[.888,1.243],
    [.969,1.368],[.918,1.463],[.755,1.477],[.707,1.379],[0,1.369]].map(([x,y])=>new Vector2(x,y)),low?18:28);
  for(const [bone,s] of spec.solids.entries()){
    const add=(shape:Piece["shape"],at:V3,size:Piece["size"],color:string,turn?:V3,glow=0)=>
      p.push({shape,at,size,color,turn,glow,bone});
    const score=(q:V3[],r:number,color:string,n=15,glow=.029)=>
      add(low?groove(q,r*1.22):wire(q,r,n,5),[0,0,0],1,color,undefined,glow);
    if(s.shape.kind==="round"){
      const r=s.shape.r,n=low?8:13;
      add(stump,[0,0,0],[r,1,r],bone%2?BARK:PLUM);
      add(disc,[0,1.395,0],[r*.658,.052,r*.658],bone%2?SLATE:NAVY);
      for(const [i,width] of [.362,.517,.638].entries()){
        const ring=new TorusGeometry(r*width,.023,4,low?14:23,PI*(1.42+.13*i));
        add(ring,[.061*cos(i),1.424,.025*sin(i)],[1,1,1],i%2?TEAL:GOLD,[-PI/2,0,.76*i],.044);
      }
      for(let i=0;i<n;i++){
        const a=2*PI*i/n,x=r*.898*sin(a),z=r*.901*cos(a);
        add(box,[x,.782,z],[.068,.772,.059],i%3===0?LILAC:i%3===1?INK:TEAL,[0,a,.106*cos(i)],.019);
      }
      for(const a of [.48,2.42,4.67])add(nub,[r*.500*sin(a),1.445,r*.500*cos(a)],[.107,.067,.107],bone%2?JADE:PLUM,[0,a,0]);
    }else if(s.look==="wall"){
      add(card,[0,.009,-.341],1,bone%2?INK:NAVY);
      add(box,[0,.186,0],[3.54,.352,.891],INK);
      const f=bone%2?1:-1;
      const main:V3[]=[[-1.432,.461,.352],[-.84,1.168,.395],[.02,2.381,.408],[.373,3.392,.414],[.541,3.982,.373]];
      score(main.map(([x,y,z])=>[x*f,y,z]),.031,bone%2?JADE:PLUM,26,.055);
      const leaves=[[-1.01,1.417,.240],[-.824,2.177,.688],[.377,1.552,-.626],
        [.671,2.511,-.472],[1.022,3.218,-.709],[-.241,3.164,.177],[.429,3.705,-.217]];
      for(const [i,[x,y,ang]] of leaves.entries()){
        const k=.831+.139*sin(i*1.53),z=.413+.017*cos(i);
        const leafTone=i===2?JADE:i%3===0?SLATE:i%3===1?NAVY:PLUM;
        const light=i%3===0?LILAC:i%3===1?MINT:TEAL;
        add(blade,[x*f,y,z],[k,k,k],leafTone,[.05*sin(i),.060*cos(i),ang*f]);
        score([[x*f+.235*f*sin(ang),y-.44,z+.061],[x*f,y-.02,z+.082],[x*f-.346*f*sin(ang),y+.56,z+.063]],
          .014,light,11,.080);
        for(const j of [-1,0,1]){
          const a=ang*f,yy=y+.15*j;
          score([[x*f-.163*cos(a),yy+.04*sin(a),z+.074],[x*f,yy-.069,z+.098],
            [x*f+.166*cos(a),yy+.057*sin(a),z+.083]],.008,light,6,.036);
        }
      }
      for(const [i,[x,y]] of [[-1.246,.736],[-.913,.595],[1.142,.921],[1.425,.392]].entries()){
        add(box,[x,y,.406],[.177+i*.023,.026,.044],i%2?GOLD:LILAC,[0,0,-.42+i*.07],.012);
      }
    }else{
      const {w,d}=s.shape;
      add(box,[0,.179,0],[w,.342,d],INK);
      add(box,[0,.721,0],[w*.917,.818,d*.910],BARK);
      add(box,[0,1.411,0],[w*.837,.603,d*.797],PLUM,[0,-.061,0]);
      add(box,[0,1.785,0],[w*.754,.123,d*.752],NAVY,[0,-.059,0]);
      for(const [i,[x,y,z]] of [[-1.015,1.837,.375],[-.545,2.342,.065],[.137,2.488,-.164],[.589,2.257,.220],[1.021,1.934,.248]].entries()){
        const a=.65-.323*i;
        add(blade,[x,y,z],[.783,.774,.734],i%2?PLUM:SLATE,[.132,.390*cos(i),a],.025);
        score([[x+.334*sin(a),y-.413,z+.086],[x,y+.02,z+.093],[x-.302*sin(a),y+.418,z+.087]],
          .017,i%2?LILAC:TEAL,8,.052);
      }
      for(const [x,z] of [[-.700,.702],[.692,.793]])add(nub,[x,1.134,z],[.171,.113,.145],JADE,[.15,.49,-.23]);
    }
  }
  return fixtures(spec,p,.57,.21);
}
