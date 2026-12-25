/** World 3: a paper stadium that stands up out of an open pop-up book, in the morning light of a reading lamp. */
import { Group, Mesh, RepeatWrapping, Vector2, Vector4, type Texture } from "three";
import { createHome } from "../../home/index.ts";
import { loadHome } from "../../home/models.ts";
import { loadPicture, look } from "../../kit.ts";
import type { WorldModule } from "../types.ts";
import { createPages } from "./ground.ts";
import { loadCards } from "./pack.ts";
import { paper, type Shared } from "./paper.ts";
import { createSky } from "./sky.ts";
import { createStands, plan } from "./stands.ts";
import { createTall, tallOf } from "./tall.ts";

const megabytes = (t: Texture) => { const { width, height } = t.image as ImageBitmap; return width * height * 4 * 4 / 3; };
/** What makes the crowd jump. */
const CHEERS = new Set(["jailed", "won", "waveDone"]), /** Seconds between two jumps at the end of the level. */ AGAIN = 1.9;

export const createWorld: WorldModule["createWorld"] = async ({ tier, spec, rest }) => {
  const root = new Group(), made: { dispose(): void }[] = [], keep = <T extends { dispose(): void }>(x: T): T => { made.push(x); return x; }, free = () => { for (const x of made) x.dispose(); }, low = tier === "low";
  const loading = Promise.all([loadHome(tier), loadCards(low).then(keep), ...[`prints${low ? "-s" : ""}`, "fibre", "light"].map((n) => loadPicture(`models/world/popup-${n}.webp`, tier, n.startsWith("prints")).then(keep))] as const); loading.catch(() => {});
  try {
    const [homeModels, cards, prints, fibre, light] = await loading as [Awaited<ReturnType<typeof loadHome>>, Awaited<ReturnType<typeof loadCards>>, Texture, Texture, Texture]; await rest(0.4);
    fibre.wrapS = fibre.wrapT = RepeatWrapping;
    const shared: Shared = { uPrint: { value: prints }, uFibre: { value: fibre }, uOpen: { value: 1 }, uCheer: { value: 99 }, uDown: { value: [0, 0, 0, 0] }, uPoke: { value: new Vector4() } }, stands = plan(spec), shape = (name: string) => cards.shapes.get(name)!;
    const card = keep(paper(shared)), near = keep(paper(shared, "near")), tall = createTall(spec, shared.uDown.value, shared.uPoke.value), pages = keep(createPages(shared, light, cards.ground, stands, tallOf(spec).map((s) => new Vector2(s.pos[0], s.pos[2])), [spec.bossStart[0], spec.bossStart[2] - 3], !low)), sky = keep(createSky(shared)); await rest(0.6);
    for (const [name, g] of cards.shapes) if (!/^(stand|tab)/.test(name)) { const m = new Mesh(g, name === "near" ? near : card); m.name = name; m.frustumCulled = name !== "near"; root.add(m); }
    const walls = keep(createStands(spec, stands, { stands: stands.map((_, i) => shape(`stand${i}`)), tab: shape("tab") }, { stand: keep(paper(shared, "stand")), tab: keep(paper(shared, "tab")) })), home = keep(createHome(homeModels, spec)); await rest(0.9);
    root.add(sky.mesh, pages.mesh, ...walls.meshes, home.root);
    return {
      root, opens: true, bytes: megabytes(prints) + megabytes(fibre) + megabytes(light) + 512 * 128 * 8 + homeModels.bytes,
      light() {
        look.uKey.value.set(...cards.key); look.uKeyColor.value.setRGB(1.50, 1.17, 0.76); look.uFillUp.value.setRGB(0.44, 0.47, 0.54); look.uFillDown.value.setRGB(0.46, 0.37, 0.29); look.uFront.value.setRGB(0.30, 0.26, 0.24);
        look.uRimColor.value.setRGB(1.5, 1.2, 0.8); look.uHazeColor.value.setRGB(0.52, 0.72, 0.74); look.uHazeKey.value.setRGB(0.95, 0.80, 0.55); look.uHaze.value.set(0.007, 34, 0.35);
        look.uSkyLow.value.setRGB(0.75, 0.80, 0.78); look.uSkyHigh.value.setRGB(0.30, 0.48, 0.58); look.uGrade.value.set(1.12, 1.14, 0.24, 0.90); look.uShadeInk.value.set(0.016, 0.034, 0.030, 0);
      },
      arrive(k) { shared.uOpen.value = k; },
      frame(dt, state, events, _alpha, time, eye) {
        tall.frame(dt, state, eye); home.frame(dt, state, events, time); walls.frame(dt, state, events); stands.forEach((_, i) => { pages.up.value[i] = Math.max(0, walls.up(i)) * shared.uOpen.value; });
        // After the last boss the crowd does not stop.
        shared.uCheer.value += dt; if (state.phase === "won" && shared.uCheer.value > AGAIN) shared.uCheer.value = 0; for (const e of events) if (CHEERS.has(e.type)) shared.uCheer.value = 0;
        // The flap is open from the moment the boss folds up out of it, until he is in jail.
        const out = state.boss && state.boss.act !== "jailed" ? 1 : 0; pages.gate.z += (out - pages.gate.z) * (1 - Math.exp(-12 * dt));
      },
      setTier() {}, dispose: free,
    };
  } catch (e) { await loading.catch(() => {}); free(); throw e; }
};
