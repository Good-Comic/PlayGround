const first = { at: 0, target: 127, ids: [131, 133] };
const second = { at: 0, name: 'hud-retarget', afterRamHit: true };
const observe = { at: 0, name: 'observe', afterKill: 135 };
const third = (target, ids = [131]) => ({ at: 0, target, ids, afterKill: 135 });
const repair = { at: 0, name: 'repair', afterKill: 135 };

module.exports = [
  { label: '第二輛擊破後維持分工', orders: [first, second, observe], followKill: 135, followSeconds: 30 },
  { label: '立即攔截北側衝車 150', orders: [first, second, third(150)], followKill: 135, followSeconds: 30 },
  { label: '立即攔截另一輛衝車 151', orders: [first, second, third(151)], followKill: 135, followSeconds: 30 },
  { label: '先修城心再攔截衝車 150', orders: [first, second, repair, third(150)], followKill: 135, followSeconds: 30 }
];
