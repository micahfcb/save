import { test } from "node:test";
import assert from "node:assert/strict";
import { Latch, STICK, Stick, createControls, type Host } from "../src/game/input.ts";
import { step } from "../src/sim/index.ts";
import { crook, stage } from "./help/sim.ts";

test("the fastest tap still gives one press and one release", () => {
  const l = new Latch();
  l.set(true); l.set(false);
  assert.deepEqual([l.read(), l.read(), l.read()], [true, false, false]);
  l.set(true); l.set(false); l.set(true);
  assert.deepEqual([l.read(), l.read(), l.read(), l.read()], [true, false, true, true]);
});
test("hammering between two steps never piles up more than a moment, and ends as the finger ends", () => {
  const l = new Latch();
  for (let i = 0; i < 40; i++) l.set(i % 2 === 0);
  for (let i = 0; i < 4; i++) l.read();
  assert.equal(l.read(), false);
});

test("the stick: dead zone, full strength, and a base that follows", () => {
  const s = new Stick(() => 5), r = STICK.radius * 5;
  s.start(100, 100);
  s.drag(103, 100); assert.deepEqual(s.move(), [0, 0]);
  s.drag(100 + r, 100); assert.ok(Math.abs(s.move()[0] - 1) < 1e-9);
  s.drag(100, 100 - r / 2); const up = s.move(); assert.ok(up[1] > 0.3 && up[1] < 0.7 && Math.abs(up[0]) < 1e-9, "up on the glass is away from the camera");
  s.drag(100 + 5 * r, 100); assert.ok(Math.abs(s.baseX - (100 + 4 * r)) < 1e-9);
  s.drag(100 + 4 * r - 10, 100); assert.ok(s.move()[0] < 0, "turning back works at once after a long drag");
  s.stop(); assert.deepEqual(s.move(), [0, 0]);
});

/** A page with just enough of a page: events, and pieces that know their job. */
function page(inset = 0) {
  const heard = new Map<string, ((e: unknown) => void)[]>(), keys = new Map<string, ((e: unknown) => void)[]>();
  const on = (m: typeof heard) => (t: string, f: (e: unknown) => void) => m.set(t, [...(m.get(t) ?? []), f]);
  Object.assign(globalThis, { addEventListener: on(keys), removeEventListener() {} });
  let pads: unknown[] = [];
  Object.defineProperty(globalThis, "navigator", { value: { getGamepads: () => pads }, configurable: true });
  let paused = 0;
  const area = {
    querySelector: () => inset ? { offsetWidth: 164, getBoundingClientRect: () => ({
      left: 1280 - 41.75 * 7 - inset, top: 800 - 29 * 7, width: 23.5 * 7, height: 23.5 * 7,
    }) } : null,
    addEventListener: on(heard), removeEventListener() {}, setPointerCapture() {}, releasePointerCapture() {} };
  const c = createControls({ area: area as unknown as HTMLElement, unit: () => 7, toStage: (x, y) => [x, y], size: () => ({ w: 1280, h: 800 }), onPause: () => { paused++; } } as Host);
  c.live = true;
  const target = (job?: string) => ({ closest: () => (job ? { getAttribute: () => job } : null) });
  const send = (type: string, id: number, x: number, y: number, job?: string, buttons = 1) => { for (const m of [heard, keys]) for (const f of m.get(type) ?? []) f({ type, pointerId: id, clientX: x, clientY: y, button: 0, buttons, target: target(job), preventDefault() {} }); };
  const key = (type: string, code: string, repeat = false) => { for (const f of keys.get(type) ?? []) f({ type, code, repeat, preventDefault() {} }); };
  return { c, send, key, pad: (p: unknown[]) => { pads = p; }, get paused() { return paused; } };
}

test("both thumbs work together, and a third finger takes nothing away", () => {
  const { c, send } = page();
  send("pointerdown", 1, 200, 500); send("pointermove", 1, 200, 300);
  send("pointerdown", 2, 1150, 700, "action");
  let i = c.read(0); assert.ok(i.move[1] > 0.99 && i.action);
  send("pointerdown", 3, 300, 600); send("pointermove", 3, 600, 600); // a palm on the left
  send("pointerdown", 4, 1100, 690, "action"); send("pointerup", 4, 1100, 690);
  i = c.read(0); assert.ok(i.move[1] > 0.99 && Math.abs(i.move[0]) < 0.01 && i.action);
  send("pointerup", 2, 1150, 700); i = c.read(0); assert.ok(!i.action && i.move[1] > 0.99);
  send("pointerup", 1, 0, 0); assert.deepEqual(c.read(0).move, [0, 0]);
});
test("a finger that starts on the stick never presses a button, wherever it goes", () => {
  const { c, send } = page();
  send("pointerdown", 1, 300, 500); send("pointermove", 1, 1200, 700);
  assert.equal(c.read(0).action, false);
});
test("a thumb beside the two large buttons hits the nearer one, and the top edge is no stick", () => {
  const near = (x: number, y: number) => { const { c, send } = page(); send("pointerdown", 1, x, y); const i = c.read(0); return i.action ? "attack" : i.grab ? "grab" : i.swap ? "switch" : "none"; };
  assert.equal(near(1270, 790), "attack"); assert.equal(near(1240, 740), "attack"); assert.equal(near(1070, 679), "attack"); assert.equal(near(1163, 536), "grab"); assert.equal(near(1100, 300), "none");
  assert.equal(near(902, 630), "switch"); assert.equal(near(850, 560), "none", "far from the switch a thumb must not switch heroes");
  const { c, send } = page();
  send("pointerdown", 2, 200, 40); assert.equal(c.stick.on, false);
});
test("a pause or a canceled touch in the middle of a spin does not let go", () => {
  const { c, send } = page();
  send("pointerdown", 1, 1045, 550, "grab"); c.read(0); c.carrying = true;
  c.release(); assert.equal(c.read(0).grab, true);
  send("pointerdown", 2, 1045, 550, "grab"); assert.equal(c.read(0).grab, true);
  send("pointercancel", 2, 1045, 550); assert.equal(c.read(0).grab, true);
  send("pointerdown", 3, 1045, 550, "grab"); send("pointerup", 3, 1045, 550); assert.equal(c.read(0).grab, false);
});
test("a thumb that slides off the grab button keeps the spin, also when it ends on the attack button", () => {
  const { c, send } = page();
  send("pointerdown", 1, 1045, 550, "grab"); for (const x of [1080, 1120, 1155]) { send("pointermove", 1, x, 660, "action"); const i = c.read(0); assert.deepEqual([i.grab, i.action], [true, false]); }
  send("pointerup", 1, 1150, 660, "action"); assert.equal(c.read(0).grab, false);
});
test("each button remembers its own press: attack, grab, switch and the stick at the same time", () => {
  const { c, send, key } = page();
  send("pointerdown", 1, 200, 500); send("pointermove", 1, 200, 300); send("pointerdown", 2, 1045, 550, "grab"); send("pointerdown", 3, 1150, 700, "action"); send("pointerdown", 4, 944, 698, "swap");
  let i = c.read(0); assert.ok(i.move[1] > 0.99 && i.grab && i.action && i.swap);
  send("pointerup", 3, 1150, 700); i = c.read(0); assert.deepEqual([i.grab, i.action], [true, false]);
  send("pointerup", 2, 1045, 550); send("pointerup", 4, 944, 698); c.read(0);
  for (const [code, job] of [["Space", "action"], ["KeyJ", "action"], ["KeyE", "grab"], ["KeyK", "grab"], ["KeyL", "swap"], ["ShiftLeft", "swap"]] as const) { key("keydown", code); i = c.read(0); assert.deepEqual([i.action, i.grab, i.swap].map(Boolean), ["action", "grab", "swap"].map((x) => x === job), code); key("keyup", code); c.read(0); }
});
test("without a spin a pause lets go of everything", () => {
  const { c, send } = page();
  send("pointerdown", 1, 1150, 700, "action"); send("pointerdown", 2, 200, 500); send("pointermove", 2, 400, 500);
  c.release(); const i = c.read(0); assert.deepEqual([i.action, i.move[0], i.move[1]], [false, 0, 0]);
});
test("keys: diagonal is not faster, space acts, shift swaps, escape pauses, and nothing works in a menu", () => {
  const p = page(), { c, key } = p;
  key("keydown", "KeyW"); key("keydown", "ArrowRight"); key("keydown", "Space"); key("keydown", "ShiftLeft");
  let i = c.read(1.5); assert.ok(Math.abs(Math.hypot(...i.move) - 1) < 1e-9 && i.action && i.swap && i.camera === 1.5);
  key("keyup", "Space"); assert.equal(c.read(0).action, false);
  key("keydown", "Escape"); assert.equal(p.paused, 1);
  c.release(); c.live = false; key("keydown", "Space"); i = c.read(0); assert.equal(i.action, false);
});
test("a gamepad steers, and pulling its plug lets go", () => {
  const { c, pad } = page(), buttons = Array.from({ length: 16 }, () => ({ pressed: false }));
  buttons[0] = { pressed: true };
  pad([{ connected: true, axes: [0.05, -1], buttons }]);
  const i = c.read(0); assert.ok(i.action && i.move[1] > 0.99);
  pad([]); const j = c.read(0); assert.ok(!j.action && j.move[1] === 0);
});

test("with a gamepad alone a dizzy crook is grabbed, spun and tossed, with each of the grab buttons", () => {
  for (const n of [1, 2, 6]) for (const pressed of [true, false]) {
    if (!pressed && n !== 6) continue; // some triggers only say how far they are pulled
    const { c, pad } = page(), w = stage(), id = crook(w, "sneak", 0, 4.6, "dizzy").id, seen: string[] = [];
    const frames = (count: number, down: boolean) => { for (let i = 0; i < count; i++) {
      pad([null, { connected: true, axes: [0, 0], buttons: Array.from({ length: 17 }, (_, k) => ({ pressed: down && pressed && k === n, value: down && k === n ? 1 : 0 })) }]);
      step(w, c.read(0)); for (const e of w.state.events) if (["grab", "spin", "toss"].includes(e.type) && !("victim" in e && e.victim !== id)) seen.push(e.type);
    } };
    frames(5, false); assert.equal(w.state.grabs, "grab"); frames(4, true); frames(60, false);
    assert.ok(seen.includes("grab"), `button ${n}, pressed ${pressed}`); assert.equal(w.state.grabs, "toss");
    frames(60, true); frames(3, false); assert.ok(seen.includes("toss"), `toss with button ${n}: ${seen}`);
  }
});

test("a gamepad says once that a button went down, also outside of play", () => {
  const { c, pad } = page(), hold = (n: number) => pad([{ connected: true, axes: [0, 0], buttons: Array.from({ length: 17 }, (_, k) => ({ pressed: k === n, value: 0 })) }]);
  c.live = false; assert.equal(c.padPress(), -1); hold(-1); assert.equal(c.padPress(), -1);
  hold(3); assert.deepEqual([c.padPress(), c.padPress()], [3, -1]); hold(-1); c.padPress(); hold(0); assert.equal(c.padPress(), 0);
  pad([]); assert.equal(c.padPress(), -1);
});

test("a thumb that landed before play steers as soon as play begins, from where it is", () => {
  const { c, send } = page(); c.live = false;
  send("pointerdown", 1, 200, 500); send("pointermove", 1, 260, 480); assert.equal(c.stick.on, false);
  c.live = true; assert.deepEqual(c.read(0).move, [0, 0]); assert.ok(c.stick.on, "at the first step, also without a move");
  send("pointermove", 1, 260, 300); assert.ok(c.read(0).move[1] > 0.99);
  send("pointerup", 1, 260, 300); assert.equal(c.stick.on, false);
});
test("a thumb that stays down through a pause steers again, and the large button waits for a new press", () => {
  const { c, send } = page();
  send("pointerdown", 1, 200, 500); send("pointermove", 1, 200, 300); send("pointerdown", 2, 1150, 700, "action"); c.read(0);
  c.release(); c.live = false; send("lostpointercapture", 1, 200, 300); send("lostpointercapture", 2, 1150, 700);
  assert.deepEqual(c.read(0).move, [0, 0], "nothing moves in the pause");
  c.live = true; let i = c.read(0); assert.deepEqual([i.action, ...i.move], [false, 0, 0]); send("pointermove", 1, 400, 300);
  i = c.read(0); assert.ok(i.move[0] > 0.99); assert.equal(i.action, false);
  send("pointerup", 2, 1150, 700); assert.equal(c.read(0).action, false); send("pointerdown", 2, 1150, 700, "action"); i = c.read(0); assert.ok(i.action && i.move[0] > 0.99);
});
test("a finger that ended before play does nothing, and a new thumb is stronger than one that only lies there", () => {
  for (const end of ["pointerup", "pointercancel"]) { const { c, send } = page(); c.live = false; send("pointerdown", 1, 200, 500); send(end, 1, 200, 500); c.live = true; c.read(0); assert.equal(c.stick.on, false, end); }
  const { c, send } = page(); c.live = false; send("pointerdown", 1, 200, 500); send("pointerdown", 2, 300, 600); send("pointercancel", 1, 200, 500);
  c.live = true; c.read(0); send("pointermove", 2, 300, 400); assert.ok(c.read(0).move[1] > 0.99, "the second one, when the first was canceled");
  c.release(); c.read(0); send("pointerdown", 3, 200, 500); send("pointermove", 3, 400, 500); assert.ok(c.read(0).move[0] > 0.99); send("pointermove", 2, 300, 700); assert.ok(c.read(0).move[0] > 0.99);
});
test("a mouse without a pressed button steers nothing", () => {
  const { c, send } = page(); send("pointermove", 1, 300, 500, undefined, 0); send("pointermove", 1, 400, 300, undefined, 0); c.read(0); assert.equal(c.stick.on, false);
  c.live = false; send("pointerdown", 1, 300, 500); c.live = true; send("pointermove", 1, 400, 300, undefined, 0); c.read(0); assert.equal(c.stick.on, false, "it was let go outside of the page");
});
test("a direction key that is still held works again after a pause, and a held button key does not", () => {
  const { c, key } = page(); c.live = false; c.release(); c.live = true;
  for (const code of ["ArrowUp", "Space"]) key("keydown", code, true);
  const i = c.read(0); assert.ok(i.move[1] === 1 && !i.action);
});

test("near misses follow the landscape controls away from a notch", () => {
  const { c, send } = page(42);
  send("pointerdown", 1, 960, 700);
  const first = c.read(0);
  assert.equal(first.swap, false);
  assert.equal(first.action, true);
  send("pointerup", 1, 960, 700);
  c.read(0);
  send("pointerdown", 2, 800, 700);
  assert.equal(c.read(0).swap, true);
});

test("the right thumb can pivot between Attack and Grab without switching heroes or releasing the stick", () => {
  // Sample either side of the gap between the two discs, including a notch offset.
  for (const inset of [0, 42]) {
    const { c, send } = page(inset);
    send("pointerdown", 1, 180, 590);
    send("pointermove", 1, 180, 320);
    for (const fraction of [.49, .55, .55, .49]) {
      const x = 1280 - inset - 7 * (30 - fraction * 13.25);
      const y = 800 - 7 * (17.25 + fraction * 20.5);
      send("pointerdown", 2, x, y);
      const press = c.read(0);
      assert.deepEqual([press.action, press.grab, press.swap], [fraction < .5, fraction > .5, false]);
      assert.ok(press.move[1] > .99);
      send("pointerup", 2, x, y);
      c.read(0);
    }
  }
});
