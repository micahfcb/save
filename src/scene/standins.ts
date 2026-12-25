/** Simple clay shapes in the places of the cast, until its files exist and for tests of the world alone. */
import { BoxGeometry, CapsuleGeometry, Group, Mesh, MeshLambertMaterial, SphereGeometry } from "three";
import type { ScenePart } from "../contract.ts";
import { finish } from "./kit.ts";

export function standInCast(): ScenePart {
  const root = new Group(), body = new CapsuleGeometry(0.34, 0.75, 6, 14), head = new SphereGeometry(0.3, 18, 12), pads = new BoxGeometry(0.5, 0.3, 0.3), paint = (c: string, rim: number) => finish(new MeshLambertMaterial({ color: c }), { rim, gloss: 0.3 });
  const skin = { lamine: paint("#c8202c", 1), sprinkle: paint("#e87fae", 1), pal: paint("#36b5a0", 0.8), crook: paint("#6d3f86", 0.7), dark: paint("#3a2620", 1) }, list: Group[] = [];
  return {
    root, async prepare() { for (let i = 0; i < 24; i++) { const g = new Group(), b = new Mesh(body, skin.crook), h = new Mesh(head, skin.dark); b.position.y = 0.7; h.position.y = 1.4; g.add(b, h, new Mesh(pads, skin.dark)); g.visible = false; root.add(g); list.push(g); } },
    frame(_dt, state) {
      list.forEach((g, i) => { const u = state.units[i]; g.visible = !!u; if (!u) return; g.position.fromArray(u.pos); g.rotation.y = -u.heading; const k = u.side === "crook" ? "crook" : u.kind as "pal"; (g.children[0] as Mesh).material = skin[k]; g.scale.setScalar(u.side === "crook" || u.kind === "pal" ? 0.8 : u.kind === "sprinkle" ? 0.88 : 1); if (u.act === "carried") g.rotation.z = 1.4; else g.rotation.z = 0; });
    },
    clear() { root.clear(); list.length = 0; body.dispose(); head.dispose(); pads.dispose(); for (const m of Object.values(skin)) m.dispose(); },
  };
}
