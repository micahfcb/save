/** A towering patchwork quilt with a burst seam at the summit. Red and
 * orange ribbons stream out between rolled-up cushions as he sneezes. */
import { BoxGeometry, CylinderGeometry, ExtrudeGeometry, Shape, SphereGeometry, TorusGeometry } from "three";
import { createFace, FACE } from "../../bricks/face.ts";
import { piecesOf, type Piece } from "../../bricks/pieces.ts";
export const J={body:0,head:1,armL:2,armR:3,legL:4,legR:5,cape:6,banner:7};
export const JOINT=[[0,.507,0],[0,1.291,0],[.988,1.32,0],[-.988,1.32,0],[.617,.49,0],[-.617,.49,0],[0,1.4,-.711],[0,2.42,0]] as const;
export const JOINTS=JOINT.length+FACE,TALL=3.58;
const dark="#312044", blue="#35375e", plum="#793e68", sky="#6778b5", scarlet="#e93832", gold="#ffa627", piping="#fff1aa", teal="#17b99c";
export const face=(fine=true)=>createFace({first:JOINT.length,at:[0,1.591,.851],eye:.235,apart:.342,skin:plum,brow:dark,dark,mouth:{down:.431,wide:.189,out:.103},fine});
type P=[number,number,number];
export function draw(fine:boolean,hero=false,turned=false){
  const p:Piece[]=[],rug=new BoxGeometry(),cushion=new SphereGeometry(1,fine?16:9,fine?11:6),disc=new CylinderGeometry(1,1,1,12);
  const put=(bone:number,shape:Piece["shape"],at:P,size:P,color:string,turn:P=[0,0,0],glow=0)=>p.push({bone,shape,at,size,color,turn,glow});
  const h=J.head, edge=turned?"#c695ef":gold, cap=hero?teal:scarlet,patch=turned?dark:blue;
  put(0,cushion,[0,.594,0],[1.602,.487,1.01],patch);
  // Individual gores, bound with bias tape down every other edge.
  for(let j=0;j<12;j++){
    const a=j*Math.PI/6;
    const panel=new CylinderGeometry(.653,1.586,1.792,4,1,false,a-.259,.518);
    put(h,panel,[0,1.427,0],[1,1,.725],[plum,patch,sky,patch][j%4]);
    for(let i=0;i<5;i++){
      const t=a+.26,r=1.494-.182*i;
      put(h,rug,[r*Math.sin(t),.736+i*.35,.73*r*Math.cos(t)],[.038,.134,.061],piping,[-.403,t,.04]);
    }
    put(0,cushion,[1.42*Math.sin(a),.487,.902*Math.cos(a)],[.378,.183,.231],j%2?sky:plum,[0,a,0]);
  }
  put(h,cushion,[0,1.514,.568],[.894,.57,.347],plum);
  put(h,new TorusGeometry(.667,.181,7,22),[0,2.246,0],[1,1,.872],dark,[1.571,0,0]);
  put(h,disc,[0,2.334,0],[.684,.161,.682],cap);
  put(h,new TorusGeometry(.694,.089,6,22),[0,2.396,0],[1,1,.932],edge,[1.571,0,0]);
  put(h,disc,[0,2.422,0],[.547,.033,.546],dark);
  // Double-sided silk streamers. Twisted tongues curl away from the vent.
  for(let j=-2;j<=2;j++){
    const high=[.69,.879,1.324,.799,.639][j+2],dir=j<0?-1:1;
    const ribbon=new Shape();
    ribbon.moveTo(-.117,0);
    ribbon.bezierCurveTo(-.16,.44,-.547,.45,-.219,1);
    ribbon.bezierCurveTo(-.258,.649,.278,.593,.123,0);
    ribbon.lineTo(-.117,0);
    const silk=new ExtrudeGeometry(ribbon,{depth:.066,bevelEnabled:false,curveSegments:6});
    put(J.banner,silk,[.169*j,2.357,.111*(2-Math.abs(j))],[.969,high,1],j%2?edge:cap,[.121,dir<0?0:Math.PI,-.304*j],.063);
    put(J.banner,silk,[.169*j,2.357,.089+.111*(2-Math.abs(j))],[.67,high*.832,.39],j%2?scarlet:edge,[.121,dir<0?0:Math.PI,-.304*j],.083);
  }
  // Cross-stitches and a patch sewn over the split front seam.
  put(h,rug,[.448,.846,.928],[.439,.424,.084],teal,[-.341,.218,.28]);
  for(const sign of [-1,1])put(h,rug,[.462,.849,.984],[.05,.344,.073],piping,[-.313,.184,.851*sign]);
  for(let i=0;i<9;i++){
    const t=(i-4)*.247;
    put(h,rug,[.778*Math.sin(t),2.287,.783*Math.cos(t)],[.12,.044,.05],piping,[0,t,.296]);
  }
  put(h,cushion,[0,1.411,1.008],[.227,.157,.116],scarlet);
  for(const s of [-1,1]){
    const leg=s===1?4:5,arm=s===1?2:3;
    put(h,cushion,[.646*s,1.369,.801],[.132,.061,.072],edge,[0,.13*s,0]);
    put(arm,cushion,[1.339*s,1.178,.102],[.532,.326,.319],patch,[0,0,-s*.414]);
    put(arm,disc,[1.633*s,1.001,.148],[.359,.208,.365],edge,[0,0,s*.991]);
    put(arm,cushion,[1.819*s,.894,.258],[.387,.361,.396],cap);
    for(let i=-2;i<=2;i++)put(arm,rug,[s*(1.812+i*.109),.987,.604-.023*Math.abs(i)],[.055,.042,.059],piping,[0,0,-s*.3]);
    put(arm,cushion,[1.716*s,.984,.554],[.184,.199,.158],cap);
    put(leg,cushion,[.617*s,.205,.226],[.481,.223,.523],dark);
    put(leg,cushion,[.617*s,.221,.555],[.441,.163,.278],cap);
  }
  if(hero)put(J.cape,rug,[0,1.061,-.924],[1.83,1.278,.137],scarlet,[.276,0,.081]);
  p.push(...face(fine).pieces);
  return piecesOf(p);
}
export function bubble(){
  const ball=new SphereGeometry(1,16,12);
  return piecesOf([{shape:ball,color:gold,glow:.253},
    {shape:ball,at:[-.334,.565,.702],size:[.218,.127,.123],color:piping,glow:.37},
    {shape:ball,at:[.352,-.347,.775],size:[.267,.127,.139],color:scarlet}]);
}
