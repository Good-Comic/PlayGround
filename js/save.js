import { BIOMES, CIVILIZATIONS, RESOURCES, WAVES } from './data.js';

const SAVE_KEY = 'riftwatch.run.v1';

function readSave() {
  let raw;
  try { raw = localStorage.getItem(SAVE_KEY); }
  catch { return { state: 'blocked' }; }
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
  // 部分 v1 測試版能在選恩賜時存檔。本版無法還原該選擇，不能直接進入戰場。
  if (run.phase === 'boon') {
    const cards = run.boonChoices;
    if (!Array.isArray(cards) || cards.length < 1 || cards.length > 3 ||
        new Set(cards).size !== cards.length || (run.boons != null && !Array.isArray(run.boons)) ||
        cards.some(id => typeof id !== 'string' || !id.trim() || run.boons?.includes(id))) {
      return { state: 'damaged' };
    }
    return { state: 'unsupported' };
  }
  if (!CIVILIZATIONS.some(c => c.id === run.civId) || !BIOMES.some(b => b.id === run.biomeId)) {
    return { state: 'unsupported' };
  }
  return { state: 'ready', run };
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
    const state = savedRunState();
    if (state === 'blocked') return false;
    if ((state === 'damaged' || state === 'unsupported') && !confirmReplace?.()) return null;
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
