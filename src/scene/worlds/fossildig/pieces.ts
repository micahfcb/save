/** Four fossils move between the sand, a hero, and a matching recess. */
import { Color,Group,InstancedMesh,Matrix4,Mesh,MeshBasicMaterial,OctahedronGeometry,RingGeometry,SphereGeometry } from "three";
import type { GameEvent,GameState,V3 } from "../../../contract.ts";
import { FOSSILS,PILES,STANDS } from "../../../worlds/fossildig.ts";
import { drawFossil,drawSocket } from "../../bosses/bones/model.ts";
import { matte } from "../../bricks/pieces.ts";
import { Forge,spot } from "../racetrack/forge.ts";
import { tint } from "./site.ts";
import { rockMaterial } from "./surfaces.ts";

const N=FOSSILS.length;
const COLORS=["#eb9870","#80c6bb","#edc578","#c3aad2"];
const COLOR=COLORS.map((hex)=>new Color(hex));
const TAU=Math.PI*2;
const TILT=[-.45,-.97,-.45,-.45];

function bed(low:boolean) {
  const f=new Forge(.28,low), n=low?12:22;
  f.lathe([[.04,.01],[.67,.014],[.78,.053],[.73,.11],[.62,.16],[.42,.173],[.22,.188],[0,.182]],n,(i)=>tint(i<3?"#95735c":"#906c57",1));
  for(let i=0;i<n/2;i++){
    const a=i*TAU/(n/2),r=.64+(i%2)*.08;
    f.egg([Math.cos(a)*r,.055,Math.sin(a)*r],[.17,.12,.099],tint(i%2?"#ad8368":"#c0926c",1),7,4,.67);
  }
  return f.done();
}

function cabinet(low:boolean,index:number,cache=false) {
  const f=new Forge(.38,low), c=cache?"#7a6051":"#566567", trim=cache?"#c89160":COLORS[index];
  const h=cache?.58:STANDS[index][1], base:V3=cache?[1.53,.31,1.22]:[1.56,.20,1.09];
  f.brick([0,base[1]*.5,0],base,.084,tint("#866951"));
  if(h>.50){
    const top=h-.17;
    f.brick([0,h*.49,-.10],[.31,top,.38],.045,tint(c));
    f.brick([0,h*.28,.05],[.55,.16,.47],.048,tint("#ae8962"));
  }
  const p=spot(0,h,-.11,0,1,cache?-.45:TILT[index]);
  f.place(p).brick([0,0,0],[1.42,1.03,.18],.123,tint(c));
  f.brick([0,0,.101],[1.19,.829,.047],.075,tint(cache?"#5e4f4d":"#344f55"));
  for(const x of [-.60,.60])for(const y of [-.41,.41])f.egg([x,y,.131],[.039,.041,.025],tint(trim,3),8,5);
  if(cache){
    f.brick([0,0,.134],[.75,.52,.051],.065,tint("#a77a55"));
    for(const k of [-1,1])f.tube([[k*.29,-.16,.181],[-k*.29,.16,.181]],.035,5,tint("#e3a36a"));
  }
  return f.done();
}

const LIMIT=28;
type Burst={age:number;pos:V3;type:"dust"|"star";index:number};

function createBursts(low:boolean) {
  const root=new Group(), dust=new InstancedMesh(new SphereGeometry(1,low?6:8,low?4:6),new MeshBasicMaterial({transparent:true,opacity:.47,depthWrite:false,color:"#dfb187"}),LIMIT);
  const stars=new InstancedMesh(new OctahedronGeometry(1),new MeshBasicMaterial({color:"#fff2b8"}),LIMIT);
  dust.name="fossil dig sand puffs";stars.name="fossil dig fit sparks";
  for(const m of [dust,stars])m.frustumCulled=false;
  dust.count=stars.count=0;
  root.add(dust,stars);
  const work=new Matrix4(), bursts:Burst[]=[];
  return {
    root,
    frame(dt:number,events:GameEvent[]){
      for(const e of events){
        if(e.type!=="boss")continue;
        if(e.what==="fit"||e.what==="stash"||e.what==="wrong")bursts.push({type:"star",age:0,pos:e.pos,index:e.what==="wrong"?3:2});
        if(e.what==="trip"||e.what==="shake")bursts.push({type:"dust",age:e.what==="trip"?-.26:0,pos:e.pos,index:1});
      }
      let cloud=0,glint=0;
      for(let j=bursts.length-1;j>=0;j--){
        const burst=bursts[j], t=burst.age+=dt;
        if(t>.74){bursts.splice(j,1);continue;}
        if(t<0)continue;
        const star=burst.type==="star", k=t/.74, mesh=star?stars:dust;
        const [x,y,z]=burst.pos;
        for(let i=0;i<(star?8:13);i++){
          const idx=star?glint++:cloud++;
          if(idx>=LIMIT)break;
          const a=i*TAU/(star?8:13), travel=t*(star?1.0:1.94)*(1+(i%4)*.22), r=star?.1*(1-k):(.10+.26*k)*(1-.73*k)*(1+(i%3)*.23);
          work.makeScale(r,star?r*1.7:r*.65,r).setPosition(x+Math.cos(a)*travel,y+.16+Math.sin(k*Math.PI)*(.32+(i%4)*.11),z+Math.sin(a)*travel);
          mesh.setMatrixAt(idx,work);
          if(star)mesh.setColorAt(idx,COLOR[burst.index]);
        }
      }
      dust.count=Math.min(cloud,LIMIT);stars.count=Math.min(glint,LIMIT);
      dust.instanceMatrix.needsUpdate=stars.instanceMatrix.needsUpdate=true;
      if(stars.instanceColor)stars.instanceColor.needsUpdate=true;
    },
    dispose(){for(const m of [dust,stars]){m.geometry.dispose();m.material.dispose();m.dispose();}},
  };
}

export function createPieces(low:boolean) {
  const root=new Group(), ground=rockMaterial(), ivory=matte({gloss:.24,tight:24});
  const stones=new InstancedMesh(bed(low),ground,N), sites=FOSSILS.map((id,i)=>{
    const loose=new Mesh(drawFossil(i,!low),ivory), slot=new Mesh(drawSocket(i,!low),ivory), pedestal=new Mesh(cabinet(low,i),ground);
    loose.name=`fossil ${id}`;slot.name=`tray silhouette for ${id}`;pedestal.name=`tray for ${id}`;
    loose.matrixAutoUpdate=slot.matrixAutoUpdate=pedestal.matrixAutoUpdate=false;
    return {loose,slot,pedestal};
  });
  const cache=new Mesh(cabinet(low,0,true),ground), bursts=createBursts(low);
  const markers=new InstancedMesh(new RingGeometry(.851,1,low?22:36).rotateX(-Math.PI/2),new MeshBasicMaterial({opacity:.60,transparent:true,depthWrite:false}),N+1);
  stones.name="fossil piles in the sand";markers.name="piece and matching socket marks";cache.name="stolen fossil cache";
  stones.frustumCulled=markers.frustumCulled=false;
  root.add(stones,markers,cache,bursts.root);
  for(const {loose,slot,pedestal} of sites)root.add(loose,slot,pedestal);
  const set=(mesh:Mesh,matrix:Matrix4)=>{mesh.matrix.copy(matrix);mesh.matrixWorldNeedsUpdate=true;};
  return {
    root,
    frame(dt:number,state:GameState,events:GameEvent[],time:number){
      const boss=state.boss?.id==="bones"?state.boss:null,data=boss??state.idea,parts=data?.parts;
      const available=!!parts?.length;
      root.visible=available;
      if(!available||!parts||!data)return;
      let bedCount=0, markCount=0;
      const held=data.x.held;
      const mark=(x:number,z:number,c:Color,r:number)=>{markers.setMatrixAt(markCount,spot(x,.022,z,0,r));markers.setColorAt(markCount++,c);};
      for(const [i,{loose,slot,pedestal}] of sites.entries()){
        const p=parts[i], s=parts[N+i];
        const ready=p.act==="ready", floorFitted=!boss&&p.act==="fit";
        const active=p.act!=="hidden";
        const [x,y,z]=p.pos, stash=data.x.stolen===i;
        const wobble=.06*Math.sin(time*3+i*1.64);
        loose.visible=active&&(!boss||p.act!=="fit");
        if(loose.visible){
          if(ready){
            const lift=.073*Math.sin(time*3.2+i);
            set(loose,spot(x,y+(stash?.70:.77)+lift,z,0,1.11,-.42,wobble));
            mark(x,z,COLOR[i],.82+lift);
          }else if(floorFitted){
            set(loose,spot(x,y,z,0,.91,TILT[i]));
          }else{
            const grab=p.act==="held", demo=boss?.x.demo&&data.x.by<0, lift=demo&&grab?.77:0;
            const motion=p.act==="fitting"?.25:p.act==="stolen"?.63:p.act==="back"?.42:0;
            set(loose,spot(x,y+lift,z,grab?-p.heading:Math.sin(p.t*4.6)*motion,grab?.87:1.01,-.24+motion*Math.sin(p.t*8),wobble+motion*Math.sin(p.t*8)));
          }
        }
        if(active){
          const [a,,b]=PILES[i];
          stones.setMatrixAt(bedCount++,spot(a,0,b,.22*i));
        }
        slot.visible=!boss&&s.act==="open";
        pedestal.visible=!boss&&s.act!=="hidden";
        if(pedestal.visible)set(pedestal,spot(s.pos[0],0,s.pos[2]));
        if(held===i&&s.act==="open")mark(s.pos[0],s.pos[2],COLOR[i],.84);
        if(slot.visible){
          const pulse=held===i?1.10+.052*Math.sin(time*7):1;
          set(slot,spot(...s.pos,0,.91*pulse,TILT[i]));
        }
      }
      const stash=parts[N*2];
      cache.visible=stash?.act==="ready";
      if(cache.visible)cache.position.set(...stash.pos);
      stones.count=bedCount;markers.count=markCount;
      stones.instanceMatrix.needsUpdate=markers.instanceMatrix.needsUpdate=true;
      if(markers.instanceColor)markers.instanceColor.needsUpdate=true;
      bursts.frame(dt,events);
    },
    dispose(){
      for(const s of sites)for(const mesh of [s.loose,s.slot,s.pedestal])mesh.geometry.dispose();
      cache.geometry.dispose();stones.geometry.dispose();markers.geometry.dispose();markers.material.dispose();
      stones.dispose();markers.dispose();bursts.dispose();ground.dispose();ivory.dispose();root.clear();
    },
  };
}
