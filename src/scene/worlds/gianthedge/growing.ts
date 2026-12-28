/** Sunflowers, a spring, and the two creatures and tools that change the garden. */
import { CircleGeometry, Color, Group, InstancedMesh, Matrix4, Mesh, MeshBasicMaterial, ShaderMaterial, SphereGeometry, Vector3 } from "three";
import type { GameEvent, GameState, V3 } from "../../../contract.ts";
import { FLOWERS } from "../../../worlds/gianthedge.ts";
import { Forge,spot } from "../racetrack/forge.ts";
import { blade,ink,ring,span } from "./garden.ts";
import { gardenMaterial } from "./surfaces.ts";

const TAU=Math.PI*2;
const SUN="#f8bb32", GOLD="#d69a36", CREAM="#ffe097", LEAF="#78a948", WET="#a1d8db";
const HEIGHT=[.10,1.02,2.52,4.92], HEAD=[.06,.12,.43,1.10];
const clamp=(x:number)=>Math.max(0,Math.min(1,x));
const toward=(a:number,b:number,k:number)=>a+(b-a)*k;

function bed(low:boolean){
  const f=new Forge(0,low), n=low?15:27;
  f.egg([0,.032,0],[1.58,.15,1.33],ink("#8a5d3d"),n,low?7:10,.84,.58);
  f.egg([0,.11,0],[1.37,.12,1.11],ink("#a7744c"),n,low?6:10,.79,.63);
  f.tube(ring(n,a=>[Math.sin(a)*1.27,.159,Math.cos(a)*.98]),.06,5,ink("#9a633c"),true);
  for(let i=0;i<10;i++){
    const a=i*2.39996, r=.42+(i*.24)%1;
    f.egg([Math.sin(a)*r,.159,Math.cos(a)*r*.77],[.084,.063,.110],ink(i%2?"#b38054":"#755033"),low?6:8,5);
  }
  return f.done();
}

function stalk(low:boolean){
  const f=new Forge(0,low);
  f.tube([[0,0,0],[-.137,.91,.035],[-.123,2.10,.054],[.036,3.51,.035],[.19,4.90,.011]],(k)=>.217-.073*k,low?7:11,ink("#689641"));
  for(let i=0;i<4;i++){
    const side=i%2===0?1:-1, a=side*(.99+i*.24), y=1.02+i*.77;
    f.place(spot(0,y,.01,a,1,1.02,side*.17));
    blade(f,1.43+(i%2)*.39,.53,.19,.47,i%2?LEAF:"#8bb84e",low);
    f.tube([[0,0,0],[0,.41,.035],[.02,.83,.19],[.04,1.18,.34]],.033,5,ink("#abd362"));
  }
  return f.done();
}

function head(low:boolean,bud:boolean){
  const f=new Forge(0,low), n=low?15:24;
  if(bud){
    f.egg([0,0,0],[.57,.62,.53],ink(LEAF),n,low?9:14);
    for(let i=0;i<8;i++){
      const a=i*TAU/8;
      f.place(spot(0,0,0,0,1,0,a));
      f.egg([0,.45,.26],[.14,.32,.16],ink(i%2 ? SUN : "#ffd765"),low?7:12,low?5:8);
    }
  }else{
    f.egg([0,0,-.09],[.99,.94,.22],ink("#648d41"),n,low?8:13);
    for(let i=0;i<n;i++){
      const a=i*TAU/n;
      f.place(spot(0,0,0,0,1,0,a));
      f.egg([0,1.064,.011],[.253,.66,.132],ink(i%2 ? "#ffce3c" : "#efac26"),low?7:11,low?6:9,.76,.82);
      if(!low) f.egg([0,1.18,.107],[.08,.44,.049],ink("#ffe36a"),7,6);
    }
    f.place().egg([0,0,.123],[.787,.774,.285],ink("#9c5c2e"),n,low?11:16);
    f.tube(ring(n,a=>[Math.sin(a)*.72,Math.cos(a)*.717,.275]),.045,6,ink("#cd8233"),true);
    const dots=low?22:49;
    for(let i=0;i<dots;i++){
      const a=i*2.39996, r=.67*Math.sqrt(i/dots);
      f.egg([Math.sin(a)*r,Math.cos(a)*r,.124+.283*Math.sqrt(1-(r/.787)**2)],[.045,.036,.034],ink(i%3?"#d39a4f":"#e8c270"),5,4);
    }
  }
  return f.done();
}

function fountain(low:boolean){
  const f=new Forge(.31,low), n=low?16:28;
  f.lathe([[.08,.04],[1.12,.06],[1.30,.15],[1.27,.44],[1.18,.58],[1.03,.64],[.92,.57],[.93,.43],[.77,.36],[.05,.35]],n,(i)=>ink(i>4?"#abb6a2":"#8d9984"));
  f.egg([0,.464,0],[1.03,.082,1.03],ink("#61b9bf",0,3),n,7);
  f.tube(ring(n,a=>[Math.sin(a)*1.18,.57,Math.cos(a)*1.18]),.06,6,ink("#c4c29f"),true);
  for(let i=0;i<8;i++){
    const a=i*TAU/8;
    f.egg([Math.cos(a)*1.21,.168,Math.sin(a)*1.22],[.22,.145,.23],ink(i%2?"#a0a98b":"#8f9a7d"),low?7:10,6,.70);
  }
  f.tube([[0,.50,0],[0,.8,0],[.13,.98,0],[.22,.89,.08]],.059,8,ink(WET,0,3));
  return f.done();
}

function wateringCan(low:boolean){
  const f=new Forge(0,low), n=low?16:27;
  f.lathe([[.018,-.24],[.395,-.238],[.48,-.151],[.49,.24],[.43,.34],[.29,.37],[.27,.31],[.072,.295]],n,(i)=>ink(i===4?CREAM:i===5?"#a66d38":SUN));
  for(const y of [-.137,.247])f.tube(ring(n,a=>[Math.cos(a)*.472,y,Math.sin(a)*.472]),.032,6,ink(CREAM));
  f.tube([[-.10,.16,-.38],[-.11,.42,-.53],[-.11,.52,-.68],[-.11,.24,-.82],[-.11,.027,-.69],[-.11,-.063,-.44]],.066,low?6:10,ink(GOLD));
  f.tube([[0,-.068,.35],[0,.079,.58],[0,.218,.82],[0,.355,1.01]],(k)=>.105-.035*k,low?7:12,ink(SUN));
  f.place(spot(0,.358,1.03,0,1,.20));
  f.egg([0,0,0],[.187,.178,.089],ink(CREAM),n,low?8:11);
  for(const [x,y] of [[0,0],[-.056,.03],[.060,.033],[-.050,-.036],[.051,-.035]]) f.egg([x,y,.084],[.024,.025,.016],ink(GOLD),5,4);
  return f.done();
}

function snail(low:boolean){
  const cap=new Forge(0,low), n=low?17:27, orange="#e58948", coral="#f3a46a";
  cap.egg([0,.73,-.30],[.61,.67,.67],ink("#e08245"),n,low?10:16);
  cap.egg([0,.25,-.25],[.69,.24,.79],ink(coral),n,low?8:11,.81);
  for(const s of [-1,1])cap.tube(span(low?26:43,(k)=>{
    const a=.73+k*TAU*1.63, r=.055+.564*k;
    return [s*(.613*Math.sqrt(Math.max(.05,1-(r/.672)**2))+.02),.73+Math.sin(a)*r,-.30+Math.cos(a)*r];
  }),.044,low?5:8,ink("#a85238"));
  const arms=new Forge(0,low);
  arms.egg([0,.23,.44],[.49,.235,.70],ink(orange),n,low?8:12);
  arms.egg([0,.48,.75],[.39,.40,.39],ink(coral),n,low?10:14);
  for(const s of [-1,1]){
    arms.tube([[s*.18,.63,.79],[s*.26,.89,.91],[s*.31,1.15,.91]],.083,low?6:9,ink(orange));
    arms.egg([s*.31,1.15,.91],[.146,.143,.145],ink("#ffe3bc"),n,low?8:11);
    arms.egg([s*.31,1.16,1.03],[.068,.068,.043],ink("#382b20"),low?7:11,6);
    arms.egg([s*.30,1.184,1.06],[.021,.023,.016],ink("#fff1cf"),6,4);
    arms.egg([s*.29,.50,1.023],[.102,.064,.037],ink("#f7b281"),8,6);
  }
  arms.tube([[-.12,.43,1.087],[0,.398,1.113],[.15,.448,1.082]],.028,5,ink("#8e5138"));
  return {cap:cap.done(),face:arms.done()};
}

function shadeMesh() {
  const g=new CircleGeometry(1,32).rotateX(-Math.PI/2), m=new ShaderMaterial({transparent:true,depthWrite:false,uniforms:{uStrength:{value:.23}},
    vertexShader:"varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
    fragmentShader:"uniform float uStrength;varying vec2 vUv;void main(){float r=length(vUv-.5)*2.;gl_FragColor=vec4(.12,.17,.07,(1.-smoothstep(.1,1.,r))*uStrength);}",
  });
  const mesh=new Mesh(g,m); mesh.name="sunflower soft shade";
  return mesh;
}

export function createGrowing(low:boolean){
  const root=new Group(), material=gardenMaterial(), geometries = [bed(low),stalk(low),head(low,true),head(low,false)];
  const makeFlower=()=>{
    const site=new Group(), [soil,stem,closed,open]=geometries.map(g=>new Mesh(g,material)), top=new Group(), shade=shadeMesh();
    site.add(shade,soil,stem,top);top.add(closed,open);
    soil.name="sunflower soil bed";stem.name="sunflower stems";closed.name="sunflower bud";open.name="sunflower bloom";
    return {site,stem,closed,open,top,shade,level:-1,height:0,size:0};
  };
  const flowers=FLOWERS.map(makeFlower), spring=new Mesh(fountain(low),material), can=new Mesh(wateringCan(low),material);
  const slugShape=snail(low), slug=new Group(), shell=new Mesh(slugShape.cap,material), eyes=new Mesh(slugShape.face,material);
  slug.add(shell,eyes);
  spring.name="garden spring";can.name="golden watering can";shell.name="orange snail shell";eyes.name="orange snail face";
  const bubbles=new InstancedMesh(new SphereGeometry(1,low?6:10,low?5:7),new MeshBasicMaterial({color:"#ffffff"}),38);
  bubbles.name="garden dew and watering drops";bubbles.frustumCulled=false;
  root.add(...flowers.map(f=>f.site),spring,can,slug,bubbles);
  const matrix=new Matrix4(), spout=new Vector3(), amber=new Color("#ffd538"), aqua=new Color("#8cdce3"), cream=new Color("#d3f8df"), dark=new Color("#9b742d");
  const meter=new Vector3();
  let count=0, burst:{pos:V3; time:number; type:string}|null=null;
  const dot=(x:number,y:number,z:number,r:number,color:Color,stretch=1)=>{
    if(count>=38)return;
    matrix.makeScale(r,r*stretch,r).setPosition(x,y,z);
    bubbles.setMatrixAt(count,matrix);
    bubbles.setColorAt(count++,color);
  };
  return {
    root,
    frame(dt:number,state:GameState,events:GameEvent[],time:number){
      const boss=state.boss?.id==="weed"?state.boss:null, data=boss??state.idea, parts=data?.parts;
      root.visible=!!parts?.length;
      if(!data||!parts?.length){flowers.forEach(f=>{f.level=-1;});return;}
      const {x}=data;
      count=0;
      for(const e of events)if(e.type==="boss"&&e.pos&&["bloom","grow","bite","filled"].includes(e.what))burst={pos:e.pos,time:state.time,type:e.what};
      for(const [i,f] of flowers.entries()){
        const part=parts[i], level=x[i===0?"left":"right"]??0;
        f.site.visible=!!part&&part.act!=="hidden";
        if(!part||!f.site.visible){f.level=-1;continue;}
        const speed=f.level<0?1:1-Math.exp(-9*Math.max(0,dt));
        f.height=toward(f.height,HEIGHT[level],speed);
        f.size=toward(f.size,HEAD[level],speed);
        f.level=level;
        f.site.position.set(...part.pos);
        f.site.rotation.y=.13*(i?-1:1);
        f.stem.visible=f.height>.15;
        f.stem.scale.set(.58+.43*f.height/HEIGHT[3],f.height/HEIGHT[3],.58+.43*f.height/HEIGHT[3]);
        f.stem.rotation.z=Math.sin(time*1.42+i)*.035*f.height/HEIGHT[3];
        f.top.visible=level>0;
        f.top.position.set(.19-f.height*Math.sin(f.stem.rotation.z),f.height,.018);
        f.top.rotation.set(-.16+Math.sin(time*.9+i)*.10,.16*(i?-1:1)+.12*Math.sin(time*1.11),.037*Math.sin(time*.94));
        f.top.scale.setScalar(f.size);
        f.closed.visible=level<3; f.open.visible=level===3;
        f.shade.visible=level===3;
        f.shade.position.set(1.4,.026,-1.19);
        f.shade.scale.set(2.55,1,2.03);
        if(level===0) dot(part.pos[0],.28,part.pos[2],.072,dark,1.7);
        if(x.need===i && level<3){
          for(let j=0;j<3;j++)dot(part.pos[0]+(j-1)*.238,.21+(j<level?.018:0),part.pos[2]+1.18,.056,j<level?aqua:cream,1.43);
        }
      }
      const stream=parts[2], jug=parts[3], mollusk=parts[4];
      spring.visible=!!stream&&stream.act!=="hidden";
      if(spring.visible){
        spring.position.set(...stream.pos);
        for(let i=0;i<5;i++){
          const k=(time*1.26+i/5)%1;
          dot(stream.pos[0]+.27*k,.56+Math.sin(k*Math.PI)*.53,stream.pos[2]+Math.sin(k*TAU)*.14,.062*(1-.43*k),aqua,1.2);
        }
      }
      can.visible=!!jug&&jug.act!=="hidden";
      if(jug&&can.visible){
        const refill=jug.act==="fill", pouring=jug.act==="pour", t=jug.dur?clamp(jug.t/jug.dur):0;
        const lean=refill?-.30+Math.sin(t*Math.PI)*.33:pouring?.52+Math.sin(t*Math.PI)*.36:.14;
        can.position.set(jug.pos[0],jug.pos[1],jug.pos[2]);
        can.rotation.set(lean,Math.PI-jug.heading,.064*Math.sin(time*4.4),"YXZ");
        can.scale.setScalar(jug.act==="held"?.73:.87);
        can.updateWorldMatrix(true,false);
        for(let i=0;i<3;i++){
          meter.set((i-1)*.133,.18,.49).applyMatrix4(can.matrixWorld);
          dot(meter.x,meter.y,meter.z,.037,i<(x.water??3)?aqua:dark,1.40);
        }
        const to=pouring?parts[x.plant]?.pos:refill?stream?.pos:undefined;
        if(to){
          spout.set(0,.35,1.10).applyMatrix4(can.matrixWorld);
          const from=refill?new Vector3(to[0],.53,to[2]):spout;
          const end=refill?spout:new Vector3(to[0],.23,to[2]);
          for(let i=0;i<13;i++){
            const k=(jug.t*4.1+i/13)%1,y=Math.sin(k*Math.PI)*(refill?.52:.32);
            dot(toward(from.x,end.x,k)+Math.sin(i*3)*.082*k,toward(from.y,end.y,k)+y,toward(from.z,end.z,k),.056+.024*(i%3)/3,i%3?aqua:cream,1.49);
          }
        }
      }
      slug.visible=!!mollusk&&mollusk.act!=="hidden";
      if(slug.visible){
        const shy=mollusk.act==="shell", chewing=mollusk.act==="nibble", crawl=mollusk.act==="crawl"||mollusk.act==="retreat";
        const sway=(shy?.033:crawl?.105:.046)*Math.sin(time*6.25);
        slug.position.set(...mollusk.pos);slug.rotation.y=Math.PI-mollusk.heading;
        shell.rotation.z=sway;
        eyes.scale.setScalar(shy?.28:1);
        eyes.position.set(0,shy?-.08:chewing?.055*Math.sin(time*16):.04*Math.sin(time*6),shy?-.47:chewing?.08*Math.sin(time*16):0);
      }
      if(burst){
        const k=clamp((state.time-burst.time)/.76);
        if(k===1)burst=null;
        else for(let j=0;j<9;j++){
          const a=j*2.39996, r=.21+k*1.4,[px,py,pz]=burst.pos;
          dot(px+Math.cos(a)*r,py+.14+Math.sin(k*Math.PI)*(1.1+j%3*.12),pz+Math.sin(a)*r,.077*(1-k*.76),burst.type==="bloom"||burst.type==="bite"?amber:aqua,1.22);
        }
      }
      bubbles.count=count;bubbles.instanceMatrix.needsUpdate=true;if(bubbles.instanceColor)bubbles.instanceColor.needsUpdate=true;
    },
    dispose(){
      for(const g of [...geometries,spring.geometry,can.geometry,shell.geometry,eyes.geometry,bubbles.geometry])g.dispose();
      for(const f of flowers){f.shade.geometry.dispose();f.shade.material.dispose();}
      material.dispose();bubbles.material.dispose();bubbles.dispose();root.clear();
    },
  };
}
