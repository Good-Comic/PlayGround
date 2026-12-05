import { BIOMES, BOONS, CIVILIZATIONS, MAX_BOONS } from './data.js';

const SAVE_KEY = 'riftwatch.run.v1';

// Older saves may omit collections. Validate the shapes restore expects when they are present.
const optionalArray = (value, valid = () => true) =>
  value == null || Array.isArray(value) && value.every(valid);
const isRecord = value => value !== null && typeof value === 'object' && !Array.isArray(value);

export function pendingBoonChoices(snapshot) {
  if (snapshot.phase !== 'boon') return [];
  const ids = snapshot.boonChoices;
  const owned = Array.isArray(snapshot.boons) ? snapshot.boons : [];
  if (!Array.isArray(ids) || ids.length < 1 || ids.length > 3 ||
      new Set(ids).size !== ids.length || owned.length >= MAX_BOONS) return null;
  const choices = ids.map(id => BOONS.find(boon => boon.id === id && !owned.includes(id)));
  return choices.every(Boolean) ? choices : null;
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
  if (!optionalArray(snapshot.buildings, building => isRecord(building) && optionalArray(building.queue)) ||
      !optionalArray(snapshot.boons, id => typeof id === 'string') ||
      !optionalArray(snapshot.selection) ||
      !optionalArray(snapshot.director?.assistLog) || !pendingBoonChoices(snapshot)) return null;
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
