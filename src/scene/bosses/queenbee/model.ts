/** Carved from stacked wax tablets, like the lanterns in the hive. */
import { BoxGeometry, CylinderGeometry, ExtrudeGeometry, Shape, SphereGeometry, TorusGeometry } from "three";
import { createFace, FACE } from "../../bricks/face.ts";
import { piecesOf, type Piece } from "../../bricks/pieces.ts";

export const J={body:0,head:1,armL:2,armR:3,legL:4,legR:5,cape:6,l:7,r:8};
export const JOINT=[[0,.62,0],[0,1.56,.06],[.61,1.43,.02],[-.61,1.43,.02],[.33,.6,0],[-.33,.6,0],[0,1.38,-.45],[.35,1.46,-.38],[-.35,1.46,-.38]] as const;
export const TALL=3.19, JOINTS=JOINT.length+FACE;
const black="#321c3c", plum="#6f2d59", gold="#ffb228", pollen="#ffde51", ivory="#fff4cc", orange="#dc521d", red="#e33851", mint="#79efd2";
export const face=(fine=true)=>createFace({first:JOINT.length,at:[0,2.05,.585],eye:.204,apart:.253,skin:gold,brow:black,dark:black,mouth:{down:.30,wide:.198,out:.043},fine});

function stamp(points:number[][]){
  const path=new Shape();
  points.forEach(([x,y],i)=>i?path.lineTo(x,y):path.moveTo(x,y));path.closePath();
  return new ExtrudeGeometry(path,{depth:.085,bevelEnabled:true,bevelSize:.019,bevelThickness:.023,bevelSegments:1});
}

export function draw(fine:boolean,hero=false,turned=false){
  const p:Piece[]=[],hex=new CylinderGeometry(1,1,1,6),square=new BoxGeometry(),bead=new SphereGeometry(1,fine?14:9,fine?9:6);
  const disk=new CylinderGeometry(1,1,1,fine?16:10);
  type P=[number,number,number];
  const put=(bone:number,shape:Piece["shape"],at:P,size:P,color:string,turn:P=[0,0,0],glow=0)=>p.push({bone,shape,at,size,color,turn,glow});
  const h=J.head, wax=turned?"#a096ce":gold, shell=turned?"#534278":black;
  // Wide striped bell and a hem of pendant drops.
  for(const [i,r] of [.92,.93,.86,.73,.52,.62].entries()){
    put(0,new CylinderGeometry(r*.87,r,1,12),[0,.51+i*.16,-.05],[1,.195,.83],i%2?shell:wax);
  }
  for(let i=0;i<12;i++){
    const a=i*Math.PI/6, len=.088+.09*(1+Math.cos(a*5));
    put(0,bead,[Math.sin(a)*.836,.49-len*.31,Math.cos(a)*.70-.05],[.119,len,.11],i%2?wax:pollen);
  }
  put(0,hex,[0,1.48,0],[.72,.27,.61],shell);
  put(0,hex,[0,1.43,.57],[.195,.08,.195],pollen,[1.57,0,0]);
  put(0,hex,[0,1.43,.628],[.125,.06,.125],hero?mint:red,[1.57,0,0],.24);
  // A molten collar laps over the dark layers, forming uneven wax runs.
  for(let i=-3;i<=3;i++){
    const a=i*.411, l=[.18,.109,.286,.143,.074,.227,.108][i+3];
    const x=.645*Math.sin(a), z=.543*Math.cos(a)-.027;
    put(0,bead,[x,1.223-l*.43,z],[.089,l,.083],pollen,[0,0,.13*Math.sin(a*3)]);
    put(0,bead,[x-.014,1.185-l*.86,z+.076],[.023,.042,.015],ivory);
  }
  // Faceted bob, a honey-drop fringe and tall, cut-out crown.
  put(h,hex,[0,2,-.075],[.948,.86,.73],shell,[0,.524,0]);
  put(h,bead,[0,1.994,.31],[.699,.542,.371],wax);
  put(h,hex,[0,2.447,-.018],[.895,.145,.772],plum,[0,.524,0]);
  put(h,hex,[0,2.53,0],[.797,.10,.69],wax,[0,.524,0]);
  put(h,stamp([[-.48,0],[-.61,.46],[-.23,.245],[0,.679],[.236,.268],[.59,.457],[.468,0]]),[0,2.496,.34],[1,1,1],pollen,[0,0,.045]);
  put(h,hex,[0,2.745,.477],[.134,.079,.153],red,[1.57,0,0],.17);
  put(h,bead,[0,2.826,.521],[.041,.032,.013],ivory);
  const wing=stamp([[0,0],[.22,.54],[.72,1.036],[1.33,1.102],[1.24,.52],[.83,.21]]);
  for(const s of [-1,1]){
    const arm=s===1?2:3,leg=s===1?4:5,fan=s===1?7:8;
    put(h,bead,[s*.61,2.28,.275],[.265,.365,.28],shell,[0,0,s*.45]);
    put(h,bead,[s*.512,1.842,.538],[.123,.063,.033],"#f4744a");
    put(h,hex,[s*.763,1.75,.25],[.138,.11,.187],mint,[1.57,0,0],.16);
    put(h,disk,[s*.816,2.656,-.02],[.037,.789,.037],shell,[0,0,-s*.61]);
    put(h,bead,[s*1.041,2.97,-.02],[.125,.13,.12],shell);
    put(h,bead,[s*1.04,3.009,.074],[.063,.045,.053],pollen);
    const rot:P=[0,s===1?0:Math.PI,0];
    for(const j of [0,1]){
      const k=j?.73:1, at:P=[s*.35,1.41,-.43];
      for(const [i,c] of [plum,ivory,mint].entries()){
        put(fan,wing,[at[0]+s*.084*i,at[1]+(j?-.05:.073)*i,at[2]+.08*i],[k*(1-i*.129),k*(1-i*.135),.79],c,[0,rot[1],j?-.774:0],.06*i);
      }
    }
    // Ribs pressed into the thin translucent wing panels.
    for(let i=0;i<3;i++){
      const rise=.473+.142*i;
      put(fan,disk,[s*(.854+.069*i),1.642+.093*i,-.166],[.022,.39+.117*i,.025],ivory,[0,0,-s*rise],.14);
    }
    put(arm,bead,[s*.683,1.381,.096],[.254,.238,.257],hero?red:plum);
    put(arm,disk,[s*.916,1.189,.195],[.089,.633,.093],shell,[-.34,0,s*.73]);
    put(arm,bead,[s*1.10,1.007,.29],[.187,.189,.166],wax);
    put(arm,bead,[s*.999,1.043,.4],[.087,.107,.097],pollen);
    put(leg,disk,[.33*s,.323,.016],[.091,.521,.09],shell);
    put(leg,bead,[s*.331,.146,.128],[.192,.161,.266],plum);
    put(leg,hex,[s*.331,.17,.341],[.08,.075,.08],wax,[1.57,0,0]);
  }
  if(!hero){
    // Rolled newspaper, a scarlet band, the loose outside page and ink columns.
    const arm=J.armL;
    put(arm,disk,[1.169,1.41,.358],[.133,1.41,.132],ivory,[0,0,-.18]);
    put(arm,disk,[1.176,1.391,.358],[.146,.129,.142],red,[0,0,-.18]);
    put(arm,disk,[1.297,2.099,.36],[.085,.035,.083],black,[0,0,-.18]);
    put(arm,square,[1.408,1.787,.343],[.282,.595,.073],ivory,[0,0,-.18]);
    for(let i=0;i<5;i++)put(arm,square,[1.306+i*.018,1.54+i*.1,.46],[i===4?.28:.232,.042,.029],i===4?red:plum,[0,0,-.18]);
  }else{
    put(J.cape,stamp([[-.28,.02],[-.93,-1.1],[0,-.78],[.93,-1.1],[.28,.02]]),[0,1.55,-.79],[1,1,1],red);
    if(turned)put(h,bead,[0,2.032,.555],[.748,.277,.086],plum);
  }
  p.push(...face(fine).pieces);
  return piecesOf(p);
}
export function puddle(){
  const base=new CylinderGeometry(.91,1,.135,6);
  return piecesOf([{shape:base,color:orange},{shape:base,at:[0,.067,0],size:[.923,.85,.92],color:gold,glow:.27},
    {shape:new TorusGeometry(.61,.038,4,18),at:[0,.146,0],turn:[Math.PI/2,0,0],color:ivory,glow:.34}]);
}
