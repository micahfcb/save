/** Exercise the actual production registry split. Run with Node from the game root. */
import assert from "node:assert/strict";
import { mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import { build } from "vite";
const outDir = await mkdtemp(join(tmpdir(),"save-loading-"));
const id = join(outDir,"check.ts");
const entry = `
  export { LEVELS, WORLDS } from "/src/worlds/index.ts";
  export { createWorld } from "/src/sim/index.ts";
  export { BOSSES, loadRules } from "/src/sim/bosses/all.ts";
  export { POWERS, loadPower } from "/src/sim/powers/all.ts";
  export { LEVEL_TABLES, loadWaves } from "/src/sim/levels/all.ts";
  export { HEROES_READY } from "/src/game/all.ts";
`;
try {
  await writeFile(id,entry.replaceAll('"/src/','"'+process.cwd()+'/src/'));
  await build({
    logLevel:"error",
    build:{ssr:id, outDir,copyPublicDir:false,rolldownOptions:{output:{entryFileNames:"verify.mjs"}}},

  });
  const game=await import(pathToFileURL(join(outDir,"verify.mjs")));
  const { LEVELS,WORLDS,HEROES_READY,BOSSES,LEVEL_TABLES,POWERS }=game;
  for(const register of [BOSSES,LEVEL_TABLES,POWERS])assert.deepEqual(Object.keys(register),[]);
  for(const [i,l] of LEVELS.entries()){
    const boss=WORLDS[l.world].boss;
    await Promise.all([game.loadRules(boss),game.loadWaves(l.world)]);
    const w=game.createWorld({...l,seed:5,help:0,pals:3,losses:0});
    assert.ok(w.boss && w.boss===BOSSES[boss],boss);
    assert.ok(LEVEL_TABLES[l.world][l.round-1].waves.length,l.world);
    if(!i){
      assert.equal(Object.keys(BOSSES).length,1);
      assert.equal(Object.keys(LEVEL_TABLES).length,1);
      assert.equal(Object.keys(POWERS).length,0);
    }
  }
  const starters=HEROES_READY.slice(-3);
  await Promise.all(starters.map(game.loadPower));
  assert.deepEqual(Object.keys(POWERS).sort(),[...starters].sort());
  const team=["lamine","sprinkle",...starters];
  const together=game.createWorld({...LEVELS.at(-1),team,seed:4,help:0,pals:3,losses:0});
  assert.ok(together.state.powers);
  assert.deepEqual(together.state.setup.team,team);
  for(const hero of HEROES_READY){
    await game.loadPower(hero);
    const w=game.createWorld({...LEVELS[0],team:[hero,"lamine"],seed:6,help:0,pals:3,losses:0});
    assert.ok(w.state.powers && POWERS[hero]?.step,hero);
  }
  assert.deepEqual(Object.keys(POWERS).sort(),[...HEROES_READY].sort());
  console.log("Production modules verified for",LEVELS.length,"levels and",HEROES_READY.length,"hero powers");
} finally {
  await rm(outDir,{recursive:true,force:true});
}
