const shared = [
  { at: 0, target: 160, ids: [131] },
  { at: 0, target: 161, ids: [131], afterKill: 160 },
];
const onSecondKill = action => ({ at: 0, afterKill: 161, ...action });
const repair = [
  onSecondKill({ name: 'repair' }),
  ...[29.3, 30.4, 31.5, 32.6, 33.7, 34.8, 35.9, 37, 38.1, 39.2].map(at => ({ at, name: 'repair' })),
];
const mark = onSecondKill({ name: 'mark' });
const siege = onSecondKill({ target: 171, ids: [131, 159] });
const plan = (label, later) => ({ label, followKill: 161, followSeconds: 12, orders: [...shared, ...later] });
module.exports = [
  plan('維持原防線至城心存亡', [onSecondKill({ name: 'observe' })]),
  plan('保持交戰，集中修理城心', repair),
  plan('投石車轉火首領', [siege]),
  plan('英雄標記前線敵軍', [mark]),
  plan('城心修理期間以英雄標記支援', [mark, ...repair]),
];
