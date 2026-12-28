/** Golden grips follow the vinyl. The glue filament follows the holder and recoils on release. */
import { BufferAttribute,BufferGeometry,DoubleSide,Group,Matrix4,Mesh,ShaderMaterial,Vector3 } from "three";
import type { Boss,GameEvent,Unit } from "../../../contract.ts";
import { STEP } from "../../../contract.ts";
import { TAB,foilPoint,type Curls } from "../../bosses/peely/foil.ts";
import { look } from "../../kit.ts";
import { Forge,spot } from "../racetrack/forge.ts";
import { badge } from "./decor.ts";
import { ink,stock } from "./paper.ts";

const ACTIVE=new Set(["enter","ready","warn","snap","pulling","restick","peel-off"]);
const clamp=(k:number)=>Math.max(0,Math.min(1,k));

function path(cuts:number){
  const sides=6,points=new Float32Array((cuts+1)*(sides+1)*3),uv=new Float32Array((cuts+1)*(sides+1)*2),indices:number[]=[];
  for(let i=0;i<=cuts;i++){
    for(let j=0;j<=sides;j++){
      const q=i*(sides+1)+j;uv[2*q]=i/cuts;uv[2*q+1]=j/sides;
      if(i&&j)indices.push(q-1,q,q-sides-1,q-1,q-sides-1,q-sides-2);
    }
  }
  const geo=new BufferGeometry(),position=new BufferAttribute(points,3);
  geo.setAttribute("position",position);geo.setAttribute("uv",new BufferAttribute(uv,2));geo.setIndex(indices);
  const material=new ShaderMaterial({name:"glint racing along pulled glue",side:DoubleSide,transparent:true,depthWrite:false,
    uniforms:{...look,uTension:{value:0},uFade:{value:1}},
    vertexShader:`varying vec2 p;void main(){p=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`
      uniform float uTime,uTension,uFade;
      varying vec2 p;
      void main(){
        float shine=pow(.5+.5*cos(p.x*20.4-uTime*14.),5.);
        float band=pow(max(0.,cos((p.y-.46)*6.28318)),2.);
        vec3 c=mix(vec3(1.,.59,.062),vec3(1.,.97,.72),band*.60+shine*.38);
        c=mix(c,vec3(.68,1.,.84),uTension*shine*.49);
        gl_FragColor=vec4(c,(.57+.36*band)*uFade);
        #include <colorspace_fragment>
      }`,
  });
  const mesh=new Mesh(geo,material);mesh.frustumCulled=false;mesh.renderOrder=4;mesh.name="elastic glue tension filament";
  const tangent=new Vector3(),normal=new Vector3(),binormal=new Vector3(),up=new Vector3(0,1,0);
  const patch=new Vector3();
  return {
    mesh,
    show(a:Vector3,b:Vector3,k:number,fade:number,time:number){
      const gap=a.distanceTo(b);
      mesh.visible=gap>.083&&fade>.025;
      if(!mesh.visible)return;
      material.uniforms.uTension.value=k;material.uniforms.uFade.value=fade;
      tangent.subVectors(b,a).normalize();
      normal.crossVectors(tangent,up);
      if(normal.lengthSq()<.0001)normal.set(1,0,0);else normal.normalize();
      binormal.crossVectors(normal,tangent).normalize();
      const droop=Math.min(.29,gap*.16)*(1-k*.62);
      for(let i=0;i<=cuts;i++){
        const t=i/cuts,arch=Math.sin(Math.PI*t);
        patch.lerpVectors(a,b,t).addScaledVector(binormal,arch*(-droop+Math.sin(time*9+t*9)*.05));
        const r=(.064+.034*k)*(.58+.42*arch)*fade;
        for(let j=0;j<=sides;j++){
          const turn=Math.PI*2*j/sides,dx=r*Math.cos(turn),dy=r*Math.sin(turn),q=i*(sides+1)+j;
          position.setXYZ(q,patch.x+normal.x*dx+binormal.x*dy,patch.y+normal.y*dx+binormal.y*dy,patch.z+normal.z*dx+binormal.z*dy);
        }
      }
      position.needsUpdate=true;
    },
    dispose(){geo.dispose();material.dispose();},
  };
}

export function createPeel(low:boolean){
  const root=new Group(),f=new Forge(0,low);
  f.press([[-.31,-.14],[-.23,-.23],[.12,-.24],[.31,-.12],[.30,.12],[.18,.23],[-.11,.23],[-.27,.12]],.095,ink("#e89b2f",2),ink("#a95b38",2),true)
    .place(spot(0,0,.097)).press([[-.245,-.10],[-.16,-.168],[.104,-.18],[.238,-.097],[.233,.09],[.13,.17],[-.09,.176],[-.207,.088]],.044,ink("#ffce4a",3),ink("#fff1a1",3))
    .place(spot(.006,.005,.148)).press(badge(4,.139,.38),0,ink("#fffad2",3))
    .tube([[-.17,.105,.152],[-.068,.137,.149],[.090,.141,.149]],.017,5,ink("#fff4ae",3));
  const gold=f.done(),material=stock(.73),strand=path(low?14:23),grips=[0,1].map(i=>{
    const mesh=new Mesh(gold,material);mesh.name=i?"right gold peel tab":"left gold peel tab";root.add(mesh);return mesh;
  });
  const glitter=new Forge(0,low).press(badge(4,.086,.32),.026,ink("#fff0aa",3),ink("#ffc963",3),true).done();
  const sparks=Array.from({length:low?7:12},()=>new Mesh(glitter,material));
  root.add(strand.mesh,...sparks);root.name="pull tabs and glue";
  const points=[new Vector3(),new Vector3()],bodyPoint=new Vector3(),hand=new Vector3(),end=new Vector3(),origin=new Vector3(),sparkBase=new Vector3();
  let last=-1,launch=-9,held=-1,release=0;
  return {
    root,
    frame(dt:number,b:Boss,curls:Curls,world:Matrix4,body:Matrix4,holder:Unit|undefined,events:GameEvent[],alpha:number,time:number){
      const showing=ACTIVE.has(b.act),corner=b.x.corner,peel=b.x.peel??0;
      if(time<last){held=-1;launch=-9;release=0;}
      last=time;
      for(const [i,m] of grips.entries()){
        bodyPoint.set(...TAB[i]).applyMatrix4(body);
        points[i].set(...foilPoint([bodyPoint.x,bodyPoint.y,bodyPoint.z],curls)).applyMatrix4(world);
        const p=b.parts?.[i],grabbable=p?p.act==="loose"||p.act==="held":curls[i]>=0&&curls[i]<.99;
        m.visible=showing&&grabbable;
        if(!m.visible)continue;
        const isHeld=!!holder&&corner===i;
        m.position.copy(points[i]);m.position.z+=.032;
        m.rotation.set(-.11-peel*.18*Number(isHeld),(i===0?1:-1)*(.29+.19*Number(isHeld)),(i===0?1:-1)*(.31+.082*Math.sin(time*3.9+i)));
        m.scale.setScalar(isHeld?1.09:1+.085*Math.sin(time*4.3+i*.8));
      }
      if(holder&&(corner===0||corner===1)&&b.act==="pulling"){
        const turn=Math.PI-holder.heading,dx=Math.sin(turn),dz=Math.cos(turn),side=corner===0?-.21:.21;
        const front=.35+.13*Math.min(1,Math.hypot(holder.vel[0],holder.vel[2])/3);
        const lag=(1-alpha)*STEP;
        hand.set(holder.pos[0]+dx*front+dz*side-holder.vel[0]*lag,
          holder.pos[1]+.75+.11*peel-holder.vel[1]*lag,holder.pos[2]+dz*front-dx*side-holder.vel[2]*lag);
        held=corner;release=1;grips[corner].rotation.z*=.45;
        origin.copy(points[corner]);end.copy(hand);
      }else if(held>=0){
        release=Math.max(0,release-dt*3.9);
        origin.copy(points[held]);end.lerp(origin,1-Math.exp(-dt*12));
        if(release<=0)held=-1;
      }
      strand.show(origin,end,peel,release,time);
      for(const e of events)if(e.type==="boss"&&e.what==="peel"){
        sparkBase.set(...e.pos);launch=time;
      }
      const age=(time-launch)/.58;
      for(const [i,m] of sparks.entries()){
        m.visible=age>=0&&age<1;if(!m.visible)continue;
        const a=i*2.39996,r=(.92+i%5*.18)*age;
        m.position.set(sparkBase.x+Math.sin(a)*r,sparkBase.y+(.35+i%4*.17)*Math.sin(Math.PI*age),sparkBase.z+Math.cos(a)*r+.07);
        m.rotation.z=a+time*3;m.scale.setScalar((1-clamp(age))*(1+i%3*.35));
      }
    },
    hide(){for(const m of [...grips,...sparks,strand.mesh])m.visible=false;held=-1;release=0;launch=-9;},
    dispose(){strand.dispose();gold.dispose();glitter.dispose();material.dispose();root.clear();},
  };
}
