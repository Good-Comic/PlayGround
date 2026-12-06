const focus = target => ({ at: 0, target, ids: [131] });
module.exports = [
  { label: '維持現有防線', orders: [{ at: 0, name: 'observe' }] },
  { label: '投石車立即集火 Boss 171', orders: [focus(171)] },
  { label: '投石車優先壓制重裝護衛 160', orders: [focus(160)] },
  { label: '投石車優先壓制重裝護衛 161', orders: [focus(161)] },
  { label: '修理城心並用神佑維持前排', orders: [{ at: 0, name: 'repair' }, { at: 0, name: 'aegis' }] }
];
