const first = { at: 0, target: 127, ids: [131, 133] };
const retarget = { at: 0, name: 'hud-retarget', afterRamHit: true };
module.exports = [
  { label: '工坊補投石車', orders: [{ at: 0, name: 'train', buildingId: 109, unitType: 'mangonel' }, first, retarget], followSeconds: 30 },
  { label: '兵營補一名長槍兵', orders: [{ at: 0, name: 'train', buildingId: 2, unitType: 'spearman' }, first, retarget], followSeconds: 30 },
  { label: '兵營批量補長槍兵', orders: [{ at: 0, name: 'train', buildingId: 2, unitType: 'spearman', batch: true }, first, retarget], followSeconds: 30 }
];
