import { Pic } from "../../pic.tsx";
import type { BossArt } from "../art.ts";
import "./lacabaca.css";

const step = (id: string) => <><Pic name="bed" className="dish" /><i className={`pad ${id}`}><Pic name={`word-${id}`} /></i><Pic name="lamine" className="me" /></>;
export const art: BossArt = {
  signs: {
    // Each song is another one, so these two show notes and no word: a picture of a pad would tell a wrong song.
    listen: <><Pic name="bed" className="dish" /><Pic name="lacabaca-2" className="him" /><Pic name="lacabaca-note" className="word w0" /><Pic name="lacabaca-note" className="word w1" /></>,
    back: <><Pic name="bed" className="dish" /><i className="pad p0"><Pic name="lacabaca-note" /></i><i className="pad p1"><Pic name="lacabaca-note" /></i><Pic name="lamine" className="me" /></>,
    la: step("la"), ca: step("ca"), ba: step("ba"), ka: step("ka"),
    wait: <><Pic name="bed" className="dish" /><i /><Pic name="lacabaca-1" className="bus" /><Pic name="lamine" className="me" /></>,
  },
  power: <Pic now name="lacabaca-road" className="shot" />,
};
