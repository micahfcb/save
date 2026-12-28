/** All untouched plots share one material and appearance. Dig and chest events change only the worked plot. */
import { Color,DoubleSide,Group,IcosahedronGeometry,InstancedBufferAttribute,InstancedMesh,Matrix4,Mesh,MeshBasicMaterial,PlaneGeometry,ShaderMaterial,Vector3 } from "three";
import type { Boss,GameEvent,V3 } from "../../../contract.ts";
import { CHEST,SAND } from "../../../sim/treasure.ts";
import { DIGS } from "../../../worlds/treasurecove.ts";
import { look,SHADE } from "../../kit.ts";
import { Forge,spot } from "../racetrack/forge.ts";
import { tint } from "./scenery.ts";
import { coveMaterial } from "./surfaces.ts";

type Parts=NonNullable<Boss["parts"]>;
const clamp=(v:number)=>Math.max(0,Math.min(1,v));

function plots(){
  const g=new PlaneGeometry(2.83,2.83).rotateX(-Math.PI*.5),m=new ShaderMaterial({
    name:"identical raked circles on the nine plots",side:DoubleSide,transparent:true,depthWrite:false,uniforms:look,
    vertexShader:`
      attribute vec2 aPlot;varying vec2 vMode,vUv;varying vec3 vP;
      void main(){
        vMode=aPlot;vUv=uv;
        vec4 q=modelMatrix*instanceMatrix*vec4(position,1.);vP=q.xyz;
        gl_Position=projectionMatrix*viewMatrix*q;
      }`,
    fragmentShader:`
      #define SHADE_FRAGMENT
      ${SHADE}
      varying vec2 vMode,vUv;varying vec3 vP;
      void main(){
        vec2 p=(vUv-.5)*2.0;
        float r=length(p),theta=atan(p.y,p.x);
        float ring=(1.-smoothstep(.025,.052,abs(r-.815)))*step(.19,fract(theta*2.5465));
        float engraved=.55*(1.-smoothstep(.012,.034,abs(r-.705)));
        float scratch=(1.-smoothstep(.014,.041,abs(p.y+.13)))*(1.-smoothstep(.19,.43,abs(p.x)));
        float hole=1.-smoothstep(.49,.68,r+.028*sin(theta*7.));
        float dug=vMode.x>.5?max(vMode.y,.37):0.;
        float color=vMode.x>2.5?.89:vMode.x>1.5?.32:.52-.16*dug;
        vec3 c=mix(vec3(.65,.472,.248),vec3(.56,.332,.17),dug*.76);
        if(vMode.x>2.5)c=mix(c,vec3(.99,.72,.27),hole*.69);
        float alpha=max(ring*.76+engraved*.31,scratch*.29);
        alpha=max(alpha,hole*dug*color);
        if(alpha<.012)discard;
        gl_FragColor=vec4(shadeFinish(c,vP),alpha);
        #include <colorspace_fragment>
      }`,
  });
  const data=new InstancedBufferAttribute(new Float32Array(DIGS.length*2),2);
  g.setAttribute("aPlot",data);
  const mesh=new InstancedMesh(g,m,DIGS.length), at=new Matrix4();
  mesh.name="nine equally marked treasure plots";mesh.renderOrder=1;mesh.frustumCulled=false;
  for(const [i,p] of DIGS.entries())mesh.setMatrixAt(i,at.makeTranslation(p[0],.024,p[2]));
  return {
    mesh,
    frame(parts:Parts|undefined){
      mesh.visible=!!parts;
      if(!parts)return;
      for(let i=0;i<DIGS.length;i++){
        const p=parts[SAND+i], mode=p.act==="dig"?1:p.act==="empty"?2:p.act==="found"?3:0;
        const k=mode===1?clamp(p.t/Math.max(.01,p.dur)):mode===2?.62:mode===3?1:0;
        data.setXY(i,mode,k);
      }
      data.needsUpdate=true;
    },
    dispose(){g.dispose();m.dispose();mesh.dispose();},
  };
}

function chest(low:boolean){
  const root=new Group(), hinge=new Group(),f=new Forge(0,low), lid=new Forge(0,low), coins=new Forge(0,low);
  const material=coveMaterial(false),gold="#e5b766",trim="#ac8155",wood="#895544",plum="#a66b66";
  f.brick([0,.331,0],[1.56,.611,1.01],.119,tint(wood));
  f.brick([0,.60,0],[1.58,.098,1.04],.040,tint(gold,2));
  f.brick([0,.128,0],[1.60,.183,1.04],.066,tint(trim,2));
  f.brick([0,.595,.05],[1.38,.109,.855],.016,tint("#6d4352"));
  for(const s of [-1,1]){
    f.brick([s*.603,.356,.504],[.157,.48,.087],.038,tint(gold,2));
    f.egg([s*.605,.385,.567],[.047,.047,.025],tint("#f3d292",2),7,5);
    f.tube([[s*.806,.386,-.20],[s*.873,.32,-.05],[s*.872,.30,.14],[s*.798,.38,.249]],.034,7,tint(gold,2));
  }
  lid.egg([0,.15,.485],[.79,.245,.51],tint(plum),low?13:21,low?8:12,.73,.71);
  lid.brick([0,-.019,.487],[1.63,.109,1.043],.046,tint(gold,2));
  for(const s of [-1,1])lid.tube([[s*.60,.012,.997],[s*.60,.241,.929],[s*.60,.381,.643],[s*.60,.367,.349],[s*.60,.219,.091]],.058,7,tint(gold,2));
  lid.brick([0,.009,1.045],[.322,.207,.085],.058,tint("#e3bb6a",2));
  lid.egg([0,.012,1.094],[.050,.072,.024],tint("#85624e",1),9,6);
  for(let i=0;i<10;i++){
    const a=i*2.39996,r=.13+(i%4)*.11;
    coins.place(spot(Math.sin(a)*r,.651+(i%3)*.045,.012+Math.cos(a)*r,a));
    coins.lathe([[.018,-.019],[.143,-.018],[.159,-.002],[.151,.027],[.012,.030]],low?8:13,(j)=>tint(j===2?"#ffea92":"#e8ab50",3));
  }
  const body=new Mesh(f.done(),material),top=new Mesh(lid.done(),material),loot=new Mesh(coins.done(),material);
  body.name="buried timber chest";top.name="hinged treasure chest lid";loot.name="gold inside the opened chest";
  hinge.position.set(0,.643,-.489);hinge.add(top);root.add(body,hinge,loot);
  return {
    root,
    frame(p:Parts[number]|undefined,time:number){
      root.visible=!!p&&p.act!=="hidden";
      if(!p||!root.visible)return;
      const real=p.act==="open",k=clamp(p.t/(real?.36:.26));
      const hop=real?Math.sin(Math.PI*k)*.14:Math.sin(Math.PI*clamp(p.t/.49))*.23;
      root.position.set(p.pos[0],p.pos[1]+hop-(1-k)*.66,p.pos[2]);
      root.rotation.set(real?0:.14*Math.sin(time*19.6)*(1-k),.18+.23*Math.sin(p.pos[0]),real?0:.12*Math.sin(time*28)*(1-k));
      hinge.rotation.x=(1-(1-k)**3)*(real?-1.34:-.57-.31*Math.abs(Math.sin(time*14.3)));
      loot.visible=real;
    },
    dispose(){
      for(const m of [body,top,loot])m.geometry.dispose();
      material.dispose(); root.clear();
    },
  };
}

type Burst={pos:V3;age:number;kind:string};
function grains(low:boolean){
  const count=low?35:58,colors=["#e5b882","#c79c69","#ffdc8b","#f5c25b","#e6c1b9"].map(x=>new Color(x));
  const g=new IcosahedronGeometry(1,0),mat=new MeshBasicMaterial({color:"white"}),mesh=new InstancedMesh(g,mat,count);
  mesh.name="sand and coins spilling from active dig";mesh.frustumCulled=false;
  const queue:Burst[]=[],at=new Matrix4(),scale=new Vector3();
  mesh.count=0;
  return {
    mesh,
    frame(dt:number,events:GameEvent[]){
      for(const e of events)if(e.type==="boss"&&["dig","empty","false","found"].includes(e.what))queue.push({pos:e.pos,age:0,kind:e.what});
      let n=0;
      for(let j=queue.length-1;j>=0;j--){
        const b=queue[j], k=(b.age+=dt)/.75;
        if(k>1){queue.splice(j,1);continue;}
        const gold=b.kind==="found", sneeze=b.kind==="false",phase=Math.sin(Math.PI*k);
        for(let i=0;i<(gold?19:sneeze?15:11)&&n<count;i++){
          const a=i*2.3996,d=(.46+i%7*.133)*(.28+1.74*k),s=(.049+i%5*.023)*(1-k*.68), lift=phase*(.27+i%4*.20)*(gold?1.8:1.04);
          at.makeRotationX(a+k*9.).scale(scale.set(s,s*(gold?1.41:.75),s*.77)).setPosition(b.pos[0]+Math.sin(a)*d,lift+(gold?.5:sneeze?.29:.06),b.pos[2]+Math.cos(a)*d);
          mesh.setMatrixAt(n,at);mesh.setColorAt(n++,colors[gold?2+i%2:sneeze?4:i%2]);
        }
      }
      mesh.count=n;mesh.instanceMatrix.needsUpdate=true;
      if(mesh.instanceColor)mesh.instanceColor.needsUpdate=true;
    },
    dispose(){g.dispose();mat.dispose();mesh.dispose();},
  };
}

export function createDig(low:boolean){
  const root=new Group(),field=plots(),box=chest(low),puff=grains(low);
  root.add(field.mesh,box.root,puff.mesh);
  root.name="neutral dig plots and treasure after a dig";
  return {
    root,
    frame(parts:Parts|undefined,dt:number,time:number,events:GameEvent[]){
      field.frame(parts);
      box.frame(parts?.[CHEST],time);
      puff.frame(dt,events);
    },
    dispose(){field.dispose();box.dispose();puff.dispose();root.clear();},
  };
}
