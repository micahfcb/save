import { test } from "node:test";
import assert from "node:assert/strict";
import { CALM, GAP, LEAST, mapFor, sheetFor } from "../src/ui/cards.ts";

/** The field for the cards on these screens, with pages (team.css), and the greatest card there. */
const FIELDS = { "1280x800": [960, 432, 272], "1024x768": [768, 472, 217], "844x390": [662, 210, 154], "667x375": [500, 209, 142], "390x844": [370, 460, 83] } as const;

test("cards of the team page fill the field, are never smaller than a finger, and never closer than 8 pixels", () => {
  for (const [name, [w, h, most]] of Object.entries(FIELDS)) for (let n = 2; n <= 102; n++) {
    const s = sheetFor(n, w, h, most), rows = Math.ceil(s.each / s.cols), at = `${name}, ${n} heroes`;
    assert.ok(s.size >= LEAST && s.gap >= GAP && s.each <= CALM, at); assert.ok(s.cols * s.size + (s.cols - 1) * s.gap <= w && rows * s.size + (rows - 1) * s.gap <= h, `${at}: they fit`);
    assert.ok(s.each * s.pages >= n && s.each * (s.pages - 1) < n, `${at}: everybody has a place, and no page is empty`);
  }
});
test("few heroes are large, and pages begin only when many are there", () => {
  const [w, h, most] = FIELDS["1280x800"], size = (n: number) => sheetFor(n, w, h, most).size; assert.ok(size(6) >= 200); assert.ok(size(12) >= 130); assert.ok(size(6) > size(12) && size(12) > size(18) && size(18) > size(28));
  assert.equal(sheetFor(25, w, h, most).pages, 1); assert.ok(sheetFor(102, w, h, most).each >= 24); assert.ok(sheetFor(102, 662, 210, 154).each >= 24); assert.equal(sheetFor(60, w, h, most).pages, 3);
});
/** The field of the map on these screens, and the unit there (rooms.css). */
const MAPS = { "1280x800": [1216, 620, 8], "1024x768": [973, 600, 6.4], "844x390": [808, 285, 4.53], "667x375": [634, 280, 4.17], "390x844": [370, 745, 2.44] } as const;
test("the map: rooms fit, the door has a place, and with few rooms the ten pictures can be recognised", () => {
  for (const [name, [w, h, u]] of Object.entries(MAPS)) for (let n = 1; n <= 10; n++) {
    const more = n < 10, gap = 3 * u, door = 21 * u, m = mapFor(n, more, w, h, 520 / 238, 130 * u, gap, door), rows = Math.ceil((n + Number(m.door === "cell")) / m.cols), wide = m.cols * m.size + (m.cols - 1) * gap, high = (rows * m.size * 238) / 520 + (rows - 1) * gap, at = `${name}, ${n} rooms`;
    assert.equal(m.door !== "none", more, at); assert.ok(wide + (m.door === "side" ? door + gap : 0) <= w && high + (m.door === "below" ? door + gap : 0) <= h, `${at}: they fit`);
    if (n <= 4) assert.ok(m.size * 0.148 >= 38, `${at}: a picture is ${Math.round(m.size * 0.148)} wide`); assert.ok(m.size >= 128 && (m.size * 238) / 520 >= 58, `${at}: large enough for a finger`);
  }
});
