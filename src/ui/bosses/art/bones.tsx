import { Pic } from "../../pic.tsx";
import type { BossArt } from "../art.ts";
import "./bones.css";

const fossil = (d:string) => <svg className="bones-card" viewBox="0 0 100 100" aria-hidden="true">
  <circle cx="50" cy="50" r="46" stroke="#f4be7f" strokeWidth="6" fill="#54322a"/>
  <path className="bones-piece" d={d} fill="#fff5cf" stroke="#fff5cf" strokeWidth="3" strokeLinejoin="round" />
</svg>;
export const art: BossArt = {
  signs:{
    jaw:fossil("M18 32Q40 57 82 42Q77 80 32 64Z M35 46L39 34L45 50 M52 50L57 36L62 49 M68 47L74 32L77 47"),
    rib:fossil("M24 72C5 31 46 7 74 32C85 42 84 62 71 76C81 33 34 25 35 57L37 69Z"),
    femur:fossil("M29 55L55 29C52 14 72 12 72 26C88 27 85 47 69 43L43 69C47 85 26 88 26 72C12 72 14 52 29 55Z"),
    tail:fossil("M17 37L32 26L44 46L40 60L23 61Z M47 50L60 45L66 62L52 68L45 61Z M66 47Q80 40 81 22Q91 45 71 60Z"),
  },
  power:<Pic now name="bones-power" className="bones-shot" />,
};
