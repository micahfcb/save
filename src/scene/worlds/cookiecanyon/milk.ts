/** Milk foam follows the authoritative warning strip, then rolls across it. */
import { DoubleSide,Group,InstancedMesh,Matrix4,Mesh,MeshBasicMaterial,PlaneGeometry,ShaderMaterial,SphereGeometry,Vector3 } from "three";
import type { V3 } from "../../../contract.ts";
import { MILK,type CookieRig } from "../../../sim/twist.ts";
import { look,SHADE } from "../../kit.ts";

const LENGTH=14.6, WIDTH=3.65;
const clamp=(x:number)=>Math.min(1,Math.max(0,x));

export function createMilk(low:boolean){
  const root=new Group();
  const sheet=new Mesh(new PlaneGeometry(1,1,low?14:22,low?23:34),new ShaderMaterial({
    name:"moving cream-colored milk flood",side:DoubleSide,transparent:true,depthWrite:false,
    uniforms:{...look,uAge:{value:0},uWet:{value:0}},
    vertexShader:`
      uniform float uAge,uWet,uTime;
      varying vec3 vP;varying vec2 vUv;
      void main(){
        vUv=uv;
        float draw=clamp(uAge*2.58,0.,1.10);
        float front=exp(-pow((uv.y-draw)*16.,2.));
        float side=1.-pow(abs(uv.x*2.-1.),3.0);
        float wave=.5+.5*sin(uv.y*34.-uTime*18.+uv.x*7.0)*cos(uv.x*9.+uTime*5.);
        vec3 p=vec3(position.x*${WIDTH.toFixed(2)},.040+uWet*side*(.08+.075*wave+.51*front),uv.y*${LENGTH.toFixed(2)});
        vec4 w=modelMatrix*vec4(p,1.);vP=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;
      }`,
    fragmentShader:`
      #define SHADE_FRAGMENT
      ${SHADE}
      uniform float uAge,uWet;varying vec3 vP;varying vec2 vUv;
      void main(){
        float wave=sin(vUv.y*95.+sin(vUv.x*11.)*1.65-uTime*19.);
        float wobble=.04*sin(vUv.y*46.+uTime*10.)+.027*cos(vUv.y*61.-uTime*9.);
        float rim=abs(vUv.x*2.-1.)+wobble;
        float edge=1.-smoothstep(.87,1.,rim);
        float draw=min(1.10,uAge*2.58);
        float ahead=1.-smoothstep(draw-.045,draw+.037,vUv.y+.025*sin(vUv.x*16.));
        float crest=exp(-pow((vUv.y-draw)*21.,2.));
        float lace=exp(-pow((rim-.83)*13.,2.));
        float thin=pow(.5+.5*wave,7.);
        float fizz=sin(vUv.x*92.+vUv.y*186.)*cos(vUv.y*171.-vUv.x*95.);
        vec3 soft=mix(vec3(.58,.64,.65),vec3(.99,.928,.752),.61+.29*wave);
        vec3 c=mix(soft,vec3(1.03,.982,.844),clamp(lace*.52+crest*.82+thin*.46+fizz*.15,0.,1.));
        float alpha=uWet>0.5 ? edge*ahead*(.96-.61*smoothstep(.72,1.,uAge)) : lace*(.09+.24*pow(.5+.5*sin(uTime*14.+vUv.y*24.),5.));
        if(alpha<.01)discard;
        gl_FragColor=vec4(shadeFinish(c,vP),alpha);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  }));
  sheet.name="cookie canyon active milk lane";sheet.renderOrder=4;sheet.frustumCulled=false;
  const drops=new InstancedMesh(new SphereGeometry(1,low?7:10,low?5:7),new MeshBasicMaterial({color:"#fff4d8",transparent:true,opacity:.82}),low?23:38);
  drops.name="milk foam and droplets";drops.frustumCulled=false;
  root.add(sheet,drops);
  const at=new Matrix4(),scale=new Vector3();
  return {
    root,
    frame(data:CookieRig|undefined,time:number){
      const p=data?.parts[MILK];
      root.visible=!!p&&(p.act==="flow"||p.act==="warn");
      if(!p||!root.visible)return;
      const wet=p.act==="flow",age=clamp(p.t/Math.max(.01,p.dur));
      sheet.position.set(...p.pos);
      sheet.material.uniforms.uAge.value=age;
      sheet.material.uniforms.uWet.value=wet?1:0;
      drops.visible=wet;
      if(!wet)return;
      const view=clamp(age*2.58)*LENGTH;
      const n=drops.instanceMatrix.count;
      for(let i=0;i<n;i++){
        const k=i/n,loop=(k+age*1.7)%1,t=(1-loop),s=Math.sin(i*137.52),delta=(i%7)*.30;
        const h=Math.pow(Math.sin(Math.PI*loop),1.05)*(.25+(i%5)*.16)*(.35+.65*clamp(1.5-age*1.42));
        const a=(.045+(i%5)*.025)*(.43+.57*t);
        const pos:V3=[p.pos[0]+s*(.94+delta*.52),h+a*.8,p.pos[2]+Math.max(0,view-delta-3.4*loop)];
        at.makeRotationZ(Math.sin(time*8+i)*.44).scale(scale.set(a,a*(1.4+.45*t),a*.74)).setPosition(...pos);
        drops.setMatrixAt(i,at);
      }
      drops.instanceMatrix.needsUpdate=true;
    },
    dispose(){
      sheet.geometry.dispose();sheet.material.dispose();drops.geometry.dispose();drops.material.dispose();drops.dispose();root.clear();
    },
  };
}
