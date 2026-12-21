import test from 'node:test';
import assert from 'node:assert/strict';
import '../tools/qa/ram-pick-065e2912/node-dom-fixture.mjs';
import { UI } from '../js/ui.js';

test('游標移動不重建提示，生命值改變只更新數值行', () => {
  const changes = [];
  const line = id => ({
    get textContent() { return this.value; },
    set textContent(value) { this.value = value; changes.push(id); },
  });
  const tooltip = {
    firstElementChild: line('name'), lastElementChild: line('detail'),
    style: {setProperty(k,v) {this[k]=v;}},
    get offsetWidth() { throw Error('不應強制讀取版面寬度'); },
    get offsetHeight() { throw Error('不應強制讀取版面高度'); },
  };
  const ui = Object.assign(Object.create(UI.prototype), {el:{tooltip}});
  const game = {mouse:{x:15,y:20},hovered:{type:'guard',team:'player',hp:90,maxHp:130}};
  ui.updateHover(game);
  game.mouse.x++;
  ui.updateHover(game);
  assert.deepEqual(changes, ['name','detail']);
  assert.equal(tooltip.style['--hover-x'], '32px');
  game.hovered.hp--;
  ui.updateHover(game);
  assert.deepEqual(changes, ['name','detail','detail']);
  assert.match(tooltip.lastElementChild.textContent,/89/);
  game.hovered=null;
  ui.updateHover(game);
  assert.equal(tooltip.style.display,'none');
});
