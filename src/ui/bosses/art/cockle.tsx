import { Pic } from "../../pic.tsx";
import type { BossArt } from "../art.ts";
import "./cockle.css";
export const art:BossArt={
  signs:{},
  power:<>{[0,1,2].map(i=><Pic key={i} now name="cockle-power" className={"cockle-lamb cockle-lamb"+i}/>)}</>,
};
