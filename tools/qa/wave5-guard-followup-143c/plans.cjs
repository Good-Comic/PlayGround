const focus = (target, ids = [131], afterKill) => ({ at: 0, target, ids, afterKill });
const open = focus(160);
module.exports = [
  { label: '原地交戰對照', followKill: 160, orders: [open] },
  { label: '壓下另一名護衛', followKill: 160, orders: [open, focus(161, [131], 160)] },
  { label: '轉攻首領', followKill: 160, orders: [open, focus(171, [131], 160)] },
  { label: '分兵打護衛與首領', followKill: 160, orders: [open, focus(161, [131], 160), focus(171, [159], 160)] },
  { label: '全軍返回城心防線', followKill: 160, orders: [open, { at: 0, name: 'defend', afterKill: 160 }] }
];
