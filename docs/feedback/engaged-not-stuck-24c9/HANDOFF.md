# 接戰中的圍攻部隊誤觸回撤

- 原因與修正：停在射程內攻擊仍累計卡路時間，讓正在傷害城心的衝車錯誤回撤。射程內接戰已排除於卡路判定。
- Chromium 配對受控場景：原版在 16.5 至 17.25 秒進入四次量測到的回撤幀，修正後為零。23 秒內均有 8 次命中，共 921.6 傷害。此場證明移除了錯誤行軍，未觀察到傷害提升。
- Node：保留原版 FAIL，41 項定向測試 PASS，包含波次退出、追獵和突襲索敵。完整自然防守及大量單位表現未測。
- 本輪第 9 項。

# Active siege attacks and false path stalls

The stall clock no longer counts an enemy already in reach of its target. In the controlled Chromium comparison, the ram entered four sampled retreat frames at 16.5 to 17.25 seconds before the fix and none after. Both runs landed eight attacks for 921.6 damage over 23 seconds. The original failure and 41 passing targeted Node checks are retained. No full natural defense or large-army performance run was performed.
