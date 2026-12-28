/** A jelly trampoline with a flexible rim and a marked takeoff surface. */
import { CircleGeometry, CylinderGeometry, Group, Mesh, Shape, ShapeGeometry, TorusGeometry } from "three";
import { matte, piecesOf } from "../../bricks/pieces.ts";
import { GOLD, PALE } from "./crown.ts";
import { gelMaterial, gelPoint, GREEN, mold, type Gel } from "./gel.ts";

export const PAD_HEIGHT=.51;
export function arrow():ShapeGeometry {
  const s=new Shape();
  s.moveTo(-.12,-.39);s.lineTo(.12,-.39);s.lineTo(.12,.07);s.lineTo(.32,.07);s.lineTo(0,.42);
  s.lineTo(-.32,.07);s.lineTo(-.12,.07);s.closePath();
  return new ShapeGeometry(s);
}

export function createJellyPad(fine:boolean,color=GREEN) {
  const root=new Group(), jelly=gelMaterial(PAD_HEIGHT,color), n=fine?49:26;
  const body=new Mesh(mold(fine,PAD_HEIGHT,.970,true),jelly.material);
  const foot=new Mesh(piecesOf([
    {shape:new CylinderGeometry(.942,.922,.066,n),at:[0,.035,0],color:"#57965d"},
    {shape:new TorusGeometry(.885,.048,6,n),at:[0,.069,0],turn:[Math.PI/2,0,0],color:"#9ad979"},
  ]),matte({rim:.49,gloss:.35}));
  const faceMat=matte({rim:.63,gloss:.47});
  const mark=new Mesh(piecesOf([
    {shape:new TorusGeometry(.743,.022,7,n),at:[0,0,0],turn:[Math.PI/2,0,0],color:GOLD,glow:.27},
    {shape:new TorusGeometry(.636,.018,6,n),at:[0,.002,0],turn:[Math.PI/2,0,0],color:"#d3ef8c",glow:.24},
    {shape:new CircleGeometry(.421,n).rotateX(-Math.PI/2),at:[0,-.003,0],color:"#8bc95d",glow:.19},
    {shape:arrow().rotateX(-Math.PI/2),at:[0,.009,0],size:[.75,1,.75],color:PALE,glow:.43},
  ]),faceMat);
  root.name="jelly trampoline";
  body.name="jelly pad skirt";
  body.frustumCulled=mark.frustumCulled=foot.frustumCulled=false;
  body.renderOrder=1;
  root.add(foot,mark,body);
  return {
    root,
    shape(g:Gel,glow=0,opacity=1){
      jelly.shape(g,opacity,glow);
      mark.position.set(...gelPoint([0,PAD_HEIGHT*1.037,0],g,PAD_HEIGHT));
      mark.scale.setScalar(1+(1-g.squash)*.19);
      mark.rotation.z=.18*g.wave*Math.sin(g.phase);
      faceMat.color.setRGB(1,1+glow*.14,1-glow*.22);
    },
    clear(){for(const m of [body,mark,foot]){m.geometry.dispose();m.material.dispose();}root.clear();},
  };
}
