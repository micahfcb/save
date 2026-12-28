import { look } from "../../kit.ts";
import { arena } from "../arena.ts";
import { garden } from "./garden.ts";
import { courtyard } from "./courtyard.ts";

export const createWorld = arena({
  name: "Chess Garden", landscape: courtyard, furniture: garden, glow: .21,
  light() {
    look.uKey.value.set(-.85,.52,-.32).normalize();look.uKeyColor.value.setRGB(1.36,1.12,.74);
    look.uFillUp.value.setRGB(.53,.51,.78);look.uFillDown.value.setRGB(.33,.22,.44);
    look.uFront.value.setRGB(.57,.41,.45);look.uRimColor.value.setRGB(.9,1.13,1.6);
    look.uHazeColor.value.setRGB(.48,.52,.34);look.uHazeKey.value.setRGB(.91,.67,.31);
    look.uHaze.value.set(.015,22,.54);look.uSkyLow.value.set("#f3c291");look.uSkyHigh.value.set("#7d9ee8");
    look.uShadeTint.value.setRGB(.84,.87,1.14);look.uLightTint.value.setRGB(.95,1,1.07);
    look.uGrade.value.set(1.08,1.04,.23,1);look.uShadeInk.value.set(.12,.04,.13,0);
  },
});
