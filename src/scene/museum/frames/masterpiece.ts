/** The finished picture echoes the frame hero in lapis, red lacquer and gold leaf. */
import { BoxGeometry, CatmullRomCurve3, IcosahedronGeometry, TubeGeometry, Vector3, type BufferGeometry } from "three";
import { cast, moulding, profile, type Point } from "../../bosses/emptyframe/moulding.ts";
import { frameOf, type Piece } from "./kit.ts";

const GOLD="#dbab62", PALE="#f9d898", LAPIS="#274568", WINE="#77425e", VERMILION="#ad655c";
const wire=(v:Point[],r:number,n:number)=>new TubeGeometry(new CatmullRomCurve3(v.map(p=>new Vector3(...p))),n,r,5);

export function frame():BufferGeometry{
  const p:Piece[]=moulding([0,0,.080],3.92,2.72,.321,true,["#392e48",GOLD,"#ffe1a9"])
    .map(p=>({shape:p.shape,at:[...p.at!],color:p.color,glow:.022}));
  const stone=new IcosahedronGeometry(1,0),box=new BoxGeometry(1,1,1);
  const blazon=profile([[-.469,-.044],[-.326,.069],[-.205,.105],[-.151,.037],[-.058,.105],[0,.222],
    [.059,.104],[.149,.046],[.205,.117],[.335,.078],[.477,-.046],[.333,-.112],[-.330,-.112]]);
  p.push({shape:cast(blazon,.055,true,.020),at:[0,1.336,.170],color:WINE});
  p.push({shape:stone,at:[0,1.459,.266],size:[.086,.107,.056],color:PALE});
  const chip=profile([[-.104,-.106],[-.183,.024],[-.031,.090],[.007,.161],[.153,.096],[.183,-.033],
    [.109,-.134],[.015,-.157]]);
  for(const side of [-1,1]){
    for(const up of [-1,1]){
      p.push({shape:cast(chip,.036,true,.021),at:[side*1.759,up*1.217,.309],
        turn:[0,0,side*up*.353],color:up>0?LAPIS:WINE});
      p.push({shape:stone,at:[side*1.800,up*1.215,.374],size:[.085,.068,.045],color:PALE});
      p.push({shape:wire([[side*1.246,up*1.220,.327],[side*1.373,up*1.272,.332],
        [side*1.513,up*1.181,.330],[side*1.597,up*1.228,.333]],.022,16),at:[0,0,0],color:VERMILION});
    }
    const line:Point[]=[[side*1.839,-.852,.330],[side*1.848,-.415,.331],
      [side*1.827,0,.338],[side*1.846,.424,.332],[side*1.838,.853,.330]];
    p.push({shape:wire(line,.018,19),at:[0,0,0],color:LAPIS});
    for(const i of [.27,.56,.84]){
      p.push({shape:stone,at:[side*i,1.222,.332],size:[.046,.041,.025],color:i>.5?LAPIS:WINE});
    }
  }
  p.push({shape:box,at:[0,-1.231,.336],size:[.579,.161,.065],color:LAPIS});
  const strokes=["#d586a5","#eac374","#7ccac0","#99a5da","#e89972"];
  for(const [i,color] of strokes.entries()){
    p.push({shape:box,at:[(i-2)*.086,-1.231,.387],size:[.044,.072+.012*(i%2),.030],turn:[0,0,(i-2)*.102],
      color,glow:.102});
  }
  return frameOf(p);
}
