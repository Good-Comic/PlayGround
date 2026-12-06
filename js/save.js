import { BIOMES, BOONS, CIVILIZATIONS } from './data.js';

const SAVE_KEY = 'riftwatch.playtest.v227.run.v1';

const isRecord = value => value !== null && typeof value === 'object' && !Array.isArray(value);
const optionalArray = (value, valid = () => true) => value == null || Array.isArray(value) && value.every(valid);

export function pendingBoonIds(snapshot) {
  if (snapshot.phase !== 'boon') return [];
  const ids = snapshot.boonChoices;
  const owned = Array.isArray(snapshot.boons) ? snapshot.boons : [];
  if (!Array.isArray(ids) || ids.length < 1 || ids.length > 3 || new Set(ids).size !== ids.length ||
      ids.some(id => owned.includes(id) || !BOONS.some(boon => boon.id === id))) return null;
  return ids;
}

function readSavedRun() {
  const raw = localStorage.getItem(SAVE_KEY);
  if (!raw) return null;
  const snapshot = JSON.parse(raw);
  if (snapshot?.version !== 1 || !Number.isInteger(snapshot.seed) ||
      snapshot.seed < 0 || snapshot.seed > 0xffffffff ||
      !CIVILIZATIONS.some(civ => civ.id === snapshot.civId) ||
      !BIOMES.some(biome => biome.id === snapshot.biomeId)) return null;
  if (!['worldResources', 'units', 'waveSpawns', 'waveReports'].every(key =>
    optionalArray(snapshot[key], isRecord))) return null;
  if (!optionalArray(snapshot.buildings, building => isRecord(building) && optionalArray(building.queue, isRecord)) ||
      !optionalArray(snapshot.boons, id => typeof id === 'string') || !optionalArray(snapshot.inheritedBoons) ||
      !optionalArray(snapshot.selection) || !optionalArray(snapshot.director?.assistLog) ||
      !pendingBoonIds(snapshot)) return null;
  return snapshot;
}

export function hasSavedRun() {
  try {
    return readSavedRun() !== null;
  } catch {
    return false;
  }
}

export function saveRun(game) {
  if (!game || game.inMenu) return false;
  try {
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
    const snapshot = readSavedRun();
    if (!snapshot) return false;
    game.restore(snapshot);
    return true;
  } catch (error) {
    console.error('Unable to load run', error);
    return false;
  }
}

export function clearSavedRun() {
  try { localStorage.removeItem(SAVE_KEY); } catch {}
}
