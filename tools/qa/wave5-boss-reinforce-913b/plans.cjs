const focus = (target, afterKill) => ({ at: 0, ids: [131], target, afterKill });
const train = (type, buildingId, batch = false) => ({ at: 0, name: 'train', unitType: type, buildingId, batch });
const plan = (label, order) => ({
  label, followKill: 161, followSeconds: 12,
  orders: [focus(160), order, focus(161, 160), { at: 0, name: 'observe', afterKill: 161 }],
});
module.exports = [
  plan('原軍抵禦對照', { at: 0, name: 'observe' }),
  plan('兵營快速補足刀盾兵正面', train('militia', 2, true)),
  plan('兵營補一名重裝護衛', train('guard', 2)),
  plan('工坊追加巡防車遠程支援', train('patrol_cart', 109)),
  plan('工坊追加投石車範圍攻擊', train('mangonel', 109)),
];
