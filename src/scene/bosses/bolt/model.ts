/** Two machine heads share one threaded shaft. The axis is +Y and both faces look +Z. */
import { BoxGeometry, BufferGeometry, CapsuleGeometry, CatmullRomCurve3, CylinderGeometry, ExtrudeGeometry, Float32BufferAttribute, Shape, SphereGeometry, TubeGeometry, Vector3 } from "three";
import { createFace, FACE, type MoodName } from "../../bricks/face.ts";
import { piecesOf, type Piece } from "../../bricks/pieces.ts";

export const J={body:0,head:1,armL:2,armR:3,legL:4,legR:5,cape:6,lower:7,thread:8} as const;
export const JOINT=[[0,.57,0],[.384,2.840,-.024],[.521,1.563,.018],[-.533,1.492,.012],[.313,.210,.049],
  [-.313,.210,.049],[0,1.874,-.464],[-.428,2.011,.038],[0,0,0]] as const;
export const JOINTS=JOINT.length+2*FACE;
export const TALL=3.44;

type V3=readonly [number,number,number];
const {cos,sin,PI}=Math;
const TAU=PI*2;
const INK="#284760", BLUE="#3879a0", STEEL="#779fac", SILVER="#b4d0d2", ICE="#d8e3d9";
const CYAN="#61a9b6", RUST="#854c45", OXIDE="#ad604a", COPPER="#c58462", BRASS="#d6a46c";
const cord=(p:V3[],r:number,n:number,s:number)=>new TubeGeometry(new CatmullRomCurve3(p.map(q=>new Vector3(...q))),n,r,s);
const sheet=(s:Shape,d:number,fine:boolean,b=.019)=>new ExtrudeGeometry(s,{
  depth:d,curveSegments:fine?6:3,bevelEnabled:b>0,bevelSize:b,bevelThickness:b,bevelSegments:fine?2:1,
});

const CONTRAST:Record<MoodName,MoodName>={
  glad:"smug",smug:"angry",angry:"scared",scared:"shout",shout:"sad",
  sad:"scared",dizzy:"dizzy",asleep:"asleep",proud:"angry",
};

export function face(fine=true){
  const top=createFace({first:JOINT.length,at:[.382,3.018,.521],eye:.158,apart:.209,long:1.025,
    skin:"#77a9be",white:"#f1f4dc",brow:"#324f69",dark:"#273249",
    mouth:{down:.260,wide:.186,out:.087,color:"#284456"},fine});
  const lower=createFace({first:JOINT.length+FACE,at:[-.438,2.187,.557],eye:.150,apart:.203,long:1.051,
    skin:COPPER,white:"#ffe8bf",brow:"#603c49",dark:"#452e40",
    mouth:{down:.253,wide:.193,out:.078,color:"#65373b"},fine});
  return {
    pieces:[...top.pieces,...lower.pieces],now:top.now,
    frame(...args:Parameters<typeof top.frame>|[...Parameters<typeof top.frame>,MoodName?]){
      const [bones,head,mood,tick,look=[0,0],quick=.60,lowerMood]=args;
      top.frame(bones,head,mood,tick,look,quick);
      lower.frame(bones,bones[J.lower],lowerMood??CONTRAST[mood],tick+.31,[-look[0],look[1]*.67],quick);
    },
  };
}

type Ring={r:number;y:number;hex?:boolean};
function radial(row:Ring,i:number,n:number){
  const a=TAU*i/n,h=PI/3;
  const r=row.hex?row.r*cos(h/2)/cos(((a+h/2)%h)-h/2):row.r;
  return [r*sin(a),row.y,r*cos(a)];
}

/** The open socket is a continuous surface from the outside edge to the inside wall. */
function ringBand(a:Ring,b:Ring,n:number){
  const pos:number[]=[],index:number[]=[];
  for(const ring of [a,b])for(let i=0;i<n;i++)pos.push(...radial(ring,i,n));
  for(let i=0;i<n;i++){
    const j=(i+1)%n;
    index.push(i,j,n+i,j,n+j,n+i);
  }
  const g=new BufferGeometry();
  g.setAttribute("position",new Float32BufferAttribute(pos,3));
  g.setIndex(index);g.computeVertexNormals();return g;
}
function hex(p:Piece[],at:V3,r:number,h:number,hole:number,fine:boolean,side:string,edge:string,metal:string,bone:number=J.body){
  const n=fine?36:24,outer=(x:number,y:number)=>({r:x*r,y:y*h,hex:true});
  const inner=(x:number,y:number)=>({r:x*hole,y:y*h});
  const rings=[
    outer(.88,-.50),outer(1,-.318),outer(1,.267),outer(.910,.50),
    inner(1.15,.50),inner(1,.318),inner(1,-.318),inner(1.17,-.50),outer(.88,-.50),
  ];
  const colors=[edge,side,edge,metal,edge,INK,edge,metal];
  for(let i=1;i<rings.length;i++)p.push({shape:ringBand(rings[i-1],rings[i],n),at,color:colors[i-1],bone});
}

/** A loose steel nut centered at the origin. The open bore and spin axis are local Y. */
export function nut(fine:boolean):BufferGeometry{
  const p:Piece[]=[];
  hex(p,[0,0,0],.51,.29,.223,fine,BLUE,SILVER,STEEL);
  const n=fine?36:24;
  p.push({shape:ringBand({r:.351,y:.146},{r:.323,y:.146},n),color:BRASS});
  p.push({shape:ringBand({r:.323,y:-.146},{r:.351,y:-.146},n),color:BRASS});
  return piecesOf(p);
}

function ridge(fine:boolean,from:readonly [number,number],to:readonly [number,number]){
  const pos:number[]=[],index:number[]=[],n=fine?138:77;
  for(const [r,h] of [from,to])for(let i=0;i<=n;i++){
    const k=i/n,a=3.72*TAU*k;
    const tapered=.423+(r-.423)*Math.min(1,13*k,19*(1-k));
    pos.push(tapered*sin(a),.246+k*1.650+h,tapered*cos(a));
  }
  for(let i=0;i<n;i++){
    const j=n+1+i;
    index.push(i,i+1,j,i+1,j+1,j);
  }
  const g=new BufferGeometry();g.setAttribute("position",new Float32BufferAttribute(pos,3));
  g.setIndex(index);g.computeVertexNormals();return g;
}

function shaft(p:Piece[],fine:boolean,orb:BufferGeometry){
  const c=new CylinderGeometry(1,1,1,fine?25:16);
  p.push({shape:c,at:[0,1.469,0],size:[.429,2.883,.429],color:INK,bone:J.body});
  const thread=[[.423,-.131],[.593,-.046],[.611,.008],[.587,.039],[.423,.108]] as const;
  const glints=[BLUE,STEEL,ICE,SILVER];
  for(let i=1;i<thread.length;i++){
    p.push({shape:ridge(fine,thread[i-1],thread[i]),color:glints[i-1],bone:J.thread});
  }
  for(const [i,y] of [.126,1.712,2.010,2.482].entries()){
    p.push({shape:c,at:[0,y,0],size:[i===1?.495:.511,i===3?.155:.114,i===1?.495:.511],
      color:i===0?STEEL:i===2?OXIDE:BLUE,bone:J.body});
  }
  p.push({shape:orb,at:[0,.171,.010],size:[.415,.117,.414],color:STEEL,bone:J.body});
}

function heads(p:Piece[],fine:boolean,orb:BufferGeometry,box:BufferGeometry){
  const c=new CylinderGeometry(1,1,1,fine?20:12);
  for(const [i,bone,x,y,z] of [[0,J.head,.380,3.018,-.016],[1,J.lower,-.442,2.177,.027]]){
    const rust=i===1,inside=rust?RUST:BLUE,edge=rust?BRASS:SILVER;
    hex(p,[x,y-.032,z],rust?.639:.676,rust?.744:.897,rust?.186:.218,fine,inside,edge,rust?COPPER:STEEL,bone);
    p.push({shape:c,at:[x,y+.143,z+.016],size:[.167,.353,.167],color:rust?RUST:INK,bone});
    p.push({shape:c,at:[x,y-.046,z+.500],size:[.382,.180,.378],turn:[PI/2,0,0],
      color:rust?COPPER:STEEL,bone});
    p.push({shape:orb,at:[x,y-.159,z+.613],size:[.120,.084,.080],color:edge,bone});
    for(const s of [-1,1]){
      p.push({shape:orb,at:[x+s*.381,y-.173,z+.475],size:[.087,.073,.045],
        color:rust?OXIDE:CYAN,bone});
      p.push({shape:box,at:[x+s*.388,y+.176,z+.482],size:[.068,.035,.070],turn:[0,0,s*.433],color:edge,bone});
    }
    for(const [j,[dx,dy]] of [[-.416,.036],[-.433,-.124],[.426,.014],[.451,.118],[.366,-.202]].entries()){
      p.push({shape:orb,at:[x+dx,y+dy,z+.407],size:[.035+(j%2)*.013,.018+(j%2)*.012,.021],
        color:rust?INK:SILVER,bone});
    }
    if(rust){
      p.push({shape:box,at:[x-.30,y+.321,z+.351],size:[.181,.096,.149],turn:[0,0,-.514],color:RUST,bone});
      for(const [dx,dy,width,angle] of [[-.45,-.051,.091,-.54],[-.406,-.103,.134,-.30],
        [-.401,-.165,.066,-.42],[.449,-.194,.106,.42],[.468,-.140,.069,.59],[.490,-.064,.046,.37]]){
        p.push({shape:box,at:[x+dx,y+dy,z+.529],size:[width,.020,.019],turn:[0,-.31*dx,angle],color:RUST,bone});
      }
    }else{
      p.push({shape:box,at:[x+.09,y+.364,z+.409],size:[.348,.052,.108],turn:[0,0,.041],color:ICE,bone});
      p.push({shape:box,at:[x+.14,y+.318,z+.527],size:[.183,.037,.056],turn:[0,0,-.070],color:CYAN,bone});
      for(let j=0;j<4;j++){
        p.push({shape:box,at:[x+.413,y-.213+j*.066,z+.575],size:[.075+j*.022,.011,.016],
          turn:[0,.069,.224],color:SILVER,bone});
      }
    }
  }
}

function limbs(p:Piece[],fine:boolean,orb:BufferGeometry){
  const joint=new CylinderGeometry(1,1,1,fine?15:8);
  const arm=new CapsuleGeometry(.094,.283,2,fine?9:6);
  for(const s of [-1,1]){
    const b=s>0?J.armL:J.armR,l=s>0?J.legL:J.legR;
    p.push({shape:joint,at:[s*.533,1.482,.04],size:[.166,.160,.170],turn:[0,0,PI/2],color:s<0?OXIDE:BLUE,bone:b});
    p.push({shape:arm,at:[s*.712,1.305,.054],turn:[-.18,0,s*.721],color:s<0?COPPER:STEEL,bone:b});
    p.push({shape:joint,at:[s*.856,1.199,.084],size:[.130,.119,.120],turn:[0,0,s*.721],color:INK,bone:b});
    p.push({shape:orb,at:[s*.941,1.132,.095],size:[.133,.139,.122],color:s<0?BRASS:SILVER,bone:b});
    p.push({shape:orb,at:[s*.918,1.097,.185],size:[.071,.078,.060],color:s<0?COPPER:CYAN,bone:b});
    p.push({shape:joint,at:[s*.292,.206,.102],size:[.148,.248,.146],color:s<0?RUST:BLUE,bone:l});
    p.push({shape:orb,at:[s*.307,.115,.283],size:[.206,.114,.264],color:s<0?OXIDE:STEEL,bone:l});
  }
}

function cape(p:Piece[],fine:boolean){
  const f=new Shape();
  f.moveTo(-.405,.650);f.quadraticCurveTo(-.477,.090,-.640,-.569);
  f.quadraticCurveTo(-.268,-.660,-.041,-.537);f.quadraticCurveTo(.262,-.669,.594,-.514);
  f.quadraticCurveTo(.459,.143,.411,.651);f.closePath();
  p.push({shape:sheet(f,.058,fine,.016),at:[0,1.255,-.797],turn:[.273,.023,.021],color:BLUE,bone:J.cape});
  for(const s of [-1,1]){
    p.push({shape:cord([[s*.407,1.889,-.624],[s*.476,1.305,-.791],[s*.613,.721,-.947]],
      .025,fine?15:8,fine?5:4),color:CYAN,bone:J.cape});
    p.push({shape:cord([[s*.367,1.875,-.387],[s*.397,1.916,-.532],[s*.412,1.878,-.652]],
      .044,fine?10:6,5),color:BRASS,bone:J.cape});
  }
  const star=new Shape();
  for(let i=0;i<10;i++){
    const a=PI*i/5,r=i%2?.119:.260;
    if(i===0)star.moveTo(0,r);else star.lineTo(r*sin(a),r*cos(a));
  }
  star.closePath();
  p.push({shape:sheet(star,.026,fine,.010),at:[0,1.291,-.860],turn:[.264,PI,0],color:BRASS,bone:J.cape});
}

export function draw(fine:boolean,hero=false):BufferGeometry{
  const p:Piece[]=[],orb=new SphereGeometry(1,fine?11:7,fine?7:4),box=new BoxGeometry(1,1,1);
  shaft(p,fine,orb);heads(p,fine,orb,box);limbs(p,fine,orb);
  if(hero)cape(p,fine);
  p.push(...face(fine).pieces);
  return piecesOf(p);
}
