import { BOONS, BIOMES, CIVILIZATIONS, RESOURCES, WAVES } from './data.js';

const SAVE_KEY = 'riftwatch.run.v1';

function pendingBoonState(snapshot) {
  if (snapshot.phase !== 'boon') return 'ready';
  const ids = snapshot.boonChoices;
  const owned = snapshot.boons ?? [];
  if (!Array.isArray(owned) || !Array.isArray(ids) || ids.length < 1 || ids.length > 3 ||
      new Set(ids).size !== ids.length ||
      ids.some(id => typeof id !== 'string' || !id.trim() || owned.includes(id))) return 'damaged';
  return ids.every(id => BOONS.some(boon => boon.id === id)) ? 'ready' : 'unsupported';
}

export function pendingBoonIds(snapshot) {
  if (snapshot.phase !== 'boon') return [];
  return pendingBoonState(snapshot) === 'ready' ? snapshot.boonChoices : null;
}

function readSave() {
  let raw;
  try { raw = localStorage.getItem(SAVE_KEY); }
  catch { return { state: 'blocked' }; }
  return classifySave(raw);
}

function classifySave(raw) {
  if (raw === null) return { state: 'empty' };

  let run;
  try { run = JSON.parse(raw); }
  catch { return { state: 'damaged' }; }
  if (!Number.isInteger(run?.version)) return { state: 'damaged' };
  if (run.version !== 1) return { state: 'unsupported' };
  // 只檢查續玩必需的欄位，舊版可選欄位仍交由 restore 補齊。
  if (!Number.isFinite(run.seed) ||
      !['x', 'y', 'targetX', 'targetY', 'zoom', 'targetZoom'].every(k => Number.isFinite(run.camera?.[k])) ||
      !Number.isFinite(run.phase === 'wave' ? run.waveClock : run.prepTimer) ||
      ![run.worldResources, run.waveReports, run.waveSpawns, run.selection, run.director?.assistLog]
        .every(list => list == null || (Array.isArray(list) && list.every(entry => entry != null))) ||
      !run.civId || !run.biomeId ||
      !['prep', 'wave', 'boon'].includes(run.phase) || !Number.isInteger(run.waveIndex) ||
      run.waveIndex < 0 || run.waveIndex >= WAVES.length ||
      !RESOURCES.every(key => Number.isFinite(run.resources?.[key])) ||
      !Array.isArray(run.units) || !Array.isArray(run.buildings) ||
      !run.buildings.some(b => b?.type === 'core') ||
      ![run.units, run.buildings].every(list => list.every(o =>
        o?.type && Number.isFinite(o.id) && Number.isFinite(o.x) && Number.isFinite(o.y) && Number.isFinite(o.hp)))) {
    return { state: 'damaged' };
  }

  // 此分支可還原待選恩賜。區分選項結構損毀與本版沒有的卡牌。
  const state = pendingBoonState(run);
  return state === 'ready' ? { state, run } : { state };
}

export function savedRunState() {
  return readSave().state;
}

export function hasSavedRun() {
  return savedRunState() === 'ready';
}

export function saveRun(game, confirmReplace) {
  if (!game || game.inMenu) return false;
  try {
    // 讀取失敗由下方 catch 中止。確認只適用於玩家當時看到的存檔。
    const raw = localStorage.getItem(SAVE_KEY);
    const { state, run } = classifySave(raw);
    const unknownSetup = run && (!CIVILIZATIONS.some(c => c.id === run.civId) ||
      !BIOMES.some(b => b.id === run.biomeId));
    if (state === 'damaged' || state === 'unsupported' || unknownSetup) {
      if (confirmReplace?.() !== true) return null;
      if (localStorage.getItem(SAVE_KEY) !== raw) return false;
    }
    const snapshot = game.snapshot();
    localStorage.setItem(SAVE_KEY, JSON.stringify(snapshot));
    return true;
  } catch (error) {
    console.error('Unable to save run', error);
    return false;
  }
}

export function loadRun(game) {
  try {
    const { run } = readSave();
    if (!run) return false;
    game.restore(run);
    return true;
  } catch (error) {
    console.error('Unable to load run', error);
    return false;
  }
}

export function clearSavedRun() {
  try { localStorage.removeItem(SAVE_KEY); } catch {}
}
