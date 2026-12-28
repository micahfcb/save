import { Pic } from "../../pic.tsx";
import type { BossArt } from "../art.ts";
import "./bookworm.css";
export const art: BossArt = {
  signs:{},
  power:<>{[0,1,2].map(i=><Pic key={i} now name="bookworm-power" className={"bookworm-tome bookworm-b"+i}/>)}</>,
};
