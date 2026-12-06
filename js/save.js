const SAVE_KEY = 'riftwatch.playtest.v227.run.v1';

function readSavedRun() {
  const raw = localStorage.getItem(SAVE_KEY);
  if (!raw) return null;
  const snapshot = JSON.parse(raw);
  if (snapshot?.version !== 1 || !Number.isInteger(snapshot.seed) ||
      snapshot.seed < 0 || snapshot.seed > 0xffffffff || !snapshot.civId || !snapshot.biomeId) return null;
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
