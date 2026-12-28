/** A toy rocket cabin and its three separable enamel stages. Local +Z faces the crew. */
import {
  BoxGeometry,BufferGeometry,CylinderGeometry, ExtrudeGeometry,
  LatheGeometry, Matrix4, Shape, SphereGeometry, TorusGeometry, Vector2,
} from "three";
import { createFace,FACE } from "../../bricks/face.ts";
import { jointed,matte,piecesOf,type Piece } from "../../bricks/pieces.ts";

export const J={body:0,head:1,armL:2,armR:3,legL:4,legR:5,cape:6,finL:7,finR:8,nozzle:9} as const;
export const JOINT=[
  [0,.83,0],[0,1.46,0],[.859,1.284,-.065],[-.859,1.284,-.065],
  [.423,.413,.067],[-.423,.413,.067],[0,1.771,-.747],
  [.667,.729,-.105],[-.667,.729,-.105],[0,.31,0],
] as const;
export const TALL=3.22;
export const JOINTS=JOINT.length+FACE;
export const NOZZLE=[0,.071,0] as const;
export const PAINT={
  cream:"#f8e8ca",warm:"#f4c98c",coral:"#ec6a56",red:"#b84c58",deep:"#35476e",
  navy:"#415e89",sky:"#77bcd3",ice:"#c3f5f2",gold:"#f5bb6e",alloy:"#adbeca",
  steel:"#667890",chimney:"#243149",cape:"#8460a2",
};
export const MODULES=[
  {h:1.34,r:1.48,cap:1.19,palette:PAINT.coral},
  {h:1.16,r:1.21,cap:1.04,palette:PAINT.sky},
  {h:.92,r:1.04,cap:.92,palette:PAINT.cream},
] as const;
type Point=readonly[number,number,number];
type Poly=readonly[number,number];

function cast(profile:readonly Poly[],n:number,start=0,sweep=Math.PI*2){
  return new LatheGeometry(profile.map(([r,y])=>new Vector2(r,y)),n,start,sweep);
}

function rounded(points:readonly Poly[],cut=.17){
  const s=new Shape();
  const near=(a:Poly,b:Poly):Poly=>[a[0]+(b[0]-a[0])*cut,a[1]+(b[1]-a[1])*cut];
  s.moveTo(...near(points[0],points.at(-1)!));
  for(const [i,p] of points.entries()){
    const a=near(p,points[(i+points.length-1)%points.length]),b=near(p,points[(i+1)%points.length]);
    if(i)s.lineTo(...a);
    s.quadraticCurveTo(p[0],p[1],b[0],b[1]);
  }
  s.closePath();
  return s;
}

function enamel(points:readonly Poly[],depth:number,bevel:number,fine:boolean,cut=.16){
  const g=new ExtrudeGeometry(rounded(points,cut),{depth,bevelEnabled:true,bevelThickness:bevel,bevelSize:bevel,
    bevelSegments:fine?3:2,steps:1,curveSegments:fine?11:5});
  return g.translate(0,0,-depth/2);
}

function star(r:number,fine:boolean){
  return enamel(Array.from({length:10},(_,i)=>{
    const a=Math.PI/2+i*Math.PI/5,q=i%2?r*.48:r;
    return [q*Math.cos(a),q*Math.sin(a)] as const;
  }),.032,.014,fine,.086);
}

export function face(fine=true){
  const palette=createFace({first:JOINT.length,at:[0,1.647,.982],eye:.236,apart:.307,long:1.07,
    skin:"#8cb8ce",white:"#fff9e8",dark:"#272c49",brow:"#4f527d",mouth:{down:.363,wide:.285,out:.049,color:"#512841"},fine});
  const lower=new Matrix4().makeTranslation(0,-.031,-.004);
  return {pieces:palette.pieces,frame(...args:Parameters<typeof palette.frame>){
    palette.frame(...args);
    for(const i of [JOINT.length+6,JOINT.length+7])args[0][i].multiply(lower);
  }};
}

export function rocketMaterial(){
  const rig=jointed(JOINTS,{rim:.75,gloss:.49,tight:31}),compile=rig.material.onBeforeCompile,turned={value:0},heat={value:0};
  rig.material.customProgramCacheKey=()=>"Launchy brushed enamel";
  rig.material.onBeforeCompile=(shader,renderer)=>{
    compile.call(rig.material,shader,renderer);
    shader.uniforms.uLaunchyTurned=turned;
    shader.uniforms.uLaunchyHeat=heat;
    shader.vertexShader=shader.vertexShader
      .replace("void main() {","varying vec4 vLaunchEnamel;\nvoid main() {")
      .replace("#include <begin_vertex>","#include <begin_vertex>\nvLaunchEnamel=vec4(position,1.-step(9.9,aPiece.x));");
    shader.fragmentShader=shader.fragmentShader
      .replace("void main() {","uniform float uLaunchyTurned,uLaunchyHeat;\nvarying vec4 vLaunchEnamel;\nvoid main() {")
      .replace("//@surface",`
        vec3 launchPos = vLaunchEnamel.xyz;
        float brushed = launchPos.y*93. + sin(launchPos.x*21.)*.7;
        float fineGrain = cos(brushed) * (1.-smoothstep(1.,3.9,fwidth(brushed)));
        albedo *= 1. + fineGrain * vLaunchEnamel.w * .056;
        vec3 enamelTint = albedo*vec3(.63,.54,.77)+vec3(.073,.048,.108);
        albedo=mix(albedo,enamelTint,uLaunchyTurned*vLaunchEnamel.w*.59);
        albedo+=uLaunchyHeat*(1.-smoothstep(.09,.99,launchPos.y))*vec3(.25,.084,.009)*vLaunchEnamel.w;
        shine*=mix(.67,1.06,vLaunchEnamel.w);
      `);
  };
  return {...rig,turned,heat};
}

export const stageMaterial=()=>matte({rim:.67,gloss:.54,tight:29});

export function drawStage(index:number,fine:boolean):BufferGeometry {
  const s=MODULES[index]??MODULES[0], n=fine?44:24, h=s.h,r=s.r;
  const p:Piece[]=[
    {shape:cast([[0,.013],[r*.52,.013],[r*.58,.08],[r*.87,.12],[r,.23],[r,h*.61],[s.cap,h*.87],[s.cap,h-.027],[0,h-.027]],n),color:s.palette},
    {shape:cast([[r*.45,.007],[r*.47,.04],[r*.52,.118],[r*.51,.20],[r*.37,.28]],n),color:PAINT.deep},
    {shape:cast([[s.cap*.75,h-.02],[s.cap*.91,h-.02],[s.cap*.96,h],[s.cap,h+.015],[s.cap*.85,h+.049]],n),color:PAINT.alloy},
    {shape:cast([[r*.99,.23],[r*1.015,.255],[r*1.015,.343],[r*.99,.361]],n),color:PAINT.deep},
    {shape:cast([[r*.89,h*.66],[r*.99,h*.66],[r*.984,h*.70],[r*.89,h*.70]],n),color:PAINT.ice,glow:.18},
  ];
  const cab=new SphereGeometry(1,fine?14:8,8), peg=new CylinderGeometry(1,1,1,n);
  const fins=enamel([[.53*r,.82*h],[r*.865,.76*h],[r*1.24,.16*h],[r*1.34,.059*h],[.86*r,.091*h],[.74*r,.23*h]],.12,.055,fine);
  for(let i=0;i<16;i++){
    const a=i*Math.PI/8,z=Math.cos(a),x=Math.sin(a);
    p.push({shape:cab,at:[x*r*.996,.29,z*r*.996],size:[.057,.055,.057],color:i%2?PAINT.ice:PAINT.gold});
    if(i%2===0)p.push({shape:cab,at:[x*s.cap*.88,h-.015,z*s.cap*.88],size:[.081,.046,.077],color:PAINT.warm});
    if(index===0&&i%4===0)p.push({shape:fins,turn:[0,a,0],color:PAINT.red});
    if(index===1&&i%4===2){
      p.push({shape:peg,at:[x*r*.86,h*.47,z*r*.86],size:[.205,.61,.209],turn:[.08,a,0],color:PAINT.cream});
      p.push({shape:cab,at:[x*r*.866,h*.72,z*r*.866],size:[.192,.118,.192],color:PAINT.gold});
    }
  }
  for(const side of [-1,1]){
    p.push({shape:new BoxGeometry(r*.33,h*.19,.046),at:[side*r*.31,h*.48,r*.961],turn:[0,side*.2,0],color:PAINT.cream});
    p.push({shape:star(.122,fine),at:[side*r*.31,h*.48,r*.987],turn:[0,side*.2,0],color:PAINT.deep});
  }
  return piecesOf(p);
}

export function draw(fine:boolean,hero=false){
  const n=fine?42:23, ball=new SphereGeometry(1,fine?23:13,fine?14:9), rivet=new SphereGeometry(1,fine?13:8,7);
  const cyl=new CylinderGeometry(1,1,1,n), pin=new TorusGeometry(1,.074,8,n);
  const p:Piece[]=[];
  const puff=(at:Point,size:Point,color:string,bone:number,turn?:Point)=>p.push({shape:ball,at,size,color,bone,turn});
  const ring=(at:Point,size:Point,color:string,bone:number,glow=0)=>p.push({shape:pin,at,size,color,bone,glow,turn:[Math.PI/2,0,0]});
  const y0=hero ? .142 : 0;
  p.push(
    {shape:cast([[0,y0+.015],[.47,y0+.015],[.58,y0+.075],[.75,y0+.187],[.94,y0+.255],[.962,.52],[.979,1.31],[.963,1.96],[.90,2.10],[0,2.1]],n),color:PAINT.cream,bone:J.body},
    {shape:cast([[.9,2.08],[.915,2.16],[.867,2.27],[.753,2.47],[.554,2.74],[.326,2.982],[.136,3.145],[.043,3.171],[0,3.18]],n),color:PAINT.coral,bone:J.head},
    {shape:cast([[.896,.262],[.947,.268],[.971,.304],[.976,.441],[.944,.475]],n),color:PAINT.navy,bone:J.body},
    {shape:cast([[.954,.609],[.974,.620],[.974,.731],[.955,.739]],n),color:PAINT.coral,bone:J.body},
    {shape:cast([[.901,2.095],[.931,2.115],[.931,2.152],[.917,2.185],[.899,2.185]],n),color:PAINT.gold,bone:J.head},
    {shape:cast([[.43,y0+.063],[.55,y0+.063],[.572,y0+.14],[.512,y0+.26],[.426,y0+.296],[.399,y0+.251],[.378,y0+.092]],n),color:PAINT.deep,bone:J.nozzle},
    {shape:cast([[0,y0+.255],[.41,y0+.255],[.45,y0+.22]],n),color:PAINT.chimney,bone:J.nozzle,glow:.035},
  );
  ring([0,.325,0],[.938,.938,.49],PAINT.ice,J.body,.32);
  ring([0,.513,0],[.958,.958,.54],PAINT.alloy,J.body);
  ring([0,y0+.112,0],[.508,.508,.47],PAINT.gold,J.nozzle,.18);
  for(let i=0;i<12;i++){
    const a=i*Math.PI/6,x=Math.sin(a),z=Math.cos(a);
    p.push({shape:rivet,at:[x*.962,.415,z*.962],size:[.049,.047,.049],color:i%2?PAINT.ice:PAINT.alloy,bone:J.body});
  }
  for(const side of [-1,1]){
    const limb=side>0?J.armL:J.armR,fin=side>0?J.finL:J.finR;
    puff([.85*side,1.31,-.08],[.196,.237,.272],PAINT.red,limb);
    puff([1.031*side,1.112,-.013],[.162,.308,.172],PAINT.alloy,limb,[0,.17*side,.42*side]);
    puff([1.184*side,.895,.107],[.242,.208,.218],PAINT.warm,limb,[0,.09*side,.25*side]);
    for(let j=0;j<3;j++)puff([1.180*side+.098*(j-1),.863,.237],[.074,.091,.08],PAINT.cream,limb);
    p.push({shape:enamel([[.61,.869],[.77,.917],[1.341,.192],[1.331,.175],[.839,.308],[.702,.43]],.132,.053,fine),
      at:[0,0,-.13],turn:[0,side<0?Math.PI:0,0],color:PAINT.coral,bone:fin});
    p.push({shape:enamel([[.783,.644],[.908,.567],[1.178,.241],[.998,.286]],.049,.018,fine),
      at:[0,0,-.018],turn:[0,side<0?Math.PI:0,0],color:PAINT.gold,bone:fin});
    if(hero){
      const leg=side>0?J.legL:J.legR;
      puff([.408*side,.262,.096],[.237,.281,.257],PAINT.deep,leg);
      puff([.435*side,.156,.247],[.278,.149,.37],PAINT.red,leg,[0,side*.11,0]);
      puff([.439*side,.090,.29],[.278,.076,.352],PAINT.ice,leg,[0,side*.11,0]);
    }
  }

  // The face sits in a padded frost-blue viewport, with tiny bolts around the ring.
  puff([0,1.548,.732],[.797,.631,.228],PAINT.deep,J.head);
  puff([0,1.55,.835],[.713,.555,.203],PAINT.alloy,J.head);
  puff([0,1.546,.911],[.656,.515,.118],"#8bb7cd",J.head);
  p.push({shape:pin,at:[0,1.547,.991],size:[.676,.526,.34],color:PAINT.ice,bone:J.head,glow:.19});
  for(let i=0;i<12;i++){
    const a=i*Math.PI/6,x=.724*Math.sin(a),y=1.55+.566*Math.cos(a);
    p.push({shape:rivet,at:[x,y,.989- Math.abs(x)*.037],size:[.049,.048,.028],color:i%2?PAINT.cream:PAINT.gold,bone:J.head});
  }
  for(const side of [-1,1])puff([side*.493,1.401,1.007],[.096,.047,.026],"#ef9799",J.head,[0,side*.23,.13*side]);
  puff([0,1.48,1.034],[.112,.086,.061],PAINT.warm,J.head);
  p.push({shape:star(.138,fine),at:[0,2.466,.775],turn:[-.26,0,.08],color:PAINT.cream,bone:J.head});
  p.push(...face(fine).pieces);
  if(hero){
    p.push({shape:enamel([[-.52,1.846],[.515,1.835],[.677,.733],[.351,.551],[-.13,.657],[-.66,.579]],.039,.029,fine),
      at:[0,0,-.751],turn:[-.15,0,.012],color:PAINT.cape,bone:J.cape});
    p.push({shape:star(.197,fine),at:[0,1.181,-.986],color:PAINT.gold,bone:J.cape});
    puff([0,1.017,.992],[.231,.098,.072],PAINT.cape,J.body);
    puff([0,1.018,1.051],[.083,.074,.058],PAINT.gold,J.body);
  }
  return piecesOf(p);
}

export function drawMask(fine:boolean){
  const shape=new TorusGeometry(1,.151,7,fine?25:16),ball=new SphereGeometry(1,fine?15:9,8), color="#44406e", p:Piece[]=[];
  for(const side of [-1,1]){
    p.push({shape,at:[side*.307,1.648,1.092],size:[.222,.252,.18],turn:[0,.175*side,-.113*side],color,bone:J.head},
      {shape:ball,at:[side*.523,1.644,.971],size:[.164,.071,.141],turn:[0,.31*side,0],color,bone:J.head});
  }
  p.push({shape:ball,at:[0,1.633,1.093],size:[.134,.058,.044],color,bone:J.head});
  return piecesOf(p);
}
