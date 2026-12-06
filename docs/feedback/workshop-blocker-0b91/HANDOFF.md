# 廢工坊說明無法借用的當前原因

## 繁體中文

續作第 34 件。廢工坊沿用既有借用按鈕與一行說明，依狀態顯示英雄需要靠近、英雄倒下、木材缺口或軍事人口不足。四語共用同一組借用資格。條件滿足後顯示原有借用與備戰倒數提醒。價格和試用時間維持 80 木及 30 模擬秒。

Chromium 使用原生展開和借用按鈕。舊版在買不起與人口滿時顯示完全相同說明；修正版清楚顯示缺 25 木與軍事人口不足。條件解除後實際扣除 80 木、生成投石車，剩餘 30 秒。Node 40 項相關回歸通過。這輪未驗證部署點全被占用的情況或真人遊玩。

## English

Task 34. The workshop reuses its existing offer controls and description to show the next blocker: hero distance, hero down, missing wood or insufficient military slots. All four locales use the same purchase eligibility. The ordinary offer and preparation timer advice appear once eligible. The price remains 80 wood with a 30 simulation second loan.

Chromium used the native expansion and borrowing controls. The baseline displayed identical text for wood shortage and full population. The candidate distinguished missing 25 wood from insufficient military slots. Removing the blockers spent exactly 80 wood and spawned a mangonel with 30 seconds remaining. Forty related Node checks passed. Fully occupied deployment locations and human play were not tested.
