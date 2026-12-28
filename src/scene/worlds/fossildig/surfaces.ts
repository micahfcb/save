/** Brushed sand, marked excavation squares and a gallery of layered sandstone. */
import { BackSide,CircleGeometry,Mesh,ShaderMaterial,SphereGeometry } from "three";
import { look,SHADE } from "../../kit.ts";

export function rockMaterial() {
  return new ShaderMaterial({name:"fossil dig stone and timber",uniforms:look,vertexColors:true,
    vertexShader:`
      attribute vec4 aStuff;
      varying vec3 vP,vN,vColor;varying vec2 vKind;
      void main(){
        vec3 p=position,n=normal;
        #ifdef USE_INSTANCING
        p=(instanceMatrix*vec4(p,1.)).xyz;
        n=mat3(instanceMatrix)*n;
        #endif
        vec4 w=modelMatrix*vec4(p,1.);
        vP=w.xyz;vN=normalize(mat3(modelMatrix)*n);vColor=color;vKind=aStuff.xy;
        gl_Position=projectionMatrix*viewMatrix*w;
      }`,
    fragmentShader:`
      #define SHADE_FRAGMENT
      ${SHADE}
      varying vec3 vP,vN,vColor;varying vec2 vKind;
      float fleck(vec3 p){p=fract(p*.1031);p+=dot(p,p.yzx+33.33);return fract((p.x+p.y)*p.z);}
      void main(){
        shadeSee(vP);
        vec3 n=normalize(vN);
        float grain=(fleck(floor(vP*83.))-.5)*(1.-smoothstep(.021,.097,length(fwidth(vP))));
        float line=sin(vP.y*35.+sin(vP.x*.79)*.56+cos(vP.z*.66)*.49);
        float band=.40*line + .60*sin(vP.y*13.+sin(vP.x*.28)*1.8+cos(vP.z*.2));
        float grit=grain*mix(.12,.26,step(.5,vKind.x)) + .082*band*step(.5,vKind.x)*(1.-step(1.5,vKind.x));
        vec3 c=vColor*(shadeLight(vP,n)+grit)*vKind.y;
        if(vKind.x>2.5)c+=vColor*.74;
        gl_FragColor=vec4(shadeFinish(c,vP),1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  });
}

export function createSurfaces(){
  const floor=new Mesh(new CircleGeometry(93,80).rotateX(-Math.PI/2),new ShaderMaterial({name:"fossil dig excavation floor",uniforms:look,
    vertexShader:"varying vec3 vP;void main(){vec4 w=modelMatrix*vec4(position,1.);vP=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}",
    fragmentShader:`
      #define SHADE_FRAGMENT
      ${SHADE}
      varying vec3 vP;
      float hash(vec2 p){p=fract(p*.1147);p+=dot(p,p.yx+35.23);return fract(p.x*p.y);}
      float line(float value,float width){return 1.-smoothstep(width,width+max(.008,fwidth(value)*.63),abs(value));}
      void main(){
        vec2 p=vP.xz;
        float r=length(p);
        float contour=r + sin(p.x*.31)*.83 + cos(p.y*.27)*.51 + sin((p.x+p.y)*.71)*.16;
        float lines=(sin(contour*2.1)+.51*sin(contour*.77))*smoothstep(10.4,23.,r);
        float disturbed=sin(p.x*.49+sin(p.y*.7))*cos(p.y*.62-p.x*.21);
        float swipes=sin(p.y*2.05+p.x*.76+sin(p.x*.9)*.66)*sin(p.y*.23);
        float grit=(hash(floor(p*104.))-.5)*(1.-smoothstep(.031,.13,length(fwidth(p))));
        float gritBig=.108*(hash(floor((p+vec2(.03,.17))*13.))-.5);
        vec2 square=abs(p-vec2(0.,2.95));
        float along=((line(square.x-6.97,.026)*(1.-smoothstep(5.39,5.47,square.y))) + line(square.y-5.35,.026)*(1.-smoothstep(6.98,7.04,square.x)));
        float crossMarked=(line(abs(p.x)-5.09,.033)*(line(p.y-3.84,.18)+line(p.y+2.66,.18)) + line(p.y-3.84,.030)*line(abs(p.x)-5.09,.18));
        float stake=step(.16,fract(p.y*.40+p.x*.42));
        float brushed=exp(-pow((p.x+p.y*.16)/9.2,2.)-pow((p.y-1.8)/12.,2.));
        vec3 c=mix(vec3(.31,.155,.117),vec3(.58,.326,.186),brushed);
        c+=vec3(.086,.061,.025)*(lines*.38+disturbed*.35+swipes*.15+grit*1.4+gritBig);
        c=mix(c,vec3(.86,.61,.36),clamp((along*.52*stake+crossMarked*.68),0.,1.));
        c*=.42+.58*shadeLight(vP,vec3(0.,1.,0.));
        c*=1.-.35*smoothstep(24.,58.,r);
        gl_FragColor=vec4(shadeFinish(c,vP),1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  }));
  floor.name="marked ochre excavation sand";
  const sky=new Mesh(new SphereGeometry(116,24,14),new ShaderMaterial({name:"dark blue fossil museum horizon",side:BackSide,depthWrite:false,uniforms:look,
    vertexShader:"varying vec3 vP;void main(){vP=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
    fragmentShader:`
      #define SHADE_FRAGMENT
      ${SHADE}
      varying vec3 vP;
      void main(){
        vec3 p=normalize(vP),ray=normalize(vec3(-.70,.12,-.7));
        float key=pow(max(0.,dot(ray,p)),5.);
        float top=smoothstep(-.12,.8,p.y);
        vec3 c=mix(vec3(.15,.27,.30)+vec3(.36,.28,.13)*key,vec3(.038,.108,.17),top);
        c+=vec3(.03,.091,.11)*exp(-pow((p.y-.07)*6.,2.));
        gl_FragColor=vec4(shadeGrade(c),1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  }));
  sky.name="fossil gallery dark blue horizon";sky.frustumCulled=false;sky.renderOrder=-1;
  return {floor,sky,dispose(){for(const mesh of [floor,sky]){mesh.geometry.dispose();mesh.material.dispose();}}};
}
