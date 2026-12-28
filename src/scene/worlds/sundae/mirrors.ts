/** Three brass-framed mirrors rotate about the real contact point of the ray. */
import { DoubleSide,Group,Mesh,PlaneGeometry,ShaderMaterial } from "three";
import type { Boss,V3 } from "../../../contract.ts";
import { mirrorNormal } from "../../../sim/sunbeam.ts";
import { SUN_BEAM,SUN_MIRRORS } from "../../../worlds/sundae.ts";
import { look,SHADE } from "../../kit.ts";
import { Forge,spot } from "../racetrack/forge.ts";
import { candySurface,ink,ring } from "./candy.ts";

const BRASS="#da9950",BUTTER="#ffe89d",TURQ="#77bcc7",PINK="#d898ae";
const styles=["#6a85b3","#8c71a1","#b16896"];
const turn=(v:number)=>v-Math.PI*2*Math.round(v/(Math.PI*2));

function polished(){
  return new ShaderMaterial({
    name:"silver mirror with a warm hit on the glass",side:DoubleSide,uniforms:{...look,uHit:{value:0},uFlash:{value:0}},
    vertexShader:`
      varying vec2 vTex;varying vec3 vW,vN;
      void main(){vTex=uv;vN=normalize(mat3(modelMatrix)*normal);vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}
    `,
    fragmentShader:`
      #define SHADE_FRAGMENT
      ${SHADE}
      uniform float uHit,uFlash;varying vec2 vTex;varying vec3 vW,vN;
      void main(){
        vec2 p=vTex*2.-1.;if(length(max(abs(p)-vec2(.88,.83),0.))>.21)discard;
        vec3 n=gl_FrontFacing?normalize(vN):-normalize(vN),r=reflect(normalize(vW-cameraPosition),n);
        vec3 c=mix(vec3(.18,.35,.56),vec3(.73,.92,1.0),smoothstep(-.37,.61,r.y));
        float light=pow(.5+.5*cos(p.x*4.1-p.y*3.3+dot(r,vec3(.62,2.8,.85))),9.);
        float edge=smoothstep(.68,1.,max(abs(p.x),abs(p.y)));
        c+=vec3(.35,.42,.52)*light+edge*vec3(.10,.12,.14);
        float spot=exp(-17.*dot(p,p)),warm=uHit*(.28+.63*spot)+uFlash*.24;
        c=mix(c,vec3(1.14,.77,.40),warm)+vec3(.56,.34,.08)*spot*uHit;
        gl_FragColor=vec4(shadeFinish(c,vW),1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  });
}

function stand(f:Forge,i:number,low:boolean){
  const n=low?14:23,c=styles[i];
  f.lathe([[.03,.019],[.90,.019],[.96,.07],[.95,.145],[.78,.221],[.51,.265],[.35,.305],[.22,.47],[.23,1.19],[.30,1.23],[.32,1.31]],n,j=>ink(j===2?BUTTER:j===4?BRASS:j===6?TURQ:c,j===2?3:0));
  f.tube(ring(n,a=>[.78*Math.cos(a),.224,.78*Math.sin(a)]),.038,5,ink(BUTTER),true);
  for(let k=0;k<3;k++){
    const a=k*Math.PI*2/3+Math.PI*.5;
    f.egg([.644*Math.cos(a),.263,.644*Math.sin(a)],[.102,.055,.103],ink(k===1?BRASS:PINK),low?6:9,5);
  }
}

function surround(f:Forge,low:boolean){
  const n=low?16:30;
  const shape=ring(n,a=>{const x=Math.cos(a),y=Math.sin(a);return [Math.sign(x)*Math.abs(x)**.55*.821,Math.sign(y)*Math.abs(y)**.55*.731,0];});
  f.tube(shape,.095,low?6:8,ink(BRASS),true);
  f.tube(shape.map(([x,y]):V3=>[x*.966,y*.956,.066]),.041,low?6:8,ink(BUTTER,3),true);
  f.tube(shape.map(([x,y]):V3=>[x*.966,y*.956,-.066]),.041,low?6:8,ink(BUTTER,3),true);
  f.egg([-.857,0,0],[.126,.141,.145],ink(TURQ),low?8:14,low?5:8);
  f.egg([.857,0,0],[.126,.141,.145],ink(TURQ),low?8:14,low?5:8);
  f.egg([0,.762,0],[.161,.164,.124],ink(BRASS),low?8:14,low?5:8);
}

function emitter(low:boolean){
  const g=new Forge(.12,low),pulse=new Forge(0,low),n=low?15:24;
  g.lathe([[.02,.019],[.80,.026],[.86,.10],[.79,.24],[.58,.36],[.34,.42],[.25,.62],[.25,1.55],[.33,1.64]],n,j=>ink(j<3?styles[0]:j%2?BRASS:PINK));
  g.egg([0,1.65,0],[.47,.53,.53],ink(BRASS),n,low?7:12);
  g.place(spot(-.19,1.65,0,Math.PI*.5));
  const around=ring(n,a=>[.60*Math.cos(a),.60*Math.sin(a),0]);
  g.tube(around,.075,low?6:9,ink(BUTTER,3),true);
  const sun=ring(24,a=>{
    const teeth=.62+.22*Math.cos(a*12);
    return [teeth*Math.cos(a),teeth*Math.sin(a),.04];
  });
  g.press(sun.map(([x,y])=>[x,y]),.05,ink("#f6bd44",3),ink("#dc8f37"),true);
  pulse.egg([0,0,0],[.34,.482,.482],ink("#ffe398",3),n,low?8:13);
  const shell=new Mesh(g.done(),candySurface(.05)),lamp=new Mesh(pulse.done(),candySurface(.30));
  shell.position.set(SUN_BEAM[0]-.11,0,SUN_BEAM[2]);
  lamp.position.set(SUN_BEAM[0]-.30,SUN_BEAM[1],SUN_BEAM[2]);
  shell.name="waffle sunlight lantern";lamp.name="sun lens feeding the puzzle";
  return {shell,lamp};
}

export function createMirrors(low:boolean){
  const root=new Group(),base=new Forge(.10,low),frame=new Forge(0,low);
  surround(frame,low);
  for(const [i,at] of SUN_MIRRORS.entries()){
    base.place(spot(at[0],0,at[2]));stand(base,i,low);
  }
  const support=new Mesh(base.done(),candySurface()),shared=frame.done(),glass=new PlaneGeometry(1.59,1.40);
  const frameMat=candySurface(.10),sun=emitter(low);
  root.add(support,sun.shell,sun.lamp);support.name="three cloudy candy hinges";
  const faces=SUN_MIRRORS.map((at,i)=>{
    const rotor=new Group(),rim=new Mesh(shared,frameMat),plate=new Mesh(glass,polished());
    rotor.add(rim,plate);rotor.position.set(...at);rotor.name=`rotating mirror ${i+1}`;root.add(rotor);
    return {rotor,plate,aim:0,flash:0,open:false};
  });
  return {
    root,
    frame(dt:number,b:Boss|null,time:number){
      const parts=b?.parts,points=parts?.slice(3,8).filter(p=>p.act==="beam");
      sun.lamp.material.uniforms.uGleam.value=(points?.length??0)>1?.73+.14*Math.sin(time*6.0):.14;
      for(const [i,m] of faces.entries()){
        const p=parts?.[i],angle=p?.heading??mirrorNormal(i,1),aim=Math.PI-angle;
        if(!m.open)m.rotor.rotation.y=aim;
        else m.rotor.rotation.y+=turn(aim-m.rotor.rotation.y)*(1-Math.exp(-dt*17));
        if(m.open&&Math.abs(turn(aim-m.aim))>.035)m.flash=1;
        m.aim=aim;m.open=true;m.flash*=Math.exp(-dt*3.9);
        const hit=points?.some(q=>Math.hypot(q.pos[0]-SUN_MIRRORS[i][0],q.pos[2]-SUN_MIRRORS[i][2])<.76);
        m.plate.material.uniforms.uHit.value=hit?.70+.11*Math.sin(time*5):p?.act==="off"?.087:.17;
        m.plate.material.uniforms.uFlash.value=m.flash;
      }
    },
    dispose(){
      for(const m of [support,sun.shell,sun.lamp]){m.geometry.dispose();m.material.dispose();}
      shared.dispose();glass.dispose();frameMat.dispose();for(const m of faces)m.plate.material.dispose();root.clear();
    },
  };
}
