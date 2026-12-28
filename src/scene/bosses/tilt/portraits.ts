/** The actual chrome face, lit like a pinball backglass, and the trio of bumper caps. */
import { CircleGeometry, Group, Mesh, RingGeometry } from "three";
import type { V3 } from "../../../contract.ts";
import { matte, piecesOf } from "../../bricks/pieces.ts";
import type { Portraits } from "../../cast/dev/faces.ts";
import { bumperMark, createBumper } from "./bumper.ts";
import { createTiltRig, J, JOINT } from "./model.ts";
import { bend, moodOf, pose, pulseOf } from "./poses.ts";

const from: V3 = [.58,1.25,4.55], to: V3 = [0,.68,.075];
function badge(): Group {
  const g = new Group();
  const board = new CircleGeometry(0.95,42).rotateX(-Math.PI/2);
  const rim = new RingGeometry(.86,.95,42).rotateX(-Math.PI/2);
  g.add(new Mesh(piecesOf([
    { shape: board, at:[0,.006,0],color:"#483273" },
    { shape: rim, at:[0,.018,0],color:"#77d9d6",glow:.22 },
    { shape: bumperMark(), at:[-.59,.45,-.16],turn:[0,0,.31],size:[.13,.13,1],color:"#ffebac",glow:.50 },
    { shape: bumperMark(), at:[.54,.57,.087],turn:[0,0,.39],size:[.171,.171,1],color:"#fff1c5",glow:.52 },
  ]),matte({ rim:.52,gloss:.39 })));
  const placements: V3[] = [[-.56,0,.22],[.08,0,-.43],[.55,0,.29]];
  for (const [i,p] of placements.entries()) {
    const b = createBumper(true,i);
    b.root.position.set(...p);
    b.root.scale.setScalar(.77);
    b.rebound(i===1?.07:0,.23);
    g.add(b.root);
  }
  const ball = createTiltRig(true);
  ball.root.matrix.makeScale(.51,.51,.51).setPosition(.03,.53,-.20);
  const k = .36;
  bend(ball.bones,JOINT.map(()=>[0,0,0]),pose("shot",.14,k,0,.7,.65,{roll:1.70}),1);
  ball.face.frame(ball.bones,ball.bones[J.head],moodOf("shot",k),18,[.2,.16],1);
  ball.pulse(pulseOf("shot",.14,k));
  g.add(ball.root);
  return g;
}

export const portraits: Portraits = {
  faces: {
    1: { act:"ready",t:.55,dur:1.25,from,to,fov:25.5,x:{roll:.49} },
    2: { act:"shot",t:.16,dur:.61,stage:2,from:[.46,1.28,4.50],to,fov:26.2,x:{roll:1.52} },
    3: { act:"jackpot",t:.91,dur:1.48,stage:3,from:[.56,1.36,4.58],to:[0,.74,.075],fov:26.5,x:{roll:4.72,jackpot:.71} },
    dizzy: { act:"dizzy",t:.43,dur:9,from,to,fov:26.2,x:{roll:8.7} },
  },
  hero:{ mid:.52,high:1.54,turn:.38 },
  turned:{ mid:.52,high:1.54,turn:.31 },
  things:{ "tilt-power":{ make:badge,from:[1.9,2.67,4.37],to:[0,.52,0],fov:23.1 } },
};
