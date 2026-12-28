/** Chess Garden's inset preview, bronze fountains and movable garden pieces. */
import { BufferGeometry,DoubleSide,Group,InstancedMesh,Matrix4,Mesh,MeshBasicMaterial,SphereGeometry,Vector3,type Material } from "three";
import type { Boss,GameState,V3 } from "../../../contract.ts";
import { drawKnight,knightMaterial } from "../../bosses/rook/model.ts";
import { matte } from "../../bricks/pieces.ts";
import { shadeUnder } from "../../kit.ts";
import { Forge,spot,type Style } from "../racetrack/forge.ts";

const PI=Math.PI;
const GOLD="#d89a46",BRASS="#f5c97f",INK="#263f48",AQUA="#8af4ea",GREEN="#5aa873",STONE="#9ac8ad",WATER="#74d7e9";
const ink=(c:string):Style=>({c});
const clamp=(n:number)=>Math.min(1,Math.max(0,n));
const main=new Set(["enter","think","slide","splash","reset","dizzy","carried","flying","jailed"]);

function fountain(low:boolean){
  const f=new Forge(.32,low),n=low?24:39;
  f.lathe([[.001,.009],[1.17,.009],[1.38,.041],[1.39,.096],[1.31,.161],[1.20,.185],[1.09,.177],[1.005,.111],[.001,.10]],n,
    i=>ink(i===2?"#506d63":i===4?GOLD:i===6?BRASS:STONE));
  f.lathe([[.003,.119],[1.03,.119],[1.09,.132],[1.07,.144],[.003,.144]],n,i=>ink(i===2?"#b8f2ef":"#54aebc"));
  f.lathe([[.002,.133],[.317,.133],[.324,.193],[.238,.248],[.162,.391],[.291,.455],[.293,.536],[.251,.579],[.001,.579]],n,
    i=>ink(i===2||i===4?GREEN:i===6?BRASS:"#658e78"));
  for(let j=0;j<8;j++){
    const a=j*2*PI/8;
    f.egg([Math.sin(a)*1.21,.178,Math.cos(a)*1.21],[.061,.034,.063],ink(BRASS),10,5);
  }
  return f.done();
}
function hedge(low:boolean){
  const f=new Forge(.64,low);
  f.brick([0,.123,0],[2.46,.242,1.76],.156,ink("#668879"));
  f.brick([0,.282,0],[2.30,.245,1.54],.109,ink("#456d62"));
  f.brick([0,.393,0],[2.37,.086,1.61],.038,ink(GOLD));
  for(let i=0;i<5;i++){
    const x=(i-2)*.387,h=1.10+.085*Math.cos(i*1.3);
    f.egg([x,.98,0],[.513,h*.73,.66],ink(i%2?"#4d9563":"#568e58"),low?10:16,low?7:10,.51,.56);
  }
  for(let i=0;i<(low?26:47);i++){
    const x=Math.sin(i*2.39996)*.98,y=.63+(i%13)*.076,z=Math.cos(i*2.39996)*.685;
    f.egg([x,y,z],[.19,.118,.15],ink(["#498451","#6da15c","#4b9766","#79aa64"][i%4]),8,6,.83);
    if(i%8===0)f.egg([x,y+.04,z*1.04],[.058,.064,.051],ink(["#f3be88","#d3838d"][i%2]),8,5);
  }
  return f.done();
}
function footPlate(leaf:boolean,low:boolean){
  const f=new Forge(0,low),n=low?22:32;
  f.lathe([[.002,0],[.88,0],[1.012,.064],[1.042,.131],[.948,.179],[.791,.181],[.735,.153],[.01,.153]],n,
    i=>ink(i===2?GOLD:i===4?BRASS:leaf?"#3a7959":"#555583"));
  if(leaf){
    f.place(spot(0,.169,0,-.22,1,-PI*.5));
    f.press([[-.52,-.41],[-.59,-.12],[-.46,.24],[-.12,.48],[.50,.55],[.46,.14],[.22,-.23],[-.10,-.43]],.021,ink("#a5ed9e"));
    f.place();
    f.tube([[-.54,.204,.42],[-.29,.204,.18],[.02,.204,-.105],[.32,.204,-.32]],.039,7,ink("#3f765a"));
  }else{
    const outline:V3[]=Array.from({length:18},(_,i)=>{const a=-.77+i/17*(PI*1.49);return [Math.cos(a)*.46,.191,Math.sin(a)*.48];});
    f.tube(outline,.084,9,ink("#d6dbf9"));
    for(const i of [2,5,9,13,16]){const [x,,z]=outline[i];f.egg([x,.265,z],[.036,.022,.035],ink("#807db3"),8,4);}
  }
  return f.done();
}
function tileMark(low:boolean){
  const f=new Forge(0,low);
  for(const side of [-1,1])for(const end of [-1,1]){
    f.brick([side*1.06,.008,end*1.29],[.53,.022,.158],.012,ink(INK));
    f.brick([side*1.29,.008,end*1.06],[.158,.022,.54],.012,ink(INK));
    f.brick([side*1.06,.027,end*1.29],[.48,.028,.106],.010,ink("#ffffff"));
    f.brick([side*1.29,.027,end*1.06],[.106,.028,.49],.010,ink("#ffffff"));
  }
  return f.done();
}
function bead(low:boolean){
  const f=new Forge(0,low);
  f.lathe([[.002,.002],[.26,.002],[.309,.018],[.311,.033],[.269,.063],[.002,.063]],low?12:18,ink(INK));
  f.lathe([[.002,.064],[.207,.064],[.218,.087],[.198,.104],[.002,.104]],low?12:18,ink("#ffffff"));
  return f.done();
}
function stopMark(low:boolean){
  const f=new Forge(0,low);
  f.brick([0,.090,0],[.87,.108,.60],.047,ink(INK));
  f.brick([0,.164,0],[.67,.036,.20],.016,ink("#ffffff"));
  return f.done();
}
function launcher(low:boolean){
  const f=new Forge(0,low),n=low?18:30;
  f.lathe([[.001,0],[1.16,0],[1.34,.077],[1.34,.136],[1.28,.216],[1.04,.229],[.001,.229]],n,
    i=>ink(i===2?GOLD:i===3?BRASS:STONE));
  for(let j of [-1,1])f.brick([j*.60,.243,0],[.16,.21,1.72],.068,ink("#7a8d82"));
  f.egg([0,.412,0],[.361,.337,.361],ink("#a9b1df"),low?12:17,low?7:11);
  f.egg([-.105,.55,.17],[.106,.069,.052],ink("#e7f2ff"),10,6);
  return f.done();
}

function streams(low:boolean){
  const n=low?21:42,geo=new SphereGeometry(1,low?6:9,low?5:7),mat=new MeshBasicMaterial({color:WATER,transparent:true,opacity:.74,depthWrite:false});
  const mesh=new InstancedMesh(geo,mat,n),m=new Matrix4(),scale=new Vector3();
  mesh.name="Fountain jets";mesh.renderOrder=3;mesh.frustumCulled=false;mesh.count=0;
  return {
    mesh,
    frame(act:string,t:number,time:number){
      const spent=act==="spent",spray=act==="splash";
      mesh.count=spent?Math.floor(n/3):n;
      const boost=spray?Math.sin(clamp(t/.85)*PI)*.74:0;
      for(let i=0;i<mesh.count;i++){
        const a=i%6*PI/3+.21*(i%4),k=(i*.193+time*(spent?.33:.88))%1;
        const d=.071+k*(spent?.41:.91+boost*.34),p=4*k*(1-k),ambient=.048+.020*(i%4),wide=ambient*(spray?1.28:1);
        const y=.32+(spent?.25:.87+boost)*p-.21*k;
        m.makeRotationZ(.42*Math.sin(a)*(1-2*k)).scale(scale.set(wide,wide*(2.14+p),wide)).setPosition(Math.sin(a)*d,y,Math.cos(a)*d);
        mesh.setMatrixAt(i,m);
      }
      mesh.instanceMatrix.needsUpdate=true;
    },
    dispose(){geo.dispose();mat.dispose();},
  };
}

export function createChessProps(low:boolean){
  const root=new Group(),metal=matte({rim:.56,gloss:.49}),mint=knightMaterial(),geos:BufferGeometry[]=[];
  const keep=(g:BufferGeometry)=>{geos.push(g);return g;};
  const add=(g:BufferGeometry,parent:Group=root,skin:Material=metal)=>{const m=new Mesh(g,skin);parent.add(m);return m;};
  const basin=keep(fountain(low));
  const sealBuilder=new Forge(0,low);
  sealBuilder.place(spot(0,.186,.73,0,1,-PI*.5));
  sealBuilder.press([[-.36,.02],[-.25,.13],[-.11,-.027],[.27,.33],[.38,.23],[-.118,-.207]],.012,ink("#ffffff"));
  const seal=keep(sealBuilder.done()),sealInk=new MeshBasicMaterial({color:"#315b4d",side:DoubleSide});
  const fountains=[0,1].map(()=>{
    const base=new Group(),water=streams(low);root.add(base);add(basin,base);base.add(water.mesh);
    const complete=add(seal,base,sealInk);
    return {base,water,complete};
  });
  const knight=add(keep(drawKnight(!low)),root,mint),green=add(keep(hedge(low)));
  const plate=[false,true].map(f=>add(keep(footPlate(f,low))));
  const edgeSkin=new MeshBasicMaterial({color:AQUA,vertexColors:true,transparent:true,opacity:.91,side:DoubleSide,depthWrite:false});
  const selection=add(keep(tileMark(low)),root,edgeSkin);selection.renderOrder=2;selection.name="Preview square";
  const routeDot=keep(bead(low)),endDot=keep(stopMark(low));
  const dotColors=Array.from({length:4},()=>new MeshBasicMaterial({color:AQUA,vertexColors:true,side:DoubleSide}));
  const dots=dotColors.map(m=>add(routeDot,root,m));
  const stopColor=new MeshBasicMaterial({color:"#ffd49a",vertexColors:true,side:DoubleSide});
  const stop=add(endDot,root,stopColor);stop.name="Last reachable square";
  const launch=keep(launcher(low)),springs=Array.from({length:5},()=>add(launch));
  root.name="Chess Garden pieces and inlaid route";
  return {
    root,
    frame(state:GameState,b:Boss|undefined,time:number){
      const p=b?.parts,show=!!b&&main.has(b.act)&&state.phase!=="won";
      for(const [i,{base,water,complete}] of fountains.entries()){
        const f=p?.[i];base.visible=show&&!!f&&f.act!=="off";
        if(!base.visible||!f)continue;
        base.position.set(...f.pos);water.frame(f.act,f.t,time);complete.visible=f.act==="spent";
      }
      for(const [i,piece] of [knight,green].entries()){
        const q=p?.[2+i];piece.visible=show&&!!q&&q.act!=="off";
        if(!piece.visible||!q)continue;
        const k=clamp(q.t/Math.max(.01,q.dur)),leap=q.act==="hop"?Math.sin(PI*k):0;
        piece.position.set(...q.pos);piece.rotation.set(-leap*.24,i===0?PI-q.heading:0,i===1&&q.act==="slide"?.05*Math.sin(k*PI*2):0);
        if(q.act==="slide")piece.position.y+=.026*Math.sin(k*PI);
        shadeUnder(q.pos,i===0?.77:1.17,.76-.26*leap);
      }
      for(const [i,mark] of plate.entries()){
        const q=p?.[5+i];mark.visible=show&&!!q&&q.act!=="off";
        if(!mark.visible||!q)continue;
        mark.position.set(q.pos[0],.008,q.pos[2]);
        mark.scale.set(1,q.act==="used"?.63:1,1);
      }
      const preview=p?.[4];selection.visible=show&&!!preview&&preview.act!=="off";
      if(selection.visible&&preview){
        selection.position.set(...preview.pos);
        edgeSkin.color.set(preview.act==="blocked"?"#ffd18b":preview.act==="splash"?"#b6fff5":"#c9ecff");
        edgeSkin.opacity=.76+.15*Math.sin(time*5.7);
      }
      stop.visible=false;
      for(const [i,mark] of dots.entries()){
        const q=p?.[7+i];mark.visible=show&&!!q&&q.act!=="off";
        if(!mark.visible||!q)continue;
        const strong=q.act==="splash",size=strong?1.38:1+.13*Math.sin(time*7.1-i*.87);
        mark.position.set(...q.pos);mark.scale.setScalar(size);
        dotColors[i].color.set(strong?"#c7fffb":q.act==="stop"?"#ffc980":q.act==="run"?"#e9f7fb":"#99efe8");
        if(q.act==="stop"){
          stop.visible=true;stop.position.set(q.pos[0],q.pos[1],q.pos[2]);
          const from=b!.pos;stop.rotation.y=Math.atan2(q.pos[0]-from[0],q.pos[2]-from[2]);
        }
      }
      for(const [i,m] of springs.entries()){
        const q=state.idea?.parts?.[i];m.visible=state.phase==="wave"&&q?.id==="marble-launcher";
        if(!m.visible||!q)continue;
        const move=q.act==="slide"?Math.sin(q.t*24)*Math.exp(-q.t*6):0;
        m.position.set(q.pos[0],0,q.pos[2]);m.scale.set(1,1+move*.45,1);m.rotation.y=i*1.17+move*.39;
      }
    },
    dispose(){for(const g of geos)g.dispose();for(const m of [metal,mint,edgeSkin,stopColor,sealInk,...dotColors])m.dispose();for(const f of fountains)f.water.dispose();root.clear();},
  };
}
