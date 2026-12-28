/** The station spotlight, rain cloud, and curved strip used by the hero's power. */
import { BoxGeometry, BufferGeometry, CatmullRomCurve3, CircleGeometry, CylinderGeometry, Float32BufferAttribute, SphereGeometry, TorusGeometry, TubeGeometry, Vector3 } from "three";
import { piecesOf, type Piece } from "../../bricks/pieces.ts";

type Point=readonly [number,number,number];
const SUN="#ffda73", GOLD="#bd8e52", STEEL="#55717b", INK="#354b5d", CHROME="#afbdc0", TIN="#78909c";
const CLOUD="#e0e6eb", MIST="#b8cbde", VAPOR="#d8ddea", MIDNIGHT="#333d69";
const TAU=2*Math.PI;
const tube=(p:Point[],r:number,n:number,s:number)=>new TubeGeometry(new CatmullRomCurve3(p.map(v=>new Vector3(...v))),n,r,s);
export const LAMP_LENS=[0,1.04,.54] as const;
export const ARC_LENGTH=4.60;
export const ARC_HEIGHT=1.74;
export const ARC_HALF_WIDTH=.92;

/** Portable brass-rimmed sunlight lamp. Lens normal is +Z, the foot is on y=0. */
export function lamp(fine:boolean):BufferGeometry{
  const n=fine?26:15, p:Piece[]=[];
  const casework=new CylinderGeometry(1,1,1,n);
  const ring=new TorusGeometry(1,.064,fine?8:5,n);
  const ball=new SphereGeometry(1,fine?12:8,fine?8:5);
  const slat=new BoxGeometry(1,1,1);
  p.push(
    {shape:casework,at:[0,.108,-.091],size:[.443,.205,.415],color:INK},
    {shape:casework,at:[0,.268,-.093],size:[.245,.228,.245],color:STEEL},
    {shape:casework,at:[0,.408,-.090],size:[.083,.367,.091],color:CHROME},
    {shape:casework,at:[0,1.026,-.089],size:[.404,.481,.409],turn:[Math.PI/2,0,.03],color:INK},
    {shape:casework,at:[0,1.04,.234],size:[.467,.435,.467],turn:[Math.PI/2,0,0],color:TIN},
    {shape:casework,at:[0,1.04,.469],size:[.464,.086,.465],turn:[Math.PI/2,0,0],color:GOLD},
    {shape:ring,at:[0,1.04,.521],size:.439,color:GOLD},
    {shape:new CircleGeometry(.391,n),at:[...LAMP_LENS],color:SUN,glow:.49},
    {shape:ball,at:[0,1.04,.528],size:[.353,.354,.040],color:"#ffd86d",glow:.39},
  );
  for(const v of [.146,.238,.325]){
    p.push({shape:ring,at:[0,1.04,.570],size:v,color:v>.30?"#fff0ac":"#f4be6a",glow:.27});
  }
  for(const s of [-1,1]){
    p.push({shape:tube([[s*.19,.331,-.094],[s*.382,.496,-.097],[s*.467,.738,-.064],[s*.484,1.037,.015]],.043,fine?15:9,5),color:STEEL});
    p.push({shape:ball,at:[s*.484,1.039,.024],size:[.077,.10,.100],color:CHROME});
    p.push({shape:slat,at:[s*.359,.080,-.005],size:[.345,.154,.317],turn:[0,s*.28,0],color:STEEL});
  }
  const crown:Point[]=[[-.277,1.302,-.309],[-.250,1.483,-.283],[-.092,1.552,-.281],[.15,1.554,-.281],[.267,1.380,-.266]];
  p.push({shape:tube(crown,.029,fine?15:9,6),color:CHROME});
  for(let i=0;i<10;i++){
    const a=TAU*i/10;
    p.push({shape:slat,at:[.414*Math.sin(a),1.04+.414*Math.cos(a),-.073],size:[.034,.029,.167],turn:[0,0,-a],color:STEEL});
    if(i%2===0)p.push({shape:ball,at:[.430*Math.sin(a),1.04+.430*Math.cos(a),.538],size:.019,color:"#e2cb85"});
  }
  return piecesOf(p);
}

/** Ground-based little companion, with the eyes on +Z. */
export function cloud(fine:boolean):BufferGeometry{
  const blob=new SphereGeometry(1,fine?15:9,fine?10:6);
  const eye=new SphereGeometry(1,fine?9:6,fine?6:4);
  const p:Piece[]=[
    {shape:blob,at:[0,.315,.018],size:[.682,.320,.437],color:VAPOR},
    {shape:blob,at:[-.404,.411,.041],size:[.316,.289,.363],color:CLOUD},
    {shape:blob,at:[.331,.399,-.041],size:[.351,.305,.365],color:MIST},
    {shape:blob,at:[-.081,.529,-.021],size:[.363,.274,.338],color:CLOUD},
    {shape:blob,at:[.266,.344,.231],size:[.304,.222,.255],color:CLOUD},
    {shape:blob,at:[-.283,.246,.299],size:[.256,.183,.226],color:VAPOR},
  ];
  for(const s of [-1,1]){
    p.push({shape:eye,at:[s*.099,.438,s*.024+.438],size:[.045,.061,.030],color:MIDNIGHT});
    p.push({shape:eye,at:[s*.099-.013,.461,s*.024+.463],size:[.012,.014,.011],color:"#f9f3ee"});
  }
  p.push({shape:tube([[-.040,.353,.462],[.012,.325,.476],[.065,.349,.469]],.011,6,4),color:"#7f729a"});
  const g=piecesOf(p);g.computeBoundingBox();
  const lo=g.boundingBox!.min,hi=g.boundingBox!.max;
  g.translate(-(lo.x+hi.x)/2,-lo.y,-(lo.z+hi.z)/2);
  g.scale(1.52/(hi.x-lo.x),.81/(hi.y-lo.y),1.08/(hi.z-lo.z));
  return g;
}

const deckHeight=(z:number)=>ARC_HEIGHT*Math.sin(Math.PI*z/ARC_LENGTH);
function ribbon(left:number,right:number,n:number):BufferGeometry{
  const pos:number[]=[],ix:number[]=[];
  for(let j=0;j<=n;j++){
    const z=ARC_LENGTH*j/n,y=deckHeight(z);
    pos.push(left,y,z,right,y,z);
  }
  for(let j=0;j<n;j++){const a=j*2;ix.push(a,a+2,a+3,a,a+3,a+1);}
  const g=new BufferGeometry();
  g.setAttribute("position",new Float32BufferAttribute(pos,3));g.setIndex(ix);g.computeVertexNormals();
  for(let i=ix.length-1;i>=0;i--)ix.push(ix[i]);
  g.setIndex(ix);
  return g;
}

/** Rainbow slide, growing from its near foot along local +Z. */
export function arc(fine:boolean):BufferGeometry{
  const p:Piece[]=[];
  const colors=["#d8436b","#e9a841","#53a76f","#398fc0","#8159c2"];
  const n=fine?30:17;
  for(let i=0;i<colors.length;i++){
    const a=-ARC_HALF_WIDTH+2*ARC_HALF_WIDTH*i/colors.length;
    const b=-ARC_HALF_WIDTH+2*ARC_HALF_WIDTH*(i+1)/colors.length;
    p.push({shape:ribbon(a,b,n),color:colors[i],glow:.09});
  }
  for(const side of [-1,1]){
    const x=side*(ARC_HALF_WIDTH-.013);
    const edge=Array.from({length:13},(_,i):Point=>{
      const z=ARC_LENGTH*i/12;
      return [x,deckHeight(z)+.027,z];
    });
    p.push({shape:tube(edge,.024,fine?32:18,5),color:"#fff0b8",glow:.18});
  }
  for(const z of [.46,1.23,2.02,2.78,3.55,4.24]){
    const y=deckHeight(z)+.013;
    p.push({shape:tube([[-.894,y,z],[-.37,y+.008,z],[.35,y+.008,z],[.894,y,z]],.012,fine?8:4,5),
      color:"#faf0c9",glow:.15});
  }
  return piecesOf(p);
}
