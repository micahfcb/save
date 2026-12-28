/** Landmarks and persistent bearings. Lines go past the plots and leave the crossing unmarked. */
import { Color,DoubleSide,Group,Mesh,PlaneGeometry,ShaderMaterial,type BufferGeometry,type Vector3 } from "three";
import type { Boss,V3 } from "../../../contract.ts";
import { PALM } from "../../../sim/treasure.ts";
import { look } from "../../kit.ts";
import { Forge,spot } from "../racetrack/forge.ts";
import { palm,rock,tint } from "./scenery.ts";
import { LINE_COLORS } from "./symbols.ts";
import { coveMaterial } from "./surfaces.ts";
type Parts=NonNullable<Boss["parts"]>;

function conch(f:Forge,low:boolean){
  f.egg([0,.11,-.04],[.91,.165,.68],tint("#d8af97",1),low?11:19,8,.64);
  f.egg([0,.60,0],[.69,.56,.39],tint("#e0a6ae",1),low?16:25,low?9:14,.85);
  f.egg([0,.642,.281],[.66,.51,.21],tint("#edb9ba",1),low?13:22,low?9:13,.84);
  const center:V3=[0,.23,.43];
  for(let i=0;i<7;i++){
    const a=(i/6-.5)*2.27, dx=Math.sin(a),dy=Math.cos(a);
    f.tube([center,[dx*.37,.23+dy*.56,.475],[dx*.63,.29+dy*.76,.34],[dx*.68,.33+dy*.76,.228]],.036,low?6:8,tint(i%2?"#f5cebe":"#d88faf",1));
  }
  f.egg([0,.273,.42],[.19,.128,.132],tint("#f7d5b4",1),low?9:15,7);
  for(const s of [-1,1])f.egg([s*.53,.14,.37],[.22,.104,.18],tint("#e8bfa5",1),10,6);
}

function model(i:number,low:boolean){
  const f=new Forge(.19,low);
  if(i===0){
    f.egg([-.15,.09,0],[.86,.138,.62],tint("#c4b879",1),low?11:18,7,.68);
    palm(f,0,.055,0,1.0,-.12,low);
  }
  if(i===1){
    rock(f,0,.0,0,1.83,1.46,1.37,2.62,.11,low,true);
    rock(f,.55,.05,.16,.72,.62,.57,3.33,-.03,low,true);
    f.place();
    f.tube([[-.51,.62,.55],[-.28,.93,.53],[-.01,1.07,.35],[.39,1.14,.23]],.037,6,tint("#bcb2cb",1));
  }
  if(i===2)conch(f,low);
  return f.done();
}

function line(index:number){
  const geo=new PlaneGeometry(1,1).rotateX(-Math.PI*.5).translate(0,0,.5);
  const mesh=new Mesh(geo,new ShaderMaterial({
    name:"clue bearing across the sand",side:DoubleSide,transparent:true,depthWrite:false,
    uniforms:{...look,uLength:{value:1},uInk:{value:new Color(LINE_COLORS[index])},uType:{value:index},uSeen:{value:0}},
    vertexShader:"varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
    fragmentShader:`
      varying vec2 vUv;
      uniform float uLength,uType,uSeen;uniform vec3 uInk;
      void main(){
        float along=(1.-vUv.y)*uLength;
        float x=abs(vUv.x-.5);
        float width=uType>1.5?.16:.19;
        float a=1.-smoothstep(width,width+.13,x);
        float tick=fract(along*(uType<.5?1.03:uType<1.5?1.38:.82));
        float dashed=uType<.5?smoothstep(.20,.28,tick):uType<1.5?smoothstep(.55,.64,tick):smoothstep(.31,.40,tick);
        float rim=smoothstep(width-.10,width-.016,x);
        vec3 c=mix(uInk,vec3(.87,.76,.46),rim*.37);
        float dim=smoothstep(.58,1.26,along)*(1.-smoothstep(uLength-1.25,uLength,along));
        gl_FragColor=vec4(c,a*dashed*dim*uSeen*.92);
        #include <colorspace_fragment>
      }`,
  }));
  mesh.name=`bearing ${index+1} from a visited landmark`;
  mesh.renderOrder=2;mesh.frustumCulled=false;
  return mesh;
}

function bound(x:number,z:number,dx:number,dz:number){
  const side=(at:number,d:number)=>d>.001?(11.20-at)/d:d<-.001?(-11.20-at)/d:90;
  return Math.max(.1,Math.min(side(x,dx),side(z,dz)));
}

export function createClues(low:boolean,seals:BufferGeometry[]){
  const root=new Group(),mat=coveMaterial(false);
  root.name="palm, sliding rock, conch and their sightlines";
  const objects=seals.map((geometry,i)=>{
    const figure=new Mesh(model(i,low),mat),sign=new Mesh(geometry,mat),ray=line(i);
    figure.name=["bearing palm","sliding bearing rock","large bearing conch"][i];
    sign.name="matching landmark seal";
    root.add(ray,figure,sign);
    return {figure,sign,ray};
  });
  return {
    root,
    frame(parts:Parts|undefined,x:Record<string,number>|undefined,time:number,eye:Vector3){
      root.visible=!!parts;
      if(!parts)return;
      for(const [i,{figure,sign,ray}] of objects.entries()){
        const p=parts[PALM+i],seen=Boolean((x?.clues??0)&(1<<i)),slide=p.act==="slide";
        const [a,y,z]=p.pos, dx=Math.sin(p.heading),dz=-Math.cos(p.heading);
        figure.position.set(a,y,z);
        figure.rotation.y=i===0?-.18:i===1?.1+.16*Math.sin(p.t*5)*Number(slide):.16;
        sign.position.set(a,y+(i===2?.95:i===1?1.32:1.60)+.046*Math.sin(time*3.6+i)-.04*Number(slide),z+(i===2?.56:.63));
        sign.lookAt(eye.x,sign.position.y+.15,eye.z);
        sign.scale.setScalar(seen?.69:.56);
        ray.visible=seen&&!slide;
        if(ray.visible){
          const length=bound(a,z,dx,dz);
          ray.position.set(a,.034,z);
          ray.scale.set(.51,1,length);
          ray.rotation.y=Math.atan2(dx,dz);
          ray.material.uniforms.uLength.value=length;
          ray.material.uniforms.uSeen.value=.90+.07*Math.sin(time*1.7+i);
        }
      }
    },
    dispose(){
      for(const x of objects){
        x.figure.geometry.dispose();x.ray.geometry.dispose();x.ray.material.dispose();
      }
      mat.dispose();root.clear();
    },
  };
}
