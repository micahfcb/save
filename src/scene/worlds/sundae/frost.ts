/** Candy light on a glossy rink, with warm wafer edges around it. */
import { BackSide,Mesh,PlaneGeometry,ShaderMaterial,SphereGeometry } from "three";
import { SHADE,look } from "../../kit.ts";

const GROUND=`
  varying vec3 vW;
  void main(){vec4 p=modelMatrix*vec4(position,1.);vW=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}
`;

export function createFrost(low:boolean){
  const floor=new Mesh(new PlaneGeometry(116,116).rotateX(-Math.PI*.5),new ShaderMaterial({
    name:"icy sundae with a glossy candy crust",uniforms:look,vertexShader:GROUND,
    fragmentShader:`
      #define SHADE_FRAGMENT
      ${SHADE}
      varying vec3 vW;
      float hash(vec2 v){return fract(sin(dot(v,vec2(127.1,311.7)))*43758.54);}
      float line(float k,float r,float w){return 1.-smoothstep(w,w+fwidth(k)*.74+.006,abs(k-r));}
      void main(){
        vec2 p=vW.xz;float r=length(p);
        float rip=.5+.5*sin(p.x*.385-p.y*.41+sin(p.y*.36)*1.75);
        vec3 sky=normalize(cameraPosition-vW);
        vec3 shine=reflect(-sky,vec3(0.,1.,0.));
        float far=length(fwidth(p)), speck=pow(hash(floor(p*62.)),28.)*(1.-smoothstep(.022,.085,far));
        float pearl=.32+.35*sin(p.x*.22+p.y*.17+sin(p.x*.30)*.65)+.23*sin(p.y*.43-p.x*.13);
        vec3 ice=mix(vec3(.32,.56,.70),vec3(.69,.68,.90),max(0.,pearl));
        float glaze=pow(.5+.5*cos(shine.y*17.5+shine.x*3.5),8.)*(.30+.35*rip);
        ice+=glaze*vec3(.18,.15,.16)+speck*vec3(.14,.26,.29);
        ice=mix(ice,vec3(.36,.69,.78),.12*rip);
        float sugar=line(r,20.3,.10)+line(r,19.91,.048)+line(r,21.82,.093);
        float lace=line(r,20.69,.063)*smoothstep(.38,.50,abs(cos(atan(p.x,p.y)*52.)));
        ice=mix(ice,vec3(.91,.82,.92),clamp(sugar*.70+lace*.37,0.,1.));
        vec2 grid=mat2(.82,.57,-.57,.82)*p*.56;
        float waffle=(line(fract(grid.x),.5,.054)+line(fract(grid.y),.5,.057))*(1.-smoothstep(.20,.82,far));
        vec3 crust=mix(vec3(.48,.26,.36),vec3(.64,.37,.38),.38+.36*rip);
        crust+=waffle*vec3(.14,.084,.054);
        float border=smoothstep(21.93,22.23,r);
        vec3 c=mix(ice,crust,border);
        c=mix(c,vec3(.70,.34,.45),line(r,22.3,.22)*.67);
        c=mix(c,vec3(.95,.72,.71),line(r,22.77,.072)*.69);
        c=mix(c,vec3(.58,.38,.61),smoothstep(26.,53.,r));
        gl_FragColor=vec4(shadeFinish(c,vW),1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  }));
  floor.position.y=-.082;floor.name="glassy raspberry and mint ice";
  const sky=new Mesh(new SphereGeometry(105,low?22:35,low?10:15),new ShaderMaterial({
    name:"pink cold sky",side:BackSide,depthWrite:false,uniforms:look,
    vertexShader:"varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
    fragmentShader:`
      #define SHADE_FRAGMENT
      ${SHADE}
      varying vec3 p;
      void main(){
        vec3 d=normalize(p),key=normalize(vec3(-.60,.17,-.74));
        float h=smoothstep(-.12,.96,d.y), glow=pow(max(0.,dot(d,key)),7.);
        vec3 c=mix(uSkyLow,uSkyHigh,h)+glow*vec3(.36,.21,.13);
        float streak=pow(max(0.,sin(d.x*4.+sin(d.z*3.)*.72+d.y*37.)),9.);
        c+=streak*vec3(.075,.06,.085)*smoothstep(.036,.20,d.y)*(1.-smoothstep(.30,.67,d.y));
        gl_FragColor=vec4(shadeGrade(c),1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  }));
  sky.frustumCulled=false;sky.renderOrder=-1;sky.name="winter sunset";
  return {floor,sky,dispose(){for(const m of [floor,sky]){m.geometry.dispose();m.material.dispose();}}};
}
