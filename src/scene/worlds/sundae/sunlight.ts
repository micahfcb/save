/** The visible ray follows the simulation all the way to its real point of contact. */
import { Color,CylinderGeometry,DoubleSide,Group,InstancedMesh,Matrix4,Mesh,MeshBasicMaterial,OctahedronGeometry,PlaneGeometry,Quaternion,ShaderMaterial,Vector3 } from "three";
import type { Boss,GameEvent,V3 } from "../../../contract.ts";
import { ICE_SHADOW_R } from "../../../worlds/sundae.ts";
import { look } from "../../kit.ts";
import { Forge } from "../racetrack/forge.ts";
import { candySurface,ink } from "./candy.ts";

const GOLD=new Color("#ffe56f"),WHITE=new Color("#fff9d8"),APRICOT=new Color("#ef9443");
const UP=new Vector3(0,1,0);

function spill(){
  return new ShaderMaterial({
    name:"soft sunlight reflected in the ice",side:DoubleSide,transparent:true,depthWrite:false,
    uniforms:look,
    vertexShader:`
      varying vec2 p;void main(){p=uv;gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);}
    `,
    fragmentShader:`
      uniform float uTime;varying vec2 p;
      void main(){
        float edge=exp(-pow((p.x-.5)*5.6,2.)),along=smoothstep(0.,.071,p.y)*(1.-smoothstep(.93,1.,p.y));
        float flash=.73+.27*sin(p.y*31.-uTime*7.);
        gl_FragColor=vec4(1.,.65,.24,edge*along*flash*.30);
        #include <colorspace_fragment>
      }`,
  });
}
function shadow(){
  return new ShaderMaterial({
    name:"moving cloud shadow on the ice",side:DoubleSide,transparent:true,depthWrite:false,
    uniforms:{uShade:{value:0}},
    vertexShader:`varying vec2 p;void main(){p=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`
      uniform float uShade;varying vec2 p;
      void main(){
        float a=atan(p.x,p.y),d=length(p)+.038*cos(a*7.);
        float wide=1.-smoothstep(.49,.99,d),deep=1.-smoothstep(.56,.90,d);
        float mark=(1.-smoothstep(.011,.032,abs(d-.82)))*smoothstep(.35,.54,abs(cos(a*17.)));
        gl_FragColor=vec4(.105,.095,.28,wide*.40+deep*uShade*.27+mark*.21);
        #include <colorspace_fragment>
      }`,
  });
}

function createCloud(low:boolean){
  const f=new Forge(0,low),n=low?12:22,h=low?8:12;
  f.egg([0,-.12,0],[1.53,.59,1.00],ink("#e1d0e6"),n,h);
  f.egg([-1.10,.06,.12],[.83,.66,.84],ink("#eddae7"),n,h);
  f.egg([-.49,.43,-.11],[1.08,.91,.90],ink("#f8e3ef"),n,h);
  f.egg([.53,.48,.13],[.91,.83,.91],ink("#f4e9f0"),n,h);
  f.egg([1.21,.12,.14],[.75,.69,.73],ink("#eddbea"),n,h);
  f.egg([.24,-.16,.64],[1.11,.48,.63],ink("#e5d1e8"),n,h);
  f.egg([-.47,.28,.56],[.75,.49,.70],ink("#f9e5ed"),n,h);
  const puff=new Mesh(f.done(),candySurface()),shade=new Mesh(new PlaneGeometry(ICE_SHADOW_R*2.52,ICE_SHADOW_R*2.52).rotateX(-Math.PI*.5),shadow());
  shade.renderOrder=2;puff.name="marshmallow cloud";shade.name="cloud shadow before the ray goes dark";
  return {puff,shade,frame(p:NonNullable<Boss["parts"]>[number]|undefined,time:number){
    const open=!!p&&p.act!=="off";puff.visible=shade.visible=open;if(!p||!open)return;
    puff.position.set(p.pos[0],p.pos[1]+Math.sin(time*2.0)*.11,p.pos[2]);puff.rotation.y=.16*Math.sin(time*1.1);
    shade.position.set(p.pos[0],.018,p.pos[2]);shade.material.uniforms.uShade.value=p.act==="shade"?1:.29;
  },
  dispose(){for(const m of [puff,shade]){m.geometry.dispose();m.material.dispose();}}};
}

type Burst={at:V3;age:number;kind:string};
export function createSunlight(low:boolean){
  const root=new Group(),cloud=createCloud(low),n=low?8:14,thick=new CylinderGeometry(1,1,1,n,1,true);
  const core=new InstancedMesh(thick,new MeshBasicMaterial({color:"#fff3b6",toneMapped:false}),4);
  const shell=new InstancedMesh(thick,new MeshBasicMaterial({color:"#e29132",toneMapped:false,transparent:true,opacity:.58,depthWrite:false,side:DoubleSide}),4);
  const gleam=new InstancedMesh(new PlaneGeometry(1,1).rotateX(-Math.PI*.5),spill(),4);
  const pulse=new InstancedMesh(new OctahedronGeometry(1),new MeshBasicMaterial({color:"white",toneMapped:false}),46);
  const spark=new InstancedMesh(new OctahedronGeometry(1),new MeshBasicMaterial({color:"white",toneMapped:false}),low?40:62);
  const pieces=[core,shell,gleam,pulse,spark];
  for(const m of pieces){m.count=0;m.frustumCulled=false;root.add(m);}
  core.name="bright core of the reflected beam";shell.name="warm outline of the reflected beam";gleam.name="light on the glossy ice";
  pulse.name="traveling ray glints";spark.name="glints on optical contacts and melting";shell.renderOrder=3;gleam.renderOrder=2;
  root.add(cloud.puff,cloud.shade);root.name="sunlight, contacts and shadow";
  const m=new Matrix4(),rot=new Quaternion(),p=new Vector3(),d=new Vector3(),v=new Vector3(),s=new Vector3(),tint=new Color();
  const bursts:Burst[]=[];
  let last=-1;
  return {
    root,
    frame(dt:number,time:number,clock:number,b:Boss|null,events:GameEvent[]){
      const parts=b?.parts,all=parts?.slice(3,8).filter(p=>p.act==="beam");
      cloud.frame(parts?.[8],time);
      if(clock<last)bursts.length=0;last=clock;
      for(const e of events)if(e.type==="boss"&&["mirror","glint","drip","shadow","flip","full","chill"].includes(e.what)){
        bursts.push({at:[...e.pos],age:0,kind:e.what});
      }
      const n=all?.length??0;core.count=shell.count=gleam.count=Math.max(0,n-1);
      const blocked=!!b?.x.shade,hot=b?.act==="melt";
      let lastDist=0,q=0,c=0;
      if(all)for(let i=0;i+1<n;i++){
        const a=all[i].pos,end=all[i+1].pos;
        p.set(...a);v.set(...end);d.subVectors(v,p);
        const length=d.length();d.normalize();v.lerp(p,.5);
        rot.setFromUnitVectors(UP,d);
        const glow=hot?.090+.013*Math.sin(time*16):.076;
        core.setMatrixAt(i,m.compose(v,rot,s.set(glow,length,glow)));
        shell.setMatrixAt(i,m.compose(v,rot,s.set(.136,length,.136)));
        const yaw=Math.atan2(d.x,d.z);
        gleam.setMatrixAt(i,m.makeRotationY(yaw).scale(s.set(1.24,1,length)).setPosition(v.x,.023,v.z));
        for(let j=0;j<20&&q<46;j++){
          const along=(j*1.03+((time*8.1-lastDist)%1.03+1.03)%1.03);
          if(along>length)break;
          v.copy(p).addScaledVector(d,along);
          pulse.setMatrixAt(q,m.makeRotationY(yaw).scale(s.set(.10,.081,.19)).setPosition(v));
          pulse.setColorAt(q++,WHITE);
        }
        lastDist+=length;
        {
          const light=i===n-2&&blocked?.13:.25;
          spark.setMatrixAt(c,m.makeRotationY(time*2).scale(s.set(light,light*.68,light)).setPosition(...end));
          spark.setColorAt(c++,tint.copy(GOLD).multiplyScalar(.90+.20*Math.sin(time*7)));
        }
      }
      pulse.count=q;
      for(let i=bursts.length-1;i>=0;i--){
        const burst=bursts[i],life=burst.kind==="full"?1.22:.51,age=(burst.age+=dt)/life;
        if(age>=1){bursts.splice(i,1);continue;}
        const [x,y,z]=burst.at,tall=burst.kind==="shadow"?1.67:Math.max(y,.64);
        for(let j=0;j<(burst.kind==="full"?20:9)&&c<spark.instanceMatrix.count;j++){
          const a=j*2.399963,r=(j%7*.13+.39)*age,h=(j%5*.12+.32)*Math.sin(age*Math.PI);
          const size=(1-age)*(.073+.027*(j%5));
          m.makeRotationY(time+a).scale(s.set(size,size*1.6,size)).setPosition(x+Math.cos(a)*r,tall+h,z+Math.sin(a)*r);
          spark.setMatrixAt(c,m);spark.setColorAt(c++,j%3===0?APRICOT:WHITE);
        }
      }
      spark.count=c;
      for(const mesh of pieces){mesh.instanceMatrix.needsUpdate=true;if(mesh.instanceColor)mesh.instanceColor.needsUpdate=true;}
    },
    dispose(){
      for(const m of pieces){m.material.dispose();m.dispose();}
      thick.dispose();gleam.geometry.dispose();pulse.geometry.dispose();spark.geometry.dispose();cloud.dispose();root.clear();
    },
  };
}
