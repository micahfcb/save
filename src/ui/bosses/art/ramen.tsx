import { Pic } from "../../pic.tsx";
import type { BossArt } from "../art.ts";
import "./ramen.css";

const kick = (id: string) => <><Pic name="bed-gold" className="dish" /><Pic name="food-bowl" className="bowl" /><Pic name={`food-${id}`} className="food" /><Pic name="ball" className="ball" /></>;
export const art: BossArt = {
  signs: {
    egg: kick("egg"), corn: kick("corn"), onion: kick("onion"), fish: kick("fish"),
    // He thinks, and every time of something else.
    look: <><Pic name="bed" className="dish" /><Pic name="ramen-1" className="him" /><i className="cloud">{["egg", "corn", "fish"].map((id, i) => <Pic key={id} name={`food-${id}`} className={`f${i}`} />)}</i></>,
  },
  // A noodle flies over, winds round all three, and pulls them to him.
  power: <><i className="string" />{[0, 1, 2].map((i) => <Pic now key={i} name="ramen-whip" className={`coil c${i}`} />)}</>,
};
