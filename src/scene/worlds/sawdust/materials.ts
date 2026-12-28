import { DoubleSide,ShaderMaterial } from "three";
import { look,SHADE } from "../../kit.ts";
import type { Style } from "../racetrack/forge.ts";

export const oak=(c:string):Style=>({c,k:0});
export const paint=(c:string):Style=>({c,k:1});
export const metal=(c:string):Style=>({c,k:2});
export const inlay=(c:string):Style=>({c,k:3});

// Patches of afternoon light follow the oblique window frame across the room.
export const WINDOW=`
  float pane(vec3 p){
    vec2 a=vec2(p.x+p.z*.44-p.y*.84,p.z+p.y*.37);
    float wide=smoothstep(-18.,-6.,a.x)*(1.-smoothstep(7.,17.,a.x));
    float glass=smoothstep(.05,.18,abs(fract((a.x+1.5)/5.5)-.5));
    float cross=smoothstep(.018,.10,abs(fract((a.y+3.3)/8.9)-.5));
    return wide*glass*cross;
  }
  float grain(vec2 p){
    return sin(p.x*21.3+sin(p.y*.85)*1.84+sin(p.y*.23)*2.8)*.045
         + sin(p.x*51.7+cos(p.y*.57)*1.1)*.028
         + sin(p.x*7.2+p.y*.14+cos(p.y*.37))* .071;
  }
`;

export function woodShopMaterial(see=false){
  return new ShaderMaterial({
    name:"oak, workshop paint and brass",vertexColors:true,side:DoubleSide,uniforms:look,defines:see?{FADE:1}:{},
    vertexShader:`
      attribute vec4 aStuff;
      varying vec3 vP,vN,vLocal,vC;varying vec2 vUV;varying vec4 vStyle;
      void main(){
        vec4 w=modelMatrix*vec4(position,1.);
        vP=w.xyz;vN=normalize(mat3(modelMatrix)*normal);vLocal=position;vC=color;vUV=uv;vStyle=aStuff;
        gl_Position=projectionMatrix*viewMatrix*w;
      }`,
    fragmentShader:`
      #define SHADE_FRAGMENT
      ${SHADE}
      ${WINDOW}
      varying vec3 vP,vN,vLocal,vC;varying vec2 vUV;varying vec4 vStyle;
      void main(){
        #ifdef FADE
          if(vP.y>1.6 && vStyle.x<2.9)shadeSee(vP);
        #endif
        vec3 n=normalize(vN);if(!gl_FrontFacing)n=-n;
        vec3 eye=normalize(cameraPosition-vP);
        float key=max(dot(n,normalize(uKey+eye)),0.);
        float wood=grain(vec2(vLocal.x+vLocal.y*.41,vLocal.z-vLocal.y*.23));
        vec3 c=vC*(.78+.20*pane(vP)+shadeLight(vP,n)*.49);
        if(vStyle.x<.5)c*=.98+wood*1.57;
        else if(vStyle.x<1.5)c*=1.02+wood*.56;
        else if(vStyle.x<2.5)c+=pow(key,17.)*vec3(.42,.31,.16)+vC*.09;
        else c+=vC*.29;
        gl_FragColor=vec4(shadeFinish(c*vStyle.y,vP),1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  });
}
