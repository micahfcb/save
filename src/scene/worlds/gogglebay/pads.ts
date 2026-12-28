/** The small pools in the waves close briefly after springing a bubble around a crook. */
import { CircleGeometry, RingGeometry, Group, Mesh, SphereGeometry, ShaderMaterial, BufferGeometry } from "three";
import type { GameState } from "../../../contract.ts";
import { bubble } from "../../bosses/nelly/model.ts";
import { matte, piecesOf } from "../../bricks/pieces.ts";
import { calm } from "../../kit.ts";
import { fading } from "./lesson.ts";

const R = 1.4, FLAT = [-Math.PI/2,0,0] as const;

export function createPools(fine: boolean) {
  const root = new Group(), n = fine ? 55 : 28;
  const tile = piecesOf([
    { shape: new CircleGeometry(R, n), turn: FLAT, color: "#237d9b", glow: 0.115 },
    { shape: new RingGeometry(R-0.105, R, n), at: [0,0.009,0], turn: FLAT, color: "#a6e7de", glow: 0.12 },
    { shape: new RingGeometry(R*0.78,R*0.84,n), at: [0,0.012,0], turn: FLAT, color: "#52c7d3", glow: 0.22 },
  ]);
  const bead = piecesOf([{ shape: new SphereGeometry(1, fine ? 13 : 8, fine ? 9 : 6), color: "#b1f3ff", glow: 0.16 }]);
  const floor = matte({ gloss: 0.42, tight: 31, rim: 0.38 });
  const pale = matte({ gloss: 0.55, tight: 40, rim: 0.52 });
  const pools = Array.from({ length: 5 }, (_, i) => {
    const group = new Group(), tiles = new Mesh(tile, floor), pearls = Array.from({ length: 3 }, () => new Mesh(bead, pale));
    const sphere = bubble(fine), mesh = sphere.children[0] as Mesh<BufferGeometry,ShaderMaterial>, alpha = fading(mesh.material);
    mesh.renderOrder = 4;
    group.name = "Air pool "+(i+1);
    group.add(tiles, ...pearls, sphere);
    root.add(group);
    return { group, tiles, pearls, sphere, mesh, alpha };
  });
  root.name = "Goggle Bay air pools";
  return {
    root,
    show(state: GameState,time: number) {
      const parts = state.boss ? undefined : state.idea?.parts;
      const stopped = calm();
      for (const [i, m] of pools.entries()) {
        const p = parts?.[i];
        m.group.visible = p?.id === "pool";
        if (!p || !m.group.visible) continue;
        m.group.position.set(p.pos[0],0.049,p.pos[2]);
        const did = p.act === "bubble", live = did && p.t < 0.57, rise = live ? p.t / 0.57 : 0;
        m.tiles.scale.setScalar(did ? 0.95 + Math.min(0.05,p.t/24) : 1);
        m.sphere.visible = live;
        if (live) {
          const id = state.idea!.x["passenger"+i], c = state.units.find((u) => u.id === id);
          m.sphere.position.set(c ? c.pos[0]-p.pos[0] : 0,c ? c.pos[1]+0.61 : 0.69 + Math.sin(rise*Math.PI)*0.9,c ? c.pos[2]-p.pos[2] : 0);
          m.sphere.scale.setScalar(0.71 + 0.25 * Math.sin(rise*Math.PI));
          m.alpha.value = 1 - rise * 0.41;
        }
        for (const [j,d] of m.pearls.entries()) {
          const q = stopped ? (j+1)/4 : (time*0.53+i*0.21+j*0.33)%1, a = j*2.39+i*0.7;
          d.visible = !did;
          d.position.set(Math.cos(a)*0.59,0.04 + q*0.56,Math.sin(a)*0.59);
          d.scale.setScalar((0.08+j*0.02)*Math.sin(q*Math.PI));
        }
      }
    },
    clear() {
      tile.dispose(); bead.dispose(); floor.dispose(); pale.dispose();
      for (const p of pools) { p.mesh.geometry.dispose(); p.mesh.material.dispose(); }
      root.clear();
    },
  };
}
