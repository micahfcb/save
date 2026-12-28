/** Sir Straightline is a veined-marble clockwork rook on gold roller skates. */
import {
  BoxGeometry,BufferGeometry,CatmullRomCurve3,CylinderGeometry,ExtrudeGeometry,LatheGeometry,
  Matrix4,Shape,SphereGeometry,TorusGeometry,TubeGeometry,Vector2,Vector3,
} from "three";
import { createFace,FACE } from "../../bricks/face.ts";
import { jointed,matte,piecesOf,type Piece } from "../../bricks/pieces.ts";

export const J={body:0,head:1,armL:2,armR:3,legL:4,legR:5,cape:6,key:7,crown:8,
  frontL:9,backL:10,frontR:11,backR:12,gauge:13} as const;
export const JOINT=[
  [0,.73,0],[0,1.86,0],[.746,1.71,-.063],[-.746,1.71,-.063],
  [.486,.452,0],[-.486,.452,0],[0,1.92,-.587],[0,1.21,-.711],[0,2.77,0],
  [.501,.16,.518],[.50,.16,-.516],[-.501,.16,.518],[-.50,.16,-.516],[0,1.204,.678],
] as const;
export const TALL=3.42;
export const JOINTS=JOINT.length+FACE;
export const MARBLE={
  stone:"#795a78",dark:"#524662",cut:"#66536e",light:"#a686a0",rose:"#bf9da7",vein:"#d0b3c0",
  brass:"#d9aa62",bronze:"#996343",gold:"#f6d08d",white:"#fff4db",
  teal:"#498c90",glass:"#77b8ae",cape:"#7d75a3",night:"#393351",
};
const PI=Math.PI,HORIZONTAL=[-PI/2,0,0] as const, WHEEL=[0,0,PI/2] as const;
type Point=readonly[number,number,number];
type Corner=readonly[number,number];

function turnedProfile(c:readonly Corner[],n:number){
  return new LatheGeometry(c.map(([r,y])=>new Vector2(r,y)),n);
}
function beveled(c:readonly Corner[],depth:number,r:number,fine:boolean,corner=.12){
  const s=new Shape(), mix=(a:Corner,b:Corner):Corner=>[a[0]+(b[0]-a[0])*corner,a[1]+(b[1]-a[1])*corner];
  s.moveTo(...mix(c[0],c.at(-1)!));
  for(const [i,v] of c.entries()){
    const a=mix(v,c[(i+c.length-1)%c.length]),b=mix(v,c[(i+1)%c.length]);
    if(i)s.lineTo(...a);
    s.quadraticCurveTo(v[0],v[1],b[0],b[1]);
  }
  s.closePath();
  return new ExtrudeGeometry(s,{depth,bevelEnabled:true,bevelSize:r,bevelThickness:r,bevelSegments:fine?3:2,steps:1,curveSegments:fine?10:5}).translate(0,0,-depth/2);
}
function star(r:number,fine:boolean){
  return beveled(Array.from({length:10},(_,i)=>{
    const a=PI*.5+i*PI/5,k=i%2?r*.46:r;
    return [k*Math.cos(a),k*Math.sin(a)] as const;
  }),.034,.01,fine,.087);
}

export function face(fine=true){
  const pane=createFace({first:JOINT.length,at:[0,2.224,.792],eye:.215,apart:.255,long:1.13,
    skin:"#b28da2",white:"#ffefd8",dark:"#3b3352",brow:"#5f425a",mouth:{down:.322,wide:.254,out:.046,color:"#57314d"},fine});
  const brow=new Matrix4().makeTranslation(0,-.042,-.008);
  return {pieces:pane.pieces,frame(...args:Parameters<typeof pane.frame>){
    pane.frame(...args);
    for(const i of [JOINT.length+6,JOINT.length+7])args[0][i].multiply(brow);
  }};
}

export function marbleMaterial(){
  const out=jointed(JOINTS,{rim:.66,gloss:.57,tight:34}),compile=out.material.onBeforeCompile;
  const wet={value:0},turned={value:0};
  out.material.customProgramCacheKey=()=>"Rook marble and clockwork";
  out.material.onBeforeCompile=(shader,renderer)=>{
    compile.call(out.material,shader,renderer);
    shader.uniforms.uRookWet=wet;shader.uniforms.uRookTurned=turned;
    shader.vertexShader=shader.vertexShader
      .replace("void main() {","varying vec4 vRookMarble;\nvoid main() {")
      .replace("#include <begin_vertex>","#include <begin_vertex>\nvRookMarble=vec4(position,1.-step(13.9,aPiece.x));");
    shader.fragmentShader=shader.fragmentShader
      .replace("void main() {","uniform float uRookWet,uRookTurned;\nvarying vec4 vRookMarble;\nvoid main() {")
      .replace("//@surface",`
        vec3 stonePoint=vRookMarble.xyz;
        float stoneMask=smoothstep(.002,.061,albedo.b-albedo.g)*smoothstep(-.031,.081,albedo.b-albedo.r+.023)*vRookMarble.w;
        float fault=stonePoint.x*9.1-stonePoint.y*3.8+stonePoint.z*6.3+.91*sin(stonePoint.y*10.5+stonePoint.z*7.1);
        float veinA=1.-smoothstep(.055,.19,abs(sin(fault+.22*sin(stonePoint.z*18.+stonePoint.x*8.))));
        float veinB=1.-smoothstep(.05,.15,abs(sin(fault*.53+.93*sin(stonePoint.x*7.3))));
        float grain=sin(stonePoint.y*62.+stonePoint.x*32.)*sin(stonePoint.z*58.);
        albedo*=1.+stoneMask*.20*grain*(1.-smoothstep(.78,3.,fwidth(fault)));
        albedo=mix(albedo,vec3(.54,.33,.5),stoneMask*(.25*veinA+.14*veinB));
        float cool=uRookWet*vRookMarble.w;
        albedo=mix(albedo,albedo*vec3(.71,.88,1.08)+vec3(.021,.055,.088),cool*.84);
        albedo=mix(albedo,albedo*vec3(.55,.63,.84)+vec3(.055,.065,.092),uRookTurned*vRookMarble.w*.74);
        shine*=1.+cool*.53;
      `);
  };
  return {...out,wet,turned};
}

export function draw(fine:boolean,hero=false):BufferGeometry{
  const n=fine?43:25,ball=new SphereGeometry(1,fine?22:13,fine?16:10);
  const cyl=new CylinderGeometry(1,1,1,n),bead=new SphereGeometry(1,fine?13:8,7), plate=new TorusGeometry(1,.097,8,n);
  const strip=new BoxGeometry(),p:Piece[]=[];
  const lump=(at:Point,size:Point,color:string,bone:number,turn?:Point)=>p.push({shape:ball,at,size,color,bone,turn});
  const rim=(at:Point,size:Point,color:string,bone:number,glow=0)=>p.push({shape:plate,at,size,color,bone,glow,turn:HORIZONTAL});
  p.push(
    {shape:turnedProfile([[0,.399],[.725,.399],[.897,.461],[.902,.532],[.856,.631],[.787,.696],[.701,.802],[.649,.92],[.605,1.162],[.597,1.424],[.627,1.81],[.67,2.105],[.705,2.339],[.737,2.452],[.825,2.57],[.84,2.687],[0,2.708]],n),color:MARBLE.stone,bone:J.body},
    {shape:turnedProfile([[.73,.466],[.877,.466],[.913,.499],[.913,.584],[.859,.635],[.812,.65]],n),color:MARBLE.dark,bone:J.body},
    {shape:turnedProfile([[.695,2.541],[.848,2.54],[.893,2.575],[.921,2.655],[.912,2.788],[.861,2.836],[.72,2.844],[.698,2.797]],n),color:MARBLE.cut,bone:J.crown},
    {shape:turnedProfile([[0,2.745],[.715,2.745],[.757,2.809],[.713,2.869],[0,2.887]],n),color:MARBLE.dark,bone:J.crown},
    {shape:turnedProfile([[.62,1.631],[.641,1.641],[.659,1.67],[.657,1.708],[.629,1.72]],n),color:MARBLE.brass,bone:J.body},
  );
  rim([0,.561,0],[.873,.873,.58],MARBLE.brass,J.body);
  rim([0,.694,0],[.765,.765,.54],MARBLE.light,J.body);
  rim([0,2.622,0],[.873,.873,.53],MARBLE.brass,J.crown);
  rim([0,2.775,0],[.857,.857,.42],MARBLE.rose,J.crown);
  const tooth=beveled([[-.266,-.18],[-.272,.188],[-.232,.249],[.228,.249],[.268,.191],[.267,-.18]],.315,.047,fine);
  const chipped=beveled([[-.263,-.18],[-.274,.188],[-.232,.231],[.029,.206],[.109,.111],[.202,.106],[.163,.021],[.265,-.018],[.268,-.155]],.315,.031,fine);
  for(let i=0;i<6;i++){
    const a=i*PI/3, x=.747*Math.sin(a), z=.747*Math.cos(a);
    p.push({shape:i===1?chipped:tooth,at:[x,3.099,z],turn:[0,a,0],color:i===1?MARBLE.light:MARBLE.stone,bone:J.crown});
    p.push({shape:bead,at:[x*1.197,2.675,z*1.197],size:[.054,.05,.042],color:MARBLE.gold,bone:J.crown});
  }
  for(const [i,c] of [[0,[[.619,3.22,.565],[.661,3.115,.592],[.626,3.039,.596],[.685,2.973,.546]]],
    [1,[[-.18,3.254,.922],[-.098,3.177,.945],[-.151,3.08,.951],[-.133,3.028,.944]]]] as [number,number[][]][]){
    const curve=new CatmullRomCurve3(c.map(v=>new Vector3(v[0],v[1],v[2])));
    p.push({shape:new TubeGeometry(curve,fine?12:7,.014,5),color:i?MARBLE.vein:MARBLE.dark,bone:J.crown});
  }

  // Clock face at the chest and a brass key that spins as he rolls.
  lump([0,1.204,.651],[.321,.315,.13],MARBLE.night,J.body);
  lump([0,1.204,.742],[.281,.276,.077],MARBLE.glass,J.gauge);
  p.push({shape:plate,at:[0,1.204,.784],size:[.287,.285,.24],color:MARBLE.brass,bone:J.gauge});
  for(let j=0;j<12;j++){
    const a=j*PI/6;
    p.push({shape:strip,at:[.216*Math.sin(a),1.206+.213*Math.cos(a),.807],size:[.023,.044,.014],turn:[0,0,-a],color:MARBLE.white,bone:J.gauge});
  }
  p.push(
    {shape:strip,at:[.059,1.249,.834],size:[.149,.022,.029],turn:[0,0,.69],color:MARBLE.night,bone:J.gauge},
    {shape:strip,at:[-.041,1.17,.831],size:[.107,.026,.029],turn:[0,0,.66],color:MARBLE.night,bone:J.gauge},
    {shape:bead,at:[0,1.206,.843],size:.043,color:MARBLE.gold,bone:J.gauge},
    {shape:cyl,at:[0,1.22,-.751],size:[.108,.32,.106],turn:[PI/2,0,0],color:MARBLE.bronze,bone:J.key},
    {shape:plate,at:[.193,1.272,-.974],size:[.153,.116,.228],turn:[0,.023,-.11],color:MARBLE.gold,bone:J.key},
    {shape:plate,at:[-.193,1.272,-.974],size:[.153,.116,.228],turn:[0,-.023,.11],color:MARBLE.gold,bone:J.key},
  );
  lump([0,1.24,-.973],[.166,.12,.064],MARBLE.bronze,J.key);

  const skate=beveled([[-.83,.16],[-.767,.272],[-.53,.345],[.48,.348],[.71,.292],[.921,.168],[.79,.098],[-.687,.097]],.25,.04,fine).rotateY(-PI/2);
  for(const s of [-1,1]){
    const arm=s>0?J.armL:J.armR,boot=s>0?J.legL:J.legR;
    lump([.734*s,1.758,-.029],[.226,.227,.247],MARBLE.brass,arm);
    lump([.895*s,1.508,.064],[.181,.324,.21],MARBLE.cut,arm,[0,.15*s,.24*s]);
    lump([1.033*s,1.304,.196],[.207,.203,.241],MARBLE.gold,arm,[.06,0,.23*s]);
    lump([1.069*s,1.234,.311],[.166,.123,.148],MARBLE.brass,arm);
    for(let j=0;j<3;j++)lump([1.057*s+.082*(j-1),1.33,.379],[.052,.059,.056],MARBLE.gold,arm);
    lump([.487*s,.435,.036],[.289,.243,.344],MARBLE.dark,boot);
    p.push({shape:skate,at:[.499*s,0,0],color:MARBLE.brass,bone:boot});
    for(const front of [true,false]){
      const id=s>0?(front?J.frontL:J.backL):(front?J.frontR:J.backR),[,y,z]=JOINT[id];
      p.push({shape:cyl,at:[s*.54,y,z],size:[.155,.197,.155],turn:WHEEL,color:MARBLE.bronze,bone:id});
      p.push({shape:plate,at:[s*.653,y,z],size:[.128,.128,.111],turn:[0,PI/2,0],color:MARBLE.gold,bone:id});
      for(let i=0;i<4;i++){
        const a=i*PI/2;p.push({shape:bead,at:[s*.670,y+.074*Math.cos(a),z+.074*Math.sin(a)],size:[.024,.019,.019],color:MARBLE.white,bone:id});
      }
    }
  }

  // Gold border around the carved face, and a quiet old-fashioned bronze moustache.
  lump([0,2.151,.626],[.566,.511,.201],MARBLE.night,J.head);
  lump([0,2.155,.726],[.503,.472,.128],MARBLE.rose,J.head);
  p.push({shape:plate,at:[0,2.148,.827],size:[.512,.465,.277],color:MARBLE.brass,bone:J.head});
  for(const d of [-1,1]){
    lump([d*.384,2.050,.842],[.103,.053,.043],MARBLE.gold,J.head);
    const st=new CatmullRomCurve3([new Vector3(d*.059,1.99,.849),new Vector3(d*.123,2.009,.893),
      new Vector3(d*.211,1.994,.886),new Vector3(d*.285,2.006,.86)]);
    p.push({shape:new TubeGeometry(st,fine?13:8,.028,fine?8:5),color:MARBLE.dark,bone:J.head});
  }
  lump([0,2.05,.882],[.111,.088,.064],MARBLE.light,J.head);
  p.push(...face(fine).pieces);
  if(hero){
    p.push({shape:beveled([[-.47,1.891],[.49,1.90],[.62,.731],[.29,.632],[-.23,.72],[-.62,.632]],.03,.025,fine),
      at:[0,0,-.643],turn:[-.14,0,-.03],color:MARBLE.cape,bone:J.cape});
    p.push({shape:star(.185,fine),at:[0,1.279,-.788],color:MARBLE.gold,bone:J.cape});
    lump([0,1.743,.626],[.218,.055,.099],MARBLE.cape,J.body);
    lump([0,1.738,.723],[.087,.072,.054],MARBLE.gold,J.body);
  }
  return piecesOf(p);
}

export function drawMask(fine:boolean){
  const rim=new TorusGeometry(1,.152,8,fine?25:16),puff=new SphereGeometry(1,fine?15:9,9),color="#483d64",p:Piece[]=[];
  for(const s of [-1,1]){
    p.push({shape:rim,at:[s*.255,2.224,.912],size:[.21,.231,.18],turn:[0,s*.22,-.098*s],color,bone:J.head},
      {shape:puff,at:[s*.467,2.226,.828],size:[.136,.072,.128],turn:[0,s*.23,0],color,bone:J.head});
  }
  p.push({shape:puff,at:[0,2.217,.917],size:[.113,.049,.054],color,bone:J.head});
  return piecesOf(p);
}

export const KNIGHT_TALL=1.95;
export const KNIGHT_RADIUS=.65;
export const knightMaterial=()=>matte({gloss:.52,tight:24,rim:.62});
/** The pale mint knight shares the garden's toy chess scale and faces local +Z. */
export function drawKnight(fine:boolean){
  const n=fine?32:18,p:Piece[]=[],bead=new SphereGeometry(1,fine?14:8,8);
  const profile=beveled([[-.45,.40],[-.53,.82],[-.445,1.15],[-.314,1.55],[-.32,1.833],
    [-.213,1.94],[-.095,1.759],[.025,1.836],[.095,1.69],[.269,1.573],[.512,1.39],[.574,1.163],
    [.433,1.084],[.259,1.135],[.207,.921],[.287,.741],[.467,.421]],.456,.063,fine);
  profile.rotateY(-PI/2);
  p.push(
    {shape:turnedProfile([[0,.009],[.529,.009],[.63,.077],[.648,.136],[.60,.249],[.498,.354],[.44,.422],[0,.424]],n),color:MARBLE.teal},
    {shape:turnedProfile([[.53,.08],[.64,.085],[.658,.108],[.656,.155],[.638,.18],[.55,.18]],n),color:MARBLE.brass},
    {shape:profile,color:"#9cc9bb"},
    {shape:bead,at:[0,1.217,.465],size:[.278,.182,.169],color:"#badbca"},
    {shape:bead,at:[0,1.485,.225],size:[.273,.249,.257],color:"#9acdbc"},
    {shape:new TorusGeometry(.339,.073,8,n),at:[0,.406,0],size:[1.185,1.285,.85],turn:HORIZONTAL,color:MARBLE.gold},
  );
  for(const s of [-1,1]){
    p.push({shape:bead,at:[s*.289,1.478,.251],size:[.084,.081,.062],color:"#eaf5db"},
      {shape:bead,at:[s*.347,1.48,.268],size:[.034,.046,.036],color:MARBLE.night},
      {shape:bead,at:[s*.112,1.264,.611],size:[.043,.032,.027],turn:[.16,s*.13,0],color:MARBLE.teal},
      {shape:bead,at:[s*.139,1.861,-.086],size:[.096,.136,.094],turn:[-.21,0,s*-.12],color:"#6cafa5"},
      {shape:bead,at:[s*.138,1.875,-.022],size:[.057,.083,.036],turn:[-.17,0,s*-.12],color:"#b7dac8"},
      {shape:bead,at:[s*.299,1.212,.438],size:[.049,.05,.047],color:MARBLE.teal},
      {shape:star(.135,fine),at:[s*.296,.864,-.08],turn:[0,PI/2*s,0],color:MARBLE.gold});
    const strand=new CatmullRomCurve3([new Vector3(.278*s,1.265,.456),new Vector3(.302*s,1.137,.208),
      new Vector3(.308*s,1.088,-.047),new Vector3(.253*s,1.011,-.178)]);
    p.push({shape:new TubeGeometry(strand,fine?15:8,.034,7),color:MARBLE.brass});
  }
  for(let i=0;i<7;i++){
    p.push({shape:bead,at:[0,1.63-i*.145,-.327-i*.022],size:[.225,.146,.196],color:i%2?"#579a95":"#609f98",turn:[-.32,0,0]});
  }
  return piecesOf(p);
}
