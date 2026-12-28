/** The seesaws use the same pivot, slope and peg origins as the rules. */
import { Group,Mesh } from "three";
import type { Boss,GameState,V3 } from "../../../contract.ts";
import { SPLINTER_BOARDS,SPLINTER_HALF,SPLINTER_PEGS } from "../../../worlds/sawdust.ts";
import { Forge,spot } from "../racetrack/forge.ts";
import { inlay,metal,oak,paint,woodShopMaterial } from "./materials.ts";

const PI=Math.PI;
const SIDES=[-1,1] as const;
const C={ink:"#382d31",teal:"#2e958c",ruby:"#bf5c47",gold:"#fac666",moss:"#98f3a6",light:"#ffe4a0",dusk:"#83544b"};
export const plankSlope=(b:Boss|undefined,index:number)=>Math.sin((index===0?b?.x.tiltA:b?.x.tiltB)??0);
const disc=(f:Forge,x:number,y:number,z:number,r:number,wide:number,col:string)=>{
  f.place(spot(x,y,z)).lathe([[.01,0],[r*.89,0],[r,wide*.39],[r,wide*.59],[r*.86,wide],[.001,wide]],14,metal(col));
  f.place();
};

function rocker(low:boolean){
  const f=new Forge(.8,low);
  for(const [i,p] of SPLINTER_BOARDS.entries()){
    const [x,_,z]=p,accent=i===0?C.teal:C.ruby;
    f.place(spot(x,-.44,z)).brick([0,.078,0],[3.51,.16,2.14],.076,oak("#5b3a31"));
    for(const side of SIDES){
      const q=spot(x+side*1.29,-.44,z,PI*.5);
      f.place(q).press([[-1.02,.13],[1.02,.13],[.46,.92],[.20,1.11],[-.20,1.11],[-.46,.92]],.23,paint(accent),oak("#604036"),true);
      f.place(spot(x+side*1.60,.521,z,-PI*.5,1,PI*.5)).lathe([[.01,-.08],[.23,-.08],[.32,0],[.31,.078],[.24,.146],[.003,.146]],low?12:20,metal("#b07744"));
    }
    for(const side of SIDES){
      f.place(spot(x,-.42,z+side*3.43)).brick([0,.079,0],[3.18,.158,.48],.055,oak("#624039"));
      for(const a of SIDES)disc(f,x+a*1.31,-.239,z+side*3.42,.104,.047,"#c2925c");
    }
  }
  return f.done();
}

function plank(i:number,low:boolean){
  const f=new Forge(0,low),accent=i===0?C.teal:C.ruby;
  f.brick([0,-.185,0],[3.15,.32,7.3],.055,oak("#926044"));
  for(const [j,c] of ["#bd8750","#d39d65","#ca9056"].entries()){
    f.brick([(j-1)*1.043,-.056,0],[1.034,.112,7.28],.035,oak(c));
  }
  for(const side of SIDES){
    f.brick([side*1.548,-.112,0],[.063,.235,7.22],.046,paint(accent));
    f.brick([0,-.109,side*3.602],[3.126,.239,.092],.04,paint(accent));
    for(const x of [-1.28,1.28]){
      for(const depth of [.48,2.21,3.47])disc(f,x,.002,side*depth,.092,.032,"#6c573c");
    }
    for(let n=-2;n<=2;n++){
      const x=n*.53,z=side*3.28;
      f.quad([x-.16,.008,z+.10],[x+.19,.008,z+.10],[x+.27,.008,z-.065],[x-.08,.008,z-.065],paint(n%2===0?"#70503d":accent));
    }
  }
  f.brick([0,-.023,0],[3.13,.071,.31],.023,metal("#ae7855"));
  for(const x of [-1.15,0,1.15])disc(f,x,.017,0,.083,.021,"#e5bb7f");
  return f.done();
}

function pegSocket(low:boolean){
  const f=new Forge(0,low);
  f.lathe([[.01,.011],[.207,.011],[.207,.021],[.25,.022],[.305,.039],[.34,.073],[.351,.045],[.35,.0]],low?14:23,i=>i<2?oak(C.ink):metal("#8b6752"));
  return f.done();
}
function pegStem(low:boolean){
  const f=new Forge(0,low);
  f.lathe([[.006,-.45],[.13,-.22],[.146,-.07],[.14,.23],[.133,.377],[.001,.378]],low?12:18,i=>metal(i===2?"#ba7d42":"#d3a85f"));
  return f.done();
}
function pegHead(low:boolean){
  const f=new Forge(0,low);
  f.lathe([[.001,-.07],[.128,-.07],[.145,.043],[.145,.223],[.188,.261],[.295,.287],[.343,.335],[.341,.412],[.308,.456],[.065,.469],[.002,.464]],low?16:26,
    i=>i<4?metal("#d9a654"):i<7?metal("#b16f38"):metal(C.gold));
  f.brick([0,.466,0],[.345,.022,.070],.013,oak("#79513d"));
  f.brick([0,.468,0],[.104,.022,.271],.014,oak("#79513d"));
  return f.done();
}

const floorShape=(f:Forge,line:readonly (readonly [number,number])[],color:string,y=.01)=>{
  f.place(spot(0,y,0,0,1,-PI*.5)).press(line,0,inlay(color));f.place();
};
function marker(kind:"lure"|"foot",low:boolean){
  const f=new Forge(0,low),r=kind==="lure"?1.25:1.03;
  f.lathe([[.001,.005],[r*.77,.005],[r*.77,.018],[r*.89,.018],[r,.036],[r*1.045,.023],[r*1.05,.008]],low?30:44,
    i=>i===3?inlay(kind==="lure"?"#72ded2":C.light):paint(kind==="lure"?"#2e786e":"#654938"));
  if(kind==="lure"){
    for(const z of [-.33,.38]){
      floorShape(f,[[-.67,z+.05],[-.59,z+.34],[0,z+.61],[.59,z+.34],[.67,z+.05],[0,z+.31]],"#ffecaa",.055);
    }
  }else{
    for(const side of SIDES){
      const x=side*.66;
      f.egg([x,.033,.08],[.181,.026,.313],inlay(C.light),11,5,.9);
      f.egg([x-.08,.035,-.22],[.111,.027,.12],inlay(C.light),9,5);
    }
  }
  return f.done();
}
function dial(low:boolean){
  const f=new Forge(0,low),n=32;
  for(let i=0;i<n;i++){
    const a=i*2*PI/n-.08,b=(i+1)*2*PI/n-.117;
    const pos=(r:number,t:number):V3=>[Math.sin(t)*r,.053,-Math.cos(t)*r];
    f.quad(pos(.87,a),pos(.87,b),pos(1.037,b),pos(1.037,a),inlay(C.moss));
  }
  return f.done();
}
function shavings(low:boolean){
  const f=new Forge(0,low);
  f.lathe([[.001,0],[.97,0],[1.21,.021],[1.17,.057],[1.03,.082],[.001,.084]],low?16:24,i=>oak(i===3?"#a77553":"#765044"));
  for(let i=0;i<(low?8:12);i++){
    const a=i*2.399,x=Math.sin(a)*(.32+.29*(i%3)),z=Math.cos(a)*(.32+.26*(i%3));
    const path=Array.from({length:7},(_,j)=>[x+Math.sin(a+j*.55)*(.060+.024*j),.092+.050*j,z+Math.cos(a+j*.55)*(.06+.024*j)] as V3);
    f.tube(path,.048,5,oak(i%2?"#e8ad71":"#cc874c"));
  }
  return f.done();
}

const COURSE=new Set(["enter","lure","mount","balance","straighten","stamp","settle","warn","clack","dizzy","carried","flying","jailed"]);
export function createCourse(low:boolean){
  const root=new Group(),material=woodShopMaterial(),geometries:ReturnType<Forge["done"]>[]=[];
  const keep=(g:ReturnType<Forge["done"]>)=>{geometries.push(g);return g;};
  const mesh=(g:ReturnType<Forge["done"]>,parent:Group=root)=>{const m=new Mesh(g,material);parent.add(m);return m;};
  mesh(keep(rocker(low)));
  const boards=SPLINTER_BOARDS.map((p,i)=>{
    const board=mesh(keep(plank(i,low)));
    board.name=`seesaw ${i+1}`;board.position.set(...p);
    return board;
  });
  const socket=keep(pegSocket(low)),stem=keep(pegStem(low)),cap=keep(pegHead(low));
  const pegs=Array.from({length:3},()=>{
    const pivot=new Group(),pin=new Group();root.add(pivot);pivot.add(pin);
    mesh(socket,pivot);const shaft=mesh(stem,pin),head=mesh(cap,pin);
    head.name="bending brass pin";pivot.name="peg socket on seesaw";
    return {pivot,pin,shaft,head};
  });
  const lureMark=mesh(keep(marker("lure",low))),foot=mesh(keep(marker("foot",low))),meter=mesh(keep(dial(low)));
  const scrap=keep(shavings(low)),traps=Array.from({length:5},()=>mesh(scrap));
  root.name="workshop seesaws and foot marks";
  return {
    root,
    frame(state:GameState,time:number){
      const b=state.boss?.id==="splinter"&&COURSE.has(state.boss.act)?state.boss:undefined,parts=b?.parts;
      for(const [i,board] of boards.entries()){
        const angle=Math.atan(plankSlope(b,i));
        board.rotation.x=-angle;
        board.scale.z=1/Math.cos(angle);
      }
      for(const [i,{pivot,pin,shaft,head}] of pegs.entries()){
        const p=parts?.[i+2],spec=b&&SPLINTER_PEGS[b.stage-1]?.[i];
        pivot.visible=!!p&&!!spec&&p.act!=="off";
        if(!pivot.visible||!p||!spec||!b)continue;
        pivot.position.set(...p.pos);pivot.rotation.x=-Math.atan(plankSlope(b,spec.board));
        const strike=b.act==="straighten"&&b.x.peg===i;
        const bent=spec.bent&&b.x.peg===i&&!b.x.straight;
        const k=strike?Math.min(1,b.t/Math.max(.01,b.dur)):0;
        const straighten=Math.min(1,Math.max(0,(k-.42)*2.45));
        const compression=b.x[`d${i}`]??0,hidden=p.act==="covered";
        const depth=hidden?.73:compression*.70;
        pin.position.y=-depth;
        head.position.y=.335-(hidden?.011:0);
        head.rotation.z=bent?(.54+.035*Math.sin(time*11))*(1-straighten):0;
        shaft.visible=!hidden&&compression<.99;
      }
      const lure=parts?.[5],mark=parts?.[6];
      lureMark.visible=lure?.act==="live";
      if(lureMark.visible&&lure&&b){
        lureMark.position.set(...lure.pos);lureMark.rotation.y=b.x.side<0?0:PI;
        const breath=1+.038*Math.sin(time*5.8);lureMark.scale.set(breath,1,breath);
      }
      foot.visible=meter.visible=!!b&&!!mark&&(mark.act==="ready"||mark.act==="live");
      if(foot.visible&&mark&&b){
        const angle=Math.atan(plankSlope(b,b.x.board));
        foot.position.set(...mark.pos);foot.rotation.x=-angle;
        meter.position.copy(foot.position);meter.rotation.x=-angle;
        const progress=mark.act==="ready"?1:b.x.pressure;
        meter.geometry.setDrawRange(0,6*Math.floor(32*progress));
      }
      for(const [i,trap] of traps.entries()){
        const p=state.idea?.parts?.[i];trap.visible=!!p&&state.phase==="wave";
        if(!p||!trap.visible)continue;
        const spring=p.act==="spring"||p.act==="used",kick=spring?Math.exp(-p.t*7)*Math.sin(p.t*21):0;
        trap.position.set(p.pos[0],Math.max(0,p.pos[1])+Math.max(0,kick)*.28,p.pos[2]);
        trap.rotation.set(kick*.23,i*2.39,kick*.14);trap.scale.set(1,1+kick*.38,1);
      }
    },
    dispose(){for(const g of geometries)g.dispose();material.dispose();root.clear();},
  };
}
