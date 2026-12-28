/** The big pillow in pinstriped pajamas, with metres measured up from his slippers. */
import {
  BufferGeometry, CatmullRomCurve3, ExtrudeGeometry, Float32BufferAttribute, Matrix4,
  Shape, SphereGeometry, TorusGeometry, TubeGeometry, Vector3,
} from "three";
import { createFace, FACE } from "../../bricks/face.ts";
import { jointed, piecesOf, type Piece } from "../../bricks/pieces.ts";

export const J={body:0,head:1,armL:2,armR:3,legL:4,legR:5,cape:6,cap:7,tip:8,chin:9} as const;
export const JOINT=[
  [0,.917,0],[0,1.969,.009],[1.005,1.771,-.025],[-1.005,1.771,-.025],
  [.523,.56,.066],[-.523,.56,.066],[0,1.941,-.52],
  [0,3.189,.026],[.764,3.39,-.122],[0,2.193,.283],
] as const;
export const TALL=3.84;
const LIDS=JOINT.length+FACE;
export const JOINTS=LIDS+2;
export const CLOTH={
  white:"#fff0dc",pearl:"#f8e1d7",edge:"#ddc0cc",cap:"#6b72ad",
  navy:"#575d98",stripe:"#8eacd6",ice:"#d7edeb",pink:"#efa3ae",
  stitch:"#c9a1ae",gold:"#f7cb92",cape:"#9a61a0",dusk:"#584478",
};
type Point=readonly[number,number,number];

export function face(fine=true){
  const look=createFace({
    first:JOINT.length,at:[0,2.751,.685],eye:.247,apart:.345,long:1.03,
    skin:CLOTH.white,white:"#fffdf5",dark:"#392d4f",brow:"#99708f",
    mouth:{down:.45,wide:.382,out:.16,color:"#4b2945"},fine,
  });
  const lip=new SphereGeometry(1,fine?20:12,9);
  const seam=new TubeGeometry(new CatmullRomCurve3([
    new Vector3(-.177,.051,.009),new Vector3(-.1,.004,.026),new Vector3(0,-.012,.036),
    new Vector3(.11,.011,.022),new Vector3(.169,.054,.003),
  ]),fine?19:10,.024,7);
  const pieces:Piece[]=[
    ...look.pieces,
    {shape:seam,color:"#865d83",bone:LIDS},{shape:seam,color:"#865d83",bone:LIDS+1},
    {shape:lip,at:[.01,-.116,.069],size:[.183,.083,.019],color:"#f99fb2",bone:JOINT.length+8},
    {shape:lip,at:[0,.169,.061],size:[.151,.027,.017],color:"#fff1d6",bone:JOINT.length+8},
  ];
  const brow=new Matrix4().makeTranslation(0,-.051,-.023);
  const lid=new Matrix4(),size=new Vector3();
  let closed=0;
  return {pieces,frame(...args:Parameters<typeof look.frame>){
    look.frame(...args);
    for(const j of [JOINT.length+6,JOINT.length+7]) args[0][j].multiply(brow);
    const sigh=args[2]==="shout";
    closed+=((args[2]==="asleep"?1:0)-closed)*(args[5]??.6);
    for(const side of [-1,1]){
      const i=side>0?0:1;
      const show=Math.max(.001,closed*closed);
      args[0][LIDS+i].copy(args[1]).multiply(lid.makeTranslation(side*.345,2.744,.817)).scale(size.setScalar(show));
      const open=Math.max(.001,1-closed);
      for(const index of [i,i+2,i+4])args[0][JOINT.length+index].scale(size.set(open,open*(sigh ? .74 : 1),open));
      if(sigh)args[0][JOINT.length+6+i].multiply(lid.makeRotationZ(-side*look.now.tilt*.93));
    }
    if(look.now.open<.055)args[0][JOINT.length+8].scale(size.setScalar(.001));
  }};
}

export function clothMaterial(){
  const out=jointed(JOINTS,{rim:.62,gloss:.34,tight:14}),compile=out.material.onBeforeCompile;
  const turned={value:0};
  out.material.customProgramCacheKey=()=>"Big Yawn satin";
  out.material.onBeforeCompile=(shader,renderer)=>{
    compile.call(out.material,shader,renderer);
    shader.uniforms.uYawnTurned=turned;
    shader.vertexShader=shader.vertexShader
      .replace("void main() {","varying vec4 vYawnFiber;\nvoid main() {")
      .replace("mat4 joint = uBone[int(aPiece.x + .5)];", `
        mat4 joint = uBone[int(aPiece.x + .5)];
        if (aPiece.x > 6.5 && aPiece.x < 8.5) {
          float sleepyTip = smoothstep(.25, 1.26, position.x);
          joint = uBone[7] * (1. - sleepyTip) + uBone[8] * sleepyTip;
        }
      `)
      .replace("#include <begin_vertex>","#include <begin_vertex>\nvYawnFiber=vec4(position,1.-step(9.9,aPiece.x));");
    shader.fragmentShader=shader.fragmentShader
      .replace("void main() {","uniform float uYawnTurned;\nvarying vec4 vYawnFiber;\nvoid main() {")
      .replace("//@surface",`
        vec3 satinThread = vYawnFiber.xyz * vec3(89., 103., 79.);
        vec3 weave = cos(satinThread);
        float threadArea = length(fwidth(satinThread));
        float sew = vYawnFiber.w * (1. - smoothstep(.98, 3.28, threadArea));
        albedo *= 1. + sew * dot(vec3(weave.x * weave.y, weave.y * weave.z, weave.z * weave.x), vec3(.073));
        albedo = mix(albedo,albedo*vec3(.67,.53,.79)+vec3(.075,.06,.091),uYawnTurned*vYawnFiber.w*.76);
        shine *= mix(.53,.66,vYawnFiber.w);
      `);
  };
  return {...out,turned};
}

function inflated(shape:SphereGeometry,power:number){
  const p=shape.attributes.position;
  const air=(x:number,exp:number)=>Math.sign(x)*Math.pow(Math.abs(x),exp);
  for(let i=0;i<p.count;i++){
    const x=p.getX(i),y=p.getY(i),z=p.getZ(i);
    p.setXYZ(i,air(x,power),air(y,power),air(z,.80)*(1-.047*Math.abs(x)*Math.abs(y)));
  }
  shape.computeVertexNormals();
  return shape;
}

function stripeShapes(fine:boolean,power:number,count=14){
  return Array.from({length:count},(_,i)=>inflated(new SphereGeometry(1,fine?5:3,fine?19:12,i*Math.PI*2/count,Math.PI*2/count),power));
}

function pajamas(p:Piece[],stripes:BufferGeometry[],at:Point,size:Point,bone:number,turn?:Point){
  for(const [i,shape] of stripes.entries()) p.push({shape,at,size,bone,turn,color:i%2?CLOTH.stripe:CLOTH.navy});
}

function capBand(fine:boolean,start:number,end:number){
  const n=fine?28:18,m=fine?5:3, xyz:number[]=[], ids:number[]=[];
  for(let i=0;i<=m;i++){
    const t=start+(end-start)*i/m;
    const cy=3.21+.34*Math.sin(t*Math.PI*.94)-.54*t*t;
    const cx=1.48*t*t;
    const cz=-.059-.11*t;
    const r=(.84*(1-t)**1.28+.05), tilt=.21+t*1.46;
    for(let j=0;j<=n;j++){
      const a=j/n*2*Math.PI, drift=.024*Math.sin(a*6+t*15)*Math.sin(t*Math.PI);
      xyz.push(cx+Math.cos(a)*(r+drift)*Math.cos(tilt),cy-Math.cos(a)*(r+drift)*Math.sin(tilt),cz+Math.sin(a)*(r+drift)*.81);
      if(i&&j){const d=i*(n+1)+j,b=d-1,a=d-n-2;ids.push(a,b,a+1,a+1,b,d);}
    }
  }
  const g=new BufferGeometry().setAttribute("position",new Float32BufferAttribute(xyz,3)).setIndex(ids);
  g.computeVertexNormals();
  return g;
}

function clothStar(radius:number,depth:number,fine:boolean){
  const path=new Shape();
  for(let i=0;i<10;i++){
    const a=Math.PI*.5+Math.PI*i/5,r=radius*(i%2?.48:1),x=r*Math.cos(a),y=r*Math.sin(a);
    if(i)path.lineTo(x,y);else path.moveTo(x,y);
  }
  path.closePath();
  return new ExtrudeGeometry(path,{depth,bevelEnabled:true,bevelSize:.013,bevelThickness:.013,bevelSegments:fine?3:1,steps:1}).translate(0,0,-depth/2);
}

export function draw(fine:boolean,hero=false){
  const ball=new SphereGeometry(1,fine?27:16,fine?17:11);
  const cushion=inflated(new SphereGeometry(1,fine?38:23,fine?25:15),.47);
  const sleeves=stripeShapes(fine,.84,12), suit=stripeShapes(fine,.68);
  const pearls=new SphereGeometry(1,fine?13:8,8), p:Piece[]=[];
  const soft=(at:Point,size:Point,color:string,bone:number,shape:BufferGeometry=ball,turn?:Point)=>p.push({shape,at,size,color,bone,turn});
  pajamas(p,suit,[0,1.265,-.035],[1.045,1.053,.719],J.body);
  soft([0,1.311,.627],[.073,.782,.075],CLOTH.ice,J.body);
  soft([.019,1.936,.531],[.341,.087,.256],CLOTH.ice,J.body,ball,[.03,0,0]);
  for(let i=0;i<4;i++)soft([.073,1.682-i*.259,.756-(i-1)*(i-1)*.012],[.049,.05,.019],CLOTH.gold,J.body,pearls);
  soft([.483,1.358,.615],[.231,.236,.079],CLOTH.cap,J.body,cushion,[0,.16,.07]);
  soft([.494,1.505,.689],[.219,.026,.031],CLOTH.ice,J.body);
  p.push({shape:clothStar(.087,.025,fine),at:[.484,1.354,.708],color:CLOTH.gold,bone:J.body});

  for(const side of [-1,1]){
    const arm=side>0?J.armL:J.armR,leg=side>0?J.legL:J.legR;
    pajamas(p,sleeves,[1.064*side,1.465,-.019],[.355,.497,.397],arm,[.02,side*.12,side*.26]);
    soft([1.193*side,1.16,.089],[.307,.151,.336],CLOTH.ice,arm,ball,[.14,0,.21*side]);
    soft([1.245*side,.999,.179],[.32,.221,.307],CLOTH.white,arm,cushion,[.11,.057*side,.12*side]);
    soft([1.083*side,1.011,.35],[.13,.116,.135],CLOTH.pearl,arm);
    pajamas(p,sleeves,[.494*side,.484,-.004],[.371,.443,.417],leg,[.05,side*.06,0]);
    soft([.526*side,.234,.321],[.412,.227,.525],CLOTH.cap,leg,cushion,[0,side*.13,0]);
    soft([.553*side,.241,.599],[.351,.166,.266],CLOTH.stripe,leg,cushion,[0,side*.13,0]);
    soft([.542*side,.098,.358],[.419,.088,.51],CLOTH.ice,leg,cushion,[0,side*.13,0]);
    p.push({shape:clothStar(.119,.026,fine),at:[.571*side,.337,.599],turn:[-1.1,side*.21,0],color:CLOTH.gold,bone:leg});
  }

  // A stuffed square pillow wears its seam along the outside of its face.
  soft([0,2.67,-.02],[1.141,.828,.634],CLOTH.white,J.head,cushion,[.005,0,.014]);
  soft([0,2.653,.34],[.965,.678,.351],CLOTH.pearl,J.head,cushion);
  const seam:Vector3[]=[];
  for(let i=0;i<=32;i++){
    const a=i*Math.PI/16,x=Math.cos(a),y=Math.sin(a),f=(n:number)=>Math.sign(n)*Math.abs(n)**.57;
    seam.push(new Vector3(1.115*f(x),2.67+.817*f(y),.078+.048*y*y));
  }
  p.push({shape:new TubeGeometry(new CatmullRomCurve3(seam, true),fine?90:50,.037,7,true),bone:J.head,color:CLOTH.edge});
  for(const side of [-1,1]){
    soft([.89*side,3.215,.042],[.262,.249,.358],CLOTH.white,J.head,cushion,[.065,0,.22*side]);
    soft([.91*side,2.095,-.016],[.301,.244,.337],CLOTH.white,J.head,cushion,[.063,0,.29*side]);
    soft([.548*side,2.425,.678],[.341,.211,.187],CLOTH.white,J.head,ball,[0,.16*side,.15*side]);
    soft([.591*side,2.427,.847],[.161,.088,.028],CLOTH.pink,J.head,ball,[0,.21*side,.27*side]);
    for(let j=0;j<3;j++)soft([side*(.615+j*.038),2.437+j*.031,.864-j*.024],[.018,.022,.012],"#d7879c",J.head,pearls);
  }
  soft([0,2.116,.562],[.572,.30,.267],CLOTH.white,J.chin,ball,[.015,0,0]);
  soft([0,2.516,.839],[.175,.125,.092],"#e8a4a7",J.head);
  soft([-.041,2.557,.907],[.051,.027,.025],"#f6c7c1",J.head);
  p.push(...face(fine).pieces);
  for(let i=0;i<10;i++){
    p.push({shape:capBand(fine,i/10,(i+1)/10),color:i%2?CLOTH.cap:CLOTH.stripe,bone:J.cap});
  }
  p.push({shape:new TorusGeometry(1,.14,8,fine?45:25),at:[0,3.265,-.059],size:[.821,.69,.42],turn:[Math.PI/2,.0,-.18],color:CLOTH.navy,bone:J.cap});
  p.push({shape:clothStar(.171,.045,fine),at:[-.358,3.366,.591],turn:[-.16,-.085,-.18],color:CLOTH.gold,bone:J.cap});
  soft([1.469,2.76,-.169],[.179,.187,.182],CLOTH.white,J.tip,cushion);
  for(let i=0;i<7;i++){
    const a=i*Math.PI*2/7;
    soft([1.467+.126*Math.sin(a),2.76+.126*Math.cos(a),-.112],[.088,.082,.095],i%2?CLOTH.white:CLOTH.pearl,J.tip,pearls);
  }

  if(hero){
    const cape=new Shape();
    cape.moveTo(-.55,1.96);cape.quadraticCurveTo(0,1.85,.53,1.96);cape.quadraticCurveTo(.68,1.19,.73,.77);
    cape.quadraticCurveTo(.54,.49,0,.68);cape.quadraticCurveTo(-.35,.55,-.73,.75);cape.quadraticCurveTo(-.64,1.38,-.55,1.96);
    const frill=new ExtrudeGeometry(cape,{depth:.035,bevelEnabled:true,bevelSize:.025,bevelThickness:.017,bevelSegments:2,steps:1,curveSegments:fine?17:9});
    p.push({shape:frill,at:[0,0,-.664],turn:[-.13,0,0],color:CLOTH.cape,bone:J.cape});
    p.push({shape:clothStar(.226,.037,fine),at:[0,1.285,-.797],color:CLOTH.gold,bone:J.cape});
    soft([0,1.934,.624],[.312,.057,.089],CLOTH.cape,J.body);
    soft([0,1.93,.693],[.093,.076,.061],CLOTH.gold,J.body);
  }
  return piecesOf(p);
}

export function drawMask(fine:boolean){
  const rim=new TorusGeometry(1,.158,8,fine?27:17), puff=new SphereGeometry(1,fine?18:11,9), color="#705382",p:Piece[]=[];
  for(const d of [-1,1]){
    p.push({shape:rim,at:[d*.345,2.742,.824],size:[.243,.265,.194],turn:[0,d*.24,d*-.14],color,bone:J.head},
      {shape:puff,at:[d*.57,2.751,.722],size:[.166,.09,.146],turn:[0,d*.35,0],color,bone:J.head});
  }
  p.push({shape:puff,at:[0,2.743,.822],size:[.133,.067,.067],color,bone:J.head});
  return piecesOf(p);
}
