/** Nelly has a pearl inside a glass bell and six trailing ribbons. */
import { CatmullRomCurve3, SphereGeometry, TorusGeometry, TubeGeometry, Vector3, Mesh, ShaderMaterial, Group } from "three";
import { createFace, FACE } from "../../bricks/face.ts";
import { piecesOf, type Piece } from "../../bricks/pieces.ts";

export const J={body:0,head:1,armL:2,armR:3,legL:4,legR:5,cape:6} as const;
export const JOINT=[[0,1.55,0],[0,1.7,0],[.83,1.62,0],[-.83,1.62,0],[.37,1.63,.12],[-.37,1.63,.12],[0,1.62,-.6],[.52,1.54,-.56],[-.52,1.54,-.56]] as const;
export const TALL=3.48;
export const JOINTS=JOINT.length+FACE;
const violet="#8349ca", coral="#f978af", sky="#65ecfa", pearl="#fff2fa";
export const face=(fine=true)=>createFace({first:JOINT.length,at:[0,2.34,.93],eye:.233,apart:.32,skin:"#ef80bf",mouth:{down:.34,wide:.29,out:.04},fine});

export function draw(fine:boolean,hero=false) {
  const n=fine?16:9, ball=new SphereGeometry(1,n,fine?10:6), bead=new SphereGeometry(1,fine?10:6,fine?6:4);
  const p:Piece[]=[
    {shape:ball,at:[0,2.18,0],size:[1.02,.93,.93],color:"#cf76d2",bone:J.head},
    {shape:ball,at:[0,2.19,.65],size:[.81,.64,.34],color:"#ffabd1",bone:J.head},
    {shape:new TorusGeometry(1.15,.075,6,n*2),at:[0,1.72,0],turn:[Math.PI/2,0,0],color:sky,bone:J.head,glow:.22},
  ];
  for(let i=0;i<14;i++) {
    const angle=Math.PI*i/7,x=Math.sin(angle),z=Math.cos(angle);
    p.push({shape:bead,at:[x*1.02,1.68,z*1.02],size:[.27,.19,.27],color:i%2?"#ffb5da":coral,bone:J.head});
    if(i%2===0)p.push({shape:bead,at:[x*.73,2.93,z*.73],size:.105,color:pearl,glow:.24,bone:J.head});
  }
  for(const d of [-1,1]){
    p.push({shape:bead,at:[d*.56,2.08,.93],size:[.12,.066,.051],color:"#f44685",bone:J.head});
    for(const [bone,len,flare,z,c] of [[d>0?2:3,1.18,.53,.15,coral],[d>0?4:5,1.49,.18,.2,sky],[d>0?7:8,1.37,.4,-.23,violet]] as const){
      const [x,y,start]=JOINT[bone];
      const end=new Vector3(x+d*flare,y-len,start+z);
      const curve=new CatmullRomCurve3([new Vector3(x,y,start),new Vector3(x+d*.28,y-len*.36,start-.12),new Vector3(x+d*(flare-.22),y-len*.76,start+.1),end]);
      p.push({shape:new TubeGeometry(curve,fine?18:9,.105,fine?8:5),color:c,bone},
        {shape:bead,at:[end.x,end.y,end.z],size:.14,color:pearl,bone,glow:.22});
    }
  }
  // The flower clasp sits on one side so you can tell which way she turns.
  for(let i=0;i<5;i++){
    const a=i*2*Math.PI/5;
    p.push({shape:bead,at:[.83+.21*Math.cos(a),2.89+.21*Math.sin(a),.72],size:[.19,.13,.11],turn:[0,0,a],color:pearl,bone:J.head});
  }
  p.push({shape:bead,at:[.83,2.89,.82],size:.16,color:"#ffb733",bone:J.head,glow:.21},...face(fine).pieces);
  if(hero) p.push({shape:ball,at:[0,1.02,-.77],size:[.67,.73,.09],color:"#bd2070",bone:J.cape},
    {shape:bead,at:[0,1.67,1.25],size:.2,color:"#ffb733",bone:J.head});
  const g=piecesOf(p);
  for(const shape of new Set(p.map(q=>q.shape)))shape.dispose();
  return g;
}

/** Low opacity at the center keeps Nelly’s face and a rescue inside a bubble legible. */
function iridescent(pink:boolean){
  return new ShaderMaterial({
    uniforms:{pink:{value:pink?1:0}},transparent:true,depthWrite:false,
    vertexShader:`
      varying vec3 vN, vView;
      void main(){
        vec4 view=modelViewMatrix*vec4(position,1.);
        vView=-view.xyz;
        vN=normalMatrix*normal;
        gl_Position=projectionMatrix*view;
      }
    `,
    fragmentShader:`
      varying vec3 vN, vView;
      uniform float pink;
      void main(){
        vec3 n=normalize(vN);
        float edge=pow(1.-clamp(dot(normalize(vView),n),0.,1.),1.45);
        float shine=smoothstep(.93,.98,dot(n,normalize(vec3(-.53,.62,.46))));
        float dotLight=smoothstep(.988,.995,dot(n,normalize(vec3(-.22,.76,.61))));
        vec3 tint=mix(vec3(.11,.77,1.),vec3(1.,.21,.68),pink);
        vec3 rim=mix(vec3(.67,.35,1.),vec3(.35,1.,1.),.5+.5*sin(n.y*5.+edge*4.));
        float light=max(shine,dotLight);
        gl_FragColor=vec4(mix(mix(tint,rim,edge),vec3(1.),light),max(light,.095+.84*edge));
        #include <colorspace_fragment>
      }
    `,
  });
}
export function glass(fine:boolean) {
  const g=new SphereGeometry(1,fine?32:18,fine?18:10,0,2*Math.PI,0,Math.PI*.57);
  const bell=new Mesh(g,iridescent(true));
  bell.position.set(0,2.01,0);
  bell.scale.set(1.34,1.43,1.24);
  return bell;
}
export function bubble(fine:boolean) {
  const group=new Group();
  group.add(new Mesh(new SphereGeometry(1,fine?32:16,fine?20:10),iridescent(false)));
  return group;
}
export function mask(fine:boolean){
  const band=new TorusGeometry(.261,.061,fine?8:5,fine?24:14);
  const p:Piece[]=[];
  for (const side of [-1,1]) {
    p.push({shape:band,at:[.32*side,2.34,1.15],size:[1.12,1,.94],color:"#481975",bone:J.head});
  }
  const g=piecesOf(p);
  band.dispose();
  return g;
}
