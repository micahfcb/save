/** A sugar-glass lollipop ballerina with a separately rigged pleated skirt. */
import { BufferGeometry, CapsuleGeometry, CatmullRomCurve3, CylinderGeometry, ExtrudeGeometry, Float32BufferAttribute, LatheGeometry, OctahedronGeometry, Shape, SphereGeometry, TorusGeometry, TubeGeometry, Vector2, Vector3 } from "three";
import { createFace, FACE } from "../../bricks/face.ts";
import { piecesOf, type Piece } from "../../bricks/pieces.ts";

type Point=readonly [number,number,number];
export const J={body:0,head:1,armL:2,armR:3,legL:4,legR:5,cape:6,skirt:7} as const;
export const JOINT=[[0,.79,0],[0,1.727,.014],[.263,1.551,.029],[-.265,1.550,.028],[.156,.679,.018],[-.165,.679,.018],[0,1.522,-.23],[0,1.236,0]] as const;
export const TALL=2.97;
export const JOINTS=JOINT.length+FACE;
export const SPIRAL_RADIUS=1.32;
const CHERRY="#bb3f62", CRANBERRY="#a43057", PEACH="#f3b096", PALE="#f8dbc4", BLUSH="#ec9b9b";
const GLASS="#db7492", INK="#633450", GOLD="#edbb74", PLUM="#793657", FOAM="#ffede0", RUST="#99354f";
const TAU=Math.PI*2;
const tube=(p:Point[],r:number,n:number,s:number)=>new TubeGeometry(new CatmullRomCurve3(p.map(v=>new Vector3(...v))),n,r,s);
const cast=(s:Shape,d:number,fine:boolean,b=.015)=>new ExtrudeGeometry(s,{
  depth:d,curveSegments:fine?7:4,bevelEnabled:b>0,bevelThickness:b,bevelSize:b,bevelSegments:fine?2:1,
});

function sheet(cols:number,rows:number,at:(u:number,v:number)=>Point,double=false):BufferGeometry{
  const p:number[]=[],ix:number[]=[];
  for(let row=0;row<=rows;row++)for(let col=0;col<=cols;col++)p.push(...at(col/cols,row/rows));
  for(let row=0;row<rows;row++)for(let col=0;col<cols;col++){
    const a=row*(cols+1)+col,b=a+cols+1;
    ix.push(a,a+1,b+1,a,b+1,b);
  }
  const g=new BufferGeometry();
  g.setAttribute("position",new Float32BufferAttribute(p,3));g.setIndex(ix);g.computeVertexNormals();
  if(double){for(let i=ix.length-1;i>=0;i--)ix.push(ix[i]);g.setIndex(ix);}
  return g;
}

export const face=(fine=true)=>createFace({
  first:JOINT.length,at:[.028,2.247,.259],eye:.156,apart:.207,long:1.13,skin:"#edb8ad",
  white:FOAM,brow:"#612742",dark:"#2a1735",mouth:{down:.267,wide:.174,out:.040,color:"#7e284f"},fine,
});

function tiara(p:Piece[],fine:boolean,chip:BufferGeometry){
  const leaf=new Shape();
  leaf.moveTo(-.136,-.087);leaf.quadraticCurveTo(-.208,.125,-.193,.213);
  leaf.quadraticCurveTo(-.091,.160,.012,.013);leaf.quadraticCurveTo(.041,.152,.173,.255);
  leaf.quadraticCurveTo(.171,.062,.186,-.052);leaf.quadraticCurveTo(.067,-.104,-.136,-.087);
  p.push({shape:cast(leaf,.035,fine,.018),at:[-.32,2.694,.112],turn:[.12,-.49,.41],color:CRANBERRY,bone:J.head});
  p.push({shape:cast(leaf,.021,fine,.008),at:[-.333,2.681,.156],size:.73,turn:[.12,-.46,.40],color:BLUSH,bone:J.head});
  for(const [x,y,z,s] of [[-.378,2.795,.185,.087],[-.222,2.759,.187,.071],[-.295,2.843,.112,.058]]){
    p.push({shape:chip,at:[x,y,z],size:[s*.78,s,s*.47],turn:[.058,.44,.351],color:GOLD,bone:J.head,glow:.10});
  }
}

function disk(p:Piece[],fine:boolean){
  const n=fine?28:16,drum=new CylinderGeometry(1,1,1,n),ring=new TorusGeometry(1,.087,fine?7:5,n);
  const slab=new SphereGeometry(1,fine?19:12,fine?12:7);
  const chip=new OctahedronGeometry(1,0);
  p.push({shape:drum,at:[0,2.252,-.071],size:[.641,.233,.666],turn:[Math.PI/2,0,.09],color:"#92345d",bone:J.head});
  p.push({shape:drum,at:[0,2.252,.076],size:[.617,.138,.645],turn:[Math.PI/2,0,.086],color:"#bb426d",bone:J.head});
  p.push({shape:slab,at:[.009,2.248,.145],size:[.578,.603,.125],color:"#efb2a2",bone:J.head});
  p.push({shape:ring,at:[0,2.252,.155],size:[.613,.634,.56],color:"#7b1f49",bone:J.head});
  p.push({shape:new TorusGeometry(.588,.015,4,fine?24:15),at:[0,2.252,.207],size:[1,1.043,1],color:"#e6a058",bone:J.head});
  for(const side of [-1,1])p.push({shape:new TorusGeometry(.153,.011,4,fine?16:10),at:[.028+side*.205,2.247,.271],size:[1,1.123,1],color:"#8e4963",bone:J.head});
  p.push({shape:ring,at:[0,2.252,-.193],size:[.605,.619,.51],color:GLASS,bone:J.head});
  for(let i=0;i<(fine?13:8);i++){
    const a=TAU*(i+.18)/(fine?13:8),r=.622,s=.025+(i%4)*.009;
    p.push({shape:chip,at:[r*Math.sin(a),2.252+r*1.043*Math.cos(a),.181],size:[s,.075+s*.21,.032],
      turn:[.04,a,-a],color:i%3?GOLD:"#fff0d5",bone:J.head,glow:.08});
  }
  // Keep the spiral outside the expressive face, and show the full coil on the back.
  for(const rear of [false,true]){
    const at=(u:number,v:number):Point=>{
      const a=TAU*(rear?1.58:.958)*u+(rear?.49:.41);
      const r=(rear?.064:.370)+(rear?.503:.204)*u+(v-.5)*(rear?.042+.039*u:.088-.021*u);
      const x=r*Math.sin(a);
      return [x,2.248+r*Math.cos(a)*1.061,rear?-.211:.158+.125*Math.sqrt(Math.max(0,1-(r/.609)**2))];
    };
    const g=sheet(2,fine?38:22,rear?(u,v)=>at(1-u,v):at,true);
    p.push({shape:g,color:rear?"#f4b4a2":"#802046",bone:J.head,glow:rear?.042:0});
    p.push({shape:tube(Array.from({length:13},(_,i)=>at(i/12,.84)),rear?.009:.024,fine?25:15,4),color:rear?PALE:"#ffe2a6",bone:J.head,glow:.05});
  }
  tiara(p,fine,chip);
}

function skirt(p:Piece[],fine:boolean){
  const panels=16;
  const at=(a:number,v:number,lift=0):Point=>{
    const fold=1+.118*Math.cos(a*8+.27)+.028*Math.sin(a*3-.18);
    const r=(.343+.812*v**.83)*fold+lift;
    const y=1.312-.557*v+(.044*Math.sin(a*4+.85)+.088*Math.cos(a*5+.27))*v*v;
    return [r*Math.sin(a),y,r*.823*Math.cos(a)];
  };
  const stripes=[CRANBERRY,GLASS,CHERRY,BLUSH,CHERRY,GLASS,BLUSH,CRANBERRY];
  for(let i=0;i<panels;i++){
    const tile=sheet(fine?5:3,fine?6:3,(u,v)=>at(TAU*(i+1-u)/panels,v+.021*Math.sin(u*Math.PI)*Math.sin(v*Math.PI)),true);
    p.push({shape:tile,color:stripes[i%stripes.length],bone:J.skirt,glow:i%3===1?.06:0});
  }
  for(const [v,r,color] of [[.71,.017,"#eaa3a4"],[.97,.024,"#f1b995"],[1,.021,"#ab4560"]] as const){
    const pts=Array.from({length:25},(_,i)=>at(TAU*i/24,v,.005));
    p.push({shape:tube(pts,r,fine?37:24,5),color,bone:J.skirt,glow:.025});
  }
  const pip=new OctahedronGeometry(1,0);
  for(const i of [1,3,5,7,9,11,13,15]){
    const a=TAU*i/panels,v=.90+.033*Math.sin(i*2.9);
    p.push({shape:pip,at:at(a,v,.022),size:[.043,.064,.029],turn:[-.41,a,.25],color:GOLD,bone:J.skirt,glow:.09});
  }
}

function cape(p:Piece[],fine:boolean){
  const s=new Shape();
  s.moveTo(-.265,.416);s.quadraticCurveTo(-.318,.09,-.411,-.452);
  s.quadraticCurveTo(-.194,-.506,.011,-.451);s.quadraticCurveTo(.223,-.522,.402,-.411);
  s.quadraticCurveTo(.350,.121,.278,.412);s.closePath();
  p.push({shape:cast(s,.027,fine,.019),at:[0,1.316,-.573],turn:[.07,.014,.038],color:"#8d415e",bone:J.cape});
  for(const q of [-1,1])p.push({shape:tube([[q*.27,1.724,-.551],[q*.316,1.311,-.589],[q*.395,.880,-.615]],.018,11,5),color:BLUSH,bone:J.cape});
  const star=new Shape();
  for(let i=0;i<10;i++){
    const a=i*Math.PI/5,r=i%2?.094:.214;
    if(i===0)star.moveTo(0,r);else star.lineTo(r*Math.sin(a),r*Math.cos(a));
  }
  star.closePath();
  p.push({shape:cast(star,.025,fine,.009),at:[0,1.423,-.621],turn:[.09,Math.PI,0],color:GOLD,bone:J.cape});
}

export function draw(fine:boolean,hero=false):BufferGeometry{
  const p:Piece[]=[];
  const orb=new SphereGeometry(1,fine?13:9,fine?9:6);
  const small=new SphereGeometry(1,fine?9:7,fine?6:4);
  const limb=new CapsuleGeometry(.077,.397,2,fine?11:7);
  const leg=new CapsuleGeometry(.078,.415,2,fine?11:8);
  const chest=new LatheGeometry([[.308,.935],[.385,1.038],[.254,1.213],[.201,1.385],[.252,1.576],[.169,1.663]].map(([r,y])=>new Vector2(r,y)),fine?20:13);
  const donut=new TorusGeometry(1,.036,5,fine?19:12);
  p.push({shape:chest,size:[1,1,.81],color:PLUM,bone:J.body});
  p.push({shape:orb,at:[.003,1.496,.085],size:[.278,.171,.171],color:BLUSH,bone:J.body,turn:[-.05,.0,.104]});
  p.push({shape:donut,at:[0,1.344,.012],size:[.209,.191,.292],turn:[Math.PI/2,0,.025],color:GOLD,bone:J.body});
  p.push({shape:donut,at:[0,1.629,.011],size:[.173,.156,.247],turn:[Math.PI/2,0,.064],color:GOLD,bone:J.body});
  p.push({shape:new OctahedronGeometry(1,0),at:[0,1.548,.258],size:[.066,.105,.057],color:"#f9d99d",bone:J.body,glow:.11});
  for(const s of [-1,1]){
    const arm=s>0?J.armL:J.armR,bone=s>0?J.legL:J.legR,x=s*.169;
    p.push({shape:orb,at:[s*.304,1.524,.037],size:[.153,.111,.122],color:CHERRY,bone:arm,turn:[.021,0,-.33*s]});
    p.push({shape:limb,at:[s*.450,1.327,.073],turn:[-.26,0,.665*s],color:PEACH,bone:arm});
    p.push({shape:donut,at:[s*.544,1.171,.100],size:[.084,.084,.137],turn:[-.37,0,s*.47],color:GOLD,bone:arm});
    p.push({shape:small,at:[s*.579,1.079,.194],size:[.083,.111,.085],turn:[.073,0,.462*s],color:FOAM,bone:arm});
    p.push({shape:leg,at:[x*.92,.833,.002],size:[1,.87,1],turn:[-.071,0,-s*.137],color:PEACH,bone});
    p.push({shape:leg,at:[x,.498,.025],turn:[-.147,0,-s*.145],color:PALE,bone});
    p.push({shape:orb,at:[x+s*.021,.129,.157],size:[.108,.120,.217],turn:[.011,s*.201,.04],color:CHERRY,bone});
    p.push({shape:small,at:[x+s*.024,.068,.241],size:[.105,.066,.151],turn:[.03,s*.151,0],color:RUST,bone});
    p.push({shape:tube([[x-.07,.235,.092],[x+.005,.282,.109],[x+.079,.227,.074]],.011,7,4),color:GOLD,bone});
  }
  disk(p,fine);
  skirt(p,fine);
  if(hero)cape(p,fine);
  p.push(...face(fine).pieces);
  return piecesOf(p);
}

/** A hypnotic candy ribbon. Its pivot is the center at y=0. Wind +Z toward +X. */
export function spiral(fine:boolean):BufferGeometry{
  const t=(u:number,v:number,h=0):Point=>{
    const a=TAU*1.635*u;
    const r=.062+1.135*u+(v-.5)*(.084+.155*u);
    return [r*Math.sin(a),.031+.028*u+.016*Math.sin(v*Math.PI)+h,r*Math.cos(a)];
  };
  const p:Piece[]=[];
  for(const [a,b,color] of [[0,.37,"#bf345c"],[.37,.64,"#ffe4b4"],[.64,1,"#ed7b97"]] as const){
    p.push({shape:sheet(2,fine?57:34,(u,v)=>t(v,a+(b-a)*u),true),color,glow:.17});
  }
  for(const v of [0,1]){
    p.push({shape:tube(Array.from({length:25},(_,i)=>t(i/24,v,-.009)),.022,fine?54:34,5),color:v?PALE:CHERRY,glow:.12});
  }
  return piecesOf(p);
}
