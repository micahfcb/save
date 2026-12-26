import { Pic } from "../../pic.tsx";
import type { BossArt } from "../art.ts";
import "./crest.css";

export const art: BossArt = {
  signs: { cord: <><Pic name="bed" className="dish" /><Pic name="crest-hid" className="hid" /><Pic name="crest-found" className="there" /><Pic name="crest-cord" className="cord" /><Pic name="lamine" className="me" /></> },
  film: <><Pic name="crest-hid" className="hid" /><Pic name="crest-found" className="there" /><Pic name="crest-cord" className="cord" /><Pic name="lamine" className="me" /><Pic name="ball" className="ball" /></>,
  power: <Pic now name="crest-gust" className="shot" />,
};
