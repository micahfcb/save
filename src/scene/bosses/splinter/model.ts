/** Splinter is a carved beaver stepped out of a wooden board. He faces local +Z. */
import {
  BoxGeometry, BufferGeometry, CapsuleGeometry, CylinderGeometry, ExtrudeGeometry, Matrix4,
  Shape, SphereGeometry, TorusGeometry,
} from "three";
import { createFace, FACE } from "../../bricks/face.ts";
import { jointed, piecesOf, type Piece } from "../../bricks/pieces.ts";

export const J = { body: 0, head: 1, armL: 2, armR: 3, legL: 4, legR: 5, cape: 6, jaw: 7, tail: 8, badge: 9 } as const;
export const JOINT = [
  [0, 1.11, 0], [0, 1.97, 0.06], [0.847, 1.79, -0.011], [-0.847, 1.79, -0.011],
  [0.446, 0.679, 0], [-0.446, 0.679, 0], [0, 1.98, -0.435],
  [0, 2.236, 0.51], [0, 0.705, -0.29], [0.53, 1.32, 0.49],
] as const;
export const TALL = 3.38;
export const JOINTS = JOINT.length + FACE;
export const WOOD = {
  maple: "#e7ab67", amber: "#c77845", cut: "#bd703e", dark: "#733c2f", pale: "#fbd6a4",
  pine: "#efb673", brass: "#fcc36e", white: "#fff5db", leather: "#873e36",
  teal: "#377e87", deep: "#294561", cape: "#a95062", berry: "#8a4b64",
};
type Point = readonly [number, number, number];
type Corner = readonly [number, number];

function rounded(points: readonly Corner[], cut: number): Shape {
  const path = new Shape();
  const beside = (a: Corner, b: Corner): Corner => [a[0]+(b[0]-a[0])*cut,a[1]+(b[1]-a[1])*cut];
  const [x,y] = beside(points[0],points.at(-1)!);
  path.moveTo(x,y);
  for (const [i,p] of points.entries()) {
    const [ax,ay]=beside(p,points[(i+points.length-1)%points.length]);
    const [bx,by]=beside(p,points[(i+1)%points.length]);
    if(i)path.lineTo(ax,ay);
    path.quadraticCurveTo(p[0],p[1],bx,by);
  }
  path.closePath();
  return path;
}

function carving(points: readonly Corner[], depth: number, bevel: number, fine: boolean, cut = 0.16): BufferGeometry {
  return new ExtrudeGeometry(rounded(points,cut), {
    depth, bevelEnabled:true, bevelSize:bevel, bevelThickness:bevel, bevelSegments:fine?3:1,
    steps:1, curveSegments:fine?10:2,
  }).translate(0,0,-depth/2);
}

export function face(fine = true) {
  const eyes = createFace({
    first: JOINT.length, at: [0,2.733,0.553], eye:0.243, apart:0.309, long:1.08,
    skin:"#d99157", white:"#fff8e7", dark:"#34242e", brow:"#754336", fine,
  });
  const lower = new Matrix4().makeTranslation(0,-0.049,-0.032);
  return {
    pieces:eyes.pieces.slice(0,10),
    frame(...args:Parameters<typeof eyes.frame>) {
      eyes.frame(...args);
      for (const n of [JOINT.length+6,JOINT.length+7]) args[0][n].multiply(lower);
    },
  };
}

export function woodMaterial() {
  const rig = jointed(JOINTS,{rim:0.55,gloss:0.26,tight:21}), compile=rig.material.onBeforeCompile;
  const turned={value:0};
  rig.material.customProgramCacheKey=()=>"Splinter maple grain";
  rig.material.onBeforeCompile=(shader,renderer)=>{
    compile.call(rig.material,shader,renderer);
    shader.uniforms.uSplinterTurned=turned;
    shader.vertexShader=shader.vertexShader
      .replace("void main() {","varying vec4 vSplinterWood;\nvoid main() {")
      .replace("#include <begin_vertex>","#include <begin_vertex>\nvSplinterWood = vec4(position, 1. - step(9.9, aPiece.x));");
    shader.fragmentShader=shader.fragmentShader
      .replace("void main() {","varying vec4 vSplinterWood;\nuniform float uSplinterTurned;\nvoid main() {")
      .replace("//@surface",`
        vec3 timber = vSplinterWood.xyz;
        float amberGrain = smoothstep(.035,.18,albedo.r-albedo.g) * smoothstep(.035,.24,albedo.g-albedo.b);
        float warp = 1.35*sin(timber.y*4.1 + timber.z*3.8) + .49*sin(timber.y*13.5+timber.x*5.6);
        float whorl = .83*exp(-8.4*length((timber.xy - vec2(.37,1.45))*vec2(1.1,.53)));
        float rings = timber.x*43. + timber.z*14. + warp + whorl*12.;
        float grainSignal = cos(rings) * .35 + pow(.5 + .5*cos(rings*.39 + .98*cos(timber.y*1.8)),4.)*.65;
        float smoothGrain = 1. - smoothstep(.63,2.7,fwidth(rings));
        float wooden = amberGrain*vSplinterWood.w;
        albedo *= 1. + (grainSignal-.31)*.27*smoothGrain*wooden;
        albedo = mix(albedo,albedo*vec3(.55,.44,.75)+vec3(.04,.037,.09),uSplinterTurned*vSplinterWood.w*.65);
        shine *= mix(1.38,.64,wooden);
      `);
  };
  return { ...rig, turned };
}

export function draw(fine: boolean, hero = false): BufferGeometry {
  const n=fine?22:9, ball=new SphereGeometry(1,n,fine?15:6);
  const peg=new CylinderGeometry(1,1,1,n), oval=new CylinderGeometry(.92,1,1,n);
  const line=new TorusGeometry(1,.105,fine?8:5,fine?30:12), box=new BoxGeometry();
  const p:Piece[]=[];
  const wood=(at:Point,size:Point,color:string,bone:number,turn?:Point)=>p.push({shape:ball,at,size,color,bone,turn});
  const torso=carving([[-.83,.61],[-.93,1.13],[-.82,1.69],[-.69,2.11],[.67,2.12],[.85,1.94],[.88,1.44],[.91,.82],[.67,.58]],.69,.11,fine);
  const faceBoard=carving([[-.75,1.96],[-.84,2.2],[-.84,2.76],[-.68,3.108],[-.44,3.215],[-.13,3.17],[.15,3.22],[.57,3.19],[.73,3.02],[.83,2.68],[.78,2.03],[.62,1.91]],.76,.12,fine);
  p.push({shape:torso,color:WOOD.maple,bone:J.body},{shape:faceBoard,color:WOOD.pine,bone:J.head});
  wood([0,1.37,0.43],[0.52,0.64,0.139],WOOD.amber,J.body);

  // Small rounded saw notches keep the flat board silhouette legible when he turns.
  const tooth=carving([[-0.075,-0.135],[0.066,-0.133],[0.21,-0.047],[0.05,0.13],[-0.07,0.103]],.43,.026,fine);
  for (const side of [-1,1]) {
    for (let i=0;i<5;i++) {
      p.push({shape:tooth,at:[(0.815-0.016*i)*side,1.01+i*.205,0.169],turn:[0,side<0?Math.PI:0,-0.14],color:i%2?WOOD.amber:WOOD.cut,bone:J.body});
    }
    const arm=side>0?J.armL:J.armR, foot=side>0?J.legL:J.legR, x=0.909*side;
    wood([x,1.502,0.006],[0.225,0.416,0.253],WOOD.cut,arm,[0,-0.1*side,0.17*side]);
    wood([1.006*side,1.205,0.15],[0.242,0.222,0.253],WOOD.amber,arm);
    wood([1.025*side,1.005,0.184],[0.221,0.198,0.223],WOOD.pine,arm);
    for (let j=0;j<3;j++) wood([side*1.024+(j-1)*.094,0.942,0.329-Math.abs(j-1)*.027],[0.051,0.068,0.098],WOOD.pale,arm);
    p.push({shape:peg,at:[1.0*side,1.17,0.147],size:[0.23,0.145,0.225],turn:[0.23,-0.1*side,0.18*side],color:WOOD.deep,bone:arm});
    for (const z of [0.36,0.312]) wood([1.006*side,1.171+(z-0.34)*2,z],[.064,.037,.043],WOOD.brass,arm);

    wood([.46*side,.47,-.044],[.225,.316,.281],WOOD.dark,foot);
    wood([.472*side,.231,.228],[.33,.225,.456],WOOD.cut,foot,[0,.105*side,0]);
    wood([.485*side,.116,.258],[.329,.106,.457],WOOD.dark,foot,[0,.105*side,0]);
    wood([.457*side,.197,.592],[.306,.154,.144],WOOD.pale,foot,[0,.112*side,0]);
    for (let j=0;j<3;j++) wood([.457*side+(.13*(j-1)),.276,.636],[.042,.033,.066],WOOD.brass,foot);
  }

  // He wears a leather workshop belt with a rounded buckle and a pencil in the pocket.
  p.push(
    {shape:peg,at:[0,1.154,0.02],size:[.92,.205,.52],color:WOOD.leather,bone:J.body},
    {shape:line,at:[0,1.254,0.02],size:[.884,.501,.14],turn:[Math.PI/2,0,0],color:"#ad5e43",bone:J.body},
    {shape:line,at:[0,1.059,0.02],size:[.884,.501,.145],turn:[Math.PI/2,0,0],color:"#bc704a",bone:J.body},
    {shape:carving([[-.227,1.014],[-.237,1.29],[.23,1.303],[.243,1.029]],.058,.042,fine),at:[0,0,.563],color:WOOD.brass,bone:J.body},
    {shape:carving([[-.157,1.077],[-.162,1.228],[.131,1.233],[.157,1.083]],.038,.02,fine),at:[0,0,.616],color:"#533640",bone:J.body},
    {shape:box,at:[.005,1.154,.646],size:[.183,.044,.026],color:WOOD.brass,bone:J.body},
    {shape:carving([[.38,.96],[.34,1.32],[.62,1.34],[.76,1.26],[.73,.95]],.101,.06,fine),at:[0,0,.563],color:WOOD.teal,bone:J.body},
    {shape:carving([[-.74,.97],[-.75,1.23],[-.57,1.31],[-.41,1.21],[-.43,.965]],.10,.056,fine),at:[0,0,.45],color:"#965548",bone:J.body},
  );
  const pocketRivet = new SphereGeometry(1, fine?12:6, fine?7:4);
  for (const side of [-1,1]) {
    p.push({shape:pocketRivet,at:[side*.62,1.236,.663],size:[.045,.046,.036],color:WOOD.brass,bone:J.body});
    for (let i=0;i<5;i++) p.push({shape:box,at:[side*(.31+i*.104),1.074,.532-.022*i],size:[.036,.023,.034],turn:[0,0,-side*.34],color:"#ecaa76",bone:J.body});
  }
  p.push(
    {shape:new CapsuleGeometry(.048,.39,4,fine?12:7),at:[.571,1.408,.619],turn:[0,0,-.203],color:"#f3b753",bone:J.badge},
    {shape:oval,at:[.624,1.627,.621],size:[.041,.079,.042],turn:[0,0,-.203],color:"#e98589",bone:J.badge},
  );

  // A crosshatched paddle tail is a separate carved piece.
  wood([.51,.43,-.971],[.522,.132,.833],WOOD.dark,J.tail,[.148,-.59,0]);
  wood([.53,.475,-.992],[.456,.104,.783],WOOD.cut,J.tail,[.145,-.59,0]);
  for (const skew of [-1,1]) for(let i=-2;i<=2;i++){
    const x=i*.137, z=-1.048+skew*x*.26;
    wood([.548+x*.83,.609-(Math.abs(i)*.012),z+x*.55],[.024,.016,.335-Math.abs(i)*.047],"#965839",J.tail,[.13,-.59+skew*.59,0]);
  }

  // The jaw and two immense buck teeth stay clear of the expressive eyes.
  for (const side of [-1,1]) {
    wood([side*.587,3.164,-.017],[.249,.234,.229],WOOD.cut,J.head,[0,0,side*-.26]);
    wood([side*.589,3.167,.15],[.158,.134,.106],WOOD.pale,J.head);
    wood([side*.256,2.383,.654],[.375,.226,.333],WOOD.pale,J.head,[0,side*.12,side*.13]);
    wood([side*.428,2.403,.882],[.056,.046,.022],WOOD.berry,J.head);
    for (let j=0;j<3;j++) wood([side*(.449+j*.052),2.319+j*.027,.871-.033*j],[.027,.028,.022],WOOD.cut,J.head);
    const x=side*.118;
    p.push({shape:carving([[-.103,-.162],[.096,-.17],[.114,.159],[-.112,.164]],.085,.031,fine),at:[x,2.095,.934],turn:[-.091,0,.035*side],color:WOOD.white,bone:J.head});
  }
  wood([0,2.15,.696],[.352,.184,.216],"#583142",J.head);
  wood([0,2.033,.716],[.345,.136,.22],WOOD.maple,J.jaw);
  wood([0,2.112,.789],[.217,.052,.14],"#c47978",J.jaw);
  p.push({shape:carving([[-.223,.075],[0,.159],[.227,.08],[.125,-.07],[-.112,-.079]],.091,.047,fine),at:[0,2.532,.912],color:"#4b3241",bone:J.head});
  wood([-.085,2.597,.972],[.052,.029,.029],"#b78ca3",J.head);
  p.push(...face(fine).pieces);

  if(hero){
    const cape=carving([[-.46,1.97],[.47,1.97],[.68,.88],[.32,.73],[-.09,.78],[-.65,.68]],.034,.025,fine);
    p.push({shape:cape,at:[0,0,-.512],turn:[.09,0,-.04],color:WOOD.cape,bone:J.cape});
    const star=Array.from({length:10},(_,i)=>{
      const a=Math.PI/2+i*Math.PI/5,r=i%2?.102:.229;
      return [r*Math.cos(a),r*Math.sin(a)] as const;
    });
    p.push({shape:carving(star,.031,.017,fine,.09),at:[.013,1.382,-.689],color:WOOD.brass,bone:J.cape});
    wood([0,1.888,.539],[.291,.054,.09],WOOD.cape,J.body);
    wood([0,1.893,.612],[.083,.076,.063],WOOD.brass,J.body);
  }
  return piecesOf(p);
}

export function drawMask(fine: boolean): BufferGeometry {
  const rim=new TorusGeometry(1,.16,fine?8:5,fine?28:13), bead=new SphereGeometry(1,fine?18:10,8), color="#394367", bits:Piece[]=[];
  for(const side of [-1,1]) {
    bits.push({shape:rim,at:[side*.307,2.728,.687],size:[.235,.265,.17],turn:[0,side*.18,-.11*side],color,bone:J.head},
      {shape:bead,at:[side*.538,2.732,.582],size:[.16,.083,.172],turn:[0,.3*side,0],color,bone:J.head});
  }
  bits.push({shape:bead,at:[0,2.714,.687],size:[.141,.068,.052],color,bone:J.head});
  return piecesOf(bits);
}
