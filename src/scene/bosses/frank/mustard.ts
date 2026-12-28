/** Glossy mustard follows each measured position of the ink head. */
import {
  BufferAttribute,BufferGeometry,Color,CylinderGeometry,Group,LatheGeometry,
  Mesh,SphereGeometry,Vector2,
} from "three";
import type { PowerShot,V3 } from "../../../contract.ts";
import { matte,piecesOf,type Piece } from "../../bricks/pieces.ts";
import { CASING } from "./model.ts";

const MAX=45;
const GOLD="#f0a322", LIGHT="#ffd34b", EDGE="#c77b1d";
const {sin,cos,PI}=Math;
const clamp=(n:number)=>Math.max(0,Math.min(1,n));

export function paintPose(shot:PowerShot){
  const k=clamp(shot.t/Math.max(.001,shot.dur));
  return {squirt:shot.act==="squirt",slick:shot.act==="slick",fade:shot.act==="fade"?k:0};
}

function skin(fine:boolean){
  const rings=fine?10:7,g=new BufferGeometry();
  const pos=new Float32Array(MAX*rings*3),normal=new Float32Array(pos.length),rgb=new Float32Array(pos.length),sig=new Float32Array(MAX*rings*2);
  const all=new Color(LIGHT),shadow=new Color(EDGE),c=new Color(),ids:number[]=[];
  for(let i=0;i<MAX;i++)for(let j=0;j<rings;j++){
    const q=i*rings+j,a=j/(rings-1)*PI;
    c.copy(shadow).lerp(all,Math.pow(sin(a),.45)*.81+.14);
    c.toArray(rgb,q*3);sig[q*2+1]=.086;
    if(i&&j){const l=q-rings-1;ids.push(l,q-1,l+1,l+1,q-1,q);}
  }
  g.setAttribute("position",new BufferAttribute(pos,3));
  g.setAttribute("normal",new BufferAttribute(normal,3));
  g.setAttribute("color",new BufferAttribute(rgb,3));
  g.setAttribute("aPiece",new BufferAttribute(sig,2));
  g.setIndex(ids);
  const mat=matte({rim:.36,gloss:.64,tight:29});
  mat.transparent=true;mat.depthWrite=false;mat.side=2;
  const mesh=new Mesh(g,mat);
  mesh.renderOrder=2;mesh.frustumCulled=false;
  mesh.name="Raised mustard ribbon";
  return {
    mesh,
    frame(points:readonly V3[],width:number,opacity:number){
      const count=Math.min(MAX,points.length);
      mesh.visible=count>1&&opacity>.008;
      if(!mesh.visible)return;
      mat.opacity=opacity;
      for(let i=0;i<count;i++){
        const [x,y,z]=points[i],a=points[Math.max(0,i-1)],b=points[Math.min(i+1,count-1)];
        const dx=b[0]-a[0],dz=b[2]-a[2],dist=Math.hypot(dx,dz)||1,e=dz/dist,f=-dx/dist;
        const end=i===0||i===count-1?.59:1;
        for(let j=0;j<rings;j++){
          const q=(i*rings+j)*3,r=j/(rings-1)*PI,h=sin(r),w=cos(r);
          pos[q]=x+e*w*width*end;
          pos[q+1]=Math.max(.018,y)+h*width*.145;
          pos[q+2]=z+f*w*width*end;
          const l=Math.hypot(e*w*.29,h,f*w*.29)||1;
          normal[q]=e*w*.29/l;normal[q+1]=h/l;normal[q+2]=f*w*.29/l;
        }
      }
      g.setDrawRange(0,(count-1)*(rings-1)*6);
      g.attributes.position.needsUpdate=true;g.attributes.normal.needsUpdate=true;
    },
    clear(){g.dispose();mat.dispose();},
  };
}

export function bottle(fine=true){
  const n=fine?30:17, cap=new CylinderGeometry(.11,.15,.24,n);
  const outline=(points:readonly (readonly [number,number])[])=>new LatheGeometry(points.map(([x,y])=>new Vector2(x,y)),n);
  const bead=new SphereGeometry(1,fine?18:10,10),p:Piece[]=[
    {shape:outline([[0,.03],[.343,.03],[.414,.075],[.444,.192],[.444,.824],[.355,1.075],[.217,1.131],[.208,1.158],[0,1.169]]),color:GOLD},
    {shape:outline([[.436,.382],[.451,.4],[.451,.636],[.436,.651]]),color:"#bb5055"},
    {shape:cap,at:[0,1.236,0],color:CASING.cream},
    {shape:outline([[.093,1.33],[.104,1.358],[.078,1.495],[.038,1.535],[0,1.534]]),color:GOLD},
    {shape:bead,at:[0,.526,.438],size:[.183,.127,.033],color:LIGHT,glow:.11},
  ];
  const mesh=new Mesh(piecesOf(p),matte({rim:.53,gloss:.5,tight:23}));
  mesh.name="Picnic mustard bottle";
  return mesh;
}

export function createMustard(fine:boolean){
  const root=new Group(),ribbon=skin(fine),p=5;
  const glaze=matte({rim:.53,gloss:.64,tight:37}),bg=piecesOf([
    {shape:new SphereGeometry(1,fine?22:13,12),color:LIGHT,glow:.15},
  ]);
  glaze.transparent=true;glaze.depthWrite=false;
  const head=new Mesh(bg,glaze), beads=Array.from({length:p},()=>new Mesh(bg,glaze));
  for(const m of [head,...beads]){m.renderOrder=3;m.frustumCulled=false;}
  root.name="Continuous mustard power trail";
  root.add(ribbon.mesh,head,...beads);
  const saved:V3[]=[];
  let shotId=-1,wasSquirting=false;
  return {
    root,
    frame(shot:PowerShot|undefined,time:number,reduced:boolean){
      root.visible=!!shot;
      if(!shot){saved.length=0;shotId=-1;wasSquirting=false;return;}
      if(shot.id!==shotId){saved.length=0;shotId=shot.id;wasSquirting=false;}
      const mode=paintPose(shot), spot=shot.pos, last=saved.at(-1);
      if(!last||(mode.squirt||wasSquirting)&&Math.hypot(spot[0]-last[0],spot[2]-last[2])>.039){
        if(saved.length===MAX)saved.shift();
        saved.push([...spot]);
      }
      wasSquirting=mode.squirt;
      const width=shot.r*(mode.slick ? .72 : .69),fade=1-mode.fade;
      ribbon.frame(saved,width*(.64+.36*fade),fade*.94);
      glaze.opacity=fade*.89;
      head.scale.set(width*.96,.119*fade,width*.89);
      head.position.set(spot[0],Math.max(.031,spot[1])+.071,spot[2]);
      head.visible=fade>.01;
      const clock=reduced?0:time;
      for(const [i,m] of beads.entries()){
        const k=(clock*3.9+i*.21)%1,a=i*2.4+shot.heading,dist=width*(.66+.43*k);
        m.position.set(spot[0]+Math.sin(a)*dist,Math.max(.03,spot[1])+.094+.35*Math.sin(k*PI),spot[2]+Math.cos(a)*dist);
        const dim=(.089+.023*i)*fade*(1-.54*k);
        m.scale.set(dim,dim*1.16,dim);
        m.visible=mode.squirt&&!reduced;
      }
    },
    clear(){ribbon.clear();bg.dispose();glaze.dispose();root.clear();},
  };
}
export function powerPortrait(){
  const root=new Group(),squeeze=bottle(),trail=skin(true),points:V3[]=[];
  for(let i=0;i<27;i++){
    const t=i/26;
    points.push([-1.15+2.48*t,.04,.36+.65*sin(t*PI*1.68)]);
  }
  squeeze.rotation.set(.20,.25,-.71);squeeze.position.set(-.95,.30,-.47);
  trail.frame(points,.295,1);
  const dot=new Mesh(piecesOf([
    {shape:new SphereGeometry(1,18,10),at:[1.23,.13,-.17],size:[.32,.114,.28],color:LIGHT,glow:.16},
    {shape:new SphereGeometry(1,14,8),at:[.89,.13,.43],size:[.112,.082,.087],color:GOLD},
  ]),matte({rim:.48,gloss:.51,tight:24}));
  root.add(squeeze,trail.mesh,dot);
  return root;
}
