/** A pulse travels from the jelly's foot to its crown. Opaque fittings follow the same deformation. */
import { Color, LatheGeometry, ShaderMaterial, Vector2, Vector4 } from "three";
import type { V3 } from "../../../contract.ts";
import { look, SHADE } from "../../kit.ts";

export type Gel={squash:number;wave:number;phase:number;cap?:number};
export const STILL:Gel={squash:1,wave:0,phase:0};
export const GREEN="#76df54", LIGHT="#c8f49e", DARK="#40934d";

const clamp=(v:number)=>Math.max(0,Math.min(1,v));
export function gelPoint(p:readonly[number,number,number],g:Gel,height:number):V3 {
  const h=clamp(p[1]/height), stretch=1+(1-g.squash)*(.49-.25*h), phase=g.phase-h*4.8;
  const squeeze=g.wave*.052*Math.sin(phase)*h;
  const top=g.cap??g.squash, upright=g.squash+(top-g.squash)*h*h;
  return [
    p[0]*(stretch+squeeze)+g.wave*h*h*Math.sin(phase),
    p[1]*upright+g.wave*h*.17*Math.sin(phase-.67)*(g.cap===undefined?1:1-.74*h),
    p[2]*(stretch+squeeze)+g.wave*h*h*.39*Math.cos(phase),
  ];
}

export function mold(fine:boolean,height:number,radius:number,pad=false):LatheGeometry {
  const points=pad?[
    [0,.009],[.80,.009],[.932,.043],[.991,.10],[1.0,.24],[.967,.50],[.936,.75],[.87,.92],[.746,1],[.50,1.024],[0,1.026],
  ]:[
    [0,.003],[.80,.003],[.96,.024],[1,.067],[.987,.104],[.916,.135],
    [.965,.166],[.969,.207],[.908,.278],[.838,.305],[.768,.312],
    [.842,.35],[.93,.48],[.86,.64],[.762,.77],[.708,.803],
    [.764,.837],[.75,.871],[.664,.904],[.597,.922],[.543,.988],[.238,1.016],[0,1.020],
  ];
  const g=new LatheGeometry(points.map(([r,y])=>new Vector2(r*radius,y*height)),fine?78:36), p=g.getAttribute("position");
  for(let i=0;i<p.count;i++){
    const x=p.getX(i),y=p.getY(i),z=p.getZ(i),a=Math.atan2(z,x),h=y/height;
    const flutes=1+(.046+.014*Math.cos(h*PI2))*(1-h)*Math.cos(a*(pad?8:9))
      +.013*Math.sin(a*3+h*4)+.010*Math.sin(a*6-h*6);
    // A deeply fluted foot and a raised collar catch the light
    // during compression. Leave the face and landing disc undisturbed.
    const foot = pad ? 0 : 1 - clamp((h - .32) / .14);
    const scallop = .5 + .5 * Math.cos(10 * a);
    const r = flutes + foot * (.044 - .16 * scallop);
    p.setXYZ(i,x*r,y + foot * h * height * .084 * scallop,z*r);
  }
  g.computeVertexNormals();
  return g;
}
const PI2=Math.PI*2;

const vertex=/* glsl */ `
uniform vec4 uDeform;
uniform float uCrest;
varying vec3 vP,vW,vN;
vec3 jiggle(vec3 p) {
  float h=clamp(p.y/uDeform.w,0.,1.);
  float stretch=1.+(1.-uDeform.x)*(.49-.25*h), phase=uDeform.z-h*4.8;
  float squeeze=uDeform.y*.052*sin(phase)*h;
  float squash=uDeform.x+(uCrest<0.?0.:uCrest-uDeform.x)*h*h;
  return vec3(p.x*(stretch+squeeze)+uDeform.y*h*h*sin(phase),
    p.y*squash+uDeform.y*h*.17*sin(phase-.67)*(uCrest<0.?1.:1.-.74*h),
    p.z*(stretch+squeeze)+uDeform.y*h*h*.39*cos(phase));
}
void main(){
  vP=position;
  vec3 p=jiggle(position);
  mat3 d=mat3(jiggle(position+vec3(.004,0.,0.))-p,
    jiggle(position+vec3(0.,.004,0.))-p,jiggle(position+vec3(0.,0.,.004))-p);
  mat3 w=mat3(modelMatrix)*d;
  vN=mat3(cross(w[1],w[2]),cross(w[2],w[0]),cross(w[0],w[1]))*normal;
  vec4 wp=modelMatrix*vec4(p,1.);
  vW=wp.xyz;
  gl_Position=projectionMatrix*viewMatrix*wp;
}
`;
const fragment=/* glsl */ `
#define SHADE_FRAGMENT
${SHADE}
uniform vec4 uDeform;
uniform vec3 uGreen;
uniform float uOpacity,uPulse;
varying vec3 vP,vW,vN;
float panel(vec3 r,vec3 axis,vec2 span) {
  vec3 d=normalize(axis),tx=normalize(cross(vec3(0.,1.,0.),d)),ty=cross(d,tx);
  vec2 t=abs(vec2(dot(r,tx),dot(r,ty)));
  vec2 band=1.-smoothstep(span,span+vec2(.067),t);
  return band.x*band.y*smoothstep(.13,.44,dot(r,d));
}
void main(){
  vec3 n=normalize(vN),v=normalize(cameraPosition-vW),r=reflect(-v,n);
  float h=clamp(vP.y/uDeform.w,0.,1.);
  float opposite=clamp(dot(-v,uKey),0.,1.), edge=1.-max(dot(n,v),0.);
  float rim=pow(edge,2.3);
  float soft=panel(r,vec3(-.44,.65,.66),vec2(.54,.11));
  float litRim=panel(r,vec3(.34,.58,-.73),vec2(.34,.20));
  float key=pow(max(dot(r,uKey),0.),83.);
  vec3 light=shadeLight(vW,n);
  vec3 gel=mix(uGreen*.57,uGreen*1.57,smoothstep(.0,.87,h));
  if(uDeform.w > 3.){
    float flan = h - .016 * cos(10. * atan(vP.z,vP.x));
    vec3 peel = mix(vec3(.006,.143,.17),vec3(.027,.68,.32),smoothstep(.045,.32,flan));
    gel = mix(peel,gel,smoothstep(.27,.34,flan));
    float ripple = abs(flan - .163);
    gel = mix(gel,vec3(1.15,.84,.16),1. - smoothstep(.012,.023,ripple));
    gel = mix(gel,vec3(.91,1.27,.56),1. - smoothstep(.01,.032,abs(flan - .291)));
    gel = mix(gel,vec3(.018,.45,.22),smoothstep(.78,.82,h)*(1. - smoothstep(.86,.89,h)));
  }
  vec3 col=gel*(.52+.43*light)+vec3(.49,.93,.58)*(rim*(.62+.29*opposite));
  col+=vec3(.92,1.22,.99)*(soft*.72+litRim*.27)+key*uKeyColor*.85;
  col+=uPulse*vec3(.41,.72,.33)*(.21+.79*rim);
  float opacity=uOpacity*(.65+.14*rim+.12*soft+.061*(1.-h));
  gl_FragColor=shadeBlend(vec4(col*opacity,opacity),vW);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}
`;

export function gelMaterial(height:number,color=GREEN) {
  const uniforms={...look,uGreen:{value:new Color(color)},uDeform:{value:new Vector4(1,0,0,height)},uCrest:{value:-1},uOpacity:{value:1},uPulse:{value:0}};
  const material=new ShaderMaterial({name:"translucent jelly",uniforms,vertexShader:vertex,fragmentShader:fragment,
    transparent:true,depthWrite:false,premultipliedAlpha:true});
  return {
    material,
    shape(g:Gel,opacity=1,pulse=0){uniforms.uDeform.value.set(g.squash,g.wave,g.phase,height);uniforms.uCrest.value=g.cap??-1;uniforms.uOpacity.value=opacity;uniforms.uPulse.value=pulse;},
    color(value:string){uniforms.uGreen.value.set(value);},
  };
}
