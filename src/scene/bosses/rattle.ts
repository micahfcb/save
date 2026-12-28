/** Rattle Shark swims after the toy. The reef draws the toy, its sound, and the net. */
import { Group, Mesh } from "three";
import type { ScenePart } from "../../contract.ts";
import type { MoodName } from "../bricks/face.ts";
import { createStand } from "../bricks/stand.ts";
import { bossSize } from "../size.ts";
import type { BossView } from "../views.ts";
import { draw, face, J, JOINT, sharkMaterial, TALL } from "./rattle/model.ts";
import { bend, pose, type Pose } from "./rattle/poses.ts";

bossSize.rattle = { shade: 1.14, high: TALL, wide: 1.24 };
const MOOD: Record<string, MoodName> = { enter: "proud", patrol: "smug", listen: "proud", follow: "proud", thread: "scared", stuck: "scared", aim: "angry", splash: "shout", free: "angry", hurt: "shout", dizzy: "dizzy", carried: "scared", flying: "dizzy", jailed: "sad" };
const SWIM = new Set(["enter", "patrol", "follow", "listen"]);

export function createRattle(): ScenePart {
  const root = new Group(), stand = createStand({ tall: TALL, jail: { side: -1.05 } }), now: Pose = JOINT.map(() => [0,0,0]);
  root.name = "rattle shark";
  let figure: { mesh: Mesh; rig: ReturnType<typeof sharkMaterial>; looks: ReturnType<typeof face> } | null = null;
  return {
    root,
    async prepare(_setup, world, tier) {
      stand.open(world);
      if (figure) return;
      const fine = tier !== "low", rig = sharkMaterial(), looks = face(fine), mesh = new Mesh(draw(fine),rig.material);
      mesh.name = "rattle velvet shark";
      mesh.frustumCulled = false;
      mesh.matrixAutoUpdate = false;
      root.add(mesh);
      figure = { mesh, rig, looks };
    },
    frame(dt,state,_events,alpha,time) {
      if (!figure) return;
      const b = state.boss, { mesh, rig, looks } = figure;
      mesh.visible = stand.frame(state,"rattle",dt,alpha,time);
      if (!mesh.visible || !b) return;
      mesh.matrix.copy(stand.matrix);
      if (SWIM.has(b.act)) mesh.matrix.elements[13] += .16 + .11 * Math.sin(time*3.7);
      mesh.matrixWorldNeedsUpdate = true;
      if (!stand.beat) return;
      const k = Math.min(1,b.t/Math.max(.01,b.dur)), soft = stand.first ? 1 : .57;
      bend(rig.bones, now, pose(b.act,b.t,k,stand.way,Math.min(1,stand.speed/5.8),time),soft);
      const toward = b.parts?.[b.act === "listen" ? b.x.clam : b.act === "follow" ? b.x.toy : -1]?.pos;
      const angle = toward ? Math.atan2(toward[0] - b.pos[0],b.pos[2] - toward[2]) : b.heading;
      looks.frame(rig.bones,rig.bones[J.head],MOOD[b.act] ?? "smug",stand.tick,[.55*Math.sin(angle - b.heading), b.act === "follow" ? -.27 : 0],soft);
    },
    clear() {
      figure?.mesh.geometry.dispose();
      figure?.rig.material.dispose();
      root.clear();
      figure = null;
    },
  };
}

export const view: BossView = {
  stage: { at:[-2.6,1.7,-3.8], headings:[.25,0,-.25,.55,-.55], keep:[[0,0,.6],[-3.4,1.3,-6.4],[-7,1.3,-9.3],[1.6,0,3]], climb:.09,fit:[12.9,7],go:1.05,back:1.15,until:5.65 },
  wide: 1.75,
  slim: { back: 2.5, lean: .45 },
};
