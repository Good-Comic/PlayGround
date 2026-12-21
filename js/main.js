import { installRecordedOrderGroup } from './recorded-order-group.js';
import { installHeroCoreGuard } from './hero-core-guard.js';
import { installBattleLine } from './battle-line.js';
import { installRallyObjective } from './rally-objective.js';
import { installCoreDefense } from './core-defense.js';
import { installCommandReadback } from './command-readback.js';
import { installCoreDamageReadback } from './core-damage-readback.js';
import { installTacticalPlanner } from './tactical-planner.js';
import { installEarlyRaid } from './early-raid.js';
import { installWorkshopUI } from './workshop-expedition.js';
import { installExpeditionUI } from './expeditions.js';
import { installBattleActions } from './battle-actions.js';
import { installCodex } from './codex-ui.js';
import { installStewardUI } from './steward-ui.js';
import { installPlaytest } from './playtest.js';
import { BUILD_INFO } from './build-info.js';
import { Sound } from './audio.js';
import { Game } from './game.js';
import { Renderer } from './renderer.js';
import { UI } from './ui.js';
import { unitSpriteAtlasKey } from './sprite-atlas.js';
import { t } from './i18n.js';
import { clamp, seedFromDate, seedFromString, selectionDragRect } from './utils.js';
import { clearSavedRun, hasSavedRun, loadRun, saveRun } from './save.js';

const canvas = document.getElementById('game');
const sound = new Sound();
const game = new Game({ sound });
const renderer = new Renderer(canvas);

let ui;
let currentSetup = { civ: 'TEU', biome: 'ash' };

function startGame(setup = {}) {
  if(ui.playtestReady===false||window.ageOfAsh?.playtestBlocked)return false;
  currentSetup = { civ: setup.civ || 'TEU', biome: setup.biome || 'ash', difficulty: setup.difficulty || 'normal' };
  const seed = setup.seed ? seedFromString(setup.seed) : seedFromDate();
  game.newRun(seed, currentSetup);
  game.speed = ui.settings.gameSpeed;
  game.autoEconomy = ui.settings.autoEconomy;
  game.autoMilitary = ui.settings.autoMilitary;
  const bonus = ui.consumeStartResources();
  for (const [resource, amount] of Object.entries(bonus)) game.resources[resource] += amount;
  sound.init();
  ui.hideMenu();
  ui.hideEnd();
  ui.clearToasts();
  ui.hideBoons();
  ui.showPause(false);
  ui.setPlacement(null);
  game.inMenu = false;
  game.paused = false;
  game.start();
  ui.lastSignature = '';
  ui.lastCommandSignature = '';
  ui.updateSelection(true);
  ui.renderCommands(game);
}

function nextCycle(cards) {
  if (!game.startNextCycle(cards)) return;
  sound.init(); ui.hideEnd(); ui.hideBoons(); ui.clearToasts();
  ui.showPause(false); ui.hideMenu(); ui.setPlacement(null);
  currentSetup = {civ:game.civ.id, biome:game.biome.id, difficulty:game.difficulty};
  ui.lastSignature = ''; ui.lastCommandSignature = '';
  ui.updateSelection(true); ui.renderCommands(game); game.start();
}

function restartRun() {
  sound.init();
  game.newRun(seedFromDate(), currentSetup);
  game.speed = ui.settings.gameSpeed;
  game.autoEconomy = ui.settings.autoEconomy;
  game.autoMilitary = ui.settings.autoMilitary;
  const bonus = ui.consumeStartResources();
  for (const [resource, amount] of Object.entries(bonus)) game.resources[resource] += amount;
  ui.hideEnd();
  ui.hideBoons();
  ui.clearToasts();
  ui.showPause(false);
  ui.hideMenu();
  ui.setPlacement(null);
  game.start();
  ui.lastSignature = '';
  ui.lastCommandSignature = '';
  ui.updateSelection(true);
  ui.renderCommands(game);
}


function continueRun() {
  if (!hasSavedRun()) {
    ui.toast(t('toast.noSave'), 'bad', 2200);
    ui.showMenu();
    return;
  }
  if (!loadRun(game)) {
    ui.toast(t('toast.runLoadFailed'), 'bad', 2600);
    ui.showMenu();
    return;
  }
  currentSetup = { civ: game.civ.id, biome: game.biome.id, difficulty: game.difficulty };
  sound.init();
  ui.hideMenu();
  ui.hideEnd();
  ui.clearToasts();
  ui.hideBoons();
  ui.showPause(false);
  ui.setPlacement(null);
  game.inMenu = false;
  game.paused = false;
  ui.tacticalPlanner?.restorePending();
  game.speed = ui.settings.gameSpeed;
  game.lastSignature = '';
  ui.lastSignature = '';
  ui.lastCommandSignature = '';
  ui.updateSelection(true);
  ui.renderCommands(game);
  if (game.phase === 'victory') game.showEnd(true);
  if (game.phase === 'boon') ui.showBoons(game.boonChoices, boon => game.chooseBoon(boon));
  ui.toast(t('toast.runLoaded'), 'good', 2400);
}

function saveCurrentRun() {
  if (!game || game.inMenu || ['victory', 'defeat'].includes(game.phase)) return false;
  return saveRun(game);
}

function quitToMenu() {
  game.newRun(seedFromDate(), currentSetup);
  game.inMenu = true;
  ui.hideEnd();
  ui.hideBoons();
  ui.showPause(false);
  ui.setPlacement(null);
  ui.showMenu();
  menuNeedsFrame = true;
  ui.lastSignature = '';
  ui.lastCommandSignature = '';
  ui.updateSelection(true);
  ui.renderCommands(game);
}

function togglePauseGame() {
  if (game.inMenu || game.phase === 'boon' || game.phase === 'victory' || game.phase === 'defeat') return;
  const paused = game.togglePause();
  if (paused === null) return;
  ui.showPause(paused);
}

function resumeGame() {
  game.resume();
  ui.showPause(false);
}

ui = new UI(game, {
  sound,
  unitAtlas: unit => renderer.unitSpriteAtlases.get(unitSpriteAtlasKey(unit, game.civ?.id)),
  start: startGame,
  restart: restartRun,
  nextCycle,
  quit: quitToMenu,
  pause: togglePauseGame,
  resume: resumeGame,
  idle: () => game.selectIdleVillager(),
  command: (id, options) => game.command(id, options),
  minimap: (x, y) => game.focusAt(x, y),
  toggleSound: () => {
    sound.init();
    sound.setEnabled(!sound.enabled);
    return sound.enabled;
  },
  hasSave: hasSavedRun,
  save: saveCurrentRun,
  continue: continueRun,
  settings: settings => {
    if (!game.inMenu) game.speed = settings.gameSpeed;
  },
  settingsClosed: () => {
    if (ui.pauseOpen) game.paused = true;
  },
});

game.hook('combatVfx', event => renderer.vfx.emit(event, game));
game.hook('toast', (text, type, duration) => ui.toast(text, type, duration));
game.hook('boons', (choices, choose) => ui.showBoons(choices, choose));
game.hook('end', (victory, stats) => {
  // Preserve the completed campaign before the player chooses New Game+.
  // Continue restores its real victory screen instead of an inert battlefield.
  if (victory) saveRun(game);
  ui.showEnd(victory, stats);
});
game.hook('selectionChanged', () => ui.updateSelection(true));
game.hook('placement', placement => ui.setPlacement(placement));

ui.showMenu();
ui.setSound(true);

const movementKeys = new Set(['w', 'a', 's', 'd', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright']);

window.addEventListener('keydown', e => {
  // Enter確認IME組字不是遊戲指令；避免中文種子輸入時誤開新局。
  if (e.isComposing) return;
  const nativeControl = e.target?.closest?.('button,input,select,textarea,a[href],[contenteditable=true]');
  const hiddenControl = nativeControl?.closest?.('[hidden],.is-hidden,.is-leaving,dialog:not([open])');
  // 隱藏選單仍可能殘留焦點；不可讓Enter／Space重新啟動舊的Continue。
  if (hiddenControl && (e.key === 'Enter' || e.code === 'Space')) {
    e.preventDefault(); nativeControl.blur();
    if (e.key === 'Enter') return;
  }
  if (ui.codex?.dialog.open || document.querySelector('#steward-dialog')?.open) return;
  if (ui.$('setup-rules-dialog')?.open) return;
  if (!ui.el.howto.hidden) {
    if (e.key === 'Escape') ui.closeHowTo();
    return;
  }
  if (ui.settingsOpen) {
    if (e.key === 'Escape') ui.closeSettings();
    return;
  }
  if (ui.gmOpen) {
    if (e.key === 'Escape') ui.closeGM();
    return;
  }
  if (ui.boonsOpen) return;
  if (game.inMenu) {
    if (e.key === 'Enter') {
      // 原生按鈕／選單保有Enter；空白處與種子輸入仍可快速開局。
      if (!hiddenControl && e.target?.closest?.('button,a[href],select,textarea,[contenteditable=true]')) return;
      e.preventDefault(); ui.startWithSetup();
    }
    return;
  }
  // 結算後不再接受戰場快捷鍵；原生結算按鈕仍可用 Enter 啟動。
  if (game.phase === 'victory' || game.phase === 'defeat') return;
  // Native controls retain Space activation in battle as well as while paused.
  if (e.code === 'Space' && nativeControl && !hiddenControl) return;
  // Held toggle keys must not undo the first press; movement keys still repeat normally.
  if (e.repeat && (e.code === 'Space' || e.key === 'Escape' || e.key === 'Tab' && !game.paused)) { e.preventDefault(); return; }
  if (e.key === 'Escape') {
    if(game.orderMode){game.orderMode=null;ui.updateSelection(true);return;}
    if (game.placement) { game.cancelPlacement(); return; }
    if (ui.pauseOpen) { resumeGame(); return; }
    togglePauseGame();
    return;
  }
  if (e.code === 'Space') {
    e.preventDefault();
    togglePauseGame();
    return;
  }
  if (game.paused) return;
  const key = e.key.toLowerCase();
  if(/^[1-9]$/.test(key)&&(e.ctrlKey||e.altKey)){e.preventDefault();game.controlGroup(key,e.ctrlKey,e.shiftKey);return;}
  const tacticalKey = key === 'a' && e.shiftKey ? 'attackMove' : ({ g: 'guard', p: 'patrol' })[key];
  if(!game.heroControl&&!e.ctrlKey&&!e.altKey&&!e.metaKey&&game.selection.some(u=>u.alive&&u.team==='player'&&!u.w&&u.type!=='villager')&&tacticalKey){e.preventDefault();game.command('order:'+tacticalKey);return;}
  if (movementKeys.has(key)) {
    game.keys.add(key);
    if (key.startsWith('arrow')) e.preventDefault();
    return;
  }
  if (e.key === 'Tab') {
    e.preventDefault();
    game.toggleHeroControl();
    ui.updateSelection(true);
    ui.renderCommands(game);
    return;
  }
  if (key === 'q') { game.heroMark(); return; }
  if (key === 'e') { game.heroAegis(); return; }
  if (key === 'i') { game.selectIdleVillager(); return; }
  if (key === 'm') {
    sound.init();
    sound.setEnabled(!sound.enabled);
    ui.setSound(sound.enabled);
    return;
  }
  const commandKey = e.shiftKey && !e.ctrlKey && !e.altKey && !e.metaKey && /^Digit[1-6]$/.test(e.code) && game.selection.length===1 && game.selection[0].w ? e.code.slice(5) : e.key;
  if (/^[1-6]$/.test(commandKey)) {
    const commands = ui.getCommands(game);
    const cmd = commands[Number(commandKey) - 1];
    const batch=!!e.shiftKey&&cmd?.id.startsWith('train:')&&cmd.id!=='train:page';
    if (commandKey!==e.key&&!batch) return;
    if (batch&&e.repeat) return;
    if (cmd) { e.preventDefault(); game.command(cmd.id,{batch}); }
  }
});

window.addEventListener('keyup', e => {
  game.keys.delete(e.key.toLowerCase());
});
function cancelBattlefieldGesture() {
  game.dragBox = null;
  game.grabbing = false;
  game.panning = null;
}
window.addEventListener('blur', () => {
  game.keys.clear();
  cancelBattlefieldGesture();
});
window.addEventListener('pointercancel', cancelBattlefieldGesture);

function localPos(e) {
  const rect = canvas.getBoundingClientRect();
  return { x: e.clientX - rect.left, y: e.clientY - rect.top };
}

canvas.addEventListener('contextmenu', e => e.preventDefault());

canvas.addEventListener('pointerdown', e => {
  if (game.inMenu || game.paused || ui.boonsOpen) return;
  // 保留中鍵檢視戰場，阻止結算後選兵、施工或軍令。
  if ((game.phase === 'victory' || game.phase === 'defeat') && e.button !== 1) return;
  const pos = localPos(e);
  game.mouse.x = pos.x; game.mouse.y = pos.y; game.mouse.dirty = true;
  if (e.button === 0) {
    if(game.orderMode){e.preventDefault();game.issueTacticalCommand(pos.x,pos.y);return;}
    if (game.placement) {
      game.placeCurrent();
      return;
    }
    game.dragBox = { x: pos.x, y: pos.y, w: 0, h: 0, startX: pos.x, startY: pos.y, moved: false, shift: e.shiftKey };
    canvas.setPointerCapture?.(e.pointerId);
    game.grabbing = true;
  } else if (e.button === 2) {
    const settingFlag = !game.orderMode && !game.placement && game.selection.length === 1 && game.canSetRally(game.selection[0]);
    game.orderMode = null;
    if (!settingFlag) ui.updateSelection(true);
    e.preventDefault();
    game.issueCommand(pos.x, pos.y);
  } else if (e.button === 1) {
    e.preventDefault();
    game.panning = { x: pos.x, y: pos.y };
  }
});

canvas.addEventListener('pointermove', e => {
  const pos = localPos(e);
  game.mouse.x = pos.x; game.mouse.y = pos.y; game.mouse.dirty = true;
  if (game.dragBox) {
    const rect = selectionDragRect(game.dragBox.startX, game.dragBox.startY, pos.x, pos.y);
    if (rect.w > 5 || rect.h > 5) game.dragBox.moved = true;
    Object.assign(game.dragBox, rect);
  }
  if (game.panning) {
    const dx = pos.x - game.panning.x, dy = pos.y - game.panning.y;
    game.panning = { x: pos.x, y: pos.y };
    game.camera.targetX -= dx / game.camera.zoom;
    game.camera.targetY -= dy / game.camera.zoom;
    game.camera.x = game.camera.targetX;
    game.camera.y = game.camera.targetY;
  }
  if (game.placement && game.phase !== 'victory' && game.phase !== 'defeat') game.updatePlacementAtMouse();
});

canvas.addEventListener('pointerleave', () => {
  if (!game.dragBox) {
    game.hovered = null;
    game.hoveredResource = null;
  }
});

canvas.addEventListener('dblclick', e => {
  if (e.button !== 0 || game.inMenu || game.paused || ui.boonsOpen || game.placement || game.orderMode || game.phase === 'victory' || game.phase === 'defeat') return;
  e.preventDefault();
  const pos = localPos(e);
  game.selectSameTypeOnScreen(pos.x, pos.y, canvas.clientWidth, canvas.clientHeight, e.shiftKey);
});

window.addEventListener('pointerup', e => {
  if (e.button === 0 && game.dragBox) {
    const box = game.dragBox;
    game.dragBox = null;
    game.grabbing = false;
    if (game.phase !== 'victory' && game.phase !== 'defeat') {
      if (box.moved) game.selectBox(box.x, box.y, box.w, box.h, box.shift);
      else game.selectAt(box.startX, box.startY, box.shift);
    }
  }
  if (e.button === 1) game.panning = null;
});

canvas.addEventListener('wheel', e => {
  if (game.inMenu || game.paused || ui.boonsOpen) return;
  e.preventDefault();
  const factor = e.deltaY > 0 ? 0.92 : 1.08;
  game.camera.targetZoom = clamp(game.camera.targetZoom * factor, 0.78, 1.6);
}, { passive: false });

window.addEventListener('resize', () => renderer.resize());

let last = performance.now();
let menuNeedsFrame = true;
function frame(now) {
  const dt = Math.max(0, Math.min(0.05, (now - last) / 1000));
  last = now;
  if (game.inMenu) {
    sound.setGameState(game.phase, { inMenu: true });
    if (menuNeedsFrame) {
      menuNeedsFrame = false;
      game.update(dt);
      renderer.draw(game, game.time);
      ui.update(game);
    }
    requestAnimationFrame(frame);
    return;
  }
  game.update(dt);
  sound.setGameState(game.phase, { boss: !!game.bossAlive, paused: game.paused });
  renderer.draw(game, game.time);
  ui.update(game);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

window.addEventListener('resize', () => { menuNeedsFrame = true; });

document.documentElement.dataset.buildId = BUILD_INFO.id;
const buildLabel = document.createElement('small');
buildLabel.id = 'build-version'; buildLabel.textContent = BUILD_INFO.id;
document.querySelector('.menu-screen').append(buildLabel);

window.ageOfAsh = { build: BUILD_INFO, game, renderer, ui, startGame, restartRun, continueRun, saveCurrentRun, clearSavedRun, quitToMenu, togglePauseGame, resumeGame, seedFromString };

window.addEventListener('error', e => {
  console.error(e.error || e.message);
});

installPlaytest({game,ui});
installStewardUI(game);
ui.codex=installCodex(game,ui);
ui.battleActions=installBattleActions(game,ui);

installExpeditionUI(game,ui);
ui.heroCoreGuard=installHeroCoreGuard(game,ui);

installWorkshopUI(game,ui);

ui.earlyRaid=installEarlyRaid(game,ui);

ui.tacticalPlanner=installTacticalPlanner(game,ui,renderer,canvas);

ui.battleLine=installBattleLine(game,ui,renderer,canvas);

ui.rallyObjective=installRallyObjective(game,ui,renderer);

ui.coreDefense=installCoreDefense(game,ui);
ui.commandReadback=installCommandReadback(game,ui,renderer);
ui.coreDamageReadback=installCoreDamageReadback(game,ui,renderer);
ui.recordedOrderGroup=installRecordedOrderGroup(game,ui);
