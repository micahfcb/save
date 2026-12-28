/** The lamp beam, focus mark and spring trap. */
import { AdditiveBlending,Color,DoubleSide,Group,Mesh,MeshBasicMaterial,PlaneGeometry,RingGeometry,ShaderMaterial,SphereGeometry } from "three";
import type { V3 } from "../../../contract.ts";
import { NET,type Theater } from "../../../sim/shadows.ts";
import { FOCUS_DEPTH,SCREEN_Z } from "../../../worlds/shadowstage.ts";
import { Forge,spot } from "../racetrack/forge.ts";
import { stuff } from "../stage/stuff.ts";
import { lampFixture } from "./props.ts";
import { style } from "./stage.ts";

const COLORS=["#ffcf83","#a1d4ce"], TAU=Math.PI*2;
const clamp=(n:number)=>Math.max(0,Math.min(1,n));
const ring=(n:number,r:number)=>Array.from({length:n},(_,i):V3=>[Math.sin(i*TAU/n)*r,.093,Math.cos(i*TAU/n)*r]);

function beam(){
  const quad=new PlaneGeometry(1,1);
  const material=new ShaderMaterial({
    name:"stage lamp warm beam",
    transparent:true,side:DoubleSide,blending:AdditiveBlending,depthWrite:false,
    uniforms:{uLength:{value:12},uColor:{value:new Color("#ffc777")},uPower:{value:.18}},
    vertexShader:`
      uniform float uLength; varying vec2 vUv;
      void main(){
        vUv=uv;float k=uv.y;
        vec3 p=vec3(position.x*(.45+k*6.6),k*1.85,k*(-uLength));
        gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
      }`,
    fragmentShader:`
      uniform vec3 uColor;uniform float uPower;varying vec2 vUv;
      void main(){
        float edge=1.-smoothstep(.10,.50,abs(vUv.x-.5));
        float tail=smoothstep(0.,.14,vUv.y)*(1.-smoothstep(.78,1.,vUv.y));
        gl_FragColor=vec4(uColor,edge*edge*tail*uPower);
        #include <colorspace_fragment>
      }`,
  });
  const mesh=new Mesh(quad,material);
  mesh.frustumCulled=false;mesh.renderOrder=1;
  mesh.name="soft illuminated dust in a lamp beam";
  return mesh;
}

function makeLamp(low:boolean,index:number,fixture:ReturnType<typeof lampFixture>,material:ReturnType<typeof stuff>){
  const group=new Group(),head=new Mesh(fixture,material),flare=beam();
  const lens=new Mesh(new SphereGeometry(1,low?12:20,low?8:12),new MeshBasicMaterial({color:COLORS[index],toneMapped:false}));
  lens.position.set(0,1.22,.049);lens.scale.set(.339,.337,.137);
  flare.position.set(0,1.22,-.077);
  const marker=new Mesh(new RingGeometry(.817,1.0,low?32:54).rotateX(-Math.PI/2),new MeshBasicMaterial({color:COLORS[index],transparent:true,opacity:.77,side:DoubleSide,depthWrite:false}));
  const gauge=new Mesh(new RingGeometry(1.17,1.27,48).rotateX(-Math.PI/2),new MeshBasicMaterial({color:COLORS[index],transparent:true,opacity:.87,side:DoubleSide,depthWrite:false}));
  const notch=new Mesh(new PlaneGeometry(.48,1.46).rotateX(-Math.PI/2),new ShaderMaterial({
    name:"lamp approach arrow",side:DoubleSide,transparent:true,depthWrite:false,
    uniforms:{uTint:{value:new Color(COLORS[index])},uAlpha:{value:.55}},
    vertexShader:"varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
    fragmentShader:`
      uniform vec3 uTint;uniform float uAlpha;varying vec2 vUv;
      void main(){
        vec2 p=(vUv-.5)*2.;float f=abs(p.x);
        float tail=smoothstep(.19,.23,.38-f)*smoothstep(-1.,-.85,p.y)*(1.-smoothstep(-.32,-.25,p.y));
        float tipWidth=(1.-p.y)*.56;
        float point=(1.-smoothstep(tipWidth-.045,tipWidth+.045,f))*smoothstep(-.36,-.26,p.y);
        gl_FragColor=vec4(uTint,max(tail,point)*uAlpha);
        #include <colorspace_fragment>
      }`,
  }));
  group.add(head,lens,flare,marker,gauge,notch);
  group.name=`theater lamp ${index+1}`;
  return {
    group,
    frame(at:V3,fill:number,strength:number,focus:boolean,time:number){
      group.visible=true;
      group.position.set(at[0],at[1]-1.22,at[2]);
      const pulse=.5+.5*Math.sin(time*4.2+index*.73);
      flare.material.uniforms.uLength.value=at[2]-SCREEN_Z-.2;
      flare.material.uniforms.uColor.value.set(COLORS[index]);
      flare.material.uniforms.uPower.value=(.025+.075*strength)*(focus?1:.82);
      lens.material.color.set(COLORS[index]).multiplyScalar(.86+strength*.41);
      marker.position.set(0,.026,-FOCUS_DEPTH);
      marker.material.opacity=(focus?.65:.39)+(strength*.16+.07*pulse);
      marker.scale.setScalar(1.28+.044*pulse);
      gauge.position.set(0,.03,-FOCUS_DEPTH);
      gauge.rotation.y=Math.PI/2;
      gauge.geometry.setDrawRange(0,Math.min(48,Math.ceil(fill*48))*6);
      gauge.visible=fill>.005;
      notch.position.set(0,.024,-FOCUS_DEPTH+1.76);
      notch.material.uniforms.uAlpha.value=(focus?.51:.27)+pulse*.12;
    },
    dispose(){
      for(const m of [lens,flare,marker,gauge,notch]){m.geometry.dispose();m.material.dispose();}
    },
  };
}

function makeTrap(low:boolean){
  const plinth=new Forge(.30,low), bars=new Forge(0,low);
  plinth.lathe([[.04,.019],[.82,.023],[1.32,.040],[1.43,.104],[1.41,.155],[1.23,.184],[1.07,.138],[.12,.133]],low?16:29,(i)=>style(i===3?"#b39b61":i===2?"#71586f":"#5b3e54",i===3?2:0));
  const n=low?16:32;
  plinth.tube(ring(n,1.19),.049,6,style("#dcaa68",2),true);
  for(let i=0;i<10;i++){
    const a=i*TAU/10;
    plinth.egg([Math.cos(a)*1.24,.159,Math.sin(a)*1.24],[.072,.041,.069],style("#dcc485",2),8,5);
  }
  for(let i=0;i<10;i++){
    const a=i*TAU/10, x=Math.sin(a),z=Math.cos(a);
    bars.tube([[x*1.22,.28,z*1.22],[x*1.15,1.30,z*1.15],[x*.74,2.10,z*.74],[x*.17,2.45,z*.17]],.039,6,style("#b88555",2));
  }
  bars.tube(ring(n,1.21).map(([x,,z])=>[x,.29,z]),.065,7,style("#d0a767",2),true);
  bars.tube(ring(n,.18).map(([x,,z])=>[x,2.42,z]),.08,7,style("#cba163",2),true);
  const material=stuff({far:true}),root=new Group(),base=new Mesh(plinth.done(),material),net=new Mesh(bars.done(),material);
  root.name="wolfie's brass mouse trap";net.name="trip cage";
  root.add(base,net);
  let y=.14;
  return {
    root,
    frame(dt:number,data:Theater|undefined,releasing:boolean){
      const p=data?.parts[NET];
      root.visible=!!p&&p.act!=="hidden"&&!releasing;
      if(!p||!root.visible)return;
      root.position.set(...p.pos);
      const shut=p.act==="shut";
      y+=(Number(shut)-y)*(1-Math.exp(-18*dt));
      net.visible=y>.022;
      net.scale.y=Math.max(.021,y);
      net.position.y=.02;
    },
    dispose(){base.geometry.dispose();net.geometry.dispose();material.dispose();},
  };
}

export function createRig(low:boolean){
  const root=new Group(), fixture=lampFixture(low),shell=stuff({far:true,double:true}),lamps=COLORS.map((_val,i)=>makeLamp(low,i,fixture,shell)),trap=makeTrap(low);
  root.name="two sliding stage lamps and trap";
  root.add(...lamps.map(item=>item.group),trap.root);
  return {
    root,
    frame(dt:number,data:Theater|undefined,time:number,releasing:boolean){
      const aperture=data?.x.curtain??1;
      for(const [i,lamp] of lamps.entries()){
        const p=data?.parts[i], focus=data?.x.lamp===i;
        lamp.group.visible=p?.act==="lit";
        if(!p||!lamp.group.visible)continue;
        const glow=.39+.61*aperture;
        const cast=focus?data?.x.size0:data?.x.size1;
        lamp.frame(p.pos,(focus||data?.x.other===i)?clamp(data?.x.fill??0):0,glow*(.8+clamp((cast??0)/6.45)*.2),focus,time);
      }
      trap.frame(dt,data,releasing);
    },
    dispose(){
      fixture.dispose();shell.dispose();trap.dispose();
      for(const lamp of lamps)lamp.dispose();
      root.clear();
    },
  };
}
