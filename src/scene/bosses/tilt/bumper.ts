/** The player's spring bumpers use enamel, arcade chrome and a bright cap. */
import { CylinderGeometry, Matrix4, Mesh, Shape, ShapeGeometry, SphereGeometry, TorusGeometry, type BufferGeometry } from "three";
import { piecesOf, type Piece } from "../../bricks/pieces.ts";
import { chromeMaterial, METAL } from "./chrome.ts";

export const BUMPER_RADIUS = .46;
export const BUMPER_COLORS = ["#53d9d6","#f892c4","#ffd080"];
const SHELLS = ["#2b6296","#7d3990","#895092"];
const PI = Math.PI;

export function bumperMark(): ShapeGeometry {
  const s = new Shape();
  for (let i = 0; i < 8; i++) {
    const a = PI / 2 + i * PI / 4, r = i % 2 ? 0.32 : 1, x = Math.cos(a) * r, y = Math.sin(a) * r;
    if (i === 0) s.moveTo(x,y); else s.lineTo(x,y);
  }
  s.closePath();
  return new ShapeGeometry(s);
}

export function drawBumper(fine: boolean, index = 0): BufferGeometry {
  const n = fine ? 32 : 16, side = index % 3, lamp = BUMPER_COLORS[side], base = SHELLS[side];
  const orb = new SphereGeometry(1, fine ? 11 : 7, fine ? 7 : 4);
  const band = (r: number, d: number) => new TorusGeometry(r,d,fine ? 8 : 5,n).rotateX(-PI / 2);
  const bevel = (a: number,b: number,h: number) => new CylinderGeometry(a,b,h,n);
  const top = 1, post = 2;
  const p: Piece[] = [
    { shape: bevel(.458,.449,.075), at: [0,.040,0], color: "#3e3b61" },
    { shape: bevel(.407,.456,.088), at: [0,.103,0], color: base },
    { shape: band(.417,.018), at: [0,.112,0], color: "#a8b7db", glow: METAL },
    { shape: bevel(.304,.407,.041), at: [0,.158,0], color: "#aaabc3", glow: METAL },
    { shape: bevel(.230,.246,.24), at: [0,.263,0], color: "#73759a", glow: METAL, bone: post },
    { shape: band(.234,.041), at: [0,.224,0], color: lamp, glow: .42, bone: post },
    { shape: band(.234,.023), at: [0,.301,0], color: "#afbad3", glow: METAL, bone: post },
    { shape: bevel(.423,.338,.077), at: [0,.343,0], color: "#b5bbdb", glow: METAL, bone: top },
    { shape: bevel(.372,.420,.124), at: [0,.421,0], color: base, bone: top },
    { shape: band(.402,.030), at: [0,.419,0], color: lamp, glow: .76, bone: top },
    { shape: bevel(.327,.373,.062), at: [0,.483,0], color: lamp, glow: .29, bone: top },
    { shape: bevel(.277,.287,.019), at: [0,.517,0], color: "#485177", bone: top },
    { shape: band(.281,.014), at: [0,.523,0], color: "#e5e4ea", glow: METAL, bone: top },
    { shape: bumperMark(), at: [0,.531,0], turn: [-PI/2,0,0], size: [.187,.187,1], color: "#fff2c2", glow: .38, bone: top },
  ];
  const lights = fine ? 12 : 8;
  for (let i = 0; i < lights; i++) {
    const a = i * PI * 2 / lights;
    p.push(
      { shape: orb, at: [.348*Math.cos(a),.504,.348*Math.sin(a)], size: [.025,.023,.025], color: "#f7f8ed", glow: .82, bone: top },
      { shape: orb, at: [.435*Math.cos(a),.082,.435*Math.sin(a)], size: [.014,.015,.014], color: lamp, glow: .45 },
    );
  }
  return piecesOf(p);
}

export function createBumper(fine: boolean, index = 0) {
  const bones = [new Matrix4(), new Matrix4(), new Matrix4()];
  const material = chromeMaterial(bones);
  const root = new Mesh(drawBumper(fine,index),material);
  root.name = "pop-up pinball bumper";
  root.frustumCulled = false;
  return {
    root,
    rebound(lift: number, glow: number) {
      bones[1].makeTranslation(0,lift,0);
      bones[2].makeScale(1,1 + lift * 2.2,1);
      bones[2].elements[13] = -lift * .27;
      material.uniforms.uPulse.value = glow;
    },
    clear() { root.geometry.dispose(); material.dispose(); },
  };
}
