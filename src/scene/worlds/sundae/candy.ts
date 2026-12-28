/** Wafer fences, striped candy and scoops of snow at the edge of the ice. */
import { Mesh,ShaderMaterial } from "three";
import type { Solid,V3,WorldSpec } from "../../../contract.ts";
import { SHADE,look } from "../../kit.ts";
import { Forge,spot } from "../racetrack/forge.ts";

export const ink=(c:string,k=0)=>({c,k});
export const ring=(n:number,fn:(a:number)=>V3)=>Array.from({length:n},(_,i)=>fn(i*Math.PI*2/n));

export function candySurface(light=0){
  return new ShaderMaterial({
    name:"candy glaze and biscuit print",vertexColors:true,uniforms:{...look,uGleam:{value:light}},
    vertexShader:`
      attribute vec4 aStuff;varying vec3 vC,vW,vN,vP;varying vec4 vCandy;varying vec2 vTex;
      void main(){vC=color;vP=position;vTex=uv;vCandy=aStuff;vec4 p=modelMatrix*vec4(position,1.);
        vW=p.xyz;vN=normalize(mat3(modelMatrix)*normal);
        gl_Position=projectionMatrix*viewMatrix*p;
      }`,
    fragmentShader:`
      #define SHADE_FRAGMENT
      ${SHADE}
      varying vec3 vC,vW,vN,vP;varying vec4 vCandy;varying vec2 vTex;uniform float uGleam;
      float grain(vec3 p){p=fract(p*.1031);p+=dot(p,p.yzx+33.33);return fract((p.x+p.y)*p.z);}
      void main(){
        vec3 n=normalize(vN),eye=normalize(cameraPosition-vW),halfway=normalize(uKey+eye);
        vec3 base=vC,lit=shadeLight(vW,n);
        float fresnel=pow(1.-max(0.,dot(eye,n)),2.);
        float shine=pow(max(dot(halfway,n),0.),28.);
        float noise=grain(floor(vP*92.))-.5;
        if(vCandy.x>.5&&vCandy.x<1.5){
          vec2 q=mat2(.707,.707,-.707,.707)*vTex*2.37;
          vec2 m=abs(fract(q)-.5);
          float biscuit=smoothstep(.34,.41,max(m.x,m.y))*(1.-smoothstep(.04,.18,length(fwidth(vW))));
          base=base*(.77+.28*biscuit+noise*.11)+vec3(.15,.062,.028)*biscuit;
          shine*=.21;
        }
        if(vCandy.x>1.5&&vCandy.x<2.5){
          float stripe=sin(vTex.x*7.8-vP.y*7.4);
          base=mix(base,vec3(.98,.82,.74),.74*smoothstep(.35,.47,stripe));
        }
        vec3 c=base*(.35+lit*.70)*vCandy.y+vec3(.31,.27,.38)*shine+vec3(.075,.053,.11)*fresnel;
        if(vCandy.x>2.5)c=mix(c,base,.46)+base*uGleam;
        gl_FragColor=vec4(shadeFinish(c,vW),1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  });
}
const WAFFLE="#c89157",CRUST="#9d6148",CREAM="#fff0d0",PINK="#db849f",MINT="#85c7bf";

function sweets(f:Forge,s:Solid,i:number,low:boolean){
  const n=low?15:28;
  if(s.shape.kind==="round"){
    const r=s.shape.r,h=s.h;
    f.lathe([[.02,.012],[r*.81,.028],[r*.96,.13],[r,h*.27],[r*.96,h*.71],[r*.91,h*.86],[r*.75,h*.96],[.02,h]],n,j=>ink(j<2?WAFFLE:j<5?(i%2?PINK:MINT):CREAM,j<2?1:j<5?2:0));
    f.tube(ring(n,a=>[r*.969*Math.cos(a),h*.595,r*.969*Math.sin(a)]),.07,5,ink(i%2?"#ba587e":"#528e9f"),true);
    f.egg([0,h*.98,0],[r*.39,.098,r*.36],ink(i%2?"#e393ab":"#89abaa"),low?11:18,low?5:8);
    return;
  }
  const {w,d}=s.shape,h=s.h;
  f.brick([0,h*.46,0],[w*.98,h*.89,d],.14,ink(WAFFLE,1),ink(CRUST));
  f.brick([0,h*.085,d*.12],[w*1.02,.19,d*.97],.075,ink(CRUST));
  f.brick([0,h*.47,0],[w*1.024,.19,d*1.043],.056,ink(PINK));
  f.brick([0,h*.86,0],[w*1.033,.193,d*1.046],.067,ink(CREAM));
  f.egg([0,h*.95,0],[w*.52,.23,d*.60],ink(i%2?"#e8a6bb":"#b0ddd3"),n,low?5:8,.50,.73);
  for(const side of [-1,1]){
    f.tube([[side*w*.44,.39,d*.536],[side*w*.44,h*.44,d*.553],[side*w*.43,h*.76,d*.539]],.042,5,ink(CRUST));
  }
  if(s.look==="block")f.egg([.29,h*.99,.03],[.33,.31,.33],ink("#cd4978"),low?10:18,low?7:11);
}

export function createCandy(spec:WorldSpec,low:boolean){
  const near=new Forge(.15,low),far=new Forge(.22,low);
  for(const [i,s] of spec.solids.entries()){near.place(spot(...s.pos,-s.turn));sweets(near,s,i,low);}
  for(let i=0;i<19;i++){
    const a=(i-9)*.155,r=28+(i%3)*2.5;
    const x=Math.sin(a)*r,z=-Math.cos(a)*r,h=2.7+(.7+i%4)*.93,w=1.7+(i%5)*.51;
    far.place(spot(x,-.13,z,a,1,0,(i%3-1)*.11));
    far.egg([0,h*.37,0],[w,h*.63,w*.85],ink(i%3===0?"#dca8c6":i%3===1?"#b4cde1":"#dbc6df"),low?9:16,low?6:10,.82,.82);
    far.egg([.16,h*.69,.03],[w*.74,h*.35,w*.66],ink(i%2?"#f2d5dc":"#ecdaed"),low?9:16,low?6:10);
    if(i%4===1){
      far.egg([.25,h*.99,.12],[.43,.42,.43],ink("#d5719a"),low?8:13,low?5:8);
      far.tube([[.31,h*1.02,.11],[.47,h*1.17,.12],[.58,h*1.18,.10]],.045,5,ink(CRUST));
    }
  }
  for(const side of [-1,1]){
    for(let i=0;i<4;i++){
      const a=.51+i*.07;
      far.place(spot(side*(14.9+i*.83),-.09,10.2+i*1.56,side*a,1,0,side*(i%2?.27:-.14)));
      far.lathe([[.011,.03],[.19,.07],[.31,.44],[.46,1.08],[.64,1.78],[.01,1.81]],low?9:16,ink(WAFFLE,1));
      far.egg([0,1.8,0],[.66,.54,.64],ink(i%2?"#eab0c2":"#b8ddd4"),low?9:16,low?6:10);
    }
  }
  const props=new Mesh(near.done(),candySurface()),banks=new Mesh(far.done(),candySurface());
  props.name="wafer slabs and striped candy";banks.name="ice cream hills and cones";
  return {props,banks,dispose(){for(const m of [props,banks]){m.geometry.dispose();m.material.dispose();}}};
}
