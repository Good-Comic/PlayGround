# 部署受阻不再建立不存在的單位

- 確認合法部署點後才建立單位，避免堵住時每次失敗都分配新 ID 與初始化亂數。保留原落點搜尋和既有佇列。沒有集結點時，建築仍使用原有的隨機出口角度。
- Chromium 從兵營 HUD 付款排兵，固定集結點後封住部署空間。30 次嘗試原本耗掉 30 個 ID 並推進 RNG，修正後耗費為零。清出空間後雙方均只部署一名士兵。
- Node 39 項 PASS，含同種子的成功部署狀態對照。完整波次及實體裝置效能未測。
- 本輪第 12 項。

# Blocked deployment side effects

A unit is constructed after placement succeeds, preventing failed spawns from spending IDs or unit-initialization RNG. The original search and paid queue are retained. Buildings without a rally point still choose the original randomized exit angle. Chromium bought one barracks unit with a fixed rally point. Thirty blocked attempts changed RNG and consumed 30 IDs before the fix and consumed neither after. Both runs deployed exactly one soldier after clearance. Thirty-nine targeted Node tests passed.
