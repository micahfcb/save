/** Ink strokes drawn as a single mesh of short cylinders. The line joins
 * the cast and the mouth in world space, including during the jump. */
import { Color, CylinderGeometry, InstancedMesh, Matrix4, Quaternion, Vector3 } from "three";
import type { GameState } from "../../../contract.ts";

import { matte, piecesOf } from "../../bricks/pieces.ts";

const up = new Vector3(0,1,0);
const gold = new Color("#fcca42"), wake = new Color("#b5f5d6"), edge = new Color("#122c4f");
const white = new Color("#fff4df"), red = new Color("#fe5255"), ready = new Color("#55fbc6");
const rod = new Color("#873823"), tip = new Color("#fff7a8");
const end = new Set(["dizzy","carried","flying","jailed"]);

export function createPads() {
  const geometry = piecesOf([{shape:new CylinderGeometry(1,1,1,6),color:"#ffffff",glow:.09}]);
  const mesh = new InstancedMesh(geometry,matte({rim:.08,gloss:.1}),300);
  mesh.name="Hand painted reed loops, ripples and rod"; mesh.frustumCulled=false;
  const a=new Vector3(), b=new Vector3(), dir=new Vector3(), mid=new Vector3(), size=new Vector3();
  const m=new Matrix4(), q=new Quaternion(), top=new Vector3();
  function line(r:number,ink:Color) {
    const len=dir.subVectors(b,a).length();
    if(len<.0001) return;
    q.setFromUnitVectors(up,dir.normalize());
    m.compose(mid.addVectors(a,b).multiplyScalar(.5),q,size.set(r,len+r*.48,r));
    mesh.setMatrixAt(mesh.count,m);
    mesh.setColorAt(mesh.count++,ink);
  }
  function oval(x:number,y:number,z:number,r:number,depth:number,w:number,c:Color,amount=1){
    a.set(x+r,y,z);
    for(let i=1;i<=28*amount;i++){
      const h=i*Math.PI/14;
      b.set(x+r*Math.cos(h),y+.013*Math.sin(h*5),z+depth*Math.sin(h));
      line(w,c);
      a.copy(b);
    }
  }
  mesh.count=1;
  mesh.setMatrixAt(0,m.makeScale(.001,.001,.001)); mesh.setColorAt(0,wake);
  function draw(s:GameState,lip:Vector3,t:number){
    if(s.phase==="wave") {
      for(const p of s.idea?.parts??[]) {
        const [x,,z]=p.pos;
        if(p.act==="float"){
          oval(x,.075,z,1.35,1.35,.097,edge);
          oval(x,.15,z,1.35,1.35,.073,gold);
          a.set(x+.96,.14,z+.95); b.copy(a); b.y=.36+.06*Math.sin(t*5+x);line(.145,white);
          a.copy(b);b.y+=.19;line(.139,red);
        }else if(p.t<.61)oval(x,.12,z,1.4-p.t*2,1.4-p.t*2,.074,white);
        else oval(x,.057,z,1.35,1.35,.028,wake,p.t/p.dur);
      }
      return;
    }
    const fish=s.boss;
    if(!fish||end.has(fish.act))return;
    const u=s.units.find(u=>u.id===(fish.x.actor || s.active));
    if(!u)return;
    const [x,,z]=fish.pos, [hx,hy,hz]=u.pos;
    const tight=fish.x.tension||0, taut=fish.act==="leap"||fish.act==="taut";
    const rip=t*.83%1;
    oval(x,.07,z,.91+rip,.76+rip,.051*(1-rip),wake);
    oval(x,.07,z,1.31+rip,1.12+rip,.034*(1-rip),white,.68);
    a.set(hx+.36,hy+.19,hz-.34);
    if(fish.act==="net"){
      oval(x,fish.pos[1]+.45,z,1.42,1.42,.11,gold);
      for(let j=-2;j<=2;j++){
        const d=Math.sqrt(2-j*j*.24);
        a.set(x-d,fish.pos[1]+.32,z+j*.49);
        b.set(x+d,a.y,a.z);line(.046,white);
        a.set(x+j*.49,a.y,z-d);b.set(a.x,a.y,z+d);line(.046,white);
      }
      const helper=s.units.find(p=>p.id===s.partner && p.side==="hero");
      const hand=helper && Math.hypot(helper.pos[0]-x,helper.pos[2]-z)<5 ? helper.pos : u.pos;
      a.set(hand[0]-.22,hand[1]+.16,hand[2]-.2);
      const angle=Math.atan2(hand[0]-x,hand[2]-z);
      b.set(x+1.42*Math.sin(angle),fish.pos[1]+.45,z+1.42*Math.cos(angle));
      line(.08,rod);
      return;
    }
    for(let i=1;i<=8;i++){
      const k=i/8;
      b.set(hx+.36+.89*k,hy+.19+k*2.12-k*k*tight*1.29,hz-.34-1.65*k);
      line(.086-.04*k,i%3===0?gold:rod);
      a.copy(b);
    }
    top.copy(a);
    const colour=taut?ready:tip;
    for(let i=1;i<=18;i++){
      const k=i/18;
      b.lerpVectors(top,lip,k);b.y-=Math.sin(Math.PI*k)*1.39*(1-tight);
      line(taut ? .076 : .044,colour);
      if(i===13){const y=b.y; a.copy(b); b.y=y+.18;line(.175,white);a.copy(b); b.y+=.19;line(.16,taut?ready:red);b.y=y;}
      a.copy(b);
    }
    if(taut)oval(x,.14,z,1.97,1.78,.095,ready);
  }
  return {mesh,show(s:GameState,lip:Vector3,t:number){
    mesh.count=0;draw(s,lip,t);mesh.visible=mesh.count>0;
    mesh.instanceMatrix.needsUpdate=true;mesh.instanceColor!.needsUpdate=true;
  },dispose(){mesh.dispose();mesh.geometry.dispose();mesh.material.dispose();}};
}
