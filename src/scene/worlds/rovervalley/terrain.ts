/** A flat driving surface, sculpted dune ridges beyond the boundary and two moons. */
import { BackSide, Mesh, RingGeometry, ShaderMaterial, SphereGeometry } from "three";
import { SHADE, look } from "../../kit.ts";

const vertexShader=`
  varying vec3 vW,vN;
  void main(){
    vW=(modelMatrix*vec4(position,1.)).xyz;vN=normal;
    gl_Position=projectionMatrix*viewMatrix*vec4(vW,1.);
  }`;

export function terrain(low:boolean) {
  const geo=new RingGeometry(0,72,low?80:144,low?36:64).rotateX(-Math.PI/2);
  const pos=geo.getAttribute("position");
  for(let i=0;i<pos.count;i++) {
    const x=pos.getX(i),z=pos.getZ(i),r=Math.hypot(x,z);
    if(r<24) continue;
    const a=Math.atan2(z,x);
    const ridge=Math.sin(.41*r+1.5*Math.cos(a*6)+1.2*Math.cos(a*3));
    const hill=Math.cos(5*a-.9*Math.sin(r*.23))+.6*Math.cos(11*a);
    pos.setY(i,Math.min(1,(r-24)/9)*(2.75+2.6*ridge+1.75*hill)+(r-24)*.09);
  }
  geo.computeVertexNormals();
  const floor=new Mesh(geo,new ShaderMaterial({
    name:"hematite sand",uniforms:look,vertexShader,
    fragmentShader:`
      #define SHADE_FRAGMENT
      ${SHADE}
      varying vec3 vW,vN;
      float fleck(vec2 p){
        vec3 q=fract(vec3(p.xyx)*.1031);
        q+=dot(q,q.yzx+33.33);
        return fract((q.x+q.y)*q.z);
      }
      void main(){
        vec2 p=vW.xz;
        float r=length(p), grit=fleck(floor(p*58.));
        float broad=sin(p.x*.2+p.y*.16+1.5*sin(p.y*.34));
        float wave=sin(6.*p.x-3.*p.y+3.*sin(p.x*.31)+2.*broad);
        float detail=1.-smoothstep(.04,.24,length(fwidth(p)));
        float w=.43+.19*broad+.07*sin(p.x*.7-p.y*.38)+detail*(.055*wave+.076*grit);
        vec3 sand=mix(vec3(.43,.107,.089),vec3(.96,.435,.174),w);
        vec3 rock=mix(vec3(.31,.068,.083),vec3(1.,.38,.14),smoothstep(-.3,5.,vW.y));
        vec3 c=mix(sand,rock,smoothstep(22.,28.,r));
        float ring=1.-smoothstep(.065,.145,abs(r-22.));
        float dash=smoothstep(-.16,.16,cos(64.*atan(p.y,p.x)));
        c=mix(c,vec3(1.,.71,.42),ring*(.34+.56*dash));
        vec3 n=normalize(vN+vec3(.04*wave*detail,.001,0.));
        gl_FragColor=vec4(shadeFinish(c*shadeLight(vW,n),vW),1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  }));
  floor.position.y=-.064;
  const sky=new Mesh(new SphereGeometry(112,24,14),new ShaderMaterial({
    name:"crater moons over apricot twilight",side:BackSide,depthWrite:false,uniforms:look,
    vertexShader:"varying vec3 ray;void main(){ray=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
    fragmentShader:`
      #define SHADE_FRAGMENT
      ${SHADE}
      varying vec3 ray;
      vec3 satellite(vec3 c,vec3 d,vec3 axis,float radius,vec3 tint){
        vec3 q=(d-normalize(axis))/radius;
        float r=length(q);
        float face=sqrt(max(0.,1.-r*r));
        vec3 n=vec3(q.xy,face);
        float sun=smoothstep(-.54,.72,dot(n,vec3(-.65,.5,.59)));
        float basin=smoothstep(.18,.22,distance(q.xy,vec2(-.28,.34)))*
                    smoothstep(.25,.29,distance(q.xy,vec2(.37,-.17)))*
                    smoothstep(.09,.13,distance(q.xy,vec2(.09,-.5)));
        vec3 lit=tint*(.69+.31*sun)*(.87+.13*basin);
        return mix(lit,c+.085*tint*exp(-2.1*abs(r-1.)),smoothstep(.983,1.012,r));
      }
      void main(){
        vec3 d=normalize(ray);
        vec3 sky=mix(vec3(1.,.46,.28),vec3(.09,.066,.29),smoothstep(-.1,.62,d.y));
        sky+=vec3(.48,.24,.09)*pow(max(0.,dot(d,normalize(vec3(-.77,.09,-.72)))),15.);
        sky=satellite(sky,d,vec3(.53,.269,-1.),.124,vec3(.79,.92,1.));
        sky=satellite(sky,d,vec3(.83,.226,-1.),.052,vec3(1.,.8,.42));
        gl_FragColor=vec4(shadeGrade(sky),1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  }));
  sky.frustumCulled=false;
  sky.renderOrder=-1;
  return {sky,floor,dispose(){for(const m of [floor,sky]){m.geometry.dispose();m.material.dispose();}}};
}
