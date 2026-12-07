# 主將復活遇到堵塞

- 原因與修正：城心周圍既有合法生成範圍若全部受阻，主將復活曾先收 100 黃金、再存取空物件而崩潰。現在保留黃金，每秒重試一次，成功後只扣款一次。無堵塞時維持原有復活時間及回場血量。
- Node：保留無合法落點的原始 FAIL。43 項定向回歸 PASS，包含堵塞存檔續玩後恢復。
- Chromium：受控地形封閉所有原生落點，原版拋出例外且損失 100 黃金；新版保留 200 黃金並等待，清出空間後以 100 黃金召回唯一主將。自然戰役未測。
- 本輪第 8 項。

# Blocked hero revival

A blocked Town Center spawn no longer spends gold and crashes. Revival retries once every second until an existing legal spawn point is available. The original Chromium build lost 100 gold and threw with no hero. The repaired build kept 200 gold until clearance, then spawned one hero for 100 gold. The 43 targeted Node tests include a saved blocked revival. No natural campaign run was performed.
