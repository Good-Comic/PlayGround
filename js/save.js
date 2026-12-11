import { BOONS } from './data.js';

const SAVE_KEY = 'riftwatch.run.v1';

export function pendingBoonIds(snapshot) {
  if (snapshot.phase !== 'boon') return [];
  const ids = snapshot.boonChoices;
  const owned = Array.isArray(snapshot.boons) ? snapshot.boons : [];
  if (!Array.isArray(ids) || ids.length < 1 || ids.length > 3 || new Set(ids).size !== ids.length ||
      ids.some(id => owned.includes(id) || !BOONS.some(boon => boon.id === id))) return null;
  return ids;
}

export function hasSavedRun() {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return false;
    const snapshot = JSON.parse(raw);
    return snapshot?.version === 1 && !!snapshot.seed && !!snapshot.civId && !!snapshot.biomeId && pendingBoonIds(snapshot) !== null;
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
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return false;
    const snapshot = JSON.parse(raw);
    if (snapshot?.version !== 1) return false;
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
