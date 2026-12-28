/** Late evening. The window casts a long pool of light across the quilt. */
import { BackSide, CircleGeometry, Mesh, ShaderMaterial, SphereGeometry } from "three";
import { look, SHADE } from "../../kit.ts";

const vertexShader=`
  varying vec3 point;
  void main(){
    point=(modelMatrix*vec4(position,1.)).xyz;
    gl_Position=projectionMatrix*viewMatrix*vec4(point,1.);
  }`;
const head=`
  #define SHADE_FRAGMENT
  ${SHADE}
  varying vec3 point;
  uniform float bedtime,seconds;
  float randomCell(vec2 p){return fract(52.982*fract(dot(p,vec2(.06711,.00583))));}
`;

export function moonlight(){
  const bedtime={value:0},seconds={value:0},uniforms={...look,bedtime,seconds};
  const floor=new Mesh(new CircleGeometry(48,112).rotateX(-Math.PI/2),new ShaderMaterial({
    name:"Sateen and piping",uniforms,vertexShader,
    fragmentShader:head+`
    void main(){
      vec2 p=point.xz;
      float r=length(p);
      vec2 uv=mat2(.7071,-.7071,.7071,.7071)*p*.29;
      vec2 seam=abs(fract(uv)-.5);
      float edge=.5-max(seam.x,seam.y);
      float check=mod(floor(uv.x)+floor(uv.y),2.);
      vec3 rgb=mix(vec3(.205,.19,.42),vec3(.225,.24,.49),check);
      rgb*=.88+.12*smoothstep(0.,.11,edge);
      float piping=(1.-smoothstep(.004,.014,abs(edge-.021)))*step(.45,fract((uv.x+uv.y)*11.));
      rgb+=vec3(.071,.058,.084)*piping;
      vec2 beam=mat2(.9,.436,-.436,.9)*(p+vec2(3.,7.));
      float windowLight=(1.-smoothstep(6.9,8.0,abs(beam.x)))*(1.-smoothstep(13.,14.4,abs(beam.y)));
      windowLight*=smoothstep(.13,.52,abs(beam.x))*smoothstep(.25,.75,abs(beam.y));
      rgb+=vec3(.072,.122,.222)*windowLight;
      rgb+=vec3(.27,.108,.04)*(1.-bedtime)*exp(-.023*dot(p-vec2(6.,0.),p-vec2(6.,0.)));
      rgb=mix(rgb,vec3(.124,.089,.222),smoothstep(21.55,22.25,r));
      rgb=mix(rgb,vec3(.83,.56,.4),1.-smoothstep(.05,.12,abs(r-21.76)));
      gl_FragColor=vec4(shadeFinish(rgb*shadeLight(point,vec3(0.,1.,0.)),point),1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`,
  }));
  floor.position.y=-.058;
  const sky=new Mesh(new SphereGeometry(96,32,18),new ShaderMaterial({
    name:"Midnight windows",side:BackSide,depthWrite:false,uniforms,vertexShader,
    fragmentShader:head+`
    void main(){
      vec3 v=normalize(point-cameraPosition);
      float az=atan(v.x,-v.z);
      vec2 uv=vec2(az*1.27324,v.y);
      vec2 pane=vec2(abs(fract(uv.x)-.5),uv.y);
      float night=smoothstep(.0,.66,uv.y);
      vec3 rgb=mix(vec3(.19,.22,.51),vec3(.016,.013,.096),night);
      vec2 st=uv*vec2(13.,18.);
      float h=randomCell(floor(st));
      vec2 q=fract(st)-vec2(.22+.56*h,.48+.16*sin(h*49.));
      float star=1.-smoothstep(.03,.111,length(q));
      rgb+=vec3(1.,.89,.6)*step(.77,h)*star*(.81+.19*sin(seconds*1.56+53.*h));
      vec2 m=vec2(az-.519,(v.y-.36)*1.12);
      rgb+=vec3(.37,.32,.16)*exp(-10.*length(m));
      float moon=(1.-smoothstep(.124,.129,length(m)))*smoothstep(.107,.113,length(m-vec2(.063,.043)));
      rgb=mix(rgb,vec3(1.,.84,.47),moon);
      float bar=max(1.-smoothstep(.012,.015,pane.x),1.-smoothstep(.009,.012,abs(pane.y-.29)));
      float wall=max(smoothstep(.422,.43,pane.x),1.-smoothstep(-.012,.004,pane.y));
      rgb=mix(rgb,vec3(.19,.097,.218),max(wall,bar*.84));
      rgb*=1.-bedtime*.16;
      gl_FragColor=vec4(shadeGrade(rgb),1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`,
  }));
  sky.frustumCulled=false;sky.renderOrder=-1;
  return {floor,sky,frame(dt:number,time:number,dark:boolean){
    seconds.value=time;
    bedtime.value+=(Number(dark)-bedtime.value)*(1-Math.exp(-dt*4.2));
  },dispose(){for(const m of [floor,sky]){m.geometry.dispose();m.material.dispose();}}};
}
