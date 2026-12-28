/** The sticker is a thin, continuous sheet. A fold moves inward as a corner is pulled. */
import { BufferAttribute, BufferGeometry, Matrix4, Mesh, ShaderMaterial, DoubleSide, Vector4 } from "three";
import type { V3 } from "../../../contract.ts";
import { look, SHADE } from "../../kit.ts";
import { piecesOf } from "../../bricks/pieces.ts";

export const WIDTH = 3.60, TALL = 3.55, CENTER = 1.85;
export const FOIL = 2, AQUA = "#80ddd9", PAPER = "#fae8cb";
export type Curls = readonly [number,number,number,number];
export const FLAT: Curls = [-1,-1,-1,-1];
export const LOOSE: Curls = [0,-1,-1,-1];
/** Lower left, lower right, upper left and upper right when seen from the printed face. */
export const CORNERS = [[-.78,-.625],[.78,-.625],[-.78,.625],[.78,.625]] as const;

const clamp = (x: number) => Math.max(0,Math.min(1,x));
const smooth = (x: number) => { const k = clamp(x); return k * k * (3 - 2 * k); };

export function foilPoint(at: readonly [number,number,number], curls: Curls): V3 {
  const [x,y,z] = at;
  let dx = 0, dy = 0, lift = 0;
  for (let i = 0; i < CORNERS.length; i++) {
    if (curls[i] < 0) continue;
    const [u,v] = CORNERS[i], pull = clamp(curls[i]);
    const edge = 1.52 - 1.05 * pull, radius = .245 + .425 * pull;
    const d = x * u + (y - CENTER) * v - edge;
    if (d <= 0) continue;
    const amount = smooth((u*x + .44) / .58) * smooth((v*(y - CENTER) + .54) / .66);
    const theta = Math.min(2.72,d / radius), tail = Math.max(0,d - theta * radius);
    const along = Math.sin(theta) * (radius - z) + tail * Math.cos(theta);
    const rise = radius * (1 - Math.cos(theta)) + tail * Math.sin(theta) + z * (Math.cos(theta) - 1);
    dx += u * (along - d) * amount;
    dy += v * (along - d) * amount;
    lift += rise * amount;
  }
  return [x + dx,y + dy,z + lift];
}

/** Points on the free corners of the flat die-cut sheet, before curl deformation. */
export const TAB: readonly V3[] = [[-1.73,.77,0],[1.73,.77,0],[-1.73,2.93,0],[1.73,2.93,0]];

/** Rounds a wide label on a radial grid so its vertices can bend anywhere on the sheet. */
export function foilSheet(fine: boolean): BufferGeometry {
  const rings = fine ? 21 : 12, steps = fine ? 84 : 48, position: number[] = [0,CENTER,0], normal: number[] = [0,0,1], indices: number[] = [];
  for (let i = 1; i <= rings; i++) {
    for (let j = 0; j < steps; j++) {
      const a = 2 * Math.PI * j / steps, x = Math.cos(a), y = Math.sin(a), f = (i/rings) / (Math.abs(x)**3.2 + Math.abs(y)**3.2)**(1/3.2);
      const tip = .098*Math.exp(-(((Math.abs(y*f)-.63)/.16)**2));
      position.push(x * f * (WIDTH * .5 + tip),CENTER + y * f * 1.70,0);
      normal.push(0,0,1);
      const k = (i - 1) * steps + 1 + j, next = (i - 1) * steps + 1 + (j + 1) % steps;
      if (i === 1) indices.push(0,k,next);
      else indices.push(k - steps,k,next,k - steps,next,next - steps);
    }
  }
  const g = new BufferGeometry();
  g.setAttribute("position",new BufferAttribute(new Float32Array(position),3));
  g.setAttribute("normal",new BufferAttribute(new Float32Array(normal),3));
  g.setIndex(indices);
  return g;
}

const vertex = (n: number) => /* glsl */ `
attribute vec2 aPiece;
uniform mat4 uBone[${n}];
uniform vec4 uCurl;
varying vec3 vC, vP, vN, vW;
varying float vKind;

vec3 fold(vec3 p) {
  vec3 shift = vec3(0.);
  for (int i = 0; i < 4; i++) {
    float raw = uCurl[i];
    if (raw < 0.) continue;
    vec2 dir = vec2(i == 0 || i == 2 ? -.78 : .78, i < 2 ? -.625 : .625);
    vec2 q = vec2(p.x,p.y-${CENTER.toFixed(2)});
    float k = clamp(raw,0.,1.), edge = 1.52 - 1.05*k, r = .245 + .425*k, d = dot(q,dir)-edge;
    if (d <= 0.) continue;
    float a = min(2.72,d/r), tail = max(0.,d-a*r);
    float amount = smoothstep(-.44,.14,dir.x*q.x) * smoothstep(-.54,.12,dir.y*q.y);
    float l = sin(a)*(r-p.z)+tail*cos(a);
    float h = r*(1.-cos(a))+tail*sin(a)+p.z*(cos(a)-1.);
    shift += vec3(dir*(l-d),h)*amount;
  }
  return p+shift;
}
void main() {
  vC=color; vP=position; vKind=aPiece.y;
  mat4 b=uBone[int(aPiece.x+.5)];
  vec3 q=(b*vec4(position,1.)).xyz,p=fold(q);
  mat3 d=mat3(fold(q+vec3(.003,0.,0.))-p,fold(q+vec3(0.,.003,0.))-p,fold(q+vec3(0.,0.,.003))-p);
  mat3 m=mat3(modelMatrix)*d*mat3(b);
  vN=mat3(cross(m[1],m[2]),cross(m[2],m[0]),cross(m[0],m[1]))*normal;
  vec4 w=modelMatrix*vec4(p,1.);
  vW=w.xyz;
  gl_Position=projectionMatrix*viewMatrix*w;
}
`;

const fragment = /* glsl */ `
#define SHADE_FRAGMENT
${SHADE}
varying vec3 vC,vP,vN,vW;
varying float vKind;
uniform float uMark,uGlow;

float sparkle(vec2 q,float seed) {
  vec2 at=floor(q);
  vec2 d=fract(q)-vec2(.5);
  float r=fract(sin(dot(at,vec2(31.45,71.21))+seed)*43027.13);
  float center=1.-smoothstep(.01,.17,length(d));
  float arm=max((1.-smoothstep(.012,.040,abs(d.x)))*(1.-smoothstep(.037,.20,abs(d.y))),
                (1.-smoothstep(.012,.036,abs(d.y)))*(1.-smoothstep(.041,.20,abs(d.x))));
  return max(center,arm*.67)*smoothstep(.77,.98,r);
}
float star(vec2 q) {
  float a=atan(q.y,q.x);
  float tooth=pow(abs(cos(a*2.5)),2.5);
  return 1.-smoothstep(.36,.391,length(q)/(.57+.43*tooth));
}
void main() {
  vec3 n=normalize(vN), v=normalize(cameraPosition-vW);
  if (!gl_FrontFacing) n=-n;
  vec3 lit=shadeLight(vW,n), col=vC;
  float edge=pow(1.-max(dot(n,v),0.),2.7);
  float spec=pow(max(dot(n,normalize(v+uKey)),0.),56.);
  if (vKind>1.5) {
    vec2 q=vec2(vP.x/1.80,(vP.y-${CENTER.toFixed(2)})/1.70);
    float radial=pow(pow(abs(q.x),3.2)+pow(abs(q.y),3.2),.3125);
    if (gl_FrontFacing) {
      vec3 reflected=reflect(-v,n);
      float hue=1.67*q.x-.98*q.y+reflected.x*.66+reflected.y*.43;
      vec3 rainbow=.51+.47*cos(6.2831853*(hue*.43+vec3(.02,.68,.37)));
      vec3 ink=mix(vec3(.11,.68,.71),vec3(.37,.18,.63),smoothstep(-.58,.93,q.x-q.y*.54));
      ink=mix(ink,rainbow,.36+.19*edge);
      float lamina=pow(.5+.5*sin((q.x-q.y*.67)*39.+reflected.x*7.),18.);
      float diagonal=smoothstep(.03,.08,abs(q.x*.79+q.y*.62-.13));
      float spots=sparkle(q*8.2+vec2(.31,.19),2.);
      float smallStar=star((q-vec2(-.63,.48))*2.35)+star((q-vec2(.62,-.48))*2.5)+.7*star((q-vec2(-.44,-.62))*3.4);
      float rim=smoothstep(.867,.899,radial);
      float highlight=.17*lamina+.09*diagonal+.42*smallStar+.81*spots;
      ink=mix(ink,vec3(.98,.93,.91),rim);
      float badge = star((q-vec2(0.,.02))*.79);
      ink=mix(ink,mix(vec3(.18,.24,.53),vec3(1.,.92,.48),badge),uMark*.81*(1.-rim));
      float glint=max(0.,dot(reflected,normalize(vec3(.20,.68,.54))));
      col=ink*(lit*.45+vec3(.57))+rainbow*(highlight*(1.-rim*.70)) + vec3(.76,.91,1.)*pow(glint,52.)*.77;
      col+=vec3(.36,.62,.77)*edge*.41 + uKeyColor*spec*.64 + uGlow*vec3(.33,.47,.53);
    } else {
      float fibers=.04*sin(vP.x*71.+vP.y*93.)+.03*cos(vP.x*113.-vP.y*85.);
      float glue=.12*(1.-smoothstep(.12,.55,abs(fract((q.x+q.y*.75)*6.)-.50)));
      float hem=smoothstep(.90,.95,radial);
      vec3 back=mix(vec3(.76,.54,.34),vec3(.985,.816,.63),hem);
      col=back*(lit*.52+vec3(.49+fibers+glue))+vec3(.15,.092,.056)*edge;
    }
  } else {
    col*=lit*.84+vec3(.18+vKind*.99);
    col+=uKeyColor*spec*.23+uRimColor*edge*.09;
  }
  gl_FragColor=vec4(shadeFinish(col,vW),1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}
`;

export function foilMaterial(bones: Matrix4[], brand = false): ShaderMaterial {
  return new ShaderMaterial({ name:"holographic sticker",side:DoubleSide,vertexColors:true,vertexShader:vertex(bones.length),fragmentShader:fragment,
    uniforms:{ ...look,uBone:{value:bones},uCurl:{value:new Vector4(...LOOSE)},uGlow:{value:0},uMark:{value:Number(brand)} } });
}

export function createDecal(fine: boolean) {
  const m = foilMaterial([new Matrix4()],true);
  const root = new Mesh(piecesOf([{ shape:foilSheet(fine),color:AQUA,glow:FOIL }]),m);
  root.name = "holographic star sticker";
  root.frustumCulled = false;
  return {
    root,
    peel(curls: Curls, glow = 0) { m.uniforms.uCurl.value.set(...curls); m.uniforms.uGlow.value = glow; },
    clear() { root.geometry.dispose(); m.dispose(); },
  };
}
