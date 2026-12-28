import { look } from "../../kit.ts";
import { arena } from "../arena.ts";
import { picnic } from "./picnic.ts";
import { gingham } from "./gingham.ts";

export const createWorld = arena({
  name: "Grill Park", landscape: gingham, furniture: picnic, glow: .21,
  light() {
    look.uKey.value.set(-.64,.59,.41).normalize();look.uKeyColor.value.setRGB(1.37,.95,.66);
    look.uFillUp.value.setRGB(.53,.51,.78);look.uFillDown.value.setRGB(.33,.22,.44);
    look.uFront.value.setRGB(.57,.41,.45);look.uRimColor.value.setRGB(.9,1.13,1.6);
    look.uHazeColor.value.setRGB(.55,.32,.35);look.uHazeKey.value.setRGB(.91,.49,.28);
    look.uHaze.value.set(.015,22,.54);look.uSkyLow.value.set("#f3c291");look.uSkyHigh.value.set("#bd729c");
    look.uShadeTint.value.setRGB(.84,.87,1.14);look.uLightTint.value.setRGB(.95,1,1.07);
    look.uGrade.value.set(1.08,1.04,.23,1);look.uShadeInk.value.set(.12,.04,.13,0);
  },
});
