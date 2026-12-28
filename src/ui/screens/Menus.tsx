/** All full-size views beside play. Each asks one question, and its large golden button is the answer that most players want. */
import { useContext, useEffect, useRef } from "react";
import type { StarKind, Volumes } from "../../contract.ts";
import type { Goals } from "../../game/progress.ts";
import type { Room } from "../../game/rooms.ts";
import { buildId } from "../../shell.js";
import { Pic, portrait } from "../pic.tsx";
import { Plate, Press, Screen, Shelf, Sounds, Stars, useSwipe } from "../parts.tsx";
import { Story, isShared } from "../Story.tsx";
import { NewTag, Strip } from "./Rooms.tsx";
import type { Tip } from "../words.ts";

/** The coil that is laid while a place is built. `p` 0 to 1. */
export const Coil = ({ p }: { p: number }) => (
  <span className="coil" role="progressbar" aria-label="Loading" aria-valuenow={Math.round(p * 100)}>
    <Pic name="ring-bed" /><Pic name="ring" className="laid" style={{ "--p": `${Math.round(p * 48) / 48}` } as React.CSSProperties} /><Pic name="ball" className="hop" />
  </span>
);

/** The name of the game stands from the first moment on. Until the museum is built, the coil has the place of the button. */
export function Title({ ready, busy, news, onPlay, onSettings }: { /** 0 to 1. */ ready: number; /** Pictures have come, or some of them wait to be played. */ news: boolean; busy: number | null; onPlay(): void; onSettings(): void }) {
  const waits = ready < 1 || busy !== null;
  return (
    <Screen name="title" shade={ready < 1}>
      <h1 className="lettering"><Pic name="title" /><span className="heard">Save</span></h1>
      {waits ? <div className="big-spot"><Coil p={busy ?? ready} /></div> : (
        <>
          <Press pic="go-play" label="Play" size={34} main className="big-spot breathes" sound="enter" onTap={onPlay}>{news && <span className="mail"><Pic now name="plane" /><NewTag /></span>}</Press>
          <Press pic="b-settings" label="Settings" size={15} className="corner right" sound="open" onTap={onSettings} />
        </>
      )}
    </Screen>
  );
}

export type Place = { name: string; stars: boolean[]; state: "open" | "locked" | "covered" | "photo" };
export function Gallery({ place, at, here, count, room, news, busy, photo, onJump, onMove, onNext, onPlay, onLook, onBack, onRooms }: {
  place: Place; /** The level in the middle, -1 at a photo. */ at: number; /** So many places are before this one, and so many are there. */ here: number; count: number; /** The room of this picture. */ room: Room; /** Something new hangs in another room. */ news: boolean; busy: number | null; /** The group photo that hangs here. */ photo: string | null; /** Shows it large. */ onLook(): void; onMove(way: 1 | -1): void; /** Far away with one step. */ onJump(to: number): void; /** To the picture that is to be played now. */ onNext(): void; onPlay(): void; onBack(): void; /** To the map. */ onRooms(): void;
}) {
  const play = useContext(Sounds), move = (way: 1 | -1) => { if (here + way >= 0 && here + way < count) { play("swipe"); onMove(way); } }, go = useRef(move);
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
      <Press pic={`room-${room.n + 1}`} label="All rooms" size={15} className="corner right" sound="open" onTap={onRooms}>{news && <NewTag />}</Press>
      {here > 0 && <Press pic="b-left" label="Picture before" size={18} className="pager left" sound={null} onTap={() => move(-1)} />}
      {here < count - 1 && <Press pic="b-right" label="Next picture" size={18} className="pager right" sound={null} onTap={() => move(1)} />}
      <Strip room={room} at={at} onJump={(to) => { play("swipe"); onJump(to); }} />
      <div className="label" key={here}>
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

export function Pause({ dark, checkpoint, onContinue, onReplay, onGallery, onSettings }: { /** The graphics card has lost the picture. */ dark: boolean; checkpoint: boolean; onContinue(): void; onReplay(): void; onGallery(): void; onSettings(): void }) {
  return (
    <Screen name="pause">
      <Shelf>
        <Press pic="b-gallery" label="All pictures" size={18} sound="back" onTap={onGallery} />
        <div className="replay">
          <Press pic="b-again" label="Replay level" size={18} onTap={onReplay} />
          <Plate>Replay level</Plate>
          <span className="replay-checkpoint">{checkpoint ? "From your checkpoint" : "Keeps your progress"}</span>
        </div>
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
export function Won({ goals, first, joined, last, finale, onNext, onAgain, onGallery }: { goals: Goals; /** A hero of the team that played. */ first: StarKind; /** Portraits of the crooks who joined. */ joined: string[]; /** No other artwork is open: the large button plays this one again, and harder. */ last: boolean; /** The room is full now: the large button goes to its party. */ finale: boolean; onNext(): void; onAgain(): void; onGallery(): void }) {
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
export function Settings({ volumes, onVolumes, onManage, focusManage, onBack }: { volumes: Volumes; onVolumes(v: Volumes): void; onManage?(): void; focusManage?: boolean; onBack(): void }) {
  const play = useContext(Sounds), manage = useRef<HTMLButtonElement>(null);
  useEffect(() => { if (focusManage) manage.current?.focus({ preventScroll: true }); }, [focusManage]);
  return (
    <Screen name="settings">
      <Press pic="b-back" label="Back" size={15} main={!focusManage} className="corner left" sound="back" onTap={onBack} />
      <Shelf className={onManage ? "with-save-management" : ""}>
        {SWITCHES.map(({ id, name }) => (
          <div className="switch" key={id}>
            <Press pic={`${volumes[id] ? "on" : "off"}-${id}`} label={`${name} ${volumes[id] ? "on" : "off"}`} size={26} onTap={() => onVolumes({ ...volumes, [id]: !volumes[id] })} />
            <Plate>{name}</Plate>
          </div>
        ))}
      </Shelf>
      {onManage && <button ref={manage} type="button" className="manage-save" onKeyDown={(e) => { if (e.repeat && e.key === "Enter") e.preventDefault(); }} onClick={() => { play("open"); onManage(); }}>Manage saved game</button>}
      <p className="build">Build {buildId()}</p>
    </Screen>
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
