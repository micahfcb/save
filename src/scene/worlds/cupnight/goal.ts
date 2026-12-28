/** Real goal widths, steel posts, a moving net and the open corner of the shot. */
import { Color,DoubleSide,Group,Mesh,MeshBasicMaterial,PlaneGeometry,ShaderMaterial,Vector2 } from "three";
import type { Boss,GameEvent,V3 } from "../../../contract.ts";
import { CUP_GOAL_HALF,CUP_GOAL_Z } from "../../../worlds/cupnight.ts";
import { look } from "../../kit.ts";
import { Forge } from "../racetrack/forge.ts";
import { CORAL,CREAM,GOLD,TEAL,ink,paint } from "./stadium.ts";

const TOP=3.55,DEPTH=2.72;
const clamp=(k:number)=>Math.max(0,Math.min(1,k));
const OFF=new Color("#7bacc5"),OPEN=new Color("#e8ff9b"),SCORE=new Color("#ffd785");

function cord(side:boolean,density:number){
  return new ShaderMaterial({
    name:side?"side cords of the goal":"goal net that flexes behind the football",side:DoubleSide,transparent:true,depthWrite:false,
    uniforms:{...look,uGrid:{value:new Vector2(density,12)},uHit:{value:new Vector2(.5,.18)},uWag:{value:0},uAge:{value:0},uTint:{value:OFF.clone()}},
    vertexShader:`
      uniform vec2 uHit;uniform float uWag,uAge;varying vec2 p;
      void main(){
        p=uv;vec3 s=position;
        float gap=length((p-uHit)*vec2(2.,1.3));
        float mask=sin(p.x*3.14159)*sin(p.y*3.14159);
        s.z-=mask*uWag*.73*exp(-gap*6.)*sin(gap*19.-uAge*23.);
        gl_Position=projectionMatrix*modelViewMatrix*vec4(s,1.);
      }`,
    fragmentShader:`
      uniform vec2 uGrid,uHit;uniform float uWag;uniform vec3 uTint;varying vec2 p;
      void main(){
        vec2 r=p*uGrid, f=abs(fract(r)-.5);
        float fine=max(fwidth(r.x),fwidth(r.y));
        float mesh=max(smoothstep(.447,.489,f.x),smoothstep(.447,.489,f.y));
        float seam=smoothstep(.477,.5,max(abs(p.x-.5),abs(p.y-.5)));
        float pulse=exp(-12.*length(p-uHit))*uWag;
        gl_FragColor=vec4(uTint*(.91+.48*pulse),.69*mesh*(1.-smoothstep(.61,1.26,fine))+.27*seam);
        #include <colorspace_fragment>
      }`,
  });
}

function target(){
  return new ShaderMaterial({
    name:"the open corner, from the actual shot target",side:DoubleSide,transparent:true,depthWrite:false,
    uniforms:{...look,uShow:{value:0},uScore:{value:0}},
    vertexShader:`varying vec2 p;void main(){p=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`
      uniform float uTime,uShow,uScore;varying vec2 p;
      void main(){
        float r=length(p),a=atan(p.x,p.y);
        float inner=(1.-smoothstep(.052,.116,abs(r-.57)));
        float outer=(1.-smoothstep(.038,.082,abs(r-.86)))*smoothstep(.24,.37,abs(sin(a*7.+uTime*2.2)));
        float halo=exp(-r*r*4.2)*.32;
        float center=(1.-smoothstep(.107,.151,r))*.94;
        vec3 c=mix(vec3(.83,1.,.40),vec3(1.,.69,.24),uScore);
        gl_FragColor=vec4(c,min(1.,uShow*(inner*.92+outer*.78+halo+center)));
        #include <colorspace_fragment>
      }`,
  });
}

export function createGoal(low:boolean){
  const root=new Group(),f=new Forge(0,low),g=new Forge(0,low),rear=new Forge(0,low);
  const n=low?10:16,material=paint(.027);
  f.lathe([[.03,.015],[.268,.015],[.272,.075],[.228,.121],[.170,.153],[.143,.25],[.143,.48],[.143,TOP-.35],[.143,TOP-.13],[.151,TOP+.03],[.024,TOP+.11]],n,j=>ink(j===6?CREAM:j===5||j===7?CORAL:j<4?TEAL:CREAM));
  f.egg([0,TOP+.045,0],[.147,.149,.148],ink(CREAM),n,low?6:10);
  rear.tube([[0,.071,0],[0,.07,-DEPTH],[0,TOP*.81,-DEPTH],[0,TOP,0]],.057,low?6:8,ink("#a7c2ce"));
  g.tube([[-1,TOP,0],[1,TOP,0]],.144,low?8:12,ink(CREAM,2));
  const postGeo=f.done(),rearGeo=rear.done(),barGeo=g.done();
  const crossbar=new Mesh(barGeo,material),heads=[-1,1].map(()=>new Mesh(postGeo,material)),braces=[-1,1].map(()=>new Mesh(rearGeo,material));
  const wide=low?18:34,high=low?9:13,panels=new PlaneGeometry(1,1,wide,high),panelSide=new PlaneGeometry(1,1,low?8:15,high);
  const back=new Mesh(panels,cord(false,34)),roof=new Mesh(panels,cord(true,34)),sides=[-1,1].map(()=>new Mesh(panelSide,cord(true,11)));
  back.material.uniforms.uTint.value.set("#8faac2");
  back.renderOrder=2;roof.renderOrder=2;for(const m of sides)m.renderOrder=2;
  crossbar.name="white enamel crossbar";back.name="receiving net";roof.name="net roof";
  root.position.z=CUP_GOAL_Z;root.add(crossbar,...heads,...braces,back,roof,...sides);
  const seal=new Mesh(new PlaneGeometry(1.68,1.68),target()),grass=new Mesh(new PlaneGeometry(2.15,1.51).rotateX(-Math.PI*.5),target());
  const stub=new Mesh(new PlaneGeometry(.084,.57),new MeshBasicMaterial({color:"#bdf997",transparent:true,opacity:0,depthWrite:false,toneMapped:false}));
  seal.name="open side of the net";grass.name="open shot landing outline";
  seal.renderOrder=5;grass.renderOrder=3;root.add(seal,grass,stub);root.name="Cup Night goal";
  const h=TOP*.81;
  let flash=-9,which=0,signal=0,targetAt:V3=[0,.65,CUP_GOAL_Z];
  return {
    root,
    frame(dt:number,time:number,b:Boss|null,events:GameEvent[]){
      root.visible=!!b&&b.act!=="enter";
      if(!b||!root.visible){flash=-9;signal=0;return;}
      const half=CUP_GOAL_HALF[b.stage-1];
      if(half===undefined)return;
      crossbar.scale.x=half;
      for(const [i,side] of [-1,1].entries()){
        heads[i].position.x=braces[i].position.x=side*half;
        const m=sides[i];m.rotation.y=side*Math.PI*.5;
        m.position.set(side*half,h*.5,-DEPTH*.5);m.scale.set(DEPTH,h,1);
      }
      back.position.set(0,h*.5,-DEPTH);back.scale.set(half*2,h,1);
      roof.rotation.x=Math.PI*.5-.246;roof.position.set(0,(TOP+h)*.5,-DEPTH*.5);roof.scale.set(half*2,DEPTH*1.03,1);
      if(time<flash)flash=-9;
      for(const e of events)if(e.type==="boss"&&(e.what==="goal"||e.what==="save")){
        flash=time;which=e.what==="goal"?1:0;
        back.material.uniforms.uHit.value.set(.5+e.pos[0]/(half*2),clamp(e.pos[1]/h));
        if(which)targetAt=[e.pos[0],e.pos[1],CUP_GOAL_Z];
      }
      const age=time-flash;
      const staged=b?.act==="goal"&&age>1.5;
      const showScore=which===1&&age<1.1||staged;
      const wag=age<1.27?(which?.92:.16)*Math.exp(-age*2.45):staged?.58:0;
      back.material.uniforms.uWag.value=wag;back.material.uniforms.uAge.value=staged?b.t:age;
      back.material.uniforms.uTint.value.copy(OFF).lerp(SCORE,showScore?.56:0);
      const aim=b?.parts?.[3],open=aim?.act==="open"&&b?.act==="open";
      if(open)targetAt=aim.pos;
      if(staged)targetAt=[b.x.side>0?-half+.58:half-.58,.65,CUP_GOAL_Z];
      const live=open||showScore;
      signal+=(Number(live)-signal)*(1-Math.exp(-dt*13.4));
      if(staged)signal=Math.max(.64,signal);
      for(const m of [seal,grass,stub])m.visible=signal>.027;
      if(seal.visible){
        const [x,y,z]=targetAt,near=Math.max(-half+.48,Math.min(half-.48,x));
        seal.position.set(near,Math.max(.66,y),z-CUP_GOAL_Z-.066);
        grass.position.set(near,.034,-.50);stub.position.set(near,1.31,-.077);
        stub.material.color.copy(showScore?SCORE:OPEN);stub.material.opacity=signal*.76;
        for(const m of [seal,grass]){
          m.material.uniforms.uShow.value=signal;m.material.uniforms.uScore.value=Number(showScore);
        }
      }
    },
    dispose(){
      for(const m of [back,roof,...sides,seal,grass,stub])m.material.dispose();
      for(const g of [postGeo,rearGeo,barGeo,panels,panelSide,seal.geometry,grass.geometry,stub.geometry])g.dispose();
      material.dispose();root.clear();
    },
  };
}
