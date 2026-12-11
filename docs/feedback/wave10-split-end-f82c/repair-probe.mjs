import assert from 'node:assert/strict';
globalThis.document={documentElement:{dataset:{}},dispatchEvent(){}};
const { Game } = await import('../../../js/game.js');

const g = Object.create(Game.prototype);
Object.assign(g, {resources:{wood:500}, civ:{id:'FRA'}, time:10, addFloating(){}, toast(){}});
const core={type:'core', alive:true, hp:1600, maxHp:3600, x:0, y:0, w:4, h:4};
g.repairBuilding(core);
const healed=core.hp-1600, spent=500-g.resources.wood;
assert.equal(healed,30);
console.log(JSON.stringify({healed,spent,woodForActualHP:Math.ceil(healed/10)}));
