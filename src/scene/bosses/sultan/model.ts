/** A three-tower sandcastle packed by hand and crowned with a scallop shell. */
import { BoxGeometry, BufferGeometry, CapsuleGeometry, CatmullRomCurve3, CylinderGeometry, ExtrudeGeometry,
  Float32BufferAttribute, Shape, SphereGeometry, TubeGeometry, Vector3 } from "three";
import { createFace, FACE } from "../../bricks/face.ts";
import { piecesOf, type Piece } from "../../bricks/pieces.ts";

type Point=readonly [number,number,number];
export const J={body:0,head:1,armL:2,armR:3,legL:4,legR:5,cape:6,towerL:7,towerR:8} as const;
export const JOINT=[[0,.68,-.032],[0,1.680,-.001],[1.12,1.489,.119],[-1.12,1.489,.119],
  [.565,.397,.338],[-.565,.397,.338],[0,2.034,-.583],[.926,.460,.042],[-.943,.452,-.089]] as const;
export const JOINTS=JOINT.length+FACE;
export const TALL=3.83;
export const WALL_SIZE=[4.40,1.08,.68] as const;

const {PI,sin,cos}=Math;
const SAND="#ddac71", PALE="#f1c58a", WET="#a16d4b", EARTH="#bd8b5d", GOLD="#e9b46f";
const DARK="#69494c", CORAL="#b95860", ROSE="#db827d", IVORY="#f4dbc0";
const JADE="#496f72", TEAL="#6d9990", INK="#594151";
const wire=(q:Point[],r:number,n:number,s:number)=>new TubeGeometry(new CatmullRomCurve3(q.map(v=>new Vector3(...v))),n,r,s);
const cut=(s:Shape,d:number,fine:boolean,b=.023)=>new ExtrudeGeometry(s,{depth:d,curveSegments:fine?7:4,
  bevelEnabled:b>0,bevelSize:b,bevelThickness:b,bevelSegments:fine?2:1});

export const face=(fine=true)=>createFace({
  first:JOINT.length,at:[0,2.393,.711],eye:.192,apart:.264,long:1.077,skin:"#d6a273",
  white:"#fff1ce",dark:"#453145",brow:"#6d4251",mouth:{down:.328,wide:.219,out:.084,color:"#743e50"},fine,
});

/** A mold leaves small dents and slumped grain along every ledge. */
function castSand(p:Piece[],at:Point,bone:number,profile:readonly (readonly [number,number,number,string])[],fine:boolean,seed:number){
  const n=fine?30:18;
  for(let tier=1;tier<profile.length;tier++){
    const xyz:number[]=[],index:number[]=[];
    for(const [rx,y,rz] of [profile[tier-1],profile[tier]]){
      for(let i=0;i<n;i++){
        const a=i*PI*2/n,loss=1+.019*sin(a*5+seed)+.014*cos(a*9+seed*1.7)+.010*sin(a*13+y*2.1);
        xyz.push(rx*sin(a)*loss,y+.014*sin(a*7+seed+y*2),rz*cos(a)*loss);
      }
    }
    for(let i=0;i<n;i++){
      const j=(i+1)%n;index.push(i,j,n+i,j,n+j,n+i);
    }
    const g=new BufferGeometry();g.setAttribute("position",new Float32BufferAttribute(xyz,3));
    g.setIndex(index);g.computeVertexNormals();
    p.push({shape:g,at,bone,color:profile[tier][3]});
  }
}

function chip(fine:boolean){
  const s=new Shape();
  s.moveTo(-.50,-.48);s.lineTo(.47,-.49);s.lineTo(.49,.305);s.lineTo(.389,.443);
  s.lineTo(.176,.480);s.lineTo(-.07,.420);s.lineTo(-.209,.477);s.lineTo(-.425,.443);s.closePath();
  return cut(s,.66,fine,.048);
}

/** Fan-shaped shell, widest at the ridged lip, front toward +Z. */
export function scallop(fine:boolean):BufferGeometry{
  const n=fine?29:17,bands=fine?6:4,xyz:number[]=[],index:number[]=[];
  for(let j=0;j<=bands;j++){
    const k=j/bands,r=.04+.96*k;
    for(let i=0;i<=n;i++){
      const s=i/n,a=(s-.5)*1.94,rib=cos(s*PI*18);
      xyz.push(.73*r*sin(a)*(1+.022*rib*k),-.441+.935*r*cos(a)*(1+.034*rib*k),
        .103*sin(k*PI)*cos(a)+.041*rib*k+.028*k);
    }
  }
  for(let j=0;j<bands;j++)for(let i=0;i<n;i++){
    const g=j*(n+1)+i;
    index.push(g,g+1,g+n+1,g+1,g+n+2,g+n+1);
  }
  const g=new BufferGeometry();g.setAttribute("position",new Float32BufferAttribute(xyz,3));
  g.setIndex(index);g.computeVertexNormals();
  return g;
}

function castle(p:Piece[],fine:boolean,block:BufferGeometry,ball:BufferGeometry){
  castSand(p,[0,0,-.061],J.body,[
    [1.236,.056,.817,WET],[1.325,.151,.882,WET],[1.304,.319,.875,EARTH],[1.224,.682,.841,SAND],
    [1.115,1.221,.741,SAND],[1.022,1.583,.704,PALE],[.981,1.683,.673,GOLD],[.003,1.679,.003,SAND],
  ],fine,1.03);
  castSand(p,[0,0,-.079],J.head,[
    [.65,1.370,.58,EARTH],[.771,1.603,.648,SAND],[.800,1.699,.729,SAND],[.739,2.029,.680,PALE],
    [.695,2.616,.662,SAND],[.716,2.757,.705,PALE],[.739,2.846,.713,GOLD],[.671,2.950,.652,PALE],
    [.556,2.949,.552,EARTH],[.534,2.840,.527,WET],[.002,2.820,.002,WET],
  ],fine,2.42);
  const arch=new Shape();
  arch.moveTo(-.321,-.492);arch.lineTo(.328,-.492);arch.lineTo(.314,.133);
  arch.quadraticCurveTo(.301,.395,0,.461);arch.quadraticCurveTo(-.296,.387,-.315,.137);arch.closePath();
  p.push({shape:cut(arch,.045,fine,.017),at:[0,.715,.747],turn:[-.118,0,.021],color:DARK,bone:J.body});
  const lintel:Point[]=[[-.347,.407,.804],[-.349,.841,.805],[-.240,1.101,.797],[.004,1.198,.787],
    [.257,1.098,.798],[.348,.838,.805],[.344,.405,.814]];
  p.push({shape:wire(lintel,.044,fine?28:17,5),color:GOLD,bone:J.body});
  const facial=new Shape();
  facial.moveTo(-.512,-.506);facial.lineTo(.503,-.506);facial.lineTo(.568,.269);
  facial.lineTo(.416,.428);facial.lineTo(-.443,.453);facial.lineTo(-.563,.303);facial.closePath();
  p.push({shape:cut(facial,.144,fine,.045),at:[0,2.260,.465],turn:[.037,.011,.019],color:PALE,bone:J.head});
  p.push({shape:ball,at:[0,2.250,.735],size:[.119,.086,.084],color:GOLD,bone:J.head});
  for(const s of [-1,1]){
    p.push({shape:ball,at:[s*.465,2.212,.652],size:[.109,.072,.040],color:ROSE,bone:J.head});
    p.push({shape:wire([[s*.526,.332,.746],[s*.714,.453,.659],[s*.904,.470,.542],[s*1.067,.397,.403]],
      .027,fine?15:8,4),color:EARTH,bone:J.body});
  }
  for(const i of [0,1,2,3,4,5,6]){
    const a=i*PI*2/7+.17,y=2.997+.055*sin(i*2.4);
    p.push({shape:block,at:[.639*sin(a),y,-.080+.624*cos(a)],size:[.229,.383,.347],
      turn:[.029*cos(i),a,.057*sin(i)],color:i%3?PALE:SAND,bone:J.head});
  }
}

function towers(p:Piece[],fine:boolean,block:BufferGeometry,shell:BufferGeometry){
  for(const side of [-1,1]){
    const bone=side>0?J.towerL:J.towerR;
    const x=side*(side>0?.949:1.003),z=side>0?.083:-.141,h=side>0?.96:1;
    castSand(p,[x,0,z],bone,[
      [.445,.082,.516,WET],[.487,.192,.542,WET],[.432,.391,.466,EARTH],[.356,1.581*h,.378,SAND],
      [.395,1.749*h,.422,PALE],[.461,1.866*h,.434,GOLD],[.413,1.978*h,.398,PALE],
      [.330,1.982*h,.327,EARTH],[.321,1.862*h,.323,WET],[.001,1.854*h,.001,WET],
    ],fine,.67*side+.19);
    for(let j=0;j<6;j++){
      const a=j*PI/3+.36*side;
      p.push({shape:block,at:[x+.362*sin(a),(1.999+.060*sin(j*1.67))*h,z+.350*cos(a)],
        size:[.211,.336,.326],turn:[0,a,.061*side],color:j%2?SAND:PALE,bone});
    }
    p.push({shape:shell,at:[x,1.404*h,z+.384],size:[.43,.426,.42],turn:[.09,.08*side,.261*side],
      color:side>0?TEAL:ROSE,bone});
  }
}

function shells(p:Piece[],fine:boolean,shell:BufferGeometry,ball:BufferGeometry){
  p.push({shape:ball,at:[0,3.415,.332],size:[.491,.361,.142],turn:[-.120,0,-.069],color:CORAL,bone:J.head});
  p.push({shape:shell,at:[-.013,3.442,.468],size:[.909,.739,.69],turn:[-.095,0,-.069],color:IVORY,bone:J.head});
  p.push({shape:ball,at:[-.023,3.252,.535],size:[.095,.096,.065],color:CORAL,bone:J.head});
  for(const [i,s] of [-1,1].entries()){
    p.push({shape:shell,at:[s*.558,1.149,.725],size:[.291,.345,.43],turn:[-.119,.209*s,.28*s],
      color:i?ROSE:TEAL,bone:J.body});
  }
}

function limbs(p:Piece[],fine:boolean,ball:BufferGeometry){
  const sleeve=new CapsuleGeometry(.155,.339,2,fine?11:7);
  const cuff=new CylinderGeometry(.163,.150,.106,fine?14:9);
  for(const s of [-1,1]){
    const a=s>0?J.armL:J.armR,l=s>0?J.legL:J.legR;
    p.push({shape:sleeve,at:[s*1.331,1.352,.253],turn:[-.401,0,s*.657],color:SAND,bone:a});
    p.push({shape:cuff,at:[s*1.455,1.215,.385],turn:[-.354,0,s*.685],color:JADE,bone:a});
    p.push({shape:ball,at:[s*1.552,1.133,.461],size:[.185,.141,.158],color:PALE,bone:a});
    p.push({shape:ball,at:[s*1.510,1.107,.546],size:[.099,.080,.077],color:EARTH,bone:a});
    p.push({shape:cuff,at:[s*.554,.296,.351],size:[1.204,1.773,1.212],color:WET,bone:l});
    p.push({shape:ball,at:[s*.565,.159,.547],size:[.286,.158,.311],color:SAND,bone:l});
    p.push({shape:ball,at:[s*.564,.114,.663],size:[.269,.076,.212],color:EARTH,bone:l});
  }
}

function cape(p:Piece[],fine:boolean){
  const s=new Shape();
  s.moveTo(-.493,.490);s.quadraticCurveTo(-.549,-.067,-.688,-.555);
  s.quadraticCurveTo(-.332,-.664,-.034,-.566);s.quadraticCurveTo(.378,-.696,.706,-.538);
  s.quadraticCurveTo(.539,-.048,.491,.493);s.closePath();
  p.push({shape:cut(s,.047,fine,.022),at:[0,1.543,-.842],turn:[.254,.028,-.020],color:JADE,bone:J.cape});
  for(const side of [-1,1])p.push({shape:wire([[side*.49,2.021,-.718],[side*.552,1.536,-.842],[side*.687,1.001,-.988]],
    .026,fine?15:10,5),color:TEAL,bone:J.cape});
  const star=new Shape();
  for(let i=0;i<10;i++){
    const a=i*PI/5,r=i%2?.119:.274;
    if(i===0)star.moveTo(0,r);else star.lineTo(r*sin(a),r*cos(a));
  }
  star.closePath();
  p.push({shape:cut(star,.031,fine,.014),at:[-.011,1.576,-.907],turn:[.258,PI,-.022],color:GOLD,bone:J.cape});
}

export function draw(fine:boolean,hero=false):BufferGeometry{
  const p:Piece[]=[],block=chip(fine),shell=scallop(fine),ball=new SphereGeometry(1,fine?12:8,fine?8:5);
  castle(p,fine,block,ball);towers(p,fine,block,shell);shells(p,fine,shell,ball);limbs(p,fine,ball);
  if(hero)cape(p,fine);
  p.push(...face(fine).pieces);
  return piecesOf(p);
}

/** A printed parapet. Its base is y0 and the shell inlays face +Z. */
export function sandwall(fine:boolean):BufferGeometry{
  const s=new Shape();
  s.moveTo(-2.16,.041);s.lineTo(2.16,.042);s.lineTo(2.097,.697);s.lineTo(2.065,.964);
  s.lineTo(1.685,1.042);s.lineTo(1.640,.754);s.lineTo(1.189,.788);s.lineTo(1.134,1.022);
  s.lineTo(.633,1.044);s.lineTo(.600,.763);s.lineTo(.139,.765);s.lineTo(.101,1.047);
  s.lineTo(-.425,1.029);s.lineTo(-.493,.771);s.lineTo(-.903,.781);s.lineTo(-.963,1.015);
  s.lineTo(-1.433,1.036);s.lineTo(-1.480,.772);s.lineTo(-1.835,.744);s.lineTo(-1.859,.976);
  s.lineTo(-2.065,.963);s.closePath();
  const base=new BoxGeometry(),shell=scallop(fine);
  const p:Piece[]=[
    {shape:cut(s,.521,fine,.046),at:[0,0,-.261],color:SAND},
    {shape:base,at:[0,.123,.283],size:[4.284,.142,.094],color:WET},
    {shape:wire([[-2.096,.315,.278],[-1.178,.340,.303],[-.185,.302,.304],[.921,.367,.306],[2.096,.327,.277]],
      .031,fine?27:15,5),color:EARTH},
  ];
  for(const [i,x] of [-1.27,-.114,1.073].entries()){
    p.push({shape:shell,at:[x,.513,.315],size:[.30,.352,.268],turn:[0,0,.122*cos(i*2)],color:i===1?ROSE:IVORY});
  }
  const g=piecesOf(p);
  g.computeBoundingBox();
  const {min,max}=g.boundingBox!;
  g.translate(-(min.x+max.x)/2,-min.y,-(min.z+max.z)/2);
  g.scale(WALL_SIZE[0]/(max.x-min.x),WALL_SIZE[1]/(max.y-min.y),WALL_SIZE[2]/(max.z-min.z));
  return g;
}
