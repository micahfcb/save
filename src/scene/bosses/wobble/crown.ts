/** A gold coronet with spoon finials and a broad, visible landing deck. Its base is y=0. */
import { BufferAttribute, BufferGeometry, CylinderGeometry, OctahedronGeometry, SphereGeometry, TorusGeometry } from "three";
import { piecesOf, type Piece } from "../../bricks/pieces.ts";

export const GOLD="#e8ab4c", PALE="#ffe48e", RUBY="#f48080", AQUA="#7edbd0";
export const DECK=.146;
const {PI,sin,cos}=Math,N=7;
function band(fine:boolean,r:number):BufferGeometry {
  const n=fine?112:56,p:number[]=[],indices:number[]=[];
  for(let i=0;i<=n;i++){
    const a=i*2*PI/n,s=sin(a),c=cos(a);
    const crest=Math.pow(Math.max(0,cos(a*N)),1.39);
    const h=.271+.432*crest, outer=r*(1+.10*crest),inner=r*.836;
    p.push(outer*c,.081,outer*s,outer*c,h,outer*s,inner*c,h-.022,inner*s,inner*c,.081,inner*s);
    if(i===n)continue;
    const q=i*4,next=q+4;
    for(let j=0;j<4;j++){
      const a=q+j,b=q+(j+1)%4,c=next+(j+1)%4,d=next+j;
      indices.push(a,b,d,b,c,d);
    }
  }
  const g=new BufferGeometry();
  g.setAttribute("position",new BufferAttribute(new Float32Array(p),3));
  g.setIndex(indices);g.computeVertexNormals();
  return g;
}

export function crownPieces(fine:boolean,r:number,bone=0,y=0):Piece[] {
  const n=fine?48:24, gem=new OctahedronGeometry(1,0), orb=new SphereGeometry(1,fine?16:10,fine?10:6);
  const p:Piece[]=[
    {shape:new CylinderGeometry(r*.92,r*.88,.144,n),at:[0,y+.072,0],color:GOLD,bone},
    {shape:new CylinderGeometry(r*.83,r*.86,.054,n),at:[0,y+.125,0],color:PALE,bone},
    {shape:new CylinderGeometry(r*.801,r*.816,.024,n),at:[0,y+DECK,0],color:"#f6dda0",glow:.19,bone},
    {shape:new TorusGeometry(r*.804,.022,fine?9:5,n),at:[0,y+DECK+.017,0],turn:[PI/2,0,0],color:"#fff9ca",glow:.54,bone},
    {shape:band(fine,r),at:[0,y,0],color:GOLD,bone},
    {shape:new TorusGeometry(r*.995,.045,7,n),at:[0,y+.097,0],turn:[PI/2,0,0],color:PALE,bone},
    {shape:new TorusGeometry(r*.948,.026,6,n),at:[0,y+.157,0],turn:[PI/2,0,0],color:"#bb7542",bone},
  ];
  for(let i=0;i<N;i++){
    const a=i*2*PI/N,c=cos(a),s=sin(a);
    p.push(
      {shape:orb,at:[r*1.10*c,y+.725,r*1.10*s],size:[.102,.16,.112],turn:[.18,-a,0],color:PALE,bone},
      {shape:gem,at:[r*1.043*c,y+.340,r*1.043*s],size:[.103,.137,.055],turn:[0,PI/2-a,0],color:i%2?AQUA:RUBY,glow:.26,bone},
      {shape:orb,at:[r*1.015*c,y+.199,r*1.015*s],size:[.034,.043,.030],color:"#ffeb9c",glow:.19,bone},
    );
  }
  p.push(
    {shape:orb,at:[0,y+.173,.071],size:[.111,.015,.180],color:"#ce9650",bone},
    {shape:orb,at:[0,y+.176,-.159],size:[.043,.016,.184],color:"#ce9650",bone},
  );
  return p;
}
export const drawCrown=(fine:boolean,r:number):BufferGeometry=>piecesOf(crownPieces(fine,r));
