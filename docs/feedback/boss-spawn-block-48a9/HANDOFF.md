# 末波首領部署堵塞不再誤判勝利

若首領沒有合法生成點，原本會把整批標為已生成，可能未見首領就勝利。現在每個模擬秒重試尚未出場的首領，正常架勢及入口不改。已出場的普通敵軍不會重複生成。等待狀態保存在快照，240 秒無法結算仍遵守正式失敗時限。

Chromium 受控堵塞中原版顯示勝利、首領為零，修正後維持末波。清空入口後恰好出現一名首領。Node 35 項 PASS。此修正與原生第 10 波敗局的成因無關。本輪第 30 項。

# Blocked final Boss deployment

A failed Boss placement can no longer count as a completed spawn and award victory. The game retries only the missing Boss once per simulation second at its original entrance. Already spawned ordinary enemies are not duplicated, the waiting state is saved, and the existing 240-second failure limit still applies.

In the controlled Chromium case the old build awarded victory without a Boss. The repair retained the wave until clearance yielded exactly one Boss. Thirty-five targeted Node tests passed. This does not explain the archived natural Wave 10 defeat. This is task 30.
