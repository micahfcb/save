/**
 * A level supplies its own ground, horizon, obstacles and light. This module
 * loads the reusable jail once, keeps sightlines clear and releases the room.
 * Use createWorld directly for rooms with a custom jail or moving terrain.
 */
import { Group, Mesh, type Object3D, type Vector3 } from "three";
import type { GameState, WorldSpec } from "../../contract.ts";
import { jointed, piecesOf, type Piece } from "../bricks/pieces.ts";
import { createHome } from "../home/index.ts";
import { loadHome } from "../home/models.ts";
import { createAway } from "./away.ts";
import type { WorldModule } from "./types.ts";

type Resource = { dispose(): void };
type Landscape = Resource & {
  floor: Object3D;
  sky: Object3D;
  frame?(dt: number, time: number, state: GameState): void;
};
type Furniture = Resource & {
  mesh: Object3D;
  frame(dt: number, eye: Vector3): void;
};
type Room = {
  name: string;
  landscape(low: boolean): Landscape;
  furniture(spec: WorldSpec, low: boolean): Furniture;
  light(): void;
  glow?: number;
};

/** One draw call for all fixed obstacles. Each piece uses its solid's index as its bone. */
export function fixtures(spec: WorldSpec, pieces: Piece[], rim = .42, gloss = .32): Furniture {
  const solids = [...spec.solids];
  const hide = createAway(solids);
  const rig = jointed(solids.length, { rim, gloss });
  const mesh = new Mesh(piecesOf(pieces), rig.material);
  mesh.frustumCulled = false;
  return {
    mesh,
    frame(dt, eye) {
      hide.frame(dt, eye);
      for (let i = 0; i < solids.length; i++) {
        const s = solids[i], m = rig.bones[i];
        m.makeRotationY(-s.turn);
        m.elements[5] = 1 - .999 * hide.gone[i];
        m.setPosition(s.pos[0], -.08 * hide.gone[i], s.pos[2]);
      }
    },
    dispose() { mesh.geometry.dispose(); mesh.material.dispose(); },
  };
}

export function arena(room: Room): WorldModule["createWorld"] {
  return async ({ tier, spec, rest }) => {
    const root = new Group(), low = tier === "low";
    root.name = room.name;
    const made: Resource[] = [];
    function keep<T extends Resource>(item: T): T { made.push(item); return item; }
    function dispose() {
      root.clear();
      while (made.length) made.pop()!.dispose();
    }
    const loading = loadHome(tier);
    loading.catch(() => {}); // Observed below after the first two work slices.
    try {
      const land = keep(room.landscape(low));
      await rest(.22);
      const props = keep(room.furniture(spec, low));
      await rest(.54);
      const models = await loading;
      const home = keep(createHome(models, spec, .52));
      const { pos, turn, w, d, h } = spec.jail;
      const jail = createAway([{id:"jail",look:"jail",pos,turn,h,shape:{ kind:"box",w,d }}], () => .9);
      root.add(land.floor, land.sky, props.mesh, home.root);
      return {
        root, bytes: models.bytes, glow: room.glow ?? .18, jailOpens: true,
        light: room.light,
        frame(dt, state, events, _alpha, time, eye) {
          props.frame(dt, eye);
          land.frame?.(dt, time, state);
          jail.frame(dt, eye);
          home.hideJail(jail.gone[0]);
          home.frame(dt, state, events, time);
        },
        setTier() {}, dispose,
      };
    } catch (error) {
      dispose();
      throw error;
    }
  };
}
