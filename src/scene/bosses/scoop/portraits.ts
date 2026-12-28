/** Phone-sized cards track the three scoops as they shrink and drop. */
import { CircleGeometry, Group, IcosahedronGeometry, Mesh, RingGeometry, SphereGeometry } from "three";
import type { V3 } from "../../../contract.ts";
import { matte, piecesOf } from "../../bricks/pieces.ts";
import type { Portraits } from "../../cast/dev/faces.ts";
import { createIce } from "./ice.ts";

const from:V3=[2.65,4.36,9.75],to:V3=[0,2.66,.21];

function button():Group{
  const root=new Group(), disc=new CircleGeometry(.91,44).rotateX(-Math.PI/2), ring=new RingGeometry(.83,.91,44).rotateX(-Math.PI/2);
  const crystal=new IcosahedronGeometry(1,0), chips=new SphereGeometry(1,12,8), ice=createIce();
  root.add(new Mesh(piecesOf([
    {shape:disc,at:[0,0,0],color:"#536a9e"},
    {shape:ring,at:[0,.012,0],color:"#b8efea",glow:.25},
    {shape:crystal,at:[-.23,.269,-.19],size:[.126,.332,.139],turn:[.29,.37,.40],color:"#b6e7f5",glow:.17},
    {shape:crystal,at:[.042,.195,-.34],size:[.120,.276,.122],turn:[-.34,-.28,-.31],color:"#8fd0ef",glow:.23},
    {shape:crystal,at:[.242,.14,.15],size:[.105,.235,.109],turn:[.31,.48,-.18],color:"#c1f0ec",glow:.20},
    {shape:crystal,at:[.382,.089,-.21],size:[.087,.129,.084],turn:[-.25,.48,-.32],color:"#d3f8f1",glow:.20},
    {shape:chips,at:[-.49,.068,.19],size:[.07,.06,.066],color:"#dbedf9",glow:.20},
    {shape:chips,at:[.05,.052,.51],size:[.053,.038,.058],color:"#e5f6f0",glow:.21},
  ]),matte({rim:.68,gloss:.53,tight:39})));
  ice.root.position.y=.023;
  ice.root.scale.set(.76,1,.76);
  ice.frost(1,0);
  root.add(ice.root);
  return root;
}
export const portraits:Portraits={
  faces:{
    1:{act:"ready",t:.41,dur:3.0,from,to,fov:36.6,x:{melted:0,scoop:0,heat:0}},
    2:{act:"melt",t:.44,dur:1.55,stage:2,from:[2.36,3.51,8.55],to:[0,1.91,.19],fov:32.8,x:{melted:1,scoop:1,heat:.34}},
    3:{act:"melt",t:.81,dur:1.55,stage:3,from:[1.35,2.42,5.55],to:[0,1.11,.24],fov:27.6,x:{melted:2,scoop:2,heat:.54}},
    dizzy:{act:"dizzy",t:.57,dur:9,stage:3,from:[1.21,1.95,4.91],to:[0,.93,.19],fov:26.9,x:{melted:3,scoop:2,heat:1}},
  },
  hero:{mid:.52,high:1.36,turn:.36},
  turned:{mid:.53,high:1.36,turn:.26},
  things:{"scoop-power":{make:button,from:[2.28,3.59,4.42],to:[0,.18,0],fov:20.7}},
};
