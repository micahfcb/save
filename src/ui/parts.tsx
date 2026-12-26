/** The few pieces that every menu is made of: a clay button, a brass plate, a shelf, stars. */
import { createContext, useContext, useEffect, useRef, type CSSProperties, type ReactNode } from "react";
import type { Audio, UiSound } from "../contract.ts";
import { toStage } from "./size.ts";
import { Pic } from "./pic.tsx";

/** A sound of the menus, or the voice of a hero. */
export const Sounds = createContext<Audio["ui"]>(() => {});
/** A finger that comes too late for the last screen must not press the new one. */
const GUARD = 250;
let openedAt = 0;

export const units = (n: number): string => `calc(var(--s) * ${n})`;

type PressProps = {
  pic: string; label: string; size: number; onTap(): void; sound?: UiSound | null;
  /** Gets the keys first. One per screen. */
  main?: boolean; off?: boolean; /** It was tapped while it is off. */ onOff?(): void; className?: string; style?: CSSProperties; children?: ReactNode;
};
/** It sinks at the touch, and acts when the finger lifts, so a slip can be taken back. */
export function Press({ pic, label, size, onTap, sound = "tap", main, off, onOff, className = "", style, children }: PressProps) {
  const play = useContext(Sounds), el = useRef<HTMLButtonElement>(null), finger = useRef(-1);
  useEffect(() => { if (main) el.current?.focus({ preventScroll: true }); }, [main]);
  const set = (down: boolean) => el.current?.classList.toggle("down", down);
  const go = () => { if (off) { play("locked"); onOff?.(); return; } if (sound) play(sound); onTap(); };
  const inside = (e: React.PointerEvent) => {
    const r = el.current!.getBoundingClientRect(), slop = r.width * 0.16;
    return e.clientX > r.left - slop && e.clientX < r.right + slop && e.clientY > r.top - slop && e.clientY < r.bottom + slop;
  };
  return (
    <button ref={el} type="button" aria-label={label} aria-disabled={off || undefined} className={`press ${main ? "main" : ""} ${className}`}
      style={{ ...style, "--size": size } as CSSProperties}
      onPointerDown={(e) => { if (e.button > 0 || finger.current !== -1 || performance.now() - openedAt < GUARD) return; finger.current = e.pointerId; try { el.current!.setPointerCapture(e.pointerId); } catch { /* gone */ } set(true); }}
      onPointerMove={(e) => { if (e.pointerId === finger.current) set(inside(e)); }}
      onPointerUp={(e) => { if (e.pointerId !== finger.current) return; finger.current = -1; set(false); if (inside(e)) go(); }}
      onPointerCancel={(e) => { if (e.pointerId === finger.current) { finger.current = -1; set(false); } }}
      onClick={(e) => { if (e.detail === 0 && performance.now() - openedAt >= GUARD) go(); /* a key, or a helper program */ }}>
      <Pic name={pic} />{children}
    </button>
  );
}

/** One full-size view on top of the picture. */
export function Screen({ name, children, shade = true }: { name: string; children: ReactNode; shade?: boolean }) {
  useEffect(() => { openedAt = performance.now(); }, []);
  return <section className={`screen ${name} ${shade ? "shaded" : ""}`} data-screen={name}>{children}</section>;
}

export const Plate = ({ children, className = "", style }: { children: ReactNode; className?: string; style?: CSSProperties }) => <p className={`plate ${className}`} style={style}><span>{children}</span></p>;

export const Shelf = ({ children, className = "" }: { children: ReactNode; className?: string }) => <div className={`shelf ${className}`}><div className="things">{children}</div><div className="plank" /></div>;

export function Stars({ got, size, late = 0 }: { got: boolean[]; size: number; /** Seconds until the first one is pressed in. 0: they are there. */ late?: number }) {
  return (
    <span className="stars" role="img" aria-label={`${got.filter(Boolean).length} of 3 stars`}>
      {got.map((on, i) => (
        <span key={i} className="star" style={{ "--size": size } as CSSProperties}>
          <Pic name="star-off" />{on && <Pic name="star-on" className={late ? "lands" : ""} style={{ animationDelay: `${late + i * 0.42}s` }} />}
        </span>
      ))}
    </span>
  );
}

/** A swipe to the side, over the picture of the gallery or over the cards of the team. One finger, and no small movement. Over a card the swipe goes first, when it turned a page (`true`): then the card is not tapped. */
export function useSwipe(onSwipe: (way: 1 | -1) => boolean | void) {
  const from = useRef<{ id: number; x: number; y: number } | null>(null);
  return {
    onPointerDownCapture(e: React.PointerEvent) { if (!from.current) { const [x, y] = toStage(e.clientX, e.clientY); from.current = { id: e.pointerId, x, y }; } },
    onPointerUpCapture(e: React.PointerEvent) {
      const f = from.current;
      if (!f || f.id !== e.pointerId) return;
      from.current = null;
      const [x, y] = toStage(e.clientX, e.clientY), dx = x - f.x;
      if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(y - f.y) * 1.3 && onSwipe(dx < 0 ? 1 : -1)) e.stopPropagation();
    },
    onPointerCancelCapture(e: React.PointerEvent) { if (from.current?.id === e.pointerId) from.current = null; },
  };
}
