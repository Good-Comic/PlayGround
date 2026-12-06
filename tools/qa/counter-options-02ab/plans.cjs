const fire = (at = 0, target = 127, ids = [131]) => ({ at, target, ids });
const command = (at, name) => ({ at, name });

module.exports = [
  { label: '延後 2 秒出擊', orders: [fire(2)] },
  { label: '延後 5 秒出擊', orders: [fire(5)] },
  { label: '延後 8 秒出擊', orders: [fire(8)] },
  { label: '延後 12 秒出擊', orders: [fire(12)] },
  { label: '改打側翼衝車 135', orders: [fire(0, 135)] },
  { label: '優先迎擊增援衝車 150', orders: [{ ...fire(0, 150), wait: 18 }] },
  { label: '優先迎擊增援衝車 151', orders: [{ ...fire(0, 151), wait: 18 }] },
  { label: '投石車與弓兵 17 集火', orders: [fire(0, 127, [131, 17])] },
  { label: '投石車與長槍兵 72 集火', orders: [fire(0, 127, [131, 72])] },
  { label: '投石車與長槍兵 105 集火', orders: [fire(0, 127, [131, 105])] },
  { label: '抽調側翼長槍兵 133 協同', orders: [fire(0, 127, [131, 133])] },
  { label: '英雄與投石車協同集火', orders: [fire(0, 127, [131, 19])] },
  { label: '投石車出擊前施放神佑', orders: [command(0, 'aegis'), fire()] },
  { label: '投石車出擊前施放標記', orders: [command(0, 'mark'), fire()] },
  { label: '修理城心後派投石車', orders: [command(0, 'repair'), fire()] },
  { label: '投石車出擊後中途修理城心', orders: [fire(), command(12, 'repair')] },
  { label: '交由原生援護城心按鈕下令', orders: [command(0, 'defend')] },
  { label: '先打城心正面再換側翼', orders: [fire(), fire(8, 135)] },
  { label: '先打側翼再換城心正面', orders: [fire(0, 135), fire(8)] },
  { label: '先打正面再轉火增援衝車 150', orders: [fire(), { ...fire(15, 150), wait: 20 }] }
];
