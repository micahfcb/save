# Save: design

Clay superheroes fly into works of art, catch the bad guys who hide there, and toss them in jail. Landscape 3D for a beginner who hardly reads, on a low-cost 8 inch tablet, phones, larger tablets, and keyboards.

**Must be excellent:** kick, dizzy, grab, spin, let go, SLAM.
**Signature:** The two heroes are stop-motion clay visitors. Each picture comes alive in its own medium. The boss is made from the same stuff as the picture and keeps it when joining the team. The real frame of the artwork stands around each arena.

`src/contract.ts` is the interface between rules, picture, sound, and screens. A world's layout has one owner: `src/worlds/<id>.ts`, read by rules and picture.

## How it plays

**Place.** A round arena of about 22 m radius, with cover, bounce walls, and one jail at the far end. Heroes fly at a fixed height of about 1 m, so steering is flat. Heroes are 1.6 m tall.

**Camera.** Behind the played hero, vertical angle 50°, about 6 hero heights away, pitch 18°. It turns slowly toward where the hero goes, and never spins with the toss. While a crook is carried it eases round until the jail is in view. A small arrow at the screen edge shows the jail when it is out of view.

**Controls.** Left thumb: stick that appears under the finger, relative to the camera. Right thumb: one large button and a small swap button. The large button always shows what it does now:

| Situation | Button | What happens |
|---|---|---|
| Super Lamine, ball ready | Kick | The ball flies 14 m, with gentle aim help (12° each side). A hit makes a crook dizzy for 4 s and knocks a row over. The ball needs 1.1 s to come back, 1.9 s after a miss |
| Super Sprinkle, bomb ready | Sprinkle bomb | Short lob, 5 m. A patch of 2.4 m sticks everyone in it for 3.5 s. Ready again after 2.2 s |
| Next to a dizzy or stuck crook | Grab | Lifts him overhead |
| Carrying | Hold: spin. Release: let go | Holding spins at one turn in 1.7 s and gathers power for the first 0.8 s. The aim line shows the path, also after a bounce. It lights up and clicks softly when the path ends in the jail or at the partner. Help of 14° each side. Released too early, he plops down after 3 m and runs off |

**Three routes.** Straight into the jail: 1 star. Off a bounce wall, or to the partner, who flies to the door and slams him in: 2, and one more for each further trick in a row, up to 4. Two crooks bonked together both go dizzy.

**Partner.** The hero who is not played flies along, waits beside the door when you carry, and makes no catches alone. Swap goes to the partner. If one of them is turned, swap goes to the next pal.

**Pals.** Reformed crooks, with a small cape in a bright color. At most six follow and help, so that the play stays visible. The others cheer beside the jail. The helpers crowd around a crook and slow him down, point at turned heroes, and cheer. When a named hero is lost, the player can become a pal: a shorter kick, everything else the same.

**Crooks.** Each kind asks one question:
- *Sneak*: runs away and hides behind cover. Cut him off.
- *Shield*: a paint-can lid in front. Kick from behind, use a bomb, or bounce the ball.
- *Dasher*: runs in quick bursts with a pause between. Kick in the pause, or trap his path.
- *Grabber*: hunts heroes with a sack. He stops, lifts the sack for 1.3 s, then lunges 7 m in a line drawn on the ground. After a miss he lies flat for 2 s, free to grab.

**Being caught.** The first lunge that lands squashes the hero flat; he pops back after 0.8 s with a crack in the clay, and it heals after 20 s without a hit. A hit while cracked turns him: mask on, he plays for the bad guys, slowly. The player is at once the next hero. Touching a turned hero frees him. If all five of the team (two named heroes, three pals) are turned: the level starts again at the same wave. Other pals only pop back. All caught: next wave.

**Nobody gets lost.** A crook who is far away comes closer. After 15 s with no crook near, a grabber comes. When no crook is in view, an arrow with a crook's face shows the way.

**Waves.** World 1, round 1: 3 crooks against 5 heroes (two named, three pals), then 5, then 7, then the boss. Attackers take turns: none in wave 1, one at a time in wave 2 and at the ghost, two in wave 3. Three at once only from round 2. About 30 s, 45 s, 60 s, and 90 s. Later levels grow to 34 crooks against 44 heroes. Between waves there is a close view of the jail for 2.1 s, which a press skips: the door opens and the jailed ones come out, change color with a wipe of the hand, say sorry, and join.

**Thinking.** Which hero for which crook. Bait a grabber, then punish. Line up a row for one kick. Bounce and partner routes pay double. Which crook first. A masher fails, because short presses only plop crooks down, and a kick without aim leaves the ball away.

**Stars per level (pictures):** finished; six or more trick throws; no hero turned.

**Difficulty** follows the player quietly through `help`: crook reaction, lunge warning, how many grabbers act at once. Never damage or rules.

## Bosses

Three stages each, a trick shown once in safety, warnings of 1.3 s or longer, thrown into jail at the end. The boss has no hidden rule: if a kick cannot work, he shows why.

1. **The Ghost.** Kicks fly through him, with a ripple and a giggle. In lantern light he is solid. Kick a lantern to light it for 9 s, lure him through the light, then kick. He goes dizzy and shrinks to a size you can carry: grab, spin, jail. Stage 1 and 2 he slips out between the bars, smaller and crosser. In stage 3 the heroes hang a lantern in the jail, and he stays. Attacks: a swoop along a drawn line; from stage 2 a "boo" ring that you leave; in stage 3 he blows out one lantern after a clear breath in. A sprinkle bomb also sticks to him and makes him solid for 2.5 s.
2. **The Word.** The letters B, O, S, S with eyes and a nose. The letters come apart, and each is a crook of its own: B charges, O rolls, both S whip. Toss them in jail in the right order to spell him.
3. **The Pitch.** The soccer field stands up. The goal is his mouth, and he pokes with his corner flags. Make a flag stick in the ground, pull it out, and kick his own ball back into his mouth.

## Worlds

| # | Artwork | Boss | Here you learn to |
|---|---|---|---|
| 1 | Oil painting: a town at blue hour, thick swirling strokes | The Ghost | use the light |
| 2 | Printed comic: dots, black ink, speed lines, panels as walls | The Word | choose the order |
| 3 | Paper pop-up book: folded stadium, pull tabs | The Pitch | turn his weapon against him |
| 4 | Cardboard and tin toys | Robot that shoots lava | build cover, then use it |
| 5 | Felt and yarn | Sock monster that swallows the ball | feed him the wrong thing |
| 6 | Mosaic and stained glass, under water | Octopus goalie with eight gloves | distract, then shoot |
| 7 | Chalk on a blackboard | Vacuum cleaner | redraw the path |
| 8 | Folded paper | Dragon that refolds itself | read the next shape |
| 9 | Children's crayon on a fridge | The Scribble, who draws his own helpers | rub out what he draws |

Levels: one level for each world, and one boss for each level. There are no rematches. A boss is a puzzle that is solved about three times, more often when it is easy.

## Look

**The two heroes, common crooks, jail and museum use stop-motion clay.** Sculpted silhouettes, fingerprints and tool marks in the relief, slightly uneven edges, small seams where two clays meet. Matte with a soft wide highlight; thumb-pressed places shine more. Color runs through the clay, so no painted lines. Eyes are glazed beads, the one sharp highlight. Faces change by swapped mouth shapes. Characters move in held poses at 12 per second, while camera, travel, and controls run at full rate.

**World 1, oil painting.** Strokes of thick paint with ridges that catch the light. Swirling sky in ultramarine and teal, warm windows, one big moon. Bright blue hour, never black. Key: moon from the back left, cool. Fill: soft blue. Accent: lantern gold, which also marks what matters. Paint strokes follow the form and stay fixed to it. A gilded frame rises around the town like a city wall.

**Heroes.**
- *Super Lamine:* taller, short straight dark-brown hair with a fringe, warm tan skin, dark eyes. Red shirt with yellow edges, YAMAL on the back in yellow, dark blue shorts, red socks with a yellow band, turquoise cleats. No cape, no badge, no sponsor.
- *Super Sprinkle:* a head shorter, dark hair with a fringe and two bunches. Silver tiara on pink fluff, cape red outside and blue inside, pink dress suit, a belt with sprinkle bombs.
- They are stylized characters: about 3.5 heads tall, large readable hands and feet.

**Crooks.** Plum-colored lumps with a droopy pointed hood, a dark mask, thin arms, big worried eyes. Each kind has another body. As pals they turn bright, the mask comes off, and a small cape goes on.

**Interface.** Made in the same workshop: pressed clay, a wooden tool, brass museum labels, picture frames. Buttons are clay with a real render of the ball, the bomb, a hand, the jail. One refined family of letters. The one warm accent is for the main action.

**Never:** smooth plastic balls, thick outlines on clay, sticker or candy buttons, emoji, lumps with no design, near-black scenes, the same town in new colors.

**Hero picture (world 1), checked by a stranger:** 1. Super Lamine from behind, 20 to 28% of the height, left of the middle. 2. YAMAL is readable. 3. He holds a crook overhead in mid spin. 4. The jail with its sign stands right of the middle, 25 to 35% of the height. 5. Fingerprints visible on the hero. 6. Brush ridges visible on the ground and sky. 7. Clay and paint look like two materials. 8. Moon rim on the hero, never flat light. 9. At least two lanterns glow gold. 10. The gilded frame shows at the horizon. 11. Super Sprinkle waits by the door. 12. Nothing floats without a shade below it.

## Sound
Original. Clay squelches, thumps, plops; a brass and pizzicato hero theme; every world plays it on its own instruments (world 1: celesta, clarinet, strings). Spinning rises in pitch, and the lock-on is a note of the tune. The jail door is the biggest sound in the game. Voices are short made-up sounds, and optional speech from voices on the device for hints. Separate switches for music, effects, and voice.

## Decisions
- 2026-12-24: clay for cast and home, another art form for each world. One big context button, because a beginner cannot manage four. Fixed flying height, because aiming in full 3D is too hard.
- 2026-12-24: a turned hero is a rare, big moment in round 1. The target mark is a promise that the kick can hit. Losing needs all five of the team in masks.
- 2026-12-24: after the first outside test: six helpers instead of a crowd, a close view for the "sorry" moment, and a win picture with both heroes and the boss behind bars. The main button turns gold when a kick would light a lantern.
