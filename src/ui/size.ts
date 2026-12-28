/** The size of the landscape stage, and the length unit of the interface. */
export type StageSize = { w: number; h: number; ratio: number; /** An upright touch screen shows the game turned by a quarter. */ turned: boolean };

/** Millimetres on the 8 inch tablet that the game is made for. Its glass is 107.7 mm high. */
const TABLET_MM = 107.7;

let now: StageSize = { w: 1280, h: 800, ratio: 1, turned: false }, nowUnit = 7;
export const stageSize = (): StageSize => now;
/** CSS pixels per millimetre for the play controls: the same number as `--u` in the style sheet. */
export const stageUnit = (): number => nowUnit;

/** A window that is higher than wide, with a mouse: the game does not turn there. The row at the top is too long for it, so the boss and the hoods stand below the heroes. */
export const isUpright = (s: Pick<StageSize, "w" | "h"> = now): boolean => s.h > s.w;
/** How much further down the signs, arrows and films begin then, in units. The style sheet has the same number. */
export const stageRow = (): number => (isUpright() ? 18 : 0);

/** Pointer position to stage pixels. */
export function toStage(clientX: number, clientY: number, stage: StageSize = now): [number, number] {
  return stage.turned ? [clientY, stage.h - clientX] : [clientX, clientY];
}

export function measureStage(): StageSize & { unit: number; screenUnit: number } {
  const vw = window.innerWidth, vh = window.innerHeight, touch = matchMedia("(pointer: coarse)").matches;
  const turned = vh > vw && touch, w = turned ? vh : vw, h = turned ? vw : vh;
  now = { w, h, ratio: window.devicePixelRatio || 1, turned };
  const fine = touch && now.ratio >= 1.8, unit = (nowUnit = unitFor(w, h, fine));
  // The play buttons keep their size for the thumb. The full screens must fit: 160 x 86 of these units. On a monitor they grow with it.
  return { ...now, unit, screenUnit: Math.min(fine ? unit : Math.max(unit, h / 100), w / 160, h / 86) };
}

/**
 * CSS pixels per "tablet millimetre". Hands do not grow with the screen, and they do not shrink with it:
 * a phone gets larger shares of its height, a big tablet gets smaller ones. In an upright window the width decides.
 */
export function unitFor(w: number, h: number, fine: boolean): number {
  const share = Math.min(w, h) / TABLET_MM;
  const least = Math.min(5.2, h / 72, w / 130);
  const most = fine && h > 640 ? 6.4 : 9;
  return Math.min(most, Math.max(least, share));
}

/** The three round controls for the right thumb: their middle from the lower right corner of the stage, and their radius, in units. The HUD and touch handling share these values. */
export const BUTTONS = { action: { x: 30, y: 17.25, r: 11.75 }, grab: { x: 16.75, y: 37.75, r: 10.75 }, swap: { x: 54, y: 14.5, r: 8 } } as const;
/** A place on the stage, as units from the edge of one of them. Below zero: on it. */
export const fromButton = (job: keyof typeof BUTTONS, x: number, y: number, w: number, h: number, u: number): number => { const b = BUTTONS[job]; return Math.hypot((w - x) / u - b.x, (h - y) / u - b.y) - b.r; };
/** A phone on its side: a film on the right has no room between the top row and the switch button, so there it is small and goes up. The style sheet has the same number. */
export const isShort = (h: number, u: number): boolean => h < 95 * u;
