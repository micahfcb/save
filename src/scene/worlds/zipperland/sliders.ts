/** Brass sliders and the raised tooth that jams before yielding to a short pull back. */
import { Color,DoubleSide,Group,Mesh,PlaneGeometry,ShaderMaterial } from "three";
import type { Boss,GameState,V3 } from "../../../contract.ts";
import { zipGoal } from "../../../sim/bosses/zippy.ts";
import { ZIP_TRACKS,zipPose } from "../../../sim/zip-route.ts";
import { look } from "../../kit.ts";
import { Forge } from "../racetrack/forge.ts";
import { cloth,ink } from "./denim.ts";

const GOLD="#f2bc58",PALM="#fff1bf",EDGE="#9c6847",RUBY="#d65e6e",TEAL="#77ded2";
const FORWARD=new Color("#b6f8d9"),TROUBLE=new Color("#ff9b76");

function sliderMesh(low:boolean){
  const shell=new Forge(0,low),ring=new Forge(0,low),n=low?12:21;
  shell.brick([0,.095,.055],[.98,.242,.67],.091,ink(EDGE,2));
  shell.brick([0,.201,.021],[.88,.183,.590],.083,ink(GOLD,2));
  shell.brick([0,.283,.097],[.58,.145,.415],.053,ink(PALM,3));
  for(const side of [-1,1]){
    shell.egg([side*.343,.231,.217],[.103,.074,.106],ink(PALM,3),low?7:13,6);
    shell.brick([side*.366,.019,-.13],[.196,.115,.449],.041,ink(GOLD,2));
  }
  ring.tube([[-.22,.026,0],[-.33,.171,.00],[-.29,.410,.026],[-.14,.533,.019],[.12,.551,.019],[.29,.418,.026],[.33,.170,0],[.22,.026,0],[-.22,.026,0]],.085,low?7:10,ink("#e69b48",2),true);
  ring.tube([[-.28,.243,.053],[-.25,.390,.067],[-.127,.465,.072],[.101,.487,.070],[.248,.378,.063]],.036,low?6:8,ink(PALM,3));
  ring.egg([0,.020,0],[.248,.093,.121],ink(TEAL,3),n,low?6:10);
  return {shell:shell.done(),ring:ring.done()};
}

function snag(low:boolean){
  const f=new Forge(0,low),n=low?7:11;
  f.brick([-.106,.055,.03],[.408,.129,.267],.028,ink(EDGE,2));
  f.tube([[-.15,.09,0],[-.04,.195,-.01],[.123,.35,-.007],[.231,.511,.022],[.210,.673,.035],[.064,.742,.058],[-.060,.697,.078]],.102,n,ink(RUBY,2));
  f.tube([[.014,.263,.094],[.121,.410,.095],[.162,.548,.118],[.12,.661,.144]],.035,low?6:8,ink("#ffc0a5",3));
  return f.done();
}

function signal(ring:boolean){
  return new ShaderMaterial({
    name:ring?"jam ring and clearance progress":"short cue showing the direction of the next pull",
    side:DoubleSide,transparent:true,depthWrite:false,uniforms:{...look,uPaint:{value:FORWARD.clone()},uPower:{value:1},uProgress:{value:0},uRing:{value:Number(ring)}},
    vertexShader:`varying vec2 p;void main(){p=vec2(uv.x,1.-uv.y);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`
      varying vec2 p;uniform vec3 uPaint;uniform float uTime,uPower,uProgress,uRing;
      void main(){
        float alpha,color;
        if(uRing>.5){
          vec2 q=p*2.-1.;float r=length(q),a=fract(atan(q.x,q.y)/6.2831853+.5);
          float edge=exp(-pow((r-.73)*77.,2.));
          float dash=pow(.5+.5*sin(a*125.-uTime*8.),2.);
          float clear=step(a,uProgress)*exp(-pow((r-.82)*40.,2.));
          alpha=edge*(.57+.43*dash)+clear*.89;
          color=clear;
        }else{
          float side=abs(p.x-.5)*2.;
          float head=1.-smoothstep(.028,.071,abs(fract(p.y*2.8-uTime*2.1)-.52+side*.29));
          float ends=smoothstep(.01,.075,p.y)*(1.-smoothstep(.92,.99,p.y));
          float body=(1.-smoothstep(.43,.78,side))*head*ends;
          alpha=body;
          color=head*.33;
        }
        gl_FragColor=vec4(mix(uPaint,vec3(1.,.98,.80),color*.54),min(1.,uPower*alpha));
        #include <colorspace_fragment>
      }`,
  });
}

export function createSliders(low:boolean){
  const root=new Group(),body=sliderMesh(low),material=cloth(.17),handleMat=cloth(.25),bent=new Mesh(snag(low),cloth(.11));
  const sliders=ZIP_TRACKS.map((_track,i)=>{
    const rig=new Group(),hinge=new Mesh(body.ring,handleMat),shoe=new Mesh(body.shell,material);
    rig.add(shoe,hinge);hinge.position.set(0,.33,-.116);
    root.add(rig);rig.name=`moving brass zipper slider ${i+1}`;
    return {rig,hinge};
  });
  const quad=new PlaneGeometry(1,1).rotateX(-Math.PI*.5),halo=new Mesh(quad,signal(true)),guide=new Mesh(quad,signal(false));
  halo.renderOrder=4;guide.renderOrder=3;
  halo.name="back-up meter at the curled tooth";guide.name="follow the next part of the zipper";
  root.add(bent,halo,guide);root.name="pull tabs and bent zipper tooth";
  bent.name="coral tooth caught by the slider";
  const line=(a:V3,b:V3,back:boolean)=>{
    const x=b[0]-a[0],z=b[2]-a[2],length=Math.hypot(x,z);
    guide.visible=length>.14;if(!guide.visible)return;
    guide.position.set((a[0]+b[0])*.5,.27,(a[2]+b[2])*.5);
    guide.rotation.y=Math.atan2(x,z);guide.scale.set(back?1.17:.90,1,length);
    guide.material.uniforms.uPaint.value.copy(back?TROUBLE:FORWARD);
    guide.material.uniforms.uPower.value=back?1:.82;
  };
  return {
    root,
    frame(s:GameState,b:Boss|null,time:number){
      const parts=b?.parts,x=b?.x;
      const t=parts?.[4],held=x?.at??-1,k=Math.max(0,Math.min(1,x?.back??0));
      guide.visible=false;bent.visible=!!t&&(t.act==="curl"||t.act==="jam");
      halo.visible=false;
      for(const [i,{rig,hinge}] of sliders.entries()){
        const p=parts?.[i];rig.visible=!!p&&p.act!=="off";
        if(!p||!rig.visible)continue;
        const jam=p.act==="jam",pull=p.act==="pull",flat=p.act==="close"||p.act==="closed";
        const wave=jam?(1-.70*k)*Math.sin(time*29+1):0;
        const off=.057*wave,heading=Math.PI-p.heading;
        rig.position.set(p.pos[0]+Math.cos(heading)*off,p.pos[1]+.016+.026*Math.abs(wave),p.pos[2]-Math.sin(heading)*off);
        rig.rotation.set(.09*wave,heading+.055*wave,-.075*wave,"YXZ");
        hinge.rotation.x=flat?-1.14:pull?-.55+.12*Math.sin(time*16):jam?-.24+.22*wave:-.19+.114*Math.sin(time*4.5+i*.8);
        hinge.rotation.z=jam?.18*wave:0;
        if(!b||held!==i)continue;
        const holder=s.units.find(u=>u.id===b.x.by);
        if(jam&&t){
          halo.visible=true;halo.position.set(t.pos[0],.295,t.pos[2]);halo.scale.set(2.82,1,2.82);
          halo.material.uniforms.uPaint.value.copy(TROUBLE).lerp(FORWARD,k*.75);
          halo.material.uniforms.uProgress.value=k;halo.material.uniforms.uPower.value=.82+.18*Math.sin(time*12);
          line(p.pos,zipGoal(b),true);
        }else if(pull){
          const go=zipGoal(b),metres=(x?.[`z${i}`]??0)*ZIP_TRACKS[i].length;
          const a=zipPose(i,Math.min(ZIP_TRACKS[i].length,metres+.27)).pos;
          if(holder||b.x.demo)line(a,go,false);
        }
      }
      if(bent.visible&&t){
        const jam=t.act==="jam",yaw=Math.PI-t.heading,beat=jam?Math.sin(time*31)*.16*(1-k):.03*Math.sin(time*4.3);
        bent.position.set(t.pos[0]+.30*Math.cos(yaw),t.pos[1]+.01,t.pos[2]-.30*Math.sin(yaw));
        bent.rotation.set(-.15+.71*k,yaw+.17*beat,.22+beat,"YXZ");
        bent.scale.set(1,1-.77*k,1);
      }
      handleMat.uniforms.uGleam.value=.26+.19*Math.sin(time*5.1)+(x?.jam ? .15 : 0);
    },
    dispose(){
      body.shell.dispose();body.ring.dispose();material.dispose();handleMat.dispose();bent.geometry.dispose();bent.material.dispose();
      quad.dispose();halo.material.dispose();guide.material.dispose();root.clear();
    },
  };
}
