/** Rounded enamel edging on a set of blue shipwright rails. */
import { BoxGeometry, CatmullRomCurve3, ExtrudeGeometry, Shape, SphereGeometry, TorusGeometry, TubeGeometry, Vector3, type BufferGeometry } from "three";
import { duckling } from "../../bosses/admiral/model.ts";
import { frameOf, OPEN, type Piece } from "./kit.ts";

const W = OPEN.w / 2, H = OPEN.h / 2;
const BLUE = "#426f82", NAVY = "#264355", CHALK = "#f1ead3", GOLD = "#be8a49", BRASS = "#d5a958", RUST = "#b76551";
type At = [number, number, number];

export function frame(): BufferGeometry {
  const p: Piece[] = [], box = new BoxGeometry(1,1,1), screw = new SphereGeometry(1,8,5);
  const line = (points: At[], radius: number, color: string, n = 16) => p.push({
    shape: new TubeGeometry(new CatmullRomCurve3(points.map(q => new Vector3(...q))),n,radius,6),
    at: [0,0,0], color,
  });
  const rail = (at: At, size: At, color: string) => p.push({ shape: box, at, size, color });
  for (const side of [-1,1]) {
    rail([0,side*(H+.163),.167],[OPEN.w+.658,.334,.334],BLUE);
    rail([side*(W+.163),0,.167],[.334,OPEN.h,.334],BLUE);
    rail([0,side*(H+.305),.352],[OPEN.w+.635,.040,.075],NAVY);
    rail([side*(W+.305),0,.352],[.040,OPEN.h+.629,.075],NAVY);
    rail([0,side*(H+.037),.352],[OPEN.w+.116,.049,.061],CHALK);
    rail([side*(W+.037),0,.352],[.049,OPEN.h+.088,.061],CHALK);
    for (const y of [-1,1]) {
      const x0 = side*(W+.169), y0 = y*(H+.171);
      p.push({
        shape: new TorusGeometry(.104,.019,5,14), at: [x0,y0,.383], color: GOLD,
      });
      for (const [dx,dy] of [[0,.102],[.103,0],[0,-.102],[-.103,0]]) p.push({
        shape: screw, at: [x0+dx,y0+dy,.397], size: [.024,.024,.018], color: BRASS,
      });
      rail([x0,y0,.376],[.111,.110,.049],RUST);
      line([[x0-.041,y0-.041,.405],[x0,y0,.411],[x0+.041,y0+.041,.405]],.012,CHALK,6);
    }
    line([[side*(W+.179),-.82,.356],[side*(W+.171),-.37,.369],[side*(W+.185),.02,.371],
      [side*(W+.165),.39,.369],[side*(W+.174),.82,.356]],.026,GOLD,23);
    for (let i = 0; i < 9; i++) {
      const y = -.73 + i*.181;
      line([[side*(W+.156),y-.015,.369],[side*(W+.166),y,.391],[side*(W+.193),y+.013,.381]],.007,CHALK,4);
    }
    for (let i = 0; i < 2; i++) line(
      Array.from({length:9},(_,j): At => [side*(.36+j*.134),-H-.208+i*.051+.022*Math.sin(j*.88),.360]),
      .010, i ? CHALK : NAVY,
    );
  }

  const pennant = new Shape();
  pennant.moveTo(-.265,.084); pennant.lineTo(.242,.084); pennant.lineTo(.226,-.099);
  pennant.quadraticCurveTo(0,-.175,-.226,-.099); pennant.closePath();
  p.push({
    shape: new ExtrudeGeometry(pennant,{ depth:.030, curveSegments:5, bevelEnabled:true, bevelSegments:1, bevelSize:.016, bevelThickness:.012 }),
    at: [0,-H-.167,.369], color: NAVY,
  });
  p.push({ shape: duckling(false), at: [0,-H-.292,.407], size: .225, turn: [.03,.53,-.08], color: BRASS });

  for (const side of [-1,1]) line(
    Array.from({length:11},(_,i): At => [side*(.11+i*.133),H+.180+.024*Math.cos(i*1.14),.371]),
    .019,GOLD,21,
  );
  return frameOf(p);
}
