/** Baked chocolate banks beside a pale lake of moving milk. */
import { BackSide,CircleGeometry,DoubleSide,Mesh,ShaderMaterial,SphereGeometry } from "three";
import { look,SHADE } from "../../kit.ts";

export function bakeryMaterial(){
  return new ShaderMaterial({name:"baked cocoa and whipped cream",side:DoubleSide,uniforms:look,vertexColors:true,
    vertexShader:`
      attribute vec4 aStuff;
      varying vec3 vP,vN,vColor;varying vec4 vKind;
      void main(){
        vec4 w=modelMatrix*vec4(position,1.);
        vP=w.xyz;vN=normalize(mat3(modelMatrix)*normal);vColor=color;vKind=aStuff;
        gl_Position=projectionMatrix*viewMatrix*w;
      }`,
    fragmentShader:`
      #define SHADE_FRAGMENT
      ${SHADE}
      varying vec3 vP,vN,vColor;varying vec4 vKind;
      float hash(vec3 p){p=fract(p*.1031);p+=dot(p,p.yzx+33.33);return fract((p.x+p.y)*p.z);}
      void main(){
        if(vP.y>.36)shadeSee(vP);
        vec3 normal=normalize(vN);
        if(!gl_FrontFacing)normal=-normal;
        vec3 eye=normalize(cameraPosition-vP);
        float soft=pow(1.-max(0.,dot(eye,normal)),2.);
        float fine=1.-smoothstep(.021,.102,length(fwidth(vP)));
        float grain=(hash(floor(vP*(vKind.x<.5?42.:95.)))-.5)*fine;
        float pores=step(.85,hash(floor(vP*19.)))*.054*fine;
        float oven=sin(vP.y*14.+sin(vP.x*1.6)*.55+cos(vP.z*.87)*.36)*.034;
        vec3 light=shadeLight(vP,normal)+soft*.21;
        vec3 surface=vColor*(light+grain*.22-pores);
        if(vKind.x>.5)surface=vColor*(light*.82 + .18+soft*.27+grain*.09);
        if(vKind.x<.5)surface+=vColor*oven;
        if(vKind.x>2.5)surface+=vColor*.35;
        gl_FragColor=vec4(shadeFinish(surface*vKind.y,vP),1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  });
}

const VERTEX=`
  varying vec3 vP;
  void main(){
    vec4 w=modelMatrix*vec4(position,1.);
    vP=w.xyz;
    gl_Position=projectionMatrix*viewMatrix*w;
  }`;

function milkLake(){
  const mesh=new Mesh(new CircleGeometry(93,75).rotateX(-Math.PI*.5),new ShaderMaterial({
    name:"canyon milk lake",uniforms:look,vertexShader:VERTEX,
    fragmentShader:`
      #define SHADE_FRAGMENT
      ${SHADE}
      varying vec3 vP;
      void main(){
        vec2 p=vP.xz;
        float wave=.5+.5*sin(p.x*.62+sin(p.y*.39+uTime*.71))*cos(p.y*.71-uTime*.81);
        float rim=27.+1.64*sin(atan(p.x,p.y)*5.3+.13);
        float eddy=.5+.5*sin(atan(p.x,p.y)*15.+length(p)*3.83-uTime*1.3);
        float shore=exp(-pow((length(p)-rim)*.36,2.));
        vec3 c=mix(vec3(.54,.62,.64),vec3(.93,.87,.73),wave*.38+.56);
        c+=vec3(.12,.16,.18)*pow(eddy,10.)*(.36+.62*shore);
        c+=vec3(.10,.068,.018)*exp(-pow((p.x+p.y*.52)*.039,2.));
        gl_FragColor=vec4(shadeFinish(c,vP),1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  }));
  mesh.name="milk lake around Cookie Canyon";
  mesh.position.y=-1.04;
  return mesh;
}

function bakedFloor(){
  const mesh=new Mesh(new CircleGeometry(23.78,90).rotateX(-Math.PI*.5),new ShaderMaterial({
    name:"fine cookie crumb and cream tributaries",uniforms:look,vertexShader:VERTEX,
    fragmentShader:`
      #define SHADE_FRAGMENT
      ${SHADE}
      varying vec3 vP;
      float hash(vec2 p){p=fract(p*.1063);p+=dot(p,p.yx+31.18);return fract(p.x*p.y);}
      void main(){
        vec2 p=vP.xz;
        float contour=length(p)+.75*sin(p.y*.27)+.33*cos(p.x*.51);
        float scuff=cos(p.x*.96+sin(p.y*.66)*1.5);
        float grits=(hash(floor(p*75.))-.5)*(1.-smoothstep(.03,.145,length(fwidth(p))));
        float large=hash(floor(p*12.))-.5;
        float inner=exp(-.002*(p.x*p.x+p.y*p.y));
        vec3 biscuit=mix(vec3(.225,.097,.063),vec3(.48,.244,.132),.43+.57*inner);
        biscuit+=vec3(.116,.064,.035)*(scuff*.29+grits*.96+large*.68);
        biscuit*=.62+.52*shadeLight(vP,vec3(0.,1.,0.));
        float side=abs(p.x+.6*sin(p.y*.18));
        float run=side-(10.9+1.49*sin(p.y*.284)+.31*sin(p.y*.87));
        float branch=1.-smoothstep(.83,1.05,abs(run));
        float bending=sin(p.y*3.8+sin(run*5.8)*1.46-uTime*2.0);
        float tiny=sin(p.y*5.9+run*9.1-uTime*1.8);
        float moat=smoothstep(22.6,23.7,contour);
        float flow=max(branch,moat*.56);
        vec3 cream=mix(vec3(.57,.51,.40),vec3(.91,.872,.77),min(1.,.61+.19*bending+.12*tiny));
        cream+=vec3(.122,.135,.15)*pow(.5+.5*bending,7.)*.43;
        biscuit=mix(biscuit,vec3(.267,.140,.078),max(.42*branch,.38*moat));
        vec3 c=mix(biscuit,cream,flow);
        float lip=exp(-pow((abs(run)-1.02)*8.,2.));
        c+=vec3(.098,.085,.068)*lip;
        gl_FragColor=vec4(shadeFinish(c,vP),1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  }));
  mesh.name="cookie crumb field and rippling cream rivers";
  return mesh;
}

export function createSurfaces(){
  const floor=bakedFloor(), lake=milkLake(),sky=new Mesh(new SphereGeometry(118,28,15),new ShaderMaterial({
    name:"cookie canyon soft blue sky",side:BackSide,depthWrite:false,uniforms:look,
    vertexShader:"varying vec3 vP;void main(){vP=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
    fragmentShader:`
      #define SHADE_FRAGMENT
      ${SHADE}
      varying vec3 vP;
      void main(){
        vec3 p=normalize(vP);float y=smoothstep(-.07,.71,p.y);
        float sun=pow(max(0.,dot(p,normalize(vec3(-.53,.24,-.91)))),7.);
        vec3 c=mix(vec3(.86,.74,.62)+sun*vec3(.19,.11,.039),vec3(.26,.53,.70),y);
        float veil=sin(p.x*16.+p.z*10.+sin(p.y*31.)*.77)+.64*cos(p.y*38.+p.x*7.);
        c=mix(c,vec3(.91,.819,.73),smoothstep(.70,1.42,veil)*exp(-pow((p.y-.31)*3.9,2.))*.41);
        gl_FragColor=vec4(shadeGrade(c),1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  }));
  sky.name="soft sky over the cocoa cliffs";sky.renderOrder=-1;sky.frustumCulled=false;
  return {floor,lake,sky,dispose(){for(const m of [floor,lake,sky]){m.geometry.dispose();m.material.dispose();}}};
}
