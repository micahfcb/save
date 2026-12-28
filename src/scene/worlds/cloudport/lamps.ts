/** The real runway lights and the crook's shorter, violet imitation. */
import { AdditiveBlending, Color, DoubleSide, Group, InstancedMesh, Matrix4, Mesh, MeshBasicMaterial, PlaneGeometry, RingGeometry, ShaderMaterial, SphereGeometry } from "three";
import type { GameEvent,GameState,V3 } from "../../../contract.ts";
import { look,SHADE } from "../../kit.ts";
import { Forge,spot } from "../racetrack/forge.ts";
import { ink,ring } from "./airport.ts";
import { cloudMaterial } from "./sunset.ts";

const OFF=new Color("#7287b9"), NEXT=new Color("#ffca79"), ON=new Color("#a4f6ec"), FAKE=new Color("#dba1e8"), DUD=new Color("#80587f");
const clamp=(v:number)=>Math.max(0,Math.min(1,v));

function fixture(low:boolean,fake:boolean){
  const f=new Forge(.20,low), n=low?12:22;
  const gray=fake?"#976788":"#7389a3", light=fake?"#deb0c7":"#c3d9d9", trim=fake?"#c793ab":"#efce90";
  f.lathe([[.03,.03],[.605,.036],[.69,.105],[.65,.181],[.50,.246],[.35,.292],[.26,.28]],n,(i)=>ink(i>3?gray:light));
  f.tube(ring(n,a=>[Math.sin(a)*.608,.147,Math.cos(a)*.608]),.037,5,ink(trim),true);
  for(const s of [-1,1]) f.egg([s*.44,.24,0],[.094,.049,.094],ink(trim,3),low?6:10,5);
  if(fake){
    for(const s of [-1,1])f.tube([[s*.47,.166,-.37],[s*.348,.265,-.28],[s*.32,.305,-.18]],.027,5,ink("#f1afe8"));
  }
  return f.done();
}

function wand(low:boolean){
  const puppet=new Group(), arm=new Group(), cloth=cloudMaterial(), f=new Forge(0,low), hand=new Forge(0,low);
  const plum="#8568a4", dark="#5b4777", mask="#704867", skin="#c99291", pink="#ffa9d7";
  f.egg([0,.16,.11],[.57,.16,.36],ink(dark),12,8,.68);
  f.egg([0,.63,0],[.52,.55,.30],ink(plum),low?13:20,9,.88);
  f.egg([0,1.18,0],[.54,.49,.42],ink(dark),low?13:20,low?9:13);
  f.egg([0,1.16,.32],[.38,.25,.14],ink(skin),low?12:18,8);
  f.egg([0,1.28,.41],[.349,.15,.088],ink(mask),low?12:18,7);
  for(const s of [-1,1]){
    f.egg([s*.135,1.31,.488],[.088,.080,.041],ink("#ffe5c4"),9,6);
    f.egg([s*.135,1.30,.525],[.038,.046,.020],ink("#392d4c"),7,5);
    f.egg([s*.26,.14,.36],[.25,.15,.22],ink(plum),9,7,.65);
  }
  f.tube([[-.41,.84,.04],[-.61,.71,.08],[-.71,.49,.15]],.13,low?6:9,ink(plum));
  f.egg([-.71,.48,.17],[.13,.13,.13],ink(skin),9,7);
  f.tube([[-.25,1.63,0],[0,1.69,0],[.25,1.63,0]],.061,7,ink(plum));
  hand.tube([[0,0,0],[.24,.11,.03],[.48,.24,.14]],.13,9,ink(plum));
  hand.egg([.49,.25,.14],[.14,.14,.14],ink(skin),8,7);
  hand.tube([[.49,.19,.175],[.53,.45,.23],[.60,.83,.27]],.065,8,ink(pink,3));
  hand.egg([.60,.84,.27],[.081,.095,.071],ink("#ffe4e8",3),7,5);
  const body=new Mesh(f.done(),cloth), wrist=new Mesh(hand.done(),cloth);
  body.name="airport false signal crook";wrist.name="airport false signal wand";
  arm.position.set(.41,.77,0);arm.add(wrist);puppet.add(body,arm);
  return {puppet,arm,dispose(){body.geometry.dispose();wrist.geometry.dispose();cloth.dispose();}};
}

function falseStripe(){
  const g=new PlaneGeometry(1.81,12.56).rotateX(-Math.PI/2),m=new ShaderMaterial({ name:"painted false runway", uniforms:look,
    vertexShader:"varying vec2 vUv; varying vec3 vP;void main(){vUv=uv;vec4 w=modelMatrix*vec4(position,1.);vP=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}",
    fragmentShader:`
      #define SHADE_FRAGMENT
      ${SHADE}
      varying vec2 vUv;varying vec3 vP;
      void main(){
        vec2 p=vUv;float side=smoothstep(.43,.455,abs(p.x-.5));
        float dash=step(.45,fract(p.y*11.));
        float stripe=step(.73,fract(p.y*12.+p.x*.32));
        vec3 c=mix(vec3(.17,.104,.25),vec3(.27,.143,.31),stripe*.52);
        c=mix(c,vec3(.48,.27,.49),side*dash*.79);
        gl_FragColor=vec4(shadeFinish(c,vP),1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  });
  const mesh=new Mesh(g,m);
  mesh.name="airport fake runway strip";mesh.position.set(4.7,.008,1.0);
  return mesh;
}

export function createLamps(low:boolean){
  const root=new Group(), real=new InstancedMesh(fixture(low,false),cloudMaterial(),4), fake=new InstancedMesh(fixture(low,true),cloudMaterial(),3);
  const lens=new InstancedMesh(new SphereGeometry(1,low?12:20,low?8:12),new MeshBasicMaterial({toneMapped:false}),7);
  const glow=new InstancedMesh(new RingGeometry(.62,1,low?17:32).rotateX(-Math.PI/2),new MeshBasicMaterial({toneMapped:false,transparent:true,blending:AdditiveBlending,depthWrite:false,opacity:.76,side:DoubleSide}),25);
  const dust=new InstancedMesh(new SphereGeometry(1,low?6:9,low?4:7),new MeshBasicMaterial({transparent:true,depthWrite:false,opacity:.32,color:"#ffe3c4"}),14);
  const con=new Matrix4(), scale=new Matrix4(), tint=new Color(), purple=falseStripe(), cheat=wand(low);
  real.name="airport real lamp fixtures"; fake.name="airport false lamp fixtures";lens.name="airport colored glass lamp lights";glow.name="airport light pools and strips";dust.name="airport touchdown puffs";
  for(const m of [real,fake,lens,glow,dust])m.frustumCulled=false;
  glow.renderOrder=3;
  root.add(purple,real,fake,lens,glow,cheat.puppet,dust);
  let lastLanded=-9, rings=0;
  const pool=(p:V3,r:number,c:Color,alpha:number,w=1)=>{
    if (rings>=25) return;
    con.makeScale(r,1,r*w).setPosition(p[0],p[1],p[2]);
    glow.setMatrixAt(rings,con);
    glow.setColorAt(rings++,tint.copy(c).multiplyScalar(alpha));
  };
  const quiet=()=>{for(let i=0;i<4;i++)look.uSpot.value[i].set(0,-99,0,0);};
  return {
    root,
    frame(state:GameState,events:GameEvent[],time:number){
      const b=state.boss?.id==="jumbo"?state.boss:null,data=b??state.idea, parts=data?.parts;
      root.visible=!!parts?.length;
      quiet();
      if(!parts?.length||!data)return;
      const x=data.x;
      for(const e of events)if(e.type==="boss"&&e.what==="land")lastLanded=state.time;
      let a=0,f=0,n=0;
      rings=0;
      for(let i=0;i<7;i++){
        const p=parts[i];if(!p||p.act==="hidden")continue;
        const actual=i<4, isNext=p.act==="next", on=p.act==="on", warn=p.act==="warning", dead=p.act==="dud";
        const pulse=.5+.5*Math.sin(time*(warn?7.7:3.2)+i*.74), pop=on?Math.sin(Math.PI*clamp(p.t/.52))*.075:0;
        let color=OFF;
        if(dead)color=DUD;
        else if(!actual)color=FAKE;
        else if(on)color=ON;
        else if(isNext||warn)color=NEXT;
        const landing=actual&&b&&(b.act==="land"||b.act==="taxi");
        const below=landing?clamp((3.35-Math.abs(b.pos[2]-p.pos[2]))/1.45)*clamp((1.22-b.pos[1])/.77):0;
        const slump=(dead?.80:1)*(1-.78*below);
        con.makeRotationZ(dead?.12*Math.sin(p.t*11):0).multiply(scale.makeScale(actual?1:.86,slump,actual?1:.86)).setPosition(...p.pos);
        if(actual)real.setMatrixAt(a++,con);else fake.setMatrixAt(f++,con);
        con.makeScale(.235+pop,.17*slump+pop*(1-below),.235+pop).setPosition(p.pos[0],p.pos[1]+.337*slump,p.pos[2]);
        lens.setMatrixAt(n,con);
        const brightness=on?1:isNext?.73+.27*pulse:warn?.51+.44*pulse:dead?.36:actual?.57:.54+.30*pulse;
        lens.setColorAt(n++,tint.copy(color).multiplyScalar(brightness));
        if(isNext||warn||on||!actual&&!dead){
          pool([p.pos[0],.045,p.pos[2]],isNext?1.0+.15*pulse:.81+pop,color,brightness*(actual?.74:.31));
          if(actual){
            look.uSpot.value[i].set(p.pos[0],.71,p.pos[2],brightness*.41);
            look.uSpotLook.value[i].set(on?.52:1.33,on?1.48:.92,on?1.21:.35,3.05);
          }
        }
      }
      for(let i=0;i<3;i++){
        if(parts[i]?.act!=="on"||parts[i+1]?.act!=="on")continue;
        const start=parts[i].pos[2], end=parts[i+1].pos[2];
        for(let j=1;j<=3;j++)pool([0,.041,start+(end-start)*j/4],.135,ON,.42,2.28);
      }
      if(b?.stage===3 && parts[0]?.act==="hidden")for(let i=0;i<7;i++)pool([(i-3)*.56,.028,-6.6],.087,NEXT,.52,1.29);
      cheat.puppet.visible=parts[7]?.act==="working"||parts[7]?.act==="cheat";
      if(cheat.puppet.visible){
        cheat.puppet.position.set(...parts[7].pos);
        cheat.puppet.rotation.y=-.42+.06*Math.sin(time*2.1);
        const caught=parts[7].act==="cheat";
        cheat.arm.rotation.z=.28+Math.sin(time*(caught?12:4.8))*(caught?.85:.31);
        cheat.arm.rotation.x=.28*Math.cos(time*3.8);
      }
      purple.visible=f>0;
      real.count=a;fake.count=f;lens.count=n;glow.count=rings;
      let particles=0;
      const air=state.time-lastLanded;
      if(b&&(b.act==="taxi"||air<.58)&&air>=0){
        for(let i=0;i<14;i++){
          const s=i%2===0?1:-1,k=clamp(air*1.35+i*.025), r=.11+k*.29;
          const px=b.pos[0]+s*(.69+k*.29+(i%3)*.08), py=.14+k*.56,pz=b.pos[2]-.69-i*.13-k*.63;
          con.makeScale(r,r*.62,r).setPosition(px,py,pz); dust.setMatrixAt(particles++,con);
        }
      }
      dust.count=particles;
      for(const m of [real,fake,lens,glow,dust]){ m.instanceMatrix.needsUpdate=true;if(m.instanceColor)m.instanceColor.needsUpdate=true; }
    },
    dispose(){
      quiet();cheat.dispose();
      for(const m of [real,fake,lens,glow,dust]){m.geometry.dispose();m.material.dispose();m.dispose();}
      purple.geometry.dispose();purple.material.dispose();root.clear();
    },
  };
}
