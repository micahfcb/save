/** The door to the files of the cast worker: characters, effects and bosses. While one is missing, a stand-in or nothing takes its place. */
import type { BossId, ScenePart } from "../contract.ts";
import { standInCast } from "./standins.ts";
import { VIEWS, type BossView } from "./views.ts";

type Maker = Record<string, (() => ScenePart) | undefined>;
const cast = import.meta.glob<Maker>("./cast/index.ts"), fx = import.meta.glob<Maker>("./fx/index.ts"), bosses = import.meta.glob<Maker>("./bosses/*.ts");

const plain = typeof location !== "undefined" && new URLSearchParams(location.search).has("plain");
export async function makeCast(): Promise<ScenePart> { const m = plain ? null : await cast["./cast/index.ts"]?.(); return m?.createCast?.() ?? standInCast(); }
export async function makeFx(): Promise<ScenePart | null> { const m = plain ? null : await fx["./fx/index.ts"]?.(); return m?.createFx?.() ?? null; }
/** `bosses/ghost.ts` exports `createGhost`, and so on. `view` in it is for the camera, see views.ts. */
export async function makeBoss(id: BossId): Promise<ScenePart | null> { const m = plain ? null : await bosses[`./bosses/${id}.ts`]?.(), view = (m as { view?: BossView } | null | undefined)?.view; if (view) VIEWS[id] = view; return m?.[`create${id[0].toUpperCase()}${id.slice(1)}`]?.() ?? null; }
