/** Three flavors in stacked layers, each with its own face and scoop marks. */
import {
  CatmullRomCurve3, CapsuleGeometry, DodecahedronGeometry, ExtrudeGeometry, LatheGeometry, Matrix4, Path, Shape, ShapeGeometry,
  SphereGeometry, TorusGeometry, TubeGeometry, Vector2, Vector3, type BufferGeometry,
} from "three";
import type { V3 } from "../../../contract.ts";
import { createFace, FACE, type MoodName } from "../../bricks/face.ts";
import { piecesOf, type Piece } from "../../bricks/pieces.ts";

export const J = { body:0, cocoa:1, mint:2, berry:3, head:3, armL:4, armR:5, legL:6, legR:7, cape:8, mask:9 } as const;
export const SCOOP_BONES=[J.cocoa,J.mint,J.berry] as const;
export const TALL=5.4, COLORS=["#b27861","#71c6ad","#e785a7"] as const;
export const CREAM="#fff0d1", WAFFLE="#c48547", GOLD="#ffda82", CAPE="#c66958";
const DEEP=["#91574b","#449d95","#c65f86"], MILK=["#dfa48c","#abe7cd","#ffabc1"];
const INK="#4b3143", CRUMB="#5f403d";
const {PI,cos,sin}=Math;
const sizes=[1.17,1.33,1.10] as const, scale=new Matrix4().makeScale(...sizes), unscale=scale.clone().invert();
const show=(p:readonly[number,number,number]):V3=>[p[0]*sizes[0],p[1]*sizes[1],p[2]*sizes[2]];
const body=[0,.64,0] as const;
const stack=[[-.065,.98,.002],[.069,2.12,-.041],[-.045,3.13,-.045]] as const satisfies readonly V3[];
export const SCOOP_ANCHORS=stack.map(show);
export const DRIP_ANCHORS=([[.415,.89,.71],[.499,2.01,.59],[.295,3.05,.475]] as const).map(show);
const RADII=[[.97,.90,.833],[.801,.797,.70],[.668,.692,.59]] as const;
export const JOINT=([
  body,...stack,[.81,.96,.12],[-.81,.96,.12],[.36,.40,.01],[-.36,.40,.01],[0,1.32,-.51],[-.065,1.15,.82],
] as const).map(show);
export const JOINTS=JOINT.length+FACE*3;
export type ScoopMood=MoodName|readonly [MoodName,MoodName,MoodName];

export function face(fine=true){
  const eyes=[.217,.191,.177], spacing=[.305,.269,.241], ys=[1.151,2.263,3.241], zs=[.830,.661,.553];
  const faceSpace=new Matrix4();
  const faces=stack.map(([x],i)=>createFace({
    first:JOINT.length+i*FACE,at:[x,ys[i],zs[i]],eye:eyes[i],apart:spacing[i],long:[1.14,1.22,1.17][i],
    skin:MILK[i],white:"#fff8e8",dark:INK,brow:DEEP[i],
    mouth:{down:[.388,.345,.315][i],wide:[.268,.241,.217][i],out:.108,color:["#61354d","#4b4955","#7d345a"][i]},
    fine,
  }));
  return {
    pieces:faces.flatMap(f=>f.pieces),
    frame(bones:Matrix4[],_head:Matrix4,mood:ScoopMood,tick:number,look:readonly [number,number]=[0,0],quick=.6){
      faces.forEach((f,i)=>{
        faceSpace.copy(unscale).multiply(bones[SCOOP_BONES[i]]).multiply(scale);
        f.frame(bones,faceSpace,typeof mood==="string"?mood:mood[i],tick+i*17,[look[0]+(i-1)*.16,look[1]],quick);
        for(let j=0;j<FACE;j++)bones[JOINT.length+i*FACE+j].premultiply(scale).multiply(unscale);
      });
    },
  };
}

/** The low lip and small ridges come from how a real scoop leaves the tub. */
function creamScoop(fine:boolean,i:number):LatheGeometry {
  const profile=[
    [0,-.70],[.38,-.68],[.63,-.66],[.79,-.62],[.87,-.56],[.96,-.49],[.99,-.40],[.99,-.29],
    [1.0,-.14],[.99,.01],[.96,.17],[.91,.34],[.83,.51],[.72,.66],[.58,.78],[.42,.88],[.22,.94],[0,.963],
  ];
  const g=new LatheGeometry(profile.map(([r,y])=>new Vector2(r,y)),fine?64:30), p=g.getAttribute("position");
  for(let k=0;k<p.count;k++){
    const x=p.getX(k),y=p.getY(k),z=p.getZ(k),a=Math.atan2(z,x), low=Math.exp(-((y+.46)*(y+.46))*39);
    const r=1+low*(.037*sin(a*11+i*.82)+.027*cos(a*6+i*.71))
      +.022*sin(a*4+y*6+i*1.21)+.013*cos(a*9-y*7.6);
    const h=y+.027*cos(a*5.2+i*.71)*low+.018*sin(a*4+y*3)*Math.min(1,Math.hypot(x,z));
    p.setXYZ(k,x*r,h,z*r);
  }
  g.computeVertexNormals();
  return g;
}

function line(points:readonly V3[],r:number,fine:boolean):TubeGeometry{
  return new TubeGeometry(new CatmullRomCurve3(points.map(p=>new Vector3(...p))),fine?21:11,r,fine?6:4,false);
}
function contour(points:readonly(readonly[number,number])[],d:number,fine:boolean):ExtrudeGeometry {
  const s=new Shape();
  for(const [i,p] of points.entries())if(i===0)s.moveTo(...p);else s.lineTo(...p);
  s.closePath();
  return new ExtrudeGeometry(s,{depth:d,bevelEnabled:true,bevelSize:.026,bevelThickness:.02,bevelSegments:fine?2:1});
}
function star():ShapeGeometry {
  const s=new Shape();
  for(let i=0;i<10;i++){
    const a=PI/2+i*PI/5,r=i%2?.44:1,x=r*cos(a),y=r*sin(a);
    if(i===0)s.moveTo(x,y);else s.lineTo(x,y);
  }
  s.closePath();
  return new ShapeGeometry(s);
}
function mask():ShapeGeometry {
  const s=new Shape();
  s.moveTo(-.70,.13);s.quadraticCurveTo(-.36,.39,0,.24);s.quadraticCurveTo(.37,.38,.70,.13);
  s.quadraticCurveTo(.52,-.31,0,-.22);s.quadraticCurveTo(-.53,-.32,-.70,.13);
  for(const x of [-.305,.305]){
    const hole=new Path();hole.absellipse(x,0,.188,.203,0,2*PI,true);s.holes.push(hole);
  }
  return new ShapeGeometry(s,12);
}

function waffles(fine:boolean):Piece[] {
  const cape=new Shape();
  cape.moveTo(-.68,.54);cape.quadraticCurveTo(-.80,.25,-1.00,-.39);
  cape.quadraticCurveTo(-.75,-.57,-.42,-.44);cape.quadraticCurveTo(-.11,-.75,.02,-.75);
  cape.quadraticCurveTo(.16,-.74,.47,-.42);cape.quadraticCurveTo(.75,-.57,.99,-.39);
  cape.quadraticCurveTo(.83,.24,.67,.54);cape.quadraticCurveTo(-.02,.35,-.68,.54);
  const shell=new ExtrudeGeometry(cape,{depth:.095,bevelEnabled:true,bevelSize:.035,bevelThickness:.025,bevelSegments:fine?2:1,curveSegments:fine?12:6});
  const back=[0,.87,-.77] as const,p:Piece[]=[{shape:shell,at:back,color:WAFFLE,bone:J.cape}];
  const signs=[-1,1] as const;
  for(const s of signs){
    const flap=contour([[s*.45,1.39],[s*.87,1.32],[s*1.19,.44],[s*.91,.26],[s*.62,.49]],.064,fine);
    p.push({shape:flap,at:[0,0,-.40],turn:[-.05,s*.59,0],color:"#dda356",bone:J.cape});
    const crease=(x:number,y:number):V3=>{
      const a=s*.59, xx=s*x;
      return [xx*cos(a)+.109*sin(a),y,-.4-xx*sin(a)+.109*cos(a)];
    };
    for(let i=0;i<4;i++){
      const y=1.23-i*.18,start=.54+i*.049;
      for(let j=0;j<2;j++){
        const x=start+j*.109;
        p.push({shape:line([crease(x,y),crease(x+.14,y-.17)],.013,fine),color:"#a66b44",bone:J.cape},
          {shape:line([crease(x+.14,y),crease(x+.055,y-.17)],.013,fine),color:"#b5794b",bone:J.cape});
      }
    }
  }
  for(let i=-4;i<5;i++){
    const x=i*.145,dl=Math.min(1,Math.abs(i)*.17);
    p.push(
      {shape:line([[x*.78,1.22,-.794],[x+.25,.66+dl*.34,-.795],[x+.32,.36+dl*.49,-.795]],.014,fine),color:"#ad6844",bone:J.cape},
      {shape:line([[x*.78,1.22,-.795],[x-.25,.64+dl*.34,-.795],[x-.30,.37+dl*.49,-.795]],.014,fine),color:"#ad6844",bone:J.cape},
    );
  }
  return p;
}

export function draw(fine:boolean,hero=false):BufferGeometry {
  const orb=new SphereGeometry(1,fine?19:11,fine?12:7), small=new SphereGeometry(1,fine?10:7,fine?7:5), chip=new DodecahedronGeometry(1);
  const p:Piece[]=waffles(fine);
  for(const [i,[x,y,z]] of stack.entries()){
    const [r,h,d]=RADII[i],bone=SCOOP_BONES[i];
    p.push({shape:creamScoop(fine,i),at:[x,y,z],size:[r,h,d],color:COLORS[i],bone});
    const scallops=fine?17:12;
    for(let n=0;n<scallops;n++){
      const a=(n+.24)*2*PI/scallops, k=.5+.5*cos(n*2.16+i*1.8);
      p.push({shape:small,at:[x+cos(a)*r*.87,y-h*(.49+.065*k),z+sin(a)*d*.87],
        size:[r*(.225+.035*k),h*(.137+.066*k),d*(.205+.025*k)],turn:[0,-a,0],color:k>.46?COLORS[i]:MILK[i],bone});
    }
    for(const s of [-1,1]){
      p.push(
        {shape:small,at:[x+s*r*.634,y+h*.014,z+d*.862],size:[r*.132,h*.063,d*.079],
          turn:[0,s*.38,-s*.23],color:i===1?"#85daca":i===2?"#f4a0b9":"#e3a095",bone},
        {shape:small,at:[x+s*r*.749,y+h*.488,z+d*.521],size:[r*.032,h*.047,d*.024],color:CREAM,bone},
      );
    }
    // Thin curls of whipped color follow the side of the scoop.
    for(const s of [-1,1]){
      const side=[.63,.77,.83,.80].map((j,n)=>[x+s*r*j,y+h*(.58-n*.117),z+d*(.42+n*.036)] as V3);
      p.push({shape:line(side,r*.029,fine),color:MILK[i],bone});
    }
    const bits=[[-.77,.32,.53],[-.60,.58,.50],[-.09,.75,.33],[.52,.54,.60],[.75,.36,.52],[-.82,-.25,.59],[.77,-.18,.64]];
    for(const [n,[dx,dy,dz]] of bits.entries()){
      if(i===2 && n%2)continue;
      const q=.043+(1+(n*13+i*7)%4)*.011;
      const cl=i===2?(n%3?"#a84b7c":"#f9cebd"):n%4?"#665149":"#885a48";
      p.push({shape:chip,at:[x+r*dx,y+h*dy,z+d*dz],size:[q,q*.69,q*.76],
        turn:[n*.31,n*.45,n*.76],color:cl,bone});
    }
    p.push({shape:small,at:[x,y+h*.038,z+d*1.034],size:[r*.113,h*.083,d*.083],color:MILK[i],bone});
  }
  // A glossy cherry and a fallen crumb identify the strawberry scoop.
  p.push(
    {shape:orb,at:[-.18,3.79,-.10],size:[.162,.153,.158],color:"#b94a67",bone:J.berry},
    {shape:small,at:[-.24,3.843,.028],size:[.052,.033,.021],turn:[0,0,-.44],color:"#f793a5",glow:.07,bone:J.berry},
    {shape:line([[-.16,3.90,-.12],[-.125,4.003,-.127],[-.068,4.06,-.15]],.019,fine),color:"#6b5553",bone:J.berry},
  );
  for(const s of [-1,1]){
    const arm=s>0?J.armL:J.armR,leg=s>0?J.legL:J.legR;
    p.push(
      {shape:new CapsuleGeometry(.100,.24,4,fine?13:8),at:[s*.965,.82,.21],turn:[.29,0,s*.49],color:WAFFLE,bone:arm},
      {shape:orb,at:[s*1.08,.72,.28],size:[.152,.135,.122],color:CREAM,bone:arm},
      {shape:small,at:[s*1.032,.775,.329],size:[.087,.067,.059],color:"#ffdfad",bone:arm},
      {shape:new CapsuleGeometry(.088,.18,3,fine?12:7),at:[s*.37,.29,.07],color:WAFFLE,bone:leg},
      {shape:orb,at:[s*.39,.127,.20],size:[.247,.120,.291],color:"#835436",bone:leg},
      {shape:small,at:[s*.40,.152,.29],size:[.215,.103,.190],color:"#d79b5c",bone:leg},
    );
  }
  p.push(...face(fine).pieces);
  if(hero){
    p.push(
      {shape:orb,at:[.014,.55,.773],size:[.167,.170,.052],color:CAPE,bone:J.body},
      {shape:star(),at:[.014,.55,.832],size:[.135,.135,1],color:GOLD,bone:J.body},
      {shape:mask(),at:[-.065,1.151,.938],color:"#725b95",bone:J.mask},
      {shape:new TorusGeometry(.158,.022,7,fine?26:16),at:[-.02,.78,-.889],turn:[0,PI,0],color:GOLD,bone:J.cape},
      {shape:star(),at:[-.02,.78,-.905],turn:[0,PI,0],size:[.138,.138,1],color:GOLD,bone:J.cape},
    );
  }
  return piecesOf(p).scale(...sizes);
}
