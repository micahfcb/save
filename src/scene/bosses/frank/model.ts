/** A very long sausage with soft bends and a face at the +Z end. */
import {
  BufferGeometry,CatmullRomCurve3,ExtrudeGeometry,Float32BufferAttribute,Matrix4,
  Shape,SphereGeometry,TorusGeometry,TubeGeometry,Vector3,
} from "three";
import { createFace,FACE } from "../../bricks/face.ts";
import { jointed,matte,piecesOf,type Piece } from "../../bricks/pieces.ts";

export const LENGTH=5.65;
export const RADIUS=.578;
export const MID_Y=.83;
export const TALL=2.09;
export const J={body:0,head:1,armL:2,armR:3,legL:4,legR:5,cape:6,earL:7,earR:8,tail:9,spine:10} as const;
export const SPINE_COUNT=8;
export const SPINE_FIRST=-2.66;
export const SPINE_STEP=.76;
export const SPINE=Array.from({length:SPINE_COUNT},(_,i)=>SPINE_FIRST+i*SPINE_STEP);
export const JOINT=[
  [0,MID_Y,0],[0,1.19,1.993],[.447,.74,1.836],[-.447,.74,1.836],
  [.481,.56,-1.724],[-.481,.56,-1.724],[0,1.347,1.05],
  [.409,1.752,2.162],[-.409,1.752,2.162],[0,.874,-2.55],
  ...SPINE.map(z=>[0,MID_Y,z] as const),
] as const;
export const JOINTS=JOINT.length+FACE;
export const CASING={
  coral:"#d9654d",crust:"#a9443f",dark:"#823a43",nose:"#6c3e51",warm:"#ee9173",
  peach:"#f6b58c",cream:"#fff0cc",gold:"#ffc36d",yellow:"#fbd457",bib:"#ab5274",
  navy:"#694b76",streak:"#e38873",
};
type Point=readonly[number,number,number];

export function face(fine=true){
  const base=createFace({first:JOINT.length,at:[0,1.623,2.572],eye:.193,apart:.237,long:1.17,
    skin:CASING.warm,white:"#fff6e5",dark:"#49283f",brow:"#8d414e",
    mouth:{down:.282,wide:.231,out:.119,color:"#67354f"},fine});
  const lower=new Matrix4().makeTranslation(0,-.028,-.011);
  return {pieces:base.pieces,frame(...args:Parameters<typeof base.frame>){
    base.frame(...args);
    for(const i of [JOINT.length+6,JOINT.length+7])args[0][i].multiply(lower);
  }};
}

export function sausageMaterial(){
  const rig=jointed(JOINTS,{rim:.63,gloss:.51,tight:27}),compile=rig.material.onBeforeCompile,turned={value:0};
  rig.material.customProgramCacheKey=()=>"Frank integrated casing";
  rig.material.onBeforeCompile=(shader,renderer)=>{
    compile.call(rig.material,shader,renderer);
    shader.uniforms.uFrankTurned=turned;
    shader.vertexShader=shader.vertexShader
      .replace("void main() {","varying vec4 vFrankCasing;\nvoid main() {")
      .replace("mat4 joint = uBone[int(aPiece.x + .5)];",`
        mat4 joint = uBone[int(aPiece.x + .5)];
        if(aPiece.x > 9.5 && aPiece.x < ${J.spine+SPINE_COUNT-.5}) {
          float spineAt=clamp((position.z-(${SPINE_FIRST.toFixed(3)}))/${SPINE_STEP},0.,${(SPINE_COUNT-1).toFixed(1)});
          float iSpine=floor(spineAt), blendSpine=spineAt-iSpine;
          int startSpine=int(iSpine)+${J.spine};
          int endSpine=min(startSpine+1,${J.spine+SPINE_COUNT-1});
          joint = uBone[startSpine]*(1.-blendSpine)+uBone[endSpine]*blendSpine;
        }
      `)
      .replace("#include <begin_vertex>","#include <begin_vertex>\nvFrankCasing=vec4(position,1.-step(17.5,aPiece.x));");
    shader.fragmentShader=shader.fragmentShader
      .replace("void main() {","uniform float uFrankTurned;\nvarying vec4 vFrankCasing;\nvoid main() {")
      .replace("//@surface",`
        float toast=smoothstep(.056,.19,albedo.r-albedo.g)*vFrankCasing.w;
        vec3 salt=vFrankCasing.xyz*vec3(62.,66.,43.);
        float core=sin(salt.x+sin(salt.z))*sin(salt.y)*cos(salt.z);
        float grain=1.-smoothstep(1.04,3.22,length(fwidth(salt)));
        albedo*=1.+toast*core*.096*grain;
        albedo=mix(albedo,albedo*vec3(.68,.53,.79)+vec3(.058,.034,.123),uFrankTurned*vFrankCasing.w*.74);
        shine*=mix(.62,1.18,toast);
      `);
  };
  return {...rig,turned};
}

function radiusAt(z:number){
  const t=Math.max(0,Math.min(1,(z+LENGTH/2)/LENGTH));
  return (.018+RADIUS*Math.pow(Math.sin(Math.PI*t),.38))*(.96+.046*Math.cos(z*.91));
}

function casing(fine:boolean,from:number,to:number){
  const rings=fine?19:11,cols=fine?37:22,coords:number[]=[],ids:number[]=[];
  for(let j=0;j<=rings;j++){
    const z=from+(to-from)*j/rings,r=radiusAt(z);
    for(let i=0;i<=cols;i++){
      const a=i/cols*Math.PI*2;
      const fold=.006*Math.sin(a*6+2.1*z)*Math.pow(Math.abs(z)/2.85,1.3);
      coords.push(Math.sin(a)*(r+fold),MID_Y+Math.cos(a)*(r+fold)*.96,z);
      if(i&&j){
        const b=j*(cols+1)+i,a=b-cols-2;
        ids.push(a,b-1,a+1,a+1,b-1,b);
      }
    }
  }
  const g=new BufferGeometry().setAttribute("position",new Float32BufferAttribute(coords,3)).setIndex(ids);
  g.computeVertexNormals();return g;
}

function sweetStar(r:number,fine:boolean){
  const s=new Shape();
  for(let i=0;i<10;i++){
    const a=Math.PI/2+i*Math.PI/5,k=i%2?r*.5:r;
    if(i)s.lineTo(k*Math.cos(a),k*Math.sin(a));else s.moveTo(k*Math.cos(a),k*Math.sin(a));
  }
  s.closePath();
  return new ExtrudeGeometry(s,{depth:.033,bevelEnabled:true,bevelSize:.022,bevelThickness:.02,bevelSegments:fine?2:1,steps:1});
}

export function draw(fine:boolean,hero=false):BufferGeometry {
  const ball=new SphereGeometry(1,fine?25:15,fine?18:11);
  const specs=[
    {lo:-LENGTH/2,hi:-1.885,color:"#c65749"},
    {lo:-1.885,hi:.895,color:CASING.coral},
    {lo:.895,hi:LENGTH/2,color:"#db7355"},
  ];
  const p:Piece[]=specs.map(({lo,hi,color})=>({shape:casing(fine,lo,hi),bone:J.spine,color}));
  const bulb=(at:Point,size:Point,color:string,bone:number,turn?:Point)=>p.push({shape:ball,at,size,color,bone,turn});
  // Dark, soft diagonal grill marks curve across the top of the sausage.
  for(let i=0;i<6;i++){
    const z=-1.97+i*.56, opts:Vector3[]=[];
    for(let j=0;j<7;j++){
      const a=-.78+j*.26, depth=z+(.16*Math.sin(a)), r=radiusAt(depth)+.006;
      opts.push(new Vector3(Math.sin(a)*r,MID_Y+Math.cos(a)*r*.963,depth));
    }
    p.push({shape:new TubeGeometry(new CatmullRomCurve3(opts),fine?16:8,.027+(i%2)*.006,7),color:"#ac4d43",bone:J.spine});
  }

  bulb([0,1.192,2.052],[.593,.686,.674],CASING.warm,J.head,[.066,0,0]);
  bulb([0,1.448,2.404],[.534,.412,.30],CASING.peach,J.head);
  bulb([0,1.308,2.653],[.257,.166,.181],CASING.peach,J.head);
  bulb([.003,1.455,2.696],[.143,.103,.105],CASING.nose,J.head);
  bulb([-.047,1.492,2.778],[.041,.023,.021],"#bd8ba4",J.head);
  for(const s of [-1,1]){
    const ear=s>0?J.earL:J.earR,arm=s>0?J.armL:J.armR, foot=s>0?J.legL:J.legR;
    bulb([s*.501,1.689,2.116],[.207,.317,.244],CASING.crust,ear,[.16,s*.18,s*-.23]);
    bulb([s*.546,1.652,2.277],[.116,.238,.097],"#e6897a",ear,[.22,.14*s,-.16*s]);
    bulb([s*.369,1.333,2.523],[.159,.117,.067],"#e38975",J.head,[.0,s*.21,0]);
    for(let j=0;j<3;j++)bulb([s*(.388+.035*j),1.351+j*.022,2.589-.026*j],[.017,.017,.019],CASING.dark,J.head);
    bulb([s*.497,.523,1.836],[.191,.322,.227],CASING.coral,arm,[.11,0,.19*s]);
    bulb([s*.555,.187,1.929],[.239,.169,.297],CASING.warm,arm);
    bulb([s*.497,.497,-1.711],[.208,.299,.249],CASING.crust,foot,[.11,0,.17*s]);
    bulb([s*.566,.185,-1.661],[.248,.166,.307],CASING.warm,foot);
    for(let j=0;j<3;j++){
      bulb([s*.551+.083*(j-1),.147,2.132],[.044,.05,.09],CASING.peach,arm);
      bulb([s*.556+.082*(j-1),.143,-1.445],[.048,.049,.073],CASING.peach,foot);
    }
  }
  const curl=new CatmullRomCurve3([
    new Vector3(.003,.89,-2.568),new Vector3(.103,1.028,-2.733),new Vector3(.19,1.248,-2.757),
    new Vector3(.24,1.367,-2.647),new Vector3(.163,1.43,-2.598),
  ]);
  p.push({shape:new TubeGeometry(curl,fine?21:12,.105,9),color:CASING.crust,bone:J.tail});
  bulb([.164,1.429,-2.595],[.104,.11,.10],CASING.peach,J.tail);
  // A little picnic bow gives the front silhouette a recognizable accent.
  for(const s of [-1,1]){
    bulb([.162*s,1.012,2.534],[.206,.091,.055],CASING.gold,J.head,[0,.16*s,.33*s]);
    bulb([.163*s,.987,2.557],[.155,.073,.044],CASING.bib,J.head,[0,.19*s,.20*s]);
  }
  bulb([0,1.011,2.592],[.089,.071,.07],CASING.yellow,J.head);
  p.push(...face(fine).pieces);

  if(hero){
    const s=new Shape();
    s.moveTo(-.432,1.365);s.quadraticCurveTo(0,1.294,.423,1.365);
    s.quadraticCurveTo(.49,.837,.657,.583);s.quadraticCurveTo(.481,.483,.294,.54);
    s.quadraticCurveTo(.053,.469,-.186,.526);s.quadraticCurveTo(-.456,.417,-.624,.59);
    s.quadraticCurveTo(-.529,.814,-.432,1.365);s.closePath();
    const cape=new ExtrudeGeometry(s,{depth:.028,bevelEnabled:true,bevelSize:.023,bevelThickness:.018,bevelSegments:2,steps:1,curveSegments:fine?12:7});
    cape.rotateX(-Math.PI*.43);
    p.push({shape:cape,at:[0,.67,.072],color:CASING.bib,bone:J.cape});
    p.push({shape:sweetStar(.183,fine),at:[0,1.347,-.685],turn:[-1.52,0,0],color:CASING.gold,bone:J.cape});
  }
  return piecesOf(p);
}

export function drawMask(fine:boolean){
  const rim=new TorusGeometry(1,.153,7,fine?23:15),ball=new SphereGeometry(1,fine?16:10,8),p:Piece[]=[];
  for(const d of [-1,1]){
    p.push({shape:rim,at:[d*.239,1.631,2.676],size:[.177,.207,.173],turn:[0,d*.236,-d*.081],color:CASING.navy,bone:J.head},
      {shape:ball,at:[d*.429,1.629,2.553],size:[.119,.073,.137],turn:[0,d*.27,0],color:CASING.navy,bone:J.head});
  }
  p.push({shape:ball,at:[0,1.617,2.68],size:[.115,.053,.051],color:CASING.navy,bone:J.head});
  return piecesOf(p);
}

/** A toasted open bun with soft pale cut faces. The entry is the low-Z end. */
export function drawBun(fine:boolean,length:number,width:number){
  const shell=new SphereGeometry(1,fine?36:20,fine?23:13), crumb=new SphereGeometry(1,fine?25:14,fine?16:10);
  const seed=new SphereGeometry(1,fine?10:7,6), p:Piece[]=[];
  for(const side of [-1,1]){
    p.push({shape:shell,at:[side*width*.265,.408,0],size:[width*.239,.414,length*.5],turn:[0,0,-side*.15],color:"#c9814c"});
    p.push({shape:crumb,at:[side*width*.218,.627,-.012],size:[width*.194,.265,length*.481],turn:[0,0,-side*.49],color:"#f2b97e"});
    p.push({shape:crumb,at:[side*width*.143,.596,-.01],size:[width*.112,.201,length*.447],turn:[0,0,-side*.43],color:"#f6d4a5"});
    for(let j=0;j<(fine?22:11);j++){
      const z=((j+.34)/(fine?22:11)-.5)*length*.89;
      const t=j*2.39996, w=Math.sqrt(Math.max(0,1-(z/(length*.5))**2));
      const x=side*(width*.259+w*width*(.08+.102*Math.sin(t)));
      const y=.46+(.26+.12*Math.cos(t))*w;
      p.push({shape:seed,at:[x,y,z],size:[.038,.018,.069],turn:[.84,.72*Math.sin(t),side*.57],color:j%3?"#ffe2b7":"#e2a869"});
    }
  }
  return piecesOf(p);
}
export const bunMaterial=()=>matte({rim:.58,gloss:.23,tight:10});
