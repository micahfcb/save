import { Pic } from "../../pic.tsx";
import type { BossArt } from "../art.ts";
import "./pincer.css";

const icon=(name:string)=><svg className="pincer-seal" viewBox="0 0 100 100" aria-hidden="true">
  <circle cx="50" cy="50" r="46" fill="#086479" stroke="#ffc946" strokeWidth="6"/>
  <g stroke="#482741" strokeWidth="3.4" strokeLinejoin="round" strokeLinecap="round">
    {name==="palm"?<>
      <path fill="#ffc15b" d="M27 83Q52 60 45 31L54 33Q67 53 48 83Z"/>
      <path fill="#70e994" d="M49 32Q24 17 14 52L29 46L35 38L35 45L49 38Q60 38 68 60L73 51L85 56Q82 33 57 31Q70 28 76 17Q57 10 49 32Z"/>
      <circle cx="46" cy="40" r="7" fill="#c36b3c"/>
    </>:name==="shell"?<>
      <path fill="#ffafbb" d="M39 79Q-2 50 20 35Q21 18 38 24Q50 9 62 24Q79 18 80 35Q102 50 61 79Z"/>
      <path fill="none" d="M42 73L24 39M47 72L39 27M53 72L61 27M58 73L76 39"/>
      <circle cx="50" cy="72" r="10" fill="#fffbd3"/>
    </>:name==="rock"?<>
      <path fill="#bcc7fa" d="M12 68L23 40L52 19L74 29L87 66L68 80L26 77Z"/>
      <path fill="#7661bd" d="M23 40L52 46L74 29L87 66L68 80L53 68L52 46Z"/>
      <path fill="none" stroke="white" d="M33 39L51 27"/>
    </>:name==="dig"?<>
      <path d="M24 77L76 23M24 23L76 77" stroke="#ffdf51" strokeWidth="13" className="pincer-mark"/>
    </>:<>
      <path fill="#ffe6ac" d="M15 21L37 26L59 17L85 22L80 81L58 76L36 84L14 76Z"/>
      {name==="map"?<path fill="none" strokeDasharray="3 8" strokeWidth="5" d="M24 67Q51 71 37 50T64 34"/>:<path d="M21 51H78M50 24V76" stroke="#186b88" strokeWidth="5" strokeDasharray="4 6"/>}
      <path d="M-10-10L10 10M-10 10L10-10" stroke="#da2549" strokeWidth="8" transform={name==="map"?"translate(66 36)":"translate(50 51)"} className="pincer-mark"/>
    </>}
  </g>
</svg>;
export const art:BossArt={
  signs:{map:icon("map"),palm:icon("palm"),shell:icon("shell"),rock:icon("rock"),cross:icon("cross"),dig:icon("dig")},
  power:<Pic now name="pincer-power" className="pincer-line"/>,
};
