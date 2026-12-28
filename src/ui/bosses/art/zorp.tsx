import { Pic } from "../../pic.tsx";
import type { BossArt } from "../art.ts";
import "./zorp.css";

const lever = <><Pic name="zorp-lever" className="zorp-ready" /><Pic name="zorp-pulled" className="zorp-pulled" /><Pic name="hand" className="zorp-hand" /></>;

function Gravity({ rug = false }: { rug?: boolean }) {
  return <span className="zorp-demo">
    <i className="zorp-deck" /><i className="zorp-wake" /><i className="zorp-lift" />
    {lever}
    {rug ? <Pic name="crook-sneak" className="zorp-rider" /> : <>
      <i className="zorp-cord" /><Pic name="zorp-lamp" className="zorp-lamp" />
      <Pic name="zorp-him" className="zorp-standing" /><Pic name="zorp-up" className="zorp-rider" />
      <Pic name="zorp-dizzy" className="zorp-stunned" /><Pic name="star-on" className="zorp-spark" />
    </>}
  </span>;
}

export const art: BossArt = {
  signs: {
    lever: <Gravity />,
    rug: <Gravity rug />,
    boots: <span className="zorp-boot-demo">
      <i className="zorp-deck" /><Pic name="zorp-heavy" className="zorp-heavy" /><Pic name="zorp-him" className="zorp-standing" />
      <Pic name="ball" className="zorp-kick" /><Pic name="zorp-boots" className="zorp-boots" />
    </span>,
  },
  film: <Gravity />,
  power: <><i className="zorp-ring" /><Pic now name="zorp-power" className="zorp-shot" /></>,
};
