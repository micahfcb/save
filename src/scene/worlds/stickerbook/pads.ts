/** Scalloped trial stickers that fold shut after they catch a crook. */
import { Color,DoubleSide,Group,Mesh,PlaneGeometry,ShaderMaterial } from "three";
import type { Boss } from "../../../contract.ts";
import { look } from "../../kit.ts";
import { Forge,spot } from "../racetrack/forge.ts";
import { badge } from "./decor.ts";
import { ink,stock } from "./paper.ts";

const COLORS=["#9850c5","#dc648a","#388f95","#516dc2","#d17f51"];
const FADED=new Color("#88788d");
const STEPS=5;
const minmax=(k:number)=>Math.max(0,Math.min(1,k));

function plate(){
  return new ShaderMaterial({
    name:"trap sticker foil and burst",side:DoubleSide,transparent:true,depthWrite:false,
    uniforms:{...look,uAct:{value:0},uAge:{value:0},uPaint:{value:new Color()},uIndex:{value:0}},
    vertexShader:`
      varying vec2 p;varying vec3 w;
      void main(){p=position.xz;vec4 q=modelMatrix*vec4(position,1.);w=q.xyz;gl_Position=projectionMatrix*viewMatrix*q;}
    `,
    fragmentShader:`
      uniform vec3 uPaint;
      uniform float uAct,uAge,uTime,uIndex;
      varying vec3 w;
      varying vec2 p;
      float aa(float q){return max(.016,fwidth(q));}
      float stroke(float x,float r,float s){return 1.-smoothstep(s,s+aa(x),abs(x-r));}
      void main(){
        float r=length(p),a=atan(p.x,p.y);
        float lip=1.235+.101*cos(a*9.+uIndex*.06);
        float body=1.-smoothstep(lip-.016,lip+aa(r),r);
        float rim=stroke(r,lip-.037,.031)*body;
        float center=stroke(r,.89,.017)*(.56+.35*cos(a*18.+uTime*2.));
        vec3 eye=normalize(cameraPosition-w);
        float q=dot(eye,vec3(.68,.18,.36))*3.4+p.x*3.1+p.y*1.35+uTime*.75;
        vec3 rainbow=.53+.45*cos(q+vec3(0.,2.1,4.2));
        float powder=pow(.5+.5*cos(p.x*75.+p.y*46.)*cos(p.y*94.-p.x*25.),19.);
        vec3 c=mix(uPaint,rainbow*.71+uPaint*.26,(.31+powder*.26)*(1.-uAct*.85));
        float points=5.+mod(uIndex,2.);
        float star=.31+.17*cos(a*points);
        float icon=1.-smoothstep(star-.018,star+aa(r),r);
        c=mix(c,vec3(1.,.93,.72),rim*.95+center*.39+icon*.91);
        c=mix(c,vec3(.51,.42,.48),uAct*.60);
        float k=clamp(uAge*.94,0.,1.);
        float shut=uAct*(1.-k);
        float spark=stroke(r,1.11+k*.95,.032)*(1.-smoothstep(.10,.55,abs(cos(a*11.+uAge*4.))))*shut;
        float shine=stroke(r,1.40+.028*cos(a*20.+uTime*1.2),.017)*(.44+.24*sin(uTime*4.))*(1.-uAct);
        float alpha=max(body,max(shine,spark));
        if(alpha<.015)discard;
        c=mix(c,vec3(1.,.81,.45),clamp((shine+spark)*1.14,0.,1.));
        gl_FragColor=vec4(c,alpha);
        #include <colorspace_fragment>
      }`,
  });
}

export function createPads(low:boolean){
  const root=new Group(),quad=new PlaneGeometry(4.7,4.7).rotateX(-Math.PI*.5),f=new Forge(0,low);
  const flap=f.place(spot(.05,0,0)).press([[-.56,.08],[-.40,-.04],[.16,-.10],[.59,-.12],[.62,.09],[.31,.31],[-.06,.34],[-.38,.22]],.017,ink("#fff2db",1),ink("#c596ba"),true)
    .place(spot(.20,.135,.021,0,[.44,.44,1])).press(badge(4,.33,.55),.006,ink("#f5cc8a",1)).done();
  const pads=Array.from({length:STEPS},()=>{
    const mesh=new Mesh(quad,plate()),tip=new Mesh(flap,stock()),group=new Group();
    mesh.renderOrder=1;tip.position.set(.45,.049,.56);group.add(mesh,tip);root.add(group);
    return {mesh,tip,group};
  });
  const paint=COLORS.map(c=>new Color(c));
  root.name="glossy floor sticker traps";
  return {
    root,
    frame(parts:Boss["parts"]|undefined,time:number){
      for(const [i,{mesh,tip,group}] of pads.entries()){
        const p=parts?.[i];group.visible=p?.id==="pad";
        if(!p||!group.visible)continue;
        const n=Math.abs(Math.round(p.pos[0]*5.7+p.pos[2]*5.3))%COLORS.length;
        group.position.set(p.pos[0],.018,p.pos[2]);group.rotation.y=p.heading;
        const used=p.act==="used",close=used?minmax(p.t/.34):0, bounce=used?Math.sin(Math.PI*close)*.40:Math.sin(time*3.8+i)*.046;
        mesh.material.uniforms.uAct.value=Number(used);mesh.material.uniforms.uAge.value=used?p.t:0;
        mesh.material.uniforms.uPaint.value.copy(used?FADED:paint[n]);mesh.material.uniforms.uIndex.value=n;
        tip.rotation.set(-1.06-.48*close+bounce,.21,-.13);
        tip.position.y=.058+.043*Math.sin(Math.PI*close);
        tip.scale.x=1-close*.16;tip.scale.y=1-close*.17;
      }
    },
    dispose(){for(const {mesh,tip} of pads){mesh.material.dispose();tip.material.dispose();}quad.dispose();flap.dispose();root.clear();},
  };
}
