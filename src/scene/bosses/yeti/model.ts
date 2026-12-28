/** Carl is a living slab of glacier ice. Long facets on his shoulders and
 * beard catch the same turquoise and lilac aurora as the cut ice rink. */
import { BoxGeometry, CylinderGeometry, IcosahedronGeometry, OctahedronGeometry, TorusGeometry } from "three";
import { createFace, FACE } from "../../bricks/face.ts";
import { piecesOf, type Piece } from "../../bricks/pieces.ts";
export const J={body:0,head:1,armL:2,armR:3,legL:4,legR:5,cape:6};
export const JOINT=[[0,.72,0],[0,1.952,0],[.82,1.84,0],[-.82,1.84,0],[.445,.816,0],[-.445,.816,0],[0,1.74,-.599]] as const;
export const TALL=3.58,JOINTS=JOINT.length+FACE;
const snow="#ecfdff", blue="#285b9c", navy="#13204a", frost="#6fceff", mint="#72ffe5", dusk="#b593fb", plum="#553774", red="#e33251", peach="#ff8b54";
export const face=(fine=true)=>createFace({first:JOINT.length,at:[0,2.465,.736],eye:.209,apart:.279,skin:blue,brow:navy,dark:navy,mouth:{down:.367,wide:.211,out:.054},fine});
type P=[number,number,number];
export function draw(fine:boolean,hero=false,turned=false){
  const p:Piece[]=[], box=new BoxGeometry(),rock=new IcosahedronGeometry(1), ice=new OctahedronGeometry(1), disk=new CylinderGeometry(1,1,1,8);
  const put=(bone:number,shape:Piece["shape"],at:P,size:P,color:string,turn:P=[0,0,0],glow=0)=>p.push({bone,shape,at,size,color,turn,glow});
  const h=J.head,sky=turned?plum:blue,white=turned?dusk:snow,scarf=hero?peach:red;
  put(0,new CylinderGeometry(1.205,.68,1.286,7),[0,1.412,-.051],[1,1,.66],frost,[0,.448,0]);
  put(0,rock,[0,1.419,.314],[.853,.804,.511],white);
  put(h,rock,[0,2.459,-.054],[1.086,.89,.855],white);
  put(h,disk,[0,2.37,.507],[.76,.348,.607],sky,[1.57,0,0]);
  // Chiselled beard. The tips are offset instead of mirrored.
  for(let i=-4;i<=4;i++){
    const j=i+4, x=.178*i, l=[.381,.352,.511,.424,.613,.478,.422,.411,.373][j];
    put(h,ice,[x,1.747+.017*i*i,.714-.019*i*i],[.213,l,.219], [frost,white,mint,white,white,frost,white,dusk,white][j],[.22,.233*i,.115*i],.047);
  }
  put(h,rock,[0,2.224,.851],[.237,.113,.142],navy);
  for(const s of [-1,1]){
    const arm=s===1?2:3,leg=s===1?4:5;
    // Scarves for the champions, red race numbers for the rivals.
    put(arm,rock,[s*1.08,1.723,0],[.636,.697,.615],white);
    for(let j=0;j<4;j++){
      put(arm,ice,[s*(1.13+.138*j),1.846-.138*j,.197],[.323,.566,.306],[white,mint,frost,white][j],[.156,.446*j,-s*(.511+.275*j)],.029);
    }
    put(arm,disk,[s*1.473,1.146,.213],[.344,.462,.386],sky,[-.3,0,s*.28]);
    put(arm,disk,[s*1.544,.971,.257],[.422,.237,.424],scarf,[-.3,0,s*.28]);
    put(arm,rock,[s*1.61,.689,.333],[.508,.486,.482],sky);
    put(arm,rock,[s*1.373,.815,.657],[.24,.247,.231],frost);
    // Headphones with the glint of glacier ice.
    put(h,disk,[s*.945,2.419,.038],[.449,.312,.488],navy,[0,0,1.57]);
    put(h,disk,[s*1.049,2.419,.038],[.39,.292,.439],scarf,[0,0,1.57]);
    put(h,ice,[s*1.214,2.419,.038],[.175,.277,.235],mint,[.23,.051,0],.17);
    put(h,ice,[s*.656,2.967,.166],[.302,.609,.279],mint,[.08,-.063,-s*.811]);
    put(h,ice,[s*.359,2.97,.366],[.264,.572,.338],white,[-.11,.164,-s*.63]);
    put(leg,rock,[s*.445,.658,0],[.417,.482,.388],frost);
    put(leg,box,[s*.445,.354,.174],[.588,.347,.916],navy);
    put(leg,box,[s*.445,.438,.231],[.592,.141,.821],scarf);
    put(leg,box,[s*.445,.099,.15],[.132,.201,1.148],mint);
    put(leg,box,[s*.445,.137,.705],[.139,.185,.31],white,[-.49,0,0]);
    for(let n=0;n<3;n++)put(leg,box,[s*.445,.519,.272+n*.133],[.378,.056,.045],white);
  }
  put(h,new TorusGeometry(.946,.104,5,16,Math.PI),[0,2.388,.054],[1,1,1],scarf);
  put(h,ice,[0,3.137,.148],[.32,.517,.391],frost,[.15,0,.294]);
  if(hero){
    put(6,box,[0,1.274,-.726],[1.461,1.231,.125],red,[.14,0,.06]);
    put(6,ice,[0,1.29,-.82],[.303,.514,.099],mint);
  }
  p.push(...face(fine).pieces);
  return piecesOf(p);
}
export function snowball(){
  const p:Piece[]=[{shape:new IcosahedronGeometry(.94,1),color:snow}],gem=new OctahedronGeometry();
  for(let i=0;i<7;i++){
    const t=i*6.283/7;
    p.push({shape:gem,at:[Math.cos(t)*.761,Math.sin(t)*.761,.416],turn:[0,0,t],size:[.376,.206,.331],color:[mint,frost,dusk][i%3]});
  }
  return piecesOf(p);
}
