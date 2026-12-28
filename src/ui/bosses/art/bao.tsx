import { Pic } from "../../pic.tsx";
import type { BossArt } from "../art.ts";
import "./bao.css";

const get = (name: string) => <><Pic name="bed-gold" className="dish" /><Pic name={name} className="bao-thing" /><Pic name="hand" className="hand" /></>;
const put = (name: string, n: number) => <><Pic name="bed-gold" className="dish" /><Pic name={`bao-vent${n}`} className="bao-vent" /><Pic name={name} className="bao-thing" /></>;
export const art: BossArt = {
  signs: {
    vent: <><Pic name="bed-gold" className="dish" /><i className="bao-puff one" /><i className="bao-puff two" /><i className="bao-puff three" /><Pic name="bao-brass" className="bao-thing" /><Pic name="hand" className="hand" /></>,
    "get-fish": get("bao-fish"), "get-flower": get("bao-flower"), "get-leaf": get("bao-leaf"), "get-lid": get("bao-lid"),
    "put-fish": put("bao-fish", 1), "put-flower": put("bao-flower", 2), "put-leaf": put("bao-leaf", 3),
    cover: <><Pic name="bed-gold" className="dish" /><Pic name="bao-sits" className="bao-him" /><Pic name="bao-lid" className="bao-top" /></>,
  },
  film: <><Pic name="bao-vent1" className="bao-vent" /><Pic name="bao-fish" className="bao-thing" /><Pic name="bao-1" className="bao-him" /><Pic name="bao-sits" className="bao-cozy" /><Pic name="bao-lid" className="bao-top" /><Pic name="bao-floats" className="bao-air" /><Pic name="lamine" className="bao-me" /><Pic name="ball" className="bao-ball" /></>,
  power: <Pic now name="bao-cloud" className="bao-shot" />,
};
