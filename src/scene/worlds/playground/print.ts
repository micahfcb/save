/** A maple rubbing. One edge is traced from the tip to the stalk. */
const EDGE = [
  [0,-.99],[.15,-.64],[.24,-.72],[.20,-.27],[.37,-.49],[.39,-.37],
  [.71,-.6],[.65,-.31],[.76,-.32],[.48,.01],[.75,-.08],[.74,.03],[1,.01],
  [.82,.23],[.92,.29],[.57,.39],[.64,.53],[.033,.45],[.034,.85],[0,.92],
];
export const OUTLINE = [...EDGE, ...EDGE.slice(1,-1).reverse().map(([x,y])=>[-x,y])];

/** The veins fork precisely at the notches in the blade. */
export function rubbing(g: CanvasRenderingContext2D,x: number,z: number,r: number,turn: number,ink:string, detail:boolean) {
  g.save(); g.translate(x,z); g.scale(r,r); g.rotate(turn);
  g.beginPath();
  for (const [u,v] of OUTLINE) g.lineTo(u,v);
  g.closePath();
  g.fillStyle = ink;
  g.fill();
  if(detail){
    g.save(); g.clip();
    g.fillStyle="rgba(38,15,28,.17)";
    g.fillRect(-1,-1,1,2);
    g.strokeStyle="rgba(52,19,16,.44)";
    g.lineWidth=.043; g.stroke();
    g.beginPath();
    g.moveTo(0,.86);g.lineTo(0,-.92);
    for(const side of [-1,1]){
      for(const [u,v] of [[.7,-.6],[.95,.04]]) {g.moveTo(0,.41);g.lineTo(u*side,v);}
      for(const [u,v,w,t] of [[0,-.05,.23,-.61],[.28,0,.39,-.44],[.31,-.04,.72,-.31],[.4,.25,.73,-.06],[.4,.25,.88,.29],[0,.17,.2,-.1]]) {
        g.moveTo(u*side,v);g.lineTo(w*side,t);
      }
    }
    g.lineWidth=.025;g.stroke();
    g.translate(.009,.009);g.strokeStyle="rgba(255,224,129,.59)";g.lineWidth=.016;g.stroke();
    g.restore();
  }
  g.restore();
}
