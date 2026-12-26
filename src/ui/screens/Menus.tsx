/** All full-size views beside play. Each asks one question, and its large golden button is the answer that most players want. */
import { useContext, useEffect, useRef, useState } from "react";
import type { StarKind, Volumes } from "../../contract.ts";
import type { Goals } from "../../game/progress.ts";
import { buildId } from "../../shell.js";
import { Pic, portrait } from "../pic.tsx";
import { Plate, Press, Screen, Shelf, Sounds, Stars, useSwipe } from "../parts.tsx";
import { Story, isShared } from "../Story.tsx";
import type { Tip } from "../words.ts";

/** The coil that is laid while a place is built. `p` 0 to 1. */
export const Coil = ({ p }: { p: number }) => (
  <span className="coil" role="progressbar" aria-label="Loading" aria-valuenow={Math.round(p * 100)}>
    <Pic name="ring-bed" /><Pic name="ring" className="laid" style={{ "--p": `${Math.round(p * 48) / 48}` } as React.CSSProperties} /><Pic name="ball" className="hop" />
  </span>
);

/** The name of the game stands from the first moment on. Until the museum is built, the coil has the place of the button. */
export function Title({ ready, busy, onPlay, onSettings }: { /** 0 to 1. */ ready: number; busy: number | null; onPlay(): void; onSettings(): void }) {
  const waits = ready < 1 || busy !== null;
  return (
    <Screen name="title" shade={ready < 1}>
      <h1 className="lettering"><Pic name="title" /><span className="heard">Save</span></h1>
      {waits ? <div className="big-spot"><Coil p={busy ?? ready} /></div> : (
        <>
          <Press pic="go-play" label="Play" size={34} main className="big-spot breathes" sound="enter" onTap={onPlay} />
          <Press pic="b-settings" label="Settings" size={15} className="corner right" sound="open" onTap={onSettings} />
        </>
      )}
    </Screen>
  );
}

export type Place = { name: string; stars: boolean[]; state: "open" | "locked" | "covered" | "photo" };
/** What each picture on the walls is by now, for the row of beads. */
export type Bead = "done" | "next" | "open" | "locked" | "photo";
/** Up to so many beads stand in one row. A longer hall is cut into rooms of ten: the beads of this room, and a plate with its numbers for each other one. */
const ROW = 14, ROOM = 10;
/** The way through the hall. A finger on the beads goes to that picture, also while it slides along. A plate goes to the first picture of its room that is still to be played. */
function Way({ path, at, onJump }: { path: Bead[]; at: number; onJump(to: number): void }) {
  const row = useRef<HTMLDivElement>(null), held = useRef(false), rooms = path.length <= ROW ? [0] : Array.from({ length: Math.max(1, Math.round(path.length / ROOM)) }, (_, i) => i * ROOM), end = (i: number) => rooms[i + 1] ?? path.length;
  const slide = (e: React.PointerEvent) => {
    let best = at, near = Infinity; for (const el of row.current!.querySelectorAll<HTMLElement>("i")) { const r = el.getBoundingClientRect(), d = Math.hypot(e.clientX - r.left - r.width / 2, e.clientY - r.top - r.height / 2); if (d < near) { near = d; best = Number(el.dataset.at); } }
    if (best !== at) onJump(best);
  };
  return (
    <div className="path">
      {rooms.map((from, i) => at >= from && at < end(i)
        ? <div key={from} ref={row} className="beads-row" role="slider" aria-label="Picture" aria-valuemin={1} aria-valuemax={path.length} aria-valuenow={at + 1} onPointerDown={(e) => { held.current = true; e.currentTarget.setPointerCapture(e.pointerId); slide(e); }} onPointerMove={(e) => { if (held.current) slide(e); }} onPointerUp={() => { held.current = false; }} onPointerCancel={() => { held.current = false; }}>
            {path.slice(from, end(i)).map((b, k) => <i key={k} data-at={from + k} className={`${b} ${from + k === at ? "here" : ""}`} />)}</div>
        : <button key={from} type="button" className={`room ${path.slice(from, end(i)).includes("next") ? "calls" : path.slice(from, end(i)).every((b) => b === "done" || b === "photo") ? "all" : ""}`} aria-label={`Pictures ${from + 1} to ${end(i)}`} onClick={() => { const open = path.slice(from, end(i)).findIndex((b) => b === "next" || b === "open"); onJump(from + Math.max(0, open)); }}>{from + 1}–{Math.min(end(i), from + ROOM)}</button>)}
    </div>
  );
}
export function Gallery({ place, at, count, pals, path, busy, photo, onJump, onMove, onNext, onPlay, onLook, onBack, onSettings }: {
  place: Place; at: number; count: number; pals: number; path: Bead[]; busy: number | null; /** The group photo, which hangs in the last place. */ photo: string | null; /** Shows it large. */ onLook(): void; onMove(way: 1 | -1): void; /** Far away with one step. */ onJump(to: number): void; /** To the picture that is to be played now. */ onNext(): void; onPlay(): void; onBack(): void; onSettings(): void;
}) {
  const play = useContext(Sounds), move = (way: 1 | -1) => { if (at + way >= 0 && at + way < count) { play("swipe"); onMove(way); } }, go = useRef(move);
  go.current = move;
  const swipe = useSwipe(move);
  useEffect(() => {
    const key = (e: KeyboardEvent) => { const way = e.code === "ArrowRight" || e.code === "KeyD" ? 1 : e.code === "ArrowLeft" || e.code === "KeyA" ? -1 : 0; if (way && !e.repeat) { e.preventDefault(); go.current(way); } };
    addEventListener("keydown", key);
    return () => removeEventListener("keydown", key);
  }, []);
  return (
    <Screen name="gallery" shade={false}>
      <div className="swipe" {...swipe} />
      <Press pic="b-back" label="Back" size={15} className="corner left" sound="back" onTap={onBack} />
      <Press pic="b-settings" label="Settings" size={15} className="corner right" sound="open" onTap={onSettings} />
      <div className="team" role="img" aria-label={`${pals} friends in the team`}><Pic name="pal-1" /><b>{pals}</b></div>
      {at > 0 && <Press pic="b-left" label="Picture before" size={18} className="side left" sound={null} onTap={() => move(-1)} />}
      {at < count - 1 && <Press pic="b-right" label="Next picture" size={18} className="side right" sound={null} onTap={() => move(1)} />}
      {path.length > 1 && <Way path={path} at={at} onJump={(to) => { play("swipe"); onJump(to); }} />}
      <div className="label" key={at}>
        {place.state === "open" && <Stars got={place.stars} size={13} />}
        <Plate>{place.state === "covered" ? "Coming soon" : place.name}</Plate>
      </div>
      {busy !== null ? <div className="play-spot"><Coil p={busy} /></div>
        : place.state === "photo" ? <Print file={photo!} onTap={onLook} />
        : place.state === "open" ? <Press pic="go-play" label={`Play ${place.name}`} size={30} main className="play-spot breathes" sound="enter" onTap={onPlay} />
        : <Press pic="b-lock" label="Locked. To the open picture" size={22} sound="locked" className="play-spot" onTap={onNext} />}
    </Screen>
  );
}

/** A small print of the group photo. A tap shows it large. */
function Print({ file, onTap }: { file: string; onTap(): void }) {
  const play = useContext(Sounds), el = useRef<HTMLButtonElement>(null);
  useEffect(() => { el.current?.focus({ preventScroll: true }); }, []);
  return <button ref={el} type="button" aria-label="Look at the photo" className="print play-spot" onClick={() => { play("open"); onTap(); }}><img src={file} alt="" draggable={false} /></button>;
}
/** The photo as large as the screen. A tap anywhere goes back to the hall. */
export function Photo({ file, onBack }: { file: string; onBack(): void }) {
  const play = useContext(Sounds);
  return (
    <Screen name="photo" shade={false}>
      <button type="button" className="whole" aria-label="All heroes together. Back" autoFocus onClick={() => { play("back"); onBack(); }}><img src={file} alt="" draggable={false} /></button>
    </Screen>
  );
}

export function Pause({ dark, onContinue, onAgain, onGallery, onSettings }: { /** The graphics card has lost the picture. */ dark: boolean; onContinue(): void; onAgain(): void; onGallery(): void; onSettings(): void }) {
  return (
    <Screen name="pause">
      <Shelf>
        <Press pic="b-gallery" label="All pictures" size={18} sound="back" onTap={onGallery} />
        <Press pic="b-again" label="Start again" size={18} onTap={onAgain} />
        <Press pic="b-settings" label="Settings" size={18} sound="open" onTap={onSettings} />
        <Press pic="go-play" label="Go on" size={32} main off={dark} className={dark ? "" : "breathes"} onTap={onContinue} />
      </Shelf>
    </Screen>
  );
}

export function Lost({ tip: t, first, onAgain, onGallery }: { tip: Tip; /** A hero of the team that played. */ first: StarKind; onAgain(): void; onGallery(): void }) {
  return (
    <Screen name="lost">
      <Shelf>
        <Press pic="b-gallery" label="All pictures" size={18} sound="back" onTap={onGallery} />
        <div className="tip">{t.sign ? <Story signs={isShared(t.sign) ? [t.sign] : []} only={t.sign} boss={t.boss} /> : <Pic name={t.pic === "lamine-turned" ? portrait(first, true) : t.pic} />}<Plate>{t.line}</Plate></div>
        <Press pic="go-again" label="Again" size={34} main className="breathes" sound="enter" onTap={onAgain} />
      </Shelf>
    </Screen>
  );
}

/** What each star is for, as a picture: everybody in jail, throws that go round a corner, and a hero with his ring still whole. It lights up with its star. Whoever was turned shows his mask instead. */
const For = ({ got, first }: { got: Goals; first: StarKind }) => (
  <div className="for">
    {got.map((on, i) => (
      <span key={i} className={on ? "earned" : ""} style={{ animationDelay: `${0.8 + i * 0.42}s` }}>
        {i === 0 ? <Pic name="jail" /> : i === 1 ? <><Pic name="hood-free" className="thrown" /><svg viewBox="0 0 40 40" aria-hidden="true"><path d="M5 35 17 15 25 27 36 9M27 9l9-1 1 10" /></svg></> : <><Pic name={portrait(first, !on)} className="who" />{on && <Pic name="energy" />}</>}
      </span>
    ))}
  </div>
);
export function Won({ goals, first, joined, last, finale, onNext, onAgain, onGallery }: { goals: Goals; /** A hero of the team that played. */ first: StarKind; /** Portraits of the crooks who joined. */ joined: string[]; /** No other artwork is open: the large button plays this one again, and harder. */ last: boolean; /** Every artwork is won: the large button goes to the ending. */ finale: boolean; onNext(): void; onAgain(): void; onGallery(): void }) {
  const play = useContext(Sounds), few = joined.slice(0, 8);
  useEffect(() => { const ts = goals.map((on, i) => (on ? setTimeout(() => play("star"), 700 + i * 420) : 0)); return () => ts.forEach(clearTimeout); }, [goals, play]);
  return (
    <Screen name="won">
      <div className="joined" role="img" aria-label={`${joined.length} new friends`}>
        {/* Two groups, so the boss behind the bars between them shows his face. */}
        {few.map((n, i) => <Pic key={i} name={n} className={i === few.length >> 1 ? "over" : undefined} style={{ animationDelay: `${0.25 + i * 0.07}s` }} />)}{joined.length > few.length && <b>+{joined.length - few.length}</b>}
      </div>
      <Shelf>
        <Press pic="b-gallery" label="All pictures" size={18} sound="back" onTap={onGallery} />
        {(finale || !last) && <Press pic="b-again" label="Again" size={18} onTap={onAgain} />}
        <div className="goals"><Stars got={goals} size={20} late={0.7} /><For got={goals} first={first} /></div>
        {finale ? <Press pic="go-next" label="To the museum" size={34} main className="breathes" sound="open" onTap={onNext} />
          : <Press pic={last ? "go-again" : "go-next"} label={last ? "Play again" : "Next picture"} size={34} main className="breathes" sound="enter" onTap={last ? onAgain : onNext} />}
      </Shelf>
    </Screen>
  );
}

const SWITCHES: { id: keyof Volumes; name: string }[] = [{ id: "music", name: "Music" }, { id: "effects", name: "Sounds" }, { id: "voice", name: "Voices" }];
export function Settings({ volumes, onVolumes, onErase, onBack }: { volumes: Volumes; onVolumes(v: Volumes): void; onErase(): void; onBack(): void }) {
  return (
    <Screen name="settings">
      <Press pic="b-back" label="Back" size={15} main className="corner left" sound="back" onTap={onBack} />
      <Shelf>
        {SWITCHES.map(({ id, name }) => (
          <div className="switch" key={id}>
            <Press pic={`${volumes[id] ? "on" : "off"}-${id}`} label={`${name} ${volumes[id] ? "on" : "off"}`} size={26} onTap={() => onVolumes({ ...volumes, [id]: !volumes[id] })} />
            <Plate>{name}</Plate>
          </div>
        ))}
        <Erase onErase={onErase} />
      </Shelf>
      <p className="build">Build {buildId()}</p>
    </Screen>
  );
}

/** Two seconds of holding, so that no quick finger wipes everything out. */
const HOLD = 2000, BEADS = 16;
function Erase({ onErase }: { onErase(): void }) {
  const play = useContext(Sounds), [beads, setBeads] = useState(0), [done, setDone] = useState(false), [short, setShort] = useState(false), clock = useRef(0), finger = useRef(-1);
  const stop = () => { if (clock.current && !done) setShort(true); clearInterval(clock.current); clock.current = 0; finger.current = -1; setBeads(0); };
  const start = () => {
    if (clock.current || done) return;
    const from = performance.now();
    clock.current = window.setInterval(() => {
      const n = Math.floor(((performance.now() - from) / HOLD) * BEADS);
      if (n < BEADS) { setBeads(n); return; }
      stop(); setShort(false); setDone(true); play("star"); onErase();
    }, 50);
  };
  useEffect(() => () => clearInterval(clock.current), []);
  return (
    <div className="switch erase">
      <button type="button" className={`press ${beads ? "down" : ""}`} aria-label="Hold to start over" style={{ "--size": 17 } as React.CSSProperties}
        onPointerDown={(e) => { if (finger.current !== -1) return; finger.current = e.pointerId; try { e.currentTarget.setPointerCapture(e.pointerId); } catch { /* gone */ } start(); }}
        onPointerUp={(e) => { if (e.pointerId === finger.current) stop(); }} onPointerCancel={(e) => { if (e.pointerId === finger.current) stop(); }}
        onKeyDown={(e) => { if ((e.key === "Enter" || e.key === " ") && !e.repeat) start(); }} onKeyUp={stop} onBlur={stop}>
        <Pic name={done ? "b-check" : "b-erase"} />
        {beads > 0 && <span className="beads"><Pic name="beads-off" /><Pic name="beads-on" className="part" style={{ "--p": beads / BEADS } as React.CSSProperties} /></span>}
      </button>
      <Plate>{done ? "All new!" : short ? "Hold it down!" : "Start over"}</Plate>
    </div>
  );
}

/** A level that cannot be built, or a graphics card that does not come back. */
export function Broken({ onAgain }: { onAgain(): void }) {
  return (
    <Screen name="broken">
      <Pic name="plug" className="plug" />
      <Shelf><Press pic="go-again" label="Try again" size={32} main className="breathes" onTap={onAgain} /></Shelf>
    </Screen>
  );
}
