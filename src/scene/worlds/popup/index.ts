/** World 3: a paper stadium that stands up out of an open pop-up book, in the morning light of a reading lamp. */
import { Group, RepeatWrapping, Vector2, Vector4, type Texture } from "three";
import { createHome } from "../../home/index.ts";
import { loadHome } from "../../home/models.ts";
import { loadPicture, look } from "../../kit.ts";
import type { WorldModule } from "../types.ts";
import { arcMesh } from "./arc.ts";
import { createBits } from "./bits.ts";
import { createPages } from "./ground.ts";
import { MORNING } from "./mood.ts";
import { loadCards, type Cards } from "./pack.ts";
import { paper, type Shared } from "./paper.ts";
import { createSky } from "./sky.ts";
import { createStands, plan } from "./stands.ts";
import { createTall, tallOf } from "./tall.ts";

const megabytes = (t: Texture) => { const { width, height } = t.image as ImageBitmap; return width * height * 4 * 4 / 3; };
/** What makes the crowd jump. */
const CHEERS = new Set(["jailed", "won", "waveDone"]), /** Seconds between two jumps at the end of the level. */ AGAIN = 1.9;

export const createWorld: WorldModule["createWorld"] = async ({ tier, spec, setup, rest }) => {
  const mood = setup.round > 1 ? (await import("./later.ts")).moodOf(setup.round) : MORNING, { things } = mood;
  const root = new Group(), made: { dispose(): void }[] = [], keep = <T extends { dispose(): void }>(x: T): T => { made.push(x); return x; }, free = () => { for (const x of made) x.dispose(); }, low = tier === "low";
  const loading = Promise.all([loadHome(tier), loadCards(`popup${low ? "-s" : ""}`).then(keep), things ? loadCards(`popup-${things}`).then(keep) : null, ...[`prints${low ? "-s" : ""}`, "fibre", "light"].map((n) => loadPicture(`models/world/popup-${n}.webp`, tier, n.startsWith("prints")).then(keep))] as const); loading.catch(() => {});
  try {
    const [homeModels, cards, hung, prints, fibre, light] = await loading as [Awaited<ReturnType<typeof loadHome>>, Cards, Cards | null, Texture, Texture, Texture]; await rest(0.4);
    fibre.wrapS = fibre.wrapT = RepeatWrapping;
    const shared: Shared = { uPrint: { value: prints }, uFibre: { value: fibre }, uOpen: { value: 1 }, uCheer: { value: 99 }, uDown: { value: [0, 0, 0, 0] }, uPoke: { value: new Vector4() } }, stands = plan(spec), shape = (name: string) => cards.shapes.get(name)!;
    const later = mood.cards && hung ? { ...mood.cards, edge: hung.edge! } : undefined, card = keep(paper(shared, later)), near = keep(paper(shared, later, "near")), tall = createTall(spec, shared.uDown.value, shared.uPoke.value), pages = keep(createPages(shared, mood.page, mood.cards?.dusk ?? 1, light, cards.ground, stands, tallOf(spec).map((s) => new Vector2(s.pos[0], s.pos[2])), [spec.bossStart[0], spec.bossStart[2] - 3], !low)), sky = keep(createSky(shared, mood.sky)); await rest(0.6);
    // A later page has other things on its strings, so the clouds stay away.
    const flat = () => shared.uOpen.value < 1, all = (list: Cards, start = "") => [...list.shapes].filter(([name]) => name.startsWith(start)).map(([, g]) => g);
    for (const [name, shapes, paint] of [["ring", all(cards, "ring"), card], ["near", [shape("near")], near], ["hung", hung ? all(hung) : [shape("clouds")], card]] as const) { const m = arcMesh(name, shapes, paint, flat); keep(m.geometry); root.add(m); await rest(0.7); }
    const walls = keep(createStands(spec, stands, { stands: stands.map((_, i) => shape(`stand${i}`)), tab: shape("tab") }, { stand: keep(paper(shared, later, "stand")), tab: keep(paper(shared, later, "tab")) })), home = keep(createHome(homeModels, spec)); await rest(0.9);
    const bits = mood.bits ? keep(createBits(mood.bits, low)) : null; if (bits) root.add(bits.mesh);
    root.add(sky.mesh, pages.mesh, ...walls.meshes, home.root);
    return {
      root, opens: true, bytes: megabytes(prints) + megabytes(fibre) + megabytes(light) + 512 * 128 * 8 + homeModels.bytes,
      light() { look.uKey.value.set(...cards.key); mood.light(); },
      arrive(k) { shared.uOpen.value = k; },
      frame(dt, state, events, _alpha, time, eye) {
        tall.frame(dt, state, eye); bits?.frame(eye, state, shared.uPoke.value); home.frame(dt, state, events, time); walls.frame(dt, state, events); stands.forEach((_, i) => { pages.up.value[i] = Math.max(0, walls.up(i)) * shared.uOpen.value; });
        // After the last boss the crowd does not stop.
        shared.uCheer.value += dt; if (state.phase === "won" && shared.uCheer.value > AGAIN) shared.uCheer.value = 0; for (const e of events) if (CHEERS.has(e.type)) shared.uCheer.value = 0;
        // The flap is open from the moment the boss folds up out of it, until he is in jail.
        const out = state.boss && state.boss.act !== "jailed" ? 1 : 0; pages.gate.z += (out - pages.gate.z) * (1 - Math.exp(-12 * dt));
      },
      setTier() {}, dispose: free,
    };
  } catch (e) { await loading.catch(() => {}); free(); throw e; }
};
