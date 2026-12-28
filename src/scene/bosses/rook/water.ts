/** Local drops cling to the clockwork tower after it rolls into a fountain. */
import { Group,Mesh,RingGeometry,SphereGeometry,Vector3 } from "three";
import type { V3 } from "../../../contract.ts";
import { createMany } from "../../bricks/many.ts";
import { matte,piecesOf } from "../../bricks/pieces.ts";

const {sin,cos,PI}=Math;
const clamp=(n:number)=>Math.max(0,Math.min(1,n));
export function createSoak(fine:boolean){
  const root=new Group(), n=fine?30:16, h=fine?24:12, stretch=new Vector3();
  const translucent=()=>{const mat=matte({rim:.67,gloss:.62,tight:34});mat.transparent=true;mat.depthWrite=false;return mat;};
  const drop=createMany(piecesOf([{shape:new SphereGeometry(1,fine?12:8,8),color:"#c2e8ff",glow:.23}]),translucent(),n);
  const spray=createMany(piecesOf([{shape:new SphereGeometry(1,fine?12:8,7),color:"#a4e8ff",glow:.38}]),translucent(),h);
  const ring=new Mesh(piecesOf([
    {shape:new RingGeometry(.95,1,fine?65:34),turn:[-PI/2,0,0],color:"#a8dcf4",glow:.25},
    {shape:new RingGeometry(.87,.902,fine?65:34),turn:[-PI/2,0,0],color:"#eaf8fd",glow:.19},
  ]),translucent());
  const drops=Array.from({length:n},(_,i)=>({i,pos:[0,0,0] as V3})), sparks=Array.from({length:h},(_,i)=>({i,pos:[0,0,0] as V3}));
  for(const m of [drop.mesh,spray.mesh,ring]){m.renderOrder=3;m.frustumCulled=false;}
  for(let i=0;i<n;i++) drop.color(i,i%3===0?"#caf3ff":"#9cc9e9");
  for(let i=0;i<h;i++) spray.color(i,i%3===0?"#effdff":"#9adcff");
  root.name="Clockwork fountain soak";
  drop.mesh.name="Drips on Sir Straightline";
  spray.mesh.name="Fountain spray";
  ring.name="Fountain contact ripple";
  root.add(drop.mesh,spray.mesh,ring);
  return {
    root,
    frame(wet:number,time:number,age=-1){
      const k=clamp(wet),t=clamp(age/.74);
      root.visible=k>.014||age>=0&&age<.74;
      drop.mesh.visible=k>.014;
      drop.mesh.material.opacity=.49+.44*k;
      if(drop.mesh.visible){
        for(const d of drops){
          const f=(d.i*.162+time*(.66+(d.i%4)*.09))%1,a=d.i*2.399963;
          const r=.67+.25*(1-f)**4+.14*f**3;
          d.pos[0]=sin(a)*r+.033*sin(time*4+d.i);
          d.pos[1]=3.25-2.91*f*f;
          d.pos[2]=cos(a)*r+.045*sin(f*9+d.i);
        }
        drop.show(drops,(d,m)=>{const q=(.035+.018*(d.i%4)/4)*k;m.makeScale(q,q*2.4,q);});
      }
      ring.visible=spray.mesh.visible=age>=0&&age<.74;
      if(ring.visible){
        ring.position.y=.033;
        ring.scale.setScalar(.77+1.46*Math.sin(t*PI*.5));
        ring.material.opacity=.66*(1-t);
        spray.mesh.material.opacity=.88*(1-t*.65);
        for(const s of sparks){
          const a=s.i*2.399963,r=.43+t*(1.66+.63*((s.i%8)/7));
          s.pos[0]=sin(a)*r;
          s.pos[1]=.29+(1.17+.82*((s.i%5)/4))*Math.sin(t*PI*.97);
          s.pos[2]=cos(a)*r;
        }
        spray.show(sparks,(s,m)=>{
          const q=(.066+.026*(s.i%4))*(1-t*.7);
          m.makeRotationZ(Math.sin(s.i*2.399963)*.97).scale(stretch.set(q,q*(2.28-t),q));
        });
      }
    },
    clear(){drop.dispose();spray.dispose();ring.geometry.dispose();ring.material.dispose();root.clear();},
  };
}
