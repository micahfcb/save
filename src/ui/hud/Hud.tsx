/** The view during play. React lays the pieces out once. After that `HudView` moves them, without React, in the frame of the game. */
import { useImperativeHandle, useLayoutEffect, useRef, type Ref } from "react";
import type { BossId } from "../../contract.ts";
import { BUTTONS } from "../size.ts";
import { ART } from "../bosses/art.ts";
import { Pic } from "../pic.tsx";
import { ALL_NEWS, Dizzy, Story } from "../Story.tsx";
import { HudView, type HudHandle, type HudParts } from "./view.ts";

// The whole group shifts together to clear the notch and home indicator.
const buttonStyle = ({ x, y, r }: typeof BUTTONS[keyof typeof BUTTONS]) => ({
  width: `calc(var(--u) * ${2 * r})`, height: `calc(var(--u) * ${2 * r})`,
  right: `calc(var(--u) * ${x - r} + max(0px, var(--safe-r) - var(--u) * 3))`,
  bottom: `calc(var(--u) * ${y - r} + max(0px, var(--safe-b) - var(--u) * 4.5))`,
});

const HOODS = 10;
/** The energy around a portrait: whole, or half broken off with a danger sign. The next hit turns him then. */
const Ring = () => <span className="energy"><Pic name="energy" className="whole" /><Pic name="energy-low" className="low" /><Pic name="alert" className="alert" /></span>;
/** The way of everybody in the films of the chalk world: along the front, and then round the stick. art/ui/round.py moves them on the same way. */
const LINE = <svg className="line" viewBox="0 0 52 26"><path d="M-10 22.2H27A12.5 5 0 0 0 27 12.2A12.5 5 0 0 0 27 22.2A12.5 5 0 0 0 27 12.2A12.5 5 0 0 0 27 22.2A12.5 5 0 0 0 27 12.2A12.5 5 0 0 0 27 22.2" /></svg>;
const Beads = () => <span className="beads"><Pic name="beads-off" /><Pic name="beads-on" className="part on" /><Pic name="beads-lock" className="part lock" /></span>;

export function Hud({ ref, parts, away, boss }: { ref: Ref<HudHandle>; /** The boss of this level: his own signs and film. */ boss?: BossId; parts: Omit<HudParts, "root">; /** A menu stands in front. */ away: boolean }) {
  const root = useRef<HTMLDivElement>(null);
  useImperativeHandle(ref, () => new HudView({ ...parts, root: root.current! }), [parts]);
  useLayoutEffect(() => { root.current!.classList.toggle("away", away); }, [away]);
  return (
    <div className="hud blank" ref={root}>
      <div className="edge jail-way"><Pic name="pointer" /><Pic name="jail" className="what" /></div>
      <div className="edge friend-way"><Pic name="pointer" /><Pic name="lamine-turned" className="what" /></div>
      <div className="edge crook-way"><Pic name="pointer" />{["sneak", "shield", "dasher", "grabber"].map((k) => <Pic key={k} name={`crook-${k}`} className={`what c-${k}`} />)}</div>
      <div className="edge goal-way"><Pic name="pointer" /><img className="what" alt="" draggable={false} /></div>
      <div className="edge lamp-way"><Pic name="pointer" /><Pic name="lantern" className="what" /></div>
      <div className="marker"><Pic name="marker" /><Story className="lamp-sign" signs={["lamp", "door", "nose", "peg", "wall", "tab", "fall", "pull", "mouth", "grab", "pop", "flop", "raise", "cover", "lift", "shelter", "wait", "close", "lump", "pepper", "fling", "candy", "thread", "trick", "goal", "lid", "hit", "round", "rub", "stick", "bait"]} boss={boss} /></div>
      {/* A turned friend, while the large sign shows a pepper that he can kick now. */}
      <div className="marker mate"><Pic name="marker" /></div>
      {/* The trick of the ghost without a word: the ball lights the lantern, the hero stands in its light, the ghost flies at him, and in the light he turns solid. */}
      <div className="lesson"><b><i /></b>
        <span className="for-ghost"><Pic name="lantern" className="off" /><Pic name="lantern-lit" className="lit" /><Pic name="ghost-1" className="ghost" /><Pic name="ball" className="ball" /><Pic name="lamine" className="me" /></span>
        {/* With the peg on his nose the ball bounces off. Without it, a kick breaks the word into letters. */}
        <span className="for-word">{["b", "o", "s", "s"].map((c, i) => <Pic key={i} name={`letter-${c}`} className={`l${i}`} />)}<Pic name="nose" className="nose" /><Pic name="peg" className="peg" /><Pic name="ball" className="ball" /></span>
        {/* A pull at the tab, and the stand flops down on whoever hides behind it. */}
        <span className="for-stand"><Dizzy name="crook-dasher" /><Dizzy name="crook-sneak" className="other" /><Pic name="stand" className="stand" /><Pic name="tab" className="tab" /><Pic name="hand" className="hand" /></span>
        <span className="for-card"><Dizzy name="crook-dasher" /><Dizzy name="crook-sneak" className="other" /><Pic name="card" className="stand" /><Pic name="can-ring" className="tab" /><Pic name="hand" className="hand" /></span>
        {/* Pull the wall up, hide behind it, wait until the lava on it is dark, and kick the lump back at him. */}
        <span className="for-robot"><Pic name="robot-1" className="up" /><Pic name="robot-dizzy" className="down" /><Pic name="card" className="card" /><Pic name="can-ring" className="ring" /><Pic name="hand" className="hand" /><Pic name="lava" className="lava" /><Pic name="lump" className="lump" /><Pic name="lamine" className="me" /><Pic name="ball" className="ball" /></span>
        {/* His flag sticks in the ground. Pull it out: he falls over, and a ball goes into his mouth. */}
        <span className="for-pitch"><Pic name="pitch-1" className="up" /><Pic name="field" className="field" /><Pic name="pitch-dizzy" className="small" /><Pic name="flag" className="foot" /><Pic name="flag" className="flag" /><Pic name="hand" className="hand" /><Pic name="ball" className="ball" /></span>
        {/* A pepper flies into his open mouth, he turns green, and a hand takes him. */}
        <span className="for-sock"><Pic name="hole" className="hole" /><Pic name="sock-1" className="up" /><Pic name="sock-dizzy" className="down" /><Pic name="hole" className="hole front" /><Pic name="pepper" className="pepper" /><Pic name="ball" className="ball" /><Pic name="hand" className="hand" /></span>
        {/* Round 2: sprinkles make him open his mouth wide, and then the pepper flies in. */}
        <span className="for-sock for-candy"><Pic name="hole" className="hole" /><Pic name="sock-2" className="shut" /><Pic name="sock-1" className="up" /><Pic name="sock-dizzy" className="down" /><Pic name="hole" className="hole front" /><Pic name="candy" className="candy" /><Pic name="sprinkle" className="she" /><Pic name="bomb" className="bomb" /><Pic name="ball" className="ball" /><Pic name="lamine" className="me" /><Pic name="pepper" className="pepper" /></span>
        {/* Round 3: a hand pulls the red thread, he is tied with his mouth open, and then the pepper. */}
        <span className="for-sock for-thread"><Pic name="hole" className="hole" /><Pic name="sock-2" className="shut" /><Pic name="sock-1" className="up" /><Pic name="sock-dizzy" className="down" /><Pic name="tie" className="tie" /><Pic name="hole" className="hole front" /><Pic name="thread" className="thread" /><Pic name="pepper" className="pepper" /><Pic name="ball" className="ball" /><Pic name="hand" className="hand" /></span>
        {/* His eye and his gloves follow the hero who is played. A tap on the switch button, and the other one rings the gong in the open half. */}
        <span className="for-octopus"><i className="beam" /><Pic name="goal" className="goal" /><Pic name="gong" className="gong" /><Pic name="octopus-1" className="him first" /><Pic name="octopus-left" className="him left" /><Pic name="octopus-2" className="him lost" /><Pic name="octopus-dizzy" className="him down" /><Pic name="gloves" className="gloves" />
          <Pic name="halo" className="halo" /><Pic name="lamine" className="me" /><Pic name="sprinkle" className="she" /><Pic name="bomb" className="bomb" /><span className="button"><Pic name="bed-gold" /><Pic name="sprinkle" className="f-she" /><Pic name="lamine" className="f-me" /></span><Pic name="hand-point" className="tap" /><Pic name="hand" className="hand" /></span>
        {/* The same trick with a crook and his lid: he holds it to the hero who is played, so the other one hits him from behind. */}
        <span className="for-lid"><Dizzy name="crook-shield" /><Pic name="halo" className="halo" /><Pic name="lamine" className="me" /><Pic name="sprinkle" className="she" /><Pic name="ball" className="ball" /><Pic name="bomb" className="bomb" /><span className="button"><Pic name="bed-gold" /><Pic name="sprinkle" className="f-she" /><Pic name="lamine" className="f-me" /></span><Pic name="hand-point" className="tap" /></span>
        {/* A hit breaks his ring. Whoever throws somebody in jail has it whole again. Two hits, and he wears the mask, until a friend touches him. */}
        <span className="for-danger"><Pic name="jail" className="cell" /><span className="him"><Pic name="bed" /><Pic name="lamine" className="me" /><Pic name="lamine-turned" className="mask" /><Pic name="energy" className="whole" /><Pic name="energy-low" className="low" /><Pic name="alert" className="alert" /></span><Pic name="crook-dasher" className="bad" /><Pic name="crook-dasher" className="thrown" /><Pic name="sprinkle" className="she" /></span>
        {/* Who follows the yellow line is led round the violet stick: the sneaks get dizzy, and the cord of the vacuum gets too short, so his plug pops out. */}
        <span className="for-round for-duck">{LINE}<Pic name="chalk-stick" className="chalk" />{[1, 2, 3].map((i) => <span key={i} className={`run d${i}`}><Dizzy name="crook-sneak" /></span>)}<Pic name="lamine" className="run me" /></span>
        <span className="for-round for-vacuum">{LINE}<i className="socket" /><i className="cord one" /><i className="cord two" /><Pic name="chalk-stick" className="chalk" />
          <svg className="coil" viewBox="0 0 52 26"><path d="M24.9 15.4A2.1 1.1 0 0 0 29.1 15.4" /><path className="again" d="M24.9 14A2.1 1.1 0 0 0 29.1 14" /></svg>
          <span className="run him"><span><Pic name="vacuum-right" className="to-right" /><Pic name="vacuum-left" className="to-left" /><Pic name="vacuum-dizzy" className="down" /></span></span><Pic name="lamine" className="run me" /><Pic name="chalk-plug" className="plug" /><Pic name="hand" className="hand" /></span>
        {/* The second and third round of a boss: only what is new. */}
        <Story className="for-news" signs={ALL_NEWS} />
        {boss && ART[boss]?.film && <span className={`for-own for-${boss}`}>{ART[boss].film}</span>}
        {/* B, O, S, S go to jail in this order. */}
        <span className="for-order"><Pic name="jail" className="cell" />{["b", "o", "s", "s"].map((c, i) => <Pic key={i} name={`letter-${c}`} className={`l${i}`} />)}</span>
      </div>

      <div className="heroes">
        {/* A tap on a portrait plays that hero. Who stands in which place is known when the level begins. */}
        {[0, 1, 2, 3, 4].map((i) => <button key={i} type="button" className="hero away" data-play="pick" data-place={i} aria-label={`Play hero ${i + 1}`} tabIndex={-1}><img className="own-face" alt="" draggable={false} /><img className="turned-face" alt="" draggable={false} /><Ring /></button>)}
      </div>
      <div className="crooks">{Array.from({ length: HOODS }, (_, i) => <span key={i} className="hood"><Pic name="hood-free" className="free" /><Pic name="hood-in" className="in" /></span>)}<b /></div>
      <div className="boss">
        {["1", "2", "3", "dizzy"].map((m) => <Pic key={m} name={`ghost-${m}`} className={`mood m-${m}`} />)}
        <span className="stages">{[1, 2, 3, 4].map((i) => <i key={i} />)}</span>
        <span className="letters">{["b", "o", "s", "s"].map((c, i) => <span key={i}><Pic name={`letter-${c}`} /></span>)}</span>
      </div>
      <button type="button" className="play-button pause-button" data-play="none" aria-label="Pause"><Pic name="b-pause" /></button>

      <div className="stick"><Pic name="stick-base" className="base" /><Pic name="stick-knob" className="knob" /></div>
      <button type="button" className="play-button swap" data-play="swap" style={buttonStyle(BUTTONS.swap)} aria-label="Switch heroes" tabIndex={-1}>
        <Beads /><Pic name="bed" /><Pic name="bed-gold" className="gold" /><img className="face" alt="" draggable={false} />
      </button>
      {/* Two large buttons, and neither ever changes its place or its job. */}
      <button type="button" className="play-button big action" data-play="action" style={buttonStyle(BUTTONS.action)} aria-label="Attack" tabIndex={-1}>
        <Beads /><Pic name="bed" className="bed" /><Pic name="bed-gold" className="bed gold" /><Pic name="ball" className="thing kick" /><Pic name="bomb" className="thing bomb" /><img className="thing power-pic" alt="" draggable={false} />
      </button>
      <button type="button" className="play-button big grip" data-play="grab" style={buttonStyle(BUTTONS.grab)} aria-label="Grab" tabIndex={-1}>
        <Beads /><Pic name="bed" className="bed" /><Pic name="bed-gold" className="bed gold" /><Pic name="hand" className="thing grab" /><Pic name="crook-sneak" className="thing toss" /><Pic name="ghost-dizzy" className="thing toss-boss" />
        <Pic name="jail" className="thing to-jail" /><img className="thing to-friend" alt="" draggable={false} /><span className="thing to-bounce"><Pic name="jail" /><svg viewBox="0 0 40 40" aria-hidden="true"><path d="M3 35 14 20 22 31 34 12M25 13l10-3 1 11" /></svg></span>
      </button>

      <div className="hint"><Pic name="hand-point" /></div>
      <p className="plate caption"><span /></p>
      <div className="flying" />
    </div>
  );
}
