/** Route lights, rolling streaks, bank sparks and a full fan of jackpot pin lights. */
import { Color,Group,IcosahedronGeometry,InstancedMesh,Matrix4,MeshBasicMaterial,OctahedronGeometry,RingGeometry,Vector3 } from "three";
import type { Boss,GameEvent,V3 } from "../../../contract.ts";
import { FIRST,type PinPart } from "../../../sim/flippers.ts";
import { ROUTES } from "../../../worlds/pinball.ts";
import { SYMBOL_COLORS } from "./mechanisms.ts";

type Parts=NonNullable<Boss["parts"]>;
const clamp=(x:number)=>Math.min(1,Math.max(0,x));
const COLORS=SYMBOL_COLORS.map(c=>new Color(c));
const TAU=Math.PI*2;

function points(path:readonly V3[]){
  const out:V3[]=[];
  for(let i=1;i<path.length;i++){
    const a=path[i-1],b=path[i],d=Math.hypot(a[0]-b[0],a[2]-b[2]),n=Math.ceil(d/.51);
    for(let j=0;j<n;j++){
      const k=(j+.37)/n;
      out.push([a[0]+(b[0]-a[0])*k,.039,a[2]+(b[2]-a[2])*k]);
    }
  }
  return out;
}

type Mark={pos:V3;age:number;index:number};
type Burst={pos:V3;age:number;kind:string;index:number};

export function createEffects(low:boolean){
  const root=new Group(),matrix=new Matrix4(),scale=new Vector3(), tint=new Color();
  const paths=ROUTES.map(points);
  const route=new InstancedMesh(new IcosahedronGeometry(1,0),new MeshBasicMaterial({color:"white",toneMapped:false}),68);
  const tail=new InstancedMesh(new OctahedronGeometry(1),new MeshBasicMaterial({toneMapped:false,transparent:true,opacity:.78,depthWrite:false}),30);
  const count=low?55:82,stars=new InstancedMesh(new OctahedronGeometry(1),new MeshBasicMaterial({toneMapped:false,transparent:true,opacity:.89}),count);
  const disk=new InstancedMesh(new RingGeometry(.82,1,low?22:37).rotateX(-Math.PI*.5),new MeshBasicMaterial({toneMapped:false,transparent:true,opacity:.72,depthWrite:false}),11);
  const trails:Mark[][]=[[],[]],bursts:Burst[]=[];
  let was=-1,previous="";
  route.name="running bulbs for the lit target";tail.name="twin pinball trails";stars.name="bank sparks and jackpot fan";disk.name="outer light rings and strikes";
  for(const m of [route,tail,stars,disk]){m.frustumCulled=false;m.count=0;root.add(m);}
  root.name="pinball playfield light show";
  return {
    root,
    frame(dt:number,time:number,stateTime:number,parts:Parts|undefined,x:Record<string,number>|undefined,act:string,events:GameEvent[],bossPos?:V3,bossTime=0){
      if(stateTime<was){
        for(const line of trails)line.length=0;
        bursts.length=0;previous="";
      }
      for(const e of events){
        if(e.type!=="boss" || !["bank","flip","sink","rim","multiball","jackpot"].includes(e.what))continue;
        const index=e.what==="bank"?e.pos[0]>0?1:2:x?.lit??0;
        bursts.push({pos:[...e.pos],age:0,kind:e.what,index:Math.max(0,index)});
      }
      const lit=x?.lit??-1, selected=paths[lit], flash=act==="jackpot";
      if(flash&&previous!=="jackpot"&&bossPos&&!events.some(e=>e.type==="boss"&&e.what==="jackpot"))
        bursts.push({pos:[...bossPos],age:bossTime,kind:"jackpot",index:0});
      previous=act;
      route.count=selected?.length??0;
      if(selected)for(const [i,p] of selected.entries()){
        const beat=.5+.5*Math.sin(time*13-i*.522), pulse=beat**3, width=.058+.082*pulse;
        matrix.makeScale(width,.027+.029*pulse,width).setPosition(...p);
        route.setMatrixAt(i,matrix);route.setColorAt(i,tint.copy(COLORS[lit]).multiplyScalar(.60+.61*pulse));
      }
      let q=0;
      for(const [i,marks] of trails.entries()){
        const ball=parts?.[FIRST+i] as PinPart|undefined;
        if(ball&&stateTime!==was&&(ball.act==="shot"||ball.act==="rim")){
          const at=marks[0]?.pos, dx=at?ball.pos[0]-at[0]:1,dz=at?ball.pos[2]-at[2]:0;
          if(Math.hypot(dx,dz)>.15){
            if(Math.hypot(dx,dz)>3.22)marks.length=0;
            marks.unshift({pos:[...ball.pos],age:0,index:ball.route>=0?ball.route:i});
            if(marks.length>15)marks.pop();
          }
        }
        for(const a of marks)a.age+=dt;
        while(marks.length&&marks.at(-1)!.age>.255)marks.pop();
        for(const [j,a] of marks.entries()){
          const f=1-a.age/.26,r=.07+f*.13,neighbor=marks[Math.min(marks.length-1,j+1)];
          const spin=Math.atan2(a.pos[0]-neighbor.pos[0],a.pos[2]-neighbor.pos[2]);
          matrix.makeRotationY(spin).scale(scale.set(r,.021+.041*f,.28+r*f)).setPosition(a.pos[0],.069+f*.12,a.pos[2]);
          tail.setMatrixAt(q,matrix);
          tail.setColorAt(q++,tint.copy(COLORS[a.index]??COLORS[i]).multiplyScalar(.31+.69*f));
        }
      }
      was=stateTime;tail.count=q;
      let m=0,rings=0;
      for(let j=bursts.length-1;j>=0;j--){
        const b=bursts[j],jack=b.kind==="jackpot", life=jack?1.86:.62,age=(b.age+=dt)/life;
        if(age>1){bursts.splice(j,1);continue;}
        const [x0,y,z0]=b.pos,large=jack?count-12:10, pulse=Math.sin(Math.PI*clamp(age)),gold=jack||b.kind==="sink";
        for(let i=0;i<large&&m<count;i++){
          const a=i*2.39996,goldRatio=jack?(.26+(i%8)*.098):.48+(i%4)*.13;
          const reach=(jack?7.4:2.46)*age*goldRatio, height=(jack?1.2+(i%10)*.33:.39+(i%6)*.147)*pulse;
          const r=(gold?.106:.072)*(1+(i%3)*.48)*(1-.65*age);
          const fan=jack ? -Math.PI*.08+a*.46: a;
          matrix.makeRotationY(fan+time*2.7).scale(scale.set(r,r*(1+(i%4)*.22),r)).setPosition(x0+Math.sin(fan)*reach,Math.max(0,y)+height+r,z0+Math.cos(fan)*reach);
          stars.setMatrixAt(m,matrix);
          stars.setColorAt(m++,tint.copy(COLORS[jack?i%3:gold?0:b.index%3]).multiplyScalar(.63+.46*pulse));
        }
        const many=jack?3:1;
        for(let i=0;i<many&&rings<11;i++){
          const radius=(.29+age*(jack?6.87:2.2))*(1-i*.23), since=jack?1-age:.58*(1-age);
          matrix.makeScale(radius,1,radius).setPosition(x0,.071+i*.008,z0);
          disk.setMatrixAt(rings,matrix);
          disk.setColorAt(rings++,tint.copy(COLORS[jack?i:b.index%3]).multiplyScalar(since));
        }
      }
      stars.count=m;disk.count=rings;
      stars.material.opacity=flash?.98:.83;
      for(const mesh of [route,tail,stars,disk]){
        mesh.instanceMatrix.needsUpdate=true;
        if(mesh.instanceColor)mesh.instanceColor.needsUpdate=true;
      }
    },
    dispose(){for(const m of [route,tail,stars,disk]){m.geometry.dispose();m.material.dispose();m.dispose();}root.clear();},
  };
}
