import type { BossId } from "../../contract.ts";
import type { BossRules } from "./boss.ts";
import { dragon } from "./dragon.ts";
import { ghost } from "./ghost.ts";
import { octopus } from "./octopus.ts";
import { pitch } from "./pitch.ts";
import { robot } from "./robot.ts";
import { sock } from "./sock.ts";
import { vacuum } from "./vacuum.ts";
import { word } from "./word.ts";
import { scribble } from "./scribble.ts";

/** The register. A boss that is not here cannot be reached. */
export const BOSSES: Partial<Record<BossId, BossRules>> = { ghost, word, pitch, robot, sock, octopus, vacuum, dragon, scribble };
