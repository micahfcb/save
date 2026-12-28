/** The same hand-cut board goes into the boxes of the city and Dan's cab.
 * A panel lives in XY. Its cut edge has its own UVs, measured in flutes. */
import { type P2, type Sewing, type Style } from "../felt/shape.ts";

export function card(on: Sewing, w: number, h: number, depth: number, face: Style, rim: Style, clip = .06, pitch = depth*1.4) {
  const x=w/2, y=h/2, c=Math.min(w,h)*clip;
  const points: P2[] = !clip ? [[-x,-y],[x,-y],[x,y],[-x,y]] : [
    [-x+c,-y],[x-c*.91,-y],[x,-y+c],[x,y-c*.79],
    [x-c,y],[-x+c*.76,y],[-x,y-c],[-x,-y+c*.84]
  ];
  for(let i=0;i<points.length;i++){
    const [ax,ay]=points[i], [bx,by]=points[(i+1)%points.length];
    const ribs=Math.max(1,Math.round(Math.hypot(bx-ax,by-ay)/pitch));
    on.surface(1,1,(u,v)=>({
      p:[ax+(bx-ax)*u,ay+(by-ay)*u,(v-.5)*depth],
      m:[ribs*u,v]
    }),rim);
  }
  // Three quadrilaterals cover each clipped face.
  for (const sign of [-1,1]) for(const [a,b,c,d] of clip ? [[0,1,2,7],[7,2,3,6],[6,3,4,5]] : [[0,1,2,3]]) {
    on.surface(1,1,(u,v)=>{
      const along=(i:number,j:number,k:number)=>points[i][k]*(1-u)+points[j][k]*u;
      const xy=(k:number)=>along(a,b,k)*(1-v)+along(d,c,k)*v;
      const x=xy(0), y=xy(1);
      return { p:[x,y,sign*depth*.5],m:[x,y] };
    },face);
  }
}

/** A piece of torn masking tape. Also used for the stamps and address labels. */
export function patch(on:Sewing,w:number,h:number,style:Style,tear=false) {
  on.surface(tear?8:1,1,(u,v)=>{
    const fibre = tear ? (.055*Math.sin(u*23.5)+.032*Math.sin(u*39.2+v*3)) : 0;
    return {p:[w*(u-.5),h*(v-.5+fibre),0],m:[u,v]};
  },style,[0,0,-1]);
}

/** Layered offcuts for the heaps and the travelling mound. The radius
 * changes only above a cut, so both faces of each step meet cleanly. */
export function mound(on:Sewing,r:number,h:number,seed:number,face:Style,rim:Style,low:boolean,push=0) {
  const layers=low?4:6, segments=low?10:16;
  for (let i=0;i<layers;i++){
    const wide=(k:number)=> k>=layers ? 0 : r*Math.pow(1-k/layers,.76);
    const start=wide(i), end=wide(i+1), ribs=Math.round(5.2*start*layers/h);
    for(const wall of [true,false]) {
      on.surface(segments,1,(u,v)=>{
        const a=2*Math.PI*u, q=(wall?start:start+(end-start)*v)*(1+.071*Math.sin(a*3+seed)+.044*Math.sin(a*5+seed*2));
        const level=(i+(wall?v:1))/layers;
        const x=Math.cos(a)*q, z=Math.sin(a)*q+push*level*level;
        return {p:[x,h*level,z],m:wall?[u*ribs,v]:[x,z]};
      },wall?rim:face);
    }
  }
}

export const BOARD = /* glsl */ `
const vec3 liner=vec3(.84,.543,.248), cutInk=vec3(.043,.022,.029);
vec3 fibre(vec3 color, vec2 p) {
  // Unpainted flecks and the pressure marks from the ribs beneath the liner.
  float scaled = max(fwidth(p.x),fwidth(p.y));
  float ridge = sin(p.x*31.4+p.y*.47)*(.073-.052*smoothstep(.04,.19,scaled));
  float body = siteNoise(vec2(p.x*4.3,p.y*13.7));
  float strands = siteHash(floor(p*vec2(93.,54.)));
  float rough = 1.-smoothstep(.018,.079,scaled);
  vec3 c = color*(.876+.22*body+ridge+(strands-.5)*.26*rough);
  return mix(c,liner,smoothstep(.963,.998,strands)*.127*rough);
}
vec3 cutEdge(vec2 p) {
  // Liners sandwich a thin paper S. Dark air pockets separate the folds.
  float px=max(fwidth(p.x),.001), py=max(fwidth(p.y),.001);
  float y=abs(p.y-.5), core=abs(p.y-.5-.352*cos(p.x*6.283));
  float cover=smoothstep(.335-py*.55,.369+py*.55,y);
  float fan=1.-smoothstep(.064,.109+.39*px,core);
  vec3 edge=mix(vec3(.097,.04,.022),vec3(.9,.47,.18),fan);
  edge=mix(edge,vec3(.33,.153,.047),smoothstep(.22,.72,px));
  return mix(edge,liner,cover);
}
vec3 foldedStripe(vec2 uv,vec3 paper) {
  float k=uv.x+uv.y;
  float edge=abs(fract(k)-.5);
  float px=min(.19,fwidth(k)*.44+.01);
  float stripe=smoothstep(.25-px,.25+px,edge);
  return mix(paper,cutInk,stripe);
}
float inkBox(vec2 p,vec2 halfSize) {
  return 1.-smoothstep(-.006,.009,max(abs(p.x)-halfSize.x,abs(p.y)-halfSize.y));
}
/** Printed on the parcel itself. Twin "this way up" arrows, keep-dry
 * umbrella, and a crooked cream shipping label with a bar code. */
vec3 parcelInk(vec2 uv,float which,vec3 kraft) {
  vec2 p=uv-.5, q=vec2(abs(p.x)-.188,p.y);
  float border=1.-inkBox(p,vec2(.449));
  float mark=0.;
  vec3 printer=vec3(.036,.028,.068);
  if (which<.5) {
    float cap=step(.105,p.y)*step(abs(q.x),.17-.72*(p.y-.10));
    mark=max(cap,inkBox(q+vec2(0.,.048),vec2(.061,.213)));
    mark=max(mark,inkBox(p+vec2(0.,.324),vec2(.352,.031)));
  } else if (which<1.5) {
    float canopy=step(length(p*vec2(1.,1.12)),.38)*step(.055*cos(p.x*24.),p.y);
    float handle=step(abs(length(p+vec2(.103,.219))-.103),.032)*step(p.y,-.21);
    mark=max(max(canopy,handle),inkBox(p+vec2(0.,.083),vec2(.034,.145)));
  } else {
    float bar=step(.42,siteHash(vec2(floor(uv.x*33.),3.)));
    mark=bar*inkBox(p-vec2(0.,.105),vec2(.44,.228));
    mark+=inkBox(p+vec2(.09,.225),vec2(.34,.044))+inkBox(p+vec2(.19,.347),vec2(.24,.035));
    border=0.;
  }
  return mix(kraft,printer,max(border,mark)*(.88+.12*siteNoise(uv*29.)));
}
`;
