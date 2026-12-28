/**
 * Everything that steers: fingers, keys and a gamepad become the one Input of the rules.
 * Each finger is followed by its own id, so both thumbs work together, and a finger never changes its job.
 */
import type { Input } from "../contract.ts";
import { BUTTONS, fromButton } from "../ui/size.ts";

/** One button as the rules will see it. A press and its release between two steps are kept in order, so the fastest tap still counts. */
export class Latch {
  private waiting: boolean[] = [];
  private now = false;
  private last = false;
  set(on: boolean): void {
    if (on === this.now) return;
    this.now = on;
    if (this.waiting.length < 4) this.waiting.push(on);
  }
  /** For the next step. */
  read(): boolean { this.last = this.waiting.length ? this.waiting.shift()! : this.now; return this.last; }
  /** What the picture of the button shows. */
  get down(): boolean { return this.now; }
  clear(): void { this.waiting.length = 0; this.now = this.last = false; }
}

/** The stick, in units of the stage. It appears where the thumb lands, and its base follows a thumb that goes too far. */
export const STICK = { radius: 11, dead: 1.4 };
export class Stick {
  on = false; baseX = 0; baseY = 0; x = 0; y = 0;
  private unit: () => number;
  constructor(unit: () => number) { this.unit = unit; }
  start(x: number, y: number): void { this.on = true; this.baseX = this.x = x; this.baseY = this.y = y; }
  drag(x: number, y: number): void {
    this.x = x; this.y = y;
    const dx = x - this.baseX, dy = y - this.baseY, d = Math.hypot(dx, dy), r = STICK.radius * this.unit();
    if (d > r) { this.baseX = x - (dx / d) * r; this.baseY = y - (dy / d) * r; }
  }
  stop(): void { this.on = false; }
  /** x right, y away from the camera, length 0 to 1. */
  move(): [number, number] {
    if (!this.on) return [0, 0];
    const u = this.unit(), dx = this.x - this.baseX, dy = this.y - this.baseY, d = Math.hypot(dx, dy), dead = STICK.dead * u;
    if (d <= dead) return [0, 0];
    const k = Math.min(1, (d - dead) / (STICK.radius * u - dead)) / d;
    return [dx * k, -dy * k];
  }
}

const KEYS: Record<string, [number, number]> = {
  ArrowLeft: [-1, 0], KeyA: [-1, 0], ArrowRight: [1, 0], KeyD: [1, 0], ArrowUp: [0, 1], KeyW: [0, 1], ArrowDown: [0, -1], KeyS: [0, -1],
};
/** The five portraits, from left to right. */
const PICK = ["Digit1", "Digit2", "Digit3", "Digit4", "Digit5"];
const ACT = new Set(["Space", "Enter", "KeyJ"]), GRAB = new Set(["KeyE", "KeyK"]), SWAP = new Set(["ShiftLeft", "ShiftRight", "Tab", "KeyL"]);

type Job = "stick" | "action" | "grab" | "swap";
export type Host = {
  /** The stage. */
  area: HTMLElement;
  unit(): number;
  /** Pointer position to stage pixels, and the size of the stage. */
  toStage(x: number, y: number): [number, number];
  size(): { w: number; h: number };
  onPause(): void;
};
export type Controls = {
  stick: Stick; /** The attack. */ action: Latch; grab: Latch; swap: Latch;
  /** Off outside of play: then menus own fingers and keys. */
  live: boolean;
  /** Somebody is carried in a spin now. The loop says it. */
  carrying: boolean;
  read(camera: number): Input;
  /** Which of the five portraits was tapped since the last step, 0 to 4. The loop knows who that is. */
  takePick(): number | null;
  /** The portrait that was tapped last, and when. */
  tapped: { place: number; at: number };
  /** The button of a gamepad that went down since the last call, or -1. For the moments when a press anywhere counts. Ask in every frame. */
  padPress(): number;
  /** Lets go of everything. In a spin the grab button stays held until the player presses again, so a pause never tosses anybody away. */
  release(): void;
  dispose(): void;
};

export function createControls(host: Host): Controls {
  const { area } = host, stick = new Stick(host.unit), action = new Latch(), grab = new Latch(), swap = new Latch();
  const fingers = new Map<number, Job>(), keys = new Set<string>();
  /** Fingers that lie on the side of the stick without a job, and where: they landed in the jump or in a pause, or were there before it. */
  const waiting = new Map<number, [number, number]>();
  /** The finger that took over the stick and has not moved since. A new thumb may take the stick from it. */
  let still: number | null = null;
  let picked: number | null = null, kept = false, pad = { action: false, grab: false, swap: false, pause: false }, padMove: [number, number] = [0, 0], padWas = -1;

  const held = (job: Job) => { for (const j of fingers.values()) if (j === job) return true; return false; };
  const keyed = (set: Set<string>) => { for (const k of keys) if (set.has(k)) return true; return false; };
  const settle = () => { action.set(held("action") || pad.action || keyed(ACT)); grab.set(kept || held("grab") || pad.grab || keyed(GRAB)); swap.set(held("swap") || pad.swap || keyed(SWAP)); };

  const onStick = (x: number, y: number) => x < host.size().w * 0.5 && y > 14 * host.unit();
  const hold = (id: number) => { try { area.setPointerCapture(id); } catch { /* the finger is already gone */ } };
  /** A thumb that is still down steers as soon as play goes on, from where it is now. Buttons always need a new press. */
  const takeOver = () => {
    if (!c.live || !waiting.size || held("stick")) return;
    for (const [id, [x, y]] of waiting) if (onStick(x, y)) { waiting.clear(); fingers.set(id, "stick"); still = id; stick.start(x, y); hold(id); return; }
  };

  /** A button says its job in data-play. Beside them, the left half is the stick. In the lower right corner a thumb that misses hits the nearer one of the two large buttons. The switch only takes a near miss. */
  const jobAt = (e: PointerEvent, x: number, y: number): Job | null => {
    const el = (e.target as Element).closest?.("[data-play], button, [data-screen]"), job = el?.getAttribute("data-play");
    if (job === "pick") { picked = Number(el!.getAttribute("data-place")); return null; }
    if (job) return job as Job;
    if (el) return null;
    const { w, h } = host.size(), u = host.unit();
    if (x < w * 0.5) return onStick(x, y) ? "stick" : null;
    // All three buttons shift together for safe areas. Only measure on a missed press.
    const button = area.querySelector?.<HTMLElement>('[data-play="action"]');
    if (button?.offsetWidth) {
      const rect = button.getBoundingClientRect();
      const [cx, cy] = host.toStage(rect.left + rect.width / 2, rect.top + rect.height / 2);
      x += w - BUTTONS.action.x * u - cx;
      y += h - BUTTONS.action.y * u - cy;
    }
    if (fromButton("swap", x, y, w, h, u) < 2.5) return "swap";
    if (x < w - 47 * u || y < h - 50 * u) return null;
    return fromButton("action", x, y, w, h, u) <= fromButton("grab", x, y, w, h, u) ? "action" : "grab";
  };
  const down = (e: PointerEvent) => {
    if (e.button > 0) return;
    const [x, y] = host.toStage(e.clientX, e.clientY);
    if (!c.live) { if (onStick(x, y) && !(e.target as Element).closest?.("button")) waiting.set(e.pointerId, [x, y]); return; }
    const job = jobAt(e, x, y);
    if (job === "stick" && still !== null) { fingers.delete(still); still = null; }
    if (!job || held(job)) return;
    e.preventDefault();
    fingers.set(e.pointerId, job);
    if (job === "stick") stick.start(x, y);
    if (job === "grab") kept = false;
    hold(e.pointerId);
    settle();
  };
  const move = (e: PointerEvent) => {
    const at = host.toStage(e.clientX, e.clientY);
    if (waiting.has(e.pointerId)) {
      if (e.buttons === 0) waiting.delete(e.pointerId); // a mouse that was let go somewhere else
      else { waiting.set(e.pointerId, at); takeOver(); }
    } else if (fingers.get(e.pointerId) === "stick") { if (e.buttons === 0) { up(e); return; } if (still === e.pointerId) still = null; stick.drag(...at); }
  };
  const gone = (e: PointerEvent) => { waiting.delete(e.pointerId); };
  const up = (e: PointerEvent) => {
    const job = fingers.get(e.pointerId);
    if (!job) return;
    fingers.delete(e.pointerId); if (still === e.pointerId) still = null;
    if (job === "stick") stick.stop();
    // The system took the finger away, for example for its own gesture. That is not "let go".
    if (job === "grab" && e.type !== "pointerup" && c.carrying) kept = true;
    settle();
  };
  const key = (e: KeyboardEvent) => {
    if (e.type === "keyup") { keys.delete(e.code); settle(); return; }
    if (!c.live || e.metaKey || e.ctrlKey || e.altKey) return;
    if (e.code === "Escape" || e.code === "KeyP") { if (!e.repeat) host.onPause(); return; }
    if (PICK.includes(e.code)) { if (!e.repeat) picked = PICK.indexOf(e.code); return; }
    if (!KEYS[e.code] && !ACT.has(e.code) && !GRAB.has(e.code) && !SWAP.has(e.code)) return;
    e.preventDefault();
    // A direction that is still held from before counts again. A button needs a new press.
    if (!e.repeat || KEYS[e.code]) { keys.add(e.code); if (GRAB.has(e.code)) kept = false; settle(); }
  };
  const gamepad = () => (typeof navigator.getGamepads === "function" ? [...navigator.getGamepads()].find((g) => g?.connected) : null);
  // Some triggers only say how far they are pulled.
  const isDown = (b: GamepadButton | undefined) => !!b && (b.pressed || b.value > 0.5);
  const readPad = () => {
    const p = gamepad();
    if (!p) { if (pad.action || pad.grab || pad.swap || padMove[0] || padMove[1]) { pad = { action: false, grab: false, swap: false, pause: false }; padMove = [0, 0]; settle(); } return; }
    const on = (...n: number[]) => n.some((i) => isDown(p.buttons[i])), x = (p.axes[0] ?? 0) + (on(15) ? 1 : 0) - (on(14) ? 1 : 0), y = -(p.axes[1] ?? 0) + (on(12) ? 1 : 0) - (on(13) ? 1 : 0), d = Math.hypot(x, y);
    padMove = d < 0.2 ? [0, 0] : [x / Math.max(1, d), y / Math.max(1, d)];
    const next = { action: on(0, 7), grab: on(1, 2, 6), swap: on(3, 4, 5), pause: on(9) };
    if (next.grab && !pad.grab) kept = false;
    if (next.pause && !pad.pause) host.onPause();
    pad = next; settle();
  };

  area.addEventListener("pointerdown", down);
  area.addEventListener("pointermove", move);
  const ends = ["pointerup", "pointercancel", "lostpointercapture"] as const;
  for (const t of ends) area.addEventListener(t, up);
  // On the window, because the piece under a waiting finger may be gone by then.
  addEventListener("pointerup", gone); addEventListener("pointercancel", gone);
  addEventListener("keydown", key); addEventListener("keyup", key);

  const c: Controls = {
    stick, action, grab, swap, live: false, carrying: false,
    read(camera) {
      readPad(); takeOver();
      let [x, y] = stick.move();
      if (!x && !y) [x, y] = padMove;
      if (!x && !y) {
        for (const k of keys) { const v = KEYS[k]; if (v) { x += v[0]; y += v[1]; } }
        const d = Math.hypot(x, y);
        if (d > 1) { x /= d; y /= d; }
      }
      return { move: [x, y], action: action.read(), grab: grab.read(), swap: swap.read(), camera };
    },
    tapped: { place: -1, at: -1e9 },
    takePick() { const p = picked; picked = null; if (p !== null) c.tapped = { place: p, at: performance.now() }; return p; },
    padPress() { const now = gamepad()?.buttons.findIndex(isDown) ?? -1, fresh = padWas < 0 ? now : -1; padWas = now; return fresh; },
    release() {
      picked = null;
      const was = grab.down;
      for (const [id, job] of fingers) { if (job === "stick") waiting.set(id, [stick.x, stick.y]); try { area.releasePointerCapture(id); } catch { /* gone */ } }
      fingers.clear(); still = null; keys.clear(); stick.stop(); action.clear(); swap.clear(); kept = c.carrying && was;
      if (!kept) grab.clear();
    },
    dispose() {
      c.carrying = false; c.release();
      area.removeEventListener("pointerdown", down); area.removeEventListener("pointermove", move);
      for (const t of ends) area.removeEventListener(t, up);
      removeEventListener("pointerup", gone); removeEventListener("pointercancel", gone);
      removeEventListener("keydown", key); removeEventListener("keyup", key);
    },
  };
  return c;
}
