/**
 * The test page of the cast. The game never loads this file. In the console: `await go("lineup")`, `await go("portraits")`.
 */
import { jobs as faces } from "./faces.ts";
import { jobs as portraits } from "./portraits.ts";
import { jobs as sheets } from "./sheets.ts";

const jobs: Record<string, (...a: never[]) => Promise<unknown>> = { ...portraits, ...sheets, ...faces };
/** Starts a job. The result or the error is kept in `window.done`, because a hidden tab may be slow. */
const go = async (name: string, ...a: never[]) => { Object.assign(window, { done: null }); let done: unknown; try { done = await jobs[name](...a); } catch (e) { done = String(e instanceof Error ? e.stack : e); } Object.assign(window, { done: done ?? "ok" }); return done; };
Object.assign(window, { go, jobs, ready: true });
