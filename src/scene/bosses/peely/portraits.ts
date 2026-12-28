/** Holographic face cards, including a hand-sized sample of the star sticker power. */
import { CircleGeometry, Group, Mesh, SphereGeometry } from "three";
import type { V3 } from "../../../contract.ts";
import { matte, piecesOf } from "../../bricks/pieces.ts";
import type { Portraits } from "../../cast/dev/faces.ts";
import { CENTER, createDecal } from "./foil.ts";

const from:V3=[-2.26,2.74,7.93],to:V3=[0,1.83,.19];
function badge():Group {
  const root=new Group(), tile=createDecal(true), circle=new CircleGeometry(.82,44), sphere=new SphereGeometry(1,12,7);
  root.add(new Mesh(piecesOf([
    {shape:circle,at:[0,0,-.42],color:"#e9cb9d"},
    {shape:circle,at:[0,0,-.409],size:[.92,.92,1],color:"#4b4683"},
    {shape:sphere,at:[-.63,.40,-.21],size:[.054,.054,.026],color:"#f7dda4",glow:.28},
    {shape:sphere,at:[-.47,.60,-.21],size:[.031,.028,.017],color:"#fff3c6",glow:.35},
    {shape:sphere,at:[.62,-.48,-.21],size:[.044,.047,.028],color:"#a4eee8",glow:.28},
  ]),matte({rim:.43,gloss:.25})));
  const shown=new Group();
  tile.root.position.y=-CENTER;
  tile.peel([.36,-1,-1,.03],.15);
  shown.add(tile.root);
  shown.rotation.set(-.11,-.22,-.20);
  shown.scale.setScalar(.408);
  shown.position.set(.016,.032,.12);
  root.add(shown);
  return root;
}

export const portraits:Portraits={
  faces:{
    1:{act:"ready",t:.48,dur:3,from,to,fov:31.6,x:{left:0,right:0,corner:-1,peel:0}},
    2:{act:"pulling",t:.72,dur:1.08,stage:2,from:[2.08,2.92,7.93],to,fov:31.8,x:{left:0,right:0,corner:1,peel:.72}},
    3:{act:"peel-off",t:.32,dur:.8,stage:3,from:[-1.7,2.97,8.10],to,fov:33.2,x:{left:.81,right:.88,corner:1,peel:.88}},
    dizzy:{act:"dizzy",t:.48,dur:9,stage:3,from:[-.92,2.90,8.06],to,fov:33.3,x:{left:.45,right:.69,corner:-1,peel:0}},
  },
  hero:{mid:.51,high:1.44,turn:.34},
  turned:{mid:.51,high:1.44,turn:.22},
  things:{"peely-power":{make:badge,from:[.28,.49,6.19],to:[0,.015,0],fov:17.5}},
};
