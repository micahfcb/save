/** Fast straight skate lines and a spray of chips at the brake. */
import { BoxGeometry, Group, Mesh, RingGeometry, SphereGeometry, Vector3 } from "three";
import type { PowerShot,V3 } from "../../../contract.ts";
import { createMany } from "../../bricks/many.ts";
import { matte,piecesOf,type Piece } from "../../bricks/pieces.ts";
import { draw,face,J,MARBLE,marbleMaterial } from "./model.ts";

const FLAT=[-Math.PI/2,0,0] as const, {sin,cos,PI}=Math;
const clamp=(n:number)=>Math.max(0,Math.min(1,n));
export function slidePose(shot:PowerShot){
  const k=clamp(shot.t/Math.max(.001,shot.dur));
  return {k,ready:shot.act==="ready",slide:shot.act==="slide",skid:shot.act==="skid",fade:shot.act==="fade"};
}

export function createSlide(fine:boolean){
  const root=new Group(), trace=new Group(), box=new BoxGeometry(), scale=new Vector3();
  const p:Piece[]=[];
  for(const side of [-1,1]){
    p.push({shape:box,at:[.295*side,0,-.64],size:[.082,.014,1.22],color:"#e4f0e2",glow:.47});
    p.push({shape:box,at:[.352*side,.003,-1.41],size:[.044,.014,2.22],color:"#f7d38d",glow:.37});
    p.push({shape:box,at:[.293*side,0,-2.10],size:[.042,.01,1.66],color:"#9bd9d0",glow:.35});
    p.push({shape:box,at:[.40*side,.004,-2.41],size:[.025,.01,1.09],color:"#bce4e4",glow:.20});
  }
  const trail=new Mesh(piecesOf(p),matte({rim:.38,gloss:.29}));
  trail.material.transparent=true;trail.material.depthWrite=false;trail.frustumCulled=false;trail.renderOrder=2;
  const charge=new Mesh(piecesOf([
    {shape:new RingGeometry(.78,.84,fine?66:34),turn:FLAT,color:"#dfead3",glow:.41},
    {shape:new RingGeometry(.686,.717,fine?66:34),turn:FLAT,at:[0,.004,0],color:"#f8c975",glow:.32},
  ]),matte({rim:.55,gloss:.28}));
  charge.material.transparent=true;charge.material.depthWrite=false;charge.frustumCulled=false;charge.renderOrder=2;
  const n=fine?30:16, chips=createMany(piecesOf([{shape:new SphereGeometry(1,fine?11:7,7),color:MARBLE.white,glow:.33}]),matte({rim:.62,gloss:.24}),n);
  chips.mesh.name="Skate spray";
  const motes=Array.from({length:n},(_,i)=>({i,pos:[0,0,0] as V3}));
  for(let i=0;i<n;i++)chips.color(i,["#f4cd83","#dff0ef","#9cd9d9"][i%3]);
  root.name="Sir Straightline straight skate wake";trace.name="Paired skate tracks";
  trace.add(trail);root.add(trace,charge,chips.mesh);
  return {
    root,
    frame(s:PowerShot|undefined,time:number,reduced:boolean){
      root.visible=!!s;if(!s)return;
      const p=slidePose(s),yaw=PI-s.heading, tail=p.fade?1-p.k:1, launch=p.ready?0:1;
      trace.position.set(s.pos[0],s.pos[1]+.052,s.pos[2]);
      trace.rotation.y=yaw;
      trace.visible=launch>0&&tail>.026;
      const reach=p.slide ? .59+.47*Math.min(1,p.k*3.5) : 1.04+p.k*.09;
      trace.scale.set(Math.max(.74,s.r/.83),1,reach);
      trail.material.opacity=tail*(p.skid ? .57-.22*p.k : .72)*(reduced ? .64 : 1);
      charge.visible=p.ready;
      charge.position.set(s.pos[0],s.pos[1]+.051,s.pos[2]);
      charge.scale.setScalar(Math.max(.45,s.r/.83)*(.83+p.k*.22));
      charge.material.opacity=(.7-.24*p.k)*(reduced ? .58 : 1);
      chips.mesh.visible=!reduced&&(p.slide||p.skid||p.fade&&p.k<.62);
      if(chips.mesh.visible){
        const c=cos(yaw),z=sin(yaw);
        for(const d of motes){
          const f=p.slide?(time*4.5+d.i*.145)%1:p.skid?p.k:1;
          const sign=d.i%2?-1:1, side=sign*(.27+f*(.53+(d.i%5)*.081)), back=-.33-f*(1.35+(d.i%7)*.083);
          d.pos[0]=s.pos[0]+c*side+z*back;
          d.pos[1]=s.pos[1]+.052+sin(f*PI)*(.13+(d.i%6)*.045);
          d.pos[2]=s.pos[2]-z*side+c*back;
        }
        chips.show(motes,(d,m)=>{
          const q=(.037+.017*(d.i%5))*tail*(1-(p.skid?p.k*.47:0));
          m.makeRotationY(yaw).scale(scale.set(q,q*.67,q*1.74));
        });
      }
    },
    clear(){for(const m of [trail,charge]){m.geometry.dispose();m.material.dispose();}chips.dispose();root.clear();},
  };
}

export function powerPortrait(){
  const root=new Group(),rig=marbleMaterial(),tower=new Mesh(draw(true),rig.material);
  tower.rotation.set(.235,-.33,-.18);tower.scale.setScalar(.74);tower.position.set(-.12,.10,.20);
  face(true).frame(rig.bones,rig.bones[J.head],"proud",7,[.19,.08],1);
  const ribbon=createSlide(true);
  ribbon.frame({id:0,by:0,kind:"rook",act:"slide",t:.36,dur:.58,pos:[0,0,.19],vel:[0,0,0],heading:PI-.19,r:.83},.71,true);
  const hint=new Mesh(piecesOf([
    {shape:new BoxGeometry(.073,.021,.56),at:[.247,.049,1.02],turn:[0,-.71,0],color:"#69bfb2",glow:.34},
    {shape:new BoxGeometry(.073,.021,.56),at:[-.143,.049,1.045],turn:[0,.73,0],color:"#69bfb2",glow:.34},
  ]),matte({rim:.49,gloss:.31}));
  root.add(ribbon.root,tower,hint);
  return root;
}
