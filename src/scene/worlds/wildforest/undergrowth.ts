/** Palette-knife shale, moss caps, and thick leaves around the wet clearing. */
import { BoxGeometry, BufferGeometry, CatmullRomCurve3, CylinderGeometry, Float32BufferAttribute, IcosahedronGeometry, Shape, ExtrudeGeometry, TubeGeometry, Vector3 } from "three";
import type { WorldSpec } from "../../../contract.ts";
import type { Piece } from "../../bricks/pieces.ts";
import { fixtures } from "../arena.ts";

type Point=readonly [number,number,number];
const SHADE="#365251",SLATE="#506965",OUTCROP="#6f8370",SAGE="#7f9b67",FERN="#6f905d";
const SOOT="#293f3b",LICHEN="#9dac75",VEIN="#aabb81",LEAF="#547b60", OCHRE="#a09062";
const {sin,cos,PI}=Math;
const TAU=2*PI;
const tube=(pts:Point[],r:number,n:number,s:number)=>new TubeGeometry(new CatmullRomCurve3(pts.map(q=>new Vector3(...q))),n,r,s);

function ridge(low:boolean){
  const shape=new Shape();
  shape.moveTo(-1.70,.031);shape.lineTo(1.68,.035);shape.lineTo(1.73,.746);shape.lineTo(1.45,1.321);
  shape.lineTo(1.54,1.85);shape.lineTo(1.289,2.375);shape.lineTo(1.029,2.691);
  shape.lineTo(.833,3.329);shape.lineTo(.282,3.47);shape.lineTo(-.21,3.789);shape.lineTo(-.841,3.35);
  shape.lineTo(-1.083,2.926);shape.lineTo(-1.444,2.65);shape.lineTo(-1.495,1.665);shape.lineTo(-1.761,.441);shape.closePath();
  return new ExtrudeGeometry(shape,{depth:.65,bevelEnabled:!low,bevelSize:.051,bevelThickness:.045,bevelSegments:low?1:2,curveSegments:1});
}

function leafPieces(p:Piece[],bone:number,low:boolean,base:Point,end:Point,width:number,color:string){
  const dx=end[0]-base[0],dy=end[1]-base[1],dz=end[2]-base[2],len=Math.hypot(dx,dy)||1;
  const along=(u:number,v:number,extra=0):Point=>{
    const spread=width*sin(PI*v)**.79*(.82+.18*sin(2.9+v*3.9));
    const cross=(u-.5)*2;
    return [base[0]+v*dx-dy*cross*spread/len,base[1]+v*dy+dx*cross*spread/len,
      base[2]+v*dz+.072*sin(PI*v)*(1-cross*cross)+extra];
  };
  const n=low?5:10,c=low?2:5,g=new BufferGeometry(),pos:number[]=[],ix:number[]=[];
  for(let y=0;y<=n;y++)for(let x=0;x<=c;x++)pos.push(...along(x/c,y/n));
  for(let y=0;y<n;y++)for(let x=0;x<c;x++){
    const a=y*(c+1)+x,b=a+c+1;
    ix.push(a,b,b+1,a,b+1,a+1);
  }
  g.setAttribute("position",new Float32BufferAttribute(pos,3));g.setIndex(ix);g.computeVertexNormals();
  for(let i=ix.length-1;i>=0;i--)ix.push(ix[i]);
  g.setIndex(ix);
  p.push({shape:g,color,bone});
  p.push({shape:tube(Array.from({length:7},(_,i)=>along(.5,i/6,.023)),.017,low?6:15,low?3:4),color:VEIN,bone});
  for(const j of (low?[.40,.62]:[.27,.43,.60,.74])){
    for(const side of [-1,1]){
      p.push({shape:tube([along(.5,j,.031),along(.50+side*.24,j+.065,.019),along(.50+side*.41,j+.101,.021)],.009,low?4:6,3),
        color:side===-1?LICHEN:FERN,bone});
    }
  }
}

export function undergrowth(spec:WorldSpec,low:boolean){
  const p:Piece[]=[];
  const rock=new IcosahedronGeometry(1,low?0:1);
  const moss=new IcosahedronGeometry(1,low?0:2);
  const drum=new CylinderGeometry(.92,1,1,low?11:17);
  const square=new BoxGeometry(1,1,1);
  const slab=ridge(low);
  for(const [bone,s] of spec.solids.entries()){
    const add=(shape:Piece["shape"],at:Point,size:Piece["size"],color:string,turn?:Point)=>p.push({shape,at,size,color,turn,bone});
    const vein=(points:Point[],r:number,color:string,n=15)=>add(tube(points,r,low?Math.ceil(n*.46):n,low?3:4),[0,0,0],1,color);
    if(s.shape.kind==="round"){
      const r=s.shape.r,h=s.h;
      add(drum,[0,.65,0],[r,1.27,r],SHADE);
      add(drum,[0,h-.199,0],[r*.967,.365,r*.967],OUTCROP,[0,bone*.33,0]);
      add(drum,[0,h-.063,0],[r*.880,.110,r*.880],SAGE,[0,bone*.33,0]);
      for(let i=0;i<(low?5:10);i++){
        const a=TAU*i/(low?5:10),rr=r*.73;
        add(rock,[rr*sin(a),h-.127-.035*(i%2),rr*cos(a)],[.245,.154,.229],i%3?FERN:LICHEN,[.2,i*.61,.15]);
        const x=r*.896*sin(a),z=r*.896*cos(a);
        vein([[x,.30,z],[x*.987,.497+.09*sin(i),z*.987],[x*.946,.826,z*.946]],.017,i%3?SOOT:LEAF,8);
      }
    }else if(s.look==="wall"){
      add(slab,[.013,.091,-.297],1,bone%3===0?SLATE:SHADE);
      add(rock,[.14,.433,.061],[1.70,.425,.397],SOOT);
      for(const [x,y,z,wide,high,turn] of [[-.97,.692,.212,.688,.385,-.41],[.51,1.223,.28,.746,.209,.20],[.118,2.094,.262,.89,.310,-.42],[-.52,2.811,.217,.708,.244,.13]]){
        add(rock,[x,y,z],[wide,high,.177],y>1.9?OUTCROP:SLATE,[.11,0,turn]);
      }
      for(const [x,y,z,wide,high,depth] of [[-1.24,1.284,.193,.328,.259,.253],[.67,.952,.253,.466,.171,.235],[-.79,2.352,.230,.452,.218,.200],[.358,3.231,.157,.507,.247,.258]]){
        add(moss,[x,y,z],[wide,high,depth],y>2?SAGE:FERN,[.19,bone*.10,.174]);
      }
      vein([[-1.56,.91,.283],[-.98,1.024,.329],[-.644,1.36,.368],[.031,1.61,.349],[.76,1.681,.375],[1.25,1.537,.316]],.023,SOOT,22);
      vein([[-1.34,2.10,.319],[-.89,2.292,.382],[-.65,2.561,.312],[-.099,2.69,.342],[.688,2.84,.299]],.018,LICHEN,17);
      const side=bone%2?1:-1;
      leafPieces(p,bone,low,[.16*side,1.10,.406],[side*1.53,2.883,.461],.408,LEAF);
      leafPieces(p,bone,low,[.02*side,1.101,.389],[-side*1.477,1.944,.457],.337,bone%2?SAGE:FERN);
      if(bone%3===0) {
        leafPieces(p,bone,low,[-side*.197,1.923,.411],[side*1.167,4.05,.445],.51,SAGE);
      }else {
        leafPieces(p,bone,low,[.002*side,2.042,.401],[-side*1.10,3.67,.451],.429,FERN);
      }
      if(!low)leafPieces(p,bone,low,[.75*side,.52,.412],[side*1.51,1.273,.371],.221,SAGE);
    }else{
      const {w,d}=s.shape;
      add(square,[0,.253,0],[w,.503,d],SOOT);
      add(rock,[0,.814,-.095],[w*.49,.700,d*.457],SLATE,[.08,.29,.13]);
      add(rock,[-.19,1.41,-.143],[w*.423,.471,d*.447],OUTCROP,[.15,-.21,-.098]);
      add(moss,[-.37,1.70,-.204],[w*.308,.337,d*.349],FERN,[.11,.17,.29]);
      add(moss,[.69,1.62,.004],[.631,.376,.571],SAGE,[.14,-.31,-.25]);
      add(rock,[-.89,.341,.639],[.257,.146,.251],OCHRE);
      leafPieces(p,bone,low,[-.217,1.42,.39],[-1.285,2.331,.436],.334,LEAF);
      leafPieces(p,bone,low,[.095,1.491,.41],[1.255,2.63,.246],.355,SAGE);
      leafPieces(p,bone,low,[.087,1.491,.44],[.251,2.776,.219],.279,FERN);
    }
  }
  return fixtures(spec,p,.40,.17);
}
