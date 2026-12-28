/** The three symbol-matched plates, working flippers, pockets and spring bumpers. */
import { CircleGeometry,Color,DoubleSide,Group,Mesh,MeshBasicMaterial,PlaneGeometry,ShaderMaterial,Shape,ShapeGeometry,type Vector3 } from "three";
import type { Boss,GameEvent,V3 } from "../../../contract.ts";
import { BANK,POCKET } from "../../../sim/flippers.ts";
import { FLIPPERS,ICONS,PADS,POCKETS } from "../../../worlds/pinball.ts";
import { createBumper } from "../../bosses/tilt/bumper.ts";
import { look } from "../../kit.ts";
import { Forge } from "../racetrack/forge.ts";
import { circle,color } from "./cabinet.ts";
import { cabinetMaterial } from "./playfield.ts";

type Parts=NonNullable<Boss["parts"]>;

export const SYMBOL_COLORS=["#ffd777","#69e6f9","#ff86c3"] as const;
const COLORS=SYMBOL_COLORS.map(c=>new Color(c)),RED=new Color("#ff5370"),TAU=Math.PI*2;
const step=(x:number)=>Math.max(0,Math.min(1,x));
export function iconPath(i:number) {
  const s=new Shape();
  if(i===0){
    for(let n=0;n<10;n++){
      const a=Math.PI/2+n*Math.PI/5,r=n%2?.44:1, x=Math.cos(a)*r,y=Math.sin(a)*r;
      if(n===0)s.moveTo(x,y);else s.lineTo(x,y);
    }
  }else if(i===1){
    s.moveTo(-.28,.87);s.lineTo(.60,.87);s.lineTo(.09,.22);s.lineTo(.53,.22);
    s.lineTo(-.58,-.92);s.lineTo(-.23,-.17);s.lineTo(-.61,-.17);
  }else{
    s.moveTo(.47,.886);
    s.bezierCurveTo(-.83,1.17,-1.20,-.38,-.50,-.87);
    s.bezierCurveTo(.04,-1.20,.63,-.90,.83,-.50);
    s.bezierCurveTo(.07,-.69,-.32,.07,.47,.886);
  }
  s.closePath();
  return s;
}

function padBase(i:number,low:boolean) {
  const n=low?24:42,f=new Forge(0,low);
  f.lathe([[.02,.006],[1.59,.012],[1.79,.031],[1.84,.071],[1.80,.108],[1.65,.131],[1.58,.108],[.02,.112]],n,(j)=>color(j===2?SYMBOL_COLORS[i]:j===5?"#9ca7cb":"#4d4277",j===2?3:j===5?2:0));
  for(let j=0;j<(low?8:13);j++){
    const a=j*TAU/(low?8:13);f.egg([Math.cos(a)*1.645,.132,Math.sin(a)*1.645],[.044,.025,.044],color("#e6d1ad",2),7,5);
  }
  return f.done();
}

function meter(i:number) {
  const m=new Mesh(new PlaneGeometry(4.68,4.68).rotateX(-Math.PI*.5),new ShaderMaterial({
    name:"pad arm and settle indicator",uniforms:{...look,uColor:{value:COLORS[i].clone()},uPower:{value:.34},uCharge:{value:0},uFill:{value:0}},side:DoubleSide,transparent:true,depthWrite:false,
    vertexShader:"varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
    fragmentShader:`
      varying vec2 vUv;uniform vec3 uColor;uniform float uPower,uCharge,uFill,uTime;
      float line(float x,float w){return 1.-smoothstep(w,w+.016,abs(x));}
      void main(){
        vec2 p=(vUv-.5)*2.;float r=length(p),angle=fract(atan(p.x,p.y)/6.2831853+.5);
        float chase=.49+.51*sin(angle*188.50-uTime*5.8);
        float ring=line(r-.78,.020)*(.64+.36*chase)+line(r-.895,.012)*step(.30,chase)*uPower;
        float charged=step(angle,uCharge);
        float arc=line(r-.877,.035)*(charged*uFill);
        float halo=exp(-pow((r-.81)*9.,2.))*.15;
        vec3 c=mix(uColor,vec3(1.0,.96,.78),arc*.72);
        float a=min(1.,(ring*.79+halo)*uPower+arc*.86);
        gl_FragColor=vec4(c,a);
        #include <colorspace_fragment>
      }`,
  }));
  m.name="flipper pad charge ring";
  m.renderOrder=2;
  return m;
}

function paddle(i:number,low:boolean,material:ReturnType<typeof cabinetMaterial>){
  const hinge=new Group(),blade=new Group(),f=new Forge(0,low),pin=new Forge(0,low),n=low?13:21;
  pin.lathe([[.02,.012],[.56,.024],[.60,.083],[.57,.178],[.44,.236],[.36,.275],[.08,.298]],n,(j)=>color(j===3?"#aaaed1":"#594879",j>=3?2:0));
  pin.tube(circle(n,a=>[Math.cos(a)*.529,.121,Math.sin(a)*.529]),.028,6,color(SYMBOL_COLORS[i],3),true);
  f.egg([.867,.253,0],[1.17,.209,.37],color(i===0?"#e19657":i===1?"#5aacbf":"#c0689a",2),n,low?9:14,.63,.72);
  f.egg([1.10,.374,0],[.846,.112,.240],color(SYMBOL_COLORS[i],3),n,low?8:12,.62,.73);
  f.egg([.08,.395,0],[.265,.124,.26],color("#705984",2),low?12:19,8);
  f.tube([[.38,.342,-.282],[.89,.390,-.255],[1.52,.379,-.185],[1.86,.317,-.106]],.028,6,color("#f4ceab",2));
  for(const s of [-1,1])f.brick([.09,.483,s*.062],[.19,.027,.041],.013,color("#d8bd8c",2));
  const pinMesh=new Mesh(pin.done(),material),arm=new Mesh(f.done(),material);
  pinMesh.name=`pivot for ${ICONS[i]}`;arm.name=`moving paddle ${ICONS[i]}`;
  pinMesh.frustumCulled=arm.frustumCulled=false;
  const side=i===1?-1:1,hit=FLIPPERS[i];
  hinge.position.set(hit[0]-side*1.14,0,hit[2]);
  blade.add(arm);hinge.add(pinMesh,blade);
  return {
    root:hinge,
    frame(p:Parts[number]){
      hinge.visible=p.act!=="hidden";
      const k=step(p.t/Math.max(.001,p.dur));
      const flick=p.act==="flip"?Math.sin(Math.PI*step(k*1.13))**.68:0;
      const loaded=(p.act==="armed"||p.act==="charge") ? .1 : 0;
      blade.rotation.y=(side<0?Math.PI:0)+side*(-.165+.96*flick+loaded);
      blade.rotation.z=.094*flick;
    },
    dispose(){pinMesh.geometry.dispose();arm.geometry.dispose();},
  };
}

function cup(i:number,low:boolean,geometry:ShapeGeometry,material:ReturnType<typeof cabinetMaterial>){
  const root=new Group(), f=new Forge(0,low), n=low?22:40;
  f.lathe([[.01,-.88],[.77,-.861],[.96,-.51],[1.047,-.23],[1.13,-.064],[1.20,.080],[1.30,.201],[1.50,.105],[1.53,.018]],n,(j)=>color(j<3?"#1a1530":j===6?SYMBOL_COLORS[i]:j>4?"#a19cbc":"#59497c",j===6?2:0));
  const body=new Mesh(f.done(),material),panel=new Group(),ring=new Mesh(new CircleGeometry(.71,low?23:38),new MeshBasicMaterial({color:"#514375",toneMapped:false}));
  const outline=new Mesh(new CircleGeometry(.767,low?23:38),new MeshBasicMaterial({color:SYMBOL_COLORS[i],toneMapped:false}));
  const badge=new Mesh(geometry,new MeshBasicMaterial({color:SYMBOL_COLORS[i],toneMapped:false}));
  const light=meter(i);light.scale.setScalar(.82);light.position.y=.18;
  badge.position.z=.041;badge.scale.setScalar(.430);
  ring.position.z=.020;
  panel.add(outline,ring,badge);panel.position.set(0,1.33,-1.27);panel.rotation.x=-.11;
  root.name=`recessed ${ICONS[i]} pocket and matching seal`;root.position.set(...POCKETS[i]);root.add(body,panel,light);
  let wrong=-9;
  return {
    root,
    frame(p:Parts[number]|undefined,time:number,eye:Vector3,events:GameEvent[]){
      const lit=p?.act==="lit",sink=p?.act==="sink",earned=p?.act==="earned";
      const blink=.56+.44*Math.sin(time*4.8);
      for(const e of events)if(e.type==="boss"&&e.what==="rim"&&Math.hypot(e.pos[0]-POCKETS[i][0],e.pos[2]-POCKETS[i][2])<.07)wrong=time;
      const caught=time-wrong<.43, flare=caught?1-step((time-wrong)/.43):0;
      const power=earned?.70:sink?1.28:lit?.86+.19*blink:.25+.33*flare;
      badge.material.color.copy(COLORS[i]).multiplyScalar(power);
      outline.material.color.copy(COLORS[i]).multiplyScalar(.39+power*.68);
      light.material.uniforms.uColor.value.copy(COLORS[i]).lerp(RED,flare);
      light.material.uniforms.uPower.value=power+.46*flare;
      light.material.uniforms.uFill.value=sink||earned?1:0;
      light.material.uniforms.uCharge.value=sink||earned?1:0;
      panel.position.y=1.36+(lit?.11*blink:0);
      panel.rotation.y=Math.atan2(eye.x-root.position.x,eye.z-root.position.z);
      return power;
    },
    dispose(){body.geometry.dispose();light.geometry.dispose();light.material.dispose();for(const m of [outline,ring])m.geometry.dispose();for(const m of [outline,ring,badge])m.material.dispose();},
  };
}

export function createMechanisms(low:boolean){
  const root=new Group(),material=cabinetMaterial(false), icons=SYMBOL_COLORS.map((_c,i)=>new ShapeGeometry(iconPath(i),low?9:15));
  const pads=ICONS.map((id,i)=>{
    const base=new Mesh(padBase(i,low),material),shape=new Mesh(icons[i],new MeshBasicMaterial({color:SYMBOL_COLORS[i],toneMapped:false})), ring=meter(i),flip=paddle(i,low,material), group=new Group();
    shape.rotation.x=-Math.PI*.5;shape.scale.setScalar(.75);shape.position.y=.129;
    ring.position.y=.127;
    group.position.set(...PADS[i]);group.add(base,shape,ring);group.name=`${id} matching flipper pad`;root.add(group,flip.root);
    return {base,shape,ring,group,flip};
  });
  const holes=icons.map((g,i)=>cup(i,low,g,material)), bumpers=[createBumper(!low,0),createBumper(!low,1)];
  for(const b of bumpers)b.root.scale.set(1.192,1.36,1.192);
  root.add(...holes.map(x=>x.root),...bumpers.map(x=>x.root));
  root.name="matching pinball mechanisms";
  const power=[.24,.24,.24];
  return {
    root,power,
    frame(parts:Parts|undefined,x:Record<string,number>|undefined,time:number,eye:Vector3,events:GameEvent[]){
      for(const [i,pad] of pads.entries()){
        const p=parts?.[i],lit=x?.lit===i;
        pad.group.visible=!!p&&p.act!=="hidden";
        pad.flip.root.visible=pad.group.visible;
        if(p&&pad.group.visible){
          const charging=p.act==="charge", armed=p.act==="armed"||p.act==="flip",h=.5+.5*Math.sin(time*4.8),level=charging?step(x?.settle??0):armed?1:0;
          const on=lit?.80+.25*h:armed?.86:.49;
          pad.shape.material.color.copy(COLORS[i]).multiplyScalar(on);
          pad.shape.scale.setScalar(.75+.054*Number(armed));
          pad.ring.material.uniforms.uPower.value=on;
          pad.ring.material.uniforms.uCharge.value=level;
          pad.ring.material.uniforms.uFill.value=charging||armed?1:0;
          pad.flip.frame(p);
        }
        power[i]=holes[i].frame(parts?.[POCKET+i],time,eye,events);
      }
      for(const [i,b] of bumpers.entries()){
        const p=parts?.[BANK+i];
        b.root.visible=!!p;
        if(!p)continue;
        b.root.position.set(...p.pos);
        const pulse=p.act==="hit"?1-step(p.t/Math.max(.01,p.dur)):0;
        b.rebound(Math.sin(pulse*Math.PI*.76)*.47,.12+.79*pulse);
      }
    },
    dispose(){
      for(const p of pads){p.base.geometry.dispose();p.shape.material.dispose();p.ring.geometry.dispose();p.ring.material.dispose();p.flip.dispose();}
      for(const h of holes)h.dispose();
      for(const b of bumpers)b.clear();
      for(const g of icons)g.dispose();
      material.dispose();root.clear();
    },
  };
}
