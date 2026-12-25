import assert from "node:assert/strict";
import { test } from "node:test";
import { measureTake, table } from "../src/audio/lab/measure.ts";
import { LEVELS } from "../src/audio/render/levels.ts";
import { hz, SR } from "../src/audio/render/dsp.ts";
import { take } from "../src/audio/render/shop.ts";
import type { Recipe } from "../src/audio/render/recipe.ts";
import { PACKS } from "../src/audio/sounds/packs.ts";

const rows = table(), by = (name: string) => rows.find((x) => x.r.name === name)!;

test("every recording is clean: no clipping, no click at either side, no silence", () => {
  for (const { r, takes } of rows) for (const t of takes) {
    assert.ok(Number.isFinite(t.lufs) && t.peak > 0.75 && t.clipped === 0, `${r.name}: peak ${t.peak}`);
    assert.ok(t.dc < 0.02, `${r.name}: stands beside zero, ${t.dc}`);
    if (!r.loop) assert.ok(t.start < 0.02 && t.end < 0.02, `${r.name}: click`);
  }
});
test("levels.ts belongs to these recipes (else run lab/measure.ts --write)", () => {
  for (const { r, takes } of rows) takes.forEach((t, n) => assert.ok(Math.abs(t.lufs - (LEVELS[r.name]?.[n] ?? 0)) < 0.1, r.name));
  assert.equal(Object.keys(LEVELS).length, rows.length);
});
test("contacts answer at once, and a small speaker can play them", () => {
  for (const n of ["kick", "ballHit", "grab", "plop", "slam", "slamBoss", "catch", "awning", "lid", "ui.tap", "squash", "word.crash", "word.stamp", "panel.bounce", "stand.bounce", "pitch.shoot", "pitch.gulp", "card.slap", "drum.bounce", "robot.shoot", "robot.stick", "robot.bell", "robot.clang", "ding.84", "cushion.bounce", "sock.pat", "sock.spit", "sock.gulp", "sock.up", "sponge", "octo.grab", "octo.slap", "octo.pop", "octo.ink", "gong.60", "gong.72", "gong.ball", "gong.sugar", "duster.bounce", "vac.pop", "vac.spit", "spring.bounce", "dragon.tuck", "dragon.rustle", "dragon.open", "eraser.bounce", "wax.smear", "crayon.snap", "figure.flop", "scrib.pat"]) assert.ok(by(n).takes.every((t) => t.late < 4 && t.attack < 16), n);
  for (const { r, takes } of rows) if (!/^(pot|kalimba|night)/.test(r.name)) assert.ok(takes[0].loss < 6, `${r.name} loses ${takes[0].loss.toFixed(1)} dB without bass`);
});
test("attempts are quiet, success is rich, and the slam is on top", () => {
  const l = (n: string) => by(n).r.lufs;
  assert.ok(l("kick") < l("ballHit") && l("ballHit") < l("slam") && l("slam") < l("slamBoss"));
  for (const { r } of rows) if (!r.name.startsWith("slam")) assert.ok(r.lufs < l("slam"), r.name);
});
test("all warnings are different shapes", () => {
  const names = rows.map((x) => x.r.name).filter((n) => n.startsWith("warn."));
  // Loudness in steps of 50 ms, and the balance of the spectrum: two cues must differ clearly in one of them.
  const sketch = names.map((n) => { const x = take(by(n).r, 0), w = SR / 20, e = Array.from({ length: 25 }, (_, i) => Math.sqrt(x.subarray(i * w, (i + 1) * w).reduce((s, v) => s + v * v, 0) / w)), m = e.reduce((a, b) => a + b) / 25; return { e: e.map((v) => v - m), centre: Math.log2(measureTake(x).centre) }; });
  for (let i = 0; i < names.length; i++) for (let k = i + 1; k < names.length; k++) {
    const a = sketch[i], b = sketch[k], dot = (x: number[], y: number[]) => x.reduce((s, v, n) => s + v * y[n], 0), like = dot(a.e, b.e) / Math.sqrt(dot(a.e, a.e) * dot(b.e, b.e));
    assert.ok(like < 0.6 || Math.abs(a.centre - b.centre) > 0.4, `${names[i]} and ${names[k]}: ${like.toFixed(2)}, ${Math.abs(a.centre - b.centre).toFixed(2)}`);
  }
});
test("all instruments are in tune", () => {
  for (const r of Object.values(PACKS).flat() as Recipe[]) if (r.note && !r.loop) {
    const x = take(r, 0).subarray(SR * 0.08, SR * 0.4), f = hz(r.note);
    // The period with the best likeness, searched one semitone around the right one.
    const like = (d: number) => { const n = Math.floor(d), k = d - n; let s = 0, e = 0, g = 0; for (let i = 0; i < x.length - n - 2; i++) { const y = x[i + n] * (1 - k) + x[i + n + 1] * k; s += x[i] * y; e += x[i] * x[i]; g += y * y; } return s / Math.sqrt(e * g); };
    let best = 0, cents = 0; for (let c = -100; c <= 100; c += 2) { const v = like((4 * SR) / (f * 2 ** (c / 1200))); if (v > best) { best = v; cents = c; } }
    assert.ok(Math.abs(cents) <= 14, `${r.name}: ${cents} cents`);
  }
});
