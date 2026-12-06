const first = { at: 0, target: 127, ids: [131, 133] };
const observe = { at: 0, name: 'observe', afterRamHit: true };
const retarget = { at: 0, name: 'hud-retarget', afterRamHit: true };
const repair = { at: 0, name: 'repair' };

module.exports = [
  { label: '擊破後維持分工', orders: [first, observe], followSeconds: 30 },
  { label: '以城心受傷來源轉火', orders: [first, retarget], followSeconds: 30 },
  { label: '轉火並使用既有城心修理', orders: [first, retarget, repair], followSeconds: 30 }
];
