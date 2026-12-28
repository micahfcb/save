import { AdditiveBlending, BackSide, BufferAttribute, BufferGeometry, Mesh, Points, ShaderMaterial, SphereGeometry } from "three";
import { look, SHADE } from "../../kit.ts";

/** Surface shafts and flecks. The haze only darkens the distance. */
export function createWater(low: boolean) {
  const sphere = new SphereGeometry(91, 35, 20), tint = { value: 0 };
  const skyMaterial = new ShaderMaterial({ name: "reef surface rays", side: BackSide, depthWrite: false, uniforms: { ...look, uDark: tint },
    vertexShader: "varying vec3 vP; void main() { vP=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }",
    fragmentShader: `
      #define SHADE_FRAGMENT
      ${SHADE}
      varying vec3 vP;
      uniform float uDark;
      float beam(float x,float a,float w) { return exp(-pow((x-a)/w,2.)); }
      void main() {
        vec3 p=normalize(vP);
        vec3 color=mix(vec3(.035,.155,.218),vec3(.066,.37,.45),smoothstep(-.21,.50,p.y));
        float source=max(0.,dot(p,normalize(vec3(-.41,.81,-.42))));
        float shaft=p.x - p.y*.55 + .53 + .017*sin(uTime*.38+p.y*7.0);
        float ray=beam(shaft,-.20,.032)*.58+beam(shaft,-.06,.059)*.43+beam(shaft,.13,.039)*.51+beam(shaft,.29,.092)*.21+beam(shaft,.54,.065)*.27;
        ray*=smoothstep(-.16,.16,p.y)*(1.-smoothstep(-.58,.12,p.z));
        float glimmer=pow(.5+.5*sin((p.x+p.y*.25)*110.+sin(p.z*73.)*2.1+uTime*.22), 9.0)*pow(max(0.,p.y),5.3)*.075;
        color+=vec3(.27,.61,.58)*(ray*.48+pow(source,22.)*.36+glimmer);
        color*=1.-uDark*.45;
        gl_FragColor=vec4(shadeGrade(color),1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }
    `,
  });
  const sky = new Mesh(sphere, skyMaterial);
  sky.name = "reef shimmering ocean";
  sky.frustumCulled = false;
  sky.renderOrder = -1;

  const cloud = new BufferGeometry(), points = low ? 66 : 135;
  const positions = new Float32Array(points * 3), sizes = new Float32Array(points);
  for (let i = 0; i < points; i++) {
    const a = i * Math.PI * (3 - Math.sqrt(5)), r = 4 + 32 * (((i * .7237) % 1) ** .56);
    positions.set([Math.cos(a) * r, ((i * .193) % 1) * 13, Math.sin(a) * r], i * 3);
    sizes[i] = .25 + ((i * .61) % 1) * .77;
  }
  cloud.setAttribute("position", new BufferAttribute(positions, 3));
  cloud.setAttribute("size", new BufferAttribute(sizes, 1));
  const fog = new ShaderMaterial({ name: "reef rising sparkles", uniforms: { ...look, uDark: tint }, transparent: true, depthWrite: false, blending: AdditiveBlending,
    vertexShader: `
      uniform float uTime; attribute float size; varying float vLife, vSize;
      void main() {
        float y=mod(position.y+uTime*(.22+size*.24),14.);
        vec3 p=vec3(position.x+sin(y*.5+position.z)*.36,y,position.z+cos(y*.64+position.x)*.19);
        vec4 q=modelViewMatrix*vec4(p,1.);
        vLife=smoothstep(0.,.65,y)*(1.-smoothstep(11.7,14.,y))*smoothstep(1.8,4.,-q.z); vSize=size;
        gl_PointSize=clamp((34.+size*85.)/max(-q.z,1.),1.,16.);
        gl_Position=projectionMatrix*q;
      }
    `,
    fragmentShader: `
      uniform float uDark; varying float vLife,vSize;
      void main() {
        vec2 p=(gl_PointCoord-.5)*2.; float r=length(p);
        float ring=exp(-pow((r-.67)*9.,2.))*.39+exp(-dot(p+vec2(.23,.18),p+vec2(.23,.18))*54.)*.64;
        float speck=max(0.,1.-r)*.81;
        gl_FragColor=vec4(vec3(.46,.85,.90),mix(speck,ring,smoothstep(.39,.65,vSize))*vLife*(.57-uDark*.20));
        #include <colorspace_fragment>
      }
    `,
  });
  const sparkle = new Points(cloud, fog);
  sparkle.frustumCulled = false;
  sparkle.name = "reef drifting bubbles";
  return { sky, sparkle, dark: (k: number) => { tint.value = k; }, dispose() { sphere.dispose(); skyMaterial.dispose(); cloud.dispose(); fog.dispose(); } };
}
