/** Outside the playable court, the castle is a row of fluted dessert molds.
 * Silver spoons form the spires. Bake the entire skyline into a single draw. */
import { BoxGeometry, CylinderGeometry, Mesh, SphereGeometry } from "three";
import { matte, piecesOf, type Piece } from "../../bricks/pieces.ts";

export function palace(fine: boolean) {
  const box = new BoxGeometry(), bulb = new SphereGeometry(1, fine ? 12 : 7, fine ? 8 : 5);
  const flan = new CylinderGeometry(.77,1,1,fine ? 24 : 12), rim = new CylinderGeometry(1,1,1,fine ? 24 : 12);
  const p: Piece[] = [];
  const cream = "#ffeabe", gold = "#ed9a35", indigo = "#533879", silver = "#bdd7ee";
  for (const side of [-1,1]) {
    for (let i=0; i<3; i++) {
      const x=side*[8.2,16.3,23.5][i], z=[-26,-23,-17][i], h=[8.8,6.3,10.4][i];
      const fruit=["#c7559b","#ff8564","#8275cf"][i], juice=["#f786c7","#ffbf67","#bba6ed"][i];
      p.push({shape:flan,at:[x,h/2-.4,z],size:[3.25,h+.8,3.25],color:fruit});
      for(let j=0;j<10;j++) {
        const a=j*Math.PI/5, dx=Math.sin(a), dz=Math.cos(a);
        p.push({shape:flan,at:[x+2.54*dx,h/2-.4,z+2.54*dz],size:[.95,h+.8,.95],color:j%2?fruit:juice});
        if(j<4||j>6) p.push({shape:box,at:[x+2.8*dx,h+.54,z+2.8*dz],size:[.97,1.12,.82],turn:[0,a,0],color:cream});
      }
      for(const [dy,r,d,color] of [[-.9,3.63,.26,gold],[-.29,3.76,.76,cream],[.16,3.77,.13,gold]] as const)
        p.push({shape:rim,at:[x,h+dy,z],size:[r,d,r],color});
      for(const dx of [-1,1]){
        p.push({shape:bulb,at:[x+dx,h-2.62,z+3.17],size:[.48,1.14,.24],color:cream},
          {shape:bulb,at:[x+dx,h-2.62,z+3.29],size:[.35,.95,.21],color:indigo});
      }
      p.push({shape:bulb,at:[x,h+.54,z],size:[2.43,1.86,2.43],color:juice},
        {shape:bulb,at:[x-.95,h+1.67,z+1.43],size:[.3,.46,.3],color:"#fff3d4",glow:.25},
        {shape:rim,at:[x,h+3,z],size:[.21,3.18,.21],color:silver},
        {shape:bulb,at:[x,h+2.12,z],size:.58,color:gold},
        {shape:bulb,at:[x,h+5.09,z],size:[1.02,1.6,.32],color:silver},
        {shape:bulb,at:[x,h+5.19,z+.19],size:[.82,1.31,.17],color:"#8295c9"},
        {shape:bulb,at:[x-.51,h+5.56,z+.31],size:[.12,.47,.04],color:"#fff9e8",glow:.6});
    }
    p.push({shape:box,at:[side*4,2.2,-27],size:[8.1,5.9,2],color:"#ab70af"});
    for(let i=0;i<5;i++)p.push({shape:box,at:[side*(.7+i*1.4),5.52,-26.7],size:[.8,1,1.5],color:cream});
  }
  const mesh = new Mesh(piecesOf(p), matte({gloss:.56,rim:.48}));
  mesh.name = "Custard towers and silver spoons";
  for(const g of [box,bulb,flan,rim]) g.dispose();
  return mesh;
}
