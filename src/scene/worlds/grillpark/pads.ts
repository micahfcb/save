/** Mustard, both split buns, and the rolling onion share the simulator's picnic-table layout. */
import { BufferAttribute,BufferGeometry,Color,DoubleSide,Group,InstancedMesh,Matrix4,Mesh,MeshBasicMaterial,SphereGeometry,Vector3,type Material } from "three";
import type { Boss,GameState,V3 } from "../../../contract.ts";
import { FRANK_JOIN,frankLength,frankSample } from "../../../sim/bosses/frank-rail.ts";
import { bottle } from "../../bosses/frank/mustard.ts";
import { bunMaterial,drawBun } from "../../bosses/frank/model.ts";
import { matte } from "../../bricks/pieces.ts";
import { shadeUnder } from "../../kit.ts";
import { Forge,spot,type Style } from "../racetrack/forge.ts";

const PI=Math.PI;
const MUSTARD="#fdbd37",LIGHT="#ffda60",CUSTARD="#ffe9a6",EDGE="#ac5d25",RED="#aa5365",PLUM="#71415f",MINT="#a8d0ad";
const ink=(c:string):Style=>({c});
const clamp=(v:number)=>Math.max(0,Math.min(1,v));
const RAIL=new Set(["wait","squirt","slide","misfit","bump","return","fit","warn","sneeze","dizzy","carried","flying"]);

/** Samples are in metres along the same line as the eight joints in the casing. */
function lane(route:number,low:boolean){
  const length=frankLength(route),steps=Math.ceil(length/(low?.16:.095)),rings=low?6:9;
  const position:number[]=[],normal:number[]=[],color:number[]=[],piece:number[]=[],index:number[]=[];
  const base=new Color(EDGE),gold=new Color(LIGHT),scan=new Color();
  for(let i=0;i<=steps;i++){
    const d=i/steps*length,[x,y,z]=frankSample(route,d),a=frankSample(route,d-.03),b=frankSample(route,d+.03);
    const dx=b[0]-a[0],dz=b[2]-a[2],l=Math.hypot(dx,dz)||1,sx=dz/l,sz=-dx/l;
    const mouth=.45+.55*clamp(Math.min(d,length-d)*3.6),width=(.37+.022*Math.sin(d*13.6)+.024*Math.sin(d*4.3))*mouth;
    for(let j=0;j<rings;j++){
      const n=i*rings+j,t=j/(rings-1)*PI,w=Math.cos(t),h=Math.sin(t),v=.37*w;
      position.push(x+sx*w*width,y+.11*h*mouth,z+sz*w*width);
      const nL=Math.hypot(v,h)||1;
      normal.push(sx*v/nL,h/nL,sz*v/nL);
      scan.copy(base).lerp(gold,.34+.63*h).toArray(color,n*3);piece.push(0,.053+.042*h);
      if(i>0&&j>0){const p=n-rings-1;index.push(p,p+1,n,p,n,n-1);}
    }
  }
  const geometry=new BufferGeometry();
  geometry.setAttribute("position",new BufferAttribute(Float32Array.from(position),3));
  geometry.setAttribute("normal",new BufferAttribute(Float32Array.from(normal),3));
  geometry.setAttribute("color",new BufferAttribute(Float32Array.from(color),3));
  geometry.setAttribute("aPiece",new BufferAttribute(Float32Array.from(piece),2));
  geometry.setIndex(index);geometry.computeBoundingSphere();
  return {geometry,countPerStep:(rings-1)*6,steps,length};
}

const BOTTLE_COLORS=["#d26869","#ab709e","#6b9995","#a78b69"];
function notch(f:Forge,kind:number){
  const start:readonly [number,number][]=[[-.39,-.34],[-.39,.34],[.40,0]];
  const angle=kind===1?PI*.5:kind===2?-PI*.5:0;
  f.place(spot(0,.161,.37,angle,1,-PI*.5));
  if(kind===0)f.press(start,.018,ink(CUSTARD));
  else if(kind<3)f.press([[-.39,-.22],[-.16,-.39],[.08,-.10],[.26,-.10],[.26,-.30],[.58,.01],[.26,.33],[.26,.14],[.017,.14],[-.21,-.111]],.018,ink(CUSTARD));
  else f.press([[-.51,-.14],[-.32,-.31],[.14,-.31],[.43,-.10],[.43,.15],[.55,.15],[.26,.48],[-.02,.15],[.118,.15],[.118,.046],[.051,-.03],[-.34,-.03],[-.51,-.14]],.018,ink(CUSTARD));
  f.place();
}
function platform(i:number,low:boolean){
  const f=new Forge(0,low),n=low?24:37;
  f.lathe([[.001,0],[.92,0],[1.062,.062],[1.091,.10],[1.026,.144],[.92,.152],[.001,.152]],n,
    j=>ink(j===2?CUSTARD:j===4?LIGHT:BOTTLE_COLORS[i]));
  for(let j=0;j<8;j++){
    const a=j*2*PI/8;
    f.egg([Math.sin(a)*.89,.158,Math.cos(a)*.89],[.071,.026,.073],ink("#f7d6a1"),8,4);
  }
  notch(f,i);
  return f.done();
}
function onion(low:boolean){
  const f=new Forge(0,low),n=low?17:26;
  f.egg([0,.78,-.12],[.91,.72,.704],ink("#a65575"),n,low?11:16,.84);
  f.egg([0,.78,.045],[.89,.667,.66],ink("#c77185"),n,low?10:16,.84);
  f.place(spot(0,.78,.632,0,[.94,1,.76],PI*.5));
  f.lathe([[.002,.029],[.085,.031],[.122,.034],[.192,.030],[.246,.027],[.292,.025],[.345,.023],[.40,.021],[.452,.016],[.507,.011],[.563,.005],[.627,.001],[.668,-.012]],n,
    i=>ink(["#ffe4d9","#d18aa6","#fdd9d8","#db9ab4","#fdd5e2","#d88daf","#fddde0","#bd6d95","#ffc9db","#d47aa1","#ecc0c8","#aa5f82"][i]));
  f.place();
  f.tube([[0,1.35,-.15],[-.17,1.55,-.22],[-.20,1.69,-.31]],.082,8,ink(PLUM));
  f.tube([[.036,1.366,-.15],[.165,1.51,-.27],[.298,1.62,-.32]],.073,8,ink("#a86d73"));
  for(let j=0;j<5;j++){
    const a=j*2*PI/5;
    f.tube([[.05*Math.sin(a),.29,-.76],[.122*Math.sin(a),.20,-.77],[.20*Math.sin(a),.154,-.71]],.025,5,ink("#e8bd9b"));
  }
  return f.done();
}
function puddle(low:boolean){
  const f=new Forge(0,low),n=low?24:39;
  const layers=[[0,.005],[.87,.009],[.94,.037],[1,.048],[.91,.086],[.75,.108],[.36,.12],[0,.13]];
  const outline=layers.map(([r,y])=>Array.from({length:n},(_,i):V3=>{
    const a=i/n*2*PI,s=(1+.099*Math.sin(5*a)+.059*Math.cos(3*a))*1.26;
    return [Math.cos(a)*s*r,y,Math.sin(a)*s*r];
  }));
  f.net(outline,(i)=>ink(i<3?EDGE:i===3?MUSTARD:LIGHT),true,true);
  for(let j=0;j<8;j++){
    const a=j*2.39996,r=.92+(j%3)*.21;
    f.egg([Math.sin(a)*r,.048,Math.cos(a)*r],[.145,.038,.103],ink(MUSTARD),9,5);
  }
  return f.done();
}

function createSpatter(low:boolean){
  const count=low?16:28,geo=new SphereGeometry(1,low?7:10,6),skin=new MeshBasicMaterial({color:LIGHT,transparent:true,opacity:.86,depthWrite:false});
  const mesh=new InstancedMesh(geo,skin,count),m=new Matrix4(),scale=new Vector3();
  mesh.count=0;mesh.renderOrder=3;mesh.frustumCulled=false;
  mesh.name="Mustard squirt beads";
  return {
    mesh,
    frame(t:number,head:V3,press?:V3){
      mesh.count=t<.995?count:0;if(mesh.count===0)return;
      for(let i=0;i<count;i++){
        const p=((i*.173+t*3.33)%1),a=i*2.39996,r=p*(.22+.52*(i%4)*.32),pull=i>count*.63&&press;
        const from=pull?press:head,s=(.073+.029*(i%3))*(1-p*.79);
        m.makeRotationZ(a+p*3).scale(scale.set(s*.98,s*(1.3+p),s));
        m.setPosition(from[0]+Math.cos(a)*r,(pull?.51:from[1])+.11+Math.sin(p*PI)*(.24+i%4*.105),from[2]+Math.sin(a)*r);
        mesh.setMatrixAt(i,m);
      }
      mesh.instanceMatrix.needsUpdate=true;
    },
    dispose(){geo.dispose();skin.dispose();},
  };
}

export function createPicnicRules(low:boolean){
  const root=new Group(),material=matte({rim:.49,gloss:.43}),bunSkin=bunMaterial(),ribbon=matte({rim:.47,gloss:.71,tight:31});
  ribbon.side=DoubleSide;
  const geos:BufferGeometry[]=[];
  const keep=(g:BufferGeometry)=>{geos.push(g);return g;};
  const add=(g:BufferGeometry,parent:Group=root,skin:Material=material)=>{const m=new Mesh(g,skin);parent.add(m);return m;};
  const road=[0,1,2].map(i=>{
    const section=lane(i,low),mesh=add(keep(section.geometry),root,ribbon);mesh.name=["Mustard to the short bun","Mustard to the long bun","Mustard around the onion"][i];
    return {...section,mesh};
  });
  const toggles=Array.from({length:4},(_,i)=>{
    const foot=new Group(),squeeze=bottle(!low),bottom=add(keep(platform(i,low)),foot);
    foot.add(squeeze);root.add(foot);
    const signal=new MeshBasicMaterial({color:"#fff2b8"}),ring=new Forge(0,low);
    ring.lathe([[.87,.158],[.932,.161],[.962,.156],[.995,.151]],low?23:38,ink("#ffffff"));
    const lamp=add(keep(ring.done()),foot,signal);lamp.name="Selected mustard bottle";
    return {foot,bottom,squeeze,signal,lamp};
  });
  const bulb=add(keep(onion(low)));bulb.name="Red onion, sliced open";
  const buns=[[6.45,2.50],[3.55,2.30]].map(([length,width],i)=>{const m=add(keep(drawBun(!low,length,width)),root,bunSkin);m.name=i===0?"Long split bun":"Short split bun";return m;});
  const p=keep(puddle(low)),pools=Array.from({length:5},()=>add(p));
  const spray=createSpatter(low);root.add(spray.mesh);
  root.name="Frank's mustard track and picnic food";
  return {
    root,
    frame(state:GameState,b:Boss|undefined,time:number){
      const parts=b?.parts,playing=!!b&&RAIL.has(b.act)&&state.phase!=="won";
      const route=b?.x.route??-1,ready=clamp(b?.x.ink??0),selected=road[route];
      for(const [i,segment] of road.entries()){
        segment.mesh.visible=playing&&route===i&&ready>.002;
        if(segment.mesh.visible)segment.geometry.setDrawRange(0,segment.countPerStep*Math.ceil(segment.steps*ready));
      }
      const phase=parts?.find((v,i)=>i<4&&v.act==="pressed");
      const head=selected?frankSample(route,selected.length*ready):[0,0,0] as V3;
      spray.frame(playing&&selected?ready:1,head,phase?.pos);
      for(const [i,{foot,squeeze,bottom,lamp,signal}] of toggles.entries()){
        const part=parts?.[i];foot.visible=playing&&!!part&&part.act!=="off";
        if(!foot.visible||!part)continue;
        const press=part.act==="pressed"?Math.sin(PI*clamp(part.t/Math.max(.02,part.dur))):0;
        const chosen=part.act==="lit";
        foot.position.set(part.pos[0],0,part.pos[2]);
        squeeze.position.set(i===3?.13:0,.13,-.30);
        squeeze.rotation.set(-.17-.23*press,-.11+i*.08,(i-1.5)*.082);
        squeeze.scale.set(.94+.11*press,.79-.30*press,.94+.11*press);
        bottom.scale.y=1-.22*press;
        signal.color.set(press>.32?LIGHT:chosen?CUSTARD:i===3?MINT:LIGHT);
        lamp.visible=chosen||press>.055||(i===0&&route>=0)||(i===3&&b?.stage===3&&b.x.onion===0);
        lamp.scale.setScalar(1+(chosen?.018*Math.sin(time*5):0));
      }
      const body=parts?.[4];bulb.visible=playing&&!!body&&body.act!=="off";
      if(bulb.visible&&body){
        const t=body.act==="rolling"?clamp(body.t/Math.max(.01,body.dur)):body.act==="aside"?1:0;
        const shake=b?.act==="bump"&&body.act==="ready"?.085*Math.sin(b.t*21)*Math.exp(-b.t*3):0;
        bulb.position.set(...body.pos);bulb.rotation.set(-.18+t*.72,.11-t*.08,-2.64*t+shake);
        shadeUnder(body.pos,.94,.72);
      }
      for(const [i,m] of buns.entries()){
        const q=parts?.[5+i];m.visible=playing&&!!q&&q.act!=="off";
        if(!m.visible||!q)continue;
        const awkward=q.act==="misfit"?Math.exp(-q.t*3)*Math.sin(q.t*20):0;
        const soft=q.act==="fit"?Math.sin(PI*clamp(q.t/.55)):0;
        m.position.set(...q.pos);m.rotation.y=awkward*.063;
        m.scale.set(1+.075*awkward+.044*soft,1-.1*soft,1-.053*awkward);
      }
      for(const [i,m] of pools.entries()){
        const q=state.idea?.parts?.[i];m.visible=state.phase==="wave"&&q?.id==="mustard-puddle";
        if(!m.visible||!q)continue;
        const splash=q.act==="used"?Math.sin(q.t*18)*Math.exp(-q.t*6):0;
        m.position.set(q.pos[0],Math.max(.018,q.pos[1]),q.pos[2]);m.rotation.y=i*1.47;
        m.scale.set(1+splash*.17,1+splash*.39,1+splash*.17);
      }
    },
    dispose(){
      for(const g of geos)g.dispose();for(const {squeeze,signal} of toggles){squeeze.geometry.dispose();squeeze.material.dispose();signal.dispose();}
      material.dispose();bunSkin.dispose();ribbon.dispose();spray.dispose();root.clear();
    },
  };
}
