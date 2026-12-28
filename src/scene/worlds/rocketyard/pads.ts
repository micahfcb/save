/** Launch hardware and all of the tangible puzzle parts. */
import { BufferGeometry,Group,Mesh,MeshBasicMaterial,Vector3,type Material } from "three";
import type { Boss,GameState,V3 } from "../../../contract.ts";
import { LAUNCH_BOLT_LOCK,LAUNCH_CONSOLE,LAUNCH_MODULES,LAUNCH_PAD,LAUNCH_SOCKET } from "../../../worlds/rocketyard.ts";
import { drawStage,PAINT,stageMaterial } from "../../bosses/launchy/model.ts";
import { matte } from "../../bricks/pieces.ts";
import { Forge,spot,type Style } from "../racetrack/forge.ts";

const PI=Math.PI;
const NAVY="#2f3d5c",FRAME="#57809b",IRON="#7894a9",RED="#d4594d",AQUA="#80e6eb",CREAM="#ffe6ac",LIME="#8df7a8";
const ink=(c:string,k=0):Style=>({c,k});
const clamp=(v:number)=>Math.max(0,Math.min(1,v));
const FLIGHT=new Set(["ignite","ascent","chute","land","dizzy","carried","flying","jailed"]);
const SHOW=new Set(["loose","carry","stack","attached","peel","spent"]);
const NM=6;

function band(f:Forge,r:number,w:number,y:number,n:number,color:string,phase=0){
  const pos=(radius:number,a:number):V3=>[Math.cos(a)*radius,y,Math.sin(a)*radius];
  for(let i=0;i<n;i++){
    const a=(i+phase)*2*PI/n,b=a+2*PI/n*.79;
    f.quad(pos(r-w,a),pos(r-w,b),pos(r,b),pos(r,a),ink(color));
  }
}
function deck(low:boolean){
  const f=new Forge(.39,low),n=low?20:42;
  f.place(spot(LAUNCH_PAD[0],0,LAUNCH_PAD[2]));
  f.lathe([[.02,0],[2.41,0],[2.56,.10],[2.57,.23],[2.45,.31],[2.11,.40],[1.55,.42],[.62,.42],[.54,.32],[.52,.10],[.01,.10]],n,
    i=>ink([NAVY,FRAME,NAVY,IRON,FRAME,"#71899a","#3f516e",NAVY,NAVY,NAVY][i]));
  band(f,2.47,.154,.305,24,CREAM);
  band(f,1.77,.084,.425,24,"#4fcedb");
  for(let i=0;i<12;i++){
    const a=i*2*PI/12+.49;
    f.egg([Math.sin(a)*2.15,.399,Math.cos(a)*2.15],[.086,.042,.087],ink(i%3?"#abbfd1":"#fff3c6"),8,5);
  }
  for(const s of [-1,1]){
    const x=s*2.71;
    f.brick([x,.21,-.43],[1.05,.41,1.28],.085,ink(NAVY));
    f.brick([x,1.99,-.47],[.31,3.78,.47],.071,ink(RED));
    f.brick([x+.27*s,2.31,-.51],[.147,3.97,.19],.035,ink("#c2d5db"));
    f.brick([x,3.62,-.41],[.48,.33,.58],.035,ink(FRAME));
    f.brick([x,4.31,-.42],[.51,.20,.55],.05,ink(CREAM));
    f.egg([x,4.48,-.42],[.159,.126,.153],ink(RED),10,6);
    for(const [a,b] of [[.40,1.46],[1.47,2.52],[2.52,3.57]]){
      f.tube([[x-.32,a,-.72],[x+.32,b,-.72]],.053,7,ink("#ddbaa1"));
      f.tube([[x+.32,a,-.72],[x-.32,b,-.72]],.053,7,ink("#ddbaa1"));
    }
    f.tube([[x,.23,-.92],[x+s*.46,.10,-1.41],[x+s*1.36,.1,-1.82],[x+s*2.16,.1,-2.02]],.063,7,ink(NAVY));
  }
  return f.done();
}
function clampArm(low:boolean){
  const f=new Forge(0,low);
  f.brick([-.82,0,0],[1.97,.28,.42],.052,ink(IRON));
  f.brick([-1.57,.033,.02],[.49,.37,.64],.079,ink(FRAME));
  f.brick([-1.515,.20,.004],[.51,.08,.343],.025,ink(NAVY));
  f.brick([-.70,.154,0],[1.27,.057,.25],.025,ink("#e9ce96"));
  for(const x of [-1.34,-.64,-.11])f.egg([x,.021,.225],[.058,.061,.036],ink("#d8e1dd"),9,5);
  return f.done();
}

function landingApproach(low:boolean){
  const f=new Forge(0,low);
  f.lathe([[.02,.014],[1.31,.014],[1.46,.042],[1.54,.078],[1.47,.111],[.97,.111],[.82,.089],[.01,.089]],low?26:42,
    i=>ink(i===1?IRON:i===3?FRAME:NAVY));
  band(f,1.45,.077,.116,20,CREAM);
  for(let i=0;i<3;i++){
    const t=.56+i*.28;
    f.place(spot(0,.123,t,0,1,-PI*.5));
    f.press([[-.29,-.085],[-.30,.07],[0,.217],[.30,.07],[.29,-.085],[0,.064]],.003,ink(AQUA));
  }
  f.place();
  return f.done();
}
function outlines(i:number,low:boolean){
  const s=LAUNCH_MODULES[i],f=new Forge(0,low),n=low?24:42;
  const tint=["#ffae87","#92ecff","#ffe8bb"][i];
  const path=(r:number,y:number,a:number,sweep=2*PI):V3[]=>Array.from({length:n},(_,j)=>{
    const t=a+j/n*sweep;return [Math.sin(t)*r,y,Math.cos(t)*r];
  });
  f.tube(path(s.r+.045,.047,0),.029,6,ink(tint),true);
  f.tube(path(s.r*(i===0?.85:.93),s.h-.022,0),.032,6,ink(tint),true);
  for(let j=0;j<6;j++){
    const a=(j+.5)/6*2*PI,x=Math.sin(a),z=Math.cos(a);
    f.tube([[x*s.r,.095,z*s.r],[x*s.r,s.h*.57,z*s.r],[x*s.r*.88,s.h-.04,z*s.r*.88]],.023,5,ink(tint));
  }
  return f.done();
}
function moduleStand(i:number,low:boolean){
  const n=low?18:32,r=LAUNCH_MODULES[i].r+.35,f=new Forge(0,low);
  f.lathe([[.006,0],[r*.91,0],[r,.050],[r,.106],[r*.91,.149],[.004,.149]],n,
    k=>ink(k===2?PAINT.coral:k===3?IRON:NAVY));
  band(f,r*.92,.06,.153,15,["#ffbe96",AQUA,CREAM][i]);
  for(let j=0;j<=i;j++)f.brick([(j-i*.5)*.28,.161,r*.67],[.147,.028,.25],.013,ink(CREAM));
  return f.done();
}
function bolt(low:boolean){
  const f=new Forge(0,low);
  f.lathe([[.02,.015],[.16,.022],[.203,.107],[.203,.141],[.173,.169],[.173,.59],[.27,.64],[.30,.703],[.29,.821],[.246,.858],[.001,.858]],NM,
    i=>ink(i>=6?"#fbc070":i===4?"#ba8253":"#e9a859"));
  for(let i=0;i<5;i++){
    const y=.202+i*.077;
    f.lathe([[.177,y],[.199,y+.025],[.178,y+.044]],NM,k=>ink(k===0?"#a2725e":"#efb875"));
  }
  f.brick([0,.855,0],[.271,.026,.052],.013,ink(NAVY));
  f.brick([0,.856,0],[.052,.026,.259],.013,ink(NAVY));
  return f.done();
}
function boltStand(low:boolean){
  const f=new Forge(0,low);
  f.lathe([[.002,0],[.664,0],[.81,.066],[.858,.123],[.80,.177],[.65,.20],[.01,.20]],low?12:18,
    i=>ink(i===2?RED:i===3?IRON:NAVY));
  band(f,.73,.054,.208,10,CREAM);
  return f.done();
}

function consoleShell(low:boolean){
  const f=new Forge(.36,low);
  f.brick([0,.128,0],[1.77,.27,1.32],.09,ink(NAVY));
  f.brick([0,.518,-.205],[1.18,.81,.74],.11,ink(FRAME));
  f.brick([0,.951,.04],[1.64,.50,1.10],.112,ink(RED),ink("#eab68b"));
  f.brick([0,1.728,-.244],[1.62,.96,.304],.103,ink(NAVY));
  f.brick([0,1.728,-.055],[1.45,.789,.095],.065,ink(FRAME));
  f.brick([0,1.730,.008],[1.24,.679,.058],.051,ink("#171f38"));
  for(const s of [-1,1]){
    f.brick([s*.698,1.70,.007],[.089,.67,.054],.021,ink("#ecc399"));
    f.egg([s*.612,1.141,.419],[.075,.030,.074],ink(NAVY),9,5);
    f.egg([s*.627,1.141,.195],[.064,.028,.065],ink(IRON),9,5);
    for(let j=0;j<3;j++)f.brick([s*(.63+.12*j),.643,.382],[.032,.235,.061],.012,ink(NAVY));
  }
  f.place(spot(0,1.138,.327)).lathe([[.005,0],[.32,0],[.357,.065],[.323,.097],[.002,.097]],low?15:25,ink(NAVY));
  f.place();
  return f.done();
}
function button(low:boolean){
  const f=new Forge(0,low);
  f.lathe([[.002,0],[.271,0],[.302,.078],[.289,.120],[.252,.151],[.001,.152]],low?18:28,ink("#ffffff"));
  return f.done();
}
const SEGMENTS=["abcdef","bc","abdeg","abcdg"] as const;
function digit(d:number,low:boolean){
  const f=new Forge(0,low),glow=ink("#ffffff");
  const bit=(x:number,y:number,long:number,tall:number)=>f.brick([x,y,0],[long,tall,.026],.022,glow);
  const active=SEGMENTS[d]??"";
  if(active.includes("a"))bit(0,.233,.351,.065);
  if(active.includes("g"))bit(0,0,.351,.065);
  if(active.includes("d"))bit(0,-.233,.351,.065);
  if(active.includes("f"))bit(-.172,.119,.073,.177);
  if(active.includes("b"))bit(.172,.119,.073,.177);
  if(active.includes("e"))bit(-.172,-.119,.073,.177);
  if(active.includes("c"))bit(.172,-.119,.073,.177);
  return f.done();
}
function spring(low:boolean){
  const n=low?18:28,f=new Forge(0,low);
  f.lathe([[.002,0],[1.19,0],[1.33,.067],[1.33,.142],[1.23,.177],[.88,.173],[.005,.155]],n,i=>ink(i===2?RED:i===4?IRON:NAVY));
  band(f,1.24,.113,.177,16,CREAM);
  const coil:V3[]=Array.from({length:33},(_,i)=>{
    const a=i*.54,r=.53;
    return [Math.cos(a)*r,.095+i*.013,Math.sin(a)*r];
  });
  f.tube(coil,.082,8,ink("#e7b26f"));
  f.lathe([[.01,.444],[.88,.444],[1.025,.486],[1.063,.552],[.98,.606],[.003,.606]],n,i=>ink(i===3?AQUA:i===4?FRAME:NAVY));
  f.place(spot(0,.608,0,0,1,-PI*.5));
  f.press([[-.38,-.25],[-.38,.012],[0,.303],[.38,.012],[.38,-.25],[0,.050]],.011,ink(CREAM));
  f.place();return f.done();
}

export function createYardProps(low:boolean){
  const root=new Group(),metal=stageMaterial(),highlight=matte({rim:.74,gloss:.42}),geos:BufferGeometry[]=[];
  const keep=(g:BufferGeometry)=>{geos.push(g);return g;};
  const add=(g:BufferGeometry,parent:Group=root,skin:Material=metal)=>{const mesh=new Mesh(g,skin);parent.add(mesh);return mesh;};
  add(keep(deck(low)));
  const arm=keep(clampArm(low)),arms=[-1,1].map(s=>{const m=add(arm);m.rotation.y=s===1?0:PI;return m;});
  const approach=add(keep(landingApproach(low)));approach.position.set(LAUNCH_SOCKET[0],0,LAUNCH_SOCKET[2]);
  const racks=LAUNCH_MODULES.map((s,i)=>{const m=add(keep(moduleStand(i,low)));m.position.set(s.pos[0],0,s.pos[2]);return m;});
  const modules=LAUNCH_MODULES.map((_s,i)=>{const m=add(keep(drawStage(i,!low)));m.name=["Booster","Fuel tank","Top collar"][i];return m;});
  const wire=new MeshBasicMaterial({vertexColors:true,transparent:true,opacity:.48,depthWrite:false});
  const guides=LAUNCH_MODULES.map((s,i)=>{const m=add(keep(outlines(i,low)),root,wire);m.position.set(LAUNCH_PAD[0],s.y,LAUNCH_PAD[2]);m.renderOrder=2;return m;});
  const pin=add(keep(bolt(low))),box=add(keep(boltStand(low)));
  const latchPoint=new MeshBasicMaterial({color:CREAM,transparent:true,opacity:.78});
  const lockGuide=add(keep(bolt(low)),root,latchPoint);
  lockGuide.position.set(...LAUNCH_BOLT_LOCK);lockGuide.rotation.z=-PI*.5;lockGuide.scale.setScalar(.74);
  const control=new Group();root.add(control);control.position.set(LAUNCH_CONSOLE[0],0,LAUNCH_CONSOLE[2]);
  control.name="Countdown console with physical start button";
  add(keep(consoleShell(low)),control);
  const bulb=new MeshBasicMaterial({color:"#a47f83"}),ready=add(keep(button(low)),control,bulb);
  const segments=new MeshBasicMaterial({color:CREAM});
  const digits=Array.from({length:4},(_,i)=>{const m=add(keep(digit(i,low)),control,segments);m.position.set(0,1.73,.056);return m;});
  const displayLights=Array.from({length:3},()=>new MeshBasicMaterial({color:"#7c6b7b"}));
  const brick=new Forge(0,low).egg([0,0,0],[.075,.071,.061],ink("#ffffff"),10,6).done();keep(brick);
  for(const [i,lamp] of displayLights.entries()){
    const m=add(brick,control,lamp);m.position.set(-.555+i*.551,2.158,-.053);
  }
  const pad=keep(spring(low)),springs=Array.from({length:5},()=>add(pad,root,highlight));
  root.name="Rocket Yard build deck and control hardware";
  let retract=0;
  return {
    root,
    frame(dt:number,state:GameState,b:Boss|undefined,time:number,dock?:Vector3){
      const parts=b?.parts,site=parts?.[3],panel=parts?.[5];
      const launching=!!b&&FLIGHT.has(b.act),amount=1-Math.exp(-dt*10);
      retract+=(Number(launching)-retract)*amount;
      for(const [i,arm] of arms.entries()){
        const s=i===0?-1:1;
        arm.position.set(s*(2.66+retract*.71),4.08+retract*.16,LAUNCH_PAD[2]-.34-retract*.16);
        arm.rotation.z=s*.96*retract;
      }
      approach.visible=!!site&&site.act!=="shut";
      const wanted=b?.x.hand===4||b?.stage===2&&b.x.built===2&&!b.x.bolt;
      const expect=approach.visible&&!wanted;
      for(const [i,m] of modules.entries()){
        const p=parts?.[i],show=!!p&&SHOW.has(p.act)&&!(b?.act==="jailed");
        m.visible=show;
        racks[i].visible=!!parts&&!launching;
        guides[i].visible=expect&&b?.x.next===i;
        if(!show||!p)continue;
        const yaw=Math.PI-p.heading,spin=p.act==="peel",down=p.act==="spent";
        const touch=down?Math.exp(-p.t*5)*Math.sin(p.t*16):0;
        if(dock&&p.act==="attached"&&b?.act==="ascent"){
          m.position.set(dock.x,dock.y+LAUNCH_MODULES[i].y-3.84,dock.z);
        }else m.position.set(p.pos[0],p.pos[1]+(down?.058+.13*Math.abs(touch):0),p.pos[2]);
        m.rotation.set(spin?-.18*Math.sin(p.t*3.1):0,yaw,spin?Math.sign(p.heading-Math.PI)*p.t*.62:down?.16*Math.sin(i*3.1):0);
        m.scale.setScalar(down?1-.13*clamp(p.t*1.9):1);
      }
      wire.opacity=(site?.act==="marked"?.64:.42)+.09*Math.sin(time*6.6);
      const screw=parts?.[4];
      pin.visible=!!screw&&screw.act!=="off"&&b?.act!=="jailed";
      box.visible=screw?.act==="loose"&&Math.hypot(screw.pos[0]-6.1,screw.pos[2]+5.2)<.35;
      if(box.visible&&screw)box.position.set(screw.pos[0],0,screw.pos[2]);
      if(pin.visible&&screw){
        pin.position.set(...screw.pos);
        if(dock&&screw.act==="locked"&&b?.act==="ascent")pin.position.set(dock.x+1.02,dock.y-1.89,dock.z+.14);
        const fit=screw.act==="stack"?clamp(screw.t/.41):screw.act==="locked"?1:0;
        pin.rotation.set(0,Math.PI-screw.heading,-fit*PI*.5);pin.scale.setScalar(1-fit*.27);
      }
      lockGuide.visible=!!screw&&wanted&&approach.visible;
      latchPoint.opacity=.50+.18*Math.sin(time*5.6);
      const phase=panel?.act??"locked",tick=b?.x.tick??3;
      const press=b?.act==="ignite"?Math.exp(-b.t*9):b?.x.early??0;
      ready.position.set(0,1.241-.08*press,.327);
      bulb.color.set(phase==="zero"?LIME:phase==="pressed"?"#f5c082":phase==="count"?"#ffb55a":phase==="start"?AQUA:"#806783");
      if(press>.23)bulb.color.set("#ff8574");
      for(const [i,m] of digits.entries())m.visible=(phase==="count"&&tick===i)||(phase==="zero"||phase==="pressed")&&i===0;
      segments.color.set(phase==="zero"?LIME:CREAM);
      for(const [i,signal] of displayLights.entries()){
        signal.color.set(phase==="zero"?LIME:phase==="count"&&i>=tick-1?"#fbc27c":phase==="start"?"#afe3eb":"#7591a6");
        if(press>.39&&phase==="count")signal.color.set("#ff8377");
      }
      for(const [i,m] of springs.entries()){
        const q=state.idea?.parts?.[i];m.visible=state.phase==="wave"&&q?.id==="launch-spring";
        if(!m.visible||!q)continue;
        const jump=q.act==="boost"?Math.sin(q.t*19)*Math.exp(-q.t*5):0;
        m.position.set(q.pos[0],Math.max(0,q.pos[1])+Math.max(0,jump)*.14,q.pos[2]);
        m.rotation.set(jump*.20,i*1.31,0);m.scale.set(1.0,jump*.46+(q.act==="boost"?.70:1),1.0);
      }
    },
    dispose(){for(const g of geos)g.dispose();for(const m of [metal,highlight,wire,latchPoint,bulb,segments,...displayLights])m.dispose();root.clear();},
  };
}
