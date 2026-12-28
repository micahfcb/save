/** The frame of the court: marker-painted boards with drips, an orange ring with its net on top, basketballs at two corners, a sneaker that hangs by its lace, and a string of bulbs below. */
import { BoxGeometry, type BufferGeometry, CylinderGeometry, Shape, ShapeGeometry, SphereGeometry, TorusGeometry } from "three";
import { frameOf, OPEN, type Piece } from "./kit.ts";

export function frame(): BufferGeometry {
  const w = OPEN.w / 2 + 0.17, h = OPEN.h / 2 + 0.17, ball = (n = 12) => new SphereGeometry(1, n, Math.round(n * 0.7)), list: Piece[] = [], CORAL = "#f81b51", CREAM = "#fff1d8", ORANGE = "#f2701c", TEAL = "#09e7ce", INK = "#170d32";
  // Boards of a fence, each a little askew, coral outside with a cream line.
  for (const y of [-h, h]) { list.push({ shape: new BoxGeometry(w * 2 + 0.34, 0.32, 0.2), at: [0, y, 0.12], turn: [0, 0, Math.sign(y) * 0.006], color: INK }, { shape: new BoxGeometry(w * 2 + 0.1, 0.045, 0.03), at: [0, y, 0.235], color: CREAM }); }
  for (const x of [-w, w]) { list.push({ shape: new BoxGeometry(0.32, h * 2 + 0.3, 0.19), at: [x, 0, 0.115], turn: [0, 0, Math.sign(x) * 0.008], color: INK }, { shape: new BoxGeometry(0.045, h * 2 - 0.3, 0.03), at: [x, 0, 0.225], color: CREAM }); }
  for (const [x, y] of [[-w, -h], [w, -h], [-w, h], [w, h]]) list.push({ shape: new CylinderGeometry(0.07, 0.08, 0.05, 6), at: [x, y, 0.25], turn: [Math.PI / 2, 0, 0], color: "#b9b3c4" });
  // Thick marker strokes, drips and the same crooked crown as his costume.
  for (const k of [-1,1]) {
    for (let j=0;j<3;j++) {
      const x=k*(.72+j*.125), y=k*(.46+j*.12);
      list.push({shape:new BoxGeometry(.079,.312,.03),at:[x,h,.245],turn:[0,0,-.52],color:j===2?CREAM:TEAL});
      list.push({shape:new BoxGeometry(.309,.07,.03),at:[k*w,y,.25],turn:[0,0,.53],color:j===2?CREAM:CORAL});
    }
  }
  const crown = new Shape();
  crown.moveTo(-.22,-.11); crown.lineTo(-.302,.14); crown.lineTo(-.105,.045); crown.lineTo(-.14,.21);
  crown.lineTo(.034,.064); crown.lineTo(.116,.223); crown.lineTo(.16,.067); crown.lineTo(.31,.168); crown.lineTo(.216,-.092); crown.closePath();
  for (let j=0;j<3;j++) list.push({shape:new ShapeGeometry(crown),at:[0,-h,.27+j*.008],turn:[0,0,-.055],color:[CREAM,INK,"#daff31"][j],size:1.48-.25*j});
  for (const x of [-1.22,-1.14,.98,1.14]) {
    const length = Math.abs(x)===1.14 ? .17 : .27;
    list.push({shape:new BoxGeometry(.028,length,.019),at:[x,-h-length/2,.254],color:CORAL},{shape:ball(5),at:[x,-h-length,.255],size:.028,color:CORAL});
  }
  // The ring over the middle, with its bracket and the ropes of its net.
  const top = h + 0.3; list.push({ shape: new BoxGeometry(0.34, 0.26, 0.09), at: [0, h + 0.2, 0.2], color: CREAM }, { shape: new TorusGeometry(0.3, 0.04, 7, 22), at: [0, top - 0.04, 0.52], turn: [Math.PI / 2 - 0.12, 0, 0], color: ORANGE, glow: 0.08 });
  for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2; for (const lean of [0.42, -0.42]) list.push({ shape: new CylinderGeometry(0.012, 0.012, 0.4, 4), at: [Math.sin(a) * 0.245, top - 0.24, 0.52 + Math.cos(a) * 0.245], turn: [Math.cos(a) * 0.2, 0, lean * Math.cos(a) - Math.sin(a) * 0.2], color: "#fbf7ee" }); }
  list.push({ shape: new TorusGeometry(0.19, 0.014, 5, 18), at: [0, top - 0.43, 0.52], turn: [Math.PI / 2, 0, 0], color: "#fbf7ee" });
  // Basketballs at two corners.
  const basket = (x: number, y: number, r: number, color: string) => { list.push({ shape: ball(15), at: [x, y, 0.34], size: r, color }); for (const turn of [[0.2, 0.3, 0], [0.2, 0.3 + Math.PI / 2, 0], [Math.PI / 2 + 0.2, 0, 0.1]] as [number, number, number][]) list.push({ shape: new TorusGeometry(r * 1.0, r * 0.056, 5, 26), at: [x, y, 0.34], turn, color: INK }); };
  basket(-w + 0.02, -h + 0.05, 0.27, ORANGE); basket(w - 0.05, h + 0.2, 0.21, "#2f7df0");
  // A sneaker hangs on the left upper corner.
  const s = (x: number, y: number, z = 0): [number, number, number] => [-w - 0.14 + x, h - 0.42 + y, 0.32 + z]; list.push({ shape: new CylinderGeometry(0.013, 0.013, 0.5, 5), at: s(0.03, 0.34), color: CREAM }, { shape: ball(12), at: s(0, 0, 0), size: [0.12, 0.17, 0.11], color: TEAL }, { shape: ball(12), at: s(-0.13, -0.1, 0), size: [0.2, 0.1, 0.12], color: TEAL }, { shape: ball(10), at: s(-0.27, -0.12, 0), size: [0.1, 0.085, 0.11], color: CREAM }, { shape: new BoxGeometry(0.46, 0.055, 0.21), at: s(-0.13, -0.2, 0), color: CREAM }); for (let i = 0; i < 3; i++) list.push({ shape: new CylinderGeometry(0.014, 0.014, 0.18, 5), at: s(-0.1 - i * 0.055, 0.02 - i * 0.03, 0), turn: [Math.PI / 2, 0, 0], color: CREAM });
  // Bulbs on a cable below.
  for (let i = 0; i < 9; i++) { const k = i / 8, x = -w + 0.5 + k * (w * 2 - 0.7), sag = 0.16 * Math.sin(k * Math.PI); list.push({ shape: ball(6), at: [x, -h - 0.26 - sag, 0.22], size: [0.055, 0.07, 0.055], color: ["#ffd76a", "#ff8a5c", "#8fe3da"][i % 3], glow: 0.9 }, { shape: new CylinderGeometry(0.03, 0.03, 0.05, 6), at: [x, -h - 0.18 - sag, 0.22], color: INK }); if (i < 8) list.push({ shape: new CylinderGeometry(0.01, 0.01, (w * 2 - 0.7) / 8 + 0.01, 4), at: [x + (w * 2 - 0.7) / 16, -h - 0.155 - 0.16 * Math.sin((k + 1 / 16) * Math.PI), 0.22], turn: [0, 0, Math.PI / 2 - 0.12 * Math.cos((k + 1 / 16) * Math.PI)], color: INK }); }
  return frameOf(list);
}
